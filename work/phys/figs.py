"""Own diagrams for the physiology lecture videos (dark video background, gold/white).
python3 work/phys/figs.py  -> work/phys/png/*.png  (not committed; re-create before re-making videos)"""
import os, numpy as np, matplotlib, glob
from matplotlib import font_manager as _fm
[_fm.fontManager.addfont(f) for f in glob.glob('/root/.fonts/ss3/*.ttf') + glob.glob('/root/.fonts/*.ttf')]
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Circle

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'png'); os.makedirs(OUT, exist_ok=True)
BG = '#0f141b'; GOLD = '#e0b100'; WH = '#f2f2f2'; MU = '#9aa4ae'; RED = '#ff6b6b'; BLUE = '#6aa0ff'; GREEN = '#5fd38d'; PURP = '#c792ea'; PANEL = '#18212c'
plt.rcParams.update({'font.family': 'SS3', 'font.size': 15, 'text.color': WH, 'axes.labelcolor': WH, 'xtick.color': MU, 'ytick.color': MU,
                     'axes.edgecolor': MU, 'axes.facecolor': BG, 'figure.facecolor': BG, 'savefig.facecolor': BG, 'axes.spines.top': False, 'axes.spines.right': False})
W, H = 12.2, 4.6  # inches at 100 dpi -> 1220 x 460 (the engine's figure box)

def save(fig, name):
    fig.savefig(f'{OUT}/{name}.png', dpi=100); plt.close(fig)

def canvas():
    fig = plt.figure(figsize=(W, H)); ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 122); ax.set_ylim(0, 46); ax.axis('off'); return fig, ax

def box(ax, x, y, w, h, text, col=GOLD, fs=17, fill=PANEL, bold=True, tc=WH):
    ax.add_patch(FancyBboxPatch((x - w / 2, y - h / 2), w, h, boxstyle='round,pad=0.25,rounding_size=1.4', fc=fill, ec=col, lw=2.2))
    ax.text(x, y, text, ha='center', va='center', fontsize=fs, fontweight='bold' if bold else 'normal', color=tc, linespacing=1.15)

def arrow(ax, x0, y0, x1, y1, col=GOLD, lw=2.4, rad=0, text=None, fs=13, tc=MU):
    ax.annotate('', (x1, y1), (x0, y0), arrowprops=dict(arrowstyle='-|>,head_width=0.45,head_length=0.8', color=col, lw=lw, shrinkA=0, shrinkB=0, connectionstyle=f'arc3,rad={rad}'))
    if text: ax.text((x0 + x1) / 2, (y0 + y1) / 2 + 2.2, text, ha='center', fontsize=fs, color=tc)

def chain(name, steps, loop=None, cols=None, sub=None, fs=19):
    """Horizontal chain of boxes. steps: list of 'text' (\\n allowed). loop: label of a feedback arrow from the last back to the first."""
    fig, ax = canvas(); n = len(steps); gap = 3.2; bw = (116 - gap * (n - 1)) / n; y = 28 if loop else 25
    fs = min(fs, (bw - 2) * 10 / (max(len(l) for s_ in steps for l in s_.split('\n')) * 0.5 * 1.39))
    xs = [3 + bw / 2 + i * (bw + gap) for i in range(n)]
    for i, (x, s) in enumerate(zip(xs, steps)):
        box(ax, x, y, bw, 15, s, col=(cols[i] if cols else GOLD), fs=fs)
        if sub and sub[i]: ax.text(x, y - 11.5, sub[i], ha='center', va='top', fontsize=16, color=MU, linespacing=1.15)
        if i < n - 1: arrow(ax, x + bw / 2 + 0.3, y, xs[i + 1] - bw / 2 - 0.3, y)
    if loop:
        ax.annotate('', (xs[0], y - 8), (xs[-1], y - 8), arrowprops=dict(arrowstyle='-|>,head_width=0.45,head_length=0.8', color=RED, lw=2.4, connectionstyle='bar,fraction=-0.08'))
        ax.text(61, 3.2, loop, ha='center', fontsize=15, color=RED, fontweight='bold')
    save(fig, name)

def cycle(name, steps, centre='', cols=None, fs=15):
    fig, ax = canvas(); n = len(steps); cx, cy, rx, ry = 61, 23, 40, 15
    pts = [(cx + rx * np.cos(np.pi / 2 - 2 * np.pi * i / n), cy + ry * np.sin(np.pi / 2 - 2 * np.pi * i / n)) for i in range(n)]
    for i, ((x, y), s) in enumerate(zip(pts, steps)):
        box(ax, x, y, 27, 9.5, s, col=(cols[i] if cols else GOLD), fs=fs)
        x2, y2 = pts[(i + 1) % n]; dx, dy = x2 - x, y2 - y; L = (dx * dx + dy * dy) ** .5
        arrow(ax, x + dx / L * 12, y + dy / L * 5.5, x2 - dx / L * 12, y2 - dy / L * 5.5, rad=-0.18)
    if centre: ax.text(cx, cy, centre, ha='center', va='center', fontsize=20, color=GOLD, fontfamily='Instrument Serif')
    save(fig, name)

def compare(name, heads, rows, colw=None, fs=19, hcols=(GOLD, BLUE)):
    """Table: heads = ['', 'A', 'B'] ; rows = [[label, a, b], ...]"""
    fig, ax = canvas(); nc = len(heads); colw = colw or ([22] + [(116 - 22) / (nc - 1)] * (nc - 1)); xs = np.cumsum([3] + colw[:-1])
    fs = 19 if fs >= 15 else 17
    for j in range(nc): fs = min(fs, (colw[j] - 2) * 10 / (max(len(l) for r in rows + [heads] for l in r[j].split('\n')) * 0.5 * 1.39))
    rh = min(7.2 if not any('\n' in c for r in rows for c in r) else 9.5, 40 / (len(rows) + 1)); y = 43
    for j, h in enumerate(heads):
        if h: ax.add_patch(FancyBboxPatch((xs[j] + .6, y - rh + .7), colw[j] - 1.2, rh - 1.4, boxstyle='round,pad=0,rounding_size=1', fc=PANEL, ec=(hcols[(j - 1) % len(hcols)] if j else MU), lw=2)); ax.text(xs[j] + colw[j] / 2, y - rh / 2, h, ha='center', va='center', fontsize=fs + 2, fontweight='bold', color=(hcols[(j - 1) % len(hcols)] if j else MU))
    for i, r in enumerate(rows):
        yy = y - rh * (i + 1.5)
        ax.plot([3, 119], [y - rh * (i + 1), y - rh * (i + 1)], color='#26313d', lw=1)
        for j, c in enumerate(r): ax.text(xs[j] + (1.5 if j == 0 else colw[j] / 2), yy, c, ha='left' if j == 0 else 'center', va='center', fontsize=fs, color=MU if j == 0 else WH, fontweight='bold' if j == 0 else 'normal')
    save(fig, name)

def axes(xl='', yl='', pos=(0.07, 0.15, 0.9, 0.8)):
    fig = plt.figure(figsize=(W, H)); ax = fig.add_axes(pos); ax.set_xlabel(xl, fontsize=15); ax.set_ylabel(yl, fontsize=15); return fig, ax

def sm(x, pts, k=20):
    xs, ys = zip(*pts); y = np.interp(x, xs, ys)
    if k <= 1: return y
    g = np.exp(-0.5 * (np.arange(-2 * k, 2 * k + 1) / (k / 2)) ** 2); g /= g.sum(); yp = np.pad(y, 2 * k, mode='edge')
    return np.convolve(yp, g, mode='same')[2 * k:-2 * k]

def lab(ax, x, y, t, col=WH, fs=14, **kw): ax.text(x, y, t, color=col, fontsize=fs, **kw)

# ------------------------------------------------------------------ specific curves
def nerve_ap():
    fig, ax = axes('time (ms)', 'membrane potential (mV)')
    t = np.linspace(0, 6, 900)
    v = sm(t, [(0, -70), (0.8, -70), (1.0, -55), (1.25, 35), (1.45, 30), (2.0, -60), (2.4, -82), (3.6, -74), (6, -70)], 12)
    ax.axhspan(-58, -52, color=GOLD, alpha=0.12); ax.axhline(-70, color=MU, ls=':', lw=1)
    ax.plot(t, v, color=GOLD, lw=3.2); ax.set_ylim(-95, 55); ax.set_xlim(0, 6)
    lab(ax, 4.4, -53, 'threshold ≈ −55', MU); lab(ax, 4.4, -68, 'rest ≈ −70', MU)
    lab(ax, 1.45, 38, 'overshoot +35…40', WH); lab(ax, 0.05, 5, 'Na⁺ channels open\nNa⁺ rushes IN', GREEN, 15, fontweight='bold')
    lab(ax, 1.85, 5, 'Na⁺ inactivate\nK⁺ goes OUT', RED, 15, fontweight='bold'); lab(ax, 2.5, -92, 'after-hyperpolarization', BLUE)
    save(fig, 'ap_nerve')

def kinetics():
    fig, ax = axes('concentration difference', 'rate of transport')
    c = np.linspace(0, 10, 200); ax.plot(c, 0.55 * c, color=BLUE, lw=3); ax.plot(c, 5 * c / (c + 1.6), color=GOLD, lw=3.2)
    ax.axhline(5, color=GOLD, ls='--', lw=1.2); lab(ax, 0.3, 5.25, 'Vmax – all carriers busy', GOLD)
    lab(ax, 4.4, 1.6, 'simple diffusion', BLUE, 16, fontweight='bold'); lab(ax, 1.3, 4.25, 'carrier (GLUT) saturates', GOLD, 16, fontweight='bold')
    ax.set_xticks([]); ax.set_yticks([]); ax.set_ylim(0, 6.2); save(fig, 'kinetics')

def summation():
    fig = plt.figure(figsize=(W, H)); t = np.linspace(0, 10, 900)
    for k, (title, ts) in enumerate([('one EPSP – too small', [1.5]), ('temporal: one input, fast', [1, 1.4, 1.8, 2.2, 2.6]), ('spatial: many inputs together', [1.5, 1.52, 1.54])]):
        ax = fig.add_axes([0.04 + k * 0.33, 0.14, 0.28, 0.72]); v = np.full_like(t, -70.0)
        for s in ts: v += 14 * np.where(t > s, np.exp(-(t - s) / 1.4) * (1 - np.exp(-(t - s) / 0.25)), 0)
        fire = v.max() >= -55
        ax.axhline(-55, color=GOLD, ls='--', lw=1.2)
        if fire:
            i = np.argmax(v >= -55); ax.plot(t[:i + 1], v[:i + 1], color=BLUE, lw=3); ax.plot([t[i], t[i] + .08, t[i] + .3], [-55, 30, -72], color=GOLD, lw=3)
            tt = t[t >= t[i] + .3]; ax.plot(tt, -70 - 2 * np.exp(-(tt - tt[0]) / .8), color=BLUE, lw=3); lab(ax, t[i] + .5, 15, 'AP!', GOLD, 18, fontweight='bold')
        else: ax.plot(t, v, color=BLUE, lw=3)
        ax.set_ylim(-75, 40); lab(ax, 6.2, -52, 'threshold', GOLD, 12); ax.set_xticks([]); ax.set_yticks([]); ax.set_title(title, color=WH, fontsize=16)
    save(fig, 'summation')

def twitch_tetanus():
    fig = plt.figure(figsize=(W, H)); t = np.linspace(0, 1, 800)
    tw = lambda s: np.where(t > s, ((t - s) / .05) * np.exp(1 - (t - s) / .05), 0)
    for k, (title, f) in enumerate([('single twitch', [0.1]), ('incomplete tetanus', list(np.arange(0.1, 0.8, 0.07))), ('complete tetanus', list(np.arange(0.1, 0.8, 0.022)))]):
        ax = fig.add_axes([0.04 + k * 0.33, 0.14, 0.28, 0.72]); y = sum(tw(s) for s in f)
        y = 3.2 * (1 - np.exp(-y / 2.2)) if len(f) > 1 else y
        ax.plot(t, y, color=GOLD, lw=3); [ax.plot([s, s], [-0.5, -0.2], color=BLUE, lw=2) for s in f]
        ax.set_ylim(-0.6, 3.6); ax.set_xticks([]); ax.set_yticks([]); ax.set_title(title, color=WH, fontsize=16)
    fig.text(0.5, 0.04, 'blue ticks = action potentials · higher frequency → twitches add up', ha='center', color=MU, fontsize=14); save(fig, 'tetanus')

def cardiac_aps():
    fig = plt.figure(figsize=(W, H)); t = np.linspace(0, 1, 900)
    ax = fig.add_axes([0.05, 0.15, 0.42, 0.72])
    v = sm(t, [(0, -90), (.1, -90), (.11, 25), (.14, 8), (.2, 2), (.36, -5), (.46, -85), (.5, -90), (1, -90)], 6)
    ax.plot(t, v, color=GOLD, lw=3); ax.set_title('ventricular cell', fontsize=17, color=WH); ax.set_xticks([]); ax.set_ylim(-100, 40)
    for x, y, s, c in [(.125, -45, '0  Na⁺ in', GREEN), (.2, 14, '2  plateau: Ca²⁺ in = K⁺ out', GOLD), (.43, -40, '3  K⁺ out', RED), (.6, -84, '4  rest −90 mV', MU)]: lab(ax, x, y, s, c, 14, fontweight='bold')
    ax2 = fig.add_axes([0.54, 0.15, 0.42, 0.72])
    v2 = []
    for x in t:
        p = x % 0.5; v2.append(-60 + 20 * p / 0.32 if p < 0.32 else (-40 + 50 * min(1, (p - .32) / .04) if p < .36 else 10 - 70 * min(1, (p - .36) / .12)))
    ax2.plot(t, sm(t, list(zip(t, v2)), 3), color=GOLD, lw=3); ax2.axhline(-40, color=MU, ls='--', lw=1); ax2.set_title('SA-node pacemaker cell', fontsize=17, color=WH); ax2.set_xticks([]); ax2.set_ylim(-75, 25)
    lab(ax2, .02, -72, 'slow rise: funny current (Na⁺) + T-type Ca²⁺', GREEN, 13, fontweight='bold'); lab(ax2, .33, 14, 'L-type Ca²⁺', GOLD, 13, fontweight='bold')
    save(fig, 'ap_cardiac')

def ecg():
    fig, ax = axes('', '', pos=(0.03, 0.08, 0.94, 0.84)); t = np.linspace(0, 1, 1200)
    g = lambda c, w, a: a * np.exp(-((t - c) / w) ** 2)
    v = g(.16, .025, .15) + g(.33, .006, -.12) + g(.35, .008, 1.1) + g(.37, .007, -.25) + g(.6, .045, .3)
    ax.plot(t, v, color=GOLD, lw=3.2); ax.axis('off'); ax.set_ylim(-.5, 1.3)
    for x, y, s in [(.16, .25, 'P'), (.33, -.3, 'Q'), (.35, 1.17, 'R'), (.375, -.38, 'S'), (.6, .4, 'T')]: lab(ax, x - .008, y, s, WH, 20, fontweight='bold')
    for x0, x1, y, s, c, tx in [(.13, .32, -.15, 'PR 0.12–0.20 s (AV delay)', BLUE, .02), (.32, .39, -.45, 'QRS < 0.10 s', GREEN, .41), (.32, .66, .75, 'QT = whole ventricular AP', MU, .42)]:
        ax.annotate('', (x1, y), (x0, y), arrowprops=dict(arrowstyle='<->', color=c, lw=1.8)); lab(ax, tx, y + (.04 if c != GREEN else -.03), s, c, 14)
    lab(ax, .7, .95, 'P = atria depolarize\nQRS = ventricles depolarize\nT = ventricles repolarize', WH, 16)
    save(fig, 'ecg')

def wiggers():
    fig = plt.figure(figsize=(W, H)); t = np.linspace(0, .8, 900)
    a, b, c, d = .05, .1, .35, .43
    lv = sm(t, [(0, 6), (a, 10), (b, 82), (.2, 120), (.3, 105), (c, 95), (.39, 30), (d, 4), (.6, 4), (.76, 9), (.8, 6)], 10)
    ao = sm(t, [(0, 84), (b, 80), (.2, 120), (.3, 108), (c, 98), (.36, 92), (.37, 96), (.5, 90), (.8, 81)], 8)
    la = sm(t, [(0, 7), (.03, 10), (a, 8), (b, 6), (c, 15), (d, 16), (.5, 9), (.76, 11), (.8, 7)], 10)
    ax = fig.add_axes([0.06, 0.12, 0.6, 0.8])
    for x0, x1, k, cl in [(a, b, '1', '#3a1f1f'), (b, c, '2', '#3a3215'), (c, d, '3', '#17263a'), (d, .8, '4', '#16301f')]:
        ax.axvspan(x0, x1, color=cl, lw=0); ax.text((x0 + x1) / 2, 128, k, ha='center', fontsize=17, fontweight='bold', color=GOLD)
    ax.plot(t, ao, color=RED, lw=2.6, label='aorta'); ax.plot(t, lv, color=GOLD, lw=3, label='left ventricle'); ax.plot(t, la, color=BLUE, lw=2.4, label='left atrium')
    ax.set_ylim(0, 138); ax.set_xticks([]); ax.set_ylabel('mmHg'); ax.legend(loc='center left', bbox_to_anchor=(0.62, 0.32), frameon=False, fontsize=13, labelcolor=WH)
    lab(ax, a - .01, 20, 'S1', WH, 16, fontweight='bold'); lab(ax, c + .005, 102, 'S2', WH, 16, fontweight='bold')
    fig.text(0.69, 0.78, '1  isovolumetric contraction', color=WH, fontsize=15); fig.text(0.69, 0.66, '2  ejection (≈ 70 ml)', color=WH, fontsize=15)
    fig.text(0.69, 0.54, '3  isovolumetric relaxation', color=WH, fontsize=15); fig.text(0.69, 0.42, '4  filling', color=WH, fontsize=15)
    fig.text(0.69, 0.22, 'valves open and close\nonly by pressure differences', color=GOLD, fontsize=16, fontweight='bold')
    save(fig, 'wiggers')

def pvloop(name='pvloop', variants=False):
    fig, ax = axes('left ventricular volume (ml)', 'pressure (mmHg)', pos=(0.08, 0.15, 0.55 if not variants else 0.88, 0.8))
    def loop(edv, esv, po, pp, col, lw=3, ls='-'):
        n = 60; fx = np.linspace(esv, edv, n); fy = 4 + 6 * ((fx - esv) / (edv - esv)) ** 2; u = np.linspace(0, 1, n)
        ey = po + np.sin(np.pi * u) * (pp - po) * 1.1 + u * (pp * .82 - po)
        xs = np.r_[fx, [edv] * n, edv - (edv - esv) * u, [esv] * n]; ys = np.r_[fy, np.linspace(fy[-1], po, n), ey, np.linspace(ey[-1], 4, n)]
        ax.plot(xs, ys, color=col, lw=lw, ls=ls); return xs, ys
    if not variants:
        xs, ys = loop(120, 50, 80, 120, GOLD); ax.fill(xs, ys, color=GOLD, alpha=.12)
        for x, y, s in [(43, 0, 'A'), (123, 6, 'B'), (123, 80, 'C'), (42, 100, 'D')]: lab(ax, x, y, s, WH, 17, fontweight='bold')
        ax.annotate('', (50, 150), (120, 150), arrowprops=dict(arrowstyle='<->', color=WH, lw=1.6)); lab(ax, 62, 154, 'width = stroke volume', WH)
        lab(ax, 66, 50, 'area = stroke work', GOLD, 15)
        fig.text(0.67, 0.75, 'A→B  filling', fontsize=16); fig.text(0.67, 0.63, 'B→C  isovolumetric contraction', fontsize=16)
        fig.text(0.67, 0.51, 'C→D  ejection', fontsize=16); fig.text(0.67, 0.39, 'D→A  isovolumetric relaxation', fontsize=16)
        fig.text(0.67, 0.2, 'pressure work costs\nthe heart more O₂', fontsize=16, color=GOLD, fontweight='bold')
    else:
        loop(120, 50, 80, 120, MU, 2, '--'); loop(150, 55, 80, 125, BLUE); loop(120, 75, 110, 150, RED); loop(120, 30, 80, 135, GREEN)
        lab(ax, 152, 40, '↑ preload: wider, SV ↑', BLUE, 15, fontweight='bold'); lab(ax, 82, 162, '↑ afterload: ESV ↑, SV ↓', RED, 15, fontweight='bold'); lab(ax, 2, 120, '↑ contractility:\nESV ↓, SV ↑', GREEN, 15, fontweight='bold')
    ax.set_xlim(0, 185); ax.set_ylim(-5, 175); save(fig, name)

def starling_curve():
    fig, ax = axes('end-diastolic volume (preload)', 'stroke volume'); x = np.linspace(0, 260, 300)
    for k, m, c, s in [(60, 160, GREEN, '+ sympathetic (more contractility)'), (70, 110, GOLD, 'normal heart'), (90, 60, RED, 'failing heart')]:
        ax.plot(x, m * (1 - np.exp(-x / k)), color=c, lw=3.2); lab(ax, 262, m * (1 - np.exp(-260 / k)) - 4, s, c, 15, fontweight='bold')
    ax.set_xlim(0, 380); ax.set_xticks([]); ax.set_yticks([]); lab(ax, 95, 12, 'more blood in → stronger beat → more blood out', WH, 16)
    save(fig, 'starling')

def capillary():
    fig, ax = axes('along the capillary  (arterial end → venous end)', 'pressure (mmHg)'); x = np.linspace(0, 1, 100)
    ax.plot(x, 35 - 18 * x, color=RED, lw=3.2); ax.plot(x, 25 + 0 * x, color=BLUE, lw=3.2)
    ax.fill_between(x, 35 - 18 * x, 25, where=35 - 18 * x > 25, color=RED, alpha=.2); ax.fill_between(x, 35 - 18 * x, 25, where=35 - 18 * x < 25, color=BLUE, alpha=.2)
    lab(ax, .02, 36, 'capillary blood pressure 35 → 17 (pushes OUT)', RED, 15, fontweight='bold'); lab(ax, .55, 26, 'plasma oncotic pressure ≈ 25 (pulls IN)', BLUE, 15, fontweight='bold')
    lab(ax, .1, 28.5, 'filtration ≈ +10', WH, 17); lab(ax, .76, 20.2, 'reabsorption ≈ −8', WH, 17)
    lab(ax, .3, 12.5, '20 L out · 17 L back · 3 L/day go to the lymph', GOLD, 16, fontweight='bold')
    ax.set_ylim(10, 40); ax.set_xticks([]); save(fig, 'capillary')

def autoregulation():
    fig, ax = axes('perfusion pressure (mmHg)', 'blood flow'); p = np.linspace(20, 220, 300)
    f = np.where(p < 60, p / 60, np.where(p < 160, 1 + (p - 60) * .0015, 1.15 + (p - 160) / 60))
    ax.plot(p, f, color=GOLD, lw=3.4); ax.axvspan(60, 160, color=GOLD, alpha=.08)
    lab(ax, 72, 1.4, 'autoregulation range ≈ 60–160 mmHg\nflow stays almost constant', WH, 16)
    lab(ax, 25, .2, 'myogenic: stretch → constrict\nmetabolic: washout → constrict', MU, 14)
    ax.set_xlim(20, 220); ax.set_ylim(0, 2.3); ax.set_yticks([]); save(fig, 'autoreg')

def formula(name, parts, cols, note=''):
    fig, ax = canvas(); n = len(parts); x = 6
    widths = [24 if p not in ('×', '=', '+', '÷') else 6 for p in parts]; x = (122 - sum(widths) - 2 * (n - 1)) / 2
    for p, w, c in zip(parts, widths, cols):
        if w == 6: ax.text(x + w / 2, 25, p, ha='center', va='center', fontsize=44, color=GOLD)
        else: box(ax, x + w / 2, 25, w, 16, p, col=c, fs=22)
        x += w + 2
    if note: ax.text(61, 6, note, ha='center', fontsize=18, color=MU)
    save(fig, name)

def gain():
    fig, ax = axes('', 'mean arterial pressure (mmHg)', pos=(0.08, 0.1, 0.5, 0.82))
    ax.bar([0, 1, 2], [100, 175, 125], color=[MU, RED, GOLD], width=.6); ax.set_xticks([0, 1, 2]); ax.set_xticklabels(['normal', 'no control', 'with baroreceptors'], fontsize=14)
    for x, y in [(0, 100), (1, 175), (2, 125)]: lab(ax, x - .12, y + 3, str(y), WH, 16, fontweight='bold')
    ax.set_ylim(0, 200)
    fig.text(0.63, 0.7, 'correction = 125 − 175 = −50', fontsize=18); fig.text(0.63, 0.57, 'error left = 125 − 100 = +25', fontsize=18)
    fig.text(0.63, 0.4, 'gain = −50 / 25 = −2', fontsize=24, color=GOLD, fontweight='bold'); fig.text(0.63, 0.25, 'temperature control ≈ −33', fontsize=17, color=MU)
    save(fig, 'gain')

def timescales():
    fig, ax = canvas()
    for x, t, s, c in [(21, 'SECONDS', 'baroreceptor reflex\nsympathetic ↔ vagus\nHR, force, TPR, veins', GOLD), (61, 'MINUTES – HOURS', 'capillary fluid shift\nstress relaxation\nRAAS starts', BLUE), (101, 'DAYS – WEEKS', 'kidney sets blood volume\npressure diuresis, aldosterone\nADH, ANP', GREEN)]:
        box(ax, x, 22, 36, 22, s, col=c, fs=16, bold=False); ax.text(x, 37, t, ha='center', fontsize=18, fontweight='bold', color=c)
    arrow(ax, 40, 22, 42, 22); arrow(ax, 80, 22, 82, 22)
    ax.text(61, 4, 'MAP = cardiac output × total peripheral resistance', ha='center', fontsize=18, color=WH, fontweight='bold'); save(fig, 'timescales')

def fluids():
    fig, ax = canvas()
    ax.add_patch(FancyBboxPatch((4, 6), 70, 34, boxstyle='round,pad=0,rounding_size=2', fc='#1d2a3a', ec=BLUE, lw=2.5)); ax.text(39, 27, 'INTRACELLULAR FLUID\n2/3 · ≈ 28 L\nK⁺, proteins, phosphate', ha='center', va='center', fontsize=19, color=WH, fontweight='bold')
    ax.add_patch(FancyBboxPatch((78, 15), 30, 25, boxstyle='round,pad=0,rounding_size=2', fc='#2a2615', ec=GOLD, lw=2.5)); ax.text(93, 28, 'interstitial\n3/4 of ECF', ha='center', va='center', fontsize=17, color=WH)
    ax.add_patch(FancyBboxPatch((110, 15), 9, 25, boxstyle='round,pad=0,rounding_size=2', fc='#3a1f1f', ec=RED, lw=2.5)); ax.text(114.5, 28, 'plasma\n1/4', ha='center', va='center', fontsize=13, color=WH)
    ax.text(98, 9, 'EXTRACELLULAR FLUID 1/3 · ≈ 14 L\nNa⁺, Cl⁻, HCO₃⁻ = the internal environment', ha='center', va='center', fontsize=15, color=GOLD, fontweight='bold')
    ax.text(61, 43.5, 'total body water ≈ 60 % of body weight (≈ 42 L)', ha='center', fontsize=17, color=MU); save(fig, 'fluids')

def length_tension():
    fig, ax = axes('sarcomere length (µm)', 'active tension'); x = np.linspace(1.3, 3.7, 300)
    y = np.interp(x, [1.3, 1.65, 2.0, 2.25, 3.65, 3.7], [0, .5, 1, 1, 0, 0]); ax.plot(x, y, color=GOLD, lw=3.4)
    lab(ax, 1.95, 1.05, 'optimal overlap ≈ 2.0–2.2 µm', WH, 16, fontweight='bold'); lab(ax, 2.9, .55, 'overstretched:\nfew cross-bridges', MU, 15); lab(ax, 1.32, .55, 'too short:\nfilaments collide', MU, 15)
    ax.set_ylim(0, 1.25); ax.set_yticks([]); save(fig, 'length_tension')

def bp_profile():
    fig, ax = axes('', 'pressure (mmHg)'); x = np.linspace(0, 6, 600)
    mean = sm(x, [(0, 95), (1, 92), (2, 85), (2.9, 37), (3.7, 17), (4.6, 12), (5.4, 5), (6, 0)], 15)
    amp = sm(x, [(0, 20), (1, 22), (2, 12), (2.9, 1), (3.2, 0), (6, 0)], 15)
    ax.plot(x, mean + amp * np.sin(x * 2 * np.pi * 3.2), color=RED, lw=2.4); ax.plot(x, mean, color=GOLD, lw=2, ls='--'); ax.axvspan(2, 2.9, color=GOLD, alpha=.1)
    ax.set_xticks(range(7)); ax.set_xticklabels(['aorta', 'arteries', 'arterioles', 'capillaries', 'venules', 'veins', 'right atrium'], fontsize=14)
    lab(ax, 2.05, 118, 'steepest drop:\narterioles = resistance', GOLD, 15, fontweight='bold'); lab(ax, 3.4, 95, '120/80 · pulse pressure 40 · MAP ≈ 93', WH, 16)
    ax.set_ylim(0, 135); save(fig, 'bp_profile')

if __name__ == '__main__':
    nerve_ap(); kinetics(); summation(); twitch_tetanus(); cardiac_aps(); ecg(); wiggers(); pvloop(); pvloop('pv_variants', True)
    starling_curve(); capillary(); autoregulation(); gain(); timescales(); fluids(); length_tension(); bp_profile()
    pass
    print('figures:', len(os.listdir(OUT)))
