"""Anatomy Anki: scenes.json (pictures) + info.txt (one line per structure) + cards.txt (questions) + the checked facts of the
3D explorer  →  games/anatomy-anki/data.json.   Run after every change:  python3 games/tools/anatomy_anki_build.py
(needs test/out from `node test/run.mjs`)."""
import json, os, re, hashlib, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D = f'{ROOT}/games/anatomy-anki'
IX = json.load(open(f'{ROOT}/test/out/explore/data/index.json')); SC = json.load(open(f'{D}/scenes.json'))
by = {}
for x in IX['groups'] + IX['structs']: by.setdefault(x['en'].lower(), x)
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
nice = lambda s: re.sub(r' muscle$', '', s.replace('Bucinator', 'Buccinator'))
err = []
info = {}
for l in open(f'{D}/info.txt'):
    if l.startswith('#') or not l.strip(): continue
    p = [x.strip() for x in l.rstrip('\n').split('|')] + [''] * 6
    info[p[0]] = dict(one=p[1], hook=p[2], la=p[3], f=p[4], n=p[5])
def clean_la(la): return re.sub(r'\s*[\[(](?!II?I?\)|IV\)|VI{0,3}\)|IX\)|XI{0,2}\)|X\)|V\d\)|V\)|LAD\)).*?[\])]', '', la).strip()
def first(a):
    a = re.sub(r'^(?:[A-Z][\w.]*\.? ?){1,1}[\w. ]{0,45} – ', '', a); s = re.split(r'(?<=[a-z0-9)])[.;] ', a)[0].strip().rstrip('.')
    return s[0].upper() + s[1:] + '.'
ST, scenes, used = {}, {}, set()
for s in SC:
    if s['deck'] == '_body': scenes[s['id']] = dict(d='_body', t=s['title'], w=s['w'], h=s['h'], m={t['n']: t['en'] for t in s['t']}); continue
    m = {}
    for t in s['t']:
        if t['px'] < 200: err.append(f"{s['id']}: {t['en']} only {t['px']} px"); continue
        en = nice(t['en']); k = slug(en); m[t['n']] = k
        if k in ST: ST[k]['lv'] = min(ST[k]['lv'], t['lv']); ST[k]['p'].append(s['id']); continue
        x = by.get((t.get('src') or t['en']).lower(), {}); i = x.get('info') or {}; o = info.get(t['en']) or info.get(en) or {}; used.add(t['en']); used.add(en)
        e = dict(en=en, la=o.get('la') or clean_la(t['la']), lv=t['lv'], d=s['deck'], kd=t['kind'], p=[s['id']], sl=s['slug'])
        mus = 'f' in i and i.get('n') and t['kind'] == 'muscle'
        one = o.get('one') or (i.get('f') if mus else '') or (first(i['a']) if i.get('a') else '') or i.get('f', '')
        if mus: e['f'], e['n'] = i['f'].rstrip('.') + '.', i['n']; one = o.get('one', '')
        if o.get('f'): e['f'], e['n'] = o['f'], o['n']; mus = True
        if one: e['one'] = one
        elif not mus: err.append('no text: ' + en)
        h = o.get('hook') or (i.get('h', '') if len(i.get('h', '')) < 130 else '')
        if h: e['h'] = h
        if i.get('k'): e['k'] = min(i['k'][:3], key=len) if len(i['k'][0]) > 170 else i['k'][0]
        if t.get('src') and t['kind'] not in ('drawing', 'hole'): e['q'] = t['src']
        ST[k] = e
    scenes[s['id']] = dict(d=s['deck'], t=s['title'], w=s['w'], h=s['h'], m=m)
for k in info:
    if k not in used: err.append('info.txt without picture: ' + k)
cards = []
for l in open(f'{D}/cards.txt'):
    if l.startswith('#') or not l.strip(): continue
    p = [x.strip() for x in l.rstrip('\n').split('|')]; p += [''] * (7 - len(p))
    d, lv, pic, q, a, w, h = p[:7]; c = dict(id='q' + hashlib.md5(q.encode()).hexdigest()[:7], d=d, lv=int(lv), q=q, a=a)
    if w: c['w'] = w
    if h: c['h'] = h
    if pic:
        front = pic.startswith('!'); sid, _, nm = pic.lstrip('!').partition(':'); k = slug(nice(nm))
        if sid not in scenes or k not in scenes[sid]['m'].values(): err.append(f'picture {pic} not found: {q}')
        else: c['pic'] = [sid, k]; c['front'] = 1 if front else 0
        if not front: c.pop('front', None)
    cards.append(c)
assert len({c['id'] for c in cards}) == len(cards)
json.dump(dict(scenes=scenes, st=ST, cards=cards), open(f'{D}/data.json', 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
mus = [e for e in ST.values() if 'n' in e]
print(len(scenes), 'pictures ·', len(ST), 'structures ·', len(mus), 'muscles ×2 ·', len(cards), 'questions · total', len(ST) + 2 * len(mus) + len(cards), 'cards · level', Counter(e['lv'] for e in ST.values()))
print('by region', Counter(e['d'] for e in ST.values())); print('\n'.join(err))
