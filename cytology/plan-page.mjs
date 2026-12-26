// Exam checklist page (cytology/exam-plan/): day plan + all 114 syllabus questions with their chapter.
import { QUESTIONS, GROUPS, LEARN, TRAIN } from './plan.mjs';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const chaptersOf = (q, cyto, embryo) => {
  const c = cyto.find((x) => x.syl.includes(q));
  return c ? [[c, 'cytology']] : embryo.filter((x) => x.syl.includes(q)).map((x) => [x, 'embryology']);
};
export const tagOf = (c, dir) => dir === 'embryology' ? ['em1', 'Embryology'] : c.syl[0] < 46 ? ['cy1', 'Cytology'] : ['hi1', 'Histology'];

export function cytoPlanPage({ site, cyto, embryo }) {
  const u = (p = '') => site.base + p, nCh = cyto.length + embryo.length;
  const box = (attr, label) => `<label><input type="checkbox" ${attr} aria-label="${esc(label)}"><span class="xp-box" aria-hidden="true"></span></label>`;
  const chapter = (c, dir) => {
    const [cls, name] = tagOf(c, dir);
    return `<li class="xp-row">${box(`data-ch="${dir}/${c.slug}/#must-know"`, `${c.title} – learned`)}<a href="${u(`${dir}/${c.slug}/`)}"><b>${esc(c.title)}</b><small><i class="xp-tag ${cls}">${name}</i> · Chapter ${c.no} · Q ${c.syl.join(', ')}</small></a></li>`;
  };
  const task = (id, text, href, label) => {
    const inner = `<b>${esc(text)}</b>${label ? `<small>Open: ${esc(label)}</small>` : ''}`;
    return `<li class="xp-row">${box(`data-task="${id}"`, text)}${href ? `<a href="${href[0] === '#' ? href : u(href)}">${inner}</a>` : `<span>${inner}</span>`}</li>`;
  };
  const day = (n, title, body, train = false) => `<article class="xp-day${train ? ' train' : ''}" data-day="${n}"><h3><span>${esc(title)}</span> <time></time></h3><ul>${body}</ul></article>`;
  const days = [
    ...LEARN.map(([cs, es], i) => day(i + 1, `Day ${i + 1}`, cs.map((n) => chapter(cyto[n - 1], 'cytology')).join('') + es.map((n) => chapter(embryo[n - 1], 'embryology')).join('')
      + (cs.length ? '' : task('weak', 'Repeat the two chapters you know least', 'cytology/', 'Chapters')))),
    ...TRAIN.map(([t, tasks], i) => day(LEARN.length + i + 1, `Day ${LEARN.length + i + 1} · ${t}`, tasks.map((x, j) => task(`t${i}-${j}`, ...x)).join(''), true)),
  ];
  const question = (q, n) => `<li class="xp-row">${box(`data-q="${n}"`, `Question ${n}`)}<div><b>${n}. ${esc(q)}</b><small>${chaptersOf(n, cyto, embryo).map(([c, d]) => `<a href="${u(`${d}/${c.slug}/`)}">${esc(c.title)}</a>`).join(' · ')}</small></div></li>`;
  const pdf = `${u('assets/guides/cytology-exam-checklist.pdf')}?v=${site.v || ''}`;
  return `
<div class="xp" id="xp" data-days="${LEARN.length}" data-train="${TRAIN.length}">
<div class="eyebrow">MU Varna · 1st year · winter exam</div>
<h1>Cytology exam checklist.</h1>
<p class="lede">Cytology, general histology and general embryology are one exam with ${QUESTIONS.length} syllabus questions. Here is what to learn each day and where to find it. Tick things off as you go.</p>
<div class="xp-top">
  <figure class="em-video"><video controls preload="none" playsinline width="1080" height="1920" poster="${u('assets/promo/cytology-exam-plan.jpg')}" src="${u('assets/promo/cytology-exam-plan.mp4')}" aria-label="Video with voice and subtitles: how to prepare for the cytology exam"></video></figure>
  <div>
    <div class="xp-panel">
      <label class="xp-date">My exam is on <input type="date" id="xpDate" value="2027-01-15"></label>
      <p id="xpLeft" class="xp-left"></p>
      <div class="xp-bars"><div><span>Chapters</span><i><b id="xpB1"></b></i><em id="xpT1">0 of ${nCh}</em></div><div><span>Questions</span><i><b id="xpB2"></b></i><em id="xpT2">0 of ${QUESTIONS.length}</em></div></div>
      <p class="xp-note">15 January is only an example. Enter the date of your group and the days below move with it. Your ticks are saved in this browser.</p>
    </div>
    <h2>What you train</h2>
    <ul class="xp-parts">
      <li><a href="${u('games/cyto-exam/#mcq')}"><b>Test</b><small>Multiple choice, with pictures</small></a></li>
      <li><a href="${u('games/cyto-exam/#micro')}"><b>Micrographs</b><small>Name what you see</small></a></li>
      <li><a href="${u('games/cyto-exam/#written')}"><b>Written</b><small>Definitions and long answers</small></a></li>
      <li><a href="${u('games/cyto-exam/#oral')}"><b>Oral</b><small>Usually 2–3 random topics</small></a></li>
    </ul>
    <h2>Every day, in this order</h2>
    <ol class="xp-how"><li>Say yesterday’s must-know points out loud.</li><li>Read today’s chapters. Look at the pictures first.</li><li>Answer the questions at the end of each chapter without looking.</li><li>Do 10 minutes of <a href="${u('games/cyto-anki/')}">Cyto Anki</a> and one quick round of 15 test questions.</li></ol>
    <p class="btns"><a class="btn" href="${pdf}" target="_blank" rel="noopener">Open the PDF for printing or GoodNotes</a></p>
  </div>
</div>
<section class="block" id="plan"><div class="section-head"><h2>The day plan</h2><span class="eyebrow">${LEARN.length} learning days · ${TRAIN.length} training days</span></div>
<div class="xp-days">${days.join('')}</div></section>
<section class="block" id="syllabus"><div class="section-head"><h2>All ${QUESTIONS.length} questions</h2><span class="eyebrow">Tick it when you can say it out loud</span></div>
${GROUPS.map(([g, a, b]) => `<details class="xp-group"${a === 1 ? ' open' : ''}><summary><b>${g}</b><span>Questions ${a}–${b}</span><em data-group="${a}-${b}">0 of ${b - a + 1}</em></summary><ol>${QUESTIONS.slice(a - 1, b).map((q, i) => question(q, a + i)).join('')}</ol></details>`).join('\n')}
</section>
</div>
<script src="${u('assets/exam-plan.js')}?v=${site.v || ''}" defer></script>`;
}
export const planPromo = (site) => `<div class="em-guide xp-promo"><span aria-hidden="true">✅</span><div><b>Exam in January? Use the checklist</b><p>What to learn each day, and where to find all ${QUESTIONS.length} syllabus questions.</p></div><p class="btns"><a class="btn primary" href="${site.base}cytology/exam-plan/">Open the checklist</a></p></div>\n`;
