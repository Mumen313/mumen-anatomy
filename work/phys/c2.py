"""Colloquium 2 lecture videos L8–L14: figures + specs.  python3 work/phys/c2.py"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figs import chain, compare, cycle, GOLD, BLUE, RED, GREEN, PURP
from lib import title, card, fig, lst, quiz, answer, write

# ---------------------------------------------------------------- figures
chain('l8_cond', ['SA node\n≈ 100 /min', 'atria\ngap\njunctions', 'AV node\ndelay 0.1 s', 'His bundle\n→ branches', 'Purkinje\nfast', 'ventricles\ncontract\ntogether'],
      cols=[GOLD, BLUE, RED, GREEN, GREEN, BLUE], fs=15)
chain('l8_ecc', ['L-type Ca²⁺\na little\nCa²⁺ in', 'ryanodine\nreceptor\nCICR', 'lots of Ca²⁺\nfrom the SR', 'troponin C\n→ contraction', 'SERCA + Na⁺/Ca²⁺\nexchanger\n→ relaxation'], cols=[GREEN, BLUE, GREEN, GOLD, RED])
compare('l8_ans', ['', 'sympathetic', 'vagus'], [
    ['transmitter', 'noradrenaline → β1', 'acetylcholine → M2'], ['messenger', 'cAMP ↑', 'cAMP ↓, K⁺ out'],
    ['pacemaker', 'steeper slope', 'flatter slope'], ['effect', 'faster, stronger', 'slower (rules at rest)']], hcols=(RED, GREEN))
compare('l9_arr', ['', 'ECG sign', 'meaning'], [
    ['PVC', 'no P, wide bizarre QRS', 'beat starts in the ventricle'], ['atrial fibrillation', 'no P, irregularly irregular', 'stroke risk'],
    ['1st degree AV block', 'PR > 0.20 s', 'slow AV node'], ['Mobitz II', 'PR constant, QRS suddenly drops', 'dangerous – pacemaker'],
    ['3rd degree block', 'P and QRS independent', 'escape rhythm'], ['infarction', 'ST ↑ → Q waves → T inversion', 'necrosis']], colw=[26, 45, 45], fs=14, hcols=(GOLD, BLUE))
chain('l9_rate', ['paper 25 mm/s', 'small box\n0.04 s', 'big box\n0.2 s', 'HR = 300 ÷\nbig boxes\nbetween R–R'], cols=[BLUE, BLUE, BLUE, GOLD])
compare('l10_vol', ['', 'value', 'meaning'], [['EDV', '≈ 120 ml', 'full ventricle, end of diastole'], ['ESV', '≈ 50 ml', 'what stays after ejection'],
    ['stroke volume', '≈ 70 ml', 'EDV − ESV'], ['ejection fraction', '55 – 60 %', 'SV ÷ EDV']], hcols=(GOLD, BLUE))
compare('l10_res', ['', 'Poiseuille', 'what it means'], [['R = 8 η L / π r⁴', 'radius to the 4th power', 'half the radius → 16 × resistance'],
    ['arterioles', 'main resistance vessels', 'they set the TPR and the BP'], ['flow = ΔP / R', 'Ohm’s law of the circulation', 'MAP ≈ CO × TPR'],
    ['laminar → turbulent', 'Reynolds > 2000', 'murmurs, Korotkoff sounds']], colw=[30, 40, 46], hcols=(GOLD, BLUE))
from figs import formula
formula('l11_co', ['heart rate\n≈ 70 /min', '×', 'stroke volume\n≈ 70 ml', '=', 'cardiac output\n≈ 5 L/min'], [RED, GOLD, BLUE, GOLD, GREEN], 'cardiac index = cardiac output ÷ body surface area')
compare('l11_sv', ['', 'preload', 'contractility', 'afterload'], [['what', 'stretch before\ncontraction (EDV)', 'force at the\nsame stretch', 'pressure to open\nthe aortic valve'],
    ['raised by', 'venous return,\nblood volume', 'sympathetic,\nadrenaline, Ca²⁺', 'hypertension,\naortic stenosis'], ['effect on SV', '↑ (Frank–Starling)', '↑ (ESV ↓)', '↓ (ESV ↑)']],
    colw=[22, 31, 31, 32], fs=14, hcols=(BLUE, GREEN, RED))
lst_vr = None
chain('l11_vr', ['muscle pump\n(+ valves)', 'breathing pump\n(chest pressure ↓)', 'venous tone\n(sympathetic)', 'more blood\nreturns', 'more preload\n→ more CO'], cols=[BLUE, BLUE, BLUE, GOLD, GREEN])
compare('l12_cap', ['', 'continuous', 'fenestrated', 'sinusoidal'], [['wall', 'tight endothelium', 'windows (pores)', 'big gaps,\nno full basement membrane'],
    ['where', 'muscle, skin,\nlung, brain', 'kidney, gut, glands', 'liver, spleen,\nbone marrow'], ['lets through', 'small molecules', 'fluid quickly', 'even cells\nand proteins']],
    colw=[18, 32, 32, 34], fs=14, hcols=(BLUE, GOLD, RED))
lst_oed = None
chain('l12_lymph', ['interstitial\nfluid', 'lymph\ncapillaries\n(flap valves)', 'lymph nodes\n(filter)', 'thoracic duct', 'left venous angle\n→ blood'], cols=[BLUE, GREEN, GOLD, GREEN, RED])
chain('l13_meta', ['muscle\nworks', 'O₂ ↓  CO₂ ↑\nH⁺ K⁺ adenosine\nlactate ↑', 'arterioles\ndilate', 'flow ↑\n(up to 20 ×)', 'metabolites\nwashed out'], loop='metabolic control: flow matches the needs', cols=[GOLD, RED, GREEN, GREEN, BLUE])
compare('l13_endo', ['', 'dilate', 'constrict'], [['endothelium', 'NO (→ cGMP), prostacyclin', 'endothelin-1 (strongest)'], ['autacoids', 'bradykinin, histamine, adenosine', 'thromboxane A2'],
    ['nerves', 'less sympathetic firing', 'sympathetic α1'], ['hormones', 'ANP; adrenaline on β2', 'angiotensin II, ADH, adrenaline on α1']], hcols=(GREEN, RED))
compare('l13_ex', ['', 'blood flow in exercise', 'why'], [['skeletal muscle', '↑↑ up to 20 ×', 'local metabolites, β2'], ['heart', '↑ 3 – 4 ×', 'adenosine'],
    ['skin', '↑ later', 'heat loss'], ['gut, kidney', '↓', 'sympathetic constriction'], ['brain', '= constant', 'autoregulation']], hcols=(GOLD, BLUE))
chain('l14_baro', ['BP ↑', 'carotid sinus (IX)\naortic arch (X)\nfire more', 'NTS in the\nmedulla', 'vagus ↑\nsympathetic ↓', 'HR ↓ SV ↓\nTPR ↓ veins relax'], loop='BP falls back toward normal', cols=[RED, BLUE, GOLD, GREEN, GREEN])
chain('l14_raas', ['BP ↓\nkidney\nperfusion ↓', 'renin', 'angiotensinogen\n→ angiotensin I', 'ACE (lung)\n→ angiotensin II', 'vasoconstriction\naldosterone · ADH\nthirst → BP ↑'], cols=[RED, GOLD, BLUE, BLUE, GREEN])
compare('l14_hem', ['', 'after a haemorrhage', 'what happens'], [['seconds', 'baroreflex', 'HR, contractility, TPR, venous tone ↑'], ['minutes – hours', 'capillary fluid shift', 'fluid moves into the blood'],
    ['hours – days', 'RAAS, ADH, thirst', 'salt and water kept, drinking'], ['days – weeks', 'kidney, bone marrow', 'volume and red cells restored']], colw=[22, 40, 54], hcols=(GOLD, BLUE))

# ---------------------------------------------------------------- L8
write(8, 'Cardiac Muscle and the Conduction System', [
 title(8, 'Cardiac Muscle and the Conduction System', 2, 'Lecture eight. Cardiac muscle and the conduction system, the electrical life of the heart.'),
 card('bq', 'The big question', 'Your heart beats 100,000 times a day without being told. Where does each beat start, how does it spread in the right order – and why can the heart never cramp?',
      'Your heart beats about one hundred thousand times a day, and nobody tells it to. Where does each beat start, how does it spread in exactly the right order, and why can the heart never cramp like a skeletal muscle?'),
 lst('muscle', 'A special muscle', [['Striated, one nucleus, many mitochondria', 'striated'], ['Intercalated discs: desmosomes hold, gap junctions conduct', 'intercalated'],
     ['Functional syncytium: atria and ventricles each contract as one', 'syncytium'], ['99 % contractile cells, 1 % autorhythmic cells', 'autorhythmic']],
     'Cardiac muscle is striated like skeletal muscle, but each cell has one nucleus and very many mitochondria. Cells are joined by intercalated discs: desmosomes hold them together and gap junctions pass the current. So the atria, and the ventricles, each contract as one unit, a functional syncytium. Most cells contract, and about one percent are autorhythmic and make the rhythm.'),
 fig('cond', 'The conduction system', 'l8_cond',
     'The beat starts in the sinoatrial node, about one hundred times a minute. It spreads through the atria and reaches the atrioventricular node, where it is delayed by about a tenth of a second, so the ventricles can fill. Then it races through the bundle of His, the bundle branches and the Purkinje fibres, so all ventricular cells contract together. The fastest pacemaker wins, and this is sinus rhythm.'),
 fig('aps', 'Two kinds of action potential', 'ap_cardiac',
     'Ventricular cells rest at minus ninety. Sodium rushes in for the upstroke. Then comes the plateau, where calcium flows in while potassium flows out, and finally potassium repolarizes the cell. Pacemaker cells have no stable rest. The funny current, a sodium current that opens when the cell is negative, and T type calcium channels slowly raise the voltage to threshold, and L type calcium channels make the upstroke. The steeper this slope, the faster the heart.'),
 lst('refr', 'Why the heart never cramps', [['The plateau makes the AP last 250 – 300 ms', 'plateau'], ['Absolute refractory period ≈ the whole contraction', 'absolute'],
     ['No summation, no tetanus – it must relax and fill', 'tetanus'], ['Extra beat in diastole → extrasystole + compensatory pause', 'extrasystole']],
     'Because of the plateau, the cardiac action potential lasts two hundred fifty to three hundred milliseconds. The absolute refractory period lasts about as long as the contraction itself. So a new beat cannot start before the heart relaxes, there is no summation and no tetanus, and the heart always has time to fill. An extra stimulus in diastole gives an extrasystole followed by a compensatory pause.'),
 fig('ecc', 'Calcium makes the beat', 'l8_ecc',
     'Contraction starts with a little calcium entering through L type channels. This calcium opens the ryanodine receptors and releases much more calcium from the reticulum. That is calcium induced calcium release. Calcium binds troponin C and the cell contracts. For relaxation, the SERCA pump and the sodium calcium exchanger remove it. Since the heart cannot recruit or tetanize, its force depends on how much calcium is inside.'),
 fig('ans', 'Nerves change rate and force', 'l8_ans',
     'Sympathetic nerves release noradrenaline on beta one receptors. Cyclic A M P rises, the pacemaker slope gets steeper, more calcium enters, and the heart beats faster and stronger. The vagus releases acetylcholine on M two receptors, opens potassium channels and flattens the slope, so the heart slows. At rest the vagus dominates. Without any nerves, the heart would beat about one hundred times a minute.'),
 card('hook', 'Remember it like this', 'SA node = the conductor, AV node = the traffic light that pauses, His–Purkinje = the motorway. The plateau is a lock that stops the heart from cramping.',
      'Picture an orchestra. The sinoatrial node is the conductor. The atrioventricular node is a traffic light that makes everyone pause, and the His Purkinje system is the motorway to the ventricles. The long plateau is a lock that never lets the heart cramp.'),
 quiz('Why is the delay in the AV node useful?', 'Quick check. Why is the delay in the atrioventricular node useful?'),
 answer('The atria contract first and fill the ventricles before the ventricles contract.', 'It lets the atria contract first and finish filling the ventricles, before the ventricles contract.'),
])

# ---------------------------------------------------------------- L9
write(9, 'The Electrocardiogram', [
 title(9, 'The Electrocardiogram', 2, 'Lecture nine. The electrocardiogram, reading the heart from the skin.'),
 card('bq', 'The big question', 'A few sticky electrodes and a wavy line tell a doctor the heart rate, the rhythm, a block – even a heart attack. How is that possible?',
      'A doctor puts a few sticky electrodes on your skin, and seconds later she prints a wavy line. From it she can tell your heart rate, your rhythm, whether a signal is blocked, and even whether you are having a heart attack. How is that possible?'),
 lst('what', 'What the ECG records', [['The sum of all cardiac potentials, seen from the skin', 'sum'], ['About 1 mV instead of 100 mV', 'tiny'],
     ['Segment = flat line between waves; interval = wave + segment', 'segment']],
     'The ECG records the sum of all the electrical activity of the heart, carried through the body fluids to the skin. It is tiny, about one millivolt, compared with the hundred millivolts of a single cell. Remember the words: a segment is the flat line between waves, and an interval is a wave plus a segment.'),
 fig('waves', 'Every wave has a meaning', 'ecg',
     'The P wave is the depolarization of the atria. The P R interval shows the delay in the A V node, normally zero point one two to zero point two seconds. The Q R S complex is the depolarization of the ventricles, shorter than zero point one second. The S T segment is the plateau, so it is flat. The T wave is ventricular repolarization, and Q T covers the whole ventricular action potential.'),
 lst('leads', 'Twelve leads, twelve viewpoints', [['6 limb leads (I, II, III, aVR, aVL, aVF) – frontal plane', 'limb'],
     ['Einthoven: I = RA→LA, II = RA→LL, III = LA→LL; II = I + III', 'einthoven'], ['6 chest leads V1 – V6 – horizontal plane', 'chest'], ['Toward the positive pole → upward wave', 'toward']],
     'Twelve leads look at the heart from twelve directions. Six limb leads look in the frontal plane. Einthoven’s triangle gives lead one from right arm to left arm, lead two from right arm to left leg, lead three from left arm to left leg. Six chest leads look in the horizontal plane. The rule: when the current moves toward the positive electrode, the wave goes up.'),
 fig('rate', 'Reading the paper', 'l9_rate',
     'The paper runs at twenty five millimetres per second. One small box is zero point zero four seconds, one big box is zero point two seconds. To get the heart rate, divide three hundred by the number of big boxes between two R waves. Four big boxes means seventy five beats per minute.'),
 lst('axis', 'Rhythm and axis', [['Sinus rhythm: P before every QRS, 60 – 100 /min', 'sinus rhythm'], ['Normal axis −30° to +90°', 'axis'],
     ['Quick test: lead I and aVF both positive → normal', 'quick']],
     'Sinus rhythm means a P wave before every Q R S and a rate of sixty to one hundred. The axis is the main direction of ventricular depolarization, normally between minus thirty and plus ninety degrees. A quick test: if lead one and lead a V F are both positive, the axis is normal.'),
 fig('arr', 'When something goes wrong', 'l9_arr',
     'Now the abnormal. A premature ventricular beat has no P wave and a wide, bizarre Q R S. Atrial fibrillation has no P waves and an irregularly irregular rhythm. In first degree block the P R interval is longer than zero point two seconds. In Mobitz two, P R stays the same and suddenly a Q R S drops. In third degree block, atria and ventricles beat independently. And infarction evolves from S T elevation to Q waves and T inversion.'),
 lst('mi', 'Ischaemia, injury, necrosis', [['Ischaemia → ST depression or T inversion', 'ischaemia'], ['Injury → ST elevation', 'injury'],
     ['Necrosis → pathological Q wave (> 0.04 s)', 'necrosis'], ['Potassium: high → peaked T, low → flat T', 'potassium']],
     'Remember three stages of damage. Ischaemia gives S T depression. Injury gives S T elevation. Necrosis leaves a pathological Q wave, wider than zero point zero four seconds. And potassium shows on the T wave: high potassium makes it peaked, low potassium makes it flat.'),
 card('hook', 'Remember it like this', 'P = the atria clap, QRS = the ventricles clap, T = the ventricles rest. The PR interval is the AV node holding its breath.',
      'Remember it as a clapping game. P, the atria clap. Q R S, the ventricles clap loudly. T, the ventricles take a rest. And the P R interval is the A V node holding its breath in between.'),
 quiz('An ECG shows 5 big boxes between two R waves. What is the heart rate?', 'Quick check. There are five big boxes between two R waves. What is the heart rate?'),
 answer('300 ÷ 5 = 60 beats per minute.', 'Three hundred divided by five: sixty beats per minute.'),
])

# ---------------------------------------------------------------- L10
write(10, 'The Cardiac Cycle and Haemodynamics', [
 title(10, 'The Cardiac Cycle and Haemodynamics', 2, 'Lecture ten. The cardiac cycle, and how blood flows through the vessels.'),
 card('bq', 'The big question', 'The heart has no eyes – how does it open and close its four valves at exactly the right moment? Where does “lub-dub” come from – and what decides the blood pressure?',
      'The heart has no brain and no eyes. So how does it open and close its four valves at exactly the right moment, a hundred thousand times a day? Where does the lub dub come from? And what decides your blood pressure?'),
 lst('rules', 'Two rules', [['Electrical comes first, mechanical follows', 'electrical'], ['Blood flows from high to low pressure; valves are passive doors', 'passive'],
     ['At 75 /min: 0.8 s = 0.3 s systole + 0.5 s diastole', 'systole']],
     'Two rules explain the whole cycle. First, the electrical event always comes before the mechanical one. Second, blood flows from high to low pressure, and the valves are passive doors, pushed open and shut by pressure. At seventy five beats per minute one cycle lasts zero point eight seconds: zero point three of systole and zero point five of diastole.'),
 fig('wig', 'Four phases', 'wiggers',
     'Follow the left ventricle. One: it contracts with all valves closed, the mitral valve has just shut with the first heart sound, so pressure rises but volume stays the same. Two: when its pressure passes the aorta at about eighty, the aortic valve opens and about seventy millilitres are ejected, with a peak of one hundred twenty. Three: when it falls below the aorta, the aortic valve closes, the second heart sound, and it relaxes with all valves closed. Four: the mitral valve opens and the ventricle fills.'),
 fig('vol', 'Volumes to know', 'l10_vol',
     'At the end of diastole the ventricle holds about one hundred twenty millilitres, the end diastolic volume. After ejection about fifty stay behind, the end systolic volume. So the stroke volume is seventy, and the ejection fraction is about fifty five to sixty percent. Most filling happens early and passively. The atrial kick adds only ten to fifteen percent at rest, but more at high heart rates.'),
 lst('sounds', 'Heart sounds and murmurs', [['S1: AV valves close – start of systole', 'first'], ['S2: aortic and pulmonary valves close – end of systole', 'second'],
     ['S3: rapid filling (normal in the young), S4: stiff ventricle', 'third'], ['Murmur = turbulence: stenosis or insufficiency', 'murmur']],
     'The first heart sound is the closing of the atrioventricular valves at the start of systole. The second is the closing of the aortic and pulmonary valves at its end. A third sound comes from rapid filling and is normal in young people, a fourth means a stiff ventricle. A murmur is turbulent flow, through a narrow valve or one that leaks.'),
 fig('pv', 'The pressure–volume loop', 'pvloop',
     'Draw pressure against volume and one beat becomes a loop. Filling along the bottom, isovolumetric contraction straight up, ejection across the top, and isovolumetric relaxation straight down. The width of the loop is the stroke volume, and the area is the stroke work. Pressure work costs the heart much more oxygen than volume work, which is why high blood pressure is so tiring for it.'),
 fig('res', 'Flow and resistance', 'l10_res',
     'Out in the vessels, flow equals pressure difference divided by resistance. For the whole body: cardiac output times total peripheral resistance gives the mean arterial pressure. Resistance follows Poiseuille’s law and depends on the radius to the fourth power. Halve the radius, and resistance rises sixteen times. That is why the small arterioles control the resistance, and the blood pressure.'),
 fig('bp', 'Arterial pressure', 'bp_profile',
     'The elastic aorta stores energy in systole and recoils in diastole, so pressure stays between one hundred twenty and eighty. The pulse pressure is forty, and the mean pressure is diastolic plus one third of the pulse pressure, about ninety three. The steepest fall is in the arterioles. With a cuff, the first Korotkoff sound marks systolic pressure, and the sound disappears at diastolic pressure.'),
 card('hook', 'Remember it like this', 'Valves are doors that only obey pressure. Lub = the AV doors slam (S1), dub = the outflow doors slam (S2).',
      'Remember: the valves are doors that only obey pressure, never a brain. Lub is the slam of the atrioventricular doors. Dub is the slam of the outflow doors.'),
 quiz('EDV is 140 ml and ESV is 70 ml. What are the stroke volume and the ejection fraction?', 'Quick check. End diastolic volume is one hundred forty, end systolic volume is seventy. What are the stroke volume and the ejection fraction?'),
 answer('SV = 140 − 70 = 70 ml; EF = 70 ÷ 140 = 50 %.', 'The stroke volume is seventy millilitres, and the ejection fraction is seventy divided by one hundred forty, fifty percent.'),
])

# ---------------------------------------------------------------- L11
write(11, 'Cardiac Output', [
 title(11, 'Cardiac Output', 2, 'Lecture eleven. Cardiac output, how much blood the heart pumps, and how it adapts.'),
 card('bq', 'The big question', 'At rest the heart pumps 5 litres a minute; in a sprint up to 25. Where do the extra litres come from – and why do both ventricles always pump the same?',
      'At rest your heart pumps about five litres of blood a minute. In a sprint it can pump twenty five. Where do these extra litres come from, and why do the two ventricles always pump exactly the same amount?'),
 fig('co', 'The formula', 'l11_co',
     'Cardiac output is heart rate times stroke volume. Seventy beats times seventy millilitres is about five litres per minute. Divided by body surface area it becomes the cardiac index. So there are only two ways to raise output: beat faster, or eject more with every beat.'),
 lst('hr', 'Heart rate', [['Sympathetic ↑ (β1), vagus ↓ (M2)', 'sympathetic'], ['Also adrenaline, thyroid hormone, temperature', 'thyroid'],
     ['Above ≈ 180 /min diastole is too short → output falls', 'eighty beats']],
     'Heart rate is set by the autonomic nerves: sympathetic nerves speed it up, the vagus slows it down. Adrenaline, thyroid hormone and a higher temperature raise it too. But above about one hundred eighty beats per minute, diastole becomes too short to fill the ventricles, and output falls again.'),
 fig('sv', 'Three things set the stroke volume', 'l11_sv',
     'Stroke volume depends on three things. Preload is the stretch of the ventricle before it contracts, its end diastolic volume. Contractility is the force at the same stretch, raised by sympathetic nerves, adrenaline and calcium. Afterload is the pressure the ventricle must overcome to open the aortic valve. More preload and more contractility raise stroke volume, more afterload lowers it.'),
 fig('fs', 'The Frank–Starling law', 'starling',
     'The Frank Starling law says: the more the heart is filled, the stronger it contracts. More stretch brings the filaments to a better overlap and makes them more sensitive to calcium. This law balances the two ventricles beat by beat. If the right ventricle pumps a little more, the left one is filled more and simply pumps the extra blood out. A sympathetic drive lifts the whole curve, and a failing heart has a flat one.'),
 fig('pvv', 'Seen on the loop', 'pv_variants',
     'On the pressure volume loop you can see all three. More preload makes the loop wider, so stroke volume rises. More afterload makes the ventricle stop earlier, the end systolic volume rises and stroke volume falls. More contractility lets it empty further, the end systolic volume falls and stroke volume rises.'),
 fig('vr', 'What brings the blood back', 'l11_vr',
     'In the long run the heart can only pump what comes back to it, so cardiac output equals venous return. The skeletal muscle pump squeezes the veins, and the valves keep the blood moving toward the heart. Breathing helps, because pressure in the chest falls with every inspiration. And sympathetic tone tightens the veins. More return means more preload, and more output.'),
 lst('meas', 'Measuring and changing it', [['Fick: CO = O₂ uptake ÷ (arterial − venous O₂)', 'fick'], ['Up: exercise, pregnancy, anaemia, hyperthyroidism', 'exercise'],
     ['Down: heart failure, blood loss, standing up suddenly', 'heart failure']],
     'We can measure output with the Fick principle: oxygen uptake divided by the difference between arterial and venous oxygen. Output rises in exercise, pregnancy, anaemia and hyperthyroidism. It falls in heart failure, after blood loss, and for a moment when you stand up suddenly and blood pools in your legs.'),
 card('hook', 'Remember it like this', 'The heart is an obedient pump: what comes back, goes out. Fill the balloon more, and it shoots back harder (Frank–Starling).',
      'Remember the heart as an obedient pump: whatever comes back, goes out. Like a balloon, the more you fill it, the harder it shoots the air back. That is Frank Starling.'),
 quiz('A transplanted heart has no nerves. How can it still raise its output in exercise?', 'Quick check. A transplanted heart has no nerves at all. How can it still raise its output during exercise?'),
 answer('More venous return stretches it (Frank–Starling), and circulating adrenaline acts on its β1 receptors.', 'More venous return stretches it, so Frank Starling raises the stroke volume, and adrenaline from the blood acts on its beta one receptors.'),
])

# ---------------------------------------------------------------- L12
write(12, 'Microcirculation and the Lymphatic System', [
 title(12, 'Microcirculation and the Lymphatic System', 2, 'Lecture twelve. The microcirculation and the lymphatic system, where blood finally meets the cells.'),
 card('bq', 'The big question', 'Every day 20 litres of fluid leave your capillaries. Why don’t you swell up like a balloon – and what happens when you do?',
      'Every day about twenty litres of fluid leave your capillaries and enter the tissues. Why do you not swell up like a balloon, and what happens when you do?'),
 lst('unit', 'The microcirculatory unit', [['Arteriole → metarteriole → capillaries → venule', 'arteriole'], ['Precapillary sphincters open and close the beds', 'sphincters'],
     ['Huge total area, slowest flow – time for exchange', 'slowest']],
     'Blood reaches the cells through a microcirculatory unit: an arteriole, a metarteriole, a network of capillaries and a venule. Small precapillary sphincters open and close the capillary beds. Capillaries have by far the largest total cross section, so blood flows slowest here, and there is time for exchange.'),
 fig('cap', 'Three kinds of capillaries', 'l12_cap',
     'There are three kinds of capillaries. Continuous capillaries have a tight wall, in muscle, skin, lung and brain. Fenestrated capillaries have little windows for fast fluid exchange, in the kidney, gut and glands. Sinusoids have big gaps, so even cells and proteins pass, in the liver, spleen and bone marrow.'),
 lst('ex', 'Three ways of exchange', [['Diffusion – the most important: O₂, CO₂ through the cells; glucose, ions through the pores', 'diffusion'],
     ['Vesicles – transcytosis of big molecules', 'vesicles'], ['Bulk flow – filtration and reabsorption of fluid', 'bulk flow']],
     'Substances cross in three ways. Diffusion is the most important: oxygen and carbon dioxide go straight through the cells, glucose and ions go through the water filled pores. Big molecules can be carried across in vesicles. And bulk flow moves fluid out and in, driven by pressure.'),
 fig('starling', 'Starling forces', 'capillary',
     'Bulk flow follows the Starling forces. Capillary blood pressure pushes fluid out, from about thirty five at the arterial end to seventeen at the venous end. Plasma proteins pull fluid in with an oncotic pressure of about twenty five. So at the arterial end the net pressure is about plus ten and fluid leaves, and at the venous end it is about minus eight and fluid returns. Twenty litres go out, about seventeen come back, and three litres a day are left over.'),
 fig('lymph', 'The lymphatic drain', 'l12_lymph',
     'These three litres, with the proteins that escaped, are collected by the lymph capillaries. Their flap valves let fluid in but not out. Lymph is filtered in the lymph nodes, flows through the thoracic duct, and returns to the blood at the left venous angle. Lymph also carries fat from the gut and brings immune cells to the nodes.'),
 lst('oedema', 'Four causes of oedema', [['Capillary pressure ↑: heart failure, venous thrombosis', 'heart failure'], ['Plasma proteins ↓: liver disease, kidney loss, hunger', 'proteins'],
     ['Capillaries leak: inflammation, allergy, burns', 'inflammation'], ['Lymph blocked: tumour, surgery, filariasis', 'blocked']],
     'When this balance fails, fluid collects in the tissues, and that is oedema. There are four causes. Higher capillary pressure, as in heart failure. Fewer plasma proteins, as in liver or kidney disease. Leaky capillaries, as in inflammation and burns. Or blocked lymph vessels, after a tumour or surgery.'),
 lst('organs', 'Lymphoid organs', [['Lymph nodes filter lymph', 'lymph nodes'], ['Spleen filters blood and removes old red cells', 'spleen'],
     ['Thymus trains T cells; MALT guards the mucosa', 'thymus']],
     'The lymphatic system also has organs. Lymph nodes filter lymph. The spleen filters blood and removes old red cells. The thymus trains the T cells, and the lymphoid tissue of the mucosa guards the gut and airways.'),
 card('hook', 'Remember it like this', 'A leaky garden hose in a lawn: water seeps out along the hose, the soil soaks most of it back – and drain pipes (lymph) take the rest.',
      'Picture a leaky garden hose lying in a lawn. Water seeps out along its length, most of it soaks back in further along, and drain pipes under the lawn take the rest away. Those drain pipes are your lymph vessels.'),
 quiz('Why does a low plasma albumin cause oedema?', 'Quick check. Why does a low plasma albumin cause oedema?'),
 answer('Lower oncotic pressure → more filtration, less reabsorption → fluid stays in the tissues.', 'With less albumin the oncotic pressure falls, so more fluid is filtered and less is reabsorbed, and it stays in the tissues.'),
])

# ---------------------------------------------------------------- L13
write(13, 'Regulation of Blood Flow and the Coronary Circulation', [
 title(13, 'Regulation of Blood Flow and the Coronary Circulation', 2, 'Lecture thirteen. How blood flow is sent where it is needed, and the circulation of the heart itself.'),
 card('bq', 'The big question', 'When you run, muscle flow rises 20 ×, gut and kidney flow falls, and the brain gets exactly the same. Who sends the blood where it is needed?',
      'When you start running, blood flow to your leg muscles rises up to twenty times, flow to your gut and kidneys falls, and your brain gets exactly the same as before. Who sends the blood where it is needed?'),
 lst('tone', 'Vascular tone', [['Arterioles are always partly contracted = vascular tone', 'tone'], ['Local control: metabolism, stretch, endothelium, autacoids', 'local'],
     ['Systemic control: sympathetic nerves and hormones', 'systemic']],
     'Arterioles are never fully relaxed. Their smooth muscle is always partly contracted, which we call vascular tone. Two kinds of control set this tone. Local control comes from the tissue itself: its metabolism, stretch, the endothelium and local hormones. Systemic control comes from the sympathetic nerves and hormones in the blood.'),
 fig('meta', 'Metabolic control', 'l13_meta',
     'Metabolic control is the most important local mechanism. A working muscle uses oxygen and produces carbon dioxide, hydrogen ions, potassium, lactate and adenosine. These substances dilate its arterioles, so flow rises until the metabolites are washed out. This is active hyperaemia. After a blocked artery is opened again, flow overshoots, which is reactive hyperaemia.'),
 fig('auto', 'Autoregulation', 'autoreg',
     'Some organs keep their flow constant even when blood pressure changes, between about sixty and one hundred sixty millimetres of mercury. This is autoregulation, and it is best in the brain, heart and kidney. In the myogenic mechanism, stretch makes the vessel contract. In the metabolic mechanism, a higher flow washes out the dilators, so the vessel narrows again.'),
 fig('endo', 'Dilators and constrictors', 'l13_endo',
     'The endothelium releases nitric oxide, triggered by the shear stress of flowing blood. Through cyclic G M P it dilates vessels and also stops clotting and inflammation. Endothelin one is the strongest constrictor. Bradykinin, histamine and adenosine dilate, thromboxane constricts. Sympathetic nerves constrict through alpha one receptors, and angiotensin two and A D H constrict too, while A N P dilates.'),
 fig('ex', 'Redistribution in exercise', 'l13_ex',
     'Now put it together in exercise. In working muscle and in the heart, local metabolites win and flow rises enormously. Skin flow rises later, to lose heat. In the gut and kidney, sympathetic constriction wins and flow falls. And the brain keeps a constant flow by autoregulation.'),
 lst('cor', 'The coronary circulation', [['4 – 5 % of cardiac output; O₂ extraction already 70 – 80 % at rest', 'four to five'],
     ['More O₂ only by more flow – adenosine is the key dilator', 'adenosine'], ['Left ventricle is perfused mainly in diastole', 'diastole'], ['Subendocardium is most at risk', 'subendocardium']],
     'The heart feeds itself through the coronary arteries, with four to five percent of cardiac output. Even at rest it extracts seventy to eighty percent of the oxygen, so it can only get more oxygen by more flow, and adenosine is the key dilator. The left ventricle squeezes its own vessels in systole, so it is perfused mainly in diastole. A fast heart shortens diastole, and the inner layer, the subendocardium, is most at risk.'),
 lst('angina', 'When the coronaries narrow', [['Atherosclerosis → O₂ supply < demand = ischaemia', 'atherosclerosis'], ['Angina: chest pain on effort, relieved by rest or nitroglycerin', 'angina'],
     ['ECG: ST depression in ischaemia', 'depression']],
     'When atherosclerosis narrows a coronary artery, oxygen supply falls below demand, and that is ischaemia. The patient feels angina, a chest pain on effort that is relieved by rest or by nitroglycerin, a nitric oxide donor. On the ECG, ischaemia shows as S T depression.'),
 card('hook', 'Remember it like this', 'Each tissue votes with its metabolites; the sympathetic system is the government that constricts the rest. The brain gets a fixed budget.',
      'Remember: every tissue votes for blood with its own metabolites. The sympathetic system is the government that cuts the budget of the gut and kidney. And the brain has a fixed budget nobody can touch.'),
 quiz('Why is the left ventricle perfused mainly during diastole?', 'Quick check. Why is the left ventricle perfused mainly during diastole?'),
 answer('In systole the contracting muscle squeezes its own intramural coronary vessels.', 'Because in systole the contracting muscle squeezes its own coronary vessels shut.'),
])

# ---------------------------------------------------------------- L14
write(14, 'Regulation of Arterial Blood Pressure', [
 title(14, 'Regulation of Arterial Blood Pressure', 2, 'Lecture fourteen. How the body measures and controls its blood pressure.'),
 card('bq', 'The big question', 'You jump out of bed and half a litre of blood falls into your legs – yet you don’t faint. How does the body measure its pressure and fix it, in seconds, hours and weeks?',
      'When you jump out of bed, about half a litre of blood falls into your legs, and yet you do not faint. How does the body measure its blood pressure, and how does it correct it, within seconds, within hours, and over weeks?'),
 fig('time', 'One formula, three time scales', 'timescales',
     'Everything starts from one formula: mean arterial pressure equals cardiac output times total peripheral resistance. The body adjusts these on three time scales. In seconds, nerves change heart rate, force and vessel tone. Over minutes to hours, fluid shifts and hormones help. Over days and weeks, the kidney sets the blood volume.'),
 lst('centre', 'The cardiovascular centre', [['NTS: receives the sensory input', 'solitary'], ['Nucleus ambiguus and dorsal motor nucleus: vagus to the heart', 'vagal nuclei'],
     ['RVLM: tonic sympathetic drive (vasomotor centre)', 'rostral'], ['CVLM: inhibits the RVLM', 'caudal']],
     'The control centre sits in the medulla. The nucleus of the solitary tract, N T S, receives the information. The vagal nuclei slow the heart. The rostral ventrolateral medulla, R V L M, drives the sympathetic nerves all the time. And the caudal part, C V L M, inhibits the R V L M.'),
 fig('baro', 'The baroreceptor reflex', 'l14_baro',
     'Stretch receptors in the carotid sinus, with the glossopharyngeal nerve, and in the aortic arch, with the vagus, measure pressure every second. When pressure rises, they fire more. The N T S raises vagal activity and lowers sympathetic activity, so heart rate, force, resistance and venous tone all fall, and pressure comes back down. When you stand up, the opposite happens, and you do not faint.'),
 lst('reset', 'Strong but short', [['Fast and buffers swings – but resets within 1 – 2 days', 'resets'], ['Weak reflex → orthostatic hypotension', 'orthostatic'],
     ['Cardiopulmonary volume receptors: more volume → less ADH, renin; more ANP', 'volume receptors']],
     'The baroreflex is fast and smooths out every swing. But within one or two days it resets to the new pressure, so it cannot control pressure in the long run. When it is weak, you feel dizzy on standing, which is orthostatic hypotension. Volume receptors in the atria and great veins help: more volume means less A D H and renin, and more A N P.'),
 lst('emerg', 'Emergency reflexes', [['CNS ischaemic response: MAP < 60 → massive sympathetic drive', 'ischaemic'], ['Cushing reflex: high intracranial pressure → BP ↑, HR ↓', 'cushing'],
     ['Vasovagal syncope: vagus ↑, sympathetic ↓ → fainting', 'vasovagal']],
     'In emergencies other reflexes join in. When the brain itself gets too little blood, the C N S ischaemic response drives the sympathetic system as hard as it can. In the Cushing reflex, high pressure inside the skull raises blood pressure and slows the heart. And in a vasovagal faint, a sudden vagal burst slows the heart and widens the vessels.'),
 fig('raas', 'The renin–angiotensin–aldosterone system', 'l14_raas',
     'When kidney perfusion falls, the kidney releases renin. Renin turns angiotensinogen into angiotensin one, and the angiotensin converting enzyme in the lung makes angiotensin two. Angiotensin two constricts vessels, releases aldosterone to keep salt, releases A D H to keep water, and makes you thirsty. Pressure rises. That is why A C E inhibitors lower blood pressure.'),
 lst('kidney', 'The kidney has the last word', [['Pressure diuresis and natriuresis: BP ↑ → more salt and water lost', 'pressure diuresis'],
     ['Blood volume falls until BP is normal again', 'volume falls'], ['The only complete long-term control of blood pressure', 'only']],
     'In the long run, the kidney has the last word. When pressure rises, it excretes more salt and water. This is pressure diuresis and natriuresis. Blood volume falls until the pressure is normal again. This is the only control that corrects blood pressure completely and for good.'),
 fig('hem', 'Putting it together: haemorrhage', 'l14_hem',
     'Watch all of them after a haemorrhage. In seconds the baroreflex raises heart rate, force, resistance and venous tone. Over minutes to hours, fluid moves from the tissues into the capillaries. Over hours and days, the renin angiotensin system, A D H and thirst keep salt and water. And over weeks the kidney and the bone marrow restore the volume and the red cells.'),
 card('hook', 'Remember it like this', 'Baroreceptors are the smoke alarm (instant, but get used to it). The kidney is the builder who slowly fixes the house for good.',
      'Remember: the baroreceptors are a smoke alarm. They react instantly, but they get used to a constant noise. The kidney is the builder, slow, but he fixes the house for good.'),
 quiz('Why can’t the baroreceptor reflex control blood pressure in the long term?', 'Quick check. Why can the baroreceptor reflex not control blood pressure in the long term?'),
 answer('The baroreceptors reset to the new pressure within 1–2 days. Long-term control is the kidney’s job.', 'Because the baroreceptors reset to the new pressure within one or two days. Long term control is the job of the kidney.'),
])
