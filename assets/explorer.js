// Mumen Anatomy – 3D Body Explorer. Model: Z-Anatomy (CC BY-SA 4.0), based on BodyParts3D.
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';

const root = document.getElementById('bx');
const BASE = root.dataset.base;
const VER = root.dataset.v || String(Date.now()); // cache-buster: new build = new data files
const $ = (s) => root.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- names & search ----------
const ABBR = [[/\bmusculi\b/g, 'mm'], [/\bmusculus\b/g, 'm'], [/\bligamenta\b/g, 'ligg'], [/\bligamentum\b/g, 'lig'], [/\bnervi\b/g, 'nn'], [/\bnervus\b/g, 'n'], [/\barteriae\b/g, 'aa'], [/\barteria\b/g, 'a'], [/\bvenae\b/g, 'vv'], [/\bvena\b/g, 'v'], [/\brami\b/g, 'rr'], [/\bramus\b/g, 'r'], [/\bglandula\b/g, 'gl']];
function norm(s) {
  let t = String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  t = t.replace(/[–—-]/g, ' ').replace(/[^a-z0-9\s.]/g, ' ');
  for (const [re, r] of ABBR) t = t.replace(re, r);
  return t.replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
}
const bare = (s) => norm(s).replace(/^(m|mm|lig|ligg|os|ossa)\s+/, '');
function lev(a, b, max = 3) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); best = Math.min(best, cur[j]); }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
const short = (la) => la.replace(/^Musculus /, 'M. ').replace(/^Musculi /, 'Mm. ').replace(/^Ligamentum /, 'Lig. ').replace(/^Ligamenta /, 'Ligg. ');
const KIND = { bone: 'Bone', cartilage: 'Cartilage', tooth: 'Tooth', muscle: 'Muscle', tendon: 'Tendon / aponeurosis', ligament: 'Ligament', capsule: 'Joint capsule', disc: 'Disc / meniscus / labrum', fascia: 'Fascia', bursa: 'Bursa', sheath: 'Tendon sheath', artery: 'Artery', vein: 'Vein', heart: 'Heart', nerve: 'Nerve', cns: 'Brain / spinal cord', sense: 'Sense organ', meninges: 'Meninges', space: 'Space / triangle', organ: 'Organ / structure', gut: 'Digestive organ', liver: 'Liver', bile: 'Bile system', pancreas: 'Pancreas', gland: 'Gland / duct', peritoneum: 'Peritoneum', lung: 'Lung', airway: 'Airway', kidney: 'Kidney', urinary: 'Urinary tract', genital: 'Genital organ', endocrine: 'Endocrine gland', spleen: 'Spleen', lymphoid: 'Lymphoid organ', node: 'Lymph node' };
const LAYER_OF_KIND = { bone: 'bones', cartilage: 'bones', tooth: 'bones', muscle: 'muscles', tendon: 'muscles', ligament: 'joints', capsule: 'joints', disc: 'joints', fascia: 'fascia', bursa: 'fascia', sheath: 'fascia', artery: 'arteries', heart: 'arteries', vein: 'veins', nerve: 'nerves', cns: 'brain', sense: 'brain', meninges: 'brain', gut: 'organs', liver: 'organs', bile: 'organs', pancreas: 'organs', gland: 'organs', peritoneum: 'organs', lung: 'organs', airway: 'organs', kidney: 'organs', urinary: 'organs', genital: 'organs', endocrine: 'organs', spleen: 'organs', lymphoid: 'organs', node: 'lymph' };

// ---------- three.js ----------
const canvas = $('#bxCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 50);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.screenSpacePanning = true; controls.minDistance = 0.05; controls.maxDistance = 8;
scene.add(new THREE.HemisphereLight(0xffffff, 0x3a2a24, 1.5));
const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(1, 1.4, 2); camera.add(key);
const fill = new THREE.DirectionalLight(0xffeedd, 0.55); fill.position.set(-2, -1, -1); camera.add(fill); scene.add(camera);

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const MAT = {
  bone: std(0xe9dfc9, { roughness: 0.75 }), cartilage: std(0xc9dbe6, { roughness: 0.5 }), tooth: std(0xf6f2e6, { roughness: 0.35 }),
  muscle: std(0xa8473f, { roughness: 0.55 }), tendon: std(0xe6dccb, { roughness: 0.45 }),
  ligament: std(0xcfd9e3, { roughness: 0.45 }), capsule: std(0xbdd0e0, { transparent: true, opacity: 0.55, depthWrite: false }), disc: std(0x8fb3cf),
  fascia: std(0xeeeeee, { transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }), bursa: std(0x7fb6e0, { transparent: true, opacity: 0.7 }), sheath: std(0x9fc7e6, { transparent: true, opacity: 0.6 }),
  artery: std(0xd8332c, { roughness: 0.4 }), vein: std(0x3d6fd6, { roughness: 0.45 }), heart: std(0xb23a3a, { transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.5 }),
  nerve: std(0xf0d24a, { roughness: 0.45 }), cns: std(0xe7c9b8, { roughness: 0.7 }), sense: std(0xd9e4ee, { roughness: 0.4 }), meninges: std(0xc9b6a6, { transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide }),
  gut: std(0xd9927e, { roughness: 0.5 }), liver: std(0x8a3324, { roughness: 0.45 }), bile: std(0x5e9e4c, { roughness: 0.4 }), pancreas: std(0xe3bb83, { roughness: 0.6 }), gland: std(0xe6b98f, { roughness: 0.6 }),
  peritoneum: std(0xf0d9a0, { transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }),
  lung: std(0xeba3a5, { transparent: true, opacity: 0.6, depthWrite: false, roughness: 0.7 }), airway: std(0xe8e1cf, { roughness: 0.45 }),
  kidney: std(0x8f3b2e, { roughness: 0.45 }), urinary: std(0xe8c35a, { roughness: 0.4 }), genital: std(0xc77b8b, { roughness: 0.5 }), endocrine: std(0x9b6fc7, { roughness: 0.45 }),
  spleen: std(0x6b2a3e, { roughness: 0.45 }), lymphoid: std(0x7aa65a, { roughness: 0.5 }), node: std(0x6fbf73, { roughness: 0.45 }),
  sel: std(0x33e08a, { emissive: 0x0b5a33, roughness: 0.4 }), selPart: std(0x7dedb3, { emissive: 0x06381f, roughness: 0.45 }),
  hover: std(0xd9784e, { emissive: 0x3a1500, roughness: 0.5 }),
  ghost: std(0x9aa7b4, { transparent: true, opacity: 0.08, depthWrite: false }),
  ghostBone: std(0xe9dfc9, { transparent: true, opacity: 0.25, depthWrite: false }),
};

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height;
  // when the info card is open on the right, move the picture's centre into the free space on the left
  const cardEl = root.querySelector('#bxCard');
  const open = cardEl && !cardEl.hidden;
  const offX = open && r.width > 760 ? Math.round((cardEl.offsetWidth + 24) / 2) : 0;
  const offY = open && r.width <= 760 ? Math.round((cardEl.offsetHeight + 16) / 2) : 0;
  if (offX || offY) camera.setViewOffset(r.width, r.height, offX, offY, r.width, r.height); else camera.clearViewOffset();
  camera.updateProjectionMatrix(); dirty = true;
}
new ResizeObserver(resize).observe(canvas.parentElement);

let fly = null;
function frame(box, dir, pad = 1.25) {
  const c = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const r = Math.max(size.length() / 2, 0.07); // tiny structures: keep some surroundings in view
  const fov = (camera.fov * Math.PI) / 180;
  const dist = (r * pad) / Math.sin(Math.min(fov, fov * camera.aspect) / 2);
  const d = (dir || camera.position.clone().sub(controls.target)).clone().normalize();
  fly = { t: 0, p0: camera.position.clone(), p1: c.clone().add(d.multiplyScalar(dist)), c0: controls.target.clone(), c1: c };
}
let dirty = true;
controls.addEventListener('change', () => (dirty = true));
function tick() {
  requestAnimationFrame(tick);
  if (fly) {
    fly.t = Math.min(1, fly.t + 0.045);
    const e = 1 - Math.pow(1 - fly.t, 3);
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.c0, fly.c1, e);
    if (fly.t >= 1) fly = null;
    dirty = true;
  }
  controls.update();
  if (dirty) { renderer.render(scene, camera); dirty = false; }
}

// ---------- data ----------
let IX = null, center = null;
const LAYERS = {
  bones: { label: 'Skeleton', on: true, loaded: false, loading: null, group: new THREE.Group() },
  muscles: { label: 'Muscles', on: true, loaded: false, loading: null, group: new THREE.Group() },
  joints: { label: 'Joints & ligaments', on: false, loaded: false, loading: null, group: new THREE.Group() },
  fascia: { label: 'Fasciae, bursae & sheaths', on: false, loaded: false, loading: null, group: new THREE.Group() },
  arteries: { label: 'Arteries & heart', on: false, loaded: false, loading: null, group: new THREE.Group() },
  veins: { label: 'Veins', on: false, loaded: false, loading: null, group: new THREE.Group() },
  nerves: { label: 'Nerves', on: false, loaded: false, loading: null, group: new THREE.Group() },
  brain: { label: 'Brain & senses', on: false, loaded: false, loading: null, group: new THREE.Group() },
  organs: { label: 'Organs', on: false, loaded: false, loading: null, group: new THREE.Group() },
  lymph: { label: 'Lymph nodes', on: false, loaded: false, loading: null, group: new THREE.Group() },
};
for (const L of Object.values(LAYERS)) scene.add(L.group);
const STRUCTS = []; // {la,en,kind,layer,region,g,info,game,objs:[]}
const GROUPS = [];
const hidden = new Set(); const hiddenStack = [];
let sel = null; // {t:'s'|'g', i}
let hovered = null; // struct index
let xray = false;

const loadMsg = $('#bxLoading');
function setLoading(text, frac) {
  if (text == null) { loadMsg.hidden = true; return; }
  loadMsg.hidden = false;
  loadMsg.querySelector('.bx-lt').textContent = text;
  loadMsg.querySelector('.bx-lb i').style.width = `${Math.round((frac || 0) * 100)}%`;
}

async function fetchProgress(url, total, label) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.status + ' ' + url);
  if (!res.body || !res.body.getReader) return res.arrayBuffer();
  const reader = res.body.getReader(); const chunks = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    setLoading(`${label} … ${(got / 1e6).toFixed(1)} / ${(total / 1e6).toFixed(1)} MB`, total ? got / total : 0);
  }
  const buf = new Uint8Array(got); let o = 0;
  for (const c of chunks) { buf.set(c, o); o += c.length; }
  return buf.buffer;
}

function loadLayer(name) {
  const L = LAYERS[name];
  if (L.loaded) return Promise.resolve();
  if (L.loading) return L.loading;
  const meta = IX.layers.find((l) => l.name === name);
  if (!meta) { setLoading('This part of the model is updating – please reload the page.', 0); return Promise.resolve(); }
  L.loading = (async () => {
    const buf = await fetchProgress(`${BASE}explore/data/${name}.bin?v=${VER}`, meta.bytes, `Loading ${L.label.toLowerCase()}`);
    const G = IX.gbox, span = [G[3] - G[0], G[4] - G[1], G[5] - G[2]];
    for (const [off, si, side] of meta.meshes) {
      const dv = new DataView(buf, off);
      const nv = dv.getUint32(0, true), ni = dv.getUint32(4, true), big = dv.getUint32(8, true);
      const q = new Int16Array(buf, off + 12, nv * 3);
      const pos = new Float32Array(nv * 3);
      for (let i = 0; i < nv; i++) {
        const x = G[0] + ((q[i * 3] + 32767) / 65534) * span[0];
        const y = G[1] + ((q[i * 3 + 1] + 32767) / 65534) * span[1];
        const z = G[2] + ((q[i * 3 + 2] + 32767) / 65534) * span[2];
        pos[i * 3] = x - center[0]; pos[i * 3 + 1] = z - center[2]; pos[i * 3 + 2] = -(y - center[1]);
      }
      const ioff = off + 12 + nv * 6;
      const idx = big ? new Uint32Array(buf.slice(ioff, ioff + ni * 4)) : new Uint16Array(buf.slice(ioff, ioff + ni * 2));
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); g.computeBoundingSphere();
      const st = STRUCTS[si];
      const mesh = new THREE.Mesh(g, MAT[st.kind] || MAT.muscle);
      mesh.userData = { si, side };
      if ((MAT[st.kind] || {}).transparent) mesh.renderOrder = 2;
      st.objs.push(mesh); L.group.add(mesh);
    }
    L.loaded = true; L.group.visible = L.on;
    setLoading(null); paint();
  })().catch((e) => { setLoading('Could not load the model: ' + e.message, 0); throw e; });
  return L.loading;
}

// ---------- painting ----------
function selObjs() {
  if (!sel) return new Set();
  const ids = sel.t === 'g' ? GROUPS[sel.i].kids : [sel.i];
  return new Set(ids);
}
let iso = null; // isolation: { ids:Set, label, ctx }
function paint() {
  const S = selObjs();
  const focus = $('#bxFocus').checked && S.size && !iso;
  // inside an isolated organ the selection is only highlighted when it is a PART of it
  const hl = iso ? S.size && S.size < iso.ids.size && [...S].every((i) => iso.ids.has(i)) : S.size;
  for (const [si, st] of STRUCTS.entries()) {
    if (!st.objs.length) continue;
    const member = iso ? iso.ids.has(si) : true;
    const isSel = S.has(si) && hl;
    const hide = (hidden.has(si) && !S.has(si)) || (iso && !member && (!iso.ctx || !LAYERS[st.layer].on));
    for (const o of st.objs) {
      o.visible = !hide;
      let m = MAT[st.kind] || MAT.muscle;
      if (iso && !member) m = st.layer === 'bones' ? MAT.ghostBone : MAT.ghost;
      else if (iso && iso.seeThroughBones && st.layer === 'bones' && !isSel) m = MAT.ghostBone; // nerves and vessels inside the skull stay visible
      else if (isSel) m = MAT.sel;
      else if (si === hovered) m = MAT.hover;
      else if (focus) m = st.layer === 'bones' ? MAT.ghostBone : MAT.ghost;
      else if (xray && st.layer === 'muscles') m = MAT.ghost;
      o.material = m;
      o.renderOrder = isSel ? 3 : m.transparent ? 2 : 0;
    }
  }
  for (const [k, L] of Object.entries(LAYERS)) L.group.visible = L.on;
  if (iso) { for (const si of iso.ids) LAYERS[STRUCTS[si].layer].group.visible = true; }
  // a selected structure is always visible, even if its layer is switched off
  else if (S.size) for (const si of S) { const L = LAYERS[STRUCTS[si].layer]; if (!L.on) { L.group.visible = true; for (const [sj, st] of STRUCTS.entries()) if (st.layer === STRUCTS[si].layer && !S.has(sj)) for (const o of st.objs) o.visible = false; } }
  $('#bxUndo').disabled = !hiddenStack.length; $('#bxShowAll').disabled = !hidden.size;
  $('#bxShowAll').textContent = hidden.size ? `Show all (${hidden.size})` : 'Show all';
  dirty = true;
}

function boxOf(sis, sideFirst = true) {
  const box = new THREE.Box3();
  const objs = sis.flatMap((si) => STRUCTS[si].objs);
  // paired structure: frame the side that faces the camera (default: body's right = viewer's left in front view)
  let use = objs;
  if (sideFirst) {
    const camX = camera.position.x - controls.target.x;
    const right = objs.filter((o) => o.userData.side === 2), left = objs.filter((o) => o.userData.side === 1);
    if (right.length && left.length) use = camX > 0.15 ? left : camX < -0.15 ? right : right;
  }
  for (const o of use) box.expandByObject(o);
  return box;
}

// ---------- selection & info card ----------
const card = $('#bxCard');
function infoOf(t, i) {
  if (t === 'g') { const g = GROUPS[i]; return g.info || g.kids.map((k) => STRUCTS[k].info).find(Boolean) || null; }
  const st = STRUCTS[i];
  return st.info || (st.g >= 0 ? infoOf('g', st.g) : null);
}
function row(k, v) { return v ? `<div class="bx-row"><b>${k}</b><span>${esc(v)}</span></div>` : ''; }
function showCard() {
  if (!sel) { card.hidden = true; resize(); return; }
  const isG = sel.t === 'g';
  const o = isG ? GROUPS[sel.i] : STRUCTS[sel.i];
  const st0 = isG ? STRUCTS[o.kids[0]] : o;
  const info = infoOf(sel.t, sel.i) || {};
  const parent = !isG && o.g >= 0 ? GROUPS[o.g] : null;
  const kids = isG ? o.kids : parent ? parent.kids : [];
  const game = o.game || (parent && parent.game);
  const chips = [KIND[(isG && o.vkind) || st0.kind] || '', (isG && o.vregion) || st0.region].filter(Boolean).map((c) => `<span class="bx-chip">${esc(c)}</span>`).join('');
  let h = `<button type="button" class="bx-x" aria-label="Close">×</button>
  <div class="bx-la">${esc(short(o.la))}</div><div class="bx-en">${esc(o.en)}${o.la !== short(o.la) ? ` · <span class="bx-full">${esc(o.la)}</span>` : ''}</div>
  <div class="bx-chips">${chips}</div>`;
  if (st0.nl) h += `<div class="bx-nl">Latin name not in our list yet – learn the English name or look it up in your atlas.</div>`;
  if (isG && o.virt) {
    const names = [...new Set(o.kids.map((k) => short(STRUCTS[k].la)))];
    const lst = names.slice(0, 4).join(', ') + (names.length > 4 ? ' …' : '');
    const msg = { parts: `Drawn in ${names.length} parts in the model – all of them are highlighted.`, self: '', on: `Not a separate object – it lies on / is part of: <b>${esc(lst)}</b> (highlighted).`, near: `Not drawn separately in this 3D model – the structures around it are highlighted: <b>${esc(lst)}</b>.` }[o.virt];
    if (msg) h += `<div class="bx-virt bx-virt-${o.virt}">${o.virt === 'near' ? '📍' : o.virt === 'on' ? '🎯' : '🧩'} ${msg}</div>`;
  }
  if (parent) h += `<div class="bx-parent">Part of <button type="button" data-g="${o.g}">${esc(short(parent.la))} ›</button></div>`;
  if (kids.length > 1) h += `<div class="bx-parts"><span>${isG && o.virt && o.virt !== 'parts' ? 'Highlighted:' : 'Parts:'}</span>${kids.map((k) => `<button type="button" data-s="${k}" class="${!isG && k === sel.i ? 'on' : ''}">${esc(short(STRUCTS[k].la))}</button>`).join('')}</div>`;
  h += `<div class="bx-sec">`;
  if (info.a) h += `<p class="bx-a">${esc(info.a)}</p>`;
  h += row('Origo', info.o) + row('Insertio', info.i) + row('Innervatio', info.n) + row('Functio', info.f);
  if (info.nr || info.nc) h += `<div class="bx-nerve">${row('Origin', info.nr)}${row('Course', info.nc)}${row('Motor', info.nm)}${row('Sensory', info.ns)}${row('Good to know', info.nx)}</div>`;
  if (info.ar || info.ve) h += `<div class="bx-vessels">${row('🔴 Arteria', info.ar)}${row('🔵 Vena', info.ve)}</div>`;
  if (info.x) for (const [k, v] of Object.entries(info.x)) h += row(k, v);
  if (!info.a && !info.o && !info.f && !info.ar && !info.nc) h += `<p class="bx-a muted">No notes yet for this structure – the name and position are what to learn here.</p>`;
  h += `</div>`;
  if (info.k?.length) h += `<div class="bx-clin"><div class="bx-clin-h">🩺 Clinical – must know</div><ul>${info.k.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  if (info.h) h += `<div class="bx-hook">💡 ${esc(info.h)}</div>`;
  const sysIds = st0.sys ? STRUCTS.map((s, i) => [s, i]).filter(([s]) => s.sys === st0.sys).map(([, i]) => i) : [];
  h += `<div class="bx-acts bx-iso-acts"><button type="button" data-act="iso" class="bx-iso-b">🔍 Take it out</button>${sysIds.length > 1 && st0.sys !== 'Lymph nodes' ? `<button type="button" data-act="isosys" class="bx-iso-b">🔍 Whole ${esc(st0.sys.toLowerCase())}</button>` : ''}</div>`;
  h += `<div class="bx-acts"><button type="button" data-act="hide">Hide it</button><button type="button" data-act="frame">Zoom to it</button><button type="button" data-act="link">Copy link</button>${game ? `<a href="${BASE}games/muscle-3d/?region=${encodeURIComponent(game)}">Train in 3D game ›</a>` : ''}</div>`;
  card.innerHTML = h; card.hidden = false; card.scrollTop = 0; resize();
  if (innerWidth <= 760) $('.bx-panel').open = false;
}
card.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.classList.contains('bx-x')) return select(null);
  if (b.dataset.g) return select({ t: 'g', i: +b.dataset.g }, true);
  if (b.dataset.s) return select({ t: 's', i: +b.dataset.s }, true);
  const act = b.dataset.act;
  if (act === 'hide') { const ids = [...selObjs()]; hideIds(ids); select(null); }
  if (act === 'frame') zoomSel();
  if (act === 'iso') isolate([...selObjs()], (sel.t === 'g' ? GROUPS[sel.i] : STRUCTS[sel.i]).la);
  if (act === 'isosys') { const s0 = STRUCTS[[...selObjs()][0]]; isolate(STRUCTS.map((s, i) => [s, i]).filter(([s]) => s.sys === s0.sys).map(([, i]) => i), s0.sys); }
  if (act === 'link') { const u = location.href; navigator.clipboard?.writeText(u).then(() => { b.textContent = 'Copied ✓'; setTimeout(() => (b.textContent = 'Copy link'), 1500); }); }
});
function zoomSel() { if (!sel) return; const ids = [...selObjs()]; const box = boxOf(ids); if (!box.isEmpty()) frame(box, null, 1.6); }
const slugOf = (la) => la.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
async function select(s, zoom = false) {
  sel = s;
  if (s) {
    const ids = s.t === 'g' ? GROUPS[s.i].kids : [s.i];
    const need = [...new Set(ids.map((i) => STRUCTS[i].layer))].filter((l) => !LAYERS[l].loaded);
    await Promise.all(need.map(loadLayer));
    for (const i of ids) if (hidden.has(i)) { hidden.delete(i); const k = hiddenStack.findIndex((x) => x.includes(i)); if (k >= 0) hiddenStack.splice(k, 1); }
    const la = s.t === 'g' ? GROUPS[s.i].la : STRUCTS[s.i].la;
    try { history.replaceState(null, '', `?s=${slugOf(la)}`); } catch {}
    if (zoom) zoomSel();
  } else { try { history.replaceState(null, '', location.pathname); } catch {} }
  showCard(); paint();
}
// ---------- isolate: take one organ / structure out of the body and turn it alone ----------
const isoBar = $('#bxIso');
async function isolate(ids, label) {
  if (!ids.length) return;
  await Promise.all([...new Set(ids.map((i) => STRUCTS[i].layer))].filter((l) => !LAYERS[l].loaded).map(loadLayer));
  iso = { ids: new Set(ids), label, ctx: iso ? iso.ctx : false };
  for (const i of ids) hidden.delete(i);
  renderIso(); paint();
  const box = boxOf(ids, false); if (!box.isEmpty()) frame(box, null, 1.6);
}
function renderIso() {
  if (!iso) { isoBar.hidden = true; return; }
  const n = iso.ids.size;
  isoBar.innerHTML = `<span>🔍 <b>${esc(short(iso.label))}</b> taken out${n > 1 ? ` · ${n} parts` : ''} – turn it, click its parts</span><label><input type="checkbox" id="bxIsoCtx" ${iso.ctx ? 'checked' : ''}> body faintly</label><button type="button" id="bxIsoBack">⟲ Back to the body</button>`;
  isoBar.hidden = false;
  $('#bxIsoCtx').onchange = (e) => { iso.ctx = e.target.checked; paint(); };
  $('#bxIsoBack').onclick = unisolate;
}
function unisolate() { if (!iso) return; iso = null; renderIso(); paint(); if (sel) zoomSel(); else frame(bodyBox(), new THREE.Vector3(0, 0.05, 1), 1.05); }
function hideIds(ids) { ids = ids.filter((i) => !hidden.has(i)); if (!ids.length) return; for (const i of ids) hidden.add(i); hiddenStack.push(ids); paint(); }

// ---------- picking ----------
const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const objs = [];
  for (const L of Object.values(LAYERS)) if (L.group.visible) for (const o of L.group.children) if (o.visible && o.material !== MAT.ghost && o.material !== MAT.ghostBone) objs.push(o);
  const hit = ray.intersectObjects(objs, false)[0];
  return hit ? hit.object.userData.si : null;
}
const tip = $('#bxTip');
let down = null, hoverT = 0, hideMode = false;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { down = null; return; }
  down = null;
  const si = pick(e);
  if (si == null) { if (!hideMode && !iso) select(null); return; }
  if (hideMode || e.altKey) { hideIds([si]); return; }
  const st = STRUCTS[si];
  // first click on a part of a muscle selects the whole muscle, a second click the part
  if (st.g >= 0 && !(sel && sel.t === 'g' && sel.i === st.g)) select({ t: 'g', i: st.g });
  else select({ t: 's', i: si });
});
canvas.addEventListener('pointermove', (e) => {
  if (e.buttons || e.pointerType === 'touch') return;
  const now = performance.now(); if (now - hoverT < 60) return; hoverT = now;
  const si = pick(e);
  if (si !== hovered) { hovered = si; paint(); }
  if (si == null) { tip.hidden = true; canvas.style.cursor = ''; return; }
  const st = STRUCTS[si];
  tip.innerHTML = `<b>${esc(short(st.g >= 0 ? GROUPS[st.g].la : st.la))}</b>${st.g >= 0 ? `<span>${esc(short(st.la))}</span>` : `<span>${esc(st.en)}</span>`}`;
  const r = canvas.getBoundingClientRect();
  tip.style.left = `${e.clientX - r.left + 14}px`; tip.style.top = `${e.clientY - r.top + 14}px`; tip.hidden = false;
  canvas.style.cursor = hideMode ? 'crosshair' : 'pointer';
});
canvas.addEventListener('pointerleave', () => { tip.hidden = true; if (hovered != null) { hovered = null; paint(); } });

// ---------- search ----------
const q = $('#bxQ'), list = $('#bxList');
// structures the model does not contain yet → say so and point to the nearest ones
const MISSING = [
  [/lateral cord|fasciculus lateralis|medial cord|fasciculus medialis/i, 'The lateral and medial cord', 'The posterior cord and the divisions and terminal branches of the plexus are there.', ['Posterior cord', 'N. musculocutaneus', 'N. medianus', 'N. ulnaris']],
  [/ansa cervicalis|cervical plexus|plexus cervicalis/i, 'The ansa cervicalis / cervical plexus', 'Its skin branches and the phrenic nerve are partly modelled.', ['N. phrenicus', 'N. hypoglossus', 'N. auricularis magnus']],
  [/intercostal n|nervi intercostales|nervus intercostalis|subcostal n/i, 'The intercostal nerves', 'They run in the costal groove between the internal and innermost intercostal muscles, below the vein and artery (VAN).', ['Intercostal muscles', 'Posterior intercostal artery']],
  [/spinal cord|medulla spinalis/i, 'The spinal cord', 'The cauda equina and the spinal nerves are there.', ['Cauda equina', 'Sympathetic trunk']],
  [/splanchnic|splanchnicus/i, 'The splanchnic nerves', 'The sympathetic trunk is there.', ['Sympathetic trunk']],
  [/lumbar plexus|plexus lumbalis|sacral plexus|plexus sacralis/i, 'The plexus as one structure', 'All its big branches are there – search them one by one.', ['N. femoralis', 'N. obturatorius', 'N. ischiadicus', 'N. pudendus']],
  [/uter|ovar|vagin|fallopian|tuba uterina|cervix uteri/i, 'The female pelvic organs', 'The source model is a male body.', ['Urinary bladder', 'Ureter']],
  [/rectum|caecum|cecum|anal canal|canalis analis|\bileum\b|pleura/i, 'This organ', 'It is missing in the source model (Z-Anatomy).', ['Sigmoid colon', 'Vermiform appendix', 'Jejunum']],
];
let ENTRIES = [], act = -1, results = [];
function buildEntries() {
  ENTRIES = [];
  GROUPS.forEach((g, i) => {
    const kd = g.vkind || STRUCTS[g.kids[0]].kind, rg = g.vregion || STRUCTS[g.kids[0]].region;
    ENTRIES.push({ t: 'g', i, la: g.la, en: g.en, kind: kd, region: rg, k: !!infoOf('g', i)?.k });
    for (const al of g.alt || []) ENTRIES.push({ t: 'g', i, la: al, en: g.en, kind: kd, region: rg, k: !!infoOf('g', i)?.k, alias: g.la });
  });
  STRUCTS.forEach((s, i) => { if (s.g >= 0 && GROUPS[s.g].la === s.la) return; ENTRIES.push({ t: 's', i, la: s.la, en: s.en, kind: s.kind, region: s.region, k: !!s.info?.k }); });
  for (const e of ENTRIES) { e.nl = norm(e.la); e.bl = bare(e.la); e.ne = norm(e.en); }
}
function search(text) {
  const x = norm(text), xb = bare(text);
  if (!x) return [];
  const out = [];
  for (const e of ENTRIES) {
    let s = 99;
    if (e.nl === x || e.bl === xb || e.ne === x) s = 0;
    else if (e.nl.startsWith(x) || e.bl.startsWith(xb)) s = 1;
    else if (e.ne.startsWith(x)) s = 2;
    else if ((' ' + e.nl).includes(' ' + xb) || (' ' + e.ne).includes(' ' + x)) s = 3;
    else if (xb.length > 3 && (e.nl.includes(xb) || e.ne.includes(x))) s = 4;
    else if (xb.length > 4) {
      const words = xb.split(' '), tw = e.bl.split(' ');
      const d = lev(xb, e.bl.slice(0, xb.length + 2), 2);
      const allW = words.every((w) => tw.some((t) => lev(w, t.slice(0, Math.max(w.length, 3)), w.length > 6 ? 2 : 1) <= (w.length > 6 ? 2 : 1)));
      if (d <= 2 || allW) s = 5 + (d <= 2 ? d : 2);
    }
    if (s < 99) out.push({ e, raw: s, s: s + (e.t === 'g' ? -0.5 : 0) + (e.k ? -0.2 : 0) + e.nl.length / 1000 });
  }
  const seen = new Set();
  return out.sort((a, b) => a.s - b.s).filter((o) => { const k = o.e.t + o.e.i; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 9).map((o) => ({ ...o.e, la: o.e.alias || o.e.la, fuzzy: o.raw >= 5 }));
}
function renderList() {
  const t = q.value.trim(), miss = t ? MISSING.find(([re]) => re.test(t)) : null;
  const note = miss && results.every((r) => r.fuzzy) ? `<li class="bx-none"><b>${esc(miss[1])}</b> is not in the 3D model yet. ${esc(miss[2])}${miss[3].length ? `<span class="bx-sugg">See instead: ${miss[3].map((x) => `<button type="button" data-sugg="${esc(x)}">${esc(x)}</button>`).join('')}</span>` : ''}</li>` : '';
  if (!results.length) {
    list.innerHTML = !t ? '' : note || '<li class="bx-none">Nothing found – try the Latin or English name (e.g. "deltoideus", "scaphoid", "A. radialis", "N. phrenicus").</li>';
    list.hidden = !t; return;
  }
  list.innerHTML = note + results.map((r, n) => `<li role="option" id="bxo${n}" data-n="${n}" class="${n === act ? 'on' : ''}" aria-selected="${n === act}"><span class="bx-l">${esc(short(r.la))}${r.k ? ' <i title="Clinical notes">🩺</i>' : ''}</span><span class="bx-s">${esc(r.en)} · ${esc(KIND[r.kind] || '')}${r.fuzzy ? ' · did you mean?' : ''}</span></li>`).join('');
  list.hidden = false; q.setAttribute('aria-activedescendant', act >= 0 ? `bxo${act}` : '');
}
function choose(r) { if (!r) return; q.value = short(r.la); list.hidden = true; q.blur(); select({ t: r.t, i: r.i }, true); }
q.addEventListener('input', () => { results = search(q.value); act = results.length ? 0 : -1; renderList(); });
q.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { act = Math.min(results.length - 1, act + 1); renderList(); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { act = Math.max(0, act - 1); renderList(); e.preventDefault(); }
  else if (e.key === 'Enter') { choose(results[act >= 0 ? act : 0]); e.preventDefault(); }
  else if (e.key === 'Escape') { list.hidden = true; q.blur(); }
});
q.addEventListener('focus', () => { if (q.value.trim()) { results = search(q.value); renderList(); } });
list.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-sugg]'); if (b) { e.preventDefault(); q.value = b.dataset.sugg; results = search(q.value); act = results.length ? 0 : -1; renderList(); } });
list.addEventListener('pointerdown', (e) => { const li = e.target.closest('li[data-n]'); if (li) { e.preventDefault(); choose(results[+li.dataset.n]); } });
document.addEventListener('click', (e) => { if (!e.target.closest('.bx-search')) list.hidden = true; });
document.addEventListener('keydown', (e) => {
  if (e.target.closest('input,textarea,select')) return;
  if (e.key === '/') { q.focus(); q.select(); e.preventDefault(); }
  else if (e.key === 'Escape') { if (iso) unisolate(); else select(null); }
  else if (e.key.toLowerCase() === 'i' && sel) isolate([...selObjs()], (sel.t === 'g' ? GROUPS[sel.i] : STRUCTS[sel.i]).la);
  else if (e.key.toLowerCase() === 'h' && sel) { hideIds([...selObjs()]); select(null); }
  else if (e.key.toLowerCase() === 'u') undo();
});

// ---------- tools ----------
const VIEWS = { front: [0, 0.05, 1], back: [0, 0.05, -1], left: [1, 0.05, 0], right: [-1, 0.05, 0], top: [0, 1, 0.001] };
root.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
  const box = sel ? boxOf([...selObjs()], false) : bodyBox();
  frame(box, new THREE.Vector3(...VIEWS[b.dataset.view]), sel ? 1.6 : 1.05);
}));
function bodyBox() { const b = new THREE.Box3(); for (const L of Object.values(LAYERS)) if (L.loaded && L.group.visible) b.expandByObject(L.group); return b.isEmpty() ? new THREE.Box3(new THREE.Vector3(-0.3, -0.85, -0.15), new THREE.Vector3(0.3, 0.85, 0.15)) : b; }
$('#bxRegion').addEventListener('change', (e) => {
  const v = e.target.value; e.target.value = '';
  if (!v) return;
  if (v === 'all') return frame(bodyBox(), new THREE.Vector3(0, 0.05, 1), 1.05);
  const ids = STRUCTS.map((s, i) => [s, i]).filter(([s]) => (s.layer === 'bones' || s.layer === 'muscles') && s.objs.length && (v === 'Trunk' ? /^Trunk/.test(s.region) : s.region === v || s.region.startsWith(v + ' ›'))).map(([, i]) => i);
  if (!ids.length) return;
  const box = new THREE.Box3(); for (const i of ids) for (const o of STRUCTS[i].objs) if (o.userData.side !== 1) box.expandByObject(o);
  frame(box, new THREE.Vector3(...(v === 'Trunk › Back' ? VIEWS.back : VIEWS.front)), 1.1);
});
for (const [k, L] of Object.entries(LAYERS)) {
  const cb = $(`#bxL-${k}`);
  cb.checked = L.on;
  cb.addEventListener('change', async () => { L.on = cb.checked; if (k === 'organs' && L.on && !xray) { xray = true; $('#bxXray').checked = true; } if (L.on && !L.loaded) await loadLayer(k); paint(); });
}
$('#bxXray').addEventListener('change', (e) => { xray = e.target.checked; paint(); });
$('#bxFocus').addEventListener('change', paint);
$('#bxHide').addEventListener('click', () => { hideMode = !hideMode; $('#bxHide').classList.toggle('on', hideMode); $('#bxHide').setAttribute('aria-pressed', String(hideMode)); canvas.classList.toggle('hiding', hideMode); });
function undo() { const ids = hiddenStack.pop(); if (ids) { for (const i of ids) hidden.delete(i); paint(); } }
$('#bxUndo').addEventListener('click', undo);
$('#bxShowAll').addEventListener('click', () => { hidden.clear(); hiddenStack.length = 0; paint(); });
$('#bxRandom').addEventListener('click', () => {
  const pool = ENTRIES.filter((e) => e.k && (LAYERS[LAYER_OF_KIND[e.kind]]?.loaded || e.kind));
  const r = pool[(Math.random() * pool.length) | 0];
  if (r) { q.value = short(r.la); select({ t: r.t, i: r.i }, true); }
});

// ---------- start ----------
(async function start() {
  if (innerWidth <= 760) $('.bx-panel').open = false;
  resize(); tick();
  setLoading('Loading the index …', 0.02);
  IX = await (await fetch(`${BASE}explore/data/index.json?v=${VER}`, { cache: 'no-cache' })).json();
  const G = IX.gbox; center = [(G[0] + G[3]) / 2, (G[1] + G[4]) / 2, (G[2] + G[5]) / 2];
  for (const s of IX.structs) STRUCTS.push({ ...s, objs: [] });
  for (const g of IX.groups) GROUPS.push(g);
  for (const v of IX.virt || []) GROUPS.push({ la: v.la, en: v.en, alt: v.alt, kids: v.kids, info: v.info, virt: v.m, vkind: v.kind, vregion: v.region, game: null });
  buildEntries();
  $('#bxCount').textContent = `${ENTRIES.length} structures · ${ENTRIES.filter((e) => e.k).length} with clinical notes`;
  camera.position.set(0, 0.05, 4.2); controls.target.set(0, 0, 0);
  frame(new THREE.Box3(new THREE.Vector3(-0.34, -0.86, -0.14), new THREE.Vector3(0.34, 0.86, 0.14)), new THREE.Vector3(0, 0.05, 1), 1.0);
  const p = new URLSearchParams(location.search);
  if (p.get('embed')) root.classList.add('bx-embed');
  // chapter mode (?topic=slug): show only the structures of one chapter, load only the layers it needs
  const topicKey = p.get('topic');
  if (topicKey) {
    const T = (await (await fetch(`${BASE}explore/data/topics.json?v=${VER}`, { cache: 'no-cache' })).json().catch(() => ({})))[topicKey];
    if (T) {
      const names = new Set((T.en || []).map((x) => x.toLowerCase()));
      const ids = new Set();
      STRUCTS.forEach((st, i) => {
        const en = (st.en || '').toLowerCase();
        if (names.has(en)) ids.add(i);
        if (T.region && (st.region || '').startsWith(T.region) && (T.layers || []).includes(st.layer)) ids.add(i);
        if (T.bones && T.region && (st.region || '').startsWith(T.region) && st.layer === 'bones') ids.add(i);
      });
      for (const g of GROUPS) if (g.en && names.has(g.en.toLowerCase()) && g.kids) for (const k of g.kids) ids.add(k);
      const list = [...ids];
      for (const k of Object.keys(LAYERS)) LAYERS[k].on = list.some((i) => STRUCTS[i].layer === k);
      for (const k of Object.keys(LAYERS)) { const cb = document.getElementById('bxL-' + k); if (cb) cb.checked = LAYERS[k].on; }
      await Promise.all(Object.keys(LAYERS).filter((k) => LAYERS[k].on).map(loadLayer));
      await isolate(list, T.title);
      if (list.some((i) => ['nerves', 'arteries', 'veins'].includes(STRUCTS[i].layer))) { iso.seeThroughBones = true; paint(); }
      const skip = new Set((T.noFrame || []).map((x) => x.toLowerCase()));
      const box = boxOf(list.filter((i) => !skip.has((STRUCTS[i].en || '').toLowerCase())), false);
      if (!box.isEmpty()) frame(box, new THREE.Vector3(...(T.view || [0.4, 0.2, 1])), 1.25);
      setLoading(null);
      return;
    }
  }
  await loadLayer('bones');
  const want = p.get('s'), text = p.get('q');
  let target = null;
  if (want) target = ENTRIES.find((e) => slugOf(e.la) === want) || search(want.replace(/-/g, ' '))[0] || null;
  if (!target && text) { q.value = text; target = search(text)[0] || null; }
  const musclesP = loadLayer('muscles');
  if (target) { await select({ t: target.t, i: target.i }, true); q.value = short(target.la); if (p.get('iso')) isolate([...selObjs()], target.la); }
  await musclesP;
  if (text && !target) { results = search(text); act = 0; renderList(); q.focus(); }
})().catch((e) => setLoading('Could not start the 3D explorer: ' + e.message, 0));

// ---------- render mode (used by games/tools/render_maps.py to make the "where in the body" pictures) ----------
if (new URLSearchParams(location.search).get('render') === '1') {
  const DIRS = { front: [0, 0.02, 1], back: [0, 0.02, -1], right: [-1, 0.02, 0.12], left: [1, 0.02, 0.12] };
  window.__bxR = {
    count: () => STRUCTS.length,
    // chapter videos: screen points (leftmost, rightmost, most central vertex) of a structure, for labels
    ext(ids) { const v = new THREE.Vector3(), W = renderer.domElement.clientWidth, H = renderer.domElement.clientHeight; let pts = [];
      for (const o of [].concat(ids).flatMap((i) => STRUCTS[i].objs)) { if (!o.visible) continue; o.updateMatrixWorld(); const P = o.geometry.attributes.position; const st = Math.max(1, Math.floor(P.count / 400));
        for (let k = 0; k < P.count; k += st) { v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld).project(camera); pts.push([(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]); } }
      const inb = pts.filter((p) => p[0] > 20 && p[0] < W - 20 && p[1] > 20 && p[1] < H - 20); if (inb.length) pts = inb; if (!pts.length) return null; pts.sort((a, b) => a[0] - b[0]); const n = pts.length;
      const cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n;
      let best = pts[0], bd = 1e9; for (const p of pts) { const d = (p[0] - cx) ** 2 + (p[1] - cy) ** 2; if (d < bd) { bd = d; best = p; } }
      const by = [...pts].sort((a, b) => a[1] - b[1]); return { minx: pts[0], maxx: pts[n - 1], miny: by[0], maxy: by[n - 1], c: best, n }; },
    async show(ids, view = 'front', minR = 0.1, pad = 1.18, oneSide = true) {
      for (const k of ['bones', 'muscles']) { LAYERS[k].on = true; }
      await Promise.all(Object.keys(LAYERS).filter((k) => LAYERS[k].on || ids.some((i) => STRUCTS[i].layer === k)).filter((k) => !LAYERS[k].loaded).map(loadLayer));
      sel = null; hidden.clear();
      for (const st of STRUCTS) for (const o of st.objs) if (o.userData.g0) o.geometry = o.userData.g0;
      iso = { ids: new Set(ids), label: '', ctx: true }; isoBar.hidden = true; paint();
      // show one side only (body's right; in a left view the left side) so the picture can zoom onto one limb
      const hideSide = view === 'left' ? 2 : oneSide ? 1 : 0;
      const box = new THREE.Box3(), objs = [];
      const ctr = new THREE.Vector3();
      for (const i of ids) for (const o of STRUCTS[i].objs) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        o.geometry.boundingBox.getCenter(ctr);
        // +x = body's left: unlabelled structures far out on the hidden side (e.g. hand branches) go too
        const far = hideSide === 1 ? ctr.x > 0.09 : hideSide === 2 ? ctr.x < -0.09 : false;
        if (hideSide && (o.userData.side === hideSide || (!o.userData.side && far))) { o.visible = false; continue; }
        objs.push(o);
        const bb = o.geometry.boundingBox;
        if (hideSide && !o.userData.side && bb.max.x - bb.min.x > 0.18) continue; // one mesh for both limbs: shown, but not used for framing
        box.expandByObject(o);
      }
      if (window.__frame) { // chapter videos: the camera frames on these structures, whatever is shown
        const fb = new THREE.Box3();
        for (const i of window.__frame) for (const o of STRUCTS[i].objs) {
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          o.geometry.boundingBox.getCenter(ctr);
          const far = hideSide === 1 ? ctr.x > 0.09 : hideSide === 2 ? ctr.x < -0.09 : false;
          if (hideSide && (o.userData.side === hideSide || (!o.userData.side && far))) continue;
          const bb = o.geometry.boundingBox; if (hideSide && !o.userData.side && bb.max.x - bb.min.x > 0.18) continue;
          fb.expandByObject(o);
        }
        if (!fb.isEmpty()) box.copy(fb);
      }
      if (box.isEmpty()) return false;
      const c = box.getCenter(new THREE.Vector3()), r = Math.max(box.getSize(new THREE.Vector3()).length() / 2, minR);
      // thin nerves and vessels: draw them a little thicker and brighter, so they stay visible in a small picture
      const grow = r * 0.007;
      for (const o of objs) {
        const kd = STRUCTS[o.userData.si]?.kind; if (!['nerve', 'artery', 'vein', ...(window.__frame ? ['ligament'] : [])].includes(kd)) continue;
        if (!o.userData.g0) o.userData.g0 = o.geometry;
        const g = o.userData.g0.clone(), P = g.attributes.position, Nn = g.attributes.normal;
        for (let k = 0; k < P.count; k++) P.setXYZ(k, P.getX(k) + Nn.getX(k) * grow, P.getY(k) + Nn.getY(k) * grow, P.getZ(k) + Nn.getZ(k) * grow);
        o.geometry = g;
        const m = o.material.clone(); if (kd === 'ligament') m.color.set(0x8fc4ff); m.emissive = m.color.clone().multiplyScalar(0.5); m.depthTest = false; m.depthWrite = false; m.transparent = true; m.opacity = 1; o.material = m; o.renderOrder = 10; // drawn on top of the faint body
      }
      const fov = (camera.fov * Math.PI) / 180, dist = (r * pad) / Math.sin(Math.min(fov, fov * camera.aspect) / 2);
      fly = null; camera.clearViewOffset();
      camera.position.copy(c.clone().add(new THREE.Vector3(...(Array.isArray(view)?view:DIRS[view])).normalize().multiplyScalar(dist))); controls.target.copy(c); controls.update(); camera.updateProjectionMatrix();
      renderer.render(scene, camera); dirty = true;
      return true;
    },
  };
}
