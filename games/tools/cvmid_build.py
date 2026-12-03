# builds games/cv-midterm/syllabus.json from cvmid_a/b/c/q
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from cvmid_a import CH_A, CH_B, CH_C, CH_D, GNAME
from cvmid_b import CH_E, CH_F, CH_G
from cvmid_c import CH_H, CH_I, CH_J, CH_K
from cvmid_q import Q
chs = [CH_A, CH_B, CH_C, CH_D, CH_E, CH_F, CH_G, CH_H, CH_I, CH_J, CH_K]
L12, L13, L14 = 'physiology/microcirculation-and-lymph/', 'physiology/control-of-blood-flow-and-coronary-circulation/', 'physiology/regulation-of-arterial-pressure/'
def rd(b, sec, label): return ['read', label, b + sec + '/']
EXTRA = {
 'mic-struct': [rd(L12, 'the-microcirculatory-unit', 'The microcirculatory unit'), rd(L12, 'three-types-of-capillaries', 'Three types of capillaries')],
 'mic-exch': [rd(L12, 'how-substances-cross-the-capillary-wall', 'How substances cross the capillary wall')],
 'mic-starling': [rd(L12, 'bulk-flow-and-the-four-starling-forces', 'The four Starling forces'), rd(L12, 'net-filtration-pressure-arterial-vs-venous-end', 'Net filtration pressure'), rd(L12, 'oedema', 'Oedema')],
 'lym': [rd(L12, 'the-lymphatic-system-structure-and-lymph-formation', 'The lymphatic system'), rd(L12, 'lymph-flow-and-functions', 'Lymph flow and functions')],
 'loc-acute': [rd(L13, 'vascular-tone-and-the-three-levels-of-control', 'Vascular tone'), rd(L13, 'metabolic-control-and-hyperaemia', 'Metabolic control and hyperaemia')],
 'loc-auto': [rd(L13, 'autoregulation-myogenic-and-metabolic', 'Autoregulation')],
 'loc-endo': [rd(L13, 'the-endothelium-no-endothelins-prostaglandins', 'The endothelium')],
 'loc-hum': [rd(L13, 'local-hormones-autacoids', 'Local hormones (autacoids)'), rd(L13, 'hormonal-control-adrenaline-angiotensin-ii-adh-anp', 'Hormonal control')],
 'nerv-innerv': [rd(L13, 'nervous-control-sympathetic-tone', 'Nervous control (sympathetic tone)')],
 'nerv-center': [rd(L14, 'the-cardiovascular-centre-in-the-medulla', 'The cardiovascular centre'), rd(L14, 'emergency-and-emotional-reactions', 'Emergency and emotional reactions')],
 'nerv-organs': [rd(L13, 'putting-it-together-redistribution-of-cardiac-output-in-exercise', 'Redistribution of blood flow')],
 'refl-baro': [rd(L14, 'the-arterial-baroreceptor-reflex', 'The arterial baroreceptor reflex'), rd(L14, 'resetting-and-orthostatic-hypotension', 'Resetting and orthostatic hypotension'), rd(L14, 'the-basic-rule-and-the-three-time-scales', 'The three time scales')],
 'refl-low': [rd(L14, 'cardiopulmonary-volume-receptors', 'Cardiopulmonary volume receptors')],
 'refl-chemo': [rd(L14, 'chemoreceptors-and-other-inputs', 'Chemoreceptors and other inputs')],
 'refl-cns': [rd(L14, 'emergency-and-emotional-reactions', 'Emergency and emotional reactions')],
 'kid-pd': [rd(L14, 'the-kidney-pressure-diuresis-and-natriuresis', 'The kidney: pressure diuresis'), rd(L14, 'stress-relaxation-and-capillary-fluid-shift', 'Stress relaxation and fluid shift')],
 'kid-raas': [rd(L14, 'hormones-raas-adrenaline-adh-anp', 'Hormones: RAAS, adrenaline, ADH, ANP')],
 'kid-adh-anp': [rd(L14, 'hormones-raas-adrenaline-adh-anp', 'Hormones: RAAS, adrenaline, ADH, ANP'), rd(L13, 'hormonal-control-adrenaline-angiotensin-ii-adh-anp', 'Hormonal control')],
 'cor-phasic': [rd(L13, 'coronary-circulation', 'Coronary circulation')],
 'cor-control': [rd(L13, 'coronary-circulation', 'Coronary circulation')],
 'cor-ihd': [rd(L13, 'coronary-artery-disease-and-angina', 'Coronary artery disease and angina')],
 'ex': [rd(L13, 'putting-it-together-redistribution-of-cardiac-output-in-exercise', 'Redistribution in exercise')],
 'pr-posture': [rd(L14, 'resetting-and-orthostatic-hypotension', 'Orthostatic hypotension'), rd(L14, 'haemorrhage-and-shock', 'Haemorrhage and shock')],
 'circ-veins': [rd(L14, 'stress-relaxation-and-capillary-fluid-shift', 'Stress relaxation (veins as reservoir)')],
}
CHLEC = {'micro': 12, 'local': 13, 'nerv': 14, 'kid': 14, 'cor': 13}
for c in [CH_F, CH_G, CH_H, CH_I, CH_J]:
    if c['id'] in CHLEC: c['lec'] = CHLEC[c['id']]
ids = set()
for c in chs:
    for it in c['items']:
        assert it['id'] not in ids, it['id']; ids.add(it['id'])
        if it['id'] in EXTRA:
            have = {l[2] for l in it['L']}
            it['L'] = [l for l in EXTRA[it['id']] if l[2] not in have] + it['L']
        it['lec'] = it['lec'] or c['lec']
        it['new'] = not any(l[0] == 'read' for l in it['L'])
qs = []
for q in Q:
    assert q[0] in ids, q[0]; assert 0 <= q[3] < len(q[2])
    qs.append({'i': q[0], 'q': q[1], 'o': q[2], 'c': q[3], 'x': q[4]})
out = {'title': 'Cardiovascular Midterm II', 'chapters': chs, 'mcq': qs}
p = os.path.join(os.path.dirname(__file__), '..', 'cv-midterm', 'syllabus.json')
os.makedirs(os.path.dirname(p), exist_ok=True)
json.dump(out, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(ids), 'items', len(qs), 'mcq', sum(1 for c in chs for i in c['items'] if i['new']), 'new', os.path.getsize(p), 'bytes')
for c in chs:
    print(c['id'], len(c['items']), sum(1 for q in qs if any(q['i'] == i['id'] for i in c['items'])))
