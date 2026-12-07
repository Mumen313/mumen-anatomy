// Mumen Anatomy – Arthrology 3D Joint Lab.
// Model: Z-Anatomy (CC BY-SA 4.0), based on BodyParts3D – the same data files as the 3D Body Explorer (explore/data).
// Exported: mountJointLab(rootEl, { base, data, esc })

const CARPUS = ['Os scaphoideum', 'Os lunatum', 'Os triquetrum', 'Os pisiforme', 'Os trapezium', 'Os trapezoideum', 'Os capitatum', 'Os hamatum'];
const DIG = ['I', 'II', 'III', 'IV', 'V'];
const HAND = [...CARPUS, ...DIG.map((d) => 'Os metacarpi ' + d), ...DIG.flatMap((d) => ['Phalanx proximalis digiti ' + d + ' manus', 'Phalanx media digiti ' + d + ' manus', 'Phalanx distalis digiti ' + d + ' manus'])];
const TARSUS = ['Os tali', 'Calcaneus', 'Os naviculare', 'Os cuboideum', 'Os cuneiforme mediale', 'Os cuneiforme intermedium', 'Os cuneiforme laterale'];
const FOOT = [...TARSUS, ...DIG.map((d) => 'Os metatarsi ' + d), ...DIG.flatMap((d) => ['Phalanx proximalis digiti ' + d + ' pedis', 'Phalanx media digiti ' + d + ' pedis', 'Phalanx distalis digiti ' + d + ' pedis']), 'Ossa sesamoidea pedis'];
const SKULL = ['Os occipitale', 'Os parietale', 'Os frontale', 'Os temporale', 'Os sphenoideum', 'Os ethmoideum', 'Maxilla', 'Os zygomaticum', 'Os nasale', 'Os lacrimale', 'Os palatinum', 'Vomer', 'Concha nasalis inferior'];
const UPPER_TEETH = ['caninus', 'molaris primus', 'premolaris primus', 'incisivus lateralis', 'incisivus medialis', 'molaris secundus', 'premolaris secundus'].map((t) => 'Dens ' + t + ' superioris');
const LOWER_TEETH = UPPER_TEETH.map((t) => t.replace('superioris', 'inferioris'));
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const CERV = ['Atlas (Vertebra cervicalis I)', 'Axis (Vertebra cervicalis II)', ...['III', 'IV', 'V', 'VI', 'VII'].map((r) => 'Vertebra cervicalis ' + r)];
const THOR = ROM.map((r) => 'Vertebra thoracica ' + r);
const LUMB = ['I', 'II', 'III', 'IV', 'V'].map((r) => 'Vertebra lumbalis ' + r);
const DISC = (a, b) => `Discus intervertebralis ${a}-${b}`;
const DISCS = [['C2', 'C3'], ['C3', 'C4'], ['C4', 'C5'], ['C5', 'C6'], ['C6', 'C7'], ['C7', 'T1'], ...Array.from({ length: 11 }, (_, i) => ['T' + (i + 1), 'T' + (i + 2)]), ['T12', 'L1'], ['L1', 'L2'], ['L2', 'L3'], ['L3', 'L4'], ['L4', 'L5'], ['L5', 'S1']].map(([a, b]) => DISC(a, b));
const NUCLEI = DISCS.map((d) => d.replace('Discus intervertebralis', 'Nucleus pulposus'));
const RIBS = ROM.map((r) => 'Costa ' + r);
const CART = ROM.slice(0, 10).map((r) => 'Cartilago costalis ' + r);

// ---------- the joints ----------
// show: bones drawn · ligs: ligaments/capsules/discs drawn (clickable) · side: 2 = right limb only, null = both sides
// moves: [{ n:[positive name, negative name], axis:'x'|'y'|'z'|[structA,structB], pivot, distal, test, dir, rng:[min,max], rom }]
const JOINTS = [
  {
    id: 'shoulder', name: 'Shoulder joint', la: 'Articulatio humeri (glenohumeralis)', side: 2, topics: ['Shoulder'],
    show: ['Scapula', 'Clavicula', 'Humerus', 'Radius', 'Ulna', ...HAND, 'Costa I', 'Costa II', 'Costa III'],
    ligs: ['Capsula articularis articulatio glenohumeralis', 'Labrum glenoideum', 'Ligamentum coracohumerale', 'Ligamentum glenohumerale superius', 'Ligamentum glenohumerale medium', 'Ligamentum glenohumerale inferius', 'Ligamentum coracoacromiale', 'Ligamentum transversum humeri', 'Ligamentum transversum superius scapulae'],
    pivot: 'Labrum glenoideum', distal: ['Humerus', 'Radius', 'Ulna', ...HAND],
    facts: [
      ['Type', 'Ball-and-socket joint (articulatio spheroidea) – the most mobile and least stable joint of the body: 3 axes, 3 degrees of freedom.'],
      ['Surfaces', 'Caput humeri (big ball) ↔ cavitas glenoidalis of the scapula (small, flat socket), deepened by the labrum glenoidale.'],
      ['Capsule', 'Wide and loose; the tendon of the long head of M. biceps brachii runs THROUGH the joint cavity (from the tuberculum supraglenoidale to the sulcus intertubercularis).'],
      ['Ligaments', 'Lig. coracohumerale; Ligg. glenohumeralia superius, medium, inferius (thickenings of the capsule); Lig. coracoacromiale forms the "roof" (fornix humeri) together with acromion and processus coracoideus.'],
      ['Stability', 'Mainly by muscles – the rotator cuff (SITS: supraspinatus, infraspinatus, teres minor, subscapularis).'],
    ],
    moves: [
      { n: ['Anteflexion', 'Retroflexion'], axis: 'x', dir: 'front', test: 'distal', rng: [-40, 90], rom: 'Transverse axis · anteflexion ≈ 90° in the joint (≈170° with the scapula) · retroflexion ≈ 40°' },
      { n: ['Abduction', 'Adduction'], axis: 'z', dir: 'lateral', test: 'distal', rng: [-20, 90], rom: 'Sagittal (anterior–posterior) axis · abduction ≈ 90° in the joint, above 90° only with rotation of the scapula (elevation) · adduction ≈ 20–40°' },
      { n: ['External rotation', 'Internal rotation'], axis: 'y', dir: 'lateral', test: 'front', rng: [-80, 50], rom: 'Longitudinal axis of the arm · external rotation 40–60° · internal rotation ≈ 95°' },
    ],
    clin: ['Anterior-inferior dislocation is the most common (weak inferior capsule) – risk to N. axillaris.', 'Bankart lesion = tear of the anterior-inferior labrum glenoidale.', 'Impingement / rotator-cuff tear under the fornix humeri (M. supraspinatus).'],
    hook: 'A golf ball (caput humeri) on a tee (cavitas glenoidalis): huge range, little bony stability.',
  },
  {
    id: 'girdle', name: 'Shoulder girdle', la: 'Articulatio sternoclavicularis · acromioclavicularis', side: 2, topics: ['Shoulder girdle'],
    show: ['Manubrium sterni', 'Corpus sterni', 'Clavicula', 'Scapula', 'Costa I', 'Costa II', 'Cartilago costalis I', 'Humerus', 'Radius', 'Ulna', ...HAND],
    ligs: ['Capsula articularis articuli sternoclavicularis', 'Discus articulationis sternoclavicularis', 'Ligamentum sternoclaviculare anterius', 'Ligamentum sternoclaviculare posterius', 'Ligamentum interclaviculare', 'Ligamentum costoclaviculare', 'Capsula articularis acromioclavicularis', 'Discus articulationis acromioclavicularis', 'Ligamentum acromioclaviculare', 'Ligamentum conoideum', 'Ligamentum trapezoideum', 'Ligamentum coracoacromiale'],
    pivot: 'Capsula articularis articuli sternoclavicularis', distal: ['Clavicula', 'Scapula', 'Humerus', 'Radius', 'Ulna', ...HAND],
    facts: [
      ['Sternoclavicular joint', 'Extremitas sternalis claviculae ↔ incisura clavicularis of the manubrium (+ cartilago costalis I). Saddle-shaped surfaces, but the DISCUS ARTICULARIS makes it work like a ball-and-socket joint. The only joint that connects the upper limb to the trunk.'],
      ['Acromioclavicular joint', 'Plane joint between acromion and extremitas acromialis claviculae, often with a small disc.'],
      ['Lig. coracoclaviculare', 'Pars trapezoidea (lateral) + pars conoidea (medial). The MAJOR ligament that holds the scapula – and with it the upper limb – hanging on the clavicle.'],
      ['Other ligaments', 'Ligg. sternoclavicularia anterius/posterius, lig. interclaviculare, lig. costoclaviculare (strongest at the SC joint), lig. acromioclaviculare.'],
      ['Clavicle movements', 'Elevation/depression (sagittal axis), protraction/retraction (vertical axis), rotation around its own long axis (during arm elevation).'],
      ['⚠ Uni key', 'Q1 of the colloquium: "movements of the clavicle around a VERTICAL axis" → the key marks ROTATION (protraction/retraction was marked wrong).'],
    ],
    moves: [
      { n: ['Elevation', 'Depression'], axis: 'z', dir: 'up', test: 'distal', rng: [-10, 35], rom: 'Sagittal axis through the SC joint · elevation ≈ 40° · depression ≈ 10°' },
      { n: ['Protraction', 'Retraction'], axis: 'y', dir: 'front', test: 'distal', rng: [-25, 25], rom: 'Vertical axis through the SC joint · ≈ 25–30° each way (uni key calls this "rotation" – see card)' },
      { n: ['Rotation (forward)', 'Rotation (backward)'], axis: ['Capsula articularis articuli sternoclavicularis', 'Capsula articularis acromioclavicularis'], dir: 'front', test: 'below', rng: [-30, 30], rom: 'Long axis of the clavicle · ≈ 30° – happens when the arm is lifted above the head' },
    ],
    clin: ['Clavicle fracture (middle third) – the most common fracture of the shoulder girdle; the lateral fragment is pulled down by the weight of the arm.', 'AC-joint separation (Tossy / Rockwood): torn lig. acromioclaviculare ± lig. coracoclaviculare → "piano-key sign".'],
    hook: 'Coracoclavicular = "C-C holds the arm" – conoid medial, trapezoid lateral ("Cone in the middle, Trapezoid to the side").',
  },
  {
    id: 'elbow', name: 'Elbow joint', la: 'Articulatio cubiti', side: 2, topics: ['Elbow', 'Forearm'],
    show: ['Humerus', 'Radius', 'Ulna', ...HAND],
    ligs: ['Capsula articularis articulation cubiti', 'Ligamentum collaterale ulnare cubiti', 'Ligamentum collaterale radiale cubiti', 'Ligamentum anulare radii', 'Ligamentum quadratum', 'Chorda obliqua', 'Membrana interossea antebrachii', 'Discus articulationis radioulnaris distalis', 'Ligamentum radioulnare dorsale', 'Ligamentum radioulnare palmare'],
    pivot: 'Capsula articularis articulation cubiti', distal: ['Radius', 'Ulna', ...HAND],
    facts: [
      ['Type', 'Composite joint (articulatio composita) – three joints in ONE capsule.'],
      ['Art. humeroulnaris', 'Trochlea humeri ↔ incisura trochlearis ulnae · hinge joint (ginglymus) → flexion/extension.'],
      ['Art. humeroradialis', 'Capitulum humeri ↔ fovea capitis radii · ball-shaped, but held by the ulna → flexion/extension + rotation.'],
      ['Art. radioulnaris proximalis', 'Circumferentia articularis radii ↔ incisura radialis ulnae · pivot joint (trochoid) → pronation/supination (together with the distal radioulnar joint).'],
      ['Ligaments', 'Lig. collaterale ulnare, lig. collaterale radiale, LIG. ANULARE RADII (ring around the caput radii), lig. quadratum; membrana interossea antebrachii = syndesmosis.'],
      ['Extension stops', 'when the olecranon hits the fossa olecrani + the collateral ligaments tighten.'],
      ['Muscles', 'Flexion: M. biceps brachii, M. brachialis, M. brachioradialis · Extension: M. triceps brachii (+ M. anconeus).'],
    ],
    moves: [
      { n: ['Flexion', 'Extension'], axis: 'x', dir: 'front', test: 'distal', rng: [-10, 145], rom: 'Transverse axis · extension–flexion = 10° – 0° – 150°' },
      { n: ['Pronation', 'Supination'], axis: ['Ligamentum anulare radii', 'Discus articulationis radioulnaris distalis'], dir: 'front', test: 'Os metacarpi I', distal: ['Radius', ...HAND], rng: [0, 170], rom: 'Axis from the caput radii to the caput ulnae · supination – pronation = 90° – 0° – 90° from the thumb-up position (the model starts fully supinated: palm forward)' },
    ],
    clin: ['"Nursemaid\'s elbow" (pulled elbow) – the caput radii of a small child slips out of the lig. anulare radii when the child is lifted by the hand.', 'Supracondylar fracture in children → A. brachialis and N. medianus at risk (Volkmann contracture).', 'Olecranon, epicondylus medialis and lateralis form a straight line in extension and a triangle in flexion.'],
    hook: 'Ulna makes the HINGE, radius makes the TURN.',
  },
  {
    id: 'wrist', name: 'Wrist & hand', la: 'Articulatio radiocarpalis · mediocarpalis', side: 2, topics: ['Wrist & hand'],
    show: ['Radius', 'Ulna', ...HAND],
    ligs: ['Capsula articularis articulatio radiocarpea', 'Discus articulationis radioulnaris distalis', 'Ligamentum collaterale radiale carpi', 'Ligamentum collaterale ulnare carpi', 'Ligamentum radiocarpeum dorsale', 'Ligamentum radiatum carpi', 'Ligamentum radioscaphocapitatum', 'Ligamentum radiocapitatum', 'Ligamentum ulnolunatum', 'Ligamentum ulnotriquetrum', 'Ligamentum ulnocapitatum', 'Ligamentum scapholunatum interosseum', 'Ligamentum pisohamatum', 'Ligamentum pisometacarpeum', 'Ligamenta carpometacarpea palmaria', 'Ligamenta metacarpea palmaria', 'Ligamentum metacarpeum transversum profundum', 'Ligamenta metacarpophalangea collateralia'],
    pivot: 'Os lunatum', distal: HAND,
    facts: [
      ['Art. radiocarpalis', 'Radius + discus articularis (cartilago triangularis) ↔ os scaphoideum, os lunatum, os triquetrum. ELLIPSOID (condylar) joint – 2 axes. The ulna does NOT touch the carpus.'],
      ['Art. mediocarpalis', 'Between the PROXIMAL and the DISTAL row of carpal bones (S-shaped joint line) – works together with the radiocarpal joint.'],
      ['Thumb', 'Art. carpometacarpalis pollicis (trapezium ↔ MC I) = SADDLE joint → opposition.'],
      ['Fingers', 'MCP joints = ellipsoid (condylar); IP joints = hinge joints.'],
      ['⚠ Uni key', 'Q42 "The radiocarpal joint is a:" – ellipsoid is not offered → "None is correct".'],
    ],
    moves: [
      { n: ['Palmar flexion', 'Dorsal extension'], axis: 'x', dir: 'front', test: 'distal', rng: [-70, 80], rom: 'Transverse axis · palmar flexion ≈ 80° · dorsal extension ≈ 70°' },
      { n: ['Radial abduction', 'Ulnar abduction'], axis: 'z', dir: 'lateral', test: 'distal', rng: [-40, 20], rom: 'Dorsopalmar (sagittal) axis · radial ≈ 20° · ulnar ≈ 30–40°' },
    ],
    clin: ['Scaphoid fracture (fall on the outstretched hand): tender anatomical snuffbox; risk of avascular necrosis of the proximal fragment.', 'Lunate dislocation can compress the N. medianus (carpal tunnel).', 'Colles fracture: distal radius, "dinner-fork" deformity.'],
    hook: 'Proximal row: "Some Lovers Try Positions" (scaphoid, lunate, triquetrum, pisiform) – only S-L-T touch the radius.',
  },
  {
    id: 'hip', name: 'Hip joint', la: 'Articulatio coxae', side: 2, topics: ['Hip'],
    show: ['Os coxae', 'Os sacrum', 'Os femoris', 'Patella', 'Tibia', 'Fibula', ...FOOT],
    ligs: ['Capsula articularis coxae', 'Labrum acetabuli', 'Pars descendens ligamenti iliofemoralis', 'Pars transversa ligamenti iliofemoralis', 'Ligamentum pubofemorale', 'Ligamentum ischiofemorale', 'Ligamentum capitis femoris', 'Ligamentum transversum acetabuli', 'Membrana obturatoria'],
    pivot: 'Labrum acetabuli', distal: ['Os femoris', 'Patella', 'Tibia', 'Fibula', ...FOOT],
    facts: [
      ['Type', 'Ball-and-socket joint – special form "nut joint" (enarthrosis / cotyloid): the acetabulum covers more than half of the caput femoris. 3 axes.'],
      ['Surfaces', 'Caput femoris ↔ facies lunata of the acetabulum, deepened by the labrum acetabuli; lig. transversum acetabuli bridges the incisura acetabuli.'],
      ['Capsular ligaments', 'Lig. ILIOFEMORALE (Y-ligament of Bigelow – the STRONGEST ligament of the body, stops hyperextension), lig. PUBOFEMORALE (limits abduction), lig. ISCHIOFEMORALE (limits internal rotation); zona orbicularis = ring of capsule fibres around the collum femoris.'],
      ['Inside the joint', 'Lig. capitis femoris (carries the A. capitis femoris from the A. obturatoria) and lig. transversum acetabuli.'],
      ['Function', 'Carries the body weight when standing and walking.'],
    ],
    moves: [
      { n: ['Flexion', 'Extension'], axis: 'x', dir: 'front', test: 'distal', rng: [-15, 120], rom: 'Transverse axis · flexion ≈ 120–140° (knee bent) · extension ≈ 10–15°' },
      { n: ['Abduction', 'Adduction'], axis: 'z', dir: 'lateral', test: 'distal', rng: [-30, 45], rom: 'Sagittal (anterior–posterior) axis · abduction 30–45° · adduction 20–30°' },
      { n: ['External rotation', 'Internal rotation'], axis: 'y', dir: 'lateral', test: 'front', rng: [-35, 45], rom: 'Longitudinal (vertical) axis · external ≈ 40–50° · internal ≈ 30–40°' },
    ],
    clin: ['Femoral neck fracture (elderly woman, fall): leg shortened and externally rotated; risk of avascular necrosis of the femoral head.', 'Posterior dislocation (dashboard injury): leg shortened, adducted and internally rotated – N. ischiadicus at risk.', 'Developmental dysplasia of the hip – Ortolani/Barlow tests in newborns.'],
    hook: 'The Y-ligament is the "seat belt" that lets you stand without muscle work – it hangs your pelvis on your femurs.',
  },
  {
    id: 'knee', name: 'Knee joint', la: 'Articulatio genus', side: 2, topics: ['Knee'],
    show: ['Os femoris', 'Patella', 'Tibia', 'Fibula', ...FOOT],
    ligs: ['Capsula articularis genus', 'Ligamentum cruciatum anterius', 'Ligamentum cruciatum posterius', 'Ligamentum collaterale fibulare', 'Pars superficialis ligamenti collateralis tibialis', 'Pars profunda ligamenti collateralis tibialis', 'Meniscus medialis', 'Meniscus lateralis', 'Ligamentum transversum genus', 'Ligamentum popliteum obliquum', 'Ligamentum popliteum arcuatum', 'Corpus adiposum infrapatellare', 'Ligamentum meniscopatellare', 'Ligamentum anterius capitis fibulae', 'Ligamentum posterius capitis fibulae'],
    pivot: 'Capsula articularis genus', distal: ['Tibia', 'Fibula', ...FOOT],
    facts: [
      ['Type', 'The largest joint of the body: bicondylar hinge-pivot joint (trochoginglymus) – flexion/extension, and rotation only when the knee is bent.'],
      ['Surfaces', 'Condyli femoris ↔ condyli tibiae, with the two MENISCI in between; patella ↔ facies patellaris femoris. The fibula is NOT part of the knee joint.'],
      ['Menisci', 'Meniscus medialis: C-shaped, fused with the lig. collaterale tibiale → less mobile → injured more often. Meniscus lateralis: O-shaped, more mobile.'],
      ['Collateral ligaments', 'Lig. collaterale tibiale (medial, fused with capsule and medial meniscus) · lig. collaterale fibulare (lateral, from the epicondylus lateralis femoris to the CAPUT FIBULAE, outside the capsule). Both are tight in extension.'],
      ['Cruciate ligaments', 'ACL: anterior area of the tibia → medial side of the lateral femoral condyle · PCL: posterior area → lateral side of the medial condyle. They stop the tibia sliding forward/backward and limit internal ROTATION (uni key Q40: "Rotation").'],
      ['Front', 'Lig. patellae = continuation of the quadriceps tendon to the tuberositas tibiae.'],
    ],
    moves: [
      { n: ['Flexion', 'Extension'], axis: 'x', dir: 'back', test: 'distal', rng: [-5, 140], rom: 'Transverse axis · flexion ≈ 140° (160° passive) · extension 0–5°' },
      { n: ['External rotation', 'Internal rotation'], axis: 'y', dir: 'lateral', test: 'front', rng: [-10, 40], rom: 'Longitudinal axis – ONLY with the knee bent (collateral ligaments loose) · external ≈ 40° · internal ≈ 10°' },
    ],
    clin: ["Unhappy triad (O'Donoghue): ACL + lig. collaterale tibiale + meniscus medialis after a blow to the lateral side of the knee.", 'Anterior drawer / Lachman test → ACL; posterior drawer → PCL.', 'McMurray test → meniscus tear.'],
    hook: 'LAMP: Lateral condyle – Anterior cruciate; Medial condyle – Posterior cruciate.',
  },
  {
    id: 'ankle', name: 'Ankle & foot', la: 'Articulatio talocruralis · subtalaris · talocalcaneonavicularis', side: 2, topics: ['Ankle', 'Foot'],
    show: ['Tibia', 'Fibula', ...FOOT],
    ligs: ['Pars tibiotalaris posterior ligamenti collateralis medialis', 'Pars tibiocalcanea ligamenti collateralis medialis', 'Pars tibionavicularis ligamenti collateralis medialis', 'Ligamentum talofibulare anterius', 'Ligamentum talofibulare posterius', 'Ligamentum calcaneofibulare', 'Ligamentum tibiofibulare anterius', 'Ligamentum tibiofibulare posterius', 'Ligamentum tibiofibulare transversum', 'Ligamentum talocalcaneum interosseum', 'Ligamentum talocalcaneum laterale', 'Ligamentum talocalcaneum mediale', 'Ligamentum talocalcaneum posterius', 'Ligamentum calcaneonaviculare plantare', 'Ligamentum plantare longum', 'Ligamentum calcaneocuboideum plantare', 'Ligamentum calcaneonaviculare', 'Ligamentum calcaneocuboideum', 'Ligamentum talonaviculare'],
    pivot: 'Os tali', distal: FOOT,
    facts: [
      ['Upper ankle joint', 'Art. TALOCRURALIS: malleolar fork (tibia + fibula) ↔ trochlea tali · HINGE joint → dorsal extension / plantar flexion (transverse axis through both malleoli).'],
      ['Lower ankle joint', 'Posterior chamber = art. SUBTALARIS (talus ↔ calcaneus) · anterior chamber = art. TALOCALCANEONAVICULARIS (talus ↔ calcaneus + os naviculare + lig. calcaneonaviculare plantare / spring ligament). The SINUS TARSI with the lig. talocalcaneum interosseum separates them. Movement: pronation/supination (eversion/inversion) around an oblique axis.'],
      ['Medial ligament', 'Lig. DELTOIDEUM (lig. collaterale mediale) from the MEDIAL malleolus to the tarsal bones: pars tibiotalaris anterior/posterior, pars tibiocalcanea, pars tibionavicularis.'],
      ['Lateral ligaments', 'Lig. talofibulare anterius, lig. calcaneofibulare, lig. talofibulare posterius (from the lateral malleolus).'],
      ['Arches', 'Longitudinal arches (medial higher) + transverse arch at the level of the BASES of the metatarsal bones (uni key Q6). Supported by lig. plantare longum, spring ligament and plantar aponeurosis.'],
      ['Joint lines', 'Chopart = talonavicular + calcaneocuboid joint · Lisfranc = tarsometatarsal joints.'],
    ],
    moves: [
      { n: ['Dorsal extension', 'Plantar flexion'], axis: 'x', dir: 'up', test: 'Os metatarsi I', rng: [-45, 25], rom: 'Upper ankle joint, transverse axis · dorsal extension 20–30° · plantar flexion 40–50°' },
      { n: ['Supination (inversion)', 'Pronation (eversion)'], axis: ['Calcaneus', 'Os naviculare'], dir: 'up', test: 'Os metatarsi I', distal: FOOT.filter((b) => b !== 'Os tali'), rng: [-15, 30], rom: 'Lower ankle joint, oblique axis · supination = MEDIAL margin up ≈ 30° · pronation = lateral margin up ≈ 15°' },
    ],
    clin: ['Inversion sprain: the lig. talofibulare anterius tears first (then calcaneofibulare).', 'Weber A/B/C fractures of the lateral malleolus relative to the syndesmosis.', 'Flat foot (pes planus) when the spring ligament / medial arch fails.'],
    hook: 'Lateral ligaments from front to back: "Always Tear Cheap Fabric" – ATFL, CFL, PTFL.',
  },
  {
    id: 'pelvis', name: 'Pelvis', la: 'Cingulum pelvicum · articulatio sacroiliaca · symphysis pubica', side: null, topics: ['Pelvis'],
    show: ['Os coxae', 'Os sacrum', 'Os coccygis', 'Vertebra lumbalis IV', 'Vertebra lumbalis V'],
    ligs: ['Ligamentum sacroiliacum anterius', 'Ligamentum sacroiliacum posterius', 'Ligamentum sacroiliacum interosseum', 'Ligamentum iliolumbale', 'Ligamentum sacrospinale', 'Ligamentum sacrotuberale', 'Symphysis pubica', 'Discus interpubicus', 'Ligamentum pubicum superius', 'Ligamentum pubicum inferius', 'Membrana obturatoria', 'Symphysis Sacrococcygea', 'Discus intervertebralis L4-L5', 'Discus intervertebralis L5-S1'],
    facts: [
      ['Sacroiliac joint', 'Facies auricularis of the sacrum ↔ of the os ilium. An AMPHIARTHROSIS – a synovial joint made almost immobile by very strong ligaments (ligg. sacroiliaca anteriora, posteriora, interossea). Uni key: "none of the above" (not saddle, plane or ball).'],
      ['Symphysis pubica', 'Cartilaginous joint with the fibrocartilaginous DISCUS INTERPUBICUS; ligg. pubica superius and inferius. Uni key: SYNCHONDROSIS.'],
      ['Foramina', 'Lig. SACROSPINALE (to the spina ischiadica) and lig. SACROTUBERALE (to the tuber ischiadicum) turn the notches into the foramen ischiadicum MAJUS (above the sacrospinale) and MINUS (between both ligaments).'],
      ['Membrana obturatoria', 'Closes the foramen obturatum except for the canalis obturatorius (vasa et n. obturatorii).'],
      ['Border', 'LINEA TERMINALIS separates the greater pelvis (pelvis major) from the lesser pelvis (pelvis minor).'],
      ['Measurements (female)', 'Conjugata vera ≈ 11 cm · diameter obliqua ≈ 12.5 cm · diameter transversa ≈ 13 cm. Male pelvis = truncated cone (uni key).'],
    ],
    moves: [],
    clin: ['The conjugata vera (obstetric conjugate) decides whether the head of the baby can pass.', 'Pelvic ring fractures usually break the ring in two places.'],
    hook: 'MAJUS above, MINUS between: sacroSPINale makes the floor of the big one, sacroTUBERale closes the small one.',
  },
  {
    id: 'spine', name: 'Vertebral column', la: 'Columna vertebralis', side: null, topics: ['Vertebral column'], exclude: /atlas|axis|dens|alar|cruciform|occip|head/i,
    show: [...CERV, ...THOR, ...LUMB, 'Os sacrum', 'Os coccygis'],
    ligs: ['Ligamentum longitudinale anterius', 'Ligamentum longitudinale posterius', 'Ligamenta flava', 'Ligamenta interspinalia', 'Ligamentum supraspinale', 'Ligamentum nuchae', ...DISCS, ...NUCLEI],
    chain: [...LUMB.slice().reverse(), ...THOR.slice().reverse(), ...CERV.slice().reverse()],
    facts: [
      ['Joints', 'Between the bodies: DISCI INTERVERTEBRALES (symphyses) – anulus fibrosus around the nucleus pulposus. 23 discs: the first between C2 and C3 (uni key says "atlas and axis"!), the last between L5 and S1. Between the arches: articulationes zygapophysiales (plane joints).'],
      ['Long ligaments', 'Lig. longitudinale ANTERIUS (front of the bodies – limits EXTENSION) · lig. longitudinale POSTERIUS (in the canal – limits flexion).'],
      ['Short ligaments', 'Ligg. FLAVA (yellow, elastic, between the laminae), ligg. interspinalia, lig. supraspinale → continues in the neck as lig. NUCHAE, ligg. intertransversaria.'],
      ['Curvatures', 'Primary (at birth – one big kyphosis): kyphosis thoracica and sacralis. Secondary: LORDOSIS CERVICALIS (when the baby lifts its head) and LORDOSIS LUMBALIS (sitting, standing and walking). Scoliosis = lateral curve, always pathological.'],
      ['Range (your Anki deck)', 'Flexion + extension ≈ 160°, lateral flexion ≈ 100°, rotation – mostly cervical (≈ 80–90° to each side), thoracic ≈ 30–35°, lumbar ≈ 5°.'],
    ],
    moves: [
      { n: ['Flexion', 'Extension'], axis: 'x', dir: 'front', rng: [-50, 80], w: { C: 3, T: 1, L: 3 }, rom: 'Transverse axes · flexion + extension ≈ 160° in total (cervical and lumbar parts move most)' },
      { n: ['Lateral flexion (left)', 'Lateral flexion (right)'], axis: 'z', dir: 'left', rng: [-45, 45], w: { C: 2, T: 1.5, L: 2 }, rom: 'Sagittal axes · ≈ 100° in total (both sides)' },
      { n: ['Rotation (left)', 'Rotation (right)'], axis: 'y', dir: 'left', test: 'front', rng: [-80, 80], w: { C: 6, T: 2, L: 0.4 }, rom: 'Vertical axis · mostly cervical (C1/C2!), thoracic ≈ 30–35°, lumbar almost none' },
    ],
    clin: ['Disc herniation – nucleus pulposus breaks through the anulus fibrosus, usually posterolateral at L4/L5 or L5/S1 → root compression (sciatica).', 'Hyperkyphosis (osteoporosis), hyperlordosis, scoliosis.'],
    hook: 'Babies are a "C" (kyphosis); lifting the head draws the cervical lordosis, walking draws the lumbar lordosis.',
  },
  {
    id: 'cranio', view: 'side', name: 'Atlas, axis & head joints', la: 'Articulatio atlantooccipitalis · atlantoaxialis', side: null, topics: ['Vertebral column'], include: /atlas|axis|dens|alar|cruciform|occip|head/i,
    show: [...SKULL, 'Mandibula', ...UPPER_TEETH, ...LOWER_TEETH, ...CERV.slice(0, 5)],
    ligs: ['Discus intervertebralis C2-C3', 'Discus intervertebralis C3-C4', 'Discus intervertebralis C4-C5'],
    pivot: 'Atlas (Vertebra cervicalis I)', pivotUp: 0.012, distal: [...SKULL, 'Mandibula', ...UPPER_TEETH, ...LOWER_TEETH],
    facts: [
      ['Upper head joint', 'Art. ATLANTOOCCIPITALIS: condyli occipitales ↔ foveae articulares superiores atlantis · ELLIPSOID joint → nodding ("yes", flexion/extension) + slight lateral flexion.'],
      ['Lower head joints', 'Art. atlantoaxialis MEDIANA: dens axis ↔ arcus anterior atlantis + lig. transversum atlantis → PIVOT joint · Artt. atlantoaxiales LATERALES → PLANE joints. Together: ROTATION ("no").'],
      ['Ligaments', 'Lig. CRUCIFORME atlantis = lig. transversum atlantis + fasciculi longitudinales (crus superius, crus inferius) · ligg. ALARIA (dens → condyli occipitales, limit rotation) · lig. apicis dentis (apex of the dens → foramen magnum) · membrana tectoria.'],
      ['Not in this 3D model', 'The ligaments inside the canal (cruciform, alar, apical, membrana tectoria) are not part of the model – learn them from the card and the seminar slides.'],
      ['No disc', 'There is NO intervertebral disc between the occiput and C1 or between C1 and C2.'],
    ],
    moves: [
      { n: ['Flexion (nodding "yes")', 'Extension'], axis: 'x', dir: 'down', test: 'Mandibula', rng: [-20, 20], rom: 'Atlanto-occipital joint, transverse axis · ≈ 20–25° each way' },
      { n: ['Rotation (left)', 'Rotation (right)'], axis: 'y', dir: 'left', test: 'front', pivot: 'Axis (Vertebra cervicalis II)', distal: [...SKULL, 'Mandibula', ...UPPER_TEETH, ...LOWER_TEETH, 'Atlas (Vertebra cervicalis I)'], rng: [-40, 40], rom: 'Atlanto-axial joints, vertical axis through the dens · ≈ 30–40° to each side (half of the whole neck rotation)' },
    ],
    clin: ['Rupture of the lig. transversum atlantis (trauma, rheumatoid arthritis, Down syndrome) → the dens can compress the medulla oblongata.', 'Jefferson fracture = burst fracture of the atlas; hangman\'s fracture = arches of the axis.'],
    hook: 'Atlas says YES (nods with the skull), axis says NO (the atlas turns around the dens).',
  },
  {
    id: 'thorax', name: 'Thorax & ribs', la: 'Articulationes costovertebrales · sternocostales', side: null, topics: ['Thorax'],
    show: [...THOR, ...RIBS, ...CART, 'Manubrium sterni', 'Corpus sterni', 'Processus xiphoideus', 'Clavicula'],
    ligs: ['Ligamentum radiatum capitis costae', 'Ligamentum intraarticulare capitis costae', 'Ligamentum costotransversarium', 'Membrana intercostalis externa', 'Membrana intercostalis interna', 'Ligamentum costoclaviculare'],
    facts: [
      ['Thorax', 'Thoracic vertebrae + 12 pairs of ribs + sternum (the most complete answer in the uni test).'],
      ['Costovertebral joints', 'Art. CAPITIS COSTAE (caput costae ↔ two vertebral bodies + disc; lig. capitis costae radiatum, lig. intraarticulare) + art. COSTOTRANSVERSARIA (tuberculum costae ↔ processus transversus; ligg. costotransversaria). Ribs XI and XII (floating ribs) have only the art. capitis costae.'],
      ['Sternocostal joints', 'Rib I ↔ manubrium = synchondrosis · ribs II–VII = synovial articulationes sternocostales. Articulationes INTERCHONDRALES between the cartilages of the lower (false) ribs. Costochondral junctions (ribs I–X) are immobile.'],
      ['Breathing', 'Each rib rotates around an axis through caput and tuberculum costae; the axes of the left and right ribs form an angle of 140–150° (uni key). Upper ribs: "pump handle"; lower ribs: "bucket handle". Uni key Q8: rotation happens in the sternocostal joints.'],
      ['Apertures', 'Superior: T1 + first ribs + superior margin of the manubrium (incisura jugularis) · Inferior: T12, ribs XI–XII, arcus costales, processus xiphoideus. Angulus infrasternalis = between the two costal arches.'],
    ],
    moves: [],
    clin: ['Rib fracture is most common at the angulus costae (ribs V–IX).', 'Cervical rib (from C7) can compress the plexus brachialis / A. subclavia at the superior aperture.'],
    hook: 'Head of the rib touches TWO bodies, the tubercle touches ONE transverse process – except the floating ribs, which only have a head joint.',
  },
  {
    id: 'tmj', view: 'side', name: 'Jaw joint', la: 'Articulatio temporomandibularis', side: null, topics: ['Skull'],
    show: [...SKULL, 'Mandibula', ...UPPER_TEETH, ...LOWER_TEETH, 'Atlas (Vertebra cervicalis I)', 'Axis (Vertebra cervicalis II)', 'Os hyoideum'],
    ligs: ['Capsula articularis articuli temporomandibularis', 'Discus articulationis temporomandibularis', 'Ligamentum temporomandibulare laterale', 'Ligamentum sphenomandibulare', 'Ligamentum stylomandibulare', 'Ligamentum pterygospinale'],
    pivot: 'Capsula articularis articuli temporomandibularis', distal: ['Mandibula', ...LOWER_TEETH],
    facts: [
      ['Surfaces', 'Caput mandibulae ↔ fossa mandibularis + tuberculum articulare of the os temporale.'],
      ['Disc', 'A DISCUS ARTICULARIS divides the joint into an upper chamber (gliding forward onto the tuberculum) and a lower chamber (hinge-like rotation).'],
      ['Type', 'Bicondylar / combined joint – both sides always move together.'],
      ['Ligaments', 'Lig. laterale (temporomandibulare), lig. sphenomandibulare, lig. stylomandibulare.'],
      ['Sutures (skull)', 'Sutura CORONALIS: os frontale ↔ ossa parietalia · sutura SAGITTALIS: between the parietals · sutura LAMBDOIDEA: parietals ↔ os occipitale. Sutures = fibrous joints (synarthroses).'],
    ],
    moves: [
      { n: ['Opening (depression)', 'Closing'], axis: 'x', dir: 'down', test: 'Mandibula', rng: [0, 28], slide: 0.012, rom: 'First a hinge rotation in the lower chamber, then the caput + disc glide forward onto the tuberculum articulare' },
    ],
    clin: ['Anterior dislocation of the mandible (yawning): the caput slips in front of the tuberculum articulare – mouth stays open.', 'Clicking jaw = displaced disc.'],
    hook: 'Open wide: first ROTATE (lower chamber), then SLIDE forward (upper chamber).',
  },
];

// ---------- engine ----------
export async function mountJointLab(root, { base, data, esc }) {
  root.innerHTML = `<div class="jl-load"><div class="jl-lt">Loading the 3D model …</div><div class="jl-lb"><i></i></div></div>`;
  const setLoad = (t, f) => { const l = root.querySelector('.jl-load'); if (!l) return; l.querySelector('.jl-lt').textContent = t; l.querySelector('i').style.width = Math.round((f || 0) * 100) + '%'; };
  let THREE, OrbitControls;
  try {
    THREE = await import(base + 'assets/vendor/three.module.min.js');
    ({ OrbitControls } = await import(base + 'assets/vendor/OrbitControls.js'));
  } catch (e) { root.innerHTML = `<p class="jl-err">The 3D lab only runs on the Mumen Anatomy website (it uses the 3D model of the Body Explorer). Open it at mumen313.github.io/mumen-anatomy/games/arthrology-colloquium/.</p>`; return; }

  const ver = Date.now().toString(36).slice(0, 5);
  const IX = await (await fetch(base + 'explore/data/index.json?v=' + ver)).json();
  async function getBin(name, label, f0, f1) {
    const meta = IX.layers.find((l) => l.name === name);
    const res = await fetch(base + 'explore/data/' + name + '.bin?v=' + ver);
    if (!res.body || !res.body.getReader) return res.arrayBuffer();
    const rd = res.body.getReader(); const parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; setLoad(`${label} … ${(got / 1e6).toFixed(1)} / ${(meta.bytes / 1e6).toFixed(1)} MB`, f0 + (f1 - f0) * (got / meta.bytes)); }
    const buf = new Uint8Array(got); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; }
    return buf.buffer;
  }
  const BUF = { bones: await getBin('bones', 'Loading the bones', 0, 0.65), joints: await getBin('joints', 'Loading the ligaments', 0.65, 1) };
  const S = IX.structs; const BYNAME = new Map(S.map((s, i) => [s.la, i]));
  const G = IX.gbox, span = [G[3] - G[0], G[4] - G[1], G[5] - G[2]];
  const C0 = [(G[0] + G[3]) / 2, (G[1] + G[4]) / 2, (G[2] + G[5]) / 2];
  // mesh entries per struct
  const ENTRIES = new Map();
  for (const L of IX.layers) if (BUF[L.name]) for (const [off, si, side] of L.meshes) { if (!ENTRIES.has(si)) ENTRIES.set(si, []); ENTRIES.get(si).push({ layer: L.name, off, side }); }
  const GEO = new Map();
  function geo(e) {
    const k = e.layer + e.off; if (GEO.has(k)) return GEO.get(k);
    const buf = BUF[e.layer], dv = new DataView(buf, e.off);
    const nv = dv.getUint32(0, true), ni = dv.getUint32(4, true), big = dv.getUint32(8, true);
    const q = new Int16Array(buf, e.off + 12, nv * 3), pos = new Float32Array(nv * 3);
    for (let i = 0; i < nv; i++) {
      const x = G[0] + ((q[i * 3] + 32767) / 65534) * span[0], y = G[1] + ((q[i * 3 + 1] + 32767) / 65534) * span[1], z = G[2] + ((q[i * 3 + 2] + 32767) / 65534) * span[2];
      pos[i * 3] = x - C0[0]; pos[i * 3 + 1] = z - C0[2]; pos[i * 3 + 2] = -(y - C0[1]);
    }
    const ioff = e.off + 12 + nv * 6;
    const idx = big ? new Uint32Array(buf.slice(ioff, ioff + ni * 4)) : new Uint16Array(buf.slice(ioff, ioff + ni * 2));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); g.computeBoundingBox();
    GEO.set(k, g); return g;
  }
  const entriesOf = (name, side) => { const si = BYNAME.get(name); if (si == null) return []; const es = ENTRIES.get(si) || []; if (side == null) return es; const own = es.filter((e) => e.side === side || e.side === 0); return own.length ? own : es; };
  const centerOf = (name, side) => { const b = new THREE.Box3(); for (const e of entriesOf(name, side)) b.union(geo(e).boundingBox); return b.isEmpty() ? null : b.getCenter(new THREE.Vector3()); };
  const UP = new THREE.Vector3(0, 1, 0);
  const st = centerOf('Corpus sterni', null), vt = centerOf('Vertebra thoracica VI', null);
  const FRONT = new THREE.Vector3(0, 0, st && vt && st.z < vt.z ? -1 : 1);

  // ---------- UI ----------
  root.innerHTML = `
  <div class="jl-joints" role="tablist">${JOINTS.map((j, i) => `<button type="button" class="chip" data-j="${i}">${esc(j.name)}</button>`).join('')}</div>
  <div class="jl-main">
    <div class="jl-stage"><canvas></canvas><div class="jl-tip" hidden></div><div class="jl-hint">Drag to turn · scroll / pinch to zoom · tap a ligament or bone</div>
      <div class="jl-views"><button type="button" data-v="front">Front</button><button type="button" data-v="side">Side</button><button type="button" data-v="back">Back</button><button type="button" data-v="reset">Reset</button></div></div>
    <div class="jl-panel"><div class="jl-tabs"><button type="button" data-t="learn" class="on">Learn</button><button type="button" data-t="move">Move it</button><button type="button" data-t="quiz">3D quiz</button><button type="button" data-t="exam">Exam questions</button></div><div class="jl-body"></div></div>
  </div>`;
  const canvas = root.querySelector('canvas'), stage = root.querySelector('.jl-stage'), body = root.querySelector('.jl-body'), tip = root.querySelector('.jl-tip');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.005, 20);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.screenSpacePanning = true;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a3a40, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(1, 1.4, 2); camera.add(key);
  const fill = new THREE.DirectionalLight(0xddeeff, 0.5); fill.position.set(-2, -1, -1); camera.add(fill); scene.add(camera);
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
  const MAT = { bone: std(0xe9dfc9, { roughness: 0.75 }), cartilage: std(0xc9dbe6), tooth: std(0xf6f2e6), ligament: std(0x6fb7c9, { roughness: 0.45 }), capsule: std(0x9cc9e0, { transparent: true, opacity: 0.4, depthWrite: false }), disc: std(0x4f8fc0),
    sel: std(0x18b67a, { emissive: 0x0a4a30 }), quiz: std(0xff5a4e, { emissive: 0x5a1510 }), hover: std(0xffc24e, { emissive: 0x3a2800 }), dim: std(0xe9dfc9, { transparent: true, opacity: 0.22, depthWrite: false }) };
  let dirty = true; controls.addEventListener('change', () => (dirty = true));
  function resize() { const r = stage.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); dirty = true; }
  new ResizeObserver(resize).observe(stage);
  let fly = null, anim = null;
  (function tick() {
    if (!root.isConnected) return;
    requestAnimationFrame(tick);
    if (fly) { fly.t = Math.min(1, fly.t + 0.05); const e = 1 - (1 - fly.t) ** 3; camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.c0, fly.c1, e); if (fly.t >= 1) fly = null; dirty = true; }
    if (anim) anim();
    controls.update(); if (dirty) { renderer.render(scene, camera); dirty = false; }
  })();

  // ---------- one joint scene ----------
  let J = null, world = null, meshes = [], selName = null, hoverName = null, tab = 'learn', quiz = null, mv = null;
  const matOf = (m) => { const n = m.userData.name; if (quiz && !quiz.done && quiz.target === n && quiz.mode === 'point') return MAT.quiz; if (n === selName) return MAT.sel; if (n === hoverName) return MAT.hover; return MAT[m.userData.kind] || MAT.ligament; };
  const paint = () => { for (const m of meshes) { m.material = matOf(m); m.renderOrder = m.material.transparent ? 2 : 0; } dirty = true; };
  function addMeshes(names, parent, kindDefault) {
    for (const n of names) for (const e of entriesOf(n, J.side)) {
      const si = BYNAME.get(n); const kind = S[si].kind || kindDefault;
      const m = new THREE.Mesh(geo(e), MAT[kind] || MAT.ligament); m.userData = { name: n, kind }; parent.add(m); meshes.push(m);
    }
  }
  const dirVec = (d, sideX) => ({ front: FRONT.clone(), back: FRONT.clone().negate(), up: UP.clone(), down: UP.clone().negate(), lateral: new THREE.Vector3(Math.sign(sideX) || 1, 0, 0), medial: new THREE.Vector3(-(Math.sign(sideX) || 1), 0, 0), left: new THREE.Vector3(1, 0, 0) })[d];
  function frameBox(box, dir, pad = 1.15) {
    const c = box.getCenter(new THREE.Vector3()), r = Math.max(box.getSize(new THREE.Vector3()).length() / 2, 0.05);
    const fov = (camera.fov * Math.PI) / 180, dist = (r * pad) / Math.sin(Math.min(fov, fov * camera.aspect) / 2);
    fly = { t: 0, p0: camera.position.clone(), p1: c.clone().add(dir.clone().normalize().multiplyScalar(dist)), c0: controls.target.clone(), c1: c };
  }
  let homeBox = null, sideX = 0;
  function view(v) {
    if (!homeBox) return;
    const lat = new THREE.Vector3(Math.sign(sideX) || 1, 0, 0);
    const d = v === 'back' ? FRONT.clone().negate() : v === 'side' ? lat : FRONT.clone().add(lat.multiplyScalar(0.35)).add(UP.clone().multiplyScalar(0.15));
    frameBox(homeBox, d);
  }
  function openJoint(i) {
    J = JOINTS[i]; selName = null; quiz = null; stopAnim();
    root.querySelectorAll('[data-j]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.j === i)));
    if (world) scene.remove(world);
    world = new THREE.Group(); scene.add(world); meshes = []; mv = null; activeMove = -1;
    // static parts (rest) + moving parts are built per movement; start with everything static
    addMeshes(J.show, world, 'bone'); addMeshes(J.ligs, world, 'ligament');
    homeBox = new THREE.Box3(); for (const m of meshes) if (!/Ligamentum longitudinale|nuchae/.test(m.userData.name) || J.id === 'spine') homeBox.expandByObject(m);
    if (J.id === 'shoulder' || J.id === 'hip' || J.id === 'elbow' || J.id === 'knee' || J.id === 'wrist' || J.id === 'ankle' || J.id === 'girdle') { homeBox = new THREE.Box3(); for (const m of meshes) if (J.ligs.includes(m.userData.name) && !/Membrana interossea|Ligamentum longitudinale|nuchae/.test(m.userData.name)) homeBox.expandByObject(m); homeBox.expandByScalar(0.06); }
    sideX = homeBox.getCenter(new THREE.Vector3()).x;
    view(J.view || 'front'); paint(); render();
    try { history.replaceState(null, '', '#lab-' + J.id); } catch (e) {}
  }

  // ---------- movement ----------
  function stopAnim() { anim = null; }
  function buildMove(k) {
    // rebuild the scene so the chosen distal part hangs in a pivot group
    const m = J.moves[k]; stopAnim();
    scene.remove(world); world = new THREE.Group(); scene.add(world); meshes = [];
    const distal = new Set(m.distal || J.distal || []);
    if (J.chain) {
      // vertebral column: nested pivot groups, one per segment, bottom → top
      addMeshes(J.show.filter((n) => !J.chain.includes(n)), world, 'bone'); addMeshes(J.ligs, world, 'ligament');
      let parent = world; const groups = [];
      J.chain.forEach((v, idx) => {
        const below = idx === 0 ? centerOf('Discus intervertebralis L5-S1', null) : centerOf(J.chain[idx - 1], null).lerp(centerOf(v, null), 0.5);
        const g = new THREE.Group(); g.position.copy(below); const inner = new THREE.Group(); inner.position.copy(below).negate(); g.add(inner); parent.add(g);
        addMeshes([v], inner, 'bone'); const reg = v.includes('lumbalis') ? 'L' : v.includes('thoracica') ? 'T' : 'C'; groups.push({ g, w: m.w[reg] }); parent = inner;
      });
      const wsum = groups.reduce((a, x) => a + x.w, 0);
      const ax = m.axis === 'x' ? new THREE.Vector3(1, 0, 0) : m.axis === 'z' ? FRONT.clone() : UP.clone();
      // sign: the top vertebra must move to the wanted side
      const top = centerOf(J.chain[J.chain.length - 1], null), p0 = groups[0].g.position, want = dirVec(m.dir, sideX);
      let tp = top.clone(); if (m.test === 'front') tp = p0.clone().add(FRONT.clone().multiplyScalar(0.08));
      const moved = tp.clone().sub(p0).applyAxisAngle(ax, 0.1).add(p0).sub(tp);
      const sign = moved.dot(want) >= 0 ? 1 : -1;
      mv = { set: (deg) => groups.forEach((x) => x.g.quaternion.setFromAxisAngle(ax, (sign * deg * Math.PI / 180) * x.w / wsum)) };
    } else {
      const pivotName = m.pivot || J.pivot;
      let p = centerOf(pivotName, J.side); if (J.pivotUp && !m.pivot) p.y += J.pivotUp;
      if (pivotName === 'Capsula articularis articuli temporomandibularis') { const a = centerOf(pivotName, 1), b = centerOf(pivotName, 2); if (a && b) p = a.lerp(b, 0.5); }
      if (J.id === 'knee') { const a = centerOf('Meniscus medialis', J.side), b = centerOf('Meniscus lateralis', J.side); if (a && b) { p = a.lerp(b, 0.5); p.y += 0.025; } }
      // ligaments that lie on the moving bones move with them (e.g. membrana interossea, wrist ligaments)
      const boxOfNames = (names) => names.map((n) => { const b = new THREE.Box3(); for (const e of entriesOf(n, J.side)) b.union(geo(e).boundingBox); return b; }).filter((b) => !b.isEmpty());
      const dBoxes = boxOfNames([...distal].filter((n) => J.show.includes(n))), sBoxes = boxOfNames(J.show.filter((n) => !distal.has(n)));
      const near = (boxes, c) => Math.min(...boxes.map((b) => b.distanceToPoint(c)), 9);
      const ligMoves = new Set(J.ligs.filter((n) => { const c = centerOf(n, J.side); if (!c || c.distanceTo(p) < 0.03) return false; return near(dBoxes, c) + 0.004 < near(sBoxes, c); }));
      addMeshes(J.show.filter((n) => !distal.has(n)), world, 'bone'); addMeshes(J.ligs.filter((n) => !ligMoves.has(n)), world, 'ligament');
      const g = new THREE.Group(); g.position.copy(p); const inner = new THREE.Group(); inner.position.copy(p).negate(); g.add(inner); world.add(g);
      addMeshes([...distal].filter((n) => J.show.includes(n) || J.distal?.includes(n)), inner, 'bone'); addMeshes([...ligMoves], inner, 'ligament');
      let ax;
      if (Array.isArray(m.axis)) { const a = centerOf(m.axis[0], J.side), b = centerOf(m.axis[1], J.side); ax = b.clone().sub(a).normalize(); }
      else ax = m.axis === 'x' ? new THREE.Vector3(1, 0, 0) : m.axis === 'z' ? FRONT.clone() : UP.clone();
      let tp;
      if (m.test === 'front') tp = p.clone().add(FRONT.clone().multiplyScalar(0.08));
      else if (m.test === 'below') tp = p.clone().add(UP.clone().multiplyScalar(-0.08));
      else if (m.test && m.test !== 'distal') tp = centerOf(m.test, J.side);
      else { const b = new THREE.Box3(); for (const o of inner.children) b.expandByObject(o); tp = b.getCenter(new THREE.Vector3()); }
      const want = dirVec(m.dir, sideX);
      const moved = tp.clone().sub(p).applyAxisAngle(ax, 0.1).add(p).sub(tp);
      const sign = moved.dot(want) >= 0 ? 1 : -1;
      mv = { set: (deg) => { g.quaternion.setFromAxisAngle(ax, sign * deg * Math.PI / 180); if (m.slide) { const t = Math.max(0, deg - m.rng[1] * 0.4) / (m.rng[1] * 0.6); g.position.copy(p).add(FRONT.clone().multiplyScalar(m.slide * t)); } } };
    }
    paint(); return mv;
  }

  // ---------- panel ----------
  function render() {
    root.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
    if (!J) return;
    if (tab === 'learn') {
      const info = selName ? structInfo(selName) : '';
      body.innerHTML = `<h3>${esc(J.name)}</h3><div class="jl-la">${esc(J.la)}</div>${info}
        <dl class="jl-facts">${J.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        <div class="jl-sub">Structures in the model – tap to find them</div>
        <div class="jl-list">${J.ligs.filter((n) => BYNAME.has(n) && (ENTRIES.get(BYNAME.get(n)) || []).length).map((n) => `<button type="button" class="jl-s${n === selName ? ' on' : ''}" data-s="${esc(n)}">${esc(short(n))}</button>`).join('')}</div>
        <div class="jl-clin"><b>Clinical</b><ul>${J.clin.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>
        <div class="jl-hook">💡 ${esc(J.hook)}</div>`;
    } else if (tab === 'move') {
      if (!J.moves.length) { body.innerHTML = `<h3>${esc(J.name)}</h3><p class="jl-note">This region is (almost) immobile – it is about the ligaments and the shape. Use <b>Learn</b> and the <b>3D quiz</b>.</p>${J.id === 'thorax' ? '<p class="jl-note">Breathing: each rib turns around the axis through caput and tuberculum costae (left and right axes meet at 140–150°).</p>' : ''}`; return; }
      body.innerHTML = `<h3>Move the ${esc(J.name.toLowerCase())}</h3><p class="jl-note">Pick an axis, drag the slider or press ▶. Green = what you are learning.</p>` + J.moves.map((m, k) => `
        <div class="jl-mv" data-m="${k}"><div class="jl-mvh"><b>${esc(m.n[0])} ↔ ${esc(m.n[1])}</b><button type="button" class="jl-play" data-play="${k}" aria-label="Play">▶</button></div>
        <input type="range" min="${m.rng[0]}" max="${m.rng[1]}" value="0" step="1" data-r="${k}" aria-label="${esc(m.n[0])}"><div class="jl-deg" data-d="${k}">0° – neutral position</div><div class="jl-rom">${esc(m.rom)}</div></div>`).join('') + `<div class="jl-axq"></div>`;
      axisQuiz();
    } else if (tab === 'quiz') quizRender();
    else examRender();
  }
  const short = (la) => la.replace(/^Ligamentum /, 'Lig. ').replace(/^Ligamenta /, 'Ligg. ').replace(/^Capsula articularis /, 'Capsula ').replace(/^Discus articulationis /, 'Discus ').replace(/ ligamenti collateralis medialis$/, ' (lig. deltoideum)');
  function structInfo(n) {
    const s = S[BYNAME.get(n)]; const i = s.info || {};
    return `<div class="jl-sel"><div class="jl-sel-la">${esc(short(n))}</div><div class="jl-sel-en">${esc(s.en)}</div>${i.a ? `<p>${esc(i.a)}</p>` : ''}${i.k?.length ? `<ul>${i.k.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${i.h ? `<div class="jl-hook">💡 ${esc(i.h)}</div>` : ''}<a href="${base}explore/?q=${encodeURIComponent(n)}" target="_blank" rel="noopener">Open in the 3D Body Explorer ›</a></div>`;
  }
  // axis quiz under the sliders
  function axisQuiz() {
    const box = body.querySelector('.jl-axq'); if (!box || !J.moves.length) return;
    const m = J.moves[Math.floor(Math.random() * J.moves.length)];
    const right = `${m.n[0]} / ${m.n[1]}`;
    const all = [...new Set(JOINTS.flatMap((j) => j.moves.map((x) => `${x.n[0]} / ${x.n[1]}`)))].filter((x) => x !== right);
    const opts = [right, ...all.sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
    const axisName = Array.isArray(m.axis) ? 'the special axis described' : { x: 'the transverse axis', y: 'the longitudinal (vertical) axis', z: 'the sagittal (anterior–posterior) axis' }[m.axis];
    box.innerHTML = `<div class="jl-sub">Quick check</div><p class="jl-q">${esc(J.name)}: which movement happens around ${axisName}${Array.isArray(m.axis) ? ` (${esc(m.rom.split('·')[0])})` : ''}?</p>${opts.map((o) => `<button type="button" class="opt jl-o" data-ok="${o === right}">${esc(o)}</button>`).join('')}`;
  }

  // ---------- 3D quiz ----------
  function quizPool() { return J.ligs.filter((n) => BYNAME.has(n) && (ENTRIES.get(BYNAME.get(n)) || []).length && !/^Nucleus pulposus|^Discus intervertebralis [CT]/.test(n)).concat(J.show.filter((n) => /Atlas|Axis|Scapula|Clavicula|Humerus|Radius|Ulna|femoris|Patella|Tibia|Fibula|tali|Calcaneus|naviculare|cuboideum|coxae|sacrum|coccygis|Mandibula|Os temporale|scaphoideum|lunatum|triquetrum|pisiforme|trapezium|capitatum|hamatum|Manubrium|Corpus sterni|Costa I$|Os occipitale/.test(n) && (ENTRIES.get(BYNAME.get(n)) || []).length)); }
  function newQuiz(mode) {
    const pool = quizPool(); const target = pool[Math.floor(Math.random() * pool.length)];
    const opts = [target, ...pool.filter((x) => x !== target).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
    quiz = { mode, target, opts, done: false, score: quiz?.score || 0, n: (quiz?.n || 0) + 1 }; selName = null; paint(); render();
    if (mode === 'point') { const b = new THREE.Box3(); for (const m of meshes) if (m.userData.name === target) b.expandByObject(m); if (!b.isEmpty()) { const d = camera.position.clone().sub(controls.target); b.expandByScalar(0.05); frameBox(b, d, 1.6); } }
  }
  function quizRender() {
    if (!quiz) { body.innerHTML = `<h3>3D quiz – ${esc(J.name)}</h3><p class="jl-note">Two ways to test yourself on the model:</p><button type="button" class="btn" data-q="point">Name the red structure</button> <button type="button" class="btn ghost" data-q="find">Find it on the model</button>`; return; }
    const head = `<div class="jl-qh"><span class="pill">Score <b>${quiz.score}</b> / ${quiz.n - (quiz.done ? 0 : 1)}</span><button type="button" class="btn ghost" data-q="${quiz.mode === 'point' ? 'find' : 'point'}">Switch mode</button></div>`;
    if (quiz.mode === 'point') body.innerHTML = head + `<p class="jl-q">What is the structure in <b style="color:var(--hot)">red</b>?</p>${quiz.opts.map((o) => `<button type="button" class="opt jl-qo${quiz.done ? (o === quiz.target ? ' ok' : o === quiz.pick ? ' bad' : '') : ''}" data-o="${esc(o)}" ${quiz.done ? 'disabled' : ''}>${esc(short(o))}</button>`).join('')}${quiz.done ? `<div class="exp ${quiz.ok ? '' : 'no'}"><b>${quiz.ok ? 'Correct!' : 'Not quite.'}</b>${esc(short(quiz.target))} – ${esc(S[BYNAME.get(quiz.target)].en)}</div><button type="button" class="btn" data-q="point">Next →</button>` : ''}`;
    else body.innerHTML = head + `<p class="jl-q">Tap <b>${esc(short(quiz.target))}</b> on the model.</p><p class="jl-note">${esc(S[BYNAME.get(quiz.target)].en)} · turn and zoom the model to find it.</p>${quiz.done ? `<div class="exp ${quiz.ok ? '' : 'no'}"><b>${quiz.ok ? 'Correct!' : 'Not quite – you tapped ' + esc(short(quiz.pick)) + '.'}</b> It is shown in green now.</div><button type="button" class="btn" data-q="find">Next →</button>` : `<button type="button" class="btn ghost" data-q="giveup">Show me</button>`}`;
  }
  function answerQuiz(name) {
    if (!quiz || quiz.done) return;
    quiz.done = true; quiz.pick = name; quiz.ok = name === quiz.target; if (quiz.ok) quiz.score++;
    selName = quiz.target;
    paint(); render();
  }

  // ---------- exam questions of this joint ----------
  let exam = null;
  function examQs() {
    const all = [...data.colloq.map((q, i) => ({ ...q, src: 'Past colloquium', id: 'c' + i })), ...data.extra.map((q, i) => ({ ...q, src: 'Exam-style', id: 'x' + i }))];
    return all.filter((q) => J.topics.includes(q.t) && (!J.include || J.include.test(q.q + ' ' + q.o.join(' '))) && (!J.exclude || !J.exclude.test(q.q + ' ' + q.o.join(' '))));
  }
  function examRender() {
    const qs = examQs();
    if (!exam || exam.j !== J.id) exam = { j: J.id, qs: qs.sort(() => Math.random() - 0.5), i: 0, score: 0, done: false };
    if (!exam.qs.length) { body.innerHTML = '<p class="jl-note">No questions for this joint yet.</p>'; return; }
    if (exam.i >= exam.qs.length) { body.innerHTML = `<h3>${exam.score} / ${exam.qs.length}</h3><p class="jl-note">All ${esc(J.name.toLowerCase())} questions done.</p><button type="button" class="btn" data-ex="again">Again</button>`; return; }
    const q = exam.qs[exam.i];
    body.innerHTML = `<div class="jl-qh"><span class="pill">${exam.i + 1} / ${exam.qs.length}</span><span class="pill">${esc(q.src)}</span><span class="pill">Score <b>${exam.score}</b></span></div><p class="jl-q">${esc(q.q)}</p>${q.o.map((o, k) => `<button type="button" class="opt jl-eo${exam.done ? (k === q.a ? ' ok' : k === exam.pick ? ' bad' : '') : ''}" data-k="${k}" ${exam.done ? 'disabled' : ''}><span class="k">${'ABCD'[k]}</span><span>${esc(o)}</span></button>`).join('')}${exam.done ? `<div class="exp ${exam.pick === q.a ? '' : 'no'}"><b>${exam.pick === q.a ? 'Correct!' : 'Not quite.'}</b>${esc(q.e)}</div><button type="button" class="btn" data-ex="next">Next →</button>` : ''}`;
  }

  // ---------- events ----------
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.j) return openJoint(+t.dataset.j);
    if (t.dataset.v) return t.dataset.v === 'reset' ? (mv && mv.set(0), resetMove(), view('front')) : view(t.dataset.v);
    if (t.dataset.t) { tab = t.dataset.t; if (tab !== 'quiz') { quiz = null; } if (tab !== 'move') resetMove(); paint(); return render(); }
    if (t.dataset.s) { selName = t.dataset.s === selName ? null : t.dataset.s; paint(); render(); if (selName) { const b = new THREE.Box3(); for (const m of meshes) if (m.userData.name === selName) b.expandByObject(m); if (!b.isEmpty()) { b.expandByScalar(0.04); frameBox(b, camera.position.clone().sub(controls.target), 1.7); } } return; }
    if (t.dataset.play != null) return play(+t.dataset.play, t);
    if (t.classList.contains('jl-o')) { body.querySelectorAll('.jl-o').forEach((b) => { b.disabled = true; if (b.dataset.ok === 'true') b.classList.add('ok'); }); if (t.dataset.ok !== 'true') t.classList.add('bad'); const nx = document.createElement('button'); nx.className = 'btn'; nx.type = 'button'; nx.textContent = 'Another one'; nx.dataset.axq = '1'; body.querySelector('.jl-axq').append(nx); return; }
    if (t.dataset.axq) return axisQuiz();
    if (t.dataset.q === 'giveup') return answerQuiz('—');
    if (t.dataset.q) return newQuiz(t.dataset.q);
    if (t.dataset.o) return answerQuiz(t.dataset.o);
    if (t.dataset.k != null && exam && !exam.done) { exam.done = true; exam.pick = +t.dataset.k; if (exam.pick === exam.qs[exam.i].a) exam.score++; return examRender(); }
    if (t.dataset.ex === 'next') { exam.i++; exam.done = false; return examRender(); }
    if (t.dataset.ex === 'again') { exam = null; return examRender(); }
  });
  let activeMove = -1;
  function resetMove() { stopAnim(); if (activeMove >= 0 && J) { activeMove = -1; openJoint(JOINTS.indexOf(J)); } }
  function moveBox(k) { const m = J.moves[k], b = new THREE.Box3(); for (const d of [m.rng[0], 0, m.rng[1]]) { mv.set(d); world.updateMatrixWorld(true); for (const o of meshes) b.expandByObject(o); } mv.set(0); return b; }
  function useMove(k) { if (activeMove !== k) { buildMove(k); activeMove = k; if (!J.chain) frameBox(moveBox(k), camera.position.clone().sub(controls.target), 0.95); body.querySelectorAll('[data-r]').forEach((r) => { if (+r.dataset.r !== k) { r.value = 0; label(+r.dataset.r, 0); } }); } return mv; }
  function label(k, deg) { const m = J.moves[k], el = body.querySelector(`[data-d="${k}"]`); if (!el) return; el.innerHTML = deg === 0 ? '0° – neutral position' : `<b>${deg > 0 ? esc(m.n[0]) : esc(m.n[1])}</b> ${Math.abs(deg)}°`; }
  root.addEventListener('input', (e) => { const r = e.target.closest('[data-r]'); if (!r) return; stopAnim(); const k = +r.dataset.r; useMove(k).set(+r.value); label(k, +r.value); dirty = true; });
  function play(k, btn) {
    const m = J.moves[k]; const r = body.querySelector(`[data-r="${k}"]`); useMove(k);
    if (anim && anim.k === k) { stopAnim(); btn.textContent = '▶'; return; }
    body.querySelectorAll('.jl-play').forEach((b) => (b.textContent = '▶')); btn.textContent = '❚❚';
    const t0 = performance.now();
    const f = () => { const t = (performance.now() - t0) / 1000; const s = Math.sin(t * 1.4); const deg = Math.round(s > 0 ? s * m.rng[1] : -s * m.rng[0]); mv.set(deg); if (r) r.value = deg; label(k, deg); dirty = true; };
    f.k = k; anim = f;
  }
  // picking
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let downAt = null;
  const pick = (ev) => { const r = canvas.getBoundingClientRect(); ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); const hit = ray.intersectObjects(meshes.filter((m) => m.visible), false)[0]; return hit ? hit.object.userData.name : null; };
  canvas.addEventListener('pointerdown', (e) => (downAt = [e.clientX, e.clientY]));
  canvas.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return; const n = pick(e); if (!n) return;
    if (quiz && quiz.mode === 'find' && !quiz.done && tab === 'quiz') return answerQuiz(n);
    if (quiz && tab === 'quiz') return;
    selName = n; if (tab !== 'learn' && tab !== 'move') tab = 'learn'; paint(); if (tab === 'learn') render(); else { tip.hidden = false; tip.textContent = short(n); }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons) return; const n = pick(e); if (n === hoverName) return; hoverName = quiz && quiz.mode === 'find' && !quiz.done ? null : n;
    if (quiz && !quiz.done) { tip.hidden = true; } else if (n) { tip.hidden = false; tip.textContent = short(n); const r = stage.getBoundingClientRect(); tip.style.left = e.clientX - r.left + 12 + 'px'; tip.style.top = e.clientY - r.top + 12 + 'px'; } else tip.hidden = true;
    paint();
  });
  const want = (location.hash.match(/^#lab-(\w+)/) || [])[1];
  openJoint(Math.max(0, JOINTS.findIndex((j) => j.id === want)));
}
