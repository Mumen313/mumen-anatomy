import pdfplumber, json, re
pdf=pdfplumber.open('/mnt/user-data/uploads/Splanchnologie_Micro.pdf')
def clean(t): return re.sub(r'\s+',' ',re.sub(r'\(cid:\d+\)','',t)).strip(' •-–')
CAP=re.compile(r'stain|virtual slide|photomicrograph|microscopic and|\bSEM\b|\bTEM\b|drawing|scheme|magnif|№',re.I)
res=[];sem=0;semtitle=''
for pi,p in enumerate(pdf.pages):
    W,H=p.width,p.height
    imgs=[i for i in p.images if (i['x1']-i['x0'])*(i['bottom']-i['top'])>W*H*0.03]
    words=p.extract_words(extra_attrs=['size'])
    alltext=' '.join(w['text'] for w in words)
    m=re.search(r'SEMINAR\s*[–\-]?\s*(\d+)|Seminar\s+(\d+)',clean(alltext))
    if not imgs or (m and len(imgs)<=1 and len(words)<40 and 'SEMINAR' in alltext.upper() and pi>0 and not any((i['x1']-i['x0'])>W*0.5 for i in imgs)):
        if m: sem=int(m.group(1) or m.group(2)); semtitle=clean(re.sub(r'(?i)medicine|seminar\s*[–\-]?\s*\d+','',clean(alltext)))
        continue
    if m and not imgs: continue
    U=dict(x0=min(i['x0'] for i in imgs),y0=min(i['top'] for i in imgs),x1=max(i['x1'] for i in imgs),y1=max(i['bottom'] for i in imgs))
    inU=lambda w:any(i['x0']-1<=w['x0'] and w['x1']<=i['x1']+1 and i['top']-1<=w['top'] and w['bottom']<=i['bottom']+1 for i in imgs)
    words=sorted(words,key=lambda w:(round(w['top']/4),w['x0']))
    lines=[]
    for w in words:
        if lines and abs(lines[-1]['top']-w['top'])<4 and 0<=w['x0']-lines[-1]['x1']<14:
            L=lines[-1];L['t']+=' '+w['text'];L['x1']=w['x1'];L['bottom']=max(L['bottom'],w['bottom'])
        else: lines.append(dict(t=w['text'],x0=w['x0'],x1=w['x1'],top=w['top'],bottom=w['bottom'],size=w['size']))
    legend={};abbr={};cur=None;caption=[];labels=[];lb=[]
    for l in lines:
        t=clean(l['t'])
        if not t: continue
        mm=re.match(r'^(\d{1,2})\s*[.)]\s*([A-Za-zА-Яа-я].+)',t)
        if mm and re.search(r'stain|\(human|\(cat|\(dog|\(rat|virtual slide|\(lamb|\(frog',t,re.I): caption.append(t);continue
        if mm:
            n=int(mm.group(1));legend[n]=(legend.get(n,'')+' '+mm.group(2)).strip();cur=(n,l['x0'],l['top']);lb.append([l['x0']/W,l['top']/H,l['x1']/W,l['bottom']/H]);continue
        ma=re.match(r'^([A-Z][A-Za-z]{0,3}|[A-Z]{1,3}\d?)\s*[–\-—]\s*([a-z].{3,})',t)
        if ma and len(t)<90: abbr[ma.group(1)]=ma.group(2);cur=None;continue
        if cur and l['x0']>cur[1]+8 and 0<l['top']-cur[2]<45 and not inU(l) is False and re.match(r'^[a-z(]',t):
            legend[cur[0]]+=' '+t;cur=(cur[0],cur[1],l['top']);lb.append([l['x0']/W,l['top']/H,l['x1']/W,l['bottom']/H]);continue
        if re.fullmatch(r'\d{1,2}',t) and inU(l):
            labels.append(dict(k='n',n=int(t),x=(l['x0']+l['x1'])/2/W,y=(l['top']+l['bottom'])/2/H));continue
        if re.fullmatch(r'(\d{1,2}\s+)+\d{1,2}',t) and inU(l):
            for w in words:
                if abs(w['top']-l['top'])<4 and l['x0']-1<=w['x0']<=l['x1'] and re.fullmatch(r'\d{1,2}',w['text']):
                    labels.append(dict(k='n',n=int(w['text']),x=(w['x0']+w['x1'])/2/W,y=(w['top']+w['bottom'])/2/H))
            continue
        if inU(l) and not CAP.search(t) and len(t)<=60 and re.search('[A-Za-z]{2}',t):
            labels.append(dict(k='t',t=t,x=(l['x0']+l['x1'])/2/W,y=(l['top']+l['bottom'])/2/H,bx=[l['x0']/W,l['top']/H,l['x1']/W,l['bottom']/H]))
        else: caption.append(t)
    # resolve abbreviation labels
    for L in labels:
        if L['k']=='t' and L['t'] in abbr: L['full']=abbr[L['t']]
    res.append(dict(imgs=[[i['x0']/W,i['top']/H,i['x1']/W,i['bottom']/H] for i in imgs],p=pi+1,sem=sem,semt=semtitle,crop=[U['x0']/W,U['y0']/H,U['x1']/W,U['y1']/H],caption=' '.join(caption)[:400],legend=legend,abbr=abbr,labels=labels,lb=lb))
json.dump(res,open('pages3.json','w'),ensure_ascii=False)
n=[r for r in res if len(r['labels'])>=2]
print(len(res),'slides with >=2 labels',len(n), 'total labels',sum(len(r['labels']) for r in n))
import collections
print(collections.Counter(r['sem'] for r in n))
