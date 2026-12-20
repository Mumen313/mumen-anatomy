// Mumen Anatomy – Clip Words: write every Latin name of the clip test correctly (head, neck, trunk – no limbs).
(function () {
  const root = document.getElementById('cw');
  if (!root) return;
  const BASE = root.dataset.base || '/';
  const DATA = JSON.parse(document.getElementById('cwData').textContent);
  const G = window.MAGame || { sfx: {}, shuffle: (a) => a.slice().sort(() => Math.random() - 0.5), confetti() {} };
  const $ = (s) => root.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sfx = (k) => { try { G.sfx[k] && G.sfx[k](); } catch {} };
  const shuffle = (a) => G.shuffle(a);
  const STAR = (p) => '★'.repeat(p) + '☆'.repeat(3 - p);

  // ---------- words ----------
  const W = [];
  for (const r of DATA.regions) for (const g of r.groups) for (const w of g.w) W.push({ ...w, r, g });
  const byId = Object.fromEntries(W.map((w) => [w.id, w]));

  // ---------- storage ----------
  const KEY = 'ma-clipwords';
  let S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { S = {}; }
  S.w = S.w || {}; S.opt = Object.assign({ top: false, girdle: false, prompt: 'en' }, S.opt || {}); S.best = S.best || 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} maReport(true); };
  function maReport(active) {
    if (!window.MAReport || typeof W === 'undefined') return;
    const list = W.filter((w) => !w.r.optional), regs = [...new Set(list.map((w) => w.r.title))];
    window.MAReport('clip-words', { name: 'Clip Words', href: 'games/clip-words/', subject: 'anatomy', year: 2,
      total: list.length, done: list.filter((w) => S.w[w.id]).length, mastered: list.filter((w) => box(w) >= 3).length, due: list.filter(due).length,
      score: readiness(list) / 100,
      areas: regs.map((r) => { const l = list.filter((w) => w.r.title === r); return { name: 'Latin spelling · ' + r, score: readiness(l) / 100, n: l.length, href: 'games/clip-words/' }; }) }, active);
  }
  setTimeout(() => maReport(false), 0);
  const day = () => Math.floor(Date.now() / 864e5);
  const ws = (id) => (S.w[id] = S.w[id] || { b: 0, ok: 0, bad: 0 });
  const box = (w) => S.w[w.id]?.b || 0;
  const IV = [0, 1, 2, 4, 9, 20];
  const due = (w) => { const s = S.w[w.id]; return s && s.b > 0 && (s.d ?? 0) <= day(); };
  const active = () => W.filter((w) => (S.opt.girdle || !w.r.optional) && (!S.opt.top || w.p === 3));
  const mastered = (w) => box(w) >= 3;
  function readiness(list = active()) {
    let a = 0, t = 0;
    for (const w of list) { t += w.p; a += w.p * Math.min(box(w), 3) / 3; }
    return t ? Math.round((a / t) * 100) : 0;
  }

  // ---------- spelling check ----------
  const ABBR = [[/^mm\.?\s/, 'musculi '], [/^m\.?\s/, 'musculus '], [/^aa\.?\s/, 'arteriae '], [/^a\.?\s/, 'arteria '], [/^vv\.?\s/, 'venae '], [/^v\.?\s/, 'vena '], [/^nn\.?\s/, 'nervi '], [/^n\.?\s/, 'nervus '], [/^rr\.?\s/, 'rami '], [/^r\.?\s/, 'ramus '], [/^ligg\.?\s/, 'ligamenta '], [/^lig\.?\s/, 'ligamentum '], [/^gll\.?\s/, 'glandulae '], [/^gl\.?\s/, 'glandula ']];
  function canon(t) {
    t = String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[()]/g, ' ').replace(/[–-]/g, ' ').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
    for (const [re, full] of ABBR) if (re.test(t + ' ')) { t = (t + ' ').replace(re, full).trim(); break; }
    return t.replace(/\./g, '').replace(/\s+/g, ' ');
  }
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[n];
  }
  function grade(input, w) {
    const u = canon(input); if (!u) return { k: 'empty' };
    const forms = [w.la, ...(w.alt || [])];
    let best = { d: 1e9 };
    for (const f of forms) { const d = lev(u, canon(f)); if (d < best.d) best = { d, f }; }
    if (best.d === 0) return { k: 'ok', f: best.f };
    const len = canon(best.f).length;
    if (best.d <= (len > 18 ? 2 : 1)) return { k: 'almost', f: best.f, d: best.d };
    return { k: 'bad', f: best.f, d: best.d };
  }
  // letter-by-letter comparison of what was typed with the closest correct form
  function diffHTML(input, target) {
    if (!String(input).replace(/[…\s]/g, '')) return `<div class="cw-diff"><div><span>Correct</span><code>${esc(target)}</code></div></div>`;
    const a = input.trim(), b = target, A = a.toLowerCase(), B = b.toLowerCase();
    const m = A.length, n = B.length, D = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) D[i][0] = i; for (let j = 0; j <= n; j++) D[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
    let i = m, j = n; const ua = [], ta = [];
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1)) { const same = A[i - 1] === B[j - 1]; ua.unshift(same ? esc(a[i - 1]) : `<b class="x">${esc(a[i - 1])}</b>`); ta.unshift(same ? esc(b[j - 1]) : `<b class="y">${esc(b[j - 1])}</b>`); i--; j--; }
      else if (i > 0 && D[i][j] === D[i - 1][j] + 1) { ua.unshift(`<b class="x">${esc(a[i - 1])}</b>`); i--; }
      else { ua.unshift('<b class="m">_</b>'); ta.unshift(`<b class="y">${esc(b[j - 1])}</b>`); j--; }
    }
    return `<div class="cw-diff"><div><span>You wrote</span><code>${ua.join('')}</code></div><div><span>Correct</span><code>${ta.join('')}</code></div></div>`;
  }

  // ---------- views ----------
  let run = null, curRegion = null;
  const main = () => $('#cwMain');
  function header() {
    const list = active(), p = readiness(list), m = list.filter(mastered).length, d = list.filter(due).length;
    const top = list.filter((w) => w.p === 3), tm = top.filter(mastered).length;
    $('#cwGoal').innerHTML = `<div class="cw-goal-t"><b>🎯 Clip vocabulary ready: ${p}%</b><span>${m} / ${list.length} words mastered · ★★★ ${tm} / ${top.length}${d ? ` · <a href="#" data-act="due">🔁 ${d} due</a>` : ''}</span></div>
      <div class="cw-bar"><i style="width:${p}%"></i></div>
      <div class="cw-opts"><label><input type="checkbox" data-opt="top" ${S.opt.top ? 'checked' : ''}> Only ★★★ (most likely clipped)</label><label><input type="checkbox" data-opt="girdle" ${S.opt.girdle ? 'checked' : ''}> Include shoulder girdle & axilla</label><label>Question shows: <select data-opt="prompt"><option value="en" ${S.opt.prompt === 'en' ? 'selected' : ''}>English name + where</option><option value="clue" ${S.opt.prompt === 'clue' ? 'selected' : ''}>only where it is (harder)</option></select></label></div>`;
  }
  const dots = (w) => `<i class="cw-dot b${Math.min(box(w), 5)}" title="level ${box(w)}"></i>`;
  function renderHome() {
    run = null; curRegion = null; header();
    const regs = DATA.regions.filter((r) => S.opt.girdle || !r.optional);
    main().innerHTML = `<div class="cw-start">
        <button type="button" class="cw-big go" data-act="today">🎯 Today’s training<span>20 words – due first, then the most likely clips you don’t know yet</span></button>
        <button type="button" class="cw-big" data-act="sim">⏱️ Clip test simulation<span>20 clips · 60 s each · like the real test</span></button>
      </div>
      <div class="cw-regs">${regs.map((r) => {
        const l = r.groups.flatMap((g) => g.w).map((w) => byId[w.id]).filter((w) => !S.opt.top || w.p === 3);
        const p = readiness(l);
        return `<button type="button" class="cw-reg" data-r="${r.id}"><span class="cw-reg-ic">${r.icon}</span><span class="cw-reg-t">${esc(r.title)}</span><span class="cw-reg-n">${l.filter(mastered).length} / ${l.length} words</span><span class="cw-mini"><i style="width:${p}%"></i></span></button>`;
      }).join('')}</div>
      ${S.best ? `<p class="muted">Best clip simulation: <b>${S.best} / 20</b></p>` : ''}`;
  }
  function renderRegion(id) {
    run = null; curRegion = DATA.regions.find((r) => r.id === id); header();
    const r = curRegion;
    main().innerHTML = `<div class="cw-top"><button type="button" class="cw-btn" data-act="home">‹ All regions</button><h2>${r.icon} ${esc(r.title)}</h2></div><p class="muted">${esc(r.note)}</p>
      <div class="cw-row"><button type="button" class="cw-btn go" data-learn="${r.id}">📖 Learn new words</button><button type="button" class="cw-btn go" data-write="${r.id}">✍️ Write the whole region</button><button type="button" class="cw-btn" data-sim="${r.id}">⏱️ Clip run (60 s)</button></div>
      ${r.groups.map((g, gi) => {
        const l = g.w.map((w) => byId[w.id]).filter((w) => !S.opt.top || w.p === 3);
        if (!l.length) return '';
        return `<section class="cw-group"><div class="cw-group-h"><h3>${esc(g.t)}</h3><span class="muted">${l.filter(mastered).length}/${l.length}</span><span class="cw-gacts"><button type="button" class="cw-btn sm" data-learn="${r.id}:${gi}">📖 Learn</button><button type="button" class="cw-btn sm go" data-write="${r.id}:${gi}">✍️ Write</button></span></div>
          <div class="cw-words">${l.map((w) => `<div class="cw-word">${dots(w)}<a class="cw-la" href="${BASE}explore/?q=${encodeURIComponent(w.la)}" target="_blank" rel="noopener" title="See it in the 3D body">${esc(w.la)}</a><span class="cw-en">${esc(w.en)}</span><span class="cw-p p${w.p}" title="${w.p === 3 ? 'very likely clipped' : w.p === 2 ? 'often clipped' : 'possible'}">${STAR(w.p)}</span>${w.b ? '<span class="cw-board" title="was written on the board">board</span>' : ''}</div>`).join('')}</div></section>`;
      }).join('')}
      <p class="muted small">Levels: <i class="cw-dot b0"></i> new · <i class="cw-dot b1"></i><i class="cw-dot b2"></i> learning · <i class="cw-dot b3"></i><i class="cw-dot b4"></i><i class="cw-dot b5"></i> mastered (comes back for review after 4, 9 and 20 days).</p>`;
  }
  function wordsOf(spec) {
    const [rid, gi] = String(spec).split(':');
    const r = DATA.regions.find((x) => x.id === rid);
    const gs = gi != null ? [r.groups[+gi]] : r.groups;
    return gs.flatMap((g) => g.w).map((w) => byId[w.id]).filter((w) => !S.opt.top || w.p === 3);
  }

  // ---------- rounds ----------
  // kinds: learn (see → copy → recall), write (recall + spaced), sim (60 s per clip)
  function startRun(kind, list, title, back) {
    if (!list.length) { main().insertAdjacentHTML('afterbegin', '<p class="cw-fb bad">Nothing to practise here with the current filter.</p>'); return; }
    run = { kind, title, back, q: list, i: 0, ok: 0, almost: 0, bad: 0, log: [], phase: kind === 'learn' ? 'see' : 'ask' };
    ask();
  }
  function promptHTML(w, showLa) {
    const hideEn = S.opt.prompt === 'clue' && run.kind !== 'learn';
    return `<div class="cw-card"><div class="cw-tags"><span>${w.r.icon} ${esc(w.r.title.split(' –')[0])}</span><span>${esc(w.g.t)}</span><span class="cw-p p${w.p}">${STAR(w.p)}</span>${w.b ? '<span class="cw-board">board</span>' : ''}</div>
      ${hideEn ? '' : `<div class="cw-en-big">${esc(w.en)}</div>`}<div class="cw-clue">📍 ${esc(w.c)}</div>
      ${showLa ? `<div class="cw-show">${esc(w.la)}</div>${w.alt ? `<div class="muted small">also accepted: ${w.alt.map(esc).join(' · ')}</div>` : ''}` : ''}</div>`;
  }
  function ask() {
    const w = run.q[run.i];
    if (!w) return finish();
    run.done = false; run.must = null; run.hints = 0;
    clearInterval(run.timer);
    const top = `<div class="cw-top"><button type="button" class="cw-btn" data-act="stop">✕ Stop</button><b>${esc(run.title)}</b><span class="muted">${run.i + 1} / ${run.q.length}</span></div><div class="cw-prog"><i style="width:${(run.i / run.q.length) * 100}%"></i></div>`;
    if (run.kind === 'learn' && run.phase === 'see') {
      main().innerHTML = `${top}${promptHTML(w, true)}<p class="cw-hint">Look at the spelling, then copy it once:</p>${inputHTML('Copy the Latin name')}<div id="cwFb"></div>`;
    } else {
      main().innerHTML = `${top}${run.kind === 'sim' ? '<div class="cw-timer" id="cwTimer"><span class="cw-tnum">⏱ <b id="cwTs">60</b> s</span><span class="cw-ttrack"><i id="cwT"></i></span></div>' : ''}${promptHTML(w, false)}${inputHTML('Write the Latin name')}<div class="cw-row"><button type="button" class="cw-btn sm" data-act="hint">💡 First letters</button><button type="button" class="cw-btn sm" data-act="skip">I don’t know</button></div><div id="cwFb"></div>`;
      if (run.kind === 'sim') {
        const t0 = Date.now();
        run.timer = setInterval(() => {
          if (!document.getElementById('cwTimer')) { clearInterval(run.timer); return; }
          const left = Math.max(0, 60 - (Date.now() - t0) / 1000);
          const T = $('#cwT'); if (T) T.style.transform = `scaleX(${left / 60})`;
          const Ts = $('#cwTs'); if (Ts) Ts.textContent = Math.ceil(left);
          const box = $('#cwTimer'); if (box) box.className = `cw-timer${left <= 10 ? ' red' : left <= 30 ? ' amber' : ''}`;
          if (left <= 0) { clearInterval(run.timer); if (!run.done) check(true); }
        }, 250);
      }
    }
    setTimeout(() => $('#cwIn')?.focus(), 30);
  }
  const inputHTML = (ph) => `<form class="cw-form" id="cwForm" autocomplete="off"><input id="cwIn" type="text" spellcheck="false" autocapitalize="off" autocorrect="off" placeholder="${ph}" aria-label="${ph}"><button type="submit" class="cw-btn go">✓</button></form>`;
  function check(timeout) {
    const w = run.q[run.i], input = $('#cwIn')?.value || '';
    // must-retype step after a mistake
    if (run.must) {
      const g = grade(input, w);
      if (g.k === 'ok') { sfx('good'); run.must = null; $('#cwFb').insertAdjacentHTML('beforeend', '<p class="cw-ok">✓ Now you have written it correctly once – that is how it sticks.</p>'); nextBtn(); }
      else { sfx('bad'); $('#cwIn').classList.add('shake'); setTimeout(() => $('#cwIn')?.classList.remove('shake'), 400); }
      return;
    }
    if (run.done) return;
    if (run.kind === 'learn' && run.phase === 'see') {
      const g = grade(input, w);
      if (g.k === 'ok') { sfx('good'); const s = ws(w.id); s.b = Math.max(s.b, 1); s.d = day(); save(); run.i++; if (run.i >= run.q.length) { run.phase = 'recall'; run.i = 0; run.q = shuffle(run.q); } ask(); }
      else { sfx('bad'); $('#cwFb').innerHTML = diffHTML(input, w.la); }
      return;
    }
    let g = timeout ? { k: 'bad', f: w.la } : grade(input, w);
    if (g.k === 'empty') return;
    if (g.k === 'ok' && run.hints) g = { k: 'almost', f: w.la, hinted: true };
    run.done = true; clearInterval(run.timer);
    const s = ws(w.id);
    if (g.k === 'ok') { run.ok++; s.ok++; s.b = Math.min(5, s.b + 1); sfx('good'); }
    else if (g.k === 'almost') { run.almost++; s.bad++; s.b = Math.max(1, s.b); sfx('great'); }
    else { run.bad++; s.bad++; s.b = run.kind === 'learn' ? 1 : 0; sfx('bad'); }
    s.d = day() + IV[Math.min(s.b, 5)]; save();
    run.log.push({ id: w.id, k: g.k });
    const head = g.k === 'ok' ? '<b>Alhamdulillah – correct ✅</b>' : g.k === 'almost' ? (g.hinted ? '<b>SubhanAllah – correct, but with a hint 🟡</b>' : '<b>SubhanAllah – almost! A letter is wrong 🟡</b>') : timeout ? '<b>⏰ Time is up</b>' : '<b>Astaghfirullah – not yet ❌</b>';
    const extra = g.hinted ? '' : g.k === 'ok' ? (canon(input) !== canon(w.la) ? `<p class="muted">Standard form: <b>${esc(w.la)}</b></p>` : '') : diffHTML(input || '…', g.f || w.la);
    $('#cwFb').innerHTML = `<div class="cw-fb ${g.k}">${head}<a class="cw-3d-s" href="${BASE}explore/?q=${encodeURIComponent(w.la)}" target="_blank" rel="noopener">🧊 See it in the 3D body ↗</a>${extra}${g.k !== 'ok' && !g.hinted && run.kind !== 'sim' ? '<p class="cw-hint">Write it once correctly to continue:</p>' : ''}</div>`;
    root.querySelectorAll('[data-act="hint"],[data-act="skip"]').forEach((b) => b.remove());
    if (g.k !== 'ok' && !g.hinted && run.kind !== 'sim') { run.must = true; const i = $('#cwIn'); i.value = ''; i.placeholder = 'Write it correctly once'; i.focus(); }
    else nextBtn();
  }
  function nextBtn() {
    const f = $('#cwFb'); if (!f || f.querySelector('#cwNext')) return;
    f.insertAdjacentHTML('beforeend', `<div class="cw-row"><button type="button" class="cw-btn go" id="cwNext" data-act="next">Next ›</button></div>`);
    $('#cwIn')?.setAttribute('readonly', '');
    setTimeout(() => $('#cwNext')?.focus(), 30);
  }
  function finish() {
    clearInterval(run.timer);
    const n = run.q.length, score = run.ok;
    if (run.kind === 'sim' && run.title.startsWith('Clip test simulation') && score > S.best) { S.best = score; save(); }
    const pct = n ? Math.round(((run.ok + run.almost * 0.5) / n) * 100) : 0;
    sfx(pct >= 80 ? 'win' : 'great'); if (pct >= 80) G.confetti && G.confetti();
    const wrong = [...new Set(run.log.filter((x) => x.k !== 'ok').map((x) => x.id))].map((id) => byId[id]);
    const verdict = run.kind === 'sim' ? (pct >= 90 ? 'Ready for the clip test, inshaAllah 🌟' : pct >= 70 ? 'Almost ready – fix the red words 💪' : 'Keep training – you will get there 📚') : (pct >= 80 ? 'MashaAllah – strong round 🌟' : 'Good work – repeat the red ones 💪');
    main().innerHTML = `<div class="cw-end"><h2>${verdict}</h2><p class="cw-score">${run.kind === 'learn' ? `${n} words learned` : `${run.ok} / ${n} correct${run.almost ? ` · ${run.almost} almost` : ''}`}</p>
      ${wrong.length ? `<h3>Words to fix</h3><div class="cw-words">${wrong.map((w) => `<div class="cw-word">${dots(w)}<span class="cw-la">${esc(w.la)}</span><span class="cw-en">${esc(w.en)}</span><span class="cw-p p${w.p}">${STAR(w.p)}</span></div>`).join('')}</div><div class="cw-row"><button type="button" class="cw-btn go" data-act="redo">✍️ Write these again</button></div>` : ''}
      <div class="cw-row"><button type="button" class="cw-btn" data-act="back">‹ Back</button><button type="button" class="cw-btn go" data-act="today">🎯 Next training</button></div></div>`;
    run.wrong = wrong; header();
  }
  function today() {
    const l = active();
    const d = shuffle(l.filter(due)).sort((a, b) => b.p - a.p);
    const fresh = l.filter((w) => box(w) < 3 && !due(w)).sort((a, b) => b.p - a.p || box(b) - box(a) || Math.random() - 0.5);
    const q = [...d, ...fresh].slice(0, 20);
    startRun('write', shuffle(q), 'Today’s training', 'home');
  }
  function sim(list, title) {
    const l = list || active();
    const pool = l.filter((w) => w.p === 3).length >= 20 ? l.filter((w) => w.p >= 2) : l;
    const q = shuffle(pool).sort((a, b) => b.p - a.p + (Math.random() - 0.5) * 2).slice(0, 20);
    startRun('sim', shuffle(q), title || 'Clip test simulation', list ? curRegion?.id : 'home');
  }

  // ---------- events ----------
  root.addEventListener('submit', (e) => { e.preventDefault(); if (run) check(false); });
  root.addEventListener('change', (e) => {
    const o = e.target.dataset.opt; if (!o) return;
    S.opt[o] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; save();
    if (!run) (curRegion ? renderRegion(curRegion.id) : renderHome()); else header();
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button, a[data-act]'); if (!b) return;
    const d = b.dataset; if (b.tagName === 'A') e.preventDefault();
    if (d.r) return renderRegion(d.r);
    if (d.learn) { const l = wordsOf(d.learn).filter((w) => box(w) === 0).sort((a, b2) => b2.p - a.p).slice(0, 10); return startRun('learn', l.length ? l : shuffle(wordsOf(d.learn)).slice(0, 10), '📖 Learn', d.learn.split(':')[0]); }
    if (d.write) return startRun('write', shuffle(wordsOf(d.write)), '✍️ Write', d.write.split(':')[0]);
    if (d.sim) return sim(wordsOf(d.sim), '⏱️ Clip run');
    switch (d.act) {
      case 'home': return renderHome();
      case 'today': return today();
      case 'sim': return sim();
      case 'due': return startRun('write', shuffle(active().filter(due)), '🔁 Review', 'home');
      case 'next': run.i++; return ask();
      case 'skip': { const i = $('#cwIn'); if (i) i.value = ''; return check(true); }
      case 'hint': { const w = run.q[run.i], i = $('#cwIn'); const n = Math.min(w.la.length, (run.hints = (run.hints || 0) + 3)); i.value = w.la.slice(0, n); i.focus(); return; }
      case 'stop': clearInterval(run.timer); return run.back && run.back !== 'home' ? renderRegion(run.back) : renderHome();
      case 'back': return run && run.back && run.back !== 'home' ? renderRegion(run.back) : renderHome();
      case 'redo': return startRun('write', shuffle(run.wrong), '✍️ Fix the red words', run.back);
    }
  });
  root.addEventListener('keydown', (e) => { if (e.key === 'Enter' && document.activeElement?.id === 'cwNext') { e.preventDefault(); run.i++; ask(); } });
  const snd = $('#cwSound'); if (snd && G.sound) G.sound(snd);
  renderHome();
})();
