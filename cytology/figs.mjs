// Own schematic figures for the Cytology reading section (drawn for Mumen Anatomy – not copied from any book).
// Palette follows H&E: pink cytoplasm/ECM, purple nuclei, plus accent colours.
const P = { cyt: '#fbdce8', cytS: '#b2275f', nuc: '#6b3fa0', nucD: '#4a1f73', ecm: '#fff4f8', blue: '#2b6cb0', gold: '#d08a00', green: '#2f855a', red: '#c53030', gray: '#718096', ink: '#2d2238' };
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 13}" text-anchor="${o.a || 'middle'}" fill="${o.c || P.ink}"${o.b ? ' font-weight="700"' : ''}${o.i ? ' font-style="italic"' : ''}>${s}</text>`;
const L = (x1, y1, x2, y2, c = P.gray) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.2"/>`;
const A = (x1, y1, x2, y2, c = P.ink) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2" marker-end="url(#ar)"/>`;
const N = (cx, cy, rx, ry = rx, f = P.nuc) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="system-ui,-apple-system,Segoe UI,sans-serif"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${P.ink}"/></marker></defs>${body}</svg>`;

export const FIGS = {
  // ---------- methods ----------
  he: svg(480, 220, `
    <rect x="10" y="10" width="220" height="200" rx="14" fill="#fff"/>
    ${T(120, 34, 'Hematoxylin (basic dye)', { b: 1, c: P.nucD })}
    ${T(120, 54, 'stains ACIDIC structures blue-purple', { fs: 12 })}
    ${T(120, 72, '= basophilic', { fs: 12, i: 1 })}
    ${N(70, 130, 30, 24)}${T(70, 176, 'nucleus (DNA)', { fs: 12 })}
    <rect x="130" y="108" width="80" height="44" rx="10" fill="#9f7aea"/>${T(170, 176, 'RER / ribosomes', { fs: 12 })}${T(170, 194, '(RNA)', { fs: 12 })}
    <rect x="250" y="10" width="220" height="200" rx="14" fill="#fff"/>
    ${T(360, 34, 'Eosin (acidic dye)', { b: 1, c: P.cytS })}
    ${T(360, 54, 'stains BASIC structures pink', { fs: 12 })}
    ${T(360, 72, '= acidophilic (eosinophilic)', { fs: 12, i: 1 })}
    <rect x="270" y="108" width="80" height="44" rx="10" fill="#f6a5c0"/>${T(310, 176, 'cytoplasm', { fs: 12 })}${T(310, 194, '(proteins)', { fs: 12 })}
    <path d="M370 112 q20 -10 40 0 t40 0 M370 130 q20 -10 40 0 t40 0 M370 148 q20 -10 40 0 t40 0" stroke="#e05a8a" stroke-width="5" fill="none"/>${T(410, 176, 'collagen', { fs: 12 })}`),

  micro: svg(480, 200, `
    ${[['Light microscope', 'visible light, glass lenses', '≈ 0.2 µm', 'living or stained cells, H&E sections', P.blue], ['TEM', 'electron beam THROUGH a very thin section', '≈ 1 nm (practically)', 'organelles, membranes, filaments', P.nuc], ['SEM', 'electrons scattered from the SURFACE', '≈ 10 nm', '3-D surface: microvilli, cilia, cells', P.green]].map(([h, a, r, s, c], i) => `
    <rect x="${10 + i * 157}" y="10" width="148" height="180" rx="14" fill="#fff" stroke="${c}" stroke-width="2"/>
    ${T(84 + i * 157, 36, h, { b: 1, c })}
    <foreignObject x="${18 + i * 157}" y="46" width="132" height="140"><div xmlns="http://www.w3.org/1999/xhtml" style="font:12px system-ui;color:#2d2238;line-height:1.35">${a}<br/><b>Resolution ${r}</b><br/>Shows: ${s}</div></foreignObject>`).join('')}`),

  fraction: svg(500, 210, `
    ${[['low speed', 'nuclei', 1000, '#6b3fa0', 34], ['medium', 'mitochondria, lysosomes, peroxisomes', 20000, '#d08a00', 24], ['high', 'microsomes (ER pieces)', 80000, '#c53030', 16], ['very high', 'ribosomes', 150000, '#2b6cb0', 10]].map(([s, n, g, c, h], i) => {
      const x = 60 + i * 120;
      return `<path d="M${x - 22} 30 h44 v110 q0 26 -22 26 q-22 0 -22 -26z" fill="#f7fafc" stroke="#718096" stroke-width="2"/><path d="M${x - 22} ${140 - h} h44 v${h} q0 26 -22 26 q-22 0 -22 -26z" fill="${c}" opacity=".85"/>${i < 3 ? A(x + 30, 100, x + 88, 100) : ''}${T(x, 186, s, { fs: 12, b: 1 })}<foreignObject x="${x - 58}" y="190" width="116" height="30"><div xmlns="http://www.w3.org/1999/xhtml" style="font:10.5px system-ui;text-align:center;color:#2d2238">${n}</div></foreignObject>`;
    }).join('')}
    ${T(250, 18, 'Differential centrifugation: the supernatant is spun again, faster each time', { fs: 12, c: P.gray })}`),

  ctTypes: svg(500, 200, `
    ${[['Loose (areolar)', 'many cells, few loose fibres'], ['Dense irregular', 'thick bundles in all directions'], ['Dense regular', 'parallel bundles (tendon)'], ['Reticular', 'fine net + free cells']].map(([n, d], i) => {
      const x = 8 + i * 123, w = 115;
      let s = '';
      if (i === 0) s = `${[[20, 40, 100, 60], [10, 90, 110, 70], [30, 120, 90, 30]].map(([a, b, c, e]) => `<path d="M${x + a} ${b} Q${x + 60} ${(b + e) / 2 + 20} ${x + c} ${e}" stroke="#ea7aa3" stroke-width="4" fill="none"/>`).join('')}${[[30, 60], [80, 100], [60, 50], [95, 120], [40, 110]].map(([a, b]) => N(x + a, b, 6, 4)).join('')}`;
      if (i === 1) s = `${[[10, 40, 105, 70, 0], [15, 120, 100, 30, 1], [55, 25, 60, 135, 2], [10, 90, 105, 95, 3]].map(([a, b, c, e]) => `<path d="M${x + a} ${b} L${x + c} ${e}" stroke="#ea7aa3" stroke-width="13" opacity=".85"/>`).join('')}${[[30, 70], [85, 110]].map(([a, b]) => N(x + a, b, 6, 3)).join('')}`;
      if (i === 2) s = `${[0, 1, 2, 3, 4].map((k) => `<rect x="${x + 6}" y="${32 + k * 22}" width="${w - 12}" height="14" rx="3" fill="#ea7aa3" opacity=".85"/>`).join('')}${[0, 1, 2, 3].map((k) => [0, 1, 2].map((j) => `<ellipse cx="${x + 24 + j * 34}" cy="${50 + k * 22}" rx="10" ry="2.4" fill="${P.nucD}"/>`).join('')).join('')}`;
      if (i === 3) s = `${Array.from({ length: 8 }, (_, k) => `<path d="M${x + 6 + k * 14} 28 l10 40 l-8 40 l10 30" stroke="#2d3748" stroke-width="1.2" fill="none"/><path d="M${x + 4} ${36 + k * 15} q55 10 108 -4" stroke="#2d3748" stroke-width="1.2" fill="none"/>`).join('')}${[[30, 55], [70, 80], [45, 110], [90, 45], [95, 120]].map(([a, b]) => `<circle cx="${x + a}" cy="${b}" r="7" fill="${P.nucD}"/>`).join('')}`;
      return `<rect x="${x}" y="22" width="${w}" height="124" rx="10" fill="#fff6f9" stroke="#f3cfe0"/>${s}${T(x + w / 2, 164, n, { fs: 12, b: 1 })}${T(x + w / 2, 180, d, { fs: 10 })}`;
    }).join('')}
    ${T(250, 14, 'Same building blocks, different proportions and directions', { fs: 12, c: P.gray })}`),

  // ---------- cytoplasm ----------
  endo: svg(500, 240, `
    <path d="M10 60 H490" stroke="${P.cytS}" stroke-width="4"/>${T(490, 236, '— plasma membrane on top', { a: 'end', fs: 11, c: P.gray })}
    ${T(80, 24, 'Phagocytosis', { b: 1 })}${T(80, 40, '"cell eating" – large particles', { fs: 11 })}
    <path d="M40 60 q-10 80 40 85 q50 -5 40 -85" fill="none" stroke="${P.cytS}" stroke-width="4"/><circle cx="80" cy="95" r="20" fill="#68d391"/>${T(80, 99, 'bacterium', { fs: 10 })}
    ${T(80, 175, 'pseudopodia → phagosome', { fs: 11 })}${T(80, 191, '→ fuses with lysosome', { fs: 11 })}
    ${T(240, 24, 'Pinocytosis', { b: 1 })}${T(240, 40, '"cell drinking" – fluid', { fs: 11 })}
    <path d="M220 60 q0 40 20 40 q20 0 20 -40" fill="#bee3f8" stroke="${P.cytS}" stroke-width="4"/><circle cx="240" cy="135" r="12" fill="#bee3f8" stroke="${P.cytS}" stroke-width="3"/>
    ${T(240, 175, 'small vesicles', { fs: 11 })}${T(240, 191, '(caveolae, no clathrin)', { fs: 11 })}
    ${T(395, 24, 'Receptor-mediated', { b: 1 })}${T(395, 40, 'selective (LDL, transferrin)', { fs: 11 })}
    <path d="M360 60 q0 50 35 50 q35 0 35 -50" fill="none" stroke="${P.cytS}" stroke-width="4"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = Math.PI * (i / 6); return `<circle cx="${395 - 40 * Math.cos(a)}" cy="${62 + 46 * Math.sin(a)}" r="4" fill="${P.gold}"/>`; }).join('')}
    ${[0, 1, 2].map((i) => `<circle cx="${380 + i * 15}" cy="85" r="5" fill="${P.blue}"/>`).join('')}
    <circle cx="395" cy="150" r="16" fill="none" stroke="${P.cytS}" stroke-width="3"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${395 + 21 * Math.cos(i * 0.785)}" cy="${150 + 21 * Math.sin(i * 0.785)}" r="3.5" fill="${P.gold}"/>`).join('')}
    ${T(400, 192, 'clathrin-coated pit →', { fs: 11 })}${T(400, 208, 'coated vesicle → endosome', { fs: 11 })}
    ${T(10, 236, '● ligand (blue)   ● clathrin (gold)', { a: 'start', fs: 11, c: P.gray })}`),

  secretory: svg(560, 260, `
    ${N(60, 140, 40, 46)}${T(60, 210, 'nucleus', { fs: 12 })}
    <g fill="none" stroke="#7a3fb0" stroke-width="3">${[0, 1, 2, 3].map((i) => `<path d="M118 ${96 + i * 22} q20 -10 40 0 t40 0"/>`).join('')}</g>
    <g fill="#4a1f73">${[0, 1, 2, 3].map((i) => [122, 134, 146, 158, 170, 182, 194].map((x) => `<circle cx="${x}" cy="${93 + i * 22}" r="2.2"/>`).join('')).join('')}</g>
    ${T(158, 80, 'RER', { b: 1 })}${T(158, 196, 'protein made by', { fs: 11 })}${T(158, 210, 'ribosomes on RER', { fs: 11 })}
    ${A(204, 140, 236, 140)}
    <g fill="none" stroke="${P.gold}" stroke-width="5" stroke-linecap="round">${[0, 1, 2, 3, 4].map((i) => `<path d="M${250 + i * 12} ${100 + i * 2} q12 40 0 80"/>`).join('')}</g>
    ${T(252, 86, 'cis', { fs: 11 })}${T(306, 86, 'trans', { fs: 11 })}${T(280, 70, 'Golgi', { b: 1 })}
    ${T(280, 206, 'glycosylation,', { fs: 11 })}${T(280, 220, 'sorting, packing', { fs: 11 })}
    ${A(322, 140, 352, 110)}${A(322, 140, 352, 140)}${A(322, 140, 352, 175)}
    <circle cx="366" cy="104" r="12" fill="#f6ad55" stroke="${P.gold}" stroke-width="2"/>${T(384, 108, 'secretory granule → exocytosis', { a: 'start', fs: 11 })}
    <circle cx="366" cy="140" r="9" fill="#feebc8" stroke="${P.gold}" stroke-width="2"/>${T(384, 144, 'constitutive vesicle → membrane', { a: 'start', fs: 11 })}
    <circle cx="366" cy="178" r="12" fill="#c6f6d5" stroke="${P.green}" stroke-width="2"/>${T(384, 182, 'lysosomal enzymes', { a: 'start', fs: 11 })}${T(384, 196, '(mannose-6-phosphate tag)', { a: 'start', fs: 11 })}
    ${T(280, 248, 'The secretory pathway: RER → Golgi (cis → trans) → vesicles', { fs: 12, b: 1 })}`),

  signal: svg(480, 230, `
    <rect x="0" y="70" width="480" height="18" fill="#fde8ef"/>${T(470, 64, 'plasma membrane', { a: 'end', fs: 11 })}
    ${[['Ion-channel', 'receptor', 'ligand opens a channel (ACh nicotinic)'], ['G-protein-', 'coupled', '→ cAMP, Ca²⁺ (adrenaline β)'], ['Enzyme-', 'linked', 'tyrosine kinase (insulin, growth factors)'], ['Intracellular', 'receptor', 'lipid-soluble hormone enters (steroids, T3)']].map(([a, b, c], i) => {
      const x = 60 + i * 120;
      const shape = i === 0 ? `<rect x="${x - 16}" y="62" width="12" height="34" fill="${P.blue}"/><rect x="${x + 4}" y="62" width="12" height="34" fill="${P.blue}"/>`
        : i === 1 ? `<path d="M${x - 24} 66 v26 M${x - 16} 66 v26 M${x - 8} 66 v26 M${x} 66 v26 M${x + 8} 66 v26 M${x + 16} 66 v26 M${x + 24} 66 v26" stroke="${P.blue}" stroke-width="5"/><ellipse cx="${x + 10}" cy="108" rx="14" ry="9" fill="${P.gold}"/>${T(x + 10, 112, 'G', { fs: 10 })}`
          : i === 2 ? `<rect x="${x - 6}" y="56" width="12" height="44" fill="${P.blue}"/><rect x="${x - 14}" y="100" width="28" height="16" rx="4" fill="${P.red}"/>${T(x, 112, 'TK', { fs: 10, c: '#fff' })}`
            : `<ellipse cx="${x}" cy="130" rx="22" ry="16" fill="${P.nuc}"/><rect x="${x - 6}" y="116" width="12" height="10" fill="${P.blue}"/>`;
      return `${shape}<circle cx="${x}" cy="${i === 3 ? 40 : 48}" r="7" fill="${P.green}"/>${i === 3 ? A(x, 48, x, 110) : ''}${T(x, 160, a, { b: 1, fs: 12 })}${T(x, 175, b, { b: 1, fs: 12 })}<foreignObject x="${x - 56}" y="182" width="112" height="48"><div xmlns="http://www.w3.org/1999/xhtml" style="font:11px system-ui;text-align:center;color:#2d2238">${c}</div></foreignObject>`;
    }).join('')}
    ${T(20, 30, '● signal (ligand)', { a: 'start', fs: 11, c: P.green })}`),

  filaments: svg(480, 220, `
    ${[['Microfilaments (actin)', '7 nm ·', 'cell cortex, microvilli, movement, contraction', 7, P.red], ['Intermediate filaments', '10 nm ·', 'mechanical strength; keratin, vimentin, desmin, NF, lamins, GFAP', 10, P.gold], ['Microtubules (tubulin)', '25 nm ·', 'hollow tubes: transport, mitotic spindle, cilia, centrioles', 25, P.blue]].map(([n, d, f, w, c], i) => `
    <rect x="16" y="${22 + i * 58}" width="140" height="${w}" rx="${w / 2}" fill="${i === 2 ? 'none' : c}" stroke="${c}" stroke-width="${i === 2 ? 4 : 0}"/>
    ${T(170, 32 + i * 58, n, { a: 'start', b: 1, c })}${T(170, 48 + i * 58, d, { a: 'start', fs: 11, b: 1 })}<foreignObject x="220" y="${36 + i * 58}" width="255" height="40"><div xmlns="http://www.w3.org/1999/xhtml" style="font:11px system-ui;color:#2d2238">${f}</div></foreignObject>`).join('')}`),

  // ---------- nucleus ----------
  cycle: svg(480, 260, `
    <g transform="translate(130 130)">
      ${[['G1', 0, 150, '#bee3f8'], ['S', 150, 250, '#c6f6d5'], ['G2', 250, 320, '#feebc8'], ['M', 320, 360, '#fed7e2']].map(([n, a, b, c]) => {
        const r = 100, ri = 52, rad = (d) => ((d - 90) * Math.PI) / 180;
        const p = (rr, d) => `${(rr * Math.cos(rad(d))).toFixed(1)} ${(rr * Math.sin(rad(d))).toFixed(1)}`;
        const big = b - a > 180 ? 1 : 0, m = (a + b) / 2;
        return `<path d="M${p(r, a)} A${r} ${r} 0 ${big} 1 ${p(r, b)} L${p(ri, b)} A${ri} ${ri} 0 ${big} 0 ${p(ri, a)}Z" fill="${c}" stroke="#fff" stroke-width="3"/><text x="${(76 * Math.cos(rad(m))).toFixed(1)}" y="${(76 * Math.sin(rad(m)) + 6).toFixed(1)}" text-anchor="middle" font-size="18" font-weight="700" fill="${P.ink}">${n}</text>`;
      }).join('')}
      ${T(0, -4, 'Interphase', { fs: 12, b: 1 })}${T(0, 12, '= G1 + S + G2', { fs: 11 })}
    </g>
    ${T(268, 40, 'G1 – cell grows, makes proteins;', { a: 'start', fs: 12 })}${T(268, 56, 'restriction point (G1/S checkpoint)', { a: 'start', fs: 12 })}
    ${T(268, 84, 'G0 – resting, left the cycle', { a: 'start', fs: 12 })}${T(268, 100, '(neurons, most cardiac myocytes)', { a: 'start', fs: 12 })}
    ${T(268, 128, 'S – DNA replication: 2n → 4n DNA;', { a: 'start', fs: 12 })}${T(268, 144, 'centrioles duplicate', { a: 'start', fs: 12 })}
    ${T(268, 172, 'G2 – check DNA, prepare for division', { a: 'start', fs: 12 })}${T(268, 188, '(G2/M checkpoint)', { a: 'start', fs: 12 })}
    ${T(268, 216, 'M – mitosis + cytokinesis', { a: 'start', fs: 12 })}${T(268, 250, 'cyclins + CDKs drive it; p53 stops it', { a: 'start', fs: 11, c: P.gray })}`),

  mitosis: svg(500, 170, `
    ${['Prophase', 'Prometaphase', 'Metaphase', 'Anaphase', 'Telophase'].map((n, i) => {
      const x = 50 + i * 100, y = 75;
      let inner = '';
      if (i === 0) inner = `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${P.nuc}" stroke-width="2" stroke-dasharray="4 3"/>${[[-10, -8], [8, -10], [-6, 10], [10, 8]].map(([a, b]) => `<path d="M${x + a - 5} ${y + b - 5} l10 10 M${x + a + 5} ${y + b - 5} l-10 10" stroke="${P.nucD}" stroke-width="3"/>`).join('')}`;
      if (i === 1) inner = `${[[-12, -8], [8, -12], [-6, 12], [12, 6]].map(([a, b]) => `<path d="M${x + a - 5} ${y + b - 5} l10 10 M${x + a + 5} ${y + b - 5} l-10 10" stroke="${P.nucD}" stroke-width="3"/>`).join('')}<path d="M${x - 36} ${y} L${x + 36} ${y}" stroke="${P.blue}" stroke-width="1" opacity=".6"/>`;
      if (i === 2) inner = `${[-18, -6, 6, 18].map((b) => `<path d="M${x - 5} ${y + b - 5} l10 10 M${x + 5} ${y + b - 5} l-10 10" stroke="${P.nucD}" stroke-width="3"/>`).join('')}${[-18, -6, 6, 18].map((b) => `<path d="M${x - 36} ${y} L${x} ${y + b} L${x + 36} ${y}" fill="none" stroke="${P.blue}" stroke-width="1"/>`).join('')}`;
      if (i === 3) inner = `${[-18, -6, 6, 18].map((b) => `<path d="M${x - 18} ${y + b - 4} l6 4 l-6 4 M${x + 18} ${y + b - 4} l-6 4 l6 4" fill="none" stroke="${P.nucD}" stroke-width="3"/>`).join('')}`;
      if (i === 4) inner = `${N(x - 18, y, 12, 16)}${N(x + 18, y, 12, 16)}<path d="M${x} ${y - 38} q-6 38 0 76" stroke="${P.cytS}" stroke-width="2" fill="none"/>`;
      const cell = i === 4 ? `<path d="M${x} ${y - 38} C${x - 50} ${y - 40} ${x - 50} ${y + 40} ${x} ${y + 38} C${x + 50} ${y + 40} ${x + 50} ${y - 40} ${x} ${y - 38}Z" fill="${P.cyt}" stroke="${P.cytS}" stroke-width="2"/>` : `<circle cx="${x}" cy="${y}" r="40" fill="${P.cyt}" stroke="${P.cytS}" stroke-width="2"/>`;
      const poles = i > 0 && i < 4 ? `<circle cx="${x - 36}" cy="${y}" r="3" fill="${P.gold}"/><circle cx="${x + 36}" cy="${y}" r="3" fill="${P.gold}"/>` : '';
      return `${cell}${inner}${poles}${T(x, 140, n, { fs: 12, b: 1 })}`;
    }).join('')}
    ${T(250, 164, 'chromosomes condense → align on the equator → sister chromatids separate → two nuclei', { fs: 11, c: P.gray })}`),

  meiosis: svg(500, 220, `
    ${T(120, 22, 'MITOSIS', { b: 1, c: P.blue })}${T(360, 22, 'MEIOSIS', { b: 1, c: P.cytS })}
    <circle cx="120" cy="60" r="22" fill="${P.cyt}" stroke="${P.cytS}"/>${T(120, 65, '2n', { b: 1 })}
    ${A(108, 84, 80, 120)}${A(132, 84, 160, 120)}
    <circle cx="80" cy="140" r="20" fill="${P.cyt}" stroke="${P.cytS}"/>${T(80, 145, '2n', { b: 1 })}<circle cx="160" cy="140" r="20" fill="${P.cyt}" stroke="${P.cytS}"/>${T(160, 145, '2n', { b: 1 })}
    ${T(120, 184, '1 division → 2 identical', { fs: 12 })}${T(120, 200, 'diploid cells (body cells)', { fs: 12 })}
    <circle cx="360" cy="50" r="20" fill="${P.cyt}" stroke="${P.cytS}"/>${T(360, 55, '2n', { b: 1 })}
    ${A(350, 72, 320, 92)}${A(370, 72, 400, 92)}${T(440, 84, 'meiosis I', { fs: 11, a: 'start', c: P.gray })}
    <circle cx="315" cy="108" r="16" fill="${P.cyt}" stroke="${P.cytS}"/>${T(315, 113, 'n', { b: 1 })}<circle cx="405" cy="108" r="16" fill="${P.cyt}" stroke="${P.cytS}"/>${T(405, 113, 'n', { b: 1 })}
    ${A(307, 126, 290, 146)}${A(323, 126, 340, 146)}${A(397, 126, 380, 146)}${A(413, 126, 430, 146)}${T(445, 132, 'meiosis II', { fs: 11, a: 'start', c: P.gray })}
    ${[285, 340, 380, 435].map((x) => `<circle cx="${x}" cy="160" r="12" fill="${P.cyt}" stroke="${P.cytS}"/>${T(x, 164, 'n', { fs: 12, b: 1 })}`).join('')}
    ${T(360, 192, '2 divisions → 4 haploid gametes,', { fs: 12 })}${T(360, 208, 'all different (crossing-over in prophase I)', { fs: 12 })}`),

  death: svg(480, 210, `
    ${T(120, 22, 'NECROSIS', { b: 1, c: P.red })}${T(360, 22, 'APOPTOSIS', { b: 1, c: P.green })}
    <circle cx="120" cy="90" r="50" fill="${P.cyt}" stroke="${P.red}" stroke-width="3" stroke-dasharray="10 6"/>${N(120, 90, 18, 16, '#9f7aea')}
    ${[[-70, -20], [-60, 30], [65, -30], [70, 25], [0, -66]].map(([a, b]) => `<circle cx="${120 + a}" cy="${90 + b}" r="5" fill="#f6ad55"/>`).join('')}
    <foreignObject x="10" y="148" width="220" height="62"><div xmlns="http://www.w3.org/1999/xhtml" style="font:11.5px system-ui;color:#2d2238;text-align:center">cell SWELLS and bursts, contents leak → <b>inflammation</b>; groups of cells; caused by injury (ischaemia, toxins)</div></foreignObject>
    <circle cx="320" cy="80" r="32" fill="${P.cyt}" stroke="${P.green}" stroke-width="3"/>${[[-10, -6], [8, 4], [-4, 12]].map(([a, b]) => `<circle cx="${320 + a}" cy="${80 + b}" r="7" fill="${P.nucD}"/>`).join('')}
    ${A(358, 80, 384, 80)}
    ${[[405, 66], [428, 90], [402, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${P.cyt}" stroke="${P.green}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="${P.nucD}"/>`).join('')}
    ${T(415, 128, 'apoptotic bodies', { fs: 11 })}${T(415, 142, '→ eaten by macrophages', { fs: 11 })}
    <foreignObject x="250" y="148" width="220" height="62"><div xmlns="http://www.w3.org/1999/xhtml" style="font:11.5px system-ui;color:#2d2238;text-align:center">cell SHRINKS, chromatin condenses (pyknosis), DNA cut by <b>caspases</b>; single cells; <b>no inflammation</b>; programmed</div></foreignObject>`),

  // ---------- epithelium ----------
  epith: svg(480, 346, (() => {
    const tile = (x, y, title, body) => `<rect x="${x}" y="${y}" width="150" height="150" rx="12" fill="#fff" stroke="#e2d6e9"/>${body}<rect x="${x + 8}" y="${y + 116}" width="134" height="4" fill="${P.cytS}"/>${T(x + 75, y + 140, title, { fs: 11.5, b: 1 })}`;
    const row = (x0, y0, n, w, h, nucR, flat) => Array.from({ length: n }, (_, i) => `<rect x="${x0 + i * w}" y="${y0}" width="${w}" height="${h}" fill="${P.cyt}" stroke="${P.cytS}"/>${flat ? `<ellipse cx="${x0 + i * w + w / 2}" cy="${y0 + h / 2}" rx="${w / 3}" ry="3" fill="${P.nuc}"/>` : N(x0 + i * w + w / 2, y0 + h * 0.62, nucR, nucR * (h > w ? 1.6 : 1))}`).join('');
    return [
      tile(5, 5, 'Simple squamous', row(13, 100, 4, 33.5, 14, 0, 1)),
      tile(165, 5, 'Simple cuboidal', row(173, 76, 5, 26.8, 38, 7)),
      tile(325, 5, 'Simple columnar', row(333, 40, 6, 22.3, 74, 5)),
      tile(5, 170, 'Pseudostratified', `${Array.from({ length: 6 }, (_, i) => `<path d="M${13 + i * 22.3} ${i % 2 ? 210 : 245} h22.3 v${i % 2 ? 76 : 41} h-22.3z" fill="${P.cyt}" stroke="${P.cytS}"/>`).join('')}${[22, 70, 115, 46, 92, 138].map((x, i) => N(x, i < 3 ? 262 : 232, 6, 8)).join('')}${Array.from({ length: 12 }, (_, i) => `<path d="M${36 + i * 8} 208 v-10" stroke="${P.cytS}" stroke-width="1.5"/>`).join('')}`),
      tile(165, 170, 'Stratified squamous', `${[0, 1, 2, 3, 4].map((r) => Array.from({ length: 5 + r % 2 }, (_, i) => { const h = 6 + r * 4.5, w = 134 / (5 + (r % 2)); const y = 196 + [0, 6, 16, 30, 50][r]; return `<rect x="${173 + i * w}" y="${y}" width="${w}" height="${h + (r === 4 ? 12 : 0)}" fill="${r ? P.cyt : '#fde2ec'}" stroke="${P.cytS}"/>${r ? `<ellipse cx="${173 + i * w + w / 2}" cy="${y + (h + (r === 4 ? 12 : 0)) / 2}" rx="${Math.min(5, w / 4)}" ry="${Math.max(1.5, r * 1.4)}" fill="${P.nuc}"/>` : ''}`; }).join('')).join('')}`),
      tile(325, 170, 'Transitional (urothelium)', `${[0, 1, 2].map((r) => Array.from({ length: 4 - (r === 0 ? 1 : 0) }, (_, i) => { const n = 4 - (r === 0 ? 1 : 0), w = 134 / n, y = [196, 226, 256][r]; return r === 0 ? `<path d="M${333 + i * w} ${y + 28} q${w / 2} -40 ${w} 0z" fill="${P.cyt}" stroke="${P.cytS}"/>${N(333 + i * w + w / 2, y + 14, 6)}` : `<rect x="${333 + i * w}" y="${y}" width="${w}" height="30" fill="${P.cyt}" stroke="${P.cytS}"/>${N(333 + i * w + w / 2, y + 15, 6)}`; }).join('')).join('')}${T(400, 192, 'dome (umbrella) cells', { fs: 10 })}`),
    ].join('') + T(240, 340, 'pink line = basement membrane', { fs: 11, c: P.gray });
  })()),

  glands: svg(510, 250, `
    ${T(120, 20, 'Shape of exocrine glands', { b: 1 })}
    ${[['simple tubular', `<rect x="-6" y="0" width="12" height="70" rx="6"/>`], ['simple acinar', `<rect x="-4" y="0" width="8" height="30"/><circle cx="0" cy="50" r="22"/>`], ['compound', `<rect x="-4" y="0" width="8" height="26"/><path d="M0 26 L-22 50 M0 26 L22 50" stroke="${P.cytS}" stroke-width="7"/><circle cx="-24" cy="62" r="14"/><circle cx="24" cy="62" r="14"/>`]].map(([n, s], i) => `<g transform="translate(${40 + i * 80} 34)" fill="${P.cyt}" stroke="${P.cytS}" stroke-width="2.5">${s}</g>${T(40 + i * 80, 134, n, { fs: 11 })}`).join('')}
    <path d="M10 34 H230" stroke="${P.cytS}" stroke-width="4"/>${T(120, 156, 'duct = secretory product to a surface', { fs: 11, c: P.gray })}
    ${T(372, 20, 'How cells release secretion', { b: 1 })}
    ${['Merocrine', 'Apocrine', 'Holocrine'].map((n, i) => { const x = 290 + i * 82; return `<rect x="${x - 22}" y="40" width="44" height="76" rx="6" fill="${P.cyt}" stroke="${P.cytS}" stroke-width="2"/>${N(x, 96, 9)}${i === 0 ? `<circle cx="${x}" cy="40" r="7" fill="${P.gold}"/><circle cx="${x - 8}" cy="60" r="5" fill="${P.gold}"/><circle cx="${x + 8}" cy="58" r="5" fill="${P.gold}"/>` : i === 1 ? `<path d="M${x - 22} 44 q22 -34 44 0" fill="#fbd38d" stroke="${P.cytS}" stroke-width="2"/>` : `<rect x="${x - 22}" y="40" width="44" height="76" rx="6" fill="#fbd38d" stroke="${P.cytS}" stroke-dasharray="5 4" stroke-width="2"/>${N(x, 80, 6, 6, '#9f7aea')}`}${T(x, 134, n, { fs: 12, b: 1 })}${T(x, 150, ['exocytosis only', 'apex pinched off', 'whole cell dies'][i], { fs: 9.5 })}${T(x, 164, ['pancreas', 'mammary lipid', 'sebaceous'][i], { fs: 9.5, c: P.gray })}`; }).join('')}
    <rect x="10" y="182" width="490" height="60" rx="10" fill="#f7f3fb"/>
    ${T(255, 204, 'Exocrine: keeps a duct to the surface (e.g. sweat, salivary glands).', { fs: 12 })}
    ${T(255, 226, 'Endocrine: loses the duct, hormones go into capillaries (thyroid, adrenal, islets).', { fs: 12 })}`),

  // ---------- connective tissue ----------
  ct: svg(480, 270, `
    <rect x="5" y="5" width="470" height="240" rx="14" fill="#fff6f9" stroke="#f3cfe0"/>
    ${[[40, 60, 130, 90], [20, 150, 210, 120], [200, 40, 300, 120], [260, 200, 460, 160], [320, 30, 460, 90]].map(([a, b, c, d]) => `<path d="M${a} ${b} Q${(a + c) / 2} ${(b + d) / 2 - 22} ${c} ${d}" stroke="#ea7aa3" stroke-width="8" fill="none" opacity=".75"/>`).join('')}
    ${[[30, 220, 160, 180], [170, 20, 240, 230], [380, 230, 470, 120]].map(([a, b, c, d]) => `<path d="M${a} ${b} Q${(a + c) / 2 + 20} ${(b + d) / 2} ${c} ${d}" stroke="#2d3748" stroke-width="2" fill="none"/>`).join('')}
    <path d="M300 220 l10 -10 l10 10 l10 -10 l10 10 l10 -10 l10 10" stroke="#718096" stroke-width="1.5" fill="none"/>
    <path d="M140 110 q40 -30 70 -6 q-30 22 -70 6z" fill="${P.cyt}" stroke="${P.cytS}"/><ellipse cx="175" cy="105" rx="14" ry="5" fill="${P.nuc}"/>${T(176, 76, 'fibroblast', { fs: 12, b: 1 })}
    <circle cx="300" cy="150" r="24" fill="#f6ad55" stroke="#c05621"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<circle cx="${290 + (i % 3) * 10}" cy="${140 + Math.floor(i / 3) * 10}" r="3" fill="#7b341e"/>`).join('')}${T(300, 192, 'mast cell', { fs: 12, b: 1 })}
    <path d="M60 110 q-20 20 6 40 q30 10 34 -16 q4 -30 -40 -24z" fill="#fefcbf" stroke="#b7791f"/>${N(78, 128, 9, 7)}<circle cx="66" cy="124" r="4" fill="#d69e2e"/>${T(60, 176, 'macrophage', { fs: 12, b: 1 })}
    <ellipse cx="400" cy="70" rx="24" ry="18" fill="#e9d8fd" stroke="${P.nuc}"/>${N(388, 70, 9)}${T(410, 104, 'plasma cell', { fs: 12, b: 1 })}
    ${T(240, 262, 'pink = collagen · black = elastic · thin grey = reticular · background = ground substance', { fs: 11, c: P.gray })}`),

  adipose: svg(480, 200, `
    ${T(120, 22, 'WHITE adipocyte (unilocular)', { b: 1 })}${T(360, 22, 'BROWN adipocyte (multilocular)', { b: 1, c: '#9c4221' })}
    <circle cx="120" cy="100" r="62" fill="#fff" stroke="${P.cytS}" stroke-width="5"/><circle cx="120" cy="100" r="56" fill="#fffbea"/>${T(120, 104, 'one big lipid droplet', { fs: 11 })}
    <path d="M66 74 q-8 26 0 52" stroke="${P.nucD}" stroke-width="9" fill="none" stroke-linecap="round"/>${T(40, 176, 'flat nucleus at the edge = "signet ring"', { fs: 11, a: 'start' })}
    <circle cx="360" cy="100" r="58" fill="#feebc8" stroke="#9c4221" stroke-width="3"/>
    ${[[-30, -30, 12], [0, -38, 10], [28, -26, 13], [-38, 4, 11], [34, 10, 12], [-22, 32, 12], [12, 36, 11], [-6, -10, 0]].filter((d) => d[2]).map(([a, b, r]) => `<circle cx="${360 + a}" cy="${100 + b}" r="${r}" fill="#fffbea" stroke="#dd6b20"/>`).join('')}
    ${N(360, 98, 12)}${[[-12, -20], [16, -8], [-22, 18], [20, 24], [2, 20]].map(([a, b]) => `<ellipse cx="${360 + a}" cy="${100 + b}" rx="5" ry="3" fill="#9c4221"/>`).join('')}
    ${T(360, 176, 'many small droplets, central round nucleus,', { fs: 11 })}${T(360, 192, 'many mitochondria with UCP-1 → heat', { fs: 11 })}`),

  cartilage: svg(480, 220, `
    <rect x="5" y="5" width="470" height="36" fill="#fde8ef"/>${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${30 + i * 52}" cy="24" rx="16" ry="3.5" fill="${P.nuc}"/>`).join('')}
    ${T(470, 56, 'perichondrium (dense CT + chondrogenic layer)', { a: 'end', fs: 11, c: P.cytS })}
    <rect x="5" y="62" width="470" height="150" rx="10" fill="#e9e3f5"/>
    ${[[70, 110, 2], [170, 150, 4], [280, 105, 2], [380, 160, 3], [110, 180, 1], [420, 95, 1]].map(([x, y, n]) => `<ellipse cx="${x}" cy="${y}" rx="${18 + n * 9}" ry="${20 + (n > 2 ? 8 : 0)}" fill="#c3b1e1" opacity=".6"/>${Array.from({ length: n }, (_, i) => `<ellipse cx="${x + (i - (n - 1) / 2) * 17}" cy="${y + (i % 2 ? 6 : -6)}" rx="8" ry="7" fill="#fff" stroke="${P.nuc}"/><circle cx="${x + (i - (n - 1) / 2) * 17}" cy="${y + (i % 2 ? 6 : -6)}" r="3.5" fill="${P.nucD}"/>`).join('')}`).join('')}
    ${L(170, 150, 220, 82)}${T(225, 80, 'isogenous group (cells from one chondrocyte)', { a: 'start', fs: 11 })}
    ${L(380, 160, 430, 200)}${T(470, 206, 'territorial matrix (darker, basophilic)', { a: 'end', fs: 11 })}
    ${T(20, 206, 'interterritorial matrix', { a: 'start', fs: 11 })}`),

  ossif: svg(530, 260, `
    <rect x="150" y="10" width="110" height="240" rx="6" fill="#fff"/>
    ${[['resting zone', 10, 36, 'small chondrocytes'], ['proliferative zone', 46, 46, 'stacks (columns) of dividing cells'], ['hypertrophic zone', 92, 42, 'cells swell, make collagen X'], ['calcified cartilage', 134, 30, 'matrix calcifies, cells die'], ['ossification zone', 164, 86, 'osteoblasts lay bone on spicules']].map(([n, y, h, d], i) => `
      <rect x="150" y="${y}" width="110" height="${h}" fill="${['#ede7f6', '#e3d7f3', '#d6c4ef', '#c6b2e0', '#fbd5e3'][i]}"/>
      ${i === 0 ? [0, 1, 2, 3, 4].map((k) => `<circle cx="${165 + k * 20}" cy="${y + 18}" r="4" fill="${P.nuc}"/>`).join('') : ''}
      ${i === 1 ? [0, 1, 2, 3].map((k) => [0, 1, 2, 3].map((j) => `<ellipse cx="${168 + k * 25}" cy="${y + 8 + j * 10}" rx="9" ry="3.5" fill="${P.nuc}"/>`).join('')).join('') : ''}
      ${i === 2 ? [0, 1, 2, 3].map((k) => `<rect x="${158 + k * 25}" y="${y + 6}" width="18" height="30" rx="5" fill="#fff" stroke="${P.nuc}"/>`).join('') : ''}
      ${i === 3 ? [0, 1, 2, 3].map((k) => `<rect x="${158 + k * 25}" y="${y + 4}" width="18" height="22" rx="5" fill="#fff" stroke="#999" stroke-dasharray="3 2"/>`).join('') : ''}
      ${i === 4 ? `${[0, 1, 2].map((k) => `<path d="M${170 + k * 33} ${y} v70" stroke="#e2557d" stroke-width="10"/>`).join('')}${[0, 1, 2].map((k) => [0, 1, 2].map((j) => `<circle cx="${177 + k * 33}" cy="${y + 12 + j * 22}" r="4" fill="${P.blue}"/>`).join('')).join('')}` : ''}
      ${T(140, y + h / 2 + 4, n, { a: 'end', fs: 12, b: 1 })}${T(270, y + h / 2 + 4, d, { a: 'start', fs: 11 })}`).join('')}
    ${T(140, 248, '↓ towards the diaphysis', { a: 'end', fs: 11, c: P.gray })}${T(270, 248, '● osteoblasts', { a: 'start', fs: 11, c: P.blue })}`),

  bonecells: svg(480, 170, `
    <rect x="0" y="80" width="480" height="90" fill="#f7c9d9"/>${T(470, 160, 'bone matrix', { a: 'end', fs: 11 })}
    ${[0, 1, 2, 3].map((i) => `<rect x="${20 + i * 34}" y="52" width="30" height="28" rx="6" fill="#c3dafe" stroke="${P.blue}"/>${N(35 + i * 34, 62, 7, 6)}`).join('')}${T(85, 40, 'osteoblasts (build)', { fs: 12, b: 1, c: P.blue })}
    <ellipse cx="230" cy="125" rx="16" ry="9" fill="#fff" stroke="${P.nuc}"/>${N(230, 125, 6, 4)}${[[-30, -18], [30, -16], [-28, 18], [32, 14]].map(([a, b]) => `<path d="M${230 + a / 3} ${125 + b / 3} L${230 + a} ${125 + b}" stroke="${P.nuc}"/>`).join('')}${T(230, 98, 'osteocyte in lacuna', { fs: 12, b: 1 })}
    <path d="M330 80 q60 -10 120 0 q-10 -50 -60 -52 q-50 2 -60 52z" fill="#fed7e2" stroke="${P.red}"/>${[0, 1, 2, 3, 4].map((i) => N(355 + i * 16, 56, 6, 5)).join('')}
    <path d="M335 80 q55 18 110 0" fill="#fff" stroke="${P.red}" stroke-dasharray="3 2"/>${T(390, 18, 'osteoclast (resorbs)', { fs: 12, b: 1, c: P.red })}${T(390, 108, 'Howship lacuna, ruffled border', { fs: 11 })}`),

  // ---------- blood ----------
  blood: svg(500, 220, `
    ${[
      ['Erythrocyte', '7.5 µm, no nucleus', `<circle cx="0" cy="0" r="22" fill="#f56565"/><circle cx="0" cy="0" r="10" fill="#fc8181"/>`],
      ['Neutrophil', '3–5 lobes', `<circle r="30" fill="#fed7e2"/><path d="M-14 -6 q6 -10 12 0 q6 10 12 0 q6 -10 10 4" stroke="${P.nucD}" stroke-width="8" fill="none" stroke-linecap="round"/>`],
      ['Eosinophil', '2 lobes, red granules', `<circle r="31" fill="#fed7e2"/>${Array.from({ length: 22 }, (_, i) => `<circle cx="${Math.cos(i * 1.7) * (8 + (i % 4) * 5)}" cy="${Math.sin(i * 1.7) * (8 + (i % 4) * 5)}" r="3.2" fill="#e53e3e"/>`).join('')}<circle cx="-11" cy="0" r="9" fill="${P.nucD}"/><circle cx="11" cy="0" r="9" fill="${P.nucD}"/>`],
      ['Basophil', 'dark granules hide nucleus', `<circle r="29" fill="#fed7e2"/><path d="M-12 -4 q12 -14 24 0 q-12 14 -24 0" fill="${P.nuc}"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${Math.cos(i * 2.1) * (6 + (i % 3) * 7)}" cy="${Math.sin(i * 2.1) * (6 + (i % 3) * 7)}" r="4" fill="#2a1250"/>`).join('')}`],
      ['Lymphocyte', 'round nucleus, thin rim', `<circle r="22" fill="#bee3f8"/><circle r="18" fill="${P.nucD}"/>`],
      ['Monocyte', 'largest, kidney nucleus', `<circle r="36" fill="#e2e8f0"/><path d="M-16 -14 q20 -8 30 6 q-10 6 -2 22 q-20 6 -28 -6 q-8 -12 0 -22z" fill="${P.nuc}"/>`],
      ['Platelets', '2–3 µm fragments', `<circle cx="-8" cy="-4" r="5" fill="#b794f4"/><circle cx="8" cy="6" r="4" fill="#b794f4"/><circle cx="6" cy="-10" r="3.5" fill="#b794f4"/>`],
    ].map(([n, d, s], i) => `<g transform="translate(${38 + i * 70} 70)">${s}</g>${T(38 + i * 70, 128, n, { fs: 11.5, b: 1 })}<foreignObject x="${4 + i * 70}" y="134" width="68" height="40"><div xmlns="http://www.w3.org/1999/xhtml" style="font:10px system-ui;text-align:center;color:#4a5568">${d}</div></foreignObject>`).join('')}
    ${T(250, 196, 'White cells 4–10 × 10⁹/L: neutrophils 50–70 % > lymphocytes 20–40 %', { fs: 11, c: P.gray })}${T(250, 212, '> monocytes 3–8 % > eosinophils 1–4 % > basophils < 1 %', { fs: 11, c: P.gray })}`),

  hemo: svg(520, 300, `
    <rect x="200" y="8" width="120" height="34" rx="17" fill="#2d2238"/>${T(260, 30, 'HSC (stem cell)', { c: '#fff', b: 1, fs: 12 })}
    ${A(240, 42, 160, 68)}${A(280, 42, 418, 68)}
    <rect x="70" y="68" width="190" height="30" rx="15" fill="#fed7e2"/>${T(165, 88, 'Myeloid progenitor (CMP)', { fs: 12, b: 1 })}
    <rect x="330" y="68" width="180" height="30" rx="15" fill="#bee3f8"/>${T(420, 88, 'Lymphoid progenitor (CLP)', { fs: 12, b: 1 })}
    ${[[52, 'Erythrocytes', 'proerythroblast → basophilic → polychromatophilic → orthochromatic erythroblast (nucleus out) → reticulocyte → RBC', 'EPO from kidney', '#fed7e2'], [154, 'Platelets', 'megakaryoblast → megakaryocyte (polyploid) → proplatelets → platelets', 'TPO from liver', '#fed7e2'], [256, 'Granulocytes', 'myeloblast → promyelocyte → myelocyte → metamyelocyte → band → neutrophil / eosinophil / basophil', 'G-CSF, GM-CSF', '#fed7e2'], [358, 'Monocytes', 'monoblast → promonocyte → monocyte → macrophage in the tissues', 'M-CSF', '#fed7e2'], [460, 'Lymphocytes', 'lymphoblast → B cell (matures in marrow), T cell (matures in thymus), NK cell', 'IL-7 and others', '#bee3f8']].map(([x, h, d, f, c], i) => `${A(i < 4 ? 165 : 420, 98, x, 116)}<rect x="${x - 48}" y="118" width="96" height="176" rx="10" fill="#fff" stroke="${i < 4 ? P.cytS : P.blue}"/><rect x="${x - 48}" y="118" width="96" height="24" rx="10" fill="${c}"/>${T(x, 135, h, { fs: 11.5, b: 1 })}<foreignObject x="${x - 44}" y="146" width="88" height="146"><div xmlns="http://www.w3.org/1999/xhtml" style="font:10.3px/1.3 system-ui;color:#2d2238">${d}<div style="color:#718096;margin-top:4px">${f}</div></div></foreignObject>`).join('')}`),

  // ---------- muscle ----------
  muscles: svg(480, 240, `
    ${T(80, 20, 'Skeletal', { b: 1 })}${T(240, 20, 'Cardiac', { b: 1 })}${T(400, 20, 'Smooth', { b: 1 })}
    <rect x="10" y="40" width="140" height="56" rx="10" fill="#f9b3c9"/>${Array.from({ length: 23 }, (_, i) => `<path d="M${16 + i * 6} 42 v52" stroke="#b2275f" stroke-width="${i % 2 ? 1 : 2.4}"/>`).join('')}${[30, 75, 120].map((x) => `<ellipse cx="${x}" cy="44" rx="10" ry="3.5" fill="${P.nucD}"/>`).join('')}
    <path d="M170 40 h56 l8 28 l-8 28 h-56z" fill="#f9b3c9"/><path d="M240 40 h70 v56 h-70 l-8 -28z" fill="#f9b3c9"/>${Array.from({ length: 22 }, (_, i) => `<path d="M${172 + i * 6} 42 v52" stroke="#b2275f" stroke-width="${i % 2 ? 1 : 2.2}"/>`).join('')}<path d="M234 40 l-6 14 l6 14 l-6 14 l6 12" stroke="#2d2238" stroke-width="3.5" fill="none"/>${N(200, 68, 9, 6)}${N(275, 68, 9, 6)}
    ${[0, 1, 2].map((i) => `<path d="M${330} ${44 + i * 18} q70 -12 140 4 q-70 14 -140 -4z" fill="#f9b3c9" stroke="#e98aac"/><ellipse cx="${400}" cy="${47 + i * 18}" rx="14" ry="2.5" fill="${P.nucD}"/>`).join('')}
    <foreignObject x="5" y="108" width="470" height="130"><div xmlns="http://www.w3.org/1999/xhtml" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;font:11.5px system-ui;color:#2d2238;text-align:center"><div>long cylinders, <b>many peripheral nuclei</b>, cross-striations, voluntary; satellite cells regenerate</div><div>branched cells, <b>1–2 central nuclei</b>, striations, <b>intercalated discs</b>; no regeneration</div><div>spindle cells, <b>1 central nucleus</b>, no striations, dense bodies; involuntary, can divide</div></div></foreignObject>`),

  triad: svg(480, 180, `
    <rect x="10" y="20" width="460" height="140" rx="10" fill="#fdf2f7"/>
    ${[0, 1].map((k) => `<rect x="${30 + k * 220}" y="40" width="200" height="100" fill="#f9b3c9" opacity=".5"/><path d="M${30 + k * 220} 40 v100" stroke="${P.ink}" stroke-width="3"/>${T(30 + k * 220, 154, 'Z', { fs: 11 })}`).join('')}
    ${[100, 180, 320, 400].map((x) => `<rect x="${x - 4}" y="34" width="8" height="112" fill="${P.blue}"/><path d="M${x - 16} 34 h7 v112 h-7z M${x + 9} 34 h7 v112 h-7z" fill="#90cdf4"/>`).join('')}
    ${L(100, 34, 120, 12)}${T(124, 14, 'triad = T tubule + 2 terminal cisternae (A–I junction)', { a: 'start', fs: 11 })}
    ${T(240, 175, 'AP runs down the T tubule → DHP receptor → RyR opens → Ca²⁺ from SR → contraction', { fs: 11, c: P.gray })}`),

  // ---------- nerve ----------
  neurontypes: svg(480, 210, `
    ${[['Multipolar', 'motor neurons, most CNS'], ['Bipolar', 'retina, olfactory, ganglia of CN VIII'], ['Pseudounipolar', 'sensory (dorsal root) ganglia']].map(([n, d], i) => {
      const x = 80 + i * 160;
      const body = `<circle cx="${x}" cy="80" r="18" fill="${P.cyt}" stroke="${P.cytS}" stroke-width="2"/><circle cx="${x}" cy="80" r="6" fill="${P.nucD}"/>`;
      const proc = i === 0 ? `<path d="M${x - 14} 70 l-26 -30 M${x + 14} 68 l24 -32 M${x - 18} 86 l-30 10 M${x} 62 v-36 M${x} 98 v50" stroke="${P.cytS}" stroke-width="3" fill="none"/>`
        : i === 1 ? `<path d="M${x} 62 v-44 M${x} 98 v50" stroke="${P.cytS}" stroke-width="3"/>`
          : `<path d="M${x} 98 v20 M${x} 118 L${x - 60} 118 M${x} 118 L${x + 60} 118" stroke="${P.cytS}" stroke-width="3"/>${T(x - 60, 136, 'periphery', { fs: 10 })}${T(x + 50, 136, 'CNS', { fs: 10 })}`;
      return `${proc}${body}${T(x, 172 + (i === 2 ? -10 : 0), n, { b: 1, fs: 12 })}<foreignObject x="${x - 70}" y="${176 + (i === 2 ? -10 : 0)}" width="140" height="40"><div xmlns="http://www.w3.org/1999/xhtml" style="font:10.5px system-ui;text-align:center;color:#4a5568">${d}</div></foreignObject>`;
    }).join('')}`),

  myelin: svg(480, 210, `
    ${T(120, 20, 'PNS: Schwann cell', { b: 1 })}${T(360, 20, 'CNS: oligodendrocyte', { b: 1 })}
    <rect x="10" y="70" width="220" height="14" fill="#fbd38d"/>
    ${[20, 125].map((x) => `<rect x="${x}" y="56" width="95" height="42" rx="21" fill="#e2e8f0" stroke="${P.gray}"/>${N(x + 48, 52, 10, 4)}`).join('')}${L(120, 56, 120, 40)}${T(130, 42, 'node of Ranvier', { a: 'start', fs: 11 })}
    ${T(120, 126, '1 Schwann cell myelinates', { fs: 11.5 })}${T(120, 142, '1 internode of 1 axon', { fs: 11.5 })}
    <circle cx="360" cy="120" r="16" fill="${P.cyt}" stroke="${P.cytS}"/>${N(360, 120, 6)}
    ${[[285, 62], [360, 45], [435, 66]].map(([x, y], i) => `<rect x="${x - 30}" y="${y - 16}" width="60" height="22" fill="#fbd38d" opacity=".9"/><rect x="${x - 26}" y="${y - 20}" width="52" height="30" rx="14" fill="#e2e8f0" stroke="${P.gray}" opacity=".85"/><path d="M360 ${105} L${x} ${y + 10}" stroke="${P.gray}" stroke-width="2"/>`).join('')}
    ${T(360, 160, '1 oligodendrocyte myelinates', { fs: 11.5 })}${T(360, 176, 'segments of many axons', { fs: 11.5 })}
    ${T(240, 202, 'Myelin = many layers of glial membrane → saltatory conduction from node to node', { fs: 11, c: P.gray })}`),

  nmj: svg(480, 220, `
    <path d="M200 10 v40 q0 10 -20 20 q-40 20 -40 50 h160 q0 -30 -40 -50 q-20 -10 -20 -20 v-40z" fill="#fefcbf" stroke="${P.gold}" stroke-width="2"/>
    ${T(215, 26, 'motor axon terminal', { a: 'start', fs: 12, b: 1 })}
    ${[160, 180, 200, 220, 240, 260, 175, 195, 225, 245].map((x, i) => `<circle cx="${x}" cy="${i < 6 ? 100 : 88}" r="5" fill="#fff" stroke="${P.blue}" stroke-width="2"/>`).join('')}
    <ellipse cx="270" cy="80" rx="10" ry="6" fill="#f6ad55"/>${T(300, 70, 'mitochondria', { a: 'start', fs: 11 })}${T(300, 98, 'synaptic vesicles (ACh)', { a: 'start', fs: 11, c: P.blue })}
    <path d="M60 140 h360 v70 h-360z" fill="#f9b3c9"/>
    <path d="M140 132 h200" stroke="${P.gray}" stroke-dasharray="4 3"/>${T(132, 128, 'synaptic cleft + basal lamina (AChE)', { a: 'end', fs: 11 })}
    <path d="M140 140 q10 22 20 0 q10 22 20 0 q10 22 20 0 q10 22 20 0 q10 22 20 0 q10 22 20 0 q10 22 20 0 q10 22 20 0 q10 22 20 0 q10 22 20 0" fill="#fff" stroke="${P.cytS}" stroke-width="2"/>
    ${T(240, 186, 'junctional folds with nicotinic ACh receptors', { fs: 11.5, b: 1 })}${T(240, 204, 'muscle fibre (sarcolemma)', { fs: 11 })}`),

  receptors: svg(480, 190, `
    ${[['Free nerve endings', 'pain, temperature', `<path d="M0 60 v-30 M0 30 l-14 -20 M0 30 l14 -22 M0 40 l-18 -8" stroke="${P.gold}" stroke-width="3" fill="none"/>`], ['Meissner corpuscle', 'light touch – dermal papillae', `<ellipse cx="0" cy="20" rx="14" ry="26" fill="#feebc8" stroke="${P.gold}"/>${[0, 1, 2, 3].map((i) => `<path d="M-12 ${4 + i * 10} h24" stroke="${P.nuc}" stroke-width="2"/>`).join('')}<path d="M0 46 v20" stroke="${P.gold}" stroke-width="3"/>`], ['Pacinian corpuscle', 'deep pressure, vibration', `${[30, 24, 18, 12].map((r) => `<ellipse cx="0" cy="20" rx="${r * 0.7}" ry="${r}" fill="none" stroke="${P.gold}"/>`).join('')}<path d="M0 6 v64" stroke="${P.nuc}" stroke-width="3"/>`], ['Muscle spindle', 'muscle stretch (intrafusal fibres)', `<path d="M-30 20 q30 -20 60 0 q-30 20 -60 0z" fill="#fed7e2" stroke="${P.cytS}"/><path d="M-8 12 q-3 8 0 16 M0 11 q-3 9 0 18 M8 12 q-3 8 0 16" stroke="${P.gold}" stroke-width="2.5" fill="none"/><path d="M0 30 v36" stroke="${P.gold}" stroke-width="3"/>`]].map(([n, d, s], i) => `<g transform="translate(${60 + i * 120} 30)">${s}</g>${T(60 + i * 120, 128, n, { fs: 11.5, b: 1 })}<foreignObject x="${i * 120}" y="134" width="120" height="50"><div xmlns="http://www.w3.org/1999/xhtml" style="font:10.5px system-ui;text-align:center;color:#4a5568">${d}</div></foreignObject>`).join('')}`),
};
