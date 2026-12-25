// Mumen Anatomy – Histology atlas (splanchnology microscopy).
// Explore: tap labels on the original slides to learn each structure.
// Quiz: labels are hidden – name them, or find them. Progress stays on this device.
(function () {
  const ROOT = document.getElementById('histo');
  if (!ROOT) return;
  const BASE = ROOT.dataset.base || '/';
  const G = window.MAGame || { sfx: { good() {}, bad() {}, win() {}, key() {} }, confetti() {} };
  const KEY = 'ma-histo';
  let D, GL, IDX = {};
  let st = load();
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { seen: {}, best: {} }; } catch { return { seen: {}, best: {} }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} maReport(true); }
  function maReport(active) {
    if (!window.MAReport || !D || !D.ch) return;
    const sc = (c) => { const p = chProgress(c); return 0.5 * (p.total ? p.seen / p.total : 0) + 0.5 * (p.maxStars ? p.stars / p.maxStars : 0); };
    const all = D.ch.flatMap((c) => c.sp.flatMap((s) => s.sl));
    window.MAReport('histology', { name: 'Splanchnohistology', href: 'histology/', subject: 'histology', year: 2,
      total: all.length, done: all.filter((x) => st.seen[x.p]).length, mastered: D.ch.reduce((a, c) => a + chProgress(c).stars, 0) / 3 | 0, due: 0,
      score: D.ch.reduce((a, c) => a + sc(c), 0) / (D.ch.length || 1),
      areas: D.ch.map((c) => ({ name: 'Splanchnohistology · ' + (c.t || c.title || c.name || c.id), score: sc(c), n: c.sp.length, href: 'histology/' })) }, active);
  }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const img = (p) => `${BASE}histology/img/s${String(p).padStart(3, '0')}.webp`;
  const nameOf = (h) => (h.g && GL[h.g] ? GL[h.g].n : h.t);
  const named = (sl) => { const seen = new Set(); return sl.hs.filter((h) => { const k = nameOf(h); if (!h.g || seen.has(k)) return false; seen.add(k); return true; }); };
  const praise = ['Alhamdulillah!', 'SubhanAllah, correct!', 'Excellent!', 'MashaAllah!'];

  fetch(`${BASE}histology/data.json`).then((r) => r.json()).then((d) => {
    D = d; GL = d.gl;
    d.ch.forEach((c) => c.sp.forEach((s) => { IDX[c.id + '/' + s.id] = { c, s }; }));
    window.addEventListener('hashchange', route);
    document.addEventListener('keydown', onKey);
    route();
  }).catch(() => { ROOT.innerHTML = '<p class="mute">Could not load the histology atlas. Please reload the page.</p>'; });

  // ---------- routing ----------
  function route() {
    document.body.classList.toggle('hx-deep', location.hash.length > 1);
    const h = decodeURIComponent(location.hash.slice(1)).split('/');
    if (h[0] === 'c' && D.ch.find((c) => c.id === h[1])) return chapter(D.ch.find((c) => c.id === h[1]));
    if (h[0] === 's' && IDX[h[1] + '/' + h[2]]) return viewer(IDX[h[1] + '/' + h[2]], +h[3] || 0, h[4] === 'quiz');
    if (h[0] === 'q' && D.ch.find((c) => c.id === h[1])) return bigQuiz(D.ch.find((c) => c.id === h[1]));
    home();
    maReport(false);
  }
  function top() { const r = ROOT.getBoundingClientRect(); if (r.top < 0) window.scrollTo({ top: window.scrollY + r.top - 12 }); }
  function chProgress(c) {
    const sl = c.sp.flatMap((s) => s.sl); const seen = sl.filter((x) => st.seen[x.p]).length;
    const qs = c.sp.filter((s) => s.sl.some((x) => named(x).length >= 2));
    const stars = qs.reduce((a, s) => a + starsOf(c.id + '/' + s.id), 0);
    return { seen, total: sl.length, stars, maxStars: qs.length * 3 };
  }
  function starsOf(k) { const b = st.best[k] || 0; return b >= 95 ? 3 : b >= 75 ? 2 : b >= 50 ? 1 : 0; }
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

  // ---------- home ----------
  function home() {
    const all = D.ch.flatMap((c) => c.sp.flatMap((s) => s.sl));
    const seen = all.filter((x) => st.seen[x.p]).length;
    ROOT.innerHTML = `
<div class="hx-overall"><div class="hx-bar"><i style="width:${Math.round(seen / all.length * 100)}%"></i></div><span>${seen} of ${all.length} slides studied</span></div>
<div class="hx-how"><b>How to learn with this atlas</b><ol>
<li><b>Read the chapter story</b> – a short explanation of the organ system, so you know <i>why</i> the tissue looks the way it does.</li>
<li><b>Explore each specimen</b> – tap every marked label on the original slide. You get the name, what it is, and how you spot it under the microscope.</li>
<li><b>Quiz yourself</b> – the labels disappear and you name them. Three stars on every specimen means you are ready for the practical.</li></ol></div>
<div class="hx-chapters">${D.ch.map((c) => { const p = chProgress(c); const first = c.sp.flatMap((s) => s.sl).find((x) => x.hs.length >= 3) || c.sp[0].sl[0]; return `
<a class="hx-ch" href="#c/${c.id}"><span class="hx-thumb" style="background-image:url('${img(first.p)}')"></span>
<span class="hx-chb"><span class="hx-chi">${c.i}</span><b>${esc(c.t)}</b><span class="mute">${c.sp.length} specimens · ${p.total} slides</span>
<span class="hx-bar sm"><i style="width:${Math.round(p.seen / p.total * 100)}%"></i></span><span class="hx-stars">${p.stars}/${p.maxStars} ★</span></span></a>`; }).join('')}</div>`;
  }

  // ---------- chapter ----------
  function chapter(c) {
    const p = chProgress(c);
    ROOT.innerHTML = `
<nav class="hx-crumbs"><a href="#">Splanchnohistology</a> › ${esc(c.t)}</nav>
<div class="hx-intro"><span class="hx-chi big">${c.i}</span><div><h2>${esc(c.t)}</h2><p>${esc(c.intro)}</p>
<p class="mute">${p.seen}/${p.total} slides studied · ${p.stars}/${p.maxStars} ★ · <a href="#q/${c.id}">🎯 Chapter quiz – 12 mixed questions</a></p></div></div>
<div class="hx-specs">${c.sp.map((s, i) => { const k = c.id + '/' + s.id; const lab = s.sl.reduce((a, x) => a + named(x).length, 0); const th = s.sl.find((x) => x.hs.length >= 2) || s.sl[0]; const qz = s.sl.some((x) => named(x).length >= 2); return `
<div class="hx-spec"><a class="hx-sthumb" href="#s/${k}/0" style="background-image:url('${img(th.p)}')"></a>
<div><span class="eyebrow">Specimen ${i + 1}</span><h3><a href="#s/${k}/0">${esc(s.t)}</a></h3>
<p>${esc(s.rec)}</p>
<p class="hx-meta">${s.sl.length} slide${s.sl.length > 1 ? 's' : ''} · ${lab} labelled structures ${qz ? `· <span class="hx-stars">${starStr(starsOf(k))}</span>` : ''}</p>
<p class="btns"><a class="btn" href="#s/${k}/0">🔍 Explore</a>${qz ? ` <a class="btn ghost" href="#s/${k}/${s.sl.findIndex((x) => named(x).length >= 2)}/quiz">🎯 Quiz me</a>` : ''}</p></div></div>`; }).join('')}</div>
<p class="btns"><a class="btn" href="#q/${c.id}">🎯 Chapter quiz</a> <a class="btn ghost" href="#">‹ All chapters</a></p>`;
    top();
  }

  // ---------- viewer ----------
  let V = null;
  function viewer(e, i, quiz) {
    const { c, s } = e; i = Math.max(0, Math.min(i, s.sl.length - 1)); const sl = s.sl[i];
    st.seen[sl.p] = 1; save();
    const canQuiz = named(sl).length >= 2;
    if (quiz && !canQuiz) quiz = false;
    V = { c, s, i, sl, quiz, sel: null, q: null };
    const k = c.id + '/' + s.id;
    const allSp = c.sp; const si = allSp.indexOf(s);
    const nextSp = allSp[si + 1];
    ROOT.innerHTML = `
<nav class="hx-crumbs"><a href="#">Splanchnohistology</a> › <a href="#c/${c.id}">${esc(c.t)}</a> › ${esc(s.t)}</nav>
<div class="hx-vhead"><h2>${esc(s.t)}</h2>
<div class="hx-mode" role="tablist"><a role="tab" aria-selected="${!quiz}" href="#s/${k}/${i}">🔍 Explore</a><a role="tab" aria-selected="${quiz}" ${canQuiz ? `href="#s/${k}/${i}/quiz"` : 'aria-disabled="true" title="Too few labels on this slide for a quiz"'}>🎯 Quiz</a></div></div>
<div class="hx-dots">${s.sl.map((x, j) => `<a href="#s/${k}/${j}${quiz && named(x).length >= 2 ? '/quiz' : ''}" class="${j === i ? 'on' : ''} ${st.seen[x.p] ? 'seen' : ''}" aria-label="Slide ${j + 1}"></a>`).join('')}<span class="mute">Slide ${i + 1} of ${s.sl.length}</span></div>
<div class="hx-view">
  <div class="hx-left">
    <div class="hx-tools"><button class="btn ghost sm" id="hxZoom" aria-pressed="false">⤢ Enlarge slide</button><span class="mute">${sl.hs.length ? sl.hs.length + ' clickable labels' : ''}</span></div>
    <div class="hx-scroll"><div class="hx-stage ${quiz ? 'quiz' : ''}" style="aspect-ratio:${sl.w}/${sl.h}">
      <img src="${img(sl.p)}" alt="${esc(s.t)} – histology slide" width="${sl.w}" height="${sl.h}">
      <div class="hx-layer">${quiz ? sl.lm.map((m) => box(m, 'hx-lmask')).join('') : ''}${sl.hs.map((h, j) => marker(h, j)).join('')}</div>
    </div></div>
    <p class="hx-cap">${!quiz && sl.cap.length >= 20 ? esc(sl.cap) : ''}${sl.st ? ` <span class="hx-stain">${esc(sl.st)}</span>` : ''}</p>
    <div class="btns hx-nav">${i > 0 ? `<a class="btn ghost" href="#s/${k}/${i - 1}${quiz ? '/quiz' : ''}">‹ Previous slide</a>` : ''}${i < s.sl.length - 1 ? `<a class="btn" href="#s/${k}/${i + 1}${quiz && named(s.sl[i + 1]).length >= 2 ? '/quiz' : ''}">Next slide ›</a>` : nextSp ? `<a class="btn" href="#s/${c.id}/${nextSp.id}/0">Next specimen: ${esc(nextSp.t)} ›</a>` : `<a class="btn" href="#q/${c.id}">🎯 Chapter quiz ›</a>`}</div>
  </div>
  <aside class="hx-panel" id="hxPanel"></aside>
</div>`;
    const zb = document.getElementById('hxZoom');
    zb.addEventListener('click', () => { const on = ROOT.querySelector('.hx-scroll').classList.toggle('zoom'); zb.setAttribute('aria-pressed', on); zb.textContent = on ? '⤡ Normal size' : '⤢ Enlarge slide'; });
    ROOT.querySelectorAll('.hx-mk').forEach((b) => b.addEventListener('click', () => (V.quiz ? quizTap(+b.dataset.j) : pick(+b.dataset.j))));
    if (quiz) startSlideQuiz(); else panelSpec();
    top();
  }
  function box(m, cls) { const [a, b, c, d] = m; return `<span class="${cls}" style="left:${a * 100}%;top:${b * 100}%;width:${(c - a) * 100}%;height:${(d - b) * 100}%"></span>`; }
  function marker(h, j) {
    const known = !!h.g;
    if (h.m) { const [a, b, c, d] = h.m; return `<button class="hx-mk box ${known ? '' : 'plain'}" data-j="${j}" style="left:${a * 100}%;top:${b * 100}%;width:${Math.max(c - a, 0.03) * 100}%;height:${Math.max(d - b, 0.03) * 100}%" aria-label="${esc(nameOf(h))}"><span class="q">?</span></button>`; }
    return `<button class="hx-mk dot ${known ? '' : 'plain'}" data-j="${j}" style="left:${h.x * 100}%;top:${h.y * 100}%" aria-label="${esc(nameOf(h))}"><span class="q">?</span></button>`;
  }
  function chipList(sl) { return sl.ch.filter((g) => GL[g]).map((g) => `<button class="hx-chip" data-g="${g}">${esc(GL[g].n)}</button>`).join(''); }
  function bindChips(el) { el.querySelectorAll('.hx-chip').forEach((b) => b.addEventListener('click', () => info(b.dataset.g, null))); }
  function panelSpec() {
    const P = document.getElementById('hxPanel'); const { s, sl } = V;
    P.innerHTML = `<div class="hx-card spec"><span class="eyebrow">How to recognise it</span><h3>${esc(s.t)}</h3><p>${esc(s.rec)}</p></div>
${sl.hs.length ? `<p class="hx-tip">👆 Tap a <b>yellow frame or ring</b> on the slide to learn that structure.</p>` : `<p class="hx-tip">This slide has no clickable labels – use the structure list below while you look at it.</p>`}
${sl.ch.length ? `<div class="hx-card"><span class="eyebrow">Structures on this slide</span><div class="hx-chips">${chipList(sl)}</div></div>` : ''}`;
    bindChips(P);
  }
  function pick(j) {
    const h = V.sl.hs[j];
    ROOT.querySelectorAll('.hx-mk').forEach((b) => b.classList.toggle('on', +b.dataset.j === j));
    G.sfx.key && G.sfx.key();
    info(h.g, h);
  }
  function info(g, h) {
    const P = document.getElementById('hxPanel'); const e = g && GL[g];
    const label = h ? (h.n ? `${h.n}. ${h.t}` : h.t) : '';
    P.innerHTML = `<div class="hx-card info"><span class="eyebrow">${h ? 'Label on the slide: ' + esc(label) : 'Structure'}</span>
<h3>${esc(e ? e.n : label)}</h3>${e ? `<p>${esc(e.x)}</p><p class="hx-spot"><b>🔬 How you spot it:</b> ${esc(e.s)}</p>` : `<p class="mute">This is the label as written on the slide. Look at where its line points and compare with the specimen description.</p>`}</div>
<button class="btn ghost sm" id="hxBack">‹ Back to the specimen</button>
${V.sl.ch.length ? `<div class="hx-card"><span class="eyebrow">Structures on this slide</span><div class="hx-chips">${chipList(V.sl)}</div></div>` : ''}`;
    P.querySelector('#hxBack').addEventListener('click', () => { ROOT.querySelectorAll('.hx-mk.on').forEach((b) => b.classList.remove('on')); panelSpec(); });
    bindChips(P);
    if (window.innerWidth < 860) P.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ---------- slide quiz ----------
  function startSlideQuiz() {
    const items = shuffle(named(V.sl).map((h) => V.sl.hs.indexOf(h)));
    V.q = { items, k: 0, ok: 0, done: new Set() };
    ROOT.querySelectorAll('.hx-mk').forEach((b) => { if (!V.sl.hs[+b.dataset.j].g) b.classList.add('off'); });
    askSlide();
  }
  function distractors(right, pool) {
    const names = [...new Set(pool.filter((n) => n !== right))];
    let extra = shuffle(Object.values(GL).map((g) => g.n).filter((n) => n !== right && !names.includes(n)));
    return shuffle([right, ...shuffle(names).slice(0, 3), ...extra].slice(0, 4));
  }
  function askSlide() {
    const Q = V.q; const P = document.getElementById('hxPanel');
    if (Q.k >= Q.items.length) return finishSlide();
    const j = Q.items[Q.k]; const h = V.sl.hs[j]; const right = nameOf(h);
    const findMode = Q.k % 2 === 1;
    ROOT.querySelectorAll('.hx-mk').forEach((b) => b.classList.toggle('on', !findMode && +b.dataset.j === j));
    const chPool = V.c.sp.flatMap((s) => s.sl.flatMap((x) => named(x).map(nameOf)));
    const sp = V.sl.hs.filter((x) => x.g).map(nameOf);
    Q.cur = { j, right, findMode };
    P.innerHTML = `<div class="hx-card quiz"><span class="eyebrow">Question ${Q.k + 1} of ${Q.items.length} · ${Q.ok} correct</span>
${findMode ? `<h3>Find: ${esc(right)}</h3><p class="mute">Tap the hidden label on the slide that shows this structure.</p>` : `<h3>What is the highlighted label?</h3><div class="hx-opts">${distractors(right, sp.concat(chPool)).map((o) => `<button class="hx-opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`}
<div id="hxFb"></div></div>`;
    P.querySelectorAll('.hx-opt').forEach((b) => b.addEventListener('click', () => answer(b.dataset.o === right, b)));
  }
  function quizTap(j) {
    const Q = V.q; if (!Q || !Q.cur || !Q.cur.findMode || Q.cur.answered) return;
    const h = V.sl.hs[j]; if (!h.g) return;
    answer(nameOf(h) === Q.cur.right, null, j);
  }
  function answer(ok, btn, tapped) {
    const Q = V.q; if (Q.cur.answered) return; Q.cur.answered = true;
    const h = V.sl.hs[Q.cur.j]; const e = GL[h.g];
    if (ok) { Q.ok++; G.sfx.good(); } else G.sfx.bad();
    if (btn) { btn.classList.add(ok ? 'right' : 'wrong'); if (!ok) document.querySelectorAll('.hx-opt').forEach((b) => { if (b.dataset.o === Q.cur.right) b.classList.add('right'); }); }
    const mk = ROOT.querySelector(`.hx-mk[data-j="${Q.cur.j}"]`); mk.classList.add('revealed', ok ? 'good' : 'badc'); mk.classList.add('on');
    if (tapped != null && !ok) { const t = ROOT.querySelector(`.hx-mk[data-j="${tapped}"]`); t.classList.add('shake'); setTimeout(() => t.classList.remove('shake'), 500); }
    document.getElementById('hxFb').innerHTML = `<p class="hx-fb ${ok ? 'ok' : 'no'}">${ok ? praise[Math.floor(Math.random() * praise.length)] : 'Astaghfirullah – not this one.'} It is <b>${esc(Q.cur.right)}</b>${h.n ? ` (label ${h.n})` : ''}.</p>
${e ? `<p class="hx-spot"><b>🔬 How you spot it:</b> ${esc(e.s)}</p>` : ''}<button class="btn" id="hxNext">${Q.k + 1 < Q.items.length ? 'Next question ›' : 'See result ›'}</button>`;
    document.getElementById('hxNext').addEventListener('click', () => { Q.k++; askSlide(); });
    document.getElementById('hxNext').focus({ preventScroll: true });
  }
  function finishSlide() {
    const { c, s, i, q } = V; const k = c.id + '/' + s.id;
    const pct = Math.round(q.ok / q.items.length * 100);
    // specimen score = average of its quiz slides' latest scores
    st.sq = st.sq || {}; st.sq[s.sl[i].p] = pct;
    const qs = s.sl.filter((x) => named(x).length >= 2); const done = qs.filter((x) => st.sq[x.p] != null);
    const avg = Math.round(done.reduce((a, x) => a + st.sq[x.p], 0) / qs.length);
    st.best[k] = Math.max(st.best[k] || 0, avg); save();
    if (pct === 100) { G.sfx.win(); G.confetti && G.confetti(); }
    ROOT.querySelectorAll('.hx-mk').forEach((b) => b.classList.add('revealed'));
    ROOT.querySelector('.hx-stage').classList.remove('quiz');
    const nextQ = s.sl.findIndex((x, j) => j > i && named(x).length >= 2);
    const nextSp = c.sp.slice(c.sp.indexOf(s) + 1).find((x) => x.sl.some((y) => named(y).length >= 2));
    document.getElementById('hxPanel').innerHTML = `<div class="hx-card quiz"><span class="eyebrow">Slide result</span><h3>${q.ok} of ${q.items.length} correct (${pct}%)</h3>
<p>Specimen progress: <span class="hx-stars big">${starStr(starsOf(k))}</span>${done.length < qs.length ? ` – ${qs.length - done.length} more quiz slide${qs.length - done.length > 1 ? 's' : ''} in this specimen` : ''}.</p>
<p class="mute">${pct === 100 ? 'Perfect – you know this slide. MashaAllah!' : 'The labels are now visible again – tap the ones you missed and read why they look like that, then try again.'}</p>
<p class="btns"><a class="btn ghost" href="#s/${k}/${i}">🔍 Explore this slide</a> <button class="btn ghost" id="hxRetry">↻ Again</button>
${nextQ > 0 ? `<a class="btn" href="#s/${k}/${nextQ}/quiz">Next quiz slide ›</a>` : nextSp ? `<a class="btn" href="#s/${c.id}/${nextSp.id}/${nextSp.sl.findIndex((y) => named(y).length >= 2)}/quiz">Next specimen ›</a>` : `<a class="btn" href="#q/${c.id}">🎯 Chapter quiz ›</a>`}</p></div>`;
    document.getElementById('hxRetry').addEventListener('click', () => viewer({ c, s }, i, true));
  }

  // ---------- chapter quiz (mixed slides) ----------
  function bigQuiz(c) {
    const pool = [];
    c.sp.forEach((s) => s.sl.forEach((sl) => { const n = named(sl); if (n.length >= 2) n.forEach((h) => pool.push({ s, sl, h })); }));
    const qs = shuffle(pool).slice(0, 12);
    const specNames = c.sp.map((s) => s.t);
    let k = 0, ok = 0;
    const ask = () => {
      if (k >= qs.length) {
        const pct = Math.round(ok / qs.length * 100); st.best['ch:' + c.id] = Math.max(st.best['ch:' + c.id] || 0, pct); save();
        if (pct >= 80) { G.sfx.win(); G.confetti && G.confetti(); }
        ROOT.innerHTML = `<nav class="hx-crumbs"><a href="#">Splanchnohistology</a> › <a href="#c/${c.id}">${esc(c.t)}</a> › Chapter quiz</nav>
<div class="hx-card quiz center"><h2>${ok} / ${qs.length}</h2><p>${pct >= 80 ? 'Alhamdulillah – you are ready for this part of the practical.' : 'Go back to the specimens you mixed up, explore their slides once more and try again.'}</p>
<p class="mute">Best: ${st.best['ch:' + c.id]}%</p><p class="btns"><a class="btn" href="#q/${c.id}" onclick="setTimeout(()=>dispatchEvent(new HashChangeEvent('hashchange')),0)">↻ New round</a> <a class="btn ghost" href="#c/${c.id}">‹ Chapter</a></p></div>`;
        return;
      }
      const { s, sl, h } = qs[k]; const right = nameOf(h); const type = k % 3 === 2 ? 'spec' : 'label';
      const j = sl.hs.indexOf(h);
      const opts = type === 'spec' ? shuffle([s.t, ...shuffle(specNames.filter((n) => n !== s.t)).slice(0, 3)]) : distractors(right, named(sl).map(nameOf).concat(c.sp.flatMap((x) => x.sl.flatMap((y) => named(y).map(nameOf)))));
      const ans = type === 'spec' ? s.t : right;
      ROOT.innerHTML = `<nav class="hx-crumbs"><a href="#">Splanchnohistology</a> › <a href="#c/${c.id}">${esc(c.t)}</a> › Chapter quiz</nav>
<div class="hx-qhead"><b>Question ${k + 1} / ${qs.length}</b><span class="hx-bar sm"><i style="width:${k / qs.length * 100}%"></i></span><span>${ok} ✓</span></div>
<div class="hx-view"><div class="hx-left"><div class="hx-stage quiz" style="aspect-ratio:${sl.w}/${sl.h}"><img src="${img(sl.p)}" alt="Histology slide" width="${sl.w}" height="${sl.h}">
<div class="hx-layer">${sl.lm.map((m) => box(m, 'hx-lmask')).join('')}${sl.hs.map((x, i) => marker(x, i)).join('')}</div></div></div>
<aside class="hx-panel"><div class="hx-card quiz"><h3>${type === 'spec' ? 'Which specimen is this?' : 'What is the highlighted label?'}</h3><div class="hx-opts">${opts.map((o) => `<button class="hx-opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div id="hxFb"></div></div></aside></div>`;
      ROOT.querySelectorAll('.hx-mk').forEach((b) => { b.disabled = true; if (type === 'label' && +b.dataset.j === j) b.classList.add('on'); });
      if (type === 'spec') ROOT.querySelector('.hx-cap')?.remove();
      ROOT.querySelectorAll('.hx-opt').forEach((b) => b.addEventListener('click', () => {
        if (ROOT.querySelector('.hx-opt.right')) return;
        const good = b.dataset.o === ans; if (good) { ok++; G.sfx.good(); } else G.sfx.bad();
        b.classList.add(good ? 'right' : 'wrong'); ROOT.querySelectorAll('.hx-opt').forEach((x) => { if (x.dataset.o === ans) x.classList.add('right'); });
        const e = GL[h.g];
        ROOT.querySelector('#hxFb').innerHTML = `<p class="hx-fb ${good ? 'ok' : 'no'}">${good ? praise[k % praise.length] : 'Astaghfirullah – it is <b>' + esc(ans) + '</b>.'}</p>
${type === 'spec' ? `<p class="hx-spot"><b>🔬 Recognise it:</b> ${esc(s.rec)}</p>` : e ? `<p class="hx-spot"><b>🔬 How you spot it:</b> ${esc(e.s)}</p>` : ''}<button class="btn" id="hxNext">Next ›</button>`;
        const n = ROOT.querySelector('#hxNext'); n.addEventListener('click', () => { k++; ask(); top(); }); n.focus({ preventScroll: true });
      }));
    };
    ask(); top();
  }

  function onKey(e) {
    if (!V || !location.hash.startsWith('#s/') || /input|textarea/i.test(e.target.tagName)) return;
    const k = V.c.id + '/' + V.s.id;
    if (e.key === 'ArrowRight' && V.i < V.s.sl.length - 1) location.hash = `#s/${k}/${V.i + 1}`;
    if (e.key === 'ArrowLeft' && V.i > 0) location.hash = `#s/${k}/${V.i - 1}`;
  }
})();
