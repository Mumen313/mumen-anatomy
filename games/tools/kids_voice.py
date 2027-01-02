"""Voices for the game Little Doctors (games/little-doctors/). Reads assets/kids/data.js, writes assets/kids/a/<lang>/<id>.mp3.
  python3 games/tools/kids_voice.py <models dir> [only-id ...]
One voice for everything: Supertonic 3 (MIT, github.com/k2-fsa/sherpa-onnx tts-models). Latin is read with Italian rules from the respelling in data.js
(accent = stress, c before e/i = ts as in medical Latin; "de:" = German rules).
The voice varies a little every time: check new clips with speech recognition (Whisper) and repeat the ones that are not understood."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
M, only = sys.argv[1], set(sys.argv[2:])
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
D = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"await import('{os.path.abspath(ROOT)}/assets/kids/data.js');console.log(JSON.stringify(KIDS_DATA))"]))
OUT = os.path.join(ROOT, 'assets', 'kids', 'a')
def save(x, sr, lang, name):
    x = np.asarray(x, dtype=np.float32)
    on = np.where(np.abs(x) > 0.012)[0]
    x = x[max(0, on[0] - int(sr * .05)): on[-1] + int(sr * .14)]
    os.makedirs(f'{OUT}/{lang}', exist_ok=True)
    sf.write('/tmp/kv.wav', x, sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/kv.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '24000', '-ac', '1', '-b:a', '40k', f'{OUT}/{lang}/{name}.mp3'], check=True)
want = lambda k: not only or k in only
import sherpa_onnx
d = f'{M}/sherpa-onnx-supertonic-3-tts-int8-2026-05-11'
t = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(num_threads=2, supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(
    duration_predictor=f'{d}/duration_predictor.int8.onnx', text_encoder=f'{d}/text_encoder.int8.onnx', vector_estimator=f'{d}/vector_estimator.int8.onnx', vocoder=f'{d}/vocoder.int8.onnx',
    tts_json=f'{d}/tts.json', unicode_indexer=f'{d}/unicode_indexer.bin', voice_style=f'{d}/voice.bin'))))
SID = int(os.environ.get('SID', 2))
def say(text, lang, name, folder='', speed=.95):
    g = sherpa_onnx.GenerationConfig(); g.sid = SID; g.speed = speed; g.num_steps = 10; g.extra = {'lang': lang}
    if text[-1] not in '.!?؟': text += '.'
    a = t.generate(text, g); save(a.samples, a.sample_rate, folder or lang, name)
for i, s in D['S'].items():
    if want(i): x = s[2]; say(x[3:] if x.startswith('de:') else x, 'de' if x.startswith('de:') else 'it', i, 'la', .85)
for n, lang in enumerate(('en', 'de', 'ar')):
    for i, s in D['S'].items():
        if want(i): say(s[3][n], lang, 'n-' + i); say(s[4][n], lang, 'f-' + i)
    for i, p in D['P'].items():
        if want(i): say(p[n], lang, 'p-' + i)
    for c in D['C']:
        if want(c[0]): say(c[6][n], lang, 'c-' + c[0]); say(c[7][n], lang, 'h-' + c[0])
