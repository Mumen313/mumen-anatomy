// Mumen Anatomy – membership in the browser.
//  · keeps the login (signed token from the Google helper) in localStorage "ma-member"
//  · Full pass: decrypts the members-only parts (.ma-locked) and the PDF sheets with the content key
//  · games: only with the Games pass or Full pass (free tries per game = data-free, from site.config.json members.freeTries)
//  · membership/ (join form) and account/ (login with a 6-digit code)
// site.js waits for window.MA_READY, so quizzes etc. inside unlocked parts work.
(function () {
  const me = document.currentScript;
  const BASE = (me && me.dataset.base) || '/';
  const STORE = 'ma-member', TRIES = 'ma-tries', FREE = Math.max(0, Number((me && me.dataset.free) || 0)), TRY_GAP = 30 * 60e3, CHECK_EVERY = 3600e3, KICKED = 'ma-kicked';
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const nice = (ymd) => { if (!ymd) return ''; const d = new Date(ymd + 'T12:00:00'); return d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); };
  const endpoint = () => { const el = document.querySelector('[data-endpoint]'); return (el && el.dataset.endpoint) || window.MA_ENDPOINT || ''; };
  let API = endpoint();

  async function call(body) {
    if (!API) throw new Error('Membership opens very soon. Please email Mumen.Uthman@uni-duesseldorf.de');
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    return r.json();
  }

  // ---------- session ----------
  let S = ls.get(STORE);
  const has = (kind) => !!(S && S[kind] && S[kind] >= todayStr());
  function saveSession(d) {
    S = { email: d.email, name: d.name || '', games: d.games || null, full: d.full || null, token: d.token, key: d.key || null, checked: Date.now(), pending: !!d.pending };
    if (!S.full) S.key = null;
    ls.set(STORE, S);
  }
  function logout() { ls.del(STORE); S = null; keyP = null; }
  function serverLogout() { if (S && S.token && API) call({ action: 'logout', token: S.token }).catch(() => {}); logout(); }
  const deviceName = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Browser'; };
  if (S && S.full && !has('full')) { S.key = null; ls.set(STORE, S); }   // pass ended → forget the key

  // the endpoint is needed on every page for the daily check → remember it once we have seen it
  if (API) ls.set('ma-endpoint', API); else API = ls.get('ma-endpoint') || '';

  async function refresh(force) {
    if (!S || !S.token || !API) return;
    if (!force && Date.now() - (S.checked || 0) < CHECK_EVERY) return;
    try {
      const d = await call({ action: 'me', token: S.token });
      if (d.logout) { if (d.kicked) ls.set(KICKED, d.error); logout(); return; }
      if (d.ok) saveSession(d);
    } catch (e) { /* offline: keep what we have */ }
  }

  // ---------- header button ----------
  function paintHeader() {
    const a = document.getElementById('maAcct');
    if (!a) return;
    if (S && (has('games') || has('full'))) { a.textContent = has('full') ? '⭐ My pass' : '🎮 My pass'; a.classList.add('on'); }
    else if (S) { a.textContent = 'My pass'; a.classList.remove('on'); }
    else { a.textContent = 'Log in'; a.classList.remove('on'); }
  }

  // ---------- decrypt ----------
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const b64u = (s) => b64(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  let keyP = null;
  function cryptoKey() {
    if (!keyP) keyP = crypto.subtle.importKey('raw', b64u(S.key), { name: 'AES-GCM' }, false, ['decrypt']);
    return keyP;
  }
  async function decrypt(bytes) {
    const k = await cryptoKey();
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, k, bytes.slice(12)));
  }
  async function unlockBlocks() {
    const els = [...document.querySelectorAll('.ma-locked[data-enc]')];
    if (!els.length || !has('full') || !S.key || !window.crypto || !crypto.subtle) return;
    let unlocked = 0;
    for (const el of els) {
      try {
        const html = new TextDecoder().decode(await decrypt(b64(el.dataset.enc)));
        const t = document.createElement('template');
        t.innerHTML = html;
        el.replaceWith(...t.content.childNodes);   // no wrapper: page scripts expect the original structure
        unlocked++;
      } catch (e) {
        el.querySelector('.ma-lock-txt span').textContent = 'Could not unlock this part – please log out and log in again.';
        refresh(true);
      }
    }
    if (unlocked) document.documentElement.classList.add('ma-full');
  }
  async function unlockPdfs() {
    const links = [...document.querySelectorAll('[data-enc-pdf]')];
    if (!links.length) return;
    if (!has('full') || !S.key) {
      links.forEach((a) => a.addEventListener('click', () => { a.href = BASE + 'membership/'; }));
      return;
    }
    const urls = {};
    for (const a of links) {
      const src = a.dataset.encPdf;
      try {
        if (!urls[src]) {
          const r = await fetch(src);
          const plain = await decrypt(new Uint8Array(await r.arrayBuffer()));
          urls[src] = URL.createObjectURL(new Blob([plain], { type: 'application/pdf' }));
        }
        a.href = urls[src];
        if (a.dataset.dl) a.setAttribute('download', a.dataset.name || 'Mumen-Anatomy.pdf');
        else { a.target = '_blank'; a.rel = 'noopener'; }
      } catch (e) { /* leave the membership link */ }
    }
    const box = document.querySelector('.ma-pdf');
    if (box) {
      const note = box.querySelector('.ma-pdf-note');
      if (note) note.remove();
      const first = Object.values(urls)[0];
      if (first && !box.querySelector('object')) {
        const o = document.createElement('object');
        o.className = 'sum-pdf-view'; o.type = 'application/pdf'; o.data = first + '#view=FitH';
        box.appendChild(o);
      }
    }
  }

  // ---------- games: members only (optional free tries) ----------
  function gameKey() {
    if (document.documentElement.classList.contains('embed')) return '';      // 3D models inside topic pages
    const rel = location.pathname.slice(location.pathname.indexOf(BASE) + BASE.length).replace(/index\.html$/, '');
    const m = rel.match(/^(games\/[^/]+|explore)\/?$/);
    return m ? m[1] : '';
  }
  // lectures (physiology, biochemistry, cytology, embryology, physics, anatomy topics, splanchnohistology): one shared trial clock.
  // Subject overview pages and the cytology exam checklist stay open.
  function lectureKey() {
    if (!LECTURE_TRIAL || document.documentElement.classList.contains('embed')) return '';
    const rel = location.pathname.slice(location.pathname.indexOf(BASE) + BASE.length).replace(/index\.html$/, '');
    if (/^cytology\/exam-plan\/?$/.test(rel)) return '';
    const m = rel.match(/^(?:(physiology|biochemistry|cytology|embryology|physics|topics)\/[^/]+(?:\/[^/]+)?|(histology))\/?$/);
    return m ? m[1] || m[2] : '';
  }
  // free trial: TRIAL minutes of play for ALL games together (counted only while a game tab is visible)
  const TRIAL = Math.max(0, Number((me && me.dataset.trial) || 0)) * 60e3, TRIAL_KEY = 'ma-trial';
  const LECTURE_TRIAL = Math.max(0, Number((me && me.dataset.lectureTrial) || 0)) * 60e3, LECTURE_KEY = 'ma-trial-lectures';
  const KIDS = 'games/little-doctors', KIDS_KEY = 'ma-trial-kids';   // children's games: their own trial clock, and every offer speaks to the parents
  const mmss = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  function wall(kind) {
    if (document.querySelector('.ma-wall')) return;
    const w = document.createElement('div');
    w.className = 'ma-wall';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    const lec = kind === 'lectures', kids = gameKey() === KIDS;
    const head = lec
      ? `<h2>Your ${Math.round(LECTURE_TRIAL / 60e3)} free minutes for the lectures are over</h2><p>To keep reading, log in with your pass – or get one:</p>`
      : kind === 'trial'
      ? `<h2>Your ${Math.round(TRIAL / 60e3)}-minute free trial is over</h2><p>I hope you felt how much faster you learn when you <b>play</b> anatomy instead of only reading it. Keep going with all the games – and everything new I add:</p>`
      : kind === 'tries'
      ? `<h2>Your free tries are used up</h2><p>To keep playing <b>every game</b> without limits, choose a pass:</p>`
      : `<h2>This game is for members</h2><p>All games of Mumen Anatomy are part of the passes.</p>`;
    w.innerHTML = `<div class="ma-wall-card" tabindex="-1"><div class="ma-lock-ico" aria-hidden="true">${lec ? '🔒' : '🎮'}</div>${head}
      <div class="ma-wall-best"><b>⭐ Full pass – €30 for a whole year</b><span>Every game, all read-more pages, the PDF summary sheets, exam questions and flashcards – about <b>€2.50 a month</b>, less than one coffee.</span></div>
      <div class="btns">${lec ? `<a class="btn primary" href="${BASE}account/">I have a pass – log in</a><a class="btn" href="${BASE}membership/">Get the Full pass – €30 / year</a>${/\/histology\//.test(location.pathname) ? `<a class="btn" href="${BASE}membership/?plan=games">Games pass (opens this page too) – €10 / 3 months</a>` : ''}` : `<a class="btn primary" href="${BASE}membership/">Get the Full pass – €30 / year</a><a class="btn" href="${BASE}membership/?plan=games">Only the games – €10 / 3 months</a><a class="btn" href="${BASE}account/">I have a pass – log in</a>`}</div>
      ${/\/histology\//.test(location.pathname) ? `<p class="ma-small">📄 Still free: <a href="${BASE}assets/guides/histology-guide.pdf" target="_blank" rel="noopener">the Histology guide (PDF)</a></p>` : ''}
      <p class="ma-small"><a href="${BASE}games/">‹ All games</a> · <a href="${BASE}">Home</a></p></div>`;
    if (kids) w.innerHTML = `<div class="ma-wall-card" tabindex="-1"><div class="ma-lock-ico" aria-hidden="true">🦉</div><h2>Time for a break!</h2>
      <p lang="en">Great playing, little doctor. Please call a grown-up.</p><p lang="de">Toll gespielt! Bitte hol einen Erwachsenen.</p><p lang="ar" dir="rtl">أَحْسَنْت! نَادِ شَخْصًا كَبِيرًا مِنْ فَضْلِك.</p>
      <div class="ma-wall-best"><b>For parents</b><span>${kind === 'trial' ? `The ${Math.round(TRIAL / 60e3)} free minutes of Little Doctors are over.` : 'Little Doctors is part of the passes.'} All five games are in the <b>Games pass: €10 once for 3 months</b>. It ends by itself. Stars and learned words are kept.</span></div>
      <div class="btns"><a class="btn primary" href="${BASE}membership/?plan=games">Parents: see the Games pass</a><a class="btn" href="${BASE}account/">I have a pass – log in</a></div>
      <p class="ma-small"><a href="${BASE}games/">‹ All games</a> · <a href="${BASE}">Home</a></p></div>`;
    document.body.appendChild(w);
    document.body.classList.add('ma-walled');
    if (kids) { const main = document.getElementById('main'); if (main) main.inert = true; w.firstElementChild.focus({ preventScroll: true }); window.dispatchEvent(new Event('ma-wall')); }
    if (lec) {   // close the lecture completely: nothing readable or playing behind the box
      document.body.classList.add('ma-closed');
      const main = document.getElementById('main');
      if (main) { main.inert = true; main.querySelectorAll('video,audio').forEach((v) => { v.pause(); v.removeAttribute('autoplay'); }); main.querySelectorAll('iframe').forEach((f) => { f.src = 'about:blank'; }); }
      w.firstElementChild.focus({ preventScroll: true });
    }
  }
  function gate() {
    const lec = lectureKey(), k = lec || gameKey();
    if (!k || has('games') || has('full')) return;   // any running pass: no clock (the encrypted parts still need the Full pass)
    const main = document.getElementById('main');
    const kids = k === KIDS;
    const LIMIT = lec ? LECTURE_TRIAL : TRIAL, KEY = lec ? LECTURE_KEY : kids ? KIDS_KEY : TRIAL_KEY, KIND = lec ? 'lectures' : 'trial';
    if (LIMIT) {
      if (document.querySelector('.ma-trial')) return;
      const T = ls.get(KEY) || { used: 0, start: Date.now() };
      if (T.used >= LIMIT) { wall(KIND); return; }
      const bar = document.createElement('div');
      bar.className = 'ma-trybar ma-trial';
      if (main) main.prepend(bar);
      const list = { 'games/cyto-exam': 'cytology', 'games/cyto-anki': 'cytology', 'games/embryo-journey': 'embryology' }[k];
      const paint = () => {
        const left = LIMIT - T.used;
        bar.innerHTML = kids
          ? `<span>⏳ Free trial: <b class="ma-clock">${mmss(left)}</b></span><a href="${BASE}membership/?plan=games">For parents ›</a>`
          : lec
          ? `<span>⏳ <b>Free trial:</b> <b class="ma-clock">${mmss(left)}</b> left for <b>all lectures</b> together. Then you need a pass.</span><a href="${BASE}account/">Log in ›</a><a href="${BASE}membership/">Get the Full pass ›</a>`
          : `<span>⏳ <b>Free trial:</b> <b class="ma-clock">${mmss(left)}</b> left to try <b>all games</b>${T.used < 5e3 ? ' – play as much as you like, the clock only runs while a game is open' : ''}.</span>${list ? `<a href="${BASE}${list}/#checklist">✓ My free ${list} checklist</a>` : ''}<a href="${BASE}membership/">Full pass: everything for €30 a year ›</a>`;
        bar.classList.toggle('ma-trial-low', left < (lec ? 2 : 3) * 60e3);
      };
      paint();
      let lastTick = Date.now(), unsaved = 0;
      const persist = () => { const f = ls.get(KEY) || {}; T.used = Math.max(T.used, f.used || 0); ls.set(KEY, T); };
      const tick = () => {
        const now = Date.now(), dt = Math.min(now - lastTick, 5e3);   // ignore sleep / long pauses
        lastTick = now;
        if (document.visibilityState !== 'visible' || window.MA_TRIAL_PAUSE) return;   // the kids' start page does not use up the trial
        const fresh = ls.get(KEY) || T;                         // other tabs count too
        T.used = Math.max(T.used, fresh.used || 0) + dt;
        if (++unsaved >= 5 || T.used >= LIMIT) { persist(); unsaved = 0; }
        if (T.used >= LIMIT) { clearInterval(iv); persist(); bar.remove(); wall(KIND); return; }
        paint();
      };
      const iv = setInterval(tick, 1000);
      document.addEventListener('visibilitychange', () => { lastTick = Date.now(); if (document.visibilityState !== 'visible') persist(); });
      window.addEventListener('pagehide', persist);
      return;
    }
    const all = ls.get(TRIES) || {};
    const t = all[k] || { n: 0, last: 0 };
    if (Date.now() - t.last > TRY_GAP) { t.n++; }
    t.last = Date.now(); all[k] = t; ls.set(TRIES, all);
    if (FREE && t.n <= FREE) {
      const bar = document.createElement('div');
      bar.className = 'ma-trybar';
      bar.innerHTML = `<span>🎮 Free try <b>${t.n} of ${FREE}</b> for this game.</span><a href="${BASE}membership/">Unlimited with a pass ›</a>`;
      if (main) main.prepend(bar);
      return;
    }
    wall(FREE ? 'tries' : 'members');
  }

  // ---------- membership page (join form) ----------
  function joinPage() {
    const form = document.getElementById('maForm');
    if (!form) return;
    const err = document.getElementById('maErr'), done = document.getElementById('maDone'), btn = document.getElementById('maSend');
    document.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
      form.querySelector(`input[name=plan][value=${b.dataset.pick}]`).checked = true;
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => form.querySelector('input[name=name]').focus({ preventScroll: true }), 400);
    }));
    if (/[?&]plan=games/.test(location.search)) form.querySelector('input[value=games]').checked = true;
    if (S && S.email) form.email.value = S.email;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      err.textContent = '';
      const f = new FormData(form);
      if (!f.get('agree')) { err.textContent = 'Please tick the box above the button.'; return; }
      btn.disabled = true; btn.textContent = 'One moment…';
      try {
        const d = await call({ action: 'join', plan: f.get('plan'), name: f.get('name'), email: f.get('email'), pay: f.get('pay'), website: f.get('website') });
        if (!d.ok) { err.textContent = d.error || 'Something went wrong – please try again.'; return; }
        const pp = `https://paypal.me/mumenU/${d.amount}EUR`, rv = 'https://revolut.me/mumen313';
        const first = d.pay === 'Revolut' ? [rv, 'Pay €' + d.amount + ' with Revolut'] : [pp, 'Pay €' + d.amount + ' with PayPal'];
        const second = d.pay === 'Revolut' ? [pp, 'PayPal instead'] : [rv, 'Revolut instead'];
        form.hidden = true; done.hidden = false;
        done.innerHTML = `<div class="lx-check" aria-hidden="true">✓</div><h2>Almost done – now pay €${d.amount}</h2>
          <p>${d.again ? 'You already chose this pass – here is your reference again.' : 'I also sent you these steps by email.'}</p>
          <div class="lx-steps"><p><b>1.</b> Pay <b>€${d.amount}</b> and write this reference in the payment note:</p>
          <p style="text-align:center"><span class="lx-ref">${esc(d.ref)}</span></p>
          <div class="btns"><a class="btn primary" href="${first[0]}" target="_blank" rel="noopener">${first[1]}</a> <a class="btn" href="${second[0]}" target="_blank" rel="noopener">${second[1]}</a></div>
          ${d.pay === 'Revolut' ? '' : `<figure class="pay-qr"><img src="${BASE}assets/paypal-qr.png" width="200" height="200" alt="PayPal QR code to pay Mumen Uthman"><figcaption>On a computer? Scan this with your phone to pay with PayPal. Enter <b>€${d.amount}</b> and the reference <b>${esc(d.ref)}</b> yourself.</figcaption></figure>`}
          <p class="lx-small">Revolut: enter €${d.amount} yourself (or in the app: <b>Mumen Uthman</b>). PayPal: <b>@mumenU</b>.</p>
          <p><b>2.</b> I activate your pass as soon as I see the payment and send you an email.</p>
          <p><b>3.</b> Then <a href="${BASE}account/">log in with your email</a> – you get a 6-digit code.</p></div>`;
        done.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (x) { err.textContent = x.message || 'No connection – please try again.'; }
      finally { btn.disabled = false; btn.textContent = 'Continue to payment'; }
    });
  }

  // ---------- account page (login with code) ----------
  function accountPage() {
    const login = document.getElementById('maLogin');
    if (!login) return;
    const codeF = document.getElementById('maCode'), meBox = document.getElementById('maMe'), title = document.getElementById('maAccTitle');
    let email = '';
    function show(which) { login.hidden = which !== 'login'; codeF.hidden = which !== 'code'; meBox.hidden = which !== 'me'; }
    function renderMe() {
      title.textContent = S.name ? 'Salam, ' + S.name.split(' ')[0] + '!' : 'My pass';
      const row = (ico, label, until, kind) => until && until >= todayStr()
        ? `<li class="on"><span>${ico}</span><b>${label}</b> active until <b>${nice(until)}</b></li>`
        : `<li><span>${ico}</span><b>${label}</b> – not active · <a href="${BASE}membership/${kind === 'games' ? '?plan=games' : ''}">get it</a></li>`;
      const fullOnly = S.full && S.games === S.full;
      meBox.innerHTML = `<p>Logged in as <b>${esc(S.email)}</b></p>
        <ul class="ma-passes">${row('⭐', 'Full pass', S.full, 'full')}${fullOnly ? '<li class="on"><span>🎮</span><b>All games</b> included in your Full pass</li>' : row('🎮', 'Games pass', S.games, 'games')}</ul>
        ${S.pending ? '<p class="ma-small">You also have a pass waiting for payment – it starts as soon as I see the money.</p>' : ''}
        ${has('games') || has('full') ? `<div class="btns"><a class="btn primary" href="${BASE}games/">Go to the games</a>${has('full') ? ` <a class="btn" href="${BASE}physiology/">Physiology</a> <a class="btn" href="${BASE}biochemistry/">Biochemistry</a>` : ''}</div>` : `<div class="btns"><a class="btn primary" href="${BASE}membership/">Get a new pass</a></div>`}
        ${has('games') || has('full') ? `<p>🤝 <a href="${BASE}study-partner/"><b>Find a study partner</b></a> – revise 1:1 with another student. Included in your pass.</p>` : ''}
        <p class="ma-small">Your pass works on <b>2 devices</b> at the same time (for example your phone and your laptop). Logging in on a third device logs out the oldest one – use “Log out on this device” on a device you don't use any more.</p>
        <p class="ma-small">Renew before your pass ends and the new one starts the day after – you lose no days. I send you a reminder 7 days before.</p>
        <div class="btns"><button type="button" class="btn" id="maRefresh">Check again</button> <button type="button" class="btn" id="maOut">Log out on this device</button></div>`;
      document.getElementById('maOut').onclick = () => { serverLogout(); paintHeader(); title.textContent = 'Log in'; show('login'); };
      document.getElementById('maRefresh').onclick = async () => { await refresh(true); paintHeader(); if (S) renderMe(); else show('login'); };
      show('me');
    }
    if (S) renderMe(); else { show('login'); const k = ls.get(KICKED); if (k) document.getElementById('maLoginErr').textContent = k; }
    login.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = document.getElementById('maLoginErr'), b = login.querySelector('button');
      email = login.email.value.trim().toLowerCase();
      err.textContent = '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Please check your email address.'; return; }
      b.disabled = true; b.textContent = 'Sending…';
      try {
        const d = await call({ action: 'code', email });
        if (!d.ok) { err.innerHTML = esc(d.error) + (d.nopass && !d.pending ? ` <a href="${BASE}membership/">See the passes ›</a>` : ''); return; }
        document.getElementById('maCodeTxt').innerHTML = (d.again ? 'I already sent a code a moment ago to ' : 'I sent a 6-digit code to ') + `<b>${esc(email)}</b>. Check your inbox (and the spam folder).`;
        show('code'); codeF.code.value = ''; codeF.code.focus();
      } catch (x) { err.textContent = x.message || 'No connection – please try again.'; }
      finally { b.disabled = false; b.textContent = 'Send me a code'; }
    });
    codeF.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = document.getElementById('maCodeErr'), b = codeF.querySelector('button[type=submit]');
      err.textContent = ''; b.disabled = true; b.textContent = 'Checking…';
      try {
        const d = await call({ action: 'verify', email, code: codeF.code.value, device: deviceName() });
        if (!d.ok) { err.textContent = d.error; if (d.expired) setTimeout(() => show('login'), 1800); return; }
        saveSession(d); keyP = null; ls.del(KICKED); document.querySelectorAll('.ma-kicked').forEach((b) => b.remove()); paintHeader(); renderMe();
        if (d.kickedOther) meBox.insertAdjacentHTML('afterbegin', `<p class="ma-note">Your pass works on ${d.maxDevices || 2} devices at the same time, so your oldest device was logged out.</p>`);
      } catch (x) { err.textContent = x.message || 'No connection – please try again.'; }
      finally { b.disabled = false; b.textContent = 'Log in'; }
    });
    document.getElementById('maCodeBack').onclick = () => show('login');
  }

  // ---------- "you were logged out on this device" (2-device limit) ----------
  function kickedNotice() {
    const msg = ls.get(KICKED);
    if (!msg || S) return;
    const bar = document.createElement('div');
    bar.className = 'ma-trybar ma-kicked';
    bar.innerHTML = `<span>🔒 ${esc(msg)}</span><a href="${BASE}account/">Log in again ›</a>`;
    const main = document.getElementById('main');
    if (main) main.prepend(bar);
  }

  // ---------- start ----------
  window.addEventListener('pageshow', (e) => { if (e.persisted && document.querySelector('.ma-wall')) location.reload(); });   // back after logging in
  window.MumenMembers = { has, logout, session: () => S };
  window.MA_READY = (async () => {
    paintHeader();
    try { await unlockBlocks(); } catch (e) {}
    try { gate(); } catch (e) {}
    try { joinPage(); accountPage(); } catch (e) { console.error(e); }
    unlockPdfs();
    kickedNotice();
    refresh(false).then(() => { paintHeader(); if (!S) { kickedNotice(); try { gate(); } catch (e) {} } return unlockBlocks(); }).catch(() => {});
  })();
})();
