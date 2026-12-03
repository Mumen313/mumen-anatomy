# Cardiovascular Midterm II coach – content part C (nervous and renal regulation, coronary, exercise, practicals)
from cvmid_a import I, R, G, C

CH_H = {
 'id': 'nerv', 'title': 'Nervous regulation and rapid control of arterial pressure', 'lec': None, 'items': [
  I('nerv-innerv', 'Innervation of vessels and heart; sympathetic vasoconstrictor tone',
    'Which vessels are innervated by sympathetic fibres, what transmitter and receptor do they use, and what is sympathetic vasoconstrictor tone?',
    'Sympathetic vasomotor fibres leave the spinal cord in all thoracic and the first one or two lumbar segments and reach the vessels through the sympathetic chain and spinal or splanchnic nerves. They innervate all vessels except the capillaries: small arteries and arterioles (to change resistance and flow) and veins (to change their volume). Sympathetic fibres also go to the heart. '
    'They release noradrenaline on α1 receptors, so they constrict. The kidneys, gut, spleen and skin are densely innervated; the skeletal muscle, heart and brain less. '
    'The vasoconstrictor centre fires continuously at about 0.5–2 impulses per second. This sympathetic vasoconstrictor tone keeps the vessels partly constricted. After spinal anaesthesia blocks this tone the arterial pressure falls from about 100 to about 50 mmHg. '
    'The parasympathetic (vagus) fibres go mainly to the heart; they have little effect on vessels except in a few areas (genitals, salivary glands).',
    ['Sympathetic T1–L2 → all vessels except capillaries (arterioles + veins)', 'NE on α1 → constriction', 'Dense in kidney, gut, spleen, skin; weak in brain, heart', 'Tone 0.5–2 imp/s; spinal anaesthesia → MAP ≈ 50 mmHg', 'Vagus mainly to the heart'],
    '', [R(8, 'autonomic-control-of-the-heart', 'Autonomic control of the heart')]),
  I('nerv-center', 'Cardiovascular centre: localisation, structure, vasomotor and cardioinhibitory centres; control by higher centres',
    'Where is the cardiovascular centre, what are its parts, and how do higher brain centres influence it?',
    'The cardiovascular (vasomotor) centre lies bilaterally in the reticular substance of the medulla oblongata and the lower third of the pons. '
    'It has a vasoconstrictor area (in the anterolateral upper medulla, the C-1 neurons of the rostral ventrolateral medulla) that sends excitatory fibres to the sympathetic neurons of the spinal cord; a vasodilator area (caudal ventrolateral medulla) that inhibits the vasoconstrictor area; and a sensory area, the nucleus tractus solitarius, which receives the glossopharyngeal and vagal afferents (baroreceptors, chemoreceptors) and controls the other two. '
    'The lateral parts of the centre raise heart rate and contractility through the sympathetic fibres; the medial part near the dorsal motor nucleus of the vagus and nucleus ambiguus is the cardioinhibitory centre, which slows the heart through the vagus. '
    'Higher centres act on it: the hypothalamus (strong excitation or inhibition, e.g. in temperature regulation and the defence “fight or flight” reaction) and the cerebral cortex (emotions, the anticipation of exercise, or fainting from emotional shock – vasovagal syncope).',
    ['Medulla + lower pons, reticular formation', 'Vasoconstrictor area (C-1, rostral ventrolateral medulla) → sympathetic', 'Vasodilator area (caudal ventrolateral) inhibits it', 'Sensory area = nucleus tractus solitarius (IX, X afferents)', 'Cardioinhibitory: dorsal motor nucleus of vagus / nucleus ambiguus', 'Higher: hypothalamus, cortex (defence reaction, vasovagal syncope)'],
    '🧠 NTS = “News To Station”: all reports arrive there.', []),
  I('nerv-organs', 'Local control of cerebral, muscle and skin circulation',
    'How is blood flow controlled in the brain, skeletal muscle and skin?',
    'Brain: about 750 mL/min (15 % of output). Flow is kept very constant by autoregulation between about 60 and 140 mmHg. The strongest controller is CO₂ (through H⁺): more CO₂ dilates the cerebral vessels, hyperventilation constricts them. Sympathetic nerves have little effect at normal pressure. '
    'Skeletal muscle: at rest only 3–4 mL/min per 100 g, but in exercise up to 15–25 times more. The increase is mainly local and metabolic (low O₂, adenosine, K⁺, CO₂, H⁺); sympathetic vasoconstriction acts at rest and in the inactive muscles, while adrenaline on β2 receptors dilates. The muscle pump also helps. '
    'Skin: the flow serves temperature regulation more than metabolism. It varies enormously, from almost nothing to about 3 L/min in heat. It is controlled by the sympathetic nerves from the hypothalamic temperature centre, especially through arteriovenous anastomoses in the fingers, toes, ears and nose; heat dilates and cold constricts.',
    ['Brain 750 mL/min; autoregulation 60–140 mmHg; CO₂/H⁺ strongest; sympathetic weak', 'Muscle: rest 3–4 mL/100 g/min, exercise ×15–25; metabolic + β2', 'Skin: thermoregulation, sympathetic via hypothalamus, AV anastomoses'],
    '', []),
  I('refl-baro', 'Rapid control of arterial pressure: the baroreceptor reflex',
    'Describe the baroreceptor reflex: receptors, nerves, centre, effects, working range and why it cannot control long-term pressure.',
    'Baroreceptors are stretch receptors in the walls of the carotid sinus (at the bifurcation of the common carotid artery) and the aortic arch. Carotid signals go through Hering’s nerve and the glossopharyngeal nerve, aortic signals through the vagus, to the nucleus tractus solitarius. '
    'When the pressure rises, the receptors fire more. This inhibits the vasoconstrictor centre and excites the vagal centre: the vessels dilate, the heart rate and contractility fall, and the pressure returns toward normal. When pressure falls (for example on standing up) the opposite happens. '
    'The carotid receptors work between about 60 and 180 mmHg, are most sensitive around the normal mean pressure of about 100 mmHg, and respond more to a rapidly changing pressure than to a steady one. The system is a “buffer”: it reduces the swings of pressure during posture changes and daily activities. '
    'It resets within 1–2 days to a new pressure level, so it cannot set the long-term pressure – that is the job of the kidneys.',
    ['Stretch receptors: carotid sinus (IX via Hering’s nerve) + aortic arch (X)', 'To nucleus tractus solitarius', '↑ pressure → ↓ sympathetic + ↑ vagal → ↓ HR, ↓ contractility, vasodilation', 'Range ≈ 60–180 mmHg, max sensitivity ≈ 100; respond to rate of change', 'Buffer; resets in 1–2 days → not long-term'],
    '🧠 Baroreceptors are “shock absorbers”, not the “thermostat”.', []),
  I('refl-low', 'Cardiopulmonary (low-pressure) receptors; atrial reflex and effects on the kidney',
    'What do the low-pressure receptors in the atria and pulmonary arteries do when blood volume rises?',
    'Stretch receptors in the walls of the atria and the pulmonary arteries sense the filling of the low-pressure side, so they really measure the blood volume. '
    'When the atria are stretched by an increase in volume: the signals reflexly dilate the afferent arterioles of the kidney (more filtration), the hypothalamus releases less ADH (more water excretion), and the atrial muscle itself releases atrial natriuretic peptide (more Na⁺ and water excretion). Together this removes the extra volume – the “volume reflex”. '
    'Stretch of the atria also raises the heart rate by up to 40–60 % – the Bainbridge (atrial) reflex, carried by vagal afferents and sympathetic efferents – which helps to prevent blood from damming up in the veins and atria. '
    'These receptors also reduce the pressure changes caused by volume changes, together with the baroreceptors.',
    ['Atrial + pulmonary artery stretch receptors sense volume', '↑ volume → renal afferent arteriole dilation, ↓ ADH, ↑ ANP → diuresis', 'Bainbridge reflex: atrial stretch → ↑ HR', 'Helps remove extra volume'],
    '🧠 Full atria say: “Pee it out and pump it faster.”', []),
  I('refl-chemo', 'Control of arterial pressure by chemoreceptors',
    'Where are the arterial chemoreceptors, what stimulates them, and when do they help regulate pressure?',
    'Chemoreceptors are in the carotid bodies (near the carotid bifurcation) and the aortic bodies. They have a very high blood flow, so they sense the arterial blood. They are stimulated by lack of O₂, excess CO₂ and excess H⁺. '
    'When the arterial pressure falls below about 80 mmHg, flow through the bodies falls, O₂ lack and CO₂ build up locally, and the chemoreceptors excite the vasomotor centre through the same nerves as the baroreceptors (glossopharyngeal and vagus). This raises the pressure. '
    'So the chemoreceptor reflex is not important at normal pressure; it helps only at low pressures, for example in haemorrhage. Their main job is the control of breathing.',
    ['Carotid + aortic bodies; very high blood flow', 'Stimulated by ↓ O₂, ↑ CO₂, ↑ H⁺', 'Active when MAP < 80 mmHg → excite vasomotor centre → ↑ pressure', 'Same afferent nerves as baroreceptors (IX, X)', 'Main role: breathing'],
    '', []),
  I('refl-cns', 'CNS ischaemic response',
    'What is the CNS ischaemic response, when does it start, and what is the Cushing reaction?',
    'When the blood flow to the vasomotor centre in the medulla falls so much that the neurons suffer from ischaemia (CO₂ accumulates locally), the vasomotor centre is strongly excited. The sympathetic vasoconstriction is massive and the arterial pressure can rise as high as the heart can pump, up to about 250 mmHg. '
    'It is one of the most powerful activators of the sympathetic system, but it only starts when the arterial pressure falls below about 60 mmHg and is strongest at 15–20 mmHg. So it is an emergency “last-ditch stand” against a fatal fall of pressure, not a normal regulator. '
    'The Cushing reaction is a special case: when the pressure of the cerebrospinal fluid rises (brain tumour, bleeding) and compresses the cerebral arteries, the ischaemic response raises the arterial pressure above the CSF pressure so that blood can reach the brain again – often with bradycardia (Cushing’s triad).',
    ['Ischaemia of vasomotor centre (local CO₂) → massive sympathetic discharge', 'Pressure can rise to ≈ 250 mmHg', 'Starts below ≈ 60 mmHg, strongest at 15–20 mmHg', 'Emergency mechanism only', 'Cushing reaction: ↑ CSF pressure → ↑ arterial pressure'],
    '🧠 “The brain’s last alarm.”', []),
 ]}

CH_I = {
 'id': 'kid', 'title': 'Kidneys and long-term regulation of arterial pressure', 'lec': None, 'items': [
  I('kid-pd', 'Role of kidneys and body fluids; ECF volume, arterial pressure and urine volume; pressure diuresis',
    'Explain the renal–body fluid feedback system and pressure diuresis. What are the two determinants of the long-term arterial pressure?',
    'When the arterial pressure rises, the kidneys excrete more water (pressure diuresis) and more salt (pressure natriuresis): a rise from 100 to 200 mmHg can increase urine output several-fold. '
    'This forms a feedback loop: more extracellular fluid volume → more blood volume → more mean filling pressure → more venous return and cardiac output → higher arterial pressure → more urine output → the volume falls back. The loop goes on until the intake and output of salt and water are equal again, so this system has an almost infinite gain: it returns the pressure exactly to the set level. '
    'So in the long term the arterial pressure is set by only two things: the position of the renal output curve (how much the kidneys excrete at a given pressure) and the level of salt and water intake. '
    'An increase of total peripheral resistance alone does not raise the long-term pressure if the kidneys work normally, because the kidneys excrete the volume until the pressure is back. Hypertension therefore usually involves the kidneys (for example more renal resistance or too much RAAS activity).',
    ['Pressure diuresis + natriuresis: ↑ AP → ↑ urine', 'Loop: ECF volume → blood volume → CO → AP → urine', 'Infinite gain: pressure returns exactly to set point', 'Long-term AP set by renal output curve + salt/water intake', '↑ TPR alone does not raise long-term AP if kidneys normal'],
    '🧠 “In the long run, the kidney always wins.”', []),
  I('kid-raas', 'Renin–angiotensin–aldosterone system',
    'Describe the renin–angiotensin–aldosterone system: what releases renin, how angiotensin II is formed, and all its effects.',
    'Renin is an enzyme released by the juxtaglomerular cells of the afferent arterioles when the renal perfusion pressure falls, when less NaCl reaches the macula densa, and by sympathetic stimulation through β1 receptors. '
    'Renin converts angiotensinogen (from the liver) to angiotensin I. Angiotensin-converting enzyme (ACE), mainly in the endothelium of the lungs, converts it to angiotensin II, the active hormone. '
    'Angiotensin II acts in two ways. Fast: strong constriction of arterioles (↑ resistance) and, more mildly, veins (↑ venous return). Slow but most powerful: it makes the kidneys retain salt and water – directly in the tubules, by constricting the efferent arterioles, and by stimulating aldosterone from the adrenal cortex, which increases Na⁺ reabsorption in the collecting ducts. It also causes thirst and ADH release. '
    'So when the pressure falls (for example after haemorrhage), the RAAS raises it back within about 20 minutes and keeps it up for days. ACE inhibitors and angiotensin-receptor blockers are used against hypertension.',
    ['Renin from JG cells: ↓ renal pressure, ↓ NaCl at macula densa, sympathetic β1', 'Angiotensinogen → Ang I → (ACE, lungs) → Ang II', 'Fast: arteriolar vasoconstriction', 'Slow, strongest: renal Na⁺/water retention + aldosterone', 'Also thirst + ADH; drugs: ACE inhibitors, ARBs'],
    '🧠 “Renin Asks Angiotensin to Activate Aldosterone.”', []),
  I('kid-adh-anp', 'Role of ADH and atrial natriuretic peptide in control of blood pressure',
    'How do ADH (vasopressin) and atrial natriuretic peptide (ANP) change the blood pressure?',
    'ADH (vasopressin) is made in the hypothalamus and released from the posterior pituitary when the plasma osmolarity rises or when blood volume and pressure fall a lot. Through V2 receptors it increases water reabsorption in the collecting ducts (aquaporins), so blood volume rises. Through V1 receptors it is a very powerful vasoconstrictor – important after severe haemorrhage. '
    'Atrial natriuretic peptide is released by the atrial muscle cells when the atria are stretched by high blood volume. It increases the excretion of Na⁺ and water (higher filtration, less reabsorption), inhibits renin, aldosterone and ADH, and dilates vessels. So it lowers volume and pressure. '
    'Both act together with the low-pressure receptor reflexes.',
    ['ADH: ↑ osmolarity or ↓ volume/pressure → posterior pituitary', 'V2: water reabsorption (aquaporins) → ↑ volume', 'V1: strong vasoconstriction (haemorrhage)', 'ANP: atrial stretch → natriuresis + diuresis', 'ANP inhibits renin, aldosterone, ADH; vasodilates'],
    '🧠 ADH “Adds Water”, ANP “Pees Na⁺”.', []),
 ]}

CH_J = {
 'id': 'cor', 'title': 'Coronary circulation and exercise', 'lec': None, 'items': [
  I('cor-phasic', 'Coronary circulation; phasic changes of coronary flow during the cycle',
    'How large is the coronary blood flow and why does the left ventricle get most of its blood in diastole?',
    'The left and right coronary arteries arise from the aortic sinuses just above the aortic valve. At rest the coronary flow is about 225 mL/min (about 70 mL/min per 100 g), about 4–5 % of the cardiac output; it can rise 3–4 times in exercise. '
    'During systole the contracting left ventricular muscle compresses the intramuscular vessels, so flow in the left coronary artery falls very low (or even reverses for a moment). Most of the left ventricular flow happens during diastole, when the muscle relaxes. '
    'The compression is strongest in the subendocardial layer, so this layer is most vulnerable to ischaemia; it has a special subendocardial plexus to compensate. In the right ventricle the pressure is low, so its flow is more continuous. '
    'Therefore tachycardia (shorter diastole) and a low diastolic aortic pressure reduce the coronary perfusion.',
    ['≈ 225 mL/min, 4–5 % of CO; ×3–4 in exercise', 'Left ventricle: flow mainly in diastole (systolic compression)', 'Subendocardium most vulnerable', 'Right ventricle: more continuous flow', 'Tachycardia and low diastolic pressure ↓ coronary perfusion'],
    '🧠 The heart “eats between the beats”.', [R(10, 'pressure-volume-loop-stroke-work-and-o2-consumption', 'PV loop, stroke work and O₂ consumption')]),
  I('cor-control', 'Control of coronary blood flow',
    'What is the main controller of coronary blood flow, and what is the role of the autonomic nerves?',
    'The heart already extracts about 70 % of the O₂ from the arterial blood at rest, so it cannot get much more O₂ by extraction. When it works harder, the flow must increase. '
    'The main controller is local metabolic: the flow rises almost in proportion to the O₂ consumption. Low O₂ releases vasodilators, above all adenosine (from ATP breakdown), as well as K⁺, H⁺, CO₂, bradykinin and prostaglandins. '
    'Nerves have a direct and an indirect effect. Directly, sympathetic fibres constrict through α receptors (more in the epicardial vessels) and dilate through β2 receptors (intramuscular), and the vagus slightly dilates. Indirectly, sympathetic stimulation raises heart rate and contractility, so metabolism and the metabolic vasodilation rise – this indirect effect dominates, so in exercise the coronary flow increases.',
    ['O₂ extraction already ≈ 70 % at rest → more O₂ needs more flow', 'Main control: metabolic, adenosine (+ K⁺, H⁺, CO₂)', 'Direct sympathetic: α constriction, β2 dilation', 'Indirect metabolic effect of sympathetic dominates → ↑ flow'],
    '🧠 Adenosine = the heart’s “I’m hungry” signal.', []),
  I('cor-ihd', 'Ischaemic heart disease',
    'What is ischaemic heart disease, what causes it, and what happens in angina and myocardial infarction?',
    'Ischaemic heart disease means that the coronary blood flow is too low for the needs of the heart muscle. The most common cause is atherosclerosis: lipid plaques narrow the coronary arteries, and a plaque can rupture and cause a thrombus that suddenly occludes the artery. Spasm and emboli are rarer causes. '
    'Angina pectoris is chest pain when the demand exceeds the supply (for example on exertion); ischaemic muscle releases lactic acid, bradykinin, histamine and K⁺ that stimulate pain fibres. The pain is referred to the left shoulder and arm. Nitrates (NO donors) and β-blockers help. '
    'In myocardial infarction an area has no flow and dies. Slow occlusion allows collateral vessels to develop. Around the dead area there is an injured zone (ST elevation on the ECG) and an ischaemic zone (T inversion), and later Q waves. Death can result from decreased cardiac output, damming of blood in the veins (pulmonary oedema), ventricular fibrillation or rupture of the infarcted wall.',
    ['Coronary flow < demand', 'Cause: atherosclerosis, plaque rupture + thrombus; spasm', 'Angina: pain from ischaemic metabolites; referred to left arm', 'Infarction: necrosis; ECG ST elevation, T inversion, Q waves', 'Death: ↓ CO, pulmonary oedema, VF, rupture'],
    '', [R(9, 'ischaemia-infarction-and-electrolytes', 'Ischaemia, infarction and electrolytes'), G(9, 'mi', 'Game: Evolution of an infarct')]),
  I('ex', 'The cardiovascular system in exercise',
    'What happens to heart rate, stroke volume, cardiac output, blood pressure, muscle blood flow and other organs during heavy exercise?',
    'Even before exercise starts, the motor cortex excites the vasomotor centre (central command). Mass sympathetic discharge and vagal withdrawal raise the heart rate (up to about 180–200/min) and the contractility, and the stroke volume rises a little (in athletes much more). '
    'The sympathetic system also constricts the arterioles of the inactive organs (kidneys, gut, skin at first) and the veins: the mean systemic filling pressure rises and much more blood returns to the heart. The muscle pump and the respiratory pump help further. '
    'In the active muscles local metabolic vasodilation (low O₂, adenosine, K⁺, CO₂, H⁺) dominates and the flow rises up to 15–25 times. Because muscle resistance falls, the cardiac output can rise to 20–25 L/min (35 L/min in athletes) while the arterial pressure rises only moderately (by about 20–80 mmHg, mostly systolic). '
    'Coronary flow rises with the heart’s work, brain flow stays about constant, and skin flow later increases to lose heat. Training makes the heart larger with a bigger stroke volume, so the resting heart rate is lower.',
    ['Central command + mass sympathetic discharge, vagal withdrawal', '↑ HR (180–200), ↑ contractility, ↑ SV', 'Venoconstriction + muscle/respiratory pump → ↑ venous return', 'Active muscle: metabolic vasodilation, flow ×15–25; inactive organs constricted', 'CO up to 20–25 L/min (athlete 35); AP rises moderately', 'Training: bigger SV, lower resting HR'],
    '🧠 Exercise = “open the muscle gates, squeeze everything else.”', [R(11, 'definitions-and-values', 'Definitions and values')]),
 ]}

CH_K = {
 'id': 'prac', 'title': 'Practical topics', 'lec': None, 'items': [
  I('pr-ecg', 'Inspection of the ECG: heart rate, rhythm, PQ, QRS, QT, mean electrical axis',
    'Read an ECG step by step: how do you get the heart rate, rhythm, PQ, QRS and QT and the axis?',
    'Check the calibration first: paper speed 25 mm/s and 10 mm = 1 mV. '
    'Heart rate: if the rhythm is regular, divide 300 by the number of big squares between two R waves, or 1500 by the number of small squares (60 / RR in seconds). If irregular, count the QRS complexes in 6 s (30 big squares) and multiply by 10. '
    'Rhythm: are the RR intervals regular, is there a P before every QRS and a QRS after every P? Then it is sinus rhythm. '
    'Intervals: PQ 0.12–0.20 s, QRS ≤ 0.10 s (above 0.12 s is a bundle branch block or ventricular beat), QT about 0.35–0.44 s; QT shortens at high rates, so it is corrected (QTc = QT / √RR, Bazett). '
    'Axis: look at the net QRS in lead I and aVF (both positive = normal), and calculate exactly with leads I and III on the hexaxial system.',
    ['Calibration 25 mm/s, 10 mm = 1 mV', 'HR = 300 / big squares = 1500 / small squares; irregular: QRS in 6 s × 10', 'Sinus rhythm: regular RR, P before each QRS', 'PQ 0.12–0.20, QRS ≤ 0.10, QT 0.35–0.44 s (QTc = QT/√RR)', 'Axis from I and aVF; exact with I + III'],
    '🧠 Order: “Rate, Rhythm, Intervals, Axis” – R-R-I-A.', [R(9, 'ecg-paper-and-the-heart-rate', 'ECG paper and the heart rate'), R(9, 'rhythm-conduction-and-waveforms', 'Rhythm, conduction and waveforms'), G(9, 'rate', 'Game: Count the rate'), G(9, 'axis', 'Game: Find the axis'), C(9)]),
  I('pr-stannius', 'Electrical conduction through the heart – Stannius’ ligatures',
    'Describe the three Stannius ligatures on the frog heart and what each one shows.',
    'The experiment on the frog heart shows that the pacemaker is in the sinus venosus and that automaticity decreases down the heart (gradient of automaticity). '
    'First ligature, between the sinus venosus and the right atrium: the sinus venosus keeps beating at its own rate, but the atria and ventricle stop – they no longer receive the pacemaker impulse. After a while the ventricle may start again at a slower own rhythm. '
    'Second ligature, at the atrioventricular border: the mechanical irritation of the AV junction makes the ventricle start beating again, at a slower rhythm than the sinus, while the atria stay still (or beat independently) – this shows the AV junction has its own, slower automaticity and that the conduction between atria and ventricle has been interrupted. '
    'Third ligature, across the lower third of the ventricle: the apex below it does not beat, because it has no automaticity.',
    ['Shows pacemaker in sinus venosus + gradient of automaticity', '1st (sinus–atrium): sinus beats, atria + ventricle stop', '2nd (AV border): ventricle restarts slower (AV automaticity)', '3rd (lower ventricle): apex does not beat'],
    '🧠 “Cut the drummer off and the band falls silent – until the bass player starts slowly.”', [R(8, 'automaticity-latent-pacemakers-and-arrhythmia', 'Automaticity and latent pacemakers')]),
  I('pr-chem', 'Effects of adrenaline, atropine, Ca²⁺ and K⁺ on heart contractions',
    'What do adrenaline, atropine, excess Ca²⁺ and excess K⁺ do to the heart, and why?',
    'Adrenaline acts on β1 receptors: the heart rate and the force of contraction increase (positive chronotropic and inotropic), conduction is faster. '
    'Atropine blocks muscarinic (M2) receptors, so the vagal brake is removed: the heart rate rises (in a person with vagal tone) and the effect of vagal stimulation or acetylcholine is abolished. '
    'Excess Ca²⁺ makes the contractions stronger; in very high amounts the heart stays contracted and stops in systole (spastic contraction, “calcium rigor”). Low Ca²⁺ makes the heart weak and flaccid. '
    'Excess K⁺ makes the heart dilated and flaccid and slows it: the resting potential becomes less negative, the Na⁺ channels inactivate, so the action potential is smaller and conduction slower (AV block). At 8–12 mEq/L it can stop the heart in diastole or cause ventricular fibrillation. On the ECG: tall peaked T waves.',
    ['Adrenaline: ↑ rate + ↑ force (β1)', 'Atropine: blocks M2 → ↑ rate, abolishes vagal effect', 'Excess Ca²⁺: ↑ force → spastic systolic arrest', 'Excess K⁺: flaccid, slow, AV block → diastolic arrest / VF; peaked T', 'Low Ca²⁺: weak flaccid heart'],
    '🧠 Calcium Contracts (stops in systole), K⁺ Kills Kontraction (stops in diastole).', [R(8, 'effects-of-k-and-hormones', 'Effects of K⁺ and hormones')]),
  I('pr-bp', 'Blood pressure determination',
    'How do you measure blood pressure by the auscultatory method, and what are the Korotkoff sounds?',
    'The cuff (width about 40 % of the arm circumference, at heart level) is placed on the upper arm and inflated above the systolic pressure, so the brachial artery is closed. A stethoscope is placed on the artery below the cuff. Then the cuff pressure is let down slowly (2–3 mmHg per second). '
    'When the cuff pressure falls just below the systolic pressure, blood squirts through the artery in each systole, and turbulent flow produces tapping sounds – the Korotkoff sounds. The first sound is the systolic pressure. '
    'As the pressure falls further the sounds change, become muffled, and finally disappear when the artery stays open the whole time and flow becomes laminar: the disappearance is the diastolic pressure. '
    'The palpatory method (feeling the radial pulse return) gives only the systolic pressure. Normal is below 120/80 mmHg; hypertension starts at 140/90 mmHg.',
    ['Cuff inflated above systolic, deflated 2–3 mmHg/s', 'Korotkoff sounds = turbulent flow under cuff', 'First sound = systolic; disappearance = diastolic', 'Palpatory method: only systolic', 'Normal < 120/80; hypertension ≥ 140/90'],
    '', [R(10, 'measuring-blood-pressure-and-examining-the-pulse', 'Measuring BP and examining the pulse'), G(10, 'vessels', 'Game: Vessels, flow and the cuff')]),
  I('pr-posture', 'Effects of postural changes on blood pressure; Valsalva manoeuvre',
    'What happens to blood pressure and heart rate when you stand up, and what are the four phases of the Valsalva manoeuvre?',
    'Standing up: about 500–700 mL of blood pools in the leg veins, venous return and stroke volume fall and the arterial pressure drops for a moment. The baroreceptor reflex responds within seconds: the heart rate rises by about 10–20/min and the arterioles and veins constrict, so the pressure is restored (systolic slightly lower, diastolic slightly higher). If the systolic pressure falls more than 20 mmHg (or diastolic more than 10) within 3 minutes, this is orthostatic hypotension. '
    'The Valsalva manoeuvre is a forced expiration against a closed glottis (about 40 mmHg for 15 s). Phase I: the raised intrathoracic pressure squeezes the aorta, so the pressure rises briefly. Phase II: venous return falls, so stroke volume and pressure fall; the baroreflex raises the heart rate and constricts the vessels, so the pressure partly recovers. Phase III: on release, the intrathoracic pressure drops and the pressure falls briefly. Phase IV: venous return returns into still-constricted vessels, so the pressure overshoots and the heart rate falls reflexly (bradycardia). '
    'It tests the integrity of the baroreflex and autonomic nerves.',
    ['Standing: 500–700 mL pools in legs → transient ↓ BP', 'Baroreflex: ↑ HR 10–20, vasoconstriction', 'Orthostatic hypotension: ↓ SP > 20 or DP > 10 within 3 min', 'Valsalva I ↑, II ↓ with ↑ HR, III ↓, IV overshoot with bradycardia', 'Tests baroreflex/autonomic function'],
    '🧠 Valsalva: “Up, Down, Dip, Overshoot”.', []),
  I('pr-pulse', 'Assessment of the arterial pulse; sphygmography; photoplethysmography',
    'What does a sphygmogram look like, and how does photoplethysmography work?',
    'Sphygmography records the arterial pulse wave mechanically (for example on the carotid or radial artery). The curve has a steep rising limb (anacrotic limb, ejection), a peak, and a falling limb (catacrotic limb). On the falling limb there is a small notch, the dicrotic (incisura) notch, caused by the closure of the aortic valve, followed by a small dicrotic wave. '
    'Photoplethysmography measures the changes of blood volume in a tissue (finger tip, ear lobe) with light: with each pulse more blood fills the tissue and absorbs more light, so the reflected or transmitted light changes in a pulse-like curve. It gives the pulse rate and is the principle of the pulse oximeter (which uses red and infrared light to get the O₂ saturation). '
    'At the bedside the pulse is assessed for rate, rhythm, filling (amplitude), tension and symmetry on both sides.',
    ['Sphygmogram: anacrotic rise, peak, catacrotic fall', 'Dicrotic notch = aortic valve closure', 'PPG: light absorption changes with blood volume', 'PPG gives pulse; principle of pulse oximetry', 'Bedside: rate, rhythm, filling, tension, symmetry'],
    '', [R(10, 'measuring-blood-pressure-and-examining-the-pulse', 'Measuring BP and examining the pulse')]),
  I('pr-echo', 'Assessment of myocardial function: ejection fraction, echocardiography, left ventricular function',
    'How is left ventricular function assessed by echocardiography, and what are the normal values of EF and fractional shortening?',
    'Echocardiography uses ultrasound reflected from the heart structures to show the chambers, walls and valves in real time (2-D), along a single line over time (M-mode), and the blood flow velocity (Doppler). '
    'From the measured end-diastolic and end-systolic volumes (for example by the biplane Simpson method) the ejection fraction is calculated: EF = (EDV − ESV) / EDV. Normal is about 55–70 %; below about 40 % means reduced systolic function (heart failure with reduced EF). '
    'In M-mode the fractional shortening = (LV end-diastolic diameter − end-systolic diameter) / end-diastolic diameter is normally about 25–45 %. '
    'Echo also shows wall thickness (hypertrophy), wall motion (ischaemic areas move less), valve stenosis or regurgitation (Doppler), and diastolic function.',
    ['Echo: 2-D, M-mode, Doppler', 'EF = (EDV − ESV) / EDV; normal 55–70 %; < 40 % reduced', 'Fractional shortening 25–45 %', 'Also wall thickness, wall motion, valves, diastolic function'],
    '', [R(10, 'volumes-edv-esv-and-stroke-volume', 'Volumes: EDV, ESV and stroke volume'), G(11, 'fick', 'Game: Measure the output')]),
  I('pr-ausc', 'Auscultation of heart sounds; phonocardiography; murmurs (practical)',
    'In the practical: where do you put the stethoscope, how do you tell S1 from S2, and how do you time a murmur?',
    'Listen at the four areas: aortic (2nd right intercostal space), pulmonary (2nd left), tricuspid (lower left sternal border) and mitral (apex, 5th left intercostal space, midclavicular line). '
    'To tell S1 from S2, feel the carotid pulse while you listen: S1 comes just before the pulse, S2 just after. S1 is loudest at the apex, S2 at the base. The pause between S1 and S2 (systole) is shorter than between S2 and S1 (diastole). '
    'A murmur between S1 and S2 is systolic (aortic stenosis, mitral regurgitation); one between S2 and the next S1 is diastolic (aortic regurgitation, mitral stenosis). In the phonocardiogram the sounds are recorded together with the ECG, so their timing is easy to see.',
    ['Four areas: aortic 2R, pulmonary 2L, tricuspid LLSB, mitral apex', 'S1 with the carotid pulse; S1 loud at apex, S2 at base', 'Systole (S1→S2) shorter than diastole', 'Murmur between S1–S2 systolic; S2–S1 diastolic', 'Phonocardiogram + ECG for timing'],
    '', [R(10, 'heart-sounds', 'Heart sounds'), R(10, 'murmurs-and-auscultation', 'Murmurs and auscultation'), G(10, 'murmurs', 'Game: Systolic or diastolic murmur?')]),
 ]}
