// Checklist parts shared by the Cytology and Embryology pages, their chapters and the exam plan. Logic: assets/exam-plan.js
import { QUESTIONS, GROUPS } from './plan.mjs';
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const box = (attr, label, text = '') => `<label${text ? ' class="xp-lab"' : ''}><input type="checkbox" ${attr} aria-label="${esc(label)}"><span class="xp-box" aria-hidden="true"></span>${text ? `<span>${esc(text)}</span>` : ''}</label>`;
export const tickScript = (site) => `<script src="${site.base}assets/exam-plan.js?v=${site.v || ''}" defer></script>`;
export const rowTicks = (dir, c) => `<div class="xp-two">${box(`data-ch="${dir}/${c.slug}/#must-know"`, `${c.title}: read`, 'Read')}${box(`data-know="${dir}/${c.slug}"`, `${c.title}: I know it`, 'I know it')}</div>`;
export const bar = (name, kind, all, range = '') => `<div><span>${name}</span><i><b></b></i><em data-bar="${kind}"${range ? ` data-range="${range}"` : ''}>0 of ${all}</em></div>`;

export const questionList = (site, cyto, embryo, only, open = false) => {
  const where = (q) => { const c = cyto.find((x) => x.syl.includes(q)); return c ? [[c, 'cytology']] : embryo.filter((x) => x.syl.includes(q)).map((x) => [x, 'embryology']); };
  return GROUPS.filter((g) => !only || only.includes(g[0])).map(([g, a, b], n) => `<details class="xp-group"${open && !n ? ' open' : ''}><summary><b>${g}</b><span>Questions ${a}–${b}</span><em data-group="${a}-${b}">0 of ${b - a + 1}</em></summary><ol>${QUESTIONS.slice(a - 1, b).map((q, i) => `<li class="xp-row">${box(`data-q="${a + i}"`, `Question ${a + i}`)}<div><b>${a + i}. ${esc(q)}</b><small>${where(a + i).map(([c, d]) => `<a href="${site.base}${d}/${c.slug}/">${esc(c.title)}</a>`).join(' · ')}</small></div></li>`).join('')}</ol></details>`).join('\n');
};
// Panel at the top of the Cytology / Embryology page
export const checklistPanel = (site, { title, chapters, range, embryo = false }) => {
  const [a, b] = range;
  return `<section class="xp-panel xp-mine" id="checklist"><h2>${title}</h2>
<p>Tick <b>Read</b> when you have read a chapter. Tick <b>I know it</b> when you can explain it, also if you learned it somewhere else. It is free and saved in this browser.</p>
<div class="xp-bars">${bar('Read', 'ch', chapters.length)}${bar('I know it', 'know', chapters.length)}${bar('Questions', 'q', b - a + 1, `${a}-${b}`)}</div>
<p class="xp-left" data-feel aria-live="polite">Tick your first chapter.</p>
<p class="btns"><a class="btn primary" href="#chapters">Tick the chapters</a> <a class="btn" href="#syllabus">Tick the ${b - a + 1} exam questions</a> <a class="btn" href="${site.base}cytology/exam-plan/">Day plan for the January exam</a></p></section>`;
};
// Box at the end of every chapter
export const chapterTicks = (site, dir, c) => `<section class="xp-panel xp-end"><h2>How well do you know this chapter?</h2>
${rowTicks(dir, c)}<p>Exam questions from this chapter. Tick what you can say out loud:</p>
<ul>${c.syl.map((q) => `<li class="xp-row">${box(`data-q="${q}"`, `Question ${q}`)}<div><b>${q}. ${esc(QUESTIONS[q - 1])}</b></div></li>`).join('')}</ul>
<p class="xp-note"><a href="${site.base}${dir}/#checklist">See my whole ${dir} checklist</a></p></section>
${tickScript(site)}`;
