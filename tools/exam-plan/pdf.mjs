// Printable exam checklist: node tools/exam-plan/pdf.mjs out.html ; then print out.html to PDF with Chrome.
import fs from 'node:fs';
import { CHAPTERS as cyto } from '../../cytology/index.mjs';
import { CHAPTERS as embryo } from '../../embryology/chapters.mjs';
import { QUESTIONS, GROUPS, LEARN, TRAIN } from '../../cytology/plan.mjs';
import { chaptersOf, tagOf } from '../../cytology/plan-page.mjs';
const B = 'https://mumen313.github.io/mumen-anatomy/', START = Date.UTC(2026, 11, 27);
const day = (n) => new Date(START + n * 864e5).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const ch = (c, d) => `<li><i></i><div><a href="${B}${d}/${c.slug}/">${c.title}</a><small class="${tagOf(c, d)[0]}">${tagOf(c, d)[1]} ch. ${c.no} · Q ${c.syl.join(', ')}</small></div></li>`;
const days = [...LEARN.map(([a, b]) => ['', a.map((n) => ch(cyto[n - 1], 'cytology')).join('') + b.map((n) => ch(embryo[n - 1], 'embryology')).join('') + (a.length ? '' : '<li><i></i><div>Repeat your two weakest chapters</div></li>')]),
  ...TRAIN.map(([t, x]) => [t, x.map(([a, h]) => `<li><i></i><div>${h && h[0] !== '#' ? `<a href="${B}${h}">${a}</a>` : a}</div></li>`).join('')])];
const serif = fs.readFileSync(new URL('../../assets/fonts/instrument-serif-latin-400-normal.woff2', import.meta.url)).toString('base64');
const logo = fs.readFileSync(new URL('../../assets/logo-180.png', import.meta.url)).toString('base64');
fs.writeFileSync(process.argv[2], `<!doctype html><meta charset="utf-8"><title>Cytology exam checklist – Mumen Anatomy</title><style>
@font-face{font-family:"Instrument Serif";src:url(data:font/woff2;base64,${serif})}
@page{size:A4;margin:10mm 12mm 13mm;@bottom-left{content:"Mumen Uthman · Mumen.Uthman@uni-duesseldorf.de · mumen313.github.io/mumen-anatomy";font:8pt "Source Sans 3";color:#5b6876}@bottom-right{content:counter(page) " / " counter(pages);font:8pt "Source Sans 3";color:#5b6876}}
*{box-sizing:border-box}body{font:9.6pt/1.28 "Source Sans 3";color:#16202c;margin:0}h1,h2{font-family:"Instrument Serif";font-weight:400;margin:0}h1{font-size:28pt;line-height:1}h2{font-size:18pt;margin:0 0 2mm}
header{display:flex;gap:5mm;align-items:center;margin-bottom:3mm}header img{width:17mm}p{margin:1mm 0}ul,ol{margin:0;padding:0;list-style:none}a{color:inherit;text-decoration:none;font-weight:600}
.how{border:1px solid #c9d0d8;border-radius:2mm;padding:2.5mm 4mm;margin-bottom:4mm;font-size:10pt}
.days{display:grid;grid-template-columns:repeat(3,1fr);gap:2.6mm}.d{border:1px solid #c9d0d8;border-radius:2mm;padding:2mm 2.6mm;break-inside:avoid}.d.t{background:#fff4c7}
.d b{display:flex;justify-content:space-between;font-size:10.5pt;border-bottom:1px solid #d9dee4;padding-bottom:.8mm;margin-bottom:1mm}
li{display:grid;grid-template-columns:5.4mm 1fr;margin:1.1mm 0;break-inside:avoid}li i{width:3.6mm;height:3.6mm;border:1.2px solid #16202c;border-radius:.7mm;margin-top:.45mm}small{display:block;font-size:8.2pt;color:#5b6876}
small.cy1{color:#2f6f9f}small.hi1{color:#b3261e}small.em1{color:#7a5d00}
.syl{margin-top:7mm}.syl ol{columns:2;column-gap:7mm}.syl li{margin:0 0 .95mm}.syl small a{font-weight:400}.g{margin-top:5mm;break-after:avoid}.g span{font:10pt "Source Sans 3";color:#5b6876}
</style><header><img src="data:image/png;base64,${logo}"><div><h1>Cytology exam checklist</h1><p>MU Varna, 1st year. Cytology, general histology and general embryology are one exam with ${QUESTIONS.length} questions.</p></div></header>
<div class="how"><b>Every day:</b> 1. Say yesterday’s must-know points out loud. 2. Read today’s chapters, pictures first. 3. Answer the questions at the end of each chapter without looking. 4. Do 10 minutes of <a href="${B}games/cyto-anki/">Cyto Anki</a> and 15 test questions in the <a href="${B}games/cyto-exam/">Cyto Exam Arena</a>. <br><b>Dates:</b> planned for an exam on 15 January. Other date? <a href="${B}cytology/exam-plan/">The web page</a> moves the days for you. Tap any chapter to open it.</div>
<div class="days">${days.map(([t, x], i) => `<div class="d${t ? ' t' : ''}"><b><span>Day ${i + 1}${t ? ' · ' + t.replace(', then rest', '') : ''}</span><span>${day(i)}</span></b><ul>${x}</ul></div>`).join('')}</div>
<div class="syl"><h2>All ${QUESTIONS.length} questions and where to find them</h2><p>Tick a question when you can answer it out loud.</p>
${GROUPS.map(([g, a, b]) => `<h2 class="g">${g} <span>Questions ${a}–${b}</span></h2><ol>${QUESTIONS.slice(a - 1, b).map((q, i) => `<li><i></i><div>${a + i}. ${q}<small>${chaptersOf(a + i, cyto, embryo).map(([c, d]) => `<a href="${B}${d}/${c.slug}/">${d === 'cytology' ? 'Cytology' : 'Embryology'} ch. ${c.no}: ${c.title}</a>`).join('; ')}</small></div></li>`).join('')}</ol>`).join('')}</div>`);
