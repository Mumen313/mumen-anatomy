// Real photos and medical figures for the step-by-step pictures (all free licences that allow commercial use; credit is shown under every picture).
// Files: assets/embryology/<key>.webp. big = file name on Wikimedia Commons: the build fetches a sharper 960 px copy of photos (falls back to the local file).
const UTH = ['Ed Uthman', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'], NIN = ['NinaSes', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  LUD = ['David Ludwig (Blechschmidt collection, University of Göttingen)', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'], OST = ['OpenStax College, Anatomy & Physiology', 'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'],
  O4 = ['OpenStax, Anatomy & Physiology', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'];
const GER = 'Modellgruppe menschlicher Embryos ';
export const FILES = {
  mii: { w: 700, h: 514, c: 'Metaphase meiosis II.png', big: 960, by: ['Olga Maliuta', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'] },
  graaf: { w: 504, h: 697, c: 'Graafian Follicle, Human Ovary (3595817584).jpg', big: 960, by: UTH },
  cumulus: { w: 700, h: 468, c: 'Graafian Follicle Cumulus Oophorus in Human Ovary (6032619828).jpg', big: 960, by: UTH },
  d1: { w: 412, h: 410, c: 'Эмбрион человека первые сутки развития.png', by: NIN }, d2: { w: 447, h: 428, c: 'Эмбрион человека 2-е сутки развития.jpg', by: NIN },
  d3: { w: 503, h: 444, c: 'Эмбрион человека 3-и сутки развития (8сell).png', by: NIN }, d4: { w: 530, h: 422, c: 'Эмбрион человека на 4-е сутки развития.jpg', by: NIN },
  d5: { w: 548, h: 478, c: 'Бластоциста человека 5-е сутки развития.jpg', by: NIN },
  w2model: { w: 426, h: 700, c: 'Modell eines implantierten menschlichen Eies in der 2. Entwicklungswoche.jpg', big: 960, by: LUD },
  w3model: { w: 643, h: 700, c: 'Modell eines implantierten menschlichen Eies am Anfang der 3. Entwicklungswoche.jpg', big: 960, by: LUD },
  trilam: { w: 700, h: 497, c: 'Primitive Trilaminar Human Embryo in Tubal Pregnancy (40X) (3944578509).jpg', big: 1280, by: UTH },
  notoch: { w: 700, h: 371, c: 'Development of the notochord in a stage 8 (17–19 days) human embryo.png', big: 1280, by: ['de Bree, de Bakker, Oostra (2018)', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'] },
  m34: { w: 419, h: 700, c: GER + 'am Ende der 4. Entwicklungswoche (Embryo Blechschmidt; Länge des Embryo 3,4 mm).jpg', big: 960, by: LUD },
  m10: { w: 565, h: 697, c: GER + 'in der Mitte des 2. Entwicklungsmonats (Embryo Blechschmidt; Länge des Embryo 10 mm).jpg', big: 960, by: LUD },
  e7: { w: 470, h: 700, c: '9-Week Human Embryo from Ectopic Pregnancy.jpg', big: 960, by: UTH },
  e8: { w: 501, h: 598, c: 'Embryo 7 weeks after conception.jpg', big: 960, by: ['A. Zachwieja, J. Walczewski (Life Issues Institute)', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'] },
  yolk: { w: 700, h: 528, c: 'Tubal Pregnancy with Yolk Sac Inside Chorionic Cavity (14961233838).jpg', big: 960, by: UTH },
  villi9: { w: 700, h: 521, c: 'Histopathology of chorionic villi at gestational age of 9 weeks.jpg', big: 960, by: ['Mikael Häggström', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'] },
  villus: { w: 700, h: 685, c: 'Histology of chorionic villus at term, annotated.jpg', big: 960, by: ['Mikael Häggström', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'] },
  cord: { w: 700, h: 354, c: 'Cross section of the umbilical cord.jpg', big: 960, by: ['Johnlancer123', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'] },
  kary: { w: 700, h: 432, c: '21 trisomy - Down syndrome.png', by: ['U.S. Department of Energy Human Genome Program', 'public domain', ''] },
  primate: { w: 700, h: 296, c: 'Early blastocyst adhesion and invasion in primate and mouse.jpg', big: 1280, by: ['Siriwardena & Boroviak', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'] },
  twins: { w: 347, h: 242, c: 'Dichorionic diamniotic twins.jpg', by: ['Entropy1963', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'] },
  o2901: { w: 1910, h: 1318, c: '2901 Sperm Fertilization.jpg', by: OST }, o2903: { w: 1549, h: 1359, c: '2903 Preembryonic Cleavages-02.jpg', by: OST }, o2904: { w: 1957, h: 1792, c: '2904 Preembryonic Development-02.jpg', by: OST },
  o2907: { w: 700, h: 487, c: '2907 Embroyonic Disc, Amniotic Cavity, Yolk Sac-02.jpg', by: OST }, o2908: { w: 1781, h: 1590, c: '2908 Germ Layers-02.jpg', by: OST }, o2909: { w: 1447, h: 1252, c: '2909 Embryo Week 3-02.jpg', by: OST },
  o2910: { w: 2059, h: 1068, c: '2910 The Placenta-02.jpg', by: OST }, o2911: { w: 1661, h: 1264, c: '2911 Photo of Placenta-02.jpg', by: OST }, o2912: { w: 1952, h: 2255, c: '2912 Neurulation-02.jpg', by: OST }, o2913: { w: 1894, h: 1735, c: '2913 Embryonic Folding.jpg', by: OST },
  o2914: { w: 1270, h: 1356, c: '2914 Photo of Embryo-02.jpg', by: O4 }, o2916: { w: 2235, h: 1948, c: '2916 Fetal Circulatory System-02.jpg', by: OST }, o1304: { w: 893, h: 420, cut: true, c: '1304 Spina BifidaN.jpg', by: O4 }, usspina: { w: 650, h: 470, cut: true, c: '1304 Spina BifidaN.jpg', by: O4 },
  o280203: { w: 690, h: 578, c: 'Figure 28 02 03.JPG', by: OST }, o280204: { w: 725, h: 954, c: 'Stages of folliculogenesis.jpg', by: OST },
};
// view: k = file, crop [x,y,w,h], lab [text, x, y, point x, point y] (x,y = text; without a point only the text), cap
const V = {
  egg: { k: 'mii', crop: [130, 0, 390, 327], cap: 'A real human egg, ready for fertilization. Under the first polar body you see the bright spindle: the egg is stopped in metaphase II.', lab: [['spindle (metaphase II)', 138, 18, 303, 72], ['first polar body', 512, 18, 328, 40], ['zona pellucida', 512, 316, 447, 222], ['cytoplasm', 138, 316, 262, 220]] },
  zygote: { k: 'd1', cap: 'A real human zygote on day 1. The two pronuclei lie next to each other in the middle.', lab: [['two pronuclei', 230, 24, 186, 160, 236, 188], ['polar body', 8, 398, 112, 300], ['zona pellucida', 404, 398, 338, 305]] },
  c4: { k: 'd2', cap: 'A real human embryo on day 2: four cells, still inside the zona pellucida.', lab: [['blastomere', 8, 22, 135, 215], ['polar body', 439, 60, 330, 140], ['zona pellucida', 439, 416, 376, 310]] },
  c8: { k: 'd3', cap: 'A real human embryo on day 3 with about eight cells. The cells still lie loosely.', lab: [['blastomeres', 8, 24, 200, 120], ['zona pellucida', 495, 24, 402, 92]] },
  mor: { k: 'd4', cap: 'A real human morula on day 4. The cells are pressed together, so you can hardly see their borders.', lab: [['compact ball of cells', 8, 24, 215, 170], ['zona pellucida', 522, 24, 420, 105]] },
  bla: { k: 'd5', cap: 'A real human blastocyst on day 5. Find the dark group of cells at the edge: this is the inner cell mass.', lab: [['inner cell mass', 8, 468, 145, 330], ['trophoblast', 540, 468, 430, 330], ['zona pellucida', 540, 24, 446, 118], ['blastocyst cavity', 200, 222]] },
  att: { k: 'primate', crop: [0, 0, 376, 296], cap: 'The blastocyst attaches with the side of the embryoblast (here: the epiblast) and grows into the uterine lining.' },
  w2: { k: 'w2model', crop: [20, 30, 380, 500], cap: 'Scientific model made from real sections of an implanted human embryo, week 2. It is tiny inside the thick trophoblast.', lab: [['uterine lining', 392, 60, 352, 175], ['amniotic cavity', 392, 205, 248, 290], ['epiblast', 392, 320, 292, 325], ['hypoblast', 392, 368, 292, 372], ['blood lacunae', 28, 235, 158, 288], ['trophoblast', 28, 505, 200, 470]] },
  disc2: { k: 'o2907', cap: 'The two layers of the disc (epiblast and hypoblast) with the amniotic cavity, and the two layers of the trophoblast.' },
  sac3: { k: 'w3model', crop: [140, 80, 470, 420], cap: 'Scientific model of a real human embryo at the start of week 3, cut open. The embryo with its two small sacs hangs in the large chorionic cavity.', lab: [['amniotic cavity', 148, 104, 296, 268], ['yolk sac', 330, 104, 327, 268], ['embryonic disc', 148, 470, 312, 290], ['chorionic cavity', 355, 400], ['villi', 600, 470, 512, 405]] },
  gast: { k: 'o2908', crop: [10, 815, 1760, 765], cap: 'Gastrulation: at the primitive streak the cells move in and form mesoderm and endoderm.' },
  tri: { k: 'trilam', cap: 'A real human embryo in week 3 under the microscope (40×). The disc is very small compared with the chorionic cavity and the villi around it.', lab: [['embryonic disc', 330, 185, 318, 219], ['chorionic cavity', 90, 370], ['chorionic villi', 690, 28, 600, 78], ['mother’s blood', 10, 484, 42, 440]] },
  noto: { k: 'notoch', crop: [275, 0, 425, 371], cap: 'Real sections of a human embryo of 17–19 days and its 3D reconstruction. Head above. Purple: primitive streak area. Turquoise and yellow: notochord. Brown: prechordal plate.' },
  n1: { k: 'o2912', crop: [100, 0, 960, 470], cap: 'Neural plate: the thick ectoderm above the notochord.' }, n2: { k: 'o2912', crop: [90, 500, 920, 450], cap: 'Neural groove: the folds rise. The neural crest sits at their tips.' },
  n3: { k: 'o2912', crop: [0, 985, 1010, 610], cap: 'The tube is closed and separates from the ectoderm. The neural crest lies between them.' }, n4: { k: 'o2912', crop: [0, 1685, 1082, 570], cap: 'The neural tube lies under the skin. Somites on both sides, spinal ganglia from the neural crest.' },
  f1: { k: 'o2913', crop: [1140, 0, 560, 430], cap: 'Cut from head to tail: both ends bend down around the yolk sac.' }, f2: { k: 'o2913', crop: [1145, 495, 540, 560], cap: 'Cut across: the sides move towards each other, the gut is still open to the yolk sac.' }, f3: { k: 'o2913', crop: [1145, 1165, 540, 480], cap: 'Cut across: closed. Outside the body wall, inside the gut tube.' },
  b4: { k: 'm34', cap: 'Scientific model of a real human embryo at the end of week 4 (3.4 mm). The body is a closed “C” and the heart lies in front.', lab: [['brain', 8, 34, 40, 90], ['aortic arches', 8, 255, 160, 170], ['heart', 8, 330, 118, 325], ['yolk stalk', 8, 450, 92, 398], ['umbilical vessels', 8, 590, 62, 520], ['dorsal aorta', 411, 640, 292, 510]] },
  b6: { k: 'm10', cap: 'Scientific model of a real human embryo in the middle of month 2 (10 mm). The brain is already very large.', lab: [['brain', 557, 40, 430, 130], ['eye', 557, 470, 336, 338], ['cerebral hemisphere', 557, 520, 400, 420], ['heart', 8, 40, 225, 340], ['liver', 8, 690, 235, 450]] },
  p5: { k: 'o2914', cap: 'A real human embryo, seven weeks after the last menstruation, so about five weeks after fertilization.', lab: [['ear region', 20, 440, 480, 425], ['arm bud', 20, 700, 395, 635], ['somites', 20, 900, 300, 870], ['tail', 760, 1060, 655, 930], ['leg bud', 20, 1290, 500, 995], ['eye', 1250, 760, 762, 605], ['heart and liver', 760, 1180, 540, 760]] },
  p7: { k: 'e7', cap: 'A real human embryo in week 7 after fertilization (nine weeks after the last menstruation).', lab: [['eye', 8, 215, 172, 268], ['outer ear', 462, 215, 268, 272], ['fingers', 8, 330, 150, 340], ['foot plate', 8, 520, 78, 452], ['amnion', 8, 690, 55, 590]] },
  p8: { k: 'e8', cap: 'A real human embryo seven weeks after fertilization, at the start of week 8. The scale is in centimetres.', lab: [['outer ear', 120, 130, 222, 232], ['eye', 493, 130, 318, 215], ['fingers', 493, 260, 392, 300], ['toes', 493, 590, 447, 528]] },
  tl: { k: 'o2909', crop: [20, 0, 1427, 900], cap: 'Three layers inside the membranes: blue ectoderm, red mesoderm, yellow endoderm with the yolk sac.', lab: [['endoderm', 130, 885], ['mesoderm', 600, 885], ['ectoderm', 1250, 885]] },
  ys: { k: 'yolk', cap: 'A real early pregnancy under the microscope. The small ring is the yolk sac. It lies free in the large chorionic cavity.', lab: [['yolk sac', 330, 400, 285, 325], ['chorionic cavity', 380, 200], ['chorion with villi', 690, 30, 640, 150]] },
  pl: { k: 'o2910', cap: 'Placenta and membranes. On the right the villi with the baby’s vessels, bathed in the mother’s blood.' }, plp: { k: 'o2911', cap: 'A real placenta after birth. You see the shiny side of the baby with the large vessels that run to the umbilical cord.' },
  vil: { k: 'villi9', cap: 'Real chorionic villi in week 9 of pregnancy: a loose core, covered by trophoblast.', lab: [['villus', 10, 508, 262, 390], ['trophoblast', 690, 28, 487, 262], ['mother’s blood was here', 10, 28, 152, 215]] },
  bar: { k: 'villus', cap: 'One villus at the end of pregnancy. Only the syncytiotrophoblast and the vessel wall separate the two bloods.' },
  crd: { k: 'cord', cap: 'Real cross section of the umbilical cord: two arteries with thick walls and one vein in Wharton’s jelly.' },
  cir: { k: 'o2916', cap: 'Fetal circulation with the three short cuts: ductus venosus, foramen ovale and ductus arteriosus.' },
  tw: { k: 'twins', crop: [40, 25, 245, 190], cap: 'Real ultrasound of twins in week 4 after fertilization. Two black sacs with a thick wall between them: two chorions.', lab: [['sac 1', 48, 205, 118, 152], ['sac 2', 277, 205, 172, 156]] },
  dow: { k: 'kary', cap: 'Real chromosomes of a person with Down syndrome: three copies of chromosome 21.' }, spi: { k: 'o1304', cap: 'Spina bifida, from the mild to the severe form. The neural tube closes in week 4, so this damage happens very early.' }, us: { k: 'usspina', cap: 'Real ultrasound of an open spine in pregnancy week 21: the small sac on the back (arrow).' },
  sp3: { k: 'o2901', cap: 'The three walls: corona radiata, zona pellucida and the membrane of the egg.' }, rt: { k: 'o2904', cap: 'The way from the ovary to the uterus during the first week.' }, cl: { k: 'o2903', crop: [5, 5, 1535, 520], cap: 'Two, four and eight cells. The whole embryo does not become larger.' },
  oo: { k: 'o280203', cap: 'How one egg is made: meiosis stops twice, in prophase I and in metaphase II.' }, fo: { k: 'o280204', crop: [0, 0, 725, 575], cap: 'From the primordial follicle to the corpus luteum, as you see it under the microscope.' },
  gr: { k: 'graaf', cap: 'A real human Graafian follicle under the microscope.', lab: [['zona pellucida', 496, 60, 303, 128], ['oocyte', 496, 118, 315, 160], ['cumulus oophorus', 496, 240, 352, 200], ['granulosa cells', 496, 400, 388, 330], ['antrum (fluid)', 150, 420], ['theca', 8, 560, 60, 470]] },
  cu: { k: 'cumulus', crop: [120, 30, 480, 260], cap: 'A real egg on its hill of cells. The innermost cells leave the ovary with it as the corona radiata.', lab: [['zona pellucida', 128, 52, 297, 105], ['oocyte', 592, 52, 350, 110], ['corona radiata', 592, 90, 385, 122], ['cumulus cells', 128, 280, 280, 210]] },
};
// chapter slug → one entry per step: name(s) of the real pictures, '' = only the simple scheme
export const REAL = {
  'the-whole-story': ['sp3', 'mor', 'bla', 'att', 'sac3', 'tri', 'n2', 'b4', 'p5', 'p8'],
  'sperm-and-egg': ['oo', 'egg'], 'ovarian-cycle-and-ovulation': ['fo gr', 'cu'], 'fertilization': ['egg', 'sp3', 'zygote', 'c4'], 'cleavage-and-blastocyst': ['rt', 'cl', 'c8', 'mor', 'bla'],
  'implantation': ['att', 'disc2', '', 'w2', 'sac3'], 'the-two-layered-disc': ['disc2', '', 'w2', 'sac3'], 'gastrulation': ['', 'gast', 'noto', 'tri'], 'notochord-and-neural-tube': ['noto', 'n1', 'n2', '', 'n3'],
  'mesoderm-and-somites': ['gast', '', '', 'n4'], 'folding': ['', 'f1', 'b4', 'f2', 'f3'], 'what-each-layer-becomes': ['tl', ''], 'weeks-four-to-eight': ['b4', 'p5', 'b6', 'p7', 'p8'],
  'fetal-membranes': ['sac3', 'pl', 'ys'], 'placenta': ['vil bar', 'pl plp'], 'umbilical-cord-and-fetal-circulation': ['crd', 'cir'], 'twins': ['tw'], 'signals-and-genes': ['n1', ''], 'birth-defects': ['spi us', 'dow'],
};
export const VIEWS = V;
export const viewsOf = (slug, i) => ((REAL[slug] || [])[i] || '').split(' ').filter(Boolean).map((k) => V[k]);

export const commonsPage = (c) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.replace(/ /g, '_'))}`;
export const kindOf = (k) => /^(w2model|w3model|m34|m63|m10)$/.test(k) ? 'Real model' : k === 'o2911' || k === 'o2914' || !/^o\d|^primate$/.test(k) ? 'Real photo' : 'Medical figure';
