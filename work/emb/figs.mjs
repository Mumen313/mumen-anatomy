// Writes one HTML page per picture for the embryology videos: step pictures (real photo(s) + simple scheme side by side) and single schemes.
import fs from 'node:fs';
import '../../assets/embryo-scenes.js';
import { CHAPTERS } from '../../embryology/chapters.mjs';
import { FILES, viewsOf, kindOf } from '../../embryology/real.mjs';
import { emReal } from '../../src/templates.mjs';
const R = process.cwd(), OUT = 'work/emb/html'; fs.mkdirSync(OUT, { recursive: true });
const src = Object.fromEntries(Object.keys(FILES).map((k) => [k, `file://${R}/assets/embryology/${k}.webp`]));
const H = 720;
const css = `body{margin:0;background:#0f141b;font-family:'Source Sans 3',system-ui,sans-serif}#c{display:inline-flex;gap:34px;padding:16px 20px;align-items:flex-start}
.p{display:flex;flex-direction:column;gap:8px}.tag{color:#e0b100;font-weight:700;font-size:22px;letter-spacing:.12em;text-transform:uppercase}
.card{height:${H}px;background:#fff;border-radius:10px;overflow:hidden}.card svg.em-svg{height:${H}px;width:auto;display:block}
.em-photo{position:relative;overflow:hidden;width:100%!important;max-width:none!important;height:100%}.em-photo img{position:absolute;max-width:none;display:block}
.em-photo svg{position:absolute;inset:0;width:100%;height:100%}.em-photo path{fill:none}.em-photo text{stroke:#000;stroke-opacity:.8;stroke-width:.22em;stroke-linejoin:round}
.cr{color:#8b95a3;font-size:17px;max-width:var(--w)}`;
const page = (panes) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div id="c">${panes.join('')}</div></body></html>`;
const scheme = (id) => `<div class="p"><div class="tag">Simple scheme</div><div class="card">${globalThis.EMBRYO.svg(id)}</div></div>`;
const photo = (v) => { const f = FILES[v.k], [, , w, h] = v.crop || [0, 0, f.w, f.h], W = Math.round(H * w / h);
  return `<div class="p" style="--w:${W}px"><div class="tag">${kindOf(v.k)}</div><div class="card" style="width:${W}px">${emReal(v, src)}</div><div class="cr">${f.by[0]}, ${f.by[1]}, Wikimedia Commons</div></div>`; };
const list = {}, credits = {};
for (const c of CHAPTERS) {
  credits[c.slug] = new Set();
  c.steps.forEach(([id], i) => { const vs = viewsOf(c.slug, i); vs.forEach((v) => credits[c.slug].add(`${FILES[v.k].by[0]} (${FILES[v.k].by[1]})`));
    const k = `${c.slug}-s${i}`; fs.writeFileSync(`${OUT}/${k}.html`, page([...vs.map(photo), scheme(id)])); list[k] = { h: id }; });
  for (const [, h] of c.sections) for (const m of h.matchAll(/\{\{scene:(\w+)\|/g)) { const k = `sc-${m[1]}`; fs.writeFileSync(`${OUT}/${k}.html`, page([scheme(m[1])])); list[k] = {}; }
}
for (const id of Object.keys(globalThis.EMBRYO.S)) { fs.writeFileSync(`${OUT}/sc-${id}.html`, page([scheme(id)])); list[`sc-${id}`] = {}; }
fs.writeFileSync('work/emb/list.json', JSON.stringify(list));
fs.writeFileSync('work/emb/credits.json', JSON.stringify(Object.fromEntries(Object.entries(credits).map(([k, s]) => [k, [...s]]))));
console.log(Object.keys(list).length, 'pictures');
