// Clip Test Coach – merges every source of "what can be clipped" into one list of structures, each with several views:
// atlas plates (Sobotta, pins.json), real cadaver photos (Bassett, cadaver.json), plexus schematics (games/plexus/*.json)
// and text questions for spaces, triangles and foramina (games/cliptest/spaces.json).
import { readFile } from 'node:fs/promises';
import path from 'node:path';

// same order as the MU Varna seminar plan: back → head → neck → axilla → thorax → abdomen → pelvis
const REGION_ORDER = ['Back', 'Head', 'Neck', 'Upper limb', 'Thorax', 'Abdomen', 'Pelvis'];
const PLEXUS_REGION = { brachialis: 'Upper limb', cervicalis: 'Neck', lumbalis: 'Abdomen', sacralis: 'Pelvis' };
const CAT_ORDER = ['muscles', 'nerves', 'arteries', 'veins', 'vessels', 'spaces', 'other'];

// same idea as the games' answer check: N./Nervus, M./Musculus … count as equal
const ABBR = [
  [/\b(nervus|nervi|nn|n)\b/g, 'n'], [/\b(musculus|musculi|mm|m)\b/g, 'm'], [/\b(arteria|arteriae|aa|a)\b/g, 'a'], [/\b(vena|venae|vv|v)\b/g, 'v'],
  [/\b(ramus|rami|rr|r)\b/g, 'r'], [/\b(fasciculus|fasc)\b/g, 'fasc'], [/\b(truncus|tr)\b/g, 'tr'], [/\b(ligamentum|lig)\b/g, 'lig'],
];
export function canon(s) {
  let t = String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[–—\-_.,()'"’]/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [re, to] of ABBR) t = t.replace(re, to);
  return t.replace(/\s+/g, ' ').trim();
}
const catOf = (answer, plateCat) => {
  const a = answer.toLowerCase();
  if (/^(nervus|nervi|plexus|truncus (superior|medius|inferior|sympathicus)|ansa|radix|fasciculus|ramus|ganglion|chorda)/.test(a)) return 'nerves';
  if (/^(arteria|arteriae|arcus aortae|aorta|truncus (brachiocephalicus|coeliacus|thyrocervicalis|costocervicalis))/.test(a)) return 'arteries';
  if (/^(vena|venae|sinus)/.test(a)) return 'veins';
  if (/^(musculus|musculi|venter|caput|platysma|diaphragma|galea|crus)/.test(a)) return 'muscles';
  return plateCat && CAT_ORDER.includes(plateCat) ? plateCat : 'other';
};

export async function buildClipTest(root, warn = () => {}) {
  const rj = async (...p) => JSON.parse(await readFile(path.join(root, ...p), 'utf8'));
  const hy = ((await rj('games', 'high-yield.json').catch(() => ({}))).structures || []).map((h) => h.toLowerCase());
  const facts = await rj('games', 'facts.json').catch(() => ({}));
  const items = new Map();
  const get = (answer, region, cat, extra = {}) => {
    const k = canon(answer);
    if (!items.has(k)) items.set(k, { k, a: answer, also: [], en: '', hy: hy.some((h) => answer.toLowerCase().includes(h)), region, cat, fact: facts[answer] || null, views: [], ...extra });
    return items.get(k);
  };
  const addPins = (plates, dir, cad) => {
    for (const p of plates) for (const q of p.pins || []) {
      const it = get(q.answer, p.region, catOf(q.answer, p.category));
      it.also = [...new Set([...it.also, ...(q.also || [])])];
      if (!it.en && q.english) it.en = q.english;
      if (!it.note && q.note) it.note = q.note;
      it.views.push({ t: 'img', src: `games/${dir}/${p.image}`, x: q.x, y: q.y, cap: p.title, cred: p.credit, cad: !!cad });
    }
  };
  addPins((await rj('games', 'pins.json')).plates || [], 'plates', false);
  try { addPins((await rj('games', 'cadaver.json')).plates || [], 'cadaver', true); } catch {}

  // plexus schematics
  const schemas = {};
  for (const slug of Object.keys(PLEXUS_REGION)) {
    let P;
    try { P = await rj('games', 'plexus', `${slug}.json`); } catch { continue; }
    const colors = Object.fromEntries(Object.entries(P.levels).map(([k, v]) => [k, v.color]));
    schemas[slug] = {
      title: P.title, viewBox: P.viewBox,
      s: P.structures.filter((s) => s.d).map((s) => ({ id: s.id, d: s.d, c: s.circle || null, w: s.width || null, lv: s.level, col: colors[s.level === 'ramus' ? s.of : s.level] || '#7d8b99' })),
      bands: (P.landmarks || []).filter((l) => l.type === 'band').map((l) => ({ x: l.x, y: l.y, w: l.w, h: l.h })),
    };
    for (const s of P.structures) {
      if (s.nolabel || s.noquiz || s.level === 'divisio' || /^rr-musculares/.test(s.id)) continue;
      const answer = s.answers[0];
      const it = get(answer, PLEXUS_REGION[slug], 'nerves');
      it.also = [...new Set([...it.also, ...s.answers.slice(1)])];
      if (!it.en && s.en) it.en = s.en[0];
      if (!it.fact) it.fact = { c: [s.origin && `From ${s.origin}`, s.rootText && `roots ${s.rootText}`].filter(Boolean).join(', ') + (s.course ? `. ${s.course}` : ''), f: s.muscles && s.muscles.length ? `Supplies ${s.muscles.slice(0, 5).join(', ')}${s.muscles.length > 5 ? ' …' : ''}.` : s.skin ? `Skin: ${s.skin}.` : '', k: s.clinical || '' };
      if (/^(plexus|truncus superior|truncus inferior)/.test(answer.toLowerCase()) || hy.some((h) => answer.toLowerCase().includes(h))) it.hy = true;
      it.views.push({ t: 'schema', p: slug, id: s.id, cap: `${P.title} – schematic` });
    }
  }
  // spaces, triangles, openings
  for (const f of ['spaces.json', 'seminar.json']) try {
    for (const q of (await rj('games', 'cliptest', f)).items) {
      const it = get(q.answer, q.region, 'spaces');
      it.also = [...new Set([...it.also, ...(q.also || [])])];
      if (!it.fact) it.fact = { c: q.c || '', f: '', k: '' };
      it.views.push({ t: 'clue', q: q.clue });
    }
  } catch (e) { warn(`cliptest ${f}: ` + e.message); }

  const list = [...items.values()].filter((it) => it.views.length);
  // order: region → most asked first → muscles, nerves, arteries, veins, … → name
  list.sort((a, b) => (REGION_ORDER.indexOf(a.region) - REGION_ORDER.indexOf(b.region)) || (b.hy - a.hy) || (CAT_ORDER.indexOf(a.cat) - CAT_ORDER.indexOf(b.cat)) || a.a.localeCompare(b.a));
  const regions = REGION_ORDER.filter((r) => list.some((it) => it.region === r));
  return { regions, items: list, schemas };
}
