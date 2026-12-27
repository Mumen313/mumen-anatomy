"""Helpers to write the physiology lecture-video specs (work/physio-l<N>/spec.json)."""
import json, os
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PNG = 'work/phys/png/'

def title(n, name, coll, say):
    return {'id': 'intro', 'say': say, 'v': {'t': 'title', 'kicker': f'Physiology · Lecture {n}', 'text': name, 'foot': f'Colloquium {coll} · the whole lecture in one story'}}

def card(i, t, text, say):
    return {'id': i, 'title': t, 'say': say, 'v': {'t': 'card', 'text': text}}

def fig(i, t, img, say):
    return {'id': i, 'title': t, 'say': say, 'v': {'t': 'fig', 'img': PNG + img + '.png'}}

def lst(i, t, items, say, size=33):
    return {'id': i, 'title': t, 'say': say, 'v': {'t': 'list', 'items': items, 'size': size}}

def quiz(q, say):
    return {'id': 'quiz', 'title': 'Quick check', 'say': say, 'v': {'t': 'quiz', 'q': q}}

def answer(text, say):
    return {'id': 'answer', 'title': 'Answer', 'say': say, 'v': {'t': 'card', 'text': text}}

def write(n, name, scenes):
    slug = f'physio-l{n}'; d = f'{REPO}/work/{slug}'; os.makedirs(d, exist_ok=True)
    for s in scenes:  # every list trigger must be spoken, or the item would pop up at the start
        for it in s['v'].get('items', []):
            if it[1].lower() not in s['say'].lower(): print('  MISSING TRIGGER', slug, s['id'], it[1])
    for s in scenes:  # the first point is on screen from the start, so a list scene is never empty
        if s['v'].get('items'): s['v']['items'][0][1] = ''
    sp = {'title': name, 'crf': 30,
          'caption': f'The whole lecture "{name}" in one short story: every chapter in order, with diagrams and a quick check at the end. Diagrams: Mumen Anatomy.',
          'end_say': 'Now open the chapters, mark them as read, and train the cards in Physio Anki, on Mumen Anatomy.',
          'scenes': scenes}
    json.dump(sp, open(f'{d}/spec.json', 'w'), indent=1, ensure_ascii=False)
    words = sum(len(s['say'].split()) for s in scenes)
    print(f'{slug}: {len(scenes)} scenes, {words} words ≈ {words / 2.55 / 60:.1f} min')
