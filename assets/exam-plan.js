// Cytology exam checklist: dates, ticks, progress.
// Chapter ticks share the "Mark as read" store of site.js, so they match the chapter pages.
(() => {
  const root = document.getElementById('xp'); if (!root) return;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const READ = 'mumen-anatomy-read', PLAN = 'ma-cyto-plan', DAY = 864e5;
  const L = +root.dataset.days, T = +root.dataset.train, $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const utc = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const now = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
  const fmt = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  let P = { q: {}, t: {}, ...get(PLAN, {}) };
  const date = $('#xpDate');
  if (P.exam) date.value = P.exam;
  if (!P.start) P.start = now();
  const bar = (id, n, all) => { $('#xpB' + id).style.width = (100 * n / all) + '%'; $('#xpT' + id).textContent = `${n} of ${all}`; };
  function paint() {
    const R = get(READ, {}), ch = $$('[data-ch]'), qs = $$('[data-q]');
    ch.forEach((i) => { i.checked = !!R[i.dataset.ch]; });
    qs.forEach((i) => { i.checked = !!P.q[i.dataset.q]; });
    $$('[data-task]').forEach((i) => { i.checked = !!P.t[i.dataset.task]; });
    bar(1, ch.filter((i) => i.checked).length, ch.length); bar(2, qs.filter((i) => i.checked).length, qs.length);
    $$('[data-group]').forEach((e) => { const [a, b] = e.dataset.group.split('-').map(Number); e.textContent = `${qs.filter((i) => i.checked && +i.dataset.q >= a && +i.dataset.q <= b).length} of ${b - a + 1}`; });
    // The last T days before the exam are for training; the learning days share the time before them.
    const today = now(), exam = date.value ? utc(date.value) : NaN, left = Math.round((exam - today) / DAY), total = Math.round((exam - P.start) / DAY), ok = total > 0;
    const tr = Math.min(T, Math.floor(total / 3)), learn = total - tr;
    $$('.xp-day').forEach((d) => {
      const n = +d.dataset.day;
      const off = n > L ? learn + Math.floor((n - L - 1) * tr / T) : learn >= L ? n - 1 : Math.floor((n - 1) * learn / L);
      const t = P.start + Math.min(off, total - 1) * DAY, done = [...d.querySelectorAll('input')].every((i) => i.checked);
      d.querySelector('time').textContent = ok ? fmt(t) : '';
      d.classList.toggle('today', ok && t === today); d.classList.toggle('done', done); d.classList.toggle('late', ok && t < today && !done);
    });
    $('#xpLeft').textContent = Number.isNaN(left) ? 'Choose your exam date.' : left < 0 ? 'This date has passed. Choose your exam date.' : left === 0 ? 'Today is the exam. Good luck!'
      : `${left} day${left === 1 ? '' : 's'} left.${total < L + T ? ' Time is short, so some dates have more than one step.' : ''}`;
  }
  root.addEventListener('change', (e) => {
    const i = e.target;
    if (i === date) P.exam = date.value;
    else if (i.dataset.ch) { const R = get(READ, {}); if (i.checked) R[i.dataset.ch] = new Date().toISOString().slice(0, 10); else delete R[i.dataset.ch]; set(READ, R); }
    else { const s = i.dataset.q ? P.q : P.t, k = i.dataset.q || i.dataset.task; if (i.checked) s[k] = 1; else delete s[k]; }
    if (i.checked && window.MAActive) window.MAActive();
    set(PLAN, P); paint();
  });
  addEventListener('pageshow', paint);
  addEventListener('storage', (e) => { if (e.key === READ || e.key === PLAN) { P = { q: {}, t: {}, ...get(PLAN, P) }; paint(); } });
  set(PLAN, P); paint();
})();
