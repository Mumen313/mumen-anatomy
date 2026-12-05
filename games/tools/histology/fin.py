import json,re,collections
P=json.load(open('/tmp/histo/pages4.json'))
def clean(t): return re.sub(r'\s+',' ',t).strip(' ,;:.')
slides=[];spec=None
for r in P:
    cap=r['caption']
    m=re.search(r'(?:^|\s)(\d{1,2})\s*\.\s*([A-Z][A-Za-z][^()]{2,90}?)\s*\(([a-z]+)\)',cap)
    if m: spec=dict(no=int(m.group(1)),name=clean(m.group(2)),sp=m.group(3),sem=r['sem'])
    elif not spec or spec['sem']!=r['sem']:
        m2=re.match(r'([A-Z][A-Za-z ,\-–]{3,60}?)\s*(\(|\.|$)',cap)
        spec=dict(no=0,name=clean(m2.group(1)) if m2 else 'Overview',sp='',sem=r['sem'])
    stain=(re.search(r'(H&E|Azan|Orcein|Masson|PAS|silver|Mallory|Sudan|iron hematoxylin|toluidine|Van Gieson|resorcin)[^.]*stain|H&E',cap,re.I) or [None])[0]
    hs=[]
    for L in r['labels']:
        if L['k']=='n':
            t=r['legend'].get(str(L['n']))
            if t: hs.append(dict(x=round(L['x'],4),y=round(L['y'],4),n=L['n'],t=clean(t)))
        else:
            t=L.get('full') or L['t']
            if L.get('full'): t=f"{L['t']} – {L['full']}"
            hs.append(dict(x=round(L['x'],4),y=round(L['y'],4),t=clean(t),bx=[round(v,4) for v in L['bx']]))
    for o in r['ocr']:
        hs.append(dict(x=round(o['x'],4),y=round(o['y'],4),t=clean(o['t']),bx=[round(v,4) for v in o['bx']]))
    # dedupe same text close together
    ded=[]
    for h in hs:
        if any(h['t']==g['t'] and abs(h['x']-g['x'])<.04 and abs(h['y']-g['y'])<.04 for g in ded): continue
        ded.append(h)
    listed=[clean(v) for k,v in sorted(r['legend'].items(),key=lambda kv:int(kv[0]))]
    slides.append(dict(p=r['p'],sem=r['sem'],semt=r['semt'],spec=dict(spec),stain=stain,crop=r['crop'],imgs=r['imgs'],cap=cap,hs=ded,legend=listed,lb=r.get('lb',[])))
json.dump(slides,open('/tmp/histo/slides.json','w'),ensure_ascii=False,indent=0)
good=[s for s in slides if len(s['hs'])>=2]
print(len(slides),len(good))
specs=collections.OrderedDict()
for s in slides: specs.setdefault((s['sem'],s['spec']['name']),[]).append((s['p'],len(s['hs'])))
for k,v in specs.items(): print(k,v)
