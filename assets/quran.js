// Quran on the prayer page: one explained verse a day, the reader and the archive (data: src/quran.mjs).
(function () {
  const root = document.getElementById('quran');
  if (!root) return;
  const Q = JSON.parse(document.getElementById('quranData').textContent);
  const BASE = document.currentScript.dataset.base;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const arNum = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const S = (n) => { const [no, ar, name, en, place, verses, juz] = Q.surahs[n - 1]; return { no, ar, name, en, place, verses, juz }; };

  // ---------- which verse belongs to which day ----------
  const plan = []; // [surah, verse] per day
  const first = {}; // surah -> index of its verse 1
  for (const s of Q.order) { if (plan.length >= Q.days) break; first[s] = plan.length; for (let v = 1; v <= S(s).verses; v++) plan.push([s, v]); }
  const start = Date.parse(Q.start + 'T00:00:00Z');
  function dayIndex() { // same calendar day as the prayer times (the chosen city), otherwise the visitor's own
    let tz;
    try { tz = JSON.parse(localStorage.getItem('ma-prayer')).place.tz; } catch {}
    let p;
    try { p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()); }
    catch { p = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()); }
    const g = (k) => Number(p.find((x) => x.type === k).value);
    return Math.max(0, Math.min(plan.length - 1, Math.round((Date.UTC(g('year'), g('month') - 1, g('day')) - start) / 864e5)));
  }
  const dateOf = (i, opt = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat('en-GB', { ...opt, timeZone: 'UTC' }).format(new Date(start + i * 864e5));

  let today = dayIndex(), shown = today, surah = 1, explain = {};
  const cache = {};
  const getJson = async (f) => { const r = await fetch(BASE + f); if (!r.ok) throw new Error(r.status); return r.json(); };
  const load = (n) => (cache[n] = cache[n] || getJson(`${n}.json?v=1`).catch((e) => { delete cache[n]; throw e; }));
  const failed = (again) => `<p>This part could not be loaded. Please check your connection. <button type="button" class="btn" data-qretry="${again}">Try again</button></p>`;
  const doneIn = (s) => (first[s] === undefined ? 0 : Math.max(0, Math.min(S(s).verses, today - first[s] + 1)));

  // ---------- verse of the day ----------
  async function renderDay() {
    const box = $('qrDay'), i = shown, [s, v] = plan[i], m = S(s);
    let list;
    try { list = await load(s); } catch { box.innerHTML = failed('day'); return; }
    if (i !== shown) return;
    const [ar, en] = list[v - 1];
    box.innerHTML = `
      <div class="qr-day-top"><h2>${i === today ? 'Verse of the day' : 'Verse explained'}</h2><p>Day ${i + 1}, ${esc(dateOf(i))}</p></div>
      <p class="qr-ar" lang="ar" dir="rtl">${esc(ar)}</p>
      <p class="qr-en">${esc(en)}</p>
      <p class="qr-ref"><a href="#quran-${s}-${v}">${esc(m.name)} ${s}:${v}</a> <span lang="ar">${esc(m.ar)}</span></p>
      <div class="qr-ex"><h3>Explanation</h3><p>${esc(explain[s][v - 1])}</p></div>
      <div class="qr-day-nav"><button type="button" class="btn" data-qday="${i - 1}"${i ? '' : ' disabled'}>‹ Previous day</button>${i === today ? (today < plan.length - 1 ? '<span>A new verse comes tomorrow</span>' : '') : `<button type="button" class="btn" data-qday="${i + 1}">Next day ›</button><button type="button" class="btn" data-qday="${today}">Today</button>`}</div>`;
  }

  // ---------- list of surahs ----------
  function renderSide() {
    let juz = null, rows = '';
    for (const n of Q.order) {
      const m = S(n), d = doneIn(n), group = n === 1 ? 'The opening' : `Juz ${m.juz}`;
      if (group !== juz) { rows += `${juz ? '</ol>' : ''}<h3>${group}</h3><ol>`; juz = group; }
      rows += `<li data-find="${esc(`${n} ${m.name} ${m.en}`.toLowerCase())}"><a href="#quran-${n}"${n === surah ? ' aria-current="true"' : ''}><span class="qr-no">${n}</span><span class="qr-nm"><b>${esc(m.name)}</b><small>${esc(m.en)}${d ? ` · <i>${d === m.verses ? 'all explained' : `${d} of ${m.verses} explained`}</i>` : ''}</small></span><span class="qr-nar" lang="ar">${esc(m.ar)}</span></a></li>`;
    }
    $('qrSide').innerHTML = `<details id="qrPick"${matchMedia('(min-width:861px)').matches ? ' open' : ''}><summary>Choose a surah</summary><input type="search" id="qrFind" placeholder="Find a surah, e.g. Yusuf or 36" aria-label="Find a surah"><div class="qr-list">${rows}</ol><p class="qr-none" hidden>No surah found. Try the number or another spelling.</p></div></details>`;
  }
  const mark = () => root.querySelectorAll('.qr-list a').forEach((a) => (a.getAttribute('href') === `#quran-${surah}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));

  // ---------- reader ----------
  async function renderSurah(n, verse, jump) {
    surah = n; mark();
    const box = $('qrMain'), m = S(n);
    let list;
    try { list = await load(n); } catch { if (surah === n) box.innerHTML = failed('surah'); return; }
    if (surah !== n) return;
    const k = Q.order.indexOf(n), prev = Q.order[k - 1], next = Q.order[k + 1];
    const link = (x, t) => (x ? `<a class="btn" href="#quran-${x}">${t}</a>` : '<span></span>');
    const verseHtml = ([ar, en], i) => {
      const v = i + 1, day = first[n] === undefined ? null : first[n] + i;
      const ex = day === null ? '' : day <= today
        ? `<div class="qr-ex"><h4>Explanation</h4><p>${esc(explain[n][i])}</p></div>`
        : `<p class="qr-soon">Explanation on ${esc(dateOf(day))}</p>`;
      return `<li id="quran-${n}-${v}" class="qr-v"><p class="qr-ar" lang="ar" dir="rtl">${esc(ar)} <span class="qr-end">\u06dd${arNum(v)}</span></p><p class="qr-en"><b>${v}</b> ${esc(en)}</p>${ex}</li>`;
    };
    box.innerHTML = `
      <header class="qr-sh"><p class="qr-sh-ar" lang="ar" dir="rtl">سورة ${esc(m.ar)}</p><h3>${n}. ${esc(m.name)}</h3><p>${esc(m.en)} · ${m.verses} verses · revealed in ${m.place}</p></header>
      ${n === 1 || n === 9 ? '' : `<p class="qr-ar qr-bas" lang="ar" dir="rtl">${esc((await load(1))[0][0])}</p>`}
      <ol class="qr-verses">${list.map(verseHtml).join('')}</ol>
      <nav class="qr-next" aria-label="Surahs">${link(prev, `‹ ${prev ? esc(S(prev).name) : ''}`)}${link(next, `${next ? esc(S(next).name) : ''} ›`)}</nav>`;
    if (!jump) return;
    const el = verse ? $(`quran-${n}-${verse}`) : box;
    if (!el) return;
    el.scrollIntoView({ block: 'start' });
    if (verse) el.classList.add('hit'); else box.focus({ preventScroll: true });
  }

  // ---------- archive (newest first) ----------
  function renderArchive() {
    let s0 = null, html = '';
    for (let i = today; i >= 0; i--) {
      const [s, v] = plan[i];
      if (s !== s0) { html += `${s0 ? '</ol>' : ''}<h3>${esc(S(s).name)} <span lang="ar">${esc(S(s).ar)}</span></h3><ol>`; s0 = s; }
      html += `<li><details${i === today ? ' open' : ''}><summary><b>${s}:${v}</b><span>${esc(explain[s][v - 1])}</span><time>${esc(dateOf(i, { day: 'numeric', month: 'short', year: 'numeric' }))}</time></summary><p>${esc(explain[s][v - 1])}</p><a href="#quran-${s}-${v}">Read it in the surah ›</a></details></li>`;
    }
    $('qrArchive').innerHTML = html + '</ol>';
  }
  function tab(name) {
    root.querySelectorAll('[data-qtab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.qtab === name)));
    $('qrBody').hidden = name !== 'read'; $('qrArchive').hidden = name !== 'archive';
    if (name === 'archive') renderArchive();
  }

  // ---------- events ----------
  function fromHash() {
    const h = /^#quran-(\d+)(?:-(\d+))?$/.exec(location.hash);
    if (!h || !Q.surahs[h[1] - 1]) return false;
    tab('read');
    if (matchMedia('(max-width:860px)').matches && $('qrPick')) $('qrPick').open = false;
    renderSurah(Number(h[1]), Number(h[2]) || 0, true);
    return true;
  }
  addEventListener('hashchange', fromHash);
  root.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#quran-"]');
    if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); fromHash(); return; } // same link again
    const d = e.target.closest('[data-qday]'), t = e.target.closest('[data-qtab]'), r = e.target.closest('[data-qretry]');
    if (d) { shown = Math.max(0, Math.min(today, Number(d.dataset.qday))); renderDay(); }
    if (t) tab(t.dataset.qtab);
    if (r) r.dataset.qretry === 'surah' ? renderSurah(surah) : r.dataset.qretry === 'day' ? renderDay() : init();
  });
  root.addEventListener('input', (e) => {
    if (e.target.id !== 'qrFind') return;
    const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
    const q = norm(e.target.value);
    let hits = 0;
    root.querySelectorAll('.qr-list ol').forEach((ol) => {
      let any = 0;
      ol.querySelectorAll('li').forEach((li) => { const ok = !q || (/^\d+$/.test(q) ? li.dataset.find.split(' ')[0] === q : norm(li.dataset.find).includes(q)); li.hidden = !ok; any += ok; });
      ol.hidden = ol.previousElementSibling.hidden = !any; hits += any;
    });
    root.querySelector('.qr-none').hidden = !!hits;
  });
  function refresh() { // new day while the page stays open, or another city was chosen
    const d = dayIndex();
    if (d === today) return;
    const follow = shown === today || shown > d;
    today = d; if (follow) shown = d;
    renderDay(); renderSide(); renderSurah(surah); if (!$('qrArchive').hidden) renderArchive();
  }
  async function init() {
    try { explain = await getJson(`explain.json?v=${Q.v}`); } catch { $('qrDay').innerHTML = failed('all'); return; }
    renderSide(); renderDay();
    if (!fromHash()) renderSurah(plan[today][0]);
    setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  }
  init();
})();
