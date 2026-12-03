# Cardiovascular Midterm II coach – content part B (circulation and its control)
from cvmid_a import I, R, G, C

CH_E = {
 'id': 'circ', 'title': 'The circulation: vessels, pressure, flow', 'lec': 10, 'items': [
  I('circ-parts', 'Systemic and pulmonary circulation; functional parts (types of vessels)',
    'Name the functional types of blood vessels and the job of each one.',
    'The circulation has two circuits in series: the systemic circulation (left heart → body → right heart) and the pulmonary circulation (right heart → lungs → left heart). Both carry the same output per minute, but the pulmonary circuit works at a much lower pressure. '
    'Arteries carry blood under high pressure to the tissues; their elastic walls store energy in systole (Windkessel) and keep the flow going in diastole. '
    'Arterioles are the control valves: their thick smooth-muscle wall can close them or dilate them several-fold, so they set the resistance and decide how much blood each tissue gets. '
    'Capillaries are the exchange vessels: one layer of endothelium with pores. Venules collect blood from the capillaries. Veins carry blood back to the heart and are the main blood reservoir (capacitance vessels); their thin muscular walls can constrict.',
    ['Two circuits in series, same flow; pulmonary at low pressure', 'Arteries: high-pressure transport, elastic (Windkessel)', 'Arterioles: resistance vessels, control flow', 'Capillaries: exchange', 'Veins: return + reservoir (capacitance)'],
    '🧠 Arteries = highways, arterioles = traffic lights, capillaries = markets, veins = parking garage.',
    [R(10, 'the-vessels-and-their-jobs', 'The vessels and their jobs'), R(8, 'the-circulatory-system', 'The circulatory system'), G(10, 'vessels', 'Game: Vessels, flow and the cuff')]),
  I('circ-vols', 'Volumes and pressures in different parts of the circulation',
    'Where is most of the blood in the circulation, and how does the pressure fall along the systemic and pulmonary circuits?',
    'About 84 % of the blood is in the systemic circulation – 64 % in the veins, 13 % in the arteries and 7 % in arterioles and capillaries. The heart holds about 7 % and the pulmonary vessels about 9 %. '
    'In the systemic circuit the aortic pressure swings between 120 and 80 mmHg (mean about 100 mmHg). The biggest pressure drop happens in the arterioles. The capillary pressure is about 35 mmHg at the arterial end and 10 mmHg at the venous end (functional mean about 17 mmHg), and the pressure in the venae cavae and right atrium is about 0 mmHg. '
    'In the pulmonary circuit the pulmonary artery pressure is about 25/8 mmHg (mean 16 mmHg) and the pulmonary capillary pressure only about 7 mmHg.',
    ['Veins 64 %, arteries 13 %, arterioles+capillaries 7 %, heart 7 %, lungs 9 %', 'Aorta 120/80, mean 100 mmHg', 'Largest drop in arterioles', 'Capillary 35 → 10 mmHg; right atrium ≈ 0', 'Pulmonary artery 25/8 (mean 16), pulmonary capillary ≈ 7'],
    '🧠 “Two-thirds of the blood sleeps in the veins.”',
    [R(10, 'the-vessels-and-their-jobs', 'The vessels and their jobs'), R(10, 'flow-pressure-and-resistance', 'Flow, pressure and resistance')]),
  I('circ-velo', 'Cross-sectional area and velocity of blood flow',
    'How are cross-sectional area and velocity of blood related? Give the values for the aorta and the capillaries.',
    'Because the same volume flows through every level per minute, velocity = flow / total cross-sectional area. So where the total area is small the blood is fast, and where it is large the blood is slow. '
    'The aorta has an area of about 2.5 cm² and the blood moves at about 33 cm/s. All capillaries together have an area of about 2500 cm², so the blood moves only about 0.3 mm/s and stays in a capillary for 1–3 s – enough time for exchange. '
    'The veins have a larger total area than the arteries, so venous blood moves more slowly.',
    ['Velocity = flow / total cross-sectional area', 'Aorta ≈ 2.5 cm², ≈ 33 cm/s', 'Capillaries ≈ 2500 cm², ≈ 0.3 mm/s', 'Slow capillary flow (1–3 s transit) allows exchange'],
    '🧠 A river is fast in the gorge and slow in the wide lake.',
    [R(10, 'velocity-of-blood-flow', 'Velocity of blood flow')]),
  I('circ-pfr', 'Interrelationships of pressure, flow and resistance; determinants of resistance',
    'Write Ohm’s law for the circulation and Poiseuille’s law, and say what determines vascular resistance.',
    'Flow equals the pressure difference divided by the resistance (Q = ΔP / R) – this is Ohm’s law of the circulation. For the whole body: cardiac output = (mean arterial pressure − right atrial pressure) / total peripheral resistance. '
    'Poiseuille’s law: Q = π ΔP r⁴ / (8 η l). So resistance depends on the length of the vessel, the viscosity of the blood, and above all on the radius to the fourth power: if the radius doubles, the flow rises 16 times. That is why small changes of arteriolar diameter control the flow so powerfully. '
    'Resistances in series add up; in parallel the total resistance is smaller than any single one, so adding a new parallel organ lowers the total resistance. Viscosity rises with haematocrit (polycythaemia) and falls in anaemia. '
    'Normal flow is laminar; above a critical velocity (Reynolds number > 2000), in narrow or branching vessels, it becomes turbulent and noisy.',
    ['Q = ΔP / R; CO = (MAP − RAP) / TPR', 'Poiseuille: Q ∝ r⁴; R ∝ η·l / r⁴', 'Radius ×2 → flow ×16', 'Series: R adds; parallel: total R smaller', 'Viscosity ∝ haematocrit; turbulence when Reynolds > 2000'],
    '🧠 “Radius rules to the fourth.”',
    [R(10, 'flow-pressure-and-resistance', 'Flow, pressure and resistance'), R(10, 'what-makes-resistance-poiseuille-s-law', 'Poiseuille’s law'), R(10, 'laminar-and-turbulent-flow', 'Laminar and turbulent flow'), G(10, 'lab', 'Game: Hemodynamics lab')]),
  I('circ-ap', 'Arterial pressure pulsations: systolic, diastolic, pulse pressure, mean arterial pressure',
    'Define systolic, diastolic, pulse and mean arterial pressure, and name the two main factors that set the pulse pressure.',
    'Systolic pressure is the highest pressure during ejection (about 120 mmHg) and diastolic pressure the lowest before the next ejection (about 80 mmHg). Pulse pressure is their difference, about 40 mmHg. '
    'The pulse pressure depends mainly on the stroke volume and on the compliance of the arterial tree: pulse pressure ≈ stroke volume / arterial compliance. It rises with a larger stroke volume and with stiff arteries (atherosclerosis in older people, where the systolic pressure goes up). '
    'Mean arterial pressure is the average pressure over the cycle. Because diastole lasts longer, it is closer to the diastolic value: MAP ≈ diastolic + 1/3 pulse pressure ≈ 93 mmHg (about 100 mmHg in textbooks).',
    ['SP ≈ 120, DP ≈ 80, PP = SP − DP ≈ 40 mmHg', 'PP ≈ SV / arterial compliance', 'Stiff arteries (age) → ↑ SP and PP', 'MAP ≈ DP + 1/3 PP ≈ 93 mmHg'],
    '',
    [R(10, 'arterial-pressure-sp-dp-pp-and-map', 'Arterial pressure: SP, DP, PP and MAP'), G(10, 'lab', 'Game: Hemodynamics lab')]),
  I('circ-pulse', 'Arterial pulse; transmission of the pulse wave',
    'What is the arterial pulse, how fast does the pulse wave travel, and why does the pulse change its shape toward the periphery?',
    'Each ejection stretches the proximal aorta, and this pressure wave travels along the arterial wall – that is the pulse we feel. The wave is much faster than the blood itself: about 3–5 m/s in the aorta, 7–10 m/s in large arteries and 15–35 m/s in small arteries. The stiffer the wall, the faster the wave, so the velocity rises with age. '
    'Toward the periphery the pulsations are damped by the resistance of small vessels and the compliance of the vessels, so the capillaries get almost steady flow. In the large peripheral arteries the systolic pressure is even a little higher because of reflected waves. '
    'The pulse is examined for rate, rhythm, amplitude (filling) and tension; an irregular pulse can show arrhythmia, and a pulse deficit appears with premature beats or atrial fibrillation.',
    ['Pulse = pressure wave along arterial wall, faster than blood', 'Velocity: aorta 3–5 m/s, large arteries 7–10, small 15–35 m/s', 'Stiffer wall → faster wave (age)', 'Damping by resistance + compliance → steady capillary flow', 'Examine: rate, rhythm, amplitude, tension'],
    '',
    [R(10, 'measuring-blood-pressure-and-examining-the-pulse', 'Measuring BP and examining the pulse')]),
  I('circ-veins', 'Veins: functions, venous pressure, gravity, venous valves and venous pump, reservoir function',
    'What is the central venous pressure and what changes it? Explain the effect of gravity on venous pressure and how the venous pump protects the legs.',
    'The pressure in the right atrium (central venous pressure) is normally about 0 mmHg. It rises when the heart pumps weakly or when blood volume or venous tone increase, and falls when the heart pumps strongly or blood volume is low. Peripheral veins have a few mmHg more because of the resistance of the large veins where they are compressed. '
    'Gravity adds hydrostatic pressure: in a standing, motionless person the pressure in the foot veins is about +90 mmHg, while the sagittal sinus of the skull has a negative pressure (about −10 mmHg). '
    'The venous valves and the muscle pump protect the legs: every step squeezes the veins and the valves let the blood go only up, so in a walking person the foot vein pressure stays below about 20–25 mmHg. If the valves are incompetent, varicose veins and oedema develop; standing still for a long time can cause fainting. '
    'The veins are also the reservoir: when blood is lost, sympathetic venoconstriction mobilises blood from the veins of the spleen, liver, intestines and skin.',
    ['Central venous (RA) pressure ≈ 0 mmHg', 'Gravity: foot veins ≈ +90 mmHg standing still; sagittal sinus negative', 'Valves + muscle pump keep foot pressure < 20–25 mmHg when walking', 'Valve failure → varicose veins, oedema', 'Reservoir: spleen, liver, gut, skin veins; mobilised by sympathetic tone'],
    '🧠 Standing still = “pooling”, walking = “pumping”.',
    [R(11, 'venous-return', 'Venous return')]),
 ]}

CH_F = {
 'id': 'micro', 'title': 'Microcirculation and the lymphatic system', 'lec': None, 'items': [
  I('mic-struct', 'Structure of the microcirculation; types of capillaries',
    'Describe the structure of the microcirculation and the three types of capillaries with an example of each.',
    'Blood enters the microcirculation through a small artery that branches into arterioles and then metarterioles. Capillaries leave the metarterioles, and at their origin a ring of smooth muscle – the precapillary sphincter – opens and closes them (vasomotion), mainly in response to local O₂ needs. Blood leaves through venules. '
    'A capillary wall is a single layer of endothelium on a basement membrane, with intercellular clefts (pores) between the cells. '
    'Continuous capillaries have tight walls with small clefts (muscle, skin, lungs); in the brain the clefts are sealed by tight junctions, forming the blood–brain barrier. Fenestrated capillaries have “windows” for fast filtration (kidney glomeruli, intestine, endocrine glands). Discontinuous (sinusoidal) capillaries have wide gaps that let even cells and proteins pass (liver, spleen, bone marrow).',
    ['Arteriole → metarteriole → precapillary sphincter → capillary → venule', 'Vasomotion: sphincters open and close by local O₂ need', 'Wall: endothelium + basement membrane + clefts', 'Continuous (muscle, brain BBB), fenestrated (kidney, gut, endocrine), sinusoidal (liver, spleen, marrow)'],
    '🧠 “Continuous = closed, Fenestrated = windows, Sinusoidal = open doors.”', [], lec=None),
  I('mic-exch', 'Exchange of water and substances through the capillary membrane',
    'How do substances cross the capillary wall? Which route do lipid-soluble and water-soluble substances use?',
    'The most important way is diffusion, driven by concentration differences. Lipid-soluble substances such as O₂ and CO₂ diffuse straight through the endothelial cell membranes over the whole capillary surface, so they cross extremely fast. '
    'Water-soluble substances such as Na⁺, glucose and urea can only pass through the water-filled intercellular clefts (pores), so the bigger the molecule, the slower it passes; plasma proteins hardly pass at all. '
    'Water itself moves mainly by bulk flow (filtration and reabsorption) set by the Starling forces, and some large molecules cross by vesicles (transcytosis).',
    ['Main mechanism: diffusion along concentration gradients', 'Lipid-soluble (O₂, CO₂): through the whole cell membrane, very fast', 'Water-soluble (Na⁺, glucose): only through clefts/pores; size-limited', 'Proteins barely pass', 'Bulk flow of water by Starling forces; vesicles for large molecules'],
    '', []),
  I('mic-starling', 'Fluid filtration across capillaries: hydrostatic and osmotic forces, filtration coefficient',
    'Name the four Starling forces with their values and calculate the net filtration at the arterial and venous ends.',
    'Four forces move fluid across the capillary wall. The capillary hydrostatic pressure (about 30–35 mmHg at the arterial end, 10 mmHg at the venous end) pushes fluid out. The interstitial fluid pressure is slightly negative (about −3 mmHg), so it also pulls fluid out. The interstitial colloid osmotic pressure (about 8 mmHg) pulls fluid out. The plasma colloid osmotic (oncotic) pressure of the proteins (about 28 mmHg) holds fluid in. '
    'At the arterial end: outward 30 + 3 + 8 = 41 mmHg, inward 28 mmHg, net filtration about 13 mmHg out. At the venous end: outward 10 + 3 + 8 = 21 mmHg, inward 28 mmHg, net about 7 mmHg in. On average there is a small net filtration of about 0.3 mmHg, and this small excess (about 2 mL/min in the whole body) is returned by the lymph. '
    'The amount filtered is the net pressure times the capillary filtration coefficient (Kf), which reflects permeability and surface area. Oedema forms when capillary pressure rises (heart failure), plasma proteins fall (liver or kidney disease, malnutrition), permeability rises (inflammation) or lymph is blocked.',
    ['Out: capillary pressure 30→10, interstitial pressure −3, interstitial oncotic 8', 'In: plasma oncotic 28 mmHg', 'Arterial end net ≈ 13 out; venous end ≈ 7 in; mean ≈ 0.3 mmHg', 'Filtration = Kf × net pressure; excess removed by lymph', 'Oedema: ↑ Pc, ↓ plasma protein, ↑ permeability, lymph block'],
    '🧠 Hydrostatic Pushes, Oncotic Pulls back – “P out, O in”.', []),
  I('lym', 'Lymphatic system: formation of lymph, functions, types of lymph vessels',
    'How is lymph formed, how much is formed, what are the functions of the lymphatic system and the types of lymph vessels?',
    'Lymph is interstitial fluid that enters the lymphatic capillaries. Their endothelial cells overlap like flap valves and are held by anchoring filaments, so fluid and even proteins and particles can enter but cannot flow back. About 2–3 L of lymph (about 120 mL/h) are formed per day; most comes from the liver and intestines. '
    'Functions: it returns the excess filtered fluid and, very importantly, the proteins that leaked out of the capillaries (no other way back exists); it absorbs fats from the intestine (lacteals, chylomicrons); and it carries immune cells and antigens through the lymph nodes, which filter the lymph. It also keeps the interstitial pressure slightly negative. '
    'Types: lymphatic capillaries (initial lymphatics) → collecting lymph vessels with valves and smooth muscle → lymph trunks → the thoracic duct and the right lymphatic duct, which empty into the venous angles at the junction of the internal jugular and subclavian veins. '
    'Lymph moves by the intrinsic contraction of the lymph vessels (lymph pump) and by external compression from muscles, arterial pulsations and breathing.',
    ['Lymph capillaries: overlapping flap valves + anchoring filaments', '2–3 L/day (≈ 120 mL/h)', 'Returns proteins + fluid, absorbs fat, immune defence', 'Initial lymphatics → collecting vessels → trunks → thoracic duct / right lymphatic duct → venous angles', 'Lymph pump: intrinsic contraction + external compression'],
    '🧠 Lymph is the “protein rescue service”.', []),
 ]}

CH_G = {
 'id': 'local', 'title': 'Local and humoral control of blood flow', 'lec': None, 'items': [
  I('loc-acute', 'Vascular tone; acute local control; vasodilator theory and oxygen-lack theory',
    'What is vascular tone, and what are the two theories of acute local control of blood flow?',
    'Vascular tone is the continuous partial contraction of vascular smooth muscle. It comes from the muscle itself (basal, myogenic tone) and from the continuous sympathetic discharge. Because of this tone vessels can both dilate and constrict. '
    'Each tissue controls its own blood flow according to its metabolism. When metabolism rises or O₂ supply falls, the flow increases within seconds to minutes. '
    'The vasodilator theory: active cells release vasodilator substances – adenosine (very important in the heart), CO₂, H⁺ and lactic acid, K⁺, phosphate and histamine – which relax the arterioles and precapillary sphincters. '
    'The oxygen-lack (nutrient-lack) theory: smooth muscle needs O₂ to stay contracted, so when O₂ falls the vessels relax by themselves. Both probably work together, and the sphincters open and close rhythmically (vasomotion) according to the O₂ need.',
    ['Vascular tone = basal myogenic tone + sympathetic tone', 'Flow matches metabolism (active hyperaemia)', 'Vasodilator theory: adenosine, CO₂, H⁺, lactate, K⁺, phosphate, histamine', 'O₂-lack theory: smooth muscle relaxes without O₂', 'Reactive hyperaemia after blockage'],
    '🧠 Hungry tissue “opens its own door”.', []),
  I('loc-auto', 'Autoregulation of blood flow: metabolic and myogenic mechanisms',
    'What is autoregulation of blood flow, in which pressure range does it work, and what are its two mechanisms?',
    'Autoregulation is the ability of a tissue to keep its blood flow nearly constant when the arterial pressure changes, roughly between 70 and 175 mmHg (brain and kidney are especially good). '
    'Metabolic mechanism: when pressure rises, more flow washes out the vasodilator substances and brings more O₂, so the vessels constrict back and flow returns toward normal; the reverse happens when pressure falls. '
    'Myogenic mechanism: sudden stretch of a small vessel opens stretch-sensitive cation channels in its smooth muscle, the cell depolarises and contracts. So a rise in pressure leads to constriction, independent of the nerves. '
    'Special mechanisms exist in the kidney (tubuloglomerular feedback) and brain (CO₂ and H⁺). Long-term control changes the number and size of vessels (angiogenesis via VEGF when tissues are hypoxic).',
    ['Constant flow despite pressure ≈ 70–175 mmHg', 'Metabolic: wash-out/accumulation of vasodilators and O₂', 'Myogenic: stretch → smooth muscle depolarisation → constriction', 'Kidney: tubuloglomerular feedback; brain: CO₂/H⁺', 'Long term: angiogenesis (VEGF)'],
    '🧠 Stretched vessel = “squeezes back”.', []),
  I('loc-endo', 'Control of blood flow by endothelial factors',
    'Which substances does the endothelium release to control vessel tone, and how does nitric oxide work?',
    'The endothelium is an active organ. When the blood flow and the shear stress on the vessel wall increase, and with acetylcholine, bradykinin or histamine, the endothelial cells activate endothelial NO synthase. Nitric oxide diffuses into the smooth muscle, activates guanylyl cyclase, raises cGMP and relaxes the muscle. This lets the upstream arteries dilate when flow through the small vessels rises (flow-mediated dilation). Nitroglycerin works by releasing NO. '
    'The endothelium also releases prostacyclin (vasodilator, inhibits platelets) and endothelium-derived hyperpolarising factor. '
    'On the other side, damaged endothelium releases endothelin, one of the most powerful vasoconstrictors, which helps to stop bleeding from injured vessels. Endothelial dysfunction (less NO) occurs in hypertension, atherosclerosis and diabetes.',
    ['Shear stress, ACh, bradykinin → eNOS → NO', 'NO → guanylyl cyclase → cGMP → relaxation', 'Prostacyclin: dilation + anti-platelet', 'Endothelin: strong vasoconstrictor (injury)', 'Dysfunction in hypertension, atherosclerosis, diabetes'],
    '🧠 NO says “nice and open”, endothelin says “ends it”.', []),
  I('loc-hum', 'Humoral control of the circulation: vasoconstrictor and vasodilator agents',
    'List the main humoral vasoconstrictors and vasodilators and their source.',
    'Vasoconstrictors: noradrenaline and adrenaline from sympathetic nerves and the adrenal medulla (α1 receptors; adrenaline at low doses dilates muscle and liver vessels through β2). Angiotensin II, formed through the renin–angiotensin system, constricts small arterioles strongly and raises total peripheral resistance. Vasopressin (ADH) from the posterior pituitary is even more potent and is important after severe haemorrhage. Endothelin from damaged endothelium. '
    'Vasodilators: bradykinin (formed by kallikrein, also raises capillary permeability), histamine from mast cells and basophils (dilates arterioles and makes capillaries leaky – causes oedema in allergy), atrial natriuretic peptide, nitric oxide and prostacyclin. '
    'Ions also act: Ca²⁺ constricts; K⁺, Mg²⁺, H⁺ (low pH), CO₂ and acetate/citrate dilate (except H⁺ and CO₂ have special strong effects in the brain).',
    ['Constrictors: NE/E (α1), angiotensin II, vasopressin (ADH), endothelin', 'Adrenaline β2 → dilation in muscle, liver', 'Dilators: bradykinin, histamine, ANP, NO, prostacyclin', 'Histamine/bradykinin also ↑ capillary permeability', 'Ions: Ca²⁺ constricts; K⁺, Mg²⁺, H⁺, CO₂ dilate'],
    '🧠 Constrictors “NAVE” – Noradrenaline, Angiotensin II, Vasopressin, Endothelin.', []),
 ]}
