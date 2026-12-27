"""Render the pictures of the Anatomy Anki game.  1) node test/run.mjs  2) python3 games/tools/render_anatomy_anki.py [scene ...]
Writes games/anatomy-anki/img/<scene>.webp (picture), <scene>.png (map: grey value = structure number) and scenes.json."""
import json, re, sys, io, os, base64, threading, functools, http.server
import numpy as np, cv2
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE)
from anatomy_anki_scenes import SC
OUT = f'{ROOT}/games/anatomy-anki'; os.makedirs(OUT + '/img', exist_ok=True)
IX = json.load(open(f'{ROOT}/test/out/explore/data/index.json')); ST, GR = IX['structs'], IX['groups']
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        p = p.split('?')[0]
        if p.startswith('/tool.html'): return HERE + '/anatomy_anki_render.html'
        return ROOT + '/test/out' + p.replace('/mumen-anatomy', '', 1)
    def log_message(self, *a): pass
def find(q):
    q = q.strip()
    if q.startswith('re:'):
        q, _, kd = q[3:].partition('#'); return [i for i, s in enumerate(ST) if re.search(q, s['en'], re.I) and (not kd or s['kind'] == kd)]
    if q.startswith('reg:'): return [i for i, s in enumerate(ST) if s['region'] == q[4:] and s['kind'] in ('muscle', 'bone', 'tendon', 'cartilage', 'tooth') and s['en'] != 'Platysma']
    if q.startswith('kind:'):
        k, _, reg = q[5:].partition('@'); return [i for i, s in enumerate(ST) if s['kind'] == k and (not reg or s['region'] == reg)]
    for g in GR:
        if g['en'].lower() == q.lower(): return list(g['kids'])
    r = [i for i, s in enumerate(ST) if s['en'].lower() == q.lower()]
    if not r: print('   ! not found:', q)
    return r
def many(l): return sorted({i for q in l for i in find(q.split('=')[-1] if q.count('=') else q)})
only = set(sys.argv[1:]); meta = {}
mp = f'{OUT}/scenes.json'
if os.path.exists(mp): meta = {s['id']: s for s in json.load(open(mp))}
def png(u): return np.array(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))))
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8799), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(); pg.on('console', lambda m: print('js', m.text) if m.type == 'error' and '404' not in m.text else None)
    pg.goto('http://127.0.0.1:8799/tool.html'); pg.wait_for_function('window.ready', timeout=120000)
    for s in SC:
        if only and s['id'] not in only: continue
        T, ids = [], {}
        for n, t in enumerate(s['targets'], 1):
            lv = 2 if t[0] == '~' else 1; t = t.lstrip('~'); name, _, src = t.partition('=')
            kids = [i for q in re.split(r'\+(?![^(]*\))', src or name) for i in find(q)]
            T.append(dict(n=n, en=name, lv=lv, kids=kids)); 
            for i in kids: ids[i] = n
        drop = set(many(s['drop'])); ghost = [i for i in many(s['ghost']) if i not in drop and i not in ids]
        vis = [i for i in many(s['ctx']) if i not in drop] + list(ids)
        fit = many(s['fit']) if s['fit'] else list(ids)
        kinds = {ST[i]['kind'] for i in ids}; thin = kinds & {'nerve', 'artery', 'vein'}
        o = dict(vis=vis, ghost=ghost, ids={str(k): v for k, v in ids.items()}, fit=[i for i in fit], side=s['side'], view=s['view'], w=s['w'], h=s['h'], pad=s['pad'], clip=s['clip'], cut=s['cut'], half={str(i): v for k, v in s['half'].items() for i in find(k)}, grow=(.0026 if s['deck'] in ('lower', 'upper') else .0009 if s['deck'] in ('head', 'brain') else .0007) if thin and s['ghost'] or s['id'] in ('cranial-base', 'willis') else 0)
        if s['id'] in ('cranial-base', 'willis'): o['grow'] = .0004
        o['vis'] = sorted(set(vis) | set(i for i in fit if i not in ghost))
        if not s['ghost'] or True: o['vis'] = [i for i in o['vis'] if i in ids or i in set(many(s['ctx'])) - drop or not s['ghost']]
        o['ghost'] = sorted(set(ghost))
        base = pg.evaluate('o=>shot(o,"base")', o)
        if not base: print('EMPTY', s['id']); continue
        A = png(base).astype(np.float32); al = pg.evaluate('o=>shot(o,"all")', o); M = pg.evaluate('o=>shot(o,"map")', o)
        al, M = png(al), png(M); w, h = s['w'], s['h']
        a = A[..., 3:] / 255
        yy, xx = np.mgrid[0:h * 2, 0:w * 2].astype(np.float32); r = np.sqrt(((xx / w - 1) ** 2 + (yy / h - .9) ** 2)) / 1.45
        bg = np.array([58, 46, 66], np.float32) * (1 - np.clip(r, 0, 1))[..., None] + np.array([18, 14, 24], np.float32) * np.clip(r, 0, 1)[..., None]
        rgb = A[..., :3] * a + bg * (1 - a)
        im = cv2.resize(rgb, (w, h), interpolation=cv2.INTER_AREA)
        code = al[..., 0].astype(np.int32) + al[..., 1].astype(np.int32) * 256 * (al[..., 3] > 0); code[al[..., 3] == 0] = 0
        if os.environ.get('WHO'):
            from collections import Counter
            x0, y0, x1, y1 = map(int, os.environ['WHO'].split(',')); print(Counter(ST[c - 1]['en'] for c in code[y0:y1, x0:x1].ravel() if c).most_common(8))
        e = np.zeros((h, w), np.float32); e[:, 1:] += code[:, 1:] != code[:, :-1]; e[1:] += code[1:] != code[:-1]
        e = np.clip(cv2.GaussianBlur(np.clip(e, 0, 1), (0, 0), .9) * 1.15, 0, 1)[..., None]
        im = im * (1 - .5 * e) + np.array([20, 12, 18]) * .5 * e
        Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(f'{OUT}/img/{s["id"]}.webp', quality=80, method=5)
        m = np.where(M[..., 3] > 0, M[..., 0], 0).astype(np.uint8)
        for nm, la, lv, el in s['pins']:
            T.append(dict(n=len(T) + 1, en=nm, lv=lv, kids=[], la=la, kind='hole'))
            for x, y, rx, ry in el: cv2.ellipse(m, (x, y), (rx, ry), 0, 0, 360, len(T), -1)
        Image.fromarray(m, 'L').save(f'{OUT}/img/{s["id"]}.png', optimize=True)
        for t in T:
            mk = m == t['n']; t['px'] = int(mk.sum()); sts = [ST[i] for i in t.pop('kids')]
            if t.get('kind') == 'hole': continue
            t['la'] = ''; g = next((g for g in GR if g['en'].lower() == t['en'].lower()), None)
            t['la'] = g['la'] if g else (sts[0]['la'] if len(sts) >= 1 else '')
            t['kind'] = sts[0]['kind'] if sts else ''; t['src'] = (g or (sts[0] if sts else {})).get('en', '')
        meta[s['id']] = dict(id=s['id'], deck=s['deck'], title=s['title'], w=w, h=h, slug=s['slug'], t=T)
        small = [f"{t['en']}({t['px']})" for t in T if t['px'] < 700]
        print(s['id'], len(T), 'targets', 'SMALL: ' + ', '.join(small) if small else '', flush=True)
    # own drawings: every <g data-t="English|Latin|level"> is one structure
    import glob
    for f in sorted(glob.glob(OUT + '/drawings/*.svg')):
        sid = os.path.basename(f)[:-4]
        if only and sid not in only: continue
        svg = open(f).read(); w, h = map(int, re.search(r'viewBox="0 0 (\d+) (\d+)"', svg).groups())
        at = dict(re.findall(r'data-(deck|title|slug)="([^"]*)"', svg.split('>')[0]))
        q = b.new_page(viewport=dict(width=w, height=h)); q.set_content(f'<body style="margin:0;background:radial-gradient(circle at 50% 45%,#3a2e42,#120e18 75%)">{svg}</body>')
        Image.open(io.BytesIO(q.screenshot())).convert('RGB').save(f'{OUT}/img/{sid}.webp', quality=86, method=5)
        T = q.evaluate('''() => { const s = document.querySelector('svg'); document.body.style.background = '#000'; s.setAttribute('shape-rendering', 'crispEdges'); s.setAttribute('text-rendering', 'optimizeSpeed');
          s.querySelectorAll('text,.deco').forEach((e) => e.remove()); const names = [], out = [];
          s.querySelectorAll('path,circle,ellipse,rect,line').forEach((e) => { if (e.closest('defs')) return; const g = e.closest('[data-t]'); let n = 0; if (g) { n = names.indexOf(g.dataset.t) + 1; if (!n) { names.push(g.dataset.t); n = names.length; } }
            const c = getComputedStyle(e), col = `rgb(${n},${n},${n})`; const fi = c.fill !== 'none', st = c.stroke !== 'none'; e.style.fill = fi ? col : 'none'; e.style.stroke = st ? col : 'none'; if (g && st) e.style.strokeWidth = (parseFloat(c.strokeWidth) + 3) + 'px'; e.style.opacity = 1; e.style.filter = 'none'; });
          return names; }''')
        M = np.array(Image.open(io.BytesIO(q.screenshot())).convert('L')); M[M > len(T)] = 0; Image.fromarray(M, 'L').save(f'{OUT}/img/{sid}.png', optimize=True); q.close()
        t2 = []
        for n, x in enumerate(T, 1):
            en, la, lv = x.split('|'); t2.append(dict(n=n, en=en, lv=int(lv), la=la, kind='drawing', src=en, px=int((M == n).sum())))
        meta[sid] = dict(id=sid, deck=at['deck'], title=at['title'], w=w, h=h, slug=at.get('slug', ''), t=t2); print(sid, len(t2), 'targets (drawing)', [(a['en'], a['px']) for a in t2 if a['px'] < 400])
    b.close()
ORDER = [s['id'] for s in SC]
json.dump([meta[k] for k in ORDER if k in meta] + [m for k, m in meta.items() if k not in ORDER and os.path.exists(f'{OUT}/drawings/{k}.svg')], open(mp, 'w'), ensure_ascii=False, indent=0)
