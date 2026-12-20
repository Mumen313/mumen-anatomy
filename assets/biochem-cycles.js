// Biochemistry Cycles – Mumen Anatomy. Explore · Put in order · Fill the gap · Facts quiz · From memory.
// Progress (best scores, review box, due date) stays in this browser: localStorage "ma-biochem-cycles".
(() => {
  const root = document.getElementById('bcg');
  const D = window.BC_DATA;
  if (!root || !D) return;
  const KEY = 'ma-biochem-cycles';
  const GAPS = [1, 3, 7, 14, 30, 60]; // days until the next "from memory" review
  const DAY = 864e5;
  const MODES = [['explore', '🗺️', 'Explore'], ['order', '🔢', 'Put in order'], ['gap', '🧩', 'Fill the gap'], ['quiz', '⚡', 'Facts quiz'], ['mem', '🧠', 'From memory']];
  const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = (a) => [...new Set(a.map((x) => String(x).trim()))];
  const byId = Object.fromEntries(D.pathways.map((p) => [p.id, p]));
  const allEnz = uniq(D.pathways.flatMap((p) => p.steps.map((s) => s.e)));
  const allProd = uniq(D.pathways.flatMap((p) => p.steps.map((s) => s.t)));

  // ---------- progress ----------
  let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { S = {}; }
  S.p ||= {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} maReport(true); };
  function maReport(active) {
    if (!window.MAReport) return;
    const P = D.pathways, sc = (p) => { const r = S.p[p.id] || { best: {}, box: -1 }; const b = r.best || {};
      const m = ((b.order || 0) + (b.gap || 0) + (b.quiz || 0) + 2 * (b.mem || 0)) / 500; const overdue = r.box >= 0 && r.due && Date.now() - r.due > 14 * 864e5; return Math.min(1, m) * (overdue ? 0.8 : 1); };
    window.MAReport('biochem', { name: 'Biochemistry Cycles', href: 'games/biochem-cycles/', subject: 'biochemistry', year: 2,
      total: P.length, done: P.filter((p) => S.p[p.id] && Object.keys(S.p[p.id].best || {}).length).length,
      mastered: P.filter((p) => (S.p[p.id] || {}).box >= 1).length, due: P.filter((p) => { const r = S.p[p.id]; return r && r.box >= 0 && r.due <= Date.now(); }).length,
      score: P.reduce((a, p) => a + sc(p), 0) / (P.length || 1),
      areas: P.map((p) => ({ name: 'Pathway · ' + p.name, score: sc(p), n: p.steps.length, href: 'games/biochem-cycles/?p=' + p.id })) }, active);
  }
  setTimeout(() => maReport(false), 0);
  const rec = (id) => (S.p[id] ||= { best: {}, box: -1, due: 0 });
  const mastery = (id) => { const b = rec(id).best; return Math.round(((b.order || 0) + (b.gap || 0) + (b.quiz || 0) + 2 * (b.mem || 0)) / 5); };
  const isDue = (id) => { const r = rec(id); return r.box >= 0 && r.due <= Date.now(); };
  const setBest = (id, mode, score) => { const r = rec(id); r.best[mode] = Math.max(r.best[mode] || 0, score); r.last = Date.now(); save(); };

  // ---------- state ----------
  const q = new URLSearchParams(location.search);
  let cur = byId[q.get('p')] || null;
  let mode = MODES.some((m) => m[0] === q.get('m')) ? q.get('m') : 'explore';
  let G = null; // running game state
  let sel = -1; // selected step in explore
  let hideNames = false;

  const go = (p, m = 'explore') => {
    cur = p; mode = m; sel = -1; G = null; hideNames = false;
    const u = new URL(location.href);
    if (p) { u.searchParams.set('p', p.id); u.searchParams.set('m', m); } else { u.searchParams.delete('p'); u.searchParams.delete('m'); }
    history.replaceState(null, '', u);
    render();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ---------- drawing ----------
  const wrap = (t, n = 18) => { const w = String(t).split(' '); const out = ['']; for (const x of w) { if ((out[out.length - 1] + ' ' + x).trim().length > n && out[out.length - 1]) out.push(x); else out[out.length - 1] = (out[out.length - 1] + ' ' + x).trim(); } return out.slice(0, 3); };
  const gainBadges = (s) => (s.g || []).map((g) => `<span class="bc-g ${/^−|used/.test(g) ? 'cost' : 'gain'}">${esc(g)}</span>`).join('');
  const keyBadge = (s) => (s.k === 'rl' ? '<span class="bc-k rl" title="Rate-limiting and irreversible">★ rate-limiting</span>' : s.k === 'irr' ? '<span class="bc-k" title="Irreversible">⇥ irreversible</span>' : '');

  // opts: shown(i) → product visible? enz(i) → enzyme visible? active index
  function diagram(p, o = {}) {
    const shown = o.shown || (() => true);
    const enz = o.enz || (() => true);
    const act = o.active ?? -1;
    const main = p.steps.map((s, i) => ({ s, i })).filter(({ s }) => !(p.cyclic && s.x));
    const side = p.cyclic ? p.steps.map((s, i) => ({ s, i })).filter(({ s }) => s.x) : [];
    const label = (i) => (shown(i) ? esc(p.steps[i].t) : '<span class="bc-q">?</span>');
    const enzT = (i) => (enz(i) ? esc(p.steps[i].e) : '<span class="bc-q">…</span>');
    let html = '';
    const lane = (items, cls = '') => {
      let h = `<ol class="bc-lane ${cls}">`;
      let prev = null, prevI = -1;
      for (const { s, i } of items) {
        const extra = prev && s.f.startsWith(prev) ? s.f.slice(prev.length).replace(/^\s*\+\s*/, '').trim() : '';
        const fromVis = prevI < 0 || shown(prevI); // never give away a hidden product through the next "from"
        const fromT = fromVis ? esc(s.f) : '<span class="bc-q">?</span>';
        if (!prev || (!s.f.startsWith(prev) && !s.x)) h += `<li class="bc-node from">${fromT}</li>`;
        if (s.x && prev && !s.f.startsWith(prev)) h += `<li class="bc-node from side">${fromT}</li>`;
        h += `<li class="bc-arrow${i === act ? ' on' : ''}${s.x ? ' side' : ''}" data-step="${i}"><span class="bc-ar" aria-hidden="true"></span><span class="bc-al"><span class="bc-num">${i + 1}</span><span class="bc-e">${enzT(i)}</span>${extra && fromVis ? `<span class="bc-in">+ ${esc(extra)}</span>` : ''}${s.c && enz(i) ? `<span class="bc-c">${esc(s.c)}</span>` : ''}${gainBadges(s)}${keyBadge(s)}</span></li>`;
        h += `<li class="bc-node${shown(i) ? '' : ' hid'}${i === act ? ' on' : ''}${s.x ? ' side' : ''}" data-step="${i}">${label(i)}</li>`;
        if (!s.x || cls === 'mini') { prev = s.t; prevI = i; }
      }
      return h + '</ol>';
    };
    if (!p.cyclic) return `<div class="bc-dia lin">${lane(main)}</div>`;
    if (side.length) html += `<div class="bc-side"><b>Before the cycle</b>${lane(side, 'mini')}</div>`;
    // cycle as SVG: products on a circle, numbered arrows; enzymes in the legend list
    const n = main.length, W = 660, C = W / 2, R = 240;
    const ang = (k) => -Math.PI / 2 + (2 * Math.PI * k) / n;
    const pt = (a, r = R) => [C + r * Math.cos(a), C + r * Math.sin(a)];
    let svg = `<svg class="bc-svg" viewBox="0 0 ${W} ${W}" role="img" aria-label="${esc(p.name)} as a cycle"><defs><marker id="bcA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="bc-ah"/></marker></defs>`;
    svg += `<circle cx="${C}" cy="${C}" r="${R}" class="bc-ring"/>`;
    main.forEach(({ s, i }, k) => {
      const gap = Math.min(0.3, Math.PI / n * 0.62), a0 = ang(k - 1) + gap, a1 = ang(k) - gap;
      const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
      svg += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" class="bc-arc${i === act ? ' on' : ''}" marker-end="url(#bcA)"/>`;
      const [nx, ny] = pt((a0 + a1) / 2);
      svg += `<g class="bc-badge${i === act ? ' on' : ''}" data-step="${i}"><circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="15"/><text x="${nx.toFixed(1)}" y="${(ny + 5).toFixed(1)}">${i + 1}</text></g>`;
      const [tx, ty] = pt(ang(k));
      const lines = shown(i) ? wrap(s.t, 15) : ['?'];
      const h = 18 + lines.length * 17;
      svg += `<g class="bc-cnode${shown(i) ? '' : ' hid'}${i === act ? ' on' : ''}" data-step="${i}"><rect x="${(tx - 72).toFixed(1)}" y="${(ty - h / 2).toFixed(1)}" width="144" height="${h}" rx="12"/>${lines.map((l, j) => `<text x="${tx.toFixed(1)}" y="${(ty - h / 2 + 22 + j * 17).toFixed(1)}">${esc(l)}</text>`).join('')}</g>`;
    });
    svg += `<text x="${C}" y="${C - 6}" class="bc-mid">${esc(p.name.replace(/\s*\(.*\)/, ''))}</text><text x="${C}" y="${C + 18}" class="bc-mid2">${esc((p.where || '').split(/[·(]/)[0].trim())}</text></svg>`;
    const legend = `<ol class="bc-legend">${main.map(({ s, i }) => `<li class="${i === act ? 'on' : ''}" data-step="${i}"><span class="bc-num">${i + 1}</span><span><span class="bc-e">${enzT(i)}</span>${s.c && enz(i) ? ` <span class="bc-c">${esc(s.c)}</span>` : ''} ${gainBadges(s)}${keyBadge(s)}</span></li>`).join('')}</ol>`;
    return `<div class="bc-dia cyc">${html}${svg}${legend}</div>`;
  }

  // ---------- views ----------
  function home() {
    const due = D.pathways.filter((p) => isDue(p.id));
    const started = D.pathways.filter((p) => mastery(p.id) > 0).length;
    const card = (p) => {
      const m = mastery(p.id), r = rec(p.id);
      const badge = isDue(p.id) ? '<span class="bc-due">Review due</span>' : r.box >= 0 ? `<span class="bc-ok">✓ next review ${new Date(r.due).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span>` : m ? '' : '<span class="bc-new">New</span>';
      return `<button type="button" class="bc-card" data-open="${p.id}"><span class="bc-card-t">${esc(p.name)}</span><span class="bc-card-s">${p.steps.length} steps · ${esc(p.lec)}${p.cyclic ? ' · cycle' : ''}</span><span class="bc-bar"><i style="width:${m}%"></i></span><span class="bc-card-m">${m}% mastered ${badge}</span></button>`;
    };
    return `<div class="bc-home">
<div class="bc-stats"><span><b>${D.pathways.length}</b> pathways</span><span><b>${started}</b> started</span><span><b>${due.length}</b> due for review</span>${due.length ? `<button type="button" class="bc-btn go" data-open="${due[0].id}" data-mode="mem">🧠 Review now: ${esc(due[0].name)} ›</button>` : ''}</div>
<p class="bc-tip"><b>How to learn a pathway:</b> 🗺️ explore it once → 🔢 put the steps in order → 🧩 fill the gaps → ⚡ facts quiz → 🧠 rebuild it from memory. With ≤ 1 mistake from memory the game schedules your next review (1, 3, 7, 14, 30, 60 days) – that is how it stays for the exam.</p>
${D.groups.map(([g, t]) => `<section class="bc-grp"><h2>${esc(t)}</h2><div class="bc-cards">${D.pathways.filter((p) => p.group === g).map(card).join('')}</div></section>`).join('')}
<div class="bc-row"><button type="button" class="bc-btn" data-reset>Reset my progress</button></div></div>`;
  }

  function summary(p) {
    return `<div class="bc-sum"><h3>${esc(p.name)}</h3>
<p class="bc-why">${esc(p.why)}</p>
<dl><dt>📍 Where</dt><dd>${esc(p.where)}</dd><dt>⚖️ Net equation</dt><dd class="bc-eq">${esc(p.net)}</dd><dt>🔋 Energy</dt><dd>${esc(p.energy)}</dd><dt>🎛️ Regulation</dt><dd>${esc(p.reg)}</dd><dt>💡 Memory hook</dt><dd>${esc(p.hook)}</dd></dl>
${p.clinic?.length ? `<div class="bc-clin"><b>🩺 Clinic</b><ul>${p.clinic.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>` : ''}
<p class="mute small">Tap a step in the diagram to see its enzyme, cofactors, regulation and clinic.</p></div>`;
  }
  function stepInfo(p, i) {
    const s = p.steps[i];
    return `<div class="bc-sum"><div class="eyebrow">Step ${i + 1} of ${p.steps.length}</div><h3>${esc(s.f)} → ${esc(s.t)}</h3>
<dl><dt>🧪 Enzyme</dt><dd><b>${esc(s.e)}</b> ${keyBadge(s)}</dd>${s.c ? `<dt>🔩 Cofactors / needs</dt><dd>${esc(s.c)}</dd>` : ''}${s.g?.length ? `<dt>🔋 Gives / costs</dt><dd>${gainBadges(s)}</dd>` : ''}${s.reg ? `<dt>🎛️ Regulation</dt><dd>${esc(s.reg)}</dd>` : ''}${s.cl ? `<dt>🩺 Clinic</dt><dd>${esc(s.cl)}</dd>` : ''}${s.h ? `<dt>💡 Remember</dt><dd>${esc(s.h)}</dd>` : ''}</dl>
<div class="bc-row"><button type="button" class="bc-btn" data-sel="${i - 1}" ${i ? '' : 'disabled'}>‹ Previous</button><button type="button" class="bc-btn" data-sel="-1">Summary</button><button type="button" class="bc-btn go" data-sel="${i + 1}" ${i < p.steps.length - 1 ? '' : 'disabled'}>Next step ›</button></div></div>`;
  }

  function explore(p) {
    return `<div class="bc-tools"><label><input type="checkbox" data-hide ${hideNames ? 'checked' : ''}> Hide the molecules (test yourself – tap a “?” to reveal)</label></div>
<div class="bc-main"><div>${diagram(p, { shown: (i) => !hideNames || (G?.rev || new Set()).has(i), active: sel })}</div><aside class="bc-panel">${sel >= 0 ? stepInfo(p, sel) : summary(p)}</aside></div>`;
  }

  // ----- quiz helpers -----
  const opts = (right, pool, n = 4) => shuffle([right, ...shuffle(uniq(pool).filter((x) => x !== String(right).trim())).slice(0, n - 1)]);
  const fb = (ok, extra = '') => `<div class="bc-fb ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Alhamdulillah ✅' : 'Astaghfirullah ❌'}</b>${extra ? `<div>${extra}</div>` : ''}</div>`;

  function gapQuestions(p) {
    const qs = [];
    p.steps.forEach((s, i) => {
      qs.push({ i, q: `${s.f} → <b>${esc(s.t)}</b><br>Which enzyme?`, a: s.e, o: opts(s.e, [...p.steps.map((x) => x.e), ...allEnz]), why: s.h || s.reg || '' });
      qs.push({ i, q: `${s.f} —[ <b>${esc(s.e)}</b> ]→ ?`, a: s.t, o: opts(s.t, [...p.steps.map((x) => x.t), ...allProd]), why: s.h || '' });
      if (s.g?.length) { const pool = uniq(D.pathways.flatMap((x) => x.steps.flatMap((y) => y.g || []))); qs.push({ i, q: `<b>${esc(s.e)}</b> (${esc(s.f)} → ${esc(s.t)}): what does this step give or cost?`, a: s.g[0], o: opts(s.g[0], pool.filter((x) => !s.g.includes(x))), why: s.h || '' }); }
    });
    return shuffle(qs).slice(0, Math.min(10, Math.max(6, p.steps.length + 2)));
  }
  function quizQuestions(p) {
    const qs = [];
    const rl = p.steps.find((s) => s.k === 'rl');
    if (rl) qs.push({ q: `Which enzyme is the rate-limiting (key regulated) step of <b>${esc(p.name)}</b>?`, a: rl.e, o: opts(rl.e, p.steps.filter((s) => s !== rl).map((s) => s.e).concat(allEnz)), why: rl.reg || '' });
    const irr = p.steps.filter((s) => s.k);
    const rev = p.steps.filter((s) => !s.k && !s.x);
    if (irr.length && rev.length >= 3) { const s = irr[Math.floor(Math.random() * irr.length)]; qs.push({ q: `Which of these steps is <b>irreversible</b>?`, a: s.e, o: opts(s.e, rev.map((x) => x.e)), why: 'Irreversible steps are where the pathway is controlled – the opposite pathway needs other enzymes there.' }); }
    qs.push({ q: `Where does <b>${esc(p.name)}</b> take place?`, a: p.where, o: opts(p.where, D.pathways.filter((x) => x.where !== p.where).map((x) => x.where)), why: '' });
    qs.push({ q: `Energy balance of <b>${esc(p.name)}</b>?`, a: p.energy, o: opts(p.energy, D.pathways.filter((x) => x !== p).map((x) => x.energy)), why: p.net });
    for (const g of ['NADH', 'FADH₂', 'ATP', 'GTP', 'CO₂', 'NADPH']) {
      const hits = p.steps.filter((s) => (s.g || []).some((x) => x.startsWith('+') && x.includes(g)));
      if (hits.length === 1 && p.steps.length > 3) qs.push({ q: `Which step of <b>${esc(p.name)}</b> gives <b>${g}</b>?`, a: hits[0].e, o: opts(hits[0].e, p.steps.filter((s) => s !== hits[0]).map((s) => s.e)), why: hits[0].h || '' });
    }
    p.steps.filter((s) => s.cl).forEach((s) => qs.push({ q: `🩺 “${esc(s.cl)}” – which enzyme is this about?`, a: s.e, o: opts(s.e, p.steps.filter((x) => x !== s).map((x) => x.e).concat(allEnz)), why: '' }));
    for (const [qq, a, ...rest] of p.qs || []) { const why = rest.pop(); qs.push({ q: esc(qq), a, o: shuffle([a, ...rest]), why }); }
    return shuffle(qs).slice(0, 8);
  }

  function mcq(p, title) {
    const Q = G.list[G.k];
    if (!Q) return finish(p, title);
    return `<div class="bc-main"><div>${diagram(p, { shown: (i) => mode !== 'gap' || Q.i === undefined || G.ans !== undefined || i !== Q.i, enz: (i) => mode !== 'gap' || Q.i === undefined || G.ans !== undefined || i !== Q.i, active: Q.i ?? -1 })}</div>
<aside class="bc-panel"><div class="bc-prog">${title} · question ${G.k + 1} of ${G.list.length} · ${G.right} right</div><p class="bc-qq">${Q.q}</p>
<div class="bc-opts">${Q.o.map((o, j) => `<button type="button" class="bc-opt${G.ans !== undefined ? (o === Q.a ? ' right' : j === G.ans ? ' wrong' : '') : ''}" data-ans="${j}" ${G.ans !== undefined ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
${G.ans !== undefined ? `${fb(Q.o[G.ans] === Q.a, Q.o[G.ans] === Q.a ? esc(Q.why || '') : `Right answer: <b>${esc(Q.a)}</b>${Q.why ? '<br>' + esc(Q.why) : ''}`)}<div class="bc-row"><button type="button" class="bc-btn go" data-next>Next ›</button></div>` : ''}</aside></div>`;
  }

  function finish(p, title, extra = '') {
    const score = G.score ?? Math.round((100 * G.right) / Math.max(1, G.list.length));
    if (!G.saved) { setBest(p.id, mode, score); G.saved = true; }
    const msg = score === 100 ? 'MashaAllah – perfect! 🌟' : score >= 80 ? 'Alhamdulillah – very good!' : 'Done – repeat it once more, it will stick.';
    const nextMode = MODES[MODES.findIndex((m) => m[0] === mode) + 1];
    return `<div class="bc-end"><h3>${msg}</h3><p>${title}: <b>${score}%</b> · your best: ${rec(p.id).best[mode]}%</p>${extra}
<div class="bc-row"><button type="button" class="bc-btn" data-mode="${mode}">↻ Again</button>${nextMode ? `<button type="button" class="bc-btn go" data-mode="${nextMode[0]}">${nextMode[1]} ${nextMode[2]} ›</button>` : '<button type="button" class="bc-btn go" data-home>All pathways ›</button>'}</div></div>${diagram(p)}`;
  }

  // put in order: tap the products in the order they are made
  function order(p) {
    if (!G) G = { pos: 0, miss: 0, pool: shuffle(p.steps.map((s, i) => ({ t: s.t, i }))), last: null };
    const n = p.steps.length;
    if (G.pos >= n) { G.score ??= Math.round((100 * n) / (n + G.miss)); return finish(p, 'Put in order', `<p>${G.miss} wrong tap${G.miss === 1 ? '' : 's'}.</p>`); }
    const s = p.steps[G.pos];
    return `<div class="bc-main"><div>${diagram(p, { shown: (i) => i < G.pos, enz: (i) => i <= G.pos, active: G.pos })}</div>
<aside class="bc-panel"><div class="bc-prog">Put in order · ${G.pos} of ${n} placed · ${G.miss} mistakes</div><p class="bc-qq">Step ${G.pos + 1}: <b>${esc(s.e)}</b> turns <b>${esc(s.f)}</b> into … ?</p>
${G.last ? fb(G.last.ok, G.last.t) : ''}
<div class="bc-chips">${G.pool.map((c, k) => (c.used ? '' : `<button type="button" class="bc-chip" data-chip="${k}">${esc(c.t)}</button>`)).join('')}</div></aside></div>`;
  }

  // from memory: product, then enzyme, step by step, nothing visible ahead
  function mem(p) {
    if (!G) G = { pos: 0, part: 't', miss: 0, last: null };
    const n = p.steps.length;
    if (G.pos >= n) {
      if (G.score === undefined) {
        G.score = Math.round((100 * 2 * n) / (2 * n + G.miss));
        const r = rec(p.id);
        if (G.miss <= 1) { r.box = Math.min(GAPS.length - 1, r.box + 1); r.due = Date.now() + GAPS[r.box] * DAY; } else { r.box = 0; r.due = Date.now() + DAY; }
        save();
      }
      const r = rec(p.id);
      return finish(p, 'From memory', `<p>${G.miss} mistake${G.miss === 1 ? '' : 's'}. ${G.miss <= 1 ? `Next review in <b>${GAPS[r.box]} day${GAPS[r.box] === 1 ? '' : 's'}</b> – come back then.` : 'Review again <b>tomorrow</b> (≤ 1 mistake moves you up).'}</p>`);
    }
    const s = p.steps[G.pos];
    if (!G.o) G.o = G.part === 't' ? opts(s.t, [...p.steps.map((x) => x.t), ...allProd], 6) : opts(s.e, [...p.steps.map((x) => x.e), ...allEnz], 6);
    const ask = G.part === 't' ? `Step ${G.pos + 1}: what comes after <b>${esc(s.f)}</b>?` : `Which enzyme makes <b>${esc(s.t)}</b> from ${esc(s.f)}?`;
    return `<div class="bc-main"><div>${diagram(p, { shown: (i) => i < G.pos || (i === G.pos && G.part === 'e'), enz: (i) => i < G.pos, active: G.pos })}</div>
<aside class="bc-panel"><div class="bc-prog">From memory · step ${G.pos + 1} of ${n} · ${G.miss} mistakes</div><p class="bc-qq">${ask}</p>${G.last ? fb(G.last.ok, G.last.t) : ''}
<div class="bc-opts">${G.o.map((o, j) => `<button type="button" class="bc-opt" data-mem="${j}">${esc(o)}</button>`).join('')}</div></aside></div>`;
  }

  function pathwayView(p) {
    const tabs = MODES.map(([m, ic, t]) => `<button type="button" data-mode="${m}" class="${m === mode ? 'on' : ''}">${ic} ${t}${rec(p.id).best[m] ? ` <small>${rec(p.id).best[m]}%</small>` : ''}</button>`).join('');
    let body = '';
    if (mode === 'explore') body = explore(p);
    if (mode === 'order') body = order(p);
    if (mode === 'gap') { G ||= { list: gapQuestions(p), k: 0, right: 0 }; body = mcq(p, 'Fill the gap'); }
    if (mode === 'quiz') { G ||= { list: quizQuestions(p), k: 0, right: 0 }; body = mcq(p, 'Facts quiz'); }
    if (mode === 'mem') body = mem(p);
    return `<div class="bc-head"><button type="button" class="bc-back" data-home>‹ All pathways</button><h2>${esc(p.name)}</h2><span class="bc-chip0">${esc(p.lec)}</span><span class="bc-chip0">${mastery(p.id)}% mastered</span></div>
<div class="px-modes bc-tabs" role="group" aria-label="Mode">${tabs}</div>${body}`;
  }

  function render() { root.innerHTML = cur ? pathwayView(cur) : home(); }

  // ---------- events ----------
  root.addEventListener('click', (ev) => {
    const t = ev.target.closest('button, [data-step], input');
    if (!t) return;
    const d = t.dataset;
    if (d.open) return go(byId[d.open], d.mode || 'explore');
    if ('home' in d) return go(null);
    if ('reset' in d) { if (confirm('Delete your progress for all pathways on this device?')) { S = { p: {} }; save(); render(); } return; }
    if (d.mode && cur) { mode = d.mode; G = null; sel = -1; const u = new URL(location.href); u.searchParams.set('m', mode); history.replaceState(null, '', u); return render(); }
    if (!cur) return;
    if ('hide' in d) { hideNames = t.checked; G = { rev: new Set() }; return render(); }
    if (d.sel !== undefined) { sel = +d.sel; return render(); }
    if (d.step !== undefined && mode === 'explore') {
      const i = +d.step;
      if (hideNames && !(G?.rev || new Set()).has(i)) { (G ||= { rev: new Set() }).rev ||= new Set(); G.rev.add(i); }
      sel = i; return render();
    }
    if (d.ans !== undefined && G && G.ans === undefined) { G.ans = +d.ans; const Q = G.list[G.k]; if (Q.o[G.ans] === Q.a) G.right++; return render(); }
    if ('next' in d && G) { G.k++; G.ans = undefined; return render(); }
    if (d.chip !== undefined && G) {
      const c = G.pool[+d.chip]; const s = cur.steps[G.pos];
      if (c.t.trim() === s.t.trim()) { c.used = true; G.last = { ok: true, t: `${esc(s.t)}${s.h ? ' – ' + esc(s.h) : ''}` }; G.pos++; }
      else { G.miss++; G.last = { ok: false, t: `<b>${esc(c.t)}</b> is not made by ${esc(s.e)}. Think: what does ${esc(s.f)} become?` }; }
      return render();
    }
    if (d.mem !== undefined && G) {
      const s = cur.steps[G.pos]; const pick = G.o[+d.mem]; const right = G.part === 't' ? s.t : s.e;
      if (pick.trim() === right.trim()) {
        G.last = { ok: true, t: G.part === 't' ? esc(s.t) : `${esc(s.e)}${s.h ? ' – ' + esc(s.h) : ''}` };
        if (G.part === 't') G.part = 'e'; else { G.part = 't'; G.pos++; }
        G.o = null;
      } else { G.miss++; G.last = { ok: false, t: 'Not this one – try again.' }; t.disabled = true; t.classList.add('wrong'); return; }
      return render();
    }
  });
  root.addEventListener('keydown', (ev) => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('g[data-step], li[data-step]')) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

  render();
})();
