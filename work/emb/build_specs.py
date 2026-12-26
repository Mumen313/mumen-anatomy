"""Builds work/emb-<slug>/spec.json from the scripts in work/emb/scripts_*.py."""
import json, os, sys, re, importlib, subprocess
R = '/home/claude/mumen-anatomy'
CH = json.loads(subprocess.run(['node', '-e', "import('./embryology/chapters.mjs').then(m=>console.log(JSON.stringify(Object.fromEntries(m.CHAPTERS.map(c=>[c.slug,{no:c.no,title:c.title,part:c.part,steps:c.steps.map(s=>s[1])}])))))"], cwd=R, capture_output=True, text=True).stdout)
CR = json.load(open(f'{R}/work/emb/credits.json'))
sys.path.insert(0, f'{R}/work/emb')
SPEAK = [(r'\bhCG\b', 'H C G'), (r'\bFSH\b', 'F S H'), (r'\bLH\b', 'L H'), (r'\bBMP ?4\b', 'B M P four'), (r'\bBMP\b', 'B M P'), (r'\bFGF ?8\b', 'F G F eight'),
         (r'\bZP3\b', 'Z P three'), (r'\bIVF\b', 'I V F'), (r'\bICSI\b', 'I C S I'), (r'\bDNA\b', 'D N A'), (r'\bIgG\b', 'I G G'), (r'\bCRL\b', 'C R L'),
         (r'\bPITX2\b', 'pitx two'), (r'\bSHH\b', 'sonic hedgehog'), (r'\bHOX\b', 'hox'), (r'\bAFP\b', 'A F P'), (r'\bFAS\b', 'F A S'), (r'\bE-cadherin\b', 'E cadherin'),
         (r'(\d)\s?mm\b', r'\1 millimetres'), (r'(\d)\s?ml\b', r'\1 millilitres'), (r'(\d)\s?%', r'\1 percent'), (r'(\d)–(\d)', r'\1 to \2'), (r'≈ ?', 'about '), (r'→', ' to '), (r'·', ','),
         (r'\bRh\b', 'R H'), (r'\bXXY\b', 'X X Y'), (r'45,X', '45 X')]
def speak(t):
    for a, b in SPEAK: t = re.sub(a, b, t)
    return re.sub(r'\s+', ' ', t).strip()
def build(slug, scenes):
    c = CH[slug]; out = []
    def add(d, say):
        d['say'] = speak(say)
        if d['say'] != say: d['sub'] = say
        out.append(d)
    for i, s in enumerate(scenes):
        k = s[0]
        if k == 'intro':
            add({'id': 'intro', 'v': {'t': 'title', 'kicker': 'Embryology · ' + c['part'], 'text': c['title'], 'foot': f'Chapter {c["no"]} of 19'}}, s[1])
        elif k == 'step':
            v = {'t': 'plate', 'img': f'work/emb/png/{slug}-s{s[1]}.jpg', 'zoom': 1.0} if len(s) > 4 and s[4] == 'plate' else {'t': 'fig', 'img': f'work/emb/png/{slug}-s{s[1]}.jpg'}
            add({'id': f's{i}', 'title': s[3] if len(s) > 3 else c['steps'][s[1]].replace('→', 'to'), 'v': v}, s[2])
        elif k == 'sc':
            add({'id': f's{i}', 'title': s[2], 'v': {'t': 'fig', 'img': f'work/emb/png/sc-{s[1]}.jpg'}}, s[3])
        elif k == 'list':
            add({'id': f's{i}', 'title': s[1], 'v': {'t': 'list', 'items': [[a, speak(b)] for a, b in s[3]]}}, s[2])
        elif k == 'quiz':
            add({'id': 'quiz', 'v': {'t': 'quiz', 'q': s[1]}}, 'Quick check. ' + s[1])
            add({'id': 'answer', 'v': {'t': 'card', 'text': s[3] if len(s) > 3 else s[2]}}, s[2])
    cr = '; '.join(CR.get(slug, []))
    sp = {'title': c['title'], 'scenes': out, 'caption': f'Short video: {c["title"]} – the chapter explained step by step with real pictures and simple schemes. '
          + (f'Real pictures: {cr}, Wikimedia Commons. ' if cr else '') + 'Schemes: Mumen Anatomy.'}
    d = f'{R}/work/emb-{slug}'; os.makedirs(d, exist_ok=True)
    json.dump(sp, open(f'{d}/spec.json', 'w'), indent=1, ensure_ascii=False)
    return 'emb-' + slug
if __name__ == '__main__':
    print(' '.join(build(slug, sc) for m in sys.argv[1:] for slug, sc in importlib.import_module(m).S.items()))
