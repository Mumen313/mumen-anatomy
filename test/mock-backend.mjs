// Runs booking/Code.gs in Node with an in-memory Notion and Google (used by test/partner.mjs).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
export function makeBackend() {
  const pages = [], mails = [], props = { NOTION_TOKEN: 'x', OWNER_EMAIL: 'owner@test.de' }, cache = {};
  let n = 0;
  const norm = (p) => { const o = {}; for (const k in p) { const v = p[k]; o[k] = v.title || v.rich_text ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, b.map((t) => ({ plain_text: t.text.content }))])) : v; } return o; };
  const test = (pg, f) => {
    if (!f) return true;
    if (f.and) return f.and.every((x) => test(pg, x));
    if (f.or) return f.or.some((x) => test(pg, x));
    if (f.timestamp) return pg[f.timestamp] < f[f.timestamp].before;
    const v = pg.properties[f.property];
    if (f.email) return (v && v.email) === f.email.equals;
    if (f.select) return ((v && v.select && v.select.name) || null) === f.select.equals;
    if (f.checkbox) return !!(v && v.checkbox) === f.checkbox.equals;
    if (f.date) { const d = v && v.date && v.date.start; return !!d && (f.date.before ? d < f.date.before : d >= f.date.on_or_after); }
    throw new Error('filter? ' + JSON.stringify(f));
  };
  const api = (method, path, body) => {
    let m;
    if ((m = path.match(/^\/databases\/(.+)\/query$/))) {
      let r = pages.filter((p) => !p.archived && p.db === m[1] && test(p, body.filter));
      if (body.sorts) r = r.slice().sort((a, b) => (a.seq - b.seq) * (body.sorts[0].direction === 'descending' ? -1 : 1));
      return { results: JSON.parse(JSON.stringify(r)), has_more: false };
    }
    if (method === 'post') { const t = new Date().toISOString(), p = { id: 'p' + ++n, seq: n, db: body.parent.database_id, created_time: t, last_edited_time: t, properties: norm(body.properties) }; pages.push(p); return JSON.parse(JSON.stringify(p)); }
    const p = pages.find((x) => x.id === path.split('/')[2]);
    if (method === 'patch') { if (body.archived) p.archived = true; Object.assign(p.properties, norm(body.properties || {})); p.last_edited_time = new Date().toISOString(); }
    return JSON.parse(JSON.stringify(p || { results: [] }));
  };
  const g = {
    console, Logger: { log: (x) => g.logs.push(String(x)) }, logs: [],
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: (k) => { delete props[k]; } }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: (k) => { delete cache[k]; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: {}, createTextOutput: (s) => ({ setMimeType: () => s }) },
    MailApp: { sendEmail: (m) => mails.push(m) },
    UrlFetchApp: { fetch: (u, o) => { const r = api(o.method, u.replace('https://api.notion.com/v1', ''), o.payload ? JSON.parse(o.payload) : {}); return { getResponseCode: () => 200, getContentText: () => JSON.stringify(r) }; } },
    Utilities: { getUuid: () => crypto.randomUUID(), sleep() {}, base64EncodeWebSafe: (x) => Buffer.from(x).toString('base64url'), base64DecodeWebSafe: (s) => Buffer.from(s.replace(/=/g, ''), 'base64url'), newBlob: (b) => ({ getDataAsString: () => b.toString() }), computeHmacSha256Signature: (s, k) => crypto.createHmac('sha256', k).update(s).digest(), formatDate: (d) => d.toISOString().slice(0, 10) },
  };
  vm.createContext(g);
  vm.runInContext(readFileSync(new URL('../booking/Code.gs', import.meta.url), 'utf8') + '\nthis.X={makeToken_,addDevice_,syncPartners_,MEMBERS_DB,PARTNERS_DB};', g);
  const post = (b) => JSON.parse(g.doPost({ postData: { contents: JSON.stringify(b) } }));
  const student = (email, expires = '2099-01-01') => {
    api('post', '/pages', { parent: { database_id: g.X.MEMBERS_DB }, properties: { Name: { title: [{ text: { content: email.split('@')[0] } }] }, Email: { email }, Plan: { select: { name: 'Games – 3 months' } }, Status: { select: { name: 'Active' } }, Expires: { date: { start: expires } } } });
    return g.X.makeToken_(email, g.X.addDevice_(email, 'test'));
  };
  return { post, student, pages, mails, sync: () => g.X.syncPartners_(), logs: g.logs, partners: () => pages.filter((p) => p.db === g.X.PARTNERS_DB && !p.archived) };
}
