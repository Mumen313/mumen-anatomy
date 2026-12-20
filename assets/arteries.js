// Mumen Anatomy – tree games (Arterial Tree, Venous Tree, Nerve Tree): draw a system step by step, from the trunk to the terminal branches.
(function () {
  const root = document.getElementById('ar');
  if (!root) return;
  const BASE = root.dataset.base || '/';
  const DATA = JSON.parse(document.getElementById('arData').textContent);
  const CFG = Object.assign({ key: 'ma-arteries', title: 'Arterial tree', noun: 'artery', sup: 'Supplies', from: 'Comes from', kids: 'Branches', ask: 'Which artery supplies …', example: 'A. lingualis', origin: 'the heart', up: false, maps: 'arteries' }, DATA.cfg || {});
  const G = window.MAGame || { sfx: {}, shuffle: (a) => a.slice().sort(() => Math.random() - 0.5), esc: (s) => String(s), confetti() {} };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = (s) => root.querySelector(s);
  const sfx = (k) => { try { G.sfx[k] && G.sfx[k](); } catch {} };
  const shuffle = (a) => (G.shuffle ? G.shuffle(a) : a.slice().sort(() => Math.random() - 0.5));
  const LEVELS = [{ v: 1, t: 'Core', d: 'only what every doctor must know' }, { v: 2, t: 'Exam', d: 'core + the usual exam branches' }, { v: 3, t: 'Complete', d: 'every branch in the game' }];
  const STAGES = { 1: '👀 Watch', 2: '✏️ Trace', 3: '🧠 Recall', 4: '✍️ From memory' };
  const REVIEW = [1, 3, 7, 14, 30, 60];

  // ---------- data model ----------
  const CH = DATA.chapters;
  const byId = {};
  const chOf = {};
  for (const c of CH) {
    const walk = (n, p, depth) => { n.parent = p; n.depth = depth; n.ch = c.id; byId[n.id] = byId[n.id] || n; chOf[n.id] = c; (n.kids || []).forEach((k) => walk(k, n, depth + 1)); };
    walk(c.root, null, 0);
  }
  const short = (la) => la.replace(/^Arteriae /, 'Aa. ').replace(/^Arteria /, 'A. ').replace(/^Venae /, 'Vv. ').replace(/^Vena /, 'V. ').replace(/^Nervi /, 'Nn. ').replace(/^Nervus /, 'N. ').replace(/^Rami /, 'Rr. ').replace(/^Ramus /, 'R. ').replace(/ arteriae /, ' a. ').replace(/ arteriarum /, ' aa. ').replace(/ nervi /, ' n. ').replace(/ nervorum /, ' nn. ').replace(/ venae /, ' v. ');
  const lvlOf = (n) => n.d || 1;

  // ---------- storage ----------
  const KEY = CFG.key;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} maReport(true); };
  function maReport(active) {
    if (!window.MAReport || !S) return;
    const W8 = { 1: 0.1, 2: 0.2, 3: 0.3, 4: 0.4 };
    const sc = (c) => { const x = S.ch[c.id]; if (!x) return 0; let v = 0; for (const k in W8) if (x.st && x.st[k]) v += W8[k]; return v * (x.due != null && today() - x.due > 14 ? 0.8 : 1); };
    const vein = KEY === 'ma-veins';
    window.MAReport(vein ? 'veins' : 'arteries', { name: CFG.title, href: vein ? 'games/venous-tree/' : 'games/arterial-tree/', subject: 'anatomy', year: 2,
      total: CH.length, done: CH.filter((c) => S.ch[c.id] && Object.keys(S.ch[c.id].st || {}).length).length,
      mastered: CH.filter((c) => S.ch[c.id] && S.ch[c.id].st && S.ch[c.id].st[4]).length, due: CH.filter((c) => isDue(c.id)).length,
      score: CH.reduce((a, c) => a + sc(c), 0) / (CH.length || 1),
      areas: CH.map((c) => ({ name: CFG.title + ' · ' + c.title.replace(/^\d+ · /, ''), score: sc(c), n: 1, href: vein ? 'games/venous-tree/' : 'games/arterial-tree/' })) }, active);
  }
  let S = load();
  S.ch = S.ch || {}; S.level = S.level || 2;
  const today = () => Math.floor(Date.now() / 864e5);
  const chState = (id) => (S.ch[id] = S.ch[id] || { st: {} });
  const isDue = (id) => { const c = S.ch[id]; return c && c.due != null && c.due <= today(); };
  setTimeout(() => maReport(false), 0);

  // ---------- filtered tree for the current level ----------
  function visibleTree(c, level = S.level) {
    const keep = (n) => lvlOf(n) <= level || (n.kids || []).some(keep);
    const copy = (n, parent) => { const o = { n, parent }; o.kids = (n.kids || []).filter(keep).map((k) => copy(k, o)); return o; };
    return copy(c.root, null);
  }
  // drawing order: pre-order, children of a node drawn together (= one chunk)
  function chunksOf(t) {
    const out = [{ parent: null, items: [t], hook: chOf[t.n.id].intro }];
    const visit = (x) => { if (x.kids.length) { out.push({ parent: x, items: x.kids, hook: x.n.hook || '' }); x.kids.forEach(visit); } };
    visit(t);
    return out;
  }

  // ---------- layout (tidy tree, left → right) ----------
  const COLW = 230, ROWH = 46, PADX = 24, PADY = 30;
  const textW = (s) => Math.min(250, 14 + s.length * 7.3);
  function layout(t) {
    let row = 0, maxD = 0;
    const place = (x, d) => {
      x.d = d; maxD = Math.max(maxD, d);
      if (!x.kids.length) { x.y = row++; return; }
      x.kids.forEach((k) => place(k, d + 1));
      x.y = (x.kids[0].y + x.kids[x.kids.length - 1].y) / 2;
    };
    place(t, 0);
    const all = [];
    const coords = (x) => { x.px = PADX + x.d * COLW; x.py = PADY + x.y * ROWH; x.w = textW(short(x.n.la)); all.push(x); x.kids.forEach(coords); };
    coords(t);
    const W = PADX * 2 + maxD * COLW + Math.max(...all.filter((x) => x.d === maxD).map((x) => x.w)) + 30;
    const H = PADY * 2 + (row - 1) * ROWH + 10;
    return { all, W: Math.max(W, 640), H: Math.max(H, 140) };
  }
  const edgePath = (p, k) => { const x1 = p.px + p.w, y1 = p.py, x2 = k.px, y2 = k.py, mx = (x1 + x2) / 2; return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`; };

  // ---------- state ----------
  let cur = CH[0];
  let mode = 'learn';
  let T = null, L = null, chunks = [];
  let shown = new Set(); // node ids drawn
  let sel = null;
  let learnStep = 0;
  let Q = null; // stage run

  // ---------- rendering ----------
  function renderTree(opts = {}) {
    const { ghost = false, target = null, question = null } = opts;
    const svg = [`<svg viewBox="0 0 ${L.W} ${L.H}" class="ar-svg" role="img" aria-label="${esc(CFG.title)}: ${esc(cur.title)}">`];
    for (const x of L.all) for (const k of x.kids) {
      const vis = shown.has(k.n.id);
      if (!vis && !ghost && k.n.id !== question) continue;
      svg.push(`<path d="${edgePath(x, k)}" class="ar-edge${vis ? '' : ' ghost'}${vis && k.n._new ? ' grow' : ''}"/>`);
    }
    for (const x of L.all) {
      const id = x.n.id, vis = shown.has(id);
      const isQ = id === question || id === target;
      if (!vis && !ghost && !isQ) continue;
      const lab = vis ? short(x.n.la) : '?';
      const w = vis ? x.w : Math.max(46, ghost ? x.w : 46);
      const cls = ['ar-node', vis ? 'on' : 'empty', isQ ? 'ask' : '', sel === id ? 'sel' : '', x.n.next && vis ? 'cont' : '', lvlOf(x.n) > 1 ? 'lv' + lvlOf(x.n) : '', vis && x.n._new ? 'pop' : ''].filter(Boolean).join(' ');
      svg.push(`<g class="${cls}" data-id="${id}" transform="translate(${x.px},${x.py})" tabindex="${vis ? 0 : -1}"><rect x="0" y="-15" width="${w}" height="30" rx="15"/><text x="${w / 2}" y="5" text-anchor="middle">${esc(lab)}${vis && x.n.next ? ' ↗' : ''}</text></g>`);
    }
    svg.push('</svg>');
    $('#arStage').innerHTML = svg.join('');
    for (const x of L.all) delete x.n._new;
    const q = $('#arStage .ask');
    if (q) q.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }

  function infoHTML(n) {
    if (!n) return `<div class="ar-empty"><strong>Tap any ${esc(CFG.noun)} on the tree</strong><span>to see where it belongs, what it ${esc(CFG.sup.toLowerCase())} and why it matters.</span></div>`;
    const p = n.parent;
    const kids = (n.kids || []).filter((k) => lvlOf(k) <= S.level || (k.kids || []).length);
    const lvl = ['', 'Must know', 'Exam', 'Detail'][lvlOf(n)];
    const nextCh = n.next && CH.find((c) => c.id === n.next);
    return `<div class="ar-i-head"><div class="ar-i-la">${esc(n.la)}</div><div class="ar-i-en">${esc(n.en)} <span class="ar-chip lv${lvlOf(n)}">${lvl}</span></div></div>
      <dl class="ar-dl">
        ${p ? `<dt>${esc(CFG.from)}</dt><dd><button type="button" class="ar-link" data-go="${p.id}">${esc(short(p.la))}</button></dd>` : ''}
        <dt>${esc(CFG.sup)}</dt><dd>${esc(n.sup)}</dd>
        ${n.why ? `<dt>Why it matters</dt><dd class="ar-why">🩺 ${esc(n.why)}</dd>` : ''}
        ${kids.length ? `<dt>${esc(CFG.kids)}</dt><dd>${kids.map((k) => `<button type="button" class="ar-link" data-go="${k.id}">${esc(short(k.la))}</button>`).join(' ')}</dd>` : ''}
        ${nextCh ? `<dt>Continues</dt><dd><button type="button" class="ar-link" data-ch="${nextCh.id}">${esc(nextCh.title)} ›</button></dd>` : ''}
      </dl>
      ${n.hook ? `<div class="ar-hook">💡 ${esc(n.hook)}</div>` : ''}
      <a class="ar-3d" href="${BASE}explore/?q=${encodeURIComponent(n.la)}">See it in the 3D body ↗</a>`;
  }
  function showInfo(id) { sel = id; $('#arInfo').innerHTML = infoHTML(byId[id]); }

  // ---------- chapter list ----------
  function renderChapters() {
    $('#arChapters').innerHTML = CH.map((c, i) => {
      const s = S.ch[c.id]?.st || {};
      const marks = [2, 3, 4].map((k) => `<i class="${s[k] ? 'ok' : ''}" title="${STAGES[k]}">${STAGES[k].split(' ')[0]}</i>`).join('');
      return `<button type="button" class="ar-ch${c === cur ? ' on' : ''}${isDue(c.id) ? ' due' : ''}" data-ch="${c.id}"><span class="ar-ch-n">${i + 1}</span><span class="ar-ch-t">${esc(c.title.replace(/^\d+ · /, ''))}</span><span class="ar-ch-m">${marks}${isDue(c.id) ? '<b>review</b>' : ''}</span></button>`;
    }).join('');
    const mastered = CH.filter((c) => S.ch[c.id]?.st?.[4]).length;
    $('#arOverall').innerHTML = `<b>${mastered}</b> / ${CH.length} trees drawn from memory${CH.some((c) => isDue(c.id)) ? ` · <span class="ar-due">${CH.filter((c) => isDue(c.id)).length} due for review today</span>` : ''}`;
  }

  // ---------- chapter + mode switching ----------
  function setChapter(c) {
    cur = c; T = visibleTree(c); L = layout(T); chunks = chunksOf(T);
    sel = null; Q = null;
    try { history.replaceState(null, '', `?tree=${c.id}${mode !== 'learn' ? '&mode=' + mode : ''}`); } catch {}
    renderChapters();
    const img = `${BASE}assets/maps/${CFG.maps}-${c.id}.webp`;
    $('#arTitle').innerHTML = `<div class="ar-title-t"><h2>${esc(c.title)}</h2><p>${esc(c.intro)}</p></div><figure class="mp-fig"><button type="button" class="mp-zoom" data-zoom="${img}" data-cap="${esc(c.title)}" data-q="${esc(c.root.en)}" aria-label="Enlarge the picture"><img src="${img}" alt="${esc(c.title)} – where it lies in the body" loading="lazy" onerror="this.closest('figure').remove()"></button><figcaption>Where in the body · tap to enlarge</figcaption></figure>`;
    startMode(mode);
  }
  function startMode(m) {
    mode = m;
    root.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
    $('#arTitle').hidden = m === 'path' || m === 'supply';
    $('#arStage').hidden = m === 'path' || m === 'supply';
    $('#arChapters').classList.toggle('dim', m === 'path');
    Q = null;
    if (m === 'learn') startLearn();
    else if (m === 'draw') renderDrawMenu();
    else if (m === 'path') startPath();
    else if (m === 'supply') startSupply();
  }

  // ---------- 👀 Learn: watch the tree grow ----------
  function startLearn() { learnStep = 0; shown = new Set(); revealChunk(0); }
  function revealChunk(i) {
    learnStep = i;
    const ch = chunks[i];
    ch.items.forEach((x) => { shown.add(x.n.id); x.n._new = true; });
    renderTree();
    const last = i >= chunks.length - 1;
    const par = ch.parent ? short(ch.parent.n.la) : null;
    $('#arPanel').innerHTML = `<div class="ar-step">
      <div class="ar-step-h">Step ${i + 1} / ${chunks.length}${par ? ` · branches of <b>${esc(par)}</b>` : ''}</div>
      ${ch.hook ? `<div class="ar-hook">💡 ${esc(ch.hook)}</div>` : ''}
      <ol class="ar-new">${ch.items.map((x) => `<li><button type="button" class="ar-link" data-go="${x.n.id}">${esc(short(x.n.la))}</button> <span class="muted">– ${esc(x.n.sup)}</span>${x.n.why ? `<div class="ar-why-s">🩺 ${esc(x.n.why)}</div>` : ''}</li>`).join('')}</ol>
      <div class="ar-row">${i > 0 ? '<button type="button" class="ar-btn" data-act="lprev">‹ Back</button>' : ''}${last ? '<button type="button" class="ar-btn go" data-act="todraw">✏️ Now draw it yourself ›</button>' : '<button type="button" class="ar-btn go" data-act="lnext">Next branches ›</button>'}<button type="button" class="ar-btn" data-act="lall">Show the whole tree</button></div>
    </div>`;
    if (!sel || !shown.has(sel)) showInfo(ch.items[0].n.id);
  }

  // ---------- ✏️ Draw: stages 2–4 ----------
  function renderDrawMenu() {
    shown = new Set(); renderTree({ ghost: true });
    const st = chState(cur.id).st;
    const card = (k, t, d) => `<button type="button" class="ar-stage-b${st[k] ? ' done' : ''}" data-stage="${k}"><b>${STAGES[k]}</b><span>${d}</span>${st[k] ? `<em>✓ done${st[k].best != null ? ` · ${st[k].best} mistake${st[k].best === 1 ? '' : 's'}` : ''}</em>` : ''}</button>`;
    const c = S.ch[cur.id];
    $('#arPanel').innerHTML = `<div class="ar-step"><div class="ar-step-h">Draw <b>${esc(cur.title.replace(/^\d+ · /, ''))}</b> from zero – always in the same order, so the drawing becomes automatic.</div>
      <div class="ar-stages">${card(2, 'Trace', 'The outline is there – put the right name on each branch, one after the other.')}${card(3, 'Recall', 'No outline: name the next branch as the tree grows.')}${card(4, 'From memory', 'Type every Latin name yourself. ≤ 1 mistake = tree mastered, reviews are planned.')}</div>
      ${c?.due != null ? `<p class="muted">Next review: ${c.due <= today() ? '<b>today</b>' : 'in ' + (c.due - today()) + ' day(s)'}.</p>` : ''}
    </div>`;
    showInfo(cur.root.id);
  }
  function startStage(k) {
    const order = chunks.flatMap((c) => c.items);
    Q = { stage: k, order, i: 1, miss: [], letters: 0 };
    shown = new Set([order[0].n.id]);
    askNext();
  }
  function askNext() {
    if (Q.i >= Q.order.length) return finishStage();
    const x = Q.order[Q.i]; Q.x = x; Q.letters = 0; Q.answered = false;
    renderTree({ ghost: Q.stage === 2, question: x.n.id });
    const par = short(x.parent ? x.parent.n.la : (x.n.parent ? x.n.parent.la : ''));
    const chunk = chunks.find((c) => c.items.includes(x));
    const first = chunk && chunk.items[0] === x;
    let body;
    if (Q.stage === 4) {
      body = `<form class="ar-type" id="arType" autocomplete="off"><input id="arIn" placeholder="Latin name – e.g. ${esc(CFG.example)}" spellcheck="false" autocapitalize="off" autocorrect="off"><button class="ar-btn go" type="submit">Check</button></form>
        <div class="ar-row"><button type="button" class="ar-btn" data-act="letter">🔤 Next letter</button><button type="button" class="ar-btn" data-act="give">🏳️ Show</button></div><div id="arHint"></div>`;
    } else {
      const sameCh = Q.order.slice(1).map((o) => o.n).filter((n) => n.la !== x.n.la);
      const sibs = shuffle((x.parent ? x.parent.kids : []).map((k) => k.n).filter((n) => n.la !== x.n.la && !shown.has(n.id)));
      const opts = [x.n];
      for (const n of [...sibs, ...shuffle(sameCh)]) { if (opts.length >= 4) break; if (!opts.some((o) => o.la === n.la)) opts.push(n); }
      body = `<div class="ar-opts">${shuffle(opts).map((o) => `<button type="button" class="ar-opt" data-ans="${o.id}">${esc(short(o.la))}</button>`).join('')}</div>`;
    }
    $('#arPanel').innerHTML = `<div class="ar-step">
      <div class="ar-step-h">${STAGES[Q.stage]} · ${Q.i} / ${Q.order.length - 1}<span class="ar-miss">${Q.miss.length ? ` · ${Q.miss.length} mistake${Q.miss.length > 1 ? 's' : ''}` : ''}</span></div>
      <div class="ar-progress"><i style="width:${Math.round(((Q.i - 1) / (Q.order.length - 1)) * 100)}%"></i></div>
      <p class="ar-q">${first ? `<b>${esc(par)}</b> now gives its branches. ` : ''}${first ? 'Which is the' : 'And the'} <b>${ordinal(chunk.items.indexOf(x) + 1)}</b> branch of <b>${esc(par)}</b>?</p>
      ${first && chunk.hook && Q.stage === 2 ? `<div class="ar-hook">💡 ${esc(chunk.hook)}</div>` : ''}
      ${body}<div id="arFb"></div></div>`;
    if (Q.stage === 4) { const inp = $('#arIn'); if (matchMedia('(pointer:fine)').matches) inp.focus(); $('#arType').onsubmit = (e) => { e.preventDefault(); checkTyped(); }; }
  }
  const ordinal = (n) => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', '13th', '14th', '15th'][n] || n + 'th';
  function nrm(s) {
    let t = String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\([^)]*\)/g, ' ');
    t = t.replace(/\barteriae\b/g, 'aa').replace(/\barteria\b/g, 'a').replace(/\bvenae\b/g, 'vv').replace(/\bvena\b/g, 'v').replace(/\bnervi\b/g, 'nn').replace(/\bnervus\b/g, 'n').replace(/\brami\b/g, 'rr').replace(/\bramus\b/g, 'r').replace(/\bteria\b/g, 'a');
    t = t.replace(/\baa\./g, 'aa ').replace(/\ba\./g, 'a ').replace(/\bvv\./g, 'vv ').replace(/\bv\./g, 'v ').replace(/\bnn\./g, 'nn ').replace(/\bn\./g, 'n ').replace(/\brr\./g, 'rr ').replace(/\br\./g, 'r ');
    t = t.replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    return t;
  }
  const bare = (t) => t.replace(/^(a|aa|v|vv|n|nn|r|rr|truncus|arcus) /, '');
  function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
  function grade(input, n) {
    const x = nrm(input); if (!x) return 'empty';
    const forms = [n.la, ...(n.alt || []), n.la.replace(/ \/.*$/, ''), n.la.replace(/ \(.*\)$/, '')].map(nrm);
    if (forms.includes(x)) return 'exact';
    if (forms.some((f) => bare(f) === bare(x))) return 'prefix';
    if (nrm(n.en.replace(/\(.*\)/, '')) === x) return 'english';
    const best = Math.min(...forms.map((f) => lev(bare(x), bare(f))));
    const len = Math.max(...forms.map((f) => bare(f).length));
    const tol = len > 14 ? 2 : len > 5 ? 1 : 0;
    if (best <= tol) {
      const clash = Q.order.some((o) => o.n !== n && lev(bare(x), bare(nrm(o.n.la))) <= best);
      if (!clash) return 'spell';
    }
    return 'wrong';
  }
  function placed(good, note) {
    const x = Q.x; Q.answered = true;
    if (!good && !Q.miss.includes(x.n)) Q.miss.push(x.n);
    shown.add(x.n.id); x.n._new = true;
    sfx(good ? 'good' : 'bad');
    renderTree({ ghost: Q.stage === 2 });
    $('#arFb').innerHTML = `<div class="ar-fb ${good ? 'ok' : 'bad'}"><b>${good ? (Q.letters ? 'Alhamdulillah – with a little help ✅' : 'Alhamdulillah ✅') : note || 'Astaghfirullah – not this one ❌'}</b>
      <div class="ar-fb-la">${esc(x.n.la)}</div><div class="muted">${esc(x.n.en)}</div>
      <div class="ar-fb-sup"><b>${esc(CFG.sup)}:</b> ${esc(x.n.sup)}</div>${x.n.why ? `<div class="ar-why-s">🩺 ${esc(x.n.why)}</div>` : ''}
      <div class="ar-row"><button type="button" class="ar-btn go" data-act="next" id="arNext">Next ›</button></div></div>`;
    root.querySelectorAll('.ar-opt').forEach((b) => { b.disabled = true; if (b.dataset.ans === x.n.id) b.classList.add('ok'); });
    if (Q.stage === 4) { const i = $('#arIn'); if (i) i.disabled = true; }
    setTimeout(() => $('#arNext')?.focus(), 30);
    showInfo(x.n.id);
  }
  function checkTyped() {
    if (Q.answered) return nextQ();
    const v = $('#arIn').value; const r = grade(v, Q.x.n);
    if (r === 'empty') return;
    if (r === 'exact' || r === 'prefix') placed(true);
    else if (r === 'spell') placed(true, null), $('#arFb .ar-fb b').insertAdjacentHTML('afterend', ` <span class="muted">(spelling: you wrote “${esc(v)}”)</span>`);
    else if (r === 'english') placed(false, 'SubhanAllah – that is the English name, write it in Latin 🙂');
    else placed(false);
  }
  function nextQ() { Q.i++; askNext(); }
  function finishStage() {
    const k = Q.stage, m = Q.miss.length, c = chState(cur.id);
    const ok = m <= (k === 4 ? 1 : 2);
    if (ok) {
      const prev = c.st[k];
      c.st[k] = { date: today(), best: prev && prev.best != null ? Math.min(prev.best, m) : m };
      if (k === 4) { c.step = Math.min((c.step ?? -1) + 1, REVIEW.length - 1); c.due = today() + REVIEW[c.step]; }
    } else if (k === 4 && c.step != null) { c.step = 0; c.due = today() + 1; }
    save(S); renderChapters();
    if (ok) { sfx(k === 4 ? 'win' : 'great'); if (k === 4) G.confetti && G.confetti(); }
    $('#arPanel').innerHTML = `<div class="ar-step"><h3>${ok ? (k === 4 ? 'MashaAllah – you drew the whole tree from memory! 🌟' : 'Alhamdulillah – stage done!') : 'Done – repeat this stage once more.'}</h3>
      <p>${m} mistake${m === 1 ? '' : 's'} in ${Q.order.length - 1} branches.${k === 4 && ok ? ` Next review in ${REVIEW[c.step]} day(s) – drawing it again then makes it permanent.` : ''}</p>
      ${m ? `<p class="muted">Look at these again:</p><ul class="ar-misslist">${Q.miss.map((n) => `<li><button type="button" class="ar-link" data-go="${n.id}">${esc(short(n.la))}</button> – ${esc(n.sup)}</li>`).join('')}</ul>` : ''}
      <div class="ar-row"><button type="button" class="ar-btn" data-stage="${k}">↻ Again</button>${ok && k < 4 ? `<button type="button" class="ar-btn go" data-stage="${k + 1}">${STAGES[k + 1]} ›</button>` : ''}${ok && k === 4 ? nextChapterBtn() : ''}<button type="button" class="ar-btn" data-act="drawmenu">Stages</button></div></div>`;
    Q = null;
  }
  function nextChapterBtn() { const i = CH.indexOf(cur); return i < CH.length - 1 ? `<button type="button" class="ar-btn go" data-ch="${CH[i + 1].id}">Next tree: ${esc(CH[i + 1].title.replace(/^\d+ · /, ''))} ›</button>` : ''; }

  // ---------- 🧭 Pathway: from the heart to the target ----------
  function effKids(n) {
    if (n.next) {
      const c = CH.find((x) => x.id === n.next);
      if (c) { const same = []; const f = (m) => { if (m.la === n.la && m !== n) same.push(m); (m.kids || []).forEach(f); }; f(c.root); const cont = same[0] || c.root; return cont === n ? [] : cont === c.root && c.root.la !== n.la ? [c.root] : (cont.kids || []); }
    }
    return n.kids || [];
  }
  const STARTS = CH.filter((c) => !Object.values(byId).some((n) => n.next === c.id)).map((c) => c.root);
  function pathTo(target) {
    for (const start of STARTS) {
      const seen = new Set();
      const dfs = (n, acc) => { if (seen.has(n)) return null; seen.add(n); const a = [...acc, n]; if (n === target) return a; for (const k of effKids(n)) { const r = dfs(k, a); if (r) return r; } return null; };
      const r = dfs(start, []);
      if (r) return CFG.up ? r.reverse() : r;
    }
    return null;
  }
  function startPath() {
    shown = new Set();
    $('#arStage').innerHTML = '';
    const targets = Object.values(byId).filter((n) => n.q !== 0 && !n.next && !(n.kids || []).length && lvlOf(n) <= S.level && !STARTS.includes(n));
    const t = targets[Math.floor(Math.random() * targets.length)];
    const p = pathTo(t);
    if (!p || p.length < 3) return startPath();
    Q = { kind: 'path', target: p[p.length - 1], path: p, i: 1, miss: 0 };
    renderPath();
  }
  function renderPath(feedback = '') {
    const { path, i } = Q; const target = path[path.length - 1];
    const crumbs = path.slice(0, i).map((n) => `<span class="ar-crumb">${esc(short(n.la))}</span>`).join('<span class="ar-arrow">→</span>');
    let body;
    if (i >= path.length) {
      sfx('great');
      body = `<div class="ar-fb ok"><b>${Q.miss ? 'Arrived – Alhamdulillah ✅' : 'MashaAllah – perfect route! 🌟'}</b><div>${path.length - 1} steps from <b>${esc(short(path[0].la))}</b> to <b>${esc(short(path[path.length - 1].la))}</b>${Q.miss ? `, ${Q.miss} wrong turn${Q.miss > 1 ? 's' : ''}` : ''}.</div><div class="ar-fb-sup"><b>${esc(CFG.sup)}:</b> ${esc(target.sup)}</div>${target.why ? `<div class="ar-why-s">🩺 ${esc(target.why)}</div>` : ''}<div class="ar-row"><button type="button" class="ar-btn go" data-act="path">New route ›</button></div></div>`;
      const b = S.pathBest = S.pathBest || { n: 0, perfect: 0 }; b.n++; if (!Q.miss) b.perfect++; save(S);
    } else {
      const here = path[i - 1], right = path[i];
      let ks;
      if (CFG.up) { const pr = path[i + 1]; ks = pr ? effKids(pr).filter((k) => lvlOf(k) <= S.level || k === right) : [right]; if (right.parent) ks = [...ks, ...(right.parent.kids || [])]; ks = ks.filter((k) => k !== here); if (!ks.includes(right)) ks.push(right); }
      else ks = effKids(here).filter((k) => lvlOf(k) <= S.level || k === right || (k.kids || []).length);
      let opts = ks.slice();
      if (opts.length < 2) { const others = shuffle(Object.values(byId).filter((n) => n.la !== right.la && n.depth > 0)).slice(0, 2); opts = [...opts, ...others]; }
      body = `<p class="ar-q">You are in <b>${esc(short(here.la))}</b>. ${CFG.up ? `Where does the blood flow next on its way back to <b>${esc(short(path[path.length - 1].la))}</b>?` : `Where do you turn to reach <b>${esc(short(target.la))}</b>?`}</p>
        <div class="ar-opts">${shuffle(opts.filter((o, j, a) => a.findIndex((z) => z.la === o.la) === j)).slice(0, 8).map((o) => `<button type="button" class="ar-opt" data-path="${o.id}">${esc(short(o.la))}</button>`).join('')}</div>`;
    }
    $('#arPanel').innerHTML = `<div class="ar-step"><div class="ar-step-h">🧭 ${CFG.up ? `From <b>${esc(short(path[0].la))}</b> <span class="muted">(${esc(path[0].en)})</span> back to the heart` : `Route from ${esc(short(path[0].la))} to <b>${esc(short(target.la))}</b> <span class="muted">(${esc(target.en)})</span>`}</div>
      <div class="ar-crumbs">${crumbs}</div>${feedback}${body}
      ${S.pathBest ? `<p class="muted small">Routes done: ${S.pathBest.n} · perfect: ${S.pathBest.perfect}</p>` : ''}</div>`;
    $('#arInfo').innerHTML = infoHTML(path[Math.min(i, path.length) - 1]);
  }
  function choosePath(id) {
    const right = Q.path[Q.i], n = byId[id];
    if (n === right || n.la === right.la) { sfx('good'); Q.i++; renderPath(); }
    else { sfx('bad'); Q.miss++; renderPath(`<div class="ar-fb bad"><b>Not this way</b> – ${esc(short(n.la))}: ${esc(n.sup.charAt(0).toLowerCase() + n.sup.slice(1))}</div>`); }
  }

  // ---------- 🩺 Supply quiz: what does it supply? ----------
  function startSupply() {
    shown = new Set(); $('#arStage').innerHTML = '';
    const pool = Object.values(byId).filter((n) => n.q !== 0 && lvlOf(n) <= S.level && n.sup && !n.next && n.depth > 0);
    Q = { kind: 'supply', pool: shuffle(pool).slice(0, 10), i: 0, ok: 0 };
    askSupply();
  }
  function askSupply() {
    if (Q.i >= Q.pool.length) {
      const r = Q.ok; sfx(r >= 8 ? 'win' : 'great');
      S.supplyBest = Math.max(S.supplyBest || 0, r); save(S);
      $('#arPanel').innerHTML = `<div class="ar-step"><h3>${r >= 8 ? 'MashaAllah! 🌟' : 'Alhamdulillah – keep going 💪'}</h3><p>${r} / ${Q.pool.length} correct · best ${S.supplyBest} / 10</p><div class="ar-row"><button type="button" class="ar-btn go" data-act="supply">New round ›</button></div></div>`;
      return;
    }
    const n = Q.pool[Q.i];
    const others = shuffle(Object.values(byId).filter((m) => m.q !== 0 && m.la !== n.la && m.depth > 0 && !m.next && lvlOf(m) <= S.level && (m.ch === n.ch || Math.random() < 0.3))).slice(0, 3);
    $('#arPanel').innerHTML = `<div class="ar-step"><div class="ar-step-h">🩺 ${esc(CFG.ask)} · ${Q.i + 1} / ${Q.pool.length}</div>
      <p class="ar-q ar-supq">“${esc(n.sup)}”</p>
      <div class="ar-opts">${shuffle([n, ...others]).map((o) => `<button type="button" class="ar-opt" data-sup="${o.id}">${esc(short(o.la))}</button>`).join('')}</div><div id="arFb"></div></div>`;
  }
  function chooseSupply(id, btn) {
    if (Q.answered) return; Q.answered = true;
    const n = Q.pool[Q.i], good = id === n.id;
    if (good) Q.ok++;
    sfx(good ? 'good' : 'bad');
    root.querySelectorAll('[data-sup]').forEach((b) => { b.disabled = true; if (b.dataset.sup === n.id) b.classList.add('ok'); });
    if (!good) btn.classList.add('bad');
    $('#arFb').innerHTML = `<div class="ar-fb ${good ? 'ok' : 'bad'}"><b>${good ? 'Alhamdulillah ✅' : 'Astaghfirullah ❌'}</b> <span class="ar-fb-la">${esc(n.la)}</span> <span class="muted">– ${esc(CFG.from.toLowerCase())} ${esc(short(n.parent ? n.parent.la : ''))}</span>${n.why ? `<div class="ar-why-s">🩺 ${esc(n.why)}</div>` : ''}<div class="ar-row"><button type="button" class="ar-btn go" data-act="snext" id="arNext">Next ›</button></div></div>`;
    $('#arInfo').innerHTML = infoHTML(n);
    setTimeout(() => $('#arNext')?.focus(), 30);
  }

  // ---------- events ----------
  // picture of the chapter in the body → enlarge
  root.addEventListener('click', (e) => { const z = e.target.closest('[data-zoom]'); if (z) { e.stopPropagation(); window.MAZoom && window.MAZoom(z.dataset.zoom, z.dataset.cap, BASE + 'explore/?q=' + encodeURIComponent(z.dataset.q || '')); } }, true);
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button, g.ar-node');
    if (!t) return;
    if (t.matches('g.ar-node')) { if (t.classList.contains('on')) showInfo(t.dataset.id); return; }
    const d = t.dataset;
    if (d.mode) return startMode(d.mode);
    if (d.ch) return setChapter(CH.find((c) => c.id === d.ch));
    if (d.level) { S.level = +d.level; save(S); root.querySelectorAll('[data-level]').forEach((b) => b.classList.toggle('on', +b.dataset.level === S.level)); return setChapter(cur); }
    if (d.go) { showInfo(d.go); $('#arInfo').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (d.stage) return startStage(+d.stage);
    if (d.ans && Q && !Q.answered) { const good = d.ans === Q.x.n.id || byId[d.ans].la === Q.x.n.la; if (!good) t.classList.add('bad'); return placed(good); }
    if (d.path && Q) return choosePath(d.path);
    if (d.sup && Q) return chooseSupply(d.sup, t);
    switch (d.act) {
      case 'lnext': return revealChunk(Math.min(learnStep + 1, chunks.length - 1));
      case 'lprev': { const keep = learnStep - 1; startLearn(); for (let i = 1; i <= keep; i++) { chunks[i].items.forEach((x) => shown.add(x.n.id)); } learnStep = keep; return revealChunk(keep); }
      case 'lall': chunks.forEach((c) => c.items.forEach((x) => shown.add(x.n.id))); learnStep = chunks.length - 1; return revealChunk(chunks.length - 1);
      case 'todraw': return startMode('draw');
      case 'drawmenu': return renderDrawMenu();
      case 'next': return nextQ();
      case 'letter': { const n = Q.x.n; Q.letters++; const sh = short(n.la); $('#arHint').innerHTML = `<div class="ar-hint">🔤 <code>${esc(sh.slice(0, Q.letters))}${esc(sh.slice(Q.letters).replace(/[^\s.]/g, '_'))}</code></div>`; return; }
      case 'give': return placed(false, 'Here it is – read it, it comes again in the next round 📖');
      case 'path': return startPath();
      case 'supply': return startSupply();
      case 'snext': Q.i++; Q.answered = false; return askSupply();
    }
  });
  root.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('g.ar-node')) showInfo(e.target.dataset.id); });
  const snd = $('#arSound'); if (snd && G.sound) G.sound(snd);

  // ---------- start ----------
  root.querySelectorAll('[data-level]').forEach((b) => b.classList.toggle('on', +b.dataset.level === S.level));
  const p = new URLSearchParams(location.search);
  mode = ['learn', 'draw', 'path', 'supply'].includes(p.get('mode')) ? p.get('mode') : 'learn';
  setChapter(CH.find((c) => c.id === p.get('tree')) || CH.find((c) => isDue(c.id)) || CH[0]);
})();
