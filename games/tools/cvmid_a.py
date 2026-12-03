# Cardiovascular Midterm II coach – content part A (lectures 8–11)
# Every item: id, syllabus wording, recall prompt, answer (easy full sentences),
# key points (self-check), memory hook, links.
LEC = {8: 'physiology/cardiac-muscle-and-excitation-of-the-heart/', 9: 'physiology/the-electrocardiogram-ecg/',
       10: 'physiology/cardiac-cycle-and-hemodynamics/', 11: 'physiology/cardiac-output/'}
GNAME = {8: 'Spark of the heart', 9: 'ECG detective', 10: 'Valve commander', 11: 'Pump manager'}


def R(l, sec, label):  # read in the lecture
    return ['read', label, LEC[l] + (sec + '/' if sec else '')]


def G(l, st, label):  # play a game stage
    return ['play', label, 'games/heart-games/#l%d-%s' % (l, st)]


def C(l, label='Interactive curves'):
    return ['curve', label, LEC[l] + '#curves']


def I(id, t, q, a, k, h='', links=(), lec=None):
    return {'id': id, 't': t, 'q': q, 'a': a, 'k': list(k), 'h': h, 'L': list(links), 'lec': lec}


CH_A = {
 'id': 'ep', 'title': 'Electrophysiology of cardiac muscle', 'lec': 8, 'items': [
  I('ep-compare', 'Cardiac vs skeletal muscle: cell size, connections, myofilaments, metabolism',
    'Compare cardiac and skeletal muscle in four points: cell size, electrical connections, arrangement of myofilaments and metabolism.',
    'Cardiac cells are small (about 100 µm long and 15 µm wide), branched and have one or two central nuclei, while a skeletal fibre is a giant multinucleated cell that can be centimetres long. '
    'Cardiac cells are joined end to end by intercalated discs; the gap junctions in these discs let ions pass freely, so the whole atrial mass and the whole ventricular mass each behave as one functional syncytium. Skeletal fibres are electrically isolated and each one needs its own motor nerve ending. '
    'Both are striated with the same sarcomere of actin and myosin, but cardiac T-tubules are wider, lie at the Z-line, and the sarcoplasmic reticulum is smaller, so the heart depends on Ca²⁺ coming in from outside. '
    'The heart works non-stop and is almost purely aerobic: mitochondria fill about a third of the cell, it burns mainly fatty acids (about 70 %), and it cannot build up an oxygen debt like skeletal muscle.',
    ['Cardiac: small branched cells, 1–2 central nuclei; skeletal: long multinucleated fibres',
     'Intercalated discs + gap junctions → functional syncytium (atrial and ventricular)',
     'Both striated; cardiac SR smaller, T-tubules wider → depends on extracellular Ca²⁺',
     'Cardiac metabolism aerobic: many mitochondria, mainly fatty acids, no O₂ debt'],
    '🧠 “Small, Shaking hands, Sharing Ca²⁺, Sipping O₂” – the 4 S of heart muscle.',
    [R(8, 'structure-of-cardiac-muscle', 'Structure of cardiac muscle'), R(8, 'important-comparison-for-exams', 'Important comparison for exams')]),
  I('ep-props', 'Properties of the heart',
    'Name the five properties of the heart with their “-tropy” names.',
    'The heart has five basic properties. Automaticity (chronotropy) is the ability to fire by itself. Excitability (bathmotropy) is the ability to respond to a stimulus with an action potential. '
    'Conductivity (dromotropy) is the ability to pass the impulse on, and contractility (inotropy) is the ability to shorten with force. The fifth is relaxation (lusitropy), the active pumping of Ca²⁺ back so the muscle can relax and refill. '
    'The autonomic nerves change all of them: sympathetic is positive for all five, the vagus is mainly negative chronotropic and dromotropic.',
    ['Automaticity = chronotropy', 'Excitability = bathmotropy', 'Conductivity = dromotropy', 'Contractility = inotropy', 'Relaxation = lusitropy'],
    '🧠 “Clever Bats Do Ink Lines” – Chrono, Bathmo, Dromo, Ino, Lusi.',
    [R(8, 'the-five-properties-of-the-heart', 'The five properties of the heart'), G(8, 'five', 'Game: The five properties')]),
  I('ep-ap', 'Action potential of cardiomyocytes – ion channels in the phases',
    'Draw the ventricular action potential and name the ion channel/current of every phase (0–4).',
    'At rest (phase 4) the cell sits at about −90 mV because inward-rectifier K⁺ channels (I_K1) are open. When the neighbouring cell excites it to threshold, fast voltage-gated Na⁺ channels open and Na⁺ rushes in: this is the steep upstroke of phase 0, up to about +20 mV. '
    'Phase 1 is a small notch: the Na⁺ channels inactivate and a transient outward K⁺ current (I_to) opens briefly. Phase 2 is the plateau of about 0.2 s: slow L-type Ca²⁺ channels let Ca²⁺ in while K⁺ permeability is low, so the voltage stays near 0 mV. '
    'In phase 3 the Ca²⁺ channels close and delayed-rectifier K⁺ channels open widely, so K⁺ leaves and the cell returns to −90 mV.',
    ['Phase 4: −90 mV, I_K1 (K⁺)', 'Phase 0: fast Na⁺ in', 'Phase 1: Na⁺ inactivation + I_to (K⁺ out)', 'Phase 2: plateau, L-type Ca²⁺ in, low K⁺ out', 'Phase 3: delayed rectifier K⁺ out'],
    '🧠 0 = Na⁺ “rush”, 2 = Ca²⁺ “hold”, 3 = K⁺ “home”.',
    [R(8, 'action-potential-of-the-contractile-cells', 'Action potential of the contractile cells'), G(8, 'vap', 'Game: Build the ventricular AP'), C(8)]),
  I('ep-refr', 'Refractory period; AP and refractory period: cardiac vs skeletal',
    'What is the refractory period of the ventricle, how long is it, and why can the heart never be tetanised?',
    'During the refractory period the cell cannot be excited again. In the ventricle the absolute refractory period lasts about 0.25–0.30 s, almost as long as the action potential itself, because the fast Na⁺ channels stay inactivated during the whole plateau. A short relative refractory period (about 0.05 s) follows, when only a strong stimulus works. The atria have a shorter refractory period (about 0.15 s). '
    'A skeletal action potential lasts only 1–5 ms and its refractory period is just as short, so stimuli can be added while the muscle is still contracting – summation and tetanus. '
    'In the heart the refractory period lasts until the contraction is almost over, so contractions cannot be added and the heart always relaxes and refills between beats.',
    ['Ventricular ARP ≈ 0.25–0.30 s (Na⁺ channels inactivated during plateau)', 'Relative RP ≈ 0.05 s; atria ≈ 0.15 s', 'Skeletal AP 1–5 ms, refractory very short → tetanus possible', 'Cardiac refractory period ≈ duration of contraction → no tetanus, guaranteed refilling'],
    '🧠 The heart’s plateau is a “do-not-disturb” sign hung for the whole squeeze.',
    [R(8, 'the-long-refractory-period', 'The long refractory period'), G(8, 'tetanus', 'Game: Why the heart never cramps')]),
  I('ep-ecc', 'Excitation–contraction coupling; role of Ca²⁺',
    'Explain excitation–contraction coupling in cardiac muscle step by step, and how the muscle relaxes.',
    'The action potential spreads into the T-tubules. During the plateau, L-type Ca²⁺ channels (dihydropyridine receptors) let a small amount of Ca²⁺ in from the extracellular fluid. '
    'This trigger Ca²⁺ opens the ryanodine receptors of the sarcoplasmic reticulum, which release much more Ca²⁺ – calcium-induced calcium release. Ca²⁺ binds troponin C, tropomyosin moves away and myosin heads bind actin: the cell contracts. '
    'The force depends on how much Ca²⁺ is available, which is why extracellular Ca²⁺ and the size of the plateau matter in the heart (unlike skeletal muscle). '
    'For relaxation, SERCA pumps Ca²⁺ back into the SR (faster when phospholamban is phosphorylated) and the Na⁺/Ca²⁺ exchanger and a Ca²⁺-ATPase remove it from the cell.',
    ['AP → T-tubule → L-type Ca²⁺ channel (DHP receptor) opens', 'Trigger Ca²⁺ → ryanodine receptor → Ca²⁺-induced Ca²⁺ release from SR', 'Ca²⁺ + troponin C → cross-bridges', 'Force ∝ amount of Ca²⁺ (extracellular Ca²⁺ matters)', 'Relaxation: SERCA (phospholamban) + Na⁺/Ca²⁺ exchanger'],
    '🧠 A small “spark” of Ca²⁺ lights the big “fire” of SR Ca²⁺.',
    [R(8, 'excitation-contraction-coupling', 'Excitation–contraction coupling')]),
  I('ep-cond', 'Excitatory and conductive system; role of components; conduction velocity',
    'Trace the impulse from the SA node to the ventricular muscle, give the conduction velocity in each part and the reason for the AV delay.',
    'The impulse starts in the sinus (SA) node in the wall of the right atrium. It spreads through the atrial muscle (about 0.3 m/s) and along the internodal pathways (about 1 m/s) to the AV node; it reaches the AV node after about 0.03 s. '
    'The AV node conducts very slowly (about 0.02–0.05 m/s) because its fibres are small and have few gap junctions. Together with the penetrating bundle this gives an AV delay of about 0.13 s, so the total time from SA node to ventricles is about 0.16 s. The delay lets the atria empty into the ventricles before they contract. '
    'Then the bundle of His, the left and right bundle branches and the Purkinje fibres conduct very fast (1.5–4 m/s) so all ventricular muscle contracts almost together. Ventricular muscle itself conducts at about 0.3–0.5 m/s. '
    'The fibrous AV ring isolates atria from ventricles, so normally the His bundle is the only path, and it conducts in one direction only.',
    ['SA node → atria (0.3 m/s) / internodal (1 m/s)', 'AV node very slow 0.02–0.05 m/s → AV delay ≈ 0.13 s, total ≈ 0.16 s', 'Purpose of delay: atria empty first', 'His–Purkinje fastest 1.5–4 m/s → synchronous contraction', 'Fibrous ring: His bundle is the only path, one-way'],
    '🧠 Speed ranking: “Purkinje Porsche, AV-node Tortoise”.',
    [R(8, 'the-conduction-system', 'The conduction system'), G(8, 'path', 'Game: Light the conduction path')]),
  I('ep-pace', 'Ionic mechanism of SA-node rhythmicity (autorhythmic cells)',
    'Why does the SA node fire by itself? Describe the pacemaker potential with its ion currents.',
    'SA node cells have no stable resting potential. After each action potential the membrane reaches only about −55 to −60 mV, and at these voltages the fast Na⁺ channels are inactivated. '
    'The cell membrane is naturally leaky to Na⁺ (and Ca²⁺). The funny current I_f, carried by HCN channels that open on hyperpolarisation, lets Na⁺ in and makes the potential drift slowly upward; near the end, T-type Ca²⁺ channels add the last push to threshold (about −40 mV). '
    'At threshold, L-type Ca²⁺ channels open and cause a slow upstroke. Then K⁺ channels open, K⁺ leaves, and the membrane is pulled back to its most negative value, where the cycle starts again. '
    'The slope of this prepotential decides the heart rate.',
    ['No stable rest; max diastolic potential ≈ −55 to −60 mV', 'I_f (HCN, Na⁺ in) + T-type Ca²⁺ → slow depolarisation to threshold ≈ −40 mV', 'Upstroke by L-type Ca²⁺ (fast Na⁺ channels inactivated)', 'Repolarisation by K⁺ out', 'Slope of prepotential = heart rate'],
    '🧠 The SA node is a leaky bucket that keeps filling until it tips over.',
    [R(8, 'the-pacemaker-potential', 'The pacemaker potential'), G(8, 'pap', 'Game: Build the pacemaker potential'), C(8)]),
  I('ep-sa', 'Sinus node as pacemaker; spontaneous rhythms; abnormal (ectopic) pacemakers',
    'Why is the SA node the pacemaker, what are the intrinsic rates of the other autorhythmic tissues, and what is an ectopic pacemaker?',
    'All conducting tissues can fire by themselves, but at different rates: the SA node about 70–80 per minute, the AV node about 40–60, and the Purkinje fibres about 15–40. '
    'The SA node fires first, and each impulse discharges the slower tissues before they reach threshold (overdrive suppression), so the fastest pacemaker controls the heart. '
    'If another part fires faster than the SA node, or the SA impulse is blocked, a different place takes over: this is an ectopic pacemaker. It can cause extra beats, or, in AV block, a slow escape rhythm from the Purkinje fibres. '
    'After a sudden complete AV block the Purkinje fibres need 5–30 s to start (they were overdrive suppressed); the patient may faint – the Stokes–Adams syndrome.',
    ['SA 70–80/min, AV node 40–60, Purkinje 15–40', 'Fastest pacemaker wins: overdrive suppression', 'Ectopic pacemaker = focus outside SA node', 'Complete AV block → Purkinje escape after 5–30 s → Stokes–Adams syncope'],
    '🧠 “The fastest drummer leads the band.”',
    [R(8, 'automaticity-latent-pacemakers-and-arrhythmia', 'Automaticity, latent pacemakers and arrhythmia'), G(8, 'rates', 'Game: Who sets the pace?')]),
  I('ep-ans', 'Control of the heart by S and PS nerves: rate, excitation, conduction, force; dominant effects; receptors and ionic mechanisms',
    'Explain sympathetic and parasympathetic effects on the heart: receptor, second messenger, ion channels, and the result on rate, conduction and force. Which dominates at rest and in exercise?',
    'Sympathetic fibres release noradrenaline on β1 receptors. Through Gs and cAMP, protein kinase A increases the funny current and Ca²⁺ currents in the SA node, so the prepotential is steeper and the rate rises (up to about 180–200/min). It speeds AV conduction and, by phosphorylating L-type Ca²⁺ channels and phospholamban, it increases the force (up to about twice) and makes relaxation faster. '
    'The vagus releases acetylcholine on M2 receptors. Through Gi it lowers cAMP and opens acetylcholine-activated K⁺ channels (I_K,ACh): the SA cells become hyperpolarised and the prepotential flatter, so the rate falls; AV conduction slows. Strong vagal stimulation can stop the heart for a few seconds until the ventricles escape. The vagus mainly reaches the SA and AV nodes and atria, so its effect on ventricular force is small. '
    'At rest the vagal tone dominates: the denervated heart beats at about 100/min, but the normal resting rate is about 70. In exercise the vagal tone is withdrawn and sympathetic activity rises.',
    ['Sympathetic: NE → β1 → Gs → cAMP → PKA', '↑ I_f and Ca²⁺ → ↑ HR; ↑ AV conduction; ↑ force + faster relaxation', 'Vagus: ACh → M2 → Gi → ↓ cAMP + open K⁺(ACh) → hyperpolarisation', '↓ HR, ↓ AV conduction, small effect on ventricular force', 'Rest: vagal tone dominates (intrinsic rate ≈ 100); exercise: sympathetic'],
    '🧠 β1 “boosts all five”, M2 “mainly brakes the nodes”.',
    [R(8, 'autonomic-control-of-the-heart', 'Autonomic control of the heart'), R(8, 'what-about-the-parasympathetic-system', 'What about the parasympathetic system?'), G(8, 'symp', 'Game: Build the sympathetic chain'), G(8, 'control', 'Game: Faster or slower?')]),
 ]}

CH_B = {
 'id': 'ecg', 'title': 'The electrocardiogram', 'lec': 9, 'items': [
  I('ecg-normal', 'Characteristics of the normal ECG (waves, intervals, values)',
    'Name every wave and interval of the normal ECG, what each one means and its normal duration.',
    'The P wave is atrial depolarisation and lasts about 0.08–0.11 s. The QRS complex is ventricular depolarisation (0.06–0.10 s); atrial repolarisation is hidden inside it. The T wave is ventricular repolarisation. '
    'The PR (PQ) interval, from the start of P to the start of QRS, is the time from atrial excitation to ventricular excitation and is normally 0.12–0.20 s (about 0.16 s). '
    'The QT interval, from the start of QRS to the end of T, is the whole ventricular action potential, about 0.35–0.44 s depending on rate. The ST segment is flat because all ventricular cells are in the plateau at the same voltage. '
    'On the paper (25 mm/s) one small square is 0.04 s and one big square 0.2 s; 10 mm is 1 mV.',
    ['P = atrial depolarisation, ≤ 0.11 s', 'PR 0.12–0.20 s (AV conduction)', 'QRS = ventricular depolarisation, 0.06–0.10 s', 'T = ventricular repolarisation; QT ≈ 0.35–0.44 s', 'Paper: 1 small square = 0.04 s, big = 0.2 s, 10 mm = 1 mV'],
    '🧠 “P-QRS-T = Atria Go, Ventricles Go, Ventricles Reset.”',
    [R(9, 'waves-segments-and-intervals', 'Waves, segments and intervals'), G(9, 'build', 'Game: Draw the normal ECG'), G(9, 'values', 'Game: Normal values & paper'), C(9)]),
  I('ecg-leads', 'ECG leads: bipolar and unipolar limb leads, chest leads',
    'Describe the three types of ECG leads: where the electrodes are, which are positive, and what each group “looks at”.',
    'The standard bipolar limb leads (Einthoven) each record between two limbs: lead I from right arm (−) to left arm (+), lead II from right arm (−) to left leg (+), and lead III from left arm (−) to left leg (+). They form Einthoven’s triangle, and Einthoven’s law says that I + III = II. '
    'The augmented unipolar limb leads aVR, aVL and aVF record one limb as positive against the other two joined together. Leads I and aVL look at the lateral wall, II, III and aVF at the inferior wall, and aVR from the right shoulder (normally all negative). '
    'The six chest (precordial) leads V1–V6 have the exploring electrode on the chest and look at the heart in the horizontal plane: V1–V2 septal, V3–V4 anterior, V5–V6 lateral. The QRS changes from mostly negative in V1 to mostly positive in V6.',
    ['Bipolar I (RA−,LA+), II (RA−,LL+), III (LA−,LL+); Einthoven: I + III = II', 'Augmented unipolar aVR, aVL, aVF', 'Chest V1–V6 horizontal plane', 'Inferior II, III, aVF; lateral I, aVL, V5–V6; septal V1–V2; anterior V3–V4', 'aVR normally negative; R wave grows V1 → V6'],
    '🧠 “Two plus three equals two” – I + III = II.',
    [R(9, 'limb-leads-einthoven-s-triangle-and-the-augmented-leads', 'Limb leads: Einthoven’s triangle'), R(9, 'chest-precordial-leads', 'Chest (precordial) leads'), G(9, 'lab12', 'Game: 12-lead lab (wire the patient)'), G(9, 'leads', 'Game: The 12 cameras'), C(9, 'Interactive 12-lead explorer')]),
  I('ecg-axis', 'Mean electrical axis: determining it, normal position',
    'How do you determine the mean electrical axis from the ECG, and what is normal, left and right axis deviation with causes?',
    'The mean electrical axis is the average direction of ventricular depolarisation in the frontal plane. It is normally about +60°, with a normal range from about −30° to +90° (some books +110°). '
    'Quick method: look at the net QRS in lead I and aVF. Both positive means a normal axis. I positive and aVF negative means left axis deviation; I negative and aVF positive means right axis deviation. To be exact, plot the net QRS of two leads (for example I and III) on the hexaxial system and draw the resultant. '
    'Left axis deviation happens with left ventricular hypertrophy (hypertension, aortic stenosis), left anterior hemiblock, or a short wide chest. Right axis deviation happens with right ventricular hypertrophy (pulmonary hypertension, pulmonary stenosis), right bundle branch block, or a tall thin person.',
    ['Normal ≈ +60°, range −30° to +90°', 'Lead I + aVF both positive → normal', 'I +, aVF − → left deviation; I −, aVF + → right deviation', 'LAD: LV hypertrophy, left anterior hemiblock', 'RAD: RV hypertrophy, RBBB, thin tall people'],
    '🧠 “Leaving = Left”: in LAD the QRS in lead II/aVF leaves (goes down).',
    [R(9, 'the-qrs-axis', 'The QRS axis'), G(9, 'axis', 'Game: Find the axis')]),
  I('ecg-clin', 'Clinical significance of the ECG',
    'What can an ECG tell a doctor, and what can it not tell?',
    'The ECG shows the electrical activity of the heart, so it tells you the heart rate and rhythm, conduction (AV blocks, bundle branch blocks), the axis and hypertrophy, ischaemia and infarction (ST and T changes, Q waves), and electrolyte disturbances such as hyper- or hypokalaemia. '
    'It cannot show how well the heart pumps: a normal ECG does not mean normal contraction, and electrical activity can even continue without a pulse. For pumping you need echocardiography, ejection fraction and blood pressure.',
    ['Rate, rhythm, conduction blocks', 'Axis + hypertrophy', 'Ischaemia/infarction (ST, T, Q)', 'Electrolytes (K⁺, Ca²⁺)', 'Not the pumping function → echo'],
    '',
    [R(9, 'what-the-ecg-records', 'What the ECG records'), R(9, 'ischaemia-infarction-and-electrolytes', 'Ischaemia, infarction and electrolytes'), G(9, 'st', 'Game: ST, Q, T – what it means')]),
  I('ecg-arr', 'Arrhythmias: tachycardia, bradycardia, sinus arrhythmia',
    'Define tachycardia, bradycardia and sinus arrhythmia with causes. What happens to the heart rate during breathing?',
    'Tachycardia is a heart rate above 100/min. Causes are fever (about +18 beats per °C), sympathetic stimulation, exercise, blood loss, hyperthyroidism and toxic weakness of the myocardium. '
    'Bradycardia is a rate below 60/min. It is normal in athletes (large stroke volume) and happens with vagal stimulation, for example the carotid sinus reflex. '
    'Sinus arrhythmia is a normal variation of the sinus rate with breathing: the rate rises during inspiration and falls during expiration, mainly because the vagal and sympathetic outflow to the SA node changes with each breath (spill-over from the respiratory centre and stretch reflexes).',
    ['Tachycardia > 100/min: fever, sympathetic, exercise, blood loss, thyroid', 'Bradycardia < 60/min: athletes, vagal stimulation', 'Sinus arrhythmia: ↑ HR on inspiration, ↓ on expiration', 'Cause: respiratory changes of vagal/sympathetic outflow'],
    '🧠 “Breathe IN – heart rate IN-creases.”',
    [R(9, 'pacemaker-abnormalities', 'Pacemaker abnormalities'), G(9, 'detective', 'Game: ECG detective'), G(9, 'rate', 'Game: Count the rate')]),
  I('ecg-av', 'Atrioventricular conduction abnormalities',
    'Describe the degrees of AV block and how each looks on the ECG.',
    'In first-degree AV block every P wave is conducted, but slowly: the PR interval is longer than 0.20 s. '
    'In second-degree block some P waves are not followed by a QRS. In Mobitz I (Wenckebach) the PR interval gets longer with each beat until one P is blocked, then the cycle starts again – usually an AV-node problem. In Mobitz II the PR stays constant and suddenly a P is not conducted; the problem lies lower (His–Purkinje) and it can progress to complete block. '
    'In third-degree (complete) block no impulse passes: the P waves and the QRS complexes march independently, and the ventricles beat at a slow escape rate (15–40/min from Purkinje fibres). Causes are ischaemia, inflammation, strong vagal stimulation, compression by scar or calcification and drugs (digitalis).',
    ['1st degree: PR > 0.20 s, all conducted', 'Mobitz I: PR grows until a dropped beat (AV node)', 'Mobitz II: constant PR, sudden dropped beat (His–Purkinje, dangerous)', '3rd degree: P and QRS independent, slow escape', 'Causes: ischaemia, inflammation, vagus, drugs'],
    '🧠 “Longer, longer, longer, drop – now you have a Wenckebach.”',
    [R(9, 'conduction-blocks', 'Conduction blocks'), G(9, 'detective', 'Game: ECG detective')]),
  I('ecg-extra', 'Causes of extrasystoles',
    'What is an extrasystole, what causes it, and why does a ventricular extrasystole have a compensatory pause?',
    'An extrasystole (premature contraction) is a beat that starts from an ectopic focus before the next normal beat. '
    'Causes are local ischaemia, calcified plaques pressing on the muscle, toxic irritation of the AV node, Purkinje system or myocardium by drugs, nicotine or caffeine, and also lack of sleep, anxiety and electrolyte disturbances. '
    'A premature ventricular contraction has a wide, bizarre QRS without a P wave, because the impulse spreads slowly through muscle. The ventricle is still refractory when the next sinus impulse arrives, so that one is lost and a compensatory pause follows. Because the ventricle filled only a short time, the premature beat ejects little blood and the pulse may be missed.',
    ['Premature beat from an ectopic focus', 'Causes: ischaemia, calcified plaques, toxins/drugs, nicotine, caffeine, lack of sleep, anxiety', 'PVC: wide bizarre QRS, no P, opposite T', 'Compensatory pause: next sinus impulse falls in refractory period', 'Little filling → weak or missing pulse (pulse deficit)'],
    '',
    [R(9, 'ectopic-beats-flutter-and-fibrillation', 'Ectopic beats, flutter and fibrillation'), G(9, 'detective', 'Game: ECG detective')]),
 ]}

CH_C = {
 'id': 'cyc', 'title': 'Mechanical events of the cardiac cycle', 'lec': 10, 'items': [
  I('cyc-phases', 'Cardiac cycle: phases of systole and diastole',
    'List the phases of the cardiac cycle in order and say which valves are open or closed in each one.',
    'Systole starts with isovolumetric contraction: the ventricle contracts, its pressure rises above the atrium and closes the AV valves, but it is still below the aortic pressure, so all four valves are closed and the volume does not change. '
    'When the left ventricular pressure exceeds about 80 mmHg the semilunar valves open and ejection starts: rapid ejection (about 70 % of the stroke volume) and then reduced ejection. '
    'Diastole starts with isovolumetric relaxation: the semilunar valves close, the AV valves are still closed, and the pressure falls without a change in volume. When ventricular pressure falls below atrial pressure the AV valves open: rapid filling, then slow filling (diastasis), and finally atrial contraction, which adds the last part of the filling.',
    ['Isovolumetric contraction – all valves closed', 'Ejection (rapid, reduced) – semilunar open', 'Isovolumetric relaxation – all valves closed', 'Rapid filling → diastasis → atrial systole – AV valves open', 'Valves move only by pressure differences'],
    '🧠 “Contract – Eject – Relax – Fill”: closed, open, closed, open.',
    [R(10, 'the-cardiac-cycle-and-its-two-rules', 'The cardiac cycle and its two rules'), R(10, 'ventricular-systole', 'Ventricular systole'), G(10, 'guided', 'Game: Walk through one heartbeat'), G(10, 'commander', 'Game: You are the valves'), C(10)]),
  I('cyc-hr', 'Effect of heart rate on the duration of the cycle',
    'How long is the cardiac cycle at 72/min, and what happens to systole and diastole when the heart rate rises?',
    'The duration of the cycle is 60 divided by the heart rate: at 72/min it is about 0.83 s, of which systole takes about 0.3 s and diastole about 0.5 s. '
    'When the rate rises, both shorten, but diastole shortens much more than systole. At a normal rate systole is about 40 % of the cycle; at three times the normal rate it becomes about 65 %. '
    'Because filling happens in diastole, at very high rates the heart does not fill completely, so stroke volume falls. The coronary flow of the left ventricle also happens mainly in diastole, which is why tachycardia is dangerous in coronary disease.',
    ['Cycle = 60 / HR; 72/min → 0.83 s', 'Systole ≈ 0.3 s, diastole ≈ 0.5 s', 'Higher HR: diastole shortens much more', 'Systole 40 % of cycle at rest, ~65 % at 3× rate', 'Less filling time → ↓ SV; less coronary perfusion'],
    '🧠 Tachycardia “steals from diastole”.',
    [R(10, 'the-cardiac-cycle-and-its-two-rules', 'The cardiac cycle and its two rules'), R(11, 'factors-that-change-heart-rate', 'Factors that change heart rate')]),
  I('cyc-ecg', 'Relationship of the ECG to the cardiac cycle',
    'Line up the ECG waves with the mechanical events and the heart sounds.',
    'Electrical events always come just before the mechanical ones. The P wave precedes atrial contraction (the a wave of atrial pressure). '
    'The QRS complex starts just before ventricular contraction; the first heart sound (closing of the AV valves) comes right after the QRS, at the beginning of isovolumetric contraction. '
    'The T wave appears near the end of ejection, as the ventricle repolarises, and the second heart sound (closing of the semilunar valves) comes at the end of the T wave, at the start of isovolumetric relaxation.',
    ['P → atrial contraction (a wave)', 'QRS → ventricular contraction; S1 just after QRS', 'T → end of ejection', 'S2 at end of T', 'Electrical before mechanical'],
    '🧠 “Spark first, squeeze second.”',
    [R(9, 'ecg-action-potential-and-heart-sounds', 'ECG, action potential and heart sounds'), R(10, 'the-wiggers-diagram-and-the-atrial-a-c-v-waves', 'The Wiggers diagram'), C(10, 'Interactive Wiggers diagram')]),
  I('cyc-pumps', 'Atria and ventricles as pumps; pressures and volumes in each period',
    'Why are the atria called “primer pumps”? Give the volumes and pressures in the left ventricle during the cycle, and the atrial a, c, v waves.',
    'About 80 % of the blood flows straight from the veins through the atria into the ventricles before the atria contract. Atrial contraction adds only the last 10–20 %, so the atria are primer pumps: the heart works well without them at rest, but they matter in exercise and in stiff ventricles. '
    'The ventricle fills to an end-diastolic volume of about 110–120 mL, with a pressure of only a few mmHg. During isovolumetric contraction the pressure rises to about 80 mmHg, during ejection to about 120 mmHg, and the volume falls to an end-systolic volume of about 40–50 mL. The right ventricle reaches only about 25 mmHg. '
    'Atrial pressure shows three waves: the a wave (atrial contraction), the c wave (AV valve bulging back at the start of ventricular contraction) and the v wave (atrial filling while the AV valves are closed).',
    ['80 % of filling passive; atria add 10–20 % (primer pump)', 'LV: EDV ≈ 120 mL, ESV ≈ 50 mL', 'LV pressure up to ≈ 120 mmHg; RV ≈ 25 mmHg', 'Aortic valve opens at ≈ 80 mmHg', 'a = atrial contraction, c = ventricular contraction, v = venous filling'],
    '🧠 a-c-v = “Atrium squeezes, Contraction bulges, Veins fill.”',
    [R(10, 'volumes-edv-esv-and-stroke-volume', 'Volumes: EDV, ESV and SV'), R(10, 'the-wiggers-diagram-and-the-atrial-a-c-v-waves', 'The Wiggers diagram and a-c-v waves'), G(10, 'numbers', 'Game: Volumes, pressures, times')]),
  I('cyc-sv', 'Stroke volume, cardiac output, ejection fraction',
    'Define stroke volume, ejection fraction and cardiac output and give normal values.',
    'Stroke volume is the blood ejected by one ventricle in one beat: end-diastolic volume minus end-systolic volume, about 120 − 50 = 70 mL. '
    'Ejection fraction is the stroke volume divided by the end-diastolic volume, normally about 60 % (55–70 %); it is the most used clinical measure of contractility and is measured by echocardiography. '
    'Cardiac output is the volume pumped by one ventricle per minute: heart rate × stroke volume, about 70 × 70 mL ≈ 5 L/min at rest.',
    ['SV = EDV − ESV ≈ 70 mL', 'EF = SV / EDV ≈ 60 % (55–70 %)', 'CO = HR × SV ≈ 5 L/min', 'EF measured by echocardiography'],
    '',
    [R(10, 'volumes-edv-esv-and-stroke-volume', 'Volumes: EDV, ESV and stroke volume'), G(11, 'fick', 'Game: Measure the output')]),
  I('cyc-valves', 'Function of the valves',
    'How do the AV and semilunar valves work, and what is the role of the papillary muscles and chordae tendineae?',
    'The valves open and close passively, only because of pressure differences: a valve opens when the pressure behind it is higher and closes when blood begins to flow backward. '
    'The thin AV valves (tricuspid and mitral) close almost without back-flow. The papillary muscles contract with the ventricle and pull the chordae tendineae, so the cusps do not bulge too far back into the atria; they do not close the valve. A ruptured chorda or paralysed papillary muscle causes regurgitation. '
    'The semilunar valves (aortic and pulmonary) close with a fast snap because of the high pressures; their openings are smaller, so blood leaves with higher velocity and they suffer more mechanical wear.',
    ['Valves move passively by pressure gradients', 'AV valves: chordae + papillary muscles prevent prolapse, do not close the valve', 'Semilunar valves: snap shut, high velocity, more wear', 'Damaged chordae/papillary → regurgitation'],
    '',
    [R(10, 'the-cardiac-cycle-and-its-two-rules', 'The cardiac cycle and its two rules'), G(10, 'commander', 'Game: You are the valves')]),
  I('cyc-work', 'Cardiac work; metabolism of cardiac muscle',
    'What is the stroke work of the heart, what is it made of, and how does the heart get its energy?',
    'The external work of one beat (stroke work) is the area inside the pressure–volume loop: roughly stroke volume × mean ejection pressure. Most of it is volume–pressure work; the kinetic energy of the ejected blood is normally only about 1 %, but it rises a lot in aortic stenosis. '
    'The right ventricle does about one-sixth of the work of the left because its pressure is much lower. '
    'The heart gets about 70 % of its energy from fatty acids and the rest from lactate and glucose, almost all by oxidation. Its efficiency is about 20–25 %. Oxygen use depends mainly on the wall tension and its duration, so pressure work (high afterload) costs much more oxygen than volume work.',
    ['Stroke work = area of PV loop ≈ SV × pressure', 'Volume–pressure work + kinetic energy (~1 %)', 'RV work ≈ 1/6 of LV', 'Energy: 70 % fatty acids, aerobic; efficiency 20–25 %', 'O₂ use ∝ tension × time: pressure work is expensive'],
    '',
    [R(10, 'pressure-volume-loop-stroke-work-and-o2-consumption', 'PV loop, stroke work and O₂ consumption'), G(10, 'pv', 'Game: Draw the pressure–volume loop'), C(10)]),
  I('cyc-sounds', 'Heart sounds: causes, auscultation areas, phonocardiogram',
    'What causes S1, S2, S3 and S4, where do you listen to each valve, and what is a phonocardiogram?',
    'The first heart sound is made by the closure of the AV valves at the start of systole: the cusps and blood vibrate. It is long and low-pitched (about 0.14 s). The second sound is made by the closure of the aortic and pulmonary valves at the end of systole; it is shorter and higher (about 0.11 s) and splits during inspiration. '
    'A third sound in early diastole comes from rapid filling (normal in children, pathological in older adults with heart failure); a fourth sound comes from atrial contraction into a stiff ventricle. '
    'Auscultation areas: aortic – 2nd right intercostal space next to the sternum; pulmonary – 2nd left; tricuspid – lower left sternal border (4th–5th space); mitral – apex, 5th left intercostal space in the midclavicular line. '
    'A phonocardiogram is a recording of the heart sounds with a microphone, shown as a graph next to the ECG.',
    ['S1: AV valves close, start of systole, low and long', 'S2: semilunar valves close, end of systole, high and short, splits on inspiration', 'S3 rapid filling; S4 atrial contraction into stiff ventricle', 'Aortic 2nd R ICS; pulmonary 2nd L ICS; tricuspid lower L sternal border; mitral apex 5th ICS MCL', 'Phonocardiogram = recorded sounds'],
    '🧠 “All Patients Take Medicine” – Aortic, Pulmonary, Tricuspid, Mitral, from top right in a Z.',
    [R(10, 'heart-sounds', 'Heart sounds'), G(10, 'sounds', 'Game: Heart sounds')]),
  I('cyc-murmurs', 'Heart murmurs – causes and relation to the cycle',
    'What is a murmur, why does it happen, and which valve lesions give systolic and which diastolic murmurs?',
    'A murmur is an abnormal sound caused by turbulent flow, when blood passes fast through a narrow (stenotic) opening or flows backward through a leaking (regurgitant) valve. '
    'Systolic murmurs happen when blood is ejected: aortic and pulmonary stenosis, and mitral or tricuspid regurgitation (and a ventricular septal defect). '
    'Diastolic murmurs happen during filling: aortic and pulmonary regurgitation (back-flow early in diastole) and mitral or tricuspid stenosis (rumbling filling murmur). A patent ductus arteriosus gives a continuous “machinery” murmur.',
    ['Murmur = turbulence (stenosis or regurgitation)', 'Systolic: AS, PS, MR, TR, VSD', 'Diastolic: AR, PR, MS, TS', 'PDA: continuous machinery murmur'],
    '🧠 “ARMS are diastolic” – Aortic Regurgitation, Mitral Stenosis; the opposite pair (AS, MR) is systolic.',
    [R(10, 'murmurs-and-auscultation', 'Murmurs and auscultation'), G(10, 'murmurs', 'Game: Systolic or diastolic murmur?')]),
 ]}

CH_D = {
 'id': 'co', 'title': 'The cardiac output', 'lec': 11, 'items': [
  I('co-def', 'Definition of CO, normal values at rest and in activity, cardiac index',
    'Define cardiac output and cardiac index and give the normal values at rest and in heavy exercise.',
    'Cardiac output is the amount of blood pumped by each ventricle per minute. In a resting young man it is about 5.6 L/min, in women about 4.9 L/min – about 5 L/min in adults. '
    'Because it rises with body size, it is expressed per square metre of body surface: the cardiac index is about 3 L/min/m². It is highest around age 10 and falls with age. '
    'In heavy exercise the output can rise 4–7 times: to about 20–25 L/min in an untrained young man and up to about 35 L/min in a trained marathon runner.',
    ['CO = blood per ventricle per minute ≈ 5 L/min', 'Cardiac index ≈ 3 L/min/m²', 'Exercise: 20–25 L/min, athletes ≈ 35 L/min', 'CO = HR × SV'],
    '',
    [R(11, 'definitions-and-values', 'Definitions and values'), G(11, 'values', 'Game: Definitions & values')]),
  I('co-vr', 'Relationship between cardiac output and venous return',
    'Why must cardiac output equal venous return, and what actually controls the cardiac output in a healthy person?',
    'In a steady state the heart can only pump out the blood that comes back to it, so cardiac output equals venous return. '
    'In a healthy person the heart is not the limiting factor: thanks to the Frank–Starling mechanism it pumps whatever amount returns. So the cardiac output is controlled mainly by the periphery – by the sum of all local blood flows, each set by the metabolic needs of its tissue. '
    'Venous return depends on the mean systemic filling pressure (about 7 mmHg) minus the right atrial pressure, divided by the resistance to venous return.',
    ['Steady state: CO = venous return', 'Healthy heart pumps what returns (Frank–Starling)', 'CO is set by sum of local tissue flows', 'VR = (MSFP − RAP) / RVR; MSFP ≈ 7 mmHg'],
    '🧠 “The heart is the servant, the tissues are the boss.”',
    [R(11, 'venous-return', 'Venous return'), R(11, 'co-venous-return-and-peripheral-resistance-low-and-high-cardiac-output', 'CO, venous return and peripheral resistance')]),
  I('co-fs', 'Frank–Starling mechanism; ventricular function curves',
    'State the Frank–Starling law, explain its mechanism and draw a ventricular function curve.',
    'The Frank–Starling law: the more the heart is filled during diastole, the greater the force of contraction and the more blood it pumps – within physiological limits, the heart pumps all the blood that returns to it. '
    'Mechanism: a larger end-diastolic volume stretches the fibres toward the optimal overlap of actin and myosin, increases the Ca²⁺ sensitivity of troponin, and stretch of the right atrial wall also raises the heart rate by 10–20 % (Bainbridge-like effect). '
    'Ventricular function curves plot stroke work or cardiac output against the atrial pressure (filling). The curve rises steeply and then flattens. Sympathetic stimulation shifts it up and to the left (more output for the same filling); vagal stimulation or heart damage shifts it down.',
    ['More filling (EDV) → stronger contraction → bigger SV', 'Mechanism: optimal actin–myosin overlap + ↑ Ca²⁺ sensitivity', 'Function curve: SV/CO vs atrial pressure', 'Sympathetic shifts curve up-left; failure shifts it down'],
    '🧠 “Fill more, fire more.”',
    [R(11, 'preload-and-the-frank-starling-law', 'Preload and the Frank–Starling law'), G(11, 'concepts', 'Game: Starling, Anrep, Bowditch'), C(11)]),
  I('co-pac', 'Concept of preload, afterload and contractility',
    'Define preload, afterload and contractility and say what each does to the pressure–volume loop.',
    'Preload is the degree of stretch of the muscle before contraction, practically the end-diastolic pressure or volume. More preload makes the loop wider to the right and increases the stroke volume. '
    'Afterload is the load the ventricle must overcome to eject, practically the arterial (aortic) pressure or the wall tension. More afterload makes the loop taller and narrower: the aortic valve opens later, ejection ends at a larger end-systolic volume, and the stroke volume falls. '
    'Contractility is the strength of contraction at a given preload and afterload, independent of fibre length. More contractility moves the end-systolic point up and to the left (steeper ESPVR), so the ESV falls and the stroke volume and ejection fraction rise.',
    ['Preload = stretch before contraction (EDV/EDP) → wider loop', 'Afterload = pressure to eject against (aortic pressure) → taller, narrower loop, ↑ ESV', 'Contractility = force at same preload/afterload → ↓ ESV, steeper ESPVR', 'EF is the clinical index of contractility'],
    '🧠 Pre = before squeezing (filling), After = after the valve opens (aorta), Contractility = how hard.',
    [R(11, 'afterload', 'Afterload'), R(11, 'contractility-and-lusitropy', 'Contractility and lusitropy'), R(11, 'everything-in-the-pressure-volume-loop', 'Everything in the PV loop'), G(11, 'levers', 'Game: Which lever does it pull?'), G(11, 'pump', 'Game: Run the pump'), C(11)]),
  I('co-auto', 'Control of heart activity by autonomic nerves; effect of sympathetic stimulation and blood volume on CO',
    'What do sympathetic stimulation and an increase in blood volume do to the cardiac output, and why?',
    'Strong sympathetic stimulation raises the heart rate (from 70 to 180–200/min) and doubles the force, so the heart can pump up to about two to three times more. But this extra pumping capacity only raises the output if more blood returns. '
    'Sympathetic stimulation does this too: it constricts the veins and raises the mean systemic filling pressure, so venous return and output rise together. '
    'An increase in blood volume (for example a transfusion) raises the mean systemic filling pressure, so venous return and cardiac output rise; within minutes the extra volume is partly stored in stretched veins and filtered into the tissues, and the kidneys excrete it later. '
    'Strong vagal stimulation can lower the heart rate to 20–30/min and reduce the output.',
    ['Sympathetic: ↑ HR to 180–200 + ↑ force → pumping capacity ×2–3', 'Also venoconstriction → ↑ MSFP → ↑ venous return', 'More blood volume → ↑ MSFP → ↑ VR and CO', 'Vagal stimulation ↓ HR → ↓ CO'],
    '',
    [R(11, 'the-control-plan-co-hr-sv', 'The control plan: CO = HR × SV'), R(11, 'factors-that-change-heart-rate', 'Factors that change heart rate')]),
  I('co-venret', 'Factors affecting venous return and its distribution (muscle pump, respiratory pump, venomotor tone, gravity)',
    'Name the four main factors that help or hinder venous return and explain how each works.',
    'Venous return is driven by the pressure gradient from the small veins (mean systemic filling pressure) to the right atrium. '
    'The skeletal muscle pump: contracting leg muscles squeeze the deep veins, and the venous valves let the blood go only toward the heart. '
    'The respiratory pump: during inspiration the intrathoracic pressure becomes more negative and the abdominal pressure rises, so blood is drawn into the thoracic veins and right atrium. '
    'Venomotor tone: sympathetic constriction of the veins (which hold about 64 % of the blood) pushes blood toward the heart. '
    'Gravity: in standing, blood pools in the leg veins (about 500 mL), venous return and stroke volume fall, which the baroreceptor reflex must correct; lying down or raising the legs increases venous return. '
    'A higher right atrial pressure (heart failure) reduces venous return, and a larger blood volume increases it.',
    ['Gradient: MSFP − right atrial pressure', 'Muscle pump + venous valves', 'Respiratory pump: inspiration ↓ intrathoracic pressure', 'Venomotor tone (sympathetic) – veins hold 64 % of blood', 'Gravity: standing pools ≈ 500 mL in legs'],
    '🧠 “Muscles, Mouth, Motor tone, Mass of gravity” – 4 M of venous return.',
    [R(11, 'venous-return', 'Venous return')]),
  I('co-inotr', 'Myocardial contractility: sympathetic, hormones, cellular mechanisms, positive and negative inotropic agents',
    'Which agents increase or decrease contractility, and what is the common cellular mechanism?',
    'Almost every inotropic agent works by changing the amount of Ca²⁺ available to troponin. '
    'Positive inotropic agents: noradrenaline and adrenaline on β1 receptors (cAMP → more Ca²⁺ entry and faster SR uptake), dobutamine and dopamine, glucagon, thyroid hormone (more receptors and myosin ATPase), digitalis (inhibits the Na⁺/K⁺-ATPase → less Na⁺ gradient for the Na⁺/Ca²⁺ exchanger → more Ca²⁺ stays in the cell), caffeine and other phosphodiesterase inhibitors, high extracellular Ca²⁺, and a higher heart rate (Bowditch staircase). '
    'Negative inotropic agents: acetylcholine (small effect on ventricles), β-blockers, Ca²⁺-channel blockers, hypoxia, acidosis, hyperkalaemia, toxins and heart failure.',
    ['Common path: more or less Ca²⁺ for troponin', 'Positive: NE/E (β1, cAMP), dobutamine, glucagon, thyroid hormone, digitalis, Ca²⁺, caffeine, ↑ HR (Bowditch)', 'Digitalis: Na⁺/K⁺-ATPase block → ↑ intracellular Ca²⁺', 'Negative: β-blockers, Ca²⁺ blockers, hypoxia, acidosis, hyperkalaemia, ACh'],
    '🧠 Every inotrope is a “calcium dealer”.',
    [R(8, 'control-of-the-force-inotropic-agents', 'Control of the force – inotropic agents'), R(8, 'effects-of-k-and-hormones', 'Effects of K⁺ and hormones'), R(11, 'contractility-and-lusitropy', 'Contractility and lusitropy')]),
  I('co-ap', 'Effect of arterial pressure (afterload) on stroke volume; homeometric autoregulation',
    'What happens to stroke volume and cardiac output when the arterial pressure rises? Explain the Anrep and Bowditch effects.',
    'Note: the syllabus writes “(preload)”, but arterial pressure is the afterload. '
    'A sudden rise in aortic pressure first reduces stroke volume, because the ventricle must reach a higher pressure before the valve opens. The blood left behind increases the end-diastolic volume, and the Frank–Starling mechanism restores the stroke volume within a few beats. '
    'In addition, within minutes contractility rises without a change in fibre length – the Anrep effect (homeometric autoregulation). So up to a mean pressure of about 160 mmHg the cardiac output hardly falls. '
    'The Bowditch (staircase, Treppe) effect: when the heart rate rises, contractility rises because more Ca²⁺ accumulates in the cells.',
    ['↑ arterial pressure = ↑ afterload → first ↓ SV', 'Frank–Starling compensation via ↑ EDV', 'Anrep: ↑ contractility after ↑ afterload (homeometric)', 'CO nearly unchanged up to ~160 mmHg', 'Bowditch: ↑ HR → ↑ contractility (Ca²⁺)'],
    '🧠 Anrep = Afterload; Bowditch = Beats (rate).',
    [R(11, 'homeometric-autoregulation-anrep-and-bowditch', 'Homeometric autoregulation: Anrep and Bowditch'), R(11, 'afterload', 'Afterload'), G(11, 'concepts', 'Game: Starling, Anrep, Bowditch')]),
  I('co-tpr', 'Effect of total peripheral resistance on long-term CO; high CO with low resistance',
    'How does total peripheral resistance affect the long-term cardiac output? Give examples of high cardiac output caused by low resistance.',
    'In the long term, as long as the heart and arterial pressure are normal, cardiac output changes in the opposite direction to total peripheral resistance (CO = arterial pressure / TPR). When resistance falls, more blood flows back to the heart and the output rises; when resistance rises, the output falls. '
    'Examples of high output because of low resistance: beriberi (thiamine deficiency → peripheral vasodilation), an arteriovenous fistula (shunt), hyperthyroidism (high metabolism → vasodilation) and anaemia (low viscosity and tissue hypoxia → vasodilation).',
    ['Long term: CO ∝ 1/TPR (CO = AP / TPR)', '↓ TPR → ↑ venous return → ↑ CO', 'High-output states: beriberi, AV fistula, hyperthyroidism, anaemia'],
    '🧠 “B-A-H-A” – Beriberi, AV fistula, Hyperthyroid, Anaemia.',
    [R(11, 'co-venous-return-and-peripheral-resistance-low-and-high-cardiac-output', 'CO, venous return and peripheral resistance')]),
  I('co-low', 'Conditions that decrease the heart’s ability to pump and decrease CO',
    'Name conditions that lower the cardiac output – both from the heart and from the periphery.',
    'Cardiac causes (the heart cannot pump): coronary occlusion and myocardial infarction, severe valve disease, myocarditis, cardiac tamponade, and metabolic damage of the heart muscle (hypoxia, acidosis). Very high or very low heart rates also reduce the output. '
    'Peripheral causes (too little blood returns): decreased blood volume (haemorrhage), acute venous dilation (for example sudden loss of sympathetic tone), obstruction of large veins, and decreased tissue mass or metabolism. '
    'When the output falls so much that tissues suffer from lack of nutrients, the result is circulatory shock.',
    ['Cardiac: infarction, valve disease, myocarditis, tamponade, metabolic damage, extreme HR', 'Peripheral: blood loss, venous dilation, vein obstruction, ↓ tissue metabolism', 'Too low CO → circulatory shock'],
    '',
    [R(11, 'co-venous-return-and-peripheral-resistance-low-and-high-cardiac-output', 'Low and high cardiac output')]),
 ]}
