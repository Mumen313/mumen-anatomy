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


// Links (not images) to the matching BlueLink Anatomy labeled-image page (University of Michigan, © B. K. Alsup & G. M. Fox).
const BL = 'https://sites.google.com/a/umich.edu/bluelink/resources/bluelink/';
const BLP = {
  supback: ['Pectoral region & superficial back', 'labeled-pectoral-region-and-superficial-back-images'],
  deepback: ['Deep back & spinal cord', 'deep-back-and-spinal-cord'],
  postneck: ['Posterior neck', 'labeled-posterior-neck-images'],
  antneck: ['Anterior neck', 'labeled-anterior-neck-images'],
  root: ['Superior mediastinum & root of neck', 'superior-mediastinum-and-root-of-neck'],
  pharynx: ['Pharynx & larynx', 'labeled-pharynx-and-larynx-images'],
  face: ['Face', 'labeled-face-images'],
  mast: ['Mastication', 'labeled-mastication-images'],
  itf: ['Infratemporal fossa', 'labeled-infratemporal-fossa-images'],
  orbit: ['Orbit & cavernous sinus', 'labeled-orbit-and-cavernous-sinus-images'],
  parotid: ['Parotid gland & submandibular triangle', 'labeled-parotid-gland-and-submandibular-triangle-images'],
  oral: ['Oral cavity', 'labeled-oral-cavity-images'],
  ppf: ['Pterygopalatine fossa & palate', 'labeled-pterygopalatine-fossa-and-palate-images'],
  cranial: ['Cranial cavity, venous sinuses & brain', 'labeled-cranial-cavity-venous-sinuses-and-brain-images'],
  plexus: ['Brachial plexus', 'labeled-brachial-plexus-images'],
  shoulder: ['Shoulder', 'labeled-shoulder-images'],
  heart: ['Heart', 'heart'],
  lungs: ['Lungs & ventilation pathway', 'labeled-lungs-and-ventilation-pathways-images'],
  postmed: ['Posterior mediastinum', 'labeled-posterior-mediastinum'],
  inguinal: ['Inguinal region, peritoneum & intestines', 'labeled-abdominal-wall-peritoneum-and-intestines-images'],
  stomach: ['Stomach, liver & spleen', 'labeled-stomach-liver-and-spleen-images'],
  aorta: ['Duodenum, pancreas & abdominal aorta', 'labeled-duodenum-pancreas-and-abdominal-aorta-images'],
  kidney: ['Kidneys & urinary system', 'labeled-kidneys-and-urinary-system-images'],
  pelvis: ['Pelvic cavity', 'labeled-pelvic-cavity-images'],
  perineum: ['Perineum', 'labeled-perineum-images'],
  hip: ['Lumbar spine, hip & knee (gluteal region)', 'labeled-lumbar-spine-hip-and-knee-images'],
};
const BL_RULES = [
  [/orbit|ophthalm|oculomot|trochle|abducen|lacrimal|centralis retinae|supraorbital|cavernos|rectus (superior|inferior|medialis|lateralis)|obliquus (superior|inferior) bulbi|levator palpebrae|fissura orbitalis/, 'orbit'],
  [/masseter|temporalis\b|pterygoideus|buccinator? ?$/, 'mast'],
  [/maxillaris|meningea|alveolaris|mandibular|lingualis n|nervus lingualis|auriculotemporal|chorda|foramen ovale|foramen spinosum|plexus pterygoideus|infratemporal/, 'itf'],
  [/sphenopalatin|infraorbital|foramen rotundum|pterygopalatin|palatin/, 'ppf'],
  [/parotid|retromandibular|submandibular|digastric|stylohyoid|mylohyoid|stylomastoid|facialis (?!a)|nervus facialis/, 'parotid'],
  [/lingualis|hyoglossus|genioglossus|geniohyoid|hypoglossus|canalis nervi hypoglossi/, 'oral'],
  [/pharyn|larynx|laryng|constrictor|thyroidea superior/, 'pharynx'],
  [/foramen jugulare|meatus acusticus|lamina cribrosa|canalis opticus|sinus (sagittalis|transversus|sigmoideus|rectus)/, 'cranial'],
  [/occipitofrontalis|venter frontalis|venter occipitalis|galea|orbicularis|zygomaticus|risorius|depressor|levator (labii|anguli)|mentalis|nasalis|procerus|corrugator|platysma|facialis|angularis|temporalis superficialis|supratrochlear|auricular/, 'face'],
  [/ansae cervicalis|ansa cervicalis|thyrohyoideus|geniohyoideus r|occipitalis minor|auricularis magnus|transversus colli|supraclavicular|punctum nervosum/, 'antneck'],
  [/suboccipital|rectus capitis|obliquus capitis|semispinalis|splenius|vertebralis.*trigon|trigonum suboccipitale/, 'postneck'],
  [/subclavia|vertebralis|thyrocervical|costocervical|thoracica interna|scalen|phrenicus|brachiocephalic|vena cava superior|arcus aortae|ductus thoracicus|interscalen|antescalen|thyroidea inferior/, 'root'],
  [/plexus brachialis|truncus (superior|medius|inferior)$|fasciculus|radix|musculocutaneus|medianus|ulnaris|radialis|thoracodorsal|subscapularis superior|subscapularis inferior|pectoralis (lateralis|medialis)$|nervus thoracicus longus|dorsalis scapulae|suprascapularis|subclavius|cutaneus (brachii|antebrachii)|axillaris$|arteria axillaris|thoracoacromial|thoracica (superior|lateralis)|subscapularis$|^c[5-8]$|^t1$/, 'plexus'],
  [/deltoid|supraspinatus|infraspinatus|teres|circumflex|spatium axillare|nervus axillaris|arteria subscapularis|circumflexa scapulae/, 'shoulder'],
  [/trapezius|latissimus|rhomboid|levator scapulae|serratus posterior|trigonum auscultationis|trigonum lumbale|pectoralis|serratus anterior/, 'supback'],
  [/erector|iliocostalis|longissimus|spinalis|multifid|rotatores|interspinal|intertransvers|quadratus lumborum|thoracolumbal/, 'deepback'],
  [/azygos|hemiazygos|intercostal|subcostal|oesophag|esophag|aorta thoracica|truncus sympathicus|splanchnic|hiatus aorticus/, 'postmed'],
  [/cord|ventric|atri|coronar|pericard|valva/, 'heart'],
  [/pulmo|bronch|trachea|pleura/, 'lungs'],
  [/coeliac|celiac|splenica|lienalis|hepatica|gastrica|gastroomental|portae|caput medusae|hepar|gaster|lien/, 'stomach'],
  [/mesenterica|renalis sinistra|aorta abdominalis|duoden|pancrea|vena cava inferior|foramen venae cavae|diaphragma|hiatus/, 'aorta'],
  [/renal|ren\b|ureter|psoas|iliacus|plexus lumbalis|iliohypogastric|ilioinguinal|genitofemoral|cutaneus femoris lateralis|femoralis|obturatorius|testicular|ovarica|suprarenal/, 'kidney'],
  [/inguinal|epigastrica|circumflexa ilium|lacuna|rectus abdominis|obliquus (externus|internus) abdominis|transversus abdominis|linea alba|vagina musculi recti|cremaster/, 'inguinal'],
  [/glute|piriform|ischiadic|suprapiriform|infrapiriform|gemell|quadratus femoris|obturatorius internus|cutaneus femoris posterior/, 'hip'],
  [/pudend|perine|alcock/, 'perineum'],
  [/iliaca|uterina|vesical|obturatoria|rectalis|pelv/, 'pelvis'],
];
const BL_REGION = { Back: 'supback', Head: 'face', Neck: 'antneck', 'Upper limb': 'plexus', Thorax: 'postmed', Abdomen: 'aorta', Pelvis: 'pelvis' };
function bluelinkFor(it) {
  const a = it.a.toLowerCase();
  const hit = BL_RULES.find(([re]) => re.test(a));
  const k = hit ? hit[1] : BL_REGION[it.region];
  return k ? { t: BLP[k][0], u: BL + BLP[k][1] } : null;
}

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
  for (const it of list) { const b = bluelinkFor(it); if (b) it.bl = b; }
  const regions = REGION_ORDER.filter((r) => list.some((it) => it.region === r));
  return { regions, items: list, schemas };
}
