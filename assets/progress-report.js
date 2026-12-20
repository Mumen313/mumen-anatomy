// Mumen Anatomy – one shared progress summary for the "My progress" page.
// Every game calls window.MAReport(id, summary, active) when it starts and whenever it saves.
// summary: { name, href, subject, year, total, done, mastered, due, score (0–1), best, areas:[{name, score, n, href}] }
// Stored only in this browser: localStorage "ma-progress" (+ "ma-progress-days" = active days for the streak).
(function () {
  const KEY = 'ma-progress', DAYS = 'ma-progress-days';
  const day = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  window.MAReport = function (id, rec, active) {
    try {
      const all = get(KEY), prev = all[id] || {};
      const r = Object.assign({}, rec, { at: Date.now(), last: active ? Date.now() : prev.last || 0 });
      if (r.score != null) r.score = Math.max(0, Math.min(1, +r.score || 0));
      all[id] = r; put(KEY, all);
      if (active) { const d = get(DAYS), t = day(); d[t] = (d[t] || 0) + 1; const ks = Object.keys(d).sort(); while (ks.length > 400) delete d[ks.shift()]; put(DAYS, d); }
    } catch (e) {}
  };
  // reading (Mark as read) and topic ratings count as activity too
  window.MAActive = function () { const d = get(DAYS), t = day(); d[t] = (d[t] || 0) + 1; put(DAYS, d); };
})();
