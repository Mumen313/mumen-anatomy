// Mumen Anatomy – Nerve Master: master the important nerves of the body (roots, course, muscles, skin, lesions)
// and then use them like a doctor in the Neuro Clinic.
(function () {
  const root = document.getElementById('nm');
  if (!root) return;
  const BASE = root.dataset.base || '/';
  const DATA = JSON.parse(document.getElementById('nmData').textContent);
  const G = window.MAGame || { sfx: {}, shuffle: (a) => a.slice().sort(() => Math.random() - 0.5), confetti() {} };
  const NV = DATA.nerves;
  const byId = Object.fromEntries(NV.map((n) => [n.id, n]));
  const $ = (s) => root.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sfx = (k) => { try { G.sfx[k] && G.sfx[k](); } catch {} };
  const shuffle = (a) => G.shuffle(a);
  const short = (la) => la.replace(/^Nervus /, 'N. ');
  const pick = (a, n) => shuffle(a).slice(0, n);

  // ---------- skills ----------
  const SK = {
    origin: { icon: '🌱', t: 'Origin', q: (n) => (n.origin === 'foramen' ? 'Through which opening(s) of the skull does it leave?' : 'Which spinal segments form it?') },
    course: { icon: '🧭', t: 'Course', q: () => 'Put its course in the right order – from where it starts to where it ends.' },
    motor: { icon: '💪', t: 'Muscles', q: () => 'Select ALL the muscles it supplies – and nothing else.' },
    skin: { icon: '🖐️', t: 'Skin', q: () => 'Tap ALL the skin areas this nerve feels.' },
    lesion: { icon: '🩺', t: 'Lesion', q: () => 'Where is the lesion?' },
  };
  const skillsOf = (n) => ['origin', 'course', n.motor.length ? 'motor' : null, n.zones.length ? 'skin' : null, 'lesion'].filter(Boolean);
  const REGIONS = [['upper', 'Upper limb', '💪'], ['lower', 'Lower limb & pelvis', '🦵'], ['trunk', 'Neck & thorax', '🫁'], ['head', 'Head – cranial nerves', '🧠']];
  const SEG_UP = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'T1', 'T2'];
  const SEG_LO = ['T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2', 'S3', 'S4', 'S5'];
  const REVIEW = [2, 5, 12, 30, 60];
  const RANKS = [[0, 'Pre-clinical student'], [15, 'Anatomy tutor'], [35, 'Junior doctor'], [60, 'Neurology resident'], [85, 'Consultant neurologist'], [100, 'Nerve Master']];

  // ---------- storage ----------
  const KEY = 'ma-nerve-master';
  let S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { S = {}; }
  S.n = S.n || {}; S.clinic = S.clinic || { best: 0, games: 0 };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} maReport(true); };
  function maReport(active) {
    if (!window.MAReport || typeof NV === 'undefined') return;
    const sc = (n) => { const k = skillsOf(n).length; return k ? stars(n) / k * (due(n) ? 0.85 : 1) : 0; };
    window.MAReport('nerve-master', { name: 'Nerve Master', href: 'games/nerve-master/', subject: 'anatomy', year: 2,
      total: NV.length, done: NV.filter((n) => stars(n) > 0).length, mastered: NV.filter(mastered).length, due: NV.filter(due).length,
      score: NV.reduce((a, n) => a + sc(n), 0) / (NV.length || 1), best: S.clinic.best ? 'Best clinic score: ' + S.clinic.best : '',
      areas: NV.map((n) => ({ name: 'Nerve · ' + (n.la || n.name || n.id), score: sc(n), n: skillsOf(n).length, href: 'games/nerve-master/' })) }, active);
  }
  setTimeout(() => maReport(false), 0);
  const today = () => Math.floor(Date.now() / 864e5);
  const st = (id) => (S.n[id] = S.n[id] || { sk: {} });
  const stars = (n) => skillsOf(n).filter((k) => S.n[n.id]?.sk?.[k]).length;
  const mastered = (n) => stars(n) === skillsOf(n).length && S.n[n.id]?.m;
  const due = (n) => mastered(n) && S.n[n.id].due != null && S.n[n.id].due <= today();
  const totalStars = () => NV.reduce((a, n) => a + skillsOf(n).length, 0);
  const gotStars = () => NV.reduce((a, n) => a + stars(n), 0);
  const rank = () => { const p = Math.round((gotStars() / totalStars()) * 100); let r = RANKS[0][1]; for (const [t, name] of RANKS) if (p >= t) r = name; return { p, r }; };

  // ---------- skin maps (schematic, generated) ----------
  const R = (x, y, w, h) => `M${x},${y}h${w}v${h}h${-w}Z`;
  // rectangle with rounded bottom corners (finger tips): rl / rr = radius left / right
  const RB = (x, y, w, h, rl, rr) => `M${x},${y}h${w}v${h - rr}${rr ? `a${rr},${rr} 0 0 1 ${-rr},${rr}` : ''}h${-(w - rl - rr)}${rl ? `a${rl},${rl} 0 0 1 ${-rl},${-rl}` : ''}Z`;
  const RT = (x, y, w, h, r) => `M${x},${y + h}v${-(h - r)}a${r},${r} 0 0 1 ${r},${-r}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - r}Z`;
  const P = (...pts) => 'M' + pts.map((p) => p.join(',')).join('L') + 'Z';
  function mapUpper() {
    const Z = [], L = [];
    const limb = (x0, front) => {
      // x0 = left edge of the arm; front: thumb on the left (viewer), back: thumb on the right
      const lat = (a, b) => (front ? a : b); // pick lateral-side value
      Z.push(['ul-shoulder', `M${x0 - 6},52 Q${x0 + 50},0 ${x0 + 106},52 Z`]);
      // arm 100 wide, y 52–232
      if (front) {
        Z.push(['ul-arm-lat', R(x0, 52, 50, 180)], ['ul-arm-med', R(x0 + 50, 52, 50, 180)], ['ul-badge', R(x0, 62, 34, 62)]);
        Z.push(['ul-fa-lat', P([x0 + 2, 240], [x0 + 50, 240], [x0 + 50, 400], [x0 + 14, 400])], ['ul-fa-med', P([x0 + 50, 240], [x0 + 98, 240], [x0 + 86, 400], [x0 + 50, 400])]);
      } else {
        Z.push(['ul-arm-med', R(x0, 52, 24, 180)], ['ul-arm-post', R(x0 + 24, 52, 56, 180)], ['ul-arm-lat', R(x0 + 80, 52, 20, 180)], ['ul-badge', R(x0 + 66, 62, 34, 62)]);
        Z.push(['ul-fa-med', P([x0 + 2, 240], [x0 + 26, 240], [x0 + 32, 400], [x0 + 14, 400])], ['ul-fa-post', P([x0 + 26, 240], [x0 + 74, 240], [x0 + 68, 400], [x0 + 32, 400])], ['ul-fa-lat', P([x0 + 74, 240], [x0 + 98, 240], [x0 + 86, 400], [x0 + 68, 400])]);
      }
      // hand: palm/dorsum x0+5 .. x0+95, y 408–488
      const px = x0 + 5, pw = 90;
      if (front) { Z.push(['h-p-rad', R(px, 408, pw * 0.58, 80)], ['h-p-uln', R(px + pw * 0.58, 408, pw * 0.42, 80)]); }
      else { Z.push(['h-d-uln', R(px, 408, pw * 0.42, 80)], ['h-d-rad', R(px + pw * 0.42, 408, pw * 0.58, 80)]); }
      // fingers 2–5 (index→little from the thumb side)
      const lens = { 2: 78, 3: 88, 4: 82, 5: 64 }, fw = 20.5, gap = 2.6;
      const order = front ? [2, 3, 4, 5] : [5, 4, 3, 2];
      order.forEach((f, i) => {
        const x = px + i * (fw + gap) + 1, len = lens[f];
        const r = fw / 2;
        const halves = f === 4 ? (front ? [['4r', x, fw / 2, r, 0], ['4u', x + fw / 2, fw / 2, 0, r]] : [['4u', x, fw / 2, r, 0], ['4r', x + fw / 2, fw / 2, 0, r]]) : [[String(f), x, fw, r, r]];
        for (const [k, hx, hw, rl, rr] of halves) {
          if (front) Z.push([`f-p-${k}`, RB(hx, 492, hw, len, rl, rr)]);
          else Z.push([`f-dp-${k}`, R(hx, 492, hw, len * 0.62)], [`f-dd-${k}`, RB(hx, 492 + len * 0.62, hw, len * 0.38, rl, rr)]);
        }
      });
      // thumb
      const tx = front ? px - 26 : px + pw + 4;
      if (front) Z.push(['f-p-1', RB(tx, 428, 22, 82, 11, 11)]);
      else Z.push(['f-dp-1', R(tx, 428, 22, 54)], ['f-dd-1', RB(tx, 482, 22, 28, 11, 11)]);
      L.push([x0 + 50, 26, front ? 'FRONT (palm forward)' : 'BACK'], [front ? tx - 2 : tx + 24, 524, 'thumb', front ? 'start' : 'end']);
    };
    limb(50, true); limb(300, false);
    return { vb: '0 0 450 600', Z, L };
  }
  function mapLower() {
    const Z = [], L = [];
    // FRONT of the right leg: lateral on the viewer's left
    let x = 40;
    Z.push(['ll-th-lat', P([x, 30], [x + 36, 30], [x + 34, 262], [x + 16, 262])]);
    Z.push(['ll-th-ant', P([x + 36, 30], [x + 84, 30], [x + 84, 150], [x + 120, 150], [x + 96, 262], [x + 34, 262])]);
    Z.push(['ll-th-med', P([x + 84, 30], [x + 124, 30], [x + 120, 150], [x + 84, 150])]);
    Z.push(['ll-th-ant', R(x + 16, 264, 52, 30)], ['ll-knee-med', R(x + 68, 264, 30, 30)]);
    Z.push(['ll-leg-latup', P([x + 18, 296], [x + 60, 296], [x + 58, 380], [x + 24, 380])], ['ll-leg-lat', P([x + 24, 380], [x + 58, 380], [x + 56, 470], [x + 32, 470])]);
    Z.push(['ll-leg-med', P([x + 60, 296], [x + 96, 296], [x + 84, 470], [x + 56, 470])]);
    // foot (dorsum), toes pointing down
    Z.push(['ft-lat', P([x + 22, 476], [x + 34, 476], [x + 30, 592], [x + 14, 584])]);
    Z.push(['ft-d', P([x + 34, 476], [x + 82, 476], [x + 80, 560], [x + 70, 600], [x + 30, 592])]);
    Z.push(['ft-med', P([x + 82, 476], [x + 92, 476], [x + 100, 600], [x + 84, 600], [x + 80, 560])]);
    Z.push(['ft-web1', P([x + 70, 568], [x + 82, 562], [x + 86, 600], [x + 74, 604])]);
    L.push([x + 62, 14, 'FRONT'], [x - 4, 290, 'lat.', 'end'], [x + 128, 290, 'med.', 'start']);
    // BACK of the right leg: medial on the viewer's left
    x = 270;
    Z.push(['gluteal', `M${x},60 Q${x + 62},-6 ${x + 124},60 Z`]);
    Z.push(['ll-th-med', P([x, 62], [x + 32, 62], [x + 34, 160], [x + 6, 160])]);
    Z.push(['ll-th-post', P([x + 32, 62], [x + 96, 62], [x + 92, 292], [x + 22, 292], [x + 6, 160], [x + 34, 160])]);
    Z.push(['ll-th-lat', P([x + 96, 62], [x + 124, 62], [x + 106, 292], [x + 92, 292])]);
    Z.push(['ll-leg-med', P([x + 22, 296], [x + 44, 296], [x + 46, 470], [x + 32, 470])]);
    Z.push(['ll-calf', P([x + 44, 296], [x + 76, 296], [x + 80, 380], [x + 70, 470], [x + 46, 470])]);
    Z.push(['ll-leg-latup', P([x + 76, 296], [x + 104, 296], [x + 98, 380], [x + 80, 380])], ['ll-calf', P([x + 80, 380], [x + 98, 380], [x + 90, 470], [x + 70, 470])]);
    // sole
    Z.push(['sole-med', P([x + 26, 480], [x + 60, 480], [x + 60, 560], [x + 34, 560])], ['sole-lat', P([x + 60, 480], [x + 92, 480], [x + 86, 560], [x + 60, 560])]);
    Z.push(['heel', P([x + 34, 562], [x + 86, 562], [x + 80, 610], [x + 40, 610])]);
    L.push([x + 62, 14, 'BACK'], [x + 62, 630, 'sole (from below)'], [x - 4, 290, 'med.', 'end'], [x + 128, 290, 'lat.', 'start']);
    return { vb: '-20 0 460 640', Z, L };
  }
  function mapFace() {
    const Z = [], L = [];
    Z.push(['neck-ant', R(115, 300, 90, 56)]);
    Z.push(['v1', 'M55,165 C55,40 265,40 265,165 L180,165 L176,205 L144,205 L140,165 Z']);
    Z.push(['v2', 'M55,165 L140,165 L144,205 L176,205 L180,165 L265,165 C266,190 262,215 256,236 L64,236 C58,215 54,190 55,165 Z']);
    Z.push(['v3', 'M64,236 L256,236 C240,286 200,312 160,312 C120,312 80,286 64,236 Z']);
    Z.push(['jaw-angle', 'M52,232 C60,262 72,282 90,296 L66,312 C52,296 44,268 40,240 Z'], ['jaw-angle', 'M268,232 C260,262 248,282 230,296 L254,312 C268,296 276,268 280,240 Z']);
    L.push([160, 20, 'FACE (front)']);
    const D = ['M100,150 q22,-14 44,0 q-22,12 -44,0Z', 'M176,150 q22,-14 44,0 q-22,12 -44,0Z', 'M160,170 L150,222 q10,8 20,0', 'M128,262 q32,18 64,0', 'M48,150 q-16,10 -10,40 q8,18 18,8', 'M272,150 q16,10 10,40 q-8,18 -18,8'];
    return { vb: '0 0 320 362', Z, L, D };
  }
  const MAPS = { upper: mapUpper(), lower: mapLower(), face: mapFace() };
  const ZONES_OF = (m) => [...new Set(MAPS[m].Z.map((z) => z[0]))];
  function mapSVG(m, cls = {}, interactive = false) {
    const M = MAPS[m];
    return `<svg viewBox="${M.vb}" class="nm-map${interactive ? ' act' : ''}" role="img" aria-label="Skin map">${M.Z.map(([id, d]) => `<path d="${d}" data-z="${id}" class="nm-z ${cls[id] || ''}"/>`).join('')}${(M.D || []).map((d) => `<path d="${d}" class="nm-deco"/>`).join('')}${M.L.map(([x, y, t, a]) => `<text x="${x}" y="${y}" text-anchor="${a || 'middle'}">${esc(t)}</text>`).join('')}</svg>`;
  }

  // ---------- views ----------
  let view = 'map', cur = null, run = null, clinic = null, reviewQ = [];
  const main = () => $('#nmMain');
  function setTab(t) { view = t; root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === t)); }
  function header() {
    const { p, r } = rank();
    const m = NV.filter(mastered).length, d = NV.filter(due).length;
    $('#nmGoal').innerHTML = `<div class="nm-goal-t"><b>🎯 Goal: master all ${NV.length} nerves</b><span>${m} / ${NV.length} mastered · ${gotStars()} / ${totalStars()} ⭐${d ? ` · <a href="#" data-act="review">🔁 ${d} due for review</a>` : ''}</span></div>
      <div class="nm-bar"><i style="width:${p}%"></i></div>
      <div class="nm-rank">Your rank: <b>${r}</b> · Clinic best: <b>${S.clinic.best}</b> points</div>`;
  }
  function renderMap() {
    setTab('map'); header(); cur = null; run = null; reviewQ = [];
    main().innerHTML = REGIONS.map(([rg, t, ic]) => `<section class="nm-reg"><h3>${ic} ${t}</h3><div class="nm-grid">${NV.filter((n) => n.region === rg).map((n) => {
      const k = skillsOf(n), s = stars(n);
      return `<button type="button" class="nm-card${mastered(n) ? ' done' : ''}${due(n) ? ' due' : ''}" data-n="${n.id}"><span class="nm-c-la">${esc(short(n.la))}</span><span class="nm-c-en">${esc(n.en)}</span><span class="nm-c-st">${k.map((x) => `<i class="${S.n[n.id]?.sk?.[x] ? 'on' : ''}" title="${SK[x].t}">${SK[x].icon}</i>`).join('')}</span>${mastered(n) ? `<span class="nm-badge">${due(n) ? '🔁 review' : '✓ mastered'}</span>` : s ? `<span class="nm-badge part">${s}/${k.length}</span>` : ''}</button>`;
    }).join('')}</div></section>`).join('');
  }
  const imgOf = (n) => `${BASE}assets/maps/nerves-${n.id}.webp`;
  const figHTML = (n, small) => `<figure class="mp-fig${small ? ' sm' : ' wide'}"><button type="button" class="mp-zoom" data-zoom="${imgOf(n)}" data-cap="${esc(short(n.la))} – ${esc(n.en)}" data-q="${esc(n.en)}" aria-label="Enlarge the picture"><img src="${imgOf(n)}" alt="${esc(n.en)} – where it runs in the body" loading="lazy" onerror="this.closest('figure').remove()"></button><figcaption>${small ? 'Where it runs' : 'Where it runs in the body · tap to enlarge'}</figcaption></figure>`;
  function learnHTML(n) {
    return `<div class="nm-learn">
      <div class="nm-l-head"><div><div class="nm-la">${esc(n.la)}</div><div class="nm-en">${esc(n.en)}</div></div><a class="nm-3d" href="${BASE}explore/?q=${encodeURIComponent(n.en)}">See it in 3D ↗</a></div>
      ${figHTML(n)}
      <div class="nm-l-grid">
        <div>
          <h4>🌱 ${n.origin === 'foramen' ? 'Leaves the skull through' : 'Roots'}</h4><p class="nm-chips">${n.roots.map((r) => `<span>${esc(r)}</span>`).join('')}</p>
          <h4>🧭 Course</h4><ol class="nm-course">${n.course.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>
          ${n.motor.length ? `<h4>💪 Muscles (motor)</h4><p class="nm-chips m">${n.motor.map((m) => `<span>${esc(m)}</span>`).join('')}</p>` : ''}
        </div>
        <div>
          <h4>🖐️ Skin (sensory)</h4>${n.map && n.zones.length ? mapSVG(n.map, Object.fromEntries(n.zones.map((z) => [z, 'on']))) : ''}<p class="muted">${esc(n.stext)}</p>
          ${n.test ? `<h4>🔎 How to test</h4><p>${esc(n.test)}</p>` : ''}
        </div>
      </div>
      <h4>🩺 Lesions you must know</h4>
      <div class="nm-cases">${n.cases.map((c) => `<div class="nm-case"><b>${esc(c.site)}</b><p>${esc(c.text)}</p><p class="nm-why">→ ${esc(c.why)}</p></div>`).join('')}</div>
      ${n.hook ? `<div class="nm-hook">💡 ${esc(n.hook)}</div>` : ''}
    </div>`;
  }
  function openNerve(id) {
    cur = byId[id]; run = null; setTab('map'); header();
    const k = skillsOf(cur), sdata = S.n[id];
    main().innerHTML = `<div class="nm-top"><button type="button" class="nm-btn" data-act="map">‹ All nerves</button><div class="nm-c-st big">${k.map((x) => `<i class="${sdata?.sk?.[x] ? 'on' : ''}">${SK[x].icon} ${SK[x].t}</i>`).join('')}</div></div>
      <div class="nm-start"><div><b>Step 1:</b> read the profile below. <b>Step 2:</b> take the challenge – ${k.length} tests, one for each skill. Pass them all and the nerve is mastered; it then comes back for short reviews so you never forget it.</div>
      <button type="button" class="nm-btn go big" data-act="start">${mastered(cur) ? '🔁 Review challenge' : '⚔️ Start the challenge'} ›</button></div>
      ${learnHTML(cur)}
      <div class="nm-row"><button type="button" class="nm-btn go big" data-act="start">${mastered(cur) ? '🔁 Review challenge' : '⚔️ I have read it – start the challenge'} ›</button></div>`;
    window.scrollTo({ top: root.offsetTop - 10, behavior: 'smooth' });
  }

  // ---------- challenge ----------
  function startRun(n) {
    cur = n; run = { n, skills: skillsOf(n), i: 0, ok: {} };
    askSkill();
  }
  function progressHTML() {
    return `<div class="nm-steps">${run.skills.map((k, i) => `<span class="${i < run.i ? (run.ok[k] ? 'ok' : 'bad') : i === run.i ? 'cur' : ''}">${SK[k].icon} ${SK[k].t}</span>`).join('')}</div>`;
  }
  function askSkill() {
    const n = run.n, k = run.skills[run.i];
    if (!k) return finishRun();
    run.k = k; run.done = false; run.sel = new Set();
    let body = '';
    if (k === 'origin') {
      const opts = n.origin === 'foramen' ? DATA.foramina : n.region === 'lower' ? SEG_LO : SEG_UP;
      body = `<div class="nm-pick ${n.origin === 'foramen' ? 'wide' : 'seg'}">${opts.map((o) => `<button type="button" class="nm-opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    } else if (k === 'course') {
      run.order = []; run.miss = 0; run.items = shuffle(n.course.map((c, i) => ({ c, i })));
      body = `<ol class="nm-built" id="nmBuilt"></ol><div class="nm-pool" id="nmPool">${run.items.map((x) => `<button type="button" class="nm-opt line" data-c="${x.i}">${esc(x.c)}</button>`).join('')}</div>`;
    } else if (k === 'motor') {
      const pool = [...new Set(NV.filter((m) => m.region === n.region && m !== n).flatMap((m) => m.motor))].filter((m) => !n.motor.includes(m));
      const want = Math.max(10, n.motor.length + 5);
      run.opts = shuffle([...n.motor, ...pick(pool, Math.min(pool.length, want - n.motor.length))]);
      body = `<div class="nm-pick wide">${run.opts.map((o, i) => `<button type="button" class="nm-opt" data-o="${i}">${esc(o)}</button>`).join('')}</div>`;
    } else if (k === 'skin') {
      body = `<div class="nm-mapwrap" id="nmMapWrap">${mapSVG(n.map, {}, true)}</div><p class="muted small">Tip: a zone appears on both views when it is visible from the front and the back – one tap selects it everywhere.</p>`;
    } else if (k === 'lesion') {
      const c = run.case = n.cases[Math.floor(Math.random() * n.cases.length)];
      const own = n.cases.map((x) => x.site);
      const others = pick(NV.filter((m) => m !== n && m.region === n.region).flatMap((m) => m.cases.map((x) => `${short(m.la)} – ${x.site}`)), Math.max(0, 4 - own.length));
      run.opts = shuffle([...own.map((s) => `${short(n.la)} – ${s}`), ...others]);
      run.right = `${short(n.la)} – ${c.site}`;
      body = `<div class="nm-patient">🧑‍⚕️ ${esc(c.text)}</div><div class="nm-pick list">${run.opts.map((o, i) => `<button type="button" class="nm-opt line" data-o="${i}">${esc(o)}</button>`).join('')}</div>`;
    }
    const needCheck = k === 'origin' || k === 'motor' || k === 'skin';
    main().innerHTML = `<div class="nm-top"><button type="button" class="nm-btn" data-act="quit">✕ Stop</button><div class="nm-runname">${esc(short(n.la))}</div></div>${progressHTML()}
      <div class="nm-q"><span class="nm-q-ic">${SK[k].icon}</span>${esc(SK[k].q(n))}</div>${body}
      ${needCheck ? '<div class="nm-row"><button type="button" class="nm-btn go big" data-act="check" id="nmCheck">Check ✓</button></div>' : ''}<div id="nmFb"></div>`;
  }
  function verdict(ok, html) {
    run.done = true; run.ok[run.k] = ok;
    if (ok) { const s = st(run.n.id); s.sk[run.k] = 1; save(); }
    sfx(ok ? 'good' : 'bad');
    const c = $('#nmCheck'); if (c) c.remove();
    $('#nmFb').innerHTML = `<div class="nm-fb ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Alhamdulillah – correct ✅' : 'Not yet ❌ – look at the answer'}</b>${html || ''}<div class="nm-row"><button type="button" class="nm-btn go" data-act="next" id="nmNext">${run.i < run.skills.length - 1 ? 'Next test ›' : 'Finish ›'}</button></div></div>`;
    setTimeout(() => $('#nmNext')?.focus(), 30);
  }
  function check() {
    const n = run.n, k = run.k;
    if (run.done) return;
    if (k === 'origin') {
      const pickd = [...run.sel].sort().join('|');
      const sets = [n.roots, ...(n.alt || [])].map((s) => [...s].sort().join('|'));
      const ok = sets.includes(pickd);
      root.querySelectorAll('[data-o]').forEach((b) => { b.disabled = true; const r = n.roots.includes(b.dataset.o); if (r) b.classList.add(run.sel.has(b.dataset.o) ? 'ok' : 'miss'); else if (run.sel.has(b.dataset.o)) b.classList.add('bad'); });
      verdict(ok, `<p><b>${esc(n.roots.join(', '))}</b>${n.alt ? ` <span class="muted">(also accepted: ${n.alt.map((a) => a.join(', ')).join(' / ')})</span>` : ''}</p>`);
    } else if (k === 'motor') {
      let wrong = 0, miss = 0;
      root.querySelectorAll('[data-o]').forEach((b) => { b.disabled = true; const m = run.opts[+b.dataset.o], r = n.motor.includes(m), s = run.sel.has(b.dataset.o); if (r && s) b.classList.add('ok'); else if (r) { b.classList.add('miss'); miss++; } else if (s) { b.classList.add('bad'); wrong++; } });
      const ok = wrong + miss <= (n.motor.length > 6 ? 1 : 0);
      verdict(ok, `<p>${miss ? `Missed: ${miss}. ` : ''}${wrong ? `Not this nerve: ${wrong}. ` : ''}${ok && (miss || wrong) ? 'Close enough for a big nerve – the green outlined ones are worth another look.' : ''}</p>`);
    } else if (k === 'skin') {
      const want = new Set(n.zones); let wrong = 0, miss = 0;
      const cls = {};
      for (const z of ZONES_OF(n.map)) { const s = run.sel.has(z), r = want.has(z); if (r && s) cls[z] = 'ok'; else if (r) { cls[z] = 'miss'; miss++; } else if (s) { cls[z] = 'bad'; wrong++; } }
      $('#nmMapWrap').innerHTML = mapSVG(n.map, cls);
      const ok = wrong + miss <= (want.size > 4 ? 1 : 0);
      verdict(ok, `<p class="nm-legend"><i class="ok"></i> right <i class="miss"></i> missed <i class="bad"></i> not this nerve</p><p>${esc(n.stext)}</p>`);
    }
  }
  function chooseCourse(i, btn) {
    const n = run.n, want = run.order.length;
    if (i === want) {
      run.order.push(i); btn.remove(); sfx('good');
      $('#nmBuilt').insertAdjacentHTML('beforeend', `<li>${esc(n.course[i])}</li>`);
      if (run.order.length === n.course.length) verdict(run.miss <= 1, `<p>${run.miss ? `${run.miss} wrong step${run.miss > 1 ? 's' : ''}.` : 'Perfect order!'}${run.miss > 1 ? ' Read the course once more – it is the map you follow in every lesion question.' : ''}</p>`);
    } else { run.miss++; sfx('bad'); btn.classList.add('shake'); setTimeout(() => btn.classList.remove('shake'), 400); }
  }
  function chooseLesion(i, btn) {
    if (run.done) return;
    const ok = run.opts[i] === run.right;
    root.querySelectorAll('[data-o]').forEach((b) => { b.disabled = true; if (run.opts[+b.dataset.o] === run.right) b.classList.add('ok'); });
    if (!ok) btn.classList.add('bad');
    verdict(ok, `<p><b>${esc(run.right)}</b></p><p>${esc(run.case.why)}</p>`);
  }
  function finishRun() {
    const n = run.n, s = st(n.id), all = run.skills.every((k) => run.ok[k]);
    if (all) { s.m = 1; s.step = Math.min((s.step ?? -1) + 1, REVIEW.length - 1); s.due = today() + REVIEW[s.step]; }
    else if (s.m) { s.step = 0; s.due = today() + 1; }
    save();
    if (all) { sfx('win'); G.confetti && G.confetti(); } else sfx('great');
    const nextQ = reviewQ.length ? reviewQ.shift() : null;
    main().innerHTML = `<div class="nm-end"><h2>${all ? `MashaAllah – ${esc(short(n.la))} mastered! 🌟` : 'Alhamdulillah – good work 💪'}</h2>
      <div class="nm-c-st big">${run.skills.map((k) => `<i class="${run.ok[k] ? 'on' : 'off'}">${SK[k].icon} ${SK[k].t} ${run.ok[k] ? '✓' : '✗'}</i>`).join('')}</div>
      <p>${all ? `Next review in <b>${REVIEW[s.step]} days</b> – reviewing then moves it into long-term memory.` : 'Read the profile again for the red skills, then retry – stars you earned are kept.'}</p>
      <div class="nm-row">${nextQ ? `<button type="button" class="nm-btn go big" data-q="${nextQ}">Next review: ${esc(short(byId[nextQ].la))} ›</button>` : ''}${!all ? `<button type="button" class="nm-btn go" data-n="${n.id}">📖 Profile & retry</button>` : ''}<button type="button" class="nm-btn" data-act="map">All nerves</button><button type="button" class="nm-btn" data-tab="clinic">🩺 Go to the clinic</button></div></div>`;
    run = null;
  }

  // ---------- Neuro Clinic ----------
  const ALLCASES = NV.flatMap((n) => n.cases.map((c, ci) => ({ n, c, ci })));
  function startClinic() {
    setTab('clinic'); header();
    clinic = { pool: pick(ALLCASES, 10), i: 0, score: 0, lives: 3, streak: 0, log: [] };
    askCase();
  }
  function clinicTop() {
    return `<div class="nm-clin-top"><span>Patient <b>${Math.min(clinic.i + 1, clinic.pool.length)}</b> / ${clinic.pool.length}</span><span>Score <b>${clinic.score}</b></span><span>${clinic.streak > 1 ? `🔥 ${clinic.streak} in a row` : ''}</span><span class="nm-lives">${'❤️'.repeat(clinic.lives)}${'🤍'.repeat(3 - clinic.lives)}</span></div>`;
  }
  function askCase() {
    if (clinic.i >= clinic.pool.length || clinic.lives <= 0) return endClinic();
    const { n, c } = clinic.pool[clinic.i];
    const sims = NV.filter((m) => m !== n && m.region === n.region);
    const opts = shuffle([n, ...pick(sims.length >= 3 ? sims : NV.filter((m) => m !== n), 3)]);
    clinic.step = 1; clinic.opts = opts;
    main().innerHTML = `${clinicTop()}<div class="nm-patient big">🧑‍⚕️ ${esc(c.text)}</div>
      <div class="nm-q"><span class="nm-q-ic">1</span>Which nerve is damaged?</div>
      <div class="nm-pick list two">${opts.map((m) => `<button type="button" class="nm-opt line" data-cn="${m.id}"><b>${esc(short(m.la))}</b> <span class="muted">${esc(m.en)}</span></button>`).join('')}</div><div id="nmFb"></div>`;
  }
  function chooseNerve(id, btn) {
    if (clinic.step !== 1) return;
    const { n, c } = clinic.pool[clinic.i];
    root.querySelectorAll('[data-cn]').forEach((b) => { b.disabled = true; if (b.dataset.cn === n.id) b.classList.add('ok'); });
    if (id === n.id) {
      clinic.streak++; const pts = 10 + Math.min(10, (clinic.streak - 1) * 2); clinic.score += pts; sfx('good');
      if (n.cases.length > 1) {
        clinic.step = 2;
        clinic.sites = shuffle(n.cases.map((x) => x.site));
        $('#nmFb').innerHTML = `<div class="nm-fb ok"><b>Correct – ${esc(short(n.la))} (+${pts})</b></div><div class="nm-q"><span class="nm-q-ic">2</span>Where exactly is the lesion? (+5)</div><div class="nm-pick list">${clinic.sites.map((s, i) => `<button type="button" class="nm-opt line" data-cs="${i}">${esc(s)}</button>`).join('')}</div><div id="nmFb2"></div>`;
      } else caseDone(true, `<b>Correct – ${esc(short(n.la))} (+${pts})</b>`);
    } else {
      btn.classList.add('bad'); clinic.lives--; clinic.streak = 0; sfx('bad');
      clinic.log.push(n.id);
      caseDone(false, `<b>It is the ${esc(short(n.la))} – ${esc(c.site)}</b>`);
    }
    $('.nm-clin-top').outerHTML = clinicTop();
  }
  function chooseSite(i, btn) {
    if (clinic.step !== 2) return;
    const { n, c } = clinic.pool[clinic.i];
    const ok = clinic.sites[i] === c.site;
    root.querySelectorAll('[data-cs]').forEach((b) => { b.disabled = true; if (clinic.sites[+b.dataset.cs] === c.site) b.classList.add('ok'); });
    if (ok) { clinic.score += 5; sfx('great'); } else { btn.classList.add('bad'); sfx('bad'); clinic.log.push(n.id); }
    $('.nm-clin-top').outerHTML = clinicTop();
    caseDone(ok, ok ? `<b>Exactly – ${esc(c.site)} (+5)</b>` : `<b>The lesion is at: ${esc(c.site)}</b>`, '#nmFb2');
  }
  function caseDone(ok, head, slot = '#nmFb') {
    clinic.step = 3;
    const { n, c } = clinic.pool[clinic.i];
    $(slot).innerHTML = `<div class="nm-fb ${ok ? 'ok' : 'bad'} has-fig">${figHTML(n, true)}${head}<p>${esc(c.why)}</p>${n.hook ? `<p class="nm-hook-s">💡 ${esc(n.hook)}</p>` : ''}<div class="nm-row"><button type="button" class="nm-btn go" data-act="cnext" id="nmNext">${clinic.lives > 0 ? 'Next patient ›' : 'See the result ›'}</button><button type="button" class="nm-btn" data-n="${n.id}">📖 ${esc(short(n.la))}</button></div></div>`;
    setTimeout(() => $('#nmNext')?.focus(), 30);
  }
  function endClinic() {
    const sc = clinic.score, best = sc > S.clinic.best;
    S.clinic.games++; if (best) S.clinic.best = sc; save(); header();
    sfx(best ? 'win' : 'great'); if (best && sc > 0) G.confetti && G.confetti();
    const weak = [...new Set(clinic.log)].map((id) => byId[id]);
    const title = sc >= 140 ? 'Consultant level 🌟' : sc >= 100 ? 'Excellent resident 💪' : sc >= 60 ? 'Good junior doctor 👍' : 'Keep training 📚';
    main().innerHTML = `<div class="nm-end"><h2>${clinic.lives <= 0 ? 'Out of lives – ' : ''}${title}</h2><p class="nm-bigscore">${sc} <span>points${best ? ' · new best!' : ` · best ${S.clinic.best}`}</span></p>
      ${weak.length ? `<p>Train these nerves – they cost you points:</p><div class="nm-row">${weak.map((m) => `<button type="button" class="nm-btn" data-n="${m.id}">📖 ${esc(short(m.la))}</button>`).join('')}</div>` : '<p>Every patient correct – MashaAllah!</p>'}
      <div class="nm-row"><button type="button" class="nm-btn go big" data-act="clinic">🩺 Next shift (10 new patients) ›</button><button type="button" class="nm-btn" data-act="map">All nerves</button></div></div>`;
    clinic = null;
  }

  // ---------- review ----------
  function startReview() {
    const q = NV.filter(due).map((n) => n.id);
    if (!q.length) { setTab('review'); header(); main().innerHTML = `<div class="nm-end"><h2>Nothing due today ✅</h2><p>Master more nerves – each one comes back here after 2, 5, 12, 30 and 60 days.</p><div class="nm-row"><button type="button" class="nm-btn go" data-act="map">Choose a nerve</button><button type="button" class="nm-btn" data-act="clinic">🩺 Clinic</button></div></div>`; return; }
    setTab('review'); header();
    reviewQ = q; startRun(byId[reviewQ.shift()]);
  }

  // ---------- events ----------
  root.addEventListener('click', (e) => { const z = e.target.closest('[data-zoom]'); if (z) { e.stopPropagation(); window.MAZoom && window.MAZoom(z.dataset.zoom, z.dataset.cap, BASE + 'explore/?q=' + encodeURIComponent(z.dataset.q || '')); } }, true);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button, a[data-act], path.nm-z');
    if (!b) return;
    const d = b.dataset;
    if (b.matches('path.nm-z')) {
      if (!run || run.k !== 'skin' || run.done) return;
      const z = d.z; run.sel.has(z) ? run.sel.delete(z) : run.sel.add(z);
      root.querySelectorAll(`#nmMapWrap [data-z="${z}"]`).forEach((p) => p.classList.toggle('sel', run.sel.has(z)));
      return;
    }
    if (b.tagName === 'A') e.preventDefault();
    if (d.tab) return d.tab === 'map' ? renderMap() : d.tab === 'clinic' ? startClinic() : startReview();
    if (d.n) return openNerve(d.n);
    if (d.q) return startRun(byId[d.q]);
    if (d.cn) return chooseNerve(d.cn, b);
    if (d.cs != null) return chooseSite(+d.cs, b);
    if (run && run.k && !run.done) {
      if (d.c != null && run.k === 'course') return chooseCourse(+d.c, b);
      if (d.o != null && run.k === 'lesion') return chooseLesion(+d.o, b);
      if (d.o != null) { const k = d.o; run.sel.has(k) ? run.sel.delete(k) : run.sel.add(k); b.classList.toggle('sel', run.sel.has(k)); return; }
    }
    switch (d.act) {
      case 'map': return renderMap();
      case 'start': return startRun(cur);
      case 'check': return check();
      case 'next': run.i++; return askSkill();
      case 'quit': return openNerve(run.n.id);
      case 'clinic': return startClinic();
      case 'cnext': clinic.i++; return askCase();
      case 'review': return startReview();
    }
  });
  const snd = $('#nmSound'); if (snd && G.sound) G.sound(snd);
  const p = new URLSearchParams(location.search);
  if (p.get('nerve') && byId[p.get('nerve')]) openNerve(p.get('nerve'));
  else if (p.get('mode') === 'clinic') startClinic();
  else renderMap();
})();
