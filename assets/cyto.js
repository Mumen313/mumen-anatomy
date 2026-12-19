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
  const saved = () => { try { return sessionStorage.getItem('cy_pw') || localStorage.getItem('ma-cyto-pw'); } catch { return null; } };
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
  const $ = (s) => root.querySelector(s);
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
  function drawStats() {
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

  /* ---------- 3. Written ---------- */
  const W = { mode: 'write', cat: 'All', deck: [], i: 0, score: 0 };
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9+µ×]/g, ' ');
  function wStart() {
    chips($('#wMode'), [['write', 'Write the definition'], ['pick', 'Which term is defined?'], ['again', 'Repeat weak terms']], W.mode, (v) => { W.mode = v; wStart(); });
    const cats = ['All', ...new Set(DEFS.map((d) => d[3]))]; topicSel($('#wCat'), cats, W.cat, (v) => { W.cat = v; wStart(); });
    const weak = store.get('weak', []);
    W.deck = shuf(DEFS.map((d, i) => ({ i, d })).filter((x) => (W.mode === 'again' ? weak.includes(x.i) : true) && (W.cat === 'All' || x.d[3] === W.cat))); W.i = 0; W.score = 0; wDraw();
  }
  function wDraw() {
    const box = $('#wBox');
    if (!W.deck.length) { box.innerHTML = `<div class="cy-card"><p class="cy-q">${W.mode === 'again' ? 'No weak terms saved yet. Rate yourself in “Write the definition” first.' : 'Nothing here.'}</p></div>`; return; }
    if (W.i >= W.deck.length) { box.innerHTML = `<div class="cy-card cy-c"><div class="cy-big">${W.score} / ${W.deck.length}</div><p class="cy-q">Round finished.</p><div class="cy-row"><button id="wag">New round</button></div></div>`; $('#wag').onclick = wStart; return; }
    const { i, d } = W.deck[W.i];
    const head = `<div class="cy-prog"><i style="width:${W.i / W.deck.length * 100}%"></i></div><div class="cy-meta"><span>${W.i + 1} of ${W.deck.length} · ${esc(d[3])}</span><span>Score ${W.score}</span></div>`;
    if (W.mode === 'pick') {
      const others = [...shuf(DEFS.filter((x, k) => k !== i && x[3] === d[3])), ...shuf(DEFS.filter((_, k) => k !== i))].filter((x, k, a) => a.indexOf(x) === k).slice(0, 3);
      const opts = shuf([d, ...others]);
      box.innerHTML = head + `<div class="cy-card"><p class="cy-q">${esc(d[1])}</p><div id="opts">${opts.map((o, n) => `<button class="cy-opt" data-ok="${o === d ? 1 : 0}"><span class="k">${n + 1}</span><span>${esc(o[0])}</span></button>`).join('')}</div><div id="fb"></div></div>`;
      $('#opts').onclick = (e) => { const b = e.target.closest('.cy-opt'); if (!b || $('#fb').innerHTML) return; const ok = b.dataset.ok === '1'; root.querySelectorAll('#opts .cy-opt').forEach((x) => { if (x.dataset.ok === '1') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); }); if (ok) W.score++; tally(ok, 'd' + i, ok ? 8 : 2, b); $('#fb').innerHTML = `<div class="cy-row"><button id="next">Next →</button></div>`; $('#next').onclick = () => { W.i++; wDraw(); }; $('#next').focus(); };
      return;
    }
    box.innerHTML = head + `<div class="cy-card"><p class="cy-q">Define: <span class="cy-acc">${esc(d[0])}</span></p><textarea id="wt" rows="5" placeholder="Write your definition as in the written exam…" aria-label="Your definition"></textarea><div class="cy-row"><button id="chk">Check</button><button class="ghost" id="skip">Show answer</button></div><div id="fb"></div></div>`;
    const check = () => {
      const t = norm($('#wt').value), hits = d[2].map((k) => ({ k, ok: norm(k).trim().split(/\s+/).every((w) => t.includes(w.length > 5 ? w.slice(0, 5) : w)) }));
      const n = hits.filter((h) => h.ok).length;
      $('#fb').innerHTML = `<div class="cy-expl"><b>Model answer:</b> ${esc(d[1])}<p><b>Key words: ${n}/${hits.length}</b> ${hits.map((h) => `<span class="cy-kw${h.ok ? ' ok' : ''}">${h.ok ? '✓ ' : ''}${esc(h.k)}</span>`).join('')}</p></div><p class="cy-hint">How was your definition?</p><div class="cy-row" id="rate"><button data-r="2">Complete</button><button class="ghost" data-r="1">Partly</button><button class="ghost" data-r="0">Didn't know</button></div>`;
      $('#rate').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const r = +b.dataset.r, weak = new Set(store.get('weak', [])); r === 2 ? weak.delete(i) : weak.add(i); store.set('weak', [...weak]); const kn = new Set(store.get('known', [])); r === 2 ? kn.add(i) : kn.delete(i); store.set('known', [...kn]); if (r === 2) W.score++; tally(r === 2, 'd' + i, r === 2 ? 15 : r === 1 ? 6 : 2, b); W.i++; wDraw(); };
    };
    $('#chk').onclick = check; $('#skip').onclick = check;
  }

  /* ---------- 4. Oral (official questionary: 114 questions, 40 tickets) ---------- */
  const TICKETS = window.TICKETS || [];
  const QN = {}; ORAL.forEach((o) => { QN[o[0]] = o; });
  const secOf = (n) => (n <= 45 ? 'Cytology' : n <= 92 ? 'General histology' : 'General embryology');
  const O = { mode: 'ticket', list: [], tno: 0, timer: null };
  const oralBest = () => store.get('oral', {});
  function oProgress() {
    const b = oralBest(), done = Object.keys(b).length, good = Object.values(b).filter((v) => v >= 70).length;
    return `<div class="cy-card"><div class="cy-meta"><span><b>${done}</b> of ${ORAL.length} questions practised · <b>${good}</b> answered well (≥70 %)</span><span>Exam: 1 ticket = 6 questions</span></div><div class="cy-prog"><i style="width:${done / ORAL.length * 100}%"></i></div></div>`;
  }
  function oStart() {
    chips($('#oMode'), [['ticket', 'Draw an exam ticket'], ['pick', 'Choose ticket 1–40'], ['all', `All ${ORAL.length} questions`], ['weak', 'My weak questions']], O.mode, (v) => { O.mode = v; oStart(); });
    clearInterval(O.timer);
    const box = $('#oBox'); box.onclick = null; box.onchange = null;
    if (O.mode === 'ticket') { O.tno = 1 + (Math.random() * TICKETS.length | 0); O.list = TICKETS[O.tno - 1].map((n) => QN[n]); return oTicket(); }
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
    const title = O.tno ? `Ticket № ${O.tno}` : O.list.length > 1 ? 'Practice set' : 'Practice question';
    box.innerHTML = `<div class="cy-card cy-ticket"><div class="cy-meta"><span>${title} · ${O.list.length} question${O.list.length > 1 ? 's' : ''}</span><span id="clock" class="cy-clock">00:00</span></div>${O.list.map((o, i) => `<p class="cy-q">${i + 1}. ${esc(o[1])} <small>· Q${o[0]} · ${secOf(o[0])}</small></p>`).join('')}<div class="cy-row"><button id="go">Start the timer</button><button class="ghost" id="redraw">${O.tno ? 'New ticket' : 'Back to the list'}</button></div><p class="cy-small">Prepare, then answer each question out loud (about 3 minutes each) as in front of the examiner. After that, open the checklist and tick only what you really said.</p></div>` +
      O.list.map((o, i) => `<div class="cy-card"><p class="cy-q">${i + 1}. ${esc(o[1])}</p><details><summary>Examiner follow-up questions</summary><ol>${o[2].map((x) => `<li>${esc(x)}</li>`).join('')}</ol></details><details class="ck"><summary>Checklist – what a full answer contains</summary>${o[3].map((x, j) => `<label class="cy-ck"><input type="checkbox" id="ck${i}_${j}"><span>${esc(x)}</span></label>`).join('')}<p class="cy-hint" id="sc${i}"></p></details></div>`).join('') + `<div class="cy-row"><button id="grade">Finish &amp; grade</button></div><div id="og"></div>`;
    $('#redraw').onclick = () => { if (!O.tno) O.mode = O.mode === 'ticket' || O.mode === 'pick' ? 'all' : O.mode; oStart(); };
    $('#go').onclick = () => { clearInterval(O.timer); const t0 = Date.now(); O.timer = setInterval(() => { const s = (Date.now() - t0) / 1000 | 0, c = $('#clock'); if (c) c.textContent = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); else clearInterval(O.timer); }, 500); };
    box.onchange = () => O.list.forEach((o, i) => { const c = o[3].filter((_, j) => $('#ck' + i + '_' + j).checked).length; $('#sc' + i).textContent = `${c} of ${o[3].length} points covered`; });
    $('#grade').onclick = () => {
      clearInterval(O.timer); let tot = 0, got = 0; const best = oralBest();
      O.list.forEach((o, i) => { const c = o[3].filter((_, j) => $('#ck' + i + '_' + j).checked).length; tot += o[3].length; got += c; const pct = Math.round(c / o[3].length * 100); best[o[0]] = Math.max(best[o[0]] ?? 0, pct); });
      store.set('oral', best); addXP(got * 3, $('#grade'));
      const p = got / tot, g = p >= 0.85 ? 'Excellent (6)' : p >= 0.7 ? 'Very good (5)' : p >= 0.55 ? 'Good (4)' : p >= 0.4 ? 'Satisfactory (3)' : 'Poor (2) – review these topics';
      if (O.tno) G.saveBest('cyto-oral', { score: Math.round(p * 100), stars: p >= 0.85 ? 3 : p >= 0.7 ? 2 : p >= 0.55 ? 1 : 0 });
      $('#og').innerHTML = `<div class="cy-card cy-c"><div class="cy-big">${Math.round(p * 100)} %</div><p class="cy-q">${got} of ${tot} points · estimated mark: ${g}</p><p class="cy-hint">The open checklists show what you missed. Your result is saved per question (see “All ${ORAL.length} questions”).</p></div>`;
      root.querySelectorAll('details.ck').forEach((d) => { d.open = true; });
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
  document.addEventListener('keydown', (e) => {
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
