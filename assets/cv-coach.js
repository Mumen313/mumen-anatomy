/* Cardiovascular Midterm II coach – Mumen Anatomy
   Retrieval practice + spaced repetition + interleaved exam drill + confidence calibration.
   Modes: full coach (#cvm) · lecture checklist (.cvm-lec[data-lec]) · section badges (.cvm-badge[data-ids]) */
(function () {
  const KEY = 'ma-cvm';
  const DAY = 864e5;
  const BOX = [0, 1, 3, 7, 14, 30]; // days until next review for box 1..5
  const W = window, D = document;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const G = () => W.MAGame || { sfx: new Proxy({}, { get: () => () => {} }), confetti() {}, shuffle: (a) => a.sort(() => Math.random() - 0.5) };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const paras = (a) => { const ss = a.split(/(?<=[.!?])\s+(?=[A-Z])/); const out = []; for (let i = 0; i < ss.length; i += 2) out.push(ss.slice(i, i + 2).join(' ')); return out.map((x) => `<p>${esc(x)}</p>`).join(''); };
  const today = () => new Date().toISOString().slice(0, 10);

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
  let S = load();
  S.it = S.it || {}; S.mq = S.mq || {}; S.days = S.days || {}; S.goal = S.goal || 20; S.sw = S.sw || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} maReport(true); };
  function maReport(active) {
    if (!W.MAReport || !DATA) return;
    const val = (id) => { const r = S.it[id]; return !r || !r.n ? 0 : Math.min(r.b || 0, 4) / 4; };
    W.MAReport('cv-midterm', { name: 'Cardiovascular Midterm Coach', href: 'games/cv-midterm/', subject: 'physiology', year: 2,
      total: ITEMS.length, done: ITEMS.filter((i) => status(i.id) !== 'new').length, mastered: ITEMS.filter((i) => status(i.id) === 'solid').length,
      due: ITEMS.filter((i) => due(i.id)).length, score: ITEMS.reduce((a, i) => a + val(i.id), 0) / (ITEMS.length || 1),
      areas: DATA.chapters.map((c) => ({ name: 'Cardiovascular · ' + (c.title || c.name || c.id), score: c.items.reduce((a, i) => a + val(i.id), 0) / (c.items.length || 1), n: c.items.length, href: 'games/cv-midterm/' })) }, active);
  }

  const status = (id) => { const r = S.it[id]; if (!r || !r.n) return 'new'; if (r.b >= 3) return 'solid'; if (r.b >= 2) return 'ok'; return 'weak'; };
  const STXT = { new: 'not started', weak: 'shaky', ok: 'learning', solid: 'solid' };
  const due = (id) => { const r = S.it[id]; return r && r.n && r.due <= Date.now(); };
  const daysLeft = () => { if (!S.exam) return null; const d = Math.ceil((new Date(S.exam + 'T08:00').getTime() - Date.now()) / DAY); return d; };

  const ROOT = D.getElementById('cvm');
  const BASE = (ROOT && ROOT.dataset.base) || (D.querySelector('[data-cvm-base]') || {}).dataset?.cvmBase || '/';
  let DATA, ITEMS = [], BY = {}, CH = {};

  fetch(BASE + 'games/cv-midterm/syllabus.json').then((r) => r.json()).then((d) => {
    DATA = d;
    d.chapters.forEach((c, ci) => c.items.forEach((it) => { it.ch = c; it.ci = ci; ITEMS.push(it); BY[it.id] = it; CH[c.id] = c; }));
    D.querySelectorAll('.cvm-dot[data-id]').forEach(paintDot);
    D.querySelectorAll('.cvm-lec').forEach(lecBox);
    maReport(false);
    if (ROOT) boot();
  }).catch(() => { if (ROOT) ROOT.innerHTML = '<p>Could not load the syllabus – please reload the page.</p>'; });

  function paintDot(el) { const s = status(el.dataset.id); el.className = 'cvm-dot s-' + s; el.title = STXT[s]; }
  function lecBox(box) {
    const ids = [...box.querySelectorAll('[data-id]')].map((e) => e.dataset.id);
    const solid = ids.filter((i) => status(i) === 'solid').length;
    const p = box.querySelector('.cvm-lec-p'); if (p) p.textContent = `${solid} / ${ids.length} solid`;
  }

  /* ---------------- scheduling ---------------- */
  function rate(id, g) { // g: 0 again, 1 almost, 2 knew
    const r = S.it[id] || { b: 0, n: 0, lap: 0 };
    r.n++; r.last = Date.now();
    if (g === 0) { r.b = 1; r.lap = (r.lap || 0) + 1; r.due = Date.now() + 10 * 60e3; }
    else if (g === 1) { r.b = Math.max(1, Math.min(r.b, 2)); r.due = Date.now() + DAY * 0.9; }
    else { r.b = Math.min(5, (r.b || 0) + (r.b === 0 ? 2 : 1)); r.due = Date.now() + BOX[r.b] * DAY * 0.95; }
    const dl = daysLeft();
    if (dl != null && dl > 1 && g > 0) { const lim = new Date(S.exam + 'T08:00').getTime() - DAY; if (r.due > lim) r.due = Math.max(Date.now() + DAY * 0.9, lim); }
    S.it[id] = r; bump(); save();
  }
  function bump() { const t = today(); S.days[t] = (S.days[t] || 0) + 1; }
  function streak() { let n = 0; for (let d = new Date(); ; d = new Date(d - DAY)) { const k = d.toISOString().slice(0, 10); if (S.days[k]) n++; else if (k !== today()) break; if (n > 400) break; } return n; }
  function newQuota() {
    const left = ITEMS.filter((i) => status(i.id) === 'new').length; if (!left) return 0;
    const dl = daysLeft(); if (dl == null || dl <= 0) return Math.min(left, 8);
    return Math.min(left, Math.max(4, Math.ceil(left / Math.max(1, dl - 2))));
  }
  function todayQueue() {
    const dueIds = shuffle(ITEMS.filter((i) => due(i.id)).map((i) => i.id)); // interleaved reviews
    const fresh = ITEMS.filter((i) => status(i.id) === 'new').slice(0, newQuota()).map((i) => i.id); // new in syllabus order
    const q = []; let a = 0, b = 0; // mix: 2 reviews, 1 new
    while (a < dueIds.length || b < fresh.length) { if (a < dueIds.length) q.push(dueIds[a++]); if (a < dueIds.length) q.push(dueIds[a++]); if (b < fresh.length) q.push(fresh[b++]); }
    return q;
  }
  function readiness() {
    const rec = ITEMS.reduce((s, i) => s + Math.min((S.it[i.id] || {}).b || 0, 4) / 4, 0) / ITEMS.length;
    const m = Object.values(S.mq); const tot = m.reduce((s, x) => s + x.r + x.w, 0);
    const acc = tot ? m.reduce((s, x) => s + x.r, 0) / tot : null;
    return { rec, acc, all: acc == null ? rec : rec * 0.7 + acc * 0.3 };
  }
  function chStat(c) {
    const n = c.items.length; const solid = c.items.filter((i) => status(i.id) === 'solid').length; const started = c.items.filter((i) => status(i.id) !== 'new').length;
    const qs = DATA.mcq.filter((q) => BY[q.i].ch === c); let r = 0, w = 0; qs.forEach((q) => { const k = S.mq[DATA.mcq.indexOf(q)]; if (k) { r += k.r; w += k.w; } });
    return { n, solid, started, acc: r + w ? r / (r + w) : null, rec: c.items.reduce((s, i) => s + Math.min((S.it[i.id] || {}).b || 0, 4) / 4, 0) / n };
  }

  /* ---------------- shell ---------------- */
  let view = 'today', sess = null;
  function boot() {
    const p = new URLSearchParams(location.search);
    ROOT.innerHTML = `<div class="cvm-top" id="cvmTop"></div>
      <div class="px-top"><div class="px-modes" id="cvmTabs"><button data-v="today">🎯 Today</button><button data-v="map">🗺️ Syllabus</button><button data-v="drill">⚡ Exam drill</button><button data-v="ready">📊 Readiness</button></div><button type="button" class="px-sound" id="cvmSnd" aria-label="Sound">🔊</button></div>
      <div id="cvmMain" aria-live="polite"></div>`;
    if (W.MAGame) W.MAGame.sound(D.getElementById('cvmSnd')); else D.getElementById('cvmSnd').remove();
    D.getElementById('cvmTabs').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) go(b.dataset.v); };
    if (p.get('item') && BY[p.get('item')]) return study([p.get('item')], 'Syllabus item');
    if (p.get('lec')) { const l = +p.get('lec'); const ids = ITEMS.filter((i) => i.L.some((x) => x[2].startsWith(lecPath(l)))).map((i) => i.id); if (ids.length) return study(sortDue(ids), 'Lecture ' + l + ' – exam points'); }
    if (p.get('ch') && CH[p.get('ch')]) return study(sortDue(CH[p.get('ch')].items.map((i) => i.id)), CH[p.get('ch')].title);
    go(Object.keys(S.it).length ? 'today' : 'map');
  }
  const lecPath = (l) => ({ 8: 'physiology/cardiac-muscle', 9: 'physiology/the-electrocardiogram', 10: 'physiology/cardiac-cycle', 11: 'physiology/cardiac-output', 12: 'physiology/microcirculation', 13: 'physiology/control-of-blood-flow', 14: 'physiology/regulation-of-arterial' }[l] || 'x');
  function sortDue(ids) { const o = { weak: 0, new: 1, ok: 2, solid: 3 }; return ids.slice().sort((a, b) => (due(b) - due(a)) || (o[status(a)] - o[status(b)])); }
  function top() {
    const r = readiness(), dl = daysLeft(), t = S.days[today()] || 0, st = streak(), pct = Math.round(r.all * 100);
    const ring = `<svg viewBox="0 0 44 44" class="cvm-ring"><circle cx="22" cy="22" r="18" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="22" cy="22" r="18" fill="none" stroke="${pct >= 80 ? '#2e9e6b' : pct >= 50 ? '#d4a017' : '#c0392b'}" stroke-width="5" stroke-dasharray="${(113 * r.all).toFixed(1)} 113" transform="rotate(-90 22 22)" stroke-linecap="round"/><text x="22" y="26" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${pct}%</text></svg>`;
    D.getElementById('cvmTop').innerHTML = `<div class="cvm-tile">${ring}<span><b>Exam readiness</b><small>${pct < 30 ? 'Start small – 20 cards a day wins.' : pct < 60 ? 'Good start – keep the streak.' : pct < 80 ? 'Strong – now drill the weak spots.' : 'Exam-ready. Keep reviewing.'}</small></span></div>
      <div class="cvm-tile"><span class="cvm-big">${dl == null ? '📅' : dl > 0 ? dl : dl === 0 ? '🔥' : '✔'}</span><span><b>${dl == null ? 'Set your exam date' : dl > 0 ? `day${dl === 1 ? '' : 's'} to the midterm` : dl === 0 ? 'Exam today – bismillah!' : 'Exam passed'}</b><input type="date" id="cvmDate" value="${S.exam || ''}" aria-label="Exam date"></span></div>
      <div class="cvm-tile"><span class="cvm-big">${t >= S.goal ? '✅' : '🎯'}</span><span><b>${t} / ${S.goal} today</b><small>🔥 ${st}-day streak</small></span></div>`;
    D.getElementById('cvmDate').onchange = (e) => { S.exam = e.target.value || null; save(); top(); if (view === 'today') render(); };
  }
  function go(v) { view = v; sess = null; render(); }
  function render() {
    top(); D.querySelectorAll('#cvmTabs [data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === view));
    ({ today: vToday, map: vMap, drill: vDrill, ready: vReady }[view] || vToday)();
    if (sess == null) ROOT.scrollIntoView({ block: 'nearest' });
  }
  const main = () => D.getElementById('cvmMain');

  /* ---------------- views ---------------- */
  function vToday() {
    const q = todayQueue(), dl = daysLeft(), nNew = q.filter((i) => status(i) === 'new').length;
    const left = ITEMS.filter((i) => status(i.id) === 'new').length;
    main().innerHTML = `<div class="cvm-card cvm-plan"><h2>Today’s plan</h2>
      ${q.length ? `<p><b>${q.length - nNew}</b> review${q.length - nNew === 1 ? '' : 's'} due + <b>${nNew}</b> new syllabus point${nNew === 1 ? '' : 's'}${dl > 0 ? ` (to finish all ${left} new points ${dl > 2 ? '2 days before' : 'before'} the exam)` : ''}.</p><button class="btn gold" id="cvmGo">▶ Start (${q.length})</button>` : `<p>Nothing due right now – Alhamdulillah! 🎉 Drill some exam questions or read a chapter.</p><button class="btn gold" data-v2="drill">⚡ Exam drill</button>`}
      <details class="cvm-how"><summary>How this makes it stick (read once)</summary><ol>
      <li><b>Try to recall first, then look.</b> Pulling an answer out of memory (even badly) makes it stronger than reading it again.</li>
      <li><b>Spacing.</b> A point you know comes back after 1, 3, 7, 14 days – just before you would forget it. Shaky points come back today.</li>
      <li><b>Mixing.</b> Reviews from different chapters are shuffled, like in the real exam.</li>
      <li><b>Be honest with the ticks.</b> The coach can only help where you admit gaps.</li>
      <li><b>“Sure but wrong” errors</b> are gold: they are corrected best if you review them right away.</li></ol></details></div>
      <div class="cvm-card"><h3>Daily goal</h3><div class="cvm-goal">${[10, 20, 30, 40].map((g) => `<button class="btn ${S.goal === g ? '' : 'ghost'}" data-goal="${g}">${g} cards</button>`).join('')}</div></div>`;
    const b = D.getElementById('cvmGo'); if (b) b.onclick = () => study(q, 'Today');
    main().querySelectorAll('[data-goal]').forEach((x) => (x.onclick = () => { S.goal = +x.dataset.goal; save(); render(); }));
    main().querySelectorAll('[data-v2]').forEach((x) => (x.onclick = () => go(x.dataset.v2)));
  }

  function linkRow(it) {
    const ic = { read: '📖', play: '🎮', curve: '📈' };
    return it.L.length ? `<div class="cvm-links">${it.L.map((l) => `<a href="${BASE}${l[2]}" class="cvm-l ${l[0]}">${ic[l[0]]} ${esc(l[1])}</a>`).join('')}</div>` : '<p class="cvm-coachonly">✨ This point is not in the website lectures yet – the answer above is your study text. Read it out loud and explain it in your own words.</p>';
  }
  function vMap() {
    main().innerHTML = `<p class="cvm-lede">This is the official syllabus of Midterm II, point by point. Each dot shows how well you know it: <span class="cvm-dot s-new"></span> not started · <span class="cvm-dot s-weak"></span> shaky · <span class="cvm-dot s-ok"></span> learning · <span class="cvm-dot s-solid"></span> solid. Tap a point to practise it.</p>` +
      DATA.chapters.map((c) => { const s = chStat(c); return `<section class="cvm-card cvm-ch"><div class="cvm-ch-h"><h3>${esc(c.title)}${c.lec ? ` <small>· Lecture ${c.lec}</small>` : ''}</h3><span class="cvm-bar"><i style="width:${(s.rec * 100).toFixed(0)}%"></i></span><small>${s.solid}/${s.n} solid${s.acc != null ? ` · drill ${Math.round(s.acc * 100)} %` : ''}</small></div>
        <ul class="cvm-items">${c.items.map((i) => `<li><button data-item="${i.id}"><span class="cvm-dot s-${status(i.id)}"></span><span>${esc(i.t)}${i.new ? ' <em class="cvm-new">coach text</em>' : ''}${due(i.id) ? ' <em class="cvm-due">due</em>' : ''}</span></button></li>`).join('')}</ul>
        <div class="cvm-ch-b"><button class="btn" data-pr="${c.id}">🎯 Practise chapter</button><button class="btn ghost" data-rd="${c.id}">📖 Read it as a text</button><button class="btn ghost" data-dr="${c.id}">⚡ Drill (${DATA.mcq.filter((q) => BY[q.i].ch === c).length})</button></div></section>`; }).join('');
    const m = main();
    m.querySelectorAll('[data-item]').forEach((b) => (b.onclick = () => study([b.dataset.item], 'Syllabus point')));
    m.querySelectorAll('[data-pr]').forEach((b) => (b.onclick = () => study(sortDue(CH[b.dataset.pr].items.map((i) => i.id)), CH[b.dataset.pr].title)));
    m.querySelectorAll('[data-rd]').forEach((b) => (b.onclick = () => readCh(CH[b.dataset.rd])));
    m.querySelectorAll('[data-dr]').forEach((b) => (b.onclick = () => drill(DATA.mcq.map((q, k) => k).filter((k) => BY[DATA.mcq[k].i].ch === CH[b.dataset.dr]), CH[b.dataset.dr].title)));
  }
  function readCh(c) {
    sess = { read: 1 };
    main().innerHTML = `<button class="btn ghost" id="cvmBack">‹ Syllabus</button><article class="cvm-card cvm-read"><div class="eyebrow">Read it once, calmly – then practise</div><h2>${esc(c.title)}</h2>` +
      c.items.map((i) => `<h3><span class="cvm-dot s-${status(i.id)}"></span> ${esc(i.t)}</h3>${paras(i.a)}${i.h ? `<p class="cvm-hook">${esc(i.h)}</p>` : ''}${linkRow(i)}`).join('') +
      `<button class="btn gold" id="cvmRP">🎯 Now practise this chapter</button></article>`;
    D.getElementById('cvmBack').onclick = () => go('map');
    D.getElementById('cvmRP').onclick = () => study(sortDue(c.items.map((i) => i.id)), c.title);
    ROOT.scrollIntoView({ block: 'start' });
  }

  /* ---------------- study session (retrieval practice) ---------------- */
  function study(ids, label) {
    view = 'study'; sess = { ids: ids.slice(), k: 0, label, done: 0, res: [0, 0, 0] };
    D.querySelectorAll('#cvmTabs [data-v]').forEach((b) => b.classList.remove('on'));
    card(); ROOT.scrollIntoView({ block: 'start' });
  }
  function card() {
    top();
    const s = sess; if (s.k >= s.ids.length) return finish();
    const it = BY[s.ids[s.k]], st = status(it.id);
    main().innerHTML = `<div class="cvm-prog"><span>${esc(s.label)}</span><span>${s.k + 1} / ${s.ids.length}</span></div><div class="cvm-bar thin"><i style="width:${(s.k / s.ids.length * 100).toFixed(0)}%"></i></div>
      <div class="cvm-card cvm-q"><div class="cvm-syl">📜 <b>Syllabus:</b> ${esc(it.t)} <span class="cvm-chn">· ${esc(it.ch.title)}</span> <span class="cvm-dot s-${st}" title="${STXT[st]}"></span></div>
      <h2>${esc(it.q)}</h2>
      <p class="cvm-tip">${st === 'new' ? 'First time? Still try for 20 seconds – even a wrong guess makes the answer stick better.' : 'Say the answer out loud or type the key words. Then check.'}</p>
      <textarea id="cvmTxt" rows="3" placeholder="Your key words (optional)…"></textarea>
      <div class="cvm-row"><button class="btn gold" id="cvmShow">👁️ Show the answer</button><button class="btn ghost" id="cvmSkip">Skip</button></div></div>`;
    const t = D.getElementById('cvmTxt'); t.focus({ preventScroll: true });
    D.getElementById('cvmShow').onclick = () => reveal(it, t.value);
    D.getElementById('cvmSkip').onclick = () => { s.ids.push(s.ids.splice(s.k, 1)[0]); if (s.ids.length === 1) s.k++; card(); };
    t.onkeydown = (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) reveal(it, t.value); };
  }
  const STOP = new Set('the a an of and or in on to is are by for with from at as it its into be this that which than more less very only also when then all'.split(' '));
  const words = (s) => (s.toLowerCase().match(/[a-z0-9²⁺⁻αβ]+/g) || []).filter((w) => w.length > 2 && !STOP.has(w));
  function guessTicks(it, txt) {
    const tw = new Set(words(txt)); if (!tw.size) return it.k.map(() => false);
    return it.k.map((k) => { const kw = words(k); if (!kw.length) return false; const hit = kw.filter((w) => tw.has(w) || [...tw].some((x) => x.length > 4 && (x.startsWith(w.slice(0, 5)) || w.startsWith(x.slice(0, 5))))).length; return hit / kw.length >= 0.4; });
  }
  function reveal(it, txt) {
    const ticks = guessTicks(it, txt);
    const q = D.querySelector('.cvm-q'); q.querySelector('.cvm-tip').remove(); q.querySelector('.cvm-row').remove();
    const ta = q.querySelector('textarea'); if (!txt.trim()) ta.remove(); else ta.readOnly = true;
    q.insertAdjacentHTML('beforeend', `<div class="cvm-ans">${paras(it.a)}${it.h ? `<p class="cvm-hook">${esc(it.h)}</p>` : ''}</div>
      <div class="cvm-check"><b>Which points did you have? Tick them honestly:</b>${it.k.map((k, i) => `<label><input type="checkbox" ${ticks[i] ? 'checked' : ''}> ${esc(k)}</label>`).join('')}</div>
      <div class="cvm-rate"><button class="btn r0" data-g="0">😕 Didn’t know<small>again today</small></button><button class="btn r1" data-g="1">🙂 Almost<small>tomorrow</small></button><button class="btn r2" data-g="2">😎 Knew it<small>${nextTxt(it.id)}</small></button></div>
      ${linkRow(it)}`);
    const cb = [...q.querySelectorAll('.cvm-check input')];
    const sugg = () => { const r = cb.filter((c) => c.checked).length / cb.length; const g = r >= 0.8 ? 2 : r >= 0.4 ? 1 : 0; q.querySelectorAll('[data-g]').forEach((b) => b.classList.toggle('sugg', +b.dataset.g === g)); };
    cb.forEach((c) => (c.onchange = sugg)); sugg();
    q.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => {
      const g = +b.dataset.g; rate(it.id, g); sess.res[g]++; sess.done++;
      g === 2 ? G().sfx.good() : g === 1 ? G().sfx.key() : G().sfx.bad();
      if (g === 0) sess.ids.push(it.id); // comes back at the end of this session
      if ((S.days[today()] || 0) === S.goal) { G().sfx.win(); G().confetti && G().confetti(); toast('🎯 Daily goal reached – Alhamdulillah!'); }
      sess.k++; card();
    }));
    q.querySelector('.cvm-ans').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function nextTxt(id) { const r = S.it[id] || { b: 0 }; const nb = Math.min(5, (r.b || 0) + (r.b ? 1 : 2)); const d = BOX[nb]; return d === 1 ? 'in 1 day' : `in ${d} days`; }
  function finish() {
    const r = sess.res; const tot = r[0] + r[1] + r[2];
    main().innerHTML = `<div class="cvm-card cvm-fin"><h2>${r[2] >= tot * 0.7 ? 'SubhanAllah – strong session! 🌟' : 'Done – Alhamdulillah 👍'}</h2><p>${tot} answers: 😎 ${r[2]} knew · 🙂 ${r[1]} almost · 😕 ${r[0]} again.</p>
      <p>${r[0] ? 'The shaky ones come back later today. Close the gap now while it is fresh: open their lecture link or play the game.' : 'Everything you rated will come back just before you would forget it.'}</p>
      <div class="cvm-row"><button class="btn gold" data-v2="drill">⚡ Test it with exam questions</button><button class="btn ghost" data-v2="today">🎯 Today</button><button class="btn ghost" data-v2="map">🗺️ Syllabus</button></div></div>`;
    if (tot) G().sfx.win();
    main().querySelectorAll('[data-v2]').forEach((x) => (x.onclick = () => go(x.dataset.v2)));
  }
  function toast(t) { let el = D.getElementById('cvmToast'); if (!el) { el = D.createElement('div'); el.id = 'cvmToast'; ROOT.append(el); } el.textContent = t; el.className = 'on'; clearTimeout(el._t); el._t = setTimeout(() => (el.className = ''), 2600); }

  /* ---------------- exam drill (interleaved MCQ + confidence) ---------------- */
  function vDrill() {
    const weak = DATA.chapters.map((c) => [c, chStat(c)]).filter(([, s]) => s.started).sort((a, b) => (a[1].acc ?? a[1].rec) - (b[1].acc ?? b[1].rec)).slice(0, 3);
    main().innerHTML = `<div class="cvm-card"><h2>Exam drill</h2><p>Mixed questions from the whole syllabus, like the real midterm. Before you answer, say how sure you are – that trains you to notice what you only <i>think</i> you know.</p>
      <div class="cvm-modes"><button class="btn gold" data-d="mix">🔀 Mixed – 15 questions</button>
      <button class="btn" data-d="mock">⏱️ Mock midterm – 30 questions · 30 min</button>
      ${weak.length ? `<button class="btn ghost" data-d="weak">🩹 My weakest chapters (${weak.map(([c]) => esc(c.title.split(/[:;,]/)[0])).join(', ')})</button>` : ''}
      ${Object.keys(S.sw).length ? `<button class="btn ghost" data-d="sw">⚠️ My “sure but wrong” questions (${Object.keys(S.sw).length})</button>` : ''}</div></div>`;
    const all = DATA.mcq.map((q, k) => k);
    main().querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => {
      const d = b.dataset.d;
      if (d === 'mix') drill(pickSpread(all, 15), 'Mixed drill');
      if (d === 'mock') drill(pickSpread(all, 30), 'Mock midterm', 30 * 60);
      if (d === 'weak') drill(shuffle(all.filter((k) => weak.some(([c]) => BY[DATA.mcq[k].i].ch === c))).slice(0, 15), 'Weakest chapters');
      if (d === 'sw') drill(shuffle(Object.keys(S.sw).map(Number)), 'Sure-but-wrong review');
    }));
  }
  function pickSpread(all, n) { // spread across chapters, prefer questions you got wrong or never saw
    const score = (k) => { const m = S.mq[k]; return (m ? m.w * 2 - m.r : 1) + Math.random() * 1.5; };
    const byCh = {}; all.forEach((k) => { const c = BY[DATA.mcq[k].i].ch.id; (byCh[c] = byCh[c] || []).push(k); });
    Object.values(byCh).forEach((a) => a.sort((x, y) => score(y) - score(x)));
    const out = []; const keys = shuffle(Object.keys(byCh)); let i = 0;
    while (out.length < n && keys.some((c) => byCh[c].length)) { const c = keys[i++ % keys.length]; if (byCh[c].length) out.push(byCh[c].shift()); }
    return shuffle(out);
  }
  let timer = null;
  function drill(list, label, secs) {
    view = 'drill-run'; clearInterval(timer);
    sess = { list, k: 0, label, ok: 0, conf: 1, cal: { sure: [0, 0], think: [0, 0], guess: [0, 0] }, wrong: [], end: secs ? Date.now() + secs * 1000 : 0 };
    if (secs) timer = setInterval(() => { const el = D.getElementById('cvmClock'); if (!el) return clearInterval(timer); const r = Math.max(0, sess.end - Date.now()); el.textContent = '⏱️ ' + Math.floor(r / 60000) + ':' + String(Math.floor(r / 1000) % 60).padStart(2, '0'); el.classList.toggle('low', r < 120000); if (!r) { clearInterval(timer); drillEnd(); } }, 500);
    D.querySelectorAll('#cvmTabs [data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === 'drill'));
    qCard(); ROOT.scrollIntoView({ block: 'start' });
  }
  function qCard() {
    top(); const s = sess; if (s.k >= s.list.length) return drillEnd();
    const q = DATA.mcq[s.list[s.k]], it = BY[q.i];
    const ord = shuffle(q.o.map((o, i) => i));
    main().innerHTML = `<div class="cvm-prog"><span>${esc(s.label)} · ${s.ok} correct</span><span>${s.end ? '<b id="cvmClock">⏱️</b> · ' : ''}${s.k + 1} / ${s.list.length}</span></div><div class="cvm-bar thin"><i style="width:${(s.k / s.list.length * 100).toFixed(0)}%"></i></div>
      <div class="cvm-card cvm-mcq"><div class="cvm-syl">📜 ${esc(it.ch.title)}</div><h2>${esc(q.q)}</h2>
      <div class="cvm-conf"><span>How sure?</span>${['🎲 Guess', '🤔 Think so', '💯 Sure'].map((t, i) => `<button class="${s.conf === i ? 'on' : ''}" data-c="${i}">${t}</button>`).join('')}</div>
      <div class="cvm-opts">${ord.map((i, n) => `<button class="cvm-opt" data-o="${i}"><b>${'ABCD'[n]}</b> ${esc(q.o[i])}</button>`).join('')}</div><div id="cvmFb"></div></div>`;
    const m = main();
    m.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { s.conf = +b.dataset.c; m.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('on', x === b)); }));
    m.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => answer(+b.dataset.o)));
  }
  function answer(o) {
    const s = sess, k = s.list[s.k], q = DATA.mcq[k], it = BY[q.i], ok = o === q.c, cn = ['guess', 'think', 'sure'][s.conf];
    const m = S.mq[k] || { r: 0, w: 0 }; ok ? m.r++ : m.w++; S.mq[k] = m;
    s.cal[cn][ok ? 0 : 1]++;
    if (ok) { s.ok++; if (S.sw[k] && s.conf === 2) delete S.sw[k]; }
    else { s.wrong.push(k); if (s.conf === 2) S.sw[k] = 1; const r = S.it[q.i]; if (r && r.n) { r.b = 1; r.due = Date.now(); } else S.it[q.i] = { b: 1, n: 1, lap: 1, due: Date.now(), last: Date.now() }; }
    bump(); save();
    main().querySelectorAll('[data-o]').forEach((b) => { b.disabled = true; const i = +b.dataset.o; if (i === q.c) b.classList.add('ok'); else if (i === o) b.classList.add('bad'); });
    main().querySelector('.cvm-conf').classList.add('done');
    ok ? (s.conf === 0 ? G().sfx.good() : G().sfx.great()) : G().sfx.bad();
    const word = ok ? (s.conf === 2 ? 'SubhanAllah – sure and right!' : s.conf === 0 ? 'Alhamdulillah – right, but you guessed. Make it solid.' : 'Alhamdulillah – correct.') : s.conf === 2 ? 'Astaghfirullah – you were sure, but it is wrong. This is the best moment to fix it: read the reason now.' : 'Astaghfirullah – not this one.';
    D.getElementById('cvmFb').innerHTML = `<div class="cvm-fb ${ok ? 'ok' : 'bad'}"><b>${word}</b><p>${esc(q.x)}</p>${ok ? '' : `<p class="cvm-small">This syllabus point goes back to <b>Today</b> for review.</p>`}<div class="cvm-row"><button class="btn gold" id="cvmNext">${s.k + 1 < s.list.length ? 'Next ›' : 'See result'}</button><button class="btn ghost" id="cvmWhy">📖 Review the point</button></div></div>`;
    D.getElementById('cvmNext').onclick = () => { s.k++; qCard(); };
    D.getElementById('cvmWhy').onclick = () => { const ex = D.getElementById('cvmWhyBox'); if (ex) return ex.remove(); D.getElementById('cvmFb').insertAdjacentHTML('beforeend', `<div class="cvm-card cvm-mini" id="cvmWhyBox"><b>${esc(it.t)}</b>${paras(it.a)}${it.h ? `<p class="cvm-hook">${esc(it.h)}</p>` : ''}${linkRow(it)}</div>`); };
    D.getElementById('cvmNext').focus({ preventScroll: true });
  }
  function drillEnd() {
    clearInterval(timer); const s = sess, n = s.k >= s.list.length ? s.list.length : s.k, pct = n ? Math.round(s.ok / n * 100) : 0;
    const cal = s.cal, sw = cal.sure[1], gr = cal.guess[0];
    if (pct >= 80) { G().sfx.win(); G().confetti && G().confetti(); }
    main().innerHTML = `<div class="cvm-card cvm-fin"><h2>${pct >= 80 ? 'SubhanAllah – exam level! 🏆' : pct >= 60 ? 'Alhamdulillah – passing level, keep going 💪' : 'Good that you tested it now and not in the exam 🌱'}</h2>
      <p class="cvm-score"><b>${s.ok} / ${n}</b> correct (${pct} %)</p>
      <div class="cvm-cal"><div><b>💯 Sure</b> ${cal.sure[0]} right · ${cal.sure[1]} wrong</div><div><b>🤔 Think so</b> ${cal.think[0]} right · ${cal.think[1]} wrong</div><div><b>🎲 Guess</b> ${cal.guess[0]} right · ${cal.guess[1]} wrong</div></div>
      <p>${sw ? `⚠️ <b>${sw}</b> time${sw > 1 ? 's' : ''} you were sure but wrong – these are your hidden gaps. They are saved under “Sure but wrong” and their points are back in Today.` : 'No “sure but wrong” answers – your confidence matches your knowledge. 👍'} ${gr ? `You guessed ${gr} right – lucky guesses are not knowledge yet; they will come back.` : ''}</p>
      ${s.wrong.length ? `<h3>Fix these points</h3><ul class="cvm-items">${[...new Set(s.wrong.map((k) => DATA.mcq[k].i))].map((i) => `<li><button data-item="${i}"><span class="cvm-dot s-${status(i)}"></span><span>${esc(BY[i].t)}</span></button></li>`).join('')}</ul>` : ''}
      <div class="cvm-row">${s.wrong.length ? `<button class="btn gold" id="cvmFix">🎯 Practise the ${new Set(s.wrong.map((k) => DATA.mcq[k].i)).size} weak points now</button>` : ''}<button class="btn ghost" data-v2="drill">⚡ Another drill</button><button class="btn ghost" data-v2="ready">📊 Readiness</button></div></div>`;
    const fx = D.getElementById('cvmFix'); if (fx) fx.onclick = () => study([...new Set(s.wrong.map((k) => DATA.mcq[k].i))], 'Fix the drill errors');
    main().querySelectorAll('[data-item]').forEach((b) => (b.onclick = () => study([b.dataset.item], 'Syllabus point')));
    main().querySelectorAll('[data-v2]').forEach((x) => (x.onclick = () => go(x.dataset.v2)));
  }

  /* ---------------- readiness ---------------- */
  function vReady() {
    const r = readiness();
    const weakest = ITEMS.filter((i) => status(i.id) !== 'new').sort((a, b) => ((S.it[a.id].b - (S.it[a.id].lap || 0) * 0.5) - (S.it[b.id].b - (S.it[b.id].lap || 0) * 0.5))).slice(0, 6);
    const notStarted = ITEMS.filter((i) => status(i.id) === 'new');
    const days = [...Array(14)].map((_, k) => { const d = new Date(Date.now() - (13 - k) * DAY).toISOString().slice(0, 10); return [d, S.days[d] || 0]; }); const mx = Math.max(1, ...days.map((d) => d[1]));
    main().innerHTML = `<div class="cvm-card"><h2>Am I ready?</h2>
      <p>Recall: <b>${Math.round(r.rec * 100)} %</b> of the syllabus answered from memory${r.acc != null ? ` · Exam questions: <b>${Math.round(r.acc * 100)} %</b> correct` : ' · no drill yet'}.</p>
      <p class="cvm-small">You are exam-ready when every chapter bar is green and the mock midterm gives 80 % or more.</p>
      ${DATA.chapters.map((c) => { const s = chStat(c), v = s.acc != null ? (s.rec * 0.7 + s.acc * 0.3) : s.rec; return `<div class="cvm-rch"><span>${esc(c.title)}</span><span class="cvm-bar"><i style="width:${(v * 100).toFixed(0)}%;background:${v >= 0.8 ? '#2e9e6b' : v >= 0.5 ? '#d4a017' : '#c0392b'}"></i></span><b>${Math.round(v * 100)}%</b></div>`; }).join('')}</div>
      <div class="cvm-card"><h3>Activity – last 14 days</h3><div class="cvm-days">${days.map(([d, n]) => `<span title="${d}: ${n}"><i style="height:${(n / mx * 100).toFixed(0)}%"></i></span>`).join('')}</div></div>
      ${weakest.length ? `<div class="cvm-card"><h3>🩹 Your weakest points</h3><ul class="cvm-items">${weakest.map((i) => `<li><button data-item="${i.id}"><span class="cvm-dot s-${status(i.id)}"></span><span>${esc(i.t)}</span></button></li>`).join('')}</ul><button class="btn gold" id="cvmWk">🎯 Practise all six</button></div>` : ''}
      ${Object.keys(S.sw).length ? `<div class="cvm-card"><h3>⚠️ Sure but wrong</h3><p class="cvm-small">Questions you were sure about and got wrong. Correcting them on purpose is one of the fastest ways to improve.</p><button class="btn" id="cvmSW">Drill them (${Object.keys(S.sw).length})</button></div>` : ''}
      ${notStarted.length ? `<div class="cvm-card"><h3>Not started yet: ${notStarted.length}</h3><p class="cvm-small">${notStarted.slice(0, 8).map((i) => esc(i.t.split(/[;:]/)[0])).join(' · ')}${notStarted.length > 8 ? ' …' : ''}</p></div>` : ''}
      <p class="cvm-small"><button class="linkish" id="cvmReset">Reset my progress</button></p>`;
    const m = main();
    m.querySelectorAll('[data-item]').forEach((b) => (b.onclick = () => study([b.dataset.item], 'Syllabus point')));
    const wk = D.getElementById('cvmWk'); if (wk) wk.onclick = () => study(weakest.map((i) => i.id), 'Weakest points');
    const sw = D.getElementById('cvmSW'); if (sw) sw.onclick = () => drill(shuffle(Object.keys(S.sw).map(Number)), 'Sure-but-wrong review');
    D.getElementById('cvmReset').onclick = () => { if (confirm('Delete all your Midterm II progress on this device?')) { S = { it: {}, mq: {}, days: {}, goal: 20, sw: {}, exam: S.exam }; save(); render(); } };
  }
})();
