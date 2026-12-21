# Builds games/physio-anki/core.json from the hand-written cards (python3 games/tools/physio_anki_build.py)
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import physio_anki_c1 as c1, physio_anki_c2 as c2
out = {'why': [list(x) for x in c1.WHY + c2.WHY], 'mcq': [list(x) for x in c1.MCQ + c2.MCQ], 'prac': [list(x) for x in c1.PRAC + c2.PRAC]}
for m in out['mcq']: assert 0 <= m[3] < len(m[2]), m[1]
root = os.path.join(os.path.dirname(__file__), '..', 'physio-anki'); os.makedirs(root, exist_ok=True)
json.dump(out, open(os.path.join(root, 'core.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in out.items()})
