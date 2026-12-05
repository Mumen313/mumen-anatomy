import json,re,sys
sys.path.insert(0,'/tmp/histo')
from gloss import G
from specs import C
from PIL import Image
S={s['p']:s for s in json.load(open('slides.json'))}
GR=[(g[0],re.compile(g[2],re.I)) for g in G]
def match(t):
    t=t.lower().strip();best=None
    for gid,rx in GR:
        m=rx.search(t)
        if m:
            k=(m.start(),-(m.end()-m.start()))
            if best is None or k<best[0]: best=(k,gid)
    return best and best[1]
FIX=[('Dodenal bmcoal gland (Bnne',"Duodenal submucosal glands (Brunner's"),('Cp of Libekhn',"Crypts of Lieberkühn"),('cp of Libekhn',"crypts of Lieberkühn"),('Libekhn',"Lieberkühn"),('Ua badd (a)','Urinary bladder (cat)'),('Tei (hman)','Testis (human)'),('Prosae ih prosaic rehra','Prostate with prostatic urethra'),('Prosae','Prostate'),('H&E ain','H&E stain'),('H&E a.','H&E stain.'),('ineinal','intestinal'),('Pancrea (ca)','Pancreas (cat)'),('Gieson sain','Gieson stain'),('H&E sain','H&E stain'),('Draing','Drawing'),('Kd (dog)','Kidney (dog)'),('Kd.','Kidney.'),('racheal','Tracheal'),('(hman)','(human)'),('Paneh','Paneth'),('Hemaolin-floin (Gomori proocol) ain','Hematoxylin-phloxine (Gomori protocol) stain'),('Langerhan ile','Langerhans islets'),('demonraion of Kpffer cell ih procion','demonstration of Kupffer cells with procion'),('ih eneoendocine','with enteroendocrine'),('oe he Pee p','over the Peyer\'s p'),('hei opening on he mcoa','their openings on the mucosa'),('yloric','pyloric'),('Esophagоgastric','Esophagogastric')]
def fix(t):
    for a,b in FIX: t=t.replace(a,b)
    return t
def capclean(c):
    c=fix(c)
    c=re.sub(r'^[\s№N\d’‘\'`+]*\s*(\d{1,2}\s*\.)?\s*','',c)
    return re.sub(r'\s+',' ',c).strip()
BAD={(46,'respep'),(50,'crypt'),(34,'villi')}
BADP=set()
OUT='/home/claude/mumen-anatomy/histology/img/'
chapters=[];total=0;hsn=0
for cid,title,icon,intro,specs in C:
    ch=dict(id=cid,t=title,i=icon,intro=intro,sp=[])
    for sid,name,a,b,rec in specs:
        sl=[]
        for p in range(a,b+1):
            s=S.get(p)
            if not s: continue
            x0,y0,x1,y1=s['crop']
            if (x1-x0)*(y1-y0)<0.08: x0,y0,x1,y1=0,0,1,1
            W,H=x1-x0,y1-y0
            im=Image.open(f'r/s-{p:03d}.png')
            iw,ih=im.size
            c=im.crop((int(x0*iw),int(y0*ih),int(x1*iw),int(y1*ih)))
            if c.width>1100: c=c.resize((1100,int(c.height*1100/c.width)),Image.LANCZOS)
            c.save(OUT+f's{p:03d}.webp','WEBP',quality=70,method=6)
            rel=lambda x,y:(round((x-x0)/W,4),round((y-y0)/H,4))
            hs=[]
            for h in s['hs']:
                g=match(fix(h['t']))
                if (p,g) in BAD or p in BADP: g=None
                if not g and 'n' not in h: continue
                if not g and 'n' not in h: continue
                if not (x0-.01<=h['x']<=x1+.01 and y0-.01<=h['y']<=y1+.01): continue
                X,Y=rel(h['x'],h['y'])
                if any(q['g']==g and g and abs(q['x']-X)<.04 and abs(q['y']-Y)<.04 for q in hs): continue
                d=dict(x=X,y=Y,t=fix(h['t'])[:70],g=g)
                if 'n' in h: d['n']=h['n']
                if 'bx' in h:
                    bx=h['bx']; d['m']=[*rel(bx[0],bx[1]),*rel(bx[2],bx[3])]
                hs.append(d)
            lm=[[*rel(q[0],q[1]),*rel(q[2],q[3])] for q in s.get('lb',[]) if x0-.01<=q[0] and q[2]<=x1+.01 and y0-.01<=q[1] and q[3]<=y1+.01]
            lm=[[round(v,4) for v in q] for q in lm]
            cap=capclean(s['cap'])
            chips=[]
            for t in [cap]+s['legend']:
                for gid,rx in GR:
                    if rx.search(t) and gid not in chips: chips.append(gid)
            for h in hs:
                if h['g'] and h['g'] not in chips: chips.append(h['g'])
            sl.append(dict(p=p,w=c.width,h=c.height,cap=cap[:260],st=s['stain'],hs=hs,ch=chips[:14],lm=lm))
            total+=1;hsn+=len(hs)
        ch['sp'].append(dict(id=sid,t=name,rec=rec,sl=sl))
    chapters.append(ch)
gl={g[0]:dict(n=g[1],x=g[3],s=g[4]) for g in G}
json.dump(dict(ch=chapters,gl=gl),open('/home/claude/mumen-anatomy/histology/data.json','w'),ensure_ascii=False,separators=(',',':'))
print(total,hsn,sum(1 for c in chapters for s in c['sp'] for x in s['sl'] if len(x['hs'])>=2))
