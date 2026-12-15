// 2-page class sheet (PDF) made from a lecture: own diagrams + the takeaways of every section.
// Style Mumen approved for physiology: A4, navy header with name + email, numbered boxes,
// diagrams next to short text, "they ask" box, green answer box, QR code at the end.
// Rendered with headless Chrome (installed on GitHub's ubuntu runners). No npm packages.
import { writeFile, mkdir, readFile, rm, access } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { esc, richText } from './render.mjs';

const run = promisify(execFile);
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OWNER = 'Mumen Uthman · Mumen.Uthman@uni-duesseldorf.de';
const CHROMES = [process.env.CHROME_BIN, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);

async function findChrome() {
  for (const c of CHROMES) { try { await access(c); return c; } catch {} }
  return null;
}

const pageCount = (buf) => {
  const s = buf.toString('latin1');
  const m = [...s.matchAll(/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)/g)].map((x) => +x[1]);
  if (m.length) return Math.max(...m);
  return (s.match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
};

const COLORS = ['b1', 'b2', 'b3', 'b4', 'b5'];

function html({ lec, subject, big, parts, figs, font, maxKeys, asks, pageUrl, qr }) {
  const boxes = parts.map((p, i) => {
    const keys = (p.keyList || []).slice(0, maxKeys);
    const fig = figs.get(p.id);
    return `<div class="box ${COLORS[i % COLORS.length]}"><h4><span class="n">${i + 1}</span>${esc(p.title)}</h4>${fig ? `<img src="${fig}" alt="">` : ''}${keys.length ? `<ul>${keys.map((k) => `<li>${richText(k)}</li>`).join('')}</ul>` : p.lead ? `<p>${esc(p.lead)}</p>` : ''}</div>`;
  }).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(lec.name)}</title><style>
@page{size:A4;margin:8mm 9mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"DejaVu Sans","Liberation Sans",Helvetica,Arial,sans-serif;color:#0f172a;font-size:${font}pt;line-height:1.3;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.hdr{background:#14213d;color:#fff;border-radius:5px;padding:2.2mm 3.5mm;display:flex;justify-content:space-between;align-items:center;font-size:8pt}
.hdr b{color:#fcd34d}
h1{font-size:${(font * 1.85).toFixed(1)}pt;margin:2.5mm 0 1.5mm;color:#14213d;line-height:1.15}
.q{background:#eff6ff;border-left:3px solid #2563eb;border-radius:4px;padding:1.8mm 3mm;margin-bottom:2.5mm}
.cols{column-count:2;column-gap:4mm}
.box{break-inside:avoid;border:1px solid;border-radius:5px;padding:1.6mm 2.2mm;margin-bottom:2.2mm}
.box h4{font-size:${(font * 1.1).toFixed(1)}pt;margin-bottom:.8mm;display:flex;gap:1.5mm;align-items:baseline}
.box .n{display:inline-block;min-width:4.2mm;height:4.2mm;border-radius:50%;background:#14213d;color:#fff;font-size:${(font * .9).toFixed(1)}pt;text-align:center;line-height:4.2mm}
.box img{display:block;max-width:100%;max-height:52mm;margin:1mm auto 1.2mm;object-fit:contain}
.box ul{padding-left:3.4mm}.box li{margin-bottom:.35mm}
.b1{background:#f8fbff;border-color:#bfdbfe}.b1 h4{color:#1d4ed8}
.b2{background:#f7fdf9;border-color:#bbf7d0}.b2 h4{color:#15803d}
.b3{background:#fffaf3;border-color:#fed7aa}.b3 h4{color:#c2410c}
.b4{background:#faf8ff;border-color:#ddd6fe}.b4 h4{color:#6d28d9}
.b5{background:#fff8f8;border-color:#fecaca}.b5 h4{color:#b91c1c}
.end{break-inside:avoid;display:flex;gap:3mm;margin-top:1mm}
.end .l{flex:1}
.ask{background:#fef2f2;border:1.3px solid #dc2626;border-radius:5px;padding:1.6mm 2.5mm;margin-bottom:2mm}
.ask b{color:#b91c1c}.ask ul{padding-left:3.4mm;columns:2;column-gap:4mm}
.ans{background:#ecfdf5;border:1.3px solid #059669;border-radius:5px;padding:1.8mm 2.5mm}
.ans b{color:#047857}
.qr{width:30mm;text-align:center;font-size:6.6pt;color:#475569;border:1px solid #cbd5e1;border-radius:5px;padding:1.5mm}
.qr img{width:26mm;height:26mm;display:block;margin:0 auto 1mm}
.src{font-size:6.6pt;color:#64748b;margin-top:1.5mm}
</style></head><body>
<div class="hdr"><span>${OWNER}</span><span><b>${esc(subject)} · Lecture ${lec.no ?? ''}</b> · Class sheet</span></div>
<h1>${esc(lec.name)}</h1>
${big ? `<div class="q"><b>Big question:</b> ${esc(big)}</div>` : ''}
<div class="cols">${boxes}</div>
<div class="end"><div class="l">
${asks.length ? `<div class="ask"><b>❗ They ask</b><ul>${asks.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div>` : ''}
${lec.answer ? `<div class="ans"><b>🔑 The answer in one breath:</b> ${esc(lec.answer)}</div>` : ''}
</div>${qr ? `<div class="qr"><img src="${qr}" alt="">Scan for <b>Mumen Anatomy</b>: full lecture, exam questions, flashcards &amp; the cycles game</div>` : ''}</div>
<div class="src">Online: ${esc(pageUrl.replace(/^https?:\/\//, ''))} · own summary of the MU Varna lecture${lec.book ? ` and Lippincott's Biochemistry ${esc(lec.book)}` : ''}. Diagrams drawn for Mumen Anatomy.</div>
</body></html>`;
}

// Returns { pages } when a PDF was written, otherwise null.
export async function makeClassSheet({ outFile, lec, subject, big, parts, pageUrl, mediaDir, base, warn }) {
  const chrome = await findChrome();
  if (!chrome) { warn(`class sheet ${lec.slug}: no Chrome found – PDF skipped`); return null; }
  parts = parts.filter((p) => (p.keyList || []).length || p.lead);
  if (!parts.length) return null;
  const tmp = path.join(os.tmpdir(), `sheet-${process.pid}-${lec.slug}`);
  await mkdir(tmp, { recursive: true });
  await mkdir(path.dirname(outFile), { recursive: true });
  // own diagrams: the first svg/png of each section, mapped to the local file
  const local = (src) => (src && src.startsWith(base) ? 'file://' + path.join(mediaDir, src.slice(base.length)) : null);
  const cand = parts.map((p) => [p.id, local((p.figures || [])[0]?.src)]).filter(([, f]) => f);
  let qr = null;
  try { await access(path.join(ROOT, 'pdfs', 'qr-site.png')); qr = 'file://' + path.join(ROOT, 'pdfs', 'qr-site.png'); } catch {}
  const allAsks = [...new Set(parts.flatMap((p) => p.asks || []))];
  // try richer versions first, then shrink until it fits on 2 pages
  const plans = [];
  for (const nf of [10, 8, 7, 6, 5, 4, 3, 2, 1, 0]) for (const [font, keys, asks] of [[8.2, 5, 10], [8, 4, 8], [7.6, 4, 6], [7.2, 3, 6], [7, 3, 4]]) plans.push({ nf, font, keys, asks });
  let pages = 0, i = 0;
    for (const pl of plans) {
    // spread the chosen diagrams over the lecture
    const step = pl.nf ? Math.max(1, cand.length / pl.nf) : 1;
    const pick = pl.nf ? [...new Set(Array.from({ length: Math.min(pl.nf, cand.length) }, (_, k) => Math.floor(k * step)))].map((k) => cand[k]) : [];
    const figs = new Map(pick);
    const file = path.join(tmp, `s${i++}.html`);
    await writeFile(file, html({ lec, subject, big, parts, figs, font: pl.font, maxKeys: pl.keys, asks: allAsks.slice(0, pl.asks), pageUrl, qr }));
    await rm(outFile, { force: true });
    await run(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--no-pdf-header-footer', `--print-to-pdf=${outFile}`, 'file://' + file], { timeout: 60000 });
    pages = pageCount(await readFile(outFile));
    if (pages && pages <= 2) break;
  }
  await rm(tmp, { recursive: true, force: true });
  if (!pages) return null;
  if (pages > 2) warn(`class sheet ${lec.slug}: still ${pages} pages`);
  return { pages };
}
