// Cyto Anki – spaced-repetition flashcards for the cytology exam (cytology, general histology, general embryology).
// Same lock as Cyto Exam Arena: cards and pictures come from the encrypted pack (games/cyto-exam/pack).
// Scheduler = Anki SM-2 style (learning steps 1 m / 10 m, ease 2.5, Again/Hard/Good/Easy), capped by the exam date.
(() => {
  const root = document.getElementById('ak'); if (!root) return;
  const BASE = root.dataset.base || '/';
  const PACK = BASE + 'games/cyto-exam/pack/';
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  let KEY = null;
  const dec = async (buf) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, KEY, buf.slice(12));
  const getBin = async (p) => new Uint8Array(await fetch(PACK + p).then((r) => { if (!r.ok) throw new Error(p); return r.arrayBuffer(); }));
  async function open(pw) {
    const meta = await fetch(PACK + 'pack.json').then((r) => r.json());
    const k0 = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    KEY = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(meta.salt), iterations: meta.iter, hash: 'SHA-256' }, k0, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const D = JSON.parse(new TextDecoder().decode(await dec(await getBin('data.bin'))));
    const P = JSON.parse(new TextDecoder().decode(await dec(await getBin('pack.bin'))));
    try { sessionStorage.setItem('cy_pw', pw); } catch {}
    return { D, P };
  }
  // No class password any more (21 Dec 2026): access is controlled by the membership login (members.js).
  // The pack stays encrypted on the server, the game opens it with the built-in key.
  const saved = () => 'Mumen103Varna';
  function gate() {
    root.innerHTML = `<div class="ak-gate"><div class="ak-logo">✦</div><h2>Cyto Anki is private</h2><p>Enter the class password (the same as for the Cyto Exam Arena).</p>
      <form id="akGate"><input type="password" id="akPw" autocomplete="current-password" placeholder="Password" aria-label="Password"><button>Unlock</button></form>
      <label class="ak-rem"><input type="checkbox" id="akRem"> Remember on this device</label><p class="ak-msg" id="akMsg"></p>
      <a class="ak-back" href="${BASE}games/">‹ All games</a></div>`;
    root.querySelector('#akGate').onsubmit = async (e) => {
      e.preventDefault(); const pw = root.querySelector('#akPw').value, msg = root.querySelector('#akMsg'); msg.textContent = 'Unlocking…';
      try { const x = await open(pw); try { if (root.querySelector('#akRem').checked) localStorage.setItem('ma-cyto-pw', pw); } catch {} boot(x); }
      catch { msg.textContent = 'Wrong password.'; }
    };
    root.querySelector('#akPw').focus();
  }
  const pw0 = saved();
  root.innerHTML = '<p class="ak-loading">Opening your deck…</p>';
  if (pw0) open(pw0).then(boot, () => { try { localStorage.removeItem('ma-cyto-pw'); sessionStorage.removeItem('cy_pw'); } catch {} gate(); }); else gate();

  // ===================================================================================
  function boot({ D, P }) {
    const G = window.MAGame || { sfx: new Proxy({}, { get: () => () => {} }), confetti() {} };
    const $ = (s) => root.querySelector(s);
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const MIN = 60000, DAY = 86400000;
    const now = () => Date.now();
    const dayStart = (t = now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
    const dkey = (t = now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

    // ---------- build the cards ----------
    const partOf = (t) => /embry|reprod/i.test(t) ? 'E' : /gen\.? hist|general hist|blood|muscle|organs|epith|connective|adipose|cartilage|bone|nerve|hemopo/i.test(t) ? 'H' : 'C';
    const TOPIC_ORDER = ['Intro', 'Methods', 'Cell', 'Membrane', 'Signalling', 'Organelles', 'Inclusions', 'Cytoskeleton', 'Junctions', 'Nucleus', 'Cell cycle', 'Cell death', 'Epithelium', 'Gen. Histology', 'Connective tissue', 'Adipose', 'Cartilage', 'Bone', 'Blood', 'Hemopoiesis', 'Muscle', 'Nerve', 'Organs', 'Embryology'];
    const tIdx = (t) => { const i = TOPIC_ORDER.indexOf(t); return i < 0 ? 12 : i; };
    const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const NEG = /EXCEPT|\bNOT\b|following|false|\btrue\b|correct|incorrect|these|which of/i;
    const L = 'ABCDEFGH';
    const CARDS = [];
    const add = (c) => { c.order = tIdx(c.topic) * 10 + c.prio; CARDS.push(c); };
    (window.ANKI_CORE || D.ANKI_CORE || []).forEach((k, i) => add({ id: 'k' + i, deck: 'core', f: esc(k[0]), b: esc(k[1]), topic: k[2], part: k[3], prio: 0 }));
    (D.DEFS || []).forEach((d, i) => add({ id: 'd' + i, deck: 'defs', f: `What is <b>${esc(d[0])}</b>?`, b: esc(d[1]), topic: d[3] === 'Intro' ? 'Methods' : d[3], part: partOf(d[3]), prio: 1 }));
    (D.SHORT || []).forEach((s, i) => {
      const items = s[1].map((g) => cap1(g.split('|')[0]));
      add({ id: 's' + i, deck: 'short', f: esc(s[0]), b: s[5] ? esc(s[5]) : (s[2] ? `<span class="ak-need">Any ${s[2]} of:</span> ` : '') + esc(items.join(' · ')), topic: s[3], part: partOf(s[3]), prio: 3 });
    });
    (D.MCQ_TEXT || []).forEach((m, i) => {
      const showOpts = NEG.test(m[0]);
      const f = esc(m[0]) + (showOpts ? `<ol class="ak-opts">${m[1].map((o, j) => `<li><b>${L[j]}</b> ${esc(o)}</li>`).join('')}</ol>` : '');
      const b = `<div class="ak-right">✓ ${showOpts ? '<b>' + L[m[2]] + '</b> ' : ''}${esc(m[1][m[2]])}</div>${m[3] ? `<p class="ak-why">${esc(m[3])}</p>` : ''}`;
      add({ id: 'm' + i, deck: 'old', f, b, topic: m[4], part: partOf(m[4]), prio: 2 });
    });
    const picTopic = (c) => c === 'Cytology' ? 'Organelles' : c === 'General histology' ? 'Gen. Histology' : c === 'Reproduction & embryo' ? 'Embryology' : 'Organs';
    (P.PICS || []).forEach((p, i) => add({ id: 'p' + i, deck: 'pics', img: p.img, f: `<p class="ak-q">${esc(p.q)}</p><ol class="ak-opts">${p.o.map((o, j) => `<li><b>${L[j]}</b> ${esc(o)}</li>`).join('')}</ol>`, b: `<div class="ak-right">✓ <b>${L[p.c]}</b> ${esc(p.o[p.c])}</div>${p.e ? `<p class="ak-why">${esc(p.e)}</p>` : ''}`, topic: picTopic(p.cat), part: partOf(p.cat), prio: 4 }));
    (P.IDENT || []).forEach((p, i) => add({ id: 'i' + i, deck: 'pics', img: p.img, f: '<p class="ak-q">What is shown – and what is the key fact?</p>', b: `<div class="ak-right">${esc(p.a)}</div>`, topic: picTopic(p.c), part: partOf(p.c), prio: 4 }));
    (P.LK || []).forEach((p, i) => add({ id: 'l' + i, deck: 'pics', img: p.q, bimg: p.a, f: '<p class="ak-q">Name the structures in this micrograph.</p>', b: `<div class="ak-right">${esc(p.t)}</div>`, topic: 'Organelles', part: 'C', prio: 4 }));
    // new-card order: syllabus topic order; inside a topic the decks take turns (core, definition, old question, short, picture…)
    { const byT = {}; CARDS.forEach((c) => { (byT[c.topic] = byT[c.topic] || []).push(c); });
      for (const [tp, arr] of Object.entries(byT)) {
        const lanes = [0, 1, 2, 3, 4].map((p) => arr.filter((c) => c.prio === p)); let k = 0, more = true;
        for (let r = 0; more; r++) { more = false; for (const ln of lanes) if (ln[r]) { ln[r].order = tIdx(tp) * 100000 + k++; more = true; } }
      } }
    const BYID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
    const DECKS = [['core', '⭐ Core facts', 'one fact per card, from Junqueira'], ['defs', '📖 Definitions', 'syllabus terms'], ['old', '🧠 Old exam questions', 'past exams turned into cards'], ['short', '✏️ Short answers', 'lists and one-liners'], ['pics', '🖼️ Exam pictures', 'real exam slides and micrographs']];
    const PARTS = [['C', 'Cytology'], ['H', 'General histology'], ['E', 'General embryology']];

    // ---------- state ----------
    const KEY_S = 'ma-canki';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY_S)) || {}; } catch { return {}; } };
    const S = Object.assign({ c: {}, exam: '', npd: 0, decks: { core: 1, defs: 1, old: 1, short: 1, pics: 1 }, parts: { C: 1, H: 1, E: 1 }, log: {}, streak: 0, last: '' }, load());
    const save = () => { try { localStorage.setItem(KEY_S, JSON.stringify(S)); } catch {} maReport(true); };
    function maReport(active) {
      if (!window.MAReport) return;
      const now = Date.now(), v = (c) => { const s = S.c[c.id]; return !s ? 0 : s.q === 2 ? Math.min(s.i || 0, 21) / 21 : 0.1; };
      const topics = [...new Set(CARDS.map((c) => c.topic))];
      window.MAReport('cyto-anki', { name: 'Cyto Anki', href: 'games/cyto-anki/', subject: 'histology', year: 1,
        total: CARDS.length, done: CARDS.filter((c) => S.c[c.id]).length, mastered: CARDS.filter((c) => { const s = S.c[c.id]; return s && s.q === 2 && s.i >= 21; }).length,
        due: CARDS.filter((c) => { const s = S.c[c.id]; return s && s.d && s.d <= now; }).length, score: CARDS.reduce((a, c) => a + v(c), 0) / (CARDS.length || 1),
        areas: topics.map((t) => { const l = CARDS.filter((c) => c.topic === t); return { name: 'Cytology · ' + t, score: l.reduce((a, c) => a + v(c), 0) / l.length, n: l.length, href: 'games/cyto-anki/' }; }) }, active);
    }
    setTimeout(() => maReport(false), 0);
    const active = () => CARDS.filter((c) => S.decks[c.deck] && S.parts[c.part]);
    const st = (id) => S.c[id];
    const examT = () => S.exam ? new Date(S.exam + 'T08:00:00').getTime() : 0;
    const daysLeft = () => { const e = examT(); return e ? Math.ceil((dayStart(e) - dayStart()) / DAY) : null; };
    const todayLog = () => (S.log[dkey()] = S.log[dkey()] || { n: 0, r: 0 });
    function npdAuto() {
      const unseen = active().filter((c) => !st(c.id)).length, dl = daysLeft();
      if (dl == null || dl <= 0) return 20;
      const span = Math.max(1, dl - Math.min(7, Math.floor(dl / 4)));
      return Math.max(5, Math.min(150, Math.ceil(unseen / span)));
    }
    const npd = () => S.npd || npdAuto();

    // ---------- scheduler ----------
    const STEPS = [1, 10], RESTEPS = [10];
    function capDue(t) {
      const e = examT(); if (!e) return t;
      const last = dayStart(e) - DAY;          // final review: the day before the exam
      if (dayStart() < last && t > last + DAY - 1) return last;
      return t;
    }
    const fmtIvl = (ms) => ms < 60 * MIN ? Math.max(1, Math.round(ms / MIN)) + 'm' : ms < DAY ? Math.round(ms / 3600000) + 'h' : ms < 30 * DAY ? Math.round(ms / DAY) + 'd' : ms < 365 * DAY ? (ms / (30 * DAY)).toFixed(1).replace('.0', '') + 'mo' : (ms / (365 * DAY)).toFixed(1) + 'y';
    function next(s0, g) {
      const s = s0 ? { ...s0 } : { q: 0, s: 0, i: 0, e: 2.5, r: 0, l: 0 };
      const t = now(); s.r++;
      const reviewAt = (ivl) => { s.q = 2; s.i = ivl; s.d = capDue(dayStart(t) + ivl * DAY + 4 * 3600000); };
      if (s.q === 0 || s.q === 1) {
        if (g === 1) { s.q = 1; s.s = 0; s.d = t + STEPS[0] * MIN; }
        else if (g === 2) { s.q = 1; s.d = t + (s.s === 0 ? 6 : STEPS[s.s]) * MIN; }
        else if (g === 3) { s.s++; if (s.s >= STEPS.length) reviewAt(1); else { s.q = 1; s.d = t + STEPS[s.s] * MIN; } }
        else reviewAt(4);
      } else if (s.q === 3) {
        if (g <= 2) s.d = t + RESTEPS[0] * MIN; else reviewAt(Math.max(1, s.i));
      } else {
        const late = Math.max(0, (dayStart(t) - dayStart(s.d)) / DAY);
        if (g === 1) { s.l++; s.e = Math.max(1.3, s.e - 0.2); s.i = Math.max(1, Math.round(s.i * 0.5)); s.q = 3; s.d = t + RESTEPS[0] * MIN; }
        else if (g === 2) { s.e = Math.max(1.3, s.e - 0.15); reviewAt(Math.max(s.i + 1, Math.round(s.i * 1.2))); }
        else if (g === 3) reviewAt(Math.max(s.i + 1, Math.round((s.i + late / 2) * s.e)));
        else { s.e += 0.15; reviewAt(Math.max(s.i + 2, Math.round((s.i + late) * s.e * 1.3))); }
      }
      return s;
    }

    // ---------- queues ----------
    const endToday = () => dayStart() + DAY;
    function counts() {
      const A = active(), t = now();
      let learn = 0, rev = 0, unseen = 0;
      for (const c of A) { const s = st(c.id); if (!s) { unseen++; continue; } if (s.q === 1 || s.q === 3) { if (s.d <= t + 20 * MIN) learn++; } else if (s.d < endToday()) rev++; }
      const newLeft = Math.max(0, Math.min(unseen, npd() - todayLog().n));
      return { learn, rev, newLeft, unseen, total: A.length };
    }
    function pickNext() {
      const A = active(), t = now();
      const learnNow = A.filter((c) => { const s = st(c.id); return s && (s.q === 1 || s.q === 3) && s.d <= t; }).sort((a, b) => st(a.id).d - st(b.id).d);
      if (learnNow.length) return learnNow[0];
      const rev = A.filter((c) => { const s = st(c.id); return s && (s.q === 2) && s.d < endToday(); }).sort((a, b) => st(a.id).d - st(b.id).d);
      const nw = todayLog().n < npd() ? A.filter((c) => !st(c.id)).sort((a, b) => a.order - b.order) : [];
      // mix: one new card after every 3 reviews (like Anki's "mix new and review")
      if (rev.length && (!nw.length || SESS.done % 4 !== 3)) return rev[0];
      if (nw.length) return nw[0];
      if (rev.length) return rev[0];
      const ahead = A.filter((c) => { const s = st(c.id); return s && (s.q === 1 || s.q === 3) && s.d <= t + 20 * MIN; }).sort((a, b) => st(a.id).d - st(b.id).d);
      return ahead[0] || null;
    }

    // ---------- images ----------
    const URLS = {};
    async function imgURL(n) {
      if (URLS[n]) return URLS[n];
      const buf = await getBin('i/' + n + '.bin');
      return (URLS[n] = URL.createObjectURL(new Blob([await dec(buf)], { type: 'image/webp' })));
    }

    // ---------- streak / stats ----------
    function touchStreak() {
      const d = dkey(), y = dkey(now() - DAY);
      if (S.last !== d) { S.streak = S.last === y ? S.streak + 1 : 1; S.last = d; }
    }
    function stats() {
      const A = active(); let seen = 0, young = 0, mature = 0;
      for (const c of A) { const s = st(c.id); if (!s) continue; seen++; if (s.q === 2) { if (s.i >= 21) mature++; else young++; } }
      return { seen, young, mature, total: A.length };
    }

    // ---------- UI: dashboard ----------
    const SESS = { done: 0, again: 0, start: 0, hist: [] };
    function home() {
      const c = counts(), s = stats(), dl = daysLeft();
      const learned = s.total ? Math.round(100 * (s.young + s.mature) / s.total) : 0;
      const ring = 2 * Math.PI * 52;
      const days = [...Array(14)].map((_, i) => { const k = dkey(now() - (13 - i) * DAY); return [k, (S.log[k] || {}).r || 0]; });
      const mx = Math.max(10, ...days.map((d) => d[1]));
      const todo = c.learn + c.rev + c.newLeft;
      const unseenAll = c.unseen;
      const finish = unseenAll ? fmtDate(dayStart() + Math.ceil(unseenAll / npd()) * DAY) : null;
      root.innerHTML = `
<div class="ak-hero">
  <div class="ak-hero-l">
    <div class="ak-brand">✦ Cyto Anki</div>
    <h2>${todo ? `${todo} card${todo > 1 ? 's' : ''} waiting today` : 'All done for today ✦'}</h2>
    <p class="ak-sub">${dl == null ? 'Set your exam date and the deck plans itself.' : dl > 0 ? `<b>${dl}</b> day${dl > 1 ? 's' : ''} to your exam · ${esc(new Date(examT()).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' }))}` : dl === 0 ? '<b>Exam day</b> – bismillah, you prepared for this!' : 'Exam date passed – set the next one below.'}</p>
    <div class="ak-counts"><span class="n"><b>${c.newLeft}</b> new</span><span class="l"><b>${c.learn}</b> learning</span><span class="r"><b>${c.rev}</b> review</span></div>
    <button class="ak-go" id="akGo" ${todo ? '' : 'disabled'}>${todo ? (SESS.done ? 'Continue' : 'Study now') : 'Come back tomorrow'}</button>
    ${!todo && unseenAll ? '<button class="ak-ghost" id="akMore">+ Learn 10 extra new cards</button>' : ''}
  </div>
  <div class="ak-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" style="stroke-dasharray:${ring};stroke-dashoffset:${ring - ring * learned / 100}"/></svg><div><b>${learned}%</b><span>learned</span></div></div>
</div>
<div class="ak-tiles">
  <div class="ak-tile"><b>🔥 ${S.last === dkey() || S.last === dkey(now() - DAY) ? S.streak : 0}</b><span>day streak</span></div>
  <div class="ak-tile"><b>${s.mature}</b><span>mature (≥ 21 d)</span></div>
  <div class="ak-tile"><b>${s.young}</b><span>young</span></div>
  <div class="ak-tile"><b>${s.total - s.seen}</b><span>still new</span></div>
</div>
<div class="ak-card ak-plan">
  <h3>📅 Your exam plan</h3>
  <div class="ak-row"><label>Exam date <input type="date" id="akExam" value="${esc(S.exam)}"></label>
  <label>New cards / day <input type="number" id="akNpd" min="0" max="300" value="${S.npd || ''}" placeholder="auto ${npdAuto()}"></label></div>
  <p class="ak-note">${S.exam ? `Auto plan: <b>${npdAuto()}</b> new cards a day so every card is seen before the last week, and no review is planned after the exam – the last review lands on the day before.` : 'Without an exam date: 20 new cards a day.'}${finish ? ` At <b>${npd()}</b> a day you will have seen every card by <b>${finish}</b>.` : ''}</p>
</div>
<div class="ak-card"><h3>🗂️ What to study</h3>
  <div class="ak-decks">${DECKS.map(([k, n, d]) => { const all = CARDS.filter((x) => x.deck === k), seen = all.filter((x) => st(x.id)).length; return `<label class="ak-deck ${S.decks[k] ? 'on' : ''}"><input type="checkbox" data-deck="${k}" ${S.decks[k] ? 'checked' : ''}><span><b>${n}</b><small>${d} · ${seen}/${all.length} seen</small></span></label>`; }).join('')}</div>
  <div class="ak-parts">${PARTS.map(([k, n]) => `<label class="ak-pill ${S.parts[k] ? 'on' : ''}"><input type="checkbox" data-part="${k}" ${S.parts[k] ? 'checked' : ''}>${n}</label>`).join('')}</div>
</div>
<div class="ak-card"><h3>📈 Last 14 days</h3><div class="ak-bars">${days.map(([k, n]) => `<div title="${k}: ${n} reviews"><i style="height:${Math.round(100 * n / mx)}%"></i><small>${k.slice(8)}</small></div>`).join('')}</div></div>
<details class="ak-card ak-how"><summary>How Cyto Anki works</summary>
  <p>Every card asks one small thing. Read the front, answer <b>in your head or out loud</b>, then press <b>Show answer</b> (space bar) and be honest:</p>
  <ul><li><b>Again</b> – I did not know it → you see it again in a minute.</li><li><b>Hard</b> – I got it with difficulty → a shorter interval.</li><li><b>Good</b> – I knew it → the normal next step.</li><li><b>Easy</b> – too easy → a big jump.</li></ul>
  <p>New cards go through two short steps (1 and 10 minutes), then come back after 1 day, then after roughly 3, 8, 20 days and so on – each time just before you would forget. With an exam date set, nothing is planned after the exam: the last repetition of every card lands at the latest on the day before. Keys: <b>space</b> = show / Good, <b>1–4</b> = grade, <b>Z</b> = undo.</p>
  <p class="ak-note">Progress is saved only in this browser. Resetting removes all your scheduling.</p>
  <button class="ak-ghost" id="akReset">Reset all progress</button>
</details>`;
      $('#akGo') && ($('#akGo').onclick = study);
      $('#akMore') && ($('#akMore').onclick = () => { todayLog().n = Math.max(0, todayLog().n - 10); save(); study(); });
      $('#akExam').onchange = (e) => { S.exam = e.target.value; save(); home(); };
      $('#akNpd').onchange = (e) => { S.npd = Math.max(0, parseInt(e.target.value, 10) || 0); save(); home(); };
      root.querySelectorAll('[data-deck]').forEach((x) => { x.onchange = () => { S.decks[x.dataset.deck] = x.checked ? 1 : 0; save(); home(); }; });
      root.querySelectorAll('[data-part]').forEach((x) => { x.onchange = () => { S.parts[x.dataset.part] = x.checked ? 1 : 0; save(); home(); }; });
      $('#akReset').onclick = () => { if (confirm('Delete all Cyto Anki progress on this device?')) { S.c = {}; S.log = {}; S.streak = 0; S.last = ''; save(); home(); } };
    }

    // ---------- UI: study ----------
    let cur = null, shown = false;
    function study() { SESS.start = SESS.start || now(); show(); }
    async function show() {
      cur = pickNext(); shown = false;
      if (!cur) return finished();
      const c = counts(), s = st(cur.id);
      const kind = !s ? 'n' : (s.q === 1 || s.q === 3) ? 'l' : 'r';
      root.innerHTML = `
<div class="ak-top"><button class="ak-x" id="akHome" aria-label="Back">‹ Deck</button>
  <div class="ak-counts sm"><span class="n ${kind === 'n' ? 'cur' : ''}">${c.newLeft}</span><span class="l ${kind === 'l' ? 'cur' : ''}">${c.learn}</span><span class="r ${kind === 'r' ? 'cur' : ''}">${c.rev}</span></div>
  <button class="ak-x" id="akUndo" ${SESS.hist.length ? '' : 'disabled'} title="Undo (Z)">↶</button></div>
<div class="ak-flash ${kind === 'n' ? 'is-new' : ''}" id="akFlash">
  <div class="ak-tag">${esc(DECKS.find((d) => d[0] === cur.deck)[1])} · ${esc(cur.topic)}</div>
  <div class="ak-front">${cur.img ? `<img class="ak-img" id="akImg" alt="Exam picture">` : ''}${cur.f}</div>
  <div class="ak-back" id="akBack" hidden><hr>${cur.bimg ? `<img class="ak-img" id="akBimg" alt="Labelled picture">` : ''}${cur.b}</div>
</div>
<div class="ak-actions" id="akAct"><button class="ak-show" id="akShow">Show answer <small>space</small></button></div>`;
      $('#akHome').onclick = home;
      $('#akUndo').onclick = undo;
      $('#akShow').onclick = reveal;
      if (cur.img) { try { $('#akImg').src = await imgURL(cur.img); } catch {} }
    }
    async function reveal() {
      if (!cur || shown) return; shown = true;
      $('#akBack').hidden = false; $('#akFlash').classList.add('flip');
      if (cur.bimg) { try { $('#akBimg').src = await imgURL(cur.bimg); } catch {} }
      const s = st(cur.id);
      const lab = [1, 2, 3, 4].map((g) => fmtIvl(next(s, g).d - now()));
      $('#akAct').innerHTML = `<button class="g1" data-g="1"><small>${lab[0]}</small>Again</button><button class="g2" data-g="2"><small>${lab[1]}</small>Hard</button><button class="g3" data-g="3"><small>${lab[2]}</small>Good</button><button class="g4" data-g="4"><small>${lab[3]}</small>Easy</button>`;
      root.querySelectorAll('[data-g]').forEach((b) => { b.onclick = () => grade(+b.dataset.g); });
    }
    function grade(g) {
      if (!cur || !shown) return;
      const prev = st(cur.id) ? { ...st(cur.id) } : null, wasNew = !prev;
      SESS.hist.push({ id: cur.id, prev, wasNew, log: { ...todayLog() } });
      S.c[cur.id] = next(prev, g);
      const L2 = todayLog(); L2.r++; if (wasNew) L2.n++;
      touchStreak(); SESS.done++; if (g === 1) SESS.again++;
      save();
      g === 1 ? (G.sfx.bad && G.sfx.bad()) : (G.sfx.good && G.sfx.good());
      if (SESS.done % 25 === 0) toast(['✦ 25 more – MashaAllah!', '✦ Strong session – keep going!', '✦ Your future patients thank you!'][(SESS.done / 25) % 3 | 0]);
      show();
    }
    function undo() {
      const h = SESS.hist.pop(); if (!h) return;
      if (h.prev) S.c[h.id] = h.prev; else delete S.c[h.id];
      S.log[dkey()] = h.log; SESS.done = Math.max(0, SESS.done - 1); save();
      cur = BYID[h.id]; shown = false;
      // re-show exactly this card
      const keep = pickNext; pickNext = () => { pickNext = keep; return BYID[h.id]; }; show();
    }
    function finished() {
      const mins = SESS.start ? Math.max(1, Math.round((now() - SESS.start) / MIN)) : 0;
      const pct = SESS.done ? Math.round(100 * (SESS.done - SESS.again) / SESS.done) : 0;
      root.innerHTML = `<div class="ak-done"><div class="ak-logo big">✦</div><h2>Alhamdulillah – done for today!</h2>
        <p>${SESS.done} card${SESS.done === 1 ? '' : 's'} in ${mins} min · ${pct}% not “Again” · 🔥 ${S.streak}-day streak</p>
        <p class="ak-note">Tomorrow the cards you almost forgot will be waiting – that is exactly when repeating works best.</p>
        <button class="ak-go" id="akBack2">Back to the deck</button></div>`;
      if (SESS.done) { G.confetti && G.confetti(); G.sfx.win && G.sfx.win(); }
      $('#akBack2').onclick = () => { SESS.done = 0; SESS.again = 0; SESS.start = 0; SESS.hist = []; home(); };
    }
    function toast(m) { const d = document.createElement('div'); d.className = 'ak-toast'; d.textContent = m; root.appendChild(d); setTimeout(() => d.remove(), 2400); }
    document.addEventListener('keydown', (e) => {
      if (!cur || !root.querySelector('#akFlash') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); shown ? grade(3) : reveal(); }
      else if (shown && /^[1-4]$/.test(e.key)) grade(+e.key);
      else if (e.key === 'z' || e.key === 'Z') undo();
    });
    home();
  }
})();
