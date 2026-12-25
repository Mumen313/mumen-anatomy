import json, math, subprocess, textwrap
import numpy as np, cv2, cairo

W, H, FPS = 1280, 720, 30
BG = (0x0f, 0x14, 0x1b); GOLD = (0xe0 / 255, 0xb1 / 255, 0)
PLATES = '/home/claude/mumen-anatomy/games/plates-src/'
S = {s['id']: s for s in json.load(open('scenes.json'))}
D = json.load(open('durs.json'))
PAD = 0.2
EXTRA = {'quiz': 1.7, 'answer': 1.0}

def tname(sid, word, frac=0.0):
    s = S[sid]['say']; i = s.find(word); assert i >= 0, (sid, word)
    return D[sid] * (i + frac * len(word)) / len(s)

def load(p):
    im = cv2.imread(p, cv2.IMREAD_COLOR); return cv2.cvtColor(im, cv2.COLOR_BGR2RGB)

def fit(im, w, h):
    s = min(w / im.shape[1], h / im.shape[0]); return cv2.resize(im, (round(im.shape[1] * s), round(im.shape[0] * s)), interpolation=cv2.INTER_AREA), s

LOGO = cv2.cvtColor(cv2.imread('/home/claude/mumen-anatomy/assets/logo-180.png', cv2.IMREAD_UNCHANGED), cv2.COLOR_BGRA2RGBA)
logo_s = cv2.resize(LOGO, (44, 44), interpolation=cv2.INTER_AREA)

# ---------- visuals: each returns (image uint8 HxWx3 of the panel, transform(x,y)->screen) per t ----------
PX, PY, PW, PH = 20, 0, 720, 720   # visual panel

def still(img, z0=1.0, z1=1.0, cx=None, cy=None, dur=1.0):
    """Ken-Burns on an image already fitted to the panel; returns f(t) -> (panel, map)"""
    h, w = img.shape[:2]; cx = w / 2 if cx is None else cx; cy = h / 2 if cy is None else cy
    canvas = np.zeros((PH, PW, 3), np.uint8); canvas[:] = BG
    ox, oy = (PW - w) // 2, (PH - h) // 2
    canvas[oy:oy + h, ox:ox + w] = img
    def f(t):
        u = min(1, max(0, t / dur)); u = u * u * (3 - 2 * u)
        z = z0 + (z1 - z0) * u
        # zoom around (cx,cy) in image coords, moving it toward panel centre as we zoom
        ccx, ccy = cx + ox, cy + oy
        tx = ccx + (PW / 2 - ccx) * (z - 1) / max(z1 - 1, 1e-6) * 0 if False else None
        k = (z - z0) / (z1 - z0) if z1 != z0 else 0
        fx = ccx + (PW / 2 - ccx) * k; fy = ccy + (PH / 2 - ccy) * k   # where the focus point lands
        M = np.float32([[z, 0, fx - z * ccx], [0, z, fy - z * ccy]])
        out = cv2.warpAffine(canvas, M, (PW, PH), flags=cv2.INTER_LINEAR, borderValue=BG)
        mp = lambda x, y: (PX + M[0, 0] * (x + ox) + M[0, 2], PY + M[1, 1] * (y + oy) + M[1, 2])
        return out, mp
    return f

R = 'r/'
def render_img(name):
    im = load(R + name + '.png'); return cv2.resize(im, (720, 720), interpolation=cv2.INTER_AREA)

# ---------- drawing helpers ----------
def font(cr, fam='Source Sans 3', size=24, bold=False):
    cr.select_font_face(fam, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL); cr.set_font_size(size)

def pill(cr, x, y, text, a=1.0, size=23, col=(1, 1, 1), border=GOLD):
    font(cr, size=size, bold=True); e = cr.text_extents(text)
    w, h = e.x_advance + 24, size + 14
    cr.set_source_rgba(0.06, 0.08, 0.11, 0.88 * a); rr(cr, x, y - h / 2, w, h, h / 2); cr.fill_preserve()
    cr.set_source_rgba(*border, a); cr.set_line_width(1.6); cr.stroke()
    cr.set_source_rgba(*col, a); cr.move_to(x + 12, y + size * 0.35); cr.show_text(text)
    return w

def rr(cr, x, y, w, h, r):
    cr.new_sub_path(); cr.arc(x + w - r, y + r, r, -math.pi / 2, 0); cr.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    cr.arc(x + r, y + h - r, r, math.pi / 2, math.pi); cr.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); cr.close_path()

def dot(cr, x, y, a=1, col=GOLD, r=7, ring=0.0):
    cr.new_path()
    cr.set_source_rgba(*col, a); cr.arc(x, y, r, 0, 2 * math.pi); cr.fill()
    cr.set_source_rgba(1, 1, 1, a); cr.set_line_width(2); cr.arc(x, y, r, 0, 2 * math.pi); cr.stroke()
    if ring > 0:
        cr.set_source_rgba(*col, a * (1 - ring)); cr.set_line_width(3); cr.arc(x, y, r + 26 * ring, 0, 2 * math.pi); cr.stroke()

def label(cr, ax, ay, ly, text, a, col=GOLD, lx=800):
    """leader line from anchor (ax,ay) to a pill at the right panel (lx,ly)"""
    cr.set_source_rgba(*col, 0.95 * a); cr.set_line_width(2)
    cr.move_to(ax, ay); cr.line_to(lx - 40, ly); cr.line_to(lx, ly); cr.stroke()
    dot(cr, ax, ay, a, col, 5.5)
    pill(cr, lx, ly, text, a, border=col)

def fade(t, t0, d=0.35):
    return max(0.0, min(1.0, (t - t0) / d))

# ---------- scenes ----------
def sc_where(t, cr, dur):
    a = fade(t, 1.0, 0.6); x, y = MP(358, 330)
    cr.set_source_rgba(*GOLD, 0.25 * a); cr.arc(x, y, 34 + 6 * math.sin(t * 4), 0, 2 * math.pi); cr.fill()
    label(cr, x, y, 330, 'Femoral triangle', fade(t, 2.0))
    label(cr, *MP(345, 228), 270, 'Groin', fade(t, tname('where', 'groin')))

def sc_feel(t, cr, dur):
    A, P = MP(232, 226), MP(485, 484)
    tA, tP, tL, tF = tname('feel', 'anterior'), tname('feel', 'pubic'), tname('feel', 'inguinal'), tname('feel', 'femoral pulse')
    a = fade(t, tL, 0.9)
    if a > 0:
        cr.set_source_rgba(*GOLD, 0.95); cr.set_line_width(5); cr.set_line_cap(cairo.LINE_CAP_ROUND)
        cr.move_to(*A); cr.line_to(A[0] + (P[0] - A[0]) * a, A[1] + (P[1] - A[1]) * a); cr.stroke()
    label(cr, *A, 200, 'Anterior superior iliac spine', fade(t, tA))
    label(cr, *P, 470, 'Pubic tubercle', fade(t, tP))
    if t > tL: pill(cr, 800, 335, 'Inguinal ligament = top', fade(t, tL))
    if t > tF:
        F = ((A[0] + P[0]) / 2 - 8, (A[1] + P[1]) / 2 + 16)
        dot(cr, *F, fade(t, tF), (0.9, 0.15, 0.15), 8, ring=((t - tF) * 1.2) % 1)
        label(cr, *F, 400, 'Femoral pulse (mid-point)', fade(t, tF), col=(0.95, 0.3, 0.3))

TRI = [(295, 108), (432, 248), (352, 405)]
def tri(cr, a, fill=0.18):
    pts = [MP(*p) for p in TRI]
    cr.move_to(*pts[0]); [cr.line_to(*p) for p in pts[1:]]; cr.close_path()
    cr.set_source_rgba(*GOLD, fill * a); cr.fill_preserve(); cr.set_source_rgba(*GOLD, 0.9 * a); cr.set_line_width(2.5); cr.set_dash([8, 6]); cr.stroke(); cr.set_dash([])

def sc_walls(t, cr, dur):
    tri(cr, fade(t, 0.2, 0.8))
    label(cr, *MP(328, 330), 230, 'Sartorius – lateral border', fade(t, tname('walls', 'Sartorius')))
    label(cr, *MP(413, 300), 300, 'Adductor longus – medial border', fade(t, tname('walls', 'Adductor')))
    label(cr, *MP(325, 160), 370, 'Floor: iliopsoas', fade(t, tname('walls', 'floor')))
    label(cr, *MP(424, 247), 440, 'Floor: pectineus', fade(t, tname('walls', 'pectineus')))

def sc_navel(t, cr, dur):
    tri(cr, 1 - fade(t, 0.5, 1.0), 0.1)
    label(cr, *MP(357, 212), 180, 'N  Femoral nerve', fade(t, tname('navel', 'nerve')), col=(0.98, 0.85, 0.3))
    label(cr, *MP(371, 262), 240, 'A  Femoral artery', fade(t, tname('navel', 'artery')), col=(0.95, 0.3, 0.3))
    label(cr, *MP(400, 262), 300, 'V  Femoral vein', fade(t, tname('navel', 'vein,')), col=(0.35, 0.6, 1.0))
    label(cr, *MP(431, 246), 360, 'E  Femoral canal', fade(t, tname('navel', 'canal')))
    label(cr, *MP(432, 255), 420, 'L  Lymph nodes', fade(t, tname('navel', 'lymph')))
    tN = tname('navel', 'NAVEL')
    if t > tN and t < tname('navel', 'At the tip'):
        a = fade(t, tN)
        font(cr, 'Instrument Serif', 72); cr.set_source_rgba(*GOLD, a); cr.move_to(1010, 140); cr.show_text('NAVEL')
    tT = tname('navel', 'At the tip')
    if t > tT:
        a = fade(t, tT, 0.6); x0, y0 = MP(368, 400); x1, y1 = MP(372, 585)
        cr.set_source_rgba(*GOLD, a); cr.set_line_width(4); cr.move_to(x0, y0); cr.line_to(x1, y1); cr.stroke()
        cr.move_to(x1, y1 + 14); cr.line_to(x1 - 10, y1 - 4); cr.line_to(x1 + 10, y1 - 4); cr.close_path(); cr.fill()
        label(cr, x1, y1 - 60, 500, 'Adductor canal (under sartorius)', a)
        label(cr, *MP(388, 640), 560, 'Saphenous nerve', fade(t, tname('navel', 'saphenous')), col=(0.98, 0.85, 0.3))

def sc_dissect(t, cr, dur):
    L = [('great saphenous vein', (214, 335), 'Great saphenous vein  (1st, in the fat)', 200, (0.35, 0.6, 1.0)),
         ('saphenous opening', (272, 196), 'Saphenous opening in fascia lata', 260, GOLD),
         ('femoral sheath', (300, 215), 'Femoral sheath: artery + vein', 320, GOLD),
         ('not the nerve', (342, 182), 'Femoral nerve – outside the sheath', 380, (0.98, 0.85, 0.3)),
         ('artery has', (318, 250), 'Artery: thick wall', 440, (0.95, 0.3, 0.3)),
         ('vein is', (284, 255), 'Vein: wider, thinner, medial', 500, (0.35, 0.6, 1.0))]
    for key, (x, y), txt, ly, col in L:
        label(cr, *MP(x, y), ly, txt, fade(t, tname('dissect', key)), col=col)

def sc_clinic(t, cr, dur):
    x, y = MP(332, 192); a = fade(t, 0.3)
    cr.new_path(); cr.set_source_rgba(0.95, 0.2, 0.2, a); cr.set_line_width(4); cr.arc(x, y, 20 + 3 * math.sin(t * 6), 0, 2 * math.pi); cr.stroke()
    label(cr, x, y, 260, 'Femoral ring – narrow', fade(t, tname('clinic', 'femoral ring')), col=(0.95, 0.3, 0.3))
    label(cr, *MP(395, 182), 330, 'Lacunar ligament', fade(t, tname('clinic', 'femoral ring') + 0.6))
    pill(cr, 800, 420, 'Femoral hernia: below + lateral', fade(t, 0.5), col=(1, 0.75, 0.75), border=(0.95, 0.3, 0.3))
    pill(cr, 800, 470, 'to the pubic tubercle', fade(t, 0.5), col=(1, 0.75, 0.75), border=(0.95, 0.3, 0.3))
    pill(cr, 800, 540, 'Risk: strangulation', fade(t, tname('clinic', 'strangulate')), col=(1, 0.75, 0.75), border=(0.95, 0.3, 0.3))

def sc_quiz(t, cr, dur):
    font(cr, 'Instrument Serif', 58); cr.set_source_rgba(*GOLD, 1); cr.move_to(140, 230); cr.show_text('Quick check')
    font(cr, size=40, bold=True); cr.set_source_rgba(1, 1, 1, fade(t, 0.2))
    for i, ln in enumerate(['Which structure in the femoral triangle', 'lies OUTSIDE the femoral sheath?']):
        cr.move_to(140, 320 + i * 54); cr.show_text(ln)
    q = D['quiz']
    if t > q:
        u = min(1, (t - q) / EXTRA['quiz'])
        cr.set_source_rgba(1, 1, 1, 0.15); rr(cr, 140, 450, 600, 10, 5); cr.fill()
        cr.set_source_rgba(*GOLD, 1); rr(cr, 140, 450, 600 * (1 - u) + 10, 10, 5); cr.fill()
        font(cr, size=26); cr.set_source_rgba(1, 1, 1, 0.8); cr.move_to(140, 500); cr.show_text('Think…')

def sc_answer(t, cr, dur):
    x, y = MP(241, 160)
    cr.set_source_rgba(*GOLD, 1); cr.set_line_width(4); cr.arc(x, y, 22 + 3 * math.sin(t * 6), 0, 2 * math.pi); cr.stroke()
    label(cr, x, y, 260, 'Femoral nerve ✓', 1, col=GOLD)
    label(cr, *MP(318, 186), 330, 'Inside the sheath: artery, vein, canal', fade(t, 0.5), col=(0.8, 0.8, 0.8))

def sc_end(t, cr, dur):
    font(cr, 'Instrument Serif', 64); cr.set_source_rgba(1, 1, 1, 1)
    txt = 'Mumen Anatomy'; e = cr.text_extents(txt); cr.move_to((W - e.x_advance) / 2, 380); cr.show_text(txt)
    font(cr, size=28); cr.set_source_rgba(0.85, 0.85, 0.85, fade(t, 0.3))
    txt = 'More in the chapter, the flashcards and the quiz'; e = cr.text_extents(txt); cr.move_to((W - e.x_advance) / 2, 440); cr.show_text(txt)
    font(cr, size=26, bold=True); cr.set_source_rgba(*GOLD, fade(t, 0.8))
    txt = 'mumen313.github.io/mumen-anatomy'; e = cr.text_extents(txt); cr.move_to((W - e.x_advance) / 2, 500); cr.show_text(txt)

g549, s549 = fit(load(PLATES + 'Gray549.src.jpg'), 720, 720)
g546, s546 = fit(load(PLATES + 'Gray546.src.jpg'), 720, 720)
def plate_map(f, s):   # plate coords -> scaled coords
    def g(t):
        out, mp = f(t); return out, (lambda x, y: mp(x * s, y * s))
    return g

blank = lambda t: (None, lambda x, y: (x, y))
SCENES = [
    ('where', 'Where is it?', still(render_img('wide'), 1.0, 1.9, 358, 330, 5.0), sc_where),
    ('feel', 'Find it on yourself', still(render_img('bone'), 1.0, 1.08, dur=18), sc_feel),
    ('walls', 'Borders and floor', still(render_img('wall')), sc_walls),
    ('navel', "What's inside", still(render_img('nav')), sc_navel),
    ('dissect', 'In the dissection room', plate_map(still(g549, 1.0, 1.35, 290 * s549, 250 * s549, 14), s549), sc_dissect),
    ('clinic', 'Clinical link', plate_map(still(g546, 1.0, 1.25, 320 * s546, 190 * s546, 6), s546), sc_clinic),
    ('quiz', None, blank, sc_quiz),
    ('answer', 'Answer', plate_map(still(g546, 1.25, 1.25, 320 * s546, 190 * s546, 1), s546), sc_answer),
    ('end', None, blank, sc_end),
]
# the zoomed answer view must equal the end of the clinic zoom -> same focus mapping (k=1 at z=z1)
def ans_fix():
    f = still(g546, 1.0, 1.25, 320 * s546, 190 * s546, 0.001)
    return plate_map(f, s546)
SCENES[7] = ('answer', 'Answer', ans_fix(), sc_answer)

def chunks(text, dur):
    words = text.split(); lines = textwrap.wrap(text, 42)
    blocks = [' \n'.join(lines[i:i + 2]) for i in range(0, len(lines), 2)]
    n = sum(len(b) for b in blocks); out = []; t = 0
    for b in blocks:
        d = dur * len(b) / n; out.append((t, t + d, b.replace(' \n', '\n'))); t += d
    return out

def subtitle(cr, txt):
    font(cr, size=30, bold=True); lines = txt.split('\n')
    y0 = H - 30 - 40 * (len(lines) - 1)
    for i, ln in enumerate(lines):
        e = cr.text_extents(ln); x = (W - e.x_advance) / 2; y = y0 + i * 40
        cr.move_to(x, y); cr.text_path(ln); cr.set_source_rgba(0, 0, 0, 0.85); cr.set_line_width(6); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
        cr.move_to(x, y); cr.set_source_rgba(1, 1, 1, 1); cr.show_text(ln)

import sys
only = sys.argv[1] if len(sys.argv) > 1 else None
stills = [float(x) for x in sys.argv[2:]] if len(sys.argv) > 2 else None
ff = None
if not only:
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', 'silent.mp4'], stdin=subprocess.PIPE)
timeline = []; T0 = 0
surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
buf = np.ndarray((H, W, 4), np.uint8, surf.get_data())
for sid, title, vis, draw in SCENES:
    dur = D[sid] + PAD + EXTRA.get(sid, 0)
    timeline.append((sid, T0, dur)); subs = chunks(S[sid]['sub'], D[sid])
    if only and sid != only: T0 += dur; continue
    times = stills if only else [i / FPS for i in range(round(dur * FPS))]
    for t in times:
        frame = np.zeros((H, W, 3), np.uint8); frame[:] = BG
        panel, mp = vis(t)
        globals()['MP'] = mp
        if panel is not None: frame[PY:PY + PH, PX:PX + PW] = panel
        # soft right edge of the panel
        buf[:, :, 0] = frame[:, :, 2]; buf[:, :, 1] = frame[:, :, 1]; buf[:, :, 2] = frame[:, :, 0]
        surf.mark_dirty()
        cr = cairo.Context(surf)
        if panel is not None:
            g = cairo.LinearGradient(PX + PW - 120, 0, PX + PW, 0); g.add_color_stop_rgba(0, *[c / 255 for c in BG], 0); g.add_color_stop_rgba(1, *[c / 255 for c in BG], 1)
            cr.set_source(g); cr.rectangle(PX + PW - 120, 0, 120, H); cr.fill()
        if title:
            font(cr, 'Instrument Serif', 46); cr.set_source_rgba(*GOLD, 1); cr.move_to(800, 95); cr.show_text(title)
        cr.new_path(); draw(t, cr, dur)
        for a, b, txt in subs:
            if a <= t < b: subtitle(cr, txt)
        surf.flush()
        out = np.ascontiguousarray(buf[:, :, [2, 1, 0]])
        if sid != 'end':   # logo top-left of the right panel corner
            lx, ly = W - 64, 18; al = logo_s[:, :, 3:4] / 255.0
            out[ly:ly + 44, lx:lx + 44] = (logo_s[:, :, :3] * al + out[ly:ly + 44, lx:lx + 44] * (1 - al)).astype(np.uint8)
        else:
            big = cv2.resize(LOGO, (120, 120), interpolation=cv2.INTER_AREA); al = big[:, :, 3:4] / 255.0
            out[200:320, 580:700] = (big[:, :, :3] * al + out[200:320, 580:700] * (1 - al)).astype(np.uint8)
        if only:
            cv2.imwrite(f'st_{sid}_{t:.1f}.jpg', cv2.cvtColor(out, cv2.COLOR_RGB2BGR))
        else:
            ff.stdin.write(out.tobytes())
    T0 += dur
if ff: ff.stdin.close(); ff.wait()
json.dump(timeline, open('timeline.json', 'w')); print('total', round(T0, 2))
