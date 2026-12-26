import { CHAPTERS } from '../../cytology/index.mjs';
import fs from 'fs';
const SCH = JSON.parse(fs.readFileSync('cytology/schemes.json','utf8'));
const strip = (h) => h.replace(/\{\{[^}]*\}\}/g,'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const n = +process.argv[2], m = +process.argv[3];
for (const c of CHAPTERS.slice(n, m)) {
  console.log(`\n## ${c.no} ${c.slug} — ${c.title}\nLEAD: ${c.lead}`);
  for (const [t, h] of c.sections) {
    const figs = [...h.matchAll(/\{\{(fig|sch):([\w-]+)\|([^}]*)\}\}/g)].map(x => `${x[1]}:${x[2]}`+(x[1]==='sch'&&SCH[x[2]]?' ['+SCH[x[2]].p.map(p=>p[2]).join('; ')+']':''));
    const txt = strip(h); const sents = txt.split(/(?<=\.)\s+/);
    console.log(`- ${t} ${figs.join(' ')}\n   ${sents.slice(0,4).join(' ').slice(0,600)}`);
  }
  console.log('KEYS: ' + c.keys.join(' | '));
  console.log('ASK: ' + c.ask.map(a => a[0] + ' => ' + a[1]).join(' || '));
}
