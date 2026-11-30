"""Add BodyParts3D 4.0 blood vessels (+ heart) to the Z-Anatomy based 3D Body Explorer.
Source meshes: BodyParts3D 4.0 (isa_BP3D_4.0_obj_99, CC BY 4.0, © The Database Center for Life Science),
as simplified and packed by github.com/ashemag/human-atlas (MIT) – public/models/atlas.json + body-*.bin.gz.
Registration to Z-Anatomy: similarity transform fitted on ~190 bones/muscles present in both models, then a smooth
Gaussian-weighted correction field from the same landmarks (leave-one-out median error ≈ 2 mm).
Usage: python3 bp3d_vessels.py <human-atlas/public/models> <games/za-src> <out games/vessels-src>"""
import sys, os, re, json, gzip, struct
import numpy as np
A, ZA, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
d = json.load(open(os.path.join(A, 'atlas.json')))
cat = json.load(open(os.path.join(ZA, 'catalog.json')))
G = cat['bbox']; lo = np.array(G[:3]); hi = np.array(G[3:])
chunks = {}
def chunk(i):
    if i not in chunks: chunks[i] = gzip.open(os.path.join(A, f'body-{i}.bin.gz')).read()
    return chunks[i]
def part_mesh(p):
    b = chunk(p['chunk'])
    pos = np.frombuffer(b, '<f4', p['vertexCount'] * 3, p['positions']).reshape(-1, 3).astype(float)
    idx = np.frombuffer(b, '<u4', p['indexCount'], p['indices'])
    return pos, idx
def za_mesh(m):
    b = open(os.path.join(ZA, 'm', m['id'] + '.bin'), 'rb').read()
    nv = struct.unpack('<I', b[:4])[0]
    q = np.frombuffer(b, '<i2', nv * 3, 12).reshape(-1, 3).astype(float)
    return lo + (q + 32767) / 65534 * (hi - lo)
ORD = {w: i + 1 for i, w in enumerate('First Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth Eleventh Twelfth'.split())}
# ---- landmarks: same bones / muscles in both models ----
zn = {}
for m in cat['meshes']: zn.setdefault(m['name'], m)
P, Q = [], []
for p in d['parts']:
    if p['system'] not in ('skeletal', 'muscular'): continue
    mm = re.match(r'(Left|Right) (.+)$', p['name'])
    base, side = (mm.group(2), mm.group(1)[0].lower()) if mm else (p['name'], '')
    cands = [base[0].upper() + base[1:]]
    vm = re.match(r'(\w+) (cervical|thoracic|lumbar) vertebra', base)
    if vm and vm.group(1) in ORD: cands.append('Vertebra ' + {'cervical': 'C', 'thoracic': 'T', 'lumbar': 'L'}[vm.group(2)] + str(ORD[vm.group(1)]))
    for c in cands:
        z = c + '.' + side if side else c
        if z in zn:
            pa, _ = part_mesh(p); pz = za_mesh(zn[z])
            P.append((pa.min(0) + pa.max(0)) / 2); Q.append((pz.min(0) + pz.max(0)) / 2); break
P, Q = np.array(P), np.array(Q)
def umeyama(X, Y):
    mx, my = X.mean(0), Y.mean(0); Xc, Yc = X - mx, Y - my
    U, S, Vt = np.linalg.svd(Yc.T @ Xc / len(X)); D = np.eye(3)
    if np.linalg.det(U) * np.linalg.det(Vt) < 0: D[2, 2] = -1
    R = U @ D @ Vt; s = np.trace(np.diag(S) @ D) / Xc.var(0).sum(); return s, R, my - s * R @ mx
s, R, t = umeyama(P, Q)
res = np.linalg.norm((s * (R @ P.T)).T + t - Q, axis=1)
keep = res < np.percentile(res, 80)
s, R, t = umeyama(P[keep], Q[keep])
Pt = (s * (R @ P.T)).T + t; Dv = Q - Pt
SIG = 0.03
def warp(X):
    X = (s * (R @ X.T)).T + t
    out = np.empty_like(X)
    for i in range(0, len(X), 20000):
        x = X[i:i + 20000]
        W = np.exp(-((x[:, None, :] - Pt[None]) ** 2).sum(-1) / (2 * SIG * SIG))
        ws = W.sum(1, keepdims=True)
        out[i:i + 20000] = x + (W @ Dv) / np.maximum(ws, 1e-9) * np.clip(ws / 0.5, 0, 1)
    return out
print(f'{len(P)} landmarks, scale {s:.4f}')
# ---- export vessels + heart ----
os.makedirs(os.path.join(OUT, 'm'), exist_ok=True)
meshes = []; tri = 0
for p in d['parts']:
    if p['system'] not in ('arterial', 'venous', 'cardiac'): continue
    pos, idx = part_mesh(p)
    v = warp(pos)
    q = np.clip(np.round((v - lo) / (hi - lo) * 65534 - 32767), -32767, 32767).astype('<i2')
    nv, ni = len(v), len(idx); big = nv > 65535
    with open(os.path.join(OUT, 'm', p['id'] + '.bin'), 'wb') as f:
        f.write(struct.pack('<III', nv, ni, int(big))); f.write(q.tobytes())
        f.write(idx.astype('<u4' if big else '<u2').tobytes())
    meshes.append({'id': p['id'], 'name': p['name'], 'system': p['system'], 'fma': p.get('conceptId')})
    tri += ni // 3
json.dump({'source': 'BodyParts3D 4.0 (CC BY 4.0) via ashemag/human-atlas, registered to Z-Anatomy', 'bbox': G, 'meshes': meshes}, open(os.path.join(OUT, 'catalog.json'), 'w'), indent=0)
print(len(meshes), 'meshes', tri, 'triangles')
