import json, os
from playwright.sync_api import sync_playwright
L = json.load(open('work/emb/list.json')); os.makedirs('work/emb/png', exist_ok=True)
R = os.getcwd()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 3200, 'height': 900})
    for k in L:
        pg.goto(f'file://{R}/work/emb/html/{k}.html'); pg.wait_for_load_state('load'); pg.wait_for_timeout(80)
        pg.locator('#c').screenshot(path=f'work/emb/png/{k}.jpg', type='jpeg', quality=90)
    b.close()
print('ok', len(L))
