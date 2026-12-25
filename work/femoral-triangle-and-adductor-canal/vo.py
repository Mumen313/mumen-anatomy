import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('../models/kokoro-v1.0.onnx', '../models/voices-v1.0.bin')
S = json.load(open('scenes.json')); out = {}
for s in S:
    a, sr = k.create(s['say'], voice='am_michael', speed=1.0, lang='en-us')
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0]-240):nz[-1]+2400]
    sf.write(f"vo_{s['id']}.wav", a, sr); out[s['id']] = round(len(a)/sr, 2)
json.dump(out, open('durs.json','w')); print(out, sum(out.values()))
