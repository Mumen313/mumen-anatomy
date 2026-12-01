"""Render the 'where in the body' pictures for the Arterial Tree, Venous Tree and Nerve Master games.
Needs a local server on :8765 serving test/out under /mumen-anatomy/ (node test/run.mjs first).
Usage: python3 games/tools/render_maps.py [only-prefix]   → assets/maps/<game>-<id>.webp"""
import json, re, sys, io, os
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IX = json.load(open(f'{ROOT}/test/out/explore/data/index.json'))['structs']
OUT = f'{ROOT}/assets/maps'; os.makedirs(OUT, exist_ok=True)
def norm(s):
    s = (s or '').lower()
    s = re.sub(r'\([^)]*\)', '', s)
    s = re.sub(r'\b(dextra|sinistra|dexter|sinister|dextrum|sinistrum|right|left)\b', '', s)
    s = re.sub(r'[^a-z ]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()
def nodes(n):
    yield n
    for k in n.get('kids', []): yield from nodes(k)
VIEW = {  # default 'front'
 'arteries': {'carotis': 'right', 'carotis-interna': 'right', 'poplitea': 'back'},
 'veins': {'jugularis-interna': 'right', 'sinus': 'right', 'azygos': 'back'},
 'nerves': {'suprascapularis': 'back', 'axillaris': 'back', 'radialis': 'back', 'thoracodorsalis': 'right', 'thoracicus-longus': 'right',
            'gluteus-superior': 'back', 'gluteus-inferior': 'back', 'ischiadicus': 'back', 'tibialis': 'back', 'pudendus': 'back',
            'facialis': 'right', 'trigeminus': 'right', 'oculomotorius': 'right', 'abducens': 'right', 'hypoglossus': 'right', 'accessorius': 'back',
            'laryngeus-recurrens': 'front', 'fibularis-communis': 'right', 'fibularis-superficialis': 'right'},
}
EXTRA = {'trigeminus': ['ophthalmic nerve', 'maxillary nerve', 'mandibular nerve', 'lingual nerve', 'inferior alveolar nerve', 'infraorbital nerve', 'supraorbital nerve', 'buccal nerve', 'auriculotemporal nerve', 'mental nerve', 'frontal nerve', 'nasociliary nerve', 'lacrimal nerve', 'zygomatic nerve'],
         'fibularis-communis': ['deep fibular nerve', 'superficial fibular nerve'], 'tibialis': ['medial plantar nerve', 'lateral plantar nerve', 'sural nerve', 'medial sural cutaneous nerve'],
         'femoralis': ['saphenous nerve'], 'pudendus': ['dorsal nerve of penis', 'perineal nerves', 'inferior rectal nerves', 'inferior anal nerves'], 'ischiadicus': []}
def items():
    for game, kind in [('arteries', ('artery',)), ('veins', ('vein',))]:
        d = json.load(open(f'{ROOT}/games/{game}/tree.json'))
        for c in d['chapters']:
            want = set()
            for n in nodes(c['root']):
                if n.get('next') and n is not c['root']: continue   # continues in another chapter – drawn there
                for x in [n['la'], n['en'], *n.get('alt', [])]: want.add(norm(x))
            ids = [i for i, s in enumerate(IX) if s['kind'] in kind and (norm(s['la']) in want or norm(s['en']) in want)]
            yield game, c['id'], ids, VIEW[game].get(c['id'], 'front')
    d = json.load(open(f'{ROOT}/games/nerve-master/nerves.json'))
    for n in d['nerves']:
        names = [norm(n['en'].split(' (')[0]), *[norm(x) for x in EXTRA.get(n['id'], [])]]
        la = norm(re.sub(r' \(.*', '', n['la']))
        ids = [i for i, s in enumerate(IX) if s['kind'] == 'nerve' and (norm(s['la']) == la or any(norm(s['en']) == nm or norm(s['en']).endswith(' ' + nm) for nm in names))]
        yield 'nerves', n['id'], ids, VIEW['nerves'].get(n['id'], 'front')
SMALL = {'abducens', 'oculomotorius', 'hypoglossus', 'facialis', 'laryngeus-recurrens', 'carotis-interna'}
only = sys.argv[1] if len(sys.argv) > 1 else ''
todo = [x for x in items() if (x[0] + '-' + x[1]).startswith(only)]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 1100, 'height': 900})
    pg.goto('http://localhost:8765/mumen-anatomy/explore/?render=1'); pg.wait_for_timeout(9000)
    pg.add_style_tag(content='.bx-stage > :not(canvas){display:none!important} .bx-stage{width:600px!important;height:800px!important;max-height:none!important;aspect-ratio:auto!important;min-height:0!important}'); pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('.bx-stage').scrollIntoView()")
    rep = []
    for game, cid, ids, view in todo:
        if not ids: rep.append(f'NO MATCH {game}-{cid}'); continue
        ok = pg.evaluate('([ids, v, r]) => window.__bxR.show(ids, v, r)', [ids, view, 0.055 if cid in SMALL else 0.1]); pg.wait_for_timeout(700)
        if not ok: rep.append(f'EMPTY {game}-{cid}'); continue
        png = pg.locator('#bxCanvas').screenshot()
        im = Image.open(io.BytesIO(png)).convert('RGB').resize((480, 640), Image.LANCZOS)
        im.save(f'{OUT}/{game}-{cid}.webp', 'WEBP', quality=80)
        rep.append(f'{game}-{cid}: {len(ids)} structures, {view}')
    b.close()
print('\n'.join(rep))
