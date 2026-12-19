/**
 * Mumen Anatomy – lesson booking helper (Google Apps Script, runs free in Mumen's Google account).
 *
 * What it does
 *  - GET  ?action=slots  → the free 1-hour slots from Notion "Lesson slots" (only 🟢 Available, in the future)
 *  - POST {slotId, name, email, whatsapp, topic, pay} → creates a row in Notion "Bookings" (Pending payment),
 *    marks the slot (private = 🔴 Booked, group = one seat more, 🔴 when 5 seats are taken),
 *    emails the student the payment instructions and emails Mumen.
 *  - every 10 minutes (trigger on `sync`): bookings with ✅ Paid and no confirmation yet → confirmation email,
 *    Status "Confirmed" and ✅ Confirmation sent (untick it to send the email again);
 *    cancelled bookings free their seat again.
 *
 * + Membership passes (Games pass / Full pass): see the MEMBERSHIP PASSES part at the end and booking/SETUP.md.
 *
 * Setup: see booking/SETUP.md. Script properties needed: NOTION_TOKEN (and optionally OWNER_EMAIL).
 * Student names, emails and phone numbers are only stored in Notion – never on the website.
 */

const SLOTS_DB = '438d43edb34f81e3937fe7d4181de54f';
const BOOKINGS_DB = '438d43edb34f81c9b27fdb631f42dfc4';
const SITE = 'https://mumen313.github.io/mumen-anatomy/';
const TZ = 'Europe/Sofia';
const PRICE = { Private: 30, Group: 10 };      // € per hour · group: €50 for the whole group = €10 per seat
const GROUP_SEATS = 5;
const MIN_HOURS_AHEAD = 3;                       // slots closer than this are not bookable
const DAYS_AHEAD = 60;
const S = { free: '🟢 Available', booked: '🔴 Booked', off: '⚪ Not available' };
const WHATSAPP_GROUP = 'https://chat.whatsapp.com/H0m6wRgkIpc6Shq7w3oaTC?mode=gi_t';
const PAYPAL = 'https://paypal.me/mumenU/';
const REVOLUT = 'https://revolut.me/mumen313';

// ---------- Notion ----------
function notion_(method, path, body) {
  const token = PropertiesService.getScriptProperties().getProperty('NOTION_TOKEN');
  if (!token) throw new Error('NOTION_TOKEN is missing in Project settings › Script properties');
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = UrlFetchApp.fetch('https://api.notion.com/v1' + path, {
      method: method,
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + token, 'Notion-Version': '2022-06-28' },
      payload: body ? JSON.stringify(body) : undefined,
      muteHttpExceptions: true,
    });
    const code = res.getResponseCode();
    if (code === 429 || code >= 500) { Utilities.sleep(1000 * (attempt + 1)); continue; }
    const data = JSON.parse(res.getContentText());
    if (code >= 300) throw new Error('Notion ' + code + ': ' + (data.message || ''));
    return data;
  }
  throw new Error('Notion is busy, please try again in a minute');
}
function query_(db, body) {
  let out = [], cursor;
  do {
    const r = notion_('post', '/databases/' + db + '/query', Object.assign({ page_size: 100 }, body, cursor ? { start_cursor: cursor } : {}));
    out = out.concat(r.results);
    cursor = r.has_more ? r.next_cursor : null;
  } while (cursor);
  return out;
}
const txt_ = (p) => ((p && (p.title || p.rich_text)) || []).map((t) => t.plain_text).join('').trim();
const sel_ = (p) => (p && p.select && p.select.name) || '';
const rt_ = (s) => [{ type: 'text', text: { content: String(s || '').slice(0, 1900) } }];

function slotInfo_(page) {
  const p = page.properties;
  const start = p.Start && p.Start.date && p.Start.date.start;
  const type = sel_(p.Type) === 'Group' ? 'Group' : 'Private';
  const taken = (p['Seats taken'] && p['Seats taken'].number) || 0;
  return {
    id: page.id,
    start: start,
    type: type,
    status: sel_(p.Status),
    taken: taken,
    seatsLeft: type === 'Group' ? Math.max(0, GROUP_SEATS - taken) : (taken ? 0 : 1),
    note: txt_(p.Note),
  };
}
function bookable_(s) {
  if (!s.start || s.start.length < 11) return false;   // needs a time, not only a date
  const t = new Date(s.start).getTime();
  return s.status === S.free && s.seatsLeft > 0 && t > Date.now() + MIN_HOURS_AHEAD * 3600e3 && t < Date.now() + DAYS_AHEAD * 864e5;
}

// ---------- web app ----------
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const now = new Date().toISOString();
    const pages = query_(SLOTS_DB, {
      filter: { and: [{ property: 'Status', select: { equals: S.free } }, { property: 'Start', date: { on_or_after: now } }] },
      sorts: [{ property: 'Start', direction: 'ascending' }],
    });
    const slots = pages.map(slotInfo_).filter(bookable_).map((s) => ({ id: s.id, start: s.start, type: s.type, seatsLeft: s.seatsLeft, note: s.note }));
    return json_({ ok: true, slots: slots, prices: PRICE, groupSeats: GROUP_SEATS, tz: TZ });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, error: 'Bad request' }); }
  if (d.action) {                                                        // membership (see members part at the end)
    try { return json_(memberAction_(d)); } catch (err) { return json_({ ok: false, error: 'Something went wrong – please try again in a minute. (' + String(err.message || err).slice(0, 120) + ')' }); }
  }
  if (d.website) return json_({ ok: true, ref: 'MA-0000' });            // honeypot field filled → a bot
  const name = String(d.name || '').trim().slice(0, 80);
  const email = String(d.email || '').trim().toLowerCase().slice(0, 120);
  const whatsapp = String(d.whatsapp || '').trim().slice(0, 30);
  const topic = String(d.topic || '').trim().slice(0, 500);
  const pay = d.pay === 'Revolut' ? 'Revolut' : 'PayPal';
  if (name.length < 2) return json_({ ok: false, error: 'Please write your name.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json_({ ok: false, error: 'Please check your email address.' });
  if (!d.slotId) return json_({ ok: false, error: 'Please choose a time.' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, error: 'Many bookings right now – please try again.' });
  try {
    const slot = slotInfo_(notion_('get', '/pages/' + d.slotId));
    if (!bookable_(slot)) return json_({ ok: false, error: 'Sorry, this time was just taken. Please choose another one.', taken: true });

    const amount = PRICE[slot.type];
    const ref = 'MA-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    notion_('post', '/pages', {
      parent: { database_id: BOOKINGS_DB },
      properties: {
        Student: { title: rt_(name) },
        Email: { email: email },
        WhatsApp: { phone_number: whatsapp || null },
        Slot: { relation: [{ id: slot.id }] },
        'Lesson start': { date: { start: slot.start } },
        Type: { select: { name: slot.type } },
        'Amount €': { number: amount },
        'Pay with': { select: { name: pay } },
        Reference: { rich_text: rt_(ref) },
        Status: { select: { name: 'Pending payment' } },
        Topic: { rich_text: rt_(topic) },
      },
    });
    const taken = slot.taken + 1;
    const full = slot.type === 'Private' || taken >= GROUP_SEATS;
    notion_('patch', '/pages/' + slot.id, { properties: { 'Seats taken': { number: taken }, Status: { select: { name: full ? S.booked : S.free } } } });

    const when = fmt_(slot.start);
    const payLine = pay === 'PayPal'
      ? 'PayPal: ' + PAYPAL + amount + 'EUR  (or send to @mumenU)'
      : 'Revolut: ' + REVOLUT + '  (enter €' + amount + ' – or in the Revolut app: Mumen Uthman)';
    mail_(email, 'Your lesson booking ' + ref + ' – please pay to confirm',
      'Hi ' + name + ',\n\nthank you for booking a ' + (slot.type === 'Group' ? 'group lesson (1 seat)' : 'private lesson') + ' with me.\n\n' +
      'When: ' + when + ' (Varna time, 1 hour)\n' + (slot.note ? 'Topic: ' + slot.note + '\n' : '') +
      'Price: €' + amount + '\nReference: ' + ref + '\n\n' +
      'Please pay €' + amount + ' and write ' + ref + ' in the payment note:\n' + payLine + '\n\n' +
      'Your place is reserved now. As soon as I see your payment, you get a confirmation email with the details for the lesson.\n' +
      'If you need to change something, just reply to this email.\n\nMumen Uthman\nMumen Anatomy · ' + SITE);
    mail_(owner_(), 'New booking ' + ref + ': ' + slot.type + ' · ' + when,
      name + ' <' + email + '>' + (whatsapp ? ' · WhatsApp ' + whatsapp : '') + '\n' + slot.type + ' · ' + when + ' · €' + amount + ' via ' + pay + '\n' +
      (topic ? 'Wants to learn: ' + topic + '\n' : '') + (slot.type === 'Group' ? 'Seats taken: ' + taken + ' of ' + GROUP_SEATS + '\n' : '') +
      '\nWhen the money arrives, tick "Paid" in Notion › Mumen Anatomy › Private lessons – booking.');
    return json_({ ok: true, ref: ref, amount: amount, type: slot.type, start: slot.start, pay: pay });
  } catch (err) {
    return json_({ ok: false, error: 'Something went wrong – please try again or write me an email. (' + String(err.message || err).slice(0, 120) + ')' });
  } finally {
    lock.releaseLock();
  }
}

// ---------- every 10 minutes ----------
function sync() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    // 1) Paid → confirmation email (whatever the Status says), once per booking
    const paid = query_(BOOKINGS_DB, { filter: { and: [
      { property: 'Paid', checkbox: { equals: true } },
      { property: 'Confirmation sent', checkbox: { equals: false } },
      { property: 'Status', select: { does_not_equal: 'Cancelled' } },
    ] } });
    for (const b of paid) {
      const p = b.properties;
      const email = p.Email && p.Email.email;
      let start = p['Lesson start'] && p['Lesson start'].date && p['Lesson start'].date.start;
      const rel = (p.Slot && p.Slot.relation) || [];
      if (rel.length) {                                  // use the slot's current time (Mumen may have moved it)
        try { const s = slotInfo_(notion_('get', '/pages/' + rel[0].id)); if (s.start) start = s.start; } catch (x) {}
      }
      if (email) {
        mail_(email, 'Confirmed: your lesson on ' + fmt_(start),
          'Hi ' + txt_(p.Student) + ',\n\nI received your payment – thank you! Your ' + (sel_(p.Type) === 'Group' ? 'group lesson' : 'private lesson') + ' is confirmed.\n\n' +
          'When: ' + fmt_(start) + ' (Varna time, 1 hour)\nReference: ' + txt_(p.Reference) + '\n\n' +
          'I will send you the place or the online link before the lesson. See you soon!\n\n' +
          'Join the WhatsApp group for the lessons: ' + WHATSAPP_GROUP + '\n\nMumen Uthman\nMumen Anatomy · ' + SITE);
      }
      notion_('patch', '/pages/' + b.id, { properties: {
        Status: { select: { name: 'Confirmed' } },
        'Confirmation sent': { checkbox: true },
        'Lesson start': start ? { date: { start: start } } : undefined,
      } });
    }
    // 2) recount seats of future slots that have bookings (cancelled bookings free their seat)
    const since = new Date(Date.now() - 864e5).toISOString();
    const books = query_(BOOKINGS_DB, { filter: { property: 'Lesson start', date: { on_or_after: since } } });
    const count = {};
    for (const b of books) {
      const rel = (b.properties.Slot && b.properties.Slot.relation) || [];
      if (!rel.length) continue;
      const id = rel[0].id;
      count[id] = count[id] || 0;
      if (sel_(b.properties.Status) !== 'Cancelled') count[id]++;
    }
    for (const id in count) {
      const s = slotInfo_(notion_('get', '/pages/' + id));
      if (s.status === S.off) continue;               // Mumen closed it himself – leave it
      const cap = s.type === 'Group' ? GROUP_SEATS : 1;
      const want = count[id] >= cap ? S.booked : S.free;
      if (s.taken !== count[id] || s.status !== want) {
        notion_('patch', '/pages/' + id, { properties: { 'Seats taken': { number: count[id] }, Status: { select: { name: want } } } });
      }
    }
    // 3) membership passes: Paid → start the pass, reminders, expiry
    try { syncMembers_(); } catch (x) { Logger.log('members: ' + x); }
  } finally {
    lock.releaseLock();
  }
}

// ---------- helpers ----------
function owner_() {
  return PropertiesService.getScriptProperties().getProperty('OWNER_EMAIL') || Session.getEffectiveUser().getEmail();
}
function mail_(to, subject, body) {
  MailApp.sendEmail({ to: to, subject: subject, body: body, name: 'Mumen Anatomy', replyTo: owner_() });
}
function fmt_(iso) {
  return iso ? Utilities.formatDate(new Date(iso), TZ, "EEEE d MMMM yyyy, HH:mm") : '';
}

/** Run once by hand after pasting the code: asks for permissions and creates the 10-minute trigger. */
function setup() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sync').timeBased().everyMinutes(10).create();
  const n = query_(SLOTS_DB, { page_size: 1 }).length;
  Logger.log('OK – Notion connected, trigger created. Owner email: ' + owner_() + ' (slots found: ' + n + ')');
}

// =====================================================================
//  MEMBERSHIP PASSES  (Notion › Private lessons – booking › Members – passes)
//  Games pass €10 = all games for 3 months · Full pass €30 = everything for 1 year.
//  Students pay by PayPal/Revolut with a reference; Mumen ticks "Paid" → sync() starts the pass.
//  Login: the student types the email → gets a 6-digit code by email → the browser keeps a signed token.
//  Members with the Full pass also get the content key that unlocks the members-only pages.
// =====================================================================
const MEMBERS_DB = '43bd43edb34f81ee87aee1026c031cb1';
const KEY_PAGE = '43bd43edb34f81e6b461e07c5f0d3cd1';   // page with the content key (code block)
const PLANS = {
  games: { name: 'Games – 3 months', price: 10, months: 3, label: 'Games pass', what: 'all games of Mumen Anatomy' },
  full: { name: 'Full – 1 year', price: 30, months: 12, label: 'Full pass', what: 'everything on Mumen Anatomy – all games, read-more pages, PDF summary sheets, exam questions and flashcards' },
};
const REMIND_DAYS = 7;
const MAX_DEVICES = 2;                                   // logins per email at the same time; a new login logs out the oldest device

const today_ = () => Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
function addDays_(ymd, n) { const p = ymd.split('-').map(Number); return Utilities.formatDate(new Date(Date.UTC(p[0], p[1] - 1, p[2] + n, 12)), 'UTC', 'yyyy-MM-dd'); }
function addMonths_(ymd, n) { const p = ymd.split('-').map(Number); return Utilities.formatDate(new Date(Date.UTC(p[0], p[1] - 1 + n, p[2], 12)), 'UTC', 'yyyy-MM-dd'); }
const nice_ = (ymd) => ymd ? Utilities.formatDate(new Date(ymd + 'T12:00:00Z'), 'UTC', 'd MMMM yyyy') : '';
const planKey_ = (name) => (name === PLANS.full.name ? 'full' : name === PLANS.games.name ? 'games' : '');
const date_ = (p) => (p && p.date && p.date.start ? p.date.start.slice(0, 10) : '');
const cleanEmail_ = (s) => String(s || '').trim().toLowerCase().slice(0, 120);
const okEmail_ = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

function memberRow_(page) {
  const p = page.properties;
  return { id: page.id, name: txt_(p.Name), email: (p.Email && p.Email.email || '').toLowerCase(), plan: planKey_(sel_(p.Plan)),
    status: sel_(p.Status), paid: !!(p.Paid && p.Paid.checkbox), start: date_(p.Start), expires: date_(p.Expires),
    welcome: !!(p['Welcome sent'] && p['Welcome sent'].checkbox), reminded: !!(p['Reminder sent'] && p['Reminder sent'].checkbox),
    ref: txt_(p.Reference), amount: (p['Amount €'] && p['Amount €'].number) || 0 };
}
function rowsFor_(email) {
  return query_(MEMBERS_DB, { filter: { property: 'Email', email: { equals: email } } }).map(memberRow_);
}
/** What this email may use today: { games: 'yyyy-mm-dd'|null, full: …|null, name, pending } */
function status_(email) {
  const rows = rowsFor_(email), t = today_();
  const out = { games: null, full: null, name: '', pending: false };
  for (const r of rows) {
    if (r.name && !out.name) out.name = r.name;
    if (r.status === 'Pending payment') out.pending = true;
    if (r.status !== 'Active' || !r.expires || r.expires < t || !r.plan) continue;
    if (r.plan === 'full' && (!out.full || r.expires > out.full)) out.full = r.expires;
    if (!out.games || r.expires > out.games) out.games = r.expires;   // the Full pass includes the games
  }
  return out;
}

function contentKey_() {
  const cache = CacheService.getScriptCache();
  const c = cache.get('content-key');
  if (c) return c;
  const blocks = notion_('get', '/blocks/' + KEY_PAGE + '/children?page_size=100').results;
  const code = blocks.find((b) => b.type === 'code');
  const key = code ? code.code.rich_text.map((t) => t.plain_text).join('').trim() : '';
  if (key) cache.put('content-key', key, 21600);
  return key;
}
function secret_() {
  const props = PropertiesService.getScriptProperties();
  let s = props.getProperty('TOKEN_SECRET');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); props.setProperty('TOKEN_SECRET', s); }
  return s;
}
const b64u_ = (bytesOrStr) => Utilities.base64EncodeWebSafe(bytesOrStr).replace(/=+$/, '');
function sign_(s) { return b64u_(Utilities.computeHmacSha256Signature(s, secret_())); }
// token = email . device id . time . signature  (the device id is checked against the email's device list)
function makeToken_(email, dev) { const body = b64u_(email) + '.' + dev + '.' + Date.now(); return body + '.' + sign_(body); }
function readToken_(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 4 || sign_(parts[0] + '.' + parts[1] + '.' + parts[2]) !== parts[3]) return null;
  try { return { email: Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0] + '==='.slice((parts[0].length + 3) % 4))).getDataAsString(), dev: parts[1] }; } catch (x) { return null; }
}
// devices per email in the script properties: [{ id, at, ua }] newest last
function devices_(email) { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('dev:' + email) || '[]'); } catch (x) { return []; } }
function saveDevices_(email, list) {
  const props = PropertiesService.getScriptProperties();
  if (list.length) props.setProperty('dev:' + email, JSON.stringify(list)); else props.deleteProperty('dev:' + email);
}
function addDevice_(email, ua) {
  const lock = LockService.getScriptLock(); lock.tryLock(10000);
  try {
    const id = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
    const list = devices_(email).concat([{ id: id, at: Date.now(), ua: String(ua || '').slice(0, 40) }]);
    saveDevices_(email, list.slice(-MAX_DEVICES));       // keep only the newest ones
    return id;
  } finally { lock.releaseLock(); }
}
function removeDevice_(email, dev) { saveDevices_(email, devices_(email).filter((d) => d.id !== dev)); }
function session_(email, st, token) {
  return { ok: true, email: email, name: st.name, games: st.games, full: st.full, today: today_(), token: token, key: st.full ? contentKey_() : null, maxDevices: MAX_DEVICES };
}

function memberAction_(d) {
  const email = cleanEmail_(d.email);
  const cache = CacheService.getScriptCache();
  if (d.action === 'join') {
    if (d.website) return { ok: true, ref: 'MA-0000' };              // honeypot → bot
    const plan = PLANS[d.plan] ? d.plan : '';
    const name = String(d.name || '').trim().slice(0, 80);
    const pay = d.pay === 'Revolut' ? 'Revolut' : 'PayPal';
    if (!plan) return { ok: false, error: 'Please choose a pass.' };
    if (name.length < 2) return { ok: false, error: 'Please write your name.' };
    if (!okEmail_(email)) return { ok: false, error: 'Please check your email address.' };
    const P = PLANS[plan];
    // same email + pass already waiting for payment → reuse that reference instead of a second row
    const waiting = rowsFor_(email).find((r) => r.plan === plan && r.status === 'Pending payment' && !r.paid);
    const ref = waiting ? waiting.ref : 'MA-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    if (!waiting) {
      notion_('post', '/pages', { parent: { database_id: MEMBERS_DB }, properties: {
        Name: { title: rt_(name) }, Email: { email: email }, Plan: { select: { name: P.name } }, 'Amount €': { number: P.price },
        'Pay with': { select: { name: pay } }, Reference: { rich_text: rt_(ref) }, Status: { select: { name: 'Pending payment' } },
      } });
      mail_(owner_(), 'New ' + P.label + ' ' + ref + ': ' + name + ' (€' + P.price + ' via ' + pay + ')',
        name + ' <' + email + '> wants the ' + P.label + ' (€' + P.price + ', ' + P.months + ' months) and pays with ' + pay + '.\n\n' +
        'When the money with the note ' + ref + ' arrives, tick "Paid" in Notion › Mumen Anatomy › Private lessons – booking › Members – passes.\nThe pass then starts automatically within 10 minutes.');
    }
    mail_(email, 'Your ' + P.label + ' ' + ref + ' – please pay to activate it',
      'Hi ' + name + ',\n\nthank you for choosing the ' + P.label + ' of Mumen Anatomy: ' + P.what + ' for ' + (P.months === 12 ? '1 year' : P.months + ' months') + '.\n\n' +
      'Please send €' + P.price + ' and write ' + ref + ' in the payment note:\n' + payLines_(P.price, pay) + '\n\n' +
      'As soon as I see your payment I activate your pass and you get an email. Then log in with this email address here:\n' + SITE + 'account/\n\n' +
      'There is no automatic renewal – the pass simply ends after ' + (P.months === 12 ? '1 year' : P.months + ' months') + '.\n' +
      'Questions? Just reply to this email.\n\nMumen Uthman\nMumen Anatomy · ' + SITE);
    return { ok: true, ref: ref, amount: P.price, plan: plan, pay: pay, again: !!waiting };
  }
  if (d.action === 'code') {
    if (!okEmail_(email)) return { ok: false, error: 'Please check your email address.' };
    if (cache.get('sent:' + email)) return { ok: true, again: true };       // a code was sent less than a minute ago
    const st = status_(email);
    if (!st.games) return { ok: false, error: st.pending
      ? 'Your pass is not active yet – I activate it as soon as I see your payment (you get an email). Please check that the reference is in the payment note.'
      : 'There is no active pass for this email. Check the spelling, or get a pass below.', nopass: true, pending: st.pending };
    const code = String(Math.floor(100000 + Math.random() * 900000));
    cache.put('code:' + email, code, 900);
    cache.put('tries:' + email, '0', 900);
    cache.put('sent:' + email, '1', 60);
    mail_(email, code + ' is your Mumen Anatomy login code',
      'Your login code: ' + code + '\n\nType it on the website within 15 minutes. If you did not ask for it, you can ignore this email.\n\nMumen Anatomy · ' + SITE);
    return { ok: true };
  }
  if (d.action === 'verify') {
    const want = cache.get('code:' + email);
    const tries = Number(cache.get('tries:' + email) || 0);
    if (!want || tries >= 5) return { ok: false, error: 'This code has expired. Please ask for a new one.', expired: true };
    if (String(d.code || '').replace(/\D/g, '') !== want) { cache.put('tries:' + email, String(tries + 1), 900); return { ok: false, error: 'Wrong code – please check the email again.' }; }
    cache.remove('code:' + email);
    const st = status_(email);
    if (!st.games) return { ok: false, error: 'Your pass is not active (any more).', nopass: true };
    const before = devices_(email).length;
    const dev = addDevice_(email, d.device);
    const res = session_(email, st, makeToken_(email, dev));
    if (before >= MAX_DEVICES) res.kickedOther = true;      // the oldest device was logged out
    return res;
  }
  if (d.action === 'me') {
    const t = readToken_(d.token);
    if (!t) return { ok: false, error: 'Please log in again.', logout: true };
    if (!devices_(t.email).some((x) => x.id === t.dev)) return { ok: false, logout: true, kicked: true,
      error: 'You were logged out on this device because your email was used to log in on ' + MAX_DEVICES + ' other devices. A pass works on ' + MAX_DEVICES + ' devices at the same time.' };
    const st = status_(t.email);
    if (!st.games) return { ok: true, email: t.email, name: st.name, games: null, full: null, today: today_(), token: d.token, key: null, pending: st.pending };
    return session_(t.email, st, d.token);
  }
  if (d.action === 'logout') {
    const t = readToken_(d.token);
    if (t) removeDevice_(t.email, t.dev);
    return { ok: true };
  }
  return { ok: false, error: 'Unknown action' };
}

function payLines_(amount, pay) {
  const pp = 'PayPal: ' + PAYPAL + amount + 'EUR  (or send to @mumenU)';
  const rv = 'Revolut: ' + REVOLUT + '  (enter €' + amount + ' – or in the Revolut app: Mumen Uthman)';
  return pay === 'Revolut' ? rv + '\n' + pp : pp + '\n' + rv;
}

/** Called from sync() every 10 minutes. */
function syncMembers_() {
  const t = today_();
  const all = query_(MEMBERS_DB, { filter: { or: [
    { property: 'Status', select: { equals: 'Active' } },
    { and: [{ property: 'Paid', checkbox: { equals: true } }, { property: 'Welcome sent', checkbox: { equals: false } }] },
  ] } }).map(memberRow_);
  const latestActive = (email, plan, exceptId) => all.filter((r) => r.email === email && r.plan === plan && r.status === 'Active' && r.id !== exceptId && r.expires)
    .reduce((m, r) => (r.expires > m ? r.expires : m), '');

  // 1) Paid → start the pass (after the current one of the same kind, if it is still running)
  for (const r of all.filter((x) => x.paid && !x.welcome && x.status !== 'Cancelled' && x.plan)) {
    const P = PLANS[r.plan];
    const prev = latestActive(r.email, r.plan, r.id);
    const start = r.start || (prev && prev >= t ? addDays_(prev, 1) : t);
    const expires = r.expires || addDays_(addMonths_(start, P.months), -1);
    notion_('patch', '/pages/' + r.id, { properties: {
      Status: { select: { name: 'Active' } }, Start: { date: { start: start } }, Expires: { date: { start: expires } },
      'Welcome sent': { checkbox: true }, 'Reminder sent': { checkbox: false },
    } });
    r.status = 'Active'; r.start = start; r.expires = expires; r.welcome = true; r.reminded = false;
    if (r.email) mail_(r.email, 'Your ' + P.label + ' is active – welcome to Mumen Anatomy!',
      'Hi ' + r.name + ',\n\nI received your payment – thank you! Your ' + P.label + ' is now active' + (start > t ? ' from ' + nice_(start) + ' (right after your current pass)' : '') + '.\n\n' +
      'It includes ' + P.what + '.\nValid until: ' + nice_(expires) + '\n\n' +
      'Log in with this email address (you get a 6-digit code by email):\n' + SITE + 'account/\n\n' +
      'Join the WhatsApp community too: https://chat.whatsapp.com/H0SbSjHP0yfFBNV2yWgwD7\n\nGood luck with your studies!\nMumen Uthman\nMumen Anatomy · ' + SITE);
  }
  // 2) reminder 7 days before the end · 3) expired → lock
  for (const r of all.filter((x) => x.status === 'Active' && x.expires && x.plan)) {
    const P = PLANS[r.plan];
    const renewed = latestActive(r.email, r.plan, r.id) > r.expires;
    if (r.expires < t) {
      notion_('patch', '/pages/' + r.id, { properties: { Status: { select: { name: 'Expired' } } } });
      if (!renewed && r.email) mail_(r.email, 'Your ' + P.label + ' has ended',
        'Hi ' + r.name + ',\n\nyour ' + P.label + ' of Mumen Anatomy ended on ' + nice_(r.expires) + '. Your progress in the games stays saved in your browser.\n\n' +
        'If you want to continue, get a new pass here: ' + SITE + 'membership/\n\nThank you for learning with me!\nMumen Uthman');
    } else if (!r.reminded && r.expires <= addDays_(t, REMIND_DAYS)) {
      notion_('patch', '/pages/' + r.id, { properties: { 'Reminder sent': { checkbox: true } } });
      if (!renewed && r.email) mail_(r.email, 'Your ' + P.label + ' ends on ' + nice_(r.expires),
        'Hi ' + r.name + ',\n\na short reminder: your ' + P.label + ' of Mumen Anatomy ends on ' + nice_(r.expires) + '.\n\n' +
        'To continue without a break, choose your pass again here (same email address): ' + SITE + 'membership/\n\n' +
        'If you renew before the end, the new pass starts the day after the old one ends – you lose no days.\n\nMumen Uthman\nMumen Anatomy · ' + SITE);
    }
  }
}

/** Run once by hand to check the membership part: reads the Members list and the content key. */
function testMembers() {
  const n = query_(MEMBERS_DB, { page_size: 1 }).length;
  Logger.log('Members list OK (rows found: ' + n + '), content key ' + (contentKey_() ? 'found' : 'MISSING') + ', token secret ready: ' + !!secret_());
}
