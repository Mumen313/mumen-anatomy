import { FIGS } from '../../cytology/figs.mjs';
import { CHAPTERS } from '../../cytology/index.mjs';
import fs from 'fs';
const SCH = JSON.parse(fs.readFileSync('cytology/schemes.json','utf8'));
const used = new Set(); for (const c of CHAPTERS) for (const [, h] of c.sections) for (const x of h.matchAll(/\{\{(fig|sch):([\w-]+)/g)) used.add(x[1]+':'+x[2]);
fs.mkdirSync('work/cyto/svg', {recursive:true});
const out = {};
for (const k of used) { const [t, id] = k.split(':');
  let s = t==='fig' ? FIGS[id] : `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif">${SCH[id].svg}</svg>`;
  if (!s) continue; const vb = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  out[k] = { w: +vb[1], h: +vb[2], pins: t==='sch' ? SCH[id].p : null, title: t==='sch'?SCH[id].t:'' };
  fs.writeFileSync(`work/cyto/svg/${t}-${id}.svg`, s); }
fs.writeFileSync('work/cyto/figs.json', JSON.stringify(out, null, 0));
console.log(Object.keys(out).length, Object.entries(out).map(([k,v])=>k+' '+v.w+'x'+v.h).join(', '));
