// Cranial Nerve Metro – every cranial nerve is a metro line from the brainstem through its foramen to its target.
// Modes: Explore (map + cards), Ride the line (rebuild a route stop by stop), Clinic (cases), Quick quiz (spaced repetition).
(function () {
  const G = window.MAGame;
  const root = document.getElementById('cn');
  if (!root) return;
  const D = JSON.parse(document.getElementById('cnData').textContent);
  const $ = (s) => root.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  };
  const C = D.cols;
  const IC = Object.fromEntries(D.interchanges.map((i) => [i.id, i]));
  const NV = Object.fromEntries(D.nerves.map((n) => [n.n, n]));
  const LN = Object.fromEntries(D.lines.map((l) => [l.key, l]));
  const ROMAN = D.nerves.map((n) => n.n);
  const stX = (s) => (s.ic ? C[IC[s.ic].col] : C[s.col]);
  const stName = (s) => (s.ic ? IC[s.ic].name : s.label);
  const stShort = (s) => (s.ic ? IC[s.ic].label : s.short || s.label);
  const linesOf = (n) => D.lines.filter((l) => l.nerve === n);
  let mode = 'explore', svg, L = {};

  // ---------- storage (progress stays in this browser) ----------
  const KEY = 'ma-cranial';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} maReport(v, true); };
  function maReport(st, active) {
    if (!window.MAReport) return;
    const q = st.q || {}, ride = st.ride || {}, now = Date.now();
    const per = ROMAN.map((n) => { const ids = D.q[n].map((t, i) => `${n}-${i}`); const sc = ids.reduce((a, id) => a + Math.min((q[id] || {}).b || 0, 4) / 4, 0) / (ids.length || 1);
      const lines = D.lines.filter((l) => l.nerve === n); const rd = lines.filter((l) => ride[l.key]).length / (lines.length || 1); return { n, ids, sc: 0.75 * sc + 0.25 * rd }; });
    const ids = per.flatMap((p) => p.ids);
    window.MAReport('cranial', { name: 'Cranial Nerve Metro', href: 'games/cranial-nerves/', subject: 'anatomy', year: 2,
      total: ids.length, done: ids.filter((id) => q[id]).length, mastered: ids.filter((id) => (q[id] || {}).b >= 3).length,
      due: ids.filter((id) => q[id] && q[id].d <= now).length, score: per.reduce((a, p) => a + p.sc, 0) / per.length,
      areas: per.map((p) => ({ name: 'Cranial nerve ' + p.n + ' · ' + NV[p.n].la, score: p.sc, n: p.ids.length, href: 'games/cranial-nerves/?mode=quiz' })) }, active);
  }
  const DAY = 864e5, BOX_GAP = [0, 1, 3, 7, 16, 35];

  // ---------- map ----------
  function wrap(text, max) {
    const words = text.split(' '); const out = []; let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
    if (cur) out.push(cur);
    return out;
  }
  function draw() {
    const stage = $('#cnStage');
    stage.innerHTML = '';
    svg = el('svg', { viewBox: D.viewBox, class: 'cn-svg', role: 'img', 'aria-label': 'Metro map of the twelve cranial nerves' }, stage);
    const [, , W, H] = D.viewBox.split(' ').map(Number);
    el('rect', { x: 0, y: 0, width: W, height: H, rx: 18, class: 'cn-board' }, svg);
    const g = (c) => el('g', { class: c }, svg);
    L = { bg: g('cn-bg'), lines: g('cn-lines'), hit: g('cn-hit'), st: g('cn-st'), ics: g('cn-ics'), lbl: g('cn-lbls') };
    for (const h of D.headers) { const t = el('text', { x: h.x, y: 36, class: 'cn-head', 'text-anchor': 'middle' }, L.bg); t.textContent = h.text; }
    for (const r of D.regions) {
      el('rect', { x: 16, y: r.y1, width: 150, height: r.y2 - r.y1, rx: 14, class: 'cn-region' }, L.bg);
      const t = el('text', { x: 28, y: (r.y1 + r.y2) / 2, class: 'cn-region-t', transform: `rotate(-90 28 ${(r.y1 + r.y2) / 2})`, 'text-anchor': 'middle' }, L.bg);
      t.textContent = r.y2 - r.y1 > 60 ? r.label : r.label.slice(0, 5) + '.';
    }
    // lines
    for (const ln of D.lines) {
      const x0 = C.O, x1 = C.END;
      const gl = el('g', { class: 'cn-line', 'data-line': ln.key }, L.lines);
      el('line', { x1: x0, y1: ln.y, x2: x1, y2: ln.y, class: 'cn-track', stroke: ln.color }, gl);
      ln._track = gl.querySelector('.cn-track');
      ln._g = gl;
      // terminus + target text
      const tg = el('g', { class: 'cn-term', 'data-line': ln.key }, L.lbl);
      el('circle', { cx: x1, cy: ln.y, r: 9, class: 'cn-term-dot', stroke: ln.color }, tg);
      const lines = wrap(ln.end, 30).slice(0, 3);
      const t = el('text', { x: x1 + 16, y: ln.y + 4 - (lines.length - 1) * 6.5, class: 'cn-end' }, tg);
      lines.forEach((s, i) => { const sp = el('tspan', { x: x1 + 16, dy: i ? 13 : 0 }, t); sp.textContent = s; });
      ln._term = tg;
      // badge
      const bg = el('g', { class: 'cn-badge', 'data-line': ln.key, tabindex: 0, role: 'button', 'aria-label': `${ln.key} – ${NV[ln.nerve].la}` }, L.lbl);
      el('circle', { cx: 192, cy: ln.y, r: 17, fill: ln.color }, bg);
      const bt = el('text', { x: 192, y: ln.y + 5, 'text-anchor': 'middle', class: 'cn-badge-t' }, bg);
      bt.textContent = ln.key;
      ln._badge = bg;
      // own stations
      ln._st = [];
      ln.route.forEach((s, i) => {
        if (s.ic) { ln._st.push(null); return; }
        const x = stX(s);
        const sg = el('g', { class: 'cn-stop', 'data-line': ln.key, 'data-i': i }, L.st);
        el('circle', { cx: x, cy: ln.y, r: i === 0 ? 8 : 7, class: 'cn-stop-dot', stroke: ln.color }, sg);
        const lt = el('text', { x, y: s.above ? ln.y - 13 : ln.y + 21, 'text-anchor': 'middle', class: 'cn-stop-t' }, sg);
        lt.textContent = stShort(s);
        ln._st.push(sg);
      });
      el('line', { x1: x0, y1: ln.y, x2: x1, y2: ln.y, class: 'cn-hitline', 'data-line': ln.key }, L.hit);
    }
    // interchanges on top
    for (const ic of D.interchanges) {
      const ys = ic.lines.map((k) => LN[k].y);
      const y1 = Math.min(...ys) - 17, y2 = Math.max(...ys) + 17, x = C[ic.col];
      const gi = el('g', { class: 'cn-ic', 'data-ic': ic.id, tabindex: 0, role: 'button', 'aria-label': ic.name }, L.ics);
      el('rect', { x: x - 15, y: y1, width: 30, height: y2 - y1, rx: 15, class: 'cn-ic-box' }, gi);
      ys.forEach((y) => el('circle', { cx: x, cy: y, r: 4.5, class: 'cn-ic-dot' }, gi));
      const t = el('text', { x, y: y1 - 7, 'text-anchor': 'middle', class: 'cn-ic-t' }, gi);
      t.textContent = ic.label;
      ic._g = gi;
    }
  }
  function clearMarks() {
    svg.classList.remove('dim');
    svg.querySelectorAll('.on,.pin,.hidden-route,.ride,.reveal').forEach((e) => e.classList.remove('on', 'pin', 'hidden-route', 'ride', 'reveal'));
    D.lines.forEach((ln) => { ln._track.style.strokeDasharray = ''; ln._track.style.strokeDashoffset = ''; ln._track.removeAttribute('x2'); ln._track.setAttribute('x2', C.END); });
  }
  function highlight(keys, ics = []) {
    clearMarks();
    if (!keys.length && !ics.length) return;
    svg.classList.add('dim');
    keys.forEach((k) => { const ln = LN[k]; [ln._g, ln._term, ln._badge, ...ln._st.filter(Boolean)].forEach((e) => e.classList.add('on')); ln.route.forEach((s) => { if (s.ic) IC[s.ic]._g.classList.add('on'); }); });
    ics.forEach((id) => IC[id]._g.classList.add('on', 'pin'));
  }
  function pinStation(key, i) {
    const ln = LN[key]; const s = ln.route[i];
    if (!s) return;
    if (s.ic) IC[s.ic]._g.classList.add('pin');
    else ln._st[i].classList.add('pin');
  }

  // ---------- cards ----------
  function nerveCard(n, focusKey) {
    const N = NV[n];
    const ls = linesOf(n);
    const routes = ls.map((ln) => `
      <div class="cn-ticket" style="--c:${ln.color}">
        <div class="cn-ticket-h"><span class="cn-r" style="background:${ln.color}">${esc(ln.key)}</span>${esc(ln.sub || N.la)}</div>
        <ol class="cn-stops">${ln.route.map((s) => `<li class="${s.ic ? 'ic' : ''}"><b>${esc(stName(s))}</b>${s.note ? `<span>${esc(s.note)}</span>` : ''}</li>`).join('')}<li class="end"><b>${esc(ln.end)}</b></li></ol>
      </div>`).join('');
    const list = (a) => `<ul class="px-list">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return `
      <div class="cn-card-main">
        <div class="cn-title"><span class="cn-r big" style="background:${ls[0].color}">${esc(n)}</span><div><h2 class="px-name">${esc(N.la)}</h2><p class="px-en">${esc(N.en)} · <strong>${esc(N.type)}</strong></p></div></div>
        <h3 class="cn-sub">🚇 The route – stop by stop</h3>
        ${routes}
        <dl class="px-facts">
          <dt>Nuclei</dt><dd>${esc(N.nuclei)}</dd>
          <dt>What it does</dt><dd>${list(N.does)}</dd>
          ${N.muscles.length ? `<dt>Muscles</dt><dd><ul class="px-mus">${N.muscles.map((m) => `<li><span class="px-m">${esc(m)}</span></li>`).join('')}</ul></dd>` : ''}
          ${N.glands.length ? `<dt>Glands / organs</dt><dd>${list(N.glands)}</dd>` : ''}
          <dt>How to test</dt><dd>${esc(N.test)}</dd>
          <dt>If it fails</dt><dd>${esc(N.lesion)}</dd>
        </dl>
        <details class="px-clin" open><summary>🩺 Clinical</summary>${list(N.clinical)}</details>
        <div class="px-hook cn-hook"><strong>Memory hook</strong><span>${esc(N.hook)}</span></div>
      </div>`;
  }
  function icCard(ic) {
    return `
      <div class="cn-card-main">
        <div class="px-chip" style="--c:#8fa1b5">Interchange station</div>
        <h2 class="px-name">${esc(ic.name)}</h2>
        <p class="px-en">${esc(ic.bone)}</p>
        <dl class="px-facts">
          <dt>Passing through</dt><dd><ul class="px-list">${ic.contents.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></dd>
          <dt>Lines</dt><dd>${ic.lines.map((k) => `<button type="button" class="cn-r btn-r" data-goline="${k}" style="background:${LN[k].color}">${k}</button>`).join(' ')}</dd>
        </dl>
        ${ic.hook ? `<div class="px-hook cn-hook"><strong>Memory hook</strong><span>${esc(ic.hook)}</span></div>` : ''}
        ${ic.clinical ? `<details class="px-clin" open><summary>🩺 Clinical</summary><p>${esc(ic.clinical)}</p></details>` : ''}
      </div>`;
  }
  function showInfo(html) {
    const box = $('#cnInfo');
    box.hidden = false;
    box.innerHTML = html || `<div class="px-info-empty"><strong>Tap a line, a numbered badge or a white interchange station.</strong><span>Each nerve is a metro line: it starts in the brain, stops in its spaces and foramina inside the skull and ends at its target. Interchanges show which nerves travel together.</span></div>`;
  }
  function openNerve(n, key, scroll) {
    highlight(linesOf(n).map((l) => l.key));
    showInfo(nerveCard(n, key));
    if (scroll) $('#cnInfo').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- mastery strip ----------
  function mastery() {
    const st = load(); const q = st.q || {}; const ride = st.ride || {};
    return ROMAN.map((n) => {
      const items = (D.q[n] || []).map((_, i) => q[`${n}-${i}`]);
      const pct = items.length ? items.reduce((a, b) => a + (b ? b.b : 0), 0) / (items.length * 5) : 0;
      const rides = linesOf(n).filter((l) => ride[l.key]).length;
      return { n, pct, rode: rides === linesOf(n).length, color: linesOf(n)[0].color };
    });
  }
  function masteryHtml() {
    return `<div class="cn-mastery">${mastery().map((m) => `<span class="cn-tile${m.rode ? ' rode' : ''}" style="--c:${m.color};--p:${Math.round(m.pct * 100)}%" title="${esc(NV[m.n].la)}: quiz ${Math.round(m.pct * 100)}%${m.rode ? ', route ridden' : ''}"><b>${m.n}</b><i></i></span>`).join('')}</div>
      <p class="cn-legend-m">Bar = how well the quick-quiz facts sit · 🚇 = route ridden without help</p>`;
  }

  // ---------- Ride the line ----------
  const R = { queue: [], key: null, i: 0, errors: 0, total: 0, done: false };
  function rideMenu() {
    svg.classList.remove('riding');
    clearMarks();
    showInfo(null); $('#cnInfo').hidden = true;
    $('#cnPanel').innerHTML = `
      <h2>🚇 Ride the line</h2>
      <p>Pick a line. You start in the brain – choose every next stop until the end of the line. The map hides the names, so the route has to come from your memory. Always ride the same way: <b>brain → inside the skull → foramen → outside → target</b>.</p>
      ${masteryHtml()}
      <div class="cn-pad">${D.lines.map((l) => `<button type="button" data-ride="${l.key}" style="--c:${l.color}">${l.key}</button>`).join('')}</div>
      <div class="btns"><button type="button" class="btn primary" data-rideall>Ride all 14 lines in order</button></div>`;
  }
  function rideStart(keys) {
    R.queue = keys; R.total = 0; R.errors = 0;
    rideLine(R.queue.shift());
  }
  function rideLine(key) {
    R.key = key; R.i = 0; R.done = false; R.lineErr = 0;
    clearMarks();
    svg.classList.add('riding');
    const ln = LN[key];
    svg.classList.add('dim');
    ln._g.classList.add('ride'); ln._badge.classList.add('on');
    ln._st.filter(Boolean).forEach((s) => s.classList.add('hidden-route'));
    ln._term.classList.add('hidden-route');
    ln._track.setAttribute('x2', C.O);
    $('#cnInfo').hidden = true;
    rideAsk();
  }
  function stationsAtCol(col) {
    const out = new Set();
    D.lines.forEach((l) => l.route.forEach((s) => { const c = s.ic ? IC[s.ic].col : s.col; if (c === col) out.add(stName(s)); }));
    return [...out];
  }
  function rideAsk(msg = '') {
    const ln = LN[R.key];
    const N = NV[ln.nerve];
    const atEnd = R.i >= ln.route.length;
    const s = ln.route[R.i];
    const want = atEnd ? ln.end : stName(s);
    const pool = atEnd ? D.lines.map((l) => l.end) : stationsAtCol(s.ic ? IC[s.ic].col : s.col);
    if (R.optsFor !== `${R.key}-${R.i}`) {
      const others = G.shuffle(pool.filter((x) => x !== want));
      const extra = G.shuffle(D.lines.flatMap((l) => l.route.map(stName)).filter((x) => x !== want && !others.includes(x)));
      R.opts = G.shuffle([want, ...others.slice(0, 3), ...extra].slice(0, 4));
      R.optsFor = `${R.key}-${R.i}`;
    }
    const q = R.i === 0 ? 'Where does it leave the brain?' : atEnd ? 'Where does the line end – what does it reach?' : 'Next stop?';
    const prog = ln.route.length + 1;
    $('#cnPanel').innerHTML = `
      <div class="cn-ride-h"><span class="cn-r big" style="background:${ln.color}">${esc(ln.key)}</span><div><h2>${esc(ln.sub || N.la)}</h2><p class="muted">Stop ${Math.min(R.i + 1, prog)} of ${prog}${R.queue.length ? ` · ${R.queue.length} more line${R.queue.length > 1 ? 's' : ''} after this` : ''}</p></div></div>
      <div class="cn-dots">${Array.from({ length: prog }, (_, k) => `<i class="${k < R.i ? 'ok' : k === R.i ? 'now' : ''}" style="--c:${ln.color}"></i>`).join('')}</div>
      <p class="cn-q">${q}</p>
      <div class="cn-opts">${R.opts.map((o) => `<button type="button" class="cn-opt" data-opt="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <p class="px-msg" aria-live="polite">${msg}</p>`;
  }
  function rideReveal(i) {
    const ln = LN[R.key];
    const s = ln.route[i];
    const x = s ? stX(s) : C.END;
    const tr = ln._track;
    tr.style.transition = 'none';
    const from = Number(tr.getAttribute('x2'));
    tr.setAttribute('x2', x);
    const len = x - from;
    if (len > 0) {
      tr.style.strokeDasharray = `${x - C.O}`; tr.style.strokeDashoffset = `${len}`;
      tr.getBoundingClientRect();
      tr.style.transition = 'stroke-dashoffset .6s ease-out'; tr.style.strokeDashoffset = '0';
    }
    if (s && !s.ic) { ln._st[i].classList.remove('hidden-route'); ln._st[i].classList.add('on'); }
    if (s && s.ic) IC[s.ic]._g.classList.add('reveal');
    if (!s) { ln._term.classList.remove('hidden-route'); ln._term.classList.add('on'); }
  }
  function rideAnswer(o, btn) {
    const ln = LN[R.key];
    const atEnd = R.i >= ln.route.length;
    const want = atEnd ? ln.end : stName(ln.route[R.i]);
    if (o !== want) { R.errors++; R.lineErr++; G.sfx.bad(); btn.classList.add('no'); btn.disabled = true; const m = $('#cnPanel .px-msg'); m.innerHTML = `<span class="bad">Astaghfirullah – not this stop.</span> Think: which column are we in – inside the skull, the foramen, or outside?`; return; }
    G.sfx.good(); R.total++;
    rideReveal(R.i);
    const s = ln.route[R.i];
    const note = s && s.note ? `<span class="cn-note">📍 ${esc(s.note)}</span>` : '';
    R.i++;
    if (atEnd) return rideLineDone();
    rideAsk(`<span class="ok">Alhamdulillah – ${esc(want)}.</span> ${note}`);
  }
  function rideLineDone() {
    const ln = LN[R.key];
    const st = load(); st.ride = st.ride || {};
    if (R.lineErr === 0) st.ride[ln.key] = { last: Date.now(), n: ((st.ride[ln.key] || {}).n || 0) + 1 };
    save(st);
    if (R.queue.length) {
      $('#cnPanel').innerHTML = `<div class="cn-ride-h"><span class="cn-r big" style="background:${ln.color}">${esc(ln.key)}</span><h2>Line ${esc(ln.key)} complete${R.lineErr ? ` – ${R.lineErr} wrong stop${R.lineErr > 1 ? 's' : ''}` : ' – no mistakes!'}</h2></div><div class="btns"><button type="button" class="btn primary" data-ridenext>Next line: ${esc(R.queue[0])} ›</button></div>`;
      return;
    }
    const perfect = R.errors === 0;
    perfect ? (G.sfx.win(), G.confetti()) : G.sfx.good();
    $('#cnPanel').innerHTML = `<h2>${perfect ? 'MashaAllah – a perfect ride!' : 'End of the line.'}</h2><p>${R.errors} wrong stop${R.errors === 1 ? '' : 's'}. Ride it again tomorrow – the same route every time makes it automatic.</p>${masteryHtml()}<div class="btns"><button type="button" class="btn primary" data-rideagain="${esc(R.key)}">Ride ${esc(R.key)} again</button><button type="button" class="btn" data-ridemenu>Choose another line</button></div>`;
    showInfo(nerveCard(ln.nerve, ln.key));
  }

  // ---------- Clinic ----------
  const K = { order: [], i: 0, score: 0, answered: false };
  function clinicStart() {
    K.order = G.shuffle(D.cases.map((c) => c.id)); K.i = 0; K.score = 0;
    clinicAsk();
  }
  function clinicAsk() {
    clearMarks(); $('#cnInfo').hidden = true; K.answered = false;
    if (K.i >= K.order.length) return clinicDone();
    const c = D.cases.find((x) => x.id === K.order[K.i]);
    let opts = '';
    if (c.ask === 'nerve') opts = `<div class="cn-pad">${ROMAN.map((n) => `<button type="button" data-cn="${n}" style="--c:${linesOf(n)[0].color}">${n}</button>`).join('')}</div>`;
    else { const o = G.shuffle([c.answer, ...G.shuffle(D.interchanges.map((i) => i.id).filter((x) => x !== c.answer)).slice(0, 3)]); opts = `<div class="cn-opts">${o.map((id) => `<button type="button" class="cn-opt" data-site="${id}">${esc(IC[id].name)}</button>`).join('')}</div>`; }
    $('#cnPanel').innerHTML = `
      <div class="cn-case-h"><span>🩺 Case ${K.i + 1} of ${K.order.length}</span><span>Score <strong>${K.score}</strong></span></div>
      <p class="cn-story">${esc(c.story)}</p>
      <p class="cn-q">${c.ask === 'nerve' ? 'Which cranial nerve is affected?' : 'Where is the lesion?'}</p>
      ${opts}
      <p class="px-msg" aria-live="polite"></p>`;
  }
  function clinicAnswer(val, btn) {
    if (K.answered) return;
    const c = D.cases.find((x) => x.id === K.order[K.i]);
    const ok = val === c.answer;
    const m = $('#cnPanel .px-msg');
    if (!ok && !btn.classList.contains('no')) { btn.classList.add('no'); btn.disabled = true; G.sfx.bad(); m.innerHTML = '<span class="bad">Astaghfirullah – not this one.</span> Read the signs again – which muscle, which sense, which reflex?'; K.miss = true; return; }
    if (!ok) return;
    K.answered = true;
    if (!K.miss) K.score++;
    K.miss = false;
    G.sfx.good();
    // show it on the map
    if (c.ask === 'site') highlight(IC[c.answer].lines, [c.answer]);
    else {
      const [lk, si] = (c.site || '').split(':');
      const keys = LN[lk] && c.answer === 'V' ? [lk] : linesOf(c.answer).map((l) => l.key);
      highlight(keys);
      if (LN[lk] && si !== undefined) pinStation(lk, Number(si));
    }
    m.innerHTML = `<span class="ok">Alhamdulillah – correct.</span> ${esc(c.explain)}`;
    btn.classList.add('yes');
    $('#cnPanel').insertAdjacentHTML('beforeend', `<div class="btns"><button type="button" class="btn primary" data-casenext>Next case ›</button><button type="button" class="btn" data-caseinfo="${c.ask === 'nerve' ? c.answer : 'ic:' + c.answer}">Read the full card</button></div>`);
    $('#cnStage').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function clinicDone() {
    const r = K.score / K.order.length;
    G.saveBest('cranial-clinic', { score: K.score, stars: G.stars(r) });
    r >= 0.85 ? (G.sfx.win(), G.confetti()) : G.sfx.good();
    $('#cnPanel').innerHTML = `<h2>${r >= 0.85 ? 'MashaAllah – a real clinician!' : 'Ward round finished.'}</h2><p>${K.score} of ${K.order.length} cases right at the first try.</p><div class="btns"><button type="button" class="btn primary" data-clinic>New ward round</button></div>`;
  }

  // ---------- Quick quiz (Leitner boxes) ----------
  const Q = { list: [], i: 0, score: 0, answered: false };
  function quizStart() {
    const st = load(); const q = st.q || {};
    const now = Date.now();
    const all = ROMAN.flatMap((n) => D.q[n].map((t, i) => ({ id: `${n}-${i}`, n, t, s: q[`${n}-${i}`] })));
    const due = G.shuffle(all.filter((x) => x.s && x.s.d <= now)).sort((a, b) => a.s.b - b.s.b);
    const fresh = G.shuffle(all.filter((x) => !x.s));
    const later = G.shuffle(all.filter((x) => x.s && x.s.d > now)).sort((a, b) => a.s.d - b.s.d);
    Q.list = [...due, ...fresh, ...later].slice(0, 12);
    Q.dueCount = due.length;
    Q.i = 0; Q.score = 0;
    quizAsk();
  }
  function quizAsk() {
    clearMarks(); $('#cnInfo').hidden = true; Q.answered = false;
    if (Q.i >= Q.list.length) return quizDone();
    const it = Q.list[Q.i];
    $('#cnPanel').innerHTML = `
      <div class="cn-case-h"><span>⚡ ${Q.i + 1} / ${Q.list.length}${Q.i === 0 && Q.dueCount ? ` · ${Q.dueCount} due for review` : ''}</span><span>Score <strong>${Q.score}</strong></span></div>
      <p class="cn-story big">${esc(it.t)}</p>
      <div class="cn-pad">${ROMAN.map((n) => `<button type="button" data-qn="${n}" style="--c:${linesOf(n)[0].color}">${n}</button>`).join('')}</div>
      <p class="px-msg" aria-live="polite"></p>`;
  }
  function quizAnswer(n, btn) {
    if (Q.answered) return;
    Q.answered = true;
    const it = Q.list[Q.i];
    const ok = n === it.n;
    const st = load(); st.q = st.q || {};
    const prev = st.q[it.id] || { b: 0 };
    const b = ok ? Math.min(5, prev.b + 1) : 0;
    st.q[it.id] = { b, d: Date.now() + BOX_GAP[b] * DAY };
    save(st);
    const m = $('#cnPanel .px-msg');
    if (ok) { Q.score++; G.sfx.good(); btn.classList.add('yes'); m.innerHTML = `<span class="ok">Alhamdulillah – ${esc(it.n)}, ${esc(NV[it.n].la)}.</span> <span class="muted">Comes back in ${BOX_GAP[b]} day${BOX_GAP[b] === 1 ? '' : 's'}.</span>`; }
    else { G.sfx.bad(); btn.classList.add('no'); root.querySelector(`[data-qn="${it.n}"]`).classList.add('yes'); m.innerHTML = `<span class="bad">Astaghfirullah – it is ${esc(it.n)}, ${esc(NV[it.n].la)}.</span> <span class="muted">It will come back soon.</span>`; }
    highlight(linesOf(it.n).map((l) => l.key));
    $('#cnPanel').insertAdjacentHTML('beforeend', `<div class="btns"><button type="button" class="btn primary" data-qnext>Next ›</button><button type="button" class="btn" data-caseinfo="${it.n}">Read the card</button></div>`);
  }
  function quizDone() {
    const r = Q.score / Q.list.length;
    G.saveBest('cranial-quick', { score: Q.score, stars: G.stars(r) });
    r >= 0.9 ? (G.sfx.win(), G.confetti()) : G.sfx.good();
    $('#cnPanel').innerHTML = `<h2>${r >= 0.9 ? 'MashaAllah!' : 'Round done.'}</h2><p>${Q.score} of ${Q.list.length}. Wrong ones come back first next time; right ones wait longer and longer (1 → 3 → 7 → 16 → 35 days).</p>${masteryHtml()}<div class="btns"><button type="button" class="btn primary" data-quiz>Next round</button></div>`;
  }

  // ---------- modes & events ----------
  function setMode(m) {
    mode = m;
    root.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
    svg.classList.remove('riding');
    clearMarks();
    const panel = $('#cnPanel');
    panel.hidden = m === 'explore';
    if (m === 'explore') { showInfo(null); }
    else if (m === 'ride') rideMenu();
    else if (m === 'clinic') clinicStart();
    else if (m === 'quiz') quizStart();
  }
  root.addEventListener('click', (e) => {
    const t = e.target;
    const mb = t.closest('[data-mode]'); if (mb) return setMode(mb.dataset.mode);
    const gl = t.closest('[data-goline]'); if (gl) { const ln = LN[gl.dataset.goline]; openNerve(ln.nerve, ln.key, true); return; }
    const ci = t.closest('[data-caseinfo]');
    if (ci) { const v = ci.dataset.caseinfo; showInfo(v.startsWith('ic:') ? icCard(IC[v.slice(3)]) : nerveCard(v)); $('#cnInfo').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (t.closest('[data-ridemenu]')) return rideMenu();
    const rb = t.closest('[data-ride]'); if (rb) return rideStart([rb.dataset.ride]);
    if (t.closest('[data-rideall]')) return rideStart(D.lines.slice().sort((a, b) => ROMAN.indexOf(a.nerve) - ROMAN.indexOf(b.nerve) || a.key.localeCompare(b.key)).map((l) => l.key));
    if (t.closest('[data-ridenext]')) return rideLine(R.queue.shift());
    const ra = t.closest('[data-rideagain]'); if (ra) return rideStart([ra.dataset.rideagain]);
    const op = t.closest('[data-opt]'); if (op && mode === 'ride') return rideAnswer(op.dataset.opt, op);
    const cn = t.closest('[data-cn]'); if (cn) return clinicAnswer(cn.dataset.cn, cn);
    const sb = t.closest('[data-site]'); if (sb) return clinicAnswer(sb.dataset.site, sb);
    if (t.closest('[data-casenext]')) { K.i++; return clinicAsk(); }
    if (t.closest('[data-clinic]')) return clinicStart();
    const qn = t.closest('[data-qn]'); if (qn) return quizAnswer(qn.dataset.qn, qn);
    if (t.closest('[data-qnext]')) { Q.i++; return quizAsk(); }
    if (t.closest('[data-quiz]')) return quizStart();
    // map clicks (explore only)
    if (mode !== 'explore' || !svg.contains(t)) return;
    const ic = t.closest('[data-ic]');
    if (ic) { const I = IC[ic.dataset.ic]; highlight(I.lines, [I.id]); showInfo(icCard(I)); return; }
    const ln = t.closest('[data-line]');
    if (ln) { const l = LN[ln.dataset.line]; openNerve(l.nerve, l.key); const si = t.closest('[data-i]'); if (si) pinStation(l.key, Number(si.dataset.i)); return; }
    clearMarks(); showInfo(null);
  });
  root.addEventListener('keydown', (e) => {
    const t = e.target.closest('.cn-badge, .cn-ic');
    if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  draw();
  maReport(load(), false);
  if ($('#cnSound')) G.sound($('#cnSound'));
  const p = new URLSearchParams(location.search).get('mode');
  setMode(['ride', 'clinic', 'quiz'].includes(p) ? p : 'explore');
})();
