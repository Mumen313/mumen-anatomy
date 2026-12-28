// Quran on the prayer page: verse of the day, reader (all 114 surahs) and the archive of explanations.
//   assets/quran/<n>.json    [[arabic, english], …]  fixed texts, never edit by hand
//   quran/surahs.json        [no, arabic name, name, meaning, revealed in, verses, juz it starts in]
//   quran/explanations.txt   own explanations, "# surah" + "verse. text"
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

export const QURAN_START = '2026-12-28'; // day 1 = Al-Fatihah, verse 1

export async function buildQuran(root, outDir, warn) {
  const surahs = JSON.parse(await readFile(path.join(root, 'quran', 'surahs.json'), 'utf8'));
  const order = [1, ...Array.from({ length: 113 }, (_, i) => 114 - i)];
  const ex = {};
  let cur = 0;
  for (const line of (await readFile(path.join(root, 'quran', 'explanations.txt'), 'utf8')).split(/\r?\n/)) {
    const h = /^#\s*(\d+)\s*$/.exec(line), v = /^(\d+)\.\s+(.+)$/.exec(line);
    if (h) { cur = Number(h[1]); ex[cur] = []; } else if (v && cur) ex[cur][Number(v[1]) - 1] = v[2].trim();
  }
  // the daily plan stops at the first surah that is not complete, so a day can never be empty
  const texts = {};
  let days = 0;
  for (const s of order) {
    const n = surahs[s - 1][5], l = ex[s];
    if (!l) break;
    if (l.length !== n || Array.from(l).some((t) => !t)) { warn(`quran: explanations of surah ${s} are not complete (${n} verses needed)`); break; }
    texts[s] = l; days += n;
  }
  const last = new Date(Date.parse(QURAN_START) + (days - 1) * 864e5);
  if (last - Date.now() < 30 * 864e5) warn(`quran: explanations are written only until ${last.toISOString().slice(0, 10)} – add the next surahs`);
  const json = JSON.stringify(texts);
  await writeFile(path.join(outDir, 'assets', 'quran', 'explain.json'), json);
  return { surahs, order, start: QURAN_START, days, v: createHash('md5').update(json).update(await readFile(path.join(root, 'assets', 'quran.js'))).digest('hex').slice(0, 8) };
}

export function quranSection(q) {
  return `
<section id="quran" class="qr" aria-label="Quran">
  <div id="qrDay" class="qr-day"><p>Loading the verse of the day …</p></div>
  <div class="qr-head">
    <h2>Read the Quran</h2>
    <div class="qr-tabs" role="group" aria-label="View"><button type="button" data-qtab="read" aria-pressed="true">All surahs</button><button type="button" data-qtab="archive" aria-pressed="false">Archive of explanations</button></div>
  </div>
  <div class="qr-body" id="qrBody">
    <div class="qr-side" id="qrSide"></div>
    <div class="qr-main" id="qrMain" tabindex="-1"></div>
  </div>
  <div id="qrArchive" class="qr-archive" hidden></div>
  <p class="pr-small">English translation of the meaning: Marmaduke Pickthall (1930). The explanations are short summaries based on at-Tafsir al-Muyassar. For religious rulings, please ask a scholar.</p>
</section>
<script type="application/json" id="quranData">${JSON.stringify(q).replace(/</g, '\\u003c')}</script>
<script src="__BASE__assets/quran.js?v=${q.v}" data-base="__BASE__assets/quran/" defer></script>`;
}
