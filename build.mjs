// Mumen Anatomy – static site generator. Reads Notion, writes the website to ./dist
// Usage:  NOTION_TOKEN=secret_xxx node build.mjs
// No npm packages needed (Node 20+).
import { mkdir, writeFile, readFile, copyFile, rm, cp, access, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMuscle3d } from './src/m3d.mjs';
import { buildExplorer } from './src/explorer.mjs';
import { createNotionClient, loadBlocks, prop } from './src/notion.mjs';
import { renderBlocks, splitSections, contains, plain, isPrivateCallout, slugify, formatDate } from './src/render.mjs';
import { buildQuran, quranSection } from './src/quran.mjs';
import './assets/embryo-scenes.js'; // sets globalThis.EMBRYO (pictures, shared with the game)
import './assets/embryo-data.js';
import { CHAPTERS as EMBRYO_CHAPTERS } from './embryology/chapters.mjs';
import { FILES as EMBRYO_FILES } from './embryology/real.mjs';
import { cytoPlanPage } from './cytology/plan-page.mjs';
import { kidsPage } from './src/templates.mjs';
import { embryologyIndexPage, embryologyChapterPage, embryoGamePage } from './src/templates.mjs';
import { layout, homePage, regionPage, topicPage, aboutPage, membershipPage, partnerPage, supportPage, donatePage, notFoundPage, physiologyIndexPage, physLecturePage, physSectionPage, progressPage, gamesHubPage, anatomyAnkiPage, nameItPage, pinTestPage, muscle3dPage, topic3dBlock, topicExplorerBlock, explorePage, plexusPage, cranialPage, clipCoachPage, arteriesPage, veinsPage, nerveMasterPage, clipWordsPage, prayerPage, heartGamesPage, cvCoachPage, histologyPage, parasitologyPage, cytoPage, biochemIndexPage, biochemCyclesPage, lessonsPage, accountPage, impressumPage, privacyPage, cytologyIndexPage, cytologyChapterPage, cytoAnkiPage, physioAnkiPage, physicsIndexPage, physicsChapterPage, physicsAnkiPage } from './src/templates.mjs';
import { CHAPTERS as CYTO_CHAPTERS } from './cytology/index.mjs';
import { FIGS as CYTO_FIGS } from './cytology/figs.mjs';
import { CHAPTERS as PHYSICS_CHAPTERS } from './physics/index.mjs';
import { FIGS as PHYSICS_FIGS } from './physics/figs.mjs';
import { LEEDS as CYTO_LEEDS } from './cytology/leeds.mjs';
import { PHOTOS as CYTO_PHOTOS } from './cytology/photos.mjs';
import { makeClassSheet } from './src/sheet.mjs';
import { loadMembersKey, makeLocker } from './src/members.mjs';
import { buildClipTest } from './src/cliptest.mjs';
import { loadPlexuses, PLEXUS_PLANNED } from './src/plexus.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(await readFile(path.join(ROOT, 'site.config.json'), 'utf8'));

export async function build({ client, outDir = path.join(ROOT, 'dist'), base = process.env.BASE_PATH || '/', log = console.log }) {
  base = base.endsWith('/') ? base : base + '/';
  const siteBase = base;
  const cacheDir = path.join(ROOT, '.cache', 'media');
  await rm(outDir, { recursive: true, force: true });
  await mkdir(path.join(outDir, 'media'), { recursive: true });
  await mkdir(cacheDir, { recursive: true });
  await cp(path.join(ROOT, 'assets'), path.join(outDir, 'assets'), { recursive: true });

  const stats = { images: 0, videos: 0, pages: 0, warnings: [] };

  // ---- media: download once, keep in .cache, copy into dist ----
  async function saveMedia(url, { notionFile }) {
    const u = new URL(url);
    const key = createHash('sha1').update(notionFile ? u.origin + u.pathname : url).digest('hex').slice(0, 12);
    const ext = (path.extname(decodeURIComponent(u.pathname)) || '.bin').toLowerCase().slice(0, 6);
    const name = key + ext;
    const cached = path.join(cacheDir, name);
    try {
      await access(cached);
    } catch {
      try {
        let res;
        for (let attempt = 0; attempt < 4; attempt++) { // Wikimedia answers 429 when many images are fetched at once
          res = await fetch(url, { headers: { 'User-Agent': 'MumenAnatomySiteBuilder/1.0 (https://mumen313.github.io/mumen-anatomy/; educational website)' } });
          if (res.status !== 429 && res.status !== 503) break;
          await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await writeFile(cached, Buffer.from(await res.arrayBuffer()));
      } catch (e) {
        stats.warnings.push(`Could not download ${url.slice(0, 90)}… (${e.message})`);
        return notionFile ? '' : url; // external images can still load from their original address
      }
    }
    await copyFile(cached, path.join(outDir, 'media', name));
    return `${base}media/${name}`;
  }
  const ctx = { saveMedia, stats };

  // ---- videos stored in the repository: videos/<slug>.mp4 (+ optional videos/<slug>.txt caption) ----
  async function localVideo(slug) {
    for (const ext of ['.mp4', '.webm', '.mov']) {
      const src = path.join(ROOT, 'videos', slug + ext);
      try { await access(src); } catch { continue; }
      await mkdir(path.join(outDir, 'videos'), { recursive: true });
      await copyFile(src, path.join(outDir, 'videos', slug + ext));
      let cap = '';
      try { cap = (await readFile(path.join(ROOT, 'videos', slug + '.txt'), 'utf8')).trim(); } catch {}
      stats.videos++;
      let poster = '';
      try { await access(path.join(ROOT, 'videos', slug + '.jpg')); await copyFile(path.join(ROOT, 'videos', slug + '.jpg'), path.join(outDir, 'videos', slug + '.jpg')); poster = ` poster="${base}videos/${slug}.jpg"`; } catch {}
      return `<figure class="video"><video controls preload="metadata" playsinline${poster} src="${base}videos/${slug}${ext}"></video>${cap ? `<figcaption>${cap.replace(/</g, '&lt;')}</figcaption>` : ''}</figure>`;
    }
    return '';
  }

  // length of an mp4 in whole minutes (reads the mvhd box; videos are written with +faststart)
  async function mp4Minutes(file) {
    try {
      const b = await readFile(file); const i = b.indexOf('mvhd');
      if (i < 0) return 0;
      const v = b[i + 4]; const ts = v === 1 ? b.readUInt32BE(i + 24) : b.readUInt32BE(i + 16);
      const du = v === 1 ? Number(b.readBigUInt64BE(i + 28)) : b.readUInt32BE(i + 20);
      return Math.max(1, Math.round(du / ts / 60));
    } catch { return 0; }
  }

  // ---- interactive quiz stored in the repository: quizzes/<slug>.json ----
  // [{ "q": "question", "options": ["A", "B", ...], "answer": 0, "why": "explanation" }, ...]
  async function localQuiz(slug) {
    let items;
    try { items = JSON.parse(await readFile(path.join(ROOT, 'quizzes', slug + '.json'), 'utf8')); } catch { return ''; }
    if (!Array.isArray(items) || !items.length) return '';
    const e = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const qs = items.map((it, i) => `<li class="quiz-q" data-answer="${Number(it.answer)}">
  <p class="quiz-stem"><b>Q${i + 1}.</b> ${e(it.q)}</p>
  <div class="quiz-opts">${it.options.map((o, j) => `<button type="button" class="quiz-opt" data-i="${j}"><span class="quiz-letter">${'ABCDEF'[j]}</span>${e(o)}</button>`).join('')}</div>
  <div class="quiz-why" hidden><p class="quiz-verdict"></p><p>${e(it.why || '')}</p></div>
</li>`).join('\n');
    return `<div class="quiz" data-total="${items.length}">
<p class="quiz-intro">Pick an answer – you will see straight away if it is right, and why.</p>
<ol class="quiz-list">
${qs}
</ol>
<div class="quiz-score" hidden><p></p><button type="button" class="btn quiz-reset">Try again</button></div>
</div>`;
  }

  // ---- discover pages under the main Notion page ----
  const rootId = process.env.NOTION_ROOT_PAGE_ID || config.notionRootPageId;
  const rootChildren = await client.children(rootId);
  const find = (type, title) =>
    rootChildren.find((b) => b.type === type && b[type].title.trim().toLowerCase() === title.toLowerCase());
  const topicsDb = find('child_database', config.pages.topics);
  if (!topicsDb) throw new Error(`No database called "${config.pages.topics}" found on the main Notion page.`);

  // ---- settings ----
  const site = { base, name: 'Mumen Anatomy', tagline: '', intro: '', footer: '', logo: '', ...config.defaults, googleVerification: config.googleVerification || '' };
  { // cache-buster for every page: changes whenever any of our own asset files changes
    const h = createHash('md5');
    for (const f of (await readdir(path.join(ROOT, 'assets'))).filter((f) => /\.(js|css)$/.test(f)).sort()) h.update(await readFile(path.join(ROOT, 'assets', f)));
    site.v = h.digest('hex').slice(0, 8);
  }
  const settingsPage = find('child_page', config.pages.settings);
  if (settingsPage) {
    const blocks = await loadBlocks(client, settingsPage.id);
    for (const b of blocks) {
      if (b.type === 'table') {
        for (const row of b.children || []) {
          const [k, v] = row.table_row.cells.map((c) => plain(c).trim());
          const map = { 'site name': 'name', tagline: 'tagline', intro: 'intro', footer: 'footer' };
          if (map[k?.toLowerCase()] && v) site[map[k.toLowerCase()]] = v;
        }
      }
      if (b.type === 'image' && !site.logo) {
        const src = b.image.type === 'file' ? b.image.file.url : b.image.external.url;
        site.logo = await saveMedia(src, { notionFile: b.image.type === 'file' });
      }
    }
  }

  // ---- members-only parts (Full pass): encrypted with the content key from Notion ----
  site.members = !!(process.env.MEMBERS_ON || config.members?.enabled);   // switch in site.config.json → members.enabled
  site.freeTries = Number(config.members?.freeTries ?? 3);                 // free tries per game (0 = games only for pass holders)
  site.trialMinutes = Number(config.members?.trialMinutes ?? 0);           // free trial for all games together, in minutes of play
  site.lectureTrialMinutes = Number(config.members?.lectureTrialMinutes ?? 0); // free trial for all lectures together; then the pass is needed (0 = no limit)
  const locker = makeLocker(site.members ? await loadMembersKey({ client, config, warn: (w) => stats.warnings.push(w) }) : '', base);
  const FREE_TOPIC_SECTIONS = 2;   // anatomy topics: the first sections are free, the rest is for members
  log(locker.on ? '  🔒 Members-only parts are locked (content key found)' : site.members ? '  ! Members-only parts are NOT locked (no content key)' : '  · Membership is switched off (site.config.json → members.enabled)');

  // ---- regions ----
  const regions = [];
  for (const r of config.regions) {
    const page = find('child_page', r.name);
    let intro = r.intro;
    if (page) {
      const blocks = await client.children(page.id);
      const p = blocks.find((b) => b.type === 'paragraph' && plain(b.paragraph.rich_text).trim() && !plain(b.paragraph.rich_text).trim().startsWith('/'));
      if (p) intro = plain(p.paragraph.rich_text).trim();
    }
    const media = (x) => (!x ? '' : x.startsWith('assets/') ? `__BASE__${x}` : saveMedia(x, { notionFile: false }));
    const image = await media(r.image);
    const imageLarge = r.imageLarge ? await media(r.imageLarge) : image;
    regions.push({ ...r, slug: slugify(r.name), intro, image, imageLarge });
  }

  // ---- topics ----
  const rows = await client.queryDatabase(topicsDb.id, {
    filter: { property: 'Status', select: { equals: 'Published' } },
    sorts: [{ property: 'Order', direction: 'ascending' }],
  });
  const topics = rows.map((p) => {
    const P = p.properties;
    const name = prop.text(P.Name);
    return {
      id: p.id,
      name,
      region: prop.select(P.Region),
      section: prop.select(P.Section) || 'Other topics',
      slug: slugify(prop.text(P.Slug) || name),
      priority: prop.select(P['Exam priority']),
      summary: prop.text(P.Summary),
      order: prop.number(P.Order) ?? 999,
      lastReviewed: prop.date(P['Last reviewed']),
    };
  });

  let quickGames = [];          // quick games (best scores) for the My progress page
  const readKeys = new Set();   // every "Mark as read" chapter, for the My progress page
  const write = async (rel, html) => {
    if (typeof html === 'string') for (const m of html.matchAll(/data-read="([^"]+)"/g)) readKeys.add(m[1].replace(/&amp;/g, '&'));
    const file = path.join(outDir, rel);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, html);
    stats.pages++;
  };

  const topicX3d = JSON.parse(await readFile(path.join(ROOT, 'games', 'explorer', 'topics.json'), 'utf8').catch(() => '{}'));
    const topic3d = Object.fromEntries(JSON.parse(await readFile(path.join(ROOT, 'games', 'muscles3d.json'), 'utf8')).regions.filter((r) => r.topic).map((r) => [r.topic, r]));
  for (const topic of topics) {
    const region = regions.find((r) => r.name === topic.region) || { name: topic.region || 'Other', slug: slugify(topic.region || 'other') };
    const blocks = await loadBlocks(client, topic.id);
    const sections = [];
    for (const s of splitSections(blocks)) {
      let html = await renderBlocks(s.blocks, ctx);
      const t = s.title.toLowerCase();
      if (/video/.test(t) && !/3d|extra/.test(t) && !contains(s.blocks, ['video'])) {
        const vid = await localVideo(topic.slug);
        html = (vid || `<div class="placeholder">Video coming soon. I am recording my explanation of ${topic.name}.</div>`) + html;
      }
      if (/question|quiz/.test(t)) html = (await localQuiz(topic.slug)) + html;
      if (/cadaver/.test(t) && !contains(s.blocks, ['image'])) {
        html = `<div class="placeholder">Cadaver photos coming soon, straight from the dissection hall.</div>` + html;
      }
      if (/reference image|diagram/.test(t)) {
        try {
          const comp = await readFile(path.join(ROOT, 'components', `${topic.slug}.html`), 'utf8');
          html = comp.replaceAll('__BASE__', base) + html;
        } catch {}
      }
      if (!html.trim()) continue; // section still empty in Notion: leave it out
      if (sections.length >= FREE_TOPIC_SECTIONS) html = locker.block(html, 'This section');
      sections.push({ ...s, html });
    }
    const crumbs = [{ label: 'Anatomy', href: '' }, { label: region.name, href: `regions/${region.slug}/` }, { label: topic.section, href: `regions/${region.slug}/#${slugify(topic.section)}` }];
    const chips = [topic.priority && `${topic.priority} Exam priority`, `${region.name} · ${topic.section}`, topic.lastReviewed && `Reviewed ${formatDate(topic.lastReviewed)}`];
    await write(`topics/${topic.slug}/index.html`, layout({ site, title: topic.name, description: topic.summary, body: topicPage({ site, topic, crumbs, chips, sections, feelKey: `anatomy/${topic.slug}`, top: topic3d[topic.slug] ? topic3dBlock(topic3d[topic.slug]) : topicX3d[topic.slug] ? topicExplorerBlock(topic.slug, topicX3d[topic.slug]) : '' }) }));
    log(`  ✓ ${topic.name}  (${sections.length} sections)`);
  }

  for (const region of regions) {
    const list = topics.filter((t) => t.region === region.name);
    await write(`regions/${region.slug}/index.html`, layout({ site, title: region.name, description: region.intro, body: regionPage({ site, region, topics: list, sectionIntro: config.sectionIntro || {}, sec3d: Object.fromEntries(Object.entries({ 'Areas & regions': 'areas', Osteology: 'osteology', Muscles: 'muscles', Nerves: 'nerves', Vessels: 'vessels', Organs: 'organs', Joints: 'joints', 'Cranial nerves': 'cranial-nerves' }).map(([sec, k]) => [sec, `${slugify(region.name)}-${k}`]).filter(([, key]) => topicX3d[key])) }) }));
  }

  // ---- lecture subjects (each one is a Notion lecture tracker): physiology and biochemistry ----
  // Physiology: Cardiovascular Midterm II coach: syllabus points mapped to lecture sections
  let cvm = null;
  try { cvm = JSON.parse(await readFile(path.join(ROOT, 'games', 'cv-midterm', 'syllabus.json'), 'utf8')); } catch (e) { stats.warnings.push('cv midterm coach skipped: ' + e.message); }
  const cvItems = cvm ? cvm.chapters.flatMap((c) => c.items) : [];
  const cvFor = (p, exact) => cvItems.filter((i) => i.L.some((l) => l[0] === 'read' && (exact ? l[2] === p : l[2].startsWith(p)))).map((i) => ({ id: i.id, t: i.t }));
  const SUBJECTS = {
    physiology: { key: 'physiology', label: 'Physiology', databaseId: config.physiology?.databaseId, pdfProp: 'Summary PDF', pdfName: () => true, exam: cvFor, ctx: { skipTextbookFigures: true } },
    biochemistry: {
      key: 'biochemistry', label: 'Biochemistry', databaseId: config.biochemistry?.databaseId, pdfProp: 'Class PDF',
      pdfName: (n) => /class.?sheet|summary/i.test(n), // never the professor's slides that also sit in this property
      exam: () => [],
      ctx: {
        publicIcons: ['📘'], // "Beyond the slides" = own words from Lippincott – public in biochemistry
        hideIcons: ['☕', '✅', '📒', '⏳'],
        skipImage: (file) => /^image(\s*\(\d+\))?\.(png|jpe?g|gif|webp|heic)$/i.test(file), // pasted slide screenshots stay private, own diagrams (named .svg) are shown
        skipParagraph: (t, rt) => (/^seminar\s+\d+\s*·/i.test(t) && rt.every((r) => r.annotations?.italic)) // captions of the slide screenshots
          || /chatgpt\.com|chat\.openai|claude\.ai\/(chat|share)/i.test(t + ' ' + rt.map((r) => r.href || r.text?.link?.url || '').join(' ')), // links to private AI chats
      },
    },
  };
  // practicals are public now (own "🔬 Practical" pages); class sheets, checklists and placeholders stay private
  const PRIVATE_SECTION = /colloquium|class sheet|close the session/i;
  const PRACTICAL = /^\s*(🔬|🧪)|\bpractical\b|the experiment for this lecture/iu;
  const SPECIAL = { summary: /^\s*📄|^\s*(summary|kurzfassung)\b/iu, wrap: /wrap-up/i, exam: /exam questions|lippincott questions/i, cards: /flashcards/i };
  const calloutTexts = (c) => [plain(c.callout.rich_text), ...(c.children || []).filter((b) => b.type === 'paragraph').map((b) => plain(b.paragraph.rich_text))].map((t) => t.trim()).filter(Boolean);
  // members-only read-more page: free lead sentence (topics) or the first 3 questions/cards (practice), the rest encrypted
  const escH = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  async function lockedSection(s, lctx) {
    if (s.kind === 'exam' || s.kind === 'cards') {
      let n = 0, cut = s.blocks.length;
      for (let i = 0; i < s.blocks.length; i++) {
        const b = s.blocks[i];
        const item = b.type === 'toggle' || /list_item/.test(b.type) || (/^heading_\d$/.test(b.type) && b[b.type].is_toggleable);
        if (item && ++n > 3) { cut = i; break; }
      }
      if (n > 3) {
        const free = await renderBlocks(s.blocks.slice(0, cut), lctx);
        const rest = await renderBlocks(s.blocks.slice(cut), lctx);
        return `${free}<p class="ma-free-note">These were the first 3 for free – the rest is for members.</p>${locker.block(rest, `The other ${s.kind === 'cards' ? 'flashcards' : 'questions'}`)}`;
      }
      return locker.block(s.html, s.kind === 'cards' ? 'These flashcards' : 'These exam questions');
    }
    return (s.lead ? `<p class="ma-lead">${escH(s.lead)}</p>` : '') + locker.block(s.html, s.kind === 'practical' ? 'The full practical' : 'The full explanation');
  }
  async function buildSubject(S) {
    const list = [];
    if (!S.databaseId) return list;
    try {
      const prow = await client.queryDatabase(S.databaseId, {
        filter: { property: 'Website', select: { equals: 'Published' } },
        sorts: [{ property: 'No.', direction: 'ascending' }],
      });
      for (const p of prow) {
        const P = p.properties;
        const full = prop.text(P.Lecture);
        const no = prop.number(P['No.']);
        const name = full.replace(/^\s*L\d+\s*[·:.\-–]\s*/, '').trim() || full;
        list.push({ id: p.id, name, no, block: prop.select(P['Topic block']) || 'Other', slug: slugify(name), files: prop.files(P[S.pdfProp]).filter((f) => S.pdfName(f.name)), midterm: prop.select(P.Midterm), book: prop.text(P['Lippincott chapter']) });
      }
    } catch (e) {
      stats.warnings.push(`${S.label} skipped – share the ${S.label} lecture tracker with the Notion connection "Mumen Anatomy Website" (${e.message.slice(0, 120)})`);
    }
    for (const lec of list) {
      const blocks = await loadBlocks(client, lec.id);
      const all = splitSections(blocks);
      const parts = []; // every public section with its full html
      let own = null, wrap = null, answer = '';
      const lctx = { ...ctx, ...S.ctx, figures: [] };
      for (const s of all) {
        if (/^\s*(🖨|✅)/u.test(s.raw) || PRIVATE_SECTION.test(s.raw)) continue;
        lctx.figures = [];
        const html = await renderBlocks(s.blocks, lctx);
        if (!html.trim() || !s.title) continue;
        if (PRACTICAL.test(s.raw)) {
          if (/not in my files yet/i.test(html)) continue; // placeholder, lab pages not added yet
          const title = s.title.replace(/^(the )?practical for this lecture\s*[—–-]\s*/i, '').replace(/^in the practical\s*[—–-]\s*P(\d+)\s*/i, 'Practical $1 — ').replace(/\s*\((lab manual|p\.)[^)]*\)\s*$/i, '').trim();
          const num = (title.match(/practical\s*(\d+)/i) || [])[1];
          const ids = parts.filter((p) => p.kind === 'practical').length;
          let lead = '';
          const co = s.blocks.find((b) => b.type === 'callout' && /💡/u.test(b.callout.icon?.emoji || '')) || s.blocks.find((b) => b.type === 'callout' && /🎯/u.test(b.callout.icon?.emoji || ''));
          if (co) lead = plain(co.callout.rich_text).replace(/^\s*(the idea in one sentence|what the lab wants from you)\s*:\s*/i, '').trim().slice(0, 420);
          let id = num ? `practical-${num}${/part ii/i.test(title) ? '-2' : ''}` : `practical${ids ? '-' + (ids + 1) : ''}`;
          while (parts.some((p) => p.id === id)) id += '-b';
          parts.push({ ...s, id, title, html, kind: 'practical', lead, keys: '', cases: (html.match(/Derive it/g) || []).length > 0 });
          continue;
        }
        if (SPECIAL.summary.test(s.raw)) { own = html; continue; }
        if (SPECIAL.wrap.test(s.raw)) {
          wrap = html;
          const ans = s.blocks.find((b) => b.type === 'callout' && /🔑/u.test(b.callout.icon?.emoji || ''));
          if (ans) answer = calloutTexts(ans).join(' ').replace(/^\s*answer to the big question\s*:\s*/i, '').trim();
          continue;
        }
        const kind = SPECIAL.exam.test(s.raw) ? 'exam' : SPECIAL.cards.test(s.raw) ? 'cards' : 'topic';
        let lead = '', keys = '', keyList = [], asks = [];
        if (kind === 'topic') {
          const para = s.blocks.find((b) => b.type === 'paragraph' && plain(b.paragraph.rich_text).trim().length > 40 && !/^\s*(fox\b|fig)/i.test(plain(b.paragraph.rich_text)) && !b.paragraph.rich_text.every((r) => r.annotations?.italic) && !(lctx.skipParagraph && lctx.skipParagraph(plain(b.paragraph.rich_text).trim(), b.paragraph.rich_text)));
          if (para) { const t = plain(para.paragraph.rich_text).trim(); const m = t.match(/^.{40,}?[.!?](?=\s|$)/s); lead = (m ? m[0] : t).slice(0, 400); }
          const tk = s.blocks.find((b) => b.type === 'callout' && /📌/u.test(b.callout.icon?.emoji || ''));
          if (tk) {
            keys = await renderBlocks(tk.children?.length ? tk.children : [tk], ctx);
            keyList = (tk.children || []).filter((b) => /list_item/.test(b.type)).map((b) => b[b.type].rich_text);
          }
          const ask = s.blocks.find((b) => b.type === 'callout' && /❗/u.test(b.callout.icon?.emoji || ''));
          if (ask) asks = (ask.children || []).filter((b) => /list_item/.test(b.type)).map((b) => plain(b[b.type].rich_text).trim());
        }
        parts.push({ ...s, html, kind, lead, keys, keyList, asks, figures: lctx.figures, icon: (s.raw.match(/^\s*(\p{Extended_Pictographic})/u) || [])[1] || '' });
      }
      lec.sub = parts.map((x) => x.id);
      lec.answer = answer;
      // Physio Anki: flashcards, exam questions and takeaways of the colloquium lectures straight from Notion
      if (S.key === 'physiology' && /^Midterm (I|II)$/.test(lec.midterm || '')) {
        const rtH = (rt = []) => rt.map((r) => { let t = escH(r.plain_text); const a = r.annotations || {}; if (a.bold) t = `<b>${t}</b>`; if (a.italic) t = `<i>${t}</i>`; return t; }).join('');
        const flat = (bl = []) => bl.flatMap((c) => { const v = c[c.type] || {}; const own = v.rich_text ? [(/list_item/.test(c.type) ? '• ' : '') + rtH(v.rich_text)] : []; return [...own, ...flat(c.children)]; }).filter((x) => x.replace(/<[^>]+>|•/g, '').trim());
        const togs = (p) => p.blocks.filter((b) => b.type === 'toggle').map((b) => [rtH(b.toggle.rich_text).trim(), flat(b.children).join('<br>'), p.id]).filter((x) => x[0] && x[1]);
        lec.anki = { cards: [], exam: [], keys: [] };
        for (const p of parts) {
          if (p.kind === 'cards') lec.anki.cards.push(...togs(p));
          else if (p.kind === 'exam') lec.anki.exam.push(...togs(p));
          else if (p.kind === 'topic' && p.keyList?.length) lec.anki.keys.push([p.title, p.keyList.map(rtH), p.id, p.asks || []]);
        }
      }
      // his own 1–2 page summary sheet(s) from the PDF property → copied into the site
      lec.pdfs = [];
      const no2 = String(lec.no ?? '').padStart(2, '0');
      for (const f of lec.files || []) {
        const href = await saveMedia(f.url, { notionFile: f.notionFile });
        if (!href || !/\.pdf$/i.test(href)) continue;
        lec.pdfs.push({ href, download: `Mumen-Uthman_${S.key === 'physiology' ? '' : S.label + '_'}L${no2}_${lec.slug}${lec.pdfs.length ? '-' + (lec.pdfs.length + 1) : ''}.pdf`, name: f.name });
      }
      // fallback: a PDF stored in the repository as pdfs/<subject>/<slug>.pdf
      const pdfDir = path.join(outDir, 'pdfs', S.key);
      if (!lec.pdfs.length) {
        const src = path.join(ROOT, 'pdfs', S.key, `${lec.slug}.pdf`);
        try {
          await access(src);
          await mkdir(pdfDir, { recursive: true });
          await copyFile(src, path.join(pdfDir, `${lec.slug}.pdf`));
          lec.pdfs.push({ href: `${siteBase}pdfs/${S.key}/${lec.slug}.pdf`, download: `Mumen-Uthman_${S.key === 'physiology' ? '' : S.label + '_'}L${no2}_${lec.slug}.pdf`, name: `${lec.slug}.pdf` });
        } catch {}
      }
      // biochemistry: when there is no sheet yet, the 2-page class sheet is made automatically from the lecture (own diagrams + takeaways)
      if (!lec.pdfs.length && S.key === 'biochemistry') {
        try {
          const qOrigin = (process.env.SITE_ORIGIN || config.siteOrigin || '').replace(/\/$/, '');
          const pageUrl = `${qOrigin}${siteBase}${S.key}/${lec.slug}/`;
          const intro0 = (all.intro || []).find((b) => b.type === 'callout' && /❓/u.test(b.callout.icon?.emoji || ''));
          const big = intro0 ? calloutTexts(intro0).map((t) => t.replace(/^\s*the big question of this lecture\s*:\s*/i, '').trim()).filter((t) => t && !/^by the end of this page/i.test(t)).join(' ') : '';
          const ok = await makeClassSheet({ outFile: path.join(pdfDir, `${lec.slug}.pdf`), lec, subject: S.label, big, parts: parts.filter((p) => p.kind === 'topic'), pageUrl, mediaDir: outDir, base: siteBase, warn: (w) => stats.warnings.push(w) });
          if (ok) lec.pdfs.push({ href: `${siteBase}pdfs/${S.key}/${lec.slug}.pdf`, download: `Mumen-Uthman_${S.key === 'physiology' ? '' : S.label + '_'}L${no2}_${lec.slug}.pdf`, name: `${lec.slug}.pdf`, auto: true, pages: ok.pages });
        } catch (e) { stats.warnings.push(`class sheet ${lec.slug}: ${e.message}`); }
      }
      if (locker.on) { // the PDF summary sheets are for members: stored encrypted, decrypted in the browser
        for (const f of lec.pdfs) {
          const rel = decodeURIComponent(f.href.slice(siteBase.length));
          const file = path.join(outDir, rel);
          try {
            await writeFile(file + '.enc', locker.bytes(await readFile(file)));
            await rm(file, { force: true });
            f.enc = f.href + '.enc';
          } catch (e) { stats.warnings.push(`could not lock PDF ${rel}: ${e.message}`); }
        }
      }
      const intro = await renderBlocks((all.intro || []).filter((b) => b.type === 'callout' && /^(❓|🌍)/u.test(b.callout.icon?.emoji || '')), ctx);
      const base = `${S.key}/${lec.slug}/`;
      // lecture video (whole lecture in one story): videos/physio-l<no>.mp4
      if (S.key === 'physiology' && lec.no != null) {
        const vslug = `physio-l${lec.no}`;
        const html = await localVideo(vslug);
        if (html) lec.video = { html, min: await mp4Minutes(path.join(ROOT, 'videos', vslug + '.mp4')) };
      }
      const crumbs = [{ label: S.label, href: `${S.key}/` }, { label: lec.block, href: `${S.key}/#${slugify(lec.block)}` }];
      const chips = [lec.no != null && `Lecture ${lec.no}`, lec.block, lec.midterm, lec.book && `Lippincott ${lec.book}`];
      await write(`${base}index.html`, layout({ site, title: lec.name, active: S.key, description: `${lec.name} – short summary, ${S.label.toLowerCase()} explained simply.`, body: physLecturePage({ site, lec, crumbs, chips, intro, own, wrap, parts, base, exam: S.exam(base), feelKey: `${S.key}/${lec.slug}`, subj: S }) }));
      const freeId = (parts.find((x) => x.kind === 'topic') || {}).id;   // the first read-more page of each lecture stays free (a taste)
      for (let i = 0; i < parts.length; i++) {
        let s = parts[i];
        if (locker.on && s.id !== freeId) s = { ...s, html: await lockedSection(s, lctx) };
        await write(`${base}${s.id}/index.html`, layout({ site, title: `${s.title} – ${lec.name}`, active: S.key, description: `${s.title} – in depth (${lec.name}).`, body: physSectionPage({ site, lec, crumbs: [...crumbs, { label: lec.name, href: base }], s, prev: parts[i - 1], next: parts[i + 1], base, exam: S.exam(`${base}${s.id}/`, true), subj: S }) }));
      }
      log(`  ✓ ${S.label}: ${lec.name}  (summary + ${parts.length} read-more pages${own ? ', own summary' : ''}${lec.pdfs.length ? `, ${lec.pdfs.length} PDF${lec.pdfs[0].auto ? ` (auto, ${lec.pdfs[0].pages} p.)` : ''}` : ''})`);
    }
    return list;
  }
  const phys = await buildSubject(SUBJECTS.physiology);
  {
    const ak = phys.filter((l) => l.anki).map((l) => ({ no: l.no, name: l.name, slug: l.slug, mid: l.midterm === 'Midterm II' ? 2 : 1, ...l.anki }));
    await write('games/physio-anki/notion.json', JSON.stringify(ak));
    log(`  ✓ Physio Anki: ${ak.length} lectures, ${ak.reduce((a, l) => a + l.cards.length + l.exam.length + l.keys.length, 0)} cards from Notion`);
  }
  const bioc = await buildSubject(SUBJECTS.biochemistry);
  if (cvm) {
    await write('games/cv-midterm/syllabus.json', JSON.stringify(cvm));
    await write('games/cv-midterm/index.html', layout({ site, title: 'Cardiovascular Midterm II – Exam Coach', active: 'physiology', description: 'Every point of the Cardiovascular Midterm II syllabus: active recall, spaced repetition, mixed exam questions and a readiness meter – linked to the lectures and heart games.', body: cvCoachPage({ site, data: cvm }) }));
  }
  try {
    const hx = JSON.parse(await readFile(path.join(ROOT, 'histology', 'data.json'), 'utf8'));
    await cp(path.join(ROOT, 'histology', 'img'), path.join(outDir, 'histology', 'img'), { recursive: true });
    await write('histology/data.json', JSON.stringify(hx));
    await write('histology/index.html', layout({ site, title: 'Splanchnohistology – histology atlas of the internal organs', active: 'histology', description: 'Interactive histology atlas of the internal organs: tap the labels on the original MU Varna seminar slides, learn every structure and quiz yourself.', body: histologyPage({ site, data: hx }) }));
    log(`  ✓ Histology atlas: ${hx.ch.length} chapters`);
  } catch (e) { stats.warnings.push('histology skipped: ' + e.message); }
  await write('physiology/index.html', layout({ site, title: 'Physiology', active: 'physiology', body: physiologyIndexPage({ site, lectures: phys }) }));
  await write('biochemistry/index.html', layout({ site, title: 'Biochemistry', active: 'biochemistry', description: 'Biochemistry lecture by lecture: short summaries, 2-page PDF class sheets, exam questions, flashcards and the Biochemistry Cycles game.', body: biochemIndexPage({ site, lectures: bioc }) }));

  // ---- Cytology reading section (own text + own schemes, in Junqueira's order) ----
  const cytoSch = JSON.parse(await readFile(path.join(ROOT, 'cytology', 'schemes.json'), 'utf8'));
  await write('cytology/index.html', layout({ site, title: 'Cytology & general histology – short chapters', active: 'cytology', description: 'Cytology and general histology in short, clear chapters following Junqueira’s Basic Histology and the MU Varna syllabus: the cell, nucleus, epithelium, connective tissue, cartilage, bone, nerve, muscle, blood and hemopoiesis – with schemes, must-know points and exam questions.', body: cytologyIndexPage({ site, chapters: CYTO_CHAPTERS, locked: locker.on }) }));
  for (const [i, ch] of CYTO_CHAPTERS.entries()) {
    await write(`cytology/${ch.slug}/index.html`, layout({ site, title: `${ch.title} – Cytology`, active: 'cytology', description: ch.lead, body: cytologyChapterPage({ site, ch, prev: CYTO_CHAPTERS[i - 1], next: CYTO_CHAPTERS[i + 1], FIGS: CYTO_FIGS, SCH: cytoSch, leeds: CYTO_LEEDS[ch.slug] || [], photos: CYTO_PHOTOS[ch.slug] || [], locker, video: await localVideo('cyto-' + ch.slug) }) }));
  }
  await write('cytology/exam-plan/index.html', layout({ site, title: 'Cytology exam checklist – MU Varna, 1st year', active: 'cytology', description: 'Day-by-day checklist for the cytology, general histology and embryology exam at MU Varna: all 114 syllabus questions and where to find each one.', body: cytoPlanPage({ site, cyto: CYTO_CHAPTERS, embryo: EMBRYO_CHAPTERS }) }));
  log(`  ✓ Cytology: ${CYTO_CHAPTERS.length} chapters`);

  // ---- Embryology: step-by-step chapters (own text, own drawings) + the game Embryo Journey ----
  {
    const ST = globalThis.EMBRYO_DATA.ST, N = EMBRYO_CHAPTERS.length;
    // real pictures: the copy in assets/embryology always works; photos get a sharper copy from Wikimedia Commons when the build can fetch it
    const src = {};
    for (const [k, f] of Object.entries(EMBRYO_FILES)) {
      src[k] = `${base}assets/embryology/${k}.webp`;
      if (!f.big) continue;
      const nm = f.c.replace(/ /g, '_'), m = createHash('md5').update(nm).digest('hex'), enc = encodeURIComponent(nm);
      const got = await saveMedia(`https://upload.wikimedia.org/wikipedia/commons/thumb/${m[0]}/${m.slice(0, 2)}/${enc}/${f.big}px-${enc}`, { notionFile: false });
      if (got.startsWith(base)) src[k] = got;
    }
    await write('embryology/index.html', layout({ site, title: 'Embryology step by step – weeks 1 to 8 made simple', active: 'embryology', description: 'General embryology in short, simple chapters with step-by-step pictures: fertilization, blastocyst, implantation, gastrulation, neural tube, somites, folding, germ layers, placenta, twins and birth defects.', body: embryologyIndexPage({ src, site, chapters: EMBRYO_CHAPTERS, locked: locker.on }) }));
    for (const [i, ch] of EMBRYO_CHAPTERS.entries()) {
      await write(`embryology/${ch.slug}/index.html`, layout({ site, title: `${ch.title} – Embryology`, active: 'embryology', description: ch.lead, body: embryologyChapterPage({ src, site, ch, total: N, prev: EMBRYO_CHAPTERS[i - 1], next: EMBRYO_CHAPTERS[i + 1], station: (ST.find((s) => s.read === ch.slug) || {}).id, locker, video: await localVideo('emb-' + ch.slug) }) }));
    }
    await write('games/embryo-journey/index.html', layout({ site, title: 'Embryo Journey – embryology game', active: 'games', description: 'Embryology game: grow an embryo from fertilization to week 8, learn what happens in each phase and rebuild the whole film from memory.', body: embryoGamePage({ site, chapters: EMBRYO_CHAPTERS, stations: ST }) }));
    log(`  ✓ Embryology: ${N} chapters + Embryo Journey`);
  }

  // ---- Little Doctors: games for children ----
  {
    const h = createHash('md5'), dir = path.join(ROOT, 'assets', 'kids');
    for (const f of (await readdir(dir, { recursive: true })).filter((f) => /\.\w+$/.test(f)).sort()) h.update(await readFile(path.join(dir, f)));
    await write('games/little-doctors/index.html', layout({ site, title: 'Little Doctors – human body games for children', active: 'games', description: 'Five spoken anatomy games for children from 5 years: tap and listen, bone puzzle, my clinic, body trip and a language game in English, German and Arabic. With Latin names, no reading needed, no ads.', body: kidsPage({ site, v: h.digest('hex').slice(0, 8) }) }));
    log('  ✓ Little Doctors (kids)');
  }

  // ---- Physics: exam chapters (own text + own drawings) + the game Physics Anki (cards come from the same chapters) ----
  {
    const N = PHYSICS_CHAPTERS.length;
    await write('physics/index.html', layout({ site, title: 'Medical physics for the exam – short chapters', active: 'physics', description: 'Medical physics and biophysics for first-year students: centrifugation, levers, sound, viscosity, surface tension, breathing, ECG, optics, the eye, microscope, X-rays, radioactivity and dosimetry – with drawings, formulas, MCQs and oral questions.', body: physicsIndexPage({ site, chapters: PHYSICS_CHAPTERS, locked: locker.on }) }));
    for (const [i, ch] of PHYSICS_CHAPTERS.entries()) {
      await write(`physics/${ch.slug}/index.html`, layout({ site, title: `${ch.title} – Physics`, active: 'physics', description: ch.lead, body: physicsChapterPage({ site, ch, total: N, prev: PHYSICS_CHAPTERS[i - 1], next: PHYSICS_CHAPTERS[i + 1], FIGS: PHYSICS_FIGS, locker }) }));
    }
    await write('games/physics-anki/index.html', layout({ site, title: 'Physics Anki – flashcards for the medical physics exam', active: 'games', description: 'Spaced-repetition game for the medical physics exam: MCQ part and oral part, mock test, oral draw and a plan built from your exam date.', body: physicsAnkiPage() }));
    await write('games/physics-anki/cards.json', JSON.stringify(PHYSICS_CHAPTERS.map(({ no, slug, short, icon, mcq, facts, why, keys, oral }) => ({ no, slug, name: short, icon, mcq, facts, why, keys, oral }))));
    log(`  ✓ Physics: ${N} chapters + Physics Anki`);
  }

  // ---- visitor progress page ----
  const allTopics = [
    ...topics.map((t) => ({ key: `anatomy/${t.slug}`, name: t.name, group: `Anatomy · ${t.region}`, href: `topics/${t.slug}/` })),
    ...phys.map((l) => ({ key: `physiology/${l.slug}`, name: l.name, group: `Physiology · ${l.block}`, href: `physiology/${l.slug}/` })),
    ...bioc.map((l) => ({ key: `biochemistry/${l.slug}`, name: l.name, group: `Biochemistry · ${l.block}`, href: `biochemistry/${l.slug}/` })),
    ...CYTO_CHAPTERS.map((c) => ({ key: `cytology/${c.slug}`, name: c.title, group: `Cytology · ${c.part}`, href: `cytology/${c.slug}/` })),
    ...EMBRYO_CHAPTERS.map((c) => ({ key: `embryology/${c.slug}`, name: c.title, group: `Embryology · ${c.part}`, href: `embryology/${c.slug}/` })),
    ...PHYSICS_CHAPTERS.map((c) => ({ key: `physics/${c.slug}`, name: c.title, group: `Physics · ${c.part}`, href: `physics/${c.slug}/` })),
  ];
  // (the progress page itself is written at the end, when every page and game is known)

  // ---- about ----
  let aboutHtml = '';
  const aboutNotion = find('child_page', config.pages.about);
  if (aboutNotion) {
    const blocks = await loadBlocks(client, aboutNotion.id);
    const secs = splitSections(blocks);
    aboutHtml = await renderBlocks((secs.intro || []).filter((b) => !isPrivateCallout(b)), ctx);
    for (const s of secs) {
      const h = await renderBlocks(s.blocks, ctx);
      if (h.trim()) aboutHtml += `<h2>${s.title}</h2>${h}`;
    }
  }
  let explorer = null;
  // ---- games (decks in games/decks.json, pin plates in games/pins.json + games/plates/) ----
  try {
    const readJson = async (f) => JSON.parse(await readFile(path.join(ROOT, 'games', f), 'utf8'));
    const decks = ((await readJson('decks.json')).decks || []).filter((d) => d.id && d.title && Array.isArray(d.items) && d.items.length);
    const okPlate = (p) => p.id && p.image && Array.isArray(p.pins) && p.pins.length;
    const hy = ((await readJson('high-yield.json').catch(() => ({}))).structures || []).map((h) => h.toLowerCase());
    const facts = await readJson('facts.json').catch(() => ({}));
    const markHy = (list, dir) => list.filter(okPlate).map((p) => ({ ...p, dir, pins: p.pins.map((q) => ({ ...q, hy: hy.some((h) => q.answer.toLowerCase().includes(h)), ...(facts[q.answer] ? { fact: facts[q.answer] } : {}) })) }));
    const plates = markHy((await readJson('pins.json')).plates || [], 'plates');
    let cadaver = [];
    try { cadaver = markHy((await readJson('cadaver.json')).plates || [], 'cadaver'); } catch {}
    await cp(path.join(ROOT, 'games', 'plates'), path.join(outDir, 'games', 'plates'), { recursive: true });
    if (cadaver.length) await cp(path.join(ROOT, 'games', 'cadaver'), path.join(outDir, 'games', 'cadaver'), { recursive: true });
    const gdesc = 'Anatomy games – spelling challenge and clip-test pin practice.';
    const m3d = await buildMuscle3d(ROOT, outDir, (w) => stats.warnings.push(w));
    // ---- 3D Body Explorer: whole Z-Anatomy body, search by Latin name ----
    try {
      explorer = await buildExplorer(ROOT, outDir, (w) => stats.warnings.push(w));
      if (explorer) {
        await copyFile(path.join(ROOT, 'games', 'explorer', 'topics.json'), path.join(outDir, 'explore', 'data', 'topics.json')).catch(() => {});
        await write('explore/index.html', layout({ site, title: '3D Body Explorer – search any structure in Latin', active: 'explore', description: 'Explore the whole human body in 3D: skeleton, muscles, joints and ligaments. Search a structure by its Latin name and learn the main facts and clinical pearls.', body: explorePage({ site, stats: explorer }) }));
        log(`  ✓ 3D Body Explorer: ${explorer.structures} structures, ${explorer.withClin} with clinical notes, ${(explorer.bytes / 1e6).toFixed(1)} MB`);
      }
    } catch (e) { explorer = null; stats.warnings.push('3d body explorer skipped: ' + e.message); }
    if (m3d.length) await write('games/muscle-3d/index.html', layout({ site, title: '3D muscles – name it in Latin', active: 'games', description: 'Turn a 3D model, name the muscle in Latin and learn origin, insertion and innervation.', body: muscle3dPage({ site, regions: m3d.filter((r) => !r.hidden) }) }));
    for (const r of m3d) log(`  ✓ 3D ${r.title}: ${r.n} muscles, ${(r.bytes / 1e6).toFixed(1)} MB`);
    // ---- Learn the Plexus: one JSON per plexus in games/plexus/ ----
    let plexus = [];
    try {
      plexus = await loadPlexuses(ROOT, (w) => stats.warnings.push(w));
      if (plexus.length) await write('games/learn-the-plexus/index.html', layout({ site, title: 'Learn the Plexus – interactive Plexus brachialis', active: 'games', description: 'Interactive schematic of the Plexus brachialis: roots, trunks, divisions, cords and terminal nerves in Latin – click to learn, then name the hidden label.', body: plexusPage({ site, plexuses: plexus, planned: PLEXUS_PLANNED }) }));
    } catch (e) { stats.warnings.push('learn the plexus skipped: ' + e.message); }
    // ---- Arterial Tree: games/arteries/tree.json ----
    let arteries = null;
    try {
      arteries = JSON.parse(await readFile(path.join(ROOT, 'games', 'arteries', 'tree.json'), 'utf8'));
      await write('games/arterial-tree/index.html', layout({ site, title: 'Arterial Tree – draw the arteries of the body step by step', active: 'games', description: 'Learn the arteries of the whole body by drawing them step by step from the heart to the terminal branches – with what each branch supplies, why it matters and spaced repetition.', body: arteriesPage({ site, data: arteries }) }));
    } catch (e) { arteries = null; stats.warnings.push('arterial tree skipped: ' + e.message); }
    // ---- Venous Tree + Nerve Tree: games/veins/tree.json, games/nerves/tree.json ----
    let veins = null;
    try {
      veins = JSON.parse(await readFile(path.join(ROOT, 'games', 'veins', 'tree.json'), 'utf8'));
      await write('games/venous-tree/index.html', layout({ site, title: 'Venous Tree – learn the veins of the body back to the heart', active: 'games', description: 'Learn the veins of the whole body as drainage trees ending in the right atrium – what each vein drains, why it matters, and spaced repetition.', body: veinsPage({ site, data: veins }) }));
    } catch (e) { veins = null; stats.warnings.push('venous tree skipped: ' + e.message); }
    let nervemaster = null;
    try {
      nervemaster = JSON.parse(await readFile(path.join(ROOT, 'games', 'nerve-master', 'nerves.json'), 'utf8'));
      await write('games/nerve-master/index.html', layout({ site, title: 'Nerve Master – master the nerves of the body like a clinician', active: 'games', description: 'Master 27 key nerves: roots, course, muscles, skin areas and lesions – then diagnose patients in the Neuro Clinic. With stars, ranks and spaced reviews.', body: nerveMasterPage({ site, data: nervemaster }) }));
      await write('games/nerve-tree/index.html', `<!doctype html><meta charset="utf-8"><title>Nerve Master</title><meta http-equiv="refresh" content="0; url=${site.base}games/nerve-master/"><link rel="canonical" href="${site.base}games/nerve-master/"><a href="${site.base}games/nerve-master/">The Nerve Tree is now Nerve Master ›</a>`);
    } catch (e) { nervemaster = null; stats.warnings.push('nerve master skipped: ' + e.message); }
    // ---- Cranial Nerve Metro: games/cranial/nerves.json ----
    let cranial = null;
    try {
      cranial = JSON.parse(await readFile(path.join(ROOT, 'games', 'cranial', 'nerves.json'), 'utf8'));
      await write('games/cranial-nerves/index.html', layout({ site, title: 'Cranial Nerve Metro – routes, foramina and clinic of the 12 cranial nerves', active: 'games', description: 'Learn the 12 cranial nerves as metro lines: nuclei, route, foramina, muscles, tests and clinical cases – with spaced repetition.', body: cranialPage({ site, data: cranial }) }));
    } catch (e) { cranial = null; stats.warnings.push('cranial nerve metro skipped: ' + e.message); }
    await write('games/heart-games/index.html', layout({ site, title: 'Heart Physiology Games – conduction, ECG, cardiac cycle and cardiac output', active: 'games', description: 'Games for the heart physiology lectures: build the action potentials, read ECG strips, open the valves on a live pressure curve and predict cardiac output in patient cases – then rebuild each lecture from memory.', body: heartGamesPage({ site }) }));
    await write('games/biochem-cycles/index.html', layout({ site, title: 'Biochemistry Cycles – learn every metabolic pathway by heart', active: 'games', description: 'Glycolysis, Krebs cycle, respiratory chain, gluconeogenesis, glycogen, pentose phosphate pathway, β-oxidation, ketone bodies, fatty acid synthesis and the urea cycle as a game: order the steps, name the enzymes, count the ATP and rebuild each cycle from memory.', body: biochemCyclesPage({ site }) }));
    try { // locked pack (real past questions + practical photos), AES-GCM encrypted, unlocked in the browser
      await cp(path.join(ROOT, 'games', 'parasitology'), path.join(outDir, 'games', 'parasite-hunter', 'pack'), { recursive: true });
    } catch (e) { stats.warnings.push('parasitology pack skipped: ' + e.message); }
    await write('games/parasite-hunter/index.html', layout({ site, title: 'Parasite Hunter – Medical Parasitology game', active: 'games', description: 'Medical parasitology game: parasite cards, classification tree, life cycles, who-am-I, spot the difference, practical exam trainer and a 45-question colloquium simulation.', body: parasitologyPage({ site }) }));
    try { // Cyto Exam Arena: locked picture pack (real past-exam pictures), AES-GCM encrypted, unlocked in the browser
      await cp(path.join(ROOT, 'games', 'cyto', 'pack'), path.join(outDir, 'games', 'cyto-exam', 'pack'), { recursive: true });
    } catch (e) { stats.warnings.push('cyto pack skipped: ' + e.message); }
    let anki = null;
    try { // Anatomy Anki: pictures + maps rendered from the 3D body (games/tools/render_anatomy_anki.py), cards from games/anatomy-anki/data.json
      const src = path.join(ROOT, 'games', 'anatomy-anki'), dst = path.join(outDir, 'games', 'anatomy-anki'), raw = await readFile(path.join(src, 'data.json'), 'utf8'), D = JSON.parse(raw);
      const v = createHash('md5').update(raw).update(await readFile(path.join(ROOT, 'assets', 'anatomy-anki.js'))).digest('hex').slice(0, 8);
      await mkdir(dst, { recursive: true }); await copyFile(path.join(src, 'data.json'), path.join(dst, 'data.json')); await cp(path.join(src, 'img'), path.join(dst, 'img'), { recursive: true });
      const st = Object.values(D.st);
      anki = { cards: st.length + 2 * st.filter((s) => s.n).length + D.cards.length, structures: st.length, pictures: Object.values(D.scenes).filter((s) => s.d !== '_body').length };
      await write('games/anatomy-anki/index.html', layout({ site, title: 'Anatomy Anki – learn the whole body with pictures and spaced repetition', active: 'games', description: `Spaced-repetition flashcards for the anatomy final exam, also for beginners: ${anki.structures} structures in ${anki.pictures} 3D pictures, short answers that explain why, mock exam and statistics.`, body: anatomyAnkiPage({ v, topics: topics.map((t) => t.slug) }) }));
      log(`  ✓ Anatomy Anki: ${anki.cards} cards, ${anki.pictures} pictures`);
    } catch (e) { anki = null; stats.warnings.push('anatomy anki skipped: ' + e.message); }
    try { // Physio Anki: hand-written cards (core.json) + Notion cards (notion.json, written above)
      await mkdir(path.join(outDir, 'games', 'physio-anki'), { recursive: true });
      await copyFile(path.join(ROOT, 'games', 'physio-anki', 'core.json'), path.join(outDir, 'games', 'physio-anki', 'core.json'));
      await write('games/physio-anki/index.html', layout({ site, title: 'Physio Anki – golden flashcards for Physiology Colloquium 1 and 2', active: 'games', description: 'Spaced-repetition flashcards for physiology colloquium 1 (membranes, nerves, ANS, muscle) and colloquium 2 (cardiovascular): why-cards, key points, exam MCQs, explain-it questions and practicals, planned from your colloquium date.', body: physioAnkiPage({ site, lecs: phys.filter((l) => /^Midterm (I|II)$/.test(l.midterm || '')) }) }));
    } catch (e) { stats.warnings.push('physio anki skipped: ' + e.message); }
    await write('games/cyto-anki/index.html', layout({ site, title: 'Cyto Anki – spaced-repetition flashcards for the cytology exam', active: 'games', description: 'Anki-style flashcards for cytology, general histology and embryology with a plan built from your exam date.', body: cytoAnkiPage({ site }) }).replace('<head>', '<head>\n<meta name="robots" content="noindex,nofollow">'));
    await write('games/cyto-exam/index.html', layout({ site, title: 'Cyto Exam Arena – cytology, general histology and embryology exam trainer', active: 'games', description: 'Train the cytology exam: multiple-choice questions with explanations, real exam pictures, written definitions with keyword check and an oral ticket simulator for every syllabus topic.', body: cytoPage({ site }) }).replace('<head>', '<head>\n<meta name="robots" content="noindex,nofollow">'));
    let quran = '';
    try { quran = quranSection(await buildQuran(ROOT, outDir, (w) => stats.warnings.push(w))); } catch (e) { stats.warnings.push('quran skipped: ' + e.message); }
    await write('prayer-times/index.html', layout({ site, title: 'Prayer times and the Quran verse of the day', active: '', description: 'Islamic prayer times (Fajr, Dhuhr, Asr, Maghrib, Isha) for your city with Qibla direction, one Quran verse explained in simple English every day, and the whole Quran in Arabic and English.', body: prayerPage(quran) }));
    // ---- Clip Test Coach: every clippable structure from pins, cadaver photos, plexus schematics and spaces ----
    let clipcoach = null;
    try {
      clipcoach = await buildClipTest(ROOT, (w) => stats.warnings.push(w));
      await write('games/clip-test-coach/index.html', layout({ site, title: 'Clip Test Coach – are you ready for the practical test?', active: 'games', description: 'Step-by-step path through every structure of the anatomy clip test with Latin spelling, a 60-second simulation and a readiness score.', body: clipCoachPage({ site, data: clipcoach }) }));
    } catch (e) { clipcoach = null; stats.warnings.push('clip test coach skipped: ' + e.message); }
    let clipwords = null;
    try {
      clipwords = JSON.parse(await readFile(path.join(ROOT, 'games', 'clipwords', 'words.json'), 'utf8'));
      await write('games/clip-words/index.html', layout({ site, title: 'Clip Words – write every Latin name of the clip test', active: 'games', description: 'Latin spelling trainer for the anatomy clip test: head, neck, back, thorax, abdomen and pelvis sorted by region, most likely clips first, 60-second simulation.', body: clipWordsPage({ site, data: clipwords }) }));
    } catch (e) { clipwords = null; stats.warnings.push('clip words skipped: ' + e.message); }
    quickGames = [
      { name: 'Pin test', href: 'games/pin-test/', subject: 'anatomy', year: 1, ids: plates.map((p) => p.id) },
      { name: '3D muscles', href: 'games/muscle-3d/', subject: 'anatomy', year: 1, ids: m3d.filter((r) => !r.hidden).map((r) => 'm3d-' + r.slug) },
      { name: 'Name it!', href: 'games/name-it/', subject: 'anatomy', year: 1, ids: decks.map((d) => d.id) },
      { name: 'Real cadaver clip test', href: 'games/cadaver-clip-test/', subject: 'anatomy', year: 2, ids: cadaver.map((p) => p.id).filter(Boolean) },
    ].filter((q) => q.ids.length);
    await write('games/index.html', layout({ site, title: 'Games', active: 'games', description: gdesc, body: gamesHubPage({ site, decks, plates, cadaver, m3d: m3d.filter((r) => !r.hidden), plexus, cranial, clipcoach, arteries, veins, nervemaster, clipwords, heart: true, anki }) }));
    await write('games/name-it/index.html', layout({ site, title: 'Name it! – anatomy spelling game', active: 'games', description: 'Read the clue, type the anatomical term.', body: nameItPage({ site, decks }) }));
    await write('games/pin-test/index.html', layout({ site, title: 'Pin test – clip-test practice', active: 'games', description: 'Name the pinned muscle – practise for the anatomy clip test.', body: pinTestPage({ site, plates }) }));
    // ---- private Cadaver Atlas: encrypted files in games/atlas (AES-GCM, unlocked in the browser by password) ----
    try {
      const atlasDir = path.join(ROOT, 'games', 'atlas');
      const page = await readFile(path.join(atlasDir, 'page.html'), 'utf8');
      await cp(atlasDir, path.join(outDir, 'games', 'cadaver-atlas'), { recursive: true, filter: (f) => !f.endsWith('page.html') });
      await write('games/cadaver-atlas/index.html', page.replaceAll('__BASE__', base));
    } catch (e) { stats.warnings.push('cadaver atlas skipped: ' + e.message); }
    // ---- private Practical Cadaver: our dissection videos + clip test (encrypted, same method as the atlas) ----
    try {
      const pDir = path.join(ROOT, 'games', 'practical');
      const page = await readFile(path.join(pDir, 'page.html'), 'utf8');
      await cp(pDir, path.join(outDir, 'games', 'practical-cadaver'), { recursive: true, filter: (f) => !f.endsWith('page.html') });
      await write('games/practical-cadaver/index.html', page.replaceAll('__BASE__', base));
    } catch (e) { stats.warnings.push('practical cadaver skipped: ' + e.message); }
    // ---- private Arthrology Colloquium game (encrypted in the page, AES-GCM + PBKDF2) ----
    try {
      const page = await readFile(path.join(ROOT, 'games', 'arthrology', 'page.html'), 'utf8');
      await write('games/arthrology-colloquium/index.html', page.replaceAll('__BASE__', base));
      await cp(path.join(ROOT, 'games', 'arthrology', 'jointlab.js'), path.join(outDir, 'games', 'arthrology-colloquium', 'jointlab.js'));
    } catch (e) { stats.warnings.push('arthrology colloquium skipped: ' + e.message); }
    if (cadaver.length) await write('games/cadaver-clip-test/index.html', layout({ site, title: 'Real cadaver clip test', active: 'games', description: 'Clip-test practice on real dissection-hall photos.', body: pinTestPage({ site, plates: cadaver, cadaver: true }) }));
  } catch (e) {
    stats.warnings.push('games skipped: ' + e.message);
  }
  await write('about/index.html', layout({ site, title: 'About me', fullTitle: 'Mumen Uthman – medical student, creator of Mumen Anatomy', description: 'Mumen Uthman is a medical student and the creator of Mumen Anatomy: anatomy and physiology explained simply, with 3D models and clip-test games.', active: 'about', body: aboutPage({ site, html: aboutHtml }) }));
  await write('donate/index.html', layout({ site, title: 'Donate', active: 'donate', description: 'Support Mumen Anatomy with a coffee, help women and children in Sbeineh camp, or support my studies.', body: donatePage({ site }) }));
  await write('lessons/index.html', layout({ site, title: 'Book a private lesson', active: 'lessons', description: 'Book a private anatomy or physiology lesson with Mumen Uthman: €30 per hour, or a small group lesson (up to 5 students) for €10 per seat. Pick a free time and pay by PayPal or Revolut.', body: lessonsPage({ site, endpoint: process.env.BOOKING_ENDPOINT || (config.booking && config.booking.endpoint) || '' }) }));
  const membersEndpoint = process.env.BOOKING_ENDPOINT || (config.booking && config.booking.endpoint) || '';
  if (!site.members) await write('membership/index.html', `<!doctype html><meta charset="utf-8"><title>Donate</title><meta http-equiv="refresh" content="0; url=${site.base}donate/"><a href="${site.base}donate/">Donate ›</a>`);
  else await write('membership/index.html', layout({ site, title: 'Membership – Games pass and Full pass', active: 'membership', description: 'Mumen Anatomy membership: the Games pass (€10 for 3 months, all games) or the Full pass (€30 for a whole year, everything). Pay once by PayPal or Revolut – no automatic renewal.', body: membershipPage({ site, endpoint: membersEndpoint }) }));
  if (site.members) await write('account/index.html', layout({ site, title: 'Log in – my pass', active: 'membership', description: 'Log in to Mumen Anatomy with your email and a 6-digit code.', body: accountPage({ site, endpoint: membersEndpoint }) }));
  if (site.members) await write('study-partner/index.html', layout({ site, title: 'Study partner – revise together, 1:1', active: 'partner', description: 'Find a study partner on Mumen Anatomy: get matched 1:1 with another medical student and revise anatomy, histology, physiology or biochemistry together online.', body: partnerPage({ site, endpoint: membersEndpoint, discord: config.community?.discord || '' }) }));
  await write('support/index.html', layout({ site, title: 'Psychological support and motivation', active: 'support', description: 'Psychological support and motivation for medical students: write an email to ask for support, or find a helpline and university counselling.', body: supportPage({ site }) }));
  await write('index.html', layout({ site, active: 'home', description: `${site.tagline} Made by Mumen Uthman, medical student – anatomy and physiology summaries, a 3D body explorer and clip-test games.`, body: homePage({ site, regions, topics, phys, bioc, explorer }) }));
  if (!(config.legal?.address || []).filter(Boolean).length) stats.warnings.push('Impressum: no postal address yet (site.config.json → legal.address) – required by German law');
  await write('impressum/index.html', layout({ site, title: 'Impressum', description: 'Impressum (legal notice) of Mumen Anatomy – Mumen Uthman.', body: impressumPage({ site, legal: config.legal }) }));
  await write('privacy/index.html', layout({ site, title: 'Privacy policy', description: 'Privacy policy (Datenschutzerklärung) of Mumen Anatomy: no tracking, no cookies – what happens with your data when you book a lesson or buy a pass.', body: privacyPage({ site, legal: config.legal }) }));
  await write('404.html', layout({ site, title: 'Not found', body: notFoundPage({ site }) }));
  await writeFile(path.join(outDir, '.nojekyll'), '');

  // ---- My progress: Physikum dashboard (needs the list of all chapters and games) ----
  {
    const group = (k) => /(^|\/)topics\//.test(k) ? 'anatomy' : /^physiology\//.test(k) ? 'physiology' : /^biochemistry\//.test(k) ? 'biochemistry' : /^(cytology|embryology)\//.test(k) ? 'histology' : /^physics\//.test(k) ? 'physics' : '';
    const reading = {};
    for (const k of readKeys) { const g = group(k.replace(site.base, '')); if (g) (reading[g] ||= []).push(k); }
    const quick = quickGames;
    await write('progress/index.html', layout({ site, title: 'My progress – how ready am I for the Physikum?', active: 'progress', description: 'Your study dashboard: how much of anatomy, histology, physiology and biochemistry you already know, what to train next and how ready you are for the Physikum.', body: progressPage({ site, allTopics, reading, quick }) }));
  }

  // ---- sitemap + robots (helps Google find every page) ----
  const origin = (process.env.SITE_ORIGIN || config.siteOrigin || '').replace(/\/$/, '');
  if (origin) {
    const urls = ['', ...(site.members ? ['membership/', 'study-partner/'] : []), 'support/', 'explore/', 'games/', 'games/anatomy-anki/', 'games/learn-the-plexus/', 'games/arterial-tree/', 'games/venous-tree/', 'games/nerve-master/', 'games/clip-words/', 'games/cranial-nerves/', 'games/clip-test-coach/', 'games/heart-games/', 'games/parasite-hunter/', 'games/cv-midterm/', 'histology/', 'prayer-times/', 'games/name-it/', 'games/pin-test/', 'games/cadaver-clip-test/', 'games/muscle-3d/', 'about/', 'lessons/', 'donate/', 'impressum/', 'privacy/', 'physiology/', ...regions.map((r) => `regions/${r.slug}/`), ...topics.map((t) => `topics/${t.slug}/`), ...phys.flatMap((l) => [`physiology/${l.slug}/`, ...(l.sub || []).map((x) => `physiology/${l.slug}/${x}/`)]), 'biochemistry/', 'games/biochem-cycles/', 'cytology/', 'cytology/exam-plan/', ...CYTO_CHAPTERS.map((c) => `cytology/${c.slug}/`), 'games/embryo-journey/', 'games/little-doctors/', 'embryology/', ...EMBRYO_CHAPTERS.map((c) => `embryology/${c.slug}/`), 'games/physics-anki/', 'physics/', ...PHYSICS_CHAPTERS.map((c) => `physics/${c.slug}/`), ...bioc.flatMap((l) => [`biochemistry/${l.slug}/`, ...(l.sub || []).map((x) => `biochemistry/${l.slug}/${x}/`)])];
    const today = new Date().toISOString().slice(0, 10);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((p) => `  <url><loc>${origin}${base}${p}</loc><lastmod>${today}</lastmod></url>`)
      .join('\n')}\n</urlset>\n`;
    await writeFile(path.join(outDir, 'sitemap.xml'), xml);
    await writeFile(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}${base}sitemap.xml\n`);
  }

  log(`Done: ${stats.pages} pages, ${topics.length} topics, ${stats.images} images, ${stats.videos} videos.`);
  for (const w of stats.warnings) log((process.env.GITHUB_ACTIONS ? '::warning::' : '  ! ') + w);
  return { stats, topics, regions, site, phys, bioc };
}

// Run from the command line
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  build({ client: createNotionClient(process.env.NOTION_TOKEN) }).catch((e) => {
    console.error('Build failed:', e.message);
    if (process.env.GITHUB_ACTIONS) console.log(`::error title=Build failed::${String(e.message).replace(/\n/g, ' ')}`);
    process.exit(1);
  });
}
