"""Export Z-Anatomy collections straight from Startup.blend WITHOUT Blender (pure Python + numpy).
Reads the .blend file format (SDNA), meshes (legacy MVert/MPoly/MLoop, Mirror modifier applied) and
bevelled Bezier curves (turned into tubes: radius = bevel depth × point radius).
Usage: python3 za_blend_export.py Startup.blend <za-src catalog.json> <out dir> "5: Cardiovascular system" "7: Nervous system & Sense organs"
Writes out/catalog.json + out/m/<id>.bin in the same format as games/za-src (int16 quantised in the za-src bbox)."""
import sys, os, re, json, struct
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from blendparse import Blend
BL, ZACAT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
WANT = sys.argv[4:]
G = json.load(open(ZACAT))['bbox']; lo = np.array(G[:3]); hi = np.array(G[3:])
b = Blend(BL)
idname = lambda a: b.get('ID', a, 'name')[2:]
def listbase(addr, struct_name, nextf='next'):
    f = b.get('ListBase', addr, 'first'); out = []
    while f:
        blk = b.block(f); out.append(blk[5]); f = b.get(struct_name, blk[5], nextf)
    return out
# objects + collections
obj = {}
for blk in b.by_code(b'OB\x00\x00'): obj[blk[2]] = blk[5]
cols = {}
for blk in b.by_code(b'GR\x00\x00'):
    a = blk[5]
    cols[blk[2]] = (idname(b.get('Collection', a, 'id')),
                    [b.get('CollectionObject', c, 'ob') for c in listbase(b.get('Collection', a, 'gobject'), 'CollectionObject')],
                    [b.get('CollectionChild', c, 'collection') for c in listbase(b.get('Collection', a, 'children'), 'CollectionChild')])
parent = {}
for p, c in cols.items():
    for k in c[2]: parent.setdefault(k, p)
def path(p):
    out = [cols[p][0]]
    while p in parent: p = parent[p]; out.append(cols[p][0])
    return out[::-1]
obcols = {}
for p, c in cols.items():
    for o in c[1]: obcols.setdefault(o, []).append(path(p))
def mat(a):
    m = np.array(b.get('Object', a, 'obmat'), dtype=float).reshape(4, 4)  # m[col][row]
    return m
def xform(m, v): return v @ m[:3, :3] + m[3, :3]
def arr(ptr, sname, n):
    blk = b.block(ptr); sz = b.tlen[b.types.index(sname)]
    return blk[5], sz
def mesh_geom(me):
    nv = b.get('Mesh', me, 'totvert'); npo = b.get('Mesh', me, 'totpoly')
    mv = b.get('Mesh', me, 'mvert'); mp = b.get('Mesh', me, 'mpoly'); ml = b.get('Mesh', me, 'mloop')
    if not (nv and npo and mv and mp and ml): return None
    bv, bp, bl = b.block_as(mv, 'MVert', nv), b.block_as(mp, 'MPoly', npo), b.block_as(ml, 'MLoop', b.get('Mesh', me, 'totloop'))
    if not (bv and bp and bl) or bv[4] < nv or bp[4] < npo: return None
    va = bv[5]
    V = np.frombuffer(b.m, dtype=[('co', '<f4', 3), ('x', 'V4')], count=nv, offset=va)['co'].astype(float)
    P = np.frombuffer(b.m, dtype=[('ls', '<i4'), ('tl', '<i4'), ('x', 'V4')], count=npo, offset=bp[5])
    nl = b.get('Mesh', me, 'totloop')
    L = np.frombuffer(b.m, dtype=[('v', '<u4'), ('e', '<u4')], count=nl, offset=bl[5])['v']
    tris = []
    ls, tl = P['ls'].astype(np.int64), P['tl'].astype(np.int64)
    for k in range(3, int(tl.max()) + 1):
        sel = tl == k
        if not sel.any(): continue
        base = ls[sel]
        for j in range(1, k - 1):
            tris.append(np.stack([L[base], L[base + j], L[base + j + 1]], 1))
    return V, np.concatenate(tris).astype(np.int64)
def bez_points(nu):
    n = b.get('Nurb', nu, 'pntsu'); res = max(2, b.get('Nurb', nu, 'resolu')); cyc = b.get('Nurb', nu, 'flagu') & 1
    ba = b.block(b.get('Nurb', nu, 'bezt'))[5]; sz = b.tlen[b.types.index('BezTriple')]
    bz = [(np.array(b.get('BezTriple', ba + i * sz, 'vec'), float).reshape(3, 3), b.get('BezTriple', ba + i * sz, 'radius')) for i in range(n)]
    segs = list(range(n - 1)) + ([n - 1] if cyc and n > 2 else [])
    pts, rad = [], []
    for i in segs:
        (p0, r0), (p1, r1) = bz[i], bz[(i + 1) % n]
        a, c1, c2, d = p0[1], p0[2], p1[0], p1[1]
        for t in np.linspace(0, 1, res, endpoint=False):
            u = 1 - t
            pts.append(u**3 * a + 3 * u * u * t * c1 + 3 * u * t * t * c2 + t**3 * d); rad.append(r0 + (r1 - r0) * t)
    if not cyc: pts.append(bz[-1][0][1]); rad.append(bz[-1][1])
    return np.array(pts), np.array(rad), bool(cyc)
def resample(P, R, depth, scale):
    # even spacing along the curve: ~3 × the tube radius (2–15 mm in world units)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    if d[-1] <= 0: return P[:1], R[:1]
    step = np.clip(3 * depth * max(R.mean(), .05) * scale, .002, .015) / max(scale, 1e-9)
    n = int(max(2, min(400, np.ceil(d[-1] / step) + 1)))
    t = np.linspace(0, d[-1], n)
    return np.stack([np.interp(t, d, P[:, k]) for k in range(3)], 1), np.interp(t, d, R)
def tube(P, R, depth, sides=8):
    keep = np.r_[True, np.linalg.norm(np.diff(P, axis=0), axis=1) > 1e-9]
    P, R = P[keep], R[keep]
    if len(P) < 2: return None
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
    n = np.cross(T[0], [0, 0, 1] if abs(T[0][2]) < .9 else [1, 0, 0]); n /= np.linalg.norm(n)
    N = [n]
    for i in range(1, len(P)):
        v = N[-1] - T[i] * np.dot(N[-1], T[i]); nv = np.linalg.norm(v)
        N.append(v / nv if nv > 1e-9 else N[-1])
    N = np.array(N); B = np.cross(T, N)
    ang = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    r = (depth * np.maximum(R, 0.05))[:, None, None]
    V = P[:, None, :] + r * (np.cos(ang)[None, :, None] * N[:, None, :] + np.sin(ang)[None, :, None] * B[:, None, :])
    V = V.reshape(-1, 3); m = len(P); F = []
    for i in range(m - 1):
        for k in range(sides):
            a0, a1 = i * sides + k, i * sides + (k + 1) % sides
            b0, b1 = a0 + sides, a1 + sides
            F += [(a0, b0, a1), (a1, b0, b1)]
    # caps
    for end, flip in ((0, True), (m - 1, False)):
        c = len(V); V = np.vstack([V, P[end]])
        for k in range(sides):
            a0, a1 = end * sides + k, end * sides + (k + 1) % sides
            F.append((c, a1, a0) if flip else (c, a0, a1))
    return V, np.array(F)
def mirror_apply(a, V, F):
    for md in listbase(b.get('Object', a, 'modifiers'), 'ModifierData'):
        t = b.get('ModifierData', md, 'type')
        if t != 5: continue
        if not (b.get('ModifierData', md, 'mode') & 1): continue  # disabled in viewport
        flag = b.get('MirrorModifierData', md, 'flag'); mob = b.get('MirrorModifierData', md, 'mirror_ob')
        for ax, bit in ((0, 1 << 3), (1, 1 << 4), (2, 1 << 5)):
            if not flag & bit: continue
            if mob and mob in obj:
                Mo = mat(obj[mob]); Mi = np.linalg.inv(np.vstack([np.c_[Mo[:3, :3], np.zeros(3)], np.r_[Mo[3, :3], 1]]))
                # object space → mirror object space: v_world = xform(M_obj, v); handled by caller in world space
                W = np.c_[V, np.ones(len(V))] @ Mi; W[:, ax] *= -1; V2 = (W @ np.vstack([np.c_[Mo[:3, :3], np.zeros(3)], np.r_[Mo[3, :3], 1]]))[:, :3]
                V, F = np.vstack([V, V2]), np.vstack([F, F[:, ::-1] + len(V)])
            else:
                V2 = V.copy(); V2[:, ax] *= -1  # local space
                V, F = np.vstack([V, V2]), np.vstack([F, F[:, ::-1] + len(V)])
    return V, F
def has_mod(a, types):
    return any(b.get('ModifierData', md, 'type') in types for md in listbase(b.get('Object', a, 'modifiers'), 'ModifierData'))
def decimate(V, F, maxtri=6000):
    if len(F) <= maxtri: return V, F
    ext = V.max(0) - V.min(0); cell = (np.prod(ext) / (maxtri / 2)) ** (1 / 3) if np.prod(ext) > 0 else ext.max() / 40
    for _ in range(12):
        key = np.floor((V - V.min(0)) / cell).astype(np.int64)
        _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
        F2 = inv[F]; ok = (F2[:, 0] != F2[:, 1]) & (F2[:, 1] != F2[:, 2]) & (F2[:, 0] != F2[:, 2])
        F2 = np.unique(np.sort(F2[ok], 1), axis=0) if False else F2[ok]
        if len(F2) <= maxtri * 1.3: break
        cell *= 1.25
    cnt = np.bincount(inv, minlength=inv.max() + 1)[:, None]
    V2 = np.zeros((inv.max() + 1, 3)); np.add.at(V2, inv, V); V2 /= np.maximum(cnt, 1)
    return V2, F2
os.makedirs(os.path.join(OUT, 'm'), exist_ok=True)
meshes = []; skipped = []; ntri = 0
seen = set()
for p, a in obj.items():
    paths = obcols.get(p, [])
    if not any(pp[0] in WANT for pp in paths): continue
    nm = idname(b.get('Object', a, 'id'))
    typ = b.get('Object', a, 'type'); data = b.get('Object', a, 'data')
    if typ not in (1, 2) or re.search(r'\.(j|t|g)$', nm) or not data: continue
    M = mat(a)
    try:
        if typ == 1:
            if has_mod(a, (12, 3, 42)): skipped.append(nm); continue  # Array / Curve-deform / Skin – not reproduced
            g = mesh_geom(b.block(data)[5])
            if not g: continue
            V, F = mirror_apply(a, *g)
        else:
            ca = b.block(data)[5]
            depth = b.get('Curve', ca, 'ext2')
            if depth <= 0: continue
            scale = float(np.cbrt(abs(np.linalg.det(M[:3, :3]))))
            parts = []
            for nu in listbase(b.get('Curve', ca, 'nurb'), 'Nurb'):
                if b.get('Nurb', nu, 'type') != 1: continue
                P, R, cyc = bez_points(nu)
                P, R = resample(P, R, depth, scale)
                rw = depth * max(R.mean(), .05) * scale
                t = tube(P, R, depth, 6 if rw < .0015 else 8)
                if t: parts.append(t)
            if not parts: continue
            V = np.vstack([x[0] for x in parts]); off = np.cumsum([0] + [len(x[0]) for x in parts[:-1]])
            F = np.vstack([x[1] + o for x, o in zip(parts, off)])
            V, F = mirror_apply(a, V, F)
        V = xform(M, V)
        if typ == 1: V, F = decimate(V, F)
        if not np.isfinite(V).all():
            good = np.isfinite(V).all(1); F = F[good[F].all(1)]
            if not len(F): continue
            V = np.nan_to_num(V)
    except Exception as e:
        skipped.append(nm + ' (' + str(e)[:40] + ')'); continue
    if len(F) == 0: continue
    q = np.clip(np.round((V - lo) / (hi - lo) * 65534 - 32767), -32767, 32767).astype('<i2')
    big = len(V) > 65535
    mid = 'n%05d' % len(meshes)
    with open(os.path.join(OUT, 'm', mid + '.bin'), 'wb') as f:
        f.write(struct.pack('<III', len(V), F.size, int(big))); f.write(q.tobytes()); f.write(F.astype('<u4' if big else '<u2').tobytes())
    meshes.append({'id': mid, 'name': nm, 'type': 'curve' if typ == 2 else 'mesh', 'colls': paths})
    ntri += len(F)
json.dump({'source': 'Z-Anatomy Startup.blend (CC BY-SA 4.0), exported without Blender', 'bbox': G, 'meshes': meshes}, open(os.path.join(OUT, 'catalog.json'), 'w'))
print(len(meshes), 'meshes', ntri, 'triangles; skipped', len(skipped)); print(skipped[:40])
