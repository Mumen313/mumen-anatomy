import json, os
from playwright.sync_api import sync_playwright
F = json.load(open('work/cyto/figs.json'))
os.makedirs('work/cyto/png', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page()
    for k, v in F.items():
        t, i = k.split(':'); svg = open(f'work/cyto/svg/{t}-{i}.svg').read()
        sc = 1440 / max(v['w'], v['h'])
        w, h = round(v['w'] * sc), round(v['h'] * sc)
        pg.set_viewport_size({'width': w + 40, 'height': h + 40})
        pg.set_content(f'<html><body style="margin:0;background:#fff;padding:20px">{svg.replace("<svg ", f"<svg width=\"{w}\" height=\"{h}\" ", 1)}</body></html>')
        pg.screenshot(path=f'work/cyto/png/{t}-{i}.jpg', type='jpeg', quality=92)
        v['scale'] = sc; v['pad'] = 20
    b.close()
json.dump(F, open('work/cyto/figs.json', 'w'))
print('ok', len(F))
