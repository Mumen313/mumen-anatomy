// Free Embryology guide (PDF): node tools/embryo-guide.mjs out.html [qr.svg] [folder with JPG copies of assets/embryology, keeps the PDF small], then print the page to PDF with Chrome.
// Only the free parts of the chapters are used (lead + picture steps + the oral questions without answers).
import { readFileSync, writeFileSync } from 'fs';
import { CHAPTERS as C } from '../embryology/chapters.mjs';
import '../assets/embryo-scenes.js';
import { emReal } from '../src/templates.mjs';
import { FILES, VIEWS, viewsOf, commonsPage } from '../embryology/real.mjs';
const SRC = Object.fromEntries(Object.keys(FILES).map((k) => [k, process.argv[4] ? `file://${process.argv[4]}/${k}.jpg` : new URL(`../assets/embryology/${k}.webp`, import.meta.url).href])), used = new Set();
const SITE = 'https://mumen313.github.io/mumen-anatomy/';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const pic = (id, labels = true) => globalThis.EMBRYO.svg(id, { labels });
const AR = (() => { const m = globalThis.EMBRYO.svg('morula', {}).match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number); return m[2] / m[3]; })();
const real = (v, labels = true) => { used.add(v.k); const f = FILES[v.k], a = v.crop ? v.crop[2] / v.crop[3] : f.w / f.h; return `<div class="rb" style="aspect-ratio:${AR}"><div style="width:${Math.min(100, a / AR * 100).toFixed(2)}%">${emReal(labels ? v : { ...v, lab: [] }, SRC, { labels })}</div></div>`; };
const qr = process.argv[3] ? readFileSync(process.argv[3], 'utf8') : '';
const f64 = (f) => readFileSync(new URL('../assets/fonts/' + f, import.meta.url)).toString('base64');
const logo = readFileSync(new URL('../assets/logo-180.png', import.meta.url)).toString('base64');
for (const c of C) c.steps = c.steps.map((s, i) => [...s, viewsOf(c.slug, i)[0]]);
let no = 0;
const page = (html, cls = '', id = '') => { no++; return `<section class="pg ${cls}"${id ? ` id="${id}"` : ''}>${html}${cls.includes('cover') ? '' : `<footer><span>Mumen Uthman · Mumen.Uthman@uni-duesseldorf.de</span><a href="${SITE}embryology/">Mumen Anatomy · Embryology</a><b>${no}</b></footer>`}</section>`; };
const weeks = ([a, b]) => `<div class="wk"><span class="${b ? '' : 'on'}">before</span>${[1, 2, 3, 4, 5, 6, 7, 8].map((w) => `<span class="${b && w >= a && w <= b ? 'on' : ''}">${w === 1 ? 'week 1' : w}</span>`).join('')}</div>`;
const legend = `<div class="lg">${[['#5b9be0', 'ectoderm / epiblast'], ['#ea7a68', 'mesoderm'], ['#f5cd4b', 'endoderm / hypoblast'], ['#4faa74', 'trophoblast'], ['#8a4fc0', 'notochord'], ['#1fb5a3', 'neural crest']].map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>`;
const step = ([id, h, t, v], i) => `<div class="st"><div class="pc">${v ? real(v) : pic(id)}</div><div class="tx"><h3><em>${i + 1}</em>${esc(h)}</h3><p>${esc(t)}</p></div></div>`;
const ask = (c) => `<div class="ask"><h3>Say it out loud</h3><ol>${c.ask.map((a) => `<li>${esc(a[0])}</li>`).join('')}</ol><p>The answer is in the full chapter online (Full pass): <a href="${SITE}embryology/${c.slug}/">open chapter ${c.no}</a></p></div>`;
const notes = '<div class="nt"><b>My notes</b></div>';
const head = (c, more) => `<div class="hd"><span>Chapter ${c.no} · Syllabus Q${c.syl.join(', ')}</span><h1>${esc(c.title)}${more ? ' <small>(continued)</small>' : ''}</h1></div>`;

const chapters = () => C.slice(1).map((c) => {
  const top = `${head(c)}${weeks(c.weeks)}<p class="ld">${esc(c.lead)}</p>`, n = c.steps.length;
  if (n <= 2) return page(`${top}<div class="big">${c.steps.map(step).join('')}</div>${ask(c)}${notes}`, c.no === 12 ? 'four' : '', 'c' + c.no);
  if (n <= 4) return page(`${top}<div class="g2">${c.steps.map(step).join('')}</div>${ask(c)}${notes}`, n >= 3 ? 'four' : '', 'c' + c.no);
  return page(`${top}<div class="g2">${c.steps.slice(0, 4).map(step).join('')}</div>`, 'four', 'c' + c.no) + page(`${head(c, 1)}<div class="big">${c.steps.slice(4).map((s, i) => step(s, i + 4)).join('')}</div>${ask(c)}${notes}`);
}).join('');

const TEST = [['blastocyst', 'Blastocyst', 'day 4–5', 5], ['day9', 'Two bubbles appear, holes in the trophoblast', 'day 9', 7], ['day13', 'Two-layered disc on the connecting stalk', 'day 13', 7], ['gastr', 'Gastrulation: cells dive in', 'day 16', 8], ['groove', 'Neural groove with neural folds', 'day 20–21', 9], ['tube', 'Neural tube under the skin, neural crest cells leave', 'week 4 (≈ day 25)', 9], ['foldD', 'Folding is finished, the gut tube is inside', 'day 28', 11], ['wk5', 'Limbs look like paddles', 'week 5', 13], ['wk8', 'Human form', 'week 8', 13]];

const front = page(`<img class="lo" src="data:image/png;base64,${logo}" alt=""><div class="cv"><span>Mumen Anatomy</span><h1>Embryology,<br>step by step</h1><p>The free picture guide: from one cell to a human form in 19 short chapters</p></div><div class="cs">${['zygote', 'c8', 'mor', 'bla', 'tri', 'b4', 'p5', 'p7'].map((i) => `<div class="sq"><img src="${(used.add(VIEWS[i].k), SRC[VIEWS[i].k])}" alt=""></div>`).join('')}</div><div class="cb"><b>Mumen Uthman</b><br>Mumen.Uthman@uni-duesseldorf.de<br><a href="${SITE}">mumen313.github.io/mumen-anatomy</a></div>`, 'cover')
  + page(`<div class="hd"><span>Start here</span><h1>How to use this guide</h1></div><p class="ld">Embryology feels hard because books start with details. Here you look at the pictures first, one step at a time, and the details come later.</p>
<ol class="how"><li><b>See the whole film first.</b> Chapter 1 shows the whole story in ten pictures. Read it before anything else.</li><li><b>Study one chapter a day.</b> Go through the pictures in order. Read the short text under each one.</li><li><b>Cover the text and tell the story.</b> Look only at the pictures and say what happens.</li><li><b>Answer the questions out loud.</b> Every chapter ends with two of them. That is how the oral exam feels.</li><li><b>Read more and play online.</b> The full chapters, the answers and the game Embryo Journey are on the website.</li></ol>
<h2>The colours of the simple drawings</h2>${legend}<p>In the simple drawings of weeks 2 and 3, the amniotic cavity is always above the disc and the yolk sac is always below it.</p>
<h2>How the days are counted</h2><p>All days and weeks in this guide are counted from <b>fertilization</b>. Doctors usually count from the last menstruation, so their number is about <b>two weeks higher</b>.</p>
<div class="qr"><div>${qr}</div><p><b>Continue online</b><br>Scan the code or tap: <a href="${SITE}embryology/">the Embryology section</a>. The first two sections of every chapter are free, and there is a short video that shows how everything works.</p></div>`)
  + page(`<div class="hd"><span>Your plan</span><h1>19 chapters, one a day</h1></div><p class="ld">Tick a box when you have finished it. Tap a title to jump to the page.</p><table><tr><th></th><th>Chapter</th><th>Syllabus</th><th>Read</th><th>Said aloud</th><th>Played</th></tr>${C.map((c, i) => `${i === 0 || C[i - 1].part !== c.part ? `<tr class="pt"><td colspan="6">${esc(c.part)}</td></tr>` : ''}<tr><td>${c.no}</td><td><a href="#c${c.no}">${esc(c.title)}</a></td><td>Q${c.syl.join(', ')}</td><td><i></i></td><td><i></i></td><td><i></i></td></tr>`).join('')}</table>`)
  + page(`${head(C[0])}${weeks(C[0].weeks)}<p class="ld">${esc(C[0].lead)}</p><div class="g2">${C[0].steps.slice(0, 4).map(step).join('')}</div>`, 'four', 'c1')
  + page(`${head(C[0], 1)}<div class="g2 six">${C[0].steps.slice(4).map((s, i) => step(s, i + 4)).join('')}</div>`);
const body = front + chapters()
  + page(`<div class="hd"><span>Test yourself</span><h1>What is it, and when?</h1></div><p class="ld">No names this time. For every picture, say what happens and on which day or in which week. The answers are on the next page.</p><div class="g3">${TEST.map(([id], i) => `<div><b>${i + 1}</b>${{ blastocyst: 1, day13: 1, wk5: 1, wk8: 1 }[id] ? real(VIEWS[{ blastocyst: 'bla', day13: 'sac3', wk5: 'p5', wk8: 'p8' }[id]], false) : pic(id, false)}<u></u><u></u></div>`).join('')}</div>`)
  + page(`<div class="hd"><span>Test yourself</span><h1>Answers</h1></div><table class="an"><tr><th></th><th>What happens</th><th>When</th><th>Look again</th></tr>${TEST.map(([, a, w, c], i) => `<tr><td>${i + 1}</td><td>${a}</td><td>${w}</td><td><a href="#c${c}">Chapter ${c}</a></td></tr>`).join('')}</table>
<p class="sc"><b>7 or more right?</b> You know the film. Now learn the details, chapter by chapter.<br><b>Fewer than 7?</b> Go through chapter 1 once more and tell the story out loud.</p>
<h2>What next?</h2><ul class="nx"><li><b><a href="${SITE}embryology/">The full chapters</a></b> with easy explanations, clinical examples, must-know points and the answers to all questions.</li><li><b><a href="${SITE}games/embryo-journey/">Embryo Journey</a></b>, the game: grow an embryo yourself, find structures, solve cases. You can try all games free for 20 minutes.</li><li><b><a href="${SITE}membership/">The Full pass</a></b> opens every chapter and every game for one year.</li></ul>
<div class="qr"><div>${qr}</div><p><b>mumen313.github.io/mumen-anatomy</b><br>Questions or a mistake in this guide? Write to me: Mumen.Uthman@uni-duesseldorf.de</p></div><p class="fine">© Mumen Uthman, Mumen Anatomy. The text and the simple drawings are original work. The photos, models and medical figures belong to the people named on the last page. This guide is for learning and does not replace your lectures or your textbook. You may share this PDF for free, but please do not sell it or change the text. The pictures keep their own free licences.</p>`)
  + page(`<div class="hd"><span>Thank you</span><h1>Picture credits</h1></div><p>All photos, models and medical figures come from Wikimedia Commons. Names, lines and crops were added by Mumen Anatomy; adapted CC BY-SA pictures stay under the same licence. Licence texts: creativecommons.org/licenses. Tap a title to open the original.</p><ul class="cr">${[...new Map([...used].map((k) => [FILES[k].c, FILES[k]])).values()].map((f) => `<li><a href="${commonsPage(f.c)}">${esc(f.c.replace(/\.\w+$/, ''))}</a> · ${esc(f.by[0])} · ${f.by[2] ? `<a href="${f.by[2]}">${esc(f.by[1])}</a>` : esc(f.by[1])}</li>`).join('')}</ul>`);

const css = `@font-face{font-family:IS;src:url(data:font/woff2;base64,${f64('instrument-serif-latin-400-normal.woff2')})}
${[400, 600, 700].map((w) => `@font-face{font-family:SS;font-weight:${w};src:url(data:font/woff2;base64,${f64(`source-sans-3-latin-${w}-normal.woff2`)})}`).join('')}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:400 11.5pt/1.42 SS,'Source Sans 3',sans-serif;color:#16202c}a{color:#7a5c00;text-decoration:underline}
.pg{width:210mm;height:297mm;padding:15mm 16mm 17mm;position:relative;overflow:hidden;break-after:page;display:flex;flex-direction:column}
footer{position:absolute;left:16mm;right:16mm;bottom:8mm;display:grid;grid-template-columns:auto auto 1fr;gap:6mm;font-size:8.5pt;color:#5a6673}footer a{color:inherit;text-decoration:none}footer b{text-align:right;color:#16202c}
h1{font:400 26pt/1.1 IS,serif}h1 small{font-size:15pt;color:#5a6673}h2{font:400 17pt/1.2 IS,serif;margin:7mm 0 2.5mm}.hd span{font-weight:700;font-size:9.5pt;color:#7a5c00}.hd{margin-bottom:3mm}
.wk{display:grid;grid-template-columns:1.3fr 1.3fr repeat(7,1fr);gap:1mm;margin-bottom:3mm}.wk span{background:#eceff3;color:#5a6673;font-size:8.5pt;text-align:center;border-radius:1mm;padding:.4mm 0}.wk .on{background:#e0b100;color:#16202c;font-weight:700}
.ld{font-size:12.5pt;line-height:1.4;margin-bottom:4mm;color:#33404e}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:4mm 6mm}.st svg{display:block;width:100%;height:auto}.pc{border:.3mm solid #dde2e8;border-radius:2.5mm;overflow:hidden;background:#fff}
.st h3{font-size:11.5pt;font-weight:700;line-height:1.25;margin:1.6mm 0 .6mm}.st h3 em{font-style:normal;display:inline-block;min-width:5mm;height:5mm;line-height:5mm;border-radius:2.5mm;background:#16202c;color:#fff;text-align:center;font-size:8.5pt;margin-right:1.6mm;vertical-align:.3mm}.st p{font-size:10.5pt;line-height:1.36}
.six .pc{width:72mm}.big{display:grid;gap:4mm}.big .st{display:grid;grid-template-columns:98mm 1fr;gap:6mm;align-items:center}
.ask{background:#f6f1df;border-radius:2.5mm;padding:3mm 5mm;margin-top:4mm}.ask h3{font-size:11.5pt}.ask ol{padding-left:5mm}.ask p{font-size:9.5pt;color:#5a6673;margin-top:1mm}
.nt{flex:1;min-height:0;margin-top:4mm;background:repeating-linear-gradient(#fff 0 7.7mm,#d5dbe2 7.7mm 8mm);overflow:hidden}.nt b{background:#fff;font-size:9.5pt;color:#5a6673;padding-right:2mm}.four .nt{display:none}
.how{padding-left:6mm;display:grid;gap:2.4mm}.lg{display:flex;flex-wrap:wrap;gap:2mm 6mm;margin-bottom:3mm}.lg i{display:inline-block;width:4mm;height:4mm;border-radius:1mm;margin-right:1.6mm;vertical-align:-.5mm}
.qr{margin-top:auto;display:grid;grid-template-columns:30mm 1fr;gap:6mm;align-items:center;border-top:.3mm solid #dde2e8;padding:5mm 0 3mm}.qr svg{display:block;width:30mm;height:30mm}
table{width:100%;border-collapse:collapse;font-size:11pt}th{text-align:left;font-size:9pt;color:#5a6673;padding:1mm}td{padding:1.35mm 1mm;border-bottom:.2mm solid #dde2e8}td i{display:block;width:4.4mm;height:4.4mm;border:.35mm solid #16202c;border-radius:1mm}td a{color:inherit;text-decoration:none}.pt td{font-weight:700;color:#7a5c00;font-size:9.5pt;padding-top:3mm}
.an td{padding:2.2mm 1mm}.an td a{color:#7a5c00;text-decoration:underline}.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm}.g3 svg{display:block;width:100%;height:auto;border:.3mm solid #dde2e8;border-radius:2mm}.g3 u{display:block;height:8mm;border-bottom:.25mm solid #9aa5b1}
.rb{display:flex;align-items:center;justify-content:center;background:#fff}.em-photo{position:relative;overflow:hidden;max-width:none!important}.em-photo img{position:absolute;max-width:none}.em-photo svg{position:absolute;inset:0;width:100%;height:100%;border:0!important}.em-photo path{fill:none}.em-photo text{stroke:#000;stroke-opacity:.8;stroke-width:.22em;stroke-linejoin:round}.sq{aspect-ratio:1}.sq img{width:100%;height:100%;object-fit:cover;display:block}.cr{margin-top:4mm;padding-left:4mm;font-size:9pt;line-height:1.35;display:grid;gap:1mm}
.sc{margin-top:5mm}.nx{padding-left:5mm;display:grid;gap:2mm}.fine{font-size:8.5pt;color:#5a6673}
.cover{background:#141c26;color:#fff;padding:24mm 20mm}.lo{width:26mm;border-radius:50%}.cv{margin-top:34mm}.cv span{font-weight:700;color:#e0b100;font-size:13pt}.cv h1{font-size:62pt;line-height:1.02;margin:3mm 0 6mm}.cv p{font-size:17pt;line-height:1.35;max-width:130mm;color:#d5dbe2}
.cs{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin-top:16mm}.cs div{background:#fff;border-radius:2.5mm;overflow:hidden}.cs svg{display:block;width:100%;height:auto}.cb{margin-top:auto;font-size:12pt}.cb a{color:#e0b100}`;
writeFileSync(process.argv[2], `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Embryology, step by step – free guide by Mumen Anatomy</title><meta name="author" content="Mumen Uthman"><style>${css}</style></head><body>${body}</body></html>`);
console.log(no, 'pages');
