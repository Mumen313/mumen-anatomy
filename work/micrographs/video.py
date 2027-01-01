"""How to use the "See the real micrographs" box (1080x1920): python3 work/micrographs/video.py voice|stills|test|make
Engine = work/exam-plan/video.py plus: data-pos (phone scroll position per sentence) and .tap (finger tap, data-k sentence, data-t seconds).
Leeds pictures are (c) University of Leeds, all rights reserved: never film them. The page is a simplified drawing, all pictures are our own.
Needs $W/idx.png and $W/epi.png (phone screenshots, 836 px wide, of cytology/ and cytology/epithelium-covering/) and $W/ph/small.jpg (tools/histology-guide/photos.py)."""
import sys,os,json,subprocess,base64,html,random,math,re
import numpy as np, cv2
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W='/home/claude/w'; O=W+'/m'; os.makedirs(O,exist_ok=True)
FPS=30; BG=(0x0f,0x14,0x1b); GAP=.14
sys.path.insert(0,R+'/work/exam-plan')
from schemes import svg
def head(k,t): return f'<div class="k">{k}</div><h1>{t}</h1>'
def phone(src,pos,taps=''): return f'<div class="phone"><div class="ph" data-src="{src}" data-pos="{pos}"></div>{taps}</div>'
def tap(x,y,k,t): return f'<i class="tap" data-k="{k}" data-t="{t}"></i>' if x=='P' else f'<i class="tap" data-k="{k}" data-t="{t}" style="left:{x}px;top:{y}px"></i>'
def crop(s,x,y,w,h): return re.sub(r'viewBox="[^"]*"',f'viewBox="{x} {y} {w} {h}"',s,count=1)
C='#fbdce8';CS='#b2275f';NU='#6b3fa0';ND='#4a1f73'
def sv(w,h,b): return f'<svg viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg">{b}</svg>'
# blood cells, same style as cytology/figs.mjs; radius relative to a red cell of 22
RBC='<circle r="22" fill="#f28b82"/><circle r="10" fill="#f9bdb6"/>'
NEU=f'<circle r="36" fill="#fbd3e0"/><path d="M-16 -8 L-4 -16 L10 -8 L14 8 L0 15" stroke="{ND}" stroke-width="4" fill="none"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{ND}"/>' for x,y,r in [(-16,-7,8.5),(-3,-16,8),(11,-8,8.5),(13,9,8),(-1,15,7.5)])
LYM=f'<circle r="25" fill="#bee3f8"/><circle r="20.5" fill="{ND}"/>'
MON=f'<circle r="46" fill="#dbe3ee"/><path d="M-22 -20 C2 -36 34 -20 32 4 C31 24 10 34 0 26 C-8 19 8 10 2 0 C-4 -9 -18 -4 -24 -8 C-29 -12 -27 -17 -22 -20z" fill="{NU}"/>'
PLT='<circle cx="-9" cy="-3" r="5" fill="#9f7aea"/><circle cx="7" cy="6" r="4.5" fill="#9f7aea"/><circle cx="6" cy="-10" r="4" fill="#9f7aea"/>'
def at(x,y,g,s=1): return f'<g transform="translate({x} {y}) scale({s})">{g}</g>'
def smear(w,h,cells,seed=3):
    rnd=random.Random(seed);P=[(x,y,r) for x,y,r,_ in cells];out=''
    for _ in range(6000):
        x,y=rnd.uniform(0,w),rnd.uniform(0,h)
        if all(math.hypot(x-a,y-b)>r+25 for a,b,r in P): P.append((x,y,22));out+=at(round(x,1),round(y,1),RBC)
    return f'<svg viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg"><rect width="{w}" height="{h}" fill="#fffaf7"/>{out}'+''.join(at(x,y,g) for x,y,_,g in cells)+'</svg>'
SM1=smear(620,400,[(170,150,38,NEU),(450,255,28,LYM)],3)
SM2=smear(620,520,[(175,165,38,NEU),(430,350,48,MON)],8)
def lab(t,x,y,k): return f'<div class="lb" data-k="{k}" style="left:{x}%;top:{y}%">{t}</div>'
NOTE='<p class="cr">Simplified drawing of the page, not the original pictures</p>'
def mock(title,body,over='',menu=True): return f'<div class="phone mk"><div class="bar">The Histology Guide</div>'+('<div class="sec">☰&nbsp; In this section<em>⌄</em></div>' if menu else '')+f'<div class="in"><h2>{title}</h2>{body}</div>{over}</div>{NOTE}'
EP=svg('epith');CT=svg('ct')
ep=lambda x,y:crop(EP,x+3,y+4,144,121)
cub=sv(144,121,''.join(f'<rect x="{5+i*26.8}" y="{y}" width="26.8" height="28" fill="{C}" stroke="{CS}"/><circle cx="{18.4+i*26.8}" cy="{y+14}" r="7" fill="{NU}"/>' for y in (50,78) for i in range(5))+f'<rect x="5" y="109" width="134" height="4" fill="{CS}"/>')
ker=sv(144,121,''.join(f'<path d="M5 {y} q16 -5 33.5 0 t33.5 0 t33.5 0 t33.5 0" stroke="#d9822b" stroke-width="5" fill="none"/>' for y in (14,22,30,38))+''.join(f'<rect x="{5+i*26.8}" y="{y}" width="26.8" height="{h}" fill="{C}" stroke="{CS}"/><ellipse cx="{18.4+i*26.8}" cy="{y+h/2}" rx="7" ry="{r}" fill="{NU}"/>' for y,h,r in ((45,13,2.5),(58,19,5),(77,31,8)) for i in range(5))+f'<rect x="5" y="109" width="134" height="4" fill="{CS}"/>')
three=f'<div class="t3">{crop(EP,8,88,144,40)}{crop(EP,168,64,144,64)}{crop(EP,328,30,144,98)}</div>'
qs='<ol class="q3"><li>How many layers?</li><li>Which cell shape?</li><li>What is on the surface?</li></ol>'
fib=sv(360,200,'<path d="M10 60 Q180 10 350 70 M10 150 Q180 190 350 130" stroke="#ea7aa3" stroke-width="14" fill="none" opacity=".75"/>'+f'<path d="M60 105 Q180 50 300 105 Q180 160 60 105z" fill="{C}" stroke="{CS}" stroke-width="2"/><ellipse cx="180" cy="105" rx="38" ry="13" fill="{NU}"/>')
t=lambda x,y,s:f'<text x="{x}" y="{y}" font-size="17" font-weight="700" text-anchor="middle" fill="#2d2238" font-family="Source Sans 3">{s}</text>'
mmp=sv(420,190,'<path d="M30 60 q-8 50 22 66 q46 16 62 -20 q10 -52 -36 -58 q-36 -4 -48 12z" fill="#fefcbf" stroke="#b7791f" stroke-width="2"/><ellipse cx="82" cy="82" rx="17" ry="13" fill="#6b3fa0"/><circle cx="52" cy="98" r="7" fill="#c53030"/>'+'<circle cx="210" cy="88" r="42" fill="#f6ad55" stroke="#c05621" stroke-width="2"/><circle cx="210" cy="88" r="13" fill="#6b3fa0"/>'+''.join(f'<circle cx="{210+28*math.cos(a*.57):.1f}" cy="{88+28*math.sin(a*.57):.1f}" r="5.5" fill="#7b341e"/>' for a in range(11))+f'<ellipse cx="345" cy="88" rx="50" ry="36" fill="#e9d8fd" stroke="{NU}" stroke-width="2"/><circle cx="322" cy="88" r="18" fill="{NU}"/>'+t(74,172,'macrophage')+t(210,172,'mast cell')+t(345,172,'plasma cell'))
fbs=sv(420,190,'<path d="M15 50 Q70 20 125 50 M15 82 Q70 52 125 82 M15 114 Q70 84 125 114" stroke="#ea7aa3" stroke-width="15" fill="none"/>'+'<path d="M160 40 L260 120 M165 110 L255 35 M205 25 L215 130 M155 75 L265 80" stroke="#2d3748" stroke-width="3" fill="none"/>'+'<path d="M295 50 Q345 20 400 60 M295 110 Q350 130 400 85 M330 30 L370 125" stroke="#2c7a7b" stroke-width="6" fill="none"/>'+t(70,172,'collagen')+t(210,172,'reticular')+t(345,172,'elastic'))
ela=sv(420,170,'<path d="M110 45 q12 -26 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" stroke="#2c7a7b" stroke-width="9" fill="none"/><path d="M30 120 H390" stroke="#2c7a7b" stroke-width="7"/><path d="M50 105 L30 120 L50 135 M370 105 L390 120 L370 135" stroke="#2c7a7b" stroke-width="7" fill="none"/>')
rr=random.Random(4)
ecm=sv(420,180,'<rect width="420" height="180" rx="14" fill="#e6f4fb"/>'+''.join(f'<path d="M{x} 30 V150" stroke="#805ad5" stroke-width="5"/>'+''.join(f'<path d="M{x-26} {y-6} L{x} {y} L{x+26} {y-6}" stroke="#b794f4" stroke-width="3" fill="none"/>' for y in range(42,150,13)) for x in (70,210,350))+''.join(f'<path d="M{x} {y} q-9 13 0 17 q9 -4 0 -17z" fill="#3182ce"/>' for x,y in [(125,30),(150,70),(122,110),(155,140),(265,45),(290,85),(262,125),(20,90),(400,100),(290,20),(30,20),(398,30)]))
bl=crop(EP,168,70,144,58).replace(f'height="4" fill="{CS}"',f'height="7" fill="#e0b100"')
con=sv(420,200,'<path d="M110 10 V150 a30 30 0 0 0 60 0 V10z" fill="#fff" stroke="#a0aec0" stroke-width="4"/><path d="M112 40 H168 V92 H112z" fill="#f6e05e"/><path d="M112 92 H168 V99 H112z" fill="#cbd5e0"/><path d="M112 99 H168 V150 a28 28 0 0 1 -56 0z" fill="#e53e3e"/>'+'<path d="M172 66 H215 M172 130 H215" stroke="#4a5568" stroke-width="2"/>'+t(252,72,'plasma').replace('17','22')+t(275,136,'blood cells').replace('17','22'))
icons=lambda g,w=200,h=120:sv(w,h,g)
def tour(k,title,btn,rows):
    pills=''.join(f'<span class="pl">{b} ↗'+''.join(f'<span class="pl on" data-k="{i}-{i}">{b} ↗</span>{tap('P',0,i,.3)}' for i,r in enumerate(rows) if r[0]==j)+'</span>' for j,b in enumerate(btn))
    cards=''.join(f'<div class="lc" data-k="{i}-{i}"><div class="dw">{r[1]}</div><p><b>{r[2]}</b>{r[3]}</p></div>' for i,r in enumerate(rows))
    return head(k,title)+f'<div class="lbox"><p>🔬 <b>See the real micrographs</b></p>{pills}</div><div class="cards">{cards}</div>'
S=[
['intro',[('You have read the chapter. But would you recognise the tissue under the microscope?','',.1),('Here is how to train exactly that, step by step, with real micrographs.','',.3)],
 '<div class="mid"><img class="logo" src="LOGO"><h1 class="big">Read real micrographs</h1><p class="sub" data-k="1">Where to click and what to learn</p></div>'],
['open',[('Open Cytology, scroll down, and choose your chapter.','',.3)],head('Step 1','Choose a chapter')+phone(W+'/idx.png','9300,10700',tap(400,485,0,2.5))],
['box',[('Under the chapter video you find this box: See the real micrographs.','Under the chapter video you find this box: “See the real micrographs”.',.1),('Every button opens one page of the Histology Guide, from the University of Leeds.','Every button opens one page of The Histology Guide, University of Leeds.',.3)],
 head('Step 2','Find the box')+phone(W+'/epi.png','900,2150,2150','<div class="ring" data-k="1" style="left:32px;top:465px;width:772px;height:560px"></div>'+tap(248,948,1,3.6))],
['first',[('The page opens in a new tab. The first time, it asks about cookies.','',.1),('Tap Options, leave the boxes empty, then tap Save and close.','Tap “Options”, leave the boxes empty, then tap “Save and close”.',.4)],
 head('Step 3','The first visit')+mock('White Blood cells','<div class="ln"></div><div class="ln s"></div><div class="ln"></div><div class="ln s"></div>',
  '<div class="ck" data-k="0-0"><h3>Tell us whether you accept cookies</h3><span class="b1">I’m ok with that</span><span class="b2">Options</span></div><div class="ck op" data-k="1"><h3>Your privacy options</h3><p>▢&nbsp; Measure website use</p><p>▢&nbsp; Marketing</p><span class="b1">Save and close</span></div>'+tap(458,1060,0,4.0)+tap(200,1060,1,3.0))],
['label',[('Look at the picture first, not at the text. Under some pictures you read: click image to show or hide labels.','Look at the picture first, not at the text. Under some pictures you read: “Click image to show/hide labels”.',.1),('Do not click yet. Name what you see, out loud.','',.7),('Now tap the picture, and the labels appear. Tap again, and they are gone.','',.4)],
 head('Step 4','Name it, then tap')+mock('Mystery Cells',f'<div class="im">{SM1}{lab("Neutrophil",27,54,2)}{lab("Lymphocyte",72,77,2)}</div><p class="cp">Click image to show/hide labels</p><div class="ln"></div><div class="ln s"></div><div class="say" data-k="1-1">🗣 “This one has several lobes …”</div>',tap(418,560,2,.5))],
['epi',[('Now three examples. Covering epithelia: start with the last button, Classifying epithelia. How many layers? Which cell shape? And what is on the surface?','Now 3 examples. Covering epithelia: start with the last button, “Classifying epithelia”. How many layers? Which cell shape? And what is on the surface?',.05),
 ('Simple: one layer. Flat, cuboidal, or columnar.','',.05),('Stratified: two or more layers, for protection.','Stratified: 2 or more layers, for protection.',.05),('Pseudostratified: only one layer, but the nuclei stand at different heights.','',.05),('Stratified cuboidal: usually two layers, in larger gland ducts.','Stratified cuboidal: usually 2 layers, in larger gland ducts.',.05),('Transitional: the urinary tract, with round cells on top.','',.05),('Keratin: the skin, with flat, dead cells on top.','',.3)],
 tour('Example 1 · Chapter 13','Covering epithelia',['Simple epithelia','Stratified epithelia','Pseudostratified','Stratified cuboidal','Transitional','Keratin','Classifying epithelia'],
  [(6,qs,'Classifying','the three questions'),(0,three,'Simple','one layer'),(1,ep(165,170),'Stratified','2 or more layers, protects'),(2,ep(5,170),'Pseudostratified','one layer, nuclei at different heights'),(3,cub,'Stratified cuboidal','usually 2 layers, larger gland ducts'),(4,ep(325,170).replace('dome (umbrella) cells',''),'Transitional','urinary tract, round cells on top'),(5,ker,'Keratin','skin, flat dead cells on top')])],
['try',[('Try it. Which epithelium is this?','',2.9),('One layer, tall cells, and pale goblet cells: simple columnar epithelium.','',.2),('On the classifying page, tap have a go yourself, for six more pictures with answers.','On the classifying page, tap “have a go yourself” for 6 more pictures with answers.',.3)],
 head('Your turn','Which epithelium?')+f'<div class="pw"><div class="ph" data-src="{W}/ph/small.jpg" data-zoom="1"></div><svg width="940" height="612"><g data-k="1"><path d="M450 250L560 -50"/><circle cx="450" cy="250" r="9"/><foreignObject x="210" y="-84" width="700" height="68"><div class="lab"><span>simple columnar epithelium</span></div></foreignObject><path d="M212 337L300 670"/><circle cx="212" cy="337" r="9"/><foreignObject x="-50" y="636" width="700" height="68"><div class="lab"><span>goblet cell</span></div></foreignObject></g></svg></div><p class="hint" data-k="1">One layer · tall cells · goblet cells</p><div class="ans" data-k="2"><span>have a go yourself</span><em>→</em><span class="bl">Click to see the answer</span></div>'],
['ct',[('Connective tissue. The first button shows the cells together. Name them with the labels off.','',.05),('Fibroblasts are spindle shaped, and make the fibres.','Fibroblasts are spindle-shaped and make the fibres.',.05),('Macrophages, mast cells, plasma cells: with a short film of a macrophage eating.','',.05),('Fibres: collagen, reticular, and elastic.','',.05),('Elastin: it lets the tissue spring back.','',.05),('Extracellular matrix: the ground substance, that holds water.','Extracellular matrix: the ground substance that holds water.',.05),('And the basal lamina: the thin layer under every epithelium.','',.3)],
 tour('Example 2 · Chapter 16','Connective tissue',['Cells in connective tissue','Fibroblasts','Macrophages, mast cells, plasma cells','Fibres','Elastin','Extracellular matrix','Basal lamina'],
  [(0,crop(CT,5,5,470,240),'Cells','one picture, labels off first'),(1,fib,'Fibroblasts','spindle-shaped, make the fibres'),(2,mmp,'Three cells','plus a short film of a macrophage'),(3,fbs,'Fibres','collagen, reticular, elastic'),(4,ela,'Elastin','stretches and springs back'),(5,ecm,'Extracellular matrix','ground substance holds water'),(6,bl,'Basal lamina','the thin layer under the epithelium')])],
['blood',[('Blood. First its content: plasma and cells.','',.05),('Red cells have no nucleus, and a pale centre.','',.05),('White cells: look at the shape of the nucleus, and compare the size with a red cell.','',.05),('Platelets are tiny pieces, without a nucleus.','Platelets are tiny pieces without a nucleus.',.05),('And now the best button: Mystery cells. Six pictures, and the labels are hidden.','And now the best button: “Mystery cells”. 6 pictures, and the labels are hidden.',.3)],
 tour('Example 3 · Chapter 24','Blood',['Content of blood','Red blood cells','White blood cells','Platelets','Mystery cells – self test'],
  [(0,con,'Content of blood','plasma and cells'),(1,icons(at(45,60,RBC)+at(100,60,RBC)+at(155,60,RBC)),'Red blood cells','no nucleus, pale centre'),(2,icons(at(30,70,RBC)+at(98,70,NEU)+at(170,70,LYM)+at(250,68,MON),305,140),'White blood cells','nucleus shape + size'),(3,icons(at(60,60,RBC)+at(135,60,PLT)),'Platelets','tiny pieces, no nucleus'),(4,SM1,'Mystery cells','6 pictures, labels hidden')])],
['myst',[('So, which two white cells are these?','So, which 2 white cells are these?',3),('Several lobes: a neutrophil. Very large, with a kidney shaped nucleus: a monocyte.','Several lobes: a neutrophil. Very large, with a kidney-shaped nucleus: a monocyte.',.5)],
 head('Your turn','Name both white cells')+f'<div class="im bigim">{SM2}{lab("Neutrophil",28,46,1)}{lab("Monocyte",69,83,1)}</div><p class="cr">Own drawing, Mumen Anatomy</p><p class="hint" style="margin-top:50px" data-k="1">Several lobes → neutrophil<br>Largest cell, kidney-shaped nucleus → monocyte</p>'],
['quiz',[('At the end, open the menu, In this section, and choose the quiz. Type the missing words, and tap Check.','At the end, open the menu “In this section” and choose the quiz. Type the missing words and tap “Check”.',.4)],
 head('Step 5','Take the quiz')+mock('Blood Quiz','<p class="gp">Fill in the missing words</p><div class="gl"><i></i><b></b><i></i></div><div class="gl"><b></b><i></i><i></i></div><div class="gl"><i></i><i></i><b></b></div><div class="gl"><b></b><i></i></div><span class="chk">✓ Check</span>',tap(418,135,0,1.3)+tap(150,918,0,5.3))],
['back',[('Then come back to Mumen Anatomy, and rate how well you know the chapter.','',.4)],head('Step 6','Rate yourself')+phone(W+'/epi.png','2150,2500',tap(643,843,0,2.9))],
['end',[('So remember. Look. Name it. Tap. And say why.','',.3),('Five minutes for every chapter. Good luck!','5 minutes for every chapter. Good luck!',1.3)],
 head('Every chapter, 5 minutes','Look. Name. Tap. Why?')+'<div class="four"><div><b>1</b>Look at the picture</div><div><b>2</b>Name it out loud</div><div><b>3</b>Tap for the labels</div><div><b>4</b>Say why</div></div><div class="ft" data-k="1"><img src="LOGO"><p>Cytology → your chapter<br><b>mumen313.github.io/mumen-anatomy</b></p></div>'],
]
X='''.phone{position:relative;overflow:hidden;height:1290px}.ph{display:block}.tap{position:absolute;width:0;height:0}.ring{position:absolute;border:7px solid #e0b100;border-radius:34px}
.mk{background:#fff;color:#1d1d1d;height:1230px}.bar{background:#c70000;font-size:42px;padding:20px 32px}.bar{color:#fff}.sec{background:#efedeb;font-size:36px;padding:20px 32px}.sec em{float:right;font-style:normal}.in{padding:26px 40px}.in h2{font-family:IS;font-weight:400;font-size:74px;text-align:center;margin:6px 0 30px}
.ln{height:20px;background:#dcdcdc;border-radius:10px;margin:28px 0}.ln.s{width:70%}.ck{position:absolute;left:0;right:0;bottom:0;background:#0b0304;color:#fff;padding:36px 36px 110px;height:400px}.ck h3{font-size:46px;margin:0 0 40px;font-weight:600}.op{height:520px}.op p{font-size:42px;margin:0 0 24px}.op h3{margin-bottom:30px}.b1,.b2{position:absolute;bottom:100px;height:90px;line-height:84px;padding:0 34px;border-radius:14px;font-size:40px;font-weight:600}.b1{background:#7a5a28;left:36px}.b2{border:3px solid #fff;left:376px}
.im{position:relative;border:4px solid #ccc}.im>svg{display:block;width:100%}.bigim{border:0;border-radius:24px;overflow:hidden;margin-top:30px}.lb{position:absolute;transform:translate(-50%,-50%);background:#fff;color:#111;border:4px solid #e0b100;border-radius:14px;font-weight:700;font-size:42px;padding:2px 20px}.cp{text-align:center;font-size:34px;margin:16px 0 0;color:#444}.say{background:#0f141b;color:#fff;border-radius:28px;font-size:42px;padding:24px 30px;margin-top:24px;text-align:center}
.cr{margin-top:16px;font-size:30px}.gp{font-size:42px;font-weight:700;margin:0 0 20px}.gl{display:flex;gap:18px;margin:36px 0;align-items:center}.gl i{flex:1;height:20px;border-radius:10px;background:#dcdcdc}.gl b{width:210px;height:66px;border:3px solid #888;border-radius:12px}.chk{display:inline-block;background:#1a73d9;color:#fff;border-radius:50px;font-size:42px;font-weight:700;padding:18px 46px;margin-top:16px}
.lbox{border:3px dashed #33404e;background:#182029;border-radius:36px;padding:26px 28px 18px}.lbox p{font-size:38px;margin:0 0 18px}.pl{position:relative;display:inline-block;border:3px solid #33404e;background:#0f141b;border-radius:50px;font-size:38px;font-weight:600;padding:12px 26px;margin:0 12px 14px 0;white-space:nowrap}.pl.on{position:absolute;left:-3px;top:-3px;margin:0;background:#e0b100;border-color:#e0b100;color:#0f141b}.pl .tap{left:55%;top:60%}
.cards{position:relative}.lc{position:absolute;left:0;right:0;top:34px;background:#fff;border-radius:36px;color:#16202c;padding:30px;text-align:center}.dw{height:400px;display:flex;align-items:center;justify-content:center}.dw>svg{height:100%;max-width:840px}.lc p{margin:20px 0 4px;font-size:46px;line-height:1.2;color:#3b4653}.lc p b{display:block;font-size:58px;color:#16202c}.t3{display:flex;gap:26px;align-items:flex-end}.t3 svg{width:255px}.q3{font-size:60px;font-weight:600;text-align:left;margin:0;line-height:1.75}
.pw{height:612px}.ans{white-space:nowrap;text-align:center;margin-top:44px;font-size:38px;font-weight:700}.ans span{display:inline-block;border-radius:50px;padding:18px 26px;background:#fff;color:#c70000;text-decoration:underline}.ans em{font-style:normal;padding:0 10px;color:#e0b100}.ans .bl{background:#1a73d9;color:#fff;text-decoration:none}.try .hint{margin-top:110px}
.four div{background:#1b2530;border-radius:28px;font-size:56px;font-weight:600;padding:36px 40px;margin-bottom:24px}.four b{font-family:IS;font-weight:400;font-size:84px;color:#e0b100;display:inline-block;width:100px;vertical-align:middle}.ft{display:flex;align-items:center;gap:36px;margin-top:60px;font-size:42px;line-height:1.4}.ft img{width:180px;border-radius:50%}.ft p{margin:0}.ft b{color:#e0b100}'''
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
.fig{background:#fff;border-radius:28px;padding:24px;margin-bottom:34px}.fig svg{display:block;width:100%;height:auto;max-height:560px}'''+X
def voice():
    import soundfile as sf
    from kokoro_onnx import Kokoro
    k=Kokoro('/home/claude/vid/models/kokoro-v1.0.onnx','/home/claude/vid/models/voices-v1.0.bin');D={}
    fix=lambda t:t
    for sid,ss,_ in S:
        for i,(say,_,_) in enumerate(ss):
            a,sr=k.create(fix(say),voice='am_michael',speed=1.06,lang='en-us');nz=np.where(np.abs(a)>.01)[0];a=a[max(0,nz[0]-240):nz[-1]+1800];sf.write(f'{O}/{sid}_{i}.wav',a,sr);D[f'{sid}_{i}']=len(a)/sr
    json.dump(D,open(O+'/d.json','w'));print('voice',sum(D.values()))
def stills():
    from playwright.sync_api import sync_playwright
    b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
    css=CSS.replace('SERIF',b64(R+'/assets/fonts/instrument-serif-latin-400-normal.woff2'));logo='data:image/png;base64,'+b64(R+'/assets/logo-180.png');G={}
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':1920})
        for sid,ss,h in S:
            g.set_content(f'<style>{css}</style><div id="s" class="{sid}">{h.replace("LOGO",logo)}</div>');g.wait_for_timeout(150)
            G[sid+'#']=g.evaluate('''()=>[...document.querySelectorAll('.tap')].map(e=>{const r=e.getBoundingClientRect();return{k:+e.dataset.k,t:+e.dataset.t,x:r.x,y:r.y}})''');G[sid]=g.evaluate('''()=>[...document.querySelectorAll('.ph')].map(e=>{const r=e.getBoundingClientRect();return{...e.dataset,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}})''')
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
            if 'pos' in g: s=g['w']/im.shape[1];im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
            ph.append((g,im))
        taps=G[sid+'#']
        def comp(i,t):
            f=np.empty((1920,1080,3),np.uint8);f[:]=BG
            for g,im in ph:
                if int(g.get('k',0))>i: continue
                x,y,w,h=g['x'],g['y'],g['w'],g['h']
                if 'pos' in g:
                    q=[float(v) for v in g['pos'].split(',')];j=max(k for k in range(len(ss)) if st[k]<=t+1e-6);u=min(1,max(0,(t-st[j]-.25)/1.8));u=u*u*(3-2*u);yy=int(q[j]+(q[j+1]-q[j])*u);p=im[yy:yy+h];f[y:y+p.shape[0],x:x+w]=p[:,:w]
                else:
                    z=1.0;s=max(w/im.shape[1],h/im.shape[0])
                    if 'zoom' in g and len(st)>2: u=min(1,t/max(.1,st[1]-.3));z=1+.1*(1-u*u*(3-2*u))
                    M=np.float32([[s*z,0,w/2-s*z*im.shape[1]/2],[0,s*z,h/2-s*z*im.shape[0]/2]]);f[y:y+h,x:x+w]=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
            c,a,ia=ov[i];return cv2.add(cv2.multiply(f,ia,scale=1/255),cv2.multiply(c,a,scale=1/255))
        subs=[(st[i]+a+.1,st[i]+b+.1,sub(c)) for i,(say,sb,_) in enumerate(ss) for a,b,c in chunks(sb or say,D[f'{sid}_{i}'])]
        moving=any('pos' in g or 'zoom' in g for g,_ in ph);cache={}
        def base(i,t):
            if moving and not (all('zoom' in g for g,_ in ph) and t>st[1]): return comp(i,t)
            if i not in cache: cache[i]=comp(i,t)
            return cache[i]
        ts=[j/FPS for j in range(round(tot*FPS))]
        if only: ts=[st[i+1]-.3 for i in range(len(ss))]+[st[q['k']]+q['t']+.1 for q in taps]
        for t in ts:
            i=max(k for k in range(len(ss)) if st[k]<=t+1e-6);f=base(i,t);e=t-st[i]
            if i and e<.3: f=cv2.addWeighted(base(i-1,t),1-e/.3,f,e/.3,0)
            f=f.copy()
            for q in taps:   # finger: glides in, presses, ring opens
                u=t-st[q['k']]-q['t']
                if q['k']!=i or not -.5<u<.75: continue
                v=min(1,max(0,(u+.5)/.5));v=v*v*(3-2*v);x,y=int(q['x']+70*(1-v)),int(q['y']+110*(1-v));o=f.copy();rad=int(34-8*max(0,1-abs(u-.05)/.12))
                cv2.circle(o,(x,y),rad,(255,255,255),-1,cv2.LINE_AA);cv2.circle(o,(x,y),rad,(224,177,0),6,cv2.LINE_AA)
                if u>0: cv2.circle(o,(x,y),int(34+90*u),(224,177,0),7,cv2.LINE_AA)
                al=.8*min(1,(u+.5)/.2,(.75-u)/.3);f=cv2.addWeighted(f,1-al,o,al,0)
            if ss[i][2]>=2.9:   # thinking time
                u=(e-D[f'{sid}_{i}']-.1)/(ss[i][2])
                if 0<u<1: cv2.rectangle(f,(290,1690),(790,1700),(42,52,64),-1);cv2.rectangle(f,(290,1690),(int(290+500*(1-u)),1700),(224,177,0),-1)
            for a,b,m in subs:
                if a<=t<b: r=f[1680:1870];r[:]=np.where(m[:,:,None]>0,cv2.max(r,cv2.merge([m]*3)),r)
            if prev is not None and t<.27 and not only: f=cv2.addWeighted(prev,1-t/.27,f,t/.27,0)
            if only: cv2.imwrite(f'{O}/st_{sid}_{t:05.1f}.jpg',f[:,:,::-1])
            else: ff.stdin.write(f.tobytes())
            last=f
        prev=last
    print('length',T)
    if only: return
    ff.stdin.close();ff.wait();import soundfile as sf;m=np.zeros(int(T*24000)+24000)
    for t,k in aud: a,_=sf.read(f'{O}/{k}.wav');i=int(t*24000);m[i:i+len(a)]+=a
    sf.write(O+'/v.wav',m[:int(T*24000)],24000);out=R+'/assets/promo/micrographs-how-to.mp4'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',O+'/silent.mp4','-i',O+'/v.wav','-af','loudnorm=I=-16:TP=-1.5','-c:v','copy','-c:a','aac','-b:a','128k','-ar','48000','-movflags','+faststart','-shortest',out],check=True)
    print(os.path.getsize(out)/1e6,'MB')
{'voice':voice,'stills':stills,'make':make,'test':lambda:make([s[0] for s in S])}[sys.argv[1]]()
