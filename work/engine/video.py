"""Chapter video engine for Mumen Anatomy (skill: anatomy-chapter-video).

  python3 work/engine/video.py voice  <slug> [...]   # Kokoro voice per scene  -> work/<slug>/vo_*.wav, durs.json
  python3 work/engine/video.py render <slug> [...]   # 3D stills (needs :8765 server on test/out) -> work/<slug>/r/
  python3 work/engine/video.py make   <slug> [...]   # frames + labels + subtitles + voice -> videos/<slug>.mp4
  python3 work/engine/video.py still  <slug> <sceneid> <t> [...]   # one test frame -> work/<slug>/st_*.jpg

Spec: work/<slug>/spec.json
{ "title": "...", "view": [x,y,z] (opt), "frame": [names] (opt, what the close 3D shots frame on),
  "scenes": [ {"id": "where", "title": opt, "say": "...", "sub": opt,
               "v": {"t": "3d", "show": [names], "wide": bool, "minR": opt} | {"t": "plate", "plate": "Gray549", "focus": [x,y], "zoom": 1.3} | {"t": "quiz", "q": "..."} | {"t": "card", "text": "..."} | {"t": "end"},
               "labels": [[text, structure-or-null, trigger-word]] } ] }
"""
import json, math, os, re, subprocess, sys, textwrap
import numpy as np

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WORK = f'{REPO}/work'
MODELS = '/home/claude/vid/models'
W, H, FPS = 1280, 720, 30
BG = (0x0f, 0x14, 0x1b); GOLD = (0xe0 / 255, 0xb1 / 255, 0)
KCOL = {'artery': (0.95, 0.3, 0.3), 'vein': (0.4, 0.62, 1.0), 'nerve': (0.98, 0.85, 0.3)}
TITLES = {'where': 'Where is it?', 'feel': 'Find it on yourself', 'layers': 'Layer by layer', 'dissect': 'In the dissection room',
          'clinic': 'Clinical link', 'answer': 'Answer'}
PAD = 0.25

def spec(slug):
    s = json.load(open(f'{WORK}/{slug}/spec.json'))
    ids = [x['id'] for x in s['scenes']]
    if 'quiz' in ids and 'answer' in ids:
        pass
    if not any(x['v']['t'] == 'end' for x in s['scenes']):
        s['scenes'].append({'id': 'end', 'say': s.get('end_say', 'More in the chapter, the flashcards and the quiz, on Mumen Anatomy.'),
                            'sub': 'More in the chapter, the flashcards and the quiz – on Mumen Anatomy.', 'v': {'t': 'end'}})
    return s

# ---------------------------------------------------------------- voice
def voice(slugs):
    import soundfile as sf
    from kokoro_onnx import Kokoro
    k = Kokoro(f'{MODELS}/kokoro-v1.0.onnx', f'{MODELS}/voices-v1.0.bin')
    for slug in slugs:
        S = spec(slug); out = {}
        for sc in S['scenes']:
            a, sr = k.create(sc['say'], voice='am_michael', speed=1.0, lang='en-us')
            nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 240):nz[-1] + 2400]
            sf.write(f'{WORK}/{slug}/vo_{sc["id"]}.wav', a, sr); out[sc['id']] = round(len(a) / sr, 2)
        json.dump(out, open(f'{WORK}/{slug}/durs.json', 'w'))
        tot = sum(out.values()) + PAD * len(out) + 1.7
        print(f'{slug}: voice {tot:.1f} s', '  <-- outside 60–90 s' if not 58 <= tot <= 91 else '')

# ---------------------------------------------------------------- 3D
def index():
    I = json.load(open(f'{REPO}/test/out/explore/data/index.json'))
    S = I['structs']; m = {}
    for i, s in enumerate(S): m.setdefault(s['en'].lower(), []).append(i)
    for g in I['groups'] + I.get('virt', []):
        m.setdefault(g['en'].lower(), list(g['kids']))
        for a in g.get('alt', []) or []: m.setdefault(a.lower(), list(g['kids']))
    return S, m

def ids_of(m, name):
    r = m.get(name.lower())
    if r is None: raise SystemExit(f'3D name not found: {name}')
    return r

def render(slugs):
    from playwright.sync_api import sync_playwright
    S, m = index(); T = json.load(open(f'{REPO}/games/explorer/topics.json'))
    os.makedirs('/home/claude/srv', exist_ok=True)
    if not os.path.exists('/home/claude/srv/mumen-anatomy'): os.symlink(f'{REPO}/test/out', '/home/claude/srv/mumen-anatomy')
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765'], cwd='/home/claude/srv', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    import time; time.sleep(1)
    try:
        _render(slugs, S, m, T, sync_playwright)
    finally:
        srv.kill()

def _render(slugs, S, m, T, sync_playwright):
    if True:
      with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        pg = b.new_page(viewport={'width': 1000, 'height': 900})
        pg.goto('http://localhost:8765/mumen-anatomy/explore/?render=1'); pg.wait_for_timeout(9000)
        pg.add_style_tag(content='.bx-stage > :not(canvas){display:none!important} .bx-stage{width:720px!important;height:720px!important;max-height:none!important;aspect-ratio:auto!important;min-height:0!important}')
        pg.wait_for_timeout(500); pg.evaluate("document.querySelector('.bx-stage').scrollIntoView()")
        pg.evaluate("[...document.querySelectorAll('body *')].filter(e=>/Free trial/.test(e.textContent)&&e.querySelectorAll('*').length<12).forEach(e=>e.style.display='none')")
        for slug in slugs:
            sp = spec(slug); os.makedirs(f'{WORK}/{slug}/r', exist_ok=True)
            view = sp.get('view') or T.get(slug, {}).get('view') or [0, 0.02, 1]
            closes = [n for sc in sp['scenes'] if sc['v']['t'] == '3d' and not sc['v'].get('wide') for n in sc['v']['show']]
            frame = sp.get('frame') or list(dict.fromkeys(closes))
            fids = sorted({i for n in frame for i in ids_of(m, n)})
            ext = {}
            for sc in sp['scenes']:
                v = sc['v']
                if v['t'] != '3d': continue
                ids = sorted({i for n in v['show'] for i in ids_of(m, n)})
                pg.evaluate('f => window.__frame = f', sorted({i for n in v['frame'] for i in ids_of(m, n)}) if v.get('frame') else fids)
                minR = v.get('minR', 0.6 if v.get('wide') else 0.08)
                ok = pg.evaluate('([ids,v,r,p,o]) => window.__bxR.show(ids, v, r, p, o)', [ids, v.get('view', view), minR, v.get('pad', 1.25), v.get('oneSide', sp.get('oneSide', True))])
                pg.wait_for_timeout(900)
                if not ok: print(f'  ! {slug}/{sc["id"]}: nothing to show')
                pg.locator('#bxCanvas').screenshot(path=f'{WORK}/{slug}/r/{sc["id"]}.png')
                e = {}
                for lab in sc.get('labels', []):
                    if lab[1]: e[lab[1]] = pg.evaluate('i => window.__bxR.ext(i)', ids_of(m, lab[1]))
                    if lab[1] and not e[lab[1]]: print(f'  ! {slug}/{sc["id"]}: label target not visible: {lab[1]}')
                ext[sc['id']] = e
            json.dump(ext, open(f'{WORK}/{slug}/r/ext.json', 'w'))
            print(f'{slug}: rendered')
        b.close()

# ---------------------------------------------------------------- frames
def make(slug, stills=None):
    import cv2, cairo
    sp = spec(slug); D = json.load(open(f'{WORK}/{slug}/durs.json'))
    S, m = index() if any(sc['v']['t'] == '3d' or sc.get('labels') for sc in sp['scenes']) else ([], {})
    ext = json.load(open(f'{WORK}/{slug}/r/ext.json')) if os.path.exists(f'{WORK}/{slug}/r/ext.json') else {}
    PX, PW = 20, 720
    load = lambda p: cv2.cvtColor(cv2.imread(p, cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB)
    LOGO = cv2.cvtColor(cv2.imread(f'{REPO}/assets/logo-180.png', cv2.IMREAD_UNCHANGED), cv2.COLOR_BGRA2RGBA)
    logo_s = cv2.resize(LOGO, (44, 44), interpolation=cv2.INTER_AREA); logo_b = cv2.resize(LOGO, (120, 120), interpolation=cv2.INTER_AREA)

    def kb(img, z0, z1, cx, cy, dur):
        h, w = img.shape[:2]
        canvas = np.zeros((PW, PW, 3), np.uint8); canvas[:] = BG
        ox, oy = (PW - w) // 2, (PW - h) // 2; canvas[oy:oy + h, ox:ox + w] = img
        ccx, ccy = cx + ox, cy + oy
        def f(t):
            u = min(1, max(0, t / dur)); u = u * u * (3 - 2 * u); z = z0 + (z1 - z0) * u
            k = (z - z0) / (z1 - z0) if z1 != z0 else 0
            fx = ccx + (PW / 2 - ccx) * k; fy = ccy + (PW / 2 - ccy) * k
            M = np.float32([[z, 0, fx - z * ccx], [0, z, fy - z * ccy]])
            out = cv2.warpAffine(canvas, M, (PW, PW), flags=cv2.INTER_LINEAR, borderValue=BG)
            return out, (lambda x, y: (PX + z * (x + ox) + M[0, 2], z * (y + oy) + M[1, 2]))
        return f

    def font(cr, fam='Source Sans 3', size=24, bold=False):
        cr.select_font_face(fam, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL); cr.set_font_size(size)
    def rr(cr, x, y, w, h, r):
        cr.new_sub_path(); cr.arc(x + w - r, y + r, r, -math.pi / 2, 0); cr.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
        cr.arc(x + r, y + h - r, r, math.pi / 2, math.pi); cr.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); cr.close_path()
    def pill(cr, x, y, text, a, col):
        size = 22
        while True:
            font(cr, size=size, bold=True); e = cr.text_extents(text)
            if e.x_advance <= 430 or size <= 15: break
            size -= 1
        w, h = e.x_advance + 24, size + 14
        cr.new_path(); cr.set_source_rgba(0.06, 0.08, 0.11, 0.88 * a); rr(cr, x, y - h / 2, w, h, h / 2); cr.fill_preserve()
        cr.set_source_rgba(*col, a); cr.set_line_width(1.6); cr.stroke()
        cr.set_source_rgba(1, 1, 1, a); cr.move_to(x + 12, y + size * 0.35); cr.show_text(text)
    def dot(cr, x, y, a, col, r=5.5):
        cr.new_path(); cr.set_source_rgba(*col, a); cr.arc(x, y, r, 0, 2 * math.pi); cr.fill()
        cr.new_path(); cr.set_source_rgba(1, 1, 1, a); cr.set_line_width(2); cr.arc(x, y, r, 0, 2 * math.pi); cr.stroke()
    def subtitle(cr, txt):
        font(cr, size=30, bold=True); lines = txt.split('\n'); y0 = H - 30 - 40 * (len(lines) - 1)
        for i, ln in enumerate(lines):
            e = cr.text_extents(ln); x = (W - e.x_advance) / 2; y = y0 + i * 40
            cr.new_path(); cr.move_to(x, y); cr.text_path(ln); cr.set_source_rgba(0, 0, 0, 0.85); cr.set_line_width(6); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
            cr.move_to(x, y); cr.set_source_rgba(1, 1, 1, 1); cr.show_text(ln)
    def centre(cr, txt, y, fam, size, col, bold=False, a=1):
        font(cr, fam, size, bold); e = cr.text_extents(txt); cr.set_source_rgba(*col, a); cr.move_to((W - e.x_advance) / 2, y); cr.show_text(txt)
    def wrap_draw(cr, txt, x, y, size, col, width, a=1, bold=True, lh=1.3):
        font(cr, size=size, bold=bold); words = txt.split(); line = ''; n = 0
        for wd in words + ['']:
            t2 = (line + ' ' + wd).strip()
            if wd and cr.text_extents(t2).x_advance <= width: line = t2; continue
            cr.set_source_rgba(*col, a); cr.move_to(x, y + n * size * lh); cr.show_text(line); n += 1; line = wd
        return y + n * size * lh

    def chunks(text, dur):
        lines = textwrap.wrap(text, 42); blocks = ['\n'.join(lines[i:i + 2]) for i in range(0, len(lines), 2)]
        n = sum(len(b) for b in blocks); out = []; t = 0
        for b_ in blocks:
            d = dur * len(b_) / n; out.append((t, t + d, b_)); t += d
        return out

    def ttime(sc, word):
        s = sc['say'].lower(); i = s.find(word.lower()) if word else -1
        if i < 0:
            w2 = re.sub(r'[^a-z ]', ' ', (word or '').lower()).split()
            i = s.find(w2[0]) if w2 else -1
        return D[sc['id']] * max(i, 0) / len(s) if i >= 0 else 0.3

    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); buf = np.ndarray((H, W, 4), np.uint8, surf.get_data())
    ff = None
    if stills is None:
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                               '-c:v', 'libx264', '-preset', 'veryfast', '-crf', str(sp.get('crf', 28)), '-pix_fmt', 'yuv420p', f'{WORK}/{slug}/silent.mp4'], stdin=subprocess.PIPE)
    timeline = []; T0 = 0
    for sc in sp['scenes']:
        v = sc['v']; sid = sc['id']
        dur = D[sid] + PAD + (1.7 if v['t'] == 'quiz' else 0) + (0.8 if sid == 'answer' else 0)
        timeline.append((sid, T0, dur))
        if stills is not None and sid not in stills: T0 += dur; continue
        # visual
        vis = None; s_ = 1
        if v['t'] == '3d':
            img = cv2.resize(load(f'{WORK}/{slug}/r/{sid}.png'), (PW, PW), interpolation=cv2.INTER_AREA)
            vis = kb(img, 1.0, 1.75, 360, 360, min(5.0, D[sid])) if v.get('wide') else kb(img, 1.0, 1.06, 360, 360, D[sid] + 1)
        elif v['t'] == 'plate':
            im = load(f'{REPO}/{v["img"]}' if v.get('img') else f'{REPO}/games/plates-src/{v["plate"]}.src.jpg'); s_ = min(PW / im.shape[1], PW / im.shape[0])
            im = cv2.resize(im, (round(im.shape[1] * s_), round(im.shape[0] * s_)), interpolation=cv2.INTER_AREA if s_ < 1 else cv2.INTER_CUBIC)
            fx, fy = v.get('focus', [im.shape[1] / 2 / s_, im.shape[0] / 2 / s_])
            vis = kb(im, 1.0, v.get('zoom', 1.15), fx * s_, fy * s_, D[sid] + 0.5)
        elif v['t'] == 'fig':
            im = load(f'{REPO}/{v["img"]}'); BW, BH = 1220, 460
            fs_ = min(BW / im.shape[1], BH / im.shape[0]); im = cv2.resize(im, (round(im.shape[1] * fs_), round(im.shape[0] * fs_)), interpolation=cv2.INTER_AREA)
            figimg = im
        # labels in time order, stacked on the right
        labs = []
        for lab in sc.get('labels', []):
            text, target = lab[0], lab[1] if len(lab) > 1 else None
            t0 = ttime(sc, lab[2] if len(lab) > 2 else text)
            kind = None
            if target:
                ids = ids_of(m, target); kind = S[ids[0]]['kind']
            labs.append([t0, text, target, KCOL.get(kind, GOLD), lab[3] if len(lab) > 3 else None])
        labs.sort(key=lambda x: x[0])
        top = 175 if len(labs) <= 6 else 160; step = 58 if len(labs) <= 7 else 52
        subs = chunks(sc.get('sub', sc['say']), D[sid])
        times = stills[sid] if stills is not None else [i / FPS for i in range(round(dur * FPS))]
        title = sc.get('title', TITLES.get(sid, ''))
        for t in times:
            frame = np.zeros((H, W, 3), np.uint8); frame[:] = BG
            mp = None
            if vis:
                panel, mp = vis(t); frame[:, PX:PX + PW] = panel
            buf[:, :, 0] = frame[:, :, 2]; buf[:, :, 1] = frame[:, :, 1]; buf[:, :, 2] = frame[:, :, 0]; surf.mark_dirty()
            cr = cairo.Context(surf)
            if vis and not v.get('img'):
                g = cairo.LinearGradient(PX + PW - 120, 0, PX + PW, 0); g.add_color_stop_rgba(0, *[c / 255 for c in BG], 0); g.add_color_stop_rgba(1, *[c / 255 for c in BG], 1)
                cr.set_source(g); cr.rectangle(PX + PW - 120, 0, 120, H); cr.fill()
            if v['t'] == 'fig':
                z = 1 + 0.04 * min(1, t / max(1, D[sid])); fh, fw = figimg.shape[:2]
                im2 = cv2.resize(figimg, (round(fw * z), round(fh * z)), interpolation=cv2.INTER_LINEAR) if z > 1.001 else figimg
                hh, ww = im2.shape[:2]; cy0 = 118 + (470 - min(hh, 490)) // 2; cx0 = (W - ww) // 2
                crop = im2[:min(hh, 490), :min(ww, W - 20)]
                # draw through numpy: paint into cairo surface
                surf.flush(); arr = buf
                y1, x1 = cy0, max(10, cx0); h_, w_ = crop.shape[:2]
                arr[y1:y1 + h_, x1:x1 + w_, 0] = crop[:, :, 2]; arr[y1:y1 + h_, x1:x1 + w_, 1] = crop[:, :, 1]; arr[y1:y1 + h_, x1:x1 + w_, 2] = crop[:, :, 0]
                surf.mark_dirty(); cr = cairo.Context(surf)
                if title:
                    font(cr, 'Instrument Serif', 46); e = cr.text_extents(title); cr.set_source_rgba(*GOLD, 1); cr.move_to((W - e.x_advance) / 2, 88); cr.show_text(title)
            if v['t'] == 'title':
                a1 = min(1, t / 0.4)
                centre(cr, v.get('kicker', '').upper(), 230, 'Source Sans 3', 24, GOLD, True, a=a1)
                font(cr, 'Instrument Serif', 66); words = v['text'].split(); lines = []; ln = ''
                for wd in words:
                    t2 = (ln + ' ' + wd).strip()
                    if cr.text_extents(t2).x_advance > 1050 and ln: lines.append(ln); ln = wd
                    else: ln = t2
                lines.append(ln)
                for i_, l_ in enumerate(lines): centre(cr, l_, 320 + i_ * 76, 'Instrument Serif', 66, (1, 1, 1), a=a1)
                yl = 320 + len(lines) * 76 - 20
                cr.new_path(); cr.set_source_rgba(*GOLD, a1); cr.rectangle(W / 2 - 60, yl, 120 * min(1, t / 0.8), 3); cr.fill()
                if v.get('foot'): centre(cr, v['foot'], yl + 50, 'Source Sans 3', 24, (0.75, 0.75, 0.75), a=min(1, max(0, (t - 0.5) / 0.5)))
            if v['t'] == 'list':
                font(cr, 'Instrument Serif', 54); cr.set_source_rgba(*GOLD, 1); cr.move_to(110, 120); cr.show_text(title or 'Must know')
                y = 190
                for k_, (it, trig) in enumerate(v['items']):
                    t0 = ttime(sc, trig); a = max(0.0, min(1.0, (t - t0) / 0.35))
                    if a <= 0: break
                    cr.new_path(); cr.set_source_rgba(*GOLD, a); cr.arc(124, y - 10, 7, 0, 2 * math.pi); cr.fill()
                    y = wrap_draw(cr, it, 150, y, v.get('size', 33), (1, 1, 1), 1020, a=a, bold=False, lh=1.25) + 18
            if v['t'] in ('3d', 'plate') and title:
                ts = 46
                while True:
                    font(cr, 'Instrument Serif', ts)
                    if cr.text_extents(title).x_advance <= 405 or ts <= 26: break
                    ts -= 2
                cr.set_source_rgba(*GOLD, 1); cr.move_to(800, 95); cr.show_text(title)
            if v['t'] == 'quiz':
                font(cr, 'Instrument Serif', 58); cr.set_source_rgba(*GOLD, 1); cr.move_to(140, 220); cr.show_text('Quick check')
                y = wrap_draw(cr, v['q'], 140, 310, 40, (1, 1, 1), 1000)
                if t > D[sid]:
                    u = min(1, (t - D[sid]) / 1.7)
                    cr.new_path(); cr.set_source_rgba(1, 1, 1, 0.15); rr(cr, 140, y + 10, 600, 10, 5); cr.fill()
                    cr.set_source_rgba(*GOLD, 1); rr(cr, 140, y + 10, 600 * (1 - u) + 10, 10, 5); cr.fill()
                    font(cr, size=26); cr.set_source_rgba(1, 1, 1, 0.8); cr.move_to(140, y + 60); cr.show_text('Think…')
            if v['t'] == 'card':
                font(cr, 'Instrument Serif', 58); cr.set_source_rgba(*GOLD, 1); cr.move_to(140, 220); cr.show_text(title or 'Answer')
                wrap_draw(cr, v['text'], 140, 320, 44, (1, 1, 1), 1000, a=min(1, t / 0.3))
            if v['t'] == 'end':
                centre(cr, 'Mumen Anatomy', 380, 'Instrument Serif', 64, (1, 1, 1))
                centre(cr, 'More in the chapter, the flashcards and the quiz', 440, 'Source Sans 3', 28, (0.85, 0.85, 0.85), a=min(1, t / 0.5))
                centre(cr, 'mumen313.github.io/mumen-anatomy', 500, 'Source Sans 3', 26, GOLD, True, a=min(1, max(0, (t - 0.6) / 0.5)))
            for k, (t0, text, target, col, anc) in enumerate(labs):
                a = max(0.0, min(1.0, (t - t0) / 0.35))
                if a <= 0: continue
                ly = top + k * step
                pt = None
                if target and mp and v['t'] == '3d':
                    e = ext.get(sid, {}).get(target)
                    if e:
                        key = {'top': 'miny', 'bottom': 'maxy', 'left': 'minx', 'right': 'maxx'}.get(anc if isinstance(anc, str) else '', 'c')
                        x, y = e[key]
                        if isinstance(anc, list): x, y = x + anc[0], y + anc[1]
                        pt = mp(min(max(x, 15), 705), min(max(y, 15), 705))
                elif anc and v['t'] == 'plate' and mp:
                    pt = mp(anc[0] * s_, anc[1] * s_)
                if pt:
                    cr.new_path(); cr.set_source_rgba(*col, 0.95 * a); cr.set_line_width(2)
                    cr.move_to(*pt); cr.line_to(760, ly); cr.line_to(800, ly); cr.stroke(); dot(cr, *pt, a, col)
                pill(cr, 800, ly, text, a, col)
            for a_, b_, txt in subs:
                if a_ <= t < b_: subtitle(cr, txt)
            surf.flush()
            out = np.ascontiguousarray(buf[:, :, [2, 1, 0]])
            if v['t'] != 'end':
                al = logo_s[:, :, 3:4] / 255.0; out[18:62, W - 64:W - 20] = (logo_s[:, :, :3] * al + out[18:62, W - 64:W - 20] * (1 - al)).astype(np.uint8)
            else:
                al = logo_b[:, :, 3:4] / 255.0; out[200:320, 580:700] = (logo_b[:, :, :3] * al + out[200:320, 580:700] * (1 - al)).astype(np.uint8)
            if stills is not None: cv2.imwrite(f'{WORK}/{slug}/st_{sid}_{t:.1f}.jpg', cv2.cvtColor(out, cv2.COLOR_RGB2BGR))
            else: ff.stdin.write(out.tobytes())
        T0 += dur
    if ff is None: return
    ff.stdin.close(); ff.wait()
    import soundfile as sf
    sr = 24000; mix = np.zeros(int(T0 * sr) + sr)
    for sid, t0, d in timeline:
        a, _ = sf.read(f'{WORK}/{slug}/vo_{sid}.wav'); i = int((t0 + 0.08) * sr); mix[i:i + len(a)] += a
    sf.write(f'{WORK}/{slug}/voice.wav', mix[:int(T0 * sr)], sr)
    out = f'{REPO}/videos/{slug}.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{WORK}/{slug}/silent.mp4', '-i', f'{WORK}/{slug}/voice.wav', '-af', 'loudnorm=I=-16:TP=-1.5',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out], check=True)
    cap = f'{REPO}/videos/{slug}.txt'
    plates = sorted({sc['v'].get('plate', '') for sc in sp['scenes'] if sc['v']['t'] == 'plate' and sc['v'].get('plate')})
    if sp.get('caption'): open(cap, 'w').write(sp['caption'] + '\n')
    else: open(cap, 'w').write(f"Short video: where the {sp['title'][0].lower() + sp['title'][1:]} {'are' if sp.get('plural') else 'is'}, how to find {'them' if sp.get('plural') else 'it'} on yourself and what you meet in the dissection room. "
                         + ("Figures: Gray's Anatomy (1918), public domain. " if plates else '') + "3D: Mumen Anatomy Body Explorer.\n")
    # check stills
    os.makedirs(f'{WORK}/{slug}/chk', exist_ok=True)
    ts = [max(0.5, T0 * k / 9) for k in range(1, 9)]
    ims = []
    for k, t in enumerate(ts):
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{t:.2f}', '-i', out, '-frames:v', '1', '-vf', 'scale=640:360', f'{WORK}/{slug}/chk/{k}.jpg'])
        ims.append(cv2.imread(f'{WORK}/{slug}/chk/{k}.jpg'))
    cv2.imwrite(f'{WORK}/{slug}/chk.jpg', np.vstack([np.hstack(ims[i:i + 2]) for i in range(0, 8, 2)]))
    print(f'{slug}: {T0:.1f} s, {os.path.getsize(out) / 1e6:.2f} MB')

if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == 'voice': voice(args)
    elif cmd == 'render': render(args)
    elif cmd == 'make':
        for s in args: make(s)
    elif cmd == 'still':
        slug = args[0]; d = {}
        for i in range(1, len(args), 2): d.setdefault(args[i], []).append(float(args[i + 1]))
        make(slug, d)
