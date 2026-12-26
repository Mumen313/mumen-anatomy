import { CHAPTERS } from '../../embryology/chapters.mjs';
import { REAL } from '../../embryology/real.mjs';
const [a, b] = process.argv.slice(2).map(Number);
const strip = (h) => h.replace(/\{\{scene:(\w+)\|([^}]*)\}\}/g, ' [SCENE $1: $2] ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
for (const c of CHAPTERS.slice(a, b)) {
  console.log(`\n## ${c.no} ${c.slug} — ${c.title}\nLEAD: ${c.lead}`);
  c.steps.forEach(([id, h, t], i) => console.log(`STEP${i} [${id}] real=${(REAL[c.slug] || [])[i] || '-'} :: ${h} :: ${t}`));
  for (const [t, h] of c.sections) console.log(`- ${t}: ${strip(h).slice(0, 900)}`);
  console.log('KEYS: ' + c.keys.join(' | '));
  console.log('ASK: ' + c.ask.map(([q, x]) => q + ' => ' + x).join(' || '));
}
