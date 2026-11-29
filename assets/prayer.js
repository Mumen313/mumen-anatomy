// Islamic prayer times – calculated in the visitor's browser (no server, no API key).
// Algorithm: the standard astronomical method used by PrayTimes.org (sun position → angle times),
// with a high-latitude rule for Europe. City search: Open-Meteo geocoding (free, no key).
(function () {
  const KEY = 'ma-prayer';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- calculation methods ----------
  const METHODS = {
    MWL: { name: 'Muslim World League', fajr: 18, isha: 17 },
    ISNA: { name: 'ISNA (North America)', fajr: 15, isha: 15 },
    Egypt: { name: 'Egyptian General Authority', fajr: 19.5, isha: 17.5 },
    Makkah: { name: 'Umm al-Qura (Makkah)', fajr: 18.5, ishaMin: 90 },
    Karachi: { name: 'University of Islamic Sciences, Karachi', fajr: 18, isha: 18 },
    Turkey: { name: 'Diyanet (Turkey)', fajr: 18, isha: 17, adj: { sunrise: -7, dhuhr: 5, asr: 4, maghrib: 7 } },
    France: { name: 'UOIF (France)', fajr: 12, isha: 12 },
  };
  const BY_COUNTRY = { US: 'ISNA', CA: 'ISNA', SA: 'Makkah', AE: 'Makkah', QA: 'Makkah', KW: 'Makkah', BH: 'Makkah', OM: 'Makkah', YE: 'Makkah', EG: 'Egypt', SY: 'Egypt', LB: 'Egypt', JO: 'Egypt', IQ: 'Egypt', PS: 'Egypt', SD: 'Egypt', LY: 'Egypt', PK: 'Karachi', IN: 'Karachi', BD: 'Karachi', AF: 'Karachi', TR: 'Turkey', FR: 'France' };
  const NAMES = [['fajr', 'Fajr', 'الفجر'], ['sunrise', 'Sunrise', 'الشروق'], ['dhuhr', 'Dhuhr', 'الظهر'], ['asr', 'Asr', 'العصر'], ['maghrib', 'Maghrib', 'المغرب'], ['isha', 'Isha', 'العشاء']];

  // ---------- astronomy (degrees) ----------
  const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
  const sin = (d) => Math.sin(rad(d)), cos = (d) => Math.cos(rad(d)), tan = (d) => Math.tan(rad(d));
  const asin = (x) => deg(Math.asin(x)), acos = (x) => deg(Math.acos(x)), atan2 = (y, x) => deg(Math.atan2(y, x)), acot = (x) => deg(Math.atan(1 / x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  const fixAngle = (a) => fix(a, 360), fixHour = (a) => fix(a, 24);
  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function sunPos(jd) {
    const D = jd - 2451545.0;
    const g = fixAngle(357.529 + 0.98560028 * D);
    const q = fixAngle(280.459 + 0.98564736 * D);
    const L = fixAngle(q + 1.915 * sin(g) + 0.02 * sin(2 * g));
    const e = 23.439 - 0.00000036 * D;
    const RA = fixHour(atan2(cos(e) * sin(L), cos(L)) / 15);
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - RA };
  }

  // times in hours UTC for the local calendar date y-m-d at lat/lng
  function compute(y, m, d, lat, lng, methodKey, hanafi) {
    const M = METHODS[methodKey] || METHODS.MWL;
    const jDate = julian(y, m, d) - lng / (15 * 24);
    const midDay = (t) => fixHour(12 - sunPos(jDate + t).eqt);
    const angleTime = (angle, t, ccw) => {
      const decl = sunPos(jDate + t).decl;
      const noon = midDay(t);
      const x = acos((-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
      return noon + (ccw ? -x : x);
    };
    const asrTime = (factor, t) => { const decl = sunPos(jDate + t).decl; return angleTime(-acot(factor + tan(Math.abs(lat - decl))), t); };
    let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, maghrib: 18, isha: 18 };
    for (let i = 0; i < 2; i++) {
      const p = Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v / 24]));
      t = {
        fajr: angleTime(M.fajr, p.fajr, true),
        sunrise: angleTime(0.833, p.sunrise, true),
        dhuhr: midDay(p.dhuhr),
        asr: asrTime(hanafi ? 2 : 1, p.asr),
        sunset: angleTime(0.833, p.sunset),
        maghrib: angleTime(0.833, p.maghrib),
        isha: M.isha ? angleTime(M.isha, p.isha) : 18,
      };
    }
    // to UTC
    for (const k in t) t[k] += -lng / 15;
    if (M.ishaMin) t.isha = t.maghrib + M.ishaMin / 60;
    // high latitudes (e.g. Germany in summer): angle-based portion of the night
    const night = fixHour(t.sunrise - t.sunset);
    const hl = (time, base, angle, ccw) => {
      const portion = (angle / 60) * night;
      const diff = ccw ? fixHour(base - time) : fixHour(time - base);
      return isNaN(time) || diff > portion ? base + (ccw ? -portion : portion) : time;
    };
    t.fajr = hl(t.fajr, t.sunrise, M.fajr, true);
    if (!M.ishaMin) t.isha = hl(t.isha, t.sunset, M.isha, false);
    if (M.adj) for (const k in M.adj) t[k] += M.adj[k] / 60;
    return t;
  }

  // ---------- time-zone helpers ----------
  function partsIn(tz, date = new Date()) {
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
    const g = (k) => Number(f.find((x) => x.type === k).value);
    return { y: g('year'), m: g('month'), d: g('day') };
  }
  function dayTimes(place, set, offsetDays = 0) {
    const base = new Date(Date.now() + offsetDays * 864e5);
    const { y, m, d } = partsIn(place.tz, base);
    const t = compute(y, m, d, place.lat, place.lng, set.method, set.hanafi);
    const utc0 = Date.UTC(y, m - 1, d);
    const out = {};
    for (const [k] of NAMES) out[k] = isNaN(t[k]) ? null : new Date(utc0 + Math.round(t[k] * 60) * 60000);
    return out;
  }
  const fmt = (date, tz) => (date ? new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(date) : '—');
  const hijri = (tz) => { try { return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: tz, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch { return ''; } };
  const gregorian = (tz) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  function nextPrayer(place, set) {
    const now = Date.now();
    for (const off of [0, 1]) {
      const t = dayTimes(place, set, off);
      for (const [k, en] of NAMES) if (k !== 'sunrise' && t[k] && t[k].getTime() > now) return { k, en, at: t[k] };
    }
    return null;
  }
  const until = (date) => { const min = Math.max(0, Math.round((date - Date.now()) / 60000)); return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`; };
  function qibla(lat, lng) {
    const k = { lat: 21.4225, lng: 39.8262 };
    const b = atan2(sin(k.lng - lng), cos(lat) * tan(k.lat) - sin(lat) * cos(k.lng - lng));
    return Math.round(fixAngle(b));
  }


  // ---------- one sentence a day (same for everyone on the same date) ----------
  // Qur'an verses: own plain English rendering of the meaning. Hadith: with the collection. Others: author as commonly cited.
  const QUOTES = [
    { t: 'Indeed, with hardship comes ease.', ar: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا', s: 'Qur’an 94:6' },
    { t: 'The good physician treats the disease; the great physician treats the patient who has the disease.', s: 'William Osler' },
    { t: 'Whoever follows a path in search of knowledge, Allah makes easy for him a path to Paradise.', s: 'Prophet Muhammad ﷺ – Sahih Muslim' },
    { t: 'Education is the most powerful weapon which you can use to change the world.', s: 'Nelson Mandela' },
    { t: 'My Lord, increase me in knowledge.', ar: 'رَبِّ زِدْنِي عِلْمًا', s: 'Qur’an 20:114' },
    { t: 'Success is the sum of small efforts, repeated day in and day out.', s: 'Robert Collier' },
    { t: 'Allah has not sent down a disease without also sending down its cure.', s: 'Prophet Muhammad ﷺ – Sahih al-Bukhari' },
    { t: 'It always seems impossible until it is done.', s: 'Nelson Mandela' },
    { t: 'Whoever saves one life, it is as if he had saved all of humanity.', ar: 'وَمَنْ أَحْيَاهَا فَكَأَنَّمَا أَحْيَا النَّاسَ جَمِيعًا', s: 'Qur’an 5:32' },
    { t: 'To cure sometimes, to relieve often, to comfort always.', s: 'Traditional medical saying' },
    { t: 'The most beloved deeds to Allah are those done regularly, even if they are small.', s: 'Prophet Muhammad ﷺ – al-Bukhari & Muslim' },
    { t: 'Difficulties strengthen the mind, as labour does the body.', s: 'Seneca' },
    { t: 'Allah does not burden a soul beyond what it can bear.', ar: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا', s: 'Qur’an 2:286' },
    { t: 'Listen to your patient – he is telling you the diagnosis.', s: 'William Osler' },
    { t: 'Strive for what benefits you, seek help from Allah, and do not give up.', s: 'Prophet Muhammad ﷺ – Sahih Muslim' },
    { t: 'It does not matter how slowly you go, as long as you do not stop.', s: 'Confucius' },
    { t: 'A person gets nothing but what he strives for.', ar: 'وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ', s: 'Qur’an 53:39' },
    { t: 'The roots of education are bitter, but the fruit is sweet.', s: 'Aristotle' },
    { t: 'Whoever does not taste the bitterness of learning for an hour will drink the humiliation of ignorance all his life.', s: 'Imam al-Shafiʿi' },
    { t: 'Medicine is a science of uncertainty and an art of probability.', s: 'William Osler' },
    { t: 'Seek help through patience and prayer.', ar: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ', s: 'Qur’an 2:45' },
    { t: 'Education is the passport to the future, for tomorrow belongs to those who prepare for it today.', s: 'Malcolm X' },
    { t: 'Allah loves that when one of you does a job, he does it with excellence.', s: 'Prophet Muhammad ﷺ – al-Bayhaqi' },
    { t: 'We are what we repeatedly do; excellence, then, is not an act but a habit.', s: 'Will Durant, on Aristotle' },
    { t: 'Once you have made up your mind, put your trust in Allah.', ar: 'فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ', s: 'Qur’an 3:159' },
    { t: 'Knowledge of anything is not complete until it is known by its causes.', s: 'Ibn Sina (Avicenna), The Canon of Medicine' },
    { t: 'Patience is light.', s: 'Prophet Muhammad ﷺ – Sahih Muslim' },
    { t: 'Wherever the art of medicine is loved, there is also a love of humanity.', s: 'Attributed to Hippocrates' },
    { t: 'Are those who know equal to those who do not know?', ar: 'هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ', s: 'Qur’an 39:9' },
    { t: 'Knowledge is better than wealth: knowledge guards you, while you have to guard wealth.', s: 'ʿAli ibn Abi Talib' },
    { t: 'The cure for not knowing is to ask.', s: 'Prophet Muhammad ﷺ – Sunan Abi Dawud' },
    { t: 'Read! In the name of your Lord who created.', ar: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ', s: 'Qur’an 96:1' },
    { t: 'Make things easy and do not make them hard.', s: 'Prophet Muhammad ﷺ – Sahih al-Bukhari' },
    { t: 'Truly, in the remembrance of Allah do hearts find rest.', ar: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', s: 'Qur’an 13:28' },
    { t: 'And when I am ill, it is He who heals me.', ar: 'وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ', s: 'Qur’an 26:80' },
    { t: 'Allah does not let the reward of those who do good be lost.', ar: 'إِنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُحْسِنِينَ', s: 'Qur’an 9:120' },
  ];
  function todaysQuote(tz) {
    const { y, m, d } = partsIn(tz || Intl.DateTimeFormat().resolvedOptions().timeZone);
    const day = Math.floor(Date.UTC(y, m - 1, d) / 864e5);
    return QUOTES[((day % QUOTES.length) + QUOTES.length) % QUOTES.length];
  }
  const quoteHtml = (tz) => { const q = todaysQuote(tz); return `<section class="pr-quote"><span class="pr-quote-k">✨ Today's motivation</span>${q.ar ? `<p class="pr-quote-ar" lang="ar" dir="rtl">${esc(q.ar)}</p>` : ''}<blockquote>“${esc(q.t)}”</blockquote><cite>— ${esc(q.s)}</cite></section>`; };

  // ---------- settings ----------
  const DEFAULT = { method: 'MWL', hanafi: false, place: null };
  const settings = () => ({ ...DEFAULT, ...(load() || {}) });
  const PRESETS = [
    { name: 'Varna', country: 'Bulgaria', cc: 'BG', lat: 43.2141, lng: 27.9147, tz: 'Europe/Sofia' },
    { name: 'Düsseldorf', country: 'Germany', cc: 'DE', lat: 51.2277, lng: 6.7735, tz: 'Europe/Berlin' },
    { name: 'Essen', country: 'Germany', cc: 'DE', lat: 51.4556, lng: 7.0116, tz: 'Europe/Berlin' },
    { name: 'Versmold', country: 'Germany', cc: 'DE', lat: 52.0425, lng: 8.1514, tz: 'Europe/Berlin' },
    { name: 'Damascus', country: 'Syria', cc: 'SY', lat: 33.5138, lng: 36.2765, tz: 'Asia/Damascus' },
    { name: 'Makkah', country: 'Saudi Arabia', cc: 'SA', lat: 21.4225, lng: 39.8262, tz: 'Asia/Riyadh' },
    { name: 'Madinah', country: 'Saudi Arabia', cc: 'SA', lat: 24.4672, lng: 39.6111, tz: 'Asia/Riyadh' },
  ];
  function choosePlace(p) {
    const s = settings();
    s.place = p;
    if (!s.manualMethod) s.method = BY_COUNTRY[p.cc] || 'MWL';
    save(s);
    renderAll();
  }

  // ---------- footer bar (every page) ----------
  function renderBar() {
    const bar = document.getElementById('prayerBar');
    if (!bar) return;
    const s = settings();
    const href = bar.dataset.href;
    if (!s.place) { bar.innerHTML = `<a href="${href}">🕌 Don't forget your prayer – set your city ›</a>`; return; }
    const n = nextPrayer(s.place, s);
    bar.innerHTML = n ? `<a href="${href}" title="${esc(s.place.name)} – all prayer times">🕌 Don't forget your prayer: <b>${n.en} ${fmt(n.at, s.place.tz)}</b> <span>in ${until(n.at)}</span></a>` : `<a href="${href}">🕌 Don't forget your prayer – ${esc(s.place.name)} ›</a>`;
  }

  // ---------- full page ----------
  function renderPage() {
    const box = document.getElementById('prayer');
    if (!box) return;
    const s = settings();
    const P = s.place;
    let table = '';
    if (P) {
      const t = dayTimes(P, s), n = nextPrayer(P, s);
      const tomorrow = dayTimes(P, s, 1);
      table = `
        <section class="pr-card">
          <div class="pr-head"><div><h2>${esc(P.name)}${P.country ? `, ${esc(P.country)}` : ''}</h2><p class="muted">${esc(gregorian(P.tz))}${hijri(P.tz) ? ` · ${esc(hijri(P.tz))}` : ''}</p></div>
            ${n ? `<div class="pr-next"><span>Next prayer</span><b>${n.en}</b><em>${fmt(n.at, P.tz)} · in ${until(n.at)}</em></div>` : ''}</div>
          <ol class="pr-list">${NAMES.map(([k, en, ar]) => `<li class="${n && n.k === k && t[k] && t[k].getTime() === n.at.getTime() ? 'now' : ''}${k === 'sunrise' ? ' sun' : ''}"><span class="pr-en">${en}</span><span class="pr-ar" lang="ar">${ar}</span><b>${fmt(t[k], P.tz)}</b></li>`).join('')}</ol>
          <p class="pr-small">Tomorrow: ${NAMES.filter(([k]) => k !== 'sunrise').map(([k, en]) => `${en} ${fmt(tomorrow[k], P.tz)}`).join(' · ')}</p>
          <p class="pr-small">🧭 Qibla: <b>${qibla(P.lat, P.lng)}°</b> from north (clockwise) · times in local time of ${esc(P.tz.replace('_', ' '))}</p>
        </section>`;
    }
    box.innerHTML = `
      ${quoteHtml(P && P.tz)}
      ${table}
      <section class="pr-card pr-set">
        <h3>${P ? 'Change city' : 'Choose your city'}</h3>
        <form id="prSearch" class="pr-search" autocomplete="off"><input id="prQ" type="search" placeholder="Search a city, e.g. Varna, Köln, Istanbul …" aria-label="City"><button class="btn primary" type="submit">Search</button><button class="btn" type="button" id="prGeo">📍 My location</button></form>
        <div id="prResults" class="pr-results" aria-live="polite"></div>
        <div class="pr-presets">${PRESETS.map((p, i) => `<button type="button" data-preset="${i}">${esc(p.name)}</button>`).join('')}</div>
        <div class="pr-opts">
          <label>Calculation method <select id="prMethod">${Object.entries(METHODS).map(([k, v]) => `<option value="${k}"${k === s.method ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
          <label>Asr <select id="prAsr"><option value="0"${!s.hanafi ? ' selected' : ''}>Standard – Shafiʿi, Maliki, Hanbali</option><option value="1"${s.hanafi ? ' selected' : ''}>Hanafi</option></select></label>
        </div>
        <p class="pr-small">Times are calculated astronomically and can differ by a few minutes from your local mosque's timetable – follow your mosque when in doubt. Your city is saved only in this browser.</p>
      </section>`;
  }
  function renderAll() { renderBar(); renderPage(); }

  document.addEventListener('click', (e) => {
    const pr = e.target.closest('[data-preset]');
    if (pr) return choosePlace(PRESETS[Number(pr.dataset.preset)]);
    const r = e.target.closest('[data-res]');
    if (r) return choosePlace(JSON.parse(r.dataset.res));
    if (e.target.closest('#prGeo')) {
      const out = document.getElementById('prResults');
      if (!navigator.geolocation) { out.textContent = 'Your browser cannot share its location – please search your city.'; return; }
      out.textContent = 'Asking your browser for your location …';
      navigator.geolocation.getCurrentPosition(
        (pos) => choosePlace({ name: 'My location', country: '', cc: '', lat: +pos.coords.latitude.toFixed(4), lng: +pos.coords.longitude.toFixed(4), tz: Intl.DateTimeFormat().resolvedOptions().timeZone }),
        () => { out.textContent = 'Location not allowed – please search your city instead.'; },
        { timeout: 10000, maximumAge: 3600000 });
    }
  });
  document.addEventListener('submit', async (e) => {
    if (e.target.id !== 'prSearch') return;
    e.preventDefault();
    const q = document.getElementById('prQ').value.trim();
    const out = document.getElementById('prResults');
    if (!q) return;
    out.textContent = 'Searching …';
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&format=json&name=${encodeURIComponent(q)}`);
      const j = await res.json();
      const list = (j.results || []).filter((x) => x.timezone);
      out.innerHTML = list.length ? list.map((x) => { const p = { name: x.name, country: x.country || '', cc: x.country_code || '', lat: x.latitude, lng: x.longitude, tz: x.timezone }; return `<button type="button" data-res="${esc(JSON.stringify(p))}">${esc(x.name)}<small>${esc([x.admin1, x.country].filter(Boolean).join(', '))}</small></button>`; }).join('') : 'No city found – try another spelling.';
    } catch { out.textContent = 'Search is not available right now – choose a city below or use “My location”.'; }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'prMethod') { const s = settings(); s.method = e.target.value; s.manualMethod = true; save(s); renderAll(); }
    if (e.target.id === 'prAsr') { const s = settings(); s.hanafi = e.target.value === '1'; save(s); renderAll(); }
  });
  renderAll();
  setInterval(renderBar, 60000);
  window.MAPrayer = { compute, METHODS };
})();
