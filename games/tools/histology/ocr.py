import json,re,csv,difflib,collections
P=json.load(open('pages3.json'))
def norm(t): return re.sub(r'[^a-z ]','',t.lower()).strip()
# vocabulary from pdf text
voc=set()
for r in P:
    for v in r['legend'].values(): voc.add(v)
    for v in r['abbr'].values(): voc.add(v)
    for L in r['labels']:
        if L['k']=='t': voc.add(L['t'])
    for part in re.split(r'[,;:]| - | – |\s{2,}',r['caption']):
        part=part.strip(' .-–')
        if 3<len(part)<50 and not re.search(r'stain|slide|human|cat\)|dog|№|\d|photomicro|drawing',part,re.I): voc.add(part)
V={norm(v):v.strip(' ,:;.') for v in voc if len(norm(v))>=5 and not re.search(r'stain|slide|microscopic',v,re.I)}
keys=list(V)
print('vocab',len(V))
out={}
for r in P:
    W,H=1500,1125
    x0,y0,x1,y1=r['crop']
    rows=list(csv.DictReader(open(f"r/s-{r['p']:03d}.png.t.tsv"),delimiter='\t',quoting=csv.QUOTE_NONE))
    ws=[w for w in rows if w.get('text','').strip() and float(w['conf'])>50]
    ws=[dict(t=w['text'],l=int(w['left']),tp=int(w['top']),w=int(w['width']),h=int(w['height'])) for w in ws]
    ws=[w for w in ws if any(a*W-2<=w['l'] and w['l']+w['w']<=c*W+2 and b*H-2<=w['tp'] and w['tp']+w['h']<=d*H+2 for a,b,c,d in r['imgs'])]
    ws.sort(key=lambda w:(w['tp']//8,w['l']))
    lines=[]
    for w in ws:
        if lines and abs(lines[-1]['tp']-w['tp'])<10 and 0<=w['l']-lines[-1]['r']<25:
            L=lines[-1];L['t']+=' '+w['t'];L['r']=w['l']+w['w'];L['b']=max(L['b'],w['tp']+w['h'])
        else: lines.append(dict(t=w['t'],l=w['l'],r=w['l']+w['w'],tp=w['tp'],b=w['tp']+w['h']))
    found=[]
    for L in lines:
        n=norm(L['t'])
        if len(n)<4: continue
        best=difflib.get_close_matches(n,keys,n=1,cutoff=0.82)
        if best: found.append(dict(t=V[best[0]],raw=L['t'],x=(L['l']+L['r'])/2/W,y=(L['tp']+L['b'])/2/H,bx=[L['l']/W,L['tp']/H,L['r']/W,L['b']/H]))
    out[r['p']]=found
json.dump(out,open('ocr.json','w'),ensure_ascii=False)
c=collections.Counter()
tot=0
for r in P:
    pdfl=[L for L in r['labels'] if L['k']=='t']
    o=[f for f in out[r['p']] if not any(abs(f['x']-L['x'])<0.03 and abs(f['y']-L['y'])<0.03 for L in pdfl)]
    r['ocr']=o; tot+=len(o)
n=[r for r in P if len(r['labels'])+len(r['ocr'])>=2]
print('slides with >=2 hotspots',len(n),'ocr added',tot)
json.dump(P,open('pages4.json','w'),ensure_ascii=False)
