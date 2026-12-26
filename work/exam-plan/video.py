"""Exam-plan video (1080x1920): python3 work/exam-plan/video.py voice|stills|make   (assets in $W, see work/README.txt)
Each scene = [id, [(spoken, subtitle, pause)], html]. data-k="n": visible from sentence n on. data-k="n-m": from n to m.
.ph = picture hole (data-src, optional data-scroll="y0,y1" in source px, data-zoom)."""
import sys,os,json,subprocess,base64,html,random
import numpy as np, cv2
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W='/home/claude/w'; O=W+'/v'; os.makedirs(O,exist_ok=True)
FPS=30; BG=(0x0f,0x14,0x1b); GAP=.22
from schemes import svg  # inline schemes from cytology/figs.mjs
E=R+'/assets/embryology/'
def head(k,t): return f'<div class="k">{k}</div><h1>{t}</h1>'
def mcq(n,q,opts,ok,src=''):
    # question from sentence 0, answer from sentence n
    return f'<div class="card"><p class="q">{q}</p>'+''.join(f'<div class="o"><b>{"ABCDE"[i]}</b>{o}{f"<span class=ok data-k={n}><b>{chr(65+i)}</b>{o}<em>✓</em></span>" if i==ok else ""}</div>' for i,o in enumerate(opts))+'</div>'
def pic(src,h,labs=(),n=1,credit=''):
    L=''.join(f'<g data-k="{k}"><path d="M{x} {y}L{tx} {ty}"/><circle cx="{x}" cy="{y}" r="9"/><foreignObject x="{tx-350}" y="{ty-34}" width="700" height="68"><div class="lab"><span>{t}</span></div></foreignObject></g>' for k,t,x,y,tx,ty in labs)
    return f'<div class="pw" style="height:{h}px"><div class="ph" data-src="{src}" data-zoom="1"></div><svg width="940" height="{h}">{L}</svg></div>'+(f'<p class="cr">{credit}</p>' if credit else '')
def phone(src,y0=0,y1=0,cls=''): return f'<div class="phone {cls}"><div class="ph" data-src="{src}" data-scroll="{y0},{y1}"></div></div>'
row=lambda k,a,b:f'<div class="row" data-k="{k}"><b>{a}</b><span>{b}</span></div>'
P=W+'/ph/'
S=[
['intro',[('Cytology, histology and embryology. Three subjects, but only one exam.','Cytology, histology and embryology. Three subjects, but only one exam.',.1),
          ('Here is what to learn, where to find it, and a plan for every day until the middle of January.','',.3)],
 '<div class="mid"><img class="logo" src="LOGO"><h1 class="big">Cytology exam: your plan for January</h1><p class="sub" data-k="1">MU Varna · 1st year</p></div>'],
['parts',[('The syllabus has one hundred and fourteen questions.','The syllabus has 114 questions.',.1),
          ('One to forty-five are cytology: the cell, its organelles, the nucleus, and cell division.','1 to 45 are cytology: the cell, its organelles, the nucleus, and cell division.',.1),
          ('Forty-six to ninety-two are general histology: epithelium, connective tissue, cartilage, bone, blood, muscle and nerve.','46 to 92 are general histology: epithelium, connective tissue, cartilage, bone, blood, muscle and nerve.',.1),
          ('And ninety-three to one hundred fourteen are embryology: from the sperm and the egg to birth defects.','And 93 to 114 are embryology: from the sperm and the egg to birth defects.',.3)],
 head('One exam','114 questions')+'<div class="gap"></div>'+row(1,'1–45','<b>Cytology</b>cell, organelles, nucleus, division')+row(2,'46–92','<b>General histology</b>epithelium, connective tissue, cartilage, bone, blood, muscle, nerve')+row(3,'93–114','<b>General embryology</b>gametes to birth defects')],
['plan',[('On Mumen Anatomy, open Cytology, and then the exam checklist.','On Mumen Anatomy, open Cytology, then the exam checklist.',.1),
         ('Enter your exam date. You get fifteen learning days, and then four days of training.','Enter your exam date. You get 15 learning days, then 4 days of training.',.1),
         ('Most days have two chapters of cytology or histology, and one short chapter of embryology.','',.1),
         ('Tap a chapter to read it. Tick it when you know it.','',.3)],
 head('Step 1','Open the checklist')+phone(W+'/c_plan.png',0,2300)],
['list',[('Below the plan, you find all one hundred and fourteen questions, each with a link to its chapter.','Below the plan you find all 114 questions, each with a link to its chapter.',.1),
         ('Tick a question only when you can say the answer out loud.','',.3)],
 head('Step 2','Check every question')+phone(W+'/c_syl2.png',0,1500)],
['cyto',[('Part one: cytology.','Part 1: cytology.',.1),('Know every organelle, the membrane, and the three filaments of the cytoskeleton.','Know every organelle, the membrane, and the 3 filaments of the cytoskeleton.',.1),
         ('Draw the phases of mitosis from memory. If you can draw it, you can explain it.','',.3)],
 head('Questions 1–45','Cytology')+'<div data-k="1">'+row(1,'7 nm','<b>Actin filaments</b>shape and movement')+row(1,'10 nm','<b>Intermediate filaments</b>strength')+row(1,'25 nm','<b>Microtubules</b>transport and spindle')+'</div><div class="fig" data-k="2">'+svg('mitosis')+'</div>'],
['m1',[('Now you. A question from the games. Which junction lets molecules pass most easily from cell to cell?','Now you. A question from the games: which junction lets molecules pass most easily from cell to cell?',3.2),('It is the gap junction, also called nexus.','',.5)],
 head('From the Cyto Exam Arena','Test yourself')+mcq(1,'Which junction allows the easiest passage of molecules from cell to cell?',['Desmosome','Tight junction','Gap junction (nexus)','Hemidesmosome'],2)],
['m2',[('Next one. Which organelles contain catalase?','Next one. Which organelles contain catalase?',3),('Peroxisomes. The marker of lysosomes is acid phosphatase. Do not mix them up.','',.5)],
 head('From the Cyto Exam Arena','Test yourself')+mcq(1,'Amino-oxidase and catalase are characteristic enzymes for:',['Lysosomes','Mitochondria','Golgi complex','Peroxisomes'],3)],
['h1',[('Part two: histology. Here you must recognise real slides. Which epithelium is this?','Part 2: histology. Here you must recognise real slides. Which epithelium is this?',3),
       ('Many layers, and flat cells at the surface: stratified squamous epithelium. This is the oesophagus.','',.6)],
 head('Questions 46–92','Which epithelium?')+pic(P+'esoph.jpg',688,[(1,'stratified squamous epithelium',470,60,560,-55),(1,'connective tissue',200,395,330,745)])+'<p class="hint" data-k="1">Many layers, flat on top. Oesophagus, H&amp;E</p>'],
['h2',[('And this one, in the small intestine?','',3),
       ('One layer of tall cells: simple columnar epithelium. The pale round cells are goblet cells.','',.6)],
 head('Questions 46–92','And this one?')+pic(P+'small.jpg',612,[(1,'simple columnar epithelium',450,250,560,-55),(1,'goblet cell',212,337,300,670)])+'<p class="hint" data-k="1">One layer of tall cells. Small intestine, H&amp;E</p>'],
['h3',[('Look at the bottom of this slide, from the trachea. Which tissue is it?','',3),
       ('Cells in small holes, in a smooth matrix without vessels: hyaline cartilage. At the top you see pseudostratified epithelium with cilia.','',.6)],
 head('Questions 46–92','What is at the bottom?')+pic(P+'trachea.jpg',800,[(1,'hyaline cartilage',560,745,470,858),(1,'pseudostratified epithelium',620,40,560,-55)])+'<p class="hint" data-k="1" style="margin-top:104px">Cells in lacunae, no vessels. Trachea, H&amp;E</p>'],
['h4',[('Two tissues lie side by side in the wall of the heart. Can you name both?','',3),
       ('On the left, cardiac muscle. On the right, white adipose tissue. The fat cells look empty.','',.6)],
 head('Questions 46–92','Name both tissues')+pic(P+'heart.jpg',557,[(1,'cardiac muscle',205,400,300,-55),(1,'white adipose tissue',740,360,620,615)])+'<p class="hint" data-k="1">Fat cells look empty. Heart wall, H&amp;E</p>'],
['m3',[('A question on cells. Which cells make histamine and heparin?','',3),('Mast cells, and basophils in the blood.','',.5)],
 head('From the Cyto Exam Arena','Test yourself')+mcq(1,'Histamine and heparin are produced by:',['Plasma cells','Mast cells and basophils','Fibroblasts','Eosinophils'],1)],
['emb',[('Part three: embryology. Learn it as a story.','Part 3: embryology. Learn it as a story.',.1),('Day one: the zygote, with two pronuclei.','Day 1: the zygote, with two pronuclei.',.2),
        ('Day five: the blastocyst. The outer cells build the placenta, the inner cells build the embryo.','Day 5: the blastocyst. The outer cells build the placenta, the inner cells build the embryo.',.2),
        ('Week three: the embryonic disc, with its germ layers.','Week 3: the embryonic disc, with its germ layers.',.4)],
 head('Questions 93–114','Embryology')+f'<div class="two"><div data-k="1"><div class="pw" style="height:440px"><div class="ph" data-src="{E}d1.webp" data-k="1"></div></div><p class="hint">Day 1 · zygote</p></div><div data-k="2"><div class="pw" style="height:440px"><div class="ph" data-src="{E}d5.webp" data-k="2"></div></div><p class="hint">Day 5 · blastocyst</p></div></div><div data-k="3"><div class="pw" style="height:560px"><div class="ph" data-src="{E}trilam.webp" data-k="3"></div><svg width="940" height="560"><g><path d="M430 268L330 400"/><circle cx="430" cy="268" r="9"/><foreignObject x="30" y="396" width="600" height="68"><div class="lab"><span>embryonic disc</span></div></foreignObject></g></svg></div><p class="hint">Week 3 · human embryo under the microscope</p></div><p class="cr" data-k="1">Pictures: NinaSes (CC BY-SA 4.0), Ed Uthman (CC BY 2.0), Wikimedia Commons, edited</p>'],
['m4',[('Your turn. With what does gastrulation begin?','',3),('With the primitive streak, in week three.','With the primitive streak, in week 3.',.5)],
 head('From the Cyto Exam Arena','Test yourself')+mcq(1,'Gastrulation begins with the formation of the:',['Notochord','Neural tube','Somites','Primitive streak'],3)],
['train',[('Learning is half of it. The other half is training, in the Cyto Exam Arena.','',.1),('Do the test questions every day, and go back to your mistakes.','',.2)],
 head('Step 3','Train the test')+phone(W+'/c_mcq.png')],
['wr',[('Write definitions in full sentences.','',.3)],head('Step 3','Train the written part')+phone(W+'/c_written.png')],
['or',[('And let the exam draw choose your oral topics. Answer them out loud, as if the professor sits in front of you.','',.3)],head('Step 3','Train the oral')+phone(W+'/c_oral.png')],
['daily',[('So this is your day.','',.1),('Repeat yesterday’s must-know points.','Repeat yesterday’s must-know points.',.1),('Read today’s chapters.','',.1),('Answer their questions without looking.','',.1),('Then ten minutes of Cyto Anki, and fifteen test questions.','Then 10 minutes of Cyto Anki, and 15 test questions.',.3)],
 head('Every day','Four small steps')+'<div class="gap"></div>'+row(1,'1','<b>Repeat</b>yesterday’s must-know points')+row(2,'2','<b>Read</b>today’s chapters, pictures first')+row(3,'3','<b>Answer</b>without looking')+row(4,'4','<b>Train</b>10 min Cyto Anki + 15 questions')],
['end',[('Start with day one today. One day at a time, and in January you walk in prepared.','Start with day 1 today. One day at a time, and in January you walk in prepared.',.2),('Good luck.','Good luck!',1.6)],
 '<div class="mid"><img class="logo" src="LOGO"><h1 class="big">Start with day 1 today</h1><p class="sub">Cytology → Exam checklist</p><p class="url">mumen313.github.io/mumen-anatomy</p></div>'],
]
CSS='''@font-face{font-family:IS;src:url(data:font/woff2;base64,SERIF)}*{box-sizing:border-box}html,body{margin:0;background:transparent;width:1080px;height:1920px;overflow:hidden;font-family:"Source Sans 3";color:#fff}
#s{position:absolute;inset:0;padding:165px 70px 0}.k{color:#e0b100;font-weight:700;font-size:38px}h1{font-family:IS;font-weight:400;font-size:98px;line-height:1.02;margin:6px 0 44px}
.mid{position:absolute;inset:380px 80px auto;text-align:center}.logo{width:300px;border-radius:50%}.big{font-size:128px;margin:50px 0 30px}.sub{font-size:48px;color:#c9d3dd;margin:0}.url{color:#e0b100;font-weight:700;font-size:46px}
.gap{height:40px}.row{display:grid;grid-template-columns:230px 1fr;align-items:center;gap:20px;background:#1b2530;border-radius:28px;padding:36px 36px;margin-bottom:28px;min-height:200px}.row>b{font-family:IS;font-weight:400;font-size:74px;color:#e0b100;white-space:nowrap}.row span{font-size:42px;line-height:1.25;color:#c9d3dd}.row span b{display:block;color:#fff;font-size:52px}
.daily .row{grid-template-columns:90px 1fr}
.card{background:#fff;color:#16202c;border-radius:32px;padding:46px 44px}.q{font-size:56px;font-weight:700;line-height:1.2;margin:0 0 36px}.o{position:relative;font-size:46px;border:3px solid #d9dee4;border-radius:20px;padding:26px 28px;margin-top:20px;line-height:1.2}.o b{display:inline-block;width:66px;color:#7a5d00}.ok{position:absolute;inset:-3px;background:#2e7d4f;color:#fff;border-radius:20px;padding:26px 28px}.ok b{color:#fff}.ok em{position:absolute;right:30px;font-style:normal;font-weight:700}
.phone{height:1240px;border:12px solid #2a3440;border-radius:56px;margin:0 40px}.phone .ph{height:100%;border-radius:44px}
.pw{position:relative;width:940px;margin-top:110px}.ph{width:100%;height:100%;border-radius:18px;box-shadow:0 0 0 40px #0f141b;clip-path:inset(0)}.pw svg{position:absolute;left:0;top:0;overflow:visible}.pw path{stroke:#e0b100;stroke-width:5}.pw circle{fill:#e0b100;stroke:#fff;stroke-width:4}
.lab{text-align:center;line-height:68px}.lab span{display:inline-block;background:#0f141b;border:3px solid #e0b100;border-radius:34px;padding:0 28px;font-size:40px;font-weight:700;white-space:nowrap;line-height:60px}
.hint{font-size:44px;line-height:1.25;margin:94px 0 0;color:#e6ebf0;text-align:center}.two{display:grid;grid-template-columns:1fr 1fr;gap:30px}.two .pw,.emb .pw{width:auto;margin-top:0}.emb .hint{margin:14px 0 22px;font-size:38px}.cr{font-size:24px;color:#aeb9c4;margin:0;text-align:center}
.fig{background:#fff;border-radius:28px;padding:24px;margin-bottom:34px}.fig svg{display:block;width:100%;height:auto;max-height:560px}'''
def voice():
    import soundfile as sf
    from kokoro_onnx import Kokoro
    k=Kokoro('/home/claude/vid/models/kokoro-v1.0.onnx','/home/claude/vid/models/voices-v1.0.bin');D={}
    fix=lambda t:t.replace('oesophagus','esophagus')
    for sid,ss,_ in S:
        for i,(say,_,_) in enumerate(ss):
            a,sr=k.create(fix(say),voice='am_michael',speed=1.0,lang='en-us');nz=np.where(np.abs(a)>.01)[0];a=a[max(0,nz[0]-240):nz[-1]+1800];sf.write(f'{O}/{sid}_{i}.wav',a,sr);D[f'{sid}_{i}']=len(a)/sr
    json.dump(D,open(O+'/d.json','w'));print('voice',sum(D.values()))
def stills():
    from playwright.sync_api import sync_playwright
    b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
    css=CSS.replace('SERIF',b64(R+'/assets/fonts/instrument-serif-latin-400-normal.woff2'));logo='data:image/png;base64,'+b64(R+'/assets/logo-180.png');G={}
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':1920})
        for sid,ss,h in S:
            g.set_content(f'<style>{css}</style><div id="s" class="{sid}">{h.replace("LOGO",logo)}</div>');g.wait_for_timeout(150)
            G[sid]=g.evaluate('''()=>[...document.querySelectorAll('.ph')].map(e=>{const r=e.getBoundingClientRect();return{...e.dataset,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}})''')
            bottom=g.evaluate("Math.max(...[...document.querySelectorAll('#s *')].map(e=>e.getBoundingClientRect().bottom))")
            if bottom>1670: print('LOW',sid,bottom)
            for i in range(len(ss)):
                g.evaluate('''k=>document.querySelectorAll('[data-k]').forEach(e=>{const[a,b]=e.dataset.k.split('-').map(Number);e.style.visibility=k>=a&&(b===undefined||k<=b)?'inherit':'hidden'})''',i)
                g.screenshot(path=f'{O}/{sid}_{i}.png',omit_background=True)
        b.close()
    json.dump(G,open(O+'/g.json','w'))
def chunks(t,dur):
    w=t.split();n=max(1,-(-len(t)//62));L=len(t)/n;out=[];c=''
    for x in w:
        if c and len(c)+len(x)/2>L and len(out)<n-1: out.append(c);c=x
        else: c=(c+' '+x).strip()
    out.append(c);T=0;r=[]
    for c in out: d=dur*len(c)/sum(map(len,out));r.append((T,T+d,c));T+=d
    return r
def make(only=None):
    from PIL import Image,ImageDraw,ImageFont
    D=json.load(open(O+'/d.json'));G=json.load(open(O+'/g.json'));F=ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/ofl/sourcesans3/SourceSans3[wght].ttf',50);F.set_variation_by_axes([600])
    def sub(t):
        im=Image.new('L',(1080,190),0);d=ImageDraw.Draw(im);L=[];c=''
        for x in t.split():
            if d.textlength((c+' '+x).strip(),font=F)>940: L.append(c);c=x
            else: c=(c+' '+x).strip()
        L.append(c)
        if len(L)>2: print('3 lines:',t)
        for i,l in enumerate(L): d.text((540,(40 if len(L)>1 else 70)+i*62),l,font=F,fill=255,anchor='mm')
        return np.array(im)
    ff=None if only else subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','25','-pix_fmt','yuv420p',O+'/silent.mp4'],stdin=subprocess.PIPE)
    T=0;aud=[];prev=None
    for sid,ss,_ in S:
        dur=[D[f'{sid}_{i}']+GAP+p for i,(_,_,p) in enumerate(ss)];st=np.cumsum([0]+dur);tot=st[-1]
        for i in range(len(ss)): aud.append((T+st[i]+.12,f'{sid}_{i}'))
        T+=round(tot*FPS)/FPS
        if only and sid not in only: continue
        ov=[]
        for i in range(len(ss)):
            a=cv2.cvtColor(cv2.imread(f'{O}/{sid}_{i}.png',-1),cv2.COLOR_BGRA2RGBA);al=cv2.merge([a[:,:,3]]*3);ov.append((a[:,:,:3],al,255-al))
        ph=[]
        for g in G[sid]:
            im=cv2.cvtColor(cv2.imread(g['src']),cv2.COLOR_BGR2RGB)
            if 'scroll' in g: s=g['w']/im.shape[1];im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
            ph.append((g,im))
        def comp(i,t):
            f=np.empty((1920,1080,3),np.uint8);f[:]=BG
            for g,im in ph:
                if int(g.get('k',0))>i: continue
                x,y,w,h=g['x'],g['y'],g['w'],g['h']
                if 'scroll' in g:
                    y0,y1=map(float,g['scroll'].split(','));u=min(1,max(0,(t-1.2)/max(.1,tot-2.4)));u=u*u*(3-2*u);yy=int(y0+(y1-y0)*u);p=im[yy:yy+h];f[y:y+p.shape[0],x:x+w]=p[:,:w]
                else:
                    z=1.0;s=max(w/im.shape[1],h/im.shape[0])
                    if 'zoom' in g and len(st)>2: u=min(1,t/max(.1,st[1]-.3));z=1+.1*(1-u*u*(3-2*u))
                    M=np.float32([[s*z,0,w/2-s*z*im.shape[1]/2],[0,s*z,h/2-s*z*im.shape[0]/2]]);f[y:y+h,x:x+w]=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
            c,a,ia=ov[i];return cv2.add(cv2.multiply(f,ia,scale=1/255),cv2.multiply(c,a,scale=1/255))
        subs=[(st[i]+a+.1,st[i]+b+.1,sub(c)) for i,(say,sb,_) in enumerate(ss) for a,b,c in chunks(sb or say,D[f'{sid}_{i}'])]
        moving=any('scroll' in g or 'zoom' in g for g,_ in ph);cache={}
        def base(i,t):
            if moving and not (all('zoom' in g for g,_ in ph) and t>st[1]): return comp(i,t)
            if i not in cache: cache[i]=comp(i,t)
            return cache[i]
        ts=[j/FPS for j in range(round(tot*FPS))]
        if only: ts=[st[i+1]-.3 for i in range(len(ss))]
        for t in ts:
            i=max(k for k in range(len(ss)) if st[k]<=t+1e-6);f=base(i,t);e=t-st[i]
            if i and e<.3: f=cv2.addWeighted(base(i-1,t),1-e/.3,f,e/.3,0)
            f=f.copy()
            if ss[i][2]>=2.9:   # thinking time
                u=(e-D[f'{sid}_{i}']-.1)/(ss[i][2])
                if 0<u<1: cv2.rectangle(f,(290,1690),(790,1700),(42,52,64),-1);cv2.rectangle(f,(290,1690),(int(290+500*(1-u)),1700),(224,177,0),-1)
            for a,b,m in subs:
                if a<=t<b: r=f[1680:1870];r[:]=np.where(m[:,:,None]>0,cv2.max(r,cv2.merge([m]*3)),r)
            if prev is not None and t<.27 and not only: f=cv2.addWeighted(prev,1-t/.27,f,t/.27,0)
            if only: cv2.imwrite(f'{O}/st_{sid}_{i}.jpg',f[:,:,::-1])
            else: ff.stdin.write(f.tobytes())
            last=f
        prev=last
    print('length',T)
    if only: return
    ff.stdin.close();ff.wait();import soundfile as sf;m=np.zeros(int(T*24000)+24000)
    for t,k in aud: a,_=sf.read(f'{O}/{k}.wav');i=int(t*24000);m[i:i+len(a)]+=a
    sf.write(O+'/v.wav',m[:int(T*24000)],24000);out=R+'/assets/promo/cytology-exam-plan.mp4'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',O+'/silent.mp4','-i',O+'/v.wav','-af','loudnorm=I=-16:TP=-1.5','-c:v','copy','-c:a','aac','-b:a','128k','-ar','48000','-movflags','+faststart','-shortest',out],check=True)
    print(os.path.getsize(out)/1e6,'MB')
{'voice':voice,'stills':stills,'make':make,'test':lambda:make([s[0] for s in S])}[sys.argv[1]]()
