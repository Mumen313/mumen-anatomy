// Anatomy Anki – spaced-repetition game for the whole anatomy course.
// Pictures: rendered from the 3D body (Z-Anatomy, CC BY-SA 4.0). Every picture has a map (grey PNG) that knows which pixel
// belongs to which structure – so any structure can be lit up, and the student can be asked to tap it.
// Data: games/anatomy-anki/data.json (made by games/tools/anatomy_anki_build.py from info.txt, cards.txt and the 3D explorer facts).
// One structure = one card that gets harder by itself: 1 choose from four → 2 recall the name → 3 find it in the picture.
// Scheduler: Anki SM-2 style, capped by the exam date. State: localStorage "ma-aanki".
(() => {
  const root = document.getElementById('aa'); if (!root) return;
  const BASE = root.dataset.base || '/', DIR = BASE + 'games/anatomy-anki/', VER = root.dataset.v || '1';
  let TOPICS = []; try { TOPICS = JSON.parse(root.dataset.topics || '[]'); } catch {}
  fetch(DIR + 'data.json?v=' + VER).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(boot)
    .catch(() => { root.innerHTML = '<p class="ak-loading">The deck could not be loaded. Please check your connection and reload the page.</p>'; });

  function boot(DB) {
    const G = window.MAGame || { sfx: new Proxy({}, { get: () => () => {} }), confetti() {} };
    const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const MIN = 60000, DAY = 86400000, now = () => Date.now();
    const dayStart = (t = now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
    const addDays = (t, n) => { const d = new Date(dayStart(t)); d.setDate(d.getDate() + n); return d.getTime(); };
    const dkey = (t = now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const abbr = (la) => la.replace(/^Musculus /, 'M. ').replace(/^Musculi /, 'Mm. ').replace(/^Ligamentum /, 'Lig. ').replace(/^Ligamenta /, 'Ligg. ').replace(/^Nervus /, 'N. ').replace(/^Arteria /, 'A. ').replace(/^Vena /, 'V. ');

    const DECKS = [
      ['start', 'Start here', 'the big picture: words, bones, organs'], ['upper', 'Upper limb', 'shoulder, arm, hand'], ['thorax', 'Thorax', 'heart, lungs, chest wall'],
      ['abdomen', 'Abdomen', 'organs, vessels, belly wall'], ['pelvis', 'Pelvis', 'bones, organs, floor'], ['lower', 'Lower limb', 'hip, knee, foot'],
      ['back', 'Back', 'spine and back muscles'], ['neck', 'Neck', 'triangles, larynx, vessels'], ['head', 'Head', 'skull, face, cranial nerves'], ['brain', 'Brain', 'cortex, brainstem, arteries'],
    ];
    const DN = Object.fromEntries(DECKS.map((d) => [d[0], d[1]])), DI = Object.fromEntries(DECKS.map((d, i) => [d[0], i]));
    const SCN = DB.scenes, SID = Object.keys(SCN), ST = DB.st;

    // ---------- cards ----------
    // t: 's' structure (picture) · 'n' nerve of a muscle · 'f' action of a muscle · 'q' question
    const CARDS = [], add = (c) => { CARDS.push(c); };
    for (const [k, e] of Object.entries(ST)) {
      e.k0 = k; e.ds = [...new Set(e.p.map((s) => SCN[s].d))];
      add({ id: 's:' + k, t: 's', k, d: e.d, ds: e.ds, lv: e.lv, o: SID.indexOf(e.p[0]) * 100 + 1 });
      if (e.n) { add({ id: 'f:' + k, t: 'f', k, d: e.d, ds: e.ds, lv: e.lv + 1, o: SID.indexOf(e.p[0]) * 100 + 60 }); add({ id: 'n:' + k, t: 'n', k, d: e.d, ds: e.ds, lv: e.lv + 1, o: SID.indexOf(e.p[0]) * 100 + 61 }); }
    }
    DB.cards.forEach((c, i) => add({ id: c.id, t: 'q', c, k: c.pic ? c.pic[1] : '', d: c.d, ds: [c.d], lv: c.lv, o: (c.pic ? SID.indexOf(c.pic[0]) * 100 + 50 : (SID.findIndex((s) => SCN[s].d === c.d) * 100) + 40) + i / 1000 }));
    const BYID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
    // new cards: level → region → picture. Inside a picture first the structures, then the question that uses them.
    CARDS.forEach((c) => { c.order = c.lv * 1e8 + DI[c.d] * 1e6 + c.o; });
    CARDS.sort((a, b) => a.order - b.order);

    // ---------- state ----------
    const KEY = 'ma-aanki';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
    const S = Object.assign({ c: {}, goalLv: 0, exam: '', npd: 0, goal: 30, lang: 'both', off: {}, log: {}, streak: 0, last: '', xp: 0, best: 0, mocks: [], sprint: 0 }, load());
    let canSave = true;
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch { canSave = false; } report(true); };
    const st = (id) => S.c[id];
    let FOCUS = ''; // region id: study only this region in this session
    const maxLv = () => (S.goalLv === 1 ? 1 : S.goalLv === 2 ? 2 : 3);
    const plan = () => CARDS.filter((c) => c.lv <= maxLv() && !S.off[c.d]);
    const active = () => (FOCUS === 'weak' ? weak(40) : FOCUS ? CARDS.filter((c) => c.lv <= maxLv() && c.ds.includes(FOCUS)) : plan());
    const examT = () => (S.exam ? new Date(S.exam + 'T08:00:00').getTime() : 0);
    const daysLeft = () => { const e = examT(); return e ? Math.round((dayStart(e) - dayStart()) / DAY) : null; };
    const todayLog = () => (S.log[dkey()] = S.log[dkey()] || { n: 0, r: 0, ok: 0, v: 0, vk: 0 });
    function npdAuto() {
      const unseen = plan().filter((c) => !st(c.id)).length, dl = daysLeft();
      if (dl == null || dl <= 0) return S.goalLv === 1 ? 12 : 20;
      return Math.max(8, Math.min(150, Math.ceil(unseen / Math.max(1, dl - Math.min(10, Math.floor(dl / 4))))));
    }
    const npd = () => S.npd || npdAuto();

    // how well is a card known today (0–1): long interval = strong, and it fades when the review is late
    function strength(c) {
      const s = st(c.id); if (!s) return 0; if (s.q !== 2) return 0.12;
      const base = Math.min(1, 0.35 + 0.65 * Math.log2(1 + (s.i || 1)) / Math.log2(22)), late = Math.max(0, (now() - s.d) / DAY);
      return base * Math.pow(0.9, late / Math.max(1, s.i || 1));
    }
    const mean = (A) => (A.length ? A.reduce((a, c) => a + strength(c), 0) / A.length : 0);
    const inDeck = (d) => CARDS.filter((c) => c.lv <= maxLv() && c.ds.includes(d));
    const deckPct = (d) => Math.round(100 * mean(inDeck(d)));
    function weak(n) { return CARDS.filter((c) => { const s = st(c.id); return s && (s.l >= 2 || (s.l && (s.q !== 2 || s.i < 7)) || s.e < 2); }).sort((a, b) => (st(b.id).l - st(a.id).l) || (st(a.id).e - st(b.id).e)).slice(0, n); }

    const RANKS = [[0, 'First-year'], [300, 'Bone collector'], [900, 'Dissection helper'], [2000, 'Muscle mapper'], [3800, 'Nerve tracker'], [6500, 'Tutor'], [10000, 'Prosector'], [15000, 'Surgeon'], [22000, 'Professor'], [32000, 'Anatomy legend']];
    const rankOf = (xp) => { let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++; return i; };
    const XP = { 1: 3, 2: 6, 3: 10, 4: 12 };
    function report(act) {
      if (!window.MAReport) return;
      const t = now();
      window.MAReport('anatomy-anki', { name: 'Anatomy Anki', href: 'games/anatomy-anki/', subject: 'anatomy', year: 2, total: CARDS.length, done: Object.keys(S.c).filter((k) => BYID[k]).length,
        mastered: CARDS.filter((c) => { const s = st(c.id); return s && s.q === 2 && s.i >= 21; }).length, due: CARDS.filter((c) => { const s = st(c.id); return s && s.d <= t; }).length, score: mean(CARDS),
        areas: DECKS.map(([d, n]) => { const l = CARDS.filter((c) => c.d === d); return { name: 'Anatomy · ' + n, score: mean(l), n: l.length, href: 'games/anatomy-anki/' }; }) }, act);
    }
    setTimeout(() => report(false), 0);

    // ---------- scheduler (Anki SM-2) ----------
    const STEPS = [1, 10];
    const cap = (t) => { const e = examT(); if (!e) return t; const last = addDays(e, -1); return dayStart() < last && t > last + DAY - 1 ? last + 4 * 3600000 : t; };
    const fmtIvl = (ms) => ms < 60 * MIN ? Math.max(1, Math.round(ms / MIN)) + ' min' : ms < DAY ? Math.round(ms / 3600000) + ' h' : ms < 30 * DAY ? Math.round(ms / DAY) + ' d' : ms < 365 * DAY ? (ms / (30 * DAY)).toFixed(1).replace('.0', '') + ' mo' : (ms / (365 * DAY)).toFixed(1) + ' y';
    function next(s0, g) {
      const s = s0 ? { ...s0 } : { q: 0, s: 0, i: 0, e: 2.5, r: 0, l: 0 }, t = now(); s.r++;
      const rev = (iv) => { s.q = 2; s.i = iv; s.d = cap(addDays(t, iv) + 4 * 3600000); };
      if (s.q <= 1) {
        if (g === 1) { s.q = 1; s.s = 0; s.d = t + MIN; }
        else if (g === 2) { s.q = 1; s.d = t + (s.s === 0 ? 6 : 10) * MIN; }
        else if (g === 3) { s.s++; if (s.s >= STEPS.length) rev(1); else { s.q = 1; s.d = t + STEPS[s.s] * MIN; } }
        else rev(4);
      } else if (s.q === 3) { if (g <= 2) s.d = t + 10 * MIN; else rev(Math.max(1, s.i)); }
      else {
        const late = Math.max(0, (dayStart(t) - dayStart(s.d)) / DAY);
        if (g === 1) { s.l++; s.e = Math.max(1.3, s.e - 0.2); s.i = Math.max(1, Math.round(s.i * 0.5)); s.q = 3; s.d = t + 10 * MIN; }
        else if (g === 2) { s.e = Math.max(1.3, s.e - 0.15); rev(Math.max(s.i + 1, Math.round(s.i * 1.2))); }
        else if (g === 3) rev(Math.max(s.i + 1, Math.round((s.i + late / 2) * s.e)));
        else { s.e += 0.15; rev(Math.max(s.i + 2, Math.round((s.i + late) * s.e * 1.3))); }
      }
      return s;
    }
    // muscle facts only after the student has met the muscle itself
    const open = (c) => c.t === 's' || c.t === 'q' || !!st('s:' + c.k);
    function counts() {
      const A = active(), t = now(), end = addDays(t, 1); let learn = 0, rev = 0, unseen = 0;
      for (const c of A) { const s = st(c.id); if (!s) unseen++; else if (s.q === 1 || s.q === 3) learn++; else if (s.d < end) rev++; }
      const newLeft = FOCUS === 'weak' ? 0 : FOCUS ? Math.max(0, Math.min(unseen, 15 - SESS.fnew)) : Math.max(0, Math.min(unseen, npd() - todayLog().n));
      return { learn, rev, newLeft, unseen, total: A.length };
    }
    let lastId = '';
    function pickNext() {
      const A = active(), t = now(), end = addDays(t, 1), due = (a, b) => st(a.id).d - st(b.id).d;
      if (FOCUS === 'weak') { const w = A.filter((c) => !SESS.weak.has(c.id)); if (w.length) return w[0]; }
      const L = A.filter((c) => { const s = st(c.id); return s && (s.q === 1 || s.q === 3); }).sort(due);
      const ready = L.filter((c) => st(c.id).d <= t && c.id !== lastId); if (ready.length) return ready[0];
      const nw = counts().newLeft > 0 ? A.filter((c) => !st(c.id) && open(c)) : [];
      let rev = A.filter((c) => { const s = st(c.id); return s && s.q === 2 && s.d < end; }).sort(due);
      // interleaving: do not show two cards of the same region in a row while others are due
      if (rev.length > 1 && lastId) { const d = BYID[lastId] && BYID[lastId].d, o = rev.slice(0, 12).find((c) => c.d !== d); if (o) rev = [o, ...rev.filter((c) => c !== o)]; }
      if (rev.length && (!nw.length || SESS.done % 4 !== 3)) return rev[0];
      if (nw.length && L.length < 7) return nw[0]; // small portions: never more than 7 open cards at once
      if (L.length) return L.find((c) => c.id !== lastId) || L[0];
      return nw[0] || rev[0] || null;
    }

    // ---------- pictures ----------
    const IMG = {};
    function pic(sid) {
      if (IMG[sid]) return IMG[sid];
      const one = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
      IMG[sid] = Promise.all([one(`${DIR}img/${sid}.webp?v=${VER}`), one(`${DIR}img/${sid}.png?v=${VER}`)]).then(([base, m]) => {
        const w = SCN[sid].w, h = SCN[sid].h, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(m, 0, 0); const d = x.getImageData(0, 0, w, h).data, map = new Uint8Array(w * h); for (let i = 0; i < map.length; i++) map[i] = d[i * 4];
        return { base, map, w, h };
      }).catch((e) => { delete IMG[sid]; throw e; });
      return IMG[sid];
    }
    const nOf = (sid, k) => +(Object.keys(SCN[sid].m).find((n) => SCN[sid].m[n] === k) || 0);
    const GREEN = [70, 235, 150], RED = [255, 84, 92], GOLD = [243, 200, 75];
    // draw(canvas, scene, [[number, colour]], dim) → the picture with these structures lit up; small ones get a ring
    async function draw(cv, sid, lit, dim = true) {
      let P; try { P = await pic(sid); } catch { const f = cv.closest('.aa-fig'); if (f) f.classList.add('fail'); return null; }
      const { base, map, w, h } = P; cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(base, 0, 0, w, h);
      if (lit.length) {
        const im = x.getImageData(0, 0, w, h), d = im.data, col = {}; lit.forEach(([n, c]) => { col[n] = c; });
        const box = {};
        for (let i = 0, y = 0; y < h; y++) for (let xx = 0; xx < w; xx++, i++) {
          const c = col[map[i]], j = i * 4;
          if (c) {
            const l = (d[j] * 0.3 + d[j + 1] * 0.55 + d[j + 2] * 0.15) / 255, f = 0.35 + 0.95 * l;
            d[j] = Math.min(255, c[0] * f + 12); d[j + 1] = Math.min(255, c[1] * f + 12); d[j + 2] = Math.min(255, c[2] * f + 12);
            const n = map[i], b = box[n] || (box[n] = [xx, y, xx, y, 0]); if (xx < b[0]) b[0] = xx; if (xx > b[2]) b[2] = xx; b[3] = y; b[4]++;
          } else if (dim) { d[j] *= 0.62; d[j + 1] *= 0.62; d[j + 2] *= 0.66; }
        }
        x.putImageData(im, 0, 0);
        // white edge
        for (const [n, c] of lit) { const b = box[n]; if (!b) continue; const e = x.getImageData(0, 0, w, h), q = e.data; for (let y = Math.max(1, b[1] - 2); y < Math.min(h - 1, b[3] + 3); y++) for (let xx = Math.max(1, b[0] - 2); xx < Math.min(w - 1, b[2] + 3); xx++) { const i = y * w + xx; if (map[i] !== n && (map[i - 1] === n || map[i + 1] === n || map[i - w] === n || map[i + w] === n)) { const j = i * 4; q[j] = 255; q[j + 1] = 255; q[j + 2] = 255; } } x.putImageData(e, 0, 0);
          if (b[4] < 2600) { x.strokeStyle = `rgb(${c})`; x.lineWidth = 4; for (const [cx, cy, r] of blobs(map, w, h, n, b)) { if (r > w * 0.2) continue; x.beginPath(); x.arc(cx, cy, Math.max(20, r + 12), 0, 7); x.stroke(); } } }
      }
      return P;
    }
    // centres of the (one or two) separate spots of a small structure
    function blobs(map, w, h, n, b) {
      const mid = (b[0] + b[2]) / 2, side = [[], []]; for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) if (map[y * w + x] === n) side[x < mid ? 0 : 1].push([x, y]);
      const c = (a) => { const xs = a.map((p) => p[0]), ys = a.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return [(x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) / 2]; };
      if (side[0].length && side[1].length) { const A = c(side[0]), B = c(side[1]); if (B[0] - A[0] > A[2] + B[2] + 30) return [A, B]; }
      return [c([...side[0], ...side[1]])];
    }
    // which structure was tapped – with some tolerance for thin nerves and vessels
    function hit(P, x, y, want) {
      const { map, w, h } = P; x = Math.round(x); y = Math.round(y); const at = (a, b) => (a < 0 || b < 0 || a >= w || b >= h ? 0 : map[b * w + a]);
      const R = Math.round(Math.max(w, h) * 0.02); if (at(x, y) === want) return want;
      for (let r = 1; r <= R; r++) for (let a = 0; a < 6.3; a += 0.35) if (at(Math.round(x + r * Math.cos(a)), Math.round(y + r * Math.sin(a))) === want) return want;
      if (at(x, y)) return at(x, y);
      for (let r = 1; r <= R; r++) for (let a = 0; a < 6.3; a += 0.5) { const n = at(Math.round(x + r * Math.cos(a)), Math.round(y + r * Math.sin(a))); if (n) return n; }
      return 0;
    }
    const canvasXY = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    const fig = (sid, cap = '', cls = '') => `<figure class="aa-fig ${cls}" style="--ar:${SCN[sid].w / SCN[sid].h}"><div class="aa-cv"><canvas role="img" aria-label="${esc(SCN[sid].t)}" width="${SCN[sid].w}" height="${SCN[sid].h}"></canvas></div><button type="button" class="aa-zoom" aria-label="Make the picture bigger" title="Bigger">+</button><figcaption>${cap || esc(SCN[sid].t)}</figcaption></figure>`;
    function wireZoom() { $$('.aa-zoom').forEach((b) => { b.onclick = () => { const f = b.closest('.aa-fig'), on = f.classList.toggle('big'); b.textContent = on ? '–' : '+'; }; }); }
    const nm = (e) => S.lang === 'la' ? `<b>${esc(abbr(e.la))}</b>` : S.lang === 'en' ? `<b>${esc(e.en)}</b>` : `<b>${esc(abbr(e.la))}</b>${e.la.toLowerCase() !== e.en.toLowerCase() ? `<small>${esc(e.en)}</small>` : ''}`;
    const plain = (e) => (S.lang === 'en' ? e.en : abbr(e.la));

    // ---------- small pieces ----------
    const SESS = { done: 0, again: 0, start: 0, hist: [], combo: 0, xp: 0, fnew: 0, weak: new Set() };
    const resetSess = () => Object.assign(SESS, { done: 0, again: 0, start: 0, hist: [], combo: 0, xp: 0, fnew: 0, weak: new Set() });
    const touchStreak = () => { const d = dkey(), y = dkey(addDays(now(), -1) + 3600000); if (S.last !== d) { S.streak = S.last === y ? S.streak + 1 : 1; S.last = d; } };
    const streakNow = () => (S.last === dkey() || S.last === dkey(addDays(now(), -1) + 3600000) ? S.streak : 0);
    function toast(m) { const d = document.createElement('div'); d.className = 'ak-toast'; d.setAttribute('role', 'status'); d.textContent = m; root.appendChild(d); setTimeout(() => d.remove(), 2600); }
    const toTop = () => { try { const bar = document.querySelector('.ma-trial, .ma-trybar-fixed'), y = root.getBoundingClientRect().top + scrollY - 12 - (bar ? bar.offsetHeight : 0); if (Math.abs(scrollY - y) > 30) scrollTo({ top: y }); } catch {} };
    const tabs = (on) => `<nav class="aa-tabs" aria-label="Anatomy Anki">${[['home', 'Today'], ['stats', 'Statistics'], ['mock', 'Mock exam'], ['find', 'Find it']].map(([k, n]) => `<button type="button" data-tab="${k}" ${on === k ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</nav>`;
    const VIEWS = { home, stats, mock: mockIntro, find: findIntro };
    let timer = 0; const stopTimer = () => { clearInterval(timer); timer = 0; };
    function wireTabs() { $$('[data-tab]').forEach((b) => { b.onclick = () => { stopTimer(); FOCUS = ''; cur = null; VIEWS[b.dataset.tab](); toTop(); }; }); }

    // the body that turns to gold
    function bodyHTML() { return `<div class="aa-body" id="aaBody"><canvas data-b="body-front" role="img" aria-label="Your body map from the front. Golden regions are the ones you know."></canvas><canvas data-b="body-back" role="img" aria-label="Your body map from behind"></canvas></div>`; }
    async function paintBody() {
      const pct = {}; DECKS.forEach(([d]) => { pct[d] = deckPct(d) / 100; });
      for (const cv of $$('#aaBody canvas')) {
        const sid = cv.dataset.b; let P; try { P = await pic(sid); } catch { continue; } if (!cv.isConnected) return;
        const { base, map, w, h } = P, m = SCN[sid].m; cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(base, 0, 0); const im = x.getImageData(0, 0, w, h), d = im.data;
        for (let i = 0; i < map.length; i++) { const j = i * 4, r = m[map[i]]; if (!r) { if (!map[i]) d[j + 3] = 0; continue; } const p = pct[r] || 0, l = (d[j] * 0.35 + d[j + 1] * 0.5 + d[j + 2] * 0.15) / 255, g = 34 + 120 * l, a = p > 0 ? Math.min(1, 0.06 + p * 1.1) : 0; for (let c = 0; c < 3; c++) d[j + c] = (g * [0.95, 0.9, 1.05][c]) * (1 - a) + Math.min(255, GOLD[c] * (0.35 + 1.2 * l)) * a; }
        x.putImageData(im, 0, 0);
        cv.onclick = (e) => { const [a, b] = canvasXY(cv, e), n = map[Math.round(b) * w + Math.round(a)]; if (m[n]) region(m[n]); };
      }
    }

    // ---------- first visit ----------
    function welcome() {
      root.innerHTML = `<div class="aa-hero aa-wel"><div class="aa-hl"><h2>Learn the whole body, a few minutes a day.</h2><p class="ak-sub">You see a picture, you answer, you learn why. The game brings each card back just before you forget it.</p>
        <fieldset class="aa-goal"><legend>What do you need?</legend>
          <label><input type="radio" name="g" value="1" checked><span><b>I am a beginner</b><small>${CARDS.filter((c) => c.lv === 1).length} core cards: understand the body</small></span></label>
          <label><input type="radio" name="g" value="2"><span><b>I have the final exam</b><small>${CARDS.filter((c) => c.lv <= 2).length} cards: core first, then nerves, actions and details</small></span></label>
          <label><input type="radio" name="g" value="3"><span><b>I want everything</b><small>all ${CARDS.length} cards</small></span></label></fieldset>
        <div class="ak-row aa-dark"><label>Exam date (if you have one) <input type="date" id="aaEx" min="${dkey()}"></label></div>
        <button class="ak-go" id="aaGo">Start with 5 minutes</button></div>${bodyHTML()}</div>`;
      paintBody(); $('#aaGo').onclick = () => { S.goalLv = +$('input[name=g]:checked').value; S.exam = $('#aaEx').value || ''; save(); study(); };
    }

    // ---------- today ----------
    function home() {
      cur = null; if (!S.goalLv) return welcome();
      const c = counts(), dl = daysLeft(), tl = todayLog(), goal = S.goal || 30, todo = c.learn + c.rev + c.newLeft, ready = Math.round(100 * mean(plan()));
      const ri = rankOf(S.xp), r = RANKS[ri], rn = RANKS[ri + 1], mins = Math.max(1, Math.round((c.learn * 1.5 + c.rev + c.newLeft * 2.6) * 11 / 60));
      const w = weak(99).length;
      root.innerHTML = `${tabs('home')}
<div class="aa-hero"><div class="aa-hl">
  <h2>${todo ? `${todo} card${todo > 1 ? 's' : ''} today, about ${mins} min` : 'Done for today'}</h2>
  <p class="ak-sub">${dl == null ? 'No exam date yet. Set it below and the deck plans itself.' : dl > 0 ? `<b>${dl}</b> day${dl > 1 ? 's' : ''} to your anatomy exam` : dl === 0 ? '<b>Exam day.</b> Bismillah, you prepared for this.' : 'Your exam date has passed. Set the next one below.'}</p>
  <div class="ak-counts"><span class="n"><b>${c.newLeft}</b> new</span><span class="l"><b>${c.learn}</b> learning</span><span class="r"><b>${c.rev}</b> to repeat</span></div>
  <button class="ak-go" id="akGo" ${todo ? '' : 'disabled'}>${todo ? (tl.r ? 'Continue' : 'Start') : 'Come back tomorrow'}</button>${!todo && c.unseen ? '<button class="ak-ghost" id="akMore">Learn 10 more</button>' : ''}
  <dl class="aa-nums"><div><dt>Exam-ready</dt><dd>${ready}%</dd></div><div><dt>Today</dt><dd>${tl.r}<small>/${goal}</small></dd></div><div><dt>Days in a row</dt><dd>${streakNow()}</dd></div></dl>
</div>${bodyHTML()}<p class="aa-bodycap">Your body turns to gold as you learn it. Tap a region.</p></div>
${canSave ? '' : '<p class="aa-warn">Your browser does not let this page save. Your progress will be lost when you close it.</p>'}
<div class="pa-rank"><div class="pa-rank-t"><b>${r[1]}</b><small>${S.xp.toLocaleString()} XP${rn ? ` · ${(rn[0] - S.xp).toLocaleString()} XP to ${rn[1]}` : ' · the highest rank'}</small><span class="pa-xpbar"><i style="width:${rn ? Math.round(100 * (S.xp - r[0]) / (rn[0] - r[0])) : 100}%"></i></span></div></div>
<div class="ak-card"><h3>Regions</h3><p class="ak-note aa-n0">Tap one to study only this region.</p><div class="aa-regs">${DECKS.map(([d, n, sub]) => { const A = inDeck(d), seen = A.filter((x) => st(x.id)).length, p = deckPct(d); return `<button type="button" class="aa-reg ${S.off[d] ? 'off' : ''}" data-reg="${d}"><span><b>${n}</b><small>${sub}</small></span><em>${p}%</em><i class="aa-bar"><i style="width:${Math.max(p, seen ? 2 : 0)}%"></i></i></button>`; }).join('')}</div>
${w ? `<button type="button" class="ak-ghost" id="aaWeak">Train my ${Math.min(w, 40)} weak spots</button>` : ''}</div>
<div class="ak-card ak-plan"><h3>Your plan</h3>
  <div class="ak-row"><label>Exam date <input type="date" id="akExam" value="${esc(S.exam)}"></label>
  <label>Goal <select id="aaGoal"><option value="1">Beginner: core cards</option><option value="2">Final exam</option><option value="3">Everything</option></select></label>
  <label>Names <select id="aaLang"><option value="both">Latin + English</option><option value="la">Latin only</option><option value="en">English only</option></select></label></div>
  <div class="ak-row"><label>New cards a day <input type="number" id="akNpd" min="0" max="300" inputmode="numeric" value="${S.npd || ''}" placeholder="auto: ${npdAuto()}"></label><label>Daily goal (cards) <input type="number" id="akGoal" min="5" max="500" inputmode="numeric" value="${goal}"></label></div>
  <p class="ak-note">${c.unseen ? `With ${npd()} new cards a day you will have seen everything by <b>${fmtDate(addDays(now(), Math.ceil(c.unseen / npd())))}</b>.` : 'You have seen every card of this goal.'}${examT() ? ' No review is planned after your exam: the last one lands on the day before.' : ''}</p>
  <details class="aa-off"><summary>Leave out a region</summary><p>${DECKS.map(([d, n]) => `<label class="ak-pill ${S.off[d] ? '' : 'on'}"><input type="checkbox" data-on="${d}" ${S.off[d] ? '' : 'checked'}>${n}</label>`).join(' ')}</p></details></div>
<details class="ak-card ak-how"><summary>Why this works</summary>
  <ul><li><b>Guess first.</b> A new card asks before it teaches. Even a wrong guess makes the right answer stick better.</li>
  <li><b>It gets harder by itself.</b> First you choose from four names, then you recall the name alone, then you must find the structure in the picture.</li>
  <li><b>Small portions.</b> Never more than 7 open cards at once.</li><li><b>Mixed regions.</b> Repeats jump between arm, heart and brain, like the exam does.</li>
  <li><b>Why, not only what.</b> Each answer gives one reason and one memory hook. A fact with a reason is easier to keep.</li>
  <li><b>Be honest.</b> Press Again when you did not know it. That is where the memory grows.</li></ul>
  <p class="ak-note">Keys: space = show, 1–4 = grade, A–D = choose, Z = undo. "Exam-ready" is an estimate from your own answers, not a promise.</p></details>
<details class="ak-card ak-how"><summary>Backup and reset</summary><p class="ak-note">Your progress is saved only in this browser. Copy the backup text to move it to another device.</p><textarea id="aaBk" rows="3" aria-label="Backup text"></textarea>
  <button class="ak-ghost" id="aaCopy">Copy my backup</button><button class="ak-ghost" id="aaRest">Restore from this text</button><button class="ak-ghost" id="akReset">Delete my progress</button></details>
<p class="aa-credit">3D pictures: rendered from <a href="https://www.z-anatomy.com" rel="noopener" target="_blank">Z-Anatomy</a> (based on BodyParts3D), <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener" target="_blank">CC BY-SA 4.0</a>. Drawings and texts: Mumen Anatomy.</p>`;
      wireTabs(); paintBody();
      const on = (s, ev, f) => { const e = $(s); if (e) e[ev] = f; };
      on('#akGo', 'onclick', () => { FOCUS = ''; study(); }); on('#akMore', 'onclick', () => { todayLog().n -= 10; save(); FOCUS = ''; study(); });
      on('#aaWeak', 'onclick', () => { FOCUS = 'weak'; SESS.weak = new Set(); study(); });
      $$('[data-reg]').forEach((b) => { b.onclick = () => region(b.dataset.reg); });
      $('#aaGoal').value = S.goalLv; $('#aaLang').value = S.lang;
      on('#aaGoal', 'onchange', (e) => { S.goalLv = +e.target.value; save(); home(); }); on('#aaLang', 'onchange', (e) => { S.lang = e.target.value; save(); });
      on('#akExam', 'onchange', (e) => { S.exam = e.target.value; const end = examT(); for (const s of Object.values(S.c)) if (s.q === 2 && end) s.d = Math.min(s.d, Math.max(cap(s.d), 0)); save(); home(); });
      on('#akNpd', 'onchange', (e) => { S.npd = Math.max(0, parseInt(e.target.value, 10) || 0); save(); home(); }); on('#akGoal', 'onchange', (e) => { S.goal = Math.max(5, parseInt(e.target.value, 10) || 30); save(); home(); });
      $$('[data-on]').forEach((x) => { x.onchange = () => { if (x.checked) delete S.off[x.dataset.on]; else S.off[x.dataset.on] = 1; save(); home(); }; });
      on('#aaCopy', 'onclick', async () => { const t = JSON.stringify(S); $('#aaBk').value = t; $('#aaBk').select(); try { await navigator.clipboard.writeText(t); toast('Backup copied'); } catch { toast('Select the text and copy it'); } });
      on('#aaRest', 'onclick', () => { let o; try { o = JSON.parse($('#aaBk').value); } catch {} if (!o || typeof o.c !== 'object' || typeof o.log !== 'object') return toast('This is not a backup text'); if (Object.keys(S.c).length && !confirm('Replace the progress on this device with the backup?')) return; Object.assign(S, o); save(); home(); toast('Progress restored'); });
      on('#akReset', 'onclick', () => { if (confirm('Delete all Anatomy Anki progress on this device?')) { Object.assign(S, { c: {}, log: {}, streak: 0, last: '', xp: 0, best: 0, mocks: [], sprint: 0, goalLv: 0 }); save(); home(); } });
    }
    function region(d) { FOCUS = d; SESS.fnew = 0; study(); }

    // ---------- study ----------
    let cur = null, shown = false, view = {}, forced = null;
    function study() { SESS.start = SESS.start || now(); show(); toTop(); }
    // how is this card asked right now?
    function modeOf(c, s) {
      if (c.t === 's') { if (!s || (s.q === 1 && s.s === 0) || s.q === 3) return 'choose'; if (s.q === 1) return 'recall'; return s.r % 2 && s.i >= 2 ? 'find' : 'recall'; }
      if (c.t === 'n' && (!s || s.q !== 2) && single(ST[c.k].n)) return 'choose';
      return 'recall';
    }
    const NF = (n) => (/medianus|interosseus anterior/i.test(n) && /ulnaris/i.test(n) ? 'mix' : (/(medianus|interosseus anterior|ulnaris|interosseus posterior|radialis|musculocutaneus|axillaris|suprascapularis|subscapular|thoracodorsalis|pector|thoracicus|dorsalis scapulae|subclavius|accessorius|facialis|\(V3\)|V3|oculomotorius|trochlearis|abducens|hypoglossus|ansa|C1|phrenicus|intercostal|femoralis|obturatorius|gluteus superior|gluteus inferior|fibularis profundus|fibularis superficialis|plantaris medialis|plantaris lateralis|tibialis|ischiadicus|plexus lumbalis|dorsales|posterior|pudendus|laryngeus)/i.exec(n) || [n])[0].toLowerCase().replace('interosseus anterior', 'medianus').replace('interosseus posterior', 'radialis'));
    const single = (n) => !/[·:]/.test(n); // muscles with two nerves are asked openly, never as a choice
    const NSHORT = (n) => n.split(/ – | \(| · |;/)[0].trim();
    function options(c, sid) {
      if (c.t === 's') {
        const e = ST[c.k], inS = Object.values(SCN[sid].m).filter((k) => k !== c.k); let o = shuffle(inS.filter((k) => ST[k].kd === e.kd)); if (o.length < 3) o = [...o, ...shuffle(inS.filter((k) => ST[k].kd !== e.kd))];
        if (o.length < 3) o = [...o, ...shuffle(Object.keys(ST).filter((k) => k !== c.k && !o.includes(k) && ST[k].d === e.d && ST[k].kd === e.kd))];
        return shuffle([c.k, ...o.slice(0, 3)]).map((k) => ({ v: k, h: nm(ST[k]), ok: k === c.k }));
      }
      const e = ST[c.k], fam = new Set([NF(e.n)]), o = []; // other nerves, first from the same region
      for (const x of [...shuffle(Object.values(ST).filter((x) => x.n && x.d === e.d)), ...shuffle(Object.values(ST).filter((x) => x.n))]) { const f = NF(x.n); if (fam.has(f) || f === 'mix' || !single(x.n) || o.length > 2 || e.n.toLowerCase().includes(f) || x.n.toLowerCase().includes(NF(e.n))) continue; fam.add(f); o.push(x.n); }
      return shuffle([e.n, ...o]).map((n) => ({ v: n, h: `<b>${esc(NSHORT(n))}</b>`, ok: n === e.n }));
    }
    function show() {
      stopTimer(); cur = forced || pickNext(); forced = null; shown = false; if (!cur) return finished();
      const c = cur, s = st(c.id), n = counts(), kind = !s ? 'n' : s.q !== 2 ? 'l' : 'r', e = ST[c.k], mode = modeOf(c, s), tl = todayLog(), goal = S.goal || 30;
      let sid = ''; // a different picture of the same structure each time: knowledge that transfers
      if (c.t === 'q') sid = c.c.pic ? c.c.pic[0] : ''; else sid = s ? e.p[s.r % e.p.length] : e.p[0];
      view = { mode, sid, picked: null, opts: mode === 'choose' ? options(c, sid) : null };
      const M = c.t === 'q' ? '' : `<b>${esc(plain(e))}</b>`;
      const q = c.t === 'q' ? `<p class="aa-q">${esc(c.c.q)}</p>` : c.t === 'n' ? `<p class="aa-q">Which nerve moves ${M}?</p>` : c.t === 'f' ? `<p class="aa-q">What does ${M} do?</p>`
        : mode === 'find' ? `<p class="aa-q">Tap on: ${M}${S.lang === 'both' ? ` <small>${esc(e.en)}</small>` : ''}</p>` : `<p class="aa-q">${mode === 'choose' ? (s ? 'What is the green structure?' : 'New. What could the green structure be? Guess.') : 'Name the green structure.'}</p>`;
      const pf = c.t !== 'q' || c.c.front;
      root.innerHTML = `<div class="ak-top"><button class="ak-x" id="akHome">‹ Back</button><div class="ak-counts sm" aria-label="new, learning, to repeat"><span class="n ${kind === 'n' ? 'cur' : ''}">${n.newLeft}</span><span class="l ${kind === 'l' ? 'cur' : ''}">${n.learn}</span><span class="r ${kind === 'r' ? 'cur' : ''}">${n.rev}</span></div><button class="ak-x" id="akUndo" ${SESS.hist.length ? '' : 'disabled'} title="Undo (Z)">Undo</button></div>
<div class="pa-prog"><span class="pa-goalbar"><i style="width:${Math.min(100, 100 * tl.r / goal)}%"></i></span><small>${tl.r >= goal ? 'goal reached' : `${tl.r}/${goal} today`}</small>${SESS.combo >= 3 ? `<span class="pa-combo">${SESS.combo} in a row</span>` : ''}<span class="pa-sxp">+${SESS.xp} XP</span></div>
<div class="ak-flash aa-flash ${kind === 'n' ? 'is-new' : ''}" id="akFlash"><div class="ak-tag">${esc(FOCUS === 'weak' ? 'Weak spot · ' + DN[c.d] : DN[c.d])}${c.t === 'q' ? ' · Understand' : ''}</div>
  <div class="aa-two ${mode === 'find' ? 'ask-tap' : ''}">${pf ? fig(sid, '', mode === 'find' ? 'tap' : '') : ''}<div class="aa-side">${q}${view.opts ? `<div class="aa-opts">${view.opts.map((o, i) => `<button type="button" data-o="${i}"><i>${'ABCD'[i]}</i><span>${o.h}</span></button>`).join('')}</div>` : ''}<div class="aa-back" id="akBack" hidden></div></div></div></div>
<div class="ak-actions" id="akAct">${mode === 'recall' ? `<button class="ak-show" id="akShow">Show answer</button>` : mode === 'find' ? '<button class="ak-show aa-dk" id="akShow">I don\'t know, show me</button>' : '<button class="ak-show aa-dk" id="akShow">I have no idea, teach me</button>'}</div>`;
      wireZoom(); $('#akHome').onclick = () => { FOCUS = ''; home(); toTop(); }; $('#akUndo').onclick = undo; $('#akShow').onclick = () => reveal(null);
      $$('[data-o]').forEach((b) => { b.onclick = () => choose(+b.dataset.o); });
      if (pf) {
        const cv = $('.aa-fig canvas'), num = c.t === 'q' ? 0 : nOf(sid, c.k), id = c.id;
        draw(cv, sid, mode === 'find' ? [] : [[num, GREEN]]).then((P) => { if (!P || mode !== 'find' || !cur || cur.id !== id) return; cv.onclick = (ev) => { if (shown) return; const [x, y] = canvasXY(cv, ev), got = hit(P, x, y, num); if (!got) return toast('Nothing to name here. Try again.'); view.picked = SCN[sid].m[got]; reveal(got === num); }; });
      }
      const nx = pickAhead(); if (nx) pic(nx).catch(() => {});
    }
    // load the next pictures early
    function pickAhead() { const c = CARDS.find((x) => x.t === 's' && !st(x.id) && x.lv <= maxLv() && !S.off[x.d] && !IMG[ST[x.k].p[0]]); return c ? ST[c.k].p[0] : null; }
    function choose(i) { if (shown || !view.opts || !view.opts[i]) return; const o = view.opts[i]; view.picked = o.v; $$('[data-o]').forEach((b) => { const x = view.opts[+b.dataset.o]; b.classList.toggle('right', x.ok); b.classList.toggle('wrong', +b.dataset.o === i && !o.ok); }); reveal(o.ok); }
    function answerHTML(c) {
      const e = ST[c.k], hook = (h) => (h ? `<p class="aa-hook"><b>Remember</b>${esc(h)}</p>` : '');
      if (c.t === 'q') { const x = c.c; return `<p class="aa-ans">${esc(x.a)}</p>${x.w ? `<p class="aa-why">${esc(x.w)}</p>` : ''}${hook(x.h)}${x.pic && !x.front ? fig(x.pic[0], `Green: ${esc(plain(ST[x.pic[1]]))}`, 'small') : ''}`; }
      const links = `<p class="aa-links">${e.q ? `<a href="${BASE}explore/?q=${encodeURIComponent(e.q)}" target="_blank" rel="noopener">Turn it in 3D</a>` : ''}${e.sl && TOPICS.includes(e.sl) ? `<a href="${BASE}topics/${e.sl}/" target="_blank" rel="noopener">Read the chapter</a>` : ''}</p>`;
      if (c.t === 'n') return `<p class="aa-ans">${esc(e.n)}</p>${e.f ? `<p class="aa-why">Its job: ${esc(e.f)}</p>` : ''}${hook(e.h)}${links}`;
      if (c.t === 'f') return `<p class="aa-ans">${esc(e.f)}</p><p class="aa-why">Nerve: ${esc(e.n)}</p>${hook(e.h)}${links}`;
      return `<p class="aa-ans aa-name">${nm(e)}</p>${e.one ? `<p class="aa-why">${esc(e.one)}</p>` : ''}${e.f ? `<p class="aa-why">${esc(e.f)}</p>` : ''}${hook(e.h)}${e.k ? `<details class="aa-cl"><summary>In the clinic</summary><p>${esc(e.k)}</p></details>` : ''}${links}`;
    }
    function reveal(ok) {
      if (!cur || shown) return; shown = true; const c = cur, bk = $('#akBack'), num = c.t !== 'q' ? nOf(view.sid, c.k) : 0; let msg = '';
      if (ok === true) msg = `<p class="aa-v ok">${['Correct.', 'Yes, exactly.', 'Right.', 'Well done.'][SESS.done % 4]}</p>`;
      else if (ok === false) { const w = c.t === 's' && ST[view.picked]; msg = `<p class="aa-v no">${w ? `Not yet. ${view.mode === 'find' ? 'You tapped' : 'You chose'} <b>${esc(plain(w))}</b>${nOf(view.sid, view.picked) ? ', shown in red' : ''}.` : 'Not yet.'}</p>`; }
      bk.innerHTML = msg + answerHTML(c); bk.hidden = false; wireZoom();
      $$('[data-o]').forEach((b) => { b.disabled = true; if (view.opts[+b.dataset.o].ok) b.classList.add('right'); });
      const cv = $('.aa-two > .aa-fig canvas'); if (cv && c.t !== 'q') { const lit = [[num, GREEN]], p = c.t === 's' && ok === false ? nOf(view.sid, view.picked) : 0; if (p && p !== num) lit.push([p, RED]); draw(cv, view.sid, lit); cv.onclick = null; cv.closest('.aa-fig').classList.remove('tap'); }
      const sm = $('.aa-fig.small canvas'); if (sm) draw(sm, c.c.pic[0], [[nOf(c.c.pic[0], c.c.pic[1]), GREEN]]);
      const s = st(c.id), lab = [1, 2, 3, 4].map((g) => fmtIvl(next(s, g).d - now())), sug = ok === true ? 3 : ok === false || view.mode !== 'recall' ? 1 : 0;
      $('#akAct').innerHTML = ['Again', 'Hard', 'Good', 'Easy'].map((n, i) => `<button class="g${i + 1} ${sug === i + 1 ? 'sugg' : ''}" data-g="${i + 1}"><small>${lab[i]}</small>${n}</button>`).join('');
      view.sug = sug; $$('[data-g]').forEach((b) => { b.onclick = () => grade(+b.dataset.g); });
      if (ok === true) G.sfx.good && G.sfx.good(); else if (ok === false) G.sfx.bad && G.sfx.bad();
      if (innerWidth < 700 || c.t === 'q') setTimeout(() => { const r = bk.getBoundingClientRect(); if (r.bottom > innerHeight - 90) scrollBy({ top: Math.min(r.top - 90, r.bottom - innerHeight + 100), behavior: 'smooth' }); }, 60);
    }
    function grade(g) {
      if (!cur || !shown) return;
      const id = cur.id, prev = st(id) ? { ...st(id) } : null, r0 = rankOf(S.xp), was2 = prev && prev.q === 2;
      SESS.hist.push({ id, prev, log: { ...todayLog() }, xp: S.xp, sxp: SESS.xp, combo: SESS.combo, fnew: SESS.fnew, again: SESS.again, lastId }); if (SESS.hist.length > 50) SESS.hist.shift();
      S.c[id] = next(prev, g); lastId = id; SESS.weak.add(id);
      const L = todayLog(); L.r++; if (!prev) { if (FOCUS) SESS.fnew++; else L.n++; } if (g > 1) L.ok++; if (was2) { L.v = (L.v || 0) + 1; if (g > 1) L.vk = (L.vk || 0) + 1; }
      touchStreak(); SESS.done++; if (g === 1) { SESS.again++; SESS.combo = 0; } else SESS.combo++;
      const gain = XP[g] + (view.mode === 'find' && g > 1 ? 4 : 0) + Math.min(10, Math.floor(SESS.combo / 5) * 2); S.xp += gain; SESS.xp += gain; S.best = Math.max(S.best || 0, SESS.combo); save();
      if (view.mode === 'recall') (g === 1 ? G.sfx.bad && G.sfx.bad() : G.sfx.good && G.sfx.good());
      if (rankOf(S.xp) > r0) { toast('New rank: ' + RANKS[rankOf(S.xp)][1]); G.confetti && G.confetti(); G.sfx.win && G.sfx.win(); }
      else if (L.r === (S.goal || 30)) { toast('Daily goal reached. MashaAllah!'); G.confetti && G.confetti(); }
      else if (SESS.combo && SESS.combo % 10 === 0) toast(SESS.combo + ' in a row!');
      show(); toTop();
    }
    function undo() {
      const h = SESS.hist.pop(); if (!h) return; if (h.prev) S.c[h.id] = h.prev; else delete S.c[h.id];
      S.log[dkey()] = h.log; S.xp = h.xp; SESS.xp = h.sxp; SESS.combo = h.combo; SESS.fnew = h.fnew; SESS.again = h.again; lastId = h.lastId; SESS.weak.delete(h.id); SESS.done = Math.max(0, SESS.done - 1); save(); forced = BYID[h.id]; show();
    }
    function finished() {
      cur = null; const f = FOCUS; FOCUS = ''; const mins = Math.max(1, Math.round((now() - (SESS.start || now())) / MIN)), pct = SESS.done ? Math.round(100 * (SESS.done - SESS.again) / SESS.done) : 0;
      root.innerHTML = `<div class="aa-hero"><div class="aa-hl"><h2>${f === 'weak' ? 'Weak spots trained' : f ? DN[f] + ': done for now' : 'Alhamdulillah, done for today'}</h2><p class="ak-sub">${SESS.done ? `${SESS.done} answers in ${mins} min · ${pct}% known · +${SESS.xp} XP` : 'Nothing is due here right now.'}</p><p class="ak-sub">Tomorrow the cards you almost forgot will be waiting. Sleep is when your brain stores them.</p><button class="ak-go" id="akBack2">Back to today</button><button class="ak-ghost" id="aaSt">See my statistics</button></div>${bodyHTML()}</div>`;
      paintBody(); if (SESS.done) { G.confetti && G.confetti(); G.sfx.win && G.sfx.win(); }
      $('#akBack2').onclick = () => { resetSess(); home(); toTop(); }; $('#aaSt').onclick = () => { resetSess(); stats(); toTop(); };
    }

    // ---------- statistics ----------
    function stats() {
      cur = null; const A = plan(), t = now(), sum = { m: 0, y: 0, l: 0, n: 0 }; for (const c of A) { const s = st(c.id); if (!s) sum.n++; else if (s.q !== 2) sum.l++; else if (s.i >= 21) sum.m++; else sum.y++; }
      const days = [...Array(84)].map((_, i) => dkey(addDays(t, i - 83) + 3600000)), last30 = days.slice(-30).map((k) => S.log[k]).filter(Boolean);
      const v = last30.reduce((a, l) => a + (l.v || 0), 0), vk = last30.reduce((a, l) => a + (l.vk || 0), 0), tot = Object.values(S.log).reduce((a, l) => a + (l.r || 0), 0);
      const fc = Array(14).fill(0); for (const c of A) { const s = st(c.id); if (!s) continue; const d = Math.max(0, Math.round((dayStart(s.d) - dayStart()) / DAY)); if (d < 14) fc[d]++; } const fm = Math.max(5, ...fc);
      const regs = DECKS.map(([d, n]) => [d, n, deckPct(d)]).sort((a, b) => a[2] - b[2]), W = weak(8), ready = Math.round(100 * mean(A)), N = A.length || 1;
      const dl = daysLeft(), started = A.some((c) => st(c.id));
      root.innerHTML = `${tabs('stats')}
<div class="aa-hero"><div class="aa-hl"><h2>${ready}% exam-ready</h2><p class="ak-sub">${!started ? 'Study your first cards and this page fills up.' : `Weakest region: <b>${regs[0][1]}</b>. Strongest: <b>${regs[9][1]}</b>.`}${dl > 0 ? ` ${dl} days left.` : ''}</p>
  <div class="aa-stack" role="img" aria-label="${sum.m} known long term, ${sum.y} known, ${sum.l} learning, ${sum.n} not seen">${[['m', sum.m], ['y', sum.y], ['l', sum.l], ['n', sum.n]].map(([k, x]) => `<i class="${k}" style="width:${100 * x / N}%"></i>`).join('')}</div>
  <ul class="aa-leg"><li class="m"><b>${sum.m}</b> solid, 3 weeks or more</li><li class="y"><b>${sum.y}</b> known</li><li class="l"><b>${sum.l}</b> learning</li><li class="n"><b>${sum.n}</b> not seen yet</li></ul></div>${bodyHTML()}</div>
<div class="aa-tiles"><div><b>${v ? Math.round(100 * vk / v) + '%' : '–'}</b><span>remembered at review, last 30 days</span></div><div><b>${tot.toLocaleString()}</b><span>answers in total</span></div><div><b>${streakNow()}</b><span>days in a row</span></div><div><b>${S.best || 0}</b><span>best run of right answers</span></div></div>
${v >= 20 ? `<p class="aa-tip">${vk / v < 0.8 ? 'You forget more than one card in five. Learn fewer new cards for a week.' : vk / v > 0.95 ? 'You remember almost everything. You can take more new cards a day.' : 'This is the ideal zone: hard enough to grow, easy enough to stay motivated.'}</p>` : ''}
<div class="ak-card"><h3>Regions, weakest first</h3><div class="aa-rows">${regs.map(([d, n, p]) => `<button type="button" data-reg="${d}"><span>${n}</span><i class="aa-bar"><i style="width:${p}%"></i></i><b>${p}%</b></button>`).join('')}</div></div>
<div class="ak-card"><h3>Cards waiting in the next 14 days</h3><div class="aa-fc">${fc.map((n, i) => `<div><b>${n || ''}</b><i style="height:${Math.round(100 * n / fm)}%"></i><small>${i === 0 ? 'now' : new Date(addDays(t, i)).getDate()}</small></div>`).join('')}</div></div>
<div class="ak-card"><h3>Your last 12 weeks</h3><div class="aa-heat">${days.map((k) => { const n = (S.log[k] || {}).r || 0; return `<i class="h${n === 0 ? 0 : n < 15 ? 1 : n < 40 ? 2 : 3}" title="${k}: ${n} answers"></i>`; }).join('')}</div><p class="ak-note">Each square is one day. Darker gold = more answers.</p></div>
${W.length ? `<div class="ak-card"><h3>Your weak spots</h3><ul class="aa-weak">${W.map((c) => { const e = ST[c.k]; return `<li>${c.t === 'q' ? esc(c.c.q) : `${esc(plain(e))}${c.t === 'n' ? ' · nerve' : c.t === 'f' ? ' · action' : ''}`} <small>${st(c.id).l} time${st(c.id).l === 1 ? '' : 's'} forgotten</small></li>`; }).join('')}</ul><button class="ak-go" id="aaWeak">Train them now</button></div>` : ''}
${S.mocks.length ? `<div class="ak-card"><h3>Mock exams</h3><div class="aa-rows">${S.mocks.slice(-6).reverse().map((m) => `<div><span>${fmtDate(m[0])}</span><i class="aa-bar"><i style="width:${m[1]}%"></i></i><b>${m[1]}%</b></div>`).join('')}</div></div>` : ''}`;
      wireTabs(); paintBody(); $$('[data-reg]').forEach((b) => { b.onclick = () => region(b.dataset.reg); }); const w = $('#aaWeak'); if (w) w.onclick = () => { FOCUS = 'weak'; SESS.weak = new Set(); study(); };
    }

    // ---------- mock exam: 20 stations, 45 s each ----------
    function mockIntro() {
      const seen = CARDS.filter((c) => c.t !== 'q' && st(c.id)).length;
      root.innerHTML = `${tabs('mock')}<div class="aa-hero"><div class="aa-hl"><h2>Mock exam</h2><p class="ak-sub">20 stations like a pin test: name it, tap it, or choose its nerve. 45 seconds each. What you miss comes back in your cards.</p>
        <fieldset class="aa-goal"><legend>Which material?</legend><label><input type="radio" name="m" value="seen" ${seen >= 20 ? 'checked' : 'disabled'}><span><b>What I have learned</b><small>${seen >= 20 ? seen + ' cards seen' : 'from 20 seen cards on, you have ' + seen}</small></span></label><label><input type="radio" name="m" value="all" ${seen >= 20 ? '' : 'checked'}><span><b>The whole body</b><small>like the real final exam</small></span></label></fieldset>
        <button class="ak-go" id="aaMock">Start the exam</button>${S.mocks.length ? `<p class="ak-sub aa-last">Last result: <b>${S.mocks[S.mocks.length - 1][1]}%</b> · best: <b>${Math.max(...S.mocks.map((m) => m[1]))}%</b></p>` : ''}</div>${bodyHTML()}</div>`;
      wireTabs(); paintBody(); $('#aaMock').onclick = () => mock($('input[name=m]:checked').value);
    }
    function mock(src) {
      const pool = CARDS.filter((c) => c.t !== 'q' && c.t !== 'f' && (c.t !== 'n' || single(ST[c.k].n)) && (src === 'seen' ? st(c.id) : c.lv <= Math.max(2, maxLv()))), byD = {}; shuffle(pool).forEach((c) => { (byD[c.d] = byD[c.d] || []).push(c); });
      const Q = []; while (Q.length < 20) { let any = false; for (const d of shuffle(Object.keys(byD))) { const c = byD[d].pop(); if (c && Q.length < 20) { Q.push(c); any = true; } } if (!any) break; }
      const res = []; let i = 0;
      const step = () => {
        stopTimer(); if (i >= Q.length) return done(); const c = Q[i], e = ST[c.k], sid = e.p[Math.floor(Math.random() * e.p.length)], num = nOf(sid, c.k), find = c.t === 's' && i % 4 === 3, op = find ? null : options(c, sid); let left = 45, over = false;
        root.innerHTML = `<div class="ak-top"><button class="ak-x" id="akHome">Stop</button><b>Station ${i + 1} of ${Q.length}</b><b class="aa-clock" id="aaT">0:45</b></div><div class="ak-flash aa-flash"><div class="aa-two ${find ? 'ask-tap' : ''}">${fig(sid, '', find ? 'tap' : '')}<div class="aa-side"><p class="aa-q">${find ? `Tap on: <b>${esc(plain(e))}</b>` : c.t === 'n' ? `Which nerve moves <b>${esc(plain(e))}</b>?` : 'Name the green structure.'}</p>${op ? `<div class="aa-opts">${op.map((o, k) => `<button type="button" data-o="${k}"><i>${'ABCD'[k]}</i><span>${o.h}</span></button>`).join('')}</div>` : ''}</div></div></div>`;
        wireZoom(); $('#akHome').onclick = () => { stopTimer(); mockIntro(); };
        const fin = (ok) => { if (over) return; over = true; stopTimer(); res.push([c, ok]); i++; step(); toTop(); };
        $$('[data-o]').forEach((b) => { b.onclick = () => fin(op[+b.dataset.o].ok); }); const cv = $('.aa-fig canvas');
        draw(cv, sid, find ? [] : [[num, GREEN]]).then((P) => { if (P && find) cv.onclick = (ev) => { const [x, y] = canvasXY(cv, ev), g = hit(P, x, y, num); if (g) fin(g === num); }; });
        timer = setInterval(() => { left--; const T = $('#aaT'); if (T) { T.textContent = '0:' + String(Math.max(0, left)).padStart(2, '0'); T.classList.toggle('hot', left <= 10); } if (left <= 0) fin(false); }, 1000);
      };
      const done = () => {
        const ok = res.filter((r) => r[1]).length, pct = Math.round(100 * ok / res.length), t = now(); S.mocks.push([t, pct]); if (S.mocks.length > 40) S.mocks.shift();
        const miss = res.filter((r) => !r[1]).map((r) => r[0]); for (const c of miss) { const s = st(c.id); if (s && s.q === 2) { s.l++; s.i = Math.max(1, Math.round(s.i * 0.5)); s.d = t; } else if (!s) S.c[c.id] = { q: 1, s: 0, i: 0, e: 2.5, r: 0, l: 0, d: t }; }
        S.xp += ok * 8; touchStreak(); save(); const D = {}; res.forEach(([c, o]) => { const x = D[c.d] = D[c.d] || [0, 0]; x[1]++; if (o) x[0]++; });
        root.innerHTML = `${tabs('mock')}<div class="aa-hero"><div class="aa-hl"><h2>${ok} of ${res.length} right: ${pct}%</h2><p class="ak-sub">${pct >= 80 ? 'Strong. Keep repeating so it stays.' : pct >= 60 ? 'You would pass, but it is close. Train what you missed.' : 'Not there yet, and that is what a test is for. The missed ones are now in your cards.'}</p><button class="ak-go" id="aaAg">New exam</button><button class="ak-ghost" id="aaTd">Repeat what I missed</button></div></div>
<div class="ak-card"><h3>By region</h3><div class="aa-rows">${Object.entries(D).map(([d, x]) => `<div><span>${DN[d]}</span><i class="aa-bar"><i style="width:${100 * x[0] / x[1]}%"></i></i><b>${x[0]}/${x[1]}</b></div>`).join('')}</div></div>${miss.length ? `<div class="ak-card"><h3>Missed</h3><ul class="aa-weak">${miss.map((c) => `<li>${esc(plain(ST[c.k]))}${c.t === 'n' ? ' · ' + esc(NSHORT(ST[c.k].n)) : ` <small>${esc(ST[c.k].en)}</small>`}</li>`).join('')}</ul></div>` : ''}`;
        wireTabs(); if (pct >= 80) { G.confetti && G.confetti(); G.sfx.win && G.sfx.win(); } $('#aaAg').onclick = mockIntro; $('#aaTd').onclick = () => { FOCUS = ''; study(); }; toTop();
      };
      step(); toTop();
    }

    // ---------- find it: 60 seconds ----------
    function findIntro() {
      root.innerHTML = `${tabs('find')}<div class="aa-hero"><div class="aa-hl"><h2>Find it</h2><p class="ak-sub">You get a name, you tap the structure. How many can you find in 60 seconds?</p>
        <div class="ak-row aa-dark"><label>Region <select id="aaFr"><option value="">Whole body</option>${DECKS.map(([d, n]) => `<option value="${d}">${n}</option>`).join('')}</select></label></div><button class="ak-go" id="aaF">Start 60 seconds</button>${S.sprint ? `<p class="ak-sub aa-last">Your record: <b>${S.sprint}</b></p>` : ''}</div>${bodyHTML()}</div>`;
      wireTabs(); paintBody(); $('#aaF').onclick = () => sprint($('#aaFr').value);
    }
    function sprint(d) {
      const seen = CARDS.filter((c) => c.t === 's' && st(c.id)).length, scenes = SID.filter((s) => SCN[s].d !== '_body' && (!d || SCN[s].d === d) && Object.keys(SCN[s].m).length >= 4); let score = 0, wrong = 0, end = now() + 60000, lock = false; const missed = [];
      let bag = []; const nextQ = async () => {
        if (!bag.length) { const s = scenes[Math.floor(Math.random() * scenes.length)]; bag = shuffle(Object.entries(SCN[s].m).filter(([, k]) => ST[k].lv <= Math.max(1, Math.min(2, maxLv())) && (seen < 30 || d || st('s:' + k) || Math.random() < 0.4))).slice(0, 4).map(([n, k]) => [s, +n, k]); if (!bag.length) return nextQ(); }
        const [sid, num, k] = bag.pop(), e = ST[k]; let P0; try { P0 = await pic(sid); } catch { bag = []; if (now() > end) return done(); toast('Picture could not be loaded'); return done(); }
        if (!$('#aaSp')) return; const box = $('#aaSp'); if (box.dataset.sid !== sid) { box.innerHTML = fig(sid, '', 'tap'); box.dataset.sid = sid; wireZoom(); } const cv = $('canvas', box); await draw(cv, sid, []);
        $('#aaSq').innerHTML = `Tap on: <b>${esc(plain(e))}</b>${S.lang === 'both' ? ` <small>${esc(e.en)}</small>` : ''}`; lock = false;
        cv.onclick = async (ev) => { if (lock) return; const [x, y] = canvasXY(cv, ev), g = hit(P0, x, y, num); if (!g) return; lock = true; if (g === num) { score++; $('#aaSc').textContent = score; G.sfx.good && G.sfx.good(); await draw(cv, sid, [[num, GREEN]]); setTimeout(nextQ, 260); } else { wrong++; missed.push(k); G.sfx.bad && G.sfx.bad(); await draw(cv, sid, [[num, GREEN], [g, RED]]); setTimeout(nextQ, 1300); } };
      };
      root.innerHTML = `<div class="ak-top"><button class="ak-x" id="akHome">Stop</button><b>Found: <span id="aaSc">0</span></b><b class="aa-clock" id="aaT">60</b></div><div class="ak-flash aa-flash"><p class="aa-q" id="aaSq">Loading the picture…</p><div id="aaSp"></div></div>`;
      const done = () => { stopTimer(); if (!$('#aaSp')) return; const rec = score > S.sprint; if (rec) S.sprint = score; S.xp += score * 3; if (score) touchStreak(); save();
        root.innerHTML = `${tabs('find')}<div class="aa-hero"><div class="aa-hl"><h2>${score} found${rec && score ? ', a new record' : ''}</h2><p class="ak-sub">${wrong} wrong · +${score * 3} XP</p><button class="ak-go" id="aaAg">Again</button></div></div>${missed.length ? `<div class="ak-card"><h3>Look at these again</h3><ul class="aa-weak">${[...new Set(missed)].map((k) => `<li>${esc(plain(ST[k]))} <small>${esc(ST[k].en)}</small></li>`).join('')}</ul></div>` : ''}`; wireTabs(); if (rec && score) { G.confetti && G.confetti(); G.sfx.win && G.sfx.win(); } $('#aaAg').onclick = findIntro; toTop(); };
      $('#akHome').onclick = () => { stopTimer(); findIntro(); }; pic(scenes[0]).catch(() => {});
      nextQ().then(() => { end = now() + 60000; if (!$('#aaT')) return; timer = setInterval(() => { const l = Math.ceil((end - now()) / 1000), T = $('#aaT'); if (!T) return stopTimer(); T.textContent = Math.max(0, l); T.classList.toggle('hot', l <= 10); if (l <= 0) done(); }, 250); }); toTop();
    }

    document.addEventListener('keydown', (e) => {
      if (!cur || !$('#akFlash') || /INPUT|TEXTAREA|SELECT|SUMMARY/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
      if (!shown && view.opts && /^[a-d]$/.test(k)) choose('abcd'.indexOf(k));
      else if (k === ' ' || (k === 'enter' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); if (shown) grade(view.sug || 3); else if (view.mode === 'recall') reveal(null); }
      else if (shown && /^[1-4]$/.test(k)) grade(+k); else if (k === 'z') undo();
    });
    home();
  }
})();
