// My progress – Physikum dashboard. Reads only this browser's data:
//  "ma-progress" (one summary per game, written by assets/progress-report.js), "mumen-anatomy-games" (best scores
//  of the quick games), "mumen-anatomy-read" (chapters marked as read), "ma-progress-days" (active days).
(function () {
  const root = document.getElementById('pgDash');
  const M = JSON.parse(document.getElementById('pgManifest').textContent);
  const BASE = root.dataset.base || '/';
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pct = (x) => Math.round(100 * (x || 0));
  const dayStr = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const ago = (t) => { if (!t) return 'not played yet'; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? d + ' days ago' : 'over a month ago'; };
  const band = (p) => p >= 0.85 ? ['Physikum-ready, insha’Allah', 'go'] : p >= 0.7 ? ['Strong – keep your reviews going', 'ok'] : p >= 0.5 ? ['Halfway – focus on the red areas', 'mid'] : p >= 0.25 ? ['Building the base', 'low'] : p > 0 ? ['Just started – every day counts', 'low'] : ['Start a game to measure', 'none'];
  const color = (p) => p >= 0.75 ? 'var(--pg-go)' : p >= 0.5 ? 'var(--pg-ok)' : p >= 0.25 ? 'var(--pg-mid)' : 'var(--pg-low)';
  let YEAR = (() => { try { return localStorage.getItem('ma-progress-year') || 'all'; } catch (e) { return 'all'; } })();

  function data() {
    const P = get('ma-progress'), Q = get('mumen-anatomy-games'), R = get('mumen-anatomy-read'), DAYS = get('ma-progress-days');
    const inYear = (y) => YEAR === 'all' || String(y) === YEAR;
    const games = M.games.filter((g) => inYear(g.year)).map((g) => { const r = P[g.id]; return Object.assign({}, g, r || {}, { played: !!(r && (r.done || r.last)), score: r ? r.score || 0 : 0 }); });
    const quick = M.quick.filter((q) => inYear(q.year)).map((q) => {
      const played = q.ids.filter((id) => Q[id]);
      const score = q.ids.reduce((a, id) => a + ((Q[id] && Q[id].stars) || 0) / 3, 0) / (q.ids.length || 1);
      const last = Math.max(0, ...played.map((id) => Date.parse(Q[id].date || 0) || 0));
      return Object.assign({}, q, { id: 'q:' + q.name, played: played.length > 0, score, total: q.ids.length, done: played.length, mastered: q.ids.filter((id) => Q[id] && Q[id].stars >= 3).length, due: 0, last, quick: true });
    });
    const all = games.concat(quick);
    const subjects = M.subjects.filter((s) => YEAR === 'all' || s.years.includes(+YEAR)).map((s) => {
      const gs = all.filter((g) => g.subject === s.id);
      const wt = (g) => (g.quick ? 0.5 : 1);                      // quick games count half
      const wsumG = gs.reduce((a, g) => a + wt(g), 0);
      const gScore = wsumG ? gs.reduce((a, g) => a + wt(g) * g.score, 0) / wsumG : 0;
      const keys = M.reading[s.id] || [];
      const read = keys.filter((k) => R[k]).length;
      const rScore = keys.length ? read / keys.length : null;
      const score = rScore == null ? gScore : gs.length ? 0.75 * gScore + 0.25 * rScore : rScore;
      return Object.assign({}, s, { games: gs, gScore, read, readTotal: keys.length, rScore, score, due: gs.reduce((a, g) => a + (g.due || 0), 0) });
    });
    const wsum = subjects.reduce((a, s) => a + s.w, 0) || 1;
    const overall = subjects.reduce((a, s) => a + s.w * s.score, 0) / wsum;
    return { games: all, subjects, overall, DAYS, R };
  }

  function gauge(p) {
    const r = 54, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, p));
    return `<svg viewBox="0 0 140 140" class="pg-gauge" aria-hidden="true"><circle cx="70" cy="70" r="${r}" class="pg-g-bg"/><circle cx="70" cy="70" r="${r}" class="pg-g-fg" style="stroke:${color(v)};stroke-dasharray:${c * v} ${c}"/><text x="70" y="78" text-anchor="middle">${pct(v)}%</text></svg>`;
  }
  const bar = (p, label) => `<span class="pg-bar" title="${esc(label || '')}"><i style="width:${pct(p)}%;background:${color(p)}"></i></span>`;

  function streak(DAYS) {
    let n = 0; const d = new Date();
    if (!DAYS[dayStr(d)]) d.setDate(d.getDate() - 1);           // today not yet → count from yesterday
    while (DAYS[dayStr(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function heat(DAYS) {
    const end = new Date(), cells = [];
    for (let i = 83; i >= 0; i--) { const d = new Date(end); d.setDate(end.getDate() - i); const n = DAYS[dayStr(d)] || 0; cells.push(`<i class="h${n ? (n < 5 ? 1 : n < 15 ? 2 : 3) : 0}" title="${dayStr(d)}${n ? ' · active' : ''}"></i>`); }
    return `<div class="pg-heat" aria-label="Active days in the last 12 weeks">${cells.join('')}</div>`;
  }

  function energy(D) {
    const c = [];
    for (const s of D.subjects) {
      for (const g of s.games) {
        if (!g.played) { c.push({ g: g.id, p: s.w * (g.quick ? 0.4 : 0.8), t: `${g.name}`, why: 'not started yet', sub: s, href: g.href, s: 0 }); continue; }
        if (g.due) c.push({ g: g.id + ':rev', p: 1000 + g.due, t: `${g.name} – reviews`, why: `${g.due} review${g.due === 1 ? '' : 's'} waiting today`, sub: s, href: g.href, s: g.score, rev: true });
        // started material that is still weak beats material never touched in an untouched game
        for (const a of g.areas || []) if (a.score < 0.7) c.push({ g: g.id, p: s.w * (1 - a.score) * (a.score > 0 ? 1.3 : 1) * Math.min(1.4, 0.6 + Math.log10(1 + (a.n || 1)) / 2), t: a.name, why: a.score <= 0 ? 'not practised yet' : `only ${pct(a.score)} % known`, sub: s, href: a.href || g.href, s: a.score });
      }
      if (s.readTotal && s.rScore < 0.5) c.push({ g: s.id + ':read', read: true, p: s.w * 0.6 * (1 - s.rScore), t: `${s.name} – reading`, why: `${s.read} of ${s.readTotal} chapters read`, sub: s, href: s.href, s: s.rScore });
    }
    // the "not started" items are many – show the most important first and avoid flooding with one subject
    c.sort((a, b) => b.p - a.p);
    // reviews first (max 3), then the weakest areas – one per game, two per subject
    const out = [], per = {}, seen = new Set();
    for (const x of c.filter((y) => y.rev).slice(0, 3)) { out.push(x); seen.add(x.g); }
    for (const x of c.filter((y) => !y.rev)) {
      if (seen.has(x.g) || (per[x.sub.id] || 0) >= 2) continue;
      seen.add(x.g); per[x.sub.id] = (per[x.sub.id] || 0) + 1; out.push(x);
      if (out.length >= 7) break;
    }
    return out;
  }

  function render() {
    const D = data();
    const [bText, bCls] = band(D.overall);
    const played = D.games.filter((g) => g.played);
    const mastered = D.games.reduce((a, g) => a + (g.mastered || 0), 0);
    const practised = D.games.reduce((a, g) => a + (g.done || 0), 0);
    const due = D.games.reduce((a, g) => a + (g.due || 0), 0);
    const readN = Object.keys(D.R).length;
    const last30 = Object.keys(D.DAYS).filter((k) => Date.now() - Date.parse(k) < 30 * 864e5).length;
    const st = streak(D.DAYS);
    const title = YEAR === '1' ? '1st-year readiness' : YEAR === '2' ? '2nd-year readiness' : 'Physikum readiness';
    const weakest = [...D.subjects].sort((a, b) => a.score - b.score)[0];
    const strongest = [...D.subjects].sort((a, b) => b.score - a.score)[0];
    const E = energy(D);

    root.innerHTML = `
<section class="pg-hero pg-${bCls}">
  ${gauge(D.overall)}
  <div class="pg-hero-t">
    <span class="eyebrow">${title}</span>
    <h2>${esc(bText)}</h2>
    <p>${played.length ? `You have practised in <b>${played.length}</b> of ${D.games.length} games.${strongest && strongest.score > 0 ? ` Your strongest subject is <b>${esc(strongest.name)}</b>` : ''}${weakest && weakest !== strongest ? `, the one that needs the most energy is <b>${esc(weakest.name)}</b>.` : '.'}` : 'Play any game or mark a chapter as read – your dashboard fills itself.'}</p>
    ${due ? `<p class="pg-due">⏰ <b>${due} review${due === 1 ? '' : 's'}</b> waiting today – doing them first keeps what you learned.</p>` : ''}
  </div>
</section>

<section class="pg-stats" aria-label="What you achieved">
  <div><b>${mastered}</b><span>things mastered</span></div>
  <div><b>${practised}</b><span>things practised</span></div>
  <div><b>${readN}</b><span>chapters read</span></div>
  <div><b>${st}</b><span>day${st === 1 ? '' : 's'} streak 🔥</span></div>
  <div><b>${last30}</b><span>active days this month</span></div>
</section>

<section class="pg-energy">
  <h2>Where to spend your energy next</h2>
  ${E.length ? `<ol>${E.map((x) => `<li><span class="pg-e-ico">${x.sub.icon}</span><span class="pg-e-t"><b>${esc(x.t)}</b><small>${esc(x.why)}</small></span>${bar(x.s)}<a class="btn${x.rev ? ' primary' : ''}" href="${BASE}${esc(x.href)}">${x.rev ? 'Review' : x.read ? 'Read' : 'Train'} ›</a></li>`).join('')}</ol>` : '<p class="muted">Nothing urgent – you are in great shape. Keep your daily reviews.</p>'}
</section>

<section class="pg-subjects">
  <h2>Your subjects</h2>
  <div class="pg-sgrid">${D.subjects.map((s) => `
    <article class="pg-sub">
      <header><span class="pg-s-ico">${s.icon}</span><h3>${esc(s.name)}</h3><b class="pg-s-pc" style="color:${color(s.score)}">${pct(s.score)}%</b></header>
      ${bar(s.score)}
      <ul class="pg-games">${s.games.map((g) => `<li><a href="${BASE}${esc(g.href)}">${esc(g.name)}</a>${bar(g.score)}<span class="pg-g-pc">${g.played ? pct(g.score) + '%' : '–'}</span><small>${g.played ? `${g.mastered || 0}${g.total ? ' of ' + g.total : ''} mastered${g.due ? ` · <b class="pg-dueb">${g.due} due</b>` : ''} ${g.last ? ' · ' + ago(g.last) : ''}${g.best ? ' · ' + esc(g.best) : ''}` : 'not started yet'}</small></li>`).join('') || '<li class="muted">No games for this year yet.</li>'}</ul>
      ${s.readTotal ? `<p class="pg-read">📖 ${s.read} of ${s.readTotal} chapters read ${bar(s.rScore)}</p>` : ''}
    </article>`).join('')}</div>
</section>

<section class="pg-activity">
  <h2>Your last 12 weeks</h2>
  ${heat(D.DAYS)}
  <p class="muted">Every green square is a day you trained or read. Short daily sessions beat long nights before the exam.</p>
</section>`;
  }

  document.querySelectorAll('.pg-years [data-year]').forEach((b) => {
    b.classList.toggle('on', b.dataset.year === YEAR);
    b.addEventListener('click', () => {
      YEAR = b.dataset.year; try { localStorage.setItem('ma-progress-year', YEAR); } catch (e) {}
      document.querySelectorAll('.pg-years [data-year]').forEach((x) => x.classList.toggle('on', x === b));
      render();
    });
  });
  render();
  window.addEventListener('storage', render);
  window.addEventListener('pageshow', render);
})();
