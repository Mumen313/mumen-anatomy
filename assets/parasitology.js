// Parasite Hunter – medical parasitology game (Mumen Anatomy). Content: assets/parasitology-data.js
// Modes: home (chapters + readiness), cards, tree, cycles, who-am-I, compare, practical, terms, drill, colloquium, review.
// Progress in localStorage "ma-parasito".
(function () {
  const D = window.PZ_DATA;
  const root = document.getElementById('pz');
  if (!D || !root) return;
  const G = window.MAGame || {};
  const sfx = (k) => { try { G.sfx && G.sfx[k] && G.sfx[k](); } catch {} };
  const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const P = Object.fromEntries(D.p.map((p) => [p.id, p]));
  const CH = Object.fromEntries(D.chapters.map((c) => [c.id, c]));
  const KEY = 'ma-parasito';
  const DAY = () => Math.floor(Date.now() / 864e5);
  const GAPS = [0, 1, 3, 7, 14, 30, 60];

  // ---------- storage ----------
  let S = { q: {}, seen: {}, best: {}, cyc: {}, cmp: {}, prac: {}, who: 0 };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} maReport(true); };
  function maReport(active) {
    if (!window.MAReport || !BANK.length) return;
    const v = (q) => Math.min((S.q[q.id] || {}).b || 0, 3) / 3, avg = (l) => l.reduce((a, q) => a + v(q), 0) / (l.length || 1);
    window.MAReport('parasito', { name: 'Parasite Hunter', href: 'games/parasite-hunter/', subject: 'biology', year: 1,
      total: BANK.length, done: BANK.filter((q) => S.q[q.id]).length, mastered: BANK.filter((q) => ((S.q[q.id] || {}).b || 0) >= 3).length,
      due: BANK.filter((q) => { const r = S.q[q.id]; return r && r.due <= DAY(); }).length, score: avg(BANK),
      areas: D.chapters.map((c) => { const l = BANK.filter((q) => q.ch === c.id); return { name: 'Parasitology · ' + c.name, score: avg(l), n: l.length, href: 'games/parasite-hunter/' }; }).filter((a) => a.n) }, active);
  }
  setTimeout(() => maReport(false), 0);
  function mark(id, ok) {
    const r = S.q[id] || { b: 0, n: 0, ok: 0 };
    r.n++; if (ok) r.ok++;
    r.b = ok ? Math.min(r.b + 1, GAPS.length - 1) : 0;
    r.due = DAY() + (ok ? GAPS[r.b] : 0);
    r.last = ok ? 1 : 0;
    S.q[id] = r; save();
  }

  // ---------- small SVG icons per chapter ----------
  const ICON = {
    amoeba: '<path d="M14 34c-4-10 6-20 14-16 6-10 22-6 20 6 10 4 6 20-4 18-4 8-18 8-20 0-8 2-12-2-10-8z" class="ln"/><circle cx="30" cy="32" r="5" class="hl"/><circle cx="40" cy="26" r="2"/>',
    flag: '<path d="M22 32c0-10 8-16 16-12s10 18 0 22c-8 3-16-2-16-10z" class="ln"/><path d="M20 30C12 28 8 20 4 22M20 34c-8 2-10 10-16 10" class="ln"/><circle cx="34" cy="30" r="4" class="hl"/>',
    spor: '<circle cx="32" cy="32" r="20" class="ln"/><path d="M24 30a8 8 0 1 1 14 6" class="ln"/><circle cx="38" cy="36" r="3" class="hl"/>',
    cil: '<ellipse cx="32" cy="32" rx="16" ry="20" class="ln"/><path d="M32 12V6M44 16l4-4M48 28h6M48 40l5 3M20 16l-4-4M16 28h-6M16 40l-5 3M32 52v6" class="ln"/><path d="M28 30c4-6 10-2 8 4s-10 4-8-4z" class="hl"/>',
    fluke: '<path d="M32 6c12 10 16 28 8 44-3 6-13 6-16 0-8-16-4-34 8-44z" class="ln"/><path d="M32 18v26M32 24l-6 6M32 30l6 6M32 36l-6 6" class="ln"/><circle cx="32" cy="14" r="3" class="hl"/>',
    tape: '<path d="M8 54C14 44 18 40 24 38s10-6 14-12 8-14 18-18" class="ln"/><path d="M20 40l4 4M26 36l4 4M32 30l4 4M38 22l4 4" class="ln"/><circle cx="56" cy="8" r="4" class="hl"/>',
    round: '<path d="M8 40c8-20 20 10 28-10s16 6 20-4" class="ln" stroke-width="5"/><circle cx="56" cy="26" r="3" class="hl"/>',
    tick: '<ellipse cx="32" cy="36" rx="12" ry="15" class="ln"/><circle cx="32" cy="18" r="4" class="hl"/><path d="M20 30l-10-6M20 36H8M20 42l-10 6M44 30l10-6M44 36h12M44 42l10 6" class="ln"/>',
    insect: '<ellipse cx="32" cy="40" rx="6" ry="14" class="ln"/><circle cx="32" cy="22" r="5" class="ln"/><path d="M26 34C14 26 8 30 10 36s10 4 16 0M38 34c12-8 18-4 16 2s-10 4-16 0M30 18l-6-8M34 18l6-8" class="ln"/><circle cx="32" cy="22" r="2" class="hl"/>',
  };
  const icon = (k) => `<svg viewBox="0 0 64 64" class="pz-ic" aria-hidden="true">${ICON[k] || ICON.amoeba}</svg>`;

  // ---------- question bank ----------
  const GRP = { amoebae: 'pro', flagellates: 'pro', sporozoa: 'pro', ciliates: 'pro', flukes: 'worm', tapeworms: 'worm', roundworms: 'worm', arachnids: 'arth', insects: 'arth' };
  const FIELD = {
    inf: (n) => `What is the infective (invasive) form for man of ${n}?`,
    dis: (n, arth) => arth ? `What is the medical significance of ${n}?` : `Which disease is caused by ${n}?`,
    loc: (n) => `Where does ${n} live in the body?`,
    dx: (n) => `How is ${n} diagnosed?`,
    ih: (n) => `What is the intermediate host of ${n}?`,
    dh: (n) => `What is the definitive host of ${n}?`,
    tr: (n) => `How does man get infected with ${n}?`,
  };
  const KEYNOUN = ['egg', 'cyst', 'larva', 'metacercaria', 'sporozoite', 'oocyst', 'trophozoite', 'promastigote', 'trypomastigote', 'plerocercoid', 'cysticercus', 'human', 'man', 'snail', 'cat', 'dog', 'pig', 'cattle', 'sheep', 'anopheles', 'intestine', 'liver', 'duodenum', 'colon', 'muscle', 'blood', 'stool', 'smear', 'bite', 'eating', 'swallowing'];
  const toks = (x) => norm(x).split(' ').map((w) => (w === 'man' ? 'human' : w));
  const dkey = (x) => { const w = norm(String(x).replace(/\(.*?\)/g, ' ')).split(' '); return w[0] === 'none' ? 'none' : w.slice(0, 2).join(' '); };
  const clash = (a, b) => { const A = toks(a), B = toks(b); return KEYNOUN.some((k) => A.some((w) => w.startsWith(k)) && B.some((w) => w.startsWith(k))); };
  function distract(correct, pool, n = 3, strict = false) {
    const out = []; const seen = new Set([dkey(correct)]);
    for (const c of shuffle(pool)) {
      if (!c) continue; const k = dkey(c);
      if (seen.has(k) || (strict && clash(c, correct))) continue;
      seen.add(k); out.push(c); if (out.length >= n) break;
    }
    return out;
  }
  const BANK = [];
  const byId = {};
  function add(q) { if (q.opts && q.opts.length < 3) return; BANK.push(q); byId[q.id] = q; }
  function mcqOpts(a, w) { return shuffle([a, ...w]); }
  // hand-written
  D.mcq.forEach((m, i) => add({ id: 'm' + i, kind: 'Exam question', q: m.q, a: m.a, w: m.w, x: m.x, p: m.p, ch: m.p ? P[m.p].ch : 'general', core: 1 }));
  // generated per parasite (only main parasites with a value)
  const mains = D.p.filter((p) => p.core);
  for (const p of mains) {
    const arth = GRP[p.ch] === 'arth';
    for (const f of arth ? ['dis'] : ['inf', 'dis', 'loc', 'dx', 'ih', 'dh', 'tr']) {
      const v = p[f]; if (!v) continue;
      if (f === 'dh' && /^(human|same)/i.test(v)) continue;
      add({ id: `g-${f}-${p.id}`, kind: 'Fact', gen: f, p: p.id, ch: p.ch, q: FIELD[f](`<i>${esc(p.n)}</i>`, arth), a: v, x: p.hook });
    }
    if (p.dis && !/^(vector|carrier|transmissive|mechanical)/i.test(p.dis)) add({ id: `g-who-${p.id}`, kind: 'Fact', gen: 'who', p: p.id, ch: p.ch, q: `Which parasite causes: <b>${esc(p.dis)}</b>?`, a: p.n, x: p.hook });
    add({ id: `g-tax-${p.id}`, kind: 'Classification', gen: 'tax', p: p.id, ch: p.ch, q: `<i>${esc(p.n)}</i> belongs to which phylum?`, a: p.t[1], x: p.t.join(' › ') });
  }
  D.terms.forEach((t, i) => add({ id: 't' + i, kind: 'Term', gen: 'term', ch: 'general', q: `Which term? “${esc(t[1])}”`, a: t[0], x: `${t[0]}: ${t[1]}` }));
  D.compare.forEach((c) => c.r.forEach((r, i) => add({ id: `c-${c.id}-${i}`, kind: 'Spot the difference', gen: 'cmp', ch: 'general', cmp: c.id, q: `${esc(c.title)}: <b>${esc(r[0])}</b> – which one?`, a: c.o[r[1]], opts: c.o, x: '' })));

  function makeOptions(q) {
    if (q.opts) return q.opts.length > 4 ? q.opts : [...q.opts];
    if (q.w) return mcqOpts(q.a, q.w);
    const p = P[q.p];
    if (q.gen === 'who') {
      const same = D.p.filter((o) => o.id !== p.id && o.core && o.ch === p.ch).map((o) => o.n);
      const rest = mains.filter((o) => o.id !== p.id).map((o) => o.n);
      const w = distract(q.a, same, 3); if (w.length < 3) w.push(...distract(q.a, rest.filter((r) => !w.includes(r)), 3 - w.length));
      return shuffle([q.a, ...w]);
    }
    if (q.gen === 'tax') {
      const phyla = [...new Set(D.p.map((o) => o.t[1]))];
      return shuffle([q.a, ...distract(q.a, phyla, 3)]);
    }
    if (q.gen === 'term') return shuffle([q.a, ...distract(q.a, D.terms.map((t) => t[0]), 3)]);
    const f = q.gen; const strict = ['inf', 'loc', 'dh', 'ih', 'dx', 'tr'].includes(f);
    const same = D.p.filter((o) => o.id !== p.id && o[f] && o.core && o.ch === p.ch).map((o) => o[f]);
    const kin = D.p.filter((o) => o.id !== p.id && o[f] && o.core && o.ch !== p.ch && GRP[o.ch] === GRP[p.ch] && o[f].length < 90).map((o) => o[f]);
    const rest = D.p.filter((o) => o.id !== p.id && o[f] && o.core && o[f].length < 90).map((o) => o[f]);
    let w = distract(q.a, same, 2, strict);
    w.push(...distract(q.a, kin.filter((r) => !w.includes(r)), 3 - w.length, strict));
    w.push(...distract(q.a, rest.filter((r) => !w.includes(r)), 3 - w.length, strict));
    if (w.length < 3) w.push(...distract(q.a, rest.filter((r) => !w.includes(r)), 3 - w.length, false));
    return shuffle([q.a, ...w.slice(0, 3)]);
  }

  // ---------- feedback words ----------
  const GOOD = ['Alhamdulillah!', 'Alhamdulillah – correct.', 'MashaAllah, right!'];
  const BAD = ['Astaghfirullah – not this one.', 'Astaghfirullah – look again.'];
  function toast(msg, cls) { const t = document.getElementById('pzToast'); if (!t) return; t.textContent = msg; t.className = 'pz-toast show ' + (cls || ''); clearTimeout(toast.h); toast.h = setTimeout(() => { t.className = 'pz-toast'; }, 1600); }

  // ---------- stats ----------
  function chapterQs(ch) { return BANK.filter((q) => q.ch === ch); }
  function mastery(qs) {
    if (!qs.length) return 0;
    let s = 0; for (const q of qs) { const r = S.q[q.id]; if (r) s += Math.min(r.b, 3) / 3; }
    return s / qs.length;
  }
  function dueList() { const d = DAY(); return BANK.filter((q) => S.q[q.id] && S.q[q.id].due <= d && S.q[q.id].b < GAPS.length - 1 && (S.q[q.id].last === 0 || S.q[q.id].b > 0)); }
  function mistakes() { return BANK.filter((q) => S.q[q.id] && S.q[q.id].last === 0); }
  const pct = (x) => Math.round(x * 100);
  function ring(v, label) {
    const r = 22, c = 2 * Math.PI * r;
    return `<svg viewBox="0 0 52 52" class="pz-ring"><circle cx="26" cy="26" r="${r}" class="bg"/><circle cx="26" cy="26" r="${r}" class="fg" stroke-dasharray="${c * v} ${c}" transform="rotate(-90 26 26)"/><text x="26" y="30" text-anchor="middle">${label}</text></svg>`;
  }

  // ---------- layout ----------
  const TABS = [
    ['home', '🏠', 'Start'], ['cards', '🃏', 'Parasite cards'], ['tree', '🌳', 'Classification'], ['cycles', '🔄', 'Life cycles'],
    ['who', '🕵️', 'Who am I?'], ['compare', '⚖️', 'Spot the difference'], ['practical', '🔬', 'Practical exam'], ['terms', '📖', 'Terms'],
    ['colloq', '📝', 'Colloquium'], ['review', '🔁', 'Review'], ['pack', '🔒', 'Real tests & photos'],
  ];
  function shell(active, html) {
    root.innerHTML = `<nav class="pz-tabs" aria-label="Game modes">${TABS.map(([id, e, t]) => `<a href="#${id}" class="${id === active ? 'on' : ''}"><span aria-hidden="true">${e}</span> ${t}${id === 'review' && dueList().length ? ` <b class="pz-badge">${dueList().length}</b>` : ''}</a>`).join('')}<button class="pz-snd" type="button" aria-label="Sound on/off">🔊</button></nav><div class="pz-body">${html}</div><div id="pzToast" class="pz-toast" role="status" aria-live="polite"></div>`;
    const b = root.querySelector('.pz-snd'); if (G.sound) G.sound(b); else b.remove();
    window.scrollTo({ top: Math.min(window.scrollY, root.offsetTop - 10) });
  }

  // ---------- HOME ----------
  function home() {
    const all = BANK.filter((q) => q.core);
    const m = mastery(all);
    const best = S.best.colloq;
    const due = dueList().length, mis = mistakes().length;
    const ready = best != null ? Math.round(0.5 * m * 100 + 0.5 * (best / 45) * 100) : Math.round(m * 90);
    shell('home', `
<div class="pz-hero">
  <div class="pz-tile">${ring(ready / 100, ready + '%')}<div><b>Colloquium readiness</b><small>${best != null ? `Best simulation ${best}/45 · ` : ''}${pct(m)} % of the exam questions mastered</small></div></div>
  <div class="pz-tile"><div class="pz-big">${due}</div><div><b>Due for review</b><small>${mis} still wrong · spaced 1/3/7/14/30 days</small></div><a class="pz-btn sm" href="#review">Review</a></div>
  <div class="pz-tile"><div class="pz-big">45</div><div><b>Colloquium simulation</b><small>40+ correct = exemption (5.5–6)</small></div><a class="pz-btn sm pri" href="#colloq">Start</a></div>
</div>
<h2 class="pz-h">Learn chapter by chapter</h2>
<p class="pz-sub">Same order as the seminars. Read the cards, then drill 12 mixed questions – your mastery fills the bar.</p>
<div class="pz-chs">${D.chapters.map((c) => {
      const qs = chapterQs(c.id); const ms = mastery(qs); const n = D.p.filter((p) => p.ch === c.id).length;
      return `<div class="pz-ch">${icon(c.icon)}<div class="pz-ch-t"><small>Seminar ${c.sem}</small><b>${c.name}</b><span>${c.sub} · ${n} parasites</span><div class="pz-bar"><i style="width:${pct(ms)}%"></i></div></div><div class="pz-ch-b"><a class="pz-btn sm" href="#cards/${c.id}">Cards</a><a class="pz-btn sm pri" href="#drill/${c.id}">Drill</a></div></div>`;
    }).join('')}</div>
<h2 class="pz-h">More ways to play</h2>
<div class="pz-more">
  <a href="#tree"><b>🌳 Classification</b><span>Place every parasite in its kingdom, phylum, class and genus – you need this for the colloquium.</span></a>
  <a href="#cycles"><b>🔄 Life cycles</b><span>${D.cycles.length} cycles: put the steps in the right order.</span></a>
  <a href="#who"><b>🕵️ Who am I?</b><span>Clues one by one – guess the parasite early for more points.</span></a>
  <a href="#compare"><b>⚖️ Spot the difference</b><span>${D.compare.length} classic comparisons: saginata vs solium, Anopheles vs Culex, soft vs hard ticks…</span></a>
  <a href="#practical"><b>🔬 Practical exam</b><span>${D.practical.length} slides and jars: what you see → what it is → the teacher's follow-up question.</span></a>
  <a href="#terms"><b>📖 General terms</b><span>Definitive host, vector, geohelminth… as flip cards and quiz.</span></a>
</div>`);
  }

  // ---------- CARDS ----------
  function cards(arg) {
    if (arg && P[arg]) return card(P[arg]);
    const chs = arg && CH[arg] ? [CH[arg]] : D.chapters;
    shell('cards', `<h2 class="pz-h">Parasite cards</h2><p class="pz-sub">Tap a parasite for everything you need: classification, hosts, infective form, disease, diagnosis and a memory hook. ★ = high-yield for the colloquium.</p>
<div class="pz-chips">${D.chapters.map((c) => `<a href="#cards/${c.id}" class="${arg === c.id ? 'on' : ''}">${c.name}</a>`).join('')}<a href="#cards" class="${!arg ? 'on' : ''}">All</a></div>
${chs.map((c) => `<h3 class="pz-h3">${icon(c.icon)} ${c.name} <small>${c.sub}</small></h3><div class="pz-grid">${D.p.filter((p) => p.ch === c.id).map((p) => `<a class="pz-pc${S.seen[p.id] ? ' seen' : ''}" href="#cards/${p.id}"><b>${p.core ? '★ ' : ''}<i>${esc(p.n)}</i></b><span>${esc(p.c)}</span></a>`).join('')}</div>`).join('')}`);
  }
  function row(label, v) { return v ? `<tr><th>${label}</th><td>${esc(v)}</td></tr>` : ''; }
  function card(p) {
    S.seen[p.id] = 1; save();
    const c = CH[p.ch]; const list = D.p.filter((x) => x.ch === p.ch); const i = list.indexOf(p);
    const prev = list[i - 1], next = list[i + 1];
    const cyc = D.cycles.filter((x) => x.id === p.id || (p.ch === 'sporozoa' && p.id.startsWith('p') && x.id.startsWith('p')) || (p.id === 'ixric' && x.id === 'ixodes'));
    const prac = D.practical.filter((x) => x.pid === p.id);
    const qs = BANK.filter((q) => q.p === p.id);
    shell('cards', `<a class="pz-back" href="#cards/${p.ch}">‹ ${c.name}</a>
<article class="pz-card">
  <div class="pz-card-h">${icon(c.icon)}<div><small>${esc(c.name)} · ${esc(p.kind || '')}</small><h2><i>${esc(p.n)}</i></h2><span class="pz-common">${esc(p.c)}</span></div></div>
  <ol class="pz-tax">${p.t.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
  <table class="pz-facts">${row('Disease', p.dis)}${row('Lives in', p.loc)}${row('Definitive host', p.dh)}${row('Intermediate host', p.ih)}${row('Infective form', p.inf)}${row('Diagnostic form', p.dg)}${row('Man gets it by', p.tr)}${row('Diagnosis', p.dx)}</table>
  <h3>Must know</h3><ul class="pz-list">${p.f.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
  ${p.hook ? `<p class="pz-hook">🧠 <b>Memory hook:</b> ${esc(p.hook)}</p>` : ''}
  ${p.prac || prac.length ? `<p class="pz-prac">🔬 <b>In the practical:</b> ${esc(p.prac || prac.map((x) => x.a).join(' · '))}</p>` : ''}
  <div class="pz-row">${qs.length ? `<a class="pz-btn pri" href="#drill/p-${p.id}">Test me on this one (${Math.min(qs.length, 8)})</a>` : ''}${cyc.map((x) => `<a class="pz-btn" href="#cycles/${x.id}">🔄 ${esc(x.name)}</a>`).join('')}</div>
</article>
<div class="pz-pn">${prev ? `<a href="#cards/${prev.id}">‹ <i>${esc(prev.n)}</i></a>` : '<span></span>'}${next ? `<a href="#cards/${next.id}"><i>${esc(next.n)}</i> ›</a>` : ''}</div>`);
  }

  // ---------- QUIZ ENGINE (drill, colloquium, review) ----------
  let Q = null;
  function startQuiz(list, opts) {
    Q = { list, i: 0, ok: 0, wrong: [], title: opts.title, back: opts.back, sim: !!opts.sim, id: opts.id, tab: opts.tab || 'home', after: opts.after };
    askQ();
  }
  function askQ() {
    const q = Q.list[Q.i];
    if (!q) return endQuiz();
    q._opts = makeOptions(q);
    shell(Q.tab, `<div class="pz-quiz">
<div class="pz-qtop"><a class="pz-back" href="${Q.back}">‹ Stop</a><b>${esc(Q.title)}</b><span>${Q.i + 1} / ${Q.list.length}${Q.sim ? '' : ` · ✓ ${Q.ok}`}</span></div>
<div class="pz-prog"><i style="width:${(Q.i / Q.list.length) * 100}%"></i></div>
<div class="pz-q"><small>${esc(q.kind)}</small><p>${q.q}</p>${q.img ? `<figure class="pz-fig"><img data-pimg="${q.img}" alt="Picture for the question"></figure>` : ''}</div>
<div class="pz-opts">${q._opts.map((o, k) => `<button type="button" data-k="${k}"><span>${'ABCDEF'[k]}</span>${esc(o)}</button>`).join('')}</div>
<div class="pz-fb" hidden></div></div>`);
    root.querySelectorAll('.pz-opts button').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.k)));
    if (q.img) packImgs();
  }
  function answer(k) {
    const q = Q.list[Q.i]; const chosen = q._opts[k]; const ok = norm(chosen) === norm(q.a);
    mark(q.id, ok);
    if (ok) Q.ok++; else Q.wrong.push({ q, chosen });
    const btns = root.querySelectorAll('.pz-opts button');
    btns.forEach((b) => { b.disabled = true; const o = q._opts[+b.dataset.k]; if (norm(o) === norm(q.a) && !Q.sim) b.classList.add('ok'); });
    if (Q.sim) { btns[k].classList.add('pick'); setTimeout(() => { Q.i++; askQ(); }, 260); return; }
    if (!ok) btns[k].classList.add('bad');
    sfx(ok ? 'good' : 'bad'); toast(ok ? pick(GOOD) : pick(BAD), ok ? 'ok' : 'bad');
    const p = q.p && P[q.p];
    const fb = root.querySelector('.pz-fb'); fb.hidden = false;
    fb.innerHTML = `<p class="${ok ? 'g' : 'r'}"><b>${ok ? '✓ Correct' : '✗ Answer: ' + esc(q.a)}</b></p>${q.x ? `<p class="${q.real ? 'pz-trap' : ''}">${q.real ? '⚠️ ' : ''}${esc(q.x)}</p>` : ''}${p ? `<p><a href="#cards/${p.id}">Open the card: <i>${esc(p.n)}</i> ›</a></p>` : ''}<button type="button" class="pz-btn pri pz-next">${Q.i + 1 < Q.list.length ? 'Next ›' : 'See result ›'}</button>`;
    const nx = fb.querySelector('.pz-next'); nx.focus({ preventScroll: true });
    nx.addEventListener('click', () => { Q.i++; askQ(); });
  }
  function endQuiz() {
    const n = Q.list.length, r = Q.ok / n;
    let verdict = '';
    if (Q.sim && Q.id === 'pack-sim') {
      const prev = S.best.real; if (prev == null || Q.ok > prev) S.best.real = Q.ok; save();
      verdict = Q.ok >= 40 ? `<p class="pz-pass">🎉 ${Q.ok}/45 real questions – exemption level. Alhamdulillah!</p>` : `<p class="pz-fail">${Q.ok}/45 – you need 40. ${40 - Q.ok} more.</p>`;
    } else if (Q.sim) {
      const prev = S.best.colloq; if (prev == null || Q.ok > prev) S.best.colloq = Q.ok;
      S.best.colloqRuns = [...(S.best.colloqRuns || []), { d: DAY(), s: Q.ok }].slice(-10); save();
      if (G.saveBest) G.saveBest('parasito-colloq', { score: Q.ok, stars: Q.ok >= 40 ? 3 : Q.ok >= 34 ? 2 : Q.ok > 0 ? 1 : 0 });
      verdict = Q.ok >= 40 ? `<p class="pz-pass">🎉 ${Q.ok}/45 – that would be the exemption (5.5–6). Alhamdulillah!</p>` : `<p class="pz-fail">${Q.ok}/45 – you need 40. ${40 - Q.ok} more. Review the mistakes below and try again.</p>`;
    } else if (Q.id) { if (G.saveBest) G.saveBest(Q.id, { score: Q.ok, stars: r >= 0.9 ? 3 : r >= 0.6 ? 2 : r > 0 ? 1 : 0 }); }
    if (r >= 0.9) { sfx('win'); if (G.confetti) G.confetti(); } else sfx(r >= 0.6 ? 'great' : 'lose');
    const stars = r >= 0.9 ? 3 : r >= 0.6 ? 2 : r > 0 ? 1 : 0;
    shell(Q.tab, `<div class="pz-res"><div class="pz-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
<h2>${Q.ok} / ${n}</h2>${verdict}
${Q.wrong.length ? `<h3>Learn these (${Q.wrong.length})</h3><ul class="pz-wrong">${Q.wrong.map((w) => `<li>${w.q.img ? `<img class="pz-thumb" data-pimg="${w.q.img}" alt="">` : ''}<p>${w.q.q}</p><p><span class="r">✗ ${esc(w.chosen)}</span> <span class="g">✓ ${esc(w.q.a)}</span></p>${w.q.x ? `<small>${esc(w.q.x)}</small>` : ''}</li>`).join('')}</ul>` : '<p>No mistakes. MashaAllah!</p>'}
<div class="pz-row"><button type="button" class="pz-btn pri pz-again">Play again</button><a class="pz-btn" href="${Q.back}">Back</a><a class="pz-btn" href="#review">Review due cards</a></div></div>`);
    const again = Q.after; root.querySelector('.pz-again').addEventListener('click', () => again());
    if (Q.wrong.some((w) => w.q.img)) packImgs();
  }
  function balanced(pool, n) {
    // prefer: due/wrong first, then unseen, then the rest
    const d = DAY();
    const score = (q) => { const r = S.q[q.id]; if (!r) return 1 + Math.random(); if (r.last === 0) return Math.random(); if (r.due <= d) return 0.5 + Math.random(); return 2 + r.b + Math.random(); };
    return [...pool].sort((a, b) => score(a) - score(b)).slice(0, n);
  }
  function drill(arg) {
    if (arg && arg.startsWith('p-')) {
      const p = P[arg.slice(2)]; if (!p) return home();
      const pool = BANK.filter((q) => q.p === p.id);
      const run = () => startQuiz(shuffle(balanced(pool, 8)), { title: p.n, back: `#cards/${p.id}`, tab: 'cards', after: run });
      return run();
    }
    const c = CH[arg]; if (!c) return home();
    const pool = BANK.filter((q) => q.ch === c.id || (q.cmp && cmpChapter(q.cmp) === c.id));
    const run = () => startQuiz(shuffle(balanced(pool, 12)), { title: `${c.name} drill`, back: '#home', id: 'parasito-' + c.id, after: run });
    run();
  }
  const CMPCH = { taenia: 'tapeworms', ent: 'amoebae', tryp: 'flagellates', leish: 'flagellates', plasm: 'sporozoa', fluke: 'flukes', cestorder: 'tapeworms', tremces: 'tapeworms', phyla: 'roundworms', nema: 'roundworms', ticks: 'arachnids', mosq: 'insects', lice: 'insects', carriers: 'insects', 'louse-dis': 'insects', dev: 'insects' };
  function cmpChapter(id) { return CMPCH[id]; }

  function colloq(arg) {
    if (arg === 'go') {
      const run = () => {
        const hand = shuffle(BANK.filter((q) => q.kind === 'Exam question')).slice(0, 22);
        const gen = shuffle(BANK.filter((q) => q.gen && ['inf', 'dis', 'dh', 'ih', 'who', 'tax', 'dx'].includes(q.gen))).slice(0, 13);
        const terms = shuffle(BANK.filter((q) => q.gen === 'term')).slice(0, 4);
        const cmp = shuffle(BANK.filter((q) => q.gen === 'cmp')).slice(0, 6);
        startQuiz(shuffle([...hand, ...gen, ...terms, ...cmp]).slice(0, 45), { title: 'Colloquium simulation', back: '#colloq', sim: true, tab: 'colloq', after: run });
      };
      return run();
    }
    const runs = S.best.colloqRuns || [];
    shell('colloq', `<h2 class="pz-h">Colloquium simulation</h2>
<p class="pz-sub">45 multiple-choice questions from the whole parasitology course – classification, hosts, infective forms, diseases, diagnosis, terms and comparisons. Like the real colloquium you see no feedback until the end. <b>40 or more correct</b> would give 5.5–6 and the exemption from parasitology in the final exam.</p>
<div class="pz-hero"><div class="pz-tile"><div class="pz-big">${S.best.colloq ?? '–'}</div><div><b>Best result</b><small>${runs.length ? 'Last runs: ' + runs.map((r) => r.s).join(' · ') : 'Not played yet'}</small></div></div>
<div class="pz-tile"><div class="pz-big">${BANK.length}</div><div><b>Questions in the bank</b><small>A new mix every time</small></div></div></div>
<div class="pz-row"><a class="pz-btn pri big" href="#colloq/go">Start the 45 questions</a></div>
<p class="pz-note">Tip from older students: for the colloquium you must know the classification (see 🌳 Classification).</p>`);
  }

  function review() {
    const due = dueList(); const mis = mistakes();
    const pool = [...new Map([...mis, ...due].map((q) => [q.id, q])).values()];
    shell('review', `<h2 class="pz-h">Review</h2><p class="pz-sub">Every question you answer goes into a box. Right → it comes back after 1, 3, 7, 14, 30, 60 days. Wrong → back to tomorrow. This list is what is due now.</p>
<div class="pz-hero"><div class="pz-tile"><div class="pz-big">${due.length}</div><div><b>Due today</b></div></div><div class="pz-tile"><div class="pz-big">${mis.length}</div><div><b>Last answer wrong</b></div></div><div class="pz-tile"><div class="pz-big">${Object.keys(S.q).length}</div><div><b>Questions seen</b><small>of ${BANK.length}</small></div></div></div>
${pool.length ? `<div class="pz-row"><a class="pz-btn pri big" href="#review/go">Review ${Math.min(pool.length, 20)} now</a></div>` : '<p>Nothing due. Play a chapter drill or the colloquium simulation – the cards you miss will come back here.</p>'}
${mis.length ? `<h3 class="pz-h3">Still wrong</h3><ul class="pz-wrong">${mis.slice(0, 40).map((q) => `<li><p>${q.q}</p><p class="g">✓ ${esc(q.a)}</p></li>`).join('')}</ul>` : ''}
<p class="pz-note"><button type="button" class="pz-link pz-reset">Reset all my parasitology progress</button></p>`);
    root.querySelector('.pz-reset').addEventListener('click', () => { if (confirm('Delete all parasitology progress on this device?')) { S = { q: {}, seen: {}, best: {}, cyc: {}, cmp: {}, prac: {}, who: 0 }; save(); review(); } });
  }
  function reviewGo() {
    const pool = [...new Map([...mistakes(), ...dueList()].map((q) => [q.id, q])).values()];
    if (!pool.length) return review();
    startQuiz(shuffle(pool).slice(0, 20), { title: 'Review', back: '#review', tab: 'review', after: () => reviewGo() });
  }

  // ---------- TREE ----------
  const genusOf = (name) => D.p.filter((p) => p.t[p.t.length - 1] === name);
  function treeHTML(n, depth) {
    const kids = n.k || [];
    const ps = genusOf(n.n);
    const inner = `${kids.map((k) => treeHTML(k, depth + 1)).join('')}${ps.length ? `<ul class="pz-tp">${ps.map((p) => `<li><a href="#cards/${p.id}"><i>${esc(p.n)}</i></a></li>`).join('')}</ul>` : ''}`;
    if (depth === 0) return inner;
    return `<details ${depth < 2 ? 'open' : ''}><summary><small>${esc(n.r || '')}</small> ${esc(n.n.replace(/^(Kingdom|Phylum|Subphylum|Class|Subclass|Order|Suborder|Family|Genus) /, ''))}</summary><div>${inner}</div></details>`;
  }
  function tree(arg) {
    if (arg === 'quiz') return treeQuiz();
    shell('tree', `<h2 class="pz-h">Classification</h2><p class="pz-sub">The colloquium asks for the classification. Open the tree to see where every parasite sits, then play “Place it” – walk down from the kingdom to the genus.</p>
<div class="pz-row"><a class="pz-btn pri big" href="#tree/quiz">🎯 Place it – 10 parasites</a><button type="button" class="pz-btn pz-openall">Open all</button></div>
<div class="pz-tree">${treeHTML(D.tree, 0)}</div>`);
    root.querySelector('.pz-openall').addEventListener('click', () => root.querySelectorAll('.pz-tree details').forEach((d) => { d.open = true; }));
  }
  function nodeByName(name, n = D.tree) { if (n.n === name) return n; for (const k of n.k || []) { const r = nodeByName(name, k); if (r) return r; } return null; }
  function sameRank(rank, n = D.tree, out = []) { if (n.r === rank) out.push(n.n); (n.k || []).forEach((k) => sameRank(rank, k, out)); return out; }
  let T = null;
  function treeQuiz() {
    const list = shuffle(D.p.filter((p) => p.core)).slice(0, 10);
    T = { list, i: 0, lvl: 0, ok: 0, miss: 0 };
    treeStep();
  }
  function treeStep() {
    const p = T.list[T.i];
    if (!p) {
      const r = T.ok / (T.ok + T.miss || 1);
      if (G.saveBest) G.saveBest('parasito-tree', { score: T.ok, stars: r >= 0.9 ? 3 : r >= 0.6 ? 2 : 1 });
      sfx(r >= 0.9 ? 'win' : 'great'); if (r >= 0.9 && G.confetti) G.confetti();
      shell('tree', `<div class="pz-res"><h2>${T.ok} steps right · ${T.miss} mistakes</h2><p>${r >= 0.9 ? 'Alhamdulillah – you know the tree.' : 'Open the tree and look at the branches you missed, then try again.'}</p><div class="pz-row"><a class="pz-btn pri" href="#tree/quiz">Again</a><a class="pz-btn" href="#tree">Open the tree</a></div></div>`);
      return;
    }
    // skip levels with only one child (auto-fill)
    while (T.lvl < p.t.length) {
      const parent = T.lvl === 0 ? D.tree : nodeByName(p.t[T.lvl - 1]);
      if ((parent.k || []).length > 1) break; T.lvl++;
    }
    if (T.lvl >= p.t.length) { T.i++; T.lvl = 0; return treeStep(); }
    const parent = T.lvl === 0 ? D.tree : nodeByName(p.t[T.lvl - 1]);
    const correct = p.t[T.lvl];
    let opts = (parent.k || []).map((k) => k.n);
    if (opts.length < 3) { const rank = nodeByName(correct).r; opts = [...opts, ...shuffle(sameRank(rank).filter((x) => !opts.includes(x))).slice(0, 3 - opts.length)]; }
    opts = shuffle(opts).slice(0, 6); if (!opts.includes(correct)) opts[0] = correct;
    shell('tree', `<div class="pz-quiz"><div class="pz-qtop"><a class="pz-back" href="#tree">‹ Stop</a><b>Place it</b><span>${T.i + 1} / ${T.list.length}</span></div>
<div class="pz-q"><small>Where does it belong?</small><p><i>${esc(p.n)}</i> <span class="pz-common">(${esc(p.c)})</span></p></div>
<ol class="pz-tax done">${p.t.slice(0, T.lvl).map((t) => `<li>${esc(t)}</li>`).join('')}<li class="now">?</li></ol>
<div class="pz-opts">${opts.map((o, k) => `<button type="button" data-o="${esc(o)}"><span>${'ABCDEF'[k]}</span>${esc(o)}</button>`).join('')}</div></div>`);
    root.querySelectorAll('.pz-opts button').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.o === correct) { T.ok++; sfx('good'); b.classList.add('ok'); T.lvl++; setTimeout(treeStep, 380); }
      else { T.miss++; sfx('bad'); b.classList.add('bad'); b.disabled = true; toast(pick(BAD), 'bad'); }
    }));
  }

  // ---------- LIFE CYCLES ----------
  function cycles(arg) {
    const c = D.cycles.find((x) => x.id === arg);
    if (c) return cycleGame(c);
    shell('cycles', `<h2 class="pz-h">Life cycles</h2><p class="pz-sub">The steps are shuffled. Tap them in the right order – start with what happens first. A wrong tap shakes; finish with no mistakes for 3 stars.</p>
<div class="pz-grid">${D.cycles.map((x) => { const b = S.cyc[x.id]; return `<a class="pz-pc" href="#cycles/${x.id}"><b>${esc(x.name)}</b><span>${x.s.length} steps${b != null ? ` · ${'★'.repeat(b)}${'☆'.repeat(3 - b)}` : ''}</span></a>`; }).join('')}</div>`);
  }
  function cycleGame(c) {
    const order = shuffle(c.s.map((s, i) => i));
    let next = 0, miss = 0;
    const p = P[c.id];
    shell('cycles', `<div class="pz-quiz"><div class="pz-qtop"><a class="pz-back" href="#cycles">‹ All cycles</a><b>${esc(c.name)}</b><span class="pz-cnt">0 / ${c.s.length}</span></div>
<ol class="pz-cyc-done"></ol>
<p class="pz-sub">Tap the step that comes next:</p>
<div class="pz-cyc">${order.map((i) => `<button type="button" data-i="${i}">${esc(c.s[i])}</button>`).join('')}</div><div class="pz-fb" hidden></div></div>`);
    const done = root.querySelector('.pz-cyc-done'); const cnt = root.querySelector('.pz-cnt');
    root.querySelectorAll('.pz-cyc button').forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (i === next) {
        sfx('good'); b.remove(); done.insertAdjacentHTML('beforeend', `<li>${esc(c.s[i])}</li>`); next++; cnt.textContent = `${next} / ${c.s.length}`;
        if (next === c.s.length) {
          const st = miss === 0 ? 3 : miss <= 2 ? 2 : 1; S.cyc[c.id] = Math.max(S.cyc[c.id] || 0, st); save();
          sfx(st === 3 ? 'win' : 'great'); if (st === 3 && G.confetti) G.confetti();
          const fb = root.querySelector('.pz-fb'); fb.hidden = false;
          fb.innerHTML = `<p class="g"><b>${'★'.repeat(st)}${'☆'.repeat(3 - st)} ${miss ? `${miss} wrong tap${miss > 1 ? 's' : ''}` : 'Perfect – Alhamdulillah!'}</b></p>${p ? `<p>Infective form: <b>${esc(p.inf || '–')}</b>${p.dh ? ` · definitive host: <b>${esc(p.dh)}</b>` : ''}${p.ih ? ` · intermediate host: <b>${esc(p.ih)}</b>` : ''}</p>` : ''}<div class="pz-row"><button type="button" class="pz-btn pri pz-again">Again</button><a class="pz-btn" href="#cycles">Next cycle</a>${p ? `<a class="pz-btn" href="#cards/${p.id}">Card</a>` : ''}</div>`;
          fb.querySelector('.pz-again').addEventListener('click', () => cycleGame(c));
        }
      } else { miss++; sfx('bad'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    }));
  }

  // ---------- WHO AM I ----------
  function maskName(s, p) {
    const words = p.n.replace(/\(.*?\)/g, ' ').split(/[\s/]+/).filter((w) => w.length > 3);
    let out = s; for (const w of words) out = out.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '…');
    return out;
  }
  function who() {
    const pool = D.p.filter((p) => p.core && p.dis && p.f.length);
    const p = pick(pool);
    const clues = [
      p.loc && `I live in: ${p.loc}.`,
      p.tr && `You get me by: ${p.tr}.`,
      p.f[1] && maskName(p.f[1], p),
      (p.dh || p.ih) && `Hosts – ${p.dh ? 'definitive: ' + p.dh : ''}${p.ih ? (p.dh ? '; ' : '') + 'intermediate: ' + p.ih : ''}.`,
      p.f[0] && maskName(p.f[0], p),
      `I cause: ${p.dis}.`,
    ].filter(Boolean).map((c) => maskName(c, p));
    const same = pool.filter((o) => o.id !== p.id && o.ch === p.ch);
    const others = shuffle(pool.filter((o) => o.id !== p.id && o.ch !== p.ch));
    const opts = shuffle([p, ...shuffle(same).slice(0, 3), ...others].slice(0, 6));
    let shown = 1, over = false;
    const draw = () => {
      shell('who', `<div class="pz-quiz"><div class="pz-qtop"><a class="pz-back" href="#home">‹ Stop</a><b>Who am I?</b><span>Total: ${S.who || 0} pts</span></div>
<p class="pz-sub">Guess early: ${clues.length} points with the first clue, one less with every new one.</p>
<ol class="pz-clues">${clues.slice(0, shown).map((c) => `<li>${esc(c)}</li>`).join('')}</ol>
${!over && shown < clues.length ? '<button type="button" class="pz-btn pz-more-clue">Next clue (−1)</button>' : ''}
<div class="pz-opts">${opts.map((o, k) => `<button type="button" data-id="${o.id}" ${over ? 'disabled' : ''} class="${over && o.id === p.id ? 'ok' : ''}"><span>${'ABCDEF'[k]}</span><i>${esc(o.n)}</i></button>`).join('')}</div><div class="pz-fb" hidden></div></div>`);
      const m = root.querySelector('.pz-more-clue'); if (m) m.addEventListener('click', () => { shown++; draw(); });
      root.querySelectorAll('.pz-opts button').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.id === p.id) {
          over = true; const pts = clues.length - shown + 1; S.who = (S.who || 0) + pts; save(); sfx(pts >= clues.length - 1 ? 'great' : 'good');
          shown = clues.length; draw(); toast(`${pick(GOOD)} +${pts}`, 'ok');
          const fb = root.querySelector('.pz-fb'); fb.hidden = false;
          fb.innerHTML = `<p class="g"><b>✓ <i>${esc(p.n)}</i> – +${pts} points</b></p><p>🧠 ${esc(p.hook)}</p><div class="pz-row"><button type="button" class="pz-btn pri pz-next">Next parasite ›</button><a class="pz-btn" href="#cards/${p.id}">Card</a></div>`;
          fb.querySelector('.pz-next').addEventListener('click', who);
        } else { sfx('bad'); b.disabled = true; b.classList.add('bad'); toast(pick(BAD), 'bad'); if (shown < clues.length) { shown++; const keep = [...root.querySelectorAll('.pz-opts button.bad')].map((x) => x.dataset.id); draw(); keep.forEach((id) => { const x = root.querySelector(`.pz-opts button[data-id="${id}"]`); if (x) { x.disabled = true; x.classList.add('bad'); } }); } }
      }));
    };
    draw();
  }

  // ---------- COMPARE ----------
  function compare(arg) {
    const c = D.compare.find((x) => x.id === arg);
    if (c) return compareGame(c);
    shell('compare', `<h2 class="pz-h">Spot the difference</h2><p class="pz-sub">The classic exam comparisons. A feature appears – tap the parasite (or group) it belongs to. At the end you get the full table.</p>
<div class="pz-grid">${D.compare.map((x) => { const b = S.cmp[x.id]; return `<a class="pz-pc" href="#compare/${x.id}"><b>${esc(x.title)}</b><span>${x.r.length} features${b != null ? ` · best ${b}/${x.r.length}` : ''}</span></a>`; }).join('')}</div>`);
  }
  function compareGame(c) {
    const rows = shuffle(c.r); let i = 0, ok = 0;
    const draw = () => {
      if (i >= rows.length) {
        S.cmp[c.id] = Math.max(S.cmp[c.id] || 0, ok); save(); sfx(ok === rows.length ? 'win' : 'great'); if (ok === rows.length && G.confetti) G.confetti();
        shell('compare', `<div class="pz-res"><h2>${ok} / ${rows.length}</h2><h3>${esc(c.title)}</h3>
<div class="pz-ctab" style="--n:${c.o.length}">${c.o.map((o, k) => `<div><b>${esc(o)}</b><ul>${c.r.filter((r) => r[1] === k).map((r) => `<li>${esc(r[0])}</li>`).join('')}</ul></div>`).join('')}</div>
<div class="pz-row"><a class="pz-btn pri" href="#compare/${c.id}">Again</a><a class="pz-btn" href="#compare">Other comparisons</a></div></div>`);
        root.querySelector('.pz-row a').addEventListener('click', (e) => { e.preventDefault(); compareGame(c); });
        return;
      }
      const r = rows[i];
      shell('compare', `<div class="pz-quiz"><div class="pz-qtop"><a class="pz-back" href="#compare">‹ Stop</a><b>${esc(c.title)}</b><span>${i + 1} / ${rows.length} · ✓ ${ok}</span></div>
<div class="pz-prog"><i style="width:${(i / rows.length) * 100}%"></i></div>
<div class="pz-q big"><p>${esc(r[0])}</p></div>
<div class="pz-cmp" style="--n:${c.o.length}">${c.o.map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div></div>`);
      root.querySelectorAll('.pz-cmp button').forEach((b) => b.addEventListener('click', () => {
        const k = +b.dataset.k; const good = k === r[1];
        mark(`c-${c.id}-${c.r.indexOf(r)}`, good);
        root.querySelectorAll('.pz-cmp button').forEach((x) => { x.disabled = true; if (+x.dataset.k === r[1]) x.classList.add('ok'); });
        if (good) { ok++; sfx('good'); } else { b.classList.add('bad'); sfx('bad'); toast(pick(BAD), 'bad'); }
        setTimeout(() => { i++; draw(); }, good ? 450 : 1300);
      }));
    };
    draw();
  }

  // ---------- PRACTICAL ----------
  function practical(arg) {
    if (arg === 'go' || arg === 'm' || arg === 'v') return pracGame(arg === 'go' ? null : arg);
    const sec = (m, title) => `<h3 class="pz-h3">${title}</h3><ol class="pz-pr">${D.practical.filter((x) => x.m === m).map((x) => `<li><b>${esc(x.a)}</b><span>${esc(x.d)}</span><small>Teacher may ask: ${esc(x.q[0])} → <b>${esc(x.q[1])}</b> · <a href="#cards/${x.pid}">card</a></small></li>`).join('')}</ol>`;
    shell('practical', `<h2 class="pz-h">Practical exam</h2>
<ul class="pz-tips">${D.practicalTips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
<div class="pz-row"><a class="pz-btn pri big" href="#practical/go">🔬 Exam simulation (all ${D.practical.length})</a><a class="pz-btn" href="#practical/m">Microscope only</a><a class="pz-btn" href="#practical/v">Jars only</a></div>
<p class="pz-note">Each specimen is described in words (what you see). Name it, then answer the teacher's follow-up question in your head and check yourself.</p>
${sec('m', '1 · Microscope observation')}${sec('v', '2 · Visual observation (jars, tubes)')}`);
  }
  function pracGame(m) {
    const list = shuffle(D.practical.filter((x) => !m || x.m === m)); let i = 0, ok = 0, self = 0;
    const draw = () => {
      const x = list[i];
      if (!x) {
        const r = ok / list.length; S.prac[m || 'all'] = Math.max(S.prac[m || 'all'] || 0, ok); save();
        sfx(r >= 0.9 ? 'win' : 'great'); if (r >= 0.9 && G.confetti) G.confetti();
        shell('practical', `<div class="pz-res"><h2>${ok} / ${list.length} named</h2><p>Follow-up questions you knew: ${self} / ${list.length}</p><div class="pz-row"><a class="pz-btn pri" href="#practical/${m || 'go'}">Again</a><a class="pz-btn" href="#practical">List of all specimens</a></div></div>`);
        root.querySelector('.pz-row a').addEventListener('click', (e) => { e.preventDefault(); pracGame(m); });
        return;
      }
      const same = D.practical.filter((y) => y !== x && y.m === x.m);
      const opts = shuffle([x.a, ...shuffle(same.filter((y) => y.pid === x.pid)).slice(0, 1).map((y) => y.a), ...shuffle(same.filter((y) => y.pid !== x.pid)).map((y) => y.a)].filter((v, k, a) => a.indexOf(v) === k).slice(0, 5));
      if (!opts.includes(x.a)) opts[0] = x.a;
      shell('practical', `<div class="pz-quiz"><div class="pz-qtop"><a class="pz-back" href="#practical">‹ Stop</a><b>${x.m === 'm' ? '🔬 Microscope' : '🫙 Jar / tube'}</b><span>${i + 1} / ${list.length} · ✓ ${ok}</span></div>
<div class="pz-prog"><i style="width:${(i / list.length) * 100}%"></i></div>
<div class="pz-q"><small>What do you see?</small><p>${esc(x.d)}</p></div>
<div class="pz-opts">${shuffle(opts).map((o, k) => `<button type="button" data-o="${esc(o)}"><span>${'ABCDEF'[k]}</span>${esc(o)}</button>`).join('')}</div><div class="pz-fb" hidden></div></div>`);
      root.querySelectorAll('.pz-opts button').forEach((b) => b.addEventListener('click', () => {
        const good = b.dataset.o === x.a; if (good) { ok++; sfx('good'); } else { sfx('bad'); b.classList.add('bad'); }
        root.querySelectorAll('.pz-opts button').forEach((y) => { y.disabled = true; if (y.dataset.o === x.a) y.classList.add('ok'); });
        const fb = root.querySelector('.pz-fb'); fb.hidden = false;
        fb.innerHTML = `<p class="${good ? 'g' : 'r'}"><b>${good ? '✓ ' + pick(GOOD) : '✗ It is: ' + esc(x.a)}</b></p><p class="pz-teach">👩‍🏫 <b>${esc(x.q[0])}</b> <button type="button" class="pz-btn sm pz-show">Show answer</button></p>`;
        fb.querySelector('.pz-show').addEventListener('click', () => {
          fb.querySelector('.pz-teach').insertAdjacentHTML('beforeend', `<span class="pz-ans">${esc(x.q[1])}</span><span class="pz-self"><button type="button" class="pz-btn sm" data-s="1">I knew it</button><button type="button" class="pz-btn sm" data-s="0">I didn't</button></span>`);
          fb.querySelector('.pz-show').remove();
          fb.querySelectorAll('[data-s]').forEach((s) => s.addEventListener('click', () => { self += +s.dataset.s; i++; draw(); }));
        });
      }));
    };
    draw();
  }

  // ---------- TERMS ----------
  function terms(arg) {
    if (arg === 'quiz') { const run = () => startQuiz(shuffle(BANK.filter((q) => q.gen === 'term')).slice(0, 12), { title: 'General terms', back: '#terms', tab: 'terms', id: 'parasito-terms', after: run }); return run(); }
    shell('terms', `<h2 class="pz-h">General terms</h2><p class="pz-sub">Tap a card to flip it. Say the definition aloud first.</p>
<div class="pz-row"><a class="pz-btn pri" href="#terms/quiz">Quiz: 12 terms</a></div>
<div class="pz-flips">${D.terms.map((t) => `<button type="button" class="pz-flip"><b>${esc(t[0])}</b><span>${esc(t[1])}</span></button>`).join('')}</div>`);
    root.querySelectorAll('.pz-flip').forEach((b) => b.addEventListener('click', () => b.classList.toggle('on')));
  }


  // ---------- 🔒 REAL TESTS & PHOTOS (password, encrypted pack) ----------
  const BASE = root.dataset.base || '/';
  const PK = { key: null, data: null, url: {}, busy: {} };
  const b64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  async function pkDecrypt(buf) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, PK.key, buf.slice(12)); }
  async function pkUnlock(pw) {
    const meta = await fetch(BASE + 'games/parasite-hunter/pack/pack.json').then((r) => r.json());
    const k0 = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    PK.key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(meta.salt), iterations: meta.iter, hash: 'SHA-256' }, k0, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const buf = new Uint8Array(await fetch(BASE + 'games/parasite-hunter/pack/pack.bin').then((r) => r.arrayBuffer()));
    PK.data = JSON.parse(new TextDecoder().decode(await pkDecrypt(buf)));
    PK.qs = PK.data.q.map((e) => ({ id: 'r' + e.pg, real: 1, kind: `Real past question${e.n > 1 ? ` · asked ${e.n}×` : ''}`, q: esc(e.q), a: e.o[e.a], opts: e.o, x: e.x, img: e.img, ch: e.ch, n: e.n }));
  }
  async function pkImg(name) {
    if (PK.url[name]) return PK.url[name];
    if (!PK.busy[name]) PK.busy[name] = (async () => {
      const buf = new Uint8Array(await fetch(BASE + 'games/parasite-hunter/pack/i/' + name + '.bin').then((r) => r.arrayBuffer()));
      PK.url[name] = URL.createObjectURL(new Blob([await pkDecrypt(buf)], { type: 'image/webp' }));
      return PK.url[name];
    })();
    return PK.busy[name];
  }
  function packImgs() { root.querySelectorAll('img[data-pimg]').forEach(async (im) => { if (!PK.key) return; try { im.src = await pkImg(im.dataset.pimg); } catch {} }); }
  function lockScreen(arg, rest) {
    shell('pack', `<div class="pz-lock"><div class="pz-lock-ic">🔒</div><h2 class="pz-h">Real tests &amp; practical photos</h2>
<p class="pz-sub">The real past colloquium questions (with the answer key and the traps) and the department's practical photos with explanations. These are class materials, so this part is locked.</p>
<form class="pz-pw"><input type="password" autocomplete="current-password" placeholder="Password" aria-label="Password"><button class="pz-btn pri" type="submit">Unlock</button></form><p class="pz-err" role="alert"></p></div>`);
    const f = root.querySelector('.pz-pw');
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const pw = f.querySelector('input').value; const err = root.querySelector('.pz-err'); err.textContent = 'Unlocking…';
      try { await pkUnlock(pw); try { sessionStorage.setItem('pz_pw', pw); } catch {} sfx('great'); pack(arg, rest); }
      catch { PK.key = null; err.textContent = window.crypto && crypto.subtle ? 'Wrong password – try again.' : 'This browser cannot decrypt (open the site over https).'; sfx('bad'); }
    });
    f.querySelector('input').focus();
  }
  async function pack(arg, rest) {
    if (!PK.data) {
      let pw = null; try { pw = sessionStorage.getItem('pz_pw'); } catch {}
      if (pw) { try { await pkUnlock(pw); } catch { PK.key = null; } }
      if (!PK.data) return lockScreen(arg, rest);
    }
    const Rq = PK.qs;
    if (arg === 'past') {
      const pool = rest && CH[rest] ? Rq.filter((q) => q.ch === rest) : rest === 'general' ? Rq.filter((q) => q.ch === 'general') : Rq;
      const run = () => startQuiz(shuffle(balanced(pool, Math.min(15, pool.length))), { title: 'Real past questions' + (rest && CH[rest] ? ' – ' + CH[rest].name : ''), back: '#pack', tab: 'pack', id: 'parasito-real', after: run });
      return run();
    }
    if (arg === 'often') { const pool = Rq.filter((q) => q.n > 1); const run = () => startQuiz(shuffle(balanced(pool, 15)), { title: 'Asked more than once', back: '#pack', tab: 'pack', after: run }); return run(); }
    if (arg === 'traps') { const pool = Rq.filter((q) => q.x); const run = () => startQuiz(shuffle(pool).slice(0, 15), { title: 'Traps & corrected keys', back: '#pack', tab: 'pack', after: run }); return run(); }
    if (arg === 'mist') { const pool = Rq.filter((q) => S.q[q.id] && S.q[q.id].last === 0); if (!pool.length) { toast('No mistakes yet', 'ok'); location.hash = 'pack'; return; } return startQuiz(shuffle(pool).slice(0, 20), { title: 'My mistakes (real questions)', back: '#pack', tab: 'pack', after: () => pack('mist') }); }
    if (arg === 'sim') { const run = () => startQuiz(shuffle(Rq).slice(0, 45), { title: 'Real colloquium simulation', back: '#pack', sim: true, tab: 'pack', id: 'pack-sim', after: run }); return run(); }
    if (arg === 'photos') return photoGallery();
    if (arg === 'photoquiz') return photoQuiz();
    const seen = Rq.filter((q) => S.q[q.id]).length, mis = Rq.filter((q) => S.q[q.id] && S.q[q.id].last === 0).length;
    const often = Rq.filter((q) => q.n > 1).length, traps = Rq.filter((q) => q.x).length;
    const chs = [...D.chapters, { id: 'general', name: 'General terms' }].map((c) => ({ c, n: Rq.filter((q) => q.ch === c.id).length })).filter((x) => x.n);
    shell('pack', `<h2 class="pz-h">🔓 Real tests &amp; practical photos</h2>
<div class="pz-hero">
  <div class="pz-tile">${ring(mastery(Rq), pct(mastery(Rq)) + '%')}<div><b>${Rq.length} real past questions</b><small>${seen} seen · ${mis} still wrong · best simulation ${S.best.real ?? '–'}/45</small></div></div>
  <div class="pz-tile"><div class="pz-big">45</div><div><b>Real colloquium simulation</b><small>Only real questions, no feedback until the end</small></div><a class="pz-btn sm pri" href="#pack/sim">Start</a></div>
  <div class="pz-tile"><div class="pz-big">${PK.data.ph.length}</div><div><b>Practical photos</b><small>The department's slides with explanations</small></div><a class="pz-btn sm" href="#pack/photoquiz">Quiz</a></div>
</div>
<h3 class="pz-h3">Real past questions</h3>
<p class="pz-sub">From the screenshots of earlier colloquium tests. Where the ticked answer in a screenshot was wrong (or nothing was ticked), the game uses the correct answer from the lectures and shows a ⚠️ note – learn the note, then you're safe either way.</p>
<div class="pz-row"><a class="pz-btn pri" href="#pack/past">15 mixed questions</a><a class="pz-btn" href="#pack/often">Asked more than once (${often})</a><a class="pz-btn" href="#pack/traps">⚠️ Traps &amp; corrected keys (${traps})</a>${mis ? `<a class="pz-btn" href="#pack/mist">My mistakes (${mis})</a>` : ''}</div>
<div class="pz-chips">${chs.map(({ c, n }) => `<a href="#pack/past/${c.id}">${esc(c.name)} · ${n}</a>`).join('')}</div>
<h3 class="pz-h3">Practical photos</h3>
<p class="pz-sub">Every photo of the practical part, as the department shows them. In the quiz the labels are covered – name the specimen, then the full slide with the explanation appears.</p>
<div class="pz-row"><a class="pz-btn pri" href="#pack/photoquiz">🔬 Photo quiz</a><a class="pz-btn" href="#pack/photos">Look through all photos</a><button type="button" class="pz-btn pz-lockbtn">🔒 Lock again</button></div>
<p class="pz-note">Sources: ${esc(PK.data.src.q)} · ${esc(PK.data.src.ph)}.</p>`);
    root.querySelector('.pz-lockbtn').addEventListener('click', () => { try { sessionStorage.removeItem('pz_pw'); } catch {} PK.key = null; PK.data = null; location.hash = 'home'; });
  }
  function photoGallery() {
    shell('pack', `<a class="pz-back" href="#pack">‹ Real tests &amp; photos</a><h2 class="pz-h">Practical photos</h2><p class="pz-sub">Tap a photo to enlarge it.</p>
<div class="pz-gal">${PK.data.ph.map((x) => `<figure><button type="button" data-p="${x.p}"><img data-pimg="f${x.p}" alt="${esc(x.a)}" loading="lazy"></button><figcaption><b>${esc(x.a)}</b><span>${esc(x.x)}</span>${P[x.pid] ? ` <a href="#cards/${x.pid}">card ›</a>` : ''}</figcaption></figure>`).join('')}</div>`);
    packImgs();
    root.querySelectorAll('.pz-gal button').forEach((b) => b.addEventListener('click', () => { const x = PK.data.ph.find((y) => y.p === +b.dataset.p); if (window.MAZoom) window.MAZoom(b.querySelector('img').src, x.a); }));
  }
  function photoQuiz() {
    const list = shuffle(PK.data.ph); let i = 0, ok = 0; const wrong = [];
    const draw = () => {
      const x = list[i];
      if (!x) {
        const r = ok / list.length; S.prac.photos = Math.max(S.prac.photos || 0, ok); save(); sfx(r >= 0.9 ? 'win' : 'great'); if (r >= 0.9 && G.confetti) G.confetti();
        shell('pack', `<div class="pz-res"><h2>${ok} / ${list.length}</h2><p>photos named correctly</p>${wrong.length ? `<h3>Look at these again</h3><div class="pz-gal">${wrong.map((w) => `<figure><img data-pimg="f${w.p}" alt="${esc(w.a)}"><figcaption><b>${esc(w.a)}</b><span>${esc(w.x)}</span></figcaption></figure>`).join('')}</div>` : '<p>All correct – MashaAllah!</p>'}<div class="pz-row"><button type="button" class="pz-btn pri pz-again">Again</button><a class="pz-btn" href="#pack">Back</a></div></div>`);
        root.querySelector('.pz-again').addEventListener('click', photoQuiz); packImgs(); return;
      }
      const grp = (p) => (P[p] ? GRP[P[p].ch] : '');
      const others = PK.data.ph.filter((y) => y.a !== x.a);
      const near = shuffle(others.filter((y) => grp(y.pid) === grp(x.pid))).slice(0, 3);
      const opts = shuffle([x.a, ...near.map((y) => y.a), ...shuffle(others.filter((y) => !near.includes(y))).map((y) => y.a)].filter((v, k, a) => a.indexOf(v) === k).slice(0, 4));
      if (!opts.includes(x.a)) opts[0] = x.a;
      shell('pack', `<div class="pz-quiz"><div class="pz-qtop"><a class="pz-back" href="#pack">‹ Stop</a><b>Practical photo</b><span>${i + 1} / ${list.length} · ✓ ${ok}</span></div>
<div class="pz-prog"><i style="width:${(i / list.length) * 100}%"></i></div>
<figure class="pz-fig big"><img data-pimg="m${x.p}" alt="Specimen with covered labels"></figure>
<div class="pz-opts">${shuffle(opts).map((o, k) => `<button type="button" data-o="${esc(o)}"><span>${'ABCDEF'[k]}</span>${esc(o)}</button>`).join('')}</div><div class="pz-fb" hidden></div></div>`);
      packImgs();
      root.querySelectorAll('.pz-opts button').forEach((b) => b.addEventListener('click', async () => {
        const good = b.dataset.o === x.a; if (good) { ok++; sfx('good'); toast(pick(GOOD), 'ok'); } else { sfx('bad'); b.classList.add('bad'); wrong.push(x); }
        mark('ph' + x.p, good);
        root.querySelectorAll('.pz-opts button').forEach((y) => { y.disabled = true; if (y.dataset.o === x.a) y.classList.add('ok'); });
        const im = root.querySelector('.pz-fig img'); try { im.src = await pkImg('f' + x.p); } catch {}
        const fb = root.querySelector('.pz-fb'); fb.hidden = false;
        fb.innerHTML = `<p class="${good ? 'g' : 'r'}"><b>${good ? '✓ ' : '✗ It is: '}${esc(x.a)}</b></p><p>${esc(x.x)}</p>${P[x.pid] ? `<p><a href="#cards/${x.pid}">Open the card: <i>${esc(P[x.pid].n)}</i> ›</a></p>` : ''}<button type="button" class="pz-btn pri pz-next">Next ›</button>`;
        fb.querySelector('.pz-next').addEventListener('click', () => { i++; draw(); });
      }));
    };
    draw();
  }

  // ---------- router ----------
  function route() {
    const [mode, arg, rest] = (location.hash.slice(1) || 'home').split('/');
    Q = null;
    switch (mode) {
      case 'cards': return cards(arg);
      case 'tree': return tree(arg);
      case 'cycles': return cycles(arg);
      case 'who': return who();
      case 'compare': return compare(arg);
      case 'practical': return practical(arg);
      case 'terms': return terms(arg);
      case 'drill': return drill(arg);
      case 'colloq': return colloq(arg);
      case 'review': return arg === 'go' ? reviewGo() : review();
      case 'pack': return pack(arg, rest);
      default: return home();
    }
  }
  window.addEventListener('hashchange', route);
  route();
})();
