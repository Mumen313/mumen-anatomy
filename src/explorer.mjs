// 3D Body Explorer: packs the whole Z-Anatomy body (bones, muscles, joints/ligaments, fasciae/bursae)
// into one .bin per layer + an index with Latin names, info and clinical pearls.
// Sources: games/za-src (Z-Anatomy, CC BY-SA 4.0), games/muscles3d.json (o/i/n/f), games/facts.json,
// games/explorer/clinical.json (own clinical notes), games/za-src/TA2.csv (English → Latin).
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';

export const normKey = (s) =>
  String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\bmusculi\b/g, 'mm').replace(/\bmusculus\b/g, 'm').replace(/\bligamentum\b/g, 'lig').replace(/\bligamenta\b/g, 'ligg')
    .replace(/\bm\.\s*/g, 'm ').replace(/\bmm\.\s*/g, 'mm ').replace(/\blig\.\s*/g, 'lig ')
    .replace(/[^a-z0-9]+/g, ' ').trim();

const PARENT_RE = [
  /^(?:superficial|deep|long|short|lateral|medial|oblique|transverse|humeral|ulnar|radial|humero-ulnar|clavicular|sternocostal|abdominal|inferior|superior|anterior|posterior|acromial|scapular spinal|ascending|descending|straight|orbital|palpebral|external|ary-epiglottic|thyro-epiglottic|dorsal parts of|ventral parts of) (?:head|part|belly|parts) of (.+)$/i,
];
const FASCIA_RE = /fascia|septum|aponeurosis|retinacul|bursa|bursae|sheath|tract|fat pad|frenula|tarsus|trochlea|fibrous sheath|common tendinous ring|arch/i;
const TENDON_RE = /tendon|aponeurosis|linea alba|tract|inguinal ligament|ligament/i;
const KEEP_IN_MUSCLES = /^(Iliotibial tract|Calcaneal tendon|Epicranial aponeurosis|Linea alba|Inguinal ligament|Palmar aponeurosis|Plantar aponeurosis|Intermediate tendon of digastric muscle|Tendon of extensor digitorum longus|Common tendinous ring|Iliopectineal arch|Tendinous arch of levator ani)$/;

const LA_OVERRIDE = {
  'Abdominal part of pectoralis major muscle': 'Pars abdominalis musculi pectoralis majoris',
  'Adductor minimus': 'Musculus adductor minimus',
  'Opponens digiti minimi muscle of foot': 'Musculus opponens digiti minimi pedis',
  'Iliopectineal bursa': 'Bursa iliopectinea',
  'Coracobrachial bursa': 'Bursa musculi coracobrachialis',
  'Subcutaneous acromial bursa': 'Bursa subcutanea acromialis',
  'Subfacial prepatellar bursa': 'Bursa subfascialis prepatellaris',
  'Trochanteric bursa of gluteus medius muscle': 'Bursae trochantericae musculi glutei medii',
  'Tendon sheath of extensors carpi radialis': 'Vagina tendinum musculorum extensorum carpi radialium',
  'Cruciform part of fibrous sheath of digit of hand': 'Pars cruciformis vaginae fibrosae digitorum manus',
  'Medial head of triceps brachii': 'Caput mediale musculi tricipitis brachii',
  'Levatores breves costarum': 'Musculi levatores costarum breves',
  'Levatores longi costarum': 'Musculi levatores costarum longi',
  'External anal sphincter': 'Musculus sphincter ani externus',
  'Inferior pharyngeal constrictor': 'Musculus constrictor pharyngis inferior',
  'Middle pharyngeal constrictor': 'Musculus constrictor pharyngis medius',
  'Superior pharyngeal constrictor': 'Musculus constrictor pharyngis superior',
  'Tendon of extensor digitorum longus': 'Tendo musculi extensoris digitorum longi',
  'Subtendinous prepatellar bursa': 'Bursa subtendinea prepatellaris',
  'Posterior tibiotalar ligament': 'Pars tibiotalaris posterior ligamenti collateralis medialis',
  'Tibiocalcaneal ligament': 'Pars tibiocalcanea ligamenti collateralis medialis',
  'Tibionavicular ligament': 'Pars tibionavicularis ligamenti collateralis medialis',
  'Atlas (C1)': 'Atlas (Vertebra cervicalis I)',
  'Axis (C2)': 'Axis (Vertebra cervicalis II)',
  'Subcutaneous bursa of medial malleolus': 'Bursa subcutanea malleoli medialis',
};
function fixLatin(la, en, kind) {
  if (LA_OVERRIDE[en]) return LA_OVERRIDE[en];
  let t = la;
  t = t.replace(/thyreo/gi, (m) => (m[0] === 'T' ? 'Thyro' : 'thyro')).replace(/cricoarytendoideus/, 'cricoarytenoideus');
  t = t.replace(/\b(\w+) \1\b/g, '$1'); // "pedis pedis"
  t = t.replace(/^Bucinator$/, 'Musculus buccinator').replace(/metarcapi/, 'metacarpi').replace(/suprioris/, 'superioris').replace(/quatum/, 'quartum');
  t = t.replace(/^Ligamentum decussatum posterius$/, 'Ligamentum cruciatum posterius');
  t = t.replace(/Vertebra lumborum/, 'Vertebra lumbalis').replace(/Vertebra thoracis/, 'Vertebra thoracica');
  // ribs and costal cartilages
  const ORD = { first: 'I', second: 'II', third: 'III', fourth: 'IV', fifth: 'V', sixth: 'VI', seventh: 'VII', eighth: 'VIII', ninth: 'IX', tenth: 'X', eleventh: 'XI', twelfth: 'XII' };
  let m = en.match(/^(\w+) rib$/i);
  if (m && ORD[m[1].toLowerCase()]) t = `Costa ${ORD[m[1].toLowerCase()]}`;
  m = en.match(/^Costal cartilage of (\w+) rib$/i);
  if (m && ORD[m[1].toLowerCase()]) t = `Cartilago costalis ${ORD[m[1].toLowerCase()]}`;
  m = en.match(/^(First|Second|Third|Fourth|Fifth) (metacarpal|metatarsal) bone$/i);
  if (m) t = `Os ${m[2].toLowerCase() === 'metacarpal' ? 'metacarpi' : 'metatarsi'} ${ORD[m[1].toLowerCase()]}`;
  m = en.match(/^(Proximal|Middle|Distal) phalanx of (\w+) finger of (hand|foot)$/i);
  if (m) {
    const pos = { proximal: 'proximalis', middle: 'media', distal: 'distalis' }[m[1].toLowerCase()];
    t = `Phalanx ${pos} digiti ${ORD[m[2].toLowerCase()]} ${m[3].toLowerCase() === 'hand' ? 'manus' : 'pedis'}`;
  }
  // muscles: TA2 often drops "Musculus" and scrambles the word order – keep the English order if the words are the same
  if (kind === 'muscle') {
    const enW = en.replace(/ muscles?$/i, '').toLowerCase().split(/\s+/);
    const laW = t.toLowerCase().split(/\s+/);
    if (enW.length === laW.length && enW.every((w) => laW.includes(w)) && !/^musculus /i.test(t)) t = enW.join(' ');
    if (!/^(musculus|musculi|pars|partes|caput|venter|platysma|diaphragma|tendo|centrum)\b/i.test(t)) t = (/s$|i$/.test(t.split(' ')[0]) && /muscles$/i.test(en) ? 'Musculi ' : 'Musculus ') + t.toLowerCase();
  }
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const UNPAIRED_VESSEL = /(?<!epi)gastric|\bcolic|coronary|hepatic|portal|gastro-?epiploic|pulmonary|brachiocephalic|atrium|ventricle|ventricular|\bmarginal|lobe|lobar|lingular|segmental|testicular vein|suprarenal vein|renal vein|cardiac|interventricular|septal|caudate|cusp|leaflet/i;
const NOT_VESSEL = /lateral ventricle|third ventricle|fourth ventricle|interventricular foramen|aqueduct|choroid plexus/i;
function fixVesselTA(t) {
  if (!t) return t;
  t = t.replace(/^Carotis /, 'Arteria carotis ').replace(/thyreo/gi, 'thyro').replace(/maqna/, 'magna').replace(/musculoohrenica/, 'musculophrenica').replace(/mesenteries/, 'mesenterica').replace(/^Vena pudendalis/, 'Vena pudenda').replace(/^Nervus pudenda$/, 'Nervus pudendus').replace(/coeiiacus/, 'coeliacus').replace(/ renum /, ' renalis ').replace(/iugularis/g, 'jugularis').replace(/hemiazyga\b/, 'hemiazygos').replace(/latérales/, 'laterales');
  const w = t.split(' '); // TA2 sometimes repeats the name twice ("Arteria x y arteria x y")
  const i = w.findIndex((x, k) => k > 0 && x.toLowerCase() === w[0].toLowerCase());
  if (i > 0) t = w.slice(0, i).join(' ');
  if (/arteriae$/.test(t)) return null; // truncated entries
  return t;
}
function vesselRegion(en) {
  const e = en.toLowerCase();
  if (/cerebr|cerebell|choroid|communicating|basilar|pontine|callosomarginal|pericallosal|frontobasal|occipital artery|parietal|temporal|sulcus|angular gyrus|thalam|hypothalam|splenial|prefrontal|vermian|internal carotid|ophthalmic|insular|sphenoid part|precuneal|paracentral|intermediomedial|posteromedial|anterolateral central/.test(e)) return 'Head';
  if (/common carotid|vertebral|jugular|thyroid|cervical|subclavian|brachiocephalic|scapular/.test(e)) return 'Neck';
  if (/brachial|radial|ulnar|palmar|finger|axillary|cephalic|basilic|cubital|antebrachial|metacarpal|humeral|thoraco-?acromial|thoracodorsal|subscapular|interosseous|princeps|indicis|carpal|recurrent interosseous/.test(e)) return 'Upper limb';
  if (/femoral|popliteal|tibial|fibular|plantar|pedis|saphenous|genicular|tarsal|metatarsal|arcuate|perforating|of foot|calcaneal|digital artery of foot|dorsal digital/.test(e)) return 'Lower limb';
  if (/coronary|cardiac|atrium|ventricle|ventricular|interventricular|valve|cusp|leaflet|pulmonary|segmental (artery|vein)|lingular|lobar|bronchial|aorta|arch of aorta|vena cava|azygos|intercostal|thoracic|oesophag|esophag|pericardiac|musculophrenic|conus|marginal vein|septal/.test(e)) return 'Trunk › Thorax';
  if (/iliac|gluteal|pudendal|sacral|obturator|rectal|penis|vesical|testicular|uterine/.test(e)) return 'Trunk › Pelvis';
  return 'Trunk › Abdomen';
}

export async function buildExplorer(root, outDir, warn = () => {}) {
  const src = path.join(root, 'games', 'za-src');
  try { await access(path.join(src, 'catalog.json')); } catch { return null; }
  const cat = JSON.parse(await readFile(path.join(src, 'catalog.json'), 'utf8'));
  const readJ = async (f, d) => { try { return JSON.parse(await readFile(path.join(root, 'games', f), 'utf8')); } catch { return d; } };
  const m3d = await readJ('muscles3d.json', { regions: [] });
  const facts = await readJ('facts.json', {});
  const clin0 = await readJ('explorer/clinical.json', {});
  const organsJ = await readJ('explorer/organs.json', {});
  const clin = { ...clin0 };
  for (const [k, v] of Object.entries(organsJ)) if (!k.startsWith('_') && (v.a || v.k?.length || v.h || v.x)) clin[k] = { ...(v.a ? { a: v.a } : {}), ...(v.k?.length ? { k: v.k } : {}), ...(v.h ? { h: v.h } : {}), ...(v.x ? { x: v.x } : {}) };
  const extra = await readJ('explorer/muscles-extra.json', {});
  const nerveOwn = await readJ('explorer/nerves.json', {});
  // nerve knowledge from the games: Learn the Plexus (4 plexus files) + Cranial Nerve Metro
  const nerveInfo = new Map();
  const putN = (k, v) => { const nk = normKey(k).replace(/ (i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)$/, ''); if (nk && !nerveInfo.has(nk)) nerveInfo.set(nk, v); };
  for (const f of ['brachialis', 'cervicalis', 'lumbalis', 'sacralis']) {
    const pj = await readJ(`plexus/${f}.json`, { structures: [] });
    for (const st of pj.structures) {
      const v = { r: [st.rootText, st.origin && `from ${st.origin}`].filter(Boolean).join(' · '), c: st.course, m: (st.muscles || []).join(', '), s: st.skin, x: st.facts?.length ? st.facts.join(' · ') : null, k: st.clinical ? [].concat(st.clinical) : null };
      for (const n of [st.name, ...(st.answers || []), ...(st.en || [])]) putN(n, v);
    }
  }
  const cj = await readJ('cranial/nerves.json', { nerves: [], lines: [] });
  for (const nv of cj.nerves) {
    const lines = cj.lines.filter((l) => l.nerve === nv.n);
    const route = lines.map((l) => (lines.length > 1 ? `${l.key}: ` : '') + l.route.map((r) => r.label || (cj.interchanges?.find?.((i) => i.id === r.ic)?.name) || r.ic).filter(Boolean).join(' → ') + (l.end ? ` → ${l.end}` : '')).join(' | ');
    const v = { r: [nv.type, nv.nuclei && `Nuclei: ${nv.nuclei}`].filter(Boolean).join(' · '), c: route, m: [...(nv.muscles || []), ...(nv.glands || []).map((g) => g + ' (gland)')].join(', '), s: (nv.does || []).join(' · '), x: nv.test ? `Test: ${nv.test}` : null, k: [nv.lesion, ...(nv.clinical || [])].filter(Boolean), h: nv.hook };
    putN(nv.en, v); putN(nv.la, v);
    if (nv.n === 'VIII') { putN('Vestibular nerve', v); putN('Cochlear nerve', v); }
    for (const l of lines) {
      const name = { V1: 'Ophthalmic nerve', V2: 'Maxillary nerve', V3: 'Mandibular nerve' }[l.key];
      if (!name) continue;
      const lr = l.route.map((r) => r.label || (cj.interchanges?.find?.((i) => i.id === r.ic)?.name) || r.ic).filter(Boolean).join(' → ') + (l.end ? ` → ${l.end}` : '');
      const notes = l.route.map((r) => r.note).filter(Boolean).join(' ');
      putN(name, { ...v, c: lr + (notes ? ` (${notes})` : ''), s: l.end || v.s, m: l.key === 'V3' ? v.m : '' });
    }
  }
  const findNerve = (...names0) => {
    const names = names0.flatMap((n) => [n, n && n.replace(/ plexus brachialis$| of brachial plexus$/i, '')]).filter(Boolean);
    let own = null, auto = null;
    for (const n of names) {
      const k = normKey(n.replace(/ \((i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)\)$/i, ''));
      if (!own) { const hit = Object.entries(nerveOwn).find(([kk]) => !kk.startsWith('_') && (kk === n || normKey(kk) === k)); if (hit) own = hit[1]; }
      if (!auto && nerveInfo.has(k)) auto = nerveInfo.get(k);
    }
    if (!own && !auto) return null;
    return { ...(auto || {}), ...Object.fromEntries(Object.entries(own || {}).filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length))), k: [...[].concat(own?.k || []), ...[].concat(auto?.k || [])] };
  };

  // English → Latin from TA2
  const ta = new Map();
  for (const line of (await readFile(path.join(src, 'TA2.csv'), 'utf8')).split('\n').slice(1)) {
    const p = line.replace(/^﻿?"|"\r?$/g, '').split(';');
    if (p[1] && p[2] && !ta.has(p[1].toLowerCase())) ta.set(p[1].toLowerCase(), p[2].trim());
  }
  const taLookup = (en) => {
    const k = en.toLowerCase();
    return ta.get(k) || ta.get(k + ' muscle') || ta.get(k.replace(/ muscles?$/, '')) || ta.get(k.replace(/ bone$/, '')) || null;
  };

  const sysOf = (m) => m.colls.filter((p) => p.length === 1).map((p) => p[0])[0] || '';
  const baseOf = (n) => n.replace(/\.(l|r)$/, '').replace(/^\((.*)\)$/, '$1').trim();
  const sideOf = (n) => (/\.l$/.test(n) ? 'l' : /\.r$/.test(n) ? 'r' : '');
  const regionOf = (m) => {
    const hits = m.colls.filter((p) => p[1] === 'Regions of human body' && p[2] === 'Main divisions').map((p) => p.slice(3).join(' › '));
    const pick = hits.find((h) => /›/.test(h)) || hits[0] || '';
    const r = pick.replace(/^(Left|Right) /, '');
    return r ? r.charAt(0).toUpperCase() + r.slice(1) : '';
  };

  // muscles of the 3D game: part name → curated muscle
  const gameMuscle = new Map();
  for (const r of m3d.regions) for (const mu of r.muscles) for (const part of mu.parts) if (!gameMuscle.has(part)) gameMuscle.set(part, { ...mu, region: r.slug });

  // ---------- structures ----------
  const structs = []; const byKey = new Map();
  const addStruct = (o) => { const i = structs.length; structs.push(o); byKey.set(o.key, i); return i; };
  const layers = { bones: [], muscles: [], joints: [], fascia: [], arteries: [], veins: [], nerves: [], brain: [], organs: [], lymph: [] };
  for (const m of cat.meshes) {
    const sys = sysOf(m);
    if (sys.startsWith('2:')) continue; // origin/insertion paint – not part of the explorer
    const en = baseOf(m.name);
    let kind, layer;
    if (sys.startsWith('1:')) { kind = /cartilage/i.test(en) ? 'cartilage' : /incisor|canine|molar|premolar/i.test(en) ? 'tooth' : 'bone'; layer = 'bones'; }
    else if (sys.startsWith('3:')) { kind = /disc|meniscus|labrum|nucleus pulposus|symphysis/i.test(en) ? 'disc' : /capsule/i.test(en) ? 'capsule' : 'ligament'; layer = 'joints'; }
    else {
      if (KEEP_IN_MUSCLES.test(en)) { kind = 'tendon'; layer = 'muscles'; }
      else if (FASCIA_RE.test(en)) { kind = /bursa/i.test(en) ? 'bursa' : /sheath/i.test(en) ? 'sheath' : 'fascia'; layer = 'fascia'; }
      else { kind = TENDON_RE.test(en) ? 'tendon' : 'muscle'; layer = 'muscles'; }
    }
    let si = byKey.get(en);
    if (si === undefined) {
      const gm = gameMuscle.get(en);
      let la = taLookup(en);
      la = la || LA_OVERRIDE[en] ? fixLatin(la || '', en, kind) : en;
      // parent muscle (for parts/heads/bellies)
      let parent = null;
      if (gm && gm.parts.length > 1) parent = { la: gm.la, en: gm.en };
      else if (!gm) for (const re of PARENT_RE) { const mm = en.match(re); if (mm) { const pen = mm[1].replace(/ muscle$/i, ''); const pla = taLookup(pen) || taLookup(mm[1]); parent = { la: pla ? fixLatin(pla, pen, kind) : pen, en: pen.charAt(0).toUpperCase() + pen.slice(1) }; } }
      if (gm && gm.parts.length === 1) la = gm.la;
      si = addStruct({ key: en, en, la, kind, layer, region: regionOf(m), parent, game: gm ? { la: gm.la, region: gm.region, info: gm.info } : null, meshes: [] });
    }
    const st = structs[si];
    layers[layer].push({ m, si, side: sideOf(m.name) });
  }

  // ---------- blood vessels, heart, nerves, brain (Z-Anatomy Startup.blend, exported by games/tools/za_blend_export.py) ----------
  const vsrc = path.join(root, 'games', 'za2-src');
  let vcat = null;
  try { vcat = JSON.parse(await readFile(path.join(vsrc, 'catalog.json'), 'utf8')); } catch {}
  const vla = await readJ('explorer/vessels-latin.json', {});
  const vlaN = new Map(Object.entries(vla).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [k.toLowerCase(), v]));
  // nerves missing in Z-Anatomy, modelled as tubes along its landmarks (games/tools/nerves_extra.py → games/za-extra)
  const xsrc = path.join(root, 'games', 'za-extra');
  try { const xc = JSON.parse(await readFile(path.join(xsrc, 'catalog.json'), 'utf8')); if (vcat) for (const m of xc.meshes) vcat.meshes.push({ ...m, dir: xsrc }); } catch {}
  if (vcat) for (const m of vcat.meshes) {
    const sub = m.colls.filter((p) => p[0] === 'Bonus collection' && p[1] !== 'Regions of human body').map((p) => p.slice(1).join(' > ')).join(' | ');
    const top = (m.colls.find((p) => /^\d:/.test(p[0])) || [''])[0];
    const en0 = baseOf(m.name).replace(/\s*\(\/\/.*$|[*.']+$/g, '').trim();
    if (!/[a-z]{3}/i.test(en0) || /\?/.test(en0) || /_/.test(en0)) continue;
    if (NOT_VESSEL.test(en0) && top.startsWith('5')) continue;
    let kind, layer;
    if (top.startsWith('5')) {
      if (/> Heart/.test(sub)) kind = 'heart';
      else if (/veins|Cardiac veins/i.test(sub) && !/arteries/i.test(sub)) kind = 'vein';
      else if (/arter|Aorta|carotid|Subclavian/i.test(sub)) kind = 'artery';
      else kind = /\bveins?\b|venous|sinus|\bvenae?\b/i.test(en0) ? 'vein' : 'artery';
      layer = kind === 'vein' ? 'veins' : 'arteries';
    } else {
      if (/Peripheral nervous system/.test(sub) || (m.type === 'curve' && !/Central nervous|Sense organs/.test(sub))) { kind = 'nerve'; layer = 'nerves'; }
      else { kind = /Sense organs/.test(sub) ? 'sense' : /Meninges/.test(sub) ? 'meninges' : 'cns'; layer = 'brain'; }
    }
    const en = en0.charAt(0).toUpperCase() + en0.slice(1);
    let la = vlaN.get(en.toLowerCase()) || fixVesselTA(taLookup(en)) || null;
    if (la) la = la.charAt(0).toUpperCase() + la.slice(1);
    const vkey = 'z:' + (la ? la.replace(/ \(.*\)$/, '') : en);
    let si = byKey.get(vkey);
    if (si === undefined) si = addStruct({ key: vkey, en, la: la || en, noLatin: !la, kind, layer, region: m.region || regionOf(m) || vesselRegion(en), parent: kind === 'heart' ? { la: 'Cor', en: 'Heart' } : null, sys: kind === 'heart' ? 'Heart' : undefined, game: null, meshes: [] });
    layers[layer].push({ m, si, side: sideOf(m.name), dir: m.dir || vsrc });
  }

  // ---------- inner organs + lymph nodes (Z-Anatomy "8: Visceral systems" + "6: Lymphoid organs") ----------
  const osrc = path.join(root, 'games', 'za3-src');
  let ocat = null;
  try { ocat = JSON.parse(await readFile(path.join(osrc, 'catalog.json'), 'utf8')); } catch {}
  const ORGAN_GROUPS = [
    [/segment of liver/i, 'Segmenta hepatis', 'Liver segments (Couinaud)'],
    [/lobe of right lung/i, 'Pulmo dexter', 'Right lung'], [/lobe of left lung/i, 'Pulmo sinister', 'Left lung'],
    [/bronch|^Trachea$/i, 'Arbor bronchialis', 'Bronchial tree'],
    [/colon$|^Vermiform appendix$|taenia$|^Mesocolon$|^Meso-appendix$/i, 'Intestinum crassum', 'Large intestine'],
    [/^(Duodenum|Jejunum)$/i, 'Intestinum tenue', 'Small intestine'],
    [/pharynx$/i, 'Pharynx', 'Pharynx'], [/penis/i, 'Penis', 'Penis'], [/hypophysis$/i, 'Hypophysis', 'Pituitary gland'],
    [/lobe of thymus/i, 'Thymus', 'Thymus'], [/^(Kidney|Renal pelvis)$/i, 'Ren', 'Kidney'],
  ];
  if (ocat) for (const m of ocat.meshes) {
    const sub = m.colls.filter((p) => p[0] === 'Bonus collection' && p[1] === 'Visceral systems').map((p) => p[2] || '').join('|');
    const en0 = baseOf(m.name).replace(/^\((.*)\)$/, '$1').trim();
    if (!/[a-z]{3}/i.test(en0)) continue;
    const en = en0.charAt(0).toUpperCase() + en0.slice(1);
    let kind, layer = 'organs', sys;
    if (/\bnodes?\b/i.test(en)) { kind = 'node'; layer = 'lymph'; sys = 'Lymph nodes'; }
    else if (/omentum|mesocolon|meso-appendix|taenia/i.test(en)) { kind = 'peritoneum'; sys = 'Digestive system'; }
    else if (/Digestive/.test(sub)) { sys = 'Digestive system'; kind = /liver/i.test(en) ? 'liver' : /gallbladder|bile duct/i.test(en) ? 'bile' : /pancrea/i.test(en) ? 'pancreas' : /gland|duct/i.test(en) ? 'gland' : 'gut'; }
    else if (/Respiratory/.test(sub)) { sys = 'Respiratory system'; kind = /lobe of/i.test(en) ? 'lung' : 'airway'; }
    else if (/Urinary/.test(sub)) { sys = 'Urinary system'; kind = /^Kidney$/i.test(en) ? 'kidney' : 'urinary'; }
    else if (/Genital/.test(sub)) { sys = 'Genital system'; kind = 'genital'; }
    else if (/Endocrine/.test(sub)) { sys = 'Endocrine glands'; kind = 'endocrine'; }
    else { sys = 'Lymphoid organs'; kind = /spleen/i.test(en) ? 'spleen' : 'lymphoid'; }
    const oj = organsJ[en] || {};
    let la = oj.la || taLookup(en) || taLookup(en.replace(/ \(.*\)$/, '')) || null;
    if (la) la = la.charAt(0).toUpperCase() + la.slice(1);
    const okey = 'o:' + en;
    let si = byKey.get(okey);
    if (si === undefined) {
      const gr = ORGAN_GROUPS.find(([re]) => re.test(en));
      si = addStruct({ key: okey, en, la: la || en, noLatin: !la, kind, layer, region: regionOf(m), parent: gr ? { la: gr[1], en: gr[2] } : null, sys, game: null, meshes: [] });
    }
    layers[layer].push({ m, si, side: sideOf(m.name), dir: osrc });
  }

  // parent groups (whole muscle) so "Musculus deltoideus" selects all three parts
  const groups = new Map();
  for (const [i, s] of structs.entries()) if (s.parent) {
    const k = s.parent.la;
    if (!groups.has(k)) groups.set(k, { la: s.parent.la, en: s.parent.en, kids: [], game: s.game });
    const gg = groups.get(k); gg.kids.push(i); if (!gg.game && s.game) gg.game = s.game;
  }

  for (const [k, g] of [...groups]) if (g.kids.length < 2) { for (const i of g.kids) { structs[i].parent = null; structs[i].game = g.game ? { la: g.game.la, region: g.game.region, info: g.game.info } : structs[i].game; } groups.delete(k); }

  // ---------- info ----------
  const clinKeys = new Map(Object.entries(clin).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [normKey(k), { v, k, used: false }]));
  const factsN = new Map(Object.entries(facts).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [normKey(k), v]));
  const sideless = (n) => [n, n && n.replace(/^(Left|Right) /, ''), n && n.replace(/ \(.*\)$/, ''), n && n.replace(/ (sinistra|dextra|sinister|dexter|sinistrum|dextrum)$/, '')];
  const findClin = (...names0) => { const names = names0.flatMap(sideless); for (const n of names) { const h = n && clinKeys.get(normKey(n)); if (h) { h.used = true; return h.v; } } return null; };
  const extraN = new Map(Object.entries(extra).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [normKey(k), { v, k, used: false }]));
  const findExtra = (...names) => { for (const n of names) { const h = n && extraN.get(normKey(n)); if (h) { h.used = true; return h.v; } } return null; };
  const findFact = (...names) => { for (const n of names) { const h = n && factsN.get(normKey(n)); if (h) return h; } return null; };
  const infoFor = (o) => {
    const c = findClin(o.la, o.en, o.game?.la);
    const f = findFact(o.la, o.game?.la);
    const g = o.game?.info || findExtra(o.la, o.en) || null;
    const out = {};
    if (g) for (const [from, to] of [['o', 'o'], ['i', 'i'], ['n', 'n'], ['f', 'f'], ['a', 'ar'], ['v', 've']]) if (g[from]) out[to] = g[from];
    if (c?.a) out.a = c.a;
    else if (f?.c && !g) out.a = f.c;
    if (!out.f && f?.f) out.f = f.f;
    const k = c?.k?.length ? c.k : g?.k?.length ? g.k : f?.k ? [f.k] : []; // own notes win; otherwise the learning-card clinic line
    if (k.length) out.k = k;
    if (c?.h) out.h = c.h;
    if (o.kind === 'nerve') {
      const nv = findNerve(o.en, o.la);
      if (nv) {
        for (const [f, t] of [['r', 'nr'], ['c', 'nc'], ['m', 'nm'], ['s', 'ns']]) if (nv[f]) out[t] = nv[f];
        if (out.nc) delete out.a; // the structured rows replace the short summary
        if (nv.x && !out.x) out.nx = nv.x;
        const kk = [].concat(nv.k || []).filter(Boolean);
        if (kk.length) { const own = [].concat(c?.k || []); out.k = [...own, ...kk.filter((x) => !own.includes(x))]; }
        if (out.nm || out.ns) delete out.f;
        if (nv.h && !out.h) out.h = nv.h;
      }
    }
    if (c?.x) out.x = c.x; // extra rows e.g. blood supply
    return Object.keys(out).length ? out : null;
  };

  const out = { structs: [], groups: [] };
  for (const s of structs) {
    const pin = s.parent ? null : infoFor(s);
    const part = s.parent ? infoFor({ la: s.la, en: s.en }) : null;
    out.structs.push({ ...(s.noLatin ? { nl: 1 } : {}), ...(s.sys ? { sys: s.sys } : {}), la: s.la, en: s.en, kind: s.kind, layer: s.layer, region: s.region, g: s.parent ? [...groups.keys()].indexOf(s.parent.la) : -1, info: pin || part || null, game: s.game && !s.parent ? s.game.region : null });
  }
  for (const g of groups.values()) out.groups.push({ la: g.la, en: g.en, kids: g.kids, info: infoFor({ la: g.la, en: g.en, game: g.game }), game: g.game?.region || null });
  // ---------- Clip Words names → 3D model (games/explorer/clip-links.json) ----------
  // every Latin name of the Clip Words game must be findable: as itself, as its parts, on its host organ, or (not drawn) by its neighbours
  {
    const CL = (await readJ('explorer/clip-links.json', {})).links || {};
    const cw = await readJ('clipwords/words.json', { regions: [] });
    const enOf = {};
    const KINDG = (t) => /arter/i.test(t) ? 'artery' : /vein|portal/i.test(t) ? 'vein' : /nerv/i.test(t) ? 'nerve' : /muscle/i.test(t) ? 'muscle' : /triangle|space/i.test(t) ? 'space' : /peritoneum/i.test(t) ? 'peritoneum' : 'organ';
    const REG = { head: 'Head', neck: 'Neck', back: 'Back', thorax: 'Trunk › Thorax', abdomen: 'Trunk › Abdomen', pelvis: 'Trunk › Pelvis', girdle: 'Shoulder & axilla' };
    for (const r of cw.regions) for (const g of r.groups) for (const w of g.w) enOf[w.la] = { en: w.en, alt: w.alt || [], kind: /vessel/i.test(g.t) ? null : KINDG(g.t), region: REG[r.id] };
    const asInfo = (v) => ({ ...(v.a ? { a: v.a } : {}), ...(v.f ? { f: v.f } : {}), ...(v.k ? { k: [v.k] } : {}) });
    const idxByLa = new Map(out.structs.map((s, i) => [s.la, i]));
    for (const [key, v] of Object.entries(CL)) {
      if (key.startsWith('@')) {
        const i = idxByLa.get(key.slice(1));
        if (i === undefined) { warn(`explorer: clip info "${key}" matches no structure`); continue; }
        if (!out.structs[i].info) out.structs[i].info = asInfo(v);
        continue;
      }
      const res = (v.to || []).map((p) => new RegExp(p, 'i'));
      const kids = out.structs.map((st, i) => [st, i]).filter(([st]) => st.layer !== 'lymph' && res.some((re) => re.test(st.la))).map(([, i]) => i);
      if (!kids.length) { warn(`explorer: clip link "${key}" matches no structure`); continue; }
      if (v.m === 'self') for (const i of kids) if (!out.structs[i].info) out.structs[i].info = asInfo(v);
      out.virt = out.virt || [];
      out.virt.push({ la: key, en: enOf[key]?.en || key, alt: enOf[key]?.alt || [], kids, m: v.m, info: asInfo(v), ...(enOf[key]?.kind ? { kind: enOf[key].kind } : {}), ...(enOf[key]?.region ? { region: enOf[key].region } : {}) });
    }
  }
  for (const { k, used } of extraN.values()) if (!used) warn(`explorer: muscles-extra entry "${k}" matches no structure`);
  for (const { k, used } of clinKeys.values()) if (!used) warn(`explorer: clinical note "${k}" matches no structure`);
  // ---------- binaries ----------
  await mkdir(path.join(outDir, 'explore', 'data'), { recursive: true });
  const L = [];
  for (const [name, list] of Object.entries(layers)) {
    const parts = [], meshes = []; let off = 0;
    for (const { m, si, side, dir } of list) {
      const buf = await readFile(path.join(dir || src, 'm', m.id + '.bin'));
      const pad = (4 - (buf.length % 4)) % 4;
      meshes.push([off, si, side === 'l' ? 1 : side === 'r' ? 2 : 0]);
      parts.push(buf, Buffer.alloc(pad)); off += buf.length + pad;
    }
    await writeFile(path.join(outDir, 'explore', 'data', `${name}.bin`), Buffer.concat(parts));
    L.push({ name, bytes: off, meshes });
  }
  const index = { gbox: cat.bbox, layers: L, ...out };
  const indexJson = JSON.stringify(index);
  await writeFile(path.join(outDir, 'explore', 'data', 'index.json'), indexJson);
  const ver = (await import('node:crypto')).createHash('sha1').update(indexJson).update(String(L.map((l) => l.bytes))).update(await readFile(path.join(root, 'assets', 'explorer.js'))).digest('hex').slice(0, 10);
  const withClin = out.structs.filter((s) => s.info?.k).length + out.groups.filter((g) => g.info?.k).length;
  return { ver, structures: out.structs.length, groups: out.groups.length, withClin, bytes: L.reduce((n, l) => n + l.bytes, 0), layers: L.map((l) => ({ name: l.name, bytes: l.bytes, n: l.meshes.length })) };
}
