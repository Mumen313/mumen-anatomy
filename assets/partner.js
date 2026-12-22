// Mumen Anatomy – study partner page (study-partner/). Needs a login (assets/members.js) and the STUDY PARTNER part of booking/Code.gs.
(function () {
  const root = document.getElementById('sp');
  if (!root) return;
  const API = root.dataset.endpoint, DISCORD = /^https:\/\/(discord\.gg|discord\.com)\//.test(root.dataset.discord) ? root.dataset.discord : '';
  const BASE = location.pathname.replace(/study-partner\/.*$/, '');
  const $ = (id) => document.getElementById(id), box = $('spBox'), form = $('spForm'), load = $('spLoad');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const session = () => window.MumenMembers && window.MumenMembers.session();
  async function call(action, extra) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, token: session().token }, extra)) });
    return r.json();
  }
  function show(html) { load.hidden = true; form.hidden = html !== null; box.hidden = html === null; box.innerHTML = html || ''; }

  function guest() {
    show(`<h2>For students with a pass</h2><p>A study partner is included in the Games pass and the Full pass. You need the login so that only real students are matched.</p>
      <div class="btns"><a class="btn primary" href="${BASE}account/">Log in</a><a class="btn" href="${BASE}membership/">See the passes</a></div>`);
  }
  function problem(msg) {
    show(`<p>${esc(msg)}</p><div class="btns"><button type="button" class="btn" id="spRetry">Try again</button></div>`);
    $('spRetry').onclick = start;
  }
  function openForm(note) {
    show(null);
    const s = session();
    if (!form.elements.name.value && s.name) form.elements.name.value = s.name.split(' ')[0];
    suggestTopics();
    $('spErr').textContent = note || '';
  }
  // suggestion from the games in this browser – the student sees it and can change it before sending
  function suggestTopics() {
    if (form.dataset.filled) return;
    form.dataset.filled = '1';
    try {
      const all = JSON.parse(localStorage.getItem('ma-progress') || '{}');
      const areas = Object.values(all).flatMap((g) => g.areas || []).filter((a) => a.name && a.score > 0).sort((a, b) => b.score - a.score);
      const best = areas[0], low = areas[areas.length - 1];
      if (best && best.score >= 0.6) form.strong.value = String(best.name).slice(0, 80);
      if (low && low.score < 0.6) form.weak.value = String(low.name).slice(0, 80);
      if (form.strong.value || form.weak.value) { form.querySelector('.sp-more').open = true; $('spHint').textContent = 'I suggested this from your games. Change it or delete it if you like.'; }
    } catch (e) {}
  }
  function waiting(d) {
    show(`<h2>⏳ I'm looking for your partner</h2><p>You are on the list for <b>${esc(d.subject)}</b>. As soon as somebody fits, you both get an email. You can close this page.</p>
      <p>After 2 days I also match you with a student who chose another subject. It goes faster if you invite a classmate to join.</p>
      <div class="btns"><button type="button" class="btn" id="spAgain">Check again</button><button type="button" class="btn" id="spStop">Stop looking</button></div><p class="lx-err" id="spBoxErr" role="alert"></p>`);
    $('spAgain').onclick = start;
    $('spStop').onclick = (e) => leave(e.target, {});
  }
  function matched(d) {
    const p = d.partner, row = (k, v) => (v ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : '');
    const mail = `mailto:${encodeURIComponent(p.email).replace('%40', '@')}?subject=${encodeURIComponent('Study partner – Mumen Anatomy')}&body=${encodeURIComponent('Hi ' + p.name + ',\n\nwe are study partners on Mumen Anatomy! When do you have 30 minutes this week?\n\n')}`;
    show(`<p>🎉 You have a study partner:</p><div class="sp-card"><h2>${esc(p.name)}</h2><dl>${row('Email', p.email)}${row('University', p.uni)}${row('Year', p.year)}${row('Subject', p.subject)}${row('Languages', (p.langs || []).join(', '))}${row('Best time', p.time)}${row('Can explain', p.strong)}${row('Wants help with', p.weak)}</dl></div>
      <div class="btns"><a class="btn primary" href="${esc(mail)}">Write to ${esc(p.name)}</a>${DISCORD ? `<a class="btn" href="${esc(DISCORD)}" target="_blank" rel="noopener">Meet on our Discord</a>` : ''}</div>
      <p>${DISCORD ? 'Agree on a time, then meet in a free study room on the Mumen Anatomy Discord.' : 'Agree on a time and meet wherever you both like: WhatsApp, Zoom or FaceTime.'}</p>
      <p class="lx-small">You don't know each other yet, so keep it about studying and don't send money, documents or passwords.</p>
      <details class="sp-end"><summary>It doesn't fit, or something is wrong</summary>
        <p>If you end it, ${esc(p.name)} gets a short, friendly email and you can look for somebody new.</p>
        <label>Report a problem to Mumen <small>(optional – ${esc(p.name)} does not see this)</small><textarea id="spReport" rows="3" maxlength="1000"></textarea></label>
        <div class="btns"><button type="button" class="btn" id="spEnd">End this partnership</button></div></details><p class="lx-err" id="spBoxErr" role="alert"></p>`);
    $('spEnd').onclick = (e) => { if (confirm('End the partnership with ' + p.name + '?')) leave(e.target, { report: $('spReport').value }); };
  }
  async function leave(btn, extra) {
    btn.disabled = true;
    try {
      const d = await call('partner_leave', extra);
      if (!d.ok) throw new Error(d.error);
      openForm(d.reported ? 'Thank you – I received your report and will look at it.' : '');
    } catch (e) { btn.disabled = false; $('spBoxErr').textContent = e.message || 'No connection – please try again.'; }
  }
  function render(d) {
    if (d.ok && d.status === 'matched') return matched(d);
    if (d.ok && d.status === 'waiting') return waiting(d);
    if (d.ok && d.status === 'none') return openForm();
    if (d.logout || d.nopass) return guest();
    if (/Unknown action/.test(d.error || '')) return show('<h2>Opening very soon</h2><p>The study partner is almost ready. Please come back in a day or two.</p>');
    problem(d.error || 'Something went wrong – please try again.');
  }
  async function start() {
    const s = session(), M = window.MumenMembers;
    if (!s || !s.token || !API || !(M.has('games') || M.has('full'))) return guest();
    load.hidden = false; form.hidden = box.hidden = true;
    try { render(await call('partner_get')); } catch (e) { problem('No connection – please try again.'); }
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form), err = $('spErr'), b = $('spSend');
    err.textContent = '';
    if (String(f.get('name')).trim().length < 2) { err.textContent = 'Please write your first name.'; return; }
    if (!f.getAll('langs').length) { err.textContent = 'Please choose at least one language.'; return; }
    if (!f.get('agree')) { err.textContent = 'Please tick the box above the button.'; return; }
    b.disabled = true; b.textContent = 'Looking for a partner…';
    try {
      const d = await call('partner_join', { name: f.get('name'), subject: f.get('subject'), year: f.get('year'), time: f.get('time'), uni: f.get('uni'), langs: f.getAll('langs'), strong: f.get('strong'), weak: f.get('weak'), agree: true });
      if (d.ok || d.logout || d.nopass) { render(d); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); } else err.textContent = d.error;
    } catch (x) { err.textContent = 'No connection – please try again.'; }
    finally { b.disabled = false; b.textContent = 'Find my partner'; }
  });
  // members.js comes later in the page: wait until all deferred scripts have run
  const go = () => (window.MA_READY || Promise.resolve()).then(start, start);
  if (document.readyState === 'complete') go(); else document.addEventListener('DOMContentLoaded', go);
})();
