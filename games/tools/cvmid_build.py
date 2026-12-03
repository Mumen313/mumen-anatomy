# builds games/cv-midterm/syllabus.json from cvmid_a/b/c/q
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from cvmid_a import CH_A, CH_B, CH_C, CH_D, GNAME
from cvmid_b import CH_E, CH_F, CH_G
from cvmid_c import CH_H, CH_I, CH_J, CH_K
from cvmid_q import Q
chs = [CH_A, CH_B, CH_C, CH_D, CH_E, CH_F, CH_G, CH_H, CH_I, CH_J, CH_K]
ids = set()
for c in chs:
    for it in c['items']:
        assert it['id'] not in ids, it['id']; ids.add(it['id'])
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
