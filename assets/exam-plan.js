// Checklists for cytology, histology and embryology: ticks, progress and the day plan.
// "Read" shares the "Mark as read" store of site.js, so it matches the chapter pages.
(() => {
  if (!document.querySelector('[data-ch], [data-know], [data-q]')) return;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const READ = 'mumen-anatomy-read', PLAN = 'ma-cyto-plan', DAY = 864e5;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], plan = document.getElementById('xp'), date = document.getElementById('xpDate');
  const load = () => ({ q: {}, t: {}, k: {}, ...get(PLAN, {}) });
  let P = load();
  const utc = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const now = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
  const fmt = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const on = (sel) => $$(sel).filter((i) => i.checked).length;
  const inRange = (r) => { const [a, b] = r.split('-').map(Number); let n = 0; for (let q = a; q <= b; q++) if (P.q[q]) n++; return [n, b - a + 1]; };
  function feel(n, all) {
    const p = n / all;
    return !n ? 'Tick your first chapter.' : p < .25 ? `You know ${n} of ${all} chapters. Good start.` : p < .5 ? `You know ${n} of ${all} chapters. It is growing.`
      : p < .75 ? `You know ${n} of ${all} chapters. More than half is done.` : p < 1 ? `You know ${n} of ${all} chapters. Almost there.` : `You know all ${all} chapters. Now train in the games.`;
  }
  function paint() {
    const R = get(READ, {});
    $$('[data-ch]').forEach((i) => { i.checked = !!R[i.dataset.ch]; });
    $$('[data-know]').forEach((i) => { i.checked = !!P.k[i.dataset.know]; });
    $$('[data-q]').forEach((i) => { i.checked = !!P.q[i.dataset.q]; });
    $$('[data-task]').forEach((i) => { i.checked = !!P.t[i.dataset.task]; });
    $$('[data-bar]').forEach((e) => {
      const k = e.dataset.bar, [n, all] = k === 'q' ? inRange(e.dataset.range) : [on(`[data-${k}]`), $$(`[data-${k}]`).length];
      e.textContent = `${n} of ${all}`; e.previousElementSibling.firstElementChild.style.width = (all ? 100 * n / all : 0) + '%';
    });
    $$('[data-group]').forEach((e) => { e.textContent = inRange(e.dataset.group).join(' of '); });
    $$('[data-feel]').forEach((e) => { const s = feel(on('[data-know]'), $$('[data-know]').length); if (e.textContent !== s) e.textContent = s; });
    if (plan) days();
  }
  function days() {
    const L = +plan.dataset.days, T = +plan.dataset.train, $ = (s) => plan.querySelector(s);
    const today = now(), exam = date.value ? utc(date.value) : NaN, left = Math.round((exam - today) / DAY), total = Math.round((exam - P.start) / DAY), ok = total > 0;
  // The last T days before the exam are for training; the learning days share the time before them.
    const tr = Math.min(T, Math.floor(total / 3)), learn = total - tr;
    $$('.xp-day', plan).forEach((d) => {
      const n = +d.dataset.day;
      const off = n > L ? learn + Math.floor((n - L - 1) * tr / T) : learn >= L ? n - 1 : Math.floor((n - 1) * learn / L);
      const t = P.start + Math.min(off, total - 1) * DAY, done = [...d.querySelectorAll('input')].every((i) => i.checked);
      d.querySelector('time').textContent = ok ? fmt(t) : '';
      d.classList.toggle('today', ok && t === today); d.classList.toggle('done', done); d.classList.toggle('late', ok && t < today && !done);
    });
    $('#xpLeft').textContent = Number.isNaN(left) ? 'Choose your exam date.' : left < 0 ? 'This date has passed. Choose your exam date.' : left === 0 ? 'Today is the exam. Good luck!'
      : `${left} day${left === 1 ? '' : 's'} left.${total < L + T ? ' Time is short, so some dates have more than one step.' : ''}`;
  }
  document.addEventListener('change', (e) => {
    const i = e.target; if (!i.matches || !i.matches('#xpDate, [data-ch], [data-know], [data-q], [data-task]')) return;
    P = { ...load(), start: P.start };
    if (i === date) P.exam = date.value;
    else if (i.dataset.ch) { const R = get(READ, {}); if (i.checked) R[i.dataset.ch] = new Date().toISOString().slice(0, 10); else delete R[i.dataset.ch]; set(READ, R); window.dispatchEvent(new Event('ma-ticked')); }
    else { const [s, k] = i.dataset.q ? [P.q, i.dataset.q] : i.dataset.know ? [P.k, i.dataset.know] : [P.t, i.dataset.task]; if (i.checked) s[k] = 1; else delete s[k]; }
    if (i.checked && window.MAActive) window.MAActive();
    set(PLAN, P); paint();
  });
  const again = () => { P = { ...load(), start: P.start }; paint(); };
  addEventListener('pageshow', again); addEventListener('ma-marked', again);
  addEventListener('storage', (e) => { if (e.key === READ || e.key === PLAN) again(); });
  if (plan) { if (P.exam) date.value = P.exam; if (!P.start) P.start = now(); set(PLAN, P); }
  paint();
})();
