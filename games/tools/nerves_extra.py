from zaload import *
import numpy as np
def sl(v,z,h=0.003): return v[np.abs(v[:,2]-z)<h]
M=lambda p: [(-x,y,z) for x,y,z in p]          # mirror right → left
OUT={}   # name -> list of polylines (each list of xyz)
# ---- recurrent laryngeal ----
grooveL=[(0.012,0.013,1.365),(0.0115,0.011,1.39),(0.011,0.007,1.42),(0.0105,0.003,1.45),(0.010,-0.002,1.461),(0.007,-0.005,1.467)]
OUT['Left recurrent laryngeal nerve']=[[(0.020,0.003,1.400),(0.031,0.004,1.396),(0.036,0.008,1.382),(0.033,0.012,1.364),(0.023,0.013,1.357)]+grooveL]
grooveR=[(-0.0115,0.008,1.421),(-0.011,0.004,1.44),(-0.0105,0.001,1.452),(-0.010,-0.002,1.461),(-0.007,-0.005,1.467)]
OUT['Right recurrent laryngeal nerve']=[[(-0.019,0.000,1.428),(-0.024,-0.009,1.417),(-0.027,-0.006,1.406),(-0.026,0.005,1.405),(-0.020,0.009,1.413)]+grooveR]
# ---- superior laryngeal (right; mirrored) ----
trunk=[(-0.026,-0.001,1.535),(-0.025,-0.004,1.52),(-0.022,-0.007,1.505)]
internal=[(-0.022,-0.007,1.505),(-0.019,-0.014,1.499),(-0.016,-0.019,1.496),(-0.011,-0.015,1.494)]
external=[(-0.022,-0.007,1.505),(-0.022,-0.010,1.488),(-0.019,-0.017,1.474),(-0.013,-0.021,1.464),(-0.009,-0.021,1.461)]
OUT['Right superior laryngeal nerve']=[trunk,internal,external]
OUT['Left superior laryngeal nerve']=[M(trunk),M(internal),M(external)]
# ---- phrenic ----
H=np.vstack([V('^'+n+'$') for n in ['Left ventricle','Right ventricle','Left atrium','Right atrium']])
Dia=V('^Diaphragm$')
def scal(side):
    # phrenic in the neck: on the front of scalenus anterior, lateral to the vagus, roughly vertical (C4 → root of the neck)
    S=V(r'^Scalenus anterior muscle\.%s$'%side); sg=1 if side=='l' else -1; pts=[]
    for z,x in [(1.49,0.028),(1.47,0.031),(1.45,0.033),(1.43,0.035),(1.412,0.036)]:
        s=sl(S,z,0.005); s=s[np.abs(np.abs(s[:,0])-x)<0.006] if len(s) else s
        y=(s[:,1].min()-0.002) if len(s) else -0.010
        pts.append((sg*x, y, z))
    return pts
def heart(side):
    pts=[]
    for z in np.arange(1.335,1.25,-0.015):
        s=sl(H,z,0.006)
        if not len(s): continue
        i=np.argmax(s[:,0]) if side=='l' else np.argmin(s[:,0])
        x,y,_=s[i]; pts.append((x+(0.006 if side=='l' else -0.006), y-0.004, z))
    return pts
def dia_at(x,y):
    d=Dia[(np.abs(Dia[:,0]-x)<0.008)&(np.abs(Dia[:,1]-y)<0.008)]
    return (x,y,d[:,2].max()+0.002) if len(d) else None
def phrenic(side):
    up=scal(side); hp=heart(side)
    mid=[(0.037,-0.014,1.395),(0.040,-0.012,1.372),(0.050,-0.014,1.350)] if side=='l' else [(-0.034,-0.022,1.395),(-0.035,-0.020,1.370),(-0.037,-0.016,1.345)]
    main=up+mid+hp
    x,y,z=main[-1]; e=dia_at(x,y)
    if e and e[2]<z: main.append(e)
    br=[]
    end=main[-1]
    for dx,dy in [(0.03,0),(0,-0.035),(0,0.035)]:
        dx=dx if side=='l' else -dx
        t=dia_at(end[0]+dx,end[1]+dy)
        if t: br.append([end,((end[0]+t[0])/2,(end[1]+t[1])/2,max(end[2],t[2])+0.004),t])
    return [main]+br
OUT['Left phrenic nerve']=phrenic('l'); OUT['Right phrenic nerve']=phrenic('r')
# ---- inferior gluteal (right; mirrored) ----
GM=V(r'^Gluteus maximus muscle\.r$')
start=(-0.048,0.058,0.866)
def gm_near(p):
    d=np.linalg.norm(GM-np.array(p),axis=1); return tuple(GM[np.argmin(d)])
p1=(-0.054,0.076,0.864)
tg=[gm_near(t) for t in [(-0.075,0.090,0.900),(-0.085,0.090,0.860),(-0.075,0.092,0.825)]]
ig=[[start,p1]]+[[p1,((p1[0]+t[0])/2,(p1[1]+t[1])/2,(p1[2]+t[2])/2),t] for t in tg]
OUT['Right inferior gluteal nerve']=ig
OUT['Left inferior gluteal nerve']=[M(l) for l in ig]
OUT={k:[[tuple(map(float,p)) for p in l] for l in v] for k,v in OUT.items()}
# ---------- tubes ----------
def smooth(P, k=6):
    P=np.array(P); out=[]
    for i in range(len(P)-1):
        p0=P[max(i-1,0)]; p1=P[i]; p2=P[i+1]; p3=P[min(i+2,len(P)-1)]
        for t in np.linspace(0,1,k,endpoint=False):
            t2=t*t; t3=t2*t
            out.append(0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3))
    out.append(P[-1]); return np.array(out)
def tube(P, r, seg=8):
    P=smooth(P); n=len(P); V=[]; F=[]
    T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-12
    a=np.array([0,0,1.0]) if abs(T[0][2])<0.9 else np.array([1.0,0,0])
    N=np.cross(T[0],a); N/=np.linalg.norm(N)
    for i in range(n):
        if i: 
            N=N-np.dot(N,T[i])*T[i]; N/=np.linalg.norm(N)+1e-12
        B=np.cross(T[i],N)
        rr=r*(0.6 if i==n-1 else 1)
        for j in range(seg):
            ang=2*np.pi*j/seg; V.append(P[i]+rr*(np.cos(ang)*N+np.sin(ang)*B))
    for i in range(n-1):
        for j in range(seg):
            a0=i*seg+j; a1=i*seg+(j+1)%seg; b0=a0+seg; b1=a1+seg
            F+= [(a0,b0,a1),(a1,b0,b1)]
    return np.array(V),np.array(F)
RAD={'recurrent':0.0011,'superior laryngeal':0.0009,'phrenic':0.0013,'gluteal':0.0018}
def build(out_dir):
    import os,struct,json
    os.makedirs(out_dir+'/m',exist_ok=True); meshes=[]
    for k,lines in OUT.items():
        r=[v for w,v in RAD.items() if w in k][0]
        parts=[tube(l, r if i==0 else r*0.8) for i,l in enumerate(lines)]
        Vs=np.vstack([p[0] for p in parts]); off=np.cumsum([0]+[len(p[0]) for p in parts[:-1]])
        Fs=np.vstack([p[1]+o for p,o in zip(parts,off)])
        q=np.clip(np.round((Vs-lo)/(hi-lo)*65534-32767),-32767,32767).astype('<i2')
        mid='x%05d'%len(meshes); big=len(Vs)>65535
        with open(f'{out_dir}/m/{mid}.bin','wb') as f:
            f.write(struct.pack('<III',len(Vs),Fs.size,int(big))); f.write(q.tobytes()); f.write(Fs.astype('<u4' if big else '<u2').tobytes())
        side='l' if k.startswith('Left') else 'r'
        nm=k.split(' ',1)[1]; nm=nm[0].upper()+nm[1:]+'.'+side
        meshes.append({'id':mid,'name':nm,'type':'curve','colls':[['7: Nervous system & Sense organs'],['Bonus collection','Nervous system','Peripheral nervous system']],'by':'Mumen Anatomy (modelled on the Z-Anatomy landmarks)','region':{'recurrent':'Neck','superior laryngeal':'Neck','phrenic':'Trunk › Thorax','gluteal':'Trunk › Pelvis'}[[w for w in RAD if w in k][0]]})
    json.dump({'source':'Mumen Anatomy – nerves missing in Z-Anatomy, modelled as tubes along Z-Anatomy landmarks (games/tools/nerves_extra.py)','bbox':G,'meshes':meshes},open(out_dir+'/catalog.json','w'),indent=1)
    print(len(meshes),'extra nerves written')

if __name__=='__main__':
    build('/home/claude/mumen-anatomy/games/za-extra')
    import json; json.dump(OUT,open('/tmp/nerves_extra.json','w'),indent=0)
    for k,v in OUT.items(): print(k,[len(l) for l in v], v[0][0], v[0][-1])

