// Embryo Journey – embryology game for Mumen Anatomy. Learn each phase (first weeks) and rebuild the whole film from memory.
// Content: assets/embryo-data.js · pictures: assets/embryo-scenes.js · progress: localStorage "ma-embryo".
(function () {
  'use strict';
  const app = document.getElementById('emApp'); if (!app) return;
  const BASE = document.getElementById('em').dataset.base || '/';
  const { EV, ST, TAP, WHEN, CASE } = window.EMBRYO_DATA, { S: SC, svg } = window.EMBRYO;
  const STORY = JSON.parse(document.getElementById('emStory').textContent);
  const DAY = 864e5, GAPS = [1, 3, 7, 14, 30, 60], KEY = 'ma-embryo';
  let P; try { P = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { P = {}; }
  P.box = P.box || {}; P.st = P.st || {}; P.film = P.film || {};
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const evBy = Object.fromEntries(EV.map((e, i) => [e.id, Object.assign(e, { i })]));

  /* ---------- every question has a key, so mistakes can come back ---------- */
  const Q = {};
  ST.forEach((s) => s.q.forEach((q, i) => { Q[`${s.id}.q${i}`] = { t: 'mc', st: s.id, q: q[0], a: q[1], d: q[2], why: q[3] }; }));
  TAP.forEach((t, i) => { Q[`tap.${t[0]}.${t[1]}`] = { t: 'tap', st: t[4], sc: t[0], p: t[1], what: t[2], why: t[3] }; });
  EV.forEach((e, i) => { if (i) Q[`next.${e.id}`] = { t: 'next', ev: e, from: EV[i - 1], st: (ST.find((s) => s.ev.includes(e.id)) || {}).id }; });
  CASE.forEach((c, i) => { Q[`case.${i}`] = { t: 'mc', st: 'case', q: c[0], ask: 'What went wrong?', a: c[1], d: c[2], why: c[4], sc: evBy[c[3]].sc, when: evBy[c[3]].when }; });
  CASE.forEach((c, i) => { if (/\?$/.test(c[0])) Q[`case.${i}`].ask = ''; });
  WHEN.forEach((w, i) => { Q[`when.${i}`] = { t: 'when', st: 'when', q: w[0], bin: w[1], why: w[2] }; });
  const KEYS = Object.keys(Q);
  const mark = (k, ok) => { const b = P.box[k] || { n: 0 }; b.n = ok ? Math.min(6, b.n + 1) : 0; b.due = ok ? Date.now() + GAPS[Math.max(0, b.n - 1)] * DAY : Date.now(); P.box[k] = b; save(); };
  const due = () => KEYS.filter((k) => P.box[k] && P.box[k].due <= Date.now());
  const part = (f) => { const ks = KEYS.filter(f); return ks.reduce((a, k) => a + Math.min(3, (P.box[k] || { n: 0 }).n) / 3, 0) / (ks.length || 1); };
  const stScore = (id) => part((k) => Q[k].st === id);
  const ready = () => 0.6 * ST.reduce((a, s) => a + stScore(s.id), 0) / ST.length + 0.15 * part((k) => Q[k].t === 'when') + 0.1 * part((k) => Q[k].st === 'case') + 0.15 * Math.min(1, (P.film.level || 0) / 2);
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} report(true); }
  function report(active) {
    if (!window.MAReport) return; const all = KEYS.map((k) => P.box[k]).filter(Boolean);
    window.MAReport('embryo', { name: 'Embryo Journey', href: 'games/embryo-journey/', subject: 'histology', year: 1, total: KEYS.length, done: all.length, mastered: all.filter((b) => b.n >= 3).length, due: due().length, score: ready(), areas: ST.map((s) => ({ name: 'Embryology · ' + s.t, score: stScore(s.id), n: KEYS.filter((k) => Q[k].st === s.id).length, href: 'games/embryo-journey/#' + s.id })) }, active);
  }

  /* ---------- small helpers ---------- */
  const pic = (id, o) => `<div class="emg-pic">${svg(id, o)}</div>`;
  const WORD = { ok: 'Alhamdulillah ✓', almost: 'SubhanAllah – almost', bad: 'Astaghfirullah ✗' };
  const show = (h) => { app.innerHTML = h; const f = app.querySelector('[data-focus]'); if (f) f.focus({ preventScroll: true }); const tb = document.getElementById('maTrial') || document.querySelector('.ma-trialbar,.ma-trial'), off = tb && getComputedStyle(tb).position !== 'static' ? tb.offsetHeight + 10 : 12, y = app.getBoundingClientRect().top; if (y < off || y > 260) window.scrollBy({ top: y - off }); };
  const on = (sel, fn) => app.querySelectorAll(sel).forEach((el) => el.addEventListener('click', (e) => fn(el, e)));
  const top = (title, n, of) => `<div class="emg-top"><button type="button" class="em-btn" data-home>‹ Menu</button><b>${esc(title)}</b>${of ? `<span>${n} / ${of}</span>` : '<span></span>'}</div>${of ? `<div class="emg-bar"><i style="width:${Math.round(100 * n / of)}%"></i></div>` : ''}`;
  const fb = (kind, text, btn = 'Next ›') => `<div class="emg-fb ${kind}" role="status"><b>${WORD[kind]}</b><p>${text}</p><button type="button" class="em-btn em-next" data-next data-focus>${btn}</button></div>`;
  const home = () => { history.replaceState(null, '', location.pathname + location.search); menu(); };
  app.addEventListener('click', (e) => { if (e.target.closest('[data-home]')) home(); });

  /* ---------- menu ---------- */
  function menu() {
    const r = Math.round(100 * ready()), d = due().length, nx = ST.find((s) => !P.st[s.id]) || ST.slice().sort((a, b) => stScore(a.id) - stScore(b.id))[0];
    const seen = (e) => (P.box['next.' + e.id] || { n: 0 }).n > 0 || (e.i === 0 && P.film.level);
    show(`<div class="emg-hero"><div class="emg-ring" style="--p:${r}"><b>${r}%</b><span>known</span></div><div><h2>${r ? 'Welcome back' : 'From one cell to a human form'}</h2>
      <p>${d ? `<b>${d}</b> question${d > 1 ? 's are' : ' is'} waiting for a short review.` : P.st.s1 ? 'No review is due today. Go one station further.' : 'Start with station 1. It takes about five minutes.'}</p>
      <div class="em-row">${d ? `<button type="button" class="em-btn em-next" data-go="review">↻ Review ${Math.min(d, 15)}</button>` : ''}<button type="button" class="em-btn ${d ? '' : 'em-next'}" data-st="${nx.id}">${P.st[nx.id] ? 'Train' : 'Go to'}: ${esc(nx.t)} ›</button></div></div></div>
    <div class="emg-film" role="list" aria-label="The film of the first eight weeks">${EV.map((e) => `<button type="button" role="listitem" class="emg-cell${seen(e) ? ' on' : ''}" data-ev="${e.id}" aria-label="${esc(e.when + ': ' + e.what)}">${svg(e.sc, { labels: false })}<small>${e.when}</small></button>`).join('')}</div>
    <p class="emg-hint">This is your film. A picture gets its colour when you know what happens there. Tap a picture to look at it.</p>
    <h3 class="emg-h">1 · Learn: nine short stations</h3>
    <div class="emg-path">${ST.map((s, i) => { const st = P.st[s.id]; return `<button type="button" class="emg-st${st ? ' done' : ''}${s === nx && !st ? ' nxt' : ''}" data-st="${s.id}"><span class="ic" aria-hidden="true">${s.ic}</span><span><b>${i + 1}. ${esc(s.t)}</b><small>${esc(s.s)}</small></span><span class="emg-s" aria-label="${st ? st.stars : 0} of 3 stars">${'★'.repeat(st ? st.stars : 0)}${'☆'.repeat(3 - (st ? st.stars : 0))}</span></button>`; }).join('')}</div>
    <h3 class="emg-h">2 · Remember: play with the whole film</h3>
    <div class="emg-modes">
      <button type="button" data-go="grow"><b>🌱 Grow the embryo</b><small>Start with one egg. Choose what happens next, step by step, until week 8.</small><em>${P.film.best != null ? `best: ${P.film.best} mistake${P.film.best === 1 ? '' : 's'}` : '26 steps'}</em></button>
      <button type="button" data-go="memory"><b>🧠 From memory</b><small>The same film, but no answers to choose from. Say it out loud, then check.</small><em>${P.film.mem != null ? `last: ${P.film.mem} of ${EV.length - 1}${P.film.due ? P.film.due <= Date.now() ? ' · due today' : ' · again in ' + Math.ceil((P.film.due - Date.now()) / DAY) + ' d' : ''}` : 'after “Grow”'}</em></button>
      <button type="button" data-go="when"><b>📅 Which week?</b><small>Put each event into the right week.</small><em>${WHEN.length} events</em></button>
      <button type="button" data-go="tap"><b>👆 Tap the picture</b><small>Find the structure. The names are hidden.</small><em>${TAP.length} structures</em></button>
      <button type="button" data-go="case"><b>🩺 What went wrong?</b><small>A patient, and one step that failed.</small><em>${CASE.length} cases</em></button>
    </div>`);
    on('[data-st]', (b) => station(b.dataset.st)); on('[data-go]', (b) => MODES[b.dataset.go]()); on('[data-ev]', (b) => look(evBy[b.dataset.ev]));
  }
  function look(e) {
    show(`${top('The film', e.i + 1, EV.length)}<div class="emg-card">${pic(e.sc)}<div class="emg-day">${e.when}</div><h2 class="emg-q">${esc(e.what)}</h2><p>${esc(e.tell)}</p><div class="em-row"><button type="button" class="em-btn" data-a="-1" ${e.i ? '' : 'disabled'}>‹ Before</button><button type="button" class="em-btn em-next" data-a="1" data-focus ${e.i < EV.length - 1 ? '' : 'disabled'}>After ›</button></div></div>`);
    on('[data-a]', (b) => look(EV[e.i + +b.dataset.a]));
  }

  /* ---------- one question of any type; done(ok) ---------- */
  function ask(k, head, done) {
    const q = Q[k];
    if (q.t === 'tap') return askTap(k, q, head, done);
    if (q.t === 'when') return askWhen(k, q, head, done);
    let opts, body, right, why, sc2 = '';
    if (q.t === 'next') {
      right = q.ev.what; why = `<b>${q.ev.when}.</b> ${esc(q.ev.tell)}`; sc2 = q.ev.sc; opts = [right, ...wrongNext(q.ev)];
      body = `${pic(q.from.sc, { labels: false })}<div class="emg-day">${q.from.when}</div><h2 class="emg-q">What happens next?</h2>`;
    } else {
      right = q.a; why = `${q.when ? `<b>${q.when}.</b> ` : ''}${esc(q.why)}`; sc2 = q.sc || ''; opts = [q.a, ...q.d];
      body = q.st === 'case' ? `<div class="emg-story"><span aria-hidden="true">🩺</span><p>${esc(q.q)}</p></div>${q.ask ? `<h2 class="emg-q">${q.ask}</h2>` : ''}` : `<h2 class="emg-q">${esc(q.q)}</h2>`;
    }
    opts = shuf(opts);
    show(`${head}<div class="emg-card">${body}<div class="emg-opts">${opts.map((o, i) => `<button type="button" data-o="${i}">${esc(o)}</button>`).join('')}</div><div id="emFb"></div></div>`);
    on('[data-o]', (b) => {
      if (app.querySelector('.emg-fb')) return; const ok = opts[b.dataset.o] === right;
      app.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; if (opts[x.dataset.o] === right) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
      if (sc2 && q.t === 'next') app.querySelector('.emg-pic').outerHTML = pic(sc2); 
      mark(k, ok); end(`${ok ? '' : `<b>Right answer:</b> ${esc(right)}<br>`}${why}${sc2 && q.st === 'case' ? pic(sc2) : ''}`, ok, done);
    });
  }
  function end(text, ok, done, kind) { app.querySelector('#emFb').innerHTML = fb(kind || (ok ? 'ok' : 'bad'), text); const n = app.querySelector('[data-next]'); n.onclick = () => done(ok); n.focus({ preventScroll: true }); const r = app.querySelector('.emg-fb').getBoundingClientRect(); if (r.bottom > innerHeight) window.scrollBy({ top: r.bottom - innerHeight + 16, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  function wrongNext(e, n = 2) {
    const later = EV.filter((x) => x.i > e.i && !(x.g && x.g === e.g) && x.i > e.i + (e.i < 24 ? 0 : -1)), before = EV.filter((x) => x.i < e.i - 1);
    const near = shuf(later.slice(0, 5)); const out = near.slice(0, n); if (out.length < n) out.push(...shuf(before.slice(-5)).slice(0, n - out.length)); return out.map((x) => x.what);
  }
  function askWhen(k, q, head, done) {
    const B = [[1, 'Week 1'], [2, 'Week 2'], [3, 'Week 3'], [4, 'Week 4'], [5, 'Weeks 5–8']];
    show(`${head}<div class="emg-card"><p class="emg-hint">In which week?</p><h2 class="emg-q big">${esc(q.q)}</h2><div class="emg-weeks">${B.map(([b, t]) => `<button type="button" data-w="${b}">${t}</button>`).join('')}</div><div id="emFb"></div></div>`);
    on('[data-w]', (b) => { if (app.querySelector('.emg-fb')) return; const w = +b.dataset.w, ok = w === q.bin; app.querySelectorAll('[data-w]').forEach((x) => { x.disabled = true; if (+x.dataset.w === q.bin) x.classList.add('right'); }); if (!ok) b.classList.add('wrong'); mark(k, ok); end(esc(q.why), ok, done, ok ? 'ok' : Math.abs(w - q.bin) === 1 ? 'almost' : 'bad'); });
  }
  function askTap(k, q, head, done) {
    let tries = 0; const s = SC[q.sc];
    show(`${head}<div class="emg-card"><div class="emg-day">${esc(s.d)}</div><h2 class="emg-q">Tap ${esc(q.what)}.</h2><div class="emg-tap">${pic(q.sc, { labels: false })}</div><div class="em-row"><button type="button" class="em-btn" data-idk>I don’t know – show me</button></div><div id="emFb"></div></div>`);
    const box = app.querySelector('.emg-tap svg'); const parts = [...box.querySelectorAll(`[data-p="${q.p}"]`)];
    const finish = (ok) => {
      box.classList.add('shown'); parts.forEach((g) => g.classList.add('hit')); app.querySelector('[data-idk]').remove();
      const lab = document.createElement('div'); lab.innerHTML = svg(q.sc, { only: [q.p] }); const l = lab.querySelector('.em-lab'); if (l) box.appendChild(l);
      mark(k, ok); end(esc(q.why), ok, done, ok ? 'ok' : tries ? 'almost' : 'bad');
    };
    box.addEventListener('click', (e) => {
      if (app.querySelector('.emg-fb')) return;
      const m = box.getScreenCTM().inverse(), pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
      const el = e.target.closest('[data-p]'); let ok = !!el && el.dataset.p === q.p;
      if (!ok) ok = s.l.some((l) => l[0] === q.p && Math.hypot(l[5] - pt.x, l[6] - pt.y) < 13) && !(el && s.l.some((l) => l[0] === el.dataset.p && Math.hypot(l[5] - pt.x, l[6] - pt.y) < 9));
      if (ok) return finish(tries === 0);
      tries++; const c = document.createElementNS('http://www.w3.org/2000/svg', 'g'); c.setAttribute('class', 'miss'); c.innerHTML = `<path d="M${pt.x - 6} ${pt.y - 6}l12 12m0 -12l-12 12"/>`; box.appendChild(c);
      if (tries >= 2) finish(false); else { const nm = el && (s.l.find((l) => l[0] === el.dataset.p) || [])[1]; app.querySelector('#emFb').innerHTML = `<p class="emg-hint" role="status">Not quite${nm ? ` – that is: <b>${esc(nm)}</b>` : ''}. One more try.</p>`; }
    });
    app.querySelector('[data-idk]').onclick = () => finish(false);
  }

  /* ---------- a round: wrong answers come back at the end until they are right ---------- */
  function round(title, keys, fin) {
    const total = keys.length; let queue = keys.slice(), right = 0, first = 0; const seen = {};
    (function step() {
      if (!queue.length) return fin(first, total);
      const k = queue.shift();
      ask(k, top(title, right, total), (ok) => { if (ok) { right++; if (!seen[k]) first++; } else { seen[k] = 1; queue.push(k); } step(); });
    })();
  }
  function result(title, first, total, text, again, next) {
    const p = first / total, stars = p >= 0.9 ? 3 : p >= 0.7 ? 2 : 1;
    show(`${top(title)}<div class="emg-card emg-end"><div class="emg-stars" aria-label="${stars} of 3 stars">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></div><h2 class="emg-q">${first} of ${total} right at the first try</h2>${text}<div class="em-row">${next ? `<button type="button" class="em-btn em-next" data-n data-focus>${next[0]} ›</button>` : ''}<button type="button" class="em-btn" data-r>↺ Again</button><button type="button" class="em-btn" data-home>Menu</button></div></div>`);
    app.querySelector('[data-r]').onclick = again; if (next) app.querySelector('[data-n]').onclick = next[1]; return stars;
  }

  /* ---------- stations ---------- */
  function station(id) {
    const s = ST.find((x) => x.id === id), story = STORY[s.read], n = ST.indexOf(s); history.replaceState(null, '', '#' + id); let i = 0;
    (function card() {
      const [sc, h, t] = story[i];
      show(`${top(`${n + 1}. ${s.t}`, i, story.length)}<div class="emg-card">${pic(sc)}<h2 class="emg-q">${esc(h)}</h2><p>${esc(t)}</p><div class="em-row"><button type="button" class="em-btn" data-b ${i ? '' : 'disabled'}>‹ Back</button><button type="button" class="em-btn em-next" data-f data-focus>${i < story.length - 1 ? 'Next ›' : 'Test me ›'}</button></div><p class="emg-hint"><button type="button" class="emg-link" data-skip>Skip to the questions</button> · <a href="${BASE}embryology/${s.read}/">Read the chapter</a></p></div>`);
      app.querySelector('[data-b]').onclick = () => { i--; card(); };
      app.querySelector('[data-f]').onclick = () => { if (i < story.length - 1) { i++; card(); } else test(); };
      app.querySelector('[data-skip]').onclick = test;
    })();
    function test() {
      const mine = KEYS.filter((k) => Q[k].st === id), pick = (t, m) => shuf(mine.filter((k) => Q[k].t === t)).sort((a, b) => ((P.box[a] || { n: 0 }).n) - ((P.box[b] || { n: 0 }).n)).slice(0, m);
      const a = pick('mc', 5), b = pick('tap', 4), c = pick('next', 2), mix = []; while (a.length || b.length || c.length) [a, b, c].forEach((l) => { if (l.length) mix.push(l.shift()); });
      round(`${n + 1}. ${s.t}`, mix, (f, tot) => {
        const nx = ST[n + 1]; const st = result(s.t, f, tot, `<div class="emg-one"><small>If you remember only one thing</small><p>${esc(s.one)}</p></div>`, () => station(id), nx ? ['Next: ' + nx.t, () => station(nx.id)] : ['Grow the embryo', MODES.grow]);
        P.st[id] = { stars: Math.max(st, (P.st[id] || { stars: 0 }).stars), at: Date.now() }; save();
      });
    }
  }

  /* ---------- the whole film ---------- */
  function grow() {
    history.replaceState(null, '', '#grow'); let i = 0, slips = 0; const bad = [];
    (function step(anim) {
      const e = EV[i], nx = EV[i + 1];
      if (!nx) {
        P.film.level = Math.max(P.film.level || 0, 1); if (P.film.best == null || slips < P.film.best) P.film.best = slips; save();
        show(`${top('Grow the embryo')}<div class="emg-card emg-end">${pic('wk8', { labels: false })}<h2 class="emg-q">You grew a whole embryo${slips ? ` with ${slips} mistake${slips > 1 ? 's' : ''}` : ' without a mistake'}.</h2>${bad.length ? `<p>Look at these steps again:</p><ul class="emg-list">${bad.map((x) => `<li><b>${x.when}</b> – ${esc(x.what)}</li>`).join('')}</ul>` : '<p>Now try it from memory, without answers to choose from.</p>'}<div class="em-row"><button type="button" class="em-btn em-next" data-m data-focus>🧠 From memory ›</button><button type="button" class="em-btn" data-r>↺ Again</button><button type="button" class="em-btn" data-home>Menu</button></div></div>`);
        app.querySelector('[data-m]').onclick = memory; app.querySelector('[data-r]').onclick = grow; return;
      }
      const opts = shuf([nx.what, ...wrongNext(nx)]); let missed = false;
      show(`${top('Grow the embryo', i + 1, EV.length)}<div class="emg-card"><div class="${anim ? 'emg-grow' : ''}">${pic(e.sc, { labels: false })}</div><div class="emg-day">${e.when}</div><p class="emg-tell"><b>${esc(e.what)}.</b> ${esc(e.tell)}</p><h2 class="emg-q">What happens next?</h2><div class="emg-opts">${opts.map((o, j) => `<button type="button" data-o="${j}">${esc(o)}</button>`).join('')}</div><div id="emFb" role="status"></div></div>`);
      on('[data-o]', (b) => {
        if (opts[b.dataset.o] === nx.what) { if (!missed) mark('next.' + nx.id, true); app.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; }); b.classList.add('right'); setTimeout(() => { if (b.isConnected) { i++; step(true); } }, 450); return; }
        b.classList.add('wrong'); b.disabled = true; if (!missed) { missed = true; slips++; bad.push(nx); mark('next.' + nx.id, false); }
        const w = EV.find((x) => x.what === opts[b.dataset.o]); app.querySelector('#emFb').innerHTML = `<p class="emg-hint bad"><b>${WORD.bad}</b> – ${w.i > nx.i ? `too early. That comes later: ${w.when}.` : `that already happened: ${w.when}.`} Try again.</p>`;
      });
    })();
  }
  function memory() {
    history.replaceState(null, '', '#memory'); let i = 0, known = 0; const bad = [];
    (function step() {
      const e = EV[i], nx = EV[i + 1];
      if (!nx) {
        const n = EV.length - 1; P.film.mem = known; const good = known >= n - 2; P.film.n = good ? Math.min(5, (P.film.n == null ? -1 : P.film.n) + 1) : 0; P.film.due = Date.now() + GAPS[P.film.n || 0] * DAY; if (good) P.film.level = 2; save();
        show(`${top('From memory')}<div class="emg-card emg-end"><h2 class="emg-q">You knew ${known} of ${n} steps.</h2><p>${good ? 'Very strong. The film is in your head.' : 'Good training. Every time you try to remember, it becomes easier.'} Come back in <b>${GAPS[P.film.n || 0]} day${GAPS[P.film.n || 0] > 1 ? 's' : ''}</b>.</p>${bad.length ? `<p>These steps were missing:</p><ul class="emg-list">${bad.map((x) => `<li><b>${x.when}</b> – ${esc(x.what)}</li>`).join('')}</ul>` : ''}<div class="em-row"><button type="button" class="em-btn em-next" data-home data-focus>Menu</button><button type="button" class="em-btn" data-r>↺ Again</button></div></div>`);
        app.querySelector('[data-r]').onclick = memory; return;
      }
      show(`${top('From memory', i + 1, EV.length)}<div class="emg-card">${pic(e.sc, { labels: false })}<div class="emg-day">${e.when} → ${nx.when}</div><h2 class="emg-q">What happens now? Say it out loud.</h2><div class="em-row" id="emR"><button type="button" class="em-btn em-next" data-s data-focus>Show the answer</button></div></div>`);
      app.querySelector('[data-s]').onclick = () => {
        app.querySelector('.emg-pic').outerHTML = pic(nx.sc);
        app.querySelector('#emR').outerHTML = `<div class="emg-one" role="status"><small>${nx.when}</small><p>${esc(nx.what)}</p></div><p>${esc(nx.tell)}</p><div class="em-row"><button type="button" class="em-btn ok" data-k="1">✓ I knew it</button><button type="button" class="em-btn no" data-k="0">✗ Not yet</button></div>`;
        on('[data-k]', (b) => { const ok = b.dataset.k === '1'; if (ok) known++; else bad.push(nx); mark('next.' + nx.id, ok); i++; step(); });
      };
    })();
  }
  const least = (f, n) => shuf(KEYS.filter(f)).sort((a, b) => (P.box[a] ? P.box[a].n + 1 : 0) - (P.box[b] ? P.box[b].n + 1 : 0)).slice(0, n);
  const run = (id, title, keys, tip) => { history.replaceState(null, '', '#' + id); round(title, shuf(keys), (f, t) => result(title, f, t, `<p>${tip}</p>`, MODES[id])); };
  const MODES = {
    grow, memory,
    when: () => run('when', 'Which week?', least((k) => Q[k].t === 'when', 12), 'Week 1 travel · week 2 two layers · week 3 three layers · week 4 fold · weeks 5–8 finish the parts.'),
    tap: () => run('tap', 'Tap the picture', least((k) => Q[k].t === 'tap', 10), 'Blue = ectoderm, red = mesoderm, yellow = endoderm, green = trophoblast. The colours never change.'),
    case: () => run('case', 'What went wrong?', least((k) => Q[k].st === 'case', 8), 'Always ask first: when did it happen? Then you know what failed.'),
    review: () => { const d = due().sort((a, b) => P.box[a].due - P.box[b].due).slice(0, 15); if (!d.length) return menu(); run('review', 'Review', d, 'What you get right comes back later. What you get wrong comes back soon.'); },
  };
  const h = location.hash.slice(1); report(false);
  if (ST.some((s) => s.id === h)) station(h); else if (MODES[h]) MODES[h](); else menu();
})();
