import { checklistPanel, chapterTicks, questionList, rowTicks, tickScript } from '../cytology/ticks.mjs';
import { FILES as EM_FILES, VIEWS as EM_VIEWS, viewsOf as emViews, kindOf as emKind, commonsPage as emCommons } from '../embryology/real.mjs';
import { createHash } from 'node:crypto';
import { esc, formatDate, slugify } from './render.mjs';

export const FEELINGS = [
  ['bad', '😟', 'Bad'],
  ['unsure', '😕', 'Unsure'],
  ['ok', '😐', 'OK'],
  ['good', '🙂', 'Good'],
  ['strong', '💪', 'Strong'],
];

function feelWidget(key, name, href) {
  return `<div class="feel" data-key="${esc(key)}" data-name="${esc(name)}" data-href="${esc(href)}">
  <span class="feel-label">How well do you know this?</span>
  <div class="feel-btns" role="group" aria-label="How well do you know this topic?">
    ${FEELINGS.map(([v, e, l]) => `<button type="button" data-v="${v}" aria-pressed="false"><span aria-hidden="true">${e}</span> ${l}</button>`).join('')}
  </div>
  <span class="feel-note">Saved only in this browser · <a href="__BASE__progress/">My progress</a></span>
</div>`;
}

// Who stands behind the site – tells Google that "Mumen Uthman" and this website belong together.
const LESSON_GROUP = 'https://chat.whatsapp.com/H0m6wRgkIpc6Shq7w3oaTC?mode=gi_t';
const COMMUNITY = 'https://chat.whatsapp.com/H0SbSjHP0yfFBNV2yWgwD7';

const OWNER = {
  name: 'Mumen Uthman',
  alternateName: ['Mumen Othman', 'مؤمن عثمان'],
  sameAs: ['https://www.instagram.com/mumen_uthman/'],
};

function structuredData(site) {
  const home = `https://mumen313.github.io${site.base}`;
  const person = {
    '@type': 'Person',
    '@id': `${home}about/#mumen-uthman`,
    name: OWNER.name,
    alternateName: OWNER.alternateName,
    url: `${home}about/`,
    image: `${home}assets/logo.jpg`,
    jobTitle: 'Medical student',
    description: 'Mumen Uthman is a medical student and the creator of Mumen Anatomy – anatomy and physiology explained simply, with 3D models and clip-test games.',
    knowsAbout: ['Anatomy', 'Physiology', 'Medicine'],
    sameAs: OWNER.sameAs,
  };
  const website = {
    '@type': 'WebSite',
    '@id': `${home}#website`,
    name: site.name,
    alternateName: ['Mumen Anatomy by Mumen Uthman', 'Mumen Uthman Anatomy'],
    url: home,
    description: site.tagline,
    inLanguage: 'en',
    author: { '@id': person['@id'] },
    creator: { '@id': person['@id'] },
    publisher: { '@id': person['@id'] },
  };
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [website, person] }).replace(/</g, '\\u003c');
}

export function layout({ site, title, description, body, active = '', depthBase, fullTitle }) {
  const u = (p = '') => site.base + p;
  const pageTitle = fullTitle || (title ? `${title} · ${site.name}` : `${site.name} – by ${OWNER.name}`);
  const nav = [
    ['', 'Anatomy', 'home'],
    ['explore/', '3D Body', 'explore'],
    // subjects grouped by study year at MU Varna; anatomy runs through both years, so it stays outside
    { label: '1st year', items: [
      ['cytology/', 'Cytology', 'cytology'],
      ['embryology/', 'Embryology', 'embryology'],
      ['histology/', 'Splanchnohistology', 'histology'],
      ['physics/', 'Physics', 'physics'],
    ] },
    { label: '2nd year', items: [
      ['physiology/', 'Physiology', 'physiology'],
      ['biochemistry/', 'Biochemistry', 'biochemistry'],
    ] },
    ['games/', 'Games', 'games'],
    ['progress/', 'My progress', 'progress'],
    ...(site.members ? [['study-partner/', 'Study partner 🤝', 'partner'], ['membership/', 'Membership ⭐', 'membership']] : []),
    ['support/', 'Support 💚', 'support'],
    ['lessons/', 'Book a lesson', 'lessons'],
    ['about/', 'About me', 'about'],
    ['donate/', 'Donate ☕', 'donate'],
  ];
  const navLink = ([p, l, k]) => `<a href="${u(p)}"${k === active ? ' aria-current="page"' : ''}>${l}</a>`;
  const navItem = (n) => n.items
    ? `<details class="nav-year${n.items.some((i) => i[2] === active) ? ' on' : ''}" name="nav-year"><summary>${n.label}</summary><div class="nav-menu">${n.items.map(navLink).join('')}</div></details>`
    : navLink(n);
  const brandMark = true
    ? `<img class="logo" src="${u('assets/logo-64.png?v=2')}" alt="" width="44" height="44">`
    : `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 9 L15 15 L22 9 M15 15 L15 24 M15 19 L10 23 M15 19 L20 23" fill="none" stroke="var(--nerve)" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title>
<script>if(/[?&]embed=1/.test(location.search))document.documentElement.classList.add('embed')</script>
<meta name="description" content="${esc(description || site.tagline)}">
${site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}">\n` : ''}<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(description || site.tagline)}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:type" content="website">
<meta name="author" content="${OWNER.name}">
<script type="application/ld+json">${structuredData(site)}</script>
<link rel="stylesheet" href="${u('assets/fonts.css')}?v=${site.v || ''}">
<script src="${u('assets/progress-report.js')}?v=${site.v || ''}"></script>
<link rel="stylesheet" href="${u('assets/style.css')}?v=${site.v || ''}">
<link rel="icon" type="image/png" sizes="32x32" href="${u('assets/logo-32.png?v=2')}">
<link rel="apple-touch-icon" href="${u('assets/logo-180.png?v=2')}">
<meta property="og:image" content="https://mumen313.github.io${u('assets/logo.jpg')}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site">
  <div class="prayer-top"><div class="wrap"><a class="quran-hint" href="${u('prayer-times/')}#qrDay">Take a quiet minute: read the Quran, simply explained, and see your prayer times <span aria-hidden="true">→</span></a><div class="prayer-bar" id="prayerBar" data-href="${u('prayer-times/')}"><a href="${u('prayer-times/')}">🕌 Don't forget your prayer – prayer times ›</a></div></div></div>
  <div class="wrap">
    <a class="brand" href="${u()}">${brandMark}${esc(site.name)}</a>
    ${site.members ? `<a class="ma-acct" id="maAcct" href="${u('account/')}">Log in</a>` : ''}
    <nav class="main" aria-label="Main">
      ${nav.map(navItem).join('\n      ')}
    </nav>
  </div>
</header>
<main id="main" class="wrap">
${body.replace(/__BASE__/g, site.base)}
</main>
<footer>
  <div class="wrap"><span>${esc(site.footer)} · Made by <a href="${u('about/')}" rel="author">${OWNER.name}</a></span><span><a href="${COMMUNITY}" target="_blank" rel="noopener">💬 WhatsApp community</a> · Contact: <a href="mailto:Mumen.Uthman@uni-duesseldorf.de">Mumen.Uthman@uni-duesseldorf.de</a> · <a href="${u('impressum/')}">Impressum</a> · <a href="${u('privacy/')}">Privacy</a></span></div>
</footer>
${site.members ? `<script src="${u('assets/members.js')}?v=${site.v || ''}" defer data-base="${site.base}" data-free="${site.freeTries || 0}" data-trial="${site.trialMinutes || 0}" data-lecture-trial="${site.lectureTrialMinutes || 0}"></script>` : ''}
<script src="${u('assets/site.js')}?v=${site.v || ''}" defer></script>
<script src="${u('assets/prayer.js')}?v=${site.v || ''}" defer></script>
</body>
</html>`;
}

export function homePage({ site, regions, topics, phys = [], bioc = [], explorer = null }) {
  const u = (p = '') => site.base + p;
  const latest = [...topics].sort((a, b) => (b.lastReviewed || '').localeCompare(a.lastReviewed || '')).slice(0, 4);
  const live = topics.length;
  return `
<div class="hero">
  <div>
    <div class="eyebrow">Anatomy from the dissection hall</div>
    <h1>${esc(site.tagline)}</h1>
    <p class="lede">${esc(site.intro)}</p>
    <div class="btns">
      ${latest[0] ? `<a class="btn primary" href="${u(`topics/${latest[0].slug}/`)}">Read: ${esc(latest[0].name)}</a>` : ''}
      <a class="btn" href="${u('about/')}">About me</a>
    </div>
  </div>
  <div class="hero-logo">
    <img src="${u('assets/logo.jpg?v=2')}" alt="مؤمن Medicine – Mumen Uthman logo" width="1200" height="1200">
  </div>
</div>

<section class="block promo-video" aria-labelledby="h-tour">
  <div class="section-head"><h2 id="h-tour">Mumen Anatomy in 48 seconds</h2><span class="eyebrow">Quick tour for new visitors</span></div>
  <figure class="video"><video controls preload="none" playsinline poster="${u('assets/promo/mumen-anatomy-tour.jpg')}" src="${u('assets/promo/mumen-anatomy-tour.mp4')}" aria-label="Short video tour of Mumen Anatomy: 3D body explorer, games, physiology, biochemistry, private lessons and prayer times"></video></figure>
</section>

${explorer ? explorePromo(site, explorer) : ''}
<section class="block" id="how-to-study-anatomy" aria-labelledby="h-howto">
  <div class="section-head"><h2 id="h-howto">How to study anatomy here</h2><span class="eyebrow">Video · 2 minutes</span></div>
  ${introVideo(site, 'anatomy', 'How to study anatomy', 'In less than two minutes you see how to read a topic, find it in the 3D body, and prepare for the clip test with the games.', `<p class="btns"><a class="btn primary" href="#h-regions">Choose a region</a> <a class="btn" href="${u('games/')}">All games</a></p>`)}
</section>

<section class="block" aria-labelledby="h-regions">
  <div class="section-head"><h2 id="h-regions">Anatomy regions</h2><span class="eyebrow">${regions.length} regions · ${live} topic${live === 1 ? '' : 's'} live</span></div>
  <div class="regions">
    ${regions
      .map((r) => {
        const n = topics.filter((t) => t.region === r.name).length;
        return `<a class="region${n ? ' live' : ''}" href="${u(`regions/${r.slug}/`)}">${r.image ? `<span class="region-thumb"><img src="${esc(r.image)}" alt="" width="104" height="120"></span>` : ''}<span class="region-text"><span class="t">${esc(r.name)}</span><span class="d">${esc(r.intro || '')}</span><span class="c">${n ? `${n} topic${n === 1 ? '' : 's'}` : 'Coming soon'}</span></span></a>`;
      })
      .join('\n    ')}
  </div>
</section>

<section class="block" aria-labelledby="h-phys">
  <div class="section-head"><h2 id="h-phys">Physiology</h2><span class="eyebrow">${phys.length} lecture${phys.length === 1 ? '' : 's'} live</span></div>
  <div class="topic-list">${
    phys.length
      ? phys.slice(0, 6).map((l) => `<a class="topic-row" href="${u(`physiology/${l.slug}/`)}"><span><span class="t">${esc(l.name)}</span><span class="s">${esc(l.block)}</span></span><span class="m">Lecture ${l.no ?? ''}</span></a>`).join('')
      : '<p class="empty">Coming soon.</p>'
  }</div>
  ${phys.length ? `<div class="btns"><a class="btn" href="${u('physiology/')}">All physiology lectures</a></div>` : ''}
</section>

<section class="block" aria-labelledby="h-bioc">
  <div class="section-head"><h2 id="h-bioc">Biochemistry</h2><span class="eyebrow">${(bioc || []).length} lecture${(bioc || []).length === 1 ? '' : 's'} live · cycles game</span></div>
  <div class="topic-list">${
    (bioc || []).length
      ? bioc.slice(0, 6).map((l) => `<a class="topic-row" href="${u(`biochemistry/${l.slug}/`)}"><span><span class="t">${esc(l.name)}</span><span class="s">${esc(l.block)}</span></span><span class="m">Lecture ${l.no ?? ''}</span></a>`).join('')
      : '<p class="empty">Coming soon.</p>'
  }</div>
  <div class="btns">${(bioc || []).length ? `<a class="btn" href="${u('biochemistry/')}">All biochemistry lectures</a> ` : ''}<a class="btn primary" href="${u('games/biochem-cycles/')}">🔄 Biochemistry Cycles game</a></div>
</section>

${partnerPromo(site)}
${supportPromo(site)}
${lessonsPromo(site)}

<section class="community" aria-labelledby="h-community">
  <div class="community-ico" aria-hidden="true">💬</div>
  <div class="community-text">
    <h2 id="h-community">Join the WhatsApp community</h2>
    <p>For medical students who follow Mumen Anatomy: ask general questions, get new lessons first, or just be part of the community. Everyone is welcome.</p>
  </div>
  <a class="btn primary community-btn" href="${COMMUNITY}" target="_blank" rel="noopener">Join on WhatsApp</a>
</section>

<section class="block" aria-labelledby="h-plan">
  <div class="section-head"><h2 id="h-plan">How every topic is built</h2></div>
  <ol class="steps">
    <li><b>Explanation</b><span>Short and clear, in my own words.</span></li>
    <li><b>My video</b><span>I explain the topic myself, step by step.</span></li>
    <li><b>Sources</b><span>TeachMeAnatomy, Kenhub and others, always named.</span></li>
    <li><b>Images</b><span>Diagrams with source and license on every one.</span></li>
    <li><b>Cadaver</b><span>My own dissection photos and what to look for.</span></li>
    <li><b>3D</b><span>Models you can turn in your browser.</span></li>
    <li><b>Clinic</b><span>The injuries and syndromes that make it matter.</span></li>
    <li><b>Exam questions</b><span>The five most important, with answers to reveal.</span></li>
    <li><b>Histology</b><span>The essentials, with at least one image.</span></li>
    <li><b>Takeaways</b><span>Five points for the last two minutes before the exam.</span></li>
  </ol>
</section>`;
}

export function regionPage({ site, region, topics, sectionIntro = {}, sec3d = {} }) {
  const u = (p = '') => site.base + p;
  const order = [...(region.sections || []), ...[...new Set(topics.map((t) => t.section))].filter((x) => !(region.sections || []).includes(x))];
  const nav = order
    .map((sec) => {
      const n = topics.filter((t) => t.section === sec).length;
      return `<a href="#${slugify(sec)}" class="secnav-item${n ? '' : ' empty'}">${esc(sec)} <span>${n}</span></a>`;
    })
    .join('');
  const groups = order
    .map((sec) => {
      const list = topics.filter((t) => t.section === sec);
      const rows = list.length
        ? list
            .map((t) => `<a class="topic-row" href="${u(`topics/${t.slug}/`)}" data-key="anatomy/${t.slug}"><span><span class="t">${esc(t.name)}</span>${t.summary ? `<span class="s">${esc(t.summary)}</span>` : ''}</span><span class="m"><span class="feel-badge"></span> ${t.priority ? `${esc(t.priority)} exam priority` : ''}</span></a>`)
            .join('\n')
        : `<p class="empty sec-empty">Coming soon.</p>`;
      return `<section class="region-section" id="${slugify(sec)}">
  <div class="section-head"><h2>${esc(sec)}</h2><span class="eyebrow">${list.length} topic${list.length === 1 ? '' : 's'}</span></div>
  ${sectionIntro[sec] ? `<p class="sec-intro">${esc(sectionIntro[sec])}</p>` : ''}
  ${sec3d[sec] ? `<details class="sec-3d"><summary>🧍 See ${esc(sec.toLowerCase())} of the ${esc(region.name.toLowerCase())} in 3D</summary><div class="topic-3d-frame"><iframe src="__BASE__explore/?topic=${sec3d[sec]}&embed=1" loading="lazy" title="3D model: ${esc(sec)}"></iframe></div><p class="m3-embed-tip"><a href="__BASE__explore/?topic=${sec3d[sec]}" target="_blank" rel="noopener">Open full screen ↗</a></p></details>` : ''}
  <div class="topic-list">${rows}</div>
</section>`;
    })
    .join('\n');
  return `
<div class="crumbs"><a href="${u()}">Anatomy</a> / ${esc(region.name)}</div>
<div class="region-hero">
  ${region.image ? `<figure class="region-img"><img src="${esc(region.imageLarge || region.image)}" alt="${esc(region.name)} – anatomical illustration"><figcaption>${esc(region.imageCredit || '')}</figcaption></figure>` : ''}
  <div>
    <h1>${esc(region.name)}</h1>
    ${region.intro ? `<p class="lede">${esc(region.intro)}</p>` : ''}
    <nav class="secnav" aria-label="Sections of ${esc(region.name)}">${nav}</nav>
  </div>
</div>
${groups}`;
}

// ---- "Mark as read" (saved in the visitor's browser by assets/site.js) ----
function readBtn(key, next = '') {
  return `<div class="read-mark"><button type="button" class="mark-read" data-read="${esc(key)}"${next ? ` data-next="${esc(next)}"` : ''} aria-pressed="false">✓ Mark as read</button>${next ? `<button type="button" class="mark-read mark-next" data-read="${esc(key)}" data-next="${esc(next)}" data-go="1">Mark as read &amp; next →</button>` : ''}</div>`;
}
function readProgress(keys) {
  return keys.length ? `<div class="read-progress" data-keys="${esc(keys.join('|'))}"><span class="rp-bar"><i></i></span><span class="rp-txt">0 of ${keys.length} read</span></div>` : '';
}

export function topicPage({ site, topic, crumbs, chips, sections, intro = '', feelKey, top = '', hrefOverride = '' }) {
  const u = (p = '') => site.base + p;
  const href = hrefOverride || (feelKey.startsWith('physiology/') ? `physiology/${topic.slug}/` : `topics/${topic.slug}/`);
  const rk = (s) => `${href}#${s.id}`;
  const toc = sections.map((s, i) => `<li><a href="#${s.id}" data-read="${esc(rk(s))}">${i + 1} · ${esc(s.title)}</a></li>`).join('');
  const body = sections
    .map(
      (s, i) => `
      <section id="${s.id}" data-read="${esc(rk(s))}">
        <span class="num">${String(i + 1).padStart(2, '0')}</span>
        <h2>${esc(s.title)}</h2>
        ${s.html}
        ${readBtn(rk(s))}
      </section>`
    )
    .join('');
  return `
<div class="crumbs">${crumbs.map((c) => `<a href="${u(c.href)}">${esc(c.label)}</a>`).join(' / ')} / ${esc(topic.name)}</div>
<h1>${esc(topic.name)}</h1>
<div class="chips">
  ${chips.filter(Boolean).map((c, i) => `<span class="chip${i === 0 && /★/.test(c) ? ' prio' : ''}">${esc(c)}</span>`).join('\n  ')}
</div>
${top}
${intro ? `<div class="topic-intro">${intro}</div>` : ''}
${feelWidget(feelKey, topic.name, href)}
<div class="topic">
  <nav class="toc" aria-label="On this page"><span class="eyebrow">On this page</span>${readProgress(sections.map(rk))}<ol>${toc}</ol></nav>
  <article>${body}
  </article>
</div>
${feelWidget(feelKey, topic.name, href).replace('class="feel"', 'class="feel feel-end"')}`;
}

function pdfBox(lec) {
  if (!lec.pdfs?.length) return '';
  const first = lec.pdfs[0];
  if (first.enc) return `<section class="sum-pdf ma-pdf" aria-label="Summary sheet PDF">
    <div class="sum-pdf-head"><span class="sum-pdf-icon" aria-hidden="true">📄</span><div><h2>Summary sheet (PDF) <span class="ma-tag">Full pass</span></h2><p>The whole lecture on 1–2 pages, made for printing, GoodNotes and the last review before the exam.</p></div></div>
    <div class="btns">${lec.pdfs.map((f, i) => `<a class="btn primary" href="__BASE__membership/" data-enc-pdf="${f.enc}" data-name="${esc(f.download)}">Open PDF${lec.pdfs.length > 1 ? ' ' + (i + 1) : ''}</a> <a class="btn" href="__BASE__membership/" data-enc-pdf="${f.enc}" data-name="${esc(f.download)}" data-dl="1">Download</a>`).join(' ')}</div>
    <p class="ma-pdf-note">🔒 The PDF sheets are part of the <a href="__BASE__membership/">Full pass</a>. Already a member? <a href="__BASE__account/">Log in</a>.</p>
  </section>`;
  return `<section class="sum-pdf" aria-label="Summary sheet PDF">
    <div class="sum-pdf-head"><span class="sum-pdf-icon" aria-hidden="true">📄</span><div><h2>Summary sheet (PDF)</h2><p>The whole lecture on 1–2 pages, made for printing, GoodNotes and the last review before the exam.</p></div></div>
    <div class="btns">${lec.pdfs.map((f, i) => `<a class="btn primary" href="${f.href}" target="_blank" rel="noopener">Open PDF${lec.pdfs.length > 1 ? ' ' + (i + 1) : ''}</a> <a class="btn" href="${f.href}" download="${esc(f.download)}">Download</a>`).join(' ')}</div>
    <object class="sum-pdf-view" data="${first.href}#view=FitH" type="application/pdf" aria-label="Summary sheet preview"></object>
  </section>`;
}

export function physLecturePage({ site, lec, crumbs, chips, intro, own, wrap, parts, base, exam = [], feelKey, subj = { key: 'physiology', label: 'Physiology' } }) {
  const u = (p = '') => site.base + p;
  const K = subj.key;
  const topics = parts.filter((s) => s.kind === 'topic');
  const labs = parts.filter((s) => s.kind === 'practical');
  const practice = parts.filter((s) => s.kind === 'exam' || s.kind === 'cards');
  const labBox = labs.length ? `<section class="sum-lab" id="practical"><div class="sum-lab-h"><span aria-hidden="true">🔬</span><div><h2>The practical (lab) for this lecture</h2><p>What you do in the lab, what you will see, <b>why</b> it happens – and clinical cases where you derive the answer yourself from the physiology.</p></div></div>
    ${labs.map((s) => `<a class="sum-lab-card" href="${u(base + s.id + '/')}"><b>${esc(s.title)}</b>${s.lead ? `<span>${esc(s.lead)}</span>` : ''}<em>Experiments · what you see · why${s.cases ? ' · 🩺 clinical cases' : ''} · worksheet answers →</em></a>`).join('')}</section>` : '';
  const rk = (s) => `${K}/${lec.slug}/${s.id}`;
  const more = (s) => `<a class="read-more" href="${u(base + s.id + '/')}">Read more – deep in your knowledge →</a><span class="read-tick" aria-hidden="true">✓ Read</span>`;
  const cards = topics
    .map(
      (s, i) => `<section class="sum-card" id="${s.id}" data-read="${esc(rk(s))}">
    <span class="num">${String(i + 1).padStart(2, '0')}</span>
    <h3>${esc(s.title)}</h3>
    ${s.lead ? `<p>${esc(s.lead)}</p>` : ''}
    ${s.keys ? `<div class="sum-keys">${s.keys}</div>` : ''}
    ${more(s)}
  </section>`
    )
    .join('\n');
  const deep = topics.map((s, i) => `<li><a href="${u(base + s.id + '/')}" data-read="${esc(rk(s))}">${i + 1} · ${esc(s.title)}</a></li>`).join('');
  return `
<div class="crumbs">${crumbs.map((c) => `<a href="${u(c.href)}">${esc(c.label)}</a>`).join(' / ')} / ${esc(lec.name)}</div>
<h1>${esc(lec.name)}</h1>
<div class="chips">${chips.filter(Boolean).map((c) => `<span class="chip">${esc(c)}</span>`).join(' ')}<span class="chip prio">Summary · 5–10 min read</span></div>
${intro ? `<div class="topic-intro">${intro}</div>` : ''}
${feelWidget(feelKey, lec.name, `${K}/${lec.slug}/`)}
<div class="topic">
  <nav class="toc" aria-label="Read more"><span class="eyebrow">Deep in your knowledge</span>${readProgress([...topics, ...labs, ...practice].map(rk))}<ol>${deep}</ol>${labs.map((s) => `<a class="toc-extra toc-lab" href="${u(base + s.id + '/')}" data-read="${esc(rk(s))}">🔬 ${esc(s.title.replace(/\s*[—–-].*$/, ''))}</a>`).join('')}${practice.map((s) => `<a class="toc-extra" href="${u(base + s.id + '/')}" data-read="${esc(rk(s))}">${s.icon || (s.kind === 'exam' ? '📝' : '🃏')} ${esc(s.title)}</a>`).join('')}</nav>
  <article class="lecture-summary">
    ${lec.video ? `<section class="lec-video" id="lecture-video"><h2>🎬 The lecture in ${lec.video.min ? lec.video.min + ' minutes' : 'one story'}</h2><p>Every chapter of this lecture in order, explained with diagrams – with a quick check at the end. Watch it first, then read the chapters below.</p>${lec.video.html}</section>` : ''}
    ${pdfBox(lec)}
    ${K === 'physiology' ? heartGamePromo(lec.slug) : biochemGamePromo(site, lec)}
    ${cvExamBox(site, exam, lec)}
    <p class="sum-lede">This is the short version of the lecture. Each topic has the key points here; open <b>Read more</b> when you want the full explanation with figures, examples and exam questions.</p>
    ${own ? `<section class="sum-own">${own}</section>` : cards}
    ${wrap ? `<section class="sum-wrap"><h2>The whole story</h2>${wrap}</section>` : ''}
    ${own ? `<section><h2>Read more – deep in your knowledge</h2><ol class="deep-list">${deep}</ol></section>` : ''}
    ${labBox}
    ${practice.length ? `<section class="sum-practice"><h2>Test yourself</h2><div class="btns">${practice.map((s) => `<a class="btn" href="${u(base + s.id + '/')}">${s.icon || (s.kind === 'exam' ? '📝' : '🃏')} ${esc(s.title)}</a>`).join(' ')}</div></section>` : ''}
  </article>
</div>
${feelWidget(feelKey, lec.name, `${K}/${lec.slug}/`).replace('class="feel"', 'class="feel feel-end"')}`;
}

export function physSectionPage({ site, lec, crumbs, s, prev, next, base, exam = [], subj = { key: 'physiology' } }) {
  const u = (p = '') => site.base + p;
  const link = (x, dir) => (x ? `<a class="btn" href="${u(base + x.id + '/')}">${dir === 'prev' ? '← ' : ''}${esc(x.title)}${dir === 'next' ? ' →' : ''}</a>` : '');
  return `
<div class="crumbs">${crumbs.map((c) => `<a href="${u(c.href)}">${esc(c.label)}</a>`).join(' / ')} / ${esc(s.title)}</div>
<div class="eyebrow">${s.kind === 'practical' ? '🔬 Practical · ' : 'Read more · '}${esc(lec.name)}</div>
<h1>${esc(s.title)}</h1>
<p><a href="${u(base)}">← Back to the summary</a></p>
${cvExamBadge(site, exam)}
${lec.video ? `<a class="lec-video-link" href="${u(base)}#lecture-video"><span aria-hidden="true">🎬</span><span><b>Watch the whole lecture${lec.video.min ? ' in ' + lec.video.min + ' minutes' : ''}</b><em>This chapter and all the others, as one story with diagrams</em></span></a>` : ''}
<article class="deep-page"><section id="${s.id}">${s.html}</section></article>
${readBtn(`${subj.key}/${lec.slug}/${s.id}`, next ? u(base + next.id + '/') : u(base))}
<nav class="btns deep-nav">${link(prev, 'prev')} <a class="btn" href="${u(base)}">Summary</a> ${link(next, 'next')}</nav>`;
}

// how-to video at the top of a section: picture + video from assets/promo/<file>.jpg/.mp4, next to it the intro text of the page
export function introVideo(site, file, title, text, rest = '') {
  const v = `${site.base}assets/promo/${file}-how-to`;
  return `<div class="em-intro">
  <figure class="em-video"><video controls preload="none" playsinline width="1080" height="1920" poster="${v}.jpg" src="${v}.mp4" aria-label="${esc(title)} – video with voice and subtitles"></video></figure>
  <div><h2>New here? Watch this first.</h2><p>${text}</p>${rest}</div>
</div>`;
}

export function physiologyIndexPage({ site, lectures }) {
  const u = (p = '') => site.base + p;
  const blocks = [...new Set(lectures.map((l) => l.block))];
  const groups = blocks
    .map(
      (b) => `<section class="block" id="${slugify(b)}">
  <div class="section-head"><h2>${esc(b)}</h2><span class="eyebrow">${lectures.filter((l) => l.block === b).length} lecture(s)</span></div>
  <div class="topic-list">${lectures
    .filter((l) => l.block === b)
    .map((l) => `<a class="topic-row" href="${u(`physiology/${l.slug}/`)}" data-key="physiology/${l.slug}"><span><span class="t">${esc(l.name)}</span><span class="s">Lecture ${l.no ?? ''}${l.pdfs?.length ? ' · 📄 PDF summary' : ''}</span></span><span class="m feel-badge"></span></a>`)
    .join('\n')}</div>
</section>`
    )
    .join('\n');
  return `
<div class="eyebrow">Physiology</div>
<h1>Physiology, one mechanism at a time.</h1>
${introVideo(site, 'physiology', 'How to study physiology', 'In two minutes you see how one lecture works, how to prepare for the colloquium and Midterm II, and which games to play.', `<p class="lede">Every lecture starts with a short summary you can read in a few minutes. When you want more, each topic has its own page with the full cause-and-effect story, everyday comparisons, exam questions and flashcards.</p>`)}
${lectures.some((l) => /cardio/i.test(l.block || '')) ? cvCoachBanner(site) : ''}
${groups || '<p class="empty">The first lectures are being prepared.</p>'}`;
}

export function progressPage({ site, allTopics, reading = {}, quick = [] }) {
  const manifest = {
    subjects: [
      { id: 'anatomy', name: 'Anatomy', icon: '🦴', w: 35, years: [1, 2], href: '' },
      { id: 'histology', name: 'Histology, cytology & embryology', icon: '🔬', w: 15, years: [1], href: 'histology/' },
      { id: 'physiology', name: 'Physiology', icon: '❤️', w: 25, years: [2], href: 'physiology/' },
      { id: 'biochemistry', name: 'Biochemistry', icon: '⚗️', w: 20, years: [2], href: 'biochemistry/' },
      { id: 'biology', name: 'Medical biology & parasitology', icon: '🧬', w: 5, years: [1], href: 'games/parasite-hunter/' },
      { id: 'physics', name: 'Medical physics', icon: '⚛️', w: 5, years: [1], href: 'physics/' },
    ],
    games: [
      { id: 'anatomy-anki', name: 'Anatomy Anki', href: 'games/anatomy-anki/', subject: 'anatomy', year: 2 },
      { id: 'cliptest', name: 'Clip Test Coach', href: 'games/clip-test-coach/', subject: 'anatomy', year: 2 },
      { id: 'clip-words', name: 'Clip Words', href: 'games/clip-words/', subject: 'anatomy', year: 2 },
      { id: 'plexus', name: 'Learn the Plexus', href: 'games/learn-the-plexus/', subject: 'anatomy', year: 2 },
      { id: 'cranial', name: 'Cranial Nerve Metro', href: 'games/cranial-nerves/', subject: 'anatomy', year: 2 },
      { id: 'nerve-master', name: 'Nerve Master', href: 'games/nerve-master/', subject: 'anatomy', year: 2 },
      { id: 'arteries', name: 'Arterial tree', href: 'games/arterial-tree/', subject: 'anatomy', year: 2 },
      { id: 'veins', name: 'Venous tree', href: 'games/venous-tree/', subject: 'anatomy', year: 2 },
      { id: 'cyto-anki', name: 'Cyto Anki', href: 'games/cyto-anki/', subject: 'histology', year: 1 },
      { id: 'cyto-exam', name: 'Cyto Exam Arena', href: 'games/cyto-exam/', subject: 'histology', year: 1 },
      { id: 'histology', name: 'Splanchnohistology', href: 'histology/', subject: 'histology', year: 1 },
      { id: 'heart', name: 'Heart Physiology Games', href: 'games/heart-games/', subject: 'physiology', year: 2 },
      { id: 'physio-anki', name: 'Physio Anki', href: 'games/physio-anki/', subject: 'physiology', year: 2 },
      { id: 'cv-midterm', name: 'Cardiovascular Midterm Coach', href: 'games/cv-midterm/', subject: 'physiology', year: 2 },
      { id: 'biochem', name: 'Biochemistry Cycles', href: 'games/biochem-cycles/', subject: 'biochemistry', year: 2 },
      { id: 'parasito', name: 'Parasite Hunter', href: 'games/parasite-hunter/', subject: 'biology', year: 1 },
      { id: 'physics-anki', name: 'Physics Anki', href: 'games/physics-anki/', subject: 'physics', year: 1 },
    ],
    quick, reading,
  };
  const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
  return `
<div class="eyebrow">My progress</div>
<h1>How ready am I for the Physikum?</h1>
<p class="lede">Everything you practise in the games and every chapter you mark as read is counted here – so you can see what you already know, where you need more energy, and how close you are to being ready.</p>
<div class="pg-years" role="group" aria-label="Which years">
  <button type="button" data-year="1">1st year</button><button type="button" data-year="2">2nd year</button><button type="button" data-year="all" class="on">Both years · Physikum</button>
</div>
<div id="pgDash" class="pg-dash" data-base="${site.base}"><p class="empty">Loading your progress…</p></div>
<details class="pg-how"><summary>How is this calculated?</summary>
  <p>Each game measures how well you really know its material – not how often you played it: structures named correctly several times, cards that reached long review gaps, pathways drawn from memory, and so on. Material you have not touched counts as 0 %, and things you have not reviewed for a long time count a little less, because we forget.</p>
  <p>A subject's score is the average of its games (75 %) and the share of its chapters you marked as read (25 %). The Physikum score weighs the subjects roughly like the exam: anatomy 35 %, physiology 25 %, biochemistry 20 %, histology 15 %, biology 5 %.</p>
  <p><b>Honest limits:</b> it only knows what you did on <b>this device</b> in this browser, and only the subjects on Mumen Anatomy – the Physikum also tests chemistry, physics and psychology. Use it as a compass, not as a promise.</p>
</details>
<section class="pg-feel">
<h2>Your own feeling per topic</h2>
<p class="muted">Rate any topic with the buttons on its page (😟 to 💪). Your own feeling next to the numbers above is often the best warning sign.</p>
<div class="progress-summary" id="progressSummary" aria-live="polite"></div>
<div id="progressList" class="progress-list"></div>
<p class="empty" id="progressEmpty">You have not rated any topic yet. Open a topic and choose how well you know it.</p>
<div class="btns"><button type="button" class="btn" id="progressReset">Clear my ratings</button></div>
</section>
<script type="application/json" id="allTopics">${json(allTopics.map((t) => ({ ...t, href: site.base + t.href })))}</script>
<script type="application/json" id="pgManifest">${json(manifest)}</script>
<script src="${site.base}assets/progress.js" defer></script>`;
}

export function aboutPage({ site, html }) {
  return `
<div class="eyebrow">About me</div>
<h1>Mumen Uthman</h1>
<p class="lede">Medical student and creator of Mumen Anatomy. Instagram: <a href="https://www.instagram.com/mumen_uthman/" rel="me noopener" target="_blank">@mumen_uthman</a> · <a href="${COMMUNITY}" target="_blank" rel="noopener">WhatsApp community for medical students</a></p>
<div class="prose">${html || '<p class="empty">This page is being written.</p>'}</div>`;
}

export function donatePage({ site }) {
  const pay = (purpose) => `
      <div class="pay">
        <a class="btn primary" href="https://revolut.me/mumen313" target="_blank" rel="noopener">Donate with Revolut</a>
        <span class="pay-alt">revolut.me/mumen313 · or in the Revolut app: <b>Mumen Uthman</b> · PayPal: <b>@mumenU</b></span>
        <span class="pay-ref">Please add “${purpose}” as the note, so I know what it is for.</span>
      </div>`;
  return `
<div class="eyebrow">Donate</div>
<h1>A small thank-you – only if you want.</h1>
<p class="lede">${site.members && site.lectureTrialMinutes ? 'If Mumen Anatomy helped you,' : 'The summaries on Mumen Anatomy stay free for everyone. If they helped you,'} you can give a small amount of your choice. Nothing here is required – every option is voluntary.${site.members ? ` (Looking for the games and full material? See the <a href="${site.base}membership/">membership passes</a>.)` : ''}</p>
<div class="donate-grid">
  <section class="donate-card">
    <div class="donate-ico" aria-hidden="true">☕</div>
    <h2>Buy me a coffee</h2>
    <p>I love coffee. A coffee from you is a small thank-you that helps me with the materials for this site – and with my studies and my family.</p>
    ${pay('Coffee')}
  </section>
  <section class="donate-card help">
    <div class="donate-ico" aria-hidden="true">🤲</div>
    <h2>Help women and children in Sbeineh camp</h2>
    <p>In the Palestinian refugee camp Sbeineh near Damascus, Syria, many orphaned children, elderly women and mothers live completely alone and without any support – often not even for food, and not for the operations, treatment or medicine they need and cannot afford.</p>
    <p>Donations with this note are not kept by me: I pass them on personally to women and families in need there.</p>
    ${pay('Sbeineh')}
  </section>
</div>
<p class="empty game-note">Payments go directly to my personal Revolut or PayPal account. They are private gifts, not purchases – you get nothing in return except my sincere thanks. Jazakum Allahu khairan.</p>`;
}

export function membershipPage({ site, endpoint = '' }) {
  const u = (p = '') => site.base + p;
  return `
<div class="eyebrow">Membership</div>
<h1>Learn more with a pass – pay once, no subscription.</h1>
<p class="lede">${site.lectureTrialMinutes ? `Try the lectures free for ${site.lectureTrialMinutes} minutes and the games for ${site.trialMinutes || 20} minutes. After that you need a pass.` : 'The short summaries of every lecture and topic stay free. A pass opens the games and the full material.'} You pay once by PayPal or Revolut; nothing renews automatically – the pass simply ends, and I remind you a week before.</p>
<div class="ma-plans">
  <section class="ma-plan" data-plan="games">
    <div class="ma-plan-ico" aria-hidden="true">🎮</div>
    <h2>Games pass</h2>
    <p class="ma-price"><b>€10</b> <span>for 3 months</span></p>
    <ul>
      <li>Every game without limits: Clip Test Coach, 3D muscles, Learn the Plexus, Cranial Nerve Metro, Arterial &amp; Venous Tree, Nerve Master, heart and biochemistry games, Cyto Exam Arena …</li>
      <li><a href="${u('games/little-doctors/')}">Little Doctors</a>: five spoken body games for children from 5, in English, German and Arabic</li>
      <li>The 3D Body Explorer and the Splanchnohistology</li>
      <li>A <a href="${u('study-partner/')}">study partner</a>, matched 1:1 with you</li>
      <li>All new games I add during your 3 months</li>
    </ul>
    <button type="button" class="btn" data-pick="games">Choose the Games pass</button>
  </section>
  <section class="ma-plan best" data-plan="full">
    <em class="ma-best">Best value</em>
    <div class="ma-plan-ico" aria-hidden="true">⭐</div>
    <h2>Full pass</h2>
    <p class="ma-price"><b>€30</b> <span>for a whole year · €2.50 a month</span></p>
    <ul>
      <li><b>Everything in the Games pass</b>, for 12 months</li>
      <li>All “Read more” pages of physiology and biochemistry, the practicals and every anatomy section</li>
      <li>All cytology, embryology and physics chapters, complete</li>
      <li>The 2-page PDF summary sheet of every lecture (for printing and GoodNotes)</li>
      <li>All exam questions and flashcards</li>
      <li>Everything new I publish during your year</li>
    </ul>
    <button type="button" class="btn primary" data-pick="full">Choose the Full pass</button>
  </section>
</div>
<section class="ma-free">
  <h2>${site.lectureTrialMinutes ? 'Try it first' : 'Free for everyone'}</h2>
  ${site.lectureTrialMinutes ? `<p><b>${site.lectureTrialMinutes} minutes for all lectures together</b> (physiology, biochemistry, cytology, embryology, physics, splanchnohistology and the anatomy topics): the summary pages, the first “Read more” page of each lecture and the first two sections of every chapter and topic. The clock runs only while a lecture is open. And <b>${site.trialMinutes || 20} minutes to try all games</b>.</p>
  <p>With any running pass the clock is gone. The parts marked 🔒 need the Full pass.</p>` : `<p>The summary page of every lecture and topic, the first “Read more” page of each lecture, the first two sections of every cytology, embryology and physics chapter, and the first questions and flashcards – and <b>${site.trialMinutes || 20} minutes to try all games</b>, so you can feel how much they help before you pay.</p>`}
</section>
<section class="ma-join" id="maJoin" data-endpoint="${esc(endpoint)}">
  <form id="maForm" class="lx-form" novalidate>
    <h2>Get your pass</h2>
    <fieldset class="lx-pay ma-pick"><legend>Pass</legend>
      <label><input type="radio" name="plan" value="games"> 🎮 Games pass – €10 · 3 months</label>
      <label><input type="radio" name="plan" value="full" checked> ⭐ Full pass – €30 · 1 year</label>
    </fieldset>
    <label>Your name<input name="name" autocomplete="name" required maxlength="80"></label>
    <label>Email <small>(you log in with it – use one you check)</small><input name="email" type="email" autocomplete="email" required maxlength="120"></label>
    <label class="lx-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <fieldset class="lx-pay"><legend>I will pay with</legend>
      <label><input type="radio" name="pay" value="PayPal" checked> PayPal</label>
      <label><input type="radio" name="pay" value="Revolut"> Revolut</label>
    </fieldset>
    <label class="lx-ok"><input type="checkbox" name="agree" required> I understand: this is a one-time payment, my pass starts when Mumen has seen my payment, and it ends by itself (no automatic renewal).</label>
    <p class="lx-err" id="maErr" role="alert"></p>
    <div class="btns"><button class="btn primary" type="submit" id="maSend">Continue to payment</button></div>
    <p class="lx-small">Your name and email are only used for your pass and the emails about it (activation, login codes, a reminder before it ends). They are never shown on the website. <a href="${u('privacy/')}">Privacy policy</a></p>
  </form>
  <div id="maDone" class="lx-done" hidden></div>
</section>
<section class="ma-how">
  <h2>How it works</h2>
  <ol>
    <li><b>Choose a pass</b> and write your email – you get a reference like <code>MA-7K2Q</code>.</li>
    <li><b>Pay</b> by PayPal or Revolut and write the reference in the payment note.</li>
    <li><b>I activate your pass</b> as soon as I see the payment – usually the same day – and you get an email.</li>
    <li><b>Log in</b> with your email: you get a 6-digit code, no password to remember. Your pass works on <b>2 devices at the same time</b> (for example phone and laptop); each stays logged in until the pass ends.</li>
  </ol>
  <p>Already have a pass? <a href="${u('account/')}">Log in here</a>. Questions? <a href="mailto:Mumen.Uthman@uni-duesseldorf.de">Email me</a> or ask in the <a href="${COMMUNITY}" target="_blank" rel="noopener">WhatsApp community</a>.</p>
</section>`;
}

export function accountPage({ site, endpoint = '' }) {
  const u = (p = '') => site.base + p;
  return `
<div class="eyebrow">My pass</div>
<h1 id="maAccTitle">Log in</h1>
<section class="ma-account" id="maAccount" data-endpoint="${esc(endpoint)}">
  <form id="maLogin" class="lx-form ma-login" novalidate>
    <p>Type the email you used for your pass. You get a <b>6-digit code</b> by email – no password needed.</p>
    <label>Email<input name="email" type="email" autocomplete="email" required maxlength="120"></label>
    <div class="btns"><button class="btn primary" type="submit">Send me a code</button></div>
    <p class="lx-err" id="maLoginErr" role="alert"></p>
  </form>
  <form id="maCode" class="lx-form ma-login" hidden novalidate>
    <p id="maCodeTxt">Check your email and type the code.</p>
    <label>6-digit code<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" required class="ma-code-in"></label>
    <div class="btns"><button class="btn primary" type="submit">Log in</button><button class="btn" type="button" id="maCodeBack">Other email</button></div>
    <p class="lx-err" id="maCodeErr" role="alert"></p>
  </form>
  <div id="maMe" hidden></div>
</section>
<p class="empty game-note">No pass yet? <a href="${u('membership/')}">See the Games pass and the Full pass</a>.</p>`;
}

export function notFoundPage({ site }) {
  return `<h1>Page not found</h1><p class="lede">This page does not exist (yet). <a href="${site.base}">Go to all regions</a>.</p>`;
}


const GAME_ICONS = {
  'parasite-hunter': `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="26" cy="26" r="16" class="ln"/><path d="M38 38l16 16" class="ln"/><path d="M16 30c4-8 8 4 12-4s6 2 8-2" class="hl" fill="none"/></svg>`,
  'clip-test-coach': `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="22" class="ln"/><path d="M32 34V18M32 34l10 8" class="ln"/><circle cx="32" cy="34" r="4" class="hl"/><path d="M26 6h12" class="ln"/></svg>`,
  'venous-tree': `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M56 32H44M44 32c-8 0-8-16-16-16h-6M44 32c-8 0-8 16-16 16h-6M22 16c-6 0-6-8-12-8M22 16c-6 0-6 6-12 6M22 48c-6 0-6-6-12-6M22 48c-6 0-6 8-12 8" class="ln"/><circle cx="52" cy="32" r="6" class="hl"/></svg>`,
  'clip-words': `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="14" width="48" height="36" rx="6" class="ln"/><path d="M16 28h20M16 36h14M40 36l4 4 8-10" class="ln"/><circle cx="48" cy="22" r="4" class="hl"/></svg>`,
  'nerve-master': `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 14h10M10 26h10M10 38h10M20 14c8 0 8 12 16 12M20 38c8 0 8-12 16-12M20 26h16M36 26c8 0 8-10 18-10M36 26h18M36 26c8 0 8 12 18 12M36 26c6 0 6 22 18 22" class="ln"/><circle cx="36" cy="26" r="5" class="hl"/></svg>`,
  'arterial-tree': `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 32h12M20 32c8 0 8-16 16-16h6M20 32c8 0 8 16 16 16h6M42 16c6 0 6-8 12-8M42 16c6 0 6 6 12 6M42 48c6 0 6-6 12-6M42 48c6 0 6 8 12 8" class="ln"/><circle cx="12" cy="32" r="6" class="hl"/></svg>`,
  'cv-midterm': `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" class="ln"/><circle cx="32" cy="32" r="13" class="ln"/><circle cx="32" cy="32" r="4" class="ln"/><path d="M32 32 52 12M46 12h6v6" class="ln"/></svg>`,
  'heart-games': `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 54C14 40 8 31 8 22a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 9-6 18-24 32Z" class="ln"/><path d="M14 32h10l4-8 6 16 4-8h12" class="hl" fill="none"/></svg>`,
  'cranial-nerves': `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 16h48M8 32h48M8 48h48" class="ln"/><rect x="27" y="10" width="10" height="44" rx="5" class="hl"/><circle cx="14" cy="16" r="4"/><circle cx="14" cy="32" r="4"/><circle cx="14" cy="48" r="4"/></svg>`,
  'learn-the-plexus': `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 14h14l10 10h12M6 26h14l10-2M6 38h14l10 6h12M6 50h14l10-6M42 24l14-8M42 24l14 6M42 44l14-4M42 44l14 10" class="ln"/><circle cx="30" cy="24" r="5" class="hl"/><circle cx="30" cy="44" r="4"/></svg>`,
  'name-it': `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="22" width="12" height="16" rx="3"/><rect x="21" y="22" width="12" height="16" rx="3"/><rect x="36" y="22" width="12" height="16" rx="3" class="hl"/><rect x="51" y="22" width="8" height="16" rx="3" class="dim"/><path d="M10 46h44" class="ln"/></svg>`,
  'cadaver-clip-test': `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="12" width="44" height="40" rx="6"/><path d="M18 44l10-14 8 9 6-7 6 12" class="ln"/><circle cx="40" cy="24" r="5" class="hl"/></svg>`,
  'muscle-3d': `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6l22 12v28L32 58 10 46V18z" class="ln"/><path d="M10 18l22 12 22-12M32 30v28" class="ln"/><circle cx="32" cy="30" r="6" class="hl"/></svg>`,
  'pin-test': `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 52c-4-14 2-34 18-38 14-3 22 8 20 20-1 9-8 12-8 18" class="ln"/><circle cx="26" cy="28" r="5" class="hl"/><circle cx="40" cy="38" r="4"/><circle cx="22" cy="44" r="4"/></svg>`,
};

function gameShellTop(title, eyebrow, lede) {
  return `<div class="g-head"><a class="g-back" href="__BASE__games/">‹ All games</a><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p class="lede">${lede}</p></div>`;
}

export function gamesHubPage({ site, decks, plates, cadaver = [], m3d = [], plexus = [], cranial = null, clipcoach = null, arteries = null, veins = null, nervemaster = null, clipwords = null, heart = false, anki = null }) {
  const terms = decks.reduce((n, d) => n + d.items.length, 0);
  const pins = plates.reduce((n, p) => n + p.pins.length, 0);
  const LOCK = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="28" width="32" height="24" rx="4" class="ln"/><path d="M22 28v-7a10 10 0 0 1 20 0v7" class="ln"/><circle cx="32" cy="40" r="3" class="hl"/></svg>`;
  const HISTO = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M26 8h10l-2 22h-6z M22 30h18 M31 34v8 M16 54h32 M22 54c0-8 6-12 14-12 8 0 10-8 6-14" class="ln"/></svg>`;
  // one compact card: icon · title · one sentence · facts
  const card = ({ id, href, icon, title, text, meta = '', ids = [], badge = '', lock = false }) => `
    <a class="gh-card${lock ? ' gh-lock' : ''}" href="${href || `__BASE__games/${id}/`}"${lock ? ' rel="nofollow"' : ''}>
      <span class="gh-icon">${icon || GAME_ICONS[id] || ''}</span>
      <span class="gh-main">
        <span class="gh-title">${title}${badge ? ` <em class="gh-badge">${badge}</em>` : ''}</span>
        <span class="gh-text">${text}</span>
        <span class="gh-meta">${meta}${ids.length ? `<span class="g-best" data-hub-ids="${esc(ids.join(','))}"></span>` : ''}</span>
      </span>
      <span class="gh-go" aria-hidden="true">${lock ? '🔒' : '›'}</span>
    </a>`;
  const section = (id, emoji, title, sub, cards) => {
    const body = cards.filter(Boolean).join('');
    return body ? `<section class="gh-sec" id="${id}"><h2><span aria-hidden="true">${emoji}</span> ${title}</h2><p class="gh-sub">${sub}</p><div class="gh-grid">${body}</div></section>` : '';
  };

  const clipTest = [
    clipcoach && card({ id: 'clip-test-coach', title: 'Clip Test Coach', badge: 'Start here', text: 'One step-by-step path through every structure that can be clipped, with a real 60-second simulation and your readiness score.', meta: `${clipcoach.items.length} structures · ${clipcoach.regions.length} regions`, ids: ['cliptest-sim'] }),
    clipwords && card({ id: 'clip-words', title: 'Clip Words', text: 'Write every Latin name of the clip test correctly – sorted by region, most likely clips first.', meta: `${clipwords.regions.filter((r) => !r.optional).reduce((a, r) => a + r.groups.reduce((b, g) => b + g.w.length, 0), 0)} Latin names`, ids: ['cliptest'] }),
    card({ id: 'pin-test', title: 'Pin test', text: 'A pin points at a muscle on a plate – you name it, just like in the clip test.', meta: `${plates.length} plates · ${pins} pins`, ids: plates.map((p) => p.id) }),
    cadaver.length && card({ id: 'cadaver-clip-test', title: 'Real cadaver clip test', text: 'Real dissection photos (Stanford Bassett Collection) – name the pinned structure in Latin.', meta: `${cadaver.length} photos · ${cadaver.reduce((n, p) => n + p.pins.length, 0)} pins`, ids: cadaver.map((p) => p.id) }),
    m3d.length && card({ id: 'muscle-3d', title: '3D muscles', text: 'Turn a 3D body, name the yellow muscle in Latin and learn origin, insertion and nerve.', meta: `${m3d.length} regions · ${m3d.reduce((n, r) => n + r.n, 0)} muscles`, ids: m3d.map((r) => 'm3d-' + r.slug) }),
    card({ id: 'name-it', title: 'Name it!', text: 'Read the clue and spell the term letter by letter. Keep your hearts, build a streak.', meta: `${decks.length} decks · ${terms} terms`, ids: decks.map((d) => d.id) }),
  ];
  const systems = [
    anki && card({ id: 'anatomy-anki', badge: 'New', icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="18" width="34" height="40" rx="5" class="ln"/><rect x="20" y="8" width="34" height="40" rx="5" class="hl"/><circle cx="37" cy="18" r="4" class="ln"/><path d="M37 22v13M29 26l8 2 8-2M37 35l-5 9M37 35l5 9" class="ln"/></svg>`, title: 'Anatomy Anki', text: 'The whole body in small daily portions, also for beginners. See a 3D picture, answer, learn why. It comes back just before you forget it, with statistics and a mock exam.', meta: `${anki.cards} cards · ${anki.structures} structures in ${anki.pictures} pictures`, ids: [] }),
    arteries && card({ id: 'arterial-tree', title: 'Arterial Tree', text: 'Draw the arteries from the heart to the last branch, always in the same order – then from memory.', meta: `${arteries.chapters.length} trees`, ids: ['arteries'] }),
    veins && card({ id: 'venous-tree', title: 'Venous Tree', text: 'Every vein as a drainage tree back to the right atrium – learn it, then draw it from memory.', meta: `${veins.chapters.length} trees`, ids: ['veins'] }),
    plexus.length && card({ id: 'learn-the-plexus', title: 'Learn the Plexus', text: 'Tap a nerve in the big plexus schematics, find the hidden label, or build the plexus from scratch.', meta: `${plexus.length} plexuses · ${plexus.reduce((n, p) => n + p.structures.length, 0)} structures`, ids: plexus.flatMap((p) => [1, 2, 3, 0].map((l) => `plexus-${p.slug}-${l}`)) }),
    cranial && card({ id: 'cranial-nerves', title: 'Cranial Nerve Metro', text: 'Each cranial nerve is a metro line from the brainstem through its foramen to its target.', meta: `12 nerves · ${cranial.cases.length} cases`, ids: ['cranial-clinic', 'cranial-quick'] }),
    nervemaster && card({ id: 'nerve-master', title: 'Nerve Master', text: 'Roots, course, muscles, skin map and lesions of the key nerves – then diagnose patients.', meta: `${nervemaster.nerves.length} nerves · ${nervemaster.nerves.reduce((a, n) => a + n.cases.length, 0)} cases`, ids: ['nerves'] }),
  ];
  const physio = heart ? [
    card({ id: 'cv-midterm', title: 'Cardiovascular Midterm II – Exam Coach', badge: 'Exam', text: 'Every syllabus point, spaced reviews, exam questions and a mock midterm with a readiness meter.', meta: '72 points · 99 questions · lectures 8–14', ids: ['cardiology'] }),
    card({ id: 'heart-games', title: 'Heart Physiology Games', text: 'One game per heart lecture: conduction, action potentials, ECG, valves on a live pressure curve, cardiac output.', meta: '4 lectures · 32 stages' }),
  ] : [];
  physio.unshift(card({ id: 'physio-anki', badge: 'New', icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="18" width="34" height="40" rx="5" class="ln"/><rect x="20" y="8" width="34" height="40" rx="5" class="hl"/><path d="M24 30h6l3-7 5 14 3-7h6" class="ln"/></svg>`, title: 'Physio Anki', text: 'Golden spaced-repetition flashcards for Physiology Colloquium 1 and 2 – understand the why, learn the facts, answer exam questions, explain out loud. Plans itself from your colloquium date.', meta: 'L1–L14 · flashcards · exam MCQs · explain-it · practicals', ids: [] }));
  physio.push(card({ id: 'biochem-cycles', icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="18" class="ln"/><path d="M44 14 L50 19 L43 22" class="ln"/><circle cx="32" cy="14" r="4" class="hl"/><circle cx="50" cy="32" r="4" class="hl"/><circle cx="32" cy="50" r="4" class="hl"/><circle cx="14" cy="32" r="4" class="hl"/></svg>`, badge: 'New', title: 'Biochemistry Cycles', text: 'Every pathway of the course as a cycle you can explore, put in order, label and rebuild from memory – enzymes, cofactors, ATP and regulation.', meta: `${BIOCHEM_PATHWAYS} pathways · spaced reviews`, ids: ['biochem-cycles'] }));
  const micro = [
    card({ id: 'embryo-journey', badge: 'New', icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="23" class="ln"/><path d="M40 18c-14-4-22 6-20 18s16 14 23 5c-7 1-12-2-11-8 8 2 14-7 8-15z" class="hl"/></svg>`, title: 'Embryo Journey', text: 'Grow an embryo from one egg to week 8. Nine short stations teach what happens in each phase, then you rebuild the whole film from memory.', meta: '9 stations · 26 steps · 16 cases', ids: [] }),
    card({ href: '__BASE__histology/', icon: HISTO, title: 'Splanchnohistology', text: 'Tap every label on the original seminar slides to learn it – then hide the labels and quiz yourself.', meta: '215 slides · 52 specimens' }),
    card({ id: 'cyto-anki', badge: 'Exam', icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="16" width="34" height="40" rx="5" class="ln"/><rect x="20" y="8" width="34" height="40" rx="5" class="hl"/><path d="M37 20l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" class="ln"/></svg>`, title: 'Cyto Anki', text: 'Spaced-repetition flashcards for the cytology exam – the Anki method: one fact per card, Again/Hard/Good/Easy, and a plan built from your exam date.', meta: '190 core cards · 236 definitions · 200 old exam questions · 125 short answers · 145 exam pictures', ids: [] }),
    card({ id: 'cyto-exam', badge: 'Exam', icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" class="ln"/><circle cx="30" cy="30" r="8" class="hl"/><circle cx="46" cy="20" r="3" class="hl"/><circle cx="18" cy="44" r="3" class="hl"/></svg>`, title: 'Cyto Exam Arena', text: 'Cytology, general histology and embryology: MCQ test, real exam pictures, written definitions, an oral exam draw and a must-know study guide.', meta: '200 questions · 124 exam pictures · 236 definitions · 125 short questions · 15 schemes · oral exam draw · 114 must-know summaries', ids: ['cyto-exam'] }),
    card({ id: 'parasite-hunter', title: 'Parasite Hunter', badge: 'Colloquium', text: 'All parasites of the course: cards, classification, life cycles, the practical exam and a 45-question simulation.', meta: '52 parasites · 390 questions', ids: ['parasito-colloq', 'parasito-tree'] }),
  ];
  const physics = [
    card({ id: 'physics-anki', badge: 'New', icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="32" rx="25" ry="10" class="ln"/><ellipse cx="32" cy="32" rx="25" ry="10" class="ln" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="25" ry="10" class="ln" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="5" class="hl"/></svg>`, title: 'Physics Anki', text: 'Flashcards for the medical physics exam. Choose the MCQ part or the oral part, take a mock test or draw two oral topics. Plans itself from your exam date.', meta: '20 chapters · 284 MCQs · 58 oral questions · mock test · oral draw', ids: [] }),
  ];
  const locked = [
    card({ href: '__BASE__games/arthrology-colloquium/', lock: true, icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 22 Q32 6 50 22" class="ln"/><circle cx="32" cy="28" r="9" class="hl"/><path d="M28 37 L25 56 H39 L36 37" class="ln"/></svg>`, title: 'Arthrology Colloquium', text: 'Joints & ligaments: real past questions, a 3D Joint Lab and a timed simulation.', meta: '183 questions' }),
    card({ href: '__BASE__games/practical-cadaver/', lock: true, icon: LOCK, title: 'Practical Cadaver', text: 'Our dissection videos, the must-know board list and a 60-second Latin clip test.', meta: 'Class only' }),
    card({ href: '__BASE__games/cadaver-atlas/', lock: true, icon: LOCK, title: 'Cadaver Atlas', text: 'My own study area.', meta: 'Owner only' }),
  ];

  const kidIcon = (d) => `<svg viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`;
  const kid = (hash, title, text, meta, icon) => card({ href: `__BASE__games/little-doctors/#${hash}`, title, text, meta, icon: kidIcon(icon), badge: 'New' });
  const kids = [
    kid('listen', 'Tap &amp; Listen', 'Touch the body, the bones or the organs and hear the Latin name. Then find them yourself.', '36 structures · spoken', '<path d="M20 10v14a12 12 0 0 0 24 0V10M32 36v6a10 10 0 0 0 20 0v-4" class="ln"/><circle cx="52" cy="34" r="5" class="hl"/>'),
    kid('bones', 'Bone Puzzle', 'The skeleton fell apart. Pull every bone back to its place, and it starts to dance.', '14 bones · 3 levels', '<circle cx="32" cy="22" r="14" class="ln"/><circle cx="27" cy="22" r="3"/><circle cx="37" cy="22" r="3"/><path d="M26 36v8h12v-8M32 44v4M27 44v3M37 44v3" class="ln"/><path d="M16 56h32" class="ln"/><circle cx="16" cy="56" r="4" class="hl"/><circle cx="48" cy="56" r="4" class="hl"/>'),
    kid('clinic', 'My Clinic', 'Ten little patients need a doctor. Listen, find the right organ or bone, and help.', '10 patients', '<rect x="10" y="20" width="44" height="32" rx="6" class="ln"/><path d="M24 20v-6h16v6" class="ln"/><path d="M28 28h8v6h6v8h-6v6h-8v-6h-6v-8h6z" class="hl"/>'),
    kid('trip', 'Body Trip', 'Travel with an apple, a breath of air or a drop of water through the body. Very funny at the end.', '3 trips', '<path d="M32 20c-12-8-20 2-18 14s10 20 18 16c8 4 16-4 18-16s-6-22-18-14z" class="ln"/><path d="M32 20c0-6 4-10 8-10" class="ln"/><circle cx="26" cy="32" r="4" class="hl"/>'),
    kid('words', 'Three Languages', 'The child chooses English, German or Arabic and learns every structure in that language and in Latin.', 'English · Deutsch · العربية', '<path d="M8 12h30v20H22l-8 8v-8H8z" class="ln"/><path d="M44 26h12v20h-6v8l-8-8H28v-8" class="ln"/><circle cx="23" cy="22" r="4" class="hl"/>'),
  ];

  const goals = [
    ['#clip', '⏱️', 'I have a clip test', clipcoach ? 'Start with <b>Clip Test Coach</b>, then practise spelling in <b>Clip Words</b>.' : 'Start with the <b>Pin test</b>.'],
    ['#exams', '📝', 'I have a colloquium or midterm', 'Play the <b>simulation</b> in Parasite Hunter, the Midterm Coach or Arthrology – it shows how ready you are.'],
    ['#systems', '🧠', 'I just want to understand', 'Draw the <b>arteries, veins and nerves</b> step by step until you can do it from memory.'],
  ];
  return `
<div class="eyebrow">Games</div>
<h1>Learn by playing.</h1>
<p class="lede">Study games for anatomy, physiology, biochemistry, histology, parasitology and physics. ${site.members ? (site.trialMinutes ? `Try every game free for ${site.trialMinutes} minutes – then they are part of the Games pass and the Full pass. Your` : 'All games are part of the Games pass and the Full pass. Your') : 'Your'} progress is saved on this device.</p>
${site.members ? `<div class="ma-trybar"><span>🎮 <b>Games pass</b>: every game without limits – €10 for 3 months. ⭐ <b>Full pass</b>: everything on the site – €30 for a year.</span><a href="__BASE__membership/">See the passes ›</a></div>` : ''}

<div class="gh-start">
  <h2>New here? Pick your goal</h2>
  <ol class="gh-goals">${goals.map(([h, e, t, d], i) => `<li><a href="${h}"><span class="gh-num">${i + 1}</span><span><b><span aria-hidden="true">${e}</span> ${t}</b><small>${d}</small></span></a></li>`).join('')}</ol>
  <p class="gh-how"><b>How every game works:</b> learn first → quiz yourself → come back when the game says “due for review”. Latin names everywhere, like in the exam.</p>
</div>

<nav class="gh-jump" aria-label="Game sections">
  <a href="#clip">⏱️ Clip test</a><a href="#systems">🫀 Vessels &amp; nerves</a><a href="#physio">💓 Physiology &amp; biochemistry</a><a href="#micro">🔬 Histology, embryology &amp; parasites</a><a href="#physics">⚛️ Physics</a><a href="#kids">🧸 For kids</a><a href="#locked">🔒 Private</a>
</nav>

${section('clip', '⏱️', 'Anatomy · Clip test practice', 'Name structures in Latin – the way the practical exam asks.', clipTest)}
${section('systems', '🫀', 'Anatomy · Vessels &amp; nerves', 'Build each system step by step until you can draw it from memory.', systems)}
<div id="exams"></div>
${section('physio', '💓', 'Physiology & biochemistry', 'The heart lectures as games, a coach for the midterm, and every biochemistry cycle to learn by heart.', physio)}
${section('micro', '🔬', 'Histology, Embryology &amp; Parasitology', 'Slides, embryo, parasites and colloquium training.', micro)}
${section('physics', '⚛️', 'Medical physics', 'For the first-year exam: the MCQ part and the oral part.', physics)}
${section('kids', '🧸', 'Little Doctors · for children from 5', `Five spoken games about the human body with Latin names. Nothing to read, no time pressure, no losing. ${site.members && site.trialMinutes ? `They have their own ${site.trialMinutes} free minutes and are part of the Games pass (€10 for 3 months).` : ''}`, kids)}
${section('locked', '🔒', 'Private · password needed', 'Class material that I cannot share publicly. Without the password these stay locked.', locked)}

<p class="empty game-note">More games are coming with every region.</p>
<script src="__BASE__assets/games-hub.js" defer></script>`;
}

export function nameItPage({ site, decks }) {
  const cards = decks.map((d) => `
    <button type="button" class="deck" data-deck="${esc(d.id)}">
      <span class="deck-region">${esc(d.region || '')}</span>
      <span class="deck-title">${esc(d.title)}</span>
      <span class="deck-meta">${d.items.length} terms <span class="deck-best" data-best="${esc(d.id)}"></span></span>
    </button>`).join('');
  return `
${gameShellTop('Name it!', 'Games', 'Read the clue, type the term. Perfect answers build your streak – mistakes cost points, giving up costs a heart.')}
<div class="ni" id="ni">
  <section class="ni-pick" id="niPick">
    <div class="seg" role="radiogroup" aria-label="Mode">
      <label><input type="radio" name="nimode" value="learn" checked><span><b>Practise</b><small>letters shown</small></span></label>
      <label><input type="radio" name="nimode" value="test"><span><b>Challenge</b><small>letters hidden</small></span></label>
    </div>
    <div class="decks">${cards}</div>
  </section>

  <section class="ni-play" id="niPlay" hidden>
    <div class="hud">
      <button type="button" class="hud-btn" id="niQuit" aria-label="Back to decks">✕</button>
      <span class="hearts" id="niHearts" aria-label="Lives"></span>
      <span class="dots" id="niDots" aria-hidden="true"></span>
      <span class="streak" id="niStreak" aria-live="polite"></span>
      <span class="score" id="niScore">0</span>
      <button type="button" class="hud-btn" id="niSound" aria-label="Sound on/off">🔊</button>
    </div>
    <div class="ni-card" id="niCard">
      <div class="ni-deck" id="niDeckName"></div>
      <p class="ni-clue" id="niClue"></p>
      <div class="tiles" id="niTiles" aria-hidden="true"></div>
      <input class="ni-input" id="niInput" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type here…" aria-label="Your answer">
      <div class="ni-float" id="niFloat" aria-hidden="true"></div>
      <div class="ni-actions">
        <button type="button" class="chip" id="niHint">💡 Hint <kbd>Tab</kbd></button>
        <button type="button" class="chip" id="niGive">🏳 Show answer <kbd>Esc</kbd></button>
      </div>
      <p class="ni-msg" id="niMsg" aria-live="polite"></p>
    </div>
  </section>

  <section class="ni-end" id="niEnd" hidden>
    <div class="stars" id="niStars"></div>
    <h2 id="niEndTitle"></h2>
    <div class="end-stats" id="niEndStats"></div>
    <div id="niReview"></div>
    <div class="btns"><button type="button" class="btn primary" id="niAgain">Play again</button> <button type="button" class="btn" id="niBack">Other deck</button></div>
  </section>
</div>
<p class="empty game-note">Scores are saved only in this browser. Clues are written by me; terms follow standard anatomical nomenclature.</p>
<script type="application/json" id="gameDecks">${JSON.stringify(decks).replace(/</g, '\\u003c')}</script>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/name-it.js" defer></script>`;
}

export const PT_CATEGORIES = [['muscles', 'Muscles'], ['vessels', 'Arteries & veins'], ['nerves', 'Nerves']];
export const PT_REGIONS = ['Head', 'Neck', 'Back', 'Thorax', 'Abdomen'];

export function pinTestPage({ site, plates, cadaver = false }) {
  const regions = [...PT_REGIONS, ...new Set(plates.map((p) => p.region).filter((r) => !PT_REGIONS.includes(r)))];
  const count = (f) => plates.filter(f).reduce((n, p) => n + p.pins.length, 0);
  const plateCard = (p) => `
      <button type="button" class="deck plate" data-plate="${esc(p.id)}" data-cat="${esc(p.category)}">
        <img src="__BASE__games/${esc(p.dir || 'plates')}/thumbs/${esc(p.image)}" alt="" loading="lazy">
        <span class="deck-title">${esc(p.title)}</span>
        <span class="deck-meta">${esc(p.layer || '')} · ${p.pins.length} pins <span class="deck-best" data-best="${esc(p.id)}"></span></span>
      </button>`;
  const cats = cadaver ? [['cadaver', 'Real cadaver']] : PT_CATEGORIES;
  const tabs = cadaver ? '' : PT_CATEGORIES.map(([k, l], n) => `<label><input type="radio" name="ptcat" value="${k}"${n ? '' : ' checked'}><span><b>${l}</b><small>${count((p) => p.category === k)} pins</small></span></label>`).join('');
  const sections = regions.filter((r) => plates.some((p) => p.region === r)).map((r) => {
    const rp = plates.filter((p) => p.region === r);
    return `
    <div class="pt-region" data-region="${esc(r)}">
      <div class="pt-region-head"><h3>${esc(r)}</h3>
        <button type="button" class="exam-btn" data-exam="${esc(r)}">🎯 Mixed clip test · ${esc(r)} <small>${Math.min(20, count((p) => p.region === r))} random pins from muscles, vessels & nerves</small><span class="deck-best" data-best="exam:${esc(r)}"></span></button>
      </div>
      ${cats.map(([k]) => `<div class="decks" data-cat-group="${k}">${rp.filter((p) => p.category === k).map(plateCard).join('') || '<p class="empty pt-none">Coming soon.</p>'}</div>`).join('')}
    </div>`;
  }).join('');
  return `
${cadaver
  ? gameShellTop('Real cadaver clip test', 'Games · Real dissection photos', 'Real dissection photos. A pin points at a structure – name it in Latin, just like in the clip test.')
  : gameShellTop('Pin test', 'Games · Clip-test practice', 'A pin points at a structure – name it in Latin. Muscles, vessels and nerves for every region of the clip test.')}
<button type="button" class="exam-btn hy-btn" data-exam="__HY__">⭐ Most asked in real clip tests <small>${plates.reduce((n, p) => n + p.pins.filter((q) => q.hy).length, 0)} pins taken from the whiteboard lists of past clip tests – random 20</small><span class="deck-best" data-best="exam:__HY__"></span></button>
<div class="pt" id="pt">
  <section class="pt-pick" id="ptPick">
    <div class="pt-controls">
      ${tabs ? `<div class="seg seg-cat" role="radiogroup" aria-label="What to practise">${tabs}</div>` : ''}
      <div class="seg seg4" role="radiogroup" aria-label="Mode">
        <label><input type="radio" name="ptmode" value="type" checked><span><b>Clip test</b><small>type the name</small></span></label>
        <label><input type="radio" name="ptmode" value="choose"><span><b>Choose</b><small>4 options</small></span></label>
        <label><input type="radio" name="ptmode" value="find"><span><b>Find it</b><small>click the pin</small></span></label>
        <label><input type="radio" name="ptmode" value="study"><span><b>Study</b><small>tap to reveal</small></span></label>
      </div>
    </div>
    ${sections}
  </section>

  <section class="pt-play" id="ptPlay" hidden>
    <div class="hud">
      <button type="button" class="hud-btn" id="ptQuit" aria-label="Back to plates">✕</button>
      <span class="pt-title" id="ptTitle"></span>
      <span class="dots" id="ptDots" aria-hidden="true"></span>
      <span class="streak" id="ptStreak"></span>
      <span class="score" id="ptScore">0</span>
      <button type="button" class="hud-btn" id="ptSound" aria-label="Sound on/off">🔊</button>
    </div>
    <div class="pt-grid">
      <figure class="pt-fig" id="ptFig">
        <button type="button" class="btn pt-zoom" id="ptZoom">🔍 Zoom</button>
        <div class="pt-stage" id="ptStage"><img id="ptImg" alt=""><div class="pt-pins" id="ptPins"></div></div>
        <figcaption id="ptCredit"></figcaption>
      </figure>
      <div class="pt-panel" id="ptPanel">
        <div class="pt-q" id="ptQ"></div>
        <form class="pt-form" id="ptForm" autocomplete="off">
          <input class="ni-input" id="ptInput" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Name of the pinned structure…" aria-label="Your answer">
          <div class="pt-btns"><button class="btn primary" type="submit">Check <kbd>Enter</kbd></button><button class="btn" type="button" id="ptDunno">I don't know</button></div>
        </form>
        <div class="pt-options" id="ptOptions"></div>
        <div class="pt-feedback" id="ptFeedback" aria-live="polite"></div>
        <button class="btn primary pt-next" type="button" id="ptNext" hidden>Next ›</button>
      </div>
    </div>
  </section>

  <section class="ni-end" id="ptEnd" hidden>
    <div class="stars" id="ptStars"></div>
    <h2 id="ptEndTitle"></h2>
    <div class="end-stats" id="ptEndStats"></div>
    <div id="ptReview"></div>
    <div class="btns"><button type="button" class="btn primary" id="ptAgain">Play again</button> <button type="button" class="btn" id="ptBack">Other plate</button></div>
  </section>
</div>
<p class="empty game-note">${cadaver ? 'Real dissection photos from the David L. Bassett Collection, © Stanford University, licensed CC BY-SA 4.0. Photos enlarged and pins added by Mumen Anatomy (same licence). The originals are small, so fine structures are not pinned.' : "Plates: Sobotta's Atlas and Text-book of Human Anatomy (1909), public domain via Wikimedia Commons – labels removed and pins added by Mumen Anatomy."} Latin and English names are both accepted. Scores are saved only in this browser.</p>
<script type="application/json" id="ptPlates">${JSON.stringify(plates).replace(/</g, '\\u003c')}</script>
<script>window.PT_BASE = ${JSON.stringify(site.base)};</script>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/pin-test.js" defer></script>`;
}

function m3dWidget({ regions, embed = false, region = '' }) {
  return `
<div class="m3${embed ? ' m3-embed' : ''}" id="m3d" data-base="__BASE__"${embed ? ` data-mode="explore" data-region="${esc(region)}"` : ''}>
  <div class="m3-bar">
    <label class="m3-region">Region <select id="m3dRegion"></select></label>
    <div class="m3-modes" role="group" aria-label="Mode">
      <button type="button" class="on" data-mode="type">✍️ Name it</button>
      <button type="button" data-mode="find">👆 Find it</button>
      <button type="button" data-mode="explore">🔍 Explore</button>
    </div>
    <span class="m3-prog" id="m3dProg"></span>
  </div>
  <div class="m3-stage">
    <canvas id="m3dCanvas" aria-label="3D model of the muscles"></canvas>
    <div class="m3-loading" id="m3dLoading">Loading the 3D model…</div>
    <aside class="m3-card" id="m3dCard" hidden></aside>
    <div class="m3-toast" id="m3dToast" hidden role="status" aria-live="polite"></div>
    <div class="m3-hidebar">
      <button type="button" id="m3dHide" aria-pressed="false" title="Then click muscles to hide them (key H)">✋ Hide muscles</button><button type="button" id="m3dUndo" disabled title="Bring back the last one (key U)">↶ Undo</button><button type="button" id="m3dShowAll" disabled>Show all</button>
    </div>
    <div class="m3-views">
      <button type="button" data-view="front">Front</button><button type="button" data-view="back">Back</button><button type="button" data-view="left">Left</button><button type="button" data-view="right">Right</button><button type="button" data-view="top">Top</button>
    </div>
    <div class="m3-toggles"><label><input type="checkbox" id="m3dBones" checked> Bones</label><label><input type="checkbox" id="m3dIso"> Only the asked muscle</label><span id="m3dCount" class="muted"></span></div>
  </div>
  <div class="m3-play">
    <p class="m3-prompt" id="m3dPrompt"></p>
    <form id="m3dForm" class="m3-form" autocomplete="off">
      <input id="m3dInput" type="text" placeholder="e.g. M. masseter" spellcheck="false" autocapitalize="off">
      <button class="btn primary" type="submit">Check</button>
      <button class="btn" type="button" id="m3dHint">Hint</button>
      <button class="btn" type="button" id="m3dSkip">Show</button>
    </form>
    <p class="m3-msg" id="m3dMsg" aria-live="polite"></p>
    <button class="btn primary" type="button" id="m3dNext" hidden>Next ›</button>
  </div>
  ${embed ? '<p class="m3-embed-tip">🔍 Click a muscle to see its origin, insertion and nerve · ✋ Hide muscles to look underneath · <a href="__BASE__games/muscle-3d/?region=head">Train these muscles in the 3D game →</a></p>' : ''}
  <p class="m3-credit">3D models: <a href="https://www.z-anatomy.com/" rel="noopener">Z-Anatomy</a>, derived from <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" rel="noopener">BodyParts3D</a> © DBCLS – CC BY-SA 4.0. Tap ✋ Hide muscles, then click a muscle to peel it away and see what lies underneath. Drag to turn · scroll or pinch to zoom · right-drag or two fingers to move.</p>
</div>
<script type="application/json" id="m3dRegions">${JSON.stringify(regions.map((r) => ({ slug: r.slug, title: r.title }))).replace(/</g, '\\u003c')}</script>
<script src="__BASE__assets/game-sound.js" defer></script>
<script type="module" src="__BASE__assets/muscle-3d.js"></script>`;
}

/** 3D model of just this topic's muscles, shown at the top of a topic page. */
export function topic3dBlock(region) {
  return `<section class="topic-3d" aria-label="3D model">
  <h2 class="topic-3d-title">🧍 ${esc(region.title)} in 3D</h2>
  ${m3dWidget({ regions: [region], embed: true, region: region.slug })}
</section>`;
}

/** Chapter view of the 3D Body Explorer (bones, nerves, vessels …) at the top of a topic page. */
export function topicExplorerBlock(slug, t) {
  const src = `__BASE__explore/?topic=${encodeURIComponent(slug)}`;
  return `<section class="topic-3d" aria-label="3D model">
  <h2 class="topic-3d-title">🧍 ${esc(t.title)} in 3D</h2>
  <div class="topic-3d-frame"><iframe src="${src}&embed=1" loading="lazy" title="3D model: ${esc(t.title)}" allow="fullscreen"></iframe></div>
  <p class="m3-embed-tip">🔍 Click any structure to see its name and facts · drag to turn, scroll to zoom · <a href="${src}" target="_blank" rel="noopener">Open full screen ↗</a></p>
</section>`;
}

export function muscle3dPage({ site, regions }) {
  return `
${gameShellTop('3D muscles', 'Games · interactive 3D', 'Rotate the model with your mouse or finger, zoom in, and name the yellow muscle in Latin. After each answer you see its origin, insertion and nerve.')}
${m3dWidget({ regions })}`;
}

export function plexusPage({ site, plexuses, planned = [] }) {
  const have = new Set(plexuses.map((p) => p.slug));
  const chips = planned.map((p) => `<button type="button" class="px-plexus${have.has(p.slug) ? '' : ' soon'}" data-plexus="${esc(p.slug)}"${have.has(p.slug) ? '' : ' disabled'}>${esc(p.title)}${have.has(p.slug) ? '' : ' <small>soon</small>'}</button>`).join('');
  const lvl = (n, t, s) => `<button type="button" class="px-level" data-level="${n}"><strong>${t}</strong><small>${s}</small><small class="px-best" data-best-level="${n}"></small></button>`;
  return `
${gameShellTop('Learn the Plexus', 'Games · interactive schematic', 'Understand how the nerves start, join, split and reach their muscles. Tap any structure to learn it – then test yourself: one label is hidden, you name it in Latin.')}
<div class="px" id="px" data-base="__BASE__">
  <div class="px-top">
    <div class="px-plexi" role="group" aria-label="Plexus">${chips}</div>
    <div class="px-modes" role="group" aria-label="Mode">
      <button type="button" data-mode="explore" class="on">🔍 Explore</button>
      <button type="button" data-mode="quiz">❓ Guess the missing label</button>
      <button type="button" data-mode="build">✏️ Build from scratch</button>
      <button type="button" id="pxSound" class="px-sound" aria-label="Sound on or off">🔊</button>
    </div>
  </div>
  <div class="px-head"><h2 id="pxTitle"></h2><p id="pxIntro" class="muted"></p></div>
  <div class="px-levels" id="pxLevels" hidden>
    <p id="pxPrompt2" class="px-pick">Choose a level – 10 questions, the hidden structure glows yellow:</p>
    ${lvl(1, 'Beginner', 'Radices, Trunci, Divisiones, Fasciculi')}
    ${lvl(2, 'Intermediate', 'Terminal nerves and main branches')}
    ${lvl(3, 'Advanced', 'Small branches and the roots of the N. medianus')}
    ${lvl(0, 'Everything', 'All structures mixed')}
  </div>
  <div class="px-roots" id="pxRoots" role="group" aria-label="Highlight a spinal segment"></div>
  <div class="px-wide">
    <div class="px-stage" id="pxStage"></div>
    <div class="px-legend" id="pxLegend"></div>
    <section class="px-play" id="pxPlay" hidden>
      <div class="px-hud" id="pxHud">
        <span class="px-count" id="pxCount"></span>
        <span class="px-progress"><i id="pxBar"></i></span>
        <span>Score <strong id="pxScore">0</strong></span>
        <span>🔥 <strong id="pxStreak">0</strong></span>
        <button type="button" class="px-quit" id="pxQuit">End round</button>
      </div>
      <p class="px-prompt" id="pxPrompt"></p>
      <form id="pxForm" class="px-form" autocomplete="off">
        <input id="pxInput" type="text" placeholder="e.g. N. musculocutaneus" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Latin name of the hidden structure">
        <button class="btn primary" type="submit">Check</button>
        <button class="btn" type="button" id="pxHint">Hint</button>
        <button class="btn" type="button" id="pxShow">Show</button>
      </form>
      <p class="px-msg" id="pxMsg" aria-live="polite"></p>
      <button class="btn primary" type="button" id="pxNext" hidden>Next ›</button>
    </section>
    <section class="px-end" id="pxEnd" hidden></section>
    <section class="px-build" id="pxBuild" hidden></section>
    <section class="px-info" id="pxInfo" aria-live="polite"></section>
  </div>
  <p class="px-credit">Muscle pictures: Sobotta, <i>Atlas and Text-book of Human Anatomy</i> (1909), public domain via Wikimedia Commons. Abbreviations: N. = Nervus, Nn. = Nervi, M. = Musculus, Mm. = Musculi, A. = Arteria, V. = Vena, R. = Ramus, Rr. = Rami, Fasc. = Fasciculus, Div. = Divisio.</p>
</div>
<script type="application/json" id="pxData">${JSON.stringify(plexuses).replace(/</g, '\\u003c')}</script>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/plexus.js" defer></script>`;
}

export const HEART_GAME_LECTURES = { 'cardiac-muscle-and-excitation-of-the-heart': 8, 'the-electrocardiogram-ecg': 9, 'cardiac-cycle-and-hemodynamics': 10, 'cardiac-output': 11 };
const HEART_GAME_NAMES = { 8: ['⚡', 'Spark of the heart', 'Light up the conduction path, build the ventricular and pacemaker action potentials, and rebuild the lecture from memory.'], 9: ['📈', 'ECG detective', 'Draw the normal ECG, count rates, find the axis and name 13 rhythms on real-looking strips.'], 10: ['🫀', 'Valve commander', 'Watch one heartbeat on a live pressure curve – then open and close the valves yourself.'], 11: ['💪', 'Pump manager', 'Predict what happens to EDV, SV and CO in 10 patients – then watch the pressure–volume loop change.'] };
export function heartGamePromo(slug) {
  const id = HEART_GAME_LECTURES[slug];
  if (!id) return '';
  const [icon, name, text] = HEART_GAME_NAMES[id];
  return `<details class="hg-curves"><summary><span class="hg-pi" aria-hidden="true">📈</span><span><b>Interactive curves of this lecture</b><span>Open, then tap any point of a graph – it tells you exactly what happens there.</span></span></summary><div class="hg hg-embed" id="hg" data-base="__BASE__" data-curves="${id}"><p class="mute">Loading the curves…</p></div></details><script src="__BASE__assets/heart.js" defer></script>
<a class="hg-promo" href="__BASE__games/heart-games/#l${id}"><span class="hg-pi" aria-hidden="true">${icon}</span><span><b>🎮 Play the game: ${name}</b><span>${text}</span></span><span class="hg-pgo">Play ›</span></a>`;
}

export function heartGamesPage({ site }) {
  return `
${gameShellTop('Heart Physiology Games', 'Games · physiology · cardiovascular', 'One game for every heart lecture. Read the lecture first – or jump straight in if you already have an idea. Each game is a short path of stages, and the last one is always the same: rebuild the whole lecture from memory.')}
<div class="hg" id="hg" data-base="${site.base}">
  <div id="hgApp"></div>
  <div id="hgToast" role="status" aria-live="polite"></div>
  <p class="foot">Texts and questions: Mumen Anatomy, from my own lecture summaries. ECG strips, curves and the pump model are drawn by the game (schematic, not patient recordings).</p>
</div>
<script src="__BASE__assets/heart.js" defer></script>`;
}

export function cranialPage({ site, data }) {
  return `
${gameShellTop('Cranial Nerve Metro', 'Games · cranial nerves', 'Every cranial nerve is a metro line. It starts in the brain, stops inside the skull, leaves through its foramen and ends at its target. Learn the route once – and the functions, muscles and clinical signs hang on it.')}
<div class="cn" id="cn">
  <div class="px-top">
    <div class="px-modes" role="group" aria-label="Mode">
      <button type="button" data-mode="explore" class="on">🗺️ Explore the map</button>
      <button type="button" data-mode="ride">🚇 Ride the line</button>
      <button type="button" data-mode="clinic">🩺 Clinic</button>
      <button type="button" data-mode="quiz">⚡ Quick quiz</button>
      <button type="button" id="cnSound" class="px-sound" aria-label="Sound on or off">🔊</button>
    </div>
  </div>
  <div class="px-wide">
    <div class="px-stage cn-stage" id="cnStage"></div>
    <p class="cn-help">White capsules = interchange stations (foramina, sinus, ganglion) that several nerves share. Lines always run the same way: brain → inside the skull → skull exit → outside → target.</p>
    <section class="cn-panel" id="cnPanel" hidden></section>
    <section class="px-info cn-info" id="cnInfo" aria-live="polite"></section>
  </div>
</div>
<script type="application/json" id="cnData">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/cranial.js" defer></script>`;
}

const cntTree = (x) => 1 + (x.kids || []).reduce((a, k) => a + cntTree(k), 0);
function treeGamePage({ site, data, title, eyebrow, lede, cfg = {}, theme = '', routeBtn, quizBtn, credit }) {
  const payload = { ...data, cfg };
  return `
${gameShellTop(title, eyebrow, lede)}
<div class="ar${theme ? ' ar-' + theme : ''}" id="ar" data-base="__BASE__">
  <div class="px-top">
    <div class="px-modes" role="group" aria-label="Mode">
      <button type="button" data-mode="learn" class="on">👀 Watch it grow</button>
      <button type="button" data-mode="draw">✏️ Draw it</button>
      <button type="button" data-mode="path">${routeBtn}</button>
      <button type="button" data-mode="supply">${quizBtn}</button>
      <button type="button" id="arSound" class="px-sound" aria-label="Sound on or off">🔊</button>
    </div>
    <div class="ar-levels" role="group" aria-label="How much detail"><span>Detail:</span><button type="button" data-level="1" title="Only what every doctor must know">Core</button><button type="button" data-level="2" title="Core + usual exam branches">Exam</button><button type="button" data-level="3" title="Everything in the game">Complete</button></div>
  </div>
  <div class="ar-layout">
    <nav class="ar-chapters" aria-label="Trees"><div class="ar-overall" id="arOverall"></div><div id="arChapters"></div></nav>
    <div class="ar-main">
      <div class="ar-title" id="arTitle"></div>
      <div class="ar-stage" id="arStage"></div>
      <div class="ar-bottom"><section class="ar-panel" id="arPanel" aria-live="polite"></section><section class="ar-info" id="arInfo"></section></div>
    </div>
  </div>
  ${credit ? `<p class="px-credit">${credit}</p>` : ''}
</div>
<script type="application/json" id="arData">${JSON.stringify(payload).replace(/</g, '\\u003c')}</script>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/arteries.js?v=${site.v || ''}" defer></script>`;
}

export function arteriesPage({ site, data }) {
  const total = data.chapters.reduce((a, c) => a + cntTree(c.root), 0);
  return treeGamePage({ site, data, title: 'Arterial Tree', eyebrow: 'Games · arteries',
    lede: `Draw the arteries of the whole body step by step – from the left ventricle to the terminal branches, always in the same order. After every branch you learn what it supplies and why it matters. Watch it grow, trace it, recall it, then draw it from memory: ${data.chapters.length} trees, ${total} arteries.`,
    routeBtn: '🧭 Route from the heart', quizBtn: '🩺 What does it supply?',
    credit: '' });
}

export function veinsPage({ site, data }) {
  const total = data.chapters.reduce((a, c) => a + cntTree(c.root), 0);
  return treeGamePage({ site, data, title: 'Venous Tree', eyebrow: 'Games · veins', theme: 'vein',
    lede: `Learn the veins of the whole body as drainage trees – every tree ends at the right atrium. Build each one from the big trunk out to the small tributaries, and for every vein learn what it drains and why it matters (varices, thrombosis, central lines, portosystemic anastomoses). ${data.chapters.length} trees, ${total} veins.`,
    routeBtn: '🧭 Back to the heart', quizBtn: '🩺 What does it drain?',
    cfg: { key: 'ma-veins', title: 'Venous tree', noun: 'vein', sup: 'Drains', from: 'Drains into', kids: 'Tributaries', ask: 'Which vein drains …', example: 'V. facialis', up: true, maps: 'veins' },
    credit: 'Read every line as blood flowing towards the heart.' });
}

export function nerveMasterPage({ site, data }) {
  const cases = data.nerves.reduce((a, n) => a + n.cases.length, 0);
  return `
${gameShellTop('Nerve Master', 'Games · nerves', `Master the ${data.nerves.length} nerves every doctor must know – like a clinician, not like a list. For each nerve you prove five skills: where it comes from, its course, the muscles it moves, the skin it feels and what a lesion looks like. Then work a shift in the Neuro Clinic: ${cases} patients, find the nerve and the exact site of the lesion.`)}
<div class="nm" id="nm" data-base="__BASE__">
  <div class="nm-goal" id="nmGoal"></div>
  <div class="px-top">
    <div class="px-modes" role="group" aria-label="Mode">
      <button type="button" data-tab="map" class="on">🗺️ Nerves</button>
      <button type="button" data-tab="clinic">🩺 Neuro Clinic</button>
      <button type="button" data-tab="review">🔁 Review</button>
      <button type="button" id="nmSound" class="px-sound" aria-label="Sound on or off">🔊</button>
    </div>
  </div>
  <div id="nmMain" class="nm-main" aria-live="polite"></div>
</div>
<script type="application/json" id="nmData">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/nerve-master.js?v=${site.v || ''}" defer></script>`;
}

export function clipWordsPage({ site, data }) {
  const all = data.regions.flatMap((r) => r.groups.flatMap((g) => g.w));
  const core = data.regions.filter((r) => !r.optional).flatMap((r) => r.groups.flatMap((g) => g.w));
  return `
${gameShellTop('Clip Words', 'Games · clip test', `Write every Latin name of the clip test correctly – head, neck, back, thorax, abdomen and pelvis (no limbs): ${core.length} names sorted by region, ${core.filter((w) => w.p === 3).length} marked ★★★ as very likely clipped (the structures from the board are always ★★★). Learn them, write them from memory with a letter-by-letter spelling check, and finish with a 60-second-per-clip simulation.`)}
<div class="cw" id="cw" data-base="__BASE__">
  <div class="cw-goal" id="cwGoal"></div>
  <div class="px-top"><div class="px-modes"><button type="button" class="on" data-act="home">🗂️ Regions</button><button type="button" data-act="today">🎯 Today</button><button type="button" data-act="sim">⏱️ Simulation</button><button type="button" id="cwSound" class="px-sound" aria-label="Sound on or off">🔊</button></div></div>
  <div id="cwMain" class="cw-main" aria-live="polite"></div>
</div>
<script type="application/json" id="cwData">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/clip-words.js?v=${site.v || ''}" defer></script>`;
}

export function clipCoachPage({ site, data }) {
  return `
${gameShellTop('Clip Test Coach', 'Games · practical test', 'How ready are you for the next clip test? Go through every structure that can be clipped – step by step, most asked first – then test yourself with 60 seconds per clip.')}
<div class="ct" id="ct" data-base="__BASE__">
  <div class="px-top"><p class="ct-exam">📅 Practical test: back, head, neck, thorax, abdomen and pelvis – the path follows your seminar plan.</p><button type="button" id="ctSound" class="px-sound" aria-label="Sound on or off">🔊</button></div>
  <div id="ctMain"></div>
  <p class="px-credit">Atlas paintings: Sobotta, Atlas and Text-book of Human Anatomy (1909), public domain. Cadaver photos: Bassett Collection, © Stanford University, CC BY-SA 4.0 (pins added by Mumen Anatomy).</p>
</div>
<script type="application/json" id="ctData">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/cliptest.js" defer></script>`;
}

export function prayerPage(quran = '') {
  return `
<section class="g-head">
  <p class="eyebrow">Prayer times · أوقات الصلاة</p>
  <h1>Prayer times</h1>
  <p class="lede">The five daily prayers for your city – calculated for today, with the next prayer, tomorrow's times and the Qibla direction.${quran ? ' Below them: a verse of the Quran explained every day, and the whole Quran to read.' : ''}</p>
  ${quran ? '<nav class="pr-jump" aria-label="On this page"><a href="#prayer">Prayer times</a><a href="#qrDay">Verse of the day</a><a href="#qrBody">Read the Quran</a></nav>' : ''}
</section>
<div id="prayer" class="prayer"><p class="muted">Loading the prayer times …</p></div>${quran}`;
}

// ---------- 3D Body Explorer ----------
function explorePromo(site, ex) {
  const u = (p = '') => site.base + p;
  return `<section class="block bx-promo" aria-labelledby="h-3d">
  <div class="bx-promo-in">
    <div class="bx-promo-text">
      <div class="eyebrow">New · 3D Body Explorer</div>
      <h2 id="h-3d">Explore the whole body in 3D</h2>
      <p>The complete skeleton, every muscle, the joints, arteries, veins, nerves, the brain and the inner organs – one model you can turn, zoom and take apart. Search any structure by its Latin name and it lights up, with the main facts and the famous clinical things every good doctor knows.</p>
      <form class="bx-promo-form" action="${u('explore/')}" method="get" role="search">
        <label class="sr-only" for="bxHomeQ">Search a structure</label>
        <input id="bxHomeQ" name="q" type="search" placeholder="Search in Latin – e.g. M. supraspinatus, Os scaphoideum" autocomplete="off" spellcheck="false">
        <button class="btn primary" type="submit">Find in 3D</button>
      </form>
      <p class="bx-promo-meta">${ex.structures + ex.groups} structures · ${ex.withClin} with clinical notes · <a href="${u('explore/')}">Open the 3D body ›</a></p>
    </div>
    <a class="bx-promo-art" href="${u('explore/')}" aria-label="Open the 3D Body Explorer"><img src="${u('assets/anatomy-model.webp')}" width="800" height="870" alt="Anatomical model overview: a figure surrounded by the brain, muscles, lungs, kidneys, intestines, heart and skeleton" loading="lazy" decoding="async"></a>
  </div>
</section>`;
}
const BODY_SVG = `<svg viewBox="0 0 200 300" aria-hidden="true"><defs><radialGradient id="bxg" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#2a313b"/><stop offset="1" stop-color="#10151b"/></radialGradient></defs><rect width="200" height="300" rx="16" fill="url(#bxg)"/><g fill="#a8473f" stroke="#7d2f29" stroke-width="1"><circle cx="100" cy="42" r="17" fill="#e9dfc9" stroke="#b9ad95"/><path d="M78 66h44l14 10 6 52-10 4-6-38-4 50 4 50-6 62h-14l-4-58-2 58h-14l-6-62 4-50-4-50-6 38-10-4 6-52z"/></g><g fill="none" stroke="#e9dfc9" stroke-width="2" opacity=".9"><path d="M100 66v124M86 84c8 4 20 4 28 0M84 96c10 5 22 5 32 0M86 108c8 4 20 4 28 0"/></g><circle cx="122" cy="80" r="9" fill="#f2c94c" opacity=".95"/><path d="M131 80h34" stroke="#f2c94c" stroke-width="2"/><rect x="150" y="66" width="44" height="26" rx="6" fill="#0f141a" stroke="#f2c94c"/><text x="172" y="83" text-anchor="middle" font-size="10" fill="#f2c94c" font-family="Georgia,serif">M. delt.</text></svg>`;

export function explorePage({ site, stats }) {
  const layer = (k, label, on) => `<label><input type="checkbox" id="bxL-${k}"${on ? ' checked' : ''}> ${label}</label>`;
  return `
<div class="bx" id="bx" data-base="__BASE__" data-v="${stats.ver || site.v || ''}">
  <div class="bx-head">
    <div>
      <div class="eyebrow">3D Body Explorer</div>
      <h1>Explore the human body in 3D</h1>
      <p class="bx-sub">Search a structure in Latin (or English), click anything on the model, turn it, take it apart. Every structure has its Latin name; many have the main facts and the clinical pearls to know. <a href="__BASE__#how-to-study-anatomy">▶ How to use it (video)</a> <span id="bxCount" class="muted"></span></p>
    </div>
  </div>
  <div class="bx-stage">
    <canvas id="bxCanvas" aria-label="3D model of the human body"></canvas>
    <div class="bx-search" role="search">
      <input id="bxQ" type="search" placeholder="Search in Latin – e.g. M. deltoideus, Os scaphoideum, Lig. cruciatum anterius" autocomplete="off" spellcheck="false" autocapitalize="off" role="combobox" aria-expanded="false" aria-controls="bxList" aria-label="Search a structure">
      <ul id="bxList" class="bx-list" role="listbox" hidden></ul>
    </div>
    <details class="bx-panel" open>
      <summary>Layers & view</summary>
      <div class="bx-layers">
        ${layer('bones', 'Skeleton', true)}${layer('muscles', 'Muscles', true)}${layer('joints', 'Joints & ligaments', false)}${layer('fascia', 'Fasciae, bursae, sheaths', false)}${layer('arteries', '<span class="bx-dot" style="background:#d8332c"></span>Arteries & heart', false)}${layer('veins', '<span class="bx-dot" style="background:#3d6fd6"></span>Veins', false)}${layer('nerves', '<span class="bx-dot" style="background:#f0d24a"></span>Nerves', false)}${layer('brain', '<span class="bx-dot" style="background:#e7c9b8"></span>Brain & sense organs', false)}${layer('organs', '<span class="bx-dot" style="background:#c9826b"></span>Organs (gut, lungs, kidneys, ureter …)', false)}${layer('lymph', '<span class="bx-dot" style="background:#6fbf73"></span>Lymph nodes', false)}
        <hr>
        <label><input type="checkbox" id="bxFocus" checked> Focus: dim the rest</label>
        <label><input type="checkbox" id="bxXray"> See-through muscles</label>
        <select id="bxRegion" aria-label="Go to a region"><option value="">Go to region…</option><option value="all">Whole body</option><option>Head</option><option>Neck</option><option value="Trunk › Thorax">Thorax</option><option value="Trunk › Abdomen">Abdomen</option><option value="Trunk › Back">Back</option><option value="Trunk › Pelvis">Pelvis</option><option>Upper limb</option><option>Hand</option><option>Lower limb</option><option>Foot</option></select>
      </div>
    </details>
    <div class="bx-tools">
      <div class="bx-views"><button type="button" data-view="front">Front</button><button type="button" data-view="back">Back</button><button type="button" data-view="left">Left</button><button type="button" data-view="right">Right</button><button type="button" data-view="top">Top</button></div>
      <div class="bx-hidebar"><button type="button" id="bxHide" aria-pressed="false" title="Then click structures to hide them (or Alt+click)">✋ Peel away</button><button type="button" id="bxUndo" disabled title="Bring back the last one (U)">↶ Undo</button><button type="button" id="bxShowAll" disabled>Show all</button><button type="button" id="bxRandom" title="A random structure with clinical notes">🎲 Surprise me</button></div>
    </div>
    <div class="bx-iso" id="bxIso" hidden></div>
    <aside class="bx-card" id="bxCard" hidden aria-live="polite"></aside>
    <div class="bx-tip" id="bxTip" hidden></div>
    <div class="bx-loading" id="bxLoading"><div><div class="bx-lt">Loading the 3D body …</div><div class="bx-lb"><i></i></div></div></div>
  </div>
  <p class="bx-help">Drag to turn · scroll or pinch to zoom · right-drag (two fingers) to move · click a structure to select it – a muscle first, click again for its part · <kbd>/</kbd> search · <kbd>I</kbd> take the selected structure out (isolate) · <kbd>H</kbd> hide selected · <kbd>U</kbd> undo · <kbd>Esc</kbd> clear.</p>
  <p class="m3-credit">3D model: <a href="https://www.z-anatomy.com/" rel="noopener">Z-Anatomy</a> by Lluís Vinent, based on BodyParts3D (© The Database Center for Life Science) – licensed CC BY-SA 4.0. Vessels, nerves, brain, organs and lymph nodes come from the same Z-Anatomy file (a male body – the female pelvic organs, rectum and caecum are not in it yet) (curves turned into 3D tubes by our own exporter). Latin names: Terminologia Anatomica (TA2) with corrections. Notes and clinical pearls: Mumen Uthman – for learning, always check with your textbook.</p>
</div>
<script type="module" src="__BASE__assets/explorer.js?v=${stats.ver || site.v || ''}"></script>`;
}

/* ---------- Cardiovascular Midterm II coach ---------- */
const CVM = 'games/cv-midterm/';
export function cvCoachBanner(site) {
  return `<a class="hg-promo cvm-promo" href="${site.base}${CVM}"><span class="hg-pi" aria-hidden="true">🎯</span><span><b>Cardiovascular Midterm II – exam coach</b><span>Every point of the official syllabus: recall it, space it, drill it with exam questions – and see your readiness grow day by day.</span></span><span class="hg-pgo">Start ›</span></a>`;
}
export function cvExamBox(site, items, lec) {
  if (!items || !items.length) return '';
  const u = site.base + CVM;
  return `<section class="cvm-lec" data-cvm-base="${site.base}"><div class="cvm-lec-h"><span aria-hidden="true">🎯</span><div><b>Midterm II – what the exam asks from this lecture</b><span>These are the official syllabus points this lecture answers. The dot shows how well you already know each one.</span></div><span class="cvm-lec-p"></span></div>
<ul>${items.map((i) => `<li><span class="cvm-dot" data-id="${i.id}"></span><a href="${u}?item=${i.id}">${esc(i.t)}</a></li>`).join('')}</ul>
<div class="cvm-lec-b"><a class="btn" href="${u}?lec=${lec.no}">🎯 Practise these ${items.length} points</a> <a class="btn ghost" href="${u}">Open the exam coach ›</a></div></section>
<script src="${site.base}assets/cv-coach.js" defer></script>`;
}
export function cvExamBadge(site, items) {
  if (!items || !items.length) return '';
  const u = site.base + CVM;
  return `<div class="cvm-badge" data-cvm-base="${site.base}"><span>📜 <b>Midterm II syllabus:</b></span>${items.map((i) => `<a href="${u}?item=${i.id}"><span class="cvm-dot" data-id="${i.id}"></span>${esc(i.t)}</a>`).join('')}</div>
<script src="${site.base}assets/cv-coach.js" defer></script>`;
}
export function cvCoachPage({ site, data }) {
  const n = data.chapters.reduce((a, c) => a + c.items.length, 0);
  return `
${gameShellTop('Cardiovascular Midterm II – Exam Coach', 'Physiology · cardiovascular system · midterm 2', `All ${n} points of the official Midterm II syllabus in the order of the syllabus, with ${data.mcq.length} exam-style questions. Recall each point from memory, let the coach bring it back just before you would forget it, and drill mixed questions like in the real exam. Every point links to the place in the lecture and the game where you learn it.`)}
<div class="cvm" id="cvm" data-base="__BASE__"><p class="mute">Loading the syllabus…</p></div>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/cv-coach.js" defer></script>`;
}

export function parasitologyPage({ site }) {
  return `
${gameShellTop('Parasite Hunter – Medical Parasitology', 'Games · biology · parasitology', 'Every parasite of the course, chapter by chapter: learn the cards, place each parasite in the classification, rebuild the life cycles, spot the differences, train the practical exam – and check if you are ready for the colloquium.')}
<div class="pz" id="pz" data-base="__BASE__"><p class="mute">Loading the parasites…</p></div>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/parasitology-data.js" defer></script>
<script src="__BASE__assets/parasitology.js" defer></script>`;
}

export function cytoPage({ site }) {
  return `
${gameShellTop('Cyto Exam Arena', 'Games · Cytology, general histology &amp; embryology · exam', 'Train all three parts of the exam: the test (multiple choice and real exam pictures), the written definitions and the oral – a random draw of 2–3 topics like the real exam (cytology/histology + embryology) and a study guide with a must-know summary for all 114 syllabus questions.')}
<div class="cy" id="cy" data-base="__BASE__"><p class="mute">Loading the exam arena…</p></div>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/cyto.js" defer></script>`;
}

export function anatomyAnkiPage({ v, topics = [] }) {
  const json = JSON.stringify(topics).replace(/</g, '\\u003c').replace(/'/g, '&#39;');
  return `
<div class="ak-wrap aa-wrap">
<div class="aa-head"><a class="g-back" href="__BASE__games/">‹ All games</a><h1>Anatomy Anki</h1></div>
<div class="ak aa" id="aa" data-base="__BASE__" data-v="${v}" data-topics='${json}'><p class="ak-loading">Loading Anatomy Anki…</p></div>
<noscript><p>This game needs JavaScript.</p></noscript>
</div>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/anatomy-anki.js?v=${v}" defer></script>`;
}

export function physioAnkiPage({ site, lecs = [] }) {
  const json = JSON.stringify(lecs.map((l) => ({ no: l.no, name: l.name, slug: l.slug, mid: l.midterm === 'Midterm II' ? 2 : 1 }))).replace(/</g, '\\u003c').replace(/'/g, '&#39;');
  return `
<div class="ak-wrap pa-wrap">
<div class="pa-head"><div class="eyebrow">Games · Physiology · Colloquium 1 &amp; 2</div><h1>Physio Anki</h1>
<p class="lede">The golden way to master physiology: every lecture of both colloquia as smart flashcards that come back exactly before you forget them – understand the why, learn the facts, answer exam questions, explain out loud. Set your colloquium date and the plan builds itself.</p></div>
<div class="ak pa" id="pa" data-base="__BASE__" data-lecs='${json}'><p class="ak-loading">Loading Physio Anki…</p></div>
</div>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/physio-anki.js" defer></script>`;
}

export function cytoAnkiPage({ site }) {
  return `
<div class="ak-wrap">
<div class="ak" id="ak" data-base="__BASE__"><p class="ak-loading">Loading Cyto Anki…</p></div>
</div>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/cyto-anki.js" defer></script>`;
}

export function histologyPage({ site, data }) {
  const sp = data.ch.reduce((a, c) => a + c.sp.length, 0);
  const sl = data.ch.reduce((a, c) => a + c.sp.reduce((b, s) => b + s.sl.length, 0), 0);
  return `
<div class="g-head"><div class="eyebrow">Histology of the internal organs</div><h1>Splanchnohistology</h1>
${introVideo(site, 'histology', 'How to study splanchnohistology', 'In a minute and a half you see how to explore a slide, how to quiz yourself, and how to prepare for the practical.', `<p class="lede">${sl} original seminar slides of the internal organs – ${data.ch.length} chapters, ${sp} specimens. Tap a label on the slide to learn what the structure is and how you recognise it under the microscope; then hide the labels and test yourself.</p>`)}</div>
<div class="em-guide"><span aria-hidden="true">📄</span><div><b>Free PDF guide: Histology, slide by slide</b><p>27 pages: 49 specimens with labelled pictures, the one sign that gives each organ away, a "don't mix these up" box for every chapter and a slide test. Good for printing or GoodNotes.</p></div><p class="btns"><a class="btn primary" href="${site.base}assets/guides/histology-guide.pdf?v=${site.v || ''}" target="_blank" rel="noopener">Open the PDF</a> <a class="btn" href="${site.base}assets/guides/histology-guide.pdf?v=${site.v || ''}" download="Histology slide by slide - Mumen Anatomy.pdf">Download</a></p></div>
<div class="hx" id="histo" data-base="__BASE__"><p class="mute">Loading the atlas…</p></div>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/histology.js" defer></script>`;
}


// ---------------- Biochemistry ----------------
export const BIOCHEM_PATHWAYS = 18;

export function biochemGamePromo(site, lec) {
  const map = { bioenergetics: 'etc', integration: 'cori', carbohydrates: 'glycolysis', lipids: 'beta-oxidation' };
  const special = /glycolysis/i.test(lec.name) ? 'glycolysis' : /tca|krebs|pyruvate/i.test(lec.name) ? 'tca' : /pentose/i.test(lec.name) ? 'ppp' : /gluconeo/i.test(lec.name) ? 'gluconeogenesis' : /glycogen/i.test(lec.name) ? 'glycogenesis' : /radical|oxidative stress/i.test(lec.name) ? 'ros' : /shuttle|atp synthase/i.test(lec.name) ? 'malate-aspartate' : /ketone|lipogenesis/i.test(lec.name) ? 'ketogenesis' : /lipolysis|β-oxidation|beta-oxidation/i.test(lec.name) ? 'beta-oxidation' : /fructose|galactose/i.test(lec.name) ? 'fructose' : '';
  const id = special || map[(lec.block || '').toLowerCase()] || '';
  return `<a class="hg-promo" href="__BASE__games/biochem-cycles/${id ? '?p=' + id : ''}"><span class="hg-pi" aria-hidden="true">🔄</span><span><b>🎮 Biochemistry Cycles game</b><span>Every pathway of the course as a game: put the steps in order, name the enzymes, count the ATP – then rebuild the cycle from memory.</span></span><span class="hg-pgo">Play ›</span></a>`;
}

export function biochemIndexPage({ site, lectures }) {
  const u = (p = '') => site.base + p;
  const blocks = [...new Set(lectures.map((l) => l.block))];
  const groups = blocks
    .map(
      (b) => `<section class="block" id="${slugify(b)}">
  <div class="section-head"><h2>${esc(b)}</h2><span class="eyebrow">${lectures.filter((l) => l.block === b).length} lecture(s)</span></div>
  <div class="topic-list">${lectures
    .filter((l) => l.block === b)
    .map((l) => `<a class="topic-row" href="${u(`biochemistry/${l.slug}/`)}" data-key="biochemistry/${l.slug}"><span><span class="t">${esc(l.name)}</span><span class="s">Lecture ${l.no ?? ''}${l.midterm ? ' · ' + esc(l.midterm) : ''}${l.pdfs?.length ? ' · 📄 2-page PDF' : ''}</span></span><span class="m feel-badge"></span></a>`)
    .join('\n')}</div>
</section>`
    )
    .join('\n');
  return `
<div class="eyebrow">Biochemistry</div>
<h1>Biochemistry, one story that builds on itself.</h1>
${introVideo(site, 'biochemistry', 'How to study biochemistry', 'In less than two minutes you see how to read a lecture, how to learn a pathway with the game, and how to review it before the exam.', `<p class="lede">Proteins → enzymes → energy → the metabolic map → carbohydrates → lipids. Every lecture starts with a short summary of what you must know, a 2-page PDF class sheet for printing or GoodNotes, then the full explanation, exam questions and flashcards.</p>`)}
<a class="hg-promo" href="${u('games/biochem-cycles/')}"><span class="hg-pi" aria-hidden="true">🔄</span><span><b>Biochemistry Cycles – learn every pathway by heart</b><span>Glycolysis, PDH, Krebs cycle, respiratory chain, shuttles, gluconeogenesis, glycogen, pentose phosphate pathway, fructose &amp; galactose, β-oxidation, ketone bodies, fatty acid synthesis, urea cycle and the Cori cycle – explore, order, label, count ATP and rebuild from memory.</span></span><span class="hg-pgo">Play ›</span></a>
<div class="bc-how"><b>How to study one lecture:</b> 1 read the summary (5–10 min) → 2 open <b>Read more</b> for the parts you could not explain → 3 answer the exam questions out loud → 4 flashcards → 5 play the matching cycle in the game → 6 review with the PDF after 1 day, 1 week and 3 weeks.</div>
${groups || '<p class="empty">The first lectures are being prepared.</p>'}`;
}

export function biochemCyclesPage({ site }) {
  return `
${gameShellTop('Biochemistry Cycles', 'Games · biochemistry · metabolism', 'Every pathway you need for the biochemistry exam, as a game. Pick a pathway, explore it step by step, then put the steps in order, name the missing enzyme or molecule, count the ATP and finally rebuild the whole cycle from memory. Your progress and review dates stay on this device.')}
<div class="bcg" id="bcg" data-base="${site.base}"><p class="mute">Loading the pathways…</p></div>
<script src="__BASE__assets/biochem-data.js" defer></script>
<script src="__BASE__assets/biochem-cycles.js" defer></script>`;
}

// ---- Private lessons: free slots come live from Notion through the booking helper (booking/Code.gs) ----
export function lessonsPage({ site, endpoint = '' }) {
  return `
<div class="eyebrow">Private lessons</div>
<h1>Learn anatomy and physiology with me – alone or in a small group.</h1>
<p class="lede">Choose a free time below, book it, and pay by PayPal or Revolut. Your place is reserved straight away; you get a confirmation email as soon as I see the payment.</p>
<div class="lx-prices">
  <div class="lx-price"><span class="lx-ico" aria-hidden="true">👤</span><b>Private lesson</b><span class="lx-eur">€30</span><span>per hour · only you and me</span></div>
  <div class="lx-price group"><span class="lx-ico" aria-hidden="true">👥</span><b>Group lesson</b><span class="lx-eur">€10</span><span>per seat · €50 per hour for the whole group, up to 5 students</span></div>
</div>
<section class="lx" id="lx" data-endpoint="${esc(endpoint)}" data-group="${LESSON_GROUP}">
  <div class="lx-head">
    <h2>Free times</h2>
    <div class="lx-filter" role="group" aria-label="Show">
      <button type="button" data-f="all" aria-pressed="true">All</button>
      <button type="button" data-f="Private" aria-pressed="false">👤 Private</button>
      <button type="button" data-f="Group" aria-pressed="false">👥 Group</button>
    </div>
  </div>
  <p class="lx-tz" id="lxTz"></p>
  <div id="lxSlots" class="lx-days" aria-live="polite"><p class="empty">Loading free times…</p></div>
  <form id="lxForm" class="lx-form" hidden novalidate>
    <h2>Your booking</h2>
    <p class="lx-chosen" id="lxChosen"></p>
    <label>Your name<input name="name" autocomplete="name" required maxlength="80"></label>
    <label>Email <small>(for the payment details and the confirmation)</small><input name="email" type="email" autocomplete="email" required maxlength="120"></label>
    <label>WhatsApp <small>(optional)</small><input name="whatsapp" type="tel" autocomplete="tel" maxlength="30"></label>
    <label>What do you want to learn? <small>(optional – topic, exam, questions)</small><textarea name="topic" rows="3" maxlength="500"></textarea></label>
    <label class="lx-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <fieldset class="lx-pay"><legend>I will pay with</legend>
      <label><input type="radio" name="pay" value="PayPal" checked> PayPal</label>
      <label><input type="radio" name="pay" value="Revolut"> Revolut</label>
    </fieldset>
    <label class="lx-ok"><input type="checkbox" name="agree" required> I will pay within 24 hours. If I don't, the place can be given to someone else.</label>
    <p class="lx-err" id="lxErr" role="alert"></p>
    <div class="btns"><button class="btn primary" type="submit" id="lxSend">Book and go to payment</button><button class="btn" type="button" id="lxBack">Choose another time</button></div>
    <p class="lx-small">Your name and email are only used for this lesson and are not shown on the website. <a href="${site.base}privacy/">Privacy policy</a></p>
  </form>
  <div id="lxDone" class="lx-done" hidden></div>
</section>
<section class="community lx-group" aria-labelledby="h-lxg">
  <div class="community-ico" aria-hidden="true">💬</div>
  <div class="community-text">
    <h2 id="h-lxg">WhatsApp group for the lessons</h2>
    <p>Join the group to hear first when I open new times and group lessons, and to ask questions before you book.</p>
  </div>
  <a class="btn primary community-btn" href="${LESSON_GROUP}" target="_blank" rel="noopener">Join the WhatsApp group</a>
</section>
<p class="empty game-note">Questions before booking? Email <a href="mailto:Mumen.Uthman@uni-duesseldorf.de">Mumen.Uthman@uni-duesseldorf.de</a> or ask in the <a href="${COMMUNITY}" target="_blank" rel="noopener">WhatsApp community</a>.</p>
<script src="${site.base}assets/booking.js?v=${site.v || ''}" defer></script>`;
}

export function lessonsPromo(site) {
  return `<section class="lx-promo" aria-labelledby="h-lx"><div class="community-ico" aria-hidden="true">📅</div><div class="community-text"><h2 id="h-lx">Private lessons with me</h2><p>One hour, just you (€30) – or learn together in a small group (€10 per seat). Pick a free time and book online.</p></div><a class="btn primary community-btn" href="${site.base}lessons/">Book a lesson</a></section>`;
}

// ---- Study partner: 1:1 matching of logged-in students (assets/partner.js + STUDY PARTNER part of booking/Code.gs) ----
export function partnerPage({ site, endpoint = '', discord = '' }) {
  const u = (p = '') => site.base + p;
  const opt = (list) => list.map((x) => `<option>${esc(x)}</option>`).join('');
  return `
<div class="eyebrow">Study partner</div>
<h1>Don't study alone – find your study partner.</h1>
<p class="lede">I match you with one other medical student, from your class or from another country. You get each other's email, meet online and revise together.</p>
<section class="ma-account sp" id="sp" data-endpoint="${esc(endpoint)}" data-discord="${esc(discord)}" aria-live="polite">
  <p class="empty" id="spLoad">One moment…</p>
  <div id="spBox" hidden></div>
  <form id="spForm" class="lx-form" hidden novalidate>
    <h2>Find my partner</h2>
    <label>First name<input name="name" autocomplete="given-name" required maxlength="40"></label>
    <label>What do you want to study together?<select name="subject">${opt(['Any subject', 'Cytology & Histology', 'Physics', 'Anatomy', 'Physiology', 'Biochemistry'])}</select></label>
    <div class="sp-two">
      <label>Year of study<select name="year"><option value="1">1st year</option><option value="2">2nd year</option><option value="3">3rd year</option><option value="4">4th year</option><option value="5">5th year</option><option value="6">6th year</option></select></label>
      <label>Best time<select name="time">${opt(['Flexible', 'Mornings', 'Afternoons', 'Evenings', 'Weekends'])}</select></label>
    </div>
    <label>University <small>(optional)</small><input name="uni" maxlength="80" autocomplete="organization"></label>
    <fieldset class="sp-langs"><legend>I can study in</legend>${['English', 'German', 'Arabic', 'Bulgarian', 'Turkish', 'French'].map((l, i) => `<label><input type="checkbox" name="langs" value="${l}"${i ? '' : ' checked'}> ${l}</label>`).join('')}</fieldset>
    <details class="sp-more"><summary>Add topics (optional)</summary>
      <p class="lx-small" id="spHint">You don't need to be good at anything to get a partner. This only gives you two something to start with.</p>
      <label>I can explain<input name="strong" maxlength="80" placeholder="e.g. epithelium"></label>
      <label>I would like help with<input name="weak" maxlength="80" placeholder="e.g. nervous tissue"></label>
    </details>
    <label class="lx-ok"><input type="checkbox" name="agree" required> <span>I am 18 or older, and I agree that my partner receives what I wrote here and my login email address.</span></label>
    <p class="lx-err" id="spErr" role="alert"></p>
    <div class="btns"><button class="btn primary" type="submit" id="spSend">Find my partner</button></div>
    <p class="lx-small">Only your one partner sees this, never the website. You can stop at any time. <a href="${u('privacy/')}">Privacy policy</a></p>
  </form>
</section>
<section class="ma-how">
  <h2>Your first 30 minutes together</h2>
  <ol>
    <li><b>5 minutes:</b> say hello and choose two topics, one each.</li>
    <li><b>10 minutes:</b> you explain your topic without looking at your notes. Your partner asks questions.</li>
    <li><b>10 minutes:</b> swap roles.</li>
    <li><b>5 minutes:</b> open the same <a href="${u('games/')}">game</a>, play one round each and compare your results. Then choose the next date.</li>
  </ol>
</section>
<script src="${u('assets/partner.js')}?v=${site.v || ''}" defer></script>`;
}

export function partnerPromo(site) {
  if (!site.members) return '';
  return `<section class="lx-promo sp-promo" aria-labelledby="h-sp"><div class="community-ico" aria-hidden="true">🤝</div><div class="community-text"><h2 id="h-sp">Find a study partner</h2><p>Get matched 1:1 with another medical student and revise together online. Included in every pass.</p></div><a class="btn primary community-btn" href="${site.base}study-partner/">Find my partner</a></section>`;
}

// ---- Psychological support and motivation (support/): free for everyone, contact by email ----
const SUPPORT_MAIL = 'Mumen.Uthman@uni-duesseldorf.de';
export function supportPage({ site }) {
  const u = (p = '') => site.base + p;
  const ext = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
  return `
<div class="eyebrow">Psychological support and motivation</div>
<h1>You don't have to carry it alone.</h1>
<p class="lede">Medical school can be heavy: exams, pressure, being far from home. If you need someone to talk to, or a push to keep going, write to us.</p>
<section class="ma-account su-box" aria-labelledby="h-su-mail">
  <h2 id="h-su-mail">Ask for support by email</h2>
  <p>Support is offered by students and a psychological team from Germany and other universities.</p>
  <div class="btns"><a class="btn primary" href="mailto:${SUPPORT_MAIL}?subject=${encodeURIComponent('Support')}">Write an email</a></div>
  <p>Or copy the address: <a href="mailto:${SUPPORT_MAIL}">${SUPPORT_MAIL}</a></p>
  <p class="lx-small">One sentence is enough, for example “I would like to talk to someone”. You don't need to explain everything in the email. Your message reaches Mumen Uthman first and is only passed on if you agree. <a href="${u('privacy/')}#support">Privacy policy</a></p>
</section>
<section class="su-box su-now" aria-labelledby="h-su-now">
  <h2 id="h-su-now">If you need help now</h2>
  <p>Please don't wait for an email reply. If you are in danger or thinking about ending your life, call <a href="tel:112"><b>112</b></a> (Germany, Bulgaria and the whole EU).</p>
  <ul>
    <li><b>Germany:</b> TelefonSeelsorge, free, day and night: <a href="tel:116123">116 123</a> or <a href="tel:08001110111">0800 111 0 111</a>. ${ext('https://www.telefonseelsorge.de', 'Chat and email')}</li>
    <li><b>Other countries:</b> find a helpline near you on ${ext('https://findahelpline.com', 'findahelpline.com')}</li>
  </ul>
</section>
<section class="ma-how">
  <h2>Support at universities</h2>
  <ul>
    <li><b>Medical University of Varna:</b> ${ext('https://www.mu-varna.bg/EN/Students/Pages/konsultirane-psihologicheska-podkrepa-en.aspx', 'counselling for students')}, free and confidential.</li>
    <li><b>Germany and Europe:</b> ${ext('https://nightlines.eu/?p=34', 'Nightline')}, where trained students listen to students in the evening.</li>
    <li><b>Your own university:</b> most have a counselling service. Search for your university's name and “psychological counselling”.</li>
  </ul>
</section>
<section class="ma-how">
  <h2>When you can't get started today</h2>
  <ol>
    <li><b>Make it small.</b> Open one topic and read only the first part. You may stop after that.</li>
    <li><b>Take a real break.</b> Eat, sleep, go outside. Rest is part of studying.</li>
    <li><b>Tell one person.</b> A friend, your family or ${site.members ? `your <a href="${u('study-partner/')}">study partner</a>` : 'a classmate'}.</li>
    <li><b>Remember:</b> a failed exam is one day. It does not decide what kind of doctor you will be.</li>
  </ol>
</section>`;
}

export function supportPromo(site) {
  return `<section class="lx-promo su-promo" aria-labelledby="h-su"><div class="community-ico" aria-hidden="true">💚</div><div class="community-text"><h2 id="h-su">Psychological support and motivation</h2><p>Stressed, alone or out of energy? Write to us. Support is offered by students and a psychological team from Germany and other universities.</p></div><a class="btn primary community-btn" href="${site.base}support/">Get support</a></section>`;
}

// ---- legal pages: Impressum (§ 5 DDG) and privacy policy (GDPR) ----
export function impressumPage({ site, legal = {} }) {
  const addr = (legal.address || []).filter(Boolean);
  const mail = '<a href="mailto:Mumen.Uthman@uni-duesseldorf.de">Mumen.Uthman@uni-duesseldorf.de</a>';
  return `
<div class="eyebrow">Legal notice</div>
<h1>Impressum</h1>
<div class="legal">
<h2>Angaben gemäß § 5 DDG</h2>
<p>${esc(OWNER.name)}${addr.map((l) => `<br>${esc(l)}`).join('')}</p>
<h2>Kontakt</h2>
<p>E-Mail: ${mail}</p>
<h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
<p>${esc(OWNER.name)}${addr.length ? ', Anschrift wie oben' : ''}</p>
<h2>Verbraucherstreitbeilegung</h2>
<p>Ich bin nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
<h2>Haftung für Inhalte und Links</h2>
<p>Die Inhalte dieser Website erstelle ich mit großer Sorgfalt als Medizinstudent. Für Richtigkeit, Vollständigkeit und Aktualität kann ich jedoch keine Gewähr übernehmen. Für die Inhalte verlinkter externer Seiten sind ausschließlich deren Betreiber verantwortlich; bei Bekanntwerden von Rechtsverletzungen entferne ich solche Links umgehend.</p>
<h2>Urheberrecht</h2>
<p>Texte, eigene Fotos, Videos, Spiele und Zusammenfassungen auf dieser Website sind meine eigenen Werke. Fremde Bilder und 3D-Modelle sind mit Quelle und Lizenz gekennzeichnet. Eine Vervielfältigung über den persönlichen Lerngebrauch hinaus ist nur mit meiner Zustimmung erlaubt.</p>
<h2>Kein medizinischer Rat</h2>
<p>Mumen Anatomy dient ausschließlich dem Lernen für das Medizinstudium. Die Inhalte ersetzen keine ärztliche Beratung, Diagnose oder Behandlung.</p>
<hr>
<p class="legal-en"><b>In English:</b> This website is run by ${esc(OWNER.name)}, medical student (contact above). It is made for studying medicine and is not medical advice. Own texts, photos, videos and games are my work; other images and 3D models are credited with source and licence. See also the <a href="${site.base}privacy/">privacy policy</a>.</p>
</div>`;
}

export function privacyPage({ site, legal = {} }) {
  const addr = (legal.address || []).filter(Boolean);
  const u = (p = '') => site.base + p;
  return `
<div class="eyebrow">Datenschutzerklärung</div>
<h1>Privacy policy</h1>
<p class="lede">Short and honest: this website has no ads, no analytics, no tracking and no cookies. I only get personal data when you book a lesson, buy a pass, look for a study partner or write to me for support – and then only what is needed for that.</p>
<div class="legal">
<h2>1. Who is responsible</h2>
<p>${esc(OWNER.name)}${addr.map((l) => `, ${esc(l)}`).join('')} · <a href="mailto:Mumen.Uthman@uni-duesseldorf.de">Mumen.Uthman@uni-duesseldorf.de</a> (see the <a href="${u('impressum/')}">Impressum</a>).</p>

<h2>2. Visiting the website</h2>
<p>The website is hosted by <b>GitHub Pages</b> (GitHub Inc., USA). When you open a page, GitHub's servers process your IP address and technical data (browser, time, page) to deliver the page and protect it against attacks; GitHub may keep these logs for a short time. Legal basis: Art. 6(1)(f) GDPR (my legitimate interest in a working, secure website). GitHub is certified under the EU–US Data Privacy Framework.</p>
<p>Fonts, images, 3D models and scripts are stored on the website itself – your browser does not load them from Google or other companies.</p>

<h2>3. What stays only in your browser</h2>
<p>Children's games (“Little Doctors”): the game does not ask for any personal data and sends nothing to me or to others. Stars, learned words and the first name a child may write on the certificate stay in the browser on your device.</p>
<p>Your progress (“How well do you know this?”, “Mark as read”, game scores and review dates), your prayer-time city and settings, the time used of your free trials (games, children's games and lectures) and – if you have a pass – your login are saved in your browser's local storage on your own device. I cannot see this data. You can delete it at any time by clearing the site data in your browser.</p>

<h2>4. Prayer times</h2>
<p>Prayer times are calculated in your browser. If you search for a city, the name you type is sent to <b>Open-Meteo</b> (Switzerland) to find its coordinates. If you press “My location”, your browser asks for permission and the location is used only on your device, not sent to me. Legal basis: Art. 6(1)(a) GDPR (your choice to use it).</p>

<h2>5. Booking a lesson and buying a pass</h2>
<p>When you book a lesson or choose a pass, I process your <b>name, email address</b>, optionally your WhatsApp number and topic, the chosen lesson or pass, the payment method and reference, and whether you paid. I use this to reserve your place, check your payment, activate your pass, send you emails about it (payment details, confirmation, login codes, a reminder 7 days before your pass ends) and to keep my accounts. Legal basis: Art. 6(1)(b) GDPR (contract) and Art. 6(1)(c) GDPR (tax records).</p>
<p>The data is handled by these services, which work for me:</p>
<ul>
<li><b>Google</b> (Google Apps Script and Gmail; Google Ireland Ltd. / Google LLC, USA) – receives the form, sends the emails and the login codes.</li>
<li><b>Notion</b> (Notion Labs Inc., USA) – where the list of bookings and passes is stored.</li>
</ul>
<p>Both are certified under the EU–US Data Privacy Framework. You pay directly with <b>PayPal</b> or <b>Revolut</b>; their own privacy policies apply there, and I only see the payment and the note you write.</p>
<p><b>How long:</b> booking and pass data is kept while the lesson or pass is running and then for as long as tax law requires me to keep payment records (up to 10 years). Login codes are deleted after 15 minutes.</p>

<h2>6. Study partner</h2>
<p>If you ask for a study partner, I process your <b>first name, login email address, subject, year of study, languages and best time</b>, and – if you add them – your university and the topics you can explain or want help with. The matching is done automatically with these details. <b>When you are matched, your partner receives them, including your email address, and you receive your partner's.</b> Nobody else sees them. Game scores are not sent; if you have practised, your browser suggests topics that you can change or delete before sending.</p>
<p>Legal basis: Art. 6(1)(a) GDPR (your consent). You can stop at any time on the <a href="${u('study-partner/')}">study partner page</a>; an email address your partner already has cannot be taken back. If you report a problem, I receive your message to look into it (Art. 6(1)(f) GDPR). The data is handled by Google and Notion as described in section 5. If you stop while waiting, your request is deleted; if you had a partner before, or a partnership ends, your entry is kept for up to 90 days so that you are not matched with the same person again. A match is deleted after 6 months at the latest.</p>

<h2 id="support">7. Asking for support by email</h2>
<p>If you write to me for psychological support, I process your <b>email address and what you tell me</b>. This can include information about your health, so please write only what you want to share. I use it only to answer you. I pass it on to a member of the support team only if you agree first. Legal basis: Art. 6(1)(a) and Art. 9(2)(a) GDPR (your consent), which you can withdraw at any time. The email arrives in my university mailbox. I delete the messages when they are no longer needed, or earlier if you ask me to.</p>

<h2>8. Videos and links</h2>
<p>Some topics show embedded videos from YouTube (in privacy-enhanced mode, youtube-nocookie.com) or Vimeo. They only load when the page with the video is open, and then the video provider receives your IP address. Links to WhatsApp, Discord, Instagram, PayPal, Revolut and other sites only send data to them when you click them.</p>

<h2>9. Your rights</h2>
<p>You can ask me at any time what data I have about you, and have it corrected, deleted, restricted or sent to you (Art. 15–20 GDPR). You can object to processing based on my legitimate interest (Art. 21 GDPR) and withdraw a consent at any time. Just write to <a href="mailto:Mumen.Uthman@uni-duesseldorf.de">Mumen.Uthman@uni-duesseldorf.de</a>. You also have the right to complain to a data protection supervisory authority.</p>
<p>There is no automated decision-making with legal or similarly significant effects.</p>
<p class="ma-small">Last updated: December 2026</p>
</div>`;
}

// ---- Cytology reading section: short chapters in Junqueira's order, own text and own schemes ----
function cyFigure(kind, id, cap, FIGS, SCH) {
  if (kind === 'fig') return FIGS[id] ? `<figure class="cyr-fig">${FIGS[id]}<figcaption>${esc(cap)}</figcaption></figure>` : '';
  const s = SCH[id]; if (!s) return '';
  const pins = s.p.map(([x, y], i) => `<g><circle cx="${x}" cy="${y}" r="9" fill="#2d2238" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 4}" font-size="10" font-weight="700" text-anchor="middle" fill="#fff">${i + 1}</text></g>`).join('');
  return `<figure class="cyr-fig cyr-sch"><svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(s.t)}">${s.svg}${pins}</svg><ol class="cyr-legend">${s.p.map((p) => `<li>${esc(p[2])}</li>`).join('')}</ol><figcaption>${esc(cap)}</figcaption></figure>`;
}
export function cytologyChapterHtml(html, FIGS, SCH) {
  return html.replace(/\{\{(fig|sch):([\w-]+)\|([^}]*)\}\}/g, (_, k, id, cap) => cyFigure(k, id, cap, FIGS, SCH));
}
// guide to the "See the real micrographs" box (work/micrographs/video.py)
const micrographVideo = (site) => `<figure class="em-video"><video controls preload="none" playsinline width="1080" height="1920" poster="${site.base}assets/promo/micrographs-how-to.jpg" src="${site.base}assets/promo/micrographs-how-to.mp4" aria-label="How to read real micrographs – video with voice and subtitles"></video></figure>`;
export function cytologyIndexPage({ site, chapters, locked = false }) {
  const u = (p = '') => site.base + p;
  const parts = [...new Set(chapters.map((c) => c.part))];
  return `
<div class="eyebrow">Cytology &amp; general histology</div>
<h1>Cytology, one short chapter at a time.</h1>
${introVideo(site, 'cytology', 'How to study cytology', 'In two minutes you see how to read a chapter, how to prepare for the test, the written part and the oral, and which games to play.', `<p class="lede">The cell and the basic tissues in the order of <i>Junqueira’s Basic Histology</i>, covering every cytology and general-histology question of the MU Varna syllabus (questions 1–92). Each chapter takes about 5–10 minutes: easy sentences, a scheme that shows the idea, the must-know points and two questions to answer out loud.</p>`)}
${checklistPanel(site, { title: 'My cytology and histology checklist', chapters, range: [1, 92] })}
<div class="bc-how"><b>How to use it:</b> 1 read one chapter and look at its scheme → 2 say the must-know points out loud → 3 answer the two exam questions before opening them → 4 mark each part as read (the chapter turns green here when you mark its last part, “Must know”) and rate how well you know it → 5 train the topic in the <a href="${u('games/cyto-exam/')}">Cyto Exam Arena</a> 🔒. The reference book is Junqueira (13th ed.); page numbers are given on every chapter so you can look at the real micrographs there.</div>
${chapterFreeNote(locked, site)}
<details class="cyr-leeds cyr-leeds-how" id="micrographs"><summary>🔬 New: how to train with real micrographs (3-minute video)</summary><p>Most chapters have a box “See the real micrographs”. The video shows where to find it, what to click and what to look for, with epithelium, connective tissue and blood as examples.</p>${micrographVideo(site)}</details>
<div id="chapters"></div>
${parts.map((p) => `<section class="block" id="${slugify(p)}">
  <div class="section-head"><h2>${esc(p)}</h2><span class="eyebrow">${chapters.filter((c) => c.part === p).length} chapter(s)</span></div>
  <div class="topic-list">${chapters.filter((c) => c.part === p).map((c) => `<div class="xp-chap"><a class="topic-row" href="${u(`cytology/${c.slug}/`)}" data-key="cytology/${c.slug}" data-read="${esc(`cytology/${c.slug}/#must-know`)}"><span><span class="t">${c.no} · ${esc(c.title)}</span><span class="s">Syllabus Q${c.syl.join(', ')} · ${esc(c.book.split(' · ')[0])}</span></span><span class="m feel-badge"></span></a>${rowTicks('cytology', c)}</div>`).join('\n')}</div>
</section>`).join('\n')}
<section class="block" id="syllabus"><div class="section-head"><h2>The 92 exam questions</h2><span class="eyebrow">Tick what you can say out loud</span></div>
${questionList(site, chapters, [], ['Cytology', 'General histology'])}</section>
${tickScript(site)}`;
}
// Cytology + Embryology chapters: the first sections are free, the rest is encrypted for Full-pass members
export const FREE_CHAPTER_SECTIONS = 2;
const lockChapter = (sections, locker) => locker && locker.on ? sections.map((s, i) => i < FREE_CHAPTER_SECTIONS ? s : { ...s, html: locker.block(s.html, 'This section') }) : sections;
const chapterFreeNote = (locked, site) => locked ? `<p class="ma-free-note">🔓 The first ${FREE_CHAPTER_SECTIONS} sections of every chapter are ${site.lectureTrialMinutes ? `open during your ${site.lectureTrialMinutes}-minute free trial` : 'free'}. The rest is part of the <a href="${site.base}membership/">Full pass</a>.</p>` : '';
function cyPhoto(file, cap) {
  const n = file.replace(/ /g, '_');
  const enc = encodeURIComponent(n).replace(/'/g, '%27');
  const h = createHash('md5').update(n).digest('hex');
  const src = (w) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${h[0]}/${h.slice(0, 2)}/${enc}/${w}px-${enc}`;
  return `<figure class="cyr-fig cyr-photo"><img src="${src(960)}" srcset="${src(500)} 500w, ${src(960)} 960w, ${src(1920)} 1920w" sizes="(max-width: 760px) 100vw, 720px" alt="${esc(cap)}" loading="lazy" decoding="async"><figcaption>${esc(cap)}<span class="cyr-credit">Photo: <a href="https://commons.wikimedia.org/wiki/File:${enc}" target="_blank" rel="noopener">Berkshire Community College Bioscience Image Library</a> · CC0 (public domain)</span></figcaption></figure>`;
}
export function cytologyChapterPage({ site, ch, prev, next, FIGS, SCH, leeds = [], photos = [], locker = null, video = '' }) {
  const u = (p = '') => site.base + p;
  const href = `cytology/${ch.slug}/`;
  const sections = ch.sections.map(([title, html]) => ({ id: slugify(title), title, html: cytologyChapterHtml(html, FIGS, SCH) + photos.filter((p) => p[0] === title).map((p) => cyPhoto(p[1], p[2])).join('') }));
  sections.push({ id: 'must-know', title: 'Must know before the exam', html: `<ul class="cyr-keys">${ch.keys.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>
<h3>Say it out loud</h3>${ch.ask.map(([q, a]) => `<details class="cyr-ask"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}` });
  const body = topicPage({
    site, topic: { name: ch.title, slug: ch.slug }, hrefOverride: href, feelKey: `cytology/${ch.slug}`,
    crumbs: [{ href: 'cytology/', label: 'Cytology' }, { href: `cytology/#${slugify(ch.part)}`, label: ch.part }],
    chips: [`Chapter ${ch.no} of 25`, `Syllabus Q${ch.syl.join(', ')}`, `📖 ${ch.book.split(' · ')[0]}`],
    intro: `<p class="cyr-lead">${esc(ch.lead)}</p>${video ? `<div class="cyr-video"><h2>🎬 The chapter in 2 minutes</h2>${video}</div>` : ''}<p class="cyr-book">📖 <b>In the book:</b> ${esc(ch.book.replace(/^Junqueira /, 'Junqueira’s Basic Histology, 13th ed., '))}</p>${leeds.length ? `<div class="cyr-leeds"><b>🔬 See the real micrographs</b> – The Histology Guide, University of Leeds (opens in a new tab):<div class="cyr-leeds-links">${leeds.map(([t, h]) => `<a href="${h}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join('')}</div><details class="cyr-leeds-how"><summary>🎬 How does it work? Watch the 3-minute guide</summary>${micrographVideo(site)}</details></div>` : ''}`,
    sections: lockChapter(sections, locker),
  });
  const link = (c, dir) => c ? `<a class="btn" href="${u(`cytology/${c.slug}/`)}">${dir === 'prev' ? '‹ ' : ''}${esc(c.title)}${dir === 'next' ? ' ›' : ''}</a>` : '';
  return `<div class="chapter-lock">${body}</div>
${chapterTicks(site, 'cytology', ch)}
<nav class="btns deep-nav">${link(prev, 'prev')} <a class="btn" href="${u('cytology/')}">All chapters</a> ${link(next, 'next')}</nav>
<p class="px-credit">Look up the real micrographs in the book on the pages given at the top.</p>`;
}

// ---- Embryology: step-by-step chapters + the game "Embryo Journey" (same pictures, same colours) ----
const emSvg = (id, o) => globalThis.EMBRYO.svg(id, o);
const emThumb = { 'the-whole-story': 'p5', 'sperm-and-egg': 'egg', 'ovarian-cycle-and-ovulation': 'gr', 'fertilization': 'zygote', 'cleavage-and-blastocyst': 'bla', 'implantation': 'w2', 'the-two-layered-disc': 'sac3', 'gastrulation': 'tri', 'notochord-and-neural-tube': 'n2', 'mesoderm-and-somites': 'n4', 'folding': 'b4', 'what-each-layer-becomes': 'tl', 'weeks-four-to-eight': 'p7', 'fetal-membranes': 'ys', 'placenta': 'plp', 'umbilical-cord-and-fetal-circulation': 'crd', 'twins': 'tw', 'birth-defects': 'dow' };
const emWeeks = ([a, b]) => `<div class="em-weeks" role="img" aria-label="${b ? (a === b ? `Week ${a}` : `Weeks ${a} to ${b}`) : 'Before fertilization'}"><span class="em-w0${b ? '' : ' on'}">before</span>${[1, 2, 3, 4, 5, 6, 7, 8].map((w) => `<span class="${w >= a && w <= b ? 'on' : ''}">${w === 1 ? 'week 1' : w}</span>`).join('')}</div>`;
const emLegend = `<div class="em-legend"><span><i style="background:#5b9be0"></i>ectoderm / epiblast</span><span><i style="background:#ea7a68"></i>mesoderm</span><span><i style="background:#f5cd4b"></i>endoderm / hypoblast</span><span><i style="background:#4faa74"></i>trophoblast</span><span><i style="background:#8a4fc0"></i>notochord</span><span><i style="background:#1fb5a3"></i>neural crest</span></div>`;
export function embryologyIndexPage({ site, chapters, locked = false, src = {} }) {
  const u = (p = '') => site.base + p;
  const parts = [...new Set(chapters.map((c) => c.part))];
  return `
<div class="eyebrow">General embryology</div>
<h1>Embryology, step by step.</h1>
<div class="em-intro">
  <figure class="em-video"><video controls preload="none" playsinline width="1080" height="1920" poster="${u('assets/promo/embryology-how-to.jpg')}" src="${u('assets/promo/embryology-how-to.mp4')}" aria-label="Video with voice and subtitles: how to study the embryology chapters and play the embryology games"></video></figure>
  <div>
    <h2>New here? Watch this first.</h2>
    <p>In two and a half minutes you see how to study a chapter, which games there are and how to play them.</p>
    <p class="lede">From one cell to a human form in ${chapters.length} short chapters. Each one starts with real photos, models and medical figures that you move through one by one. A simple scheme is one tap away. Easy words, one idea at a time. It covers every embryology question of the MU Varna syllabus (questions 93–114).</p>
  </div>
</div>
${checklistPanel(site, { title: 'My embryology checklist', chapters, range: [93, 114] })}
<div class="em-guide"><span aria-hidden="true">📄</span><div><b>Free PDF guide: Embryology, step by step</b><p>31 pages with the real pictures of all chapters, a plan to tick off, exam questions and a picture test. Good for printing or GoodNotes.</p></div><p class="btns"><a class="btn primary" href="${u('assets/guides/embryology-guide.pdf')}?v=${site.v || ''}" target="_blank" rel="noopener">Open the PDF</a> <a class="btn" href="${u('assets/guides/embryology-guide.pdf')}?v=${site.v || ''}" download="Embryology step by step - Mumen Anatomy.pdf">Download</a></p></div>
<div class="bc-how"><b>How to use it:</b> 1 start with chapter 1, it is the whole film in ten pictures → 2 in every chapter, go through the pictures first → 3 hide the names and say them yourself → 4 read the short text → 5 play <a href="${u('games/embryo-journey/')}">Embryo Journey</a> until you can tell the film from memory.</div>
<a class="em-promo" href="${u('games/embryo-journey/')}"><span class="em-strip" aria-hidden="true">${['pronuclei', 'morula', 'blastocyst', 'day13', 'groove', 'wk4', 'wk8'].map((id) => emSvg(id, { labels: false })).join('')}</span><span class="em-ptxt"><b>🎮 Play Embryo Journey</b><small>Grow an embryo yourself: what happens next?</small></span></a>
${emLegend}
${chapterFreeNote(locked, site)}
<div id="chapters"></div>
${parts.map((p) => `<section class="block" id="${slugify(p)}">
  <div class="section-head"><h2>${esc(p)}</h2></div>
  <div class="topic-list">${chapters.filter((c) => c.part === p).map((c) => `<div class="xp-chap"><a class="topic-row em-topic" href="${u(`embryology/${c.slug}/`)}" data-key="embryology/${c.slug}" data-read="${esc(`embryology/${c.slug}/#must-know`)}"><span class="em-thumb" aria-hidden="true">${emThumb[c.slug] ? emReal({ ...EM_VIEWS[emThumb[c.slug]], lab: [] }, src, { labels: false }) : emSvg(c.steps[c.steps.length > 2 ? 1 : 0][0], { labels: false })}</span><span><span class="t">${c.no} · ${esc(c.title)}</span><span class="s">Syllabus Q${c.syl.join(', ')} · ${esc(c.book.split(' · ')[0])}</span></span><span class="m feel-badge"></span></a>${rowTicks('embryology', c)}</div>`).join('\n')}</div>
</section>`).join('\n')}
<section class="block" id="syllabus"><div class="section-head"><h2>The 22 exam questions</h2><span class="eyebrow">Tick what you can say out loud</span></div>
${questionList(site, [], chapters, ['General embryology'], true)}</section>
${tickScript(site)}`;
}
// One real picture: photo (cropped with CSS) + names with lines on top. src: { fileKey: url }
export function emReal(v, src, { labels = true } = {}) {
  const f = EM_FILES[v.k], [x, y, w, h] = v.crop || [0, 0, f.w, f.h], n = (a) => +a.toFixed(2);
  const fs = w * 0.043, tw = (t) => t.length * fs * 0.5;
  const lab = (labels ? v.lab || [] : []).map(([t, tx, ty, ...pts]) => {
    const end = tx > x + w / 2, x0 = end ? tx - tw(t) : tx, x1 = x0 + tw(t), my = ty - fs * 0.33;
    const lines = []; for (let i = 0; i < pts.length; i += 2) {
      const px = pts[i], py = pts[i + 1], inX = px > x0 && px < x1;
      const sx = inX ? px : px >= x1 ? x1 + fs * 0.25 : x0 - fs * 0.25, sy = inX ? (py > ty ? ty + fs * 0.35 : ty - fs * 0.95) : my;
      const d = `M${n(sx)} ${n(sy)}L${px} ${py}`;
      lines.push(`<path d="${d}" stroke="#000" stroke-opacity=".65" stroke-width="${n(fs * 0.2)}"/><path d="${d}" stroke="#fff" stroke-width="${n(fs * 0.09)}"/><circle cx="${px}" cy="${py}" r="${n(fs * 0.2)}" fill="#fff" stroke="#000" stroke-width="${n(fs * 0.07)}"/>`);
    }
    return `${lines.join('')}<text x="${tx}" y="${ty}" text-anchor="${end ? 'end' : 'start'}">${esc(t)}</text>`;
  }).join('');
  const pc = (a, b) => n(a / b * 100) + '%';
  return `<div class="em-photo${v.crop ? ' em-cut' : ''}" style="aspect-ratio:${w}/${h};max-width:${Math.round(Math.min(640, 560 * w / h))}px"><img src="${esc(src[v.k])}" alt="${labels ? esc(v.cap) : ''}" loading="lazy" decoding="async" style="left:${pc(-x, w)};top:${pc(-y, h)};width:${pc(f.w, w)};height:${pc(f.h, h)}">${lab ? `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true"><g class="em-lab" font-size="${n(fs)}" font-weight="700" fill="#fff" stroke-linecap="round" style="paint-order:stroke">${lab}</g></svg>` : ''}</div>`;
}
function emRealFig(v, src) {
  const f = EM_FILES[v.k], [who, lic, licUrl] = f.by, changed = [(v.crop || f.cut) && 'cropped', v.lab && v.lab.length && 'names added by Mumen Anatomy'].filter(Boolean).join(', ');
  return `<div class="em-pane" data-kind="${emKind(v.k)}">${emReal(v, src)}<p class="em-note">${esc(v.cap)}</p><p class="em-credit">Picture: <a href="${emCommons(f.c)}" target="_blank" rel="noopener">${esc(who)}</a>, ${licUrl ? `<a href="${licUrl}" target="_blank" rel="noopener">${esc(lic)}</a>` : esc(lic)}, Wikimedia Commons${changed ? ` (${changed})` : ''}</p></div>`;
}
export function embryologyChapterPage({ site, ch, prev, next, total, station = '', locker = null, src = {}, video = '' }) {
  const u = (p = '') => site.base + p;
  const fill = (h) => h.replace(/\{\{scene:(\w+)\|([^}]*)\}\}/g, (_, id, cap) => `<figure class="cyr-fig em-fig">${emSvg(id)}<figcaption>${esc(cap)}</figcaption></figure>`).replace(/__SITE__/g, site.base);
  const steps = `<div class="em-steps">${ch.steps.map(([id, h, t], i) => `<div class="em-frame"><div class="em-pic">${emViews(ch.slug, i).map((v) => emRealFig(v, src)).join('')}<div class="em-pane" data-kind="Simple scheme">${emSvg(id)}</div></div><div class="em-cap" aria-live="polite"><span class="em-n">Step ${i + 1} of ${ch.steps.length}</span><h3>${esc(h)}</h3><p>${esc(t)}</p></div></div>`).join('')}</div>`;
  const sections = [{ id: 'step-by-step', title: 'Look first: step by step', html: steps }, ...ch.sections.map(([title, html]) => ({ id: slugify(title), title, html: fill(html) })),
    { id: 'must-know', title: 'Must know before the exam', html: `<ul class="cyr-keys">${ch.keys.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>
<h3>Say it out loud</h3>${ch.ask.map(([q, a]) => `<details class="cyr-ask"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
<a class="em-play" href="${u(`games/embryo-journey/${station ? '#' + station : ''}`)}">🎮 ${station ? 'Play this phase in Embryo Journey' : 'Play Embryo Journey'} ›</a>` }];
  const body = topicPage({
    site, topic: { name: ch.title, slug: ch.slug }, hrefOverride: `embryology/${ch.slug}/`, feelKey: `embryology/${ch.slug}`,
    crumbs: [{ href: 'embryology/', label: 'Embryology' }, { href: `embryology/#${slugify(ch.part)}`, label: ch.part }],
    chips: [`Chapter ${ch.no} of ${total}`, `Syllabus Q${ch.syl.join(', ')}`],
    intro: `${emWeeks(ch.weeks)}<p class="cyr-lead">${esc(ch.lead)}</p>${video ? `<div class="cyr-video"><h2>🎬 The chapter in 2 minutes</h2>${video}</div>` : ''}<p class="cyr-book">📖 <b>In the book:</b> ${esc(ch.book.replace(/^Langman /, 'Langman’s Medical Embryology, 14th ed., '))}</p>`,
    sections: lockChapter(sections, locker),
  });
  const link = (c, dir) => c ? `<a class="btn" href="${u(`embryology/${c.slug}/`)}">${dir === 'prev' ? '‹ ' : ''}${esc(c.title)}${dir === 'next' ? ' ›' : ''}</a>` : '';
  return `<div class="em-read chapter-lock">${body}
${chapterTicks(site, 'embryology', ch)}
<nav class="btns deep-nav">${link(prev, 'prev')} <a class="btn" href="${u('embryology/')}">All chapters</a> ${link(next, 'next')}</nav></div>
<script src="${u('assets/embryo-read.js')}?v=${site.v || ''}" defer></script>`;
}
export function embryoGamePage({ site, chapters, stations }) {
  const story = Object.fromEntries(chapters.filter((c) => stations.some((s) => s.read === c.slug)).map((c) => [c.slug, c.steps]));
  const v = site.v || '';
  return `
${gameShellTop('Embryo Journey', 'Games · embryology · weeks 1–8', 'One egg, 26 steps, one human form. Learn what happens in each phase in nine short stations. Then grow the embryo yourself, until you can tell the whole film from memory.')}
<div class="emg" id="em" data-base="${site.base}"><div id="emApp"></div></div>
${emLegend}
<script type="application/json" id="emStory">${JSON.stringify(story).replace(/</g, '\\u003c')}</script>
<script src="${site.base}assets/embryo-scenes.js?v=${v}" defer></script>
<script src="${site.base}assets/embryo-data.js?v=${v}" defer></script>
<script src="${site.base}assets/embryo.js?v=${v}" defer></script>`;
}

// ---- Little Doctors: five spoken games for children (assets/kids/: data.js words + sentences, art.js pictures, kids.js engine, a/ voices) ----
export function kidsPage({ site, v }) {
  const k = (f) => `${site.base}assets/kids/${f}?v=${v}`;
  return `
<link rel="stylesheet" href="${k('kids.css')}">
<div class="kd-page-only"><div class="g-head"><a class="g-back" href="${site.base}games/">‹ All games</a><h1>Little Doctors</h1><p class="lede">Five body games for children from 5 years. Everything is spoken, so nobody needs to read.</p></div></div>
<div class="kd" id="kd" data-base="${site.base}" data-v="${v}"></div>
<section class="kd-adults kd-page-only">
  <h2>For parents and teachers</h2>
  <ul>
    <li><b>What children learn:</b> 37 structures of the human body with their Latin names, where they sit and what they do. Plus small habits: drink water, sleep, wash your hands.</li>
    <li><b>How it motivates:</b> the child is the doctor. Mistakes cost nothing, a hint shines after the second try, and words the child knows least come back first. Each game puts one tool into the doctor's bag; with all five there is a certificate.</li>
    <li><b>Languages:</b> Doctor Luna speaks English, German or Arabic. Latin is always spoken too. It is a computer voice, so some words may sound a little unusual.</li>
    <li><b>Safe:</b> no ads, no chat, no account for the child, no data collected.</li>
    ${site.members ? `<li><b>Price:</b> ${site.trialMinutes ? `${site.trialMinutes} minutes of playing are free. After that the games` : 'The games'} are part of the <a href="${site.base}membership/?plan=games">Games pass</a>: €10 once for 3 months, no automatic renewal.</li>` : ''}
    <li><b>Only a game:</b> the pictures are simplified and the clinic is play. If your child is ill or hurt, please ask a real doctor.</li>
  </ul>
</section>
<script src="${k('data.js')}" defer></script>
<script src="${k('art.js')}" defer></script>
<script src="${k('kids.js')}" defer></script>`;
}

// ---- Physics: exam chapters (own text + own drawings) + the game "Physics Anki" ----
const phFig = (html, FIGS) => html.replace(/\{\{fig:(\w+)\|([^}]*)\}\}/g, (_, id, cap) => FIGS[id] ? `<figure class="cyr-fig phx-fig">${FIGS[id]}<figcaption>${cap}</figcaption></figure>` : '');
export function physicsIndexPage({ site, chapters, locked = false }) {
  const u = (p = '') => site.base + p;
  const parts = [...new Set(chapters.map((c) => c.part))];
  return `
<div class="eyebrow">Medical physics &amp; biophysics · 1st year</div>
<h1>Physics for the exam, one short chapter at a time.</h1>
<p class="lede">Every topic of the medical physics course in easy sentences, with drawings, formulas and the points that come up in the exam. Each chapter takes about 5–10 minutes.</p>
<div class="phx-two">
  <a href="${u('games/physics-anki/')}"><b>🎯 MCQ part</b><span>${chapters.reduce((n, c) => n + c.mcq.length, 0)} questions with explanations and a mock test</span></a>
  <a href="${u('games/physics-anki/')}"><b>🗣️ Oral part</b><span>${chapters.reduce((n, c) => n + c.oral.length, 0)} questions with model answers and an oral draw</span></a>
</div>
<div class="bc-how"><b>How to use it:</b> 1 read one chapter and look at the drawing → 2 write the formulas from memory → 3 say the oral answers out loud before you open them → 4 train the chapter in <a href="${u('games/physics-anki/')}">Physics Anki</a> → 5 one week before the exam, take the mock test every day.</div>
${chapterFreeNote(locked, site)}
${readProgress(chapters.map((c) => `physics/${c.slug}/#must-know`))}
${parts.map((p) => `<section class="block" id="${slugify(p)}">
  <div class="section-head"><h2>${esc(p)}</h2><span class="eyebrow">${chapters.filter((c) => c.part === p).length} chapters</span></div>
  <div class="topic-list">${chapters.filter((c) => c.part === p).map((c) => `<a class="topic-row" href="${u(`physics/${c.slug}/`)}" data-key="physics/${c.slug}" data-read="${esc(`physics/${c.slug}/#must-know`)}"><span><span class="t">${c.icon} ${c.no} · ${esc(c.title)}</span><span class="s">${c.mcq.length} MCQs · ${c.oral.length} oral questions</span></span><span class="m feel-badge"></span></a>`).join('\n')}</div>
</section>`).join('\n')}`;
}
export function physicsChapterPage({ site, ch, prev, next, total, FIGS, locker = null }) {
  const u = (p = '') => site.base + p;
  const href = `physics/${ch.slug}/`;
  const formulas = ch.facts.filter(([q]) => /^Formula: /.test(q)).map(([q, a]) => [q.replace(/^Formula: /, ''), a]);
  const sections = ch.s.map(([title, html]) => ({ id: slugify(title), title, html: phFig(html, FIGS) }));
  sections.push({ id: 'must-know', title: 'Must know before the exam', html: `<ul class="cyr-keys">${ch.keys.map((k) => `<li>${k}</li>`).join('')}</ul>
${formulas.length ? `<h3>Formulas to write from memory</h3><div class="phx-tw"><table class="phx-t"><tbody>${formulas.map(([q, a]) => `<tr><th scope="row">${q[0].toUpperCase() + q.slice(1)}</th><td>${a}</td></tr>`).join('')}</tbody></table></div>` : ''}
<h3>Oral part: say it out loud</h3>${ch.oral.map(([q, a, pts]) => `<details class="cyr-ask"><summary>${esc(q)}</summary><p>${esc(a)}</p><p class="phx-pts"><b>Did you say?</b> ${pts.map(esc).join(' · ')}</p></details>`).join('')}
<h3>MCQ part: five questions</h3>${ch.mcq.slice(0, 5).map(([q, right, w1, w2, x], i) => { const o = [w1, w2]; o.splice((ch.no + i) % 3, 0, right); return `<details class="cyr-ask"><summary>${esc(q)}<span class="phx-o">${o.map((t, j) => `<span>${'ABC'[j]} · ${esc(t)}</span>`).join('')}</span></summary><p><b>${'ABC'[o.indexOf(right)]} · ${esc(right)}.</b> ${esc(x)}</p></details>`; }).join('')}
<p><a class="btn primary phx-train" href="${u('games/physics-anki/')}?ch=${ch.no}">Train all ${ch.mcq.length} MCQs and the oral questions ›</a></p>` });
  const body = topicPage({
    site, topic: { name: ch.title, slug: ch.slug }, hrefOverride: href, feelKey: `physics/${ch.slug}`,
    crumbs: [{ href: 'physics/', label: 'Physics' }, { href: `physics/#${slugify(ch.part)}`, label: ch.part }],
    chips: [`Chapter ${ch.no} of ${total}`, `${ch.mcq.length} MCQs`, `${ch.oral.length} oral questions`],
    intro: `<p class="cyr-lead">${esc(ch.lead)}</p>`,
    sections: lockChapter(sections, locker),
  });
  const link = (c, dir) => c ? `<a class="btn" href="${u(`physics/${c.slug}/`)}">${dir === 'prev' ? '‹ ' : ''}${esc(c.short)}${dir === 'next' ? ' ›' : ''}</a>` : '';
  return `<div class="chapter-lock">${body}</div>
<nav class="btns deep-nav">${link(prev, 'prev')} <a class="btn" href="${u('physics/')}">All chapters</a> ${link(next, 'next')}</nav>`;
}
export function physicsAnkiPage() {
  return `
<div class="ak-wrap pa-wrap">
<div class="pa-head"><div class="eyebrow">Games · Medical physics · MCQ + oral</div><h1>Physics Anki</h1>
<p class="lede">All 20 physics chapters as smart cards that come back just before you forget them. Choose your exam part, set the date, and study a little every day.</p></div>
<div class="ak pa phx" id="phx" data-base="__BASE__"><p class="ak-loading">Loading Physics Anki…</p></div>
</div>
<script src="__BASE__assets/game-sound.js" defer></script>
<script src="__BASE__assets/physics-anki.js" defer></script>`;
}
