// Little Doctors – five games for children from 5 years (games/little-doctors/).
//  #listen  tap & listen · #bones  skeleton puzzle · #clinic  little doctor's clinic · #trip  journey through the body · #words  learn in English, German or Arabic
// Everything is spoken (assets/kids/a), nothing needs reading. No timer, no losing, no data leaves the device. Progress: localStorage "ma-kids".
(function () {
  const root = document.getElementById('kd');
  if (!root) return;
  const D = globalThis.KIDS_DATA, A = globalThis.KIDS_ART, BASE = root.dataset.base, VER = root.dataset.v || '1';
  const LANGS = ['en', 'de', 'ar'], KEY = 'ma-kids';
  let S = { lang: '', ok: {}, st: {}, tools: {}, name: '' };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  if (!LANGS.includes(S.lang)) S.lang = LANGS.find((l) => (navigator.language || '').startsWith(l)) || 'en';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const li = (l = S.lang) => LANGS.indexOf(l);
  const t = (p) => D.P[p][li()];
  const la = (id) => D.S[id][1], nm = (id, l) => D.S[id][3][li(l)], fact = (id, l) => D.S[id][4][li(l)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const layer = (k) => Object.keys(D.S).filter((i) => D.S[i][0] === k);
  const pick = (list, n) => shuffle(list).sort((a, b) => (S.ok[a] || 0) - (S.ok[b] || 0)).slice(0, n);   // words the child knows least come first
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const U = {
    title: ['Little Doctors', 'Kleine Ärzte', 'الأَطِبَّاءُ الصِّغَار'], listen: ['Tap & listen', 'Tippen & hören', 'اِلْمِسْ وَاسْمَعْ'], bones: ['Bone puzzle', 'Knochen-Puzzle', 'لُعْبَةُ العِظَام'],
    clinic: ['My clinic', 'Meine Praxis', 'عِيَادَتِي'], trip: ['Body trip', 'Körper-Reise', 'رِحْلَةٌ فِي الجِسْم'], words: ['Three languages', 'Drei Sprachen', 'ثَلَاثُ لُغَات'],
    out: ['Body', 'Körper', 'الجِسْم'], bone: ['Bones', 'Knochen', 'العِظَام'], organ: ['Inside', 'Innen', 'الدَّاخِل'], bag: ['My doctor\'s bag', 'Mein Arztkoffer', 'حَقِيبَتِي الطِّبِّيَّة'],
    album: ['My Latin words', 'Meine Latein-Wörter', 'كَلِمَاتِي اللَّاتِينِيَّة'], quiz: ['Play', 'Spielen', 'اِلْعَبْ'], next: ['Next', 'Weiter', 'التَّالِي'], again: ['Again', 'Nochmal', 'مَرَّةً أُخْرَى'], home: ['Home', 'Start', 'البِدَايَة'], back: ['Back', 'Zurück', 'رُجُوع'],
    hear: ['Hear it again', 'Nochmal hören', 'اِسْمَعْ مَرَّةً أُخْرَى'], name: ['Your first name', 'Dein Vorname', 'اِسْمُكَ الأَوَّل'], cert: ['My certificate', 'Meine Urkunde', 'شَهَادَتِي'], load: ['Save picture', 'Bild speichern', 'اِحْفَظِ الصُّورَة'],
    cards: ['Learn', 'Lernen', 'تَعَلَّمْ'], pop: ['Bubbles', 'Blasen', 'فُقَاعَات'], pairs: ['Pairs', 'Paare', 'أَزْوَاج'], sound: ['Sound', 'Ton', 'الصَّوْت'],
    certT: ['Little Doctor', 'Kleiner Doktor', 'الطَّبِيبُ الصَّغِير'], certS: ['knows {n} Latin words of the human body', 'kennt {n} lateinische Wörter vom Körper', 'يَعْرِفُ {n} كَلِمَةً لَاتِينِيَّةً عَنِ الجِسْم'],
  };
  const u = (k) => U[k][li()];

  // ---------- voice and sounds ----------
  const au = new Audio(); au.preload = 'auto';
  let run = 0, mute = false, last = [];
  const src = (k) => `${BASE}assets/kids/a/${k}.mp3?v=${VER}`;
  const L = (id) => 'la/' + id, N = (id, l = S.lang) => `${l}/n-${id}`, F = (id, l = S.lang) => `${l}/f-${id}`, P = (id) => `${S.lang}/p-${id}`;
  // plays the clips one after the other; a newer call stops the older one. Resolves true when it was not interrupted.
  function say(list, keep = true) {
    const me = ++run;
    list = [].concat(list);
    if (keep) last = list;
    au.pause();
    return new Promise((done) => {
      let i = 0;
      const step = () => {
        if (me !== run) return done(false);
        if (i >= list.length) return done(true);
        if (mute) { i = list.length; return setTimeout(step, 900); }
        let gone = false;
        const nxt = () => { if (gone) return; gone = true; clearTimeout(guard); i++; setTimeout(step, 110); };
        const guard = setTimeout(nxt, 14000);
        au.onended = nxt; au.onerror = nxt;
        au.src = src(list[i]);
        const p = au.play();
        if (p) p.catch((e) => { if (e.name === 'NotAllowedError') { root.classList.add('kd-nosound'); setTimeout(nxt, 1200); } else if (e.name !== 'AbortError') nxt(); }).then(() => { if (!au.paused) root.classList.remove('kd-nosound'); });
      };
      step();
    });
  }
  const hush = () => { run++; au.pause(); };
  let ac;
  function tone(f, d, type = 'triangle', v = .07, at = 0, to) {
    if (mute) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const T = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, T); if (to) o.frequency.exponentialRampToValueAtTime(to, T + d);
      g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.0001, T + d);
      o.connect(g).connect(ac.destination); o.start(T); o.stop(T + d);
    } catch (e) {}
  }
  const fx = { tap: () => tone(520, .07), good: () => { tone(660, .1); tone(990, .16, 'triangle', .07, .09); }, oops: () => tone(330, .22, 'sine', .07, 0, 220), pop: () => tone(300, .12, 'sine', .12, 0, 1200), plop: () => tone(700, .2, 'sine', .1, 0, 180), win: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .07, i * .12)) };
  const praise = () => P('good' + (1 + Math.floor(Math.random() * 3)));
  const learnt = (id) => { S.ok[id] = (S.ok[id] || 0) + 1; save(); };

  // ---------- frame ----------
  const $ = (q, el = root) => el.querySelector(q), $$ = (q, el = root) => [...el.querySelectorAll(q)];
  let view = 0;      // increases on every new screen, so late promises of an old screen do nothing
  function screen(html, { play = true, cls = '' } = {}) {
    view++; hush();
    window.MA_TRIAL_PAUSE = !play;                 // the free trial clock only runs inside a game
    document.body.classList.toggle('kd-on', play);
    root.className = 'kd ' + cls; root.dir = S.lang === 'ar' ? 'rtl' : 'ltr'; root.lang = S.lang;
    root.innerHTML = html;
    if (play) window.scrollTo(0, 0);
    return view;
  }
  const top = (back, prog = '') => `<div class="kd-top"><button type="button" class="kd-rnd" data-go="${back}" aria-label="${u('back')}">${back === 'home' ? '🏠' : '↩️'}</button><div class="kd-prog" aria-hidden="true">${prog}</div><button type="button" class="kd-rnd kd-mute" data-mute aria-label="${u('sound')}">${mute ? '🔇' : '🔊'}</button></div>`;
  const ask = (txt, cls = '') => `<div class="kd-ask ${cls}"><button type="button" class="kd-lu" data-hear aria-label="${u('hear')}">${A.luna()}</button><div class="kd-bub"><span class="kd-txt" aria-live="polite">${txt}</span><button type="button" class="kd-hear" data-hear aria-label="${u('hear')}">▶</button></div></div>`;
  const setAsk = (html) => { const b = $('.kd-txt'); if (b) b.innerHTML = html; };
  const dots = (n, i) => Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'on' : ''}"></i>`).join('');
  const prog = (n, i) => { const p = $('.kd-prog'); if (p) p.innerHTML = dots(n, i); };
  const word = (id, l = S.lang) => `<b class="kd-la" lang="la" dir="ltr">${la(id)}</b> <span class="kd-nm" lang="${l}" dir="auto">${nm(id, l)}</span>`;
  const stars = (k) => { const n = S.st[k] || 0; return `<span class="kd-st" aria-label="${n}/3">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`; };

  const routes = {};
  function go(to) { (routes[to] || home)(); }
  root.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]');
    if (g) { fx.tap(); const to = g.dataset.go; if (GAMES.some((x) => x[0] === to) || to === 'home') setHash(to); else go(to); return; }
    if (e.target.closest('[data-hear]')) { root.classList.remove('kd-nosound'); if (last.length) say(last); return; }
    const m = e.target.closest('[data-mute]');
    if (m) { mute = !mute; m.textContent = mute ? '🔇' : '🔊'; if (mute) au.pause(); }
  });
  function setHash(to) { const h = to === 'home' ? '' : '#' + to; if (location.hash === h || (!h && !location.hash)) go(to); else if (!h) { history.pushState(null, '', location.pathname + location.search); go('home'); } else location.hash = h; }
  window.addEventListener('ma-wall', () => { view++; hush(); });
  const fromHash = () => go(location.hash.slice(1) || 'home');
  window.addEventListener('hashchange', fromHash); window.addEventListener('popstate', () => { if (!location.hash) go('home'); });

  // ---------- pictures with structures ----------
  const GH = { organ: ['#d5ebf5', '#9fcade'], bone: ['#1f4a68', '#3c7498'] };
  const VB = { out: '8 -2 384 782', bone: '8 -2 384 782', organ: '92 6 216 490' };
  function figure(kind, { ids = null, cls = '' } = {}) {
    let inner = '';
    if (kind === 'out') inner = `<g class="nohit">${A.child(0)}</g>${A.OUTORDER.map((i) => `<g class="zone" data-s="${i}">${A.out(i)}</g>`).join('')}`;
    if (kind === 'organ') inner = `<g class="nohit">${A.ghost(...GH.organ)}</g>${A.ORGANORDER.filter((i) => i !== 'rectum' || (ids && ids.includes('rectum'))).map((i) => `<g class="part" data-s="${i}">${A.organ(i)}</g>`).join('')}`;
    if (kind === 'bone') inner = `<g class="nohit">${A.ghost(...GH.bone)}${A.extras()}</g>${A.BONEORDER.map((i) => `<g class="part" data-s="${i}">${A.bone(i)}</g>`).join('')}`;
    return `<svg class="kd-fig kd-${kind} ${cls}" viewBox="${VB[kind]}" role="img" aria-label="${u(kind)}">${inner}<g class="fly"></g></svg>`;
  }
  // small fingers: if the tap misses, look in growing circles for the nearest structure
  function hit(x, y) {
    for (const r of [0, 7, 14, 21, 28]) for (let a = 0; a < (r ? 8 : 1); a++) {
      const el = document.elementFromPoint(x + r * Math.cos(a * Math.PI / 4), y + r * Math.sin(a * Math.PI / 4)), g = el && el.closest('.kd-fig [data-s]');
      if (g) return g.dataset.s;
    }
    return '';
  }
  const mark = (id, c = 'on', ms = 0) => $$(`.kd-fig [data-s="${id}"]`).forEach((g) => { g.classList.remove(c); void g.getBoundingClientRect(); g.classList.add(c); if (ms) setTimeout(() => g.classList.remove(c), ms); });
  const unmark = (c = 'on') => $$('.kd-fig .' + c).forEach((g) => g.classList.remove(c));
  const inHead = { caput: ['oculus', 'auris', 'nasus', 'cavitas'] };
  const same = (want, got) => want === got || (inHead[want] || []).includes(got);

  function confetti(n = 46) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const w = document.createElement('div'); w.className = 'kd-conf';
    w.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#f2b90c', '#f26b5e', '#38a3a5', '#8b6fd0', '#4cae6a'][i % 5]};animation-delay:${Math.random() * .7}s;--r:${Math.random() * 720 - 360}deg"></i>`).join('');
    document.body.appendChild(w); setTimeout(() => w.remove(), 4200);
  }

  // ---------- home ----------
  const GAMES = [['listen', '🩺', 'g1'], ['bones', '🩻', 'g2'], ['clinic', '🩹', 'g3'], ['trip', '🔦', 'g4'], ['words', '📒', 'g5']];
  const TILE = {
    listen: () => `<svg viewBox="96 -6 208 208">${A.child(0)}</svg>`, bones: () => `<svg viewBox="96 4 208 208">${A.bone('columna')}${A.bone('costae')}${A.bone('clavicula')}${A.bone('mandibula')}${A.bone('cranium')}</svg>`,
    clinic: () => `<svg viewBox="76 -4 248 248">${A.portrait(4, 'happy')}</svg>`, trip: () => A.icon('gaster'), words: () => A.icon('cor'),
  };
  const known = () => Object.keys(D.S).filter((i) => S.ok[i] >= 2);
  function home() {
    const full = GAMES.every(([g]) => S.tools[g]);
    screen(`<div class="kd-home"><div class="kd-langs" role="group" aria-label="Language">${[['en', 'English'], ['de', 'Deutsch'], ['ar', 'العربية']].map(([l, n]) => `<button type="button" data-l="${l}" lang="${l}" aria-pressed="${l === S.lang}">${n}</button>`).join('')}</div>
      <div class="kd-hero"><button type="button" class="kd-big-lu" data-hi aria-label="${u('hear')}">${A.luna()}</button><div class="kd-bub"><span class="kd-txt">${t('hello')}</span><button type="button" class="kd-hear" data-hi aria-label="${u('hear')}">▶</button></div></div>
      <div class="kd-tiles">${GAMES.map(([g], i) => `<button type="button" class="kd-tile t${i + 1}" data-go="${g}"><span class="kd-pic">${TILE[g]()}</span><b>${u(g)}</b>${S.tools[g] ? '<span class="kd-ok" aria-hidden="true">★</span>' : ''}</button>`).join('')}</div>
      <div class="kd-shelf"><div class="kd-bag"><b>${u('bag')}</b><div>${GAMES.map(([g, e]) => `<span class="${S.tools[g] ? 'on' : ''}">${e}</span>`).join('')}</div></div>
      <button type="button" class="kd-alb" data-go="album"><span aria-hidden="true">${A.icon('hepar')}</span><b>${u('album')}</b><em>${known().length} / ${Object.keys(D.S).length}</em></button>
      ${full ? `<button type="button" class="kd-alb" data-go="cert"><span class="kd-emo" aria-hidden="true">📜</span><b>${u('cert')}</b></button>` : ''}</div></div>`, { play: false });
    $$('[data-l]').forEach((b) => b.onclick = () => { S.lang = b.dataset.l; save(); home(); say(P('hello')); });
    $$('[data-hi]').forEach((b) => b.onclick = () => say(P('hello')));
  }

  // ---------- end of a level ----------
  async function finish(game, key, miss, again) {
    const n = miss <= 1 ? 3 : miss <= 4 ? 2 : 1, fresh = !S.tools[game];
    S.st[key] = Math.max(S.st[key] || 0, n); S.tools[game] = 1; save();
    const all = fresh && GAMES.every(([g]) => S.tools[g]), tool = GAMES.find(([g]) => g === game)[1];
    const v = screen(`${top(game)}<div class="kd-end">${A.luna('dance')}<div class="kd-stars" aria-label="${n}/3">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}" style="animation-delay:${i * .25}s">★</i>`).join('')}</div>
      <p class="kd-msg">${t('done')}</p>${fresh ? `<div class="kd-newtool"><span>${tool}</span><p>${t(all ? 'cert' : 'tool')}</p></div>` : ''}
      <div class="kd-btns">${all ? `<button type="button" class="kd-b main" data-go="cert">📜 ${u('cert')}</button>` : `<button type="button" class="kd-b main" data-go="${game}">➡️ ${u('next')}</button>`}<button type="button" class="kd-b" data-again>🔁 ${u('again')}</button><button type="button" class="kd-b" data-go="home">🏠 ${u('home')}</button></div></div>`);
    $('[data-again]').onclick = () => { fx.tap(); again(); };
    fx.win(); confetti(); await wait(700);
    if (v === view) say([P('done')].concat(fresh ? [P(all ? 'cert' : 'tool')] : []));
  }
  const choose = (game, items, text) => screen(`${top('home')}${ask(t(text))}<div class="kd-pick">${items.map(([id, pic, label, key]) => `<button type="button" data-p="${id}"><span class="kd-pic">${pic}</span><b>${label}</b>${key ? stars(key) : ''}</button>`).join('')}</div>`, { cls: 'kd-' + game });
  const pickPic = { out: () => `<svg viewBox="96 -6 208 208">${A.child(0)}</svg>`, bone: () => A.icon('cranium'), organ: () => A.icon('pulmones') };

  // ---------- 1 · tap & listen ----------
  routes.listen = () => {
    choose('listen', ['out', 'bone', 'organ'].map((k) => [k, pickPic[k](), u(k), 'l-' + k]), 'g1'); say(P('g1'));
    $$('[data-p]').forEach((b) => b.onclick = () => explore(b.dataset.p));
  };
  function explore(kind) {
    const v = screen(`${top('listen')}${ask(t('explore'))}<div class="kd-stage">${figure(kind)}</div><div class="kd-foot"><button type="button" class="kd-b main" data-quiz>⭐ ${u('quiz')}</button></div>`, { cls: 'kd-s-' + kind });
    const seen = new Set();
    say(P('explore'));
    $('.kd-stage').addEventListener('pointerup', (e) => {
      const id = hit(e.clientX, e.clientY); if (!id || v !== view) return;
      fx.tap(); unmark(); mark(id); mark(id, 'jump', 700); seen.add(id);
      setAsk(`${word(id)}<small>${fact(id)}</small>`);
      say([L(id), N(id), F(id)]);
      if (seen.size >= 4) $('[data-quiz]').classList.add('pulse');
    });
    $('[data-quiz]').onclick = () => { fx.tap(); quiz(kind); };
  }
  function quiz(kind) {
    const qs = shuffle(pick(layer(kind), 7)); let i = 0, miss = 0, tries = 0, busy = false;
    const v = screen(`${top('listen', dots(qs.length, 0))}${ask('')}<div class="kd-stage">${figure(kind)}</div>`, { cls: 'kd-s-' + kind });
    const q = () => { tries = 0; busy = false; unmark(); unmark('hint'); setAsk(`${t('where')} <b class="kd-la" lang="la" dir="ltr">${la(qs[i])}</b>${S.lang === 'ar' ? '؟' : '?'}`); say([P('where'), L(qs[i])]); };
    $('.kd-stage').addEventListener('pointerup', async (e) => {
      const id = hit(e.clientX, e.clientY); if (!id || busy || v !== view) return;
      if (same(qs[i], id)) {
        busy = true; const w = qs[i]; fx.good(); unmark('hint'); mark(w); mark(w, 'jump', 700); if (tries < 2) learnt(w);
        setAsk(`✅ ${word(w)}`); prog(qs.length, i + 1);
        await say([praise(), L(w), N(w)], false); if (v !== view) return;
        if (++i < qs.length) q(); else finish('listen', 'l-' + kind, miss, () => quiz(kind));
      } else {
        fx.oops(); miss++; tries++; mark(id, 'no', 600);
        if (tries >= 2) mark(qs[i], 'hint');
        const again = [P('where'), L(qs[i])];
        await say([P('that'), L(id), P(tries >= 2 ? 'hint' : 'again'), ...again], false); last = again;
      }
    });
    q();
  }

  // ---------- 2 · bone puzzle ----------
  const BL = { 1: ['cranium', 'columna', 'costae', 'pelvis', 'humerus', 'femur'], 2: ['mandibula', 'clavicula', 'sternum', 'radius', 'ulna', 'patella', 'tibia', 'fibula'] };
  routes.bones = () => {
    choose('bones', [[1, A.icon('cranium'), '1', 'b-1'], [2, A.icon('tibia'), '2', 'b-2'], [3, A.icon('costae'), '3', 'b-3']], 'g2'); say(P('g2'));
    $$('[data-p]').forEach((b) => b.onclick = () => (b.dataset.p === '3' ? boneQuiz() : puzzle(+b.dataset.p)));
  };
  const placeBone = (id) => { mark(id, 'in'); mark(id, 'jump', 700); confetti(10); };
  async function dance(v, key, miss, again) {
    const f = $('.kd-fig'); if (!f) return;
    $$('.kd-fig .part').forEach((g) => g.classList.add('in')); unmark('hint'); f.classList.add('kd-dance'); fx.win(); setAsk(t('dance')); await say(P('dance'), false); await wait(1600);
    if (v === view) finish('bones', key, miss, again);
  }
  function puzzle(lv) {
    const todo = shuffle(BL[lv]), total = todo.length; let miss = 0, sel = '', busy = false, two = false;
    const v = screen(`${top('bones', dots(total, 0))}${ask(t('drag'))}<div class="kd-stage">${figure('bone', { cls: 'kd-empty' })}</div><div class="kd-tray"></div>`, { cls: 'kd-s-bone' });
    if (lv === 2) BL[1].forEach((i) => mark(i, 'in'));
    say(P('drag'));
    const svg = $('.kd-fig'), tray = $('.kd-tray'), show = todo.splice(0, 3);
    const paint = () => { tray.innerHTML = show.map((id) => `<button type="button" class="kd-piece" data-b="${id}" aria-label="${la(id)}">${A.icon(id)}<span lang="la" dir="ltr">${la(id)}</span></button>`).join(''); };
    paint();
    const toFig = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
    const near = (id, x, y) => { const [ax, ay] = A.AT[id], [px, py] = toFig(x, y), d = Math.min(Math.hypot(px - ax, py - ay), A.PAIR[id] ? Math.hypot(px - (400 - ax), py - ay) : 1e9); return d < 62; };
    async function put(id) {
      busy = true; sel = ''; unmark('hint'); placeBone(id); fx.plop(); fx.good(); learnt(id);
      show.splice(show.indexOf(id), 1); if (todo.length) show.push(todo.shift()); paint();
      const left = show.length + todo.length; prog(total, total - left);
      const pair = A.PAIR[id] && !two; if (pair) two = true;
      setAsk(`${word(id)}<small>${fact(id)}</small>`);
      busy = false;
      const ok = await say([L(id), N(id)].concat(pair ? [P('two')] : [F(id)]));
      if (v !== view || left) return; if (ok || !left) { busy = true; dance(v, 'b-' + lv, miss, () => puzzle(lv)); }
    }
    const no = (id) => { fx.oops(); miss++; mark(id, 'hint'); setAsk(t('hint')); say([P('again'), P('hint'), L(id)], false); };
    tray.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.kd-piece'); if (!b || busy) return;
      e.preventDefault();
      const id = b.dataset.b, k = svg.getScreenCTM().a, bx = A.BOX[id], s = (Math.max(bx[2], bx[3]) * 1.1 + 12) * k, x0 = e.clientX, y0 = e.clientY; let moved = false;
      const g = document.createElement('div'); g.className = 'kd-drag'; g.innerHTML = A.icon(id); g.style.width = g.style.height = Math.max(s, 56) + 'px';
      const at = (ev) => { g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY - 18 + 'px'; };
      const mv = (ev) => { if (ev.pointerId !== e.pointerId) return; if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) { moved = true; root.appendChild(g); b.classList.add('off'); say(L(id), false); } if (moved) at(ev); };
      const stop = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); g.remove(); b.classList.remove('off'); };
      const up = (ev) => { if (ev.pointerId !== e.pointerId) return; stop(); if (v !== view) return;
        if (moved) { const r = svg.getBoundingClientRect(); if (near(id, ev.clientX, ev.clientY - 18)) put(id); else if (ev.clientY < r.bottom) no(id); }
        else { sel = id; $$('.kd-piece').forEach((p) => p.classList.toggle('sel', p.dataset.b === id)); unmark('hint'); mark(id, 'hint'); setAsk(word(id)); say([L(id), N(id)]); } };
      const cancel = (ev) => { if (ev.pointerId === e.pointerId) stop(); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', cancel);
    });
    $('.kd-stage').addEventListener('pointerup', (e) => { if (!sel || busy || v !== view) return; if (near(sel, e.clientX, e.clientY)) put(sel); else no(sel); });
  }
  function boneQuiz() {
    const all = [...BL[1], ...BL[2]], qs = shuffle(pick(all, 8)); let i = 0, miss = 0, tries = 0, busy = false;
    const v = screen(`${top('bones', dots(8, 0))}${ask('')}<div class="kd-stage">${figure('bone', { cls: 'kd-empty' })}</div><div class="kd-tray"></div>`, { cls: 'kd-s-bone' });
    all.filter((x) => !qs.includes(x)).forEach((x) => mark(x, 'in'));
    const q = () => {
      tries = 0; busy = false; const w = qs[i], o = shuffle([w, ...shuffle(all.filter((x) => x !== w)).slice(0, 2)]);
      $('.kd-tray').innerHTML = o.map((id) => `<button type="button" class="kd-piece" data-b="${id}">${A.icon(id)}</button>`).join('');
      setAsk(`${t('give')}: <b class="kd-la" lang="la" dir="ltr">${la(w)}</b>`); say([P('give'), L(w)]);
    };
    $('.kd-tray').addEventListener('click', async (e) => {
      const b = e.target.closest('.kd-piece'); if (!b || busy) return; const id = b.dataset.b, w = qs[i];
      if (id === w) {
        busy = true; if (!tries) learnt(w); fx.good(); placeBone(w); b.classList.add('yes'); setAsk(`✅ ${word(w)}`); prog(8, i + 1);
        await say([praise(), L(w), N(w)], false); if (v !== view) return;
        if (++i < qs.length) q(); else dance(v, 'b-3', miss, boneQuiz);
      } else { miss++; tries++; fx.oops(); b.classList.add('nope'); if (tries > 1) $(`.kd-piece[data-b="${w}"]`).classList.add('hint'); await say([P('that'), L(id), P('again'), P('give'), L(w)], false); last = [P('give'), L(w)]; }
    });
    q();
  }

  // ---------- 3 · clinic ----------
  routes.clinic = () => {
    const por = (i) => `<svg viewBox="76 -4 248 300">${A.portrait(i, 'sad')}</svg>`;
    choose('clinic', [[0, por(2), '1', 'c-0'], [1, por(3), '2', 'c-1']], 'g3'); say(P('g3'));
    $$('[data-p]').forEach((b) => b.onclick = () => clinic(+b.dataset.p));
  };
  function clinic(lv) {
    const qs = shuffle(D.C.slice(lv * 5, lv * 5 + 5)); let i = 0, miss = 0;
    const next = async () => {
      const [id, look, kind, w, cure, silly, c, h] = qs[i]; let tries = 0, phase = 0;
      const por = (m) => `<svg viewBox="76 -4 248 250" aria-hidden="true">${A.portrait(look, m)}</svg>`;
      const v = screen(`${top('clinic', dots(5, i))}<div class="kd-pat"><div class="kd-por">${por('sad')}</div><div class="kd-bub"><span class="kd-txt" aria-live="polite">${c[li()]}</span><button type="button" class="kd-hear" data-hear aria-label="${u('hear')}">▶</button></div></div><div class="kd-stage">${figure(kind)}</div><div class="kd-tray kd-cure" hidden></div>`, { cls: 'kd-s-' + kind });
      const ask1 = [`${S.lang}/c-${id}`, P('wherehurt')]; say(ask1);
      $('.kd-stage').addEventListener('pointerup', async (e) => {
        if (phase || v !== view) return; const got = hit(e.clientX, e.clientY); if (!got) return;
        if (got !== w) { miss++; tries++; fx.oops(); mark(got, 'no', 600); if (tries > 1) mark(w, 'hint'); await say([P('that'), L(got), P(tries > 1 ? 'hint' : 'again')], false); last = ask1; return; }
        phase = 1; if (tries < 2) learnt(w); fx.good(); unmark('hint'); mark(w); mark(w, 'jump', 700); setAsk(`✅ ${word(w)}`);
        await say([praise(), L(w), N(w)], false); if (v !== view) return;
        const box = $('.kd-cure'); box.hidden = false;
        box.innerHTML = shuffle([cure, ...silly]).map((x) => `<button type="button" class="kd-piece kd-emo" data-c="${x}">${x}</button>`).join('');
        setAsk(`<b class="kd-la" lang="la" dir="ltr">${la(w)}</b><small>${t('whathelps')}</small>`); say([P('whathelps')]);
        box.onclick = async (ev) => {
          const b = ev.target.closest('[data-c]'); if (!b || phase > 1) return;
          if (b.dataset.c !== cure) { miss++; fx.oops(); b.classList.add('nope'); await say([P('silly'), P('whathelps')], false); last = [P('whathelps')]; return; }
          phase = 2; fx.win(); confetti(16); b.classList.add('yes'); $('.kd-por').innerHTML = por('happy'); $('.kd-por').classList.add('kd-hop'); setAsk(h[li()]);
          await say([`${S.lang}/h-${id}`, P('thanks')]); if (v !== view) return; await wait(300); if (v !== view) return;
          if (++i < qs.length) next(); else finish('clinic', 'c-' + lv, miss, () => clinic(lv));
        };
      });
    };
    next();
  }

  // ---------- 4 · trip ----------
  routes.trip = () => {
    choose('trip', D.T.map(([id, e]) => [id, `<span class="kd-emo">${e}</span>`, '', 't-' + id]), 'g4'); say(P('g4'));
    $$('[data-p]').forEach((b) => b.onclick = () => trip(D.T.find((x) => x[0] === b.dataset.p)));
  };
  function trip([tid, em, stops, endP, endE]) {
    const ids = stops.map((s) => s[0]); let i = 0, miss = 0, taps = 0, phase = 0, told = false;
    const v = screen(`${top('trip', dots(stops.length, 0))}${ask('')}<div class="kd-stage">${figure('organ', { ids, cls: 'kd-dim' })}</div><div class="kd-tray"></div>`, { cls: 'kd-s-organ' });
    const fig = $('.kd-fig'), fly = $('.fly');
    if (!ids.includes('encephalon')) $('[data-s="encephalon"]').remove();
    fly.insertAdjacentHTML('beforebegin', `<g class="part" data-s="nasus"><path d="M193 112Q186 130 200 131Q214 130 207 114" fill="none" stroke="#5f93ad" stroke-width="5" stroke-linecap="round"/></g><g class="part" data-s="cavitas"><path d="M178 140Q200 170 222 140Q200 148 178 140Z" fill="#a8323e" stroke="#7c2230" stroke-width="2.500"/></g>`);
    fly.innerHTML = `<g class="kd-trav"><circle r="17" fill="#fff" stroke="#f2b90c" stroke-width="4"/><text text-anchor="middle" y="8" font-size="22">${em}</text></g>`;
    const tr = $('.kd-trav'), move = (x, y) => { tr.style.transform = `translate(${x}px,${y}px)`; };
    move(tid === 'air' ? 130 : 270, 170);
    const q = () => {
      phase = 0; const w = ids[i], pool = [...new Set([...ids, 'hepar', 'vesica', 'trachea', 'renes'])].filter((x) => x !== w && x !== ids[i - 1]);
      $('.kd-tray').innerHTML = shuffle([w, ...shuffle(pool).slice(0, 2)]).map((id) => `<button type="button" class="kd-piece" data-b="${id}">${A.icon(id)}<span lang="la" dir="ltr">${la(id)}</span></button>`).join('');
      setAsk(t('next')); say(P('next'));
    };
    const sel = new Set();
    $('.kd-tray').addEventListener('click', async (e) => {
      const a = e.target.closest('[data-act]');
      if (a && phase === 1) {
        taps++; [fx.pop, fx.plop, fx.tap][taps % 3](); mark(ids[i], 'jump', 380); a.style.setProperty('--n', taps / 4); 
        if (taps >= 4) { phase = 2; a.classList.add('yes'); fx.good(); await wait(500); if (v !== view) return; if (++i < ids.length) q(); else end(); }
        return;
      }
      const b = e.target.closest('[data-b]'); if (!b || phase) return; const id = b.dataset.b, w = ids[i];
      if (id !== w) { miss++; sel.add(w); fx.oops(); b.classList.add('nope'); mark(w, 'hint'); await say([P('that'), L(id), P('hint')], false); last = [P('next')]; return; }
      phase = 9; if (!sel.has(w)) learnt(w); fx.good(); unmark('hint'); unmark(); mark(w); mark(w, 'seen');
      fig.insertBefore($(`.kd-fig [data-s="${w}"]`), fly);       // bring the stop to the front
      move(...(w === 'pulmones' ? [158, 262] : w === 'crassum' ? [200, 402] : A.AT[w])); prog(ids.length, i + 1);
      setAsk(`${word(w)}<small>${fact(w)}</small>`);
      $('.kd-tray').innerHTML = `<button type="button" class="kd-piece kd-act" data-act aria-label="${esc(t('taptap'))}"><span class="kd-emo">${stops[i][1]}</span></button>`;
      phase = 1; taps = 0;
      const s = [L(w), N(w), F(w)].concat(told ? [] : [P('taptap')]); told = true; say(s);
    });
    const end = async () => { phase = 9; $('.kd-tray').innerHTML = `<div class="kd-emo kd-hop kd-fin">${endE}</div>`; fx.plop(); setAsk(t(endP)); await say(P(endP)); await wait(500); if (v === view) finish('trip', 't-' + tid, miss, () => trip(D.T.find((x) => x[0] === tid))); };
    q();
  }

  // ---------- 5 · words in three languages ----------
  let TL = 'en', TK = 'organ', SET = [];
  const both2 = (id) => [L(id), N(id, TL)];
  const w2 = (id) => `<b class="kd-la" lang="la" dir="ltr">${la(id)}</b><span class="kd-nm" lang="${TL}" dir="${TL === 'ar' ? 'rtl' : 'ltr'}">${nm(id, TL)}</span>`;
  const LN = { en: ['ABC', 'English'], de: ['ÄÖÜ', 'Deutsch'], ar: ['أ ب ت', 'العربية'] };
  const cnt = (p) => Math.max(0, ...Object.keys(S.st).filter((k) => k.startsWith(p)).map((k) => S.st[k]));
  routes.words = () => {
    screen(`${top('home')}${ask(t('g5'))}<div class="kd-pick">${LANGS.map((l) => `<button type="button" data-p="${l}" lang="${l}"><span class="kd-pic kd-abc">${LN[l][0]}</span><b>${LN[l][1]}</b><span class="kd-st">${'★'.repeat(cnt('w-' + l))}<i>${'★'.repeat(3 - cnt('w-' + l))}</i></span></button>`).join('')}</div>`, { cls: 'kd-words' }); say(P('g5'));
    $$('[data-p]').forEach((b) => b.onclick = () => { TL = b.dataset.p; fx.tap(); routes.topic(); });
  };
  routes.topic = () => {
    screen(`${top('words')}<div class="kd-lang-h" lang="${TL}">${LN[TL][1]} + Latin</div><div class="kd-pick">${['out', 'bone', 'organ'].map((k) => `<button type="button" data-p="${k}"><span class="kd-pic">${pickPic[k]()}</span><b lang="${TL}">${U[k][li(TL)]}</b></button>`).join('')}</div>`, { cls: 'kd-words' });
    $$('[data-p]').forEach((b) => b.onclick = () => { TK = b.dataset.p; SET = pick(layer(TK), 6); fx.tap(); routes.mode(); });
  };
  routes.mode = () => {
    const k = (m) => `w-${TL}-${TK}-${m}`;
    screen(`${top('topic')}<div class="kd-lang-h" lang="${TL}">${LN[TL][1]} · ${U[TK][li(TL)]}</div><div class="kd-pick">${[['cards', '🃏'], ['pop', '🫧'], ['pairs', '🧩']].map(([m, e]) => `<button type="button" data-p="${m}"><span class="kd-pic kd-emo">${e}</span><b>${u(m)}</b>${stars(k(m))}</button>`).join('')}</div>`, { cls: 'kd-words' });
    $$('[data-p]').forEach((b) => b.onclick = () => { fx.tap(); ({ cards, pop, pairs })[b.dataset.p](); });
  };
  function cards() {
    let i = 0, v = 0;
    const show = (first) => {
      const id = SET[i];
      v = screen(`${top('mode', dots(SET.length, i))}<div class="kd-card"><button type="button" class="kd-face" aria-label="${la(id)}">${A.icon(id)}</button><div class="kd-w2">${w2(id)}</div><p lang="${TL}" dir="${TL === 'ar' ? 'rtl' : 'ltr'}">${fact(id, TL)}</p></div><div class="kd-foot">${i ? `<button type="button" class="kd-b" data-prev>⬅️</button>` : ''}<button type="button" class="kd-b main" data-next>${i + 1 < SET.length ? '➡️ ' + u('next') : '⭐ ' + u('quiz')}</button></div>`, { cls: 'kd-words' });
      const talk = () => say([...both2(id), F(id, TL)]);
      if (first) say([P('cards'), ...both2(id)]).then(() => { last = both2(id); }); else talk();
      $('.kd-face').onclick = () => { fx.pop(); $('.kd-face').classList.remove('kd-hop'); void $('.kd-face').offsetWidth; $('.kd-face').classList.add('kd-hop'); say(both2(id)); };
      $('[data-next]').onclick = () => { fx.tap(); if (++i < SET.length) show(); else { i = 0; S.st[`w-${TL}-${TK}-cards`] = 3; save(); pop(); } };
      if (i) $('[data-prev]').onclick = () => { fx.tap(); i--; show(); };
    };
    show(true);
  }
  function pop() {
    const qs = shuffle(SET); let i = 0, miss = 0, tries = 0, busy = false;
    const v = screen(`${top('mode', dots(qs.length, 0))}${ask('')}<div class="kd-bubs"></div>`, { cls: 'kd-words' });
    const q = (first) => {
      tries = 0; busy = false; const w = qs[i], o = shuffle([w, ...shuffle(layer(TK).filter((x) => x !== w)).slice(0, 3)]);
      $('.kd-bubs').innerHTML = o.map((id, n) => `<button type="button" class="kd-bb b${n}" data-b="${id}"><span>${A.icon(id)}</span></button>`).join('');
      setAsk(w2(w)); last = [N(w, TL), L(w)]; say((first ? [P('pop')] : []).concat(last), !first);
    };
    $('.kd-bubs').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-b]'); if (!b || busy || b.classList.contains('gone')) return; const w = qs[i], id = b.dataset.b;
      if (id === w) { busy = true; if (!tries) learnt(w); fx.pop(); fx.good(); b.classList.add('popped'); confetti(8); prog(qs.length, i + 1); await say([praise(), N(w, TL), L(w)], false); if (v !== view) return; if (++i < qs.length) q(); else finish('words', `w-${TL}-${TK}-pop`, miss, pop); }
      else { miss++; tries++; fx.oops(); b.classList.add('gone'); await say([P('that'), L(id), N(w, TL), L(w)], false); last = [N(w, TL), L(w)]; }
    });
    q(true);
  }
  function pairs() {
    const ids = SET.slice(0, 4), deck = shuffle(ids.flatMap((id) => [[id, 'p'], [id, 'w']])); let open = [], busy = false, left = 4, miss = 0; const seen = new Set();
    const v = screen(`${top('mode', dots(4, 0))}${ask(t('pairs'))}<div class="kd-mem">${deck.map(([id, k], n) => `<button type="button" class="kd-mc" data-n="${n}" aria-label="${n + 1}"><span class="bk" aria-hidden="true">🩺</span><span class="fr">${k === 'p' ? A.icon(id) : `<span class="kd-w2">${w2(id)}</span>`}</span></button>`).join('')}</div>`, { cls: 'kd-words' });
    say(P('pairs'));
    $('.kd-mem').addEventListener('click', async (e) => {
      const b = e.target.closest('.kd-mc'); if (!b || busy || b.classList.contains('up')) return;
      const n = +b.dataset.n, [id, k] = deck[n]; fx.tap(); b.classList.add('up'); open.push([b, id, n]);
      if (open.length === 1) { say(k === 'w' ? both2(id) : L(id), false); return; }
      busy = true; const [[b1, i1, n1], [b2, i2]] = open;
      if (i1 === i2) { fx.good(); learnt(id); b1.classList.add('ok'); b2.classList.add('ok'); left--; prog(4, 4 - left); await say([...both2(id), praise()], false); }
      else { if (seen.has(n) || seen.has(n1)) miss += .5; await Promise.all([say(k === 'w' ? both2(id) : L(id), false), wait(1300)]); b1.classList.remove('up'); b2.classList.remove('up'); }
      seen.add(n); seen.add(n1); open = []; busy = false; last = [P('pairs')];
      if (!left && v === view) finish('words', `w-${TL}-${TK}-pairs`, miss, pairs);
    });
  }

  // ---------- album and certificate ----------
  routes.album = () => {
    const k = known();
    screen(`${top('home')}${ask(t('album'))}<div class="kd-count">⭐ ${k.length} / ${Object.keys(D.S).length}</div><div class="kd-grid">${Object.keys(D.S).map((id) => `<button type="button" data-a="${id}" class="${k.includes(id) ? 'on' : ''}">${A.icon(id)}<b lang="la" dir="ltr">${la(id)}</b><small>${nm(id)}</small></button>`).join('')}</div>`, { play: false, cls: 'kd-album' });
    say(P('album'));
    $('.kd-grid').onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; fx.tap(); b.classList.remove('kd-hop'); void b.offsetWidth; b.classList.add('kd-hop'); say([L(b.dataset.a), N(b.dataset.a)]); };
    root.scrollIntoView({ block: 'start' });
  };
  routes.cert = () => {
    if (!GAMES.every(([g]) => S.tools[g])) return home();
    screen(`${top('home')}<div class="kd-certp"><label>${u('name')}<input type="text" maxlength="24" autocomplete="off" value="${esc(S.name)}"></label><canvas width="1200" height="850" role="img" aria-label="${u('cert')}"></canvas><a class="kd-b main" download="little-doctor.png">💾 ${u('load')}</a></div>`, { play: false });
    const cv = $('canvas'), c = cv.getContext('2d'), inp = $('input'), a = $('a[download]'), im = new Image();
    const font = '"Baloo Bhaijaan 2", "Source Sans 3", sans-serif';
    const draw = () => {
      c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 1200, 850); c.lineWidth = 22; c.strokeStyle = '#f2b90c'; c.strokeRect(28, 28, 1144, 794); c.lineWidth = 5; c.strokeStyle = '#0f6b70'; c.strokeRect(56, 56, 1088, 738);
      c.textAlign = 'center'; c.direction = S.lang === 'ar' ? 'rtl' : 'ltr';
      if (im.complete && im.naturalWidth) c.drawImage(im, 500, 84, 200, 220);
      c.fillStyle = '#0f6b70'; c.font = `800 88px ${font}`; c.fillText(u('certT'), 600, 400);
      c.fillStyle = '#e0503f'; let s = 104; do { c.font = `800 ${s}px ${font}`; s -= 4; } while (c.measureText(S.name || '…').width > 900); c.fillText(S.name || '…', 600, 535);
      c.fillStyle = '#23415a'; c.font = `600 40px ${font}`; c.fillText(u('certS').replace('{n}', known().length), 600, 625);
      c.font = '56px sans-serif'; c.direction = 'ltr'; c.fillText('🩺 🩻 🩹 🔦 📒', 600, 705);
      c.font = `600 28px ${font}`; c.fillText('Doctor Luna · Mumen Anatomy · ' + new Date().toLocaleDateString(S.lang === 'ar' ? 'ar' : S.lang), 600, 765);
      a.href = cv.toDataURL('image/png');
    };
    im.onload = draw; im.src = 'data:image/svg+xml,' + encodeURIComponent(A.luna().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="440" '));
    inp.oninput = () => { S.name = inp.value.trim(); save(); draw(); };
    (document.fonts ? document.fonts.load('800 80px "Baloo Bhaijaan 2"', 'Aأ') : Promise.resolve()).then(draw); draw(); confetti(); say(P('cert'));
  };
  routes.home = home;
  fromHash();
})();
