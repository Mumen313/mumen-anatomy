// Study partner matching test. Run: node test/partner.mjs
import assert from 'node:assert/strict';
import { makeBackend } from './mock-backend.mjs';
const base = { subject: 'Anatomy', year: 1, time: 'Evenings', uni: 'MU Varna', langs: ['English'], agree: true };
const join = (B, token, name, x = {}) => B.post({ action: 'partner_join', token, name, ...base, ...x });
const get = (B, token) => B.post({ action: 'partner_get', token });
const leave = (B, token, x = {}) => B.post({ action: 'partner_leave', token, ...x });
const age = (B, days) => B.partners().forEach((p) => { p.created_time = new Date(Date.now() - days * 864e5).toISOString(); });
{ // match, emails, reply goes to the partner, end, never the same again
  const B = makeBackend(), h = B.student('helena@x.de'), a = B.student('hanthula@x.de'), c = B.student('carl@x.de');
  assert.equal(get(B, h).status, 'none');
  assert.equal(join(B, h, 'Helena', { strong: 'epithelium' }).status, 'waiting');
  assert.equal(join(B, h, 'Helena').status, 'waiting'); assert.equal(B.partners().length, 1);
  const r = join(B, a, 'Hanthula http://spam.de x', { weak: 'Epithelium' });
  assert.equal(r.status, 'matched'); assert.equal(r.partner.email, 'helena@x.de');
  assert.equal(get(B, h).partner.name, 'Hanthula x');
  assert.equal(B.mails.length, 2);
  assert.equal(B.mails.find((m) => m.to === 'helena@x.de').replyTo, 'hanthula@x.de');
  assert.equal(join(B, c, 'Carl').status, 'waiting');                    // both taken: 1:1 only
  assert.equal(leave(B, h, { report: 'rude' }).reported, true);
  assert.equal(get(B, a).status, 'none'); assert.equal(B.mails.length, 4);
  assert.ok(B.mails.find((m) => m.to === 'owner@test.de').body.includes('rude'));
  assert.ok(!B.mails.find((m) => m.to === 'hanthula@x.de' && /ended/.test(m.subject)).body.includes('rude'));
  leave(B, c);
  assert.equal(join(B, h, 'Helena').status, 'waiting'); assert.equal(leave(B, h).status, 'none');
  assert.equal(join(B, h, 'Helena').status, 'waiting');
  assert.equal(join(B, a, 'Hanthula').status, 'waiting');
  age(B, 5); B.sync(); assert.equal(get(B, h).status, 'waiting');
  assert.equal(join(B, c, 'Carl').status, 'matched');
}
{ // subject only matters for 2 days; language always matters
  const B = makeBackend(), a = B.student('a@x.de'), b = B.student('b@x.de'), c = B.student('c@x.de');
  join(B, a, 'Anna'); assert.equal(join(B, b, 'Ben', { subject: 'Physiology' }).status, 'waiting');
  assert.equal(join(B, c, 'Cem', { langs: ['Turkish'] }).status, 'waiting');
  B.sync(); assert.equal(get(B, a).status, 'waiting');
  age(B, 3); B.sync(); assert.equal(get(B, a).partner.name, 'Ben'); assert.equal(get(B, b).partner.name, 'Anna');
  assert.equal(get(B, c).status, 'waiting'); assert.deepEqual(B.logs, []);
}
{ // best fit wins; expired passes and wrong tokens stay out; cleanup
  const B = makeBackend(), a = B.student('a@x.de'), b = B.student('b@x.de'), c = B.student('c@x.de');
  join(B, a, 'Anna', { subject: 'Any subject', year: 4 }); join(B, b, 'Ben', { subject: 'Biochemistry', langs: ['German'] });
  assert.equal(join(B, c, 'Cleo', { subject: 'Biochemistry', langs: ['German', 'English'] }).partner.name, 'Ben');
  B.pages.find((p) => p.properties.Email.email === 'a@x.de').properties.Expires.date.start = '2020-01-01';
  assert.equal(get(B, a).nopass, true); assert.equal(get(B, 'bad').logout, true);
  const d = B.student('d@x.de'); assert.equal(join(B, d, 'Dina', { subject: 'Any subject' }).status, 'waiting');
  assert.equal(join(B, d, 'Dina', { agree: false }).status, 'waiting');
  B.partners().forEach((p) => { p.last_edited_time = '2020-01-01'; if (p.properties['Matched at']?.date) p.properties['Matched at'].date.start = '2020-01-01'; });
  B.sync(); assert.equal(B.partners().length, 1);
  const e = B.student('e@x.de');
  assert.match(join(B, e, 'E').error, /name/); assert.match(join(B, e, 'Eva', { langs: [] }).error, /language/); assert.match(join(B, e, 'Eva', { agree: false }).error, /tick/);
}
console.log('PARTNER TEST OK');
