// Clip Test Coach – one path through every structure that can be clipped, region by region, most asked first.
// Learn → test (two correct Latin answers per structure, on different pictures), spaced reviews,
// a real 60-second clip test simulation and a readiness score.
(function () {
  const G = window.MAGame;
  const root = document.getElementById('ct');
  if (!G || !root) return;
  const D = JSON.parse(document.getElementById('ctData').textContent);
  const BASE = root.dataset.base || '/';
  const $ = (s) => root.querySelector(s);
  const esc = G.esc;
  const STEP = 8, DAY = 864e5, GAP = [0, 1, 3, 7, 14, 30];
  const NS = 'http://www.w3.org/2000/svg';
  const ITEMS = D.items;
  const BYK = Object.fromEntries(ITEMS.map((it) => [it.k, it]));

  // ---------- storage ----------
  const KEY = 'ma-cliptest';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  let S = load();
  S.st = S.st || {}; S.sims = S.sims || []; S.steps = S.steps || {}; S.regions = S.regions || D.regions.slice(); S.timer = !!S.timer;
  const st = (k) => (S.st[k] = S.st[k] || { lv: 0, seen: 0, ok: 0, bad: 0, due: 0 });
  const persist = () => { save(S); maReport(true); };
  setTimeout(() => maReport(false), 0);

  // ---------- names & answer check ----------
  const ABBR = [
    [/\b(nervus|nervi|nn|n)\b/g, 'n'], [/\b(musculus|musculi|mm|m)\b/g, 'm'], [/\b(arteria|arteriae|aa|a)\b/g, 'a'], [/\b(vena|venae|vv|v)\b/g, 'v'],
    [/\b(ramus|rami|rr|r)\b/g, 'r'], [/\b(fasciculus|fasc)\b/g, 'fasc'], [/\b(truncus|tr)\b/g, 'tr'], [/\b(ligamentum|lig)\b/g, 'lig'],
  ];
  const plain = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[–—\-_.,()'"’]/g, ' ').replace(/\s+/g, ' ').trim();
  const canon = (s) => { let t = plain(s); for (const [re, to] of ABBR) t = t.replace(re, to); return t.replace(/\s+/g, ' ').trim(); };
  const ENGLISH = /\b(nerve|nerves|artery|arteries|vein|veins|muscle|muscles|belly|of the|head of|bone|space|triangle|gland|ligament|aponeurosis|trunk|cord|root)\b/;
  const TITLE = [[/^musculus /, 'M. '], [/^musculi /, 'Mm. '], [/^arteria /, 'A. '], [/^arteriae /, 'Aa. '], [/^vena /, 'V. '], [/^venae /, 'Vv. '], [/^nervus /, 'N. '], [/^nervi /, 'Nn. '], [/ musculi /, ' m. '], [/ musculus /, ' m. '], [/ arteriae /, ' a. '], [/ nervi /, ' n. ']];
  const title = (s) => { let t = s; for (const [re, r] of TITLE) t = t.replace(re, r); return t.charAt(0).toUpperCase() + t.slice(1); };
  const ALLC = ITEMS.map((it) => ({ it, c: [it.a, ...it.also.filter((x) => !ENGLISH.test(plain(x)))].map(canon) }));
  function judge(input, it) {
    const a = canon(input);
    if (!a) return { kind: 'blank' };
    const latin = [it.a, ...it.also.filter((x) => !ENGLISH.test(plain(x)))].map(canon);
    const eng = [it.en, ...it.also.filter((x) => ENGLISH.test(plain(x)))].filter(Boolean).map(canon);
    if (latin.includes(a)) return { kind: 'ok' };
    const drop = (t) => t.replace(/^(m|n|a|v|r) /, '');
    if (latin.some((x) => drop(x) === a && x !== a)) return { kind: 'ok', note: 'In the exam write the prefix too: ' + title(it.a) };
    if (eng.includes(a) || eng.some((x) => drop(x) === drop(a))) return { kind: 'en' };
    const other = ALLC.find((o) => o.it !== it && o.c.includes(a));
    if (other) return { kind: 'bad', other: other.it };
    const lim = a.length <= 5 ? 0 : a.length <= 12 ? 1 : 2;
    const best = Math.min(...latin.map((x) => Math.min(G.dist(a, x), G.dist(a, drop(x)))));
    if (best <= lim) {
      const closer = ALLC.some((o) => o.it !== it && o.c.some((x) => G.dist(a, x) < best));
      if (!closer) return { kind: 'spell' };
    }
    return { kind: 'bad' };
  }

  // ---------- steps (fixed order: region → most asked → muscles, nerves, vessels …) ----------
  const STEPS = [];
  for (const r of D.regions) {
    const its = ITEMS.filter((it) => it.region === r);
    for (let i = 0; i < its.length; i += STEP) {
      const chunk = its.slice(i, i + STEP);
      const n = STEPS.filter((s) => s.region === r).length + 1;
      const hy = chunk.every((x) => x.hy);
      STEPS.push({ id: `${r}-${n}`, region: r, n, items: chunk.map((x) => x.k), label: `${r} ${n}${hy ? ' · most asked' : chunk.some((x) => x.hy) ? ' · most asked + more' : ''}` });
    }
  }
  const mySteps = () => STEPS.filter((s) => S.regions.includes(s.region));
  const myItems = () => ITEMS.filter((it) => S.regions.includes(it.region));
  const nextStep = () => mySteps().find((s) => !S.steps[s.id]);

  // ---------- readiness ----------
  function effLv(k) { const s = S.st[k]; if (!s) return 0; return s.due && Date.now() - s.due > 14 * DAY ? Math.max(0, s.lv - 1) : s.lv; }
  function readiness() {
    const its = myItems();
    let w = 0, m = 0;
    for (const it of its) { const wt = it.hy ? 2 : 1; w += wt; m += wt * Math.min(effLv(it.k), 3) / 3; }
    const mastery = w ? m / w : 0;
    const sims = S.sims.slice(-3);
    const sim = sims.length ? sims.reduce((a, s) => a + (s.exact + 0.5 * s.spell) / s.n, 0) / sims.length : null;
    const score = sim === null ? mastery * 0.9 : 0.5 * mastery + 0.5 * sim;
    return { mastery, sim, score };
  }
  function maReport(active) {
    if (!window.MAReport) return;
    const now = Date.now(), all = ITEMS.map((it) => S.st[it.k]).filter(Boolean);
    const last = S.sims[S.sims.length - 1];
    window.MAReport('cliptest', { name: 'Clip Test Coach', href: 'games/clip-test-coach/', subject: 'anatomy', year: 2,
      total: ITEMS.length, done: all.filter((s) => s.seen).length, mastered: ITEMS.filter((it) => effLv(it.k) >= 3).length,
      due: all.filter((s) => s.lv > 0 && s.due && s.due <= now).length,
      score: ITEMS.reduce((a, it) => a + Math.min(effLv(it.k), 3) / 3, 0) / (ITEMS.length || 1),
      best: last ? 'Last 60-s simulation: ' + Math.round((100 * (last.exact + 0.5 * (last.spell || 0))) / last.n) + '%' : '',
      areas: D.regions.map((r) => ({ name: 'Clip test · ' + r, score: regionMastery(r), n: ITEMS.filter((it) => it.region === r).length, href: 'games/clip-test-coach/' })) }, active);
  }
  function regionMastery(r) {
    const its = ITEMS.filter((it) => it.region === r);
    return its.length ? its.reduce((a, it) => a + Math.min(effLv(it.k), 3) / 3, 0) / its.length : 0;
  }
  const band = (p) => p >= 0.9 ? ['Very ready – go and pass it', 'go'] : p >= 0.75 ? ['Ready – keep the reviews going', 'ok'] : p >= 0.5 ? ['Getting there – finish the path', 'mid'] : p > 0 ? ['Not ready yet – keep training', 'low'] : ['Start the path to measure', 'low'];

  // ---------- views ----------
  function viewHtml(it, v, opts = {}) {
    if (v.t === 'img') return `
      <figure class="ct-view ct-img${v.cad ? ' cad' : ''}">
        <div class="ct-frame" data-x="${v.x}" data-y="${v.y}" data-z="${v.cad ? 2.2 : 3.2}">
          <img src="${BASE}${esc(v.src)}" alt="Pinned structure" draggable="false">
          <svg class="ct-arrow" viewBox="-80 -80 90 90" aria-hidden="true"><circle cx="0" cy="0" r="9" class="ring"/><path d="M-62,-62 L-12,-12" class="shaft-o"/><path d="M-62,-62 L-12,-12" class="shaft"/><path d="M-4,-4 L-24,-10 L-10,-24 Z" class="head"/></svg>
          <button type="button" class="ct-zoombtn" data-zoom>🔍 Whole picture</button>
        </div>
        <figcaption><span class="ct-kind">${v.cad ? '🫀 Real cadaver' : '🎨 Atlas painting'}</span> ${esc(v.cap || '')}<small>${esc(v.cred || '')}</small></figcaption>
      </figure>`;
    if (v.t === 'schema') return `<figure class="ct-view ct-schema"><div class="ct-svgbox" data-p="${esc(v.p)}" data-id="${esc(v.id)}"></div><figcaption><span class="ct-kind">🗺️ Schematic</span> ${esc(v.cap || '')}</figcaption></figure>`;
    return `<figure class="ct-view ct-clue"><div class="ct-cluebox"><span class="ct-kind">🕳️ Space · triangle · opening</span><p>${esc(v.q)}</p></div></figure>`;
  }
  function drawSchemas(scope) {
    scope.querySelectorAll('.ct-svgbox').forEach((box) => {
      const P = D.schemas[box.dataset.p]; if (!P) return;
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', P.viewBox); svg.setAttribute('class', 'ct-svg');
      const mk = (tag, a, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); parent.appendChild(e); return e; };
      const [, , W, H] = P.viewBox.split(' ').map(Number);
      mk('rect', { x: 0, y: 0, width: W, height: H, rx: 18, fill: '#0e1621' });
      P.bands.forEach((b) => mk('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: b.w / 2, fill: '#fff', opacity: '.05' }));
      const width = (s) => s.w || ({ radix: 12, truncus: 12, fasciculus: 11, terminalis: 9, divisio: 8 }[s.lv] || 5);
      let target = null;
      P.s.forEach((s) => { const p = mk('path', { d: s.d, fill: 'none', stroke: s.col, 'stroke-opacity': '.55', 'stroke-width': width(s), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); if (s.id === box.dataset.id) target = { p, s }; });
      P.s.filter((s) => s.c).forEach((s) => mk('circle', { cx: s.c[0], cy: s.c[1], r: 22, fill: s.id === box.dataset.id ? '#ffd23f' : '#2c3a4a', stroke: '#8fa1b5', 'stroke-width': 2 }));
      if (target) {
        const hp = mk('path', { d: target.s.d, fill: 'none', stroke: '#ffd23f', 'stroke-width': width(target.s) + 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'ct-hl' });
        box.appendChild(svg);
        let pt;
        if (target.s.c) pt = { x: target.s.c[0], y: target.s.c[1] };
        else { try { const L = hp.getTotalLength(); pt = hp.getPointAtLength(L * 0.5); } catch { pt = { x: W / 2, y: H / 2 }; } }
        const g = mk('g', { transform: `translate(${pt.x} ${pt.y})`, class: 'ct-svgflag' });
        mk('line', { x1: 0, y1: 0, x2: 34, y2: -46, stroke: '#fff', 'stroke-width': 4 }, g);
        mk('circle', { cx: 36, cy: -49, r: 11, fill: '#ff4d4d', stroke: '#fff', 'stroke-width': 3 }, g);
        return;
      }
      box.appendChild(svg);
    });
  }
  root.addEventListener('click', (e) => {
    const z = e.target.closest('[data-zoom]');
    if (z) { const f = z.closest('.ct-frame'); f.classList.toggle('whole'); placeFrame(f); }
  });

  // zoom the picture around the pin; the arrow tip sits exactly on the structure
  function placeFrame(f) {
    const img = f.querySelector('img'), arrow = f.querySelector('.ct-arrow');
    if (!img.naturalWidth) return;
    const W = f.clientWidth, H = f.clientHeight, nw = img.naturalWidth, nh = img.naturalHeight;
    const x = Number(f.dataset.x) / 100, y = Number(f.dataset.y) / 100;
    const whole = f.classList.contains('whole');
    const fit = Math.min(W / nw, H / nh);
    const s = whole ? fit : Math.min(fit * Number(f.dataset.z), Math.max(W / nw, H / nh) * 1.6, 1.25);
    const iw = nw * s, ih = nh * s;
    let left = whole ? (W - iw) / 2 : W / 2 - x * iw, top = whole ? (H - ih) / 2 : H / 2 - y * ih;
    if (!whole) { left = Math.min(0, Math.max(W - iw, left)); top = Math.min(0, Math.max(H - ih, top)); if (iw < W) left = (W - iw) / 2; if (ih < H) top = (H - ih) / 2; }
    Object.assign(img.style, { width: iw + 'px', height: ih + 'px', left: left + 'px', top: top + 'px' });
    const px = left + x * iw, py = top + y * ih;
    Object.assign(arrow.style, { left: px - 80 + 'px', top: py - 80 + 'px' });
    f.querySelector('[data-zoom]').textContent = whole ? '🔍 Zoom in' : '🖼️ Whole picture';
  }
  function placeFrames(scope) {
    scope.querySelectorAll('.ct-frame').forEach((f) => {
      const img = f.querySelector('img');
      if (img.complete) placeFrame(f); else img.addEventListener('load', () => placeFrame(f), { once: true });
    });
  }
  addEventListener('resize', () => placeFrames(root), { passive: true });
  function pickView(it, used = [], prefer) {
    const vs = it.views.map((v, i) => ({ v, i })).filter((x) => !used.includes(x.i));
    const pool = vs.length ? vs : it.views.map((v, i) => ({ v, i }));
    if (prefer === 'cad') { const c = pool.filter((x) => x.v.cad); if (c.length && Math.random() < 0.6) return c[Math.floor(Math.random() * c.length)]; }
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const factHtml = (it) => {
    const f = it.fact; if (!f) return '';
    const row = (i, l, t) => (t ? `<div class="fact-row"><span class="fact-ico">${i}</span><span><b>${l}</b> ${esc(t)}</span></div>` : '');
    return `<div class="fact">${row('🧭', 'Course:', f.c)}${row('⚙️', 'Function:', f.f)}${row('🩺', 'Clinic:', f.k)}</div>`;
  };
  const nameHtml = (it) => `<b class="ct-name">${esc(title(it.a))}</b>${it.en ? ` <small class="pt-en">(${esc(it.en)})</small>` : ''}${it.hy ? ' <span class="hy-tag">⭐ often asked</span>' : ''}${it.bl ? `<a class="ct-bl" href="${esc(it.bl.u)}" target="_blank" rel="noopener">🔗 See it on BlueLink – ${esc(it.bl.t)}</a>` : ''}`;

  // ---------- timer ----------
  let T = null;
  function startTimer(sec, onEnd) {
    stopTimer();
    const el = $('#ctTimer'); if (!el) return;
    const end = Date.now() + sec * 1000;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      el.innerHTML = `<span class="ct-ring" style="--p:${(left / sec) * 100}%"></span><b>${left}</b> s`;
      el.classList.toggle('hurry', left <= 10);
      if (left <= 0) { stopTimer(); onEnd(); return; }
      T = setTimeout(tick, 250);
    };
    tick();
  }
  function stopTimer() { clearTimeout(T); T = null; }

  // ---------- dashboard ----------
  function home() {
    stopTimer();
    document.body.classList.remove('ct-busy');
    const R = readiness();
    const pct = Math.round(R.score * 100);
    const [msg, cls] = band(R.score);
    const ns = nextStep();
    const done = mySteps().filter((s) => S.steps[s.id]).length;
    const due = myItems().filter((it) => S.st[it.k] && S.st[it.k].lv > 0 && S.st[it.k].due <= Date.now()).length;
    const last = S.sims[S.sims.length - 1];
    $('#ctMain').innerHTML = `
      <section class="ct-dash">
        <div class="ct-gauge ${cls}" style="--p:${pct}%"><div><b>${pct}%</b><span>ready</span></div></div>
        <div class="ct-dash-txt">
          <h2>${esc(msg)}</h2>
          <p>Structures learned: <strong>${Math.round(R.mastery * 100)}%</strong> · Last simulation: <strong>${last ? `${last.exact}/${last.n} exact${last.spell ? ` + ${last.spell} spelling` : ''}` : 'not done yet'}</strong>${R.sim === null ? ' <span class="muted">(do one simulation to calibrate the score)</span>' : ''}</p>
          <p>Path: <strong>${done} / ${mySteps().length}</strong> steps done${due ? ` · <strong class="ct-due">${due} structures due for review</strong>` : ''}</p>
        </div>
      </section>
      <section class="ct-actions">
        ${ns ? `<button type="button" class="ct-big primary" data-go="path"><span>▶ Continue the path</span><small>Step ${mySteps().indexOf(ns) + 1}: ${esc(ns.label)} – ${ns.items.length} structures</small></button>` : `<button type="button" class="ct-big primary" data-go="review"><span>✓ Path finished – review</span><small>${due} due · keeps everything fresh</small></button>`}
        <div class="ct-big sim"><span>⏱️ Clip test simulation</span><small>60 s per clip, no help – like the real exam</small>
          <div class="ct-n">${[10, 20, 30, 40].map((n) => `<button type="button" data-sim="${n}">${n}</button>`).join('')}</div></div>
        <button type="button" class="ct-big" data-go="weak"><span>🎯 Train my weakest</span><small>mistakes and due reviews first</small></button>
        <button type="button" class="ct-big" data-go="browse"><span>📚 Look through all structures</span><small>${myItems().length} structures in your regions</small></button>
      </section>
      <section class="ct-regions">
        <h3>My next clip test covers</h3>
        <div class="ct-chips">${D.regions.map((r) => `<button type="button" data-region="${esc(r)}" aria-pressed="${S.regions.includes(r)}">${esc(r)}</button>`).join('')}</div>
        <div class="ct-bars">${D.regions.filter((r) => S.regions.includes(r)).map((r) => { const p = Math.round(regionMastery(r) * 100); return `<div class="ct-bar"><span>${esc(r)}</span><i><em style="width:${p}%"></em></i><b>${p}%</b></div>`; }).join('')}</div>
        <label class="ct-check"><input type="checkbox" id="ctTimerOpt" ${S.timer ? 'checked' : ''}> Use the 60-second clock while training too</label>
      </section>
      <details class="px-why"><summary>How the coach works</summary><ul>
        <li><b>One path, always the same order:</b> region by region, the structures from real clip-test lists first, then muscles → nerves → vessels → the rest. 8 structures per step.</li>
        <li><b>Learn, then test:</b> each new structure is shown once with its name and card, then you must name it <b>twice correctly in Latin</b>, on different pictures when possible (atlas painting, real cadaver, schematic, space/opening).</li>
        <li><b>Spelling counts:</b> exact = correct, one letter off = “spelling”, English = right idea but not accepted.</li>
        <li><b>Spaced reviews:</b> old structures come back after 1, 3, 7, 14, 30 days, mixed into new steps.</li>
        <li><b>Readiness</b> = how many structures you have learned (most asked count double) + your last simulations.</li></ul></details>`;
    window.scrollTo({ top: root.offsetTop - 20, behavior: 'smooth' });
  }

  // ---------- training session (path step / review / weakest) ----------
  let X = null;
  function startPath() {
    const step = nextStep();
    if (!step) return startReview('review');
    const items = step.items.map((k) => BYK[k]);
    const fresh = items.filter((it) => !st(it.k).seen);
    const review = myItems().filter((it) => !step.items.includes(it.k) && st(it.k).lv > 0 && st(it.k).due <= Date.now()).slice(0, 3);
    X = { kind: 'path', step, title: `Step ${mySteps().indexOf(step) + 1} · ${step.label}`, items, need: Object.fromEntries(items.map((it) => [it.k, 2]).concat(review.map((it) => [it.k, 1]))), got: {}, used: {}, learn: fresh, li: 0, queue: [], errors: 0, answered: 0 };
    X.queue = G.shuffle([...items, ...review].map((it) => it.k));
    document.body.classList.add('ct-busy');
    if (X.learn.length) learnNext(); else ask();
  }
  function startReview(kind) {
    const pool = myItems();
    let list;
    if (kind === 'weak') list = pool.filter((it) => st(it.k).seen).sort((a, b) => (st(a.k).lv - st(b.k).lv) || (st(b.k).bad - st(a.k).bad)).slice(0, 10);
    else list = pool.filter((it) => st(it.k).lv > 0 && st(it.k).due <= Date.now()).slice(0, 12);
    if (!list.length) list = pool.filter((it) => st(it.k).seen).sort((a, b) => st(a.k).due - st(b.k).due).slice(0, 10);
    if (!list.length) { const ns = nextStep(); if (ns) return startPath(); list = G.shuffle(pool).slice(0, 10); }
    X = { kind, title: kind === 'weak' ? 'Train my weakest' : 'Review', items: list, need: Object.fromEntries(list.map((it) => [it.k, 1])), got: {}, used: {}, learn: [], li: 0, queue: G.shuffle(list.map((it) => it.k)), errors: 0, answered: 0 };
    document.body.classList.add('ct-busy');
    ask();
  }
  function headerHtml() {
    const tot = Object.values(X.need).reduce((a, b) => a + b, 0);
    const got = Object.entries(X.got).reduce((a, [k, v]) => a + Math.min(v, X.need[k]), 0);
    return `<div class="ct-head"><button type="button" class="ct-back" data-go="home">‹ Dashboard</button><strong>${esc(X.title)}</strong><span class="ct-prog"><i style="width:${(got / tot) * 100}%"></i></span><span id="ctTimer" class="ct-timer"></span></div>`;
  }
  function learnNext() {
    const it = X.learn[X.li];
    if (!it) return ask();
    const v = it.views.find((x) => x.cad) || it.views[0];
    st(it.k).seen = st(it.k).seen || 1; persist();
    $('#ctMain').innerHTML = `${headerHtml()}
      <div class="ct-card learn">
        <p class="ct-badge">New structure ${X.li + 1} of ${X.learn.length} · look, say it aloud, then go on</p>
        ${viewHtml(it, v)}
        <div class="ct-answer">${nameHtml(it)}${it.note ? `<small class="pt-note">${esc(it.note)}</small>` : ''}${factHtml(it)}
          ${it.views.length > 1 ? `<p class="muted">Seen on ${it.views.length} pictures – you will get a different one in the test.</p>` : ''}</div>
        <div class="btns"><button type="button" class="btn primary" data-learn>${X.li + 1 < X.learn.length ? 'Next new structure ›' : 'Start the test ›'}</button><button type="button" class="btn" data-skiplearn>Skip – I know these</button></div>
      </div>`;
    drawSchemas($('#ctMain')); placeFrames($('#ctMain'));
    X.used[it.k] = [it.views.indexOf(v)];
  }
  function ask() {
    const k = X.queue.shift();
    if (!k) return finishSession();
    const it = BYK[k];
    const pv = pickView(it, X.used[k] || [], 'cad');
    X.cur = { it, vi: pv.i, v: pv.v, start: Date.now() };
    $('#ctMain').innerHTML = `${headerHtml()}
      <div class="ct-card">
        ${viewHtml(it, pv.v)}
        <form class="ct-form" id="ctForm" autocomplete="off">
          <input id="ctIn" type="text" placeholder="Latin name of the ${pv.v.t === 'clue' ? 'space / opening' : 'pinned structure'}" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Latin name">
          <button class="btn primary" type="submit">Check</button><button class="btn" type="button" data-idk>I don't know</button>
        </form>
        <div class="ct-feedback" id="ctFb" aria-live="polite"></div>
      </div>`;
    drawSchemas($('#ctMain')); placeFrames($('#ctMain'));
    $('#ctMain').scrollIntoView({ block: 'start' });
    setTimeout(() => $('#ctIn') && $('#ctIn').focus({ preventScroll: true }), 40);
    if (S.timer) startTimer(60, () => submit(true));
  }
  function submit(timeUp) {
    if (!X || !X.cur || X.cur.done) return;
    stopTimer();
    X.cur.done = true;
    const it = X.cur.it;
    const typed = $('#ctIn') ? $('#ctIn').value : '';
    const r = timeUp && !typed.trim() ? { kind: 'blank' } : judge(typed, it);
    const s = st(it.k);
    s.seen = (s.seen || 0) + 1;
    X.answered++;
    (X.used[it.k] = X.used[it.k] || []).push(X.cur.vi);
    const fb = $('#ctFb');
    let head;
    if (r.kind === 'ok') {
      X.got[it.k] = (X.got[it.k] || 0) + 1; s.ok++;
      head = `<span class="ok">✓ Alhamdulillah – correct.</span>${r.note ? ` <span class="muted">${esc(r.note)}</span>` : ''}`;
      G.sfx.good();
      if (X.got[it.k] < X.need[it.k]) X.queue.splice(Math.min(X.queue.length, 3 + Math.floor(Math.random() * 3)), 0, it.k);
    } else {
      X.errors++; s.bad++;
      if (r.kind === 'spell') head = `<span class="almost">≈ SubhanAllah – right structure, but the spelling would cost you in the exam.</span> You wrote “${esc(typed)}”.`;
      else if (r.kind === 'en') head = `<span class="almost">≈ Right structure – but the clip test wants Latin.</span>`;
      else if (r.kind === 'blank') head = `<span class="bad">${timeUp ? '⏱️ Time is up.' : '✗ No answer.'}</span>`;
      else head = `<span class="bad">✗ Astaghfirullah – ${r.other ? `“${esc(title(r.other.a))}” is a different structure.` : `not “${esc(typed)}”.`}</span>`;
      G.sfx.bad();
      s.lv = Math.max(0, s.lv - (r.kind === 'spell' || r.kind === 'en' ? 0 : 1)); s.due = Date.now();
      X.queue.splice(Math.min(X.queue.length, 2 + Math.floor(Math.random() * 2)), 0, it.k);
    }
    if (X.kind !== 'path' && r.kind === 'ok' && X.got[it.k] >= X.need[it.k]) { s.lv = Math.min(5, s.lv + 1); s.due = Date.now() + GAP[s.lv] * DAY; }
    persist();
    fb.innerHTML = `${head}<div class="ct-answer">${nameHtml(it)}${it.note ? `<small class="pt-note">${esc(it.note)}</small>` : ''}${r.kind === 'ok' ? '' : factHtml(it)}</div>
      <div class="btns"><button type="button" class="btn primary" data-next>Next ›</button></div>`;
    $('#ctIn') && ($('#ctIn').disabled = true);
    root.querySelector('.ct-prog i') && (root.querySelector('.ct-prog i').style.width = `${(Object.entries(X.got).reduce((a, [k, v]) => a + Math.min(v, X.need[k]), 0) / Object.values(X.need).reduce((a, b) => a + b, 0)) * 100}%`);
    setTimeout(() => { const b = root.querySelector('[data-next]'); b && b.focus({ preventScroll: true }); }, 30);
  }
  function finishSession() {
    stopTimer();
    if (X.kind === 'path') {
      S.steps[X.step.id] = Date.now();
      X.items.forEach((it) => { const s = st(it.k); s.lv = Math.max(s.lv, 2); s.due = Date.now() + GAP[2] * DAY; });
    }
    persist();
    const acc = X.answered ? Math.round(((X.answered - X.errors) / X.answered) * 100) : 0;
    acc >= 85 ? (G.sfx.win(), G.confetti()) : G.sfx.good();
    const ns = nextStep();
    const R = readiness();
    $('#ctMain').innerHTML = `
      <div class="ct-card ct-end">
        <h2>${X.kind === 'path' ? `MashaAllah – ${esc(X.step.label)} done!` : 'Session done!'}</h2>
        <p>${X.answered} answers, ${X.errors} mistake${X.errors === 1 ? '' : 's'} (${acc}% right). Readiness now <strong>${Math.round(R.score * 100)}%</strong>.</p>
        <ul class="px-review">${X.items.map((it) => `<li class="${st(it.k).bad && (X.used[it.k] || []).length > X.need[it.k] ? 'bad' : 'good'}">${esc(title(it.a))}</li>`).join('')}</ul>
        <div class="btns">${ns ? `<button type="button" class="btn primary" data-go="path">Next step: ${esc(ns.label)} ›</button>` : ''}<button type="button" class="btn" data-go="home">Dashboard</button></div>
      </div>`;
  }

  // ---------- clip test simulation ----------
  let E = null;
  function startSim(n) {
    const pool = myItems();
    const weighted = G.shuffle(pool.flatMap((it) => (it.hy ? [it, it] : [it])));
    const seen = new Set(); const pick = [];
    for (const it of weighted) { if (!seen.has(it.k)) { seen.add(it.k); pick.push(it); } if (pick.length >= n) break; }
    E = { n: pick.length, list: pick.map((it) => ({ it, v: pickView(it, [], 'cad') })), i: 0, res: [] };
    document.body.classList.add('ct-busy');
    simAsk();
  }
  function simAsk() {
    if (E.i >= E.n) return simEnd();
    const q = E.list[E.i];
    $('#ctMain').innerHTML = `
      <div class="ct-head sim"><button type="button" class="ct-back" data-go="home" title="Stop the simulation">‹ Stop</button><strong>⏱️ Clip ${E.i + 1} of ${E.n}</strong><span class="ct-prog"><i style="width:${(E.i / E.n) * 100}%"></i></span><span id="ctTimer" class="ct-timer"></span></div>
      <div class="ct-card">
        ${viewHtml(q.it, q.v.v)}
        <form class="ct-form" id="ctSimForm" autocomplete="off"><input id="ctIn" type="text" placeholder="Latin name – exact spelling" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Latin name"><button class="btn primary" type="submit">Next clip ›</button></form>
        <p class="muted">The tip of the pin touches the structure. No feedback until the end – like the dissection hall.</p>
      </div>`;
    drawSchemas($('#ctMain')); placeFrames($('#ctMain'));
    $('#ctMain').scrollIntoView({ block: 'start' });
    setTimeout(() => $('#ctIn') && $('#ctIn').focus({ preventScroll: true }), 40);
    startTimer(60, () => simSubmit());
  }
  function simSubmit() {
    if (!E || E.res.length > E.i) return;
    stopTimer();
    const q = E.list[E.i];
    const typed = $('#ctIn') ? $('#ctIn').value : '';
    const r = judge(typed, q.it);
    E.res.push({ it: q.it, typed, kind: r.kind === 'ok' ? 'ok' : r.kind });
    const s = st(q.it.k);
    s.seen = (s.seen || 0) + 1;
    if (r.kind === 'ok') { s.ok++; s.lv = Math.min(5, Math.max(s.lv, 1) + 1); s.due = Date.now() + GAP[Math.min(s.lv, 5)] * DAY; }
    else if (r.kind !== 'spell') { s.bad++; s.lv = Math.max(0, s.lv - 1); s.due = Date.now(); }
    persist();
    G.sfx.click ? G.sfx.click() : null;
    E.i++;
    simAsk();
  }
  function simEnd() {
    stopTimer();
    const c = (k) => E.res.filter((r) => r.kind === k).length;
    const rec = { date: Date.now(), n: E.n, exact: c('ok'), spell: c('spell'), en: c('en'), blank: c('blank'), wrong: c('bad') };
    S.sims.push(rec); S.sims = S.sims.slice(-20); persist();
    const pct = Math.round(((rec.exact + 0.5 * rec.spell) / rec.n) * 100);
    pct >= 85 ? (G.sfx.win(), G.confetti()) : G.sfx.good();
    G.saveBest('cliptest-sim', { score: pct, stars: G.stars(pct / 100) });
    const R = readiness();
    $('#ctMain').innerHTML = `
      <div class="ct-card ct-end">
        <h2>${pct >= 85 ? 'MashaAllah – that would pass!' : pct >= 60 ? 'Good – close it up with the path.' : 'Keep training – the path will get you there.'}</h2>
        <div class="ct-score"><b>${pct}%</b><span>${rec.exact} exact · ${rec.spell} spelling · ${rec.en} English · ${rec.wrong} wrong · ${rec.blank} empty</span></div>
        <p>Readiness now <strong>${Math.round(R.score * 100)}%</strong>.</p>
        <table class="ct-table"><thead><tr><th>#</th><th>Correct name</th><th>You wrote</th><th></th></tr></thead><tbody>
          ${E.res.map((r, i) => `<tr class="${r.kind}"><td>${i + 1}</td><td>${esc(title(r.it.a))}</td><td>${esc(r.typed || '—')}</td><td>${r.kind === 'ok' ? '✓' : r.kind === 'spell' ? 'spelling' : r.kind === 'en' ? 'English' : r.kind === 'blank' ? 'empty' : '✗'}</td></tr>`).join('')}
        </tbody></table>
        <div class="btns"><button type="button" class="btn primary" data-go="weak">Train these mistakes</button><button type="button" class="btn" data-sim="${E.n}">New simulation</button><button type="button" class="btn" data-go="home">Dashboard</button></div>
      </div>`;
  }

  // ---------- browse ----------
  function browse(region) {
    document.body.classList.add('ct-busy');
    const r = region || S.regions[0] || D.regions[0];
    const its = ITEMS.filter((it) => it.region === r);
    $('#ctMain').innerHTML = `
      <div class="ct-head"><button type="button" class="ct-back" data-go="home">‹ Dashboard</button><strong>📚 All structures</strong></div>
      <div class="ct-chips">${D.regions.map((x) => `<button type="button" data-browse="${esc(x)}" aria-pressed="${x === r}">${esc(x)}</button>`).join('')}</div>
      <ol class="ct-list">${its.map((it) => { const s = S.st[it.k]; const lv = s ? Math.min(s.lv, 3) : 0; return `<li><button type="button" data-show="${esc(it.k)}"><span class="ct-dotlv l${lv}"></span>${esc(title(it.a))}${it.hy ? ' <span class="hy-tag">⭐</span>' : ''}<small>${it.views.length} view${it.views.length > 1 ? 's' : ''}</small></button></li>`; }).join('')}</ol>
      <div id="ctShow"></div>`;
  }
  function showItem(k) {
    const it = BYK[k];
    $('#ctShow').innerHTML = `<div class="ct-card learn"><div class="ct-answer">${nameHtml(it)}${factHtml(it)}</div><div class="ct-views">${it.views.map((v) => viewHtml(it, v)).join('')}</div></div>`;
    drawSchemas($('#ctShow')); placeFrames($('#ctShow'));
    $('#ctShow').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- events ----------
  root.addEventListener('click', (e) => {
    const t = e.target;
    const go = t.closest('[data-go]');
    if (go) { const g = go.dataset.go; X = null; E = null; if (g === 'home') return home(); if (g === 'path') return startPath(); if (g === 'weak' || g === 'review') return startReview(g); if (g === 'browse') return browse(); }
    const sim = t.closest('[data-sim]'); if (sim) return startSim(Number(sim.dataset.sim));
    const rg = t.closest('[data-region]');
    if (rg) { const r = rg.dataset.region; S.regions = S.regions.includes(r) ? S.regions.filter((x) => x !== r) : [...S.regions, r]; if (!S.regions.length) S.regions = [r]; S.regions = D.regions.filter((x) => S.regions.includes(x)); persist(); return home(); }
    if (t.closest('[data-learn]')) { X.li++; return learnNext(); }
    if (t.closest('[data-skiplearn]')) { X.learn.forEach((it) => { st(it.k).seen = st(it.k).seen || 1; }); persist(); return ask(); }
    if (t.closest('[data-idk]')) { $('#ctIn').value = ''; return submit(false); }
    if (t.closest('[data-next]')) return ask();
    const br = t.closest('[data-browse]'); if (br) return browse(br.dataset.browse);
    const sh = t.closest('[data-show]'); if (sh) return showItem(sh.dataset.show);
  });
  root.addEventListener('change', (e) => { if (e.target.id === 'ctTimerOpt') { S.timer = e.target.checked; persist(); } });
  root.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'ctForm') submit(false);
    if (e.target.id === 'ctSimForm') simSubmit();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && root.querySelector('[data-next]') && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); ask(); }
  });
  if ($('#ctSound')) G.sound($('#ctSound'));
  home();
})();
