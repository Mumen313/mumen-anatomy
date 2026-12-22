// Cyto Exam Arena – cytology / general histology / general embryology exam trainer.
// Whole game is password-locked (since 19 Dec 2026): questions/definitions/oral in games/cyto/pack/data.bin,
// pictures in pack.bin + i/*.bin – AES-GCM, key from PBKDF2-SHA256 (salt + iterations in pack.json).
(() => {
  const root = document.getElementById('cy'); if (!root) return;
  const BASE = root.dataset.base || '/';
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function open(pw) {
    const meta = await fetch(BASE + 'games/cyto-exam/pack/pack.json').then((r) => r.json());
    const k0 = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(meta.salt), iterations: meta.iter, hash: 'SHA-256' }, k0, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const buf = new Uint8Array(await fetch(BASE + 'games/cyto-exam/pack/data.bin').then((r) => r.arrayBuffer()));
    const D = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12))));
    Object.assign(window, D);
    try { sessionStorage.setItem('cy_pw', pw); } catch {}
  }
  // No class password any more (21 Dec 2026): access is controlled by the membership login (members.js).
  // The pack stays encrypted on the server, the game opens it with the built-in key.
  const saved = () => 'Mumen103Varna';
  function gate() {
    root.innerHTML = `<div class="cy-gate"><div class="cy-gate-ic">🔒</div><h2>Cyto Exam Arena is private</h2><p>Enter the password to open the test, the exam pictures, the written definitions and the oral tickets.</p>
      <form id="cyGate"><input type="password" id="cyGatePw" autocomplete="current-password" placeholder="Password" aria-label="Password"><button>Unlock</button></form>
      <label class="cy-gate-rem"><input type="checkbox" id="cyGateRem"> Remember on this device</label><p class="cy-gate-msg" id="cyGateMsg"></p>
      <a class="cy-gate-back" href="${BASE}games/">‹ All games</a></div>`;
    root.querySelector('#cyGate').onsubmit = async (e) => {
      e.preventDefault(); const pw = root.querySelector('#cyGatePw').value, msg = root.querySelector('#cyGateMsg'); msg.textContent = 'Unlocking…';
      try { await open(pw); try { if (root.querySelector('#cyGateRem').checked) localStorage.setItem('ma-cyto-pw', pw); } catch {} cyBoot(); }
      catch { msg.textContent = 'Wrong password.'; }
    };
    root.querySelector('#cyGatePw').focus();
  }
  const pw0 = saved();
  if (pw0) open(pw0).then(cyBoot, () => { try { localStorage.removeItem('ma-cyto-pw'); sessionStorage.removeItem('cy_pw'); } catch {} gate(); }); else gate();

function cyBoot() {
  const BASE = root.dataset.base || '/';
  const G = window.MAGame || { sfx: new Proxy({}, { get: () => () => {} }), saveBest() {}, confetti() {} };
  const $ = (s) => { const v = root.querySelector('section:not([hidden])'); return (v && v.querySelector(s)) || root.querySelector(s); }; // visible tab first – never write into a hidden tab
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('ma-cyto-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('ma-cyto-' + k, JSON.stringify(v)); } catch {} } };
  const MCQ_TEXT = window.MCQ_TEXT || [], DEFS = window.DEFS || [], ORAL = window.ORAL || [];
  let S = store.get('stats', { ans: 0, ok: 0, best: 0, streak: 0 });
  const wrongSet = new Set(store.get('wrong', []));
  // ----- motivation layer: XP & levels, day streak, daily goal, combo, readiness -----
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const X = store.get('xp', { xp: 0, day: '', n: 0, days: 0, last: '' });
  const GOAL = 30;
  const LEVELS = [[0, 'Ribosome', '🧬'], [150, 'Vesicle', '🫧'], [400, 'Organelle', '⚙️'], [800, 'Cell', '🔬'], [1500, 'Tissue', '🧫'], [2500, 'Organ', '🫀'], [4000, 'Histologist', '🎓'], [6000, 'Professor', '👑']];
  const lvl = (xp) => { let i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++; return i; };
  const PRAISE = ['Alhamdulillah – correct!', 'Excellent!', 'Exactly right!', 'Strong answer!', 'Alhamdulillah!', 'Like a future doctor!'];
  const pick = (a) => a[Math.random() * a.length | 0];
  function toast(msg) { const d = document.createElement('div'); d.className = 'cy-toast'; d.textContent = msg; root.appendChild(d); setTimeout(() => d.remove(), 2600); }
  function floatXP(n, el) { const r = (el || root).getBoundingClientRect(), f = document.createElement('div'); f.className = 'cy-float'; f.textContent = '+' + n + ' XP'; f.style.left = (r.left + r.width / 2 + scrollX) + 'px'; f.style.top = (r.top + scrollY) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1100); }
  function touchDay() { const d = today(); if (X.day !== d) { X.days = X.last === yesterday() ? X.days + 1 : X.last === d ? X.days : 1; X.day = d; X.n = 0; X.last = d; } }
  function addXP(n, el) {
    touchDay(); const before = lvl(X.xp); X.xp += n; store.set('xp', X); if (n > 0) floatXP(n, el);
    const after = lvl(X.xp); if (after > before) { toast(`${LEVELS[after][2]} Level up – you are now “${LEVELS[after][1]}”!`); G.confetti(); G.sfx.win && G.sfx.win(); }
    drawStats();
  }
  function tally(ok, id, xp, el) {
    S.ans++; touchDay(); X.n++;
    if (ok) { S.ok++; S.streak++; S.best = Math.max(S.best, S.streak); wrongSet.delete(id); G.sfx.good && G.sfx.good(); } else { S.streak = 0; wrongSet.add(id); G.sfx.bad && G.sfx.bad(); }
    store.set('stats', S); store.set('wrong', [...wrongSet]);
    let gain = xp ?? (ok ? 10 : 2);
    if (ok && S.streak > 0 && S.streak % 5 === 0) { gain += 10; toast(`🔥 Combo ×${S.streak} – bonus +10 XP`); }
    if (X.n === GOAL) { toast('🎯 Daily goal reached – MashaAllah! Keep the streak tomorrow.'); G.confetti(); }
    addXP(gain, el);
  }
  function readiness() {
    const mcq = S.ans ? (S.ok / S.ans) * Math.min(1, S.ans / 150) : 0;
    const known = store.get('known', []).length / Math.max(1, DEFS.length);
    const ob = store.get('oral', {}), oral = Object.values(ob).reduce((a, b) => a + b, 0) / (Math.max(1, ORAL.length) * 100);
    return Math.round(100 * (0.4 * mcq + 0.25 * known + 0.35 * oral));
  }
  let maDrawn = 0;
  function drawStats() {
    if (window.MAReport) window.MAReport('cyto-exam', { name: 'Cyto Exam Arena', href: 'games/cyto-exam/', subject: 'histology', year: 1,
      total: DEFS.length + ORAL.length, done: store.get('known', []).length + Object.keys(store.get('oral', {})).length, mastered: store.get('known', []).length,
      due: 0, score: readiness() / 100, best: S.ans ? `${S.ok} of ${S.ans} MCQ answers right` : '' }, maDrawn++ > 0);
    touchDay();
    const r = readiness(), L = lvl(X.xp), next = LEVELS[L + 1], cur = LEVELS[L];
    $('#cyReady').textContent = r + '%';
    $('#cyRing').style.strokeDashoffset = String(327 - 327 * r / 100);
    $('#cyLv').textContent = `${cur[2]} Level ${L + 1} · ${cur[1]}`;
    $('#cyXpBar').style.width = (next ? (X.xp - cur[0]) / (next[0] - cur[0]) * 100 : 100) + '%';
    $('#cyXpTxt').textContent = next ? `${X.xp} XP · ${next[0] - X.xp} XP to “${next[1]}”` : `${X.xp} XP · top level`;
    $('#cyDays').textContent = `🔥 ${X.days || 0} day${X.days === 1 ? '' : 's'} streak`;
    $('#cyGoal').textContent = `🎯 ${Math.min(X.n, GOAL)}/${GOAL} today`;
    $('#cyGoal').classList.toggle('done', X.n >= GOAL);
    $('#cyAcc').textContent = S.ans ? `✓ ${Math.round(S.ok / S.ans * 100)}% correct` : '✓ no answers yet';
    $('#cyNudge').textContent = X.n === 0 ? (X.days > 0 ? `Keep your ${X.days}-day streak alive – one quick round is enough.` : 'Start with a quick round of 15 questions – about 5 minutes.')
      : X.n < GOAL ? `Only ${GOAL - X.n} more answers to reach today’s goal.` : r < 60 ? 'Goal done! Practise the oral tickets to push your readiness.' : 'Goal done – you are on track. Alhamdulillah!';
  }
  function topicSel(el, list, cur, fn) { el.innerHTML = `<label class="cy-topic">📚 Topic <select aria-label="Topic">${list.map((c) => `<option${c === cur ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`; el.querySelector('select').onchange = (e) => fn(e.target.value); el.onclick = null; }
  function chips(el, list, cur, fn) { el.innerHTML = list.map(([v, l]) => `<button class="cy-chip${v === cur ? ' on' : ''}" data-v="${esc(v)}">${esc(l)}</button>`).join(''); el.onclick = (e) => { const b = e.target.closest('.cy-chip'); if (b) fn(b.dataset.v); }; }

  root.innerHTML = `
  <div class="cy-hero">
    <div class="cy-ring" title="How ready you are: test accuracy 40 % · definitions known 25 % · oral checklists 35 %"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" id="cyRing"/></svg><div><b id="cyReady">0%</b><span>exam-ready</span></div></div>
    <div class="cy-lvbox"><div class="cy-lv" id="cyLv"></div><div class="cy-xpbar"><i id="cyXpBar"></i></div><div class="cy-xptxt" id="cyXpTxt"></div>
      <div class="cy-pills"><span class="cy-pill" id="cyDays"></span><span class="cy-pill" id="cyGoal"></span><span class="cy-pill" id="cyAcc"></span></div>
      <p class="cy-nudge" id="cyNudge"></p></div>
  </div>
  <nav class="cy-nav" id="cyNav"><a href="#mcq"><span>📝</span>Test</a><a href="#micro"><span>🔬</span>Micrographs</a><a href="#written"><span>✍️</span>Written</a><a href="#oral"><span>🎤</span>Oral</a></nav>
  <section id="v-mcq"><div class="cy-bar" id="mcqMode"></div><div class="cy-bar" id="mcqCat"></div><div class="cy-bar cy-size" id="mcqSize"></div><div id="mcqBox"></div></section>
  <section id="v-micro" hidden><div class="cy-bar" id="microMode"></div><div id="microBox"></div></section>
  <section id="v-written" hidden><div class="cy-bar" id="wMode"></div><div class="cy-bar" id="wCat"></div><div id="wBox"></div></section>
  <section id="v-oral" hidden><div class="cy-bar" id="oMode"></div><div id="oBox"></div></section>
  <div class="cy-zoom" id="cyZoom"><img alt=""></div>`;
  const zoom = $('#cyZoom'); zoom.onclick = () => { zoom.style.display = 'none'; };
  root.addEventListener('click', (e) => { if (e.target.matches('img.z')) { zoom.querySelector('img').src = e.target.src; zoom.style.display = 'grid'; } });

  /* ---------- locked picture pack ---------- */
  const PK = { key: null, data: null, urls: {} };
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const dec = (buf) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, PK.key, buf.slice(12));
  async function unlock(pw) {
    const meta = await fetch(BASE + 'games/cyto-exam/pack/pack.json').then((r) => r.json());
    const k0 = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    PK.key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(meta.salt), iterations: meta.iter, hash: 'SHA-256' }, k0, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const buf = new Uint8Array(await fetch(BASE + 'games/cyto-exam/pack/pack.bin').then((r) => r.arrayBuffer()));
    PK.data = JSON.parse(new TextDecoder().decode(await dec(buf)));
    try { sessionStorage.setItem('cy_pw', pw); } catch {}
    ALLQ.push(...PK.data.PICS.map((p, i) => ({ id: 'p' + i, type: 'pic', cat: p.cat, img: p.img, q: p.q, o: p.o, c: p.c, e: p.e })));
  }
  async function imgURL(n) {
    if (PK.urls[n]) return PK.urls[n];
    const buf = new Uint8Array(await fetch(BASE + 'games/cyto-exam/pack/i/' + n + '.bin').then((r) => r.arrayBuffer()));
    return (PK.urls[n] = URL.createObjectURL(new Blob([await dec(buf)], { type: 'image/webp' })));
  }
  async function fillImgs(el) { for (const im of el.querySelectorAll('img[data-n]')) { im.src = await imgURL(im.dataset.n); } }
  function lockCard(box, then) {
    box.innerHTML = `<div class="cy-card cy-lock"><p class="cy-q">🔒 Real past-exam pictures</p><p>The ${'picture'} questions (screenshots of real exam questions and micrographs from the course) are only for our class – enter the password.</p>
    <form id="cyPw"><input type="password" id="cyPwIn" autocomplete="current-password" placeholder="Password" aria-label="Password"><button>Unlock</button></form><p class="cy-hint" id="cyPwMsg"></p></div>`;
    $('#cyPw').onsubmit = async (e) => { e.preventDefault(); $('#cyPwMsg').textContent = 'Unlocking…'; try { await unlock($('#cyPwIn').value); started.mcq = started.micro = 0; then(); } catch { PK.key = null; $('#cyPwMsg').textContent = 'Wrong password.'; } };
  }
  async function tryAuto() { let pw = null; try { pw = sessionStorage.getItem('cy_pw'); } catch {} if (pw && !PK.data) { try { await unlock(pw); } catch { PK.key = null; } } }

  /* ---------- 1. Test (MCQ) ---------- */
  const ALLQ = MCQ_TEXT.map((m, i) => ({ id: 't' + i, type: 'text', cat: m[4], q: m[0], o: m[1], c: m[2], e: m[3] }));
  const M = { mode: 'text', cat: 'All', size: '15', deck: [], res: [], i: 0, score: 0, answered: false, t0: 0, xp0: 0 };
  function mcqStart() {
    const np = PK.data ? PK.data.PICS.length : '🔒';
    chips($('#mcqMode'), [['text', `Text questions (${MCQ_TEXT.length})`], ['pic', `Real exam pictures (${np})`], ['exam', 'Exam simulation (40)'], ['wrong', 'My mistakes']], M.mode, (v) => { M.mode = v; M.cat = 'All'; mcqStart(); });
    const roundable = M.mode === 'text' || M.mode === 'pic' || M.mode === 'wrong';
    chips($('#mcqSize'), [['15', '⚡ Quick round · 15'], ['30', '30 questions'], ['all', 'All of them']], M.size, (v) => { M.size = v; mcqStart(); }); $('#mcqSize').hidden = !roundable;
    if ((M.mode === 'pic') && !PK.data) { $('#mcqCat').hidden = true; $('#mcqSize').hidden = true; return lockCard($('#mcqBox'), mcqStart); }
    const src = ALLQ.filter((q) => q.type === M.mode);
    const cats = M.mode === 'pic' || M.mode === 'text' ? ['All', ...new Set(src.map((q) => q.cat))] : [];
    topicSel($('#mcqCat'), cats, M.cat, (v) => { M.cat = v; mcqStart(); }); $('#mcqCat').hidden = cats.length < 2;
    let d;
    if (M.mode === 'exam') { const pics = shuf(ALLQ.filter((q) => q.type === 'pic' && (q.cat === 'Cytology' || q.cat === 'General histology'))).slice(0, 15); d = shuf([...pics, ...shuf(ALLQ.filter((q) => q.type === 'text')).slice(0, 40 - pics.length)]); }
    else if (M.mode === 'wrong') d = shuf(ALLQ.filter((q) => wrongSet.has(q.id)));
    else d = shuf(src.filter((q) => M.cat === 'All' || q.cat === M.cat));
    if (roundable && M.size !== 'all') d = d.slice(0, +M.size);
    Object.assign(M, { deck: d, res: [], i: 0, score: 0, answered: false, t0: Date.now(), xp0: X.xp }); mcqDraw();
  }
  async function mcqDraw() {
    const box = $('#mcqBox');
    if (!M.deck.length) { box.innerHTML = `<div class="cy-card"><p class="cy-q">${M.mode === 'wrong' ? 'No mistakes saved yet.' : 'No questions here.'}</p></div>`; return; }
    if (M.i >= M.deck.length) {
      const pct = Math.round(M.score / M.deck.length * 100), min = Math.round((Date.now() - M.t0) / 60000), stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
      const rec = G.saveBest('cyto-' + M.mode, { score: M.score, stars });
      if (M.mode === 'exam') G.saveBest('cyto-exam', { score: M.score, stars });
      if (pct >= 70) G.confetti();
      const msg = pct >= 90 ? 'MashaAllah – outstanding!' : pct >= 70 ? 'Very good – exam level!' : pct >= 50 ? 'Passed – your mistakes are your next win.' : 'Every mistake now is one less in the exam.';
      box.innerHTML = `<div class="cy-card cy-c cy-end"><div class="cy-stars">${[0, 1, 2].map((k) => `<span class="${k < stars ? 'on' : ''}" style="animation-delay:${k * 0.18}s">★</span>`).join('')}</div><div class="cy-big">${M.score} / ${M.deck.length}</div><p class="cy-q">${msg}</p><p class="cy-hint">${pct}% correct · +${X.xp - M.xp0} XP${M.mode === 'exam' ? ' · ' + min + ' min' : ''}${rec.better && !rec.first ? ' · 🏆 new personal best!' : ''}</p><div class="cy-dots">${M.res.map((r) => `<i class="${r ? 'ok' : 'no'}"></i>`).join('')}</div><div class="cy-row"><button id="again">Next round →</button><button class="ghost" id="toWrong">Fix my mistakes (${wrongSet.size})</button></div></div>`;
      $('#again').onclick = mcqStart; $('#toWrong').onclick = () => { M.mode = 'wrong'; mcqStart(); }; return;
    }
    const q = M.deck[M.i]; if (!q.ord) q.ord = shuf(q.o.map((_, k) => k));
    const opts = q.ord.map((k, n) => `<button class="cy-opt" data-k="${k}"><span class="k">${n + 1}</span><span>${esc(q.o[k])}</span></button>`).join('');
    const head = `<div class="cy-prog"><i style="width:${M.i / M.deck.length * 100}%"></i></div><div class="cy-meta"><span>Question ${M.i + 1} of ${M.deck.length} · ${esc(q.cat)}</span><span>${S.streak >= 2 ? `<b class="cy-combo">🔥 ${S.streak} in a row</b> · ` : ''}Score ${M.score}</span></div>`;
    const body = `<p class="cy-q">${esc(q.q)}</p><div id="opts">${opts}</div><div id="fb"></div>`;
    box.innerHTML = head + (q.img ? `<div class="cy-grid"><div class="cy-pic"><img class="z" data-n="${esc(q.img)}" alt="Exam picture"></div><div class="cy-card">${body}</div></div><p class="cy-hint">Tap the picture to enlarge. Keys 1–5 answer, Enter = next.</p>` : `<div class="cy-card">${body}</div><p class="cy-hint">Keys 1–5 answer, Enter = next.</p>`);
    M.answered = false;
    $('#opts').onclick = (e) => { const b = e.target.closest('.cy-opt'); if (b) mcqAnswer(+b.dataset.k); };
    if (q.img) fillImgs(box);
  }
  function mcqAnswer(k) {
    if (M.answered) return; M.answered = true; const q = M.deck[M.i], ok = k === q.c;
    root.querySelectorAll('#opts .cy-opt').forEach((b) => { const kk = +b.dataset.k; if (kk === q.c) b.classList.add('right'); else if (kk === k) b.classList.add('wrong'); });
    if (ok) M.score++; M.res[M.i] = ok;
    const card = root.querySelector('#opts').closest('.cy-card'); card.classList.remove('cy-pop', 'cy-shake'); void card.offsetWidth; card.classList.add(ok ? 'cy-pop' : 'cy-shake');
    tally(ok, q.id, undefined, root.querySelector('#opts .right'));
    $('#fb').innerHTML = `<div class="cy-expl ${ok ? 'good' : 'bad'}"><b>${ok ? pick(PRAISE) : 'Astaghfirullah – the answer is: ' + esc(q.o[q.c])}</b>${q.e ? '<br>' + esc(q.e) : ''}</div><div class="cy-row"><button id="next">Next →</button></div>`;
    $('#next').onclick = () => { M.i++; mcqDraw(); }; $('#next').focus();
  }

  /* ---------- 2. Micrographs (locked) ---------- */
  const MI = { mode: 'flip', i: 0, deck: [] };
  function microStart() {
    if (!PK.data) return lockCard($('#microBox'), microStart);
    const P = PK.data;
    chips($('#microMode'), [['flip', `Name the micrograph (${P.LK.length + P.IDENT.length})`], ['occ', `Hidden labels (${P.OCC.length})`]], MI.mode, (v) => { MI.mode = v; microStart(); });
    MI.deck = MI.mode === 'flip' ? shuf([...P.LK.map((x) => ({ q: x.q, a: x.a, t: x.t })), ...P.IDENT.map((x) => ({ q: x.img, a: null, t: x.a }))]) : shuf(P.OCC); MI.i = 0; microDraw();
  }
  function microDraw() {
    const box = $('#microBox'), it = MI.deck[MI.i % MI.deck.length];
    const n = `<div class="cy-meta"><span>Card ${MI.i % MI.deck.length + 1} of ${MI.deck.length}</span><span>${MI.mode === 'flip' ? 'Name the structure and every number out loud, then reveal.' : 'Name each hidden label, then tap the box to check.'}</span></div>`;
    if (MI.mode === 'flip') {
      box.innerHTML = n + `<div class="cy-grid"><div class="cy-pic"><img class="z" id="mimg" data-n="${esc(it.q)}" alt="Micrograph"></div><div class="cy-card"><p class="cy-q">What is shown? Define every number or arrow.</p><p class="cy-q cy-ans" id="mans" hidden>${esc(it.t)}</p><div class="cy-row"><button id="rev">Reveal answer</button><button class="ghost" id="mnext">Skip →</button></div><div class="cy-row" id="selfr"></div></div></div>`;
      $('#rev').onclick = async () => { $('#mans').hidden = false; if (it.a) $('#mimg').src = await imgURL(it.a); $('#selfr').innerHTML = `<button class="ghost" data-r="1">I knew it</button><button class="ghost" data-r="0">I didn't</button>`; };
      $('#selfr').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; tally(b.dataset.r === '1', 'm' + it.t, b.dataset.r === '1' ? 8 : 2, b); MI.i++; microDraw(); };
    } else {
      box.innerHTML = n + `<div class="cy-pic cy-occ" id="occ"><img data-n="${esc(it.img)}" alt="Labelled slide">${it.s.map((r, k) => `<button class="cy-ob" style="left:${r[0] * 100}%;top:${r[1] * 100}%;width:${r[2] * 100}%;height:${r[3] * 100}%" aria-label="Hidden label ${k + 1}">?</button>`).join('')}</div><div class="cy-row"><button class="ghost" id="all">Reveal all</button><button class="ghost" id="reset">Hide all</button><button id="mnext">Next slide →</button></div>`;
      $('#occ').onclick = (e) => { const b = e.target.closest('.cy-ob'); if (b) b.classList.toggle('open'); };
      $('#all').onclick = () => root.querySelectorAll('.cy-ob').forEach((b) => b.classList.add('open'));
      $('#reset').onclick = () => root.querySelectorAll('.cy-ob').forEach((b) => b.classList.remove('open'));
    }
    $('#mnext').onclick = () => { MI.i++; microDraw(); };
    fillImgs(box);
  }

  /* ---------- 3. Written (definitions · short answers · essay questions · schemes) ---------- */
  const SHORT = window.SHORT || [], SCHEMES = window.SCHEMES || [];
  const STOP = new Set('the a an of and or in on at to for with by from into is are be as its it this that which their than then also plus its'.split(' '));
  const nrm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/α/g, 'alpha').replace(/β/g, 'beta').replace(/γ/g, 'gamma').replace(/[µμ]/g, 'u').replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, ' ').trim();
  function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; }
  const NEG = { without: 'no', not: 'no', non: 'no', none: 'no', lacks: 'no', lack: 'no', absent: 'no' };
  const sig = (s) => nrm(String(s ?? '').replace(/\ba[\s-]+(band|cell|disc)/gi, 'aletter $1')).replace(/(\d)x(\d)/g, '$1 x $2').replace(/(^| )(\d+)(?=[a-z])/g, '$1$2 ').split(' ').map((w) => NEG[w] || w).filter((w) => w && !STOP.has(w));
  // every word the course uses: a real term is never treated as a typo of another one (osteoblast ≠ osteoclast)
  const VOC = new Set();
  const learn = (g) => String(g).split('|').forEach((x) => sig(x).forEach((w) => VOC.add(w)));
  SHORT.forEach((q) => q[1].forEach(learn)); SCHEMES.forEach((x) => { x.p.forEach((p) => learn(p[2])); (x.dp || []).forEach((p) => learn(p[2])); }); DEFS.forEach((d) => { learn(d[0]); d[2].forEach(learn); });
  const typo = (w, t) => !VOC.has(t) && !VOC.has(t.replace(/s$/, '')) && w.length >= 5 && t.length >= 4 && Math.min(lev(t, w), lev(t.replace(/s$/, ''), w)) <= (w.length >= 9 ? 2 : 1);
  const ENDS = new Set(['', 's', 'es', 'e', 'ed', 'd', 'ae', 'a', 'um', 'us', 'i', 'is', 'ia', 'ium', 'on', 'y', 'ies', 'al', 'ic', 'ous', 'ion', 'ation', 'ing', 'osis']);
  function sameWord(w, t) {
    if (w === t) return true; if (/^\d/.test(w) || w.length < 4 || t.length < 4) return w.length > 1 && t === w + 's';
    let k = 0; while (k < w.length && k < t.length && w[k] === t[k]) k++;
    return (k >= 4 && ENDS.has(w.slice(k)) && ENDS.has(t.slice(k))) || typo(w, t);
  }
  // positions of the words of one alternative in the answer, or null
  function altAt(ws, toks) {
    const at = []; for (const w of ws) { const i = toks.findIndex((t, k) => sameWord(w, t) && !at.includes(k)); if (i < 0) { at.length = 0; break; } at.push(i); }
    if (at.length) return at;
    if (ws.length > 1) { const j = ws.join(''), i = toks.findIndex((t) => sameWord(j, t)); if (i >= 0) return [i]; }
    if (ws.length === 1 && ws[0].length > 4) { const i = toks.findIndex((t, k) => k + 1 < toks.length && t + toks[k + 1] === ws[0]); if (i >= 0) return [i, i + 1]; }
    return null;
  }
  // which of the expected terms are in the answer? "macula adherens" must not also count as "(zonula) adherens"
  function hitsOf(groups, toks) {
    const m = groups.map((g) => g.split('|').map((alt) => { const ws = sig(alt); return ws.length ? altAt(ws, toks) : null; }).filter(Boolean));
    return m.map((alts, i) => alts.some((A) => !m.some((other, j) => j !== i && other.some((B) => B.length > A.length && A.every((x) => B.includes(x))) && !alts.some((C) => C.length > A.length))));
  }
  // looser check for free text (definitions, written questions) – the student confirms it
  function wordIn(w, toks) {
    if (/^\d/.test(w) || w.length < 3) return toks.includes(w);
    const k = w.slice(0, Math.max(5, Math.ceil(w.length * 0.6)));
    return toks.some((t) => t === w || (w.length >= 5 && t.startsWith(k)) || (w.length === 4 && t.startsWith(w)) || sameWord(w, t));
  }
  const groupIn = (g, toks) => g.split('|').some((alt) => { const ws = sig(alt); return ws.length > 0 && (ws.every((w) => wordIn(w, toks)) || (ws.length > 1 && wordIn(ws.join(''), toks)) || (ws.length === 1 && toks.some((a, k) => k + 1 < toks.length && (a + toks[k + 1]) === ws[0]))); });
  // spaced repetition (Leitner): box 0–5, due day number
  const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
  const GAPS = [0, 1, 3, 7, 14, 30];
  const SR = store.get('wsr', {});
  function rate(id, r) { const c = SR[id] || { b: 0 }; c.b = r === 2 ? Math.min(5, c.b + 1) : r === 1 ? Math.max(1, c.b) : 0; c.d = dayNo() + (r === 0 ? 0 : GAPS[c.b]); SR[id] = c; store.set('wsr', SR); }
  const mastered = (pre, n) => { let k = 0; for (let i = 0; i < n; i++) if ((SR[pre + i]?.b || 0) >= 2) k++; return k; };
  function buildRound(pre, items, size) {
    const t = dayNo(), due = [], fresh = [];
    items.forEach((x) => { const c = SR[pre + x.i]; if (!c) fresh.push(x); else if (c.d <= t) due.push(x); });
    due.sort((a, b) => SR[pre + a.i].b - SR[pre + b.i].b);
    let r = [...due, ...shuf(fresh)];
    if (r.length < size) r = r.concat(shuf(items.filter((x) => !r.includes(x))));
    return r.slice(0, size);
  }
  const W = { mode: 'def', cat: 'All', deck: [], i: 0, score: 0, xp0: 0, sch: null, ess: null };
  const WMODES = () => [['def', `📖 Definitions · ${mastered('d', DEFS.length)}/${DEFS.length}`], ['short', `✏️ Short answers · ${mastered('s', SHORT.length)}/${SHORT.length}`], ['essay', `📝 Written questions · ${Object.keys(store.get('essay', {})).length}/${ORAL.length}`], ['scheme', `🔬 Label & draw · ${Object.keys(store.get('schemes', {})).length}/${SCHEMES.length}`]];
  function wStart() {
    chips($('#wMode'), WMODES(), W.mode, (v) => { W.mode = v; W.cat = 'All'; wStart(); });
    const box = $('#wBox'); box.onclick = null; $('#wCat').innerHTML = ''; $('#wCat').hidden = true;
    if (W.mode === 'essay') return essayList();
    if (W.mode === 'scheme') return schemeList();
    const src = W.mode === 'def' ? DEFS.map((d, i) => ({ i, cat: d[3] })) : SHORT.map((d, i) => ({ i, cat: d[3] }));
    $('#wCat').hidden = false;
    topicSel($('#wCat'), ['All', ...new Set(src.map((x) => x.cat))], W.cat, (v) => { W.cat = v; wStart(); });
    W.deck = buildRound(W.mode === 'def' ? 'd' : 's', src.filter((x) => W.cat === 'All' || x.cat === W.cat), 10);
    W.i = 0; W.score = 0; W.xp0 = X.xp; W.res = []; wDraw();
  }
  function wHead(label) { return `<div class="cy-prog"><i style="width:${W.i / W.deck.length * 100}%"></i></div><div class="cy-meta"><span>${label} ${W.i + 1} of ${W.deck.length}</span><span>${(SR[(W.mode === 'def' ? 'd' : 's') + W.deck[W.i].i]?.b ?? 0) ? '🔁 review' : '✨ new'} · Score ${W.score}</span></div>`; }
  function wEnd() {
    const n = W.deck.length, pct = Math.round(W.score / n * 100), stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0; if (pct >= 70) G.confetti();
    $('#wBox').innerHTML = `<div class="cy-card cy-c cy-end"><div class="cy-stars">${[0, 1, 2].map((k) => `<span class="${k < stars ? 'on' : ''}" style="animation-delay:${k * 0.18}s">★</span>`).join('')}</div><div class="cy-big">${W.score} / ${n}</div><p class="cy-q">${pct >= 70 ? 'Very good – these will come back later to stay in memory.' : 'The ones you missed come back first next round.'}</p><p class="cy-hint">+${X.xp - W.xp0} XP</p><div class="cy-dots">${W.res.map((r) => `<i class="${r ? 'ok' : 'no'}"></i>`).join('')}</div><div class="cy-row"><button id="wag">Next round →</button></div></div>`;
    $('#wag').onclick = wStart; chips($('#wMode'), WMODES(), W.mode, (v) => { W.mode = v; W.cat = 'All'; wStart(); });
  }
  function wDraw() {
    const box = $('#wBox');
    if (!W.deck.length) { box.innerHTML = `<div class="cy-card"><p class="cy-q">Nothing in this topic.</p></div>`; return; }
    if (W.i >= W.deck.length) return wEnd();
    const { i } = W.deck[W.i];
    if (W.mode === 'def') {
      const d = DEFS[i];
      box.innerHTML = wHead('Definition') + `<div class="cy-card cy-wcard"><p class="cy-label">Define</p><p class="cy-term">${esc(d[0])}</p><textarea id="wt" rows="4" placeholder="Write the definition as in the exam – full sentence, key words…" aria-label="Your definition"></textarea><div class="cy-row"><button id="chk">Check my answer</button><button class="ghost" id="idk">I don't know – show me</button></div><div id="fb"></div></div>`;
      const check = (blank) => {
        const ans = $('#wt').value, toks = sig(ans), hits = d[2].map((k) => ({ k: k.split('|')[0], ok: !blank && groupIn(k, toks) }));
        const n = hits.filter((h) => h.ok).length, sug = blank ? 0 : n / hits.length >= 0.75 ? 2 : n / hits.length >= 0.4 ? 1 : 0;
        $('#chk').hidden = $('#idk').hidden = true; $('#wt').readOnly = true;
        $('#fb').innerHTML = `<div class="cy-model"><p class="cy-label">Model answer</p><p>${esc(d[1])}</p></div>
          <p class="cy-label">Key words${blank ? '' : ` you used: ${n} of ${hits.length}`}</p><p>${hits.map((h) => `<span class="cy-kw${h.ok ? ' ok' : ''}">${h.ok ? '✓ ' : ''}${esc(h.k)}</span>`).join('')}</p>
          <p class="cy-hint">${blank ? 'Read it once, say it out loud – it comes back soon.' : 'Compare with the model answer. Other words with the same meaning count too – you decide:'}</p>
          <div class="cy-rate" id="rate"><button data-r="2" class="${sug === 2 ? 'sug' : ''}">✅ I knew it</button><button data-r="1" class="${sug === 1 ? 'sug' : ''}">🟡 Partly</button><button data-r="0" class="${sug === 0 ? 'sug' : ''}">❌ Not yet</button></div>`;
        $('#rate').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const r = +b.dataset.r; rate('d' + i, r); const kn = new Set(store.get('known', [])); r === 2 ? kn.add(i) : kn.delete(i); store.set('known', [...kn]); if (r === 2) W.score++; W.res.push(r === 2); tally(r === 2, 'd' + i, r === 2 ? 15 : r === 1 ? 6 : 2, b); W.i++; wDraw(); };
      };
      $('#chk').onclick = () => check(!$('#wt').value.trim()); $('#idk').onclick = () => check(true);
      return;
    }
    const q = SHORT[i];
    box.innerHTML = wHead('Question') + `<div class="cy-card cy-wcard"><p class="cy-term cy-small-term">${esc(q[0])}</p><textarea id="wt" rows="3" placeholder="Your answer (a list can be separated by commas)" aria-label="Your answer"></textarea><div class="cy-row"><button id="chk">Check</button><button class="ghost" id="idk">Show answer</button></div><div id="fb"></div></div>`;
    const check = (blank) => {
      const hit = hitsOf(q[1], sig($('#wt').value)), res = q[1].map((g, k) => ({ g: g.split('|')[0], ok: !blank && hit[k] }));
      const found = res.filter((r) => r.ok).length, need = q[2] || q[1].length, ok = found >= need;
      $('#chk').hidden = $('#idk').hidden = true; $('#wt').readOnly = true;
      const model = q[5] || q[1].map((g) => g.split('|')[0]).join(' · ');
      $('#fb').innerHTML = `<div class="cy-expl ${ok ? 'good' : 'bad'}"><b>${ok ? pick(PRAISE) : blank ? 'No problem – read the answer once and say it out loud.' : found ? `Almost – ${found} of ${need} found.` : 'Not yet – compare with the answer below.'}</b></div>
        <div class="cy-model"><p class="cy-label">Correct answer</p><p>${esc(model)}</p></div>
        ${blank || q[1].length < 2 ? '' : `<p class="cy-label">What was in your answer${q[2] && q[2] < q[1].length ? ` (${q[2]} are enough)` : ''}</p><p>${res.map((r) => `<span class="cy-kw${r.ok ? ' ok' : ''}">${r.ok ? '✓' : '–'} ${esc(r.g)}</span>`).join('')}</p>`}
        <div class="cy-row"><button id="next">Next →</button>${ok || blank ? '' : '<button class="ghost" id="mine">My answer was right</button>'}</div>`;
      const fin = (good) => { rate('s' + i, good ? 2 : 0); if (good) W.score++; W.res.push(good); tally(good, 's' + i, good ? 10 : 2, $('#next')); W.i++; wDraw(); };
      $('#next').onclick = () => fin(ok); if ($('#mine')) $('#mine').onclick = () => fin(true); $('#next').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    $('#chk').onclick = () => check(!$('#wt').value.trim()); $('#idk').onclick = () => check(true);
    $('#wt').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!e.repeat && !e.isComposing && !$('#chk').hidden) $('#chk').click(); } };
    if (matchMedia('(hover:hover)').matches) $('#wt').focus({ preventScroll: true });
  }
  // ---- written questions (essay) on the 114 syllabus questions
  function essayList() {
    const best = store.get('essay', {}), box = $('#wBox');
    box.innerHTML = `<div class="cy-card"><p class="cy-q">Written questions from the syllabus</p><p class="cy-hint">Pick a question, write your answer like in the exam (aim for ~10 minutes), then compare with the model answer point by point.</p><div class="cy-row"><button id="esr">🎲 Random question</button><button class="ghost" id="esw">Random from my weakest</button></div></div>` +
      ['Cytology', 'General histology', 'General embryology'].map((s) => `<h3>${s}</h3><div class="cy-olist">${ORAL.filter((o) => secOf(o[0]) === s).map((o) => { const v = best[o[0]]; return `<button class="cy-oq" data-n="${o[0]}"><span class="n">${o[0]}</span><span>${esc(o[1])}</span><span class="cy-score ${v == null ? '' : v >= 70 ? 'ok' : 'low'}">${v == null ? '–' : v + ' %'}</span></button>`; }).join('')}</div>`).join('');
    box.onclick = (e) => {
      if (e.target.id === 'esr') return essay(ORAL[Math.random() * ORAL.length | 0]);
      if (e.target.id === 'esw') { const l = [...ORAL].sort((a, b) => (best[a[0]] ?? -1) - (best[b[0]] ?? -1)).slice(0, 15); return essay(l[Math.random() * l.length | 0]); }
      const b = e.target.closest('.cy-oq'); if (b) essay(QN[+b.dataset.n]);
    };
  }
  function essay(o) {
    const box = $('#wBox'); box.onclick = null; let t0 = Date.now(), tm;
    box.innerHTML = `<div class="cy-card cy-wcard"><div class="cy-meta"><span>Q${o[0]} · ${secOf(o[0])}</span><span id="eclock" class="cy-eclock">10:00</span></div><p class="cy-term cy-small-term">${esc(o[1])}</p>
      <details class="cy-plan"><summary>Need a start? Show the answer plan</summary><p>Definition → structure (LM / EM) → chemical composition → function → examples & clinical relevance.</p></details>
      <textarea id="et" rows="12" placeholder="Write your answer here…" aria-label="Your answer"></textarea><div class="cy-row"><button id="edone">Finish & compare</button><button class="ghost" id="eback">‹ All questions</button></div><div id="efb"></div></div>`;
    tm = setInterval(() => { const c = $('#eclock'); if (!c) return clearInterval(tm); const s = Math.max(0, 600 - ((Date.now() - t0) / 1000 | 0)); c.textContent = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); c.classList.toggle('late', s === 0); }, 500);
    $('#eback').onclick = () => { clearInterval(tm); essayList(); };
    $('#edone').onclick = () => {
      clearInterval(tm); const toks = sig($('#et').value);
      const auto = o[3].map((pt) => { const ws = [...new Set(sig(pt).filter((w) => w.length >= 4 || /\d/.test(w)))]; const hit = ws.filter((w) => wordIn(w, toks)).length; return ws.length ? hit >= Math.min(2, ws.length) && hit / ws.length >= 0.34 : false; });
      $('#edone').hidden = true; $('#et').readOnly = true;
      $('#efb').innerHTML = `${SUM[o[0]] ? `<div class="cy-model"><p class="cy-label">📘 Must-know summary</p><p>${esc(SUM[o[0]])}</p></div>` : ''}<p class="cy-label">Model answer – the points a full answer contains</p><p class="cy-hint">✓ = found in your text automatically. Tick or untick if you wrote it in other words.</p>${o[3].map((pt, j) => `<label class="cy-ck cy-pt${auto[j] ? ' got' : ''}"><input type="checkbox" id="ep${j}"${auto[j] ? ' checked' : ''}><span>${esc(pt)}</span></label>`).join('')}<div class="cy-row"><button id="esave">Save my score</button></div><div id="eres"></div>`;
      $('#efb').onchange = (e) => { const l = e.target.closest('.cy-pt'); if (l) l.classList.toggle('got', e.target.checked); };
      $('#esave').onclick = () => {
        const got = o[3].filter((_, j) => $('#ep' + j).checked).length, pct = Math.round(got / o[3].length * 100), best = store.get('essay', {});
        best[o[0]] = Math.max(best[o[0]] ?? 0, pct); store.set('essay', best); addXP(got * 4, $('#esave')); if (pct >= 70) G.confetti();
        $('#esave').hidden = true;
        $('#eres').innerHTML = `<div class="cy-card cy-c"><div class="cy-big">${pct} %</div><p class="cy-q">${got} of ${o[3].length} points · ${pct >= 85 ? 'excellent written answer' : pct >= 70 ? 'very good' : pct >= 50 ? 'good start – add the missing points' : 'read the model answer, then try again tomorrow'}</p><div class="cy-row"><button id="enext">Next question →</button><button class="ghost" id="elist">All questions</button></div></div>`;
        $('#enext').onclick = () => essay(ORAL[Math.random() * ORAL.length | 0]); $('#elist').onclick = essayList;
        chips($('#wMode'), WMODES(), W.mode, (v) => { W.mode = v; W.cat = 'All'; wStart(); });
      };
    };
  }
  // ---- label & draw: real micrographs with numbered pins; the line drawing only appears as a drawing guide
  // scheme = { id, t, s, svg, vb, p: [[badgeX, badgeY, names, targetX, targetY]], k: 'micro'|'section'|'draw', cap, cr: [[text, url]], dsvg, dp }
  const vbOf = (s) => s.vb || '0 0 400 300';
  const pinsOf = (ps) => ps.map((p, j) => `<g class="cy-pin" data-j="${j}">${p.length > 3 ? `<path class="cy-lead0" d="M${p[0]} ${p[1]}L${p[3]} ${p[4]}"/><path class="cy-lead" d="M${p[0]} ${p[1]}L${p[3]} ${p[4]}"/><circle class="cy-tip" cx="${p[3]}" cy="${p[4]}" r="3"/>` : ''}<circle class="cy-num" cx="${p[0]}" cy="${p[1]}" r="10"/><text x="${p[0]}" y="${p[1] + 4}">${j + 1}</text></g>`).join('');
  const KIND = { micro: '🔬 Real micrograph', section: '🔬 Traced from a real section', draw: '✏️ Drawing' };
  function schemeList() {
    const best = store.get('schemes', {}), box = $('#wBox');
    const card = (s) => { const v = best[s.id]; return `<button class="cy-scard" data-id="${s.id}"><svg viewBox="${vbOf(s)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s.svg.replace(/\/1280px-/g, '/500px-')}</svg><span>${esc(s.t)}</span><small class="cy-kind">${KIND[s.k] || ''}</small><small class="cy-score ${v == null ? '' : v >= 80 ? 'ok' : 'low'}">${v == null ? 'not done' : v + ' %'}</small></button>`; };
    box.innerHTML = `<p class="cy-hint">Learn the structures on real microscope pictures: name every number, then draw the structure from memory as in the exam.</p>` +
      [...new Set(SCHEMES.map((s) => s.s))].map((g) => `<h3>${esc(g)}</h3><div class="cy-sgrid">${SCHEMES.filter((s) => s.s === g).map(card).join('')}</div>`).join('');
    box.onclick = (e) => { const b = e.target.closest('.cy-scard'); if (b) scheme(SCHEMES.find((s) => s.id === b.dataset.id)); };
  }
  function scheme(s, draw) {
    const box = $('#wBox'); box.onclick = null;
    const dp = s.dp || s.p, two = draw && s.dsvg, k = SCHEMES.indexOf(s), nextS = SCHEMES[(k + 1) % SCHEMES.length];
    const credit = s.cr ? `<p class="cy-cred">${s.cr.map((c) => `<a href="${esc(c[1])}" target="_blank" rel="noopener">${esc(c[0])}</a>`).join(' · ')} · cropped, numbers added</p>` : '';
    box.innerHTML = `<div class="cy-card cy-wcard"><div class="cy-meta"><span>${esc(s.s)} · ${KIND[s.k] || ''}</span><span><button class="ghost cy-mini" id="sback">‹ All pictures</button></span></div><p class="cy-term cy-small-term">${esc(s.t)}</p>
      <div class="cy-row cy-tabs2"><button class="${draw ? 'ghost' : ''}" id="slab">Label the numbers</button><button class="${draw ? '' : 'ghost'}" id="sdraw">Draw from memory</button></div>
      ${draw ? `<div class="cy-drawbox" id="dbox"><p class="cy-q">✏️ Draw “${esc(s.t)}” on paper and label at least ${dp.length} structures.</p><p class="cy-hint">When you are done, open the picture and tick what you drew correctly.</p><button id="dshow">Compare my drawing</button></div>` : ''}
      <div class="${two ? 'cy-two' : ''}"${draw ? ' hidden' : ''} id="sbox"><figure class="cy-scheme"><svg viewBox="${vbOf(s)}" role="img" aria-label="${esc(s.t)}">${s.svg}${two ? '' : pinsOf(draw ? dp : s.p)}</svg><button type="button" class="ghost cy-mini cy-big-btn" id="szoom">🔍 Enlarge</button>${s.cap ? `<figcaption>${esc(s.cap)}</figcaption>` : ''}${credit}</figure>${two ? `<figure class="cy-scheme"><svg viewBox="0 0 400 300" role="img" aria-label="Exam drawing">${s.dsvg}${pinsOf(dp)}</svg><figcaption>The simple line drawing you can put on the exam paper.</figcaption></figure>` : ''}</div>
      <p class="cy-hint cy-neterr" id="snet" hidden>The picture could not be loaded – check your internet connection and open it again.</p>
      <div id="sfb">${draw ? '' : `<div class="cy-slist">${s.p.map((p, j) => `<label class="cy-sl"><span class="n">${j + 1}</span><input id="si${j}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="name of structure ${j + 1}"><em id="sa${j}"></em></label>`).join('')}</div><div class="cy-row"><button id="scheck">Check</button><button class="ghost" id="sshow">Show all names</button></div><div id="sres"></div>`}</div></div>`;
    box.querySelectorAll('.cy-scheme image').forEach((im) => im.addEventListener('error', () => { const n = $('#snet'); if (n && box.contains(im)) n.hidden = false; }));
    $('#szoom').onclick = () => { const f = $('#szoom').closest('figure'), on = f.classList.toggle('cy-full'); $('#szoom').textContent = on ? '✕ Close' : '🔍 Enlarge'; };
    $('#sback').onclick = schemeList; $('#slab').onclick = () => scheme(s, false); $('#sdraw').onclick = () => scheme(s, true);
    const save = (pct) => { const b = store.get('schemes', {}); b[s.id] = Math.max(b[s.id] ?? 0, pct); store.set('schemes', b); chips($('#wMode'), WMODES(), W.mode, (v) => { W.mode = v; W.cat = 'All'; wStart(); }); };
    const more = () => { $('#sres').insertAdjacentHTML('beforeend', `<div class="cy-row"><button id="snext">Next picture →</button><button class="ghost" id="sagain">${draw ? 'Label the numbers' : 'Try again'}</button></div>`); $('#snext').onclick = () => { scheme(nextS); root.querySelector('#wMode').scrollIntoView({ block: 'start' }); }; $('#sagain').onclick = () => scheme(s, false); };
    const done = (pct, got) => { addXP(got * 3, $('#sres') || $('#sfb')); if (pct >= 80) G.confetti(); save(pct); };
    if (draw) {
      $('#dshow').onclick = () => {
        $('#sbox').hidden = false; $('#dbox').hidden = true;
        $('#sfb').innerHTML = `<p class="cy-label">Tick what you drew and labelled correctly</p>${dp.map((p, j) => `<label class="cy-ck"><input type="checkbox" id="dc${j}"><span><b>${j + 1}</b> · ${esc(p[2].split('|')[0])}</span></label>`).join('')}<div class="cy-row"><button id="dsave">Save</button></div><div id="sres"></div>`;
        $('#dsave').onclick = () => { const got = dp.filter((_, j) => $('#dc' + j).checked).length, pct = Math.round(got / dp.length * 100); $('#sres').innerHTML = `<div class="cy-expl ${pct >= 80 ? 'good' : 'bad'}"><b>${pct} % – ${got} of ${dp.length} structures</b></div>`; done(pct, got); $('#dsave').hidden = true; more(); };
      };
      return;
    }
    const svg = $('#sbox svg'), groups = s.p.map((p) => p[2]);
    root.querySelectorAll('.cy-sl input').forEach((inp, j) => { inp.onfocus = () => svg.querySelectorAll('.cy-pin').forEach((g) => g.classList.toggle('on', +g.dataset.j === j)); inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (e.repeat) return; const nx = $('#si' + (j + 1)); nx ? nx.focus() : $('#scheck').click(); } }; });
    svg.onclick = (e) => { const g = e.target.closest('.cy-pin'); if (g && !svg.closest('.cy-full')) $('#si' + g.dataset.j).focus(); };
    const mark = (show) => {
      let got = 0;
      s.p.forEach((p, j) => { const inp = $('#si' + j), ok = !show && hitsOf(groups, sig(inp.value))[j]; if (ok) got++; inp.readOnly = true; inp.classList.toggle('ok', ok); inp.classList.toggle('no', !ok && !show); $('#sa' + j).textContent = (ok ? '✓ ' : '→ ') + p[2].split('|')[0]; const g = svg.querySelector(`.cy-pin[data-j="${j}"]`); if (!show) g.classList.add(ok ? 'good' : 'bad'); g.classList.remove('on'); });
      return got;
    };
    $('#scheck').onclick = () => { const got = mark(false), pct = Math.round(got / s.p.length * 100); $('#sres').innerHTML = `<div class="cy-expl ${pct >= 80 ? 'good' : 'bad'}"><b>${pct >= 80 ? pick(PRAISE) : 'Keep going'} – ${got} of ${s.p.length} correct</b><br>The right name stands under every box. Then try “Draw from memory”.</div>`; done(pct, got); $('#scheck').hidden = $('#sshow').hidden = true; more(); tally(pct >= 80, 'sch-' + s.id, 0); };
    $('#sshow').onclick = () => { mark(true); $('#scheck').hidden = $('#sshow').hidden = true; more(); };
  }

  /* ---------- 4. Oral (official questionary: 114 questions, 40 tickets) ---------- */
  const TICKETS = window.TICKETS || [];
  const QN = {}; ORAL.forEach((o) => { QN[o[0]] = o; });
  const secOf = (n) => (n <= 45 ? 'Cytology' : n <= 92 ? 'General histology' : 'General embryology');
  const O = { mode: 'exam', list: [], tno: 0, timer: null, q: '' };
  const SUM = window.SUMMARY || {};
  const oralBest = () => store.get('oral', {});
  function oProgress() {
    const b = oralBest(), done = Object.keys(b).length, good = Object.values(b).filter((v) => v >= 70).length;
    return `<div class="cy-card"><div class="cy-meta"><span><b>${done}</b> of ${ORAL.length} questions practised · <b>${good}</b> answered well (≥70 %)</span><span>Exam: 1 ticket = 6 questions</span></div><div class="cy-prog"><i style="width:${done / ORAL.length * 100}%"></i></div></div>`;
  }
  function oStart() {
    chips($('#oMode'), [['exam', '🎲 Exam draw · 2–3 topics'], ['guide', `📘 Study guide · ${Object.keys(store.get('guide', {})).length}/${ORAL.length}`], ['all', `All ${ORAL.length} questions`], ['weak', 'My weak questions'], ['pick', 'Official tickets 1–40']], O.mode, (v) => { O.mode = v; oStart(); });
    clearInterval(O.timer);
    const box = $('#oBox'); box.onclick = null; box.onchange = null;
    if (O.mode === 'exam' || O.mode === 'ticket') {
      const pickOne = (l) => l[Math.random() * l.length | 0], cy = ORAL.filter((o) => o[0] <= 45), hi = ORAL.filter((o) => o[0] > 45 && o[0] <= 92), em = ORAL.filter((o) => o[0] > 92);
      O.tno = 0; O.exam = true;
      O.list = Math.random() < 0.5 ? [pickOne(Math.random() < 0.5 ? cy : hi), pickOne(em)] : [pickOne(cy), pickOne(hi), pickOne(em)];
      return oTicket();
    }
    O.exam = false;
    if (O.mode === 'guide') return oGuide();
    if (O.mode === 'pick') {
      box.innerHTML = oProgress() + `<div class="cy-card"><p class="cy-q">Choose your ticket</p><div class="cy-bar">${TICKETS.map((_, i) => `<button class="cy-chip" data-t="${i + 1}">№ ${i + 1}</button>`).join('')}</div></div>`;
      box.onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) { O.tno = +b.dataset.t; O.list = TICKETS[O.tno - 1].map((n) => QN[n]); oTicket(); } };
      return;
    }
    const b = oralBest();
    const items = O.mode === 'weak' ? ORAL.filter((o) => (b[o[0]] ?? -1) < 70) : ORAL;
    if (!items.length) { box.innerHTML = oProgress() + `<div class="cy-card"><p class="cy-q">No weak questions – every question you practised was ≥70 %.</p></div>`; return; }
    box.innerHTML = oProgress() + (O.mode === 'weak' ? `<p class="cy-hint">Questions not practised yet or below 70 %. Tap one to practise it, or <button class="ghost" id="o6">practise 6 random weak questions</button></p>` : '') +
      ['Cytology', 'General histology', 'General embryology'].map((s) => { const l = items.filter((o) => secOf(o[0]) === s); return l.length ? `<h3>${s}</h3><div class="cy-olist">${l.map((o) => { const v = b[o[0]]; return `<button class="cy-oq" data-n="${o[0]}"><span class="n">${o[0]}</span><span>${esc(o[1])}</span><span class="cy-score ${v == null ? '' : v >= 70 ? 'ok' : 'low'}">${v == null ? '–' : v + ' %'}</span></button>`; }).join('')}</div>` : ''; }).join('');
    box.onclick = (e) => {
      if (e.target.id === 'o6') { O.tno = 0; O.list = shuf(items).slice(0, 6); return oTicket(); }
      const q = e.target.closest('.cy-oq'); if (q) { O.tno = 0; O.list = [QN[+q.dataset.n]]; oTicket(); }
    };
  }
  function oTicket() {
    const box = $('#oBox'); box.onclick = null;
    const title = O.tno ? `Official ticket № ${O.tno}` : O.exam ? `🎲 Your exam draw · ${O.list.length} topics (like the real oral)` : O.list.length > 1 ? 'Practice set' : 'Practice question';
    box.innerHTML = `<div class="cy-card cy-ticket"><div class="cy-meta"><span>${title} · ${O.list.length} question${O.list.length > 1 ? 's' : ''}</span><span id="clock" class="cy-clock">00:00</span></div>${O.list.map((o, i) => `<p class="cy-q">${i + 1}. ${esc(o[1])} <small>· Q${o[0]} · ${secOf(o[0])}</small></p>`).join('')}<div class="cy-row"><button id="go">Start the timer</button><button class="ghost" id="redraw">${O.tno || O.exam ? '🎲 New draw' : 'Back to the list'}</button></div><p class="cy-small">Prepare, then answer each question out loud (about 3 minutes each) as in front of the examiner. After that, open the checklist and tick only what you really said.</p></div>` +
      O.list.map((o, i) => `<div class="cy-card"><p class="cy-q">${i + 1}. ${esc(o[1])}</p><details><summary>Examiner follow-up questions</summary><ol>${o[2].map((x) => `<li>${esc(x)}</li>`).join('')}</ol></details>${SUM[o[0]] ? `<details class="cy-sum"><summary>📘 Must-know summary (read it if you are stuck)</summary><p>${esc(SUM[o[0]])}</p></details>` : ''}<details class="ck"><summary>Checklist – what a full answer contains</summary>${o[3].map((x, j) => `<label class="cy-ck"><input type="checkbox" id="ck${i}_${j}"><span>${esc(x)}</span></label>`).join('')}<p class="cy-hint" id="sc${i}"></p></details></div>`).join('') + `<div class="cy-row"><button id="grade">Finish &amp; grade</button></div><div id="og"></div>`;
    $('#redraw').onclick = () => { if (O.tno) O.mode = 'pick'; oStart(); };
    $('#go').onclick = () => { clearInterval(O.timer); const t0 = Date.now(); O.timer = setInterval(() => { const s = (Date.now() - t0) / 1000 | 0, c = $('#clock'); if (c) c.textContent = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); else clearInterval(O.timer); }, 500); };
    box.onchange = () => O.list.forEach((o, i) => { const c = o[3].filter((_, j) => $('#ck' + i + '_' + j).checked).length; $('#sc' + i).textContent = `${c} of ${o[3].length} points covered`; });
    $('#grade').onclick = () => {
      clearInterval(O.timer); let tot = 0, got = 0; const best = oralBest();
      O.list.forEach((o, i) => { const c = o[3].filter((_, j) => $('#ck' + i + '_' + j).checked).length; tot += o[3].length; got += c; const pct = Math.round(c / o[3].length * 100); best[o[0]] = Math.max(best[o[0]] ?? 0, pct); });
      store.set('oral', best); addXP(got * 3, $('#grade'));
      const p = got / tot, g = p >= 0.85 ? 'Excellent (6)' : p >= 0.7 ? 'Very good (5)' : p >= 0.55 ? 'Good (4)' : p >= 0.4 ? 'Satisfactory (3)' : 'Poor (2) – review these topics';
      if (O.tno) G.saveBest('cyto-oral', { score: Math.round(p * 100), stars: p >= 0.85 ? 3 : p >= 0.7 ? 2 : p >= 0.55 ? 1 : 0 });
      $('#og').innerHTML = `<div class="cy-card cy-c"><div class="cy-big">${Math.round(p * 100)} %</div><p class="cy-q">${got} of ${tot} points · estimated mark: ${g}</p><p class="cy-hint">The open checklists show what you missed. Your result is saved per question (see “All ${ORAL.length} questions”).</p></div>`;
      root.querySelectorAll('details.ck, details.cy-sum').forEach((d) => { d.open = true; });
    };
  }

  function oGuide() {
    const box = $('#oBox'), G2 = store.get('guide', {}), b = oralBest();
    const secs = ['Cytology', 'General histology', 'General embryology'];
    box.innerHTML = `<div class="cy-card cy-guidehead"><p class="cy-q">📘 Study guide – what every student must know before the final exam</p><p class="cy-hint">One short summary for each of the ${ORAL.length} syllabus questions. Read it, tick “I know this”, then practise it out loud.</p><div class="cy-prog"><i style="width:${Object.keys(G2).length / ORAL.length * 100}%"></i></div><input id="gq" class="cy-search" type="search" placeholder="🔎 Search a topic, e.g. desmosome, placenta, osteon" aria-label="Search topics" value="${esc(O.q)}"></div>` +
      secs.map((s) => `<h3>${s}</h3>${ORAL.filter((o) => secOf(o[0]) === s).map((o) => `<details class="cy-gitem${G2[o[0]] ? ' read' : ''}" data-n="${o[0]}" data-s="${esc(nrm(o[1] + ' ' + (SUM[o[0]] || '')))}"><summary><span class="n">${o[0]}</span><span class="t">${esc(o[1])}</span><span class="cy-score ${G2[o[0]] ? 'ok' : ''}">${G2[o[0]] ? '✓ known' : b[o[0]] != null ? b[o[0]] + ' %' : ''}</span></summary>
        <p class="cy-sumtext">${esc(SUM[o[0]] || '')}</p><details class="cy-kp"><summary>Key points for a full answer (${o[3].length})</summary><ul>${o[3].map((k) => `<li>${esc(k)}</li>`).join('')}</ul></details>
        <div class="cy-row"><button class="${G2[o[0]] ? 'ghost' : ''}" data-act="know">${G2[o[0]] ? '✓ Known – undo' : '✓ I know this'}</button><button class="ghost" data-act="oral">🎤 Practise out loud</button><button class="ghost" data-act="write">📝 Practise in writing</button></div></details>`).join('')}`).join('');
    const filter = () => { const q = nrm($('#gq').value); O.q = $('#gq').value; root.querySelectorAll('.cy-gitem').forEach((d) => { d.hidden = !!q && !q.split(' ').every((w) => d.dataset.s.includes(w)); }); root.querySelectorAll('#oBox h3').forEach((h) => { let n = h.nextElementSibling, any = false; while (n && n.tagName !== 'H3') { if (!n.hidden) any = true; n = n.nextElementSibling; } h.hidden = !any; }); };
    $('#gq').oninput = filter; filter();
    box.onclick = (e) => {
      const btn = e.target.closest('button[data-act]'); if (!btn) return;
      const n = +btn.closest('.cy-gitem').dataset.n, act = btn.dataset.act;
      if (act === 'know') { const g = store.get('guide', {}); if (g[n]) delete g[n]; else { g[n] = 1; addXP(5, btn); } store.set('guide', g); const open = n; oGuide(); const d = root.querySelector(`.cy-gitem[data-n="${open}"]`); if (d) { d.open = true; } chips($('#oMode'), [['exam', '🎲 Exam draw · 2–3 topics'], ['guide', `📘 Study guide · ${Object.keys(store.get('guide', {})).length}/${ORAL.length}`], ['all', `All ${ORAL.length} questions`], ['weak', 'My weak questions'], ['pick', 'Official tickets 1–40']], O.mode, (v) => { O.mode = v; oStart(); }); }
      if (act === 'oral') { O.tno = 0; O.exam = false; O.list = [QN[n]]; oTicket(); scrollTo({ top: root.offsetTop, behavior: 'smooth' }); }
      if (act === 'write') { location.hash = '#written'; W.mode = 'essay'; setTimeout(() => { chips($('#wMode'), WMODES(), W.mode, (v) => { W.mode = v; W.cat = 'All'; wStart(); }); essay(QN[n]); }, 50); }
    };
  }

  /* ---------- routing ---------- */
  const views = { mcq: mcqStart, micro: microStart, written: wStart, oral: oStart }, started = {};
  function route() {
    const h = location.hash.slice(1), v = h in views ? h : 'mcq';
    Object.keys(views).forEach((k) => { $('#v-' + k).hidden = k !== v; });
    root.querySelectorAll('#cyNav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + v));
    if (!started[v]) { started[v] = 1; views[v](); }
  }
  addEventListener('hashchange', route);
  root.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.repeat && e.target.closest('button')) e.preventDefault(); });
  document.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.target.matches('textarea,input,select')) return;
    if (e.key === 'Enter' && e.target.closest('button,a,summary')) return;
    const v = root.querySelector('section:not([hidden])'); if (!v) return;
    const n = +e.key; if (n >= 1 && n <= 5) { const b = v.querySelectorAll('#opts .cy-opt')[n - 1]; b && b.click(); }
    if (e.key === 'Enter') { const b = v.querySelector('#next'); b && b.click(); }
  });
  drawStats();
  tryAuto().then(route);
}
})();
