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
