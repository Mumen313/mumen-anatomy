// Embryology reading – simple step-by-step chapters (own text, own drawings from assets/embryo-scenes.js).
// steps: [scene id, heading, text]. Scenes and colours are the same as in the game "Embryo Journey".
const L = (ch, p) => `Langman ch. ${ch} · p. ${p}`;
const box = (t, s) => `<div class="em-hook"><b>${t}</b> ${s}</div>`;
const tbl = (h, rows) => `<div class="em-tbl"><table><thead><tr>${h.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const A = 'Start here', B = 'Week 1 · from one cell to a hollow ball', C = 'Week 2 · everything comes in twos', D = 'Week 3 · three layers and a nervous system', E = 'Weeks 4–8 · a body takes shape', F = 'Life support · membranes, placenta, cord', G = 'Twins, signals and birth defects';

const LIST = [
{
  slug: 'the-whole-story', part: A, weeks: [1, 8], title: 'The whole story in ten pictures', book: 'Langman · overview of ch. 3–6, p. 34–95', syl: [105],
  lead: 'Before any detail, look at the whole film once. Embryology feels hard because books start with details. If you know the ten main scenes, every detail later has a place to sit.',
  steps: [
    ['fert3', 'Day 1 – two cells become one', 'A sperm enters the egg in the uterine tube. Now there is one new cell with 46 chromosomes: the zygote.'],
    ['morula', 'Day 3–4 – one cell becomes many', 'The zygote divides again and again. It does not grow. It becomes a solid ball, the morula.'],
    ['blastocyst', 'Day 4–5 – the ball becomes hollow', 'Fluid enters. The outer cells will build the placenta. The small group inside will build the baby.'],
    ['day6', 'Day 6 – it lands', 'The hollow ball (blastocyst) reaches the wall of the uterus and begins to sink in.'],
    ['day13', 'Week 2 – a disc of two layers', 'The inner cells become a flat disc with two layers, between two bubbles: the amniotic cavity above and the yolk sac below.'],
    ['gastr', 'Week 3 – two layers become three', 'Cells from the top layer dive in. Now there are ectoderm, mesoderm and endoderm. Every organ comes from these three.'],
    ['groove', 'End of week 3 – the nervous system starts', 'The ectoderm in the middle thickens, folds up and begins to close into a tube. This tube becomes brain and spinal cord.'],
    ['foldD', 'Week 4 – the flat disc becomes a body', 'The disc bends from head to tail and from side to side. The endoderm is rolled inside and becomes the gut.'],
    ['wk6', 'Weeks 5–7 – parts are built', 'Limbs, face, eyes, ears and all organs appear. This is why this time is so sensitive to harm.'],
    ['wk8', 'Week 8 – it looks human', 'All main organs are laid down. From week 9 it is called a fetus, and it mostly grows and matures.'],
  ],
  sections: [
    ['Three rules that make every picture easy', `<p><b>Rule 1 – the colours never change.</b> On this website blue is always ectoderm, red is always mesoderm, yellow is always endoderm, and green is always the trophoblast that builds the placenta. When you open a new picture, look for the colours first and the names second.</p>
<p><b>Rule 2 – amnion on top, yolk sac below.</b> In every section of the early embryo the amniotic cavity is above the disc (on the back side) and the yolk sac is below it (on the belly side). If you know this, you always know where up and down is.</p>
<p><b>Rule 3 – ask who becomes baby and who becomes helper.</b> From day 5 the cells have two jobs. The inner cells build the baby. The outer cells build what the baby needs: the placenta and part of the membranes.</p>`],
    ['How we count the days', `<p>In embryology we count from <b>fertilization</b>. Birth is then about <b>38 weeks</b> (266 days) later. Doctors count from the first day of the <b>last menstrual period</b>, because the woman knows this date. This is about two weeks earlier, so for them pregnancy lasts <b>40 weeks</b> (280 days). In this section “day 15” always means 15 days after fertilization.</p>
<p>The time has three parts. In <b>weeks 1–2</b> the embryo travels and implants. In <b>weeks 3–8</b>, the embryonic period, all organs are formed. From <b>week 9 until birth</b>, the fetal period, the body grows and the organs mature.</p>` + box('Remember it like this:', 'Week 1 – travel. Week 2 – two layers. Week 3 – three layers. Week 4 – fold (and four limb buds). Weeks 5–8 – finish the parts.')],
  ],
  keys: ['Week 1: zygote → morula → blastocyst → implantation begins.', 'Week 2: two layers (epiblast, hypoblast) and two cavities (amniotic, yolk sac).', 'Week 3: gastrulation makes three germ layers; notochord and neural plate appear.', 'Week 4: folding turns the flat disc into a body with a gut tube.', 'Weeks 3–8 = embryonic period = organs are formed = most sensitive time.', 'Birth: 38 weeks after fertilization = 40 weeks after the last menstrual period.'],
  ask: [['Tell the story of the first four weeks in four sentences.', 'In week 1 the zygote divides while it travels through the tube and becomes a blastocyst that begins to implant. In week 2 the inner cell mass becomes a disc with two layers between the amniotic cavity and the yolk sac. In week 3 gastrulation makes three germ layers and the nervous system begins. In week 4 the disc folds into a body with a gut tube inside.'], ['Why do the doctor and the embryologist give a different age?', 'The doctor counts from the last menstrual period, the embryologist from fertilization, which is about two weeks later.']],
},
{
  slug: 'sperm-and-egg', part: A, weeks: [0, 0], title: 'How sperm and egg are made', book: L(2, '14–33'), syl: [94, 95, 96],
  lead: 'A new human needs 46 chromosomes: 23 from the mother and 23 from the father. So before anything else, sperm and egg must throw away half of theirs. That is the whole purpose of meiosis.',
  steps: [
    ['meiosis', 'Same divisions, different result', 'On both sides one cell with 46 chromosomes goes through meiosis I and meiosis II. In the man this gives four small sperm. In the woman it gives one big egg and small polar bodies, because the egg keeps all the food for itself.'],
    ['oocyte', 'The egg is ovulated in the middle of its work', 'At ovulation the egg has finished meiosis I and is stopped in metaphase of meiosis II. It will only finish if a sperm comes in.'],
  ],
  sections: [
    ['The first germ cells travel', `<p>The <b>primordial germ cells</b> are the ancestors of all sperm and eggs. They come from the epiblast, wait in the wall of the yolk sac, and then walk along the gut to the place where the gonads will be. They arrive around the <b>end of week 5</b>. If some get lost on the way, they can form a <b>teratoma</b>, a tumour that contains many kinds of tissue.</p>`],
    ['Meiosis in simple words', `<p>First the DNA is doubled, so each chromosome has two identical halves (chromatids). In <b>meiosis I</b> the two partner chromosomes – one from the mother, one from the father – lie next to each other, exchange pieces (<b>crossing over</b>), and then <b>separate</b>. This is the step that reduces 46 to 23. In <b>meiosis II</b> the two halves of each chromosome separate, as in a normal division. The result is cells with 23 single chromosomes, and every one of them is genetically different.</p>`],
    ['Sperm and egg compared', tbl(['', 'Sperm', 'Egg'], [['Starts', 'at puberty', 'before birth'], ['How long', 'about 74 days, all the time new', 'years: waits from before birth until ovulation'], ['Pauses', 'none', '1. prophase I · 2. metaphase II'], ['From one cell', '4 sperm', '1 egg + polar bodies'], ['Supply', 'about 300 million a day', '≈ 7 million at month 5 → ≈ 400 000 at puberty → fewer than 500 ovulated']]) + `<p>In <b>spermatogenesis</b> the order is: spermatogonium → primary spermatocyte → (meiosis I) secondary spermatocyte → (meiosis II) spermatid. Then <b>spermiogenesis</b> changes the round spermatid into a sperm: it gets an <b>acrosome</b> (a cap with enzymes), the nucleus becomes dense, a tail grows, and most of the cytoplasm is thrown away. Sertoli cells feed and protect the cells; Leydig cells make testosterone.</p>`],
    ['When it goes wrong', `{{scene:nondis|If a pair does not separate, one cell gets two copies and the other none. After fertilization this means three copies (trisomy) or one copy (monosomy).}}<p>If a pair of chromosomes does not separate, this is called <b>non-disjunction</b>. The egg waits for many years, so this becomes more common when the mother is older. Trisomy 21 gives <b>Down syndrome</b>; one missing X gives <b>Turner syndrome</b> (45,X); an extra X in a male gives <b>Klinefelter syndrome</b> (47,XXY).</p>`],
  ],
  keys: ['Meiosis I separates partner chromosomes (46 → 23); meiosis II separates chromatids.', 'Crossing over happens in prophase of meiosis I.', 'Man: 4 sperm, starts at puberty, ≈ 74 days. Woman: 1 egg, starts before birth.', 'The egg pauses twice: prophase I (until ovulation) and metaphase II (until fertilization).', 'Spermiogenesis = spermatid → spermatozoon (acrosome, dense nucleus, tail, less cytoplasm).', 'Non-disjunction → trisomy or monosomy; risk rises with the mother’s age.'],
  ask: [['When does the egg stop, and what starts it again?', 'It stops in prophase of meiosis I before birth and continues just before ovulation. It stops again in metaphase of meiosis II and finishes only if a sperm enters.'], ['What is the difference between spermatogenesis and spermiogenesis?', 'Spermatogenesis is the whole way from spermatogonium to sperm. Spermiogenesis is only the last part, when the spermatid changes its shape – there is no more division.']],
},
{
  slug: 'ovarian-cycle-and-ovulation', part: A, weeks: [0, 0], title: 'The ovarian cycle and ovulation', book: L(3, '34–37'), syl: [97],
  lead: 'Every month a few eggs start a race, one wins, and it is released. The empty follicle then prepares the uterus for a possible baby.',
  steps: [
    ['follicles', 'From a small follicle to the corpus luteum', 'The egg sits in a follicle. The follicle grows, fills with fluid, moves to the surface and bursts: this is ovulation. What stays behind turns yellow and makes progesterone.'],
    ['oocyte', 'What leaves the ovary', 'Not a naked egg. It leaves with its shell, the zona pellucida, and a crown of cells, the corona radiata. The fimbriae of the tube catch it.'],
  ],
  sections: [
    ['The hormones as a short conversation', `<p>The pituitary gland says “grow” with <b>FSH</b>, and 15 to 20 follicles begin to grow. Usually only one reaches full maturity. The growing follicle answers with <b>estrogen</b>, which repairs and thickens the lining of the uterus (proliferative phase). When there is enough estrogen, the pituitary sends a sudden wave of <b>LH</b>. The LH surge makes the egg finish meiosis I and makes the follicle burst, around day 14 of a 28-day cycle.</p>
<p>After ovulation the empty follicle becomes the <b>corpus luteum</b> and makes <b>progesterone</b>. Now the lining becomes soft, full of glands and glycogen (secretory phase) – ready for the embryo.</p>`],
    ['Two possible endings', `<p><b>No fertilization:</b> the corpus luteum shrinks after about 9 days and becomes a white scar, the <b>corpus albicans</b>. Progesterone falls and menstruation begins.</p>
<p><b>Fertilization:</b> the embryo makes <b>hCG</b>. This hormone tells the corpus luteum “stay alive”. It keeps making progesterone until the placenta can do this alone, around the end of the fourth month.</p>` + box('Remember it like this:', 'FSH = Follicle Starts Here. LH = Let it Hatch. Progesterone = PRO GESTation.')],
  ],
  keys: ['Follicles: primordial → primary → antral (vesicular) → mature Graafian.', 'FSH grows follicles; the LH surge causes ovulation (≈ day 14).', 'Ovulated: secondary oocyte in metaphase II + zona pellucida + corona radiata.', 'Corpus luteum makes progesterone → secretory phase of the endometrium.', 'hCG from the syncytiotrophoblast keeps the corpus luteum alive.', 'Without fertilization: corpus albicans and menstruation.'],
  ask: [['What does the LH surge do?', 'It makes the oocyte complete meiosis I and enter meiosis II, and it makes the mature follicle burst – ovulation. After that LH helps the corpus luteum form.'], ['Why does menstruation not come in pregnancy?', 'Because hCG from the embryo keeps the corpus luteum alive, and progesterone keeps the lining of the uterus.']],
},
{
  slug: 'fertilization', part: B, weeks: [1, 1], title: 'Day 1: Fertilization', book: L(3, '38–42'), syl: [98],
  lead: 'Fertilization is a story of three walls. A sperm must pass a crown of cells, a shell and a membrane. Then the egg closes the door for all others.',
  steps: [
    ['oocyte', 'The egg waits in the ampulla', 'The ampulla is the widest part of the uterine tube, near the ovary. The egg lives only about 24 hours if no sperm comes.'],
    ['fert3', 'Three walls', '1: the sperm passes the corona radiata. 2: it binds to the zona pellucida (protein ZP3), its acrosome opens, and enzymes like acrosin make a way through. 3: the membranes of sperm and egg fuse.'],
    ['pronuclei', 'The door closes, the egg finishes meiosis', 'Now the egg releases its cortical granules, the zona changes, and no other sperm can enter. The egg finishes meiosis II. There are two pronuclei with 23 chromosomes each.'],
    ['cell2', 'The first division', 'Both pronuclei copy their DNA, their chromosomes come together, and about 30 hours after fertilization there are two cells.'],
  ],
  sections: [
    ['What the sperm needs first', `<p>Of 200 to 300 million sperm only 300 to 500 come near the egg. A fresh sperm cannot fertilize at once. It first needs <b>capacitation</b>: about 7 hours in the female tract, when a glycoprotein coat is removed from its head. Only then can the second event happen, the <b>acrosome reaction</b> at the zona pellucida.</p>` + box('Remember the order:', '<b>C</b>apacitation, <b>C</b>orona, <b>Z</b>ona + acrosome, <b>F</b>usion – “<b>C</b>ome <b>C</b>loser, <b>Z</b>ygote <b>F</b>orms”.')],
    ['What the egg does in answer', `<p>When the first sperm touches the membrane, the egg answers in three ways. It <b>closes the door</b> (cortical and zona reaction), so only one sperm can enter – this prevents <b>polyspermy</b>. It <b>finishes meiosis II</b> and gives off the second polar body. And it <b>wakes up</b>: its metabolism is switched on.</p>`],
    ['The three results', `<p>1. The number of chromosomes is <b>diploid</b> again (46). 2. The <b>sex</b> is decided: a sperm with X makes a girl, a sperm with Y makes a boy. 3. <b>Cleavage</b> begins.</p>`],
    ['In the clinic', `<p>In <b>IVF</b> the egg is fertilized in a dish and the early embryo is placed in the uterus. In <b>ICSI</b> one single sperm is injected directly into the egg; this helps when the man has very few or weak sperm. A common reason for infertility in women is a blocked tube after pelvic inflammation.</p>`],
  ],
  keys: ['Place: ampulla of the uterine tube. The egg survives ≈ 24 h.', 'Capacitation (≈ 7 h) → then the acrosome reaction at the zona (ZP3, acrosin).', 'Three phases: corona radiata → zona pellucida → fusion of membranes.', 'Cortical + zona reaction prevent polyspermy.', 'The oocyte completes meiosis II only after the sperm enters.', 'Results: 46 chromosomes, sex decided, cleavage starts.'],
  ask: [['What are the results of fertilization?', 'The diploid number of chromosomes is restored, the sex of the new person is determined, and cleavage begins.'], ['How does the egg stop a second sperm?', 'It releases enzymes from its cortical granules. Its own membrane can no longer be entered, and the zona pellucida changes so that sperm cannot bind.']],
},
{
  slug: 'cleavage-and-blastocyst', part: B, weeks: [1, 1], title: 'Days 2–5: From two cells to a blastocyst', book: L(3, '42–46'), syl: [99],
  lead: 'For five days the embryo divides without growing, like cutting a cake into smaller and smaller pieces. At the end the pieces have two different jobs.',
  steps: [
    ['route', 'The way through the tube', 'While it divides, the embryo is carried to the uterus by tiny hairs (cilia) and by the muscle of the tube. This takes 3 to 4 days.'],
    ['cell2', '30 hours: two cells', 'The cells are called blastomeres. The zona pellucida stays around them, so the ball cannot grow and cannot stick in the tube.'],
    ['cell8', 'Day 3: eight cells, then compaction', 'Until now the cells lie loosely. At the eight-cell stage they press closely together. This is compaction. Now some cells are inside and some are outside.'],
    ['morula', 'Day 3–4: morula', 'A solid ball of about 16 cells that looks like a mulberry. The inner cells will become the embryoblast, the outer cells the trophoblast. It enters the uterus.'],
    ['blastocyst', 'Day 4–5: blastocyst', 'Fluid enters and one cavity forms. The inner cells move to one side. The zona pellucida disappears – the embryo “hatches”.'],
  ],
  sections: [
    ['Two groups, two futures', `<p>The most important moment here is <b>compaction</b>, because place decides future. Cells on the <b>outside</b> become the <b>trophoblast</b>, which builds the fetal part of the placenta. Cells on the <b>inside</b> become the <b>inner cell mass</b> or <b>embryoblast</b>, which builds the baby.</p>` + box('Remember it like this:', '<b>Out</b>side = <b>out</b>side the baby (placenta). <b>In</b>side = the <b>in</b>fant.')],
    ['Why the shell matters', `<p>The zona pellucida protects the embryo in the tube and stops it from sticking to the wall too early. It must be gone before implantation can start. If the embryo sticks in the tube, we have a tubal (ectopic) pregnancy.</p>`],
    ['In the clinic', `<p>Cells of the inner cell mass are <b>pluripotent</b>: they can form almost every cell type. <b>Embryonic stem cells</b> are taken from here. Many early embryos have chromosome errors and are lost before the woman knows that she is pregnant.</p>`],
  ],
  keys: ['Cleavage = mitoses without growth; the cells (blastomeres) become smaller.', '2 cells ≈ 30 h · 4 cells ≈ 40 h · morula ≈ day 3–4 · blastocyst ≈ day 4–5.', 'Compaction at the 8-cell stage separates inner and outer cells.', 'Inner cell mass = embryoblast → embryo. Outer cell mass = trophoblast → placenta.', 'The zona pellucida disappears before implantation.', 'Embryonic stem cells come from the inner cell mass and are pluripotent.'],
  ask: [['What is compaction and why is it important?', 'At the eight-cell stage the blastomeres press together with tight contacts. After that there are inner and outer cells, and these two groups become embryoblast and trophoblast.'], ['Describe a blastocyst.', 'A hollow ball with an outer layer, the trophoblast, an inner group of cells at one pole, the embryoblast, and a cavity filled with fluid, the blastocyst cavity.']],
},
{
  slug: 'implantation', part: C, weeks: [1, 2], title: 'Days 6–13: Implantation', book: L('3–4', '43, 50–57'), syl: [100],
  lead: 'The embryo needs food, so it digs into the wall of the uterus. The trophoblast does this work. It makes a digging layer, opens the mother’s small vessels, and sends a hormone that says: do not menstruate.',
  steps: [
    ['day6', 'Day 6: it attaches', 'The side with the embryoblast touches the lining first. Trophoblast cells push in between the cells of the uterus.'],
    ['day8', 'Day 8: the trophoblast becomes two layers', 'Inside is the cytotrophoblast: single cells that divide. Outside is the syncytiotrophoblast: one big mass with many nuclei and no cell borders. It invades.'],
    ['day9', 'Day 9: holes appear', 'Spaces called lacunae open in the syncytiotrophoblast. The hole in the uterine lining is closed by a fibrin plug.'],
    ['day12', 'Day 11–12: blood flows in', 'The syncytiotrophoblast opens the mother’s sinusoids. Her blood flows into the lacunae. This is the beginning of the uteroplacental circulation.'],
    ['day13', 'Day 13: healed and rooted', 'The lining is closed again. Columns of cytotrophoblast grow into the syncytium: the primary villi, the first roots of the placenta.'],
  ],
  sections: [
    ['Cyto and syncytio – never mix them up', tbl(['', 'Cytotrophoblast', 'Syncytiotrophoblast'], [['Where', 'inner layer', 'outer layer'], ['Cells', 'single cells with borders', 'one mass, many nuclei, no borders'], ['Job', 'divides and gives new cells', 'invades, makes hCG'], ['Mitosis', 'yes', 'no – cells come from the cytotrophoblast and fuse']]) + box('Remember it like this:', '<b>Cyto</b> = <b>c</b>ells. <b>Syn</b>cytio = <b>syn</b>, together – all melted together.')],
    ['What the uterus does', `<p>The lining is in the <b>secretory phase</b>: thick, soft, with much glycogen. Around the embryo its cells swell and fill with glycogen and fat. This is the <b>decidual reaction</b>. The normal place is the front or back wall of the <b>body of the uterus</b>.</p>
<p>The syncytiotrophoblast makes <b>hCG</b>. By the end of week 2 there is enough of it for a pregnancy test. It keeps the corpus luteum alive, and progesterone stays high.</p>`],
    ['When it goes wrong', `<p><b>Ectopic pregnancy:</b> the embryo implants outside the uterus, in about 95 % of cases in the tube, mostly in the ampulla. The wall can burst and cause dangerous bleeding, usually around the second month. <b>Placenta praevia:</b> it implants too low, near the opening of the cervix, and causes bleeding late in pregnancy. <b>Hydatidiform mole:</b> trophoblast grows but there is little or no embryo; hCG is very high; the genes come only from the father.</p>
<p>Around day 13 there can be a small bleeding from the implantation site. A woman may think it is her period, and the date of birth is then calculated wrongly.</p>`],
  ],
  keys: ['Implantation begins on day 6 and is complete by about day 12–13.', 'Embryonic pole first; normal place: front or back wall of the uterine body.', 'Cytotrophoblast divides; syncytiotrophoblast invades and makes hCG.', 'Day 9 lacunae · day 11–12 maternal blood in the lacunae · day 13 primary villi.', 'Decidual reaction: swollen endometrial cells full of glycogen and lipids.', 'Ectopic: 95 % in the tube, most often in the ampulla.'],
  ask: [['Compare cytotrophoblast and syncytiotrophoblast.', 'The cytotrophoblast is the inner layer of single dividing cells. The syncytiotrophoblast is the outer mass with many nuclei and no cell borders; it invades the endometrium and makes hCG.'], ['How does the uteroplacental circulation begin?', 'Lacunae form in the syncytiotrophoblast around day 9. The syncytiotrophoblast then opens maternal sinusoids, and on days 11–12 maternal blood flows into the lacunae.']],
},
{
  slug: 'the-two-layered-disc', part: C, weeks: [2, 2], title: 'Days 8–14: The disc with two layers', book: L(4, '50–58'), syl: [101],
  lead: 'Week 2 is the “week of twos”. While the trophoblast digs, the small group of inner cells becomes a flat disc with two layers between two bubbles.',
  steps: [
    ['day8', 'Day 8: two layers, first bubble', 'The embryoblast becomes the epiblast (tall blue cells) and the hypoblast (small yellow cells). A small gap opens in the epiblast: the amniotic cavity.'],
    ['day9', 'Day 9: second bubble', 'Flat cells from the hypoblast grow around the inside and make the exocoelomic membrane. The space inside is now the primitive yolk sac.'],
    ['day12', 'Day 11–12: a filling with holes', 'New loose tissue appears between the bubbles and the trophoblast: the extraembryonic mesoderm. Holes open in it.'],
    ['day13', 'Day 13: hanging on a stalk', 'The holes join and make one large space, the chorionic cavity. Only one bridge is left: the connecting stalk, the future umbilical cord. A smaller, secondary yolk sac has formed.'],
  ],
  sections: [
    ['The week of twos', `<p>Learn this list and you can answer most questions about week 2:</p>` + tbl(['What', 'splits into two'], [['Trophoblast', 'cytotrophoblast + syncytiotrophoblast'], ['Embryoblast', 'epiblast + hypoblast'], ['Extraembryonic mesoderm', 'somatic layer (with amnion and trophoblast) + splanchnic layer (on the yolk sac)'], ['Cavities', 'amniotic cavity + yolk sac']])],
    ['Think of two balloons', `<p>Take two balloons and press them together. The place where they touch is the <b>germ disc</b>. The upper balloon is the amniotic cavity, and its floor is the epiblast. The lower balloon is the yolk sac, and its roof is the hypoblast. Now put both balloons in a big bag and hang them on a short rope. The bag is the <b>chorionic cavity</b>, and the rope is the <b>connecting stalk</b>.</p>` + box('Most important sentence:', 'The whole baby comes from the <b>epiblast</b>. The hypoblast helps, but it does not build the body.')],
    ['Where is the head?', `<p>Already now a few hypoblast cells move to one end (the <b>anterior visceral endoderm</b>). They send signals and mark the future <b>head</b> end. So head and tail, back and belly are decided very early, around the time of implantation.</p>`],
  ],
  keys: ['Bilaminar disc = epiblast (tall, back side) + hypoblast (cuboidal, belly side).', 'Amniotic cavity above the epiblast; yolk sac below the hypoblast.', 'The whole embryo comes from the epiblast.', 'Primitive yolk sac (day 9) → smaller secondary yolk sac (day 13).', 'Chorionic cavity = extraembryonic coelom in the extraembryonic mesoderm.', 'Connecting stalk = only bridge to the trophoblast → umbilical cord.'],
  ask: [['Why is week 2 called the week of twos?', 'Two trophoblast layers, two layers of the embryoblast, two layers of extraembryonic mesoderm and two cavities form.'], ['What is the connecting stalk?', 'A bridge of extraembryonic mesoderm that fixes the embryo with its amnion and yolk sac to the trophoblast. With its vessels it becomes the umbilical cord.']],
},
{
  slug: 'gastrulation', part: D, weeks: [3, 3], title: 'Days 15–17: Gastrulation – three layers', book: L(5, '59–67'), syl: [101, 106],
  lead: 'Gastrulation is one simple idea: cells from the top layer walk to the middle line, dive down and spread out. In this way one layer makes all three.',
  steps: [
    ['disc15', 'Day 15: a line appears', 'Look at the epiblast from above. At the tail end a groove appears, the primitive streak. At its head end is a small hill with a pit: the primitive node.'],
    ['gastr', 'Day 16: cells dive in', 'Epiblast cells move to the streak, let go of their neighbours and slip under the layer. The first ones push the hypoblast away and become endoderm. The next ones stay in the middle and become mesoderm.'],
    ['disc17', 'Day 17: the midline', 'Cells that dive in at the node move straight forward and form the notochord. Others spread to the sides.'],
    ['trilam', 'End of week 3: three layers', 'What stayed on top is the ectoderm. Now the disc has three layers: ectoderm, mesoderm and endoderm.'],
  ],
  sections: [
    ['Who becomes what', `<p>Think of people leaving a roof through a door. The first group goes to the ground floor (<b>endoderm</b>). The second group stays on the middle floor (<b>mesoderm</b>). Those who never leave stay on the roof (<b>ectoderm</b>). All of them came from the same roof: the <b>epiblast</b>.</p>
<p>The cells can only leave because they lose <b>E-cadherin</b>, the glue between them. The signal <b>FGF8</b> from the streak does this.</p>`],
    ['Two places without mesoderm', `<p>At two spots ectoderm and endoderm stick together so firmly that no mesoderm can come between them. In front is the <b>oropharyngeal membrane</b>, the future mouth. Behind is the <b>cloacal membrane</b>, the future anus. Because there is no mesoderm, there is no blood supply, and the membranes later break open.</p>`],
    ['Left is not right', `<p>The node also decides left and right. Signals (FGF8, Nodal and then the gene <b>PITX2</b>) are switched on only on the <b>left</b> side. If this fails, organs can be mirrored (<b>situs inversus</b>) or mixed (<b>heterotaxy</b>, often with heart defects).</p>`],
    ['When it goes wrong', `<p>The streak should disappear at the end of week 4. If a rest stays near the sacrum, it can become a <b>sacrococcygeal teratoma</b>, the most common tumour of newborns. If too little mesoderm forms at the tail end, we see <b>caudal dysgenesis</b> (sirenomelia, joined legs), linked to diabetes of the mother. Much <b>alcohol</b> at this time can damage the front midline and cause <b>holoprosencephaly</b>.</p>`],
  ],
  keys: ['Gastrulation begins with the primitive streak (≈ day 15) at the tail end of the epiblast.', 'Order: endoderm first, then mesoderm; what stays = ectoderm.', 'All three germ layers come from the epiblast.', 'No mesoderm at the oropharyngeal and cloacal membranes.', 'Cells diving in at the node → prechordal plate and notochord.', 'Rest of the streak → sacrococcygeal teratoma. PITX2 = gene for left.'],
  ask: [['Describe gastrulation in simple words.', 'The primitive streak appears on the epiblast. Epiblast cells move to it, detach and slip under the layer. The first replace the hypoblast and form endoderm, the next form mesoderm, and the cells that stay on top are the ectoderm.'], ['Why do the oropharyngeal and cloacal membranes break open later?', 'They consist only of ectoderm and endoderm without mesoderm between them, so they stay thin and later break to open the mouth and the anus.']],
},
{
  slug: 'notochord-and-neural-tube', part: D, weeks: [3, 4], title: 'Days 17–28: Notochord and neural tube', book: L('5–6', '59–62, 72–79'), syl: [106, 108],
  lead: 'The notochord is a small rod with a loud voice. It tells the ectoderm above it: become nervous system. The ectoderm thickens, folds and closes like a zip.',
  steps: [
    ['disc17', 'Day 17: the rod grows', 'Cells from the primitive node grow forward in the midline until the prechordal plate. They form a solid rod: the notochord.'],
    ['plate', 'Day 18–19: neural plate', 'The notochord sends signals. The ectoderm above it becomes thick. This is the neural plate, and its cells are neuroectoderm.'],
    ['groove', 'Day 20–21: neural groove', 'The sides rise as neural folds. Between them is the neural groove. At the tips sit special cells: the neural crest.'],
    ['zip', 'Day 22–23: closing', 'The folds meet and fuse. Closure starts in the neck and runs up and down like a zip. Two openings are left: the neuropores.'],
    ['tube', 'The tube sinks under the skin', 'Now the neural tube lies under the surface ectoderm. The neural crest cells leave and travel through the body.'],
  ],
  sections: [
    ['Four days to remember', tbl(['Day', 'What happens'], [['18', 'neural plate'], ['22', 'closure begins in the neck (5th somite)'], ['25', 'cranial neuropore closes'], ['28', 'caudal neuropore closes']]) + box('Remember it like this:', 'Head before tail: the <b>front</b> door closes on day <b>25</b>, the <b>back</b> door on day <b>28</b>.')],
    ['Why skin here and brain there?', `{{scene:bmp|Much BMP makes skin, almost none makes nervous system, and a middle dose makes neural crest.}}<p>The ectoderm bathes in a signal called <b>BMP4</b>. With much BMP it becomes skin. The node and the notochord send blockers (<b>noggin, chordin, follistatin</b>). In the middle there is almost no BMP, and the ectoderm becomes nervous system. At the border there is a middle dose, and the neural crest forms.</p>`],
    ['Neural crest – the great travellers', `<p>Neural crest cells are so important that they are sometimes called the <b>fourth germ layer</b>. They form the <b>ganglia</b> (spinal, sympathetic, gut), <b>Schwann cells</b>, <b>melanocytes</b> in the skin, the <b>adrenal medulla</b>, much of the <b>bone and connective tissue of the face</b>, and part of the <b>septum in the outflow tract of the heart</b>.</p>`],
    ['What happens to the notochord?', `<p>It is a guide, not a bone. The vertebrae form around it. In the adult only the soft centre of the intervertebral discs is left: the <b>nucleus pulposus</b>.</p>`],
    ['When it goes wrong', `<p>If the cranial end stays open, the brain does not form: <b>anencephaly</b> – the child cannot live. If the closure fails lower down, we see <b>spina bifida</b>, most often in the lumbosacral region. <b>Folic acid</b> (0.4 mg a day, started before pregnancy) prevents many of these defects. It must start early, because the tube is already closed when many women notice that they are pregnant.</p>`],
  ],
  keys: ['The notochord induces the neural plate and later becomes the nucleus pulposus.', 'Neural plate → folds and groove → tube. This process is neurulation.', 'Closure starts in the neck on day 22; cranial neuropore closes ≈ day 25, caudal ≈ day 28.', 'BMP high = epidermis · middle = neural crest · blocked = neural tissue.', 'Neural crest: ganglia, Schwann cells, melanocytes, adrenal medulla, bones of the face.', 'Open cranially = anencephaly; open caudally = spina bifida. Folic acid prevents.'],
  ask: [['What is neurulation?', 'The process in which the neural plate forms the neural tube: the plate appears, its edges rise as neural folds, the folds fuse from the neck in both directions, and the neuropores close last.'], ['Name five derivatives of the neural crest.', 'Spinal and autonomic ganglia, Schwann cells, melanocytes, the adrenal medulla and bones and connective tissue of the face.']],
},
{
  slug: 'mesoderm-and-somites', part: D, weeks: [3, 5], title: 'Days 17–35: Mesoderm and somites', book: L(6, '80–87'), syl: [110],
  lead: 'The mesoderm lies on both sides of the notochord in three strips. If you know which strip is near the middle and which is far, you know what it becomes.',
  steps: [
    ['trilam', 'First a loose sheet', 'At the beginning the mesoderm is only a thin layer between ectoderm and endoderm.'],
    ['plate', 'Then three strips', 'Near the midline it becomes thick: paraxial mesoderm. Next to it is the small intermediate mesoderm. Far outside is the thin lateral plate.'],
    ['tube', 'The lateral plate splits', 'A gap opens in the lateral plate. One layer goes with the ectoderm (body wall), the other with the endoderm (gut wall). The gap is the body cavity.'],
    ['somite', 'Each somite has three jobs', 'The paraxial mesoderm is cut into blocks, the somites. Each block gives bone, muscle and skin.'],
  ],
  sections: [
    ['Three strips', tbl(['Strip', 'Place', 'Becomes'], [['Paraxial', 'next to the neural tube', 'somites: vertebrae, ribs, skeletal muscle, dermis of the back'], ['Intermediate', 'in the middle', 'kidneys, gonads and their ducts'], ['Lateral plate – parietal (somatic)', 'outside, with ectoderm', 'body wall, limb bones, parietal serous membranes'], ['Lateral plate – visceral (splanchnic)', 'outside, with endoderm', 'heart, muscle of the gut wall, visceral serous membranes']]) + box('Remember from inside to outside:', '<b>P</b>araxial – <b>I</b>ntermediate – <b>L</b>ateral: “take the <b>PIL</b>L”. Posture, Pee and Plumbing: bones and muscles, kidneys, then heart and gut wall.')],
    ['Somites are a calendar', `<p>The first pair appears on <b>day 20</b> at the back of the head. Then about <b>three pairs a day</b> are added, from head to tail. At the end of week 5 there are <b>42–44 pairs</b>. So if you count the somites, you know the age of the embryo.</p>
<p>Each somite divides. The <b>sclerotome</b> moves around the notochord and neural tube and makes vertebrae and ribs. The <b>myotome</b> makes skeletal muscle. The <b>dermatome</b> makes the dermis of the back. Each somite takes its nerve with it, and this is why the adult body still has segments.</p>`],
    ['Blood and vessels', `<p>In week 3 small groups of mesoderm cells in the wall of the yolk sac form <b>blood islands</b>. Cells in the centre become blood cells, cells at the edge become vessels. Making new vessels from such islands is <b>vasculogenesis</b>. Growing new branches from old vessels is <b>angiogenesis</b>. Later blood is made in the liver, and from about the seventh month in the bone marrow.</p>`],
  ],
  keys: ['Order from the midline: paraxial → intermediate → lateral plate.', 'Paraxial = somites; intermediate = urogenital system; lateral plate = body wall, gut wall, heart, serous membranes.', 'First somites on day 20, ≈ 3 pairs a day, 42–44 pairs at the end of week 5.', 'Sclerotome = vertebrae and ribs; myotome = skeletal muscle; dermatome = dermis of the back.', 'Space between the two lateral plate layers = intraembryonic coelom (body cavity).', 'Vasculogenesis = from blood islands; angiogenesis = sprouting from vessels.'],
  ask: [['What does a somite form?', 'Sclerotome for vertebrae and ribs, myotome for skeletal muscle and dermatome for the dermis of the back.'], ['What happens to the lateral plate mesoderm?', 'It splits into a parietal layer, which forms the body wall with the ectoderm, and a visceral layer, which forms the gut wall with the endoderm. Between them is the body cavity.']],
},
{
  slug: 'folding', part: E, weeks: [4, 4], title: 'Week 4: Folding – the disc becomes a body', book: L('6–7', '86–89, 96–98'), syl: [105],
  lead: 'Take a flat sheet of paper. Bend the two ends down, then bend the two sides down. You get a closed tube. This is exactly what the embryo does in week 4.',
  steps: [
    ['foldA', 'Day 18: flat', 'We cut the disc from head to tail. Strange but true: the heart lies in front of the head, and the stalk is behind the tail.'],
    ['foldB', 'Day 22–24: head and tail bend down', 'The brain grows very fast, but the yolk sac does not. So both ends must bend down. The heart swings under the head.'],
    ['foldD', 'Day 28: closed', 'The endoderm is now inside as the gut tube: foregut, midgut, hindgut. The heart is in the chest. The amnion surrounds everything.'],
    ['latA', 'Now cut across – day 20', 'The sides are still open. The lateral plate has split into two layers.'],
    ['latC', 'Day 28: a tube in a tube', 'The sides have met in front and fused. Outside is the body wall, inside is the gut tube, and between them the body cavity.'],
  ],
  sections: [
    ['What folding changes', `<p><b>The gut</b> is made: a part of the yolk sac is taken into the body. The <b>foregut</b> lies in front, the <b>hindgut</b> behind, and the <b>midgut</b> is still connected with the yolk sac by the thin <b>vitelline duct</b>.</p>
<p><b>The heart</b> and the septum transversum (later part of the diaphragm) move from in front of the head to the chest. <b>The amnion</b> is pulled around the whole embryo, so it now swims in fluid. <b>The umbilical cord</b> forms where the stalk, the vitelline duct and the allantois are pressed together.</p>`],
    ['The mouth and the anus open', `<p>The gut is closed at both ends by the two thin membranes from week 3. The <b>oropharyngeal membrane</b> breaks in <b>week 4</b>, and the <b>cloacal membrane</b> in <b>week 7</b>.</p>`],
    ['When it goes wrong', `<p>If the sides do not close, the front wall of the body stays open. At the chest the heart lies outside (<b>ectopia cordis</b>). At the belly the gut comes out: <b>gastroschisis</b>, usually right of the navel, and <b>not covered</b> by amnion. In the pelvis the bladder lies open (<b>bladder exstrophy</b>).</p>
<p><b>Omphalocele</b> is different. The gut goes into the umbilical cord in week 6 – this is normal – but does not come back by week 10–12. It is <b>covered by amnion</b> and often linked to chromosome errors. If the vitelline duct does not disappear completely, a small pouch stays on the ileum: <b>Meckel’s diverticulum</b>.</p>` + box('Remember it like this:', '<b>O</b>mphalocele = c<b>o</b>vered. <b>G</b>astroschisis = <b>g</b>ut naked.')],
  ],
  keys: ['Two foldings: cephalocaudal (head and tail) and lateral (sides).', 'Reason: the neural tube grows much faster than the yolk sac.', 'Results: gut tube, heart in the chest, amnion around the embryo, umbilical cord.', 'Midgut – vitelline duct – yolk sac. Rest of the duct = Meckel’s diverticulum.', 'Oropharyngeal membrane opens in week 4, cloacal membrane in week 7.', 'Gastroschisis: no cover. Omphalocele: covered by amnion.'],
  ask: [['Why does the embryo fold?', 'The neural tube and the somites grow quickly, while the yolk sac hardly grows. The ends and the sides are therefore pushed down and around.'], ['What are the results of folding?', 'The endoderm is taken inside as the gut tube, the ventral body wall closes, the heart moves to the chest, the amnion surrounds the embryo and the umbilical cord forms.']],
},
{
  slug: 'what-each-layer-becomes', part: E, weeks: [4, 8], title: 'What each germ layer becomes', book: L(6, '72–90'), syl: [107, 108, 109, 110],
  lead: 'This chapter is the most asked list of the whole subject. Do not learn it as a list. Learn three simple ideas, and most of the answers follow.',
  steps: [
    ['trilam', 'Outside, middle, inside', 'Ectoderm is the contact with the outside world. Mesoderm is what holds and moves you. Endoderm is the inner lining.'],
    ['derivs', 'The three columns', 'Read one column at a time. Cover it with your hand and say it again.'],
  ],
  sections: [
    ['Ectoderm – contact with the world', `<p>Everything that <b>touches or feels</b> the outside world: the skin with hair, nails and glands, the enamel of the teeth, the lens and the inner ear. And everything that <b>thinks and transmits</b>: brain, spinal cord, retina and nerves. The adrenal medulla also belongs here, because it comes from the neural crest.</p>`],
    ['Mesoderm – hold, move, transport', `<p>Everything that <b>holds</b> you (bone, cartilage, connective tissue), <b>moves</b> you (muscle) and <b>transports</b> (heart, vessels, blood, lymph). Also the <b>kidneys and gonads</b>, the <b>spleen</b>, the <b>adrenal cortex</b> and the serous membranes.</p>`],
    ['Endoderm – the inner lining', `<p>The <b>epithelium</b> of everything that began as a gut tube: digestive tract, airways and lungs, bladder and urethra, middle ear and auditory tube. And the glands that grow out of this tube: <b>liver, pancreas, thyroid, parathyroids, thymus</b>.</p>`],
    ['The traps in the exam', tbl(['Organ', 'Trap'], [['Adrenal gland', 'cortex = mesoderm, medulla = neural crest'], ['Pituitary gland', 'front = surface ectoderm (Rathke’s pouch), back = neuroectoderm'], ['Tooth', 'enamel = ectoderm, dentine = neural crest'], ['Gut', 'lining = endoderm, muscle = mesoderm, nerve cells = neural crest'], ['Spleen', 'mesoderm – although it lies next to the stomach'], ['Eye', 'lens = surface ectoderm, retina = neuroectoderm']])],
  ],
  keys: ['Ectoderm: epidermis, nervous system, lens, inner ear, enamel, pituitary.', 'Neural crest: ganglia, Schwann cells, melanocytes, adrenal medulla, dentine, face bones.', 'Mesoderm: bone, muscle, connective tissue, heart, vessels, blood, kidney, gonads, spleen, adrenal cortex.', 'Endoderm: lining of gut, airways, bladder; liver, pancreas, thyroid, parathyroids, thymus.', 'Most organs come from more than one layer.', 'Mesenchyme = loose embryonic connective tissue, from any origin.'],
  ask: [['From which layers does the adrenal gland come?', 'The cortex comes from mesoderm, the medulla from neural crest cells.'], ['From which layers does the wall of the gut come?', 'The epithelium and glands come from endoderm, the muscle and connective tissue from visceral mesoderm, and the nerve cells from the neural crest.']],
},
{
  slug: 'weeks-four-to-eight', part: E, weeks: [4, 8], title: 'Weeks 4–8 from outside', book: L('6–8', '90–95, 106–110'), syl: [105],
  lead: 'Now look at the embryo from outside. Each week has one picture that you can keep in mind. The arms are always a little ahead of the legs, and the head is ahead of the tail.',
  steps: [
    ['wk4', 'Week 4: buds', 'A curved “C” with a tail. The heart beats. Pharyngeal arches look like small bars on the neck. Arm buds appear, then leg buds.'],
    ['wk5', 'Week 5: paddles', 'The limbs look like paddles. The head grows very fast because of the brain. The nasal pits appear.'],
    ['wk6', 'Week 6: rays', 'Rays for the fingers appear in the hand plate. The outer ear begins. The gut goes into the umbilical cord because there is no space in the belly.'],
    ['wk7', 'Week 7: fingers', 'The fingers separate, because the cells between them die (apoptosis). Eyelids and the upper lip form.'],
    ['wk8', 'Week 8: human', 'Elbows and knees bend, fingers and toes are free, the tail is gone. The length is about 30 mm.'],
  ],
  sections: [
    ['One word for each week', box('Say it aloud:', '4 – buds. 5 – paddles. 6 – rays. 7 – fingers. 8 – human.') + `<p>The length is measured from the top of the head to the buttocks: <b>crown–rump length (CRL)</b>. It is about 5 mm at the end of week 4 and about 30 mm at the end of week 8. With ultrasound this length tells the age of the embryo very well.</p>`],
    ['And then? The fetal period', tbl(['Month', 'What is new'], [['3', 'face looks human, gut returns to the belly, sex can be seen'], ['4–5', 'grows quickly in length; the mother feels movements in month 5; fine hair (lanugo)'], ['6', 'red, wrinkled skin; the lungs are not ready yet'], ['7', 'good chance to survive outside'], ['8–9', 'fat under the skin, white cream (vernix caseosa), weight gain']]) + `<p>The head is about <b>one half</b> of the length at the start of month 3, <b>one third</b> in month 5 and <b>one quarter</b> at birth.</p>`],
  ],
  keys: ['Week 4 buds · 5 paddles · 6 digital rays · 7 fingers separate · 8 human form.', 'Arms develop a little before legs.', 'Fingers separate by apoptosis; if it fails: syndactyly.', 'Physiological umbilical hernia: week 6 to about week 10–12.', 'Embryonic period: weeks 3–8. Fetal period: week 9 to birth.', 'CRL gives the age: ≈ 5 mm at 4 weeks, ≈ 30 mm at 8 weeks.'],
  ask: [['How do you recognise an embryo of week 5?', 'A strongly curved body with a very large head, paddle-shaped limbs and nasal pits, about 8 mm long.'], ['How do separate fingers form?', 'Digital rays appear in the hand plate in week 6, and in week 7 the cells between the rays die by apoptosis.']],
},
{
  slug: 'fetal-membranes', part: F, weeks: [2, 8], title: 'Amnion, chorion, yolk sac and allantois', book: L('6, 8', '88–89, 110–120'), syl: [102],
  lead: 'Four helpers surround the embryo. They are not part of the baby, but without them the baby cannot live. The trick is to know who lies inside and who lies outside.',
  steps: [
    ['day13', 'Where they come from', 'You know this picture from week 2: amniotic cavity above, yolk sac below, chorionic cavity around, and the connecting stalk.'],
    ['membranes', 'Month 2–3: in the uterus', 'The embryo swims in the amnion. Around it is the chorion: bushy (frondosum) where the placenta grows, smooth (laeve) on the other side. Outside is the decidua, which belongs to the mother.'],
    ['foldD', 'The yolk sac and allantois', 'After folding, the yolk sac hangs on the thin vitelline duct. The allantois lies in the connecting stalk.'],
  ],
  sections: [
    ['Four helpers, four jobs', tbl(['Helper', 'Job', 'Later'], [['<b>Amnion</b>', 'holds the amniotic fluid: protects, lets the baby move, stops adhesions', 'fuses with the chorion; breaks at birth'], ['<b>Chorion</b>', 'makes villi for exchange', 'chorion frondosum → placenta; chorion laeve → smooth'], ['<b>Yolk sac</b>', 'first blood cells; home of the primordial germ cells', 'shrinks; vitelline duct disappears'], ['<b>Allantois</b>', 'leads the umbilical vessels', 'urachus → median umbilical ligament']])],
    ['The mother’s part: decidua', `<p>The lining of the uterus in pregnancy is called <b>decidua</b>. The <b>decidua basalis</b> lies under the embryo and becomes the mother’s part of the placenta. The <b>decidua capsularis</b> covers the embryo like a cap. The <b>decidua parietalis</b> lines the rest. As the baby grows, the chorion laeve touches the parietal side and fuses with it, and the uterine cavity disappears.</p>`],
    ['Amniotic fluid', `<p>There are about 30 ml at 10 weeks, 450 ml at 20 weeks and 800–1000 ml at 37 weeks. From month 5 the baby drinks the fluid and passes urine into it. So the amount tells us about the baby.</p>
<p><b>Too much</b> (polyhydramnios): the baby cannot swallow – for example oesophageal atresia or anencephaly – or the mother has diabetes. <b>Too little</b> (oligohydramnios): the baby makes no urine, for example when the kidneys are missing. Then the lungs also stay small.</p>` + box('Remember it like this:', 'Cannot <b>drink</b> → too <b>much</b> fluid. Cannot <b>pee</b> → too <b>little</b> fluid.')],
  ],
  keys: ['Amnion: from the epiblast; fluid ≈ 800–1000 ml near term.', 'Chorion = extraembryonic mesoderm + cyto- + syncytiotrophoblast.', 'Chorion frondosum + decidua basalis = placenta.', 'Yolk sac: first blood cells, primordial germ cells, part of the gut.', 'Allantois → urachus → median umbilical ligament.', 'Polyhydramnios: cannot swallow. Oligohydramnios: no urine.'],
  ask: [['Which parts of the decidua do you know?', 'Decidua basalis under the embryo, decidua capsularis over it and decidua parietalis on the rest of the uterine wall.'], ['Why does a baby without kidneys have too little amniotic fluid?', 'From month 5 urine of the baby is an important part of the fluid. Without kidneys there is no urine, so the volume falls.']],
},
{
  slug: 'placenta', part: F, weeks: [3, 8], title: 'The placenta', book: L('5, 8', '68–71, 110–117'), syl: [103],
  lead: 'Imagine trees standing in a lake. The trees are the villi with the baby’s blood inside. The lake is the mother’s blood. The two bloods come very close, but they never mix.',
  steps: [
    ['villi', 'A villus grows up', 'Primary: only cytotrophoblast. Secondary: mesoderm grows inside. Tertiary: vessels form in the mesoderm. By the end of week 3 it is ready to work.'],
    ['placenta', 'Trees in a lake', 'The mother’s spiral arteries bring blood into the intervillous space. The villi hang in this blood. Septa from the decidua divide the placenta into 15–20 parts, the cotyledons.'],
  ],
  sections: [
    ['Two owners', `<p>The placenta has a part from the <b>baby</b> – the chorionic plate and the villi of the <b>chorion frondosum</b> – and a part from the <b>mother</b>, the <b>decidua basalis</b>. At birth it is a disc of about 15–25 cm, 3 cm thick, and weighs 500–600 g.</p>`],
    ['The wall between the two bloods', `<p>In the first months a molecule of oxygen must pass four layers: <b>1</b> syncytiotrophoblast, <b>2</b> cytotrophoblast, <b>3</b> connective tissue of the villus, <b>4</b> the wall (endothelium) of the baby’s capillary. From month 4 the wall becomes thin: often only syncytiotrophoblast and endothelium are left. Because the mother’s blood touches the chorion directly, the human placenta is called <b>haemochorial</b>.</p>`],
    ['What the placenta does', `<p>It gives <b>oxygen and food</b> and takes away carbon dioxide and waste. It lets the mother’s <b>IgG antibodies</b> pass, so the newborn is protected for the first months. It makes <b>hormones</b>: hCG, progesterone, estrogens and somatomammotropin (placental lactogen).</p>
<p>The “barrier” is not perfect. Many viruses (rubella, cytomegalovirus), alcohol, nicotine and most medicines pass through.</p>`],
    ['When it goes wrong', `<p><b>Rhesus disease:</b> an Rh-negative mother can make antibodies against the red cells of an Rh-positive baby. They cross the placenta and destroy the cells. Anti-D prevents this. <b>Pre-eclampsia:</b> the cytotrophoblast does not open the spiral arteries enough; the mother gets high blood pressure and protein in the urine after about week 20.</p>`],
  ],
  keys: ['Villi: primary (cytotrophoblast) → secondary (+ mesoderm) → tertiary (+ vessels), ready at the end of week 3.', 'Fetal part: chorion frondosum. Maternal part: decidua basalis.', 'Haemochorial; 15–20 cotyledons; ≈ 500–600 g at term.', 'Barrier: syncytiotrophoblast, cytotrophoblast, connective tissue, endothelium; thinner from month 4.', 'IgG crosses. Hormones: hCG, progesterone, estrogens, placental lactogen.', 'The two bloods do not mix.'],
  ask: [['Which layers form the placental barrier?', 'Syncytiotrophoblast, cytotrophoblast, connective tissue of the villus and the endothelium of the fetal capillary. From the fourth month mainly syncytiotrophoblast and endothelium remain.'], ['What does haemochorial mean?', 'The mother’s blood is in direct contact with the chorion, that is with the syncytiotrophoblast of the villi.']],
},
{
  slug: 'umbilical-cord-and-fetal-circulation', part: F, weeks: [5, 8], title: 'Umbilical cord and fetal circulation', book: L('8, 13', '118–120, 216–219'), syl: [104],
  lead: 'Before birth the lungs do not work, and the placenta does their job. So the blood uses three short cuts. After the first breath the short cuts close.',
  steps: [
    ['cord', 'Two arteries, one vein', 'The vein brings oxygen-rich blood from the placenta to the baby. The two arteries carry used blood back. Around them is Wharton’s jelly.'],
    ['circulation', 'Three short cuts', '1: the ductus venosus goes past the liver. 2: the foramen ovale goes from the right to the left atrium, past the lungs. 3: the ductus arteriosus goes from the pulmonary trunk to the aorta, also past the lungs.'],
  ],
  sections: [
    ['Follow one drop of blood', `<p>The drop leaves the placenta in the <b>umbilical vein</b>, about 80 % full of oxygen. Most of it takes the <b>ductus venosus</b> past the liver into the inferior vena cava. In the right atrium it is guided straight through the <b>foramen ovale</b> into the left atrium. Then it goes to the left ventricle and the aorta – first to the <b>heart and the brain</b>, which need the best blood.</p>
<p>Blood that comes back from the head goes to the right ventricle and the pulmonary trunk. The lungs are closed, so it takes the <b>ductus arteriosus</b> into the aorta, behind the vessels for the head. It returns to the placenta in the two <b>umbilical arteries</b>.</p>` + box('Important:', 'Arteries carry blood <b>away from the heart</b>. That is why the umbilical arteries carry blood with little oxygen, and the vein carries the good blood.')],
    ['The first breath', `<p>The lungs open, and the pressure in the right side of the heart falls. Much blood now returns to the left atrium and <b>presses the foramen ovale shut</b>. The muscle of the ductus arteriosus contracts. The cord is cut, and the umbilical vessels close.</p>` + tbl(['Before birth', 'After birth'], [['foramen ovale', 'fossa ovalis'], ['ductus arteriosus', 'ligamentum arteriosum'], ['ductus venosus', 'ligamentum venosum'], ['umbilical vein', 'ligamentum teres hepatis'], ['umbilical arteries', 'medial umbilical ligaments (first part stays open as superior vesical arteries)']])],
    ['In the clinic', `<p>The cord is normally 50–60 cm long and 1–2 cm thick. If there is only <b>one umbilical artery</b> (about 1 in 200 newborns), the doctor looks for heart and vessel defects. If the ductus arteriosus stays open, this is a <b>patent ductus arteriosus</b>; it is common in premature babies.</p>`],
  ],
  keys: ['Cord: 2 arteries (low oxygen, to the placenta) + 1 vein (high oxygen, to the baby) in Wharton’s jelly.', 'Short cuts: ductus venosus (liver), foramen ovale and ductus arteriosus (lungs).', 'Best blood goes to the heart and the brain.', 'After birth: fossa ovalis, lig. arteriosum, lig. venosum, lig. teres hepatis.', 'Single umbilical artery → look for heart and vessel defects.'],
  ask: [['Describe the way of oxygen-rich blood from the placenta to the brain.', 'Umbilical vein → ductus venosus → inferior vena cava → right atrium → foramen ovale → left atrium → left ventricle → ascending aorta → carotid arteries.'], ['Why does the foramen ovale close after birth?', 'With the first breath the pressure in the right atrium falls and the pressure in the left atrium rises, so the septum primum is pressed against the septum secundum.']],
},
{
  slug: 'twins', part: G, weeks: [1, 2], title: 'Twins', book: L(8, '121–125'), syl: [111],
  lead: 'There are two ways to become twins: two eggs, or one egg that splits. For identical twins one question decides everything: on which day did it split?',
  steps: [
    ['twins', 'The later, the more they share', 'If the split is early, each twin builds its own bags. If it is late, the bags already exist, and the twins must share them.'],
  ],
  sections: [
    ['Two eggs or one', `<p><b>Dizygotic</b> (fraternal) twins come from two eggs and two sperm. They are as similar as any brother and sister, and each has its own amnion and chorion. About two thirds of twins are of this kind, and they are more common with older mothers and after fertility treatment.</p>
<p><b>Monozygotic</b> (identical) twins come from one zygote that splits. They have the same genes.</p>`],
    ['One simple rule', `<p>The chorion is built first, the amnion second. So a twin pair that splits <b>before the chorion</b> exists has two of everything. A pair that splits <b>after the chorion but before the amnion</b> shares the chorion. A pair that splits <b>after the amnion</b> shares both.</p>` + tbl(['Split', 'Chorion', 'Amnion'], [['days 1–3', '2', '2'], ['days 4–8 (most common)', '1', '2'], ['days 8–12', '1', '1'], ['after day 13, not complete', '1', '1 – conjoined twins']])],
    ['When it goes wrong', `<p>In twins with <b>one shared placenta</b> the vessels can be connected. One twin then gives blood to the other: <b>twin–twin transfusion</b>. One is small and pale, the other big and overloaded. Twins are also more often born early and small. Sometimes one twin disappears early: the <b>vanishing twin</b>.</p>`],
  ],
  keys: ['Dizygotic: 2 eggs, always 2 chorions and 2 amnions.', 'Monozygotic: 1 zygote that splits.', 'Split days 1–3: 2 + 2 · days 4–8: 1 chorion, 2 amnions · days 8–12: 1 + 1.', 'After day 13: conjoined twins.', 'Shared placenta: risk of twin–twin transfusion.'],
  ask: [['Twins have one chorion and two amnions. When did they split?', 'Around days 4–8, when the inner cell mass split in the blastocyst. They are identical.'], ['Can twins with two chorions be identical?', 'Yes. If the split happens in the first three days, each twin builds its own chorion and amnion.']],
},
{
  slug: 'signals-and-genes', part: G, weeks: [1, 8], title: 'Signals: how do cells know what to do?', book: L(1, '3–13'), syl: [93],
  lead: 'All cells have the same genes. They become different because they hear different messages. You only need to know a few messages, because the embryo uses the same ones again and again.',
  steps: [
    ['plate', 'Induction: one tissue tells another', 'The notochord speaks (inducer). The ectoderm listens and changes (responder). A tissue that is able to listen is called competent.'],
    ['bmp', 'The dose matters', 'One signal can give different answers. Much BMP makes skin, a middle dose makes neural crest, and no BMP makes nervous system.'],
  ],
  sections: [
    ['The five things cells can do', `<p>All of development is made of five actions: cells <b>divide</b>, <b>move</b>, <b>specialise</b>, <b>die</b> on purpose (apoptosis), and together <b>build shapes</b> (morphogenesis). When you do not understand a step, ask which of these five is happening.</p>`],
    ['The signals you should know', tbl(['Signal', 'Remember it for'], [['<b>SHH</b> (Sonic hedgehog)', 'made by the notochord; belly side of the neural tube, sclerotome, limbs, left–right'], ['<b>BMP4</b>', 'makes skin; blocked for nervous system'], ['<b>FGF8</b>', 'cells dive in at the primitive streak'], ['<b>Nodal → PITX2</b>', 'primitive streak, left side'], ['<b>WNT, Notch</b>', 'the clock of the somites; Notch: neighbour to neighbour'], ['<b>Retinoic acid</b> (vitamin A)', 'head-to-tail pattern; too much is harmful'], ['<b>VEGF</b>', 'vessels']])],
    ['HOX genes: the address of a segment', `<p>HOX genes tell each part of the body where it is between head and tail. They lie on the chromosome in the same order as the body: genes at the 3′ end work in the head region and earlier, genes at the 5′ end work further down and later. Humans have four groups: HOXA, HOXB, HOXC and HOXD.</p>`],
    ['How a message gets in', `<p><b>Paracrine</b> signals are proteins that travel a short way to neighbours. They bind to a receptor, a chain of proteins is switched on in the cell, and at the end a <b>transcription factor</b> turns genes on or off. <b>Juxtacrine</b> signals work only when two cells touch each other, for example Notch.</p>`],
  ],
  keys: ['Cells differ because different genes are active – not because they have different genes.', 'Induction: inducer + competent responder. Example: notochord → neural plate.', 'Signals: SHH, WNT, TGF-β/BMP, FGF, Notch, retinoic acid.', 'HOX genes: identity along the head-to-tail axis; 3′ = cranial, 5′ = caudal.', 'Paracrine = short distance; juxtacrine = cell contact.', 'Apoptosis is normal, for example between the fingers.'],
  ask: [['What is induction? Give an example.', 'One tissue changes the fate of a neighbouring tissue with signals. The notochord induces the ectoderm above it to become the neural plate.'], ['What do HOX genes do?', 'They code for transcription factors that give each segment its identity from head to tail.']],
},
{
  slug: 'birth-defects', part: G, weeks: [3, 8], title: 'Birth defects: when, why and which', book: L('2, 9', '17–27, 128–143'), syl: [112, 113, 114],
  lead: 'For a birth defect the most important question is not “what was it?” but “when was it?”. If you know the weeks, you can often say which organ was hit.',
  steps: [
    ['period', 'The dangerous window', 'In weeks 1–2 the embryo usually either dies or recovers completely. In weeks 3–8 organs are built, so a harm can change their shape. Later, growth and function are mostly affected.'],
    ['nondis', 'Errors in the chromosomes', 'A pair does not separate in meiosis. After fertilization there are three copies or only one.'],
  ],
  sections: [
    ['How common and why', `<p>About <b>3 %</b> of newborns have a major defect. Some are caused by <b>genes or chromosomes</b>, fewer by the <b>environment</b> alone. In most cases several things act together or the reason is not known (<b>multifactorial</b>).</p>`],
    ['Four words that sound alike', tbl(['Word', 'Meaning', 'Example'], [['<b>Malformation</b>', 'was never built correctly', 'cleft lip, heart defect, spina bifida'], ['<b>Disruption</b>', 'was built well, then destroyed', 'amniotic bands cut a finger'], ['<b>Deformation</b>', 'was built well, then pressed', 'club foot when there is little fluid'], ['<b>Dysplasia</b>', 'the tissue itself is wrong', 'ectodermal dysplasia']]) + `<p>A <b>syndrome</b> is a group of defects with one cause (Down syndrome). An <b>association</b> is a group that often appears together but the cause is not known (VACTERL).</p>`],
    ['Teratogens to know', `<p>A <b>teratogen</b> is something from outside that harms the embryo. The effect depends on the genes, the time and the dose.</p>` + tbl(['Teratogen', 'Typical damage'], [['Alcohol', 'fetal alcohol syndrome: small head, typical face, intellectual disability'], ['Thalidomide', 'missing long bones of the limbs (phocomelia)'], ['Isotretinoin (vitamin A)', 'ears, jaw, cleft palate, heart'], ['Valproic acid', 'neural tube defects'], ['Warfarin', 'nose and bones'], ['Rubella virus', 'eye (cataract), ear (deafness), heart'], ['Cytomegalovirus', 'small head, hearing loss, intellectual disability'], ['Toxoplasmosis', 'hydrocephalus, calcium in the brain'], ['Mother’s diabetes', 'heart, neural tube, caudal dysgenesis']])],
    ['Chromosomes and genes', `<p><b>Number:</b> trisomy 21 (Down), 18 (Edwards), 13 (Patau); 45,X (Turner); 47,XXY (Klinefelter). <b>Structure:</b> a piece is missing, for example 5p– (cri du chat) or 22q11 (DiGeorge). For the missing piece of chromosome 15 it matters from which parent it comes: from the father Prader–Willi, from the mother Angelman. This is <b>genomic imprinting</b>. <b>One gene:</b> achondroplasia (dominant), cystic fibrosis (recessive).</p>`],
    ['Prevention and early diagnosis', `<p>Folic acid before pregnancy, vaccination against rubella, good control of diabetes, no alcohol, and no harmful medicines. Tools for diagnosis are <b>ultrasound</b>, blood tests of the mother (for example AFP, free fetal DNA), <b>chorionic villus sampling</b> and <b>amniocentesis</b>.</p>`],
  ],
  keys: ['Weeks 1–2: mostly all or nothing. Weeks 3–8: most sensitive. Later: growth and function.', 'Major defects: ≈ 3 % of newborns.', 'Malformation = built wrong; disruption = destroyed; deformation = pressed; dysplasia = wrong tissue.', 'Alcohol → FAS; thalidomide → limbs; valproate → neural tube; rubella → eye, ear, heart.', 'Trisomy 21 Down, 18 Edwards, 13 Patau; 45,X Turner; 47,XXY Klinefelter.', 'Folic acid prevents neural tube defects.'],
  ask: [['Why are weeks 3–8 the most sensitive time?', 'In these weeks the organs are formed. Damage changes their structure, and each organ has its own sensitive days.'], ['What is the difference between a malformation and a disruption?', 'In a malformation the structure was never formed correctly. In a disruption it was formed normally and then destroyed, for example by amniotic bands.']],
},
];
export const CHAPTERS = LIST.map((c, i) => ({ ...c, no: i + 1 }));
