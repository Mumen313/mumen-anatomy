// Little Doctors – all pictures as SVG, drawn for this game (own work). Figure space: 400 × 790, seen from the front: the child's right side is on the left.
(function () {
  const A = {};
  const INK = '#23415a';
  const mir = (s) => `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;
  const both = (s) => s + mir(s);
  A.face = (x, y, s = 1, mood = 'happy') => `<g transform="translate(${x} ${y}) scale(${s})" class="fc"><g class="blink"><circle cx="-7" cy="0" r="2.9" fill="#23303c"/><circle cx="7" cy="0" r="2.9" fill="#23303c"/><circle cx="-6" cy="-1" r="1" fill="#fff"/><circle cx="8" cy="-1" r="1" fill="#fff"/></g><path d="${mood === 'sad' ? 'M-4 8Q0 4 4 8' : 'M-4.500 4.500Q0 10 4.500 4.500'}" fill="none" stroke="#23303c" stroke-width="2" stroke-linecap="round"/><circle cx="-12" cy="5" r="2.600" fill="#ff7d8a" opacity=".55"/><circle cx="12" cy="5" r="2.600" fill="#ff7d8a" opacity=".55"/></g>`;

  // ---- child from outside ----
  const LOOKS = [
    { skin: '#f3c39c', edge: '#d99b70', hair: '#5b3a24', style: 'short', shirt: '#3d9be0', eye: '#4a2f1c' },
    { skin: '#c98d5f', edge: '#a06a41', hair: '#2b1b14', style: 'curls', shirt: '#f2b90c', eye: '#2b1b14' },
    { skin: '#ecb58b', edge: '#cb8f63', hair: '#2f8f83', style: 'hijab', shirt: '#2f8f83', eye: '#4a2f1c' },
    { skin: '#8a5a3b', edge: '#693f26', hair: '#1e1512', style: 'short', shirt: '#e8604f', eye: '#1e1512' },
    { skin: '#f8d3b4', edge: '#e0a983', hair: '#d9902f', style: 'tails', shirt: '#8b6fd0', eye: '#3a6a8a' },
    { skin: '#f0c09a', edge: '#d1966c', hair: '#33231a', style: 'bob', shirt: '#4cae6a', eye: '#33231a' },
  ];
  A.LOOKS = LOOKS;
  const TORSO = 'M140 204Q200 190 260 204Q284 210 281 246L273 350Q270 402 281 452Q284 486 250 488L150 488Q116 486 119 452Q130 402 127 350L119 246Q116 210 140 204Z';
  const ARM = 'M138 226L92 326L62 430', LEG = 'M161 474L157 594L153 716';
  const shape = (c, x) => `<g fill="${c}" stroke="${c}" stroke-linejoin="round" stroke-linecap="round">
    <path d="M200 160V210" stroke-width="${44 + x}"/>${both(`<path d="${ARM}" fill="none" stroke-width="${40 + x}"/><ellipse cx="54" cy="452" rx="19" ry="23" transform="rotate(14 54 452)" stroke-width="${x}"/><path d="M40 444L25 460" stroke-width="${13 + x}"/><path d="M45 468L43 485M55 471L56 489M65 467L69 483" stroke-width="${11 + x}"/><path d="${LEG}" fill="none" stroke-width="${58 + x}"/><path d="M152 742L138 752" stroke-width="${36 + x}"/>`)}
    <path d="${TORSO}" stroke-width="${x}"/></g>`;
  const headBase = (L, x) => `<g fill="${x ? L.edge : L.skin}" stroke="${L.edge}" stroke-width="${x}">${both(`<ellipse cx="125" cy="112" rx="15" ry="20"/>`)}<path d="M200 22C254 22 276 62 273 104C270 148 238 180 200 180C162 180 130 148 127 104C124 62 146 22 200 22Z"/></g>`;
  const HAIR = {
    short: (c) => `<path d="M128 92C118 36 156 6 204 8C258 8 286 42 272 92C262 74 250 62 236 56C204 72 160 66 146 62C136 70 131 80 128 92Z" fill="${c}"/>`,
    curls: (c) => `<g fill="${c}">${[[134, 74], [140, 48], [160, 28], [184, 16], [210, 14], [236, 22], [256, 42], [266, 70], [176, 40], [206, 36], [234, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="19"/>`).join('')}</g>`,
    tails: (c) => `${both(`<path d="M128 74C88 62 76 96 86 138C100 128 124 116 130 96Z" fill="${c}"/><circle cx="125" cy="78" r="8" fill="#e8604f"/>`)}<path d="M128 90C122 36 158 8 200 8C242 8 278 36 272 90C256 62 230 52 200 50C170 52 144 62 128 90Z" fill="${c}"/>`,
    bob: (c) => `<path d="M124 150C104 60 136 8 200 8C264 8 296 60 276 150C262 150 264 110 258 78C226 76 160 76 142 78C136 110 138 150 124 150Z" fill="${c}"/>`,
    hijab: () => '',
  };
  A.head = (L, mood = 'happy') => {
    const mouth = mood === 'happy' ? '<path d="M176 138Q200 168 224 138Q200 146 176 138Z" fill="#a8323e" stroke="#7c2230" stroke-width="2.500" stroke-linejoin="round"/><path d="M182 141Q200 147 218 141L215 147Q200 151 185 147Z" fill="#fff"/>' : mood === 'sad' ? '<path d="M182 154Q200 138 218 154" fill="none" stroke="#7c2230" stroke-width="5" stroke-linecap="round"/>' : '<path d="M180 144Q200 160 220 144" fill="none" stroke="#7c2230" stroke-width="5" stroke-linecap="round"/>';
    const brow = mood === 'sad' ? both('<path d="M160 80L182 72" stroke-width="5" stroke-linecap="round"/>') : both('<path d="M158 76Q170 68 182 74" fill="none" stroke-width="5" stroke-linecap="round"/>');
    const hij = L.style === 'hijab';
    const inner = `${headBase(L, 7)}${headBase(L, 0)}${both(`<g class="blink"><ellipse cx="171" cy="101" rx="12" ry="14" fill="#fff"/><circle cx="173" cy="103" r="8" fill="${L.eye}"/><circle cx="176" cy="100" r="2.800" fill="#fff"/></g><circle cx="152" cy="130" r="10" fill="#ff7d6b" opacity=".3"/>`)}<g stroke="${hij ? '#4a2f1c' : L.hair}">${brow}</g><path d="M195 114Q190 128 200 129Q210 128 206 116" fill="none" stroke="${L.edge}" stroke-width="5" stroke-linecap="round"/>${mouth}`;
    if (hij) return `<path d="M200 4C270 4 294 56 290 112C288 158 276 196 262 220L138 220C124 196 112 158 110 112C106 56 130 4 200 4Z" fill="${L.hair}"/><g>${inner.replace(/<ellipse cx="125"[^>]*>/g, '')}</g><path fill-rule="evenodd" d="M200 4C270 4 294 56 290 112C288 158 276 196 262 220L138 220C124 196 112 158 110 112C106 56 130 4 200 4ZM200 44C158 44 140 72 141 106C142 146 168 172 200 172C232 172 258 146 259 106C260 72 242 44 200 44Z" fill="${L.hair}"/><path d="M141 190Q200 224 259 190" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5"/>`;
    return inner + HAIR[L.style](L.hair);
  };
  A.child = (look = 0) => { const L = LOOKS[look]; return `${shape(L.edge, 7)}${shape(L.skin, 0)}<path d="M121 440Q200 454 279 440L284 480L270 560Q244 568 214 560L200 500L186 560Q156 568 130 560L116 480Z" fill="#3d9be0" stroke="#2777b4" stroke-width="3.500" stroke-linejoin="round"/>
    ${both(`<path d="M146 594Q158 604 170 594" fill="none" stroke="${L.edge}" stroke-width="4" stroke-linecap="round"/><circle cx="168" cy="268" r="4" fill="${L.edge}"/>`)}${both(`<path d="M128 756L131 749M139 762L141 754M150 764L150 756" stroke="${L.edge}" stroke-width="3" stroke-linecap="round"/>`)}<path d="M193 408Q200 402 207 408Q205 418 200 418Q195 418 193 408Z" fill="${L.edge}"/>${A.head(L)}`; };
  A.portrait = (look, mood) => { const L = LOOKS[look]; return `<path d="M96 300Q92 224 142 208Q200 196 258 208Q308 224 304 300Z" fill="${L.shirt}"/><path d="M176 160H224V206Q200 226 176 206Z" fill="${L.style === 'hijab' ? L.hair : L.skin}"/>${A.head(L, mood)}`; };
  A.ghost = (fill = '#cfe6f2', edge = '#9cc7dd') => `${shape(edge, 6)}${shape(fill, 0)}<g fill="${fill}" stroke="${edge}" stroke-width="3">${both('<ellipse cx="125" cy="112" rx="14" ry="19"/>')}<path d="M200 22C254 22 276 62 273 104C270 148 238 180 200 180C162 180 130 148 127 104C124 62 146 22 200 22Z"/></g>`;

  // ---- bones ----
  const B1 = '#fff8e6', B2 = '#b9a37c';
  const bone = (x1, y1, x2, y2, w, k = 1.05) => {
    const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * w * .62, ny = Math.cos(a) * w * .62, r = w * k * .78;
    const g = (c, e) => `<g stroke="${c}" fill="${c}"><path d="M${x1} ${y1}L${x2} ${y2}" stroke-width="${w + e}"/>${[[x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny]].map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r + e / 2).toFixed(1)}" stroke="none"/>`).join('')}</g>`;
    return g(B2, 5) + g(B1, 0);
  };
  const rib = (i) => { const y = 226 + i * 15, w = 42 + Math.min(i, 5) * 6; return i < 6 ? `M196 ${y}C${196 - w * .7} ${y - 16} ${196 - w * 1.25} ${y + 10} ${200 - w * .9} ${y + 20}Q${200 - w * .5} ${y + 28} 192 ${Math.min(y + 14, 302)}` : `M196 ${y}C${196 - w * .7} ${y - 12} ${196 - w * 1.15} ${y + 8} ${200 - w * .85} ${y + 20}`; };
  const RIBS = both([0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="${rib(i)}"/>`).join(''));
  const BONES = {
    columna: () => `<g fill="${B1}" stroke="${B2}" stroke-width="2.500">${Array.from({ length: 16 }, (_, i) => { const y = 172 + i * 14.600, w = 18 + i * .9; return `<path d="M${200 - w / 2 - 7} ${y + 5}H${200 + w / 2 + 7}" stroke-width="5" stroke-linecap="round"/><rect x="${200 - w / 2}" y="${y}" width="${w}" height="11.500" rx="4"/>`; }).join('')}</g>`,
    costae: () => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${B2}" stroke-width="11.500">${RIBS}</g><g stroke="${B1}" stroke-width="7">${RIBS}</g></g>`,
    sternum: () => `<path d="M186 214Q200 208 214 214L209 232L207 292L203 306Q200 312 197 306L193 292L191 232Z" fill="${B1}" stroke="${B2}" stroke-width="3" stroke-linejoin="round"/><path d="M191 232H209" stroke="${B2}" stroke-width="2"/>`,
    clavicula: () => `<g fill="none" stroke-linecap="round"><path d="M188 217Q166 222 154 212Q142 204 132 212" stroke="${B2}" stroke-width="13"/><path d="M188 217Q166 222 154 212Q142 204 132 212" stroke="${B1}" stroke-width="8"/></g>`,
    humerus: () => bone(131, 232, 96, 322, 12),
    radius: () => bone(84, 340, 55, 422, 7.500),
    ulna: () => bone(101, 336, 73, 426, 7.500),
    pelvis: () => `<g fill="${B1}" stroke="${B2}" stroke-width="3" stroke-linejoin="round">${both('<path fill-rule="evenodd" d="M190 414C170 392 136 392 130 414C127 434 146 448 154 458C156 480 172 492 184 486C192 480 194 474 198 470L198 456C186 456 178 446 184 434ZM170 464A7 8 0 1 0 184 464A7 8 0 1 0 170 464Z"/>')}<path d="M184 406H216L208 444Q200 456 192 444Z"/><path d="M194 420H206M195 430H205" stroke-width="2"/></g>`,
    femur: () => [[B2, 5], [B1, 0]].map(([c, e]) => `<g fill="${c}" stroke="${c}" stroke-linecap="round"><path d="M148 484L157 578" stroke-width="${14 + e}"/><path d="M150 486L165 472" stroke-width="${11 + e}"/><g stroke-width="${e}"><circle cx="147" cy="480" r="8"/><circle cx="167" cy="469" r="10"/><circle cx="150" cy="580" r="10"/><circle cx="165" cy="579" r="10"/></g></g>`).join(''),
    patella: () => `<path d="M157 584Q171 584 170 596Q168 610 157 614Q146 610 144 596Q143 584 157 584Z" fill="${B1}" stroke="${B2}" stroke-width="3"/>`,
    tibia: () => bone(163, 622, 160, 720, 12),
    fibula: () => bone(142, 632, 141, 722, 5.500),
    mandibula: () => `<path d="M146 122Q150 118 155 122L161 146Q178 158 200 158Q222 158 239 146L245 122Q250 118 254 122L250 152Q232 182 200 182Q168 182 150 152Z" fill="${B1}" stroke="${B2}" stroke-width="3" stroke-linejoin="round"/><path d="M172 155V163M182 157V166M192 158V167M202 158V167M212 157V166M222 155V164" stroke="${B2}" stroke-width="2"/>`,
    cranium: () => `<path d="M200 20C252 20 272 56 268 92C266 110 256 116 250 122L236 130L232 146Q200 154 168 146L164 130L150 122C144 116 134 110 132 92C128 56 148 20 200 20Z" fill="${B1}" stroke="${B2}" stroke-width="3.500" stroke-linejoin="round"/>${both('<path d="M156 96Q160 80 176 84Q190 88 188 102Q184 116 170 115Q154 112 156 96Z" fill="#33506b"/>')}<path d="M200 110L192 126Q200 131 208 126Z" fill="#33506b"/><path d="M176 138V148M186 140V150M196 141V151M206 141V151M216 140V150M226 138V147" stroke="${B2}" stroke-width="2"/><g class="peek"><circle cx="173" cy="100" r="4" fill="#fff"/><circle cx="227" cy="100" r="4" fill="#fff"/></g>`,
  };
  const PAIR = { clavicula: 1, humerus: 1, radius: 1, ulna: 1, femur: 1, patella: 1, tibia: 1, fibula: 1 };
  A.PAIR = PAIR;
  A.BONEORDER = ['columna', 'costae', 'sternum', 'clavicula', 'pelvis', 'humerus', 'ulna', 'radius', 'femur', 'tibia', 'fibula', 'patella', 'mandibula', 'cranium'];
  A.extras = () => both(`<g fill="none" stroke-linecap="round"><g stroke="${B2}" stroke-width="7.500"><path d="M70 445L74 477M62 447L62 483M55 445L50 479M49 440L30 458M146 738L124 754M152 740L136 760M158 740L150 760"/></g><g stroke="${B1}" stroke-width="4.500"><path d="M70 445L74 477M62 447L62 483M55 445L50 479M49 440L30 458M146 738L124 754M152 740L136 760M158 740L150 760"/></g></g>`);

  // ---- organs ----
  const SI = 'M168 418H232Q242 418 242 425Q242 432 232 432H170Q160 432 160 439Q160 446 170 446H228';
  const COLON = 'M147 448V408Q147 396 160 396Q200 404 240 394Q255 392 255 406V440Q254 456 236 456Q216 454 206 464';
  const ORG = {
    encephalon: () => `<path d="M194 118H206L209 158Q200 164 191 158Z" fill="#f0a7b8" stroke="#c9647f" stroke-width="2.500"/><path d="M200 34C214 26 232 30 238 42C254 46 260 62 254 76C258 92 246 106 232 106C222 118 206 116 200 110C194 116 178 118 168 106C154 106 142 92 146 76C140 62 146 46 162 42C168 30 186 26 200 34Z" fill="#f7b6c6" stroke="#c9647f" stroke-width="3.500"/><g fill="none" stroke="#dd86a0" stroke-width="3" stroke-linecap="round"><path d="M200 36V68M164 54Q174 50 178 60M154 78Q164 70 172 78M236 54Q226 50 222 60M246 78Q236 70 228 78M180 42Q186 48 184 56M220 42Q214 48 216 56"/></g>`,
    trachea: () => `<path d="M197 166V232M197 230L176 252M197 230L222 250" fill="none" stroke="#3f93ab" stroke-width="15" stroke-linecap="round"/><path d="M197 166V232M197 230L176 252M197 230L222 250" fill="none" stroke="#a9dcea" stroke-width="10" stroke-linecap="round"/><path d="M192 174H202M192 184H202M192 194H202M192 204H202M192 214H202M192 224H202" stroke="#3f93ab" stroke-width="2.500" stroke-linecap="round"/>`,
    oesophagus: () => `<path d="M212 158C214 210 206 250 214 306" fill="none" stroke="#b9566a" stroke-width="13" stroke-linecap="round"/><path d="M212 158C214 210 206 250 214 306" fill="none" stroke="#f0939f" stroke-width="8" stroke-linecap="round"/>`,
    pulmones: () => `<g fill="#f5a3ad" stroke="#c65f72" stroke-width="3" stroke-linejoin="round"><path d="M186 214C164 200 138 232 133 272C130 294 140 298 160 290C180 284 190 282 189 262Z"/><path d="M214 214C236 200 262 232 267 272C270 294 260 298 246 292C240 288 240 272 228 264C215 256 212 240 214 214Z"/><path d="M141 250Q164 246 188 262M150 254Q160 274 152 292M234 222Q240 250 266 278" fill="none" stroke-width="2.200"/></g>`,
    cor: () => `<path d="M207 244C204 222 226 220 226 238" fill="none" stroke="#b3261e" stroke-width="13" stroke-linecap="round"/><path d="M207 244C204 222 226 220 226 238" fill="none" stroke="#f0665c" stroke-width="8" stroke-linecap="round"/><path d="M191 226V252" stroke="#2f5f96" stroke-width="12" stroke-linecap="round"/><path d="M191 226V252" stroke="#6aa5dc" stroke-width="7" stroke-linecap="round"/><path d="M184 258C180 240 202 234 210 246C222 234 246 244 244 262C243 280 236 292 229 297C208 294 188 278 184 258Z" fill="#e5483d" stroke="#a3201a" stroke-width="3.500" stroke-linejoin="round"/>`,
    splen: () => `<path d="M262 300Q276 304 277 322Q276 340 266 344Q256 336 258 320Z" fill="#8f5fa8" stroke="#64397c" stroke-width="3"/>`,
    gaster: () => `<path d="M212 304C218 300 224 304 226 311C240 298 262 306 261 328C258 352 234 364 212 358C200 354 202 342 212 342C224 342 228 332 222 320Z" fill="#f4a46b" stroke="#c06c33" stroke-width="3.500" stroke-linejoin="round"/>`,
    hepar: () => `<ellipse cx="176" cy="352" rx="7" ry="10" fill="#6fae4e" stroke="#47762e" stroke-width="2.500"/><path d="M129 318C130 300 160 300 188 303C212 305 228 308 230 316C222 326 206 328 192 338C172 354 144 362 135 348C129 338 128 328 129 318Z" fill="#a8503a" stroke="#74301f" stroke-width="3.500" stroke-linejoin="round"/>`,
    renes: () => `<path d="M168 384Q186 420 194 456M234 378Q216 420 206 456" fill="none" stroke="#e0b94a" stroke-width="4"/><g fill="#b5443c" stroke="#7d2721" stroke-width="3"><path d="M158 356C140 352 136 394 156 396C172 396 168 382 164 376C172 370 172 358 158 356Z"/><path d="M244 350C262 346 266 388 246 390C230 390 234 376 238 370C230 364 230 352 244 350Z"/></g>`,
    tenue: () => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${SI}" stroke="#c8697b" stroke-width="15"/><path d="${SI}" stroke="#f7b3bd" stroke-width="10"/></g>`,
    crassum: () => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M147 450Q140 462 146 468" stroke="#8c4f6b" stroke-width="7"/><path d="${COLON}" stroke="#8c4f6b" stroke-width="20"/><path d="${COLON}" stroke="#d98fa8" stroke-width="14"/><path d="${COLON}" stroke="#8c4f6b" stroke-width="14" stroke-dasharray="1.800 12.500" stroke-linecap="butt"/></g>`,
    vesica: () => `<path d="M184 462Q200 454 216 462Q220 480 200 488Q180 480 184 462Z" fill="#ffe07a" stroke="#c99a1c" stroke-width="3.500" stroke-linejoin="round"/>`,
    rectum: () => `<g fill="none" stroke-linecap="round"><path d="M206 458Q194 468 200 486" stroke="#8c4f6b" stroke-width="18"/><path d="M206 458Q194 468 200 486" stroke="#c77795" stroke-width="12"/></g>`,
  };
  A.ORGANORDER = ['encephalon', 'rectum', 'renes', 'splen', 'oesophagus', 'trachea', 'pulmones', 'cor', 'gaster', 'hepar', 'crassum', 'tenue', 'vesica'];
  // where the little face sits (x, y, size) on organs; icons use the same
  const FACE = { encephalon: [200, 80, 1.5], pulmones: [160, 266, .8], cor: [214, 264, 1.15], gaster: [242, 328, .85], hepar: [164, 326, 1.1], splen: [267, 320, .42], tenue: [200, 430, .7], vesica: [200, 469, .7] };
  const FACE2 = { pulmones: [248, 262, .62], renes: [248, 369, .6] };
  A.organ = (id, face = true, mood) => `${ORG[id]()}${face && FACE[id] ? A.face(...FACE[id], mood) : ''}${face && id === 'renes' ? A.face(153, 375, .6, mood) : ''}${face && FACE2[id] ? A.face(...FACE2[id], mood) : ''}`;
  A.bone = (id, one = false) => (PAIR[id] && !one ? both(BONES[id]()) : BONES[id]());
  A.isBone = (id) => !!BONES[id];

  // ---- outside: tap zones (also used as highlight) ----
  const OUT = {
    caput: '<path d="M200 6C262 6 284 62 273 108C268 150 238 180 200 180C162 180 130 150 127 108C116 62 138 6 200 6Z"/>',
    collum: '<rect x="174" y="176" width="52" height="28" rx="12"/>',
    auris: both('<ellipse cx="122" cy="112" rx="21" ry="26"/>'),
    oculus: both('<circle cx="171" cy="102" r="19"/>'),
    nasus: '<circle cx="200" cy="124" r="13"/>',
    cavitas: '<ellipse cx="200" cy="148" rx="32" ry="14"/>',
    umbilicus: '<circle cx="200" cy="410" r="19"/>',
    manus: both('<ellipse cx="57" cy="462" rx="34" ry="36"/>'),
    genu: both('<circle cx="157" cy="594" r="33"/>'),
    pes: both('<ellipse cx="144" cy="748" rx="36" ry="25"/>'),
  };
  A.out = (id) => OUT[id];
  A.OUTORDER = Object.keys(OUT);

  // centre (one side) for travelling, snapping and hints
  A.AT = { caput: [200, 60], oculus: [171, 102], auris: [122, 112], nasus: [200, 124], cavitas: [200, 148], collum: [200, 190], umbilicus: [200, 410], manus: [57, 462], genu: [157, 594], pes: [144, 748],
    cranium: [200, 84], mandibula: [200, 152], clavicula: [160, 212], sternum: [200, 260], costae: [200, 270], columna: [200, 290], humerus: [113, 277], radius: [69, 381], ulna: [87, 381], pelvis: [200, 440], femur: [154, 528], patella: [157, 598], tibia: [161, 671], fibula: [141, 677],
    encephalon: [200, 74], trachea: [197, 204], oesophagus: [211, 235], pulmones: [158, 260], cor: [214, 268], hepar: [172, 326], gaster: [238, 332], splen: [267, 322], renes: [153, 376], tenue: [200, 432], crassum: [148, 424], vesica: [200, 472], rectum: [200, 472] };

  const CROP = { caput: [106, 0, 188], oculus: [140, 72, 62], auris: [92, 82, 64], nasus: [172, 96, 56], cavitas: [162, 114, 76], collum: [140, 140, 120], umbilicus: [160, 370, 80], manus: [10, 410, 100], genu: [104, 540, 108], pes: [92, 690, 104] };
  const BOX = /*BOX*/{columna: [177, 172, 46, 231], costae: [125, 221, 149, 115], sternum: [186, 211, 28, 98], clavicula: [132, 208, 56, 11], pelvis: [130, 398, 141, 90], humerus: [77, 217, 73, 120], ulna: [60, 326, 54, 110], radius: [42, 330, 55, 102], femur: [127, 460, 52, 133], tibia: [140, 610, 42, 123], fibula: [131, 625, 22, 104], patella: [144, 584, 26, 30], mandibula: [146, 120, 108, 62], cranium: [132, 20, 137, 131], encephalon: [144, 30, 113, 131], rectum: [198, 458, 8, 28], renes: [143, 350, 117, 106], splen: [258, 300, 19, 44], oesophagus: [210, 158, 4, 148], trachea: [176, 166, 46, 86], pulmones: [132, 211, 135, 84], cor: [184, 226, 61, 71], gaster: [204, 302, 57, 57], hepar: [129, 302, 101, 60], crassum: [143, 394, 112, 74], tenue: [160, 418, 82, 28], vesica: [183, 458, 33, 30]}/*END*/;
  BOX.renes = [138, 346, 128, 54];   // kidneys without the long ureters
  A.BOX = BOX;
  A.icon = (id, cls = '') => {
    if (CROP[id]) { const [x, y, s] = CROP[id]; return `<svg class="ic ${cls}" viewBox="${x} ${y} ${s} ${s}" aria-hidden="true">${A.child(0)}</svg>`; }
    const b = BOX[id] || [0, 0, 400, 790], s = Math.max(b[2], b[3]) * 1.1 + 12;
    return `<svg class="ic ${cls}" viewBox="${(b[0] + b[2] / 2 - s / 2).toFixed(1)} ${(b[1] + b[3] / 2 - s / 2).toFixed(1)} ${s.toFixed(1)} ${s.toFixed(1)}" aria-hidden="true">${BONES[id] ? A.bone(id, true) : A.organ(id)}</svg>`;
  };

  // ---- Doctor Luna, the owl ----
  A.luna = (cls = '') => `<svg class="luna ${cls}" viewBox="0 0 200 220" aria-hidden="true"><path d="M46 50L38 14L74 34ZM154 50L162 14L126 34Z" fill="#7a5638"/><path d="M100 24C150 24 168 64 166 116C166 172 146 204 100 204C54 204 34 172 34 116C32 64 50 24 100 24Z" fill="#9a7150"/><path d="M36 126C30 176 54 206 100 206C146 206 170 176 164 126L128 150L100 196L72 150Z" fill="#fff" stroke="#cfdbe4" stroke-width="3"/><path d="M72 150L100 196L128 150Q100 132 72 150Z" fill="#f3d9b8"/><g class="blink"><circle cx="72" cy="88" r="30" fill="#fff"/><circle cx="128" cy="88" r="30" fill="#fff"/><circle cx="76" cy="90" r="15" fill="#23303c"/><circle cx="124" cy="90" r="15" fill="#23303c"/><circle cx="81" cy="84" r="5" fill="#fff"/><circle cx="129" cy="84" r="5" fill="#fff"/></g><path d="M100 98L89 108Q100 128 111 108Z" fill="#f2a91c"/><circle cx="100" cy="36" r="17" fill="#e5edf3" stroke="#9fb3c3" stroke-width="4"/><circle cx="100" cy="36" r="6" fill="#9fb3c3"/><path d="M62 146C58 184 88 190 90 172M138 146C142 170 130 176 124 180" fill="none" stroke="#2b8c9b" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="172" r="8" fill="#e5edf3" stroke="#2b8c9b" stroke-width="4"/><g fill="#f2a91c"><ellipse cx="80" cy="208" rx="14" ry="7"/><ellipse cx="120" cy="208" rx="14" ry="7"/></g></svg>`;
  globalThis.KIDS_ART = A;
})();
