import json,struct,numpy as np,re
R='/home/claude/mumen-anatomy/games/'
CATS={}
for d in ['za-src','za2-src','za3-src']:
    c=json.load(open(R+d+'/catalog.json')); CATS[d]=c
G=CATS['za-src']['bbox']; lo=np.array(G[:3]); hi=np.array(G[3:])
def find(pat):
    out=[]
    for d,c in CATS.items():
        for m in c['meshes']:
            if re.search(pat,m['name'],re.I): out.append((d,m['id'],m['name']))
    return out
def load(d,id):
    b=open(f'{R}{d}/m/{id}.bin','rb').read(); nv,ni,big=struct.unpack('<III',b[:12])
    q=np.frombuffer(b,'<i2',nv*3,12).reshape(-1,3).astype(float)
    return lo+(q+32767)/65534*(hi-lo)
def V(pat):
    r=find(pat); assert r, pat
    if len(r)>1: print('  multiple',pat,[x[2] for x in r][:6])
    return load(*r[0][:2])
