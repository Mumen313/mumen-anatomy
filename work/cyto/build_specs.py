"""Builds work/cyto-<slug>/spec.json from the compact scripts in scripts_*.py."""
import json, os, sys, importlib, glob
R = '/home/claude/mumen-anatomy'
F = json.load(open(f'{R}/work/cyto/figs.json'))
import subprocess
NO = json.loads(subprocess.run(['node', '-e', "import('./cytology/index.mjs').then(m=>console.log(JSON.stringify(Object.fromEntries(m.CHAPTERS.map(c=>[c.slug,c.no])))))"], cwd=R, capture_output=True, text=True).stdout)
sys.path.insert(0, f'{R}/work/cyto')
def build(slug, title, part, scenes):
    out = []
    for i, s in enumerate(scenes):
        k = s[0]
        if k == 'intro':
            out.append({'id': 'intro', 'say': s[1], 'v': {'t': 'title', 'kicker': 'Cytology · ' + part, 'text': title, 'foot': f'Chapter {NO.get(slug, "")} of 25'}})
        elif k == 'fig':
            _, fid, t, say = s[:4]
            out.append({'id': f's{i}', 'title': t, 'say': say, 'v': {'t': 'fig', 'img': f'work/cyto/png/fig-{fid}.jpg'}})
        elif k == 'sch':
            _, sid, t, say, labs = s[:5]; f = F['sch:' + sid]
            L = [[lab, None, trig, [f['pad'] + f['pins'][pi - 1][0] * f['scale'], f['pad'] + f['pins'][pi - 1][1] * f['scale']]] for pi, lab, trig in labs]
            out.append({'id': f's{i}', 'title': t, 'say': say, 'v': {'t': 'plate', 'img': f'work/cyto/png/sch-{sid}.jpg', 'zoom': 1.06}, 'labels': L})
        elif k == 'list':
            _, t, say, items = s[:4]
            out.append({'id': f's{i}', 'title': t, 'say': say, 'v': {'t': 'list', 'items': items}})
        elif k == 'quiz':
            out.append({'id': 'quiz', 'say': 'Quick check. ' + s[1], 'v': {'t': 'quiz', 'q': s[1]}})
            out.append({'id': 'answer', 'say': s[2], 'v': {'t': 'card', 'text': s[3] if len(s) > 3 else s[2]}})
        if (k == 'sch' and len(s) > 5) or (k in ('fig', 'list') and len(s) > 4):
            out[-1]['sub'] = s[-1]
    sp = {'title': title, 'scenes': out,
          'caption': f'Short video: {title} – the chapter explained step by step. Figures: own schemes, Mumen Anatomy.'}
    d = f'{R}/work/cyto-{slug}'; os.makedirs(d, exist_ok=True)
    json.dump(sp, open(f'{d}/spec.json', 'w'), indent=1, ensure_ascii=False)
    return 'cyto-' + slug
if __name__ == '__main__':
    mods = sys.argv[1:]
    slugs = []
    for m in mods:
        M = importlib.import_module(m)
        for slug, (title, part, scenes) in M.S.items(): slugs.append(build(slug, title, part, scenes))
    print(' '.join(slugs))
