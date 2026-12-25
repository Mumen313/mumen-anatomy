// Physics Anki – golden spaced-repetition game for the medical physics exam: MCQ part and oral part.
// Cards come from the physics chapters (physics/ch*.mjs) → games/physics-anki/cards.json at every build.
// Same scheduler as Physio Anki (Anki SM-2 style). Extra modes: mock MCQ test and oral draw. State: localStorage "ma-phxanki".
(() => {
  const root = document.getElementById('phx'); if (!root) return;
  const BASE = root.dataset.base || '/';
  const DIR = BASE + 'games/physics-anki/';
  const getJSON = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  root.innerHTML = '<p class="ak-loading">Opening your physics deck…</p>';
  getJSON(DIR + 'cards.json').then((d) => boot(d || []));

  function boot(DATA) {
    const G = window.MAGame || { sfx: new Proxy({}, { get: () => () => {} }), confetti() {} };
    const $ = (s) => root.querySelector(s);
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const MIN = 60000, DAY = 86400000;
    const now = () => Date.now();
    const dayStart = (t = now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
    const dkey = (t = now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
    const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();

    // ---------- lectures ----------
    const LEC = {}, ICON = {};
    DATA.forEach((d) => { LEC[d.no] = { no: d.no, name: d.name, slug: d.slug, mid: d.no <= 10 ? 1 : 2 }; ICON[d.no] = d.icon; });
    const lecNos = DATA.map((d) => d.no);
    const href = (no) => (LEC[no] ? `${BASE}physics/${LEC[no].slug}/` : '');

    // ---------- build the cards ----------
    const L = 'ABCDEFGH';
    const DECKS = [
      ['why', '💡 Understand', 'the reason behind each fact'],
      ['fact', '📐 Formulas & facts', 'formulas, units, values, definitions'],
      ['mcq', '🎯 MCQ', 'exam-style questions with three options – tap your answer'],
      ['keys', '📌 Key points', 'recall the must-know list of a chapter'],
      ['oral', '🗣️ Oral question', 'answer out loud, then compare with the model answer'],
    ];
    const PART = { 1: ['mcq', 'fact', 'why'], 2: ['oral', 'keys', 'fact', 'why'] }; // which card types train which exam part
    const shuffle = (x) => { const y = x.slice(); for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } return y; };
    const mix = (right, opts) => { const o = shuffle(opts); return { o, c: o.indexOf(right) }; };
    const CARDS = [], SEEN = new Set();
    const add = (c) => { c.id = c.deck[0] + hash(c.deck + c.lec + strip(c.f)); if (SEEN.has(c.id)) return; SEEN.add(c.id); c.mid = LEC[c.lec].mid; CARDS.push(c); };
    for (const d of DATA) {
      d.why.forEach(([f, b]) => add({ deck: 'why', lec: d.no, f, b }));
      d.facts.forEach(([f, b]) => add({ deck: 'fact', lec: d.no, f, b }));
      d.mcq.forEach(([q, right, w1, w2, x]) => add({ deck: 'mcq', lec: d.no, f: esc(q), right, all: [right, w1, w2], ...mix(right, [right, w1, w2]), x }));
      add({ deck: 'keys', lec: d.no, f: `<span class="pa-kq">Recall the key points of</span><br>${esc(d.name)}`, b: `<ul class="pa-keys">${d.keys.map((k) => `<li>${k}</li>`).join('')}</ul>` });
      d.oral.forEach(([q, a, pts]) => add({ deck: 'oral', lec: d.no, f: esc(q), b: `<p>${esc(a)}</p><ul class="phx-check">${pts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`, long: 1, q, a, pts }));
    }
    // new-card order: lecture by lecture; inside a lecture the decks take turns (understand → key points → flashcard → MCQ → explain → practical)
    { const byL = {}; CARDS.forEach((c) => { (byL[c.lec] = byL[c.lec] || []).push(c); });
      for (const [lec, arr] of Object.entries(byL)) {
        const lanes = DECKS.map((d) => arr.filter((c) => c.deck === d[0])); let k = 0, more = true;
        for (let r = 0; more; r++) { more = false; for (const ln of lanes) if (ln[r]) { ln[r].order = +lec * 100000 + k++; more = true; } }
      } }
    const BYID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

    // ---------- state ----------
    const KEY_S = 'ma-phxanki';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY_S)) || {}; } catch { return {}; } };
    const S = Object.assign({ c: {}, track: 3, scope: 0, exam1: '', exam2: '', npd: 0, goal: 30, decks: Object.fromEntries(DECKS.map((d) => [d[0], 1])), lecOff: {}, log: {}, streak: 0, last: '', xp: 0, best: 0 }, load());
    DECKS.forEach((d) => { if (S.decks[d[0]] == null) S.decks[d[0]] = 1; });
    const save = () => { try { localStorage.setItem(KEY_S, JSON.stringify(S)); } catch {} maReport(true); };
    const st = (id) => S.c[id];
    const inScope = (c) => !S.scope || c.mid === S.scope;
    const inTrack = (c) => (S.track === 3 || PART[S.track].includes(c.deck)) && inScope(c);
    let FOCUS = 0; // 0 = all lectures, else one lecture number for this session
    const active = () => CARDS.filter((c) => inTrack(c) && S.decks[c.deck] && !S.lecOff[c.lec] && (!FOCUS || c.lec === FOCUS));
    const examStr = () => (S.track === 2 ? S.exam2 : S.track === 1 ? S.exam1 : [S.exam1, S.exam2].filter(Boolean).sort()[0] || '');
    const examT = () => { const e = examStr(); return e ? new Date(e + 'T08:00:00').getTime() : 0; };
    const daysLeft = () => { const e = examT(); return e ? Math.ceil((dayStart(e) - dayStart()) / DAY) : null; };
    const todayLog = () => (S.log[dkey()] = S.log[dkey()] || { n: 0, r: 0, ok: 0 });
    function npdAuto() {
      const unseen = active().filter((c) => !st(c.id)).length, dl = daysLeft();
      if (dl == null || dl <= 0) return 25;
      const span = Math.max(1, dl - Math.min(7, Math.floor(dl / 4)));
      return Math.max(8, Math.min(200, Math.ceil(unseen / span)));
    }
    const npd = () => S.npd || npdAuto();

    // ---------- ranks & XP (motivation) ----------
    const RANKS = [[0, 'First-year', '🌱'], [300, 'Curious student', '📘'], [900, 'Lab partner', '🧪'], [2000, 'Seminar star', '⭐'], [3800, 'Tutor', '🎓'], [6500, 'Junior doctor', '🩺'], [10000, 'Resident', '🫀'], [15000, 'Consultant', '🧠'], [22000, 'Professor', '🏛️'], [32000, 'Physics legend', '👑']];
    const rankOf = (xp) => { let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++; return i; };
    const XP = { 1: 3, 2: 6, 3: 10, 4: 12 };

    function maReport(activeNow) {
      if (!window.MAReport) return;
      const t = now(), v = (c) => { const s = S.c[c.id]; return !s ? 0 : s.q === 2 ? Math.min(s.i || 0, 21) / 21 : 0.1; };
      window.MAReport('physics-anki', { name: 'Physics Anki', href: 'games/physics-anki/', subject: 'physics', year: 1,
        total: CARDS.length, done: CARDS.filter((c) => S.c[c.id]).length, mastered: CARDS.filter((c) => { const s = S.c[c.id]; return s && s.q === 2 && s.i >= 21; }).length,
        due: CARDS.filter((c) => { const s = S.c[c.id]; return s && s.d && s.d <= t; }).length, score: CARDS.reduce((a, c) => a + v(c), 0) / (CARDS.length || 1),
        areas: lecNos.map((no) => { const l = CARDS.filter((c) => c.lec === no); return { name: `Physics · ${LEC[no].name}`, score: l.reduce((a, c) => a + v(c), 0) / (l.length || 1), n: l.length, href: 'games/physics-anki/' }; }) }, activeNow);
    }
    setTimeout(() => maReport(false), 0);

    // ---------- scheduler (Anki SM-2) ----------
    const STEPS = [1, 10], RESTEPS = [10];
    function capDue(t) {
      const e = examT(); if (!e) return t;
      const last = dayStart(e) - DAY;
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
      const newLeft = FOCUS ? Math.max(0, Math.min(unseen, 20 - SESS.fnew)) : Math.max(0, Math.min(unseen, npd() - todayLog().n));
      return { learn, rev, newLeft, unseen, total: A.length };
    }
    function pickNext() {
      const A = active(), t = now();
      const learnNow = A.filter((c) => { const s = st(c.id); return s && (s.q === 1 || s.q === 3) && s.d <= t; }).sort((a, b) => st(a.id).d - st(b.id).d);
      if (learnNow.length) return learnNow[0];
      const rev = A.filter((c) => { const s = st(c.id); return s && s.q === 2 && s.d < endToday(); }).sort((a, b) => st(a.id).d - st(b.id).d);
      const nw = counts().newLeft > 0 ? A.filter((c) => !st(c.id)).sort((a, b) => a.order - b.order) : [];
      if (rev.length && (!nw.length || SESS.done % 4 !== 3)) return rev[0];
      if (nw.length) return nw[0];
      if (rev.length) return rev[0];
      const ahead = A.filter((c) => { const s = st(c.id); return s && (s.q === 1 || s.q === 3) && s.d <= t + 20 * MIN; }).sort((a, b) => st(a.id).d - st(b.id).d);
      return ahead[0] || null;
    }

    // ---------- stats ----------
    function touchStreak() { const d = dkey(), y = dkey(now() - DAY); if (S.last !== d) { S.streak = S.last === y ? S.streak + 1 : 1; S.last = d; } }
    const streakNow = () => (S.last === dkey() || S.last === dkey(now() - DAY) ? S.streak : 0);
    function lecStats(no) {
      const all = CARDS.filter((c) => c.lec === no && S.decks[c.deck]); let seen = 0, y7 = 0, m21 = 0;
      for (const c of all) { const s = st(c.id); if (!s) continue; seen++; if (s.q === 2) { if (s.i >= 7) y7++; if (s.i >= 21) m21++; } }
      const n = all.length || 1;
      const stars = m21 / n >= 0.6 ? 3 : y7 / n >= 0.6 ? 2 : seen === all.length && all.length ? 1 : 0;
      return { n: all.length, seen, y7, m21, pct: Math.round(100 * seen / n), stars };
    }
    function stats() {
      const A = active(); let seen = 0, young = 0, mature = 0;
      for (const c of A) { const s = st(c.id); if (!s) continue; seen++; if (s.q === 2) { if (s.i >= 21) mature++; else young++; } }
      return { seen, young, mature, total: A.length };
    }

    // ---------- UI: dashboard ----------
    const SESS = { done: 0, again: 0, start: 0, hist: [], combo: 0, xp: 0, ok: 0, mcq: 0, fnew: 0 };
    function home() {
      const c = counts(), s = stats(), dl = daysLeft();
      const learned = s.total ? Math.round(100 * (s.young + s.mature) / s.total) : 0;
      const tl = todayLog(), goalPct = Math.min(100, Math.round(100 * tl.r / (S.goal || 30)));
      const ring = 2 * Math.PI * 52;
      const days = [...Array(14)].map((_, i) => { const k = dkey(now() - (13 - i) * DAY); return [k, (S.log[k] || {}).r || 0]; });
      const mx = Math.max(10, ...days.map((d) => d[1]));
      const todo = c.learn + c.rev + c.newLeft;
      const finish = c.unseen ? fmtDate(dayStart() + Math.ceil(c.unseen / npd()) * DAY) : null;
      const ri = rankOf(S.xp), r = RANKS[ri], rn = RANKS[ri + 1];
      const rPct = rn ? Math.round(100 * (S.xp - r[0]) / (rn[0] - r[0])) : 100;
      const tracks = [[1, 'MCQ part', 'questions, formulas, facts'], [2, 'Oral part', 'explain out loud, key points'], [3, 'Both parts', 'the whole exam']];
      const scopes = [[0, 'All chapters'], [1, 'Chapters 1–10'], [2, 'Chapters 11–20']];
      const trackLecs = lecNos.filter((no) => !S.scope || LEC[no].mid === S.scope);
      const examLabel = examStr() ? new Date(examT()).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' }) : '';
      root.innerHTML = `
<div class="pa-tracks" role="tablist">${tracks.map(([k, n, d]) => `<button role="tab" class="${S.track === k ? 'on' : ''}" data-track="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
<div class="phx-scope">${scopes.map(([k, n]) => `<button class="${(S.scope || 0) === k ? 'on' : ''}" data-scope="${k}">${n}</button>`).join('')}</div>
<div class="ak-hero pa-hero">
  <div class="ak-hero-l">
    <div class="ak-brand">✦ Physics Anki · ${S.track === 1 ? 'MCQ part' : S.track === 2 ? 'Oral part' : 'MCQ + oral'}</div>
    <h2>${todo ? `${todo} card${todo > 1 ? 's' : ''} waiting today` : 'All done for today ✦'}</h2>
    <p class="ak-sub">${dl == null ? 'Set your exam date below and the deck plans itself.' : dl > 0 ? `<b>${dl}</b> day${dl > 1 ? 's' : ''} to your exam · ${esc(examLabel)}` : dl === 0 ? '<b>Exam day</b> – bismillah, you prepared for this!' : 'The date has passed – set the next one below.'}</p>
    <div class="ak-counts"><span class="n"><b>${c.newLeft}</b> new</span><span class="l"><b>${c.learn}</b> learning</span><span class="r"><b>${c.rev}</b> review</span></div>
    <button class="ak-go" id="akGo" ${todo ? '' : 'disabled'}>${todo ? (SESS.done ? 'Continue' : 'Start studying') : 'Come back tomorrow'}</button>
    ${!todo && c.unseen ? '<button class="ak-ghost" id="akMore">+ Learn 10 extra new cards</button>' : ''}
  </div>
  <div class="pa-rings">
    <div class="ak-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" style="stroke-dasharray:${ring};stroke-dashoffset:${ring - ring * learned / 100}"/></svg><div><b>${learned}%</b><span>learned</span></div></div>
    <div class="ak-ring pa-goal"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" style="stroke-dasharray:${ring};stroke-dashoffset:${ring - ring * goalPct / 100}"/></svg><div><b>${tl.r}<small>/${S.goal || 30}</small></b><span>today's goal</span></div></div>
  </div>
</div>
<div class="phx-modes"><button id="phxMock"><b>🎯 Mock MCQ test</b><small>30 mixed questions, no help, result per chapter</small></button><button id="phxOral"><b>🎓 Oral draw</b><small>2 random topics, answer out loud, tick what you said</small></button></div>
<div class="pa-rank"><span class="pa-rank-i">${r[2]}</span><div class="pa-rank-t"><b>${r[1]}</b><small>${S.xp.toLocaleString()} XP${rn ? ` · ${(rn[0] - S.xp).toLocaleString()} XP to <b>${rn[1]}</b> ${rn[2]}` : ' · the highest rank – MashaAllah!'}</small><span class="pa-xpbar"><i style="width:${rPct}%"></i></span></div><div class="pa-streak">🔥<b>${streakNow()}</b><small>day streak</small></div></div>
<div class="ak-card"><h3>🗺️ Your chapters <small class="pa-h-note">tap a chapter to study only it · ★ seen all · ★★ remembered a week · ★★★ remembered 3 weeks</small></h3>
  <div class="pa-map">${trackLecs.map((no) => { const ls = lecStats(no); return `<button class="pa-lec ${S.lecOff[no] ? 'off' : ''} st${ls.stars}" data-focus="${no}" title="Study only chapter ${no}"><span class="pa-li">${ICON[no] || '📗'}</span><span class="pa-lt"><b>${no}</b> ${esc(LEC[no].name)}</span><span class="pa-stars">${'★'.repeat(ls.stars)}${'☆'.repeat(3 - ls.stars)}</span><span class="pa-lbar"><i style="width:${ls.pct}%"></i></span><small>${ls.seen}/${ls.n} seen</small></button>`; }).join('')}</div>
  <p class="ak-note pa-lec-toggle">Leave a chapter out of the daily plan: ${trackLecs.map((no) => `<label class="ak-pill ${S.lecOff[no] ? '' : 'on'}"><input type="checkbox" data-lecon="${no}" ${S.lecOff[no] ? '' : 'checked'}>${no}</label>`).join(' ')}</p>
</div>
<div class="ak-card ak-plan">
  <h3>📅 Your exam plan</h3>
  <div class="ak-row"><label>MCQ exam date <input type="date" id="akExam1" value="${esc(S.exam1)}"></label><label>Oral exam date <input type="date" id="akExam2" value="${esc(S.exam2)}"></label></div>
  <div class="ak-row"><label>New cards / day <input type="number" id="akNpd" min="0" max="300" value="${S.npd || ''}" placeholder="auto ${npdAuto()}"></label><label>Daily goal (cards) <input type="number" id="akGoal" min="5" max="500" value="${S.goal || 30}"></label></div>
  <p class="ak-note">${examStr() ? `Auto plan: <b>${npdAuto()}</b> new cards a day so every card is seen before the last week, and nothing is planned after the exam – the last review lands on the day before.` : 'Without a date: 25 new cards a day.'}${finish ? ` At <b>${npd()}</b> a day you will have seen every card by <b>${finish}</b>.` : ''}</p>
</div>
<div class="ak-card"><h3>🗂️ Card types</h3>
  <div class="ak-decks">${DECKS.map(([k, n, d]) => { const all = CARDS.filter((x) => x.deck === k && inTrack(x)), seen = all.filter((x) => st(x.id)).length; return `<label class="ak-deck ${S.decks[k] ? 'on' : ''}"><input type="checkbox" data-deck="${k}" ${S.decks[k] ? 'checked' : ''}><span><b>${n}</b><small>${d} · ${seen}/${all.length} seen</small></span></label>`; }).join('')}</div>
</div>
<div class="ak-tiles">
  <div class="ak-tile"><b>${s.mature}</b><span>mature (≥ 21 d)</span></div>
  <div class="ak-tile"><b>${s.young}</b><span>young</span></div>
  <div class="ak-tile"><b>${s.total - s.seen}</b><span>still new</span></div>
  <div class="ak-tile"><b>${s.total}</b><span>cards in this plan</span></div>
</div>
<div class="ak-card"><h3>📈 Last 14 days</h3><div class="ak-bars">${days.map(([k, n]) => `<div title="${k}: ${n} cards"><i style="height:${Math.round(100 * n / mx)}%"></i><small>${k.slice(8)}</small></div>`).join('')}</div></div>
<details class="ak-card ak-how"><summary>How Physics Anki works</summary>
  <p><b>Choose your exam part.</b> <b>MCQ part</b> trains questions, formulas and facts. <b>Oral part</b> trains full answers that you say out loud. New cards come chapter by chapter: first 💡 why, then 📐 formulas and facts, then 🎯 questions, 📌 key points and 🗣️ oral questions.</p>
  <p><b>Be honest with yourself.</b> Answer in your head or out loud, then press <b>Show answer</b> (space bar) and grade:</p>
  <ul><li><b>Again</b> – I did not know it → it comes back in a minute. Mistakes are not bad: every “Again” is exactly where your memory grows.</li><li><b>Hard</b> – I got it with difficulty → a shorter interval.</li><li><b>Good</b> – I knew it → the normal next step.</li><li><b>Easy</b> – too easy → a big jump.</li></ul>
  <p>For 🎯 exam questions you simply tap your answer – the game shows if you were right and suggests the grade. Each card comes back just before you would forget it (1 day, then about 3, 8, 20 days…). With an exam date, every card is seen before the last week and the final review lands on the day before.</p>
  <p><b>Little and often beats long and rare:</b> 20–30 minutes every day is worth more than one long night. Keep your 🔥 streak alive and collect XP to rise from <i>First-year</i> to <i>Physics legend</i> 👑.</p>
  <p>Keys: <b>space</b> = show / Good · <b>1–4</b> = grade · <b>A–D</b> = choose an answer · <b>H</b> = hint · <b>Z</b> = undo.</p>
  <p class="ak-note">Progress is saved only in this browser.</p>
  <button class="ak-ghost" id="akReset">Reset all progress</button>
</details>`;
      $('#akGo') && ($('#akGo').onclick = () => { FOCUS = 0; study(); });
      $('#akMore') && ($('#akMore').onclick = () => { todayLog().n = Math.max(0, todayLog().n - 10); save(); FOCUS = 0; study(); });
      root.querySelectorAll('[data-track]').forEach((b) => { b.onclick = () => { S.track = +b.dataset.track; save(); home(); }; });
      root.querySelectorAll('[data-scope]').forEach((b) => { b.onclick = () => { S.scope = +b.dataset.scope; save(); home(); }; });
      $('#phxMock').onclick = mock; $('#phxOral').onclick = oralDraw;
      root.querySelectorAll('[data-focus]').forEach((b) => { b.onclick = () => { FOCUS = +b.dataset.focus; SESS.fnew = 0; study(); }; });
      root.querySelectorAll('[data-lecon]').forEach((x) => { x.onchange = () => { if (x.checked) delete S.lecOff[x.dataset.lecon]; else S.lecOff[x.dataset.lecon] = 1; save(); home(); }; });
      $('#akExam1').onchange = (e) => { S.exam1 = e.target.value; save(); home(); };
      $('#akExam2').onchange = (e) => { S.exam2 = e.target.value; save(); home(); };
      $('#akNpd').onchange = (e) => { S.npd = Math.max(0, parseInt(e.target.value, 10) || 0); save(); home(); };
      $('#akGoal').onchange = (e) => { S.goal = Math.max(5, parseInt(e.target.value, 10) || 30); save(); home(); };
      root.querySelectorAll('[data-deck]').forEach((x) => { x.onchange = () => { S.decks[x.dataset.deck] = x.checked ? 1 : 0; save(); home(); }; });
      $('#akReset').onclick = () => { if (confirm('Delete all Physics Anki progress on this device?')) { S.c = {}; S.log = {}; S.streak = 0; S.last = ''; S.xp = 0; save(); home(); } };
    }

    // ---------- UI: study ----------
    let cur = null, shown = false, picked = -1, hintShown = false;
    function study() { SESS.start = SESS.start || now(); show(); try { const y = root.getBoundingClientRect().top + window.scrollY - 70; if (Math.abs(window.scrollY - y) > 40) window.scrollTo({ top: y, behavior: 'smooth' }); } catch {} }
    function show() {
      cur = pickNext(); shown = false; picked = -1; hintShown = false;
      if (!cur) return finished();
      if (cur.deck === 'mcq') Object.assign(cur, mix(cur.right, cur.all));
      const c = counts(), s = st(cur.id);
      const kind = !s ? 'n' : (s.q === 1 || s.q === 3) ? 'l' : 'r';
      const deck = DECKS.find((d) => d[0] === cur.deck);
      const tl = todayLog(), goal = S.goal || 30;
      const front = cur.deck === 'mcq'
        ? `<p class="pa-q">${cur.f}</p><ol class="pa-opts">${cur.o.map((o, j) => `<li><button data-o="${j}"><b>${L[j]}</b><span>${esc(o)}</span></button></li>`).join('')}</ol>`
        : cur.f;
      root.innerHTML = `
<div class="ak-top"><button class="ak-x" id="akHome" aria-label="Back">‹ Deck</button>
  <div class="ak-counts sm"><span class="n ${kind === 'n' ? 'cur' : ''}">${c.newLeft}</span><span class="l ${kind === 'l' ? 'cur' : ''}">${c.learn}</span><span class="r ${kind === 'r' ? 'cur' : ''}">${c.rev}</span></div>
  <button class="ak-x" id="akUndo" ${SESS.hist.length ? '' : 'disabled'} title="Undo (Z)">↶</button></div>
<div class="pa-prog"><span class="pa-goalbar"><i style="width:${Math.min(100, 100 * tl.r / goal)}%"></i></span><small>${tl.r >= goal ? '🎯 goal reached!' : `${tl.r}/${goal} today`}</small>${SESS.combo >= 3 ? `<span class="pa-combo">🔥 ${SESS.combo} in a row</span>` : ''}<span class="pa-sxp">+${SESS.xp} XP</span></div>
<div class="ak-flash pa-flash ${kind === 'n' ? 'is-new' : ''} pa-d-${cur.deck}" id="akFlash">
  <div class="ak-tag">${esc(deck[1])} · ${cur.lec}. ${esc(LEC[cur.lec].name)}${FOCUS ? ' · focus' : ''}${kind === 'n' ? ' · <span class="pa-new">new</span>' : ''}</div>
  <div class="ak-front">${cur.deck === 'oral' ? '<span class="pa-kq">Say your answer out loud</span><br>' : ''}${front}</div>
  ${cur.deck !== 'mcq' && cur.deck !== 'keys' ? '<p class="pa-hint" id="paHint" hidden></p>' : ''}
  <div class="ak-back" id="akBack" hidden><hr>${backHTML(cur)}</div>
</div>
<div class="ak-actions" id="akAct">${cur.deck === 'mcq' ? '<p class="pa-tap">Tap your answer (or press A–D)</p>' : `<button class="ak-show" id="akShow">Show answer <small>space</small></button>${cur.deck !== 'keys' ? '<button class="pa-hintb" id="paHintB">💡 Hint <small>H</small></button>' : ''}`}</div>`;
      $('#akHome').onclick = () => { FOCUS = 0; home(); };
      $('#akUndo').onclick = undo;
      $('#akShow') && ($('#akShow').onclick = reveal);
      $('#paHintB') && ($('#paHintB').onclick = hint);
      root.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => choose(+b.dataset.o); });
    }
    function backHTML(c) {
      const link = href(c.lec, c.sec);
      const read = link ? `<a class="pa-read" href="${link}" target="_blank" rel="noopener">📖 Read chapter ${c.lec}: ${esc(LEC[c.lec].name)} ›</a>` : '';
      if (c.deck === 'mcq') return `<div class="ak-right">✓ <b>${L[c.c]}</b> ${esc(c.o[c.c])}</div>${c.x ? `<p class="ak-why">${esc(c.x)}</p>` : ''}<div class="pa-verdict" id="paVerdict"></div>${read}`;
      return `<div class="pa-ans ${c.long ? 'long' : ''}">${c.b}</div>${c.deck === 'oral' ? '<p class="pa-tip">Compare with what you said: did you say each point of the list? Grade by the <b>idea</b>, not by the exact words.</p>' : ''}${read}`;
    }
    function hint() {
      if (!cur || shown || hintShown || cur.deck === 'mcq' || cur.deck === 'keys') return; hintShown = true;
      const words = strip(cur.b).split(/\s+/).slice(0, cur.long ? 10 : 4).join(' ');
      const h = $('#paHint'); if (h) { h.hidden = false; h.textContent = '💡 starts with: “' + words + ' …”'; }
    }
    function choose(j) {
      if (!cur || shown || cur.deck !== 'mcq') return; picked = j;
      root.querySelectorAll('[data-o]').forEach((b) => { const k = +b.dataset.o; b.disabled = true; b.classList.toggle('right', k === cur.c); b.classList.toggle('wrong', k === j && j !== cur.c); });
      reveal();
      const ok = j === cur.c; SESS.mcq++;
      const v = $('#paVerdict'); if (v) v.innerHTML = ok ? `<b class="ok">${['Alhamdulillah – correct!', 'Correct – strong!', 'Yes! MashaAllah'][SESS.mcq % 3]}</b> Press <b>Good</b> (or Easy if it was instant).` : `<b class="no">Not this time – Astaghfirullah, now you know it.</b> Press <b>Again</b>; it comes back in a minute.`;
      root.querySelectorAll('[data-g]').forEach((b) => b.classList.toggle('sugg', +b.dataset.g === (ok ? 3 : 1)));
      ok ? G.sfx.good && G.sfx.good() : G.sfx.bad && G.sfx.bad();
    }
    function reveal() {
      if (!cur || shown) return; shown = true;
      $('#akBack').hidden = false; $('#akFlash').classList.add('flip');
      const s = st(cur.id);
      const lab = [1, 2, 3, 4].map((g) => fmtIvl(next(s, g).d - now()));
      $('#akAct').innerHTML = `<button class="g1" data-g="1"><small>${lab[0]}</small>Again</button><button class="g2" data-g="2"><small>${lab[1]}</small>Hard</button><button class="g3" data-g="3"><small>${lab[2]}</small>Good</button><button class="g4" data-g="4"><small>${lab[3]}</small>Easy</button>`;
      root.querySelectorAll('[data-g]').forEach((b) => { b.onclick = () => grade(+b.dataset.g); });
      if (cur.deck === 'mcq' && picked < 0) $('#paVerdict') && ($('#paVerdict').innerHTML = 'Check yourself against the right answer and grade honestly.');
    }
    function grade(g) {
      if (!cur || !shown) return;
      const prev = st(cur.id) ? { ...st(cur.id) } : null, wasNew = !prev;
      const rank0 = rankOf(S.xp);
      SESS.hist.push({ id: cur.id, prev, wasNew, log: { ...todayLog() }, xp: S.xp, sxp: SESS.xp, combo: SESS.combo, fnew: SESS.fnew });
      S.c[cur.id] = next(prev, g);
      const L2 = todayLog(); L2.r++; if (wasNew) { if (FOCUS) SESS.fnew++; else L2.n++; } if (g > 1) L2.ok = (L2.ok || 0) + 1;
      touchStreak(); SESS.done++;
      if (g === 1) { SESS.again++; SESS.combo = 0; } else SESS.combo++;
      let gain = XP[g] + (cur.deck === 'mcq' && picked === cur.c ? 4 : 0) + (cur.deck === 'oral' && g > 1 ? 4 : 0) + Math.min(10, Math.floor(SESS.combo / 5) * 2);
      S.xp += gain; SESS.xp += gain; S.best = Math.max(S.best || 0, SESS.combo);
      save();
      if (cur.deck !== 'mcq') (g === 1 ? G.sfx.bad && G.sfx.bad() : G.sfx.good && G.sfx.good());
      const goal = S.goal || 30;
      if (rankOf(S.xp) > rank0) { const r = RANKS[rankOf(S.xp)]; toast(`${r[2]} New rank: ${r[1]}!`); G.confetti && G.confetti(); G.sfx.win && G.sfx.win(); }
      else if (L2.r === goal) { toast('🎯 Daily goal reached – MashaAllah!'); G.confetti && G.confetti(); }
      else if (SESS.combo && SESS.combo % 10 === 0) toast(`🔥 ${SESS.combo} in a row – unstoppable!`);
      else if (SESS.done % 25 === 0) toast(['✦ 25 more – your future patients thank you!', '✦ Strong session – keep going!', '✦ This is how doctors are made!'][(SESS.done / 25) % 3 | 0]);
      show();
    }
    function undo() {
      const h = SESS.hist.pop(); if (!h) return;
      if (h.prev) S.c[h.id] = h.prev; else delete S.c[h.id];
      S.log[dkey()] = h.log; S.xp = h.xp; SESS.xp = h.sxp; SESS.combo = h.combo; SESS.fnew = h.fnew; SESS.done = Math.max(0, SESS.done - 1); save();
      const keep = pickNext; pickNext = () => { pickNext = keep; return BYID[h.id]; }; show();
    }
    function finished() {
      const mins = SESS.start ? Math.max(1, Math.round((now() - SESS.start) / MIN)) : 0;
      const pct = SESS.done ? Math.round(100 * (SESS.done - SESS.again) / SESS.done) : 0;
      const f = FOCUS; FOCUS = 0;
      const ls = f ? lecStats(f) : null;
      root.innerHTML = `<div class="ak-done"><div class="ak-logo big">✦</div><h2>${f ? `Chapter ${f} – done for now!` : 'Alhamdulillah – done for today!'}</h2>
        <p>${SESS.done} card${SESS.done === 1 ? '' : 's'} in ${mins} min · ${pct}% remembered · <b>+${SESS.xp} XP</b> · 🔥 ${streakNow()}-day streak${S.best >= 10 ? ` · best combo ${S.best}` : ''}</p>
        ${ls ? `<p>Chapter ${f}: ${ls.seen}/${ls.n} cards seen · ${'★'.repeat(ls.stars)}${'☆'.repeat(3 - ls.stars)}</p>` : ''}
        <p class="ak-note">Tomorrow the cards you almost forgot will be waiting – that is exactly when repeating works best. Sleep is part of learning.</p>
        <button class="ak-go" id="akBack2">Back to the deck</button></div>`;
      if (SESS.done) { G.confetti && G.confetti(); G.sfx.win && G.sfx.win(); }
      $('#akBack2').onclick = () => { Object.assign(SESS, { done: 0, again: 0, start: 0, hist: [], combo: 0, xp: 0, mcq: 0 }); home(); };
    }

    // ---------- mock MCQ test ----------
    function mock() {
      cur = null;
      const pool = shuffle(CARDS.filter((c) => c.deck === 'mcq' && inScope(c))), by = {};
      pool.forEach((c) => (by[c.lec] = by[c.lec] || []).push(c));
      const Q = []; for (let r0 = 0; Q.length < Math.min(30, pool.length); r0++) for (const no of shuffle(Object.keys(by))) if (by[no][r0] && Q.length < 30) Q.push(by[no][r0]);
      const qs = shuffle(Q).map((c) => ({ card: c, ...mix(c.right, c.all), a: -1 })); let i = 0;
      const top = () => { try { window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - 70 }); } catch {} };
      const ask = () => {
        const q = qs[i];
        root.innerHTML = `<div class="ak-top"><button class="ak-x" id="mkQuit">‹ Stop</button><b>Question ${i + 1} / ${qs.length}</b><span></span></div><div class="pa-prog"><span class="pa-goalbar"><i style="width:${100 * i / qs.length}%"></i></span></div>
<div class="ak-flash pa-flash"><div class="ak-tag">🎯 Mock MCQ test</div><p class="pa-q">${q.card.f}</p><ol class="pa-opts">${q.o.map((o, j) => `<li><button data-m="${j}" class="${q.a === j ? 'phx-sel' : ''}"><b>${L[j]}</b><span>${esc(o)}</span></button></li>`).join('')}</ol></div>
<div class="phx-row">${i ? '<button class="ak-ghost" id="mkBack">‹ Back</button>' : '<span></span>'}<button class="ak-ghost" id="mkNext">${i + 1 < qs.length ? (q.a < 0 ? 'Skip ›' : 'Next ›') : 'Finish ✓'}</button></div>`;
        $('#mkQuit').onclick = () => { if (qs.every((x) => x.a < 0) || confirm('Stop the test? Your answers will be lost.')) home(); };
        if ($('#mkBack')) $('#mkBack').onclick = () => { i--; ask(); };
        $('#mkNext').onclick = step;
        root.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { q.a = +b.dataset.m; root.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('phx-sel', x === b)); if (i + 1 < qs.length) setTimeout(() => { if (qs[i] === q) step(); }, 260); else $('#mkNext').textContent = 'Finish ✓'; }; });
      };
      const step = () => { if (i + 1 < qs.length) { i++; ask(); } else { const open = qs.filter((x) => x.a < 0).length; if (!open || confirm(open + ' question(s) without an answer. Finish anyway?')) done(); } };
      const done = () => {
        const ok = qs.filter((q) => q.a === q.c), bad = qs.filter((q) => q.a !== q.c), pct = Math.round(100 * ok.length / qs.length), ch = {};
        qs.forEach((q) => { const x = ch[q.card.lec] = ch[q.card.lec] || [0, 0]; x[1]++; if (q.a === q.c) x[0]++; });
        S.mock = Math.max(S.mock || 0, pct); S.xp += ok.length * 5; touchStreak(); save();
        root.innerHTML = `<div class="ak-done"><h2>${pct} % correct</h2><p>${ok.length} of ${qs.length} right · +${ok.length * 5} XP · best result ${S.mock} %</p>
<div class="phx-row c">${bad.length ? `<button class="ak-go" id="mkDeck">Practise my ${bad.length} mistake${bad.length > 1 ? 's' : ''} now</button>` : ''}<button class="ak-ghost" id="mkAgain">New test</button><button class="ak-ghost" id="mkHome">Back to the deck</button></div></div>
<div class="ak-card"><h3>Result per chapter</h3>${Object.keys(ch).sort((x, y) => ch[x][0] / ch[x][1] - ch[y][0] / ch[y][1] || x - y).map((no) => `<p class="phx-res"><span>${ICON[no]} ${esc(LEC[no].name)}</span><b class="${ch[no][0] < ch[no][1] ? 'no' : 'ok'}">${ch[no][0]}/${ch[no][1]}</b></p>`).join('')}</div>
${bad.length ? `<div class="ak-card"><h3>Your mistakes</h3>${bad.map((q) => `<div class="phx-miss"><p><b>${q.card.f}</b></p>${q.a >= 0 ? `<p class="no">✗ ${esc(q.o[q.a])}</p>` : '<p class="no">– no answer</p>'}<p class="ok">✓ ${esc(q.card.right)}</p><p>${esc(q.card.x)}</p></div>`).join('')}</div>` : ''}`;
        top(); if (pct >= 80 && G.confetti) G.confetti();
        $('#mkHome').onclick = home; $('#mkAgain').onclick = mock;
        if ($('#mkDeck')) $('#mkDeck').onclick = () => { const t0 = now(); bad.forEach((q) => { S.c[q.card.id] = Object.assign({ e: 2.5, r: 0, l: 0, i: 0 }, S.c[q.card.id], { q: 1, s: 0, d: t0 - 1000 }); delete S.lecOff[q.card.lec]; }); if (S.track === 2) S.track = 3; S.decks.mcq = 1; save(); FOCUS = 0; study(); };
      };
      ask(); top();
    }

    // ---------- oral draw ----------
    function oralDraw() {
      cur = null;
      const pool = shuffle(CARDS.filter((c) => c.deck === 'oral' && inScope(c))), first = pool[0], second = pool.find((c) => c.lec !== first.lec);
      const T0 = [first, second].map((c) => ({ c, open: false, hit: new Set() }));
      const draw = () => {
        const all = T0.every((x) => x.open), pts = T0.reduce((n, x) => n + x.c.pts.length, 0), hit = T0.reduce((n, x) => n + x.hit.size, 0);
        root.innerHTML = `<div class="ak-top"><button class="ak-x" id="orHome">‹ Deck</button><b>🎓 Oral draw</b><span></span></div><p class="ak-note">Think for a minute, then explain each topic out loud as if the examiner sat in front of you. Open the answer only when you have finished.</p>
${T0.map((x, k) => `<div class="ak-card phx-oral"><div class="ak-tag">Topic ${k + 1} · ${esc(LEC[x.c.lec].name)}</div><h3>${esc(x.c.q)}</h3>${x.open ? `<p class="ak-note">Tick what you said:</p>${x.c.pts.map((p, j) => `<label class="phx-tick"><input type="checkbox" data-t="${k}-${j}" ${x.hit.has(j) ? 'checked' : ''}> ${esc(p)}</label>`).join('')}<p class="phx-model"><b>Model answer.</b> ${esc(x.c.a)}</p><a class="pa-read" href="${href(x.c.lec)}" target="_blank" rel="noopener">📖 Read the chapter ›</a>` : `<button class="ak-show" data-open="${k}">I have answered – show the points</button>`}</div>`).join('')}
${all ? `<div class="ak-done"><h2 id="orPct">${Math.round(100 * hit / pts)} %</h2><p>of the points covered</p><button class="ak-go" id="orAgain">Draw again</button></div>` : ''}`;
        $('#orHome').onclick = home;
        if ($('#orAgain')) $('#orAgain').onclick = () => { S.xp += hit * 4; touchStreak(); save(); oralDraw(); };
        root.querySelectorAll('[data-open]').forEach((b) => { b.onclick = () => { T0[+b.dataset.open].open = true; draw(); }; });
        root.querySelectorAll('[data-t]').forEach((b) => { b.onchange = () => { const [k, j] = b.dataset.t.split('-').map(Number); b.checked ? T0[k].hit.add(j) : T0[k].hit.delete(j); const n = T0.reduce((m, x) => m + x.hit.size, 0); if ($('#orPct')) $('#orPct').textContent = Math.round(100 * n / pts) + ' %'; }; });
      };
      draw();
    }
    function toast(m) { const d = document.createElement('div'); d.className = 'ak-toast'; d.textContent = m; root.appendChild(d); setTimeout(() => d.remove(), 2600); }
    document.addEventListener('keydown', (e) => {
      if (!cur || !root.querySelector('#akFlash') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (cur.deck === 'mcq' && !shown && /^[a-h]$/.test(k) && L.toLowerCase().indexOf(k) < cur.o.length) { choose(L.toLowerCase().indexOf(k)); return; }
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); shown ? grade(cur.deck === 'mcq' && picked >= 0 && picked !== cur.c ? 1 : 3) : cur.deck !== 'mcq' && reveal(); }
      else if (shown && /^[1-4]$/.test(e.key)) grade(+e.key);
      else if (k === 'h') hint();
      else if (k === 'z') undo();
    });
    { const q = +(new URLSearchParams(location.search).get('ch') || 0); if (LEC[q]) { FOCUS = q; home(); FOCUS = q; study(); return; } }
    if (!CARDS.length) { root.innerHTML = '<p class="ak-loading">The deck could not be loaded – please reload the page.</p>'; return; }
    home();
  }
})();
