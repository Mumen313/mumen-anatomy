"""Colloquium 1 lecture videos L1–L7: figures + specs.  python3 work/phys/c1.py"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figs import chain, compare, cycle, GOLD, BLUE, RED, GREEN, PURP
from lib import title, card, fig, lst, quiz, answer, write

# ---------------------------------------------------------------- figures
chain('l1_loop', ['STIMULUS\nchange', 'SENSOR\nreceptor', 'CONTROL\nCENTRE\nset point', 'EFFECTOR', 'RESPONSE\nopposite\nto change'], loop='negative feedback: the response removes the stimulus',
      cols=[RED, BLUE, GOLD, GREEN, GREEN])
compare('l1_fb', ['', 'negative feedback', 'positive feedback'], [
    ['response', 'opposes the change', 'amplifies the change'], ['result', 'stability, back to set point', 'runs away – needs an end point'],
    ['examples', 'BP, temperature, glucose', 'childbirth, clotting, LH surge'], ['when it fails', 'disease', 'vicious cycle (bleeding)']])
chain('l2_ways', ['simple\ndiffusion', 'channel', 'carrier\n(facilitated)', 'pump\n(primary active)', 'vesicles'],
      sub=['O₂, CO₂, steroids\nno protein, no ATP', 'water, ions\nfast, gated', 'glucose (GLUT)\nsaturates', 'Na⁺/K⁺-ATPase\nATP, uphill', 'endo-/exocytosis\nATP'],
      cols=[BLUE, BLUE, BLUE, RED, PURP])
compare('l2_tonic', ['', 'isotonic', 'hypotonic', 'hypertonic'], [
    ['example', '0.9 % NaCl', 'pure water', '3 % NaCl'], ['water moves', 'no net flow', 'INTO the cell', 'OUT of the cell'],
    ['red cell', 'normal disc', 'swells → haemolysis', 'shrinks → crenation']], hcols=(GREEN, BLUE, RED))
chain('l2_pump', ['Na⁺/K⁺ pump\n3 Na⁺ out · 2 K⁺ in\n1 ATP', 'low Na⁺ inside\n= a "spring"', 'SGLT: Na⁺ flows in\nand drags glucose\nuphill', 'GLUT: glucose\nleaves the other\nside'],
      sub=['primary active', 'gradient = stored energy', 'secondary active', 'facilitated diffusion'], cols=[RED, GOLD, GREEN, BLUE])
chain('l3_rmp', ['pump makes\ngradients\nK⁺ in · Na⁺ out', 'K⁺ leak\nchannels', 'K⁺ leaves,\nanions stay', 'inside negative\n≈ −70 mV\nnear E_K −94'], cols=[RED, BLUE, BLUE, GOLD])
compare('l3_cond', ['', 'unmyelinated', 'myelinated'], [
    ['how', 'continuous – every patch fires', 'saltatory – node to node'], ['speed', '0.2 – 2 m/s', 'up to 120 m/s'],
    ['energy', 'high', 'low (pump only at nodes)'], ['disease', '–', 'MS (CNS) · Guillain–Barré (PNS)']])
chain('l4_syn', ['AP reaches\nterminal', 'Ca²⁺ channels\nopen\nCa²⁺ in', 'vesicles fuse\n(SNARE)\ntransmitter out', 'binds\nreceptors', 'EPSP or IPSP', 'removal\nenzyme · reuptake'],
      cols=[GOLD, GREEN, GOLD, BLUE, PURP, RED], fs=15)
compare('l4_epsp', ['', 'EPSP', 'IPSP'], [
    ['ions', 'Na⁺ in (cation channels)', 'Cl⁻ in or K⁺ out'], ['membrane', 'depolarized – closer to threshold', 'hyperpolarized – further away'],
    ['transmitter', 'glutamate, ACh', 'GABA, glycine'], ['size', '≈ 1 mV – must summate', 'cancels EPSPs']], hcols=(GREEN, RED))
compare('l5_nt', ['', 'excitatory', 'inhibitory', 'modulators'], [
    ['main', 'glutamate (brain)', 'GABA (brain) · glycine (cord)', 'neuropeptides, NO'], ['others', 'ACh (NMJ, ANS)', 'some dopamine actions', 'substance P, opioids'],
    ['toxin', 'excitotoxicity', 'strychnine · tetanus toxin', '–']], hcols=(GREEN, RED, PURP))
chain('l5_arc', ['RECEPTOR\nmuscle spindle', 'AFFERENT\nIa fibre', 'CENTRE\none synapse\nin the cord', 'EFFERENT\nα-motor neuron', 'EFFECTOR\nquadriceps'], cols=[BLUE, BLUE, GOLD, RED, RED])
compare('l5_lesion', ['', 'upper motor neuron', 'lower motor neuron'], [
    ['tone', 'spastic', 'flaccid'], ['reflexes', 'brisk – hyperreflexia', 'weak or absent'], ['Babinski', 'positive', 'negative'], ['muscle', 'little wasting', 'atrophy, fasciculations']], hcols=(PURP, BLUE))
compare('l6_ans', ['', 'sympathetic', 'parasympathetic'], [
    ['outflow', 'thoracolumbar T1 – L2', 'craniosacral III VII IX X, S2–4'], ['ganglia', 'near the cord (chain)', 'in or near the organ'],
    ['transmitter', 'ACh → NE (sweat: ACh)', 'ACh → ACh'], ['receptors', 'α1 α2 β1 β2', 'nicotinic → muscarinic'], ['mood', 'fight or flight', 'rest and digest']], hcols=(RED, GREEN))
compare('l6_rec', ['', 'α1', 'β1', 'β2', 'M'], [
    ['where', 'vessels,\npupil dilator', 'heart,\nkidney (renin)', 'bronchi,\nmuscle vessels', 'heart, gut,\nglands, eye'],
    ['effect', 'constriction', 'faster,\nstronger heart', 'relaxation', 'slow heart,\nsecretion'], ['block it', 'prazosin', 'β-blockers', '–', 'atropine']],
    hcols=(RED, GOLD, BLUE, GREEN), fs=14)
chain('l7_ecc', ['AP on the\nmuscle fibre', 'T tubule\nDHP receptor', 'ryanodine\nreceptor opens\nSR Ca²⁺ out', 'Ca²⁺ binds\ntroponin C', 'tropomyosin\nmoves', 'cross-bridges\ncycle'], cols=[GOLD, BLUE, GREEN, GREEN, BLUE, RED], fs=15)
cycle('l7_xb', ['myosin binds\nactin', 'power stroke\n(ADP + Pi out)', 'ATP binds\n→ detach', 'ATP split\n→ head cocked'], centre='cross-bridge\ncycle', cols=[GOLD, RED, GREEN, BLUE])
compare('l7_smooth', ['', 'skeletal', 'smooth'], [
    ['Ca²⁺ sensor', 'troponin C', 'calmodulin → MLCK'], ['Ca²⁺ source', 'SR only', 'SR + outside'], ['control', 'somatic nerves', 'ANS, hormones, stretch'],
    ['special', 'tetanus, recruitment', 'latch state, stress relaxation']], hcols=(GOLD, BLUE))

# ---------------------------------------------------------------- L1
write(1, 'Homeostasis and Control Systems', [
 title(1, 'Homeostasis and Control Systems', 1, 'Lecture one. Homeostasis and control systems. This is the idea that holds all of physiology together, so let us build it step by step.'),
 card('bq', 'The big question', 'Outside it can be minus ten or plus forty degrees – why does your blood stay at 37 °C, pH 7.4 and the same salt level?',
      'Outside it can be freezing or burning hot, you can eat a lot or nothing at all. And still your blood stays at thirty seven degrees, at a pH of seven point four, with almost the same salt every day. Who keeps it so constant?'),
 fig('fluids', 'Where the cells live', 'fluids',
     'Start with the water. About sixty percent of your body weight is water. Two thirds of it sit inside the cells, rich in potassium and proteins. One third is outside, rich in sodium, chloride and bicarbonate. This extracellular fluid is the internal environment. The cells live in it, so it is exactly this fluid that the body must keep constant.'),
 lst('def', 'Homeostasis', [['A constant internal environment – a dynamic balance, not a frozen state', 'constant'],
     ['Every organ helps: lungs, kidneys, gut, liver, heart', 'every organ'], ['Failure of homeostasis = disease; total failure = death', 'disease']],
     'Homeostasis means a constant internal environment. It is a dynamic balance, values wobble a little around a normal point all the time. Every organ helps: the lungs bring oxygen, the kidneys clean the blood, the gut brings food and the heart moves everything. When homeostasis fails, we call it disease.'),
 fig('loop', 'The control loop', 'l1_loop',
     'Every control system has the same parts. A stimulus changes a variable. A sensor notices it. A control centre compares it with the set point. An effector then makes a response, and in negative feedback this response is opposite to the change. So when the variable is back at the set point, the stimulus is gone and the loop switches itself off.'),
 lst('ex', 'Two loops you use every day', [['Blood pressure rises → baroreceptors fire more → heart slows, vessels widen → pressure falls', 'blood pressure'],
     ['Too warm → hypothalamus → sweating, skin vessels dilate → you cool down', 'too warm'], ['Fever: the set point itself is raised – the loop still works', 'fever']],
     'Two examples. When blood pressure rises, the baroreceptors fire more, the brain slows the heart and widens the vessels, and the pressure falls again. When you are too warm, the hypothalamus makes you sweat and opens the skin vessels, so you cool down. And fever is not a broken loop: the set point itself is raised, so you shiver until you reach the new value.'),
 fig('fb', 'Negative versus positive feedback', 'l1_fb',
     'Negative feedback opposes the change and brings stability, so almost all control in the body is negative. Positive feedback does the opposite, it amplifies the change. That is only useful when the process has a natural end, like childbirth, blood clotting or the surge of luteinizing hormone. Without an end it becomes a vicious cycle, for example after severe bleeding, when a weak heart lowers the pressure even more.'),
 fig('gain', 'How good is a control system?', 'gain',
     'How good a loop is, we measure with the gain. A transfusion would raise mean pressure from one hundred to one hundred seventy five without control, but it only reaches one hundred twenty five. The correction is minus fifty, the error left is plus twenty five, so the gain is minus two. The minus means negative feedback, and the bigger the number, the better. Temperature control has a gain of about minus thirty three.'),
 lst('ff', 'Feed-forward and adaptive control', [['Feedback always acts after an error', 'after'],
     ['Feed-forward acts in advance – fast movements', 'in advance'], ['Adaptive control: the cerebellum learns and corrects the next try', 'cerebellum']],
     'But feedback always acts after an error has happened. For very fast actions there is no time for that. So the brain uses feed forward control and acts in advance, and with adaptive control the cerebellum learns from each attempt and corrects the next one.'),
 card('hook', 'Remember it like this', 'Homeostasis is a thermostat: sensor, set point, heater. Negative feedback switches the heater off – positive feedback is a fire that feeds itself.',
      'Remember it like a thermostat at home. A sensor, a set point and a heater. Negative feedback switches the heater off when the room is warm. Positive feedback is a fire that feeds itself until the wood is gone.'),
 quiz('Without control, MAP would rise to 160 mmHg; with control it rises to 120 (normal 100). What is the gain?', 'Quick check. Without control, mean pressure would rise to one hundred sixty, with control it only rises to one hundred twenty. Normal is one hundred. What is the gain?'),
 answer('Correction = 120 − 160 = −40; error = 120 − 100 = +20. Gain = −40 / 20 = −2.', 'The correction is minus forty, the error left is plus twenty, so the gain is minus two. Negative feedback, working well.'),
])

# ---------------------------------------------------------------- L2
write(2, 'Cell Membrane and Membrane Transport', [
 title(2, 'Cell Membrane and Membrane Transport', 1, 'Lecture two. The cell membrane, and how things get across it.'),
 card('bq', 'The big question', 'The membrane is a thin wall of fat. How do water, ions, glucose and even bacteria get through – and why does the cell spend up to 30 % of its energy pumping ions uphill?',
      'The cell membrane is only a thin wall of fat. So how do water, ions, glucose and even whole bacteria get through it? And why does a cell spend up to thirty percent of its energy pumping ions uphill?'),
 lst('model', 'The fluid mosaic model', [['Phospholipid bilayer, 7.5 – 10 nm thick', 'bilayer'], ['Proteins float in it: channels, carriers, receptors', 'proteins'],
     ['Cholesterol stabilizes, the glycocalyx outside is the cell’s ID card', 'cholesterol'], ['Gap junctions join cells electrically, tight junctions seal them', 'gap junctions']],
     'The membrane is a fluid mosaic. A phospholipid bilayer, about seven to ten nanometres thick, with proteins floating in it like boats: channels, carriers and receptors. Cholesterol stabilizes it, and sugars on the outside form the glycocalyx, the identity card of the cell. Between cells, gap junctions connect them electrically, and tight junctions seal them.'),
 fig('ways', 'Five ways across', 'l2_ways',
     'The fat core lets only small, uncharged, fat soluble molecules through by simple diffusion, like oxygen, carbon dioxide and steroids. Water and ions need channels, which are fast and gated. Glucose needs a carrier. Moving uphill needs a pump that burns A T P. And very big things travel in vesicles.'),
 lst('fick', 'Simple diffusion – Fick’s law', [['From high to low concentration, no energy', 'high'], ['Faster with a bigger gradient and a bigger area', 'bigger gradient'],
     ['Slower with a thicker membrane and bigger molecules', 'thicker']],
     'Simple diffusion always goes from high to low concentration and costs no energy. Fick’s law tells us it is faster with a bigger gradient and a bigger area, and slower with a thicker membrane or bigger molecules. That is why a thickened lung membrane makes breathing hard.'),
 fig('kin', 'Carriers can saturate', 'kinetics',
     'Facilitated diffusion uses a carrier, like the glucose transporter GLUT. It is still downhill and needs no A T P. But there are only so many carriers. When all of them are busy, the rate stops rising and reaches a maximum, V max. Carriers also show specificity and competition. Simple diffusion, in blue, just keeps rising.'),
 fig('osm', 'Osmosis and tonicity', 'l2_tonic',
     'Osmosis is the diffusion of water, and the rule is simple: water follows particles. Body fluids have about two hundred ninety milliosmoles per litre. In an isotonic solution, like zero point nine percent saline, a red cell stays normal. In a hypotonic solution water rushes in, the cell swells and can burst. In a hypertonic solution water leaves and the cell shrinks.'),
 fig('pump', 'The sodium–potassium pump', 'l2_pump',
     'Now the pump. For every A T P, the sodium potassium pump throws three sodium ions out and brings two potassium ions in. This keeps sodium low inside the cell, like a compressed spring. Secondary active transport uses that spring: in the gut, sodium flows into the cell through S G L T and drags glucose uphill with it. Glucose then leaves on the other side through GLUT. Block the pump, and secondary transport stops too.'),
 lst('ves', 'Vesicles for the big things', [['Endocytosis: pinocytosis, receptor-mediated (LDL), phagocytosis', 'endocytosis'],
     ['Exocytosis needs ATP and calcium', 'exocytosis'], ['Transcytosis: straight through a cell, as in capillaries', 'transcytosis']],
     'Big molecules travel in vesicles. Endocytosis brings things in: drinking by pinocytosis, receptor mediated uptake of L D L, or eating whole bacteria by phagocytosis. Exocytosis sends things out and needs A T P and calcium. And transcytosis carries material straight through a cell, as in capillary walls.'),
 card('hook', 'Remember it like this', 'The membrane is a castle wall: fat bricks, doors (channels), lifts (carriers), a pump room that pays with ATP – and big gates for the trucks (vesicles).',
      'Picture a castle wall. Fat bricks stop most visitors. Channels are doors, carriers are lifts, the pump room pays with A T P to carry things uphill, and big gates open for the trucks, the vesicles.'),
 quiz('You block the Na⁺/K⁺ pump with ouabain. What happens to glucose uptake by SGLT in the gut?', 'Quick check. You block the sodium potassium pump. What happens to glucose uptake through S G L T in the gut?'),
 answer('It falls: without the pump the Na⁺ gradient runs down, and SGLT has no “spring” to drag glucose uphill.', 'It falls. Without the pump the sodium gradient runs down, and S G L T loses the spring that dragged glucose uphill.'),
])

# ---------------------------------------------------------------- L3
write(3, 'Membrane Potentials and Action Potentials', [
 title(3, 'Membrane Potentials and Action Potentials', 1, 'Lecture three. Membrane potentials and the action potential, the electricity of life.'),
 card('bq', 'The big question', 'Every cell is a tiny battery, about −70 mV inside. Where does the voltage come from – and how does a nerve turn it into a signal that travels up to 120 m/s?',
      'Every cell is a tiny battery, about minus seventy millivolts inside. Where does this voltage come from, and how does a nerve turn it into a signal that races along at up to one hundred twenty metres per second?'),
 lst('basis', 'Two conditions make a voltage', [['Unequal ions: K⁺ high inside, Na⁺ high outside', 'unequal'], ['A membrane that lets mainly K⁺ through at rest', 'mainly'],
     ['Nernst: E_K ≈ −94 mV, E_Na ≈ +61 mV', 'nernst']],
     'Two things create a membrane potential. First, unequal ions: potassium is high inside, sodium is high outside. Second, a membrane that at rest lets mainly potassium through. The Nernst equation gives the voltage at which each ion stops moving: about minus ninety four millivolts for potassium and plus sixty one for sodium.'),
 fig('rmp', 'The resting potential', 'l3_rmp',
     'The pump builds the gradients. Then potassium leaks out through leak channels, but the big negative proteins must stay inside. So the inside becomes negative, about minus seventy millivolts. Because potassium is the most permeable ion, the resting potential sits close to the potassium potential. If blood potassium rises, the cell depolarizes, which is why hyperkalemia is dangerous for the heart.'),
 fig('ap', 'The action potential', 'ap_nerve',
     'A small stimulus only makes a graded potential that fades. But if the membrane reaches threshold, about minus fifty five, voltage gated sodium channels open. Sodium rushes in, which opens even more channels, and the membrane flips to about plus forty. Then the sodium channels inactivate and potassium channels open, potassium goes out, and the membrane repolarizes and even overshoots below rest for a moment.'),
 lst('rules', 'Rules of the action potential', [['All or none: full size or nothing', 'all or none'], ['Strength is coded by frequency, not by size', 'frequency'],
     ['Absolute refractory period: Na⁺ channels inactivated – no new AP', 'absolute'], ['Relative refractory period: only a stronger stimulus works', 'relative']],
     'Remember the rules. The action potential is all or none, it is either full size or nothing. So the strength of a stimulus is coded by the frequency of firing. During the absolute refractory period the sodium channels are inactivated and no new spike is possible. In the relative refractory period only a stronger stimulus works. This keeps the signal one way.'),
 lst('exc', 'What changes excitability', [['Low Ca²⁺ → nerves more excitable → tetany', 'calcium'], ['Local anaesthetics, tetrodotoxin block Na⁺ channels', 'anaesthetics'],
     ['Slow depolarization → accommodation, no AP', 'accommodation']],
     'Some things change excitability. Low blood calcium makes nerves more excitable, so muscles cramp, which is tetany. Local anaesthetics and the puffer fish toxin block sodium channels, so no signal is sent. And a very slow depolarization lets sodium channels inactivate first, so no spike appears, which is accommodation.'),
 fig('cond', 'Conduction: walking or jumping', 'l3_cond',
     'Local currents spread the spike to the next patch of membrane. In an unmyelinated fibre every patch must fire, so the signal walks at up to two metres per second. Myelin insulates the axon, so the signal jumps from node to node, up to one hundred twenty metres per second, and it saves energy. Thicker and warmer fibres conduct faster. When myelin is lost, as in multiple sclerosis in the brain or Guillain Barré in the nerves, conduction slows or fails.'),
 card('hook', 'Remember it like this', 'Sodium is the accelerator (in, up), potassium is the brake (out, down). Myelin turns a walk into a jump from stone to stone.',
      'Remember: sodium is the accelerator, it goes in and pushes the voltage up. Potassium is the brake, it goes out and brings it down. And myelin turns a slow walk into a jump from stone to stone.'),
 quiz('Why does a high blood K⁺ (hyperkalaemia) depolarize the resting membrane?', 'Quick check. Why does high blood potassium depolarize the resting membrane?'),
 answer('Less K⁺ gradient → less K⁺ leaves → E_K becomes less negative, and the RMP follows E_K.', 'With more potassium outside, the gradient is smaller and less potassium leaves. The potassium potential becomes less negative, and the resting potential follows it.'),
])

# ---------------------------------------------------------------- L4
write(4, 'Synaptic Transmission', [
 title(4, 'Synaptic Transmission', 1, 'Lecture four. The synapse, where one neuron talks to the next.'),
 card('bq', 'The big question', 'An action potential cannot jump across the gap between two neurons. How does the message get over – and how does a neuron decide whether to fire?',
      'An action potential cannot jump across the gap between two neurons. So how does the message get over, and how does one neuron, with thousands of inputs, decide whether to fire?'),
 lst('types', 'Two kinds of synapse', [['Electrical: gap junctions, instant, two-way (heart, smooth muscle)', 'electrical'],
     ['Chemical: transmitter, a short delay, one-way – most synapses', 'chemical'], ['One-way because vesicles are only presynaptic, receptors only postsynaptic', 'one way']],
     'There are two kinds of synapse. Electrical synapses are gap junctions, instant and two way, as in heart and smooth muscle. Most synapses are chemical. They use a transmitter, they have a short delay, and they work only one way, because the vesicles sit only in the presynaptic terminal and the receptors only on the postsynaptic membrane.'),
 fig('steps', 'Six steps across the cleft', 'l4_syn',
     'Here is the chain. The action potential reaches the terminal and opens voltage gated calcium channels. Calcium flows in and makes the vesicles fuse with the membrane, with the help of SNARE proteins. The transmitter crosses the cleft and binds its receptors, which opens ion channels and makes a small potential. Finally the transmitter is removed, by an enzyme like acetylcholinesterase, or by reuptake.'),
 fig('psp', 'Excite or inhibit', 'l4_epsp',
     'If sodium flows in, the membrane depolarizes a little. That is an excitatory postsynaptic potential, about one millivolt. If chloride flows in or potassium flows out, the membrane hyperpolarizes. That is an inhibitory potential, and it moves the cell away from threshold. Glutamate usually excites, GABA and glycine inhibit.'),
 fig('sum', 'Summation decides', 'summation',
     'One excitatory potential is far too small to reach threshold. So the potentials must add up. In temporal summation one input fires again and again very quickly. In spatial summation many inputs fire at the same time. Everything is added at the axon hillock, the trigger zone with the most sodium channels. If the sum reaches threshold, the neuron fires.'),
 lst('inh', 'Smart inhibition', [['Postsynaptic inhibition: IPSPs on the neuron itself – all inputs weaker', 'postsynaptic'],
     ['Presynaptic inhibition: axo-axonic, less Ca²⁺ in one terminal – one input weaker', 'presynaptic'], ['Strychnine blocks glycine → convulsions', 'strychnine']],
     'Inhibition can be smart. Postsynaptic inhibition acts on the neuron itself, so every input becomes weaker. Presynaptic inhibition acts on one terminal only, letting less calcium in there, so just that one input is turned down. Strychnine blocks the inhibitory glycine receptors in the spinal cord, and the result is violent convulsions.'),
 lst('prop', 'Properties of synapses', [['Synaptic delay ≈ 0.5 ms', 'delay'], ['Fatigue after very fast firing', 'tires'],
     ['Facilitation and long-term potentiation – the basis of memory', 'facilitate'], ['Alkalosis increases excitability, acidosis depresses it', 'alkalosis']],
     'Synapses have their own personality. Each one adds a delay of about half a millisecond. Very fast firing tires them out. Repeated use can facilitate them, and long term potentiation is the basis of memory. And pH matters: alkalosis makes neurons more excitable, acidosis depresses them.'),
 card('hook', 'Remember it like this', 'A neuron is a judge listening to thousands of votes: EPSPs say yes, IPSPs say no – the axon hillock counts them and calls the result.',
      'Think of a neuron as a judge in a big hall. Thousands of voters call out. Excitatory potentials say yes, inhibitory potentials say no. The axon hillock counts all the votes, and only a clear majority fires the action potential.'),
 quiz('Why does presynaptic inhibition weaken only one input, while postsynaptic inhibition weakens all of them?', 'Quick check. Why does presynaptic inhibition weaken only one input, while postsynaptic inhibition weakens all of them?'),
 answer('Presynaptic: less Ca²⁺ → less transmitter from one terminal. Postsynaptic: the neuron itself is hyperpolarized, so every input is further from threshold.', 'Presynaptic inhibition lowers calcium entry and transmitter release in one terminal only. Postsynaptic inhibition hyperpolarizes the neuron itself, so every input is further from threshold.'),
])

# ---------------------------------------------------------------- L5
write(5, 'Neurotransmitters, Neuronal Circuits and Reflexes', [
 title(5, 'Neurotransmitters, Neuronal Circuits and Reflexes', 1, 'Lecture five. Neurotransmitters, neuronal circuits and reflexes.'),
 card('bq', 'The big question', 'Which messengers do neurons use, how are they wired into circuits – and how does a simple circuit make your leg kick when the doctor taps your knee?',
      'Which chemical messengers do neurons use, how are they wired into circuits, and how does one simple circuit make your leg kick when the doctor taps your knee?'),
 fig('nt', 'The messengers', 'l5_nt',
     'Neurons use about fifty transmitters. Glutamate is the main exciter of the brain, and too much of it kills neurons. GABA is the main inhibitor of the brain, and glycine the main inhibitor of the spinal cord. Acetylcholine works at the muscle and in the autonomic system. Neuropeptides like substance P or the opioids act slowly and modulate.'),
 lst('mono', 'Acetylcholine and the monoamines', [['ACh: made from choline, split by AChE; nicotinic and muscarinic receptors', 'nicotinic'],
     ['Dopamine: movement and reward – Parkinson’s, schizophrenia', 'dopamine'], ['Noradrenaline: attention, sympathetic system', 'noradrenaline'], ['Serotonin: mood, sleep', 'serotonin']],
     'Acetylcholine is made from choline and split by acetylcholinesterase. It acts on fast nicotinic and slow muscarinic receptors. The monoamines come from amino acids. Dopamine controls movement and reward, it is lost in Parkinson’s disease. Noradrenaline drives attention and the sympathetic system, and serotonin shapes mood and sleep.'),
 lst('glia', 'The helpers: glial cells', [['Astrocytes: K⁺ buffer, blood–brain barrier, recycle glutamate', 'astrocytes'],
     ['Oligodendrocytes (CNS) and Schwann cells (PNS) make myelin', 'myelin'], ['Microglia eat debris; ependymal cells line the ventricles', 'microglia']],
     'Neurons are not alone. Astrocytes buffer potassium, build the blood brain barrier and recycle glutamate. Oligodendrocytes in the brain and Schwann cells in the nerves make myelin. Microglia are the cleaners that eat debris, and ependymal cells line the ventricles.'),
 lst('circ', 'Neuronal circuits', [['Divergence: one → many (amplification)', 'divergence'], ['Convergence: many → one (summation)', 'convergence'],
     ['Reverberating: a closed loop that keeps firing – short-term memory', 'reverberating'], ['Inhibitory: feedback (Renshaw cell), reciprocal, lateral', 'renshaw']],
     'Neurons form circuits. In divergence one neuron spreads the signal to many. In convergence many neurons talk to one, so their inputs add up. A reverberating circuit is a closed loop that keeps itself firing, like a short term memory. And inhibitory circuits keep order: the Renshaw cell gives feedback inhibition, and reciprocal inhibition relaxes the opposing muscle.'),
 fig('arc', 'The reflex arc', 'l5_arc',
     'The simplest circuit is the reflex arc: a receptor, an afferent fibre, a centre, an efferent fibre and an effector. In the knee jerk, the tap stretches the muscle spindle. Ia fibres carry the signal to the spinal cord, where they excite the alpha motor neuron directly, with one single synapse. The quadriceps contracts, in only twenty to forty milliseconds.'),
 lst('three', 'Three reflexes to compare', [['Stretch reflex: spindle → same muscle contracts, antagonist relaxes', 'stretch'],
     ['Golgi tendon reflex: high tension → the muscle relaxes (protection)', 'golgi'], ['Withdrawal reflex: pain → flexors contract, other leg extends (crossed extensor)', 'withdrawal']],
     'Compare three reflexes. The stretch reflex makes the stretched muscle contract and keeps posture, while reciprocal inhibition relaxes the antagonist. The Golgi tendon reflex senses high tension and relaxes the muscle to protect it. The withdrawal reflex pulls your foot away from pain, it is polysynaptic, and the crossed extensor reflex straightens the other leg so you do not fall.'),
 fig('lesion', 'Upper or lower motor neuron?', 'l5_lesion',
     'Reflexes help locate a lesion. If the lower motor neuron is damaged, the arc is broken: the muscle is flaccid, reflexes are weak and the muscle wastes. If the upper motor neuron is damaged, the brain no longer calms the arc: the muscle is spastic, reflexes are brisk, and the Babinski sign is positive.'),
 card('hook', 'Remember it like this', 'The knee jerk is a doorbell with one wire: press (stretch), one wire (Ia → α), ring (contraction). Cut the wire = no ring (LMN). Lose the house rules = it rings too loud (UMN).',
      'The knee jerk is a doorbell with one wire. You press the button, one wire carries it, the bell rings. Cut the wire and nothing rings, that is a lower motor neuron lesion. Lose the house rules from the brain, and the bell rings far too loudly, that is an upper motor neuron lesion.'),
 quiz('A patient has spastic legs, brisk knee jerks and a positive Babinski sign. Upper or lower motor neuron lesion?', 'Quick check. A patient has spastic legs, brisk knee jerks and a positive Babinski sign. Upper or lower motor neuron lesion?'),
 answer('Upper motor neuron lesion: the reflex arc is intact but has lost the brain’s inhibition.', 'An upper motor neuron lesion. The reflex arc is intact, but it has lost the calming control of the brain.'),
])

# ---------------------------------------------------------------- L6
write(6, 'The Autonomic Nervous System', [
 title(6, 'The Autonomic Nervous System', 1, 'Lecture six. The autonomic nervous system, the automatic pilot of your organs.'),
 card('bq', 'The big question', 'Your heart, pupils, gut and glands change all day without you deciding anything. Who controls them – and why can one drug dry your mouth and speed your heart at the same time?',
      'Your heart, your pupils, your gut and your glands change all day long without you deciding anything. Who controls them? And why can one single drug dry your mouth and speed up your heart at the same time?'),
 lst('plan', 'The basic plan', [['Two neurons: preganglionic → ganglion → postganglionic → organ', 'two neurons'],
     ['Centres: hypothalamus, brainstem, spinal cord', 'hypothalamus'], ['Most organs get both systems – they usually act opposite', 'both']],
     'The autonomic system always uses two neurons in a row: a preganglionic neuron from the brainstem or spinal cord, a ganglion, and a postganglionic neuron to the organ. The control centres are the hypothalamus, the brainstem and the spinal cord. Most organs get both divisions, and they usually act in opposite directions.'),
 fig('two', 'Sympathetic and parasympathetic', 'l6_ans',
     'The sympathetic division leaves the thoracic and upper lumbar cord. Its ganglia lie close to the cord in the chain, so short preganglionic and long postganglionic fibres. It uses acetylcholine in the ganglion and noradrenaline at the organ, except the sweat glands. The parasympathetic leaves with cranial nerves three, seven, nine and ten, and the sacral segments two to four. Its ganglia lie in the organ, and it uses acetylcholine at both synapses.'),
 lst('effects', 'Fight or flight versus rest and digest', [['Sympathetic: fast strong heart, wide pupils, open bronchi, sugar up, gut slow', 'fight or flight'],
     ['Parasympathetic: slow heart, small pupils, saliva, gut moves, bladder empties', 'slow heart'], ['Exception: vessels are mostly sympathetic only – controlled by tone', 'vessels']],
     'The sympathetic system prepares you for fight or flight: a fast and strong heart, wide pupils, open airways, more blood sugar and a quiet gut. The parasympathetic system is rest and digest: a slow heart, small pupils, saliva, a working gut and an emptying bladder. Most blood vessels get only sympathetic fibres, so they are controlled by more or less sympathetic tone.'),
 fig('rec', 'Receptors decide the effect', 'l6_rec',
     'The effect depends on the receptor. Alpha one constricts vessels and widens the pupil. Beta one makes the heart faster and stronger and releases renin. Beta two relaxes the bronchi and the vessels of muscle. Muscarinic receptors slow the heart and drive glands and gut. That is why atropine, which blocks muscarinic receptors, gives a dry mouth, wide pupils and a fast heart all at once.'),
 lst('adrenal', 'The adrenal medulla', [['A modified sympathetic ganglion – no postganglionic axon', 'modified'],
     ['Preganglionic ACh → nicotinic receptors → adrenaline 80 %, noradrenaline 20 % into the blood', 'adrenaline'], ['Mass activation of the whole body', 'divergence']],
     'The adrenal medulla is a modified sympathetic ganglion. Preganglionic fibres release acetylcholine on its nicotinic receptors, and instead of sending axons, its cells release adrenaline, about eighty percent, and noradrenaline into the blood. Together with the divergence in the chain, this activates the whole body at once.'),
 lst('drugs', 'Drugs and poisons', [['Organophosphates block AChE → too much ACh: sweating, saliva, small pupils, slow heart', 'organophosphate'],
     ['Antidote: atropine + pralidoxime', 'antidote'], ['Denervation supersensitivity: cut nerve → more receptors', 'is cut']],
     'Organophosphate poisons block acetylcholinesterase. Acetylcholine piles up everywhere, so the patient sweats, salivates, has tiny pupils and a slow heart, and the muscles twitch. The antidote is atropine with pralidoxime. And when an autonomic nerve is cut, the organ adds receptors and becomes supersensitive.'),
 card('hook', 'Remember it like this', 'Sympathetic = a lion is chasing you. Parasympathetic = after a big family dinner on the sofa.',
      'Remember it with two scenes. Sympathetic: a lion is chasing you. Your heart races, your pupils open and digestion stops. Parasympathetic: you lie on the sofa after a big family dinner, your heart is slow and your gut is busy.'),
 quiz('Why does atropine cause a dry mouth, wide pupils and tachycardia?', 'Quick check. Why does atropine cause a dry mouth, wide pupils and a fast heart?'),
 answer('It blocks muscarinic receptors, so the parasympathetic effects vanish: no saliva, no pupil constriction, no vagal brake on the SA node.', 'It blocks muscarinic receptors. The parasympathetic effects disappear: no saliva, no pupil constriction, and no vagal brake on the heart.'),
])

# ---------------------------------------------------------------- L7
write(7, 'Muscle Physiology', [
 title(7, 'Muscle Physiology', 1, 'Lecture seven. Muscle, from the nerve impulse to force.'),
 card('bq', 'The big question', 'A nerve impulse lasts 1 ms. How does it make a muscle contract – and how can the same muscle lift a feather or a heavy box?',
      'A nerve impulse lasts about one millisecond. How does it make a muscle contract, and how can the very same muscle lift a feather or a heavy box?'),
 lst('nmj', 'The neuromuscular junction', [['AP → Ca²⁺ in → ACh released', 'released'], ['ACh opens nicotinic receptors → end plate potential – always above threshold', 'end plate'],
     ['AChE removes ACh in milliseconds', 'removes'], ['Myasthenia gravis: antibodies destroy the receptors – weakness worsens with use', 'myasthenia']],
     'It starts at the neuromuscular junction. The nerve impulse lets calcium in and acetylcholine is released. It opens nicotinic receptors, and the end plate potential is so big that it always reaches threshold. Acetylcholinesterase removes it within milliseconds. In myasthenia gravis, antibodies destroy the receptors, so weakness gets worse with use.'),
 fig('ecc', 'Excitation–contraction coupling', 'l7_ecc',
     'Now the action potential runs along the fibre and down the T tubules. There the D H P receptor is mechanically linked to the ryanodine receptor of the sarcoplasmic reticulum. It opens, and calcium floods out. Calcium binds troponin C, tropomyosin moves aside, and the binding sites on actin are free. In skeletal muscle all this calcium comes from inside, so it does not need calcium from outside.'),
 fig('xb', 'The cross-bridge cycle', 'l7_xb',
     'Then the cross bridges work. Myosin binds actin and makes the power stroke, pulling the thin filaments toward the centre. A T P binds and the head lets go. A T P is split, and the head is cocked again, ready for the next stroke. So A T P is needed to let go: without it, the heads stay locked, which is rigor mortis. Relaxation also needs A T P, for the pump that returns calcium.'),
 fig('lt', 'Length and tension', 'length_tension',
     'Force depends on length. At about two to two point two micrometres, every myosin head can reach actin, so force is maximal. If the muscle is overstretched, few heads find actin. If it is too short, the filaments collide. This is the length tension relationship.'),
 fig('tet', 'Summation and tetanus', 'tetanus',
     'One action potential gives one twitch. But the skeletal action potential is much shorter than the twitch, so if a new one arrives before relaxation, the twitches add up. At high frequency they fuse into a smooth, strong contraction, complete tetanus. The heart cannot do this, because its refractory period is as long as its contraction.'),
 lst('grade', 'From a feather to a box', [['Motor unit = one motor neuron + all its fibres', 'motor unit'], ['Size principle: small units first, big units later', 'size principle'],
     ['More force: recruit more units and fire them faster', 'recruit']],
     'A motor unit is one motor neuron with all its muscle fibres. To lift a feather, only small motor units fire. For a heavy box, the nervous system recruits more and bigger units, and fires them faster. Small units are recruited first because they reach threshold more easily, that is the size principle.'),
 fig('smooth', 'Smooth muscle is different', 'l7_smooth',
     'Smooth muscle has no troponin. Calcium, from the reticulum and from outside, binds calmodulin, which activates myosin light chain kinase. Smooth muscle is controlled by autonomic nerves, hormones and stretch. In the latch state it holds tension for hours with very little energy, and stress relaxation lets a filling bladder stay at low pressure.'),
 card('hook', 'Remember it like this', 'Calcium is the key that unlocks actin; ATP is the hand that lets go. No ATP = the hand stays clenched (rigor mortis).',
      'Remember: calcium is the key that unlocks actin, and A T P is the hand that lets go. No A T P, and the hand stays clenched forever, which is rigor mortis.'),
 quiz('Why can skeletal muscle be tetanized, but the heart cannot?', 'Quick check. Why can skeletal muscle be tetanized, but the heart cannot?'),
 answer('Skeletal AP (1–2 ms) is far shorter than the twitch, so twitches summate. The cardiac refractory period lasts almost the whole contraction.', 'The skeletal action potential is far shorter than the twitch, so twitches add up. In the heart, the refractory period lasts almost as long as the contraction.'),
])
