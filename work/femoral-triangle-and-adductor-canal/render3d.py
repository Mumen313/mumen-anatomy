import json, sys
from playwright.sync_api import sync_playwright
IX = {s['en'].lower(): i for i, s in enumerate(json.load(open('/home/claude/mumen-anatomy/test/out/explore/data/index.json'))['structs'])}
id_ = lambda n: IX[n.lower()]
BONE = ["Hip bone", "Femur", "Inguinal ligament"]
WALL = BONE + ["Sartorius muscle", "Adductor longus", "Iliacus muscle", "Psoas major", "Pectineus muscle"]
NAV = WALL + ["Femoral nerve", "Femoral artery", "Femoral vein", "Great saphenous vein", "Deep femoral artery", "Saphenous nerve", "Superomedial superficial inguinal nodes"]
FRAME = ['Inguinal ligament', 'Pectineus muscle', 'Adductor longus', 'Femoral artery']
VIEW = [-0.25, 0.05, 1]
SHOTS = {'wide': (NAV, 0.6), 'bone': (BONE, 0.13), 'wall': (WALL, 0.13), 'nav': (NAV, 0.13)}
EXT = ["Inguinal ligament", "Sartorius muscle", "Adductor longus", "Pectineus muscle", "Psoas major", "Iliacus muscle", "Femoral nerve", "Femoral artery", "Femoral vein", "Great saphenous vein", "Saphenous nerve", "Superomedial superficial inguinal nodes", "Femur", "Hip bone"]
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 1000, 'height': 900})
    pg.goto('http://localhost:8765/mumen-anatomy/explore/?render=1'); pg.wait_for_timeout(9000)
    pg.add_style_tag(content='.bx-stage > :not(canvas){display:none!important} .bx-stage{width:720px!important;height:720px!important;max-height:none!important;aspect-ratio:auto!important;min-height:0!important}'); pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('.bx-stage').scrollIntoView()")
    pg.evaluate("[...document.querySelectorAll('body *')].filter(e=>/Free trial/.test(e.textContent)&&e.querySelectorAll('*').length<12).forEach(e=>e.style.display='none')")
    for k, (names, r) in SHOTS.items():
        pg.evaluate('f => window.__frame = f', [id_(n) for n in FRAME]); ok = pg.evaluate('([ids,v,r]) => window.__bxR.show(ids, v, r, k=="bone" ? 1.05 : 1.3)'.replace('k=="bone" ? 1.05 : 1.3', '1.05' if k=='bone' else '1.3'), [[id_(n) for n in names], VIEW, r]); pg.wait_for_timeout(900)
        pg.locator('#bxCanvas').screenshot(path=f'r/{k}.png')
        out[k] = {n: pg.evaluate('i => window.__bxR.ext(i)', id_(n)) for n in EXT if n in names}
        print(k, ok)
    b.close()
json.dump(out, open('r/ext.json', 'w'), indent=0)
