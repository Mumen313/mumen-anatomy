"use strict";
(function(){
const ROOT=document.getElementById("hg");if(!ROOT)return;
const SITE=ROOT.dataset.base||"/";
/* =====================================================================
   Heart Physiology Games – Mumen Anatomy (L8–L11, cardiovascular)
   One page, no dependencies. Progress: localStorage "ma-heart".
   Deep links: ?l=8 or #l8 (lecture), ?l=9&s=detective or #l9-detective (stage), &embed=1
   ===================================================================== */
const $=s=>document.querySelector(s);
const STORE="ma-heart";
const GAPS=[1,3,7,14,30,60];
const DAY=864e5;
let S=load();
function load(){try{return JSON.parse(localStorage.getItem(STORE))||{st:{},rv:{}}}catch(e){return{st:{},rv:{}}}}
function save(){try{localStorage.setItem(STORE,JSON.stringify(S))}catch(e){}maReport(true)}
function maReport(active){if(!window.MAReport)return;
 const sc=L=>{const v=L.stages.reduce((a,s)=>a+((S.st[L.id+"."+s.id]||{}).best||0)/3,0)/(L.stages.length||1);const r=S.rv[L.id];return v*(r&&r.due&&Date.now()-r.due>14*864e5?0.85:1)};
 const st=LECTURES.flatMap(L=>L.stages.map(s=>S.st[L.id+"."+s.id]));
 window.MAReport("heart",{name:"Heart Physiology Games",href:"games/heart-games/",subject:"physiology",year:2,
  total:st.length,done:st.filter(Boolean).length,mastered:st.filter(x=>x&&x.best>=3).length,
  due:LECTURES.filter(L=>{const r=S.rv[L.id];return r&&r.due<=Date.now()}).length,
  score:LECTURES.reduce((a,L)=>a+sc(L),0)/(LECTURES.length||1),
  areas:LECTURES.map(L=>({name:"Heart · "+L.title,score:sc(L),n:L.stages.length,href:"games/heart-games/"}))},active)}
setTimeout(()=>maReport(false),0);
S.st=S.st||{};S.rv=S.rv||{};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,x)=>a+(b-a)*x;
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const gauss=(t,c,w,a)=>{const x=(t-c)/w;return a*Math.exp(-x*x/2)};
function rng(seed){let s=seed%2147483647||1;return()=>{s=s*16807%2147483647;return(s-1)/2147483646}}

const WORDS={ok:"Alhamdulillah ✓",almost:"SubhanAllah — almost",bad:"Astaghfirullah ✗"};
function toast(kind,msg){const t=$("#hgToast");t.className="show "+kind;t.innerHTML="<b>"+WORDS[kind]+"</b>"+(msg?"<span>"+msg+"</span>":"");clearTimeout(toast.h);toast.h=setTimeout(()=>t.className=kind,kind==="ok"?1200:2600)}

/* ---------- answer checking (typed) ---------- */
function norm(s){return String(s).toLowerCase().replace(/[−–—]/g,"-").replace(/β/g,"beta").replace(/,/g,".").replace(/[^a-z0-9.\-]/g,"")}
function lev(a,b){const m=a.length,n=b.length;const d=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function judge(input,answers){const v=norm(input);if(!v)return"bad";let best="bad";for(const a of answers){const n=norm(a);if(v===n)return"ok";if(n.length>=5&&lev(v,n)<=(n.length>=9?2:1))best="almost"}return best}

/* =====================================================================
   FIGURES
   ===================================================================== */
const FIG={};
/* conduction system, lights up to step i */
FIG.conduction=i=>{
 const on=k=>i>k,c=k=>on(k)?"#d6303f":"#c7cdd8",w=k=>on(k)?3.2:2;
 const glow=k=>on(k)?' filter="url(#gl)"':"";
 const lab=(k,x,y,t,anc)=>on(k)?`<text x="${x}" y="${y}" font-size="9.5" fill="#13284b" font-weight="700" text-anchor="${anc||"start"}">${t}</text>`:"";
 return `<svg viewBox="0 0 260 230"><defs><filter id="gl"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
 <path d="M70 30 Q40 30 38 70 Q36 120 70 165 Q100 205 130 220 Q160 205 190 165 Q224 120 222 70 Q220 30 190 30 Q150 26 130 50 Q110 26 70 30Z" fill="${on(6)?"#fde3e6":"#fafbfd"}" stroke="#9aa3b5" stroke-width="2"/>
 <line x1="44" y1="98" x2="216" y2="98" stroke="#b7bfcd" stroke-dasharray="4 3"/>
 <text x="50" y="22" font-size="9" fill="#667085">RA</text><text x="200" y="22" font-size="9" fill="#667085">LA</text>
 <text x="60" y="205" font-size="9" fill="#667085">RV</text><text x="188" y="205" font-size="9" fill="#667085">LV</text>
 <path d="M80 50 Q100 70 124 96 M80 50 Q115 55 124 96 M80 50 Q90 85 124 96 M80 50 Q140 40 185 55" fill="none" stroke="${c(1)}" stroke-width="${w(1)}"${glow(1)}/>
 <circle cx="80" cy="50" r="8" fill="${c(0)}"${glow(0)}/>${lab(0,92,44,"SA node")}
 <circle cx="126" cy="100" r="7" fill="${c(2)}"${glow(2)}/>${lab(2,138,96,"AV node · 0.1 s")}
 ${lab(1,150,70,"internodal tracts")}
 <line x1="126" y1="107" x2="130" y2="128" stroke="${c(3)}" stroke-width="${w(3)+1}"${glow(3)}/>${lab(3,136,124,"His")}
 <path d="M130 128 Q118 160 110 190 M130 128 Q142 160 150 190" fill="none" stroke="${c(4)}" stroke-width="${w(4)}"${glow(4)}/>${lab(4,154,160,"bundle branches")}
 <path d="M110 190 Q80 190 62 160 Q48 135 50 110 M150 190 Q180 190 198 160 Q212 135 210 110 M100 180 Q78 170 70 150 M160 180 Q182 170 190 150" fill="none" stroke="${c(5)}" stroke-width="${w(5)}"${glow(5)}/>${lab(5,212,120,"Purkinje",)}
 ${on(6)?'<text x="130" y="175" font-size="11" fill="#d6303f" font-weight="800" text-anchor="middle">SQUEEZE!</text>':""}
 </svg>`;};

/* ECG waveform model ------------------------------------------------ */
function ecgEvents(spec){
 const L=spec.len||6,ev=[];let base=null;const R=rng(spec.seed||11);
 const beat=(tq,o={})=>{if(!o.noP)ev.push({k:"P",t:tq-(o.pr||0.16)});ev.push({k:"QRS",t:tq,wide:o.wide});if(o.st)ev.push({k:"ST",t:tq});ev.push({k:"T",t:tq+(o.qt||0.3),a:o.ta!=null?o.ta:0.3,w:o.tw||0.05,wide:o.wide})};
 const st0=spec.start||0.4;
 switch(spec.r){
  case"nsr":{const rr=spec.rr||0.8;for(let t=st0;t<L;t+=rr)beat(t,{qt:rr<0.6?0.26:0.3,st:spec.st,ta:spec.ta,tw:spec.tw,pr:spec.pr});break}
  case"mob1":{const pr=[0.16,0.26,0.34,null];let n=0;for(let p=0.2;p<L;p+=0.8,n++){const x=pr[n%4];if(x==null)ev.push({k:"P",t:p});else beat(p+x,{pr:x})}break}
  case"mob2":{let n=0;for(let p=0.2;p<L;p+=0.8,n++){if(n%3===2)ev.push({k:"P",t:p});else beat(p+0.16)}break}
  case"chb":{for(let p=0.1;p<L;p+=0.7)ev.push({k:"P",t:p});for(let q=0.55;q<L;q+=1.6)beat(q,{noP:true,wide:true,qt:0.38});break}
  case"af":{const ph=[R()*6,R()*6,R()*6];base=t=>0.045*Math.sin(2*Math.PI*6.3*t+ph[0])+0.035*Math.sin(2*Math.PI*8.9*t+ph[1])+0.025*Math.sin(2*Math.PI*11.7*t+ph[2]);let t=0.25;while(t<L){beat(t,{noP:true,ta:0.22});t+=0.38+R()*0.62}break}
  case"flutter":{base=t=>{const x=(t*5)%1;return x<0.8?0.22-0.4*(x/0.8):-0.18+0.4*((x-0.8)/0.2)};for(let t=0.33;t<L;t+=0.4)beat(t,{noP:true,ta:0.12,qt:0.25});break}
  case"pvc":{let t=st0;const rr=0.8;for(let n=0;t<L;n++){if(n===3){ev.push({k:"QRS",t:t-0.3,wide:true,big:true});ev.push({k:"T",t:t-0.3+0.36,a:-0.45,w:0.07,wide:true});t+=rr;continue}beat(t);t+=rr}break}
  case"vf":{const ph=[R()*6,R()*6,R()*6];base=t=>(0.35+0.2*Math.sin(2*Math.PI*0.6*t+ph[2]))*Math.sin(2*Math.PI*4.7*t+ph[0])+0.2*Math.sin(2*Math.PI*6.9*t+ph[1]);break}
 }
 return{ev,base,L};
}
function ecgValue(t,m){let v=m.base?m.base(t):0;for(const e of m.ev){if(Math.abs(t-e.t)>0.5)continue;
 if(e.k==="P")v+=gauss(t,e.t,0.025,0.15);
 else if(e.k==="QRS"){if(e.wide)v+=gauss(t,e.t-0.02,0.032,e.big?1.25:0.95)+gauss(t,e.t+0.065,0.035,-0.6);else v+=gauss(t,e.t-0.025,0.008,-0.12)+gauss(t,e.t,0.011,1.2)+gauss(t,e.t+0.026,0.01,-0.3)}
 else if(e.k==="ST")v+=gauss(t,e.t+0.16,0.075,0.38);
 else if(e.k==="T")v+=gauss(t,e.t,e.w,e.a);}
 return v}
function ecgGrid(W,H){let g="";for(let x=0;x<=W;x+=1)g+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${x%5?"#f7d4d4":"#eba3a3"}" stroke-width="${x%5?0.08:0.22}"/>`;for(let y=0;y<=H;y+=1)g+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${y%5?"#f7d4d4":"#eba3a3"}" stroke-width="${y%5?0.08:0.22}"/>`;return g}
function ecgSVG(spec){const m=ecgEvents(spec),W=m.L*25,H=30,b=19;let pts="";for(let t=0;t<=m.L;t+=0.004)pts+=(t*25).toFixed(2)+","+(b-ecgValue(t,m)*10).toFixed(2)+" ";
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" data-ex="ecg" data-spec="${esc(JSON.stringify(spec))}"><rect width="${W}" height="${H}" fill="#fff7f7"/>${ecgGrid(W,H)}<polyline points="${pts}" fill="none" stroke="#111" stroke-width="0.32" stroke-linejoin="round"/><text x="1.5" y="3.6" font-size="2.4" fill="#a33">25 mm/s · 10 mm/mV${spec.lead?" · lead "+spec.lead:""}</text></svg>`}
const countQRS=spec=>ecgEvents(spec).ev.filter(e=>e.k==="QRS"&&e.t>=0&&e.t<6).length;

/* one beat built step by step */
FIG.ecgbuild=i=>{const m={ev:[{k:"P",t:0.12},{k:"QRS",t:0.32},{k:"T",t:0.62,a:0.32,w:0.055}],base:null};
 const segs=[[0.04,0.2,"P"],[0.2,0.29,"PR seg"],[0.29,0.36,"QRS"],[0.36,0.53,"ST"],[0.53,0.74,"T"]];
 const W=20,H=26,b=17;const path=(a,z)=>{let p="";for(let t=a;t<=z+1e-9;t+=0.003)p+=(t*25).toFixed(2)+","+(b-ecgValue(t,m)*10).toFixed(2)+" ";return p};
 let s=`<svg viewBox="0 0 ${W} ${H}" data-ex="ecgb" data-done="${i}"><rect width="${W}" height="${H}" fill="#fff7f7"/>${ecgGrid(W,H)}<polyline points="${path(0,0.8)}" fill="none" stroke="#c9cfdb" stroke-width="0.25" stroke-dasharray="0.6 0.4"/>`;
 const cols=["#2c6fd1","#7a5af8","#d6303f","#2a9d6f","#c9a227"];
 for(let k=0;k<i&&k<5;k++){const[a,z,n]=segs[k];s+=`<polyline points="${path(a,z)}" fill="none" stroke="${cols[k]}" stroke-width="0.45"/><text x="${((a+z)/2*25).toFixed(1)}" y="${k%2?24.6:22.4}" font-size="1.55" text-anchor="middle" fill="${cols[k]}" font-weight="700">${n}</text>`}
 return s+"</svg>"};

/* mini lead complexes for axis questions */
function leadsFig(spec){let s=`<svg viewBox="0 0 ${Object.keys(spec).length*84} 66">`;let x=0;
 for(const[k,p]of Object.entries(spec)){const d=p>0?"M8 38 L26 38 L30 41 L35 12 L41 46 L45 38 L76 38":"M8 38 L26 38 L30 35 L35 62 L41 30 L45 38 L76 38";
 s+=`<g transform="translate(${x},0)"><rect x="3" y="2" width="78" height="62" rx="8" fill="#fff7f7" stroke="#eba3a3"/><text x="42" y="14" text-anchor="middle" font-size="11" font-weight="700" fill="#13284b">${k}</text><path d="${d}" fill="none" stroke="#111" stroke-width="2" stroke-linejoin="round"/></g>`;x+=84}
 return s+"</svg>"}

/* action potentials */
const AP={
 ventricular:{xs:0.7,base:[[0,-90],[40,-90]],tail:[],thr:null,segs:[
  [[40,-90],[44,25]],
  [[44,25],[50,10],[60,5]],
  [[60,5],[100,3],[150,0],[200,-6],[222,-12]],
  [[222,-12],[245,-30],[270,-62],[292,-84],[305,-90]],
  [[305,-90],[400,-90]]]},
 pacemaker:{xs:0.62,base:[],tail:[[420,-60],[470,-55],[500,-52]],thr:-40,segs:[
  [[0,-60],[60,-56.5],[120,-53],[180,-50]],
  [[180,-50],[215,-46.5],[245,-42.5],[262,-40]],
  [[262,-40],[275,-22],[290,-2],[302,8]],
  [[302,8],[330,-4],[370,-34],[420,-60]]]}};
function apSVG(kind,done,labels){const a=AP[kind],X=ms=>24+ms*a.xs,Y=mv=>14+(40-mv)*1.08;
 const pl=(pts,col,wd,dash,sg)=>`<polyline${sg!=null?` data-seg="${sg}"`:""} points="${pts.map(p=>X(p[0]).toFixed(1)+","+Y(p[1]).toFixed(1)).join(" ")}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="4 3"':""}/>`;
 const cols=["#d6303f","#7a5af8","#2c6fd1","#2a9d6f","#c9a227"];
 let s=`<svg viewBox="0 0 330 175" data-ex="ap" data-kind="${kind}" data-done="${done}"><line x1="24" y1="${Y(0)}" x2="320" y2="${Y(0)}" stroke="#e3e7ef"/><text x="2" y="${Y(0)+3}" font-size="8" fill="#667085">0</text><text x="0" y="${Y(-90)+3}" font-size="8" fill="#667085">−90</text><line x1="24" y1="${Y(-90)}" x2="320" y2="${Y(-90)}" stroke="#f1f3f7"/><text x="2" y="${Y(-60)+3}" font-size="8" fill="#667085">−60</text><line x1="24" y1="${Y(-60)}" x2="320" y2="${Y(-60)}" stroke="#f1f3f7"/><text x="300" y="170" font-size="8" fill="#667085">ms</text><text x="26" y="10" font-size="8" fill="#667085">mV</text>`;
 if(a.thr!=null)s+=`<line x1="24" y1="${Y(a.thr)}" x2="320" y2="${Y(a.thr)}" stroke="#c9a227" stroke-dasharray="3 3"/><text x="318" y="${Y(a.thr)-3}" font-size="8" text-anchor="end" fill="#b9770e">threshold</text>`;
 if(a.base.length)s+=pl(a.base,"#9aa3b5",2.5,false,"rest");
 a.segs.forEach((sg,k)=>s+=pl(sg,"#d5dae4",2,true,k));if(a.tail.length)s+=pl(a.tail,"#d5dae4",2,true,"tail");
 for(let k=0;k<done;k++){const sg=a.segs[k];s+=pl(sg,cols[k],3.4);const m=sg[Math.floor(sg.length/2)];const lx=X(m[0]),ly=Y(m[1]);
  s+=`<text x="${clamp(lx+(kind==="ventricular"&&k===0?6:0),30,300)}" y="${clamp(ly+(k===4||(kind==="pacemaker"&&k<2)?-8:(k===2&&kind==="ventricular"?-8:14)),12,168)}" font-size="8.5" font-weight="700" fill="${cols[k]}" text-anchor="middle">${labels[k]}</text>`}
 return s+"</svg>"}

/* pressure–volume loop (order game) */
FIG.pv=i=>{const X=v=>30+v*1.55,Y=p=>150-p*1.05;
 const A=[50,5],B=[120,10],C=[120,80],D=[50,100];
 const seg=[`M${X(50)} ${Y(5)} C ${X(80)} ${Y(4)}, ${X(105)} ${Y(5)}, ${X(120)} ${Y(10)}`,`M${X(120)} ${Y(10)} L ${X(120)} ${Y(80)}`,`M${X(120)} ${Y(80)} C ${X(110)} ${Y(128)}, ${X(70)} ${Y(124)}, ${X(50)} ${Y(100)}`,`M${X(50)} ${Y(100)} L ${X(50)} ${Y(5)}`];
 const cols=["#2c6fd1","#d6303f","#c9a227","#2a9d6f"];
 let s=`<svg viewBox="0 0 280 175" data-ex="pv4" data-done="${i}"><line x1="30" y1="150" x2="270" y2="150" stroke="#9aa3b5"/><line x1="30" y1="150" x2="30" y2="10" stroke="#9aa3b5"/><text x="262" y="164" font-size="9" fill="#667085" text-anchor="end">LV volume (mL)</text><text x="34" y="14" font-size="9" fill="#667085">LV pressure (mmHg)</text>`;
 for(const v of[50,120])s+=`<text x="${X(v)}" y="162" font-size="8" text-anchor="middle" fill="#667085">${v}</text>`;
 seg.forEach((d,k)=>s+=`<path data-seg="${k}" d="${d}" fill="none" stroke="${k<i?cols[k]:"#d5dae4"}" stroke-width="${k<i?3.4:2}" ${k<i?"":'stroke-dasharray="4 3"'}/>`);
 if(i>=4)s+=`<path d="${seg.join(" ").replace(/M/g,"L").replace(/^L/,"M")}" fill="rgba(201,162,39,.12)" stroke="none"/><text x="${X(85)}" y="${Y(55)}" font-size="9" text-anchor="middle" fill="#b9770e" font-weight="700">area = stroke work</text>`;
 [["A",A,-10,12],["B",B,8,6],["C",C,8,4],["D",D,-12,-2]].forEach(([n,p,dx,dy])=>s+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.5" fill="#13284b"/><text x="${X(p[0])+dx}" y="${Y(p[1])+dy}" font-size="10" font-weight="700" fill="#13284b">${n}</text>`);
 return s+"</svg>"};

/* =====================================================================
   CONTENT – built from Mumen's lecture summaries L8–L11
   ===================================================================== */
const LECTURES=[
{id:8,icon:"⚡",title:"Cardiac muscle & excitation",short:"Spark of the heart",slug:"cardiac-muscle-and-excitation-of-the-heart",
 q:"Where does each beat start, how does it spread in the right order, and why can the heart never cramp (tetanize)?",
 stages:[
 {id:"path",type:"order",title:"Light the conduction path",sub:"Order the stations – watch the heart light up",fig:"conduction",
  intro:"Tap the stations in the order the impulse travels. Each correct tap lights up the heart.",
  items:[{t:"SA node",i:"Right atrium, near the superior vena cava. Normal pacemaker – intrinsic ≈100/min."},
   {t:"Atria (internodal tracts)",i:"Anterior, middle and posterior tracts + gap junctions spread the wave over both atria."},
   {t:"AV node",i:"Lower interatrial septum. Delay ≈0.1 s so the ventricles can fill. Intrinsic 40–60/min."},
   {t:"Bundle of His",i:"The ONLY electrical bridge between the atrial and the ventricular syncytium."},
   {t:"Bundle branches",i:"Right and left branches run down the interventricular septum."},
   {t:"Purkinje fibres",i:"Fastest conduction. Intrinsic 30–40/min."},
   {t:"Ventricular muscle",i:"All ventricular cells are excited almost together → one strong squeeze."}],
  take:"SA → atria → AV node (0.1 s delay) → His → bundle branches → Purkinje → ventricles. The fastest pacemaker wins (sinus rhythm)."},
 {id:"rates",type:"match",title:"Who sets the pace?",sub:"Rates and numbers to know by heart",
  intro:"Match each item to its number.",
  pairs:[["SA node (intrinsic)","≈100/min"],["AV node (intrinsic)","40–60/min"],["Purkinje fibres (intrinsic)","30–40/min"],["AV nodal delay","≈0.1 s"],["Resting heart rate","60–80/min"],["Maximum heart rate","220 − age"],["Bradycardia","< 60/min"],["Tachycardia","> 100/min"]],
  take:"If the SA node fails, the next fastest takes over: AV node (40–60), then Purkinje (30–40) – the latent pacemakers."},
 {id:"vap",type:"curve",kind:"ventricular",title:"Build the ventricular action potential",sub:"Draw it phase by phase with the right ion",
  intro:"The curve grows as you choose the ion behind each phase. Say the phase out loud before you tap.",
  steps:[{ph:"Phase 0 – upstroke",a:"Na⁺ in",l:"0: Na⁺ in",why:"Fast voltage-gated Na⁺ channels open → rapid depolarisation."},
   {ph:"Phase 1 – small notch",a:"K⁺ out (transient)",l:"1: K⁺ out",why:"A short transient K⁺ efflux makes the notch."},
   {ph:"Phase 2 – plateau",a:"Ca²⁺ in = K⁺ out",l:"2: Ca²⁺ in = K⁺ out",why:"L-type Ca²⁺ influx balances K⁺ efflux → the long plateau. This Ca²⁺ also triggers contraction."},
   {ph:"Phase 3 – repolarisation",a:"K⁺ out",l:"3: K⁺ out",why:"Ca²⁺ channels close, K⁺ efflux wins → the cell goes back down."},
   {ph:"Phase 4 – rest",a:"Stable at −90 mV",l:"4: rest −90 mV",why:"Contractile cells have a stable resting potential of ≈ −90 mV."}],
  extra:["Ca²⁺ in (T-type)","I_f: Na⁺ in"],
  take:"Na⁺ up → K⁺ notch → Ca²⁺ plateau → K⁺ down → rest −90 mV. Ventricular AP ≈ 250–300 ms (nerve 1–2 ms) – long because of the Ca²⁺ plateau."},
 {id:"pap",type:"curve",kind:"pacemaker",title:"Build the pacemaker potential",sub:"SA-node cell: no stable rest",
  intro:"An SA-node cell never rests. Choose what drives each part of the curve.",
  steps:[{ph:"Early prepotential (slow climb)",a:"I_f – Na⁺ in (funny current)",l:"I_f (Na⁺ in)",why:"Opened by HYPERpolarisation – that is why it is 'funny'. It starts the slow climb."},
   {ph:"Late prepotential (to threshold)",a:"T-type Ca²⁺ in",l:"T-type Ca²⁺",why:"Transient Ca²⁺ channels push the cell up to threshold."},
   {ph:"Upstroke",a:"L-type Ca²⁺ in",l:"L-type Ca²⁺",why:"There are no fast Na⁺ channels at work here – the upstroke is Ca²⁺, so it is slower."},
   {ph:"Repolarisation",a:"K⁺ out",l:"K⁺ out",why:"K⁺ efflux brings the cell back down and the next prepotential starts. No plateau."}],
  extra:["Fast Na⁺ in","Cl⁻ in"],
  take:"I_f (Na⁺) → T-type Ca²⁺ → L-type Ca²⁺ upstroke → K⁺ out. The SLOPE of the prepotential sets the heart rate."},
 {id:"tetanus",type:"mcq",title:"Why the heart never cramps",sub:"Structure, refractory period, Ca²⁺",
  qs:[{q:"The absolute refractory period of a ventricular cell is ≈200 ms. Why does that matter?",o:["It lasts about as long as the contraction, so beats cannot summate → no tetanus","It makes the heart beat faster","It allows recruitment of more fibres","It shortens the plateau"],why:"ARP ≈ contraction time → a new AP cannot start until the muscle relaxes. The pump cycle (contract–relax) is protected."},
   {q:"An extra stimulus arrives during diastole. What do you see?",o:["An extrasystole followed by a compensatory pause","Tetanus","Nothing – the heart is always refractory","A permanently faster rhythm"],why:"In diastole the cell is excitable again → extrasystole; the next normal impulse falls into its refractory period → compensatory pause."},
   {q:"Which part of the intercalated disc couples cells ELECTRICALLY?",o:["Gap junctions","Desmosomes","T-tubules","Z-lines"],why:"Gap junctions = electrical coupling (functional syncytium). Desmosomes = mechanical coupling."},
   {q:"Atria and ventricles are two separate syncytia. They are connected electrically only through…",o:["the AV node and the bundle of His","gap junctions in the valve rings","the internodal tracts","the Purkinje fibres"],why:"The fibrous valve plane insulates. Only AV node + His bundle cross it."},
   {q:"Cardiomyocytes have a small sarcoplasmic reticulum. Consequence?",o:["They depend on extracellular Ca²⁺","They cannot contract","They need many nuclei","They use Na⁺ to contract"],why:"Small SR → the Ca²⁺ entering during the plateau is essential (it triggers CICR)."},
   {q:"What is calcium-induced calcium release (CICR)?",o:["A small L-type Ca²⁺ influx triggers a large Ca²⁺ release from the SR","Ca²⁺ leaving the cell through SERCA","Na⁺ releasing Ca²⁺ from troponin","Ca²⁺ entering through gap junctions"],why:"Trigger Ca²⁺ → big SR release → Ca²⁺ binds troponin C → cross-bridges."},
   {q:"Which one does NOT help the heart RELAX?",o:["L-type Ca²⁺ channels","SERCA pump (back into SR)","Na⁺/Ca²⁺ exchanger","Membrane Ca²⁺-ATPase"],why:"Relaxation = remove Ca²⁺: SERCA, NCX, membrane Ca²⁺-ATPase. L-type channels bring Ca²⁺ IN."},
   {q:"The heart cannot use tetanus or recruitment. How does it grade its force?",o:["Through the intracellular Ca²⁺ concentration","By recruiting more motor units","By summating twitches","By changing the resting potential"],why:"Force ∝ number of active cross-bridges ∝ [Ca²⁺]ᵢ. Digoxin ↑, Ca²⁺ blockers ↓."}],
  take:"ARP ≈ 200 ms ≈ contraction → no tetanus. Gap junctions = electrical, desmosomes = mechanical. CICR → troponin C. Force depends on [Ca²⁺]ᵢ."},
 {id:"symp",type:"order",title:"Build the sympathetic chain",sub:"From nerve to faster, stronger beat",
  intro:"Tap the steps in order – from the sympathetic nerve ending to the result.",
  items:[{t:"Noradrenaline released",i:"Sympathetic nerve ending (dominant during exercise)."},
   {t:"β1 receptor",i:"On SA node and myocardium."},
   {t:"Adenylate cyclase activated",i:"Converts ATP → cAMP."},
   {t:"cAMP ↑ (second messenger)",i:"The messenger inside the cell."},
   {t:"More I_f and Ca²⁺ current",i:"Funny current ↑ and Ca²⁺ channels ↑."},
   {t:"Steeper prepotential + more Ca²⁺",i:"Threshold is reached sooner; more Ca²⁺ for contraction."},
   {t:"Faster AND stronger beat",i:"+ chronotropy, + inotropy."}],
  take:"NA → β1 → adenylate cyclase → cAMP → ↑ I_f & Ca²⁺ → faster + stronger. Vagus: ACh → M2 → ↑ K⁺ efflux → slower (dominant at rest)."},
 {id:"control",type:"sort",title:"Faster or slower?",sub:"Nerves and drugs on the heart",
  intro:"Does it make the heart faster/stronger or slower/weaker?",buckets:["⬆ Faster / stronger","⬇ Slower / weaker"],
  items:[["Noradrenaline on β1",0,"Sympathetic: ↑ I_f and Ca²⁺ → faster and stronger."],["ACh on M2 receptors",1,"Vagus: ↑ K⁺ efflux → hyperpolarised, flatter prepotential → slower."],["More K⁺ efflux in the SA node",1,"Cell starts lower; it takes longer to reach threshold."],["Steeper prepotential slope",0,"Threshold reached sooner → higher rate."],["Digoxin",0,"Raises intracellular Ca²⁺ → positive inotropy."],["Ca²⁺ channel blocker",1,"Less Ca²⁺ → negative inotropy."],["cAMP rises",0,"Second messenger of β1 stimulation."],["Vagal tone at rest",1,"Parasympathetic dominates at rest: pulls the SA node from ~100 down to 60–80/min."],["Exercise",0,"Sympathetic dominates during exercise."],["β-blocker",1,"Blocks β1 → slower and weaker."]],
  take:"Sympathetic (β1) = faster + stronger. Vagus (M2) = slower. Digoxin = stronger (↑ Ca²⁺ᵢ). Ca²⁺ blockers = weaker."},
 {id:"five",type:"match",title:"The five properties",sub:"Bathmo-, chrono-, dromo-, ino-, lusi-",
  intro:"Match each -tropy to what it describes.",
  pairs:[["Bathmotropy","Excitability"],["Chronotropy","Heart rate"],["Dromotropy","Conduction velocity"],["Inotropy","Contractility (force)"],["Lusitropy","Relaxation"]],
  take:"Bathmo = excitability, Chrono = rate, Dromo = conduction, Ino = force, Lusi = relaxation. Engelmann (1897) gave four; lusitropy was added in 1982."},
 {id:"recall",type:"recall",title:"Rebuild it from scratch",sub:"The whole story from memory",
  text:"Every beat starts in the {{SA node|sinoatrial node|SAN|SA}} in the {{right}} atrium. Its cells have no stable resting potential: the {{funny|I_f|If|funny current}} current (Na⁺ in) and then {{T-type|T}} Ca²⁺ channels slowly depolarise them; the upstroke is carried by {{L-type|L}} Ca²⁺ channels, and the {{slope}} of the prepotential sets the heart rate. The impulse spreads over the atria, is delayed about {{0.1}} s in the {{AV node|atrioventricular node|AVN}} so the ventricles can fill, then races through the bundle of {{His}}, the bundle branches and the {{Purkinje}} fibres. In a ventricular cell the upstroke is {{Na|sodium}}⁺ influx, the plateau is {{Ca|calcium}}²⁺ influx balanced by K⁺ efflux, and the resting potential is about {{-90|−90}} mV. The absolute refractory period (≈ {{200}} ms) lasts as long as the contraction, so the heart cannot {{tetanize|tetanise|tetanus|summate}}. A little Ca²⁺ entry triggers a big Ca²⁺ release from the SR ({{CICR|calcium-induced calcium release}}); Ca²⁺ then binds troponin {{C}}. Sympathetic noradrenaline acts on {{β1|beta1|b1|beta 1}} receptors to speed up and strengthen the heart; the vagus releases ACh on {{M2}} receptors to slow it."}
 ]},

{id:9,icon:"📈",title:"The electrocardiogram (ECG)",short:"ECG detective",slug:"the-electrocardiogram-ecg",
 q:"How can a few skin electrodes and one printed line reveal heart rate, beat origin, blocks and an ongoing heart attack?",
 stages:[
 {id:"build",type:"order",title:"Draw the normal ECG",sub:"Wave by wave, with its meaning",fig:"ecgbuild",
  intro:"Tap the parts of one beat in order. The beat draws itself as you go.",
  items:[{t:"P wave",i:"Atrial depolarisation (< 0.12 s)."},{t:"PR segment",i:"AV-node delay. PR interval (start P → start QRS) = 0.12–0.20 s."},{t:"QRS complex",i:"Ventricular depolarisation (< 0.10 s). Atrial repolarisation hides inside it."},{t:"ST segment",i:"The plateau (phase 2): all ventricular cells depolarised → flat, isoelectric."},{t:"T wave",i:"Ventricular repolarisation. Same direction as QRS because repolarisation runs epicardium → endocardium."}],
  take:"P = atria · PR = AV delay · QRS = ventricles depolarise · ST = plateau · T = ventricles repolarise · QT = whole ventricular AP (QTc < 0.42 s)."},
 {id:"values",type:"match",title:"Normal values & paper",sub:"Numbers every ECG reader must know",
  intro:"Match each item to its normal value.",
  pairs:[["PR interval","0.12–0.20 s"],["QRS duration","< 0.10 s"],["QTc","< 0.42 s"],["Normal Q wave","< 0.04 s and < 25 % of R"],["1 small box (25 mm/s)","0.04 s"],["1 large box (25 mm/s)","0.2 s"],["10 mm height","1 mV"],["ST segment","within 0.5 mm of baseline"]],
  take:"Small box 0.04 s, large box 0.2 s. PR 0.12–0.20, QRS < 0.10, QTc < 0.42 (QTc = QT / √RR)."},
 {id:"lab12",type:"leads12",title:"12-lead lab",sub:"Wire the patient, find every camera, name wall and artery",
  intro:"Each lead is a camera looking at the heart from one direction. Tap the leads, electrodes and cameras below: the body shows where the electrodes go, the two circles show the direction of each camera, and the card tells you the wall and the artery it watches.",
  take:"Limb leads: I (RA−→LA+, 0°), II (RA−→LL+, +60°), III (LA−→LL+, +120°), aVR −150°, aVL −30°, aVF +90°. Chest: V1 4th ICS right sternal border, V2 4th ICS left, V3 between, V4 5th ICS MCL, V5 AAL, V6 MAL (level with V4). Inferior II, III, aVF = RCA · lateral I, aVL, V5, V6 = LCx · septal V1–V2 and anterior V3–V4 = LAD. Right leg = ground. Ride Your Green Bike."},
 {id:"leads",type:"match",title:"The 12 cameras",sub:"Leads, angles and electrode positions",
  intro:"A lead is a camera looking at the heart from one direction. Match them.",
  pairs:[["Lead I","RA → LA, 0°"],["Lead II","RA → LL, +60°"],["Lead III","LA → LL, +120°"],["aVR","−150°"],["aVL","−30°"],["aVF","+90°"],["V1–V2","4th ICS beside the sternum"],["V4","5th ICS, midclavicular line"],["V6","Midaxillary line"],["Right leg electrode","Ground"]],
  take:"Limb leads = frontal plane (II = I + III). V1–V6 = horizontal plane; R grows to V5, transition V3–V4. Wave toward the + electrode = upward deflection."},
 {id:"rate",type:"num",title:"Count the rate",sub:"300 / large boxes – fast and safe",
  intro:"Use HR = 300 / number of large boxes between two R waves. For an irregular strip: R waves in 6 s × 10.",
  qs:[{q:"Regular rhythm. Heart rate?",fig:{ecg:{r:"nsr",rr:0.8}},a:75,tol:3,u:"bpm",why:"4 large boxes between R waves → 300 / 4 = 75 bpm."},
   {q:"Regular rhythm. Heart rate?",fig:{ecg:{r:"nsr",rr:0.6}},a:100,tol:4,u:"bpm",why:"3 large boxes → 300 / 3 = 100 bpm (upper limit of normal)."},
   {q:"Regular rhythm. Heart rate?",fig:{ecg:{r:"nsr",rr:1.2}},a:50,tol:3,u:"bpm",why:"6 large boxes → 300 / 6 = 50 bpm → bradycardia."},
   {q:"Regular rhythm. Heart rate?",fig:{ecg:{r:"nsr",rr:0.4,start:0.2}},a:150,tol:6,u:"bpm",why:"2 large boxes → 300 / 2 = 150 bpm → tachycardia."},
   {q:"Irregular rhythm (6 s strip). Count the R waves × 10.",fig:{ecg:{r:"af",seed:7}},a:()=>countQRS({r:"af",seed:7})*10,tol:5,u:"bpm",why:"Irregular → don't use 300/boxes. Count QRS in 6 s and multiply by 10."},
   {q:"RR interval = 0.75 s. Heart rate? (60 / RR)",a:80,tol:1,u:"bpm",why:"HR = 60 / 0.75 = 80 bpm."},
   {q:"20 small boxes between R waves. Heart rate? (1500 / small boxes)",a:75,tol:1,u:"bpm",why:"1500 / 20 = 75 bpm."}],
  take:"HR = 300 / large boxes = 1500 / small boxes = 60 / RR(s). Irregular: R waves in 6 s × 10."},
 {id:"axis",type:"mcq",title:"Find the axis",sub:"Two leads are enough",
  intro:"Normal axis −30° to +90°. Look at QRS in lead I and aVF (and II if needed).",
  qs:[{q:"Where is the axis?",fig:{leads:{"I":1,"aVF":1}},o:["Normal","Left axis deviation","Right axis deviation","Extreme axis"],why:"I + and aVF + → between 0° and +90° → normal."},
   {q:"Where is the axis?",fig:{leads:{"I":1,"aVF":-1,"II":1}},o:["Normal","Left axis deviation","Right axis deviation","Extreme axis"],why:"I +, aVF − → check II. II + → between 0° and −30° → still normal."},
   {q:"Where is the axis?",fig:{leads:{"I":1,"aVF":-1,"II":-1}},o:["Left axis deviation","Normal","Right axis deviation","Extreme axis"],why:"I +, aVF −, II − → beyond −30° → left axis deviation (−30° to −90°)."},
   {q:"Where is the axis?",fig:{leads:{"I":-1,"aVF":1}},o:["Right axis deviation","Left axis deviation","Normal","Extreme axis"],why:"I −, aVF + → +90° to +180° → right axis deviation."},
   {q:"A depolarisation wave moves AWAY from the positive electrode. The deflection is…",o:["Downward (negative)","Upward (positive)","Flat","Biphasic always"],why:"Toward + = up; away from + = down; perpendicular = biphasic/small."},
   {q:"Lead I is +5 mm and lead III is +7 mm. Lead II is…",o:["+12 mm","+2 mm","−2 mm","+35 mm"],why:"Einthoven: II = I + III."}],
  take:"I + & aVF + = normal. I + & aVF − → look at II (II + normal, II − LAD). I − & aVF + = RAD. II = I + III."},
 {id:"detective",type:"mcq",title:"ECG detective",sub:"Name the rhythm on real-looking strips",
  intro:"Read like a doctor: rate → P before every QRS? → PR → QRS width → regular? → ST/T.",
  qs:[{q:"Name the rhythm.",fig:{ecg:{r:"nsr",rr:0.8,lead:"II"}},o:["Normal sinus rhythm","Sinus tachycardia","1st-degree AV block","Atrial fibrillation"],why:"Rate 75, a P before every QRS, PR normal, narrow QRS, regular → normal sinus rhythm."},
   {q:"Name the rhythm.",fig:{ecg:{r:"nsr",rr:0.48,start:0.25,lead:"II"}},o:["Sinus tachycardia","Atrial flutter","Normal sinus rhythm","Ventricular fibrillation"],why:"P before every QRS, but rate ≈ 125 > 100 → sinus tachycardia (sympathetic drive)."},
   {q:"Name the rhythm.",fig:{ecg:{r:"nsr",rr:1.4,lead:"II"}},o:["Sinus bradycardia","3rd-degree AV block","Normal sinus rhythm","Mobitz II"],why:"Normal P-QRS-T but rate ≈ 43 < 60 → sinus bradycardia (athletes, hypothyroidism, ↑ ICP, β-blockers, digoxin)."},
   {q:"Name the rhythm.",fig:{ecg:{r:"nsr",rr:0.9,pr:0.32,lead:"II"}},o:["1st-degree AV block","Mobitz I (Wenckebach)","Normal sinus rhythm","Bundle branch block"],why:"Every P is conducted, but PR ≈ 0.32 s > 0.20 s → 1st-degree AV block."},
   {q:"Name the rhythm.",fig:{ecg:{r:"mob1",lead:"II"}},o:["Mobitz I (Wenckebach)","Mobitz II","3rd-degree AV block","1st-degree AV block"],why:"PR gets longer and longer until a P is not followed by a QRS → Mobitz I."},
   {q:"Name the rhythm.",fig:{ecg:{r:"mob2",lead:"II"}},o:["Mobitz II","Mobitz I (Wenckebach)","Sinus arrhythmia","PVC"],why:"PR constant, then suddenly a P without QRS → Mobitz II (more dangerous)."},
   {q:"Name the rhythm.",fig:{ecg:{r:"chb",lead:"II"}},o:["3rd-degree (complete) AV block","Mobitz I (Wenckebach)","Atrial flutter","Sinus bradycardia"],why:"P waves march on their own (~85/min), wide QRS at their own slow rate (~38/min) – no relation → complete AV block with escape rhythm."},
   {q:"Name the rhythm.",fig:{ecg:{r:"af",seed:3,lead:"II"}},o:["Atrial fibrillation","Atrial flutter","Sinus arrhythmia","Ventricular fibrillation"],why:"No P waves, wavy baseline, irregularly irregular QRS → AF. CO falls ≈15 %, stroke risk ↑."},
   {q:"Name the rhythm.",fig:{ecg:{r:"flutter",lead:"II"}},o:["Atrial flutter (2:1)","Atrial fibrillation","Sinus tachycardia","Ventricular tachycardia"],why:"Saw-tooth waves at ~300/min, every 2nd conducted → ventricular rate ~150."},
   {q:"Name the rhythm.",fig:{ecg:{r:"pvc",lead:"II"}},o:["Ventricular premature complex (PVC)","Atrial premature complex (PAC)","Mobitz II","Bundle branch block"],why:"Early, wide bizarre QRS (> 0.12 s) with no P, T opposite, then a full compensatory pause → PVC."},
   {q:"Name the rhythm. The patient has no pulse.",fig:{ecg:{r:"vf",seed:5,lead:"II"}},o:["Ventricular fibrillation","Atrial fibrillation","Atrial flutter","Asystole"],why:"Chaotic waves, no QRS → VF, cardiac output 0. Defibrillate: all cells refractory → SA node restarts."},
   {q:"Chest pain for 1 hour. What does this strip show?",fig:{ecg:{r:"nsr",rr:0.85,st:true,lead:"II"}},o:["ST elevation → myocardial injury (acute MI)","ST depression → ischaemia","Hyperkalaemia","Normal"],why:"ST raised above baseline = injury → acute MI. Troponin is the best blood marker."},
   {q:"Lab: K⁺ = 7.0 mmol/L. Which ECG fits?",fig:{ecg:{r:"nsr",rr:0.8,ta:0.75,tw:0.028,lead:"II"}},o:["Peaked (tall, narrow) T waves – hyperkalaemia","Flat T waves – hypokalaemia","ST elevation – MI","Normal ECG"],why:"Hyperkalaemia → peaked T. Hypokalaemia → flat T."}],
  take:"Tachy > 100, brady < 60. AV1: PR > 0.20. Mobitz I: PR grows → drop. Mobitz II: PR fixed → sudden drop. 3rd: P and QRS independent. AF: no P, irregularly irregular. PVC: wide, no P, compensatory pause. VF: defibrillate."},
 {id:"mi",type:"order",title:"Evolution of an infarct",sub:"Put the ECG changes in time order",
  intro:"A coronary artery closes. Tap the ECG changes in the order they appear.",
  items:[{t:"Tall (hyperacute) T wave",i:"Minutes – the very first sign."},{t:"ST elevation",i:"Injury current – the acute phase."},{t:"Pathological Q wave",i:"Necrosis: Q > 0.04 s and > 25 % of R."},{t:"T wave inversion",i:"Hours to days."},{t:"Q wave persists",i:"Old infarct – the Q stays for life."}],
  take:"T tall → ST up → Q → T inverted → Q stays. ST depression = ischaemia, ST elevation = injury, pathological Q = necrosis."},
 {id:"st",type:"match",title:"ST, Q, T – what it means",sub:"Ischaemia, injury, necrosis, K⁺",
  intro:"Match the ECG finding to its meaning.",
  pairs:[["ST depression","Ischaemia"],["ST elevation","Injury (acute MI)"],["Pathological Q wave","Necrosis"],["Peaked T waves","Hyperkalaemia"],["Flat T waves","Hypokalaemia"],["Best blood marker of MI","Troponin"],["QRS > 0.12 s","Complete BBB or ventricular origin"],["Defibrillation","Treatment of ventricular fibrillation"]],
  take:"Depression = ischaemia, elevation = injury, Q = necrosis. K⁺ high → peaked T, K⁺ low → flat T."},
 {id:"recall",type:"recall",title:"Rebuild it from scratch",sub:"The whole ECG story from memory",
  text:"The ECG is the {{sum}} of all cardiac potentials seen from the skin (≈1 mV versus ≈100 mV for one action potential). A wave moving toward the {{positive|+}} electrode gives an upward deflection. P = {{atrial}} depolarisation; the PR interval is the AV delay, normal {{0.12}} – {{0.20|0.2}} s; QRS = ventricular {{depolarisation|depolarization}}, normal < {{0.10|0.1}} s; the ST segment is the {{plateau}} and is isoelectric; T = ventricular {{repolarisation|repolarization}}; QTc < {{0.42}} s. At 25 mm/s one small box = {{0.04}} s and one large box = {{0.2|0.20}} s, so HR = {{300}} / large boxes between two R waves. The limb leads view the {{frontal}} plane, V1–V6 the {{horizontal}} plane, and II = I + {{III|3}}. The normal axis is −30° to {{+90|90}}°; if lead I and {{aVF}} are both positive, the axis is normal. 1st-degree AV block: PR > 0.20 s. Mobitz {{I|1}}: PR lengthens until a beat drops. 3rd-degree block: P waves and QRS are {{independent}}. ST {{depression}} = ischaemia, ST {{elevation}} = injury, a pathological {{Q}} wave = necrosis. Hyperkalaemia gives {{peaked|tall}} T waves."}
 ]},

{id:10,icon:"🫀",title:"Cardiac cycle & hemodynamics",short:"Valve commander",slug:"cardiac-cycle-and-hemodynamics",
 q:"Who opens and closes the valves – and how do pressure, flow and resistance move the blood?",
 stages:[
 {id:"guided",type:"valves",mode:"guided",title:"Walk through one heartbeat",sub:"The cycle pauses at every valve event",
  intro:"Golden rule: valves are passive. A valve opens when the pressure behind it is higher than the pressure in front of it. Watch the curves cross.",
  take:"P → atrial kick. QRS → mitral closes (S1) → isovolumetric contraction → aortic opens (~80 mmHg) → ejection (~70 mL) → aortic closes (S2, dicrotic notch) → isovolumetric relaxation → mitral opens → filling."},
 {id:"commander",type:"valves",mode:"commander",title:"You are the valves",sub:"Open and close them at the right moment",
  intro:"Now nobody pauses for you. Tap MITRAL or AORTIC exactly when its valve should open or close. Watch where the pressure curves cross. 3 heartbeats, each a bit faster.",
  take:"Mitral closes when LV > LA · Aortic opens when LV > Aorta · Aortic closes when LV < Aorta · Mitral opens when LV < LA."},
 {id:"numbers",type:"match",title:"Volumes, pressures, times",sub:"The numbers of one beat",
  intro:"Match each item to its typical value (left heart, 75 bpm).",
  pairs:[["End-diastolic volume (EDV)","≈120 mL"],["End-systolic volume (ESV)","≈50 mL"],["Stroke volume (EDV − ESV)","≈70 mL"],["Ejection fraction","55–60 %"],["Aortic valve opens at","≈80 mmHg"],["Peak LV pressure","≈120 mmHg"],["Peak RV pressure","≈25 mmHg"],["One cycle at 75 bpm","0.8 s (0.3 systole + 0.5 diastole)"],["Isovolumetric contraction","≈0.05 s"],["Atrial kick adds","10–15 % of filling"]],
  take:"EDV 120 − ESV 50 = SV 70 mL, EF 55–60 %. LV 120 / RV 25 mmHg. 0.8 s = 0.3 systole + 0.5 diastole."},
 {id:"pv",type:"order",title:"Draw the pressure–volume loop",sub:"A → B → C → D",fig:"pv",
  intro:"Start at A (mitral valve just opened). Tap the phases in the order the loop is drawn.",
  items:[{t:"Filling (A → B)",i:"Mitral open: volume 50 → 120 mL at low pressure."},{t:"Isovolumetric contraction (B → C)",i:"All valves closed: pressure rises, volume stays 120 mL."},{t:"Ejection (C → D)",i:"Aortic open: volume 120 → 50 mL, pressure peaks ~120 mmHg."},{t:"Isovolumetric relaxation (D → A)",i:"All valves closed: pressure falls, volume stays 50 mL."}],
  take:"Loop width = stroke volume. Loop area = stroke work (P × V). Efficiency ≈ 20–25 %. Pressure work costs more O₂ than volume work."},
 {id:"murmurs",type:"sort",title:"Systolic or diastolic murmur?",sub:"Think: which valve should be open now?",
  intro:"Systole: semilunar valves OPEN, AV valves CLOSED. A narrow open valve or a leaking closed valve makes turbulence.",buckets:["Systolic murmur","Diastolic murmur"],
  items:[["Aortic stenosis",0,"In systole the aortic valve should be wide open – it is narrow."],["Mitral insufficiency",0,"In systole the mitral valve should be closed – it leaks back."],["Pulmonary stenosis",0,"Open in systole, but narrow."],["Tricuspid insufficiency",0,"Closed in systole, but leaks."],["Mitral stenosis",1,"In diastole the mitral valve should be open – it is narrow."],["Aortic insufficiency",1,"In diastole the aortic valve should be closed – it leaks back."],["Tricuspid stenosis",1,"Open in diastole, but narrow."],["Pulmonary insufficiency",1,"Closed in diastole, but leaks."]],
  take:"Systolic: AS, PS, MI, TI. Diastolic: MS, TS, AI, PI. Murmur = turbulent flow."},
 {id:"sounds",type:"mcq",title:"Heart sounds",sub:"S1–S4 and where to listen",
  qs:[{q:"S1 is caused by…",o:["Closure of the AV (mitral + tricuspid) valves","Closure of the semilunar valves","Rapid filling","Atrial contraction"],why:"S1 = AV valves close = start of systole, just after QRS."},
   {q:"S2 is caused by…",o:["Closure of the semilunar (aortic + pulmonary) valves","Opening of the AV valves","Closure of the AV valves","Atrial contraction"],why:"S2 = semilunar valves close = end of systole, at the end of the T wave."},
   {q:"S3 in a 20-year-old athlete…",o:["Can be normal (rapid filling)","Is always pathological","Means aortic stenosis","Is caused by atrial contraction"],why:"S3 = rapid filling: normal in young people, pathological in older adults."},
   {q:"S4 means…",o:["Atrial contraction into a stiff ventricle – always pathological","A normal sound in children","Mitral valve opening","Semilunar valve closure"],why:"S4 is always pathological. S3 + S4 = gallop rhythm."},
   {q:"Where do you listen to the AORTIC valve?",o:["2nd ICS right sternal border","2nd ICS left sternal border","4th–5th ICS left sternal border","5th ICS midclavicular line (apex)"],why:"Aortic 2nd ICS right · pulmonary 2nd ICS left · tricuspid 4th–5th left sternal border · mitral 5th ICS MCL (apex)."},
   {q:"Where do you listen to the MITRAL valve?",o:["5th ICS midclavicular line (apex)","2nd ICS right","2nd ICS left","4th ICS right"],why:"Mitral = apex, 5th ICS midclavicular line."},
   {q:"In the left atrial pressure curve, the v wave is…",o:["Atrial filling against a closed AV valve","Atrial contraction","Bulging of the AV valve","Ventricular ejection"],why:"a = atrial contraction · c = AV valve bulging/closure · v = venous filling of the atrium while the AV valve is closed."}],
  take:"S1 AV valves close · S2 semilunar close · S3 rapid filling (normal if young) · S4 stiff ventricle (always abnormal)."},
 {id:"lab",type:"num",title:"Hemodynamics lab",sub:"Ohm, Poiseuille, MAP – calculate",
  intro:"Flow = ΔP / R · R = 8ηL / πr⁴ · MAP = DP + ⅓ PP",
  qs:[{q:"An arteriole narrows to half its radius. Resistance rises how many times?",a:16,tol:0,u:"×",why:"R ∝ 1/r⁴ → (½)⁻⁴ = 16. Small radius change = huge effect."},
   {q:"The vessel length doubles (radius unchanged). Resistance rises how many times?",a:2,tol:0,u:"×",why:"R ∝ L → doubling length doubles R."},
   {q:"BP 120/80 mmHg. Pulse pressure?",a:40,tol:0,u:"mmHg",why:"PP = SP − DP = 120 − 80 = 40."},
   {q:"BP 120/80 mmHg. Mean arterial pressure?",a:93,tol:1,u:"mmHg",why:"MAP = DP + ⅓PP = 80 + 13.3 ≈ 93."},
   {q:"BP 150/90 mmHg. Mean arterial pressure?",a:110,tol:1,u:"mmHg",why:"MAP = 90 + ⅓ × 60 = 110."},
   {q:"MAP 93 mmHg, CVP 3 mmHg, TPR 18 mmHg·min/L. Cardiac output?",a:5,tol:0.1,u:"L/min",why:"CO = (MAP − CVP) / TPR = 90 / 18 = 5 L/min."},
   {q:"EDV 140 mL, ESV 60 mL. Stroke volume?",a:80,tol:0,u:"mL",why:"SV = EDV − ESV = 80 mL."}],
  take:"R ∝ 1/r⁴ – arterioles rule resistance. MAP ≈ CO × TPR ≈ DP + ⅓PP. Flow depends on the pressure DIFFERENCE."},
 {id:"vessels",type:"mcq",title:"Vessels, flow and the cuff",sub:"Where, why and how fast",
  qs:[{q:"Where is the steepest pressure drop in the circulation?",o:["Arterioles","Aorta","Capillaries","Veins"],why:"Arterioles are the main resistance vessels (sympathetic tone, metabolites, hormones)."},
   {q:"Why is blood slowest in the capillaries (~0.3 mm/s)?",o:["Their TOTAL cross-sectional area is the largest","They are the narrowest single tubes","Viscosity is highest there","Pressure is zero there"],why:"Velocity = flow / total cross-sectional area. Slow = time for exchange."},
   {q:"Reynolds number 5000. Flow is…",o:["Turbulent – noisy","Laminar – silent","Stopped","Always pulsatile"],why:"Re < 2000 laminar, > 4000 turbulent (murmurs, Korotkoff sounds)."},
   {q:"With the cuff, the FIRST Korotkoff sound marks…",o:["Systolic pressure","Diastolic pressure","Mean pressure","Pulse pressure"],why:"First turbulent spurts = SP. Sound disappears = DP (flow laminar again)."},
   {q:"Anaemia does what to vascular resistance?",o:["Lowers it (lower viscosity)","Raises it","No effect","Raises it 16-fold"],why:"Viscosity depends on haematocrit. Low Hct → low η → low R (and functional murmurs)."},
   {q:"Which vessels are the 'capacitance' (blood reservoir)?",o:["Veins","Elastic arteries","Arterioles","Capillaries"],why:"Elastic arteries = pressure reservoir · arterioles = resistance · capillaries = exchange · veins = capacitance."},
   {q:"What keeps diastolic pressure at ~80 mmHg?",o:["Elastic recoil of the aorta","Atrial contraction","Venous valves","Capillary pressure"],why:"The aorta stretches in systole and recoils in diastole (Windkessel)."},
   {q:"Hypertension starts at…",o:["> 130/80 mmHg","> 160/100 mmHg","> 120/60 mmHg","> 90/60 mmHg"],why:"Hypertension > 130/80 · hypotension < 90/60."}],
  take:"Arterioles = steepest drop. Capillaries = slowest (largest total area). Turbulence = sound. 1st Korotkoff = SP, silence = DP."},
 {id:"recall",type:"recall",title:"Rebuild it from scratch",sub:"The whole cycle from memory",
  text:"Valves are {{passive}}: they open and close only because of {{pressure}} differences. After the QRS the ventricle contracts, the {{AV|mitral|atrioventricular|mitral and tricuspid}} valves close ({{S1}}), and for ≈0.05 s all valves are closed: {{isovolumetric|isovolumic}} contraction. When LV pressure exceeds aortic pressure (≈ {{80}} mmHg) the aortic valve opens and about {{70}} mL is ejected; LV pressure peaks near {{120}} mmHg. When LV pressure falls below aortic pressure the aortic valve closes ({{S2}}) and the dicrotic {{notch}} appears. Isovolumetric {{relaxation}} follows, then the mitral valve opens and the ventricle fills – mostly by rapid filling, topped up by the atrial {{kick|contraction}}. EDV ≈ {{120}} mL, ESV ≈ {{50}} mL, EF ≈ 55–60 %. Outside the heart, flow = ΔP / {{R|resistance}}; by Poiseuille, resistance depends on 1 / r to the power {{4|four}}, so the {{arterioles}} control resistance. MAP ≈ CO × {{TPR|total peripheral resistance}} ≈ DP + ⅓ {{PP|pulse pressure}} ≈ 93 mmHg. With the cuff, the first Korotkoff sound = {{systolic|SP|systolic pressure}} pressure, and the sound disappears at {{diastolic|DP|diastolic pressure}} pressure."}
 ]},

{id:11,icon:"💪",title:"Cardiac output",short:"Pump manager",slug:"cardiac-output",
 q:"Who decides how much the heart pumps – the heart, the nerves, or the tissues that need the blood?",
 stages:[
 {id:"values",type:"match",title:"Definitions & values",sub:"The core numbers",
  intro:"Match each term to its definition or value.",
  pairs:[["Cardiac output","HR × SV ≈ 5 L/min"],["Cardiac index","≈3 L/min/m²"],["Cardiac reserve","100–400 % (up to 20–30 L/min)"],["Ejection fraction","SV / EDV = 55–70 %"],["EF of a failing heart","≈30 %"],["Fick principle","CO = VO₂ / (CaO₂ − CvO₂)"],["Venous return","(MCP − RAP) / R"],["Mean circulatory pressure","≈7 mmHg"]],
  take:"CO = HR × SV ≈ 5 L/min. EF = SV/EDV. Fick: CO = VO₂ / (CaO₂ − CvO₂). VR = (MCP − RAP)/R and CO = VR."},
 {id:"fick",type:"num",title:"Measure the output",sub:"Fick, HR × SV, EF",
  intro:"Calculate. Units in brackets.",
  qs:[{q:"VO₂ = 250 mL/min, CaO₂ = 200 mL/L, CvO₂ = 150 mL/L. CO? (L/min)",a:5,tol:0.1,u:"L/min",why:"250 / (200 − 150) = 5 L/min."},
   {q:"VO₂ = 300 mL/min, CaO₂ = 200 mL/L, CvO₂ = 140 mL/L. CO? (L/min)",a:5,tol:0.1,u:"L/min",why:"300 / 60 = 5 L/min."},
   {q:"Exercise: VO₂ = 1500 mL/min, CaO₂ = 200 mL/L, CvO₂ = 100 mL/L. CO? (L/min)",a:15,tol:0.2,u:"L/min",why:"1500 / 100 = 15 L/min – tissues extract more O₂ AND flow rises."},
   {q:"HR 70/min, SV 70 mL. CO? (L/min)",a:4.9,tol:0.1,u:"L/min",why:"70 × 70 = 4900 mL ≈ 4.9 L/min."},
   {q:"SV 70 mL, EDV 120 mL. EF? (%)",a:58,tol:1,u:"%",why:"70 / 120 ≈ 58 % – normal (55–70 %)."},
   {q:"EDV 150 mL, ESV 105 mL. EF? (%)",a:30,tol:1,u:"%",why:"SV 45 / 150 = 30 % → typical failing heart."}],
  take:"CO = HR × SV. Fick: VO₂ / (a−v O₂ difference). EF = SV / EDV."},
 {id:"levers",type:"sort",title:"Which lever does it pull?",sub:"HR, preload, afterload or contractility",
  intro:"CO = HR × SV, and SV = preload + afterload + contractility. Which lever does each item move first?",buckets:["Heart rate","Preload","Afterload","Contractility"],
  items:[["Vagal (M2) stimulation",0,"↓ HR."],["Atropine",0,"Blocks M2 → ↑ HR."],["Fever / thyroid hormones",0,"↑ HR."],["Skeletal muscle pump",1,"↑ venous return → ↑ EDV."],["Haemorrhage",1,"↓ blood volume → ↓ VR → ↓ EDV."],["Respiratory pump",1,"Inspiration lowers thoracic pressure → ↑ VR."],["Aortic stenosis",2,"The ventricle must overcome more pressure → ↑ afterload."],["High aortic pressure",2,"LV afterload = aortic pressure."],["Digoxin",3,"↑ Ca²⁺ᵢ → ↑ contractility."],["Hypoxia / acidosis",3,"↓ contractility."],["Adrenaline on β1",3,"↑ Ca²⁺ → ↑ contractility (and ↑ HR too)."],["Aortic insufficiency",1,"Blood leaks back in diastole → ↑ EDV (preload)."]],
  take:"HR: ANS, thyroid, temperature, drugs. Preload = EDV (venous return). Afterload = aortic pressure. Contractility = force at a given length (β1, Ca²⁺, digoxin)."},
 {id:"predict",type:"cosim",mode:"predict",title:"Predict the patient",sub:"Arrows first – then watch the PV loop",
  intro:"Read the case, predict the arrows (immediate effect, before reflexes), then see the loop change."},
 {id:"pump",type:"cosim",mode:"lab",title:"Run the pump",sub:"Missions with live PV loop",
  intro:"Move the levers. Complete the missions. Watch how the loop and CO react."},
 {id:"concepts",type:"mcq",title:"Starling, Anrep, Bowditch",sub:"Concepts that are always asked",
  qs:[{q:"Frank–Starling: ↑ EDV leads to ↑ force because…",o:["More stretch → better actin–myosin overlap and ↑ Ca²⁺ sensitivity","More Ca²⁺ enters through β1","The heart rate rises","Afterload falls"],why:"Preload = fibre length before contraction. Stretch → better overlap + Ca²⁺ sensitivity → ↑ SV."},
   {q:"The main job of Frank–Starling is…",o:["Beat-to-beat balance of right and left ventricular output","Raising HR in exercise","Measuring CO","Lowering TPR"],why:"If RV pumps a bit more, LV receives more → LV pumps more. Outputs stay matched."},
   {q:"'Homeometric' regulation means…",o:["Same fibre length, different force","Different length, same force","Same heart rate","Same pressure"],why:"Homeometric = same length. Examples: Anrep and Bowditch."},
   {q:"Anrep effect:",o:["↑ aortic pressure → ↑ contractility","↑ HR → ↑ force","↑ EDV → ↑ force","↑ vagus → ↓ HR"],why:"Anrep = afterload ↑ → contractility ↑ (the heart fights back)."},
   {q:"Bowditch effect (Treppe):",o:["↑ HR → ↑ force","↑ aortic pressure → ↑ force","↑ EDV → ↑ force","↑ K⁺ → ↑ force"],why:"Treppe = staircase: faster rate → stronger beats."},
   {q:"Why does CO fall when HR goes above ~180/min?",o:["Too little filling time → EDV and SV fall","Contractility falls to zero","Afterload disappears","The vagus takes over"],why:"Diastole shortens most at high HR → poor filling."},
   {q:"At rest, who mainly decides the cardiac output?",o:["The tissues (sum of local flows = venous return)","The SA node alone","The vagus nerve","The aortic valve"],why:"Each organ controls its own flow; the sum is VR; the heart pumps out what returns. CO = VR."},
   {q:"Long-term, CO is roughly…",o:["Inversely proportional to TPR","Proportional to TPR","Independent of TPR","Equal to MAP"],why:"CO ~ 1/TPR. ↓ TPR (anaemia, hyperthyroidism, beriberi, AV fistula) → high CO."},
   {q:"Which causes LOW cardiac output?",o:["Haemorrhage","AV fistula","Hyperthyroidism","Anaemia"],why:"Low CO: heart disease or ↓ VR (haemorrhage, venous dilation, bed rest, hypothyroidism) → shock."},
   {q:"Standing up suddenly does what to venous return?",o:["Decreases it","Increases it","No change","Doubles it"],why:"Blood pools in leg veins → ↓ VR → ↓ EDV → ↓ SV (until reflexes act)."}],
  take:"Starling = heterometric (length). Anrep (pressure) & Bowditch (rate) = homeometric. HR > 180 → CO falls. At rest the tissues decide CO; CO ~ 1/TPR."},
 {id:"recall",type:"recall",title:"Rebuild it from scratch",sub:"The whole story from memory",
  text:"Cardiac output = {{HR|heart rate}} × {{SV|stroke volume}} ≈ {{5}} L/min (cardiac index ≈ 3 L/min/m²). It can be measured with the {{Fick}} principle: CO = VO₂ / (CaO₂ − CvO₂). Heart rate is raised by sympathetic {{β1|beta1|b1|beta 1}} stimulation and lowered by vagal {{M2}} stimulation; above about {{180}} bpm the filling time is too short and CO falls. Stroke volume depends on {{preload}} (EDV), {{afterload}} (aortic pressure) and {{contractility|inotropy}}. Frank–Starling: more {{stretch|EDV|filling}} → better actin–myosin overlap → stronger beat; it balances the {{right}} and left ventricles beat by beat. Higher afterload → {{lower|less|decreased|reduced|smaller}} SV and higher ESV. Same length, different force is {{homeometric}} regulation: the {{Anrep}} effect (↑ aortic pressure → ↑ contractility) and the {{Bowditch|Treppe}} effect (↑ HR → ↑ force). Venous return = (MCP − RAP) / R, with MCP ≈ {{7}} mmHg; in steady state CO = {{VR|venous return}}. At rest the {{tissues|organs}} decide the CO: each organ sets its own flow, and the heart pumps out what returns."}
 ]}
];

/* =====================================================================
   STATE HELPERS
   ===================================================================== */
const lecById=id=>LECTURES.find(l=>l.id===+id);
const stKey=(l,s)=>l+"."+s;
const stars=n=>"★".repeat(n)+"☆".repeat(3-n);
function lecProgress(L){const d=L.stages.filter(s=>S.st[stKey(L.id,s.id)]).length;return d/L.stages.length}
function dueInfo(L){const r=S.rv[L.id];if(!r)return null;return{due:r.due<=Date.now(),days:Math.ceil((r.due-Date.now())/DAY),box:r.box}}

/* =====================================================================
   VIEWS
   ===================================================================== */
const app=$("#hgApp");
const params=new URLSearchParams(location.search);
const CURVES=+ROOT.dataset.curves||0;
if(!CURVES){if(!location.hash&&params.get("l"))location.hash="l"+params.get("l")+(params.get("s")?"-"+params.get("s"):"");
window.addEventListener("hashchange",route);}
let stopAnim=null;
function route(){if(stopAnim){stopAnim();stopAnim=null}$("#hgToast").className="";const h=location.hash.slice(1).split("-");document.body.classList.toggle("g-playing",!!h[0]);if(h[0])ROOT.scrollIntoView({block:"start"});
 if(!h[0])return home();const L=lecById(h[0].slice(1));if(!L)return home();
 if(!h[1])return lecture(L);if(h[1]==="cards")return cards(L);const st=L.stages.find(s=>s.id===h[1]);if(!st)return lecture(L);play(L,st)}

function home(){
 app.innerHTML=`<p class="mute">Pick a lecture. Every game ends with <b>“Rebuild it from scratch”</b>: if you can fill that in from memory, you own the topic.</p>`+
 LECTURES.map(L=>{const p=lecProgress(L),d=dueInfo(L);return `<div class="card lec" data-l="${L.id}"><div class="ic">${L.icon}</div><div style="flex:1"><div class="sub">Lecture ${L.id} · ${esc(L.title)}</div><h3>${esc(L.short)}${d?(d.due?'<span class="badge">review due</span>':'<span class="badge ok">next review in '+d.days+' d</span>'):""}</h3><div class="bar"><i style="width:${Math.round(p*100)}%"></i></div></div></div>`}).join("")+
 `<p class="foot">Progress is saved only in this browser.</p>`;
 app.querySelectorAll(".lec").forEach(c=>c.onclick=()=>location.hash="l"+c.dataset.l);
}

function lecture(L){
 const nextIdx=L.stages.findIndex(s=>!S.st[stKey(L.id,s.id)]);const d=dueInfo(L);
 app.innerHTML=`<a class="hg-nav" href="#">‹ All heart lectures</a><div class="mute">Lecture ${L.id} · ${esc(L.title)}</div><h1>${L.icon} ${esc(L.short)}</h1><div class="bigq"><b>Big question:</b> ${esc(L.q)}</div>
 ${d&&d.due?'<div class="take"><b>Review due.</b> Your memory needs a refresh today – play “Rebuild it from scratch”.</div>':""}
 <div id="stages"></div>
 <div style="margin-top:14px"><button class="btn ghost" id="cardsBtn">🃏 Must-know cards</button> <a class="btn ghost" style="text-decoration:none" href="${SITE}physiology/${L.slug}/">📖 Read the lecture</a></div>`;
 $("#stages").innerHTML=L.stages.map((s,i)=>{const r=S.st[stKey(L.id,s.id)];return `<button class="stage ${r?"done":""} ${i===nextIdx?"next":""}" data-s="${s.id}"><span class="n">${i+1}</span><span class="t"><b>${esc(s.title)}</b><span>${esc(s.sub||"")}</span></span>${r?'<span class="stars">'+stars(r.best)+"</span>":""}</button>`}).join("");
 app.querySelectorAll(".stage").forEach(b=>b.onclick=()=>location.hash="l"+L.id+"-"+b.dataset.s);
 $("#cardsBtn").onclick=()=>location.hash="l"+L.id+"-cards";
}

function cards(L){
 const list=[];L.stages.forEach(s=>{if(s.type==="match")s.pairs.forEach(p=>list.push([p[0],p[1]]))});
 app.innerHTML=`<a class="hg-nav" href="#l${L.id}">‹ Back to lecture ${L.id}</a><h1>🃏 Must-know cards</h1><p class="mute">Say the answer out loud, then tap to check. These are the facts to learn by heart.</p>
 <button class="btn ghost" id="shuf">Shuffle</button><div id="cl"></div><h2>Key takeaways</h2>${L.stages.filter(s=>s.take).map(s=>`<div class="take"><b>${esc(s.title)}:</b> ${esc(s.take)}</div>`).join("")}`;
 const draw=a=>{$("#cl").innerHTML=a.map(([q,a2])=>`<div class="flip"><b>${esc(q)}</b><div class="a">${esc(a2)}</div></div>`).join("");app.querySelectorAll(".flip").forEach(f=>f.onclick=()=>f.classList.toggle("open"))};
 draw(list);$("#shuf").onclick=()=>draw(shuffle(list));
}

function play(L,st){
 app.innerHTML=`<a class="hg-nav" href="#l${L.id}">‹ Lecture ${L.id} · stage ${L.stages.indexOf(st)+1} of ${L.stages.length}</a><h1>${esc(st.title)}</h1><div id="box"></div>`;
 const box=$("#box");
 const api={finish:(mis,total,wrongs)=>finish(L,st,mis,total,wrongs||[])};
 R[st.type](box,st,api,L);
}

function finish(L,st,mis,total,wrongs){
 if(stopAnim){stopAnim();stopAnim=null}
 const n=mis===0?3:mis<=Math.max(2,Math.round(total*0.2))?2:1;const k=stKey(L.id,st.id);
 const prev=S.st[k];S.st[k]={best:Math.max(n,prev?prev.best:0),plays:(prev?prev.plays:0)+1,last:Date.now()};
 let extra="";
 if(st.type==="recall"){const r=S.rv[L.id]||{box:0};if(mis<=2){r.box=Math.min((r.box||0)+1,GAPS.length);r.due=Date.now()+GAPS[r.box-1]*DAY;extra=`<p>Next review in <b>${GAPS[r.box-1]} day${GAPS[r.box-1]>1?"s":""}</b>. Each successful review pushes it further away (1 → 3 → 7 → 14 → 30 → 60 days).</p>`}else{r.box=0;r.due=Date.now()+DAY;extra="<p>Come back <b>tomorrow</b> and rebuild it again – the gaps will grow once you get it nearly perfect.</p>"}S.rv[L.id]=r}
 save();
 const idx=L.stages.indexOf(st),next=L.stages[idx+1];
 const words=n===3?"Alhamdulillah – perfect!":n===2?"Very good – a few slips.":"Keep going – repeat it once more.";
 ROOT.scrollIntoView({block:"start"});
 app.innerHTML=`<a class="hg-nav" href="#l${L.id}">‹ Back to lecture ${L.id}</a><h1>${esc(st.title)}</h1><div class="card" style="text-align:center"><div class="stars" style="font-size:2rem">${stars(n)}</div><b>${words}</b><p class="mute">${mis} mistake${mis===1?"":"s"}${total?" · "+total+" items":""}</p></div>${extra}
 ${st.take?`<div class="take"><b>Learn by heart:</b> ${esc(st.take)}</div>`:""}
 ${wrongs.length?`<h2>Look at these again</h2>${[...new Set(wrongs)].map(w=>`<div class="why bad">${w}</div>`).join("")}`:""}
 <div style="margin-top:14px">${next?`<button class="btn gold" id="nx">Next: ${esc(next.title)} →</button>`:`<button class="btn gold" id="nx">Back to lecture</button>`}<button class="btn ghost" id="again">Play again</button></div>`;
 $("#nx").onclick=()=>location.hash="l"+L.id+(next?"-"+next.id:"");
 $("#again").onclick=()=>route();
}

/* =====================================================================
   STAGE RENDERERS
   ===================================================================== */
const R={};

R.order=(box,st,api)=>{
 let i=0,mis=0,miss=0;const wr=[],items=st.items;
 box.innerHTML=`<p class="intro">${esc(st.intro)}</p>${st.fig?'<div class="fig" id="fig"></div>':""}<ol class="chain" id="chain"></ol><div class="chips" id="chips"></div>`;
 const fig=()=>{if(st.fig)$("#fig").innerHTML=FIG[st.fig](i)};fig();
 shuffle(items.map((_,k)=>k)).forEach(k=>{const b=document.createElement("button");b.className="chip";b.textContent=items[k].t;b.dataset.k=k;
  b.onclick=()=>{if(k===i){b.remove();miss=0;const li=document.createElement("li");li.innerHTML=`<b>${esc(items[k].t)}</b><small>${esc(items[k].i)}</small>`;$("#chain").append(li);i++;fig();
    if(i===items.length){toast("ok","Complete!");setTimeout(()=>api.finish(mis,items.length,wr),1300)}else toast("ok")}
   else{mis++;miss++;b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");wr.push(`After “${esc(i?items[i-1].t:"the start")}” comes <b>${esc(items[i].t)}</b>, not “${esc(items[k].t)}”.`);
    toast("bad",i?`What comes right after “${items[i-1].t}”?`:"What comes first?");
    if(miss>=2){const h=box.querySelector(`.chip[data-k="${i}"]`);if(h)h.classList.add("hint")}}};
  $("#chips").append(b)});
};

function seqQuiz(box,st,api,list,render){ /* generic one-by-one runner */
 let n=0,mis=0;const wr=[];
 const step=()=>{if(n>=list.length)return api.finish(mis,list.length,wr);
  box.innerHTML=`${st.intro&&n===0||st.intro?`<p class="intro">${esc(st.intro||"")}</p>`:""}<div class="prog">${list.map((_,k)=>`<i class="${k<n?"d":""}"></i>`).join("")}</div><div id="qb"></div>`;
  render($("#qb"),list[n],(ok,wrongTxt,auto)=>{if(!ok){mis++;if(wrongTxt)wr.push(wrongTxt)}n++;if(auto)setTimeout(step,auto);});
  if(n>0)box.scrollIntoView({block:"start"});};
 step();
 return{next:()=>{}};
}
function optButtons(el,opts,correct,onAnswer,why,q){
 el.innerHTML+=`<div class="opts">${opts.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join("")}</div><div id="whyb"></div>`;
 let tries=0;
 el.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{if(b.disabled)return;const k=+b.dataset.k;
  if(k===correct){b.classList.add("right");el.querySelectorAll(".opt").forEach(x=>x.disabled=true);toast("ok");
   el.querySelector("#whyb").innerHTML=`<div class="why ok">${why?esc(why):"Correct."}</div><button class="btn" id="nb" style="margin-top:10px">Next →</button>`;
   el.querySelector("#nb").onclick=()=>onAnswer(tries===0,`${esc(q)} → <b>${esc(opts[correct])}</b>`,1);}
  else{tries++;b.classList.add("wrong");b.disabled=true;toast("bad");if(tries>=2)el.querySelectorAll(".opt")[correct].classList.add("hint")}});
}

R.mcq=(box,st,api)=>{const list=shuffle(st.qs);seqQuiz(box,st,api,list,(el,q,done)=>{
 const order=shuffle(q.o.map((_,k)=>k));let fig="";
 if(q.fig){if(q.fig.ecg)fig=`<div class="fig ecg">${ecgSVG(q.fig.ecg)}</div><div class="mute" style="font-size:.75rem">↔ swipe the strip to see all 6 seconds</div>`;else if(q.fig.leads)fig=`<div class="fig" style="max-width:${Object.keys(q.fig.leads).length*120}px">${leadsFig(q.fig.leads)}</div>`}
 el.innerHTML=`${fig}<div class="q">${esc(q.q)}</div>`;
 optButtons(el,order.map(k=>q.o[k]),order.indexOf(0),(ok,w,a)=>done(ok,w,a),q.why,q.q)})};

R.match=(box,st,api)=>{const list=shuffle(st.pairs);const rights=st.pairs.map(p=>p[1]);
 seqQuiz(box,st,api,list,(el,p,done)=>{const others=shuffle(rights.filter(r=>r!==p[1])).slice(0,4);const opts=shuffle([p[1],...others]);
  el.innerHTML=`<div class="q">${esc(p[0])}</div>`;optButtons(el,opts,opts.indexOf(p[1]),(ok,w,a)=>done(ok,`${esc(p[0])} → <b>${esc(p[1])}</b>`,a),p[2]||`${p[0]}: ${p[1]}`,p[0])})};

R.sort=(box,st,api)=>{const list=shuffle(st.items);
 seqQuiz(box,st,api,list,(el,it,done)=>{el.innerHTML=`<div class="q">${esc(it[0])}</div>`;
  optButtons(el,st.buckets,it[1],(ok,w,a)=>done(ok,`${esc(it[0])} → <b>${esc(st.buckets[it[1]])}</b>`,a),it[2],it[0])})};

R.num=(box,st,api)=>{seqQuiz(box,st,api,st.qs,(el,q,done)=>{
 const ans=typeof q.a==="function"?q.a():q.a;let tries=0;
 el.innerHTML=`${q.fig&&q.fig.ecg?`<div class="fig ecg">${ecgSVG(q.fig.ecg)}</div><div class="mute" style="font-size:.75rem">↔ swipe the strip to see all 6 seconds</div>`:""}<div class="q">${esc(q.q)}</div><div class="prow"><input class="numin" type="number" inputmode="decimal" step="any" id="ni" placeholder="?"> <b>${esc(q.u||"")}</b> <button class="btn" id="ck">Check</button></div><div id="whyb"></div>`;
 const fin=ok=>{$("#ck").disabled=true;$("#ni").disabled=true;$("#whyb").innerHTML=`<div class="why ${ok?"ok":"bad"}">Answer: <b>${ans} ${esc(q.u||"")}</b><br>${esc(q.why)}</div><button class="btn" id="nb" style="margin-top:10px">Next →</button>`;$("#nb").onclick=()=>done(ok&&tries===0,`${esc(q.q)} → <b>${ans} ${esc(q.u||"")}</b>`,1)};
 const go=()=>{const v=parseFloat(String($("#ni").value).replace(",","."));if(isNaN(v))return;
  if(Math.abs(v-ans)<=q.tol+1e-9){toast("ok");fin(true)}
  else if(Math.abs(v-ans)<=Math.max(q.tol*2.5,Math.abs(ans)*0.08)&&tries===0){tries++;toast("almost","Close – recheck your counting.")}
  else{tries++;toast("bad");if(tries>=2)fin(false)}};
 $("#ck").onclick=go;$("#ni").onkeydown=e=>{if(e.key==="Enter")go()};})};

R.curve=(box,st,api)=>{let i=0,mis=0;const wr=[];const opts=[...st.steps.map(s=>s.a),...(st.extra||[])];const labels=st.steps.map(s=>s.l);
 const draw=()=>{box.innerHTML=`<p class="intro">${esc(st.intro)}</p><div class="fig">${apSVG(st.kind,i,labels)}</div><div id="qb"></div>`;
  if(i>=st.steps.length){$("#qb").innerHTML=`<div class="why ok">Curve complete. Trace it once with your finger and say every phase out loud.</div><button class="btn gold" id="fn" style="margin-top:10px">Finish</button>`;$("#fn").onclick=()=>api.finish(mis,st.steps.length,wr);return}
  const s=st.steps[i],order=shuffle(opts);const qb=$("#qb");qb.innerHTML=`<div class="q">${esc(s.ph)}: what drives it?</div>`;
  optButtons(qb,order,order.indexOf(s.a),(ok)=>{if(!ok){mis++;wr.push(`${esc(s.ph)} → <b>${esc(s.a)}</b>`)}i++;draw()},s.why,s.ph)};
 draw()};

R.recall=(box,st,api)=>{
 const parts=[];let idx=0;const html=esc(st.text).replace(/\{\{([^}]+)\}\}/g,(_,a)=>{const ans=a.split("|");parts.push(ans);const w=Math.max(4,Math.min(13,ans[0].length+2));return `<input data-i="${idx++}" style="width:${w*0.62+1}em" autocomplete="off" autocapitalize="off" spellcheck="false">`});
 box.innerHTML=`<p class="intro">Fill every gap from memory – no peeking. Small spelling slips count as “almost”. Wrong gaps stay open so you can fix them, but only your first try counts.</p><div class="card recall">${html}</div><div id="res"></div><button class="btn" id="hint">Hint (first letter)</button><button class="btn gold" id="ck">Check</button>`;
 const inputs=[...box.querySelectorAll("input")];let first=true,mis=0;const wr=[];
 inputs.forEach((x,k)=>x.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();(inputs[k+1]||$("#ck")).focus()}});
 $("#hint").onclick=()=>{const x=inputs.find(x=>!x.classList.contains("ok")&&!x.value);if(x){x.value=parts[+x.dataset.i][0][0];x.focus();x.dataset.h=1}};
 $("#ck").onclick=()=>{let wrong=0,alm=0;inputs.forEach(x=>{if(x.classList.contains("ok"))return;const i=+x.dataset.i;const j=judge(x.value,parts[i]);x.classList.remove("bad","almost");
   const f=x.nextElementSibling&&x.nextElementSibling.classList.contains("fix")?x.nextElementSibling:null;if(f)f.remove();
   if(j==="ok"||j==="almost"){x.classList.add(j==="ok"?"ok":"almost");x.disabled=true;if(j==="almost"){alm++;x.insertAdjacentHTML("afterend",`<span class="fix" style="color:var(--alm)">(${esc(parts[i][0])})</span>`)}if(x.dataset.h&&first)mis+=0.5}
   else{wrong++;x.classList.add("bad");if(first){mis++;wr.push(`Gap: <b>${esc(parts[i][0])}</b>${x.value?" (you wrote “"+esc(x.value)+"”)":""}`)}if(!first)x.insertAdjacentHTML("afterend",`<span class="fix">${esc(parts[i][0])}</span>`)}});
  first=false;
  if(!wrong){toast(alm?"almost":"ok",alm?"Check the spelling in orange.":"Rebuilt from scratch!");$("#res").innerHTML=`<button class="btn gold" id="fn">See result →</button>`;$("#fn").onclick=()=>api.finish(Math.round(mis),parts.length,wr);$("#ck").disabled=true;$("#hint").disabled=true}
  else{toast("bad",`${wrong} gap${wrong>1?"s":""} to fix. Press Check again to see the answers.`)}};
};

/* =====================================================================
   VALVE COMMANDER (cardiac cycle, left heart)
   ===================================================================== */
const CY=0.8;
function cyc(t){t=((t%CY)+CY)%CY;return t}
function pLV(t){t=cyc(t);if(t<0.05)return lerp(10,80,smooth(t/0.05));
 if(t<0.30){const x=(t-0.05)/0.25;return x<0.4?80+40*smooth(x/0.4):120-20*smooth((x-0.4)/0.6)}
 if(t<0.38)return lerp(100,13.5,smooth((t-0.30)/0.08));
 if(t<0.68)return t<0.45?lerp(13.5,3,smooth((t-0.38)/0.07)):lerp(3,6,(t-0.45)/0.23);
 if(t<0.78)return lerp(6,8.3,smooth((t-0.68)/0.1));return lerp(8.3,10,(t-0.78)/0.02)}
function pAo(t){t=cyc(t);if(t<0.05)return lerp(82,80,t/0.05);
 if(t<0.30)return pLV(t)-2+4*smooth((t-0.27)/0.03);
 return lerp(102,82,Math.pow((t-0.30)/0.5,0.6))-6*Math.exp(-Math.pow((t-0.304)/0.006,2)/2)}
function pLA(t){t=cyc(t);let v;if(t<0.05)v=8+3*Math.exp(-Math.pow((t-0.025)/0.012,2)/2);else if(t<0.38)v=lerp(8,14,smooth((t-0.05)/0.33));else if(t<0.48)v=lerp(14,6.5,smooth((t-0.38)/0.1));else v=lerp(6.5,8,(t-0.48)/0.32);
 return v+5*Math.exp(-Math.pow((t-0.72)/0.025,2)/2)}
function vLV(t){t=cyc(t);if(t<0.05)return 120;if(t<0.30){const x=(t-0.05)/0.25;return 120-70*(1-Math.pow(1-x,1.8))}if(t<0.38)return 50;
 if(t<0.55)return 50+55*smooth((t-0.38)/0.17);if(t<0.68)return lerp(105,108,(t-0.55)/0.13);if(t<0.78)return lerp(108,120,smooth((t-0.68)/0.1));return 120}
function phaseAt(t){t=cyc(t);if(t<0.05)return"Isovolumetric contraction";if(t<0.30)return"Ejection";if(t<0.38)return"Isovolumetric relaxation";if(t<0.68)return t<0.55?"Rapid filling":"Diastasis";return"Atrial contraction (kick)"}
const T0=0.55;
function wiggersBase(){const X=t=>22+(t-T0)/CY*296,YP=p=>112-p*0.78,YV=v=>176-(v-40)*0.5;
 let lv="",ao="",la="",vol="",ecg="";for(let t=T0;t<=T0+CY+1e-9;t+=0.004){const x=X(t).toFixed(1);lv+=x+","+YP(pLV(t)).toFixed(1)+" ";ao+=x+","+YP(pAo(t)).toFixed(1)+" ";la+=x+","+YP(pLA(t)).toFixed(1)+" ";vol+=x+","+YV(vLV(t)).toFixed(1)+" ";
  const m={ev:[{k:"P",t:0.64},{k:"QRS",t:0.775},{k:"T",t:1.05,a:0.3,w:0.05}]};ecg+=x+","+(205-ecgValue(t,m)*9).toFixed(1)+" "}
 const ev=[[0.80,"S1"],[1.10,"S2"]];
 let s=`<svg viewBox="0 0 330 222" id="wsvg" data-ex="wig"><rect x="22" y="10" width="296" height="104" fill="#fbfcfe"/>
 <text x="2" y="${YP(120)+3}" font-size="7" fill="#667085">120</text><text x="6" y="${YP(80)+3}" font-size="7" fill="#667085">80</text><text x="6" y="${YP(0)+3}" font-size="7" fill="#667085">0</text>
 <line x1="22" y1="${YP(80)}" x2="318" y2="${YP(80)}" stroke="#eef1f6"/><line x1="22" y1="${YP(120)}" x2="318" y2="${YP(120)}" stroke="#eef1f6"/>
 <polyline points="${ao}" fill="none" stroke="#d6303f" stroke-width="1.8"/><polyline points="${lv}" fill="none" stroke="#2c6fd1" stroke-width="2"/><polyline points="${la}" fill="none" stroke="#2a9d6f" stroke-width="1.6"/>
 <text x="2" y="132" font-size="7" fill="#667085">mL</text><text x="2" y="${YV(120)+3}" font-size="7" fill="#667085">120</text><text x="6" y="${YV(50)+3}" font-size="7" fill="#667085">50</text>
 <polyline points="${vol}" fill="none" stroke="#7a5af8" stroke-width="1.8"/><polyline points="${ecg}" fill="none" stroke="#111" stroke-width="1"/>
 ${ev.map(([t,n])=>`<g id="snd${n}" opacity="0.25"><rect x="${X(t)-9}" y="211" width="18" height="10" rx="3" fill="#c9a227"/><text x="${X(t)}" y="219" font-size="7" text-anchor="middle" font-weight="700">${n}</text></g>`).join("")}
 <line id="cur" x1="22" y1="8" x2="22" y2="221" stroke="#13284b" stroke-width="1.2"/><circle id="dLV" r="3" fill="#2c6fd1"/><circle id="dAo" r="3" fill="#d6303f"/><circle id="dLA" r="3" fill="#2a9d6f"/><circle id="dV" r="3" fill="#7a5af8"/></svg>`;
 return{svg:s,X,YP,YV}}
function pvMini(){const X=v=>18+(v-30)*1.35,Y=p=>120-p*0.85;let d="";for(let t=0;t<=CY;t+=0.004)d+=X(vLV(t)).toFixed(1)+","+Y(pLV(t)).toFixed(1)+" ";
 return{svg:`<svg viewBox="0 0 160 130" data-ex="pvm"><line x1="18" y1="120" x2="156" y2="120" stroke="#9aa3b5"/><line x1="18" y1="120" x2="18" y2="6" stroke="#9aa3b5"/><text x="154" y="128" font-size="7" text-anchor="end" fill="#667085">volume</text><text x="21" y="12" font-size="7" fill="#667085">LV pressure</text><polyline points="${d}" fill="rgba(201,162,39,.12)" stroke="#c9a227" stroke-width="1.6"/><circle id="pvd" r="4" fill="#13284b"/></svg>`,X,Y}}

R.valves=(box,st,api)=>{
 const W=wiggersBase(),P=pvMini();
 box.innerHTML=`<p class="intro">${esc(st.intro)}</p>
 <div class="fig">${W.svg}<div class="legend"><span><i style="background:#2c6fd1"></i>LV pressure</span><span><i style="background:#d6303f"></i>Aorta</span><span><i style="background:#2a9d6f"></i>LA</span><span><i style="background:#7a5af8"></i>LV volume</span><span><i style="background:#111"></i>ECG</span></div></div>
 <div class="phase" id="ph"></div>
 <div class="gauges"><div class="gauge"><b id="gLV">0</b><span>LV mmHg</span></div><div class="gauge"><b id="gAo">0</b><span>Aorta mmHg</span></div><div class="gauge"><b id="gLA">0</b><span>LA mmHg</span></div><div class="gauge"><b id="gV">0</b><span>LV mL</span></div></div>
 <div class="valves"><button class="vbtn open" id="vM">Mitral valve<span class="st">OPEN</span></button><button class="vbtn closed" id="vA">Aortic valve<span class="st">CLOSED</span></button></div>
 <div class="grid2"><div class="fig" style="margin:0">${P.svg}</div><div id="qb"></div></div>`;
 let t=T0,mitral=true,aortic=false,paused=false,raf=0,last=0,slow=st.mode==="guided"?11:14,mis=0,cycleN=0;const wr=[];
 const setV=()=>{const m=$("#vM"),a=$("#vA");if(!m)return;m.className="vbtn "+(mitral?"open":"closed");m.querySelector(".st").textContent=mitral?"OPEN":"CLOSED";a.className="vbtn "+(aortic?"open":"closed");a.querySelector(".st").textContent=aortic?"OPEN":"CLOSED"};
 const upd=()=>{const tt=T0+((t-T0)%CY);const x=W.X(tt);const c=$("#cur");if(!c)return;c.setAttribute("x1",x);c.setAttribute("x2",x);
  const set=(id,y)=>{const e=$(id);e.setAttribute("cx",x);e.setAttribute("cy",y)};set("#dLV",W.YP(pLV(t)));set("#dAo",W.YP(pAo(t)));set("#dLA",W.YP(pLA(t)));set("#dV",W.YV(vLV(t)));
  $("#gLV").textContent=Math.round(pLV(t));$("#gAo").textContent=Math.round(pAo(t));$("#gLA").textContent=Math.round(pLA(t));$("#gV").textContent=Math.round(vLV(t));
  $("#ph").textContent=phaseAt(t);const pd=$("#pvd");pd.setAttribute("cx",P.X(vLV(t)));pd.setAttribute("cy",P.Y(pLV(t)));
  const c2=cyc(t);$("#sndS1").setAttribute("opacity",Math.abs(c2-0)<0.03||Math.abs(c2-CY)<0.03?1:0.25);$("#sndS2").setAttribute("opacity",Math.abs(c2-0.30)<0.03?1:0.25)};
 setV();upd();
 stopAnim=()=>cancelAnimationFrame(raf);

 if(st.mode==="guided"){
  const EV=[{t:0.66,qs:[{q:"The P wave fired – the atria contract. What happens to the ventricle?",o:["It gets the last 10–15 % of its filling (atrial kick)","It starts to eject","The mitral valve closes","Nothing – the atria do not matter"],why:"The atrial kick tops up EDV to ≈120 mL – more important at high heart rates. In the LA curve this is the a wave."}]},
   {t:0.80,v:()=>{mitral=false},qs:[{q:"QRS fired. LV pressure rises above LA pressure. Which valve moves?",o:["Mitral valve closes → S1","Aortic valve opens","Mitral valve opens","Aortic valve closes → S2"],why:"LV > LA pushes the mitral leaflets shut = S1, the start of systole."},{q:"Both valves are now closed. Pressure climbs, volume stays 120 mL. This phase is…",o:["Isovolumetric contraction (≈0.05 s)","Ejection","Isovolumetric relaxation","Rapid filling"],why:"Iso-volumetric = same volume. All valves closed."}]},
   {t:0.85,v:()=>{aortic=true},qs:[{q:"LV pressure just passed aortic pressure (~80 mmHg). What happens?",o:["Aortic valve opens → ejection","Mitral valve opens","Aortic valve closes","Nothing until 120 mmHg"],why:"LV > aorta pushes the aortic valve open. Ejection is rapid first, then slower."},{q:"How much blood will leave the LV in this ejection?",o:["≈70 mL (120 − 50)","≈120 mL (all of it)","≈5 L","≈20 mL"],why:"SV = EDV − ESV = 120 − 50 ≈ 70 mL. EF ≈ 58 %."}]},
   {t:1.10,v:()=>{aortic=false},qs:[{q:"LV pressure falls below aortic pressure. What happens?",o:["Aortic valve closes → S2 + dicrotic notch","Mitral valve opens","Mitral valve closes","Aortic valve opens"],why:"Blood tries to flow back, snaps the aortic valve shut = S2. The little dip in the aortic curve = dicrotic notch."},{q:"Where are we on the ECG?",o:["End of the T wave","Middle of the P wave","Start of the QRS","PR segment"],why:"T = ventricular repolarisation → relaxation starts → S2 at the end of T."}]},
   {t:1.18,v:()=>{mitral=true},qs:[{q:"LV pressure falls below LA pressure. What happens?",o:["Mitral valve opens → rapid filling","Aortic valve opens","Mitral valve closes","Aortic valve closes"],why:"LA > LV pushes the mitral valve open. Rapid filling gives ≈70 % of the filling."},{q:"Which phase just ended?",o:["Isovolumetric relaxation (≈0.08 s)","Ejection","Isovolumetric contraction","Atrial contraction"],why:"Between S2 and mitral opening all valves were closed and pressure fell at constant volume (50 mL = ESV)."}]}];
  let e=0;const total=EV.reduce((a,b)=>a+b.qs.length,0);
  const ask=(qs,k)=>{if(k>=qs.length){$("#qb").innerHTML="";paused=false;last=0;raf=requestAnimationFrame(loop);return}const q=qs[k],ord=shuffle(q.o.map((_,j)=>j));const qb=$("#qb");qb.innerHTML=`<div class="q">${esc(q.q)}</div>`;
   optButtons(qb,ord.map(j=>q.o[j]),ord.indexOf(0),ok=>{if(!ok){mis++;wr.push(`${esc(q.q)} → <b>${esc(q.o[0])}</b>`)}ask(qs,k+1)},q.why,q.q);qb.scrollIntoView({block:"nearest",behavior:"smooth"})};
  const loop=ts=>{if(paused)return;if(last)t+=(ts-last)/1000/slow;last=ts;
   if(e<EV.length&&t>=EV[e].t){t=EV[e].t;if(EV[e].v)EV[e].v();setV();upd();paused=true;const ev=EV[e++];ask(ev.qs,0);return}
   if(t>=T0+CY){t=T0+CY-0.0001;upd();return api.finish(mis,total,wr)}upd();raf=requestAnimationFrame(loop)};
  $("#qb").innerHTML=`<div class="why">Press start. The heartbeat will stop at each important moment and ask you what happens.</div><button class="btn gold" id="go" style="margin-top:10px">▶ Start</button>`;
  $("#go").onclick=()=>{$("#qb").innerHTML="";raf=requestAnimationFrame(loop)};
  $("#vM").onclick=$("#vA").onclick=()=>toast("almost","In this round just watch – in the next stage YOU move the valves.");
 } else {
  const TARGET=[{t:0.80,v:"M",to:false,n:"Mitral closes (S1)"},{t:0.85,v:"A",to:true,n:"Aortic opens"},{t:1.10,v:"A",to:false,n:"Aortic closes (S2)"},{t:1.18,v:"M",to:true,n:"Mitral opens"}];
  const SPEEDS=[14,10,7],CYCLES=3,total=TARGET.length*CYCLES;let k=0,hits=0;const tgt=()=>TARGET[k%4];
  const evT=()=>tgt().t+Math.floor(k/4)*CY;
  const press=v=>{if(k>=total||!started)return;const g=tgt(),dt=t-evT();
   if(v===g.v&&dt>=-0.035&&dt<=0.05){if(v==="M")mitral=g.to;else aortic=g.to;setV();hits++;k++;toast("ok",g.n);}
   else{mis++;const msg=v!==g.v?`Wrong valve – watch the ${g.v==="M"?"LV vs LA":"LV vs aorta"} crossing.`:dt<0?"Too early – pressures have not crossed yet.":"Too late!";toast("bad",msg);wr.push(`${esc(g.n)}: ${msg}`)}};
  $("#vM").onclick=()=>press("M");$("#vA").onclick=()=>press("A");
  let started=false;
  const loop=ts=>{if(last)t+=(ts-last)/1000/slow;last=ts;
   if(k<total&&t>evT()+0.05){const g=tgt();if(g.v==="M")mitral=g.to;else aortic=g.to;setV();mis++;wr.push(`Missed: ${esc(g.n)}`);toast("bad","Missed: "+g.n);k++}
   const nc=Math.floor((t-T0)/CY);if(nc!==cycleN){cycleN=nc;slow=SPEEDS[Math.min(nc,2)];if(nc<CYCLES)$("#qb").innerHTML=`<div class="why">Heartbeat ${nc+1} of ${CYCLES} – faster now.</div>`}
   if(t>=T0+CY*CYCLES){upd();return api.finish(mis,total,wr)}upd();raf=requestAnimationFrame(loop)};
  $("#qb").innerHTML=`<div class="why"><b>Rules</b><br>Mitral closes: LV &gt; LA<br>Aortic opens: LV &gt; Aorta<br>Aortic closes: LV &lt; Aorta<br>Mitral opens: LV &lt; LA</div><button class="btn gold" id="go" style="margin-top:10px">▶ Start (heartbeat 1 of 3)</button>`;
  $("#go").onclick=()=>{started=true;$("#qb").innerHTML=`<div class="why">Heartbeat 1 of ${CYCLES}. Watch the blue line (LV).</div>`;raf=requestAnimationFrame(loop)};
 }
};

/* =====================================================================
   PUMP MANAGER (cardiac output simulator)
   ===================================================================== */
const BASE={symp:0,vagus:0,vol:0,after:0,ino:0,hrMul:1,pace:0};
function heart(p){p=Object.assign({},BASE,p);
 let HR=p.pace||72*(1+0.55*p.symp)*(1-0.22*p.vagus)*p.hrMul;HR=clamp(HR,35,220);
 const fill=HR>150?Math.max(0.45,1-(HR-150)/100):1;
 const EDV=(120+22*p.vol+5*p.symp)*fill;
 const contr=1+0.25*p.symp+0.2*p.ino-0.05*p.vagus;
 const ESV=clamp(50+14*p.after-28*(contr-1)+0.15*(EDV-120),15,EDV-8);
 const SV=EDV-ESV,CO=HR*SV/1000,EF=SV/EDV;
 const Pp=120+20*p.after+8*(contr-1),Po=80+15*p.after,Pes=Pp-18,EDP=4+10*Math.pow(Math.max(EDV-50,0)/90,2);
 return{HR,EDV,ESV,SV,CO,EF,Pp,Po,Pes,EDP}}
function loopPath(h){const X=v=>34+v*1.25,Y=p=>162-p*0.92;
 return `M${X(h.ESV)} ${Y(3)} C ${X(h.ESV+(h.EDV-h.ESV)*0.45)} ${Y(2)}, ${X(h.EDV-6)} ${Y(h.EDP*0.6)}, ${X(h.EDV)} ${Y(h.EDP)} L ${X(h.EDV)} ${Y(h.Po)} C ${X(h.EDV-(h.EDV-h.ESV)*0.15)} ${Y(h.Pp+12)}, ${X(h.ESV+(h.EDV-h.ESV)*0.3)} ${Y(h.Pp+8)}, ${X(h.ESV)} ${Y(h.Pes)} Z`}
function loopSVG(h,base){const J=o=>esc(JSON.stringify(o&&{EDV:o.EDV,ESV:o.ESV,EDP:o.EDP,Po:o.Po,Pp:o.Pp,Pes:o.Pes,SV:o.SV,EF:o.EF,HR:o.HR,CO:o.CO}));return `<svg viewBox="0 0 300 180" data-ex="loop" data-h="${J(h)}" data-b="${J(base)}"><line x1="34" y1="162" x2="296" y2="162" stroke="#9aa3b5"/><line x1="34" y1="162" x2="34" y2="8" stroke="#9aa3b5"/>
 ${[50,100,150,200].map(v=>`<text x="${34+v*1.25}" y="174" font-size="8" text-anchor="middle" fill="#667085">${v}</text>`).join("")}${[50,100,150].map(p=>`<text x="30" y="${162-p*0.92+3}" font-size="8" text-anchor="end" fill="#667085">${p}</text>`).join("")}
 <text x="292" y="156" font-size="8" text-anchor="end" fill="#667085">volume mL</text><text x="38" y="14" font-size="8" fill="#667085">mmHg</text>
 ${base?`<path d="${loopPath(base)}" fill="none" stroke="#b7bfcd" stroke-width="2" stroke-dasharray="4 3"/>`:""}<path data-seg="loop" d="${loopPath(h)}" fill="rgba(201,162,39,.15)" stroke="#c9a227" stroke-width="2.6"/></svg>`}
function statRow(h,b){const f=(v,d)=>v.toFixed(d);const cell=(lab,v,bv,d,u)=>`<div class="gauge"><b>${f(v,d)}</b><span>${lab}${u?" "+u:""}${b?`<br>${bv>v+1e-6?"▼":bv<v-1e-6?"▲":"="} was ${f(bv,d)}`:""}</span></div>`;
 return `<div class="gauges">${cell("HR",h.HR,b&&b.HR,0,"/min")}${cell("SV",h.SV,b&&b.SV,0,"mL")}${cell("CO",h.CO,b&&b.CO,1,"L/min")}${cell("EF",h.EF*100,b&&b.EF*100,0,"%")}</div><div class="gauges">${cell("EDV",h.EDV,b&&b.EDV,0,"mL")}${cell("ESV",h.ESV,b&&b.ESV,0,"mL")}${cell("LV peak",h.Pp,b&&b.Pp,0,"mmHg")}${cell("Filling",Math.min(100,h.EDV/120*100),b&&Math.min(100,b.EDV/120*100),0,"%")}</div>`}

const SCEN=[
 {n:"Running for the bus",d:"Sympathetic drive ↑↑, muscle pump and venoconstriction push more blood back.",p:{symp:2,vol:1},ask:["HR","EDV","SV","CO"],why:"β1 → ↑ HR and ↑ contractility (↓ ESV). More venous return → ↑ EDV → Frank–Starling → ↑ SV. Both factors rise → CO ×3–4."},
 {n:"Bleeding: 1.5 L blood loss",d:"Haemorrhage – look only at the immediate effect, before reflexes.",p:{vol:-2},ask:["EDV","SV","CO"],why:"↓ blood volume → ↓ venous return → ↓ EDV (preload) → Frank–Starling in reverse → ↓ SV → ↓ CO. (Then the baroreflex raises HR.)"},
 {n:"Strong vagal stimulation",d:"ACh floods the M2 receptors of the SA node.",p:{vagus:2},ask:["HR","CO"],why:"M2 → ↑ K⁺ efflux → flatter prepotential → ↓ HR → ↓ CO. The vagus has only a weak effect on ventricular force."},
 {n:"Aortic stenosis",d:"The ventricle must squeeze through a narrow aortic valve.",p:{after:2},ask:["ESV","SV","CO"],why:"↑ afterload → the ventricle stops ejecting earlier → ↑ ESV, ↓ SV, ↓ CO. Long-term: hypertrophy (pressure work costs much O₂)."},
 {n:"Digoxin is given",d:"A positive inotropic drug.",p:{ino:2},ask:["ESV","SV","EF"],why:"↑ Ca²⁺ᵢ → ↑ contractility → ejects more → ↓ ESV → ↑ SV and ↑ EF."},
 {n:"β-blocker is given",d:"β1 receptors are blocked.",p:{ino:-1.2,hrMul:0.78},ask:["HR","SV","CO"],why:"β1 blocked → ↓ HR (chronotropy) and ↓ contractility (inotropy) → ↓ SV and ↓ CO."},
 {n:"IV fluid infusion",d:"1 L saline goes into the veins.",p:{vol:1.5},ask:["EDV","SV","CO"],why:"↑ blood volume → ↑ VR → ↑ EDV → Frank–Starling → ↑ SV → ↑ CO."},
 {n:"Tachycardia at 200/min",d:"A fast arrhythmia drives the ventricle at 200 beats per minute.",p:{pace:200},ask:["EDV","SV","CO"],why:"Above ~180/min diastole is too short to fill → ↓ EDV → ↓ SV. The fall in SV beats the rise in HR → ↓ CO."},
 {n:"Atropine is given",d:"M2 receptors are blocked – vagal brake removed.",p:{hrMul:1.4},ask:["HR","CO"],why:"Atropine blocks M2 → the SA node runs closer to its intrinsic ~100/min → ↑ HR → ↑ CO."},
 {n:"Severe anaemia / AV fistula",d:"Total peripheral resistance falls, more blood rushes back to the heart.",p:{after:-1.5,vol:1},ask:["SV","CO"],why:"↓ TPR → ↓ afterload and ↑ venous return → ↑ SV → high cardiac output (CO ~ 1/TPR)."}];
function dir(a,b,rel){const d=(a-b)/Math.max(Math.abs(b),1e-6);return d>rel?1:d<-rel?-1:0}

R.cosim=(box,st,api)=>{
 const B=heart({});
 if(st.mode==="predict"){
  const list=shuffle(SCEN).slice(0,7);let n=0,mis=0,total=0;const wr=[];
  const show=()=>{if(n>=list.length)return api.finish(mis,total,wr);const sc=list[n];const H=heart(sc.p);const pred={};
   box.innerHTML=`<p class="intro">${esc(st.intro)}</p><div class="prog">${list.map((_,k)=>`<i class="${k<n?"d":""}"></i>`).join("")}</div><div class="card"><b style="color:var(--navy)">Case: ${esc(sc.n)}</b><p>${esc(sc.d)}</p></div>
   ${sc.ask.map(v=>`<div class="prow"><label>${v}</label><div class="arrows" data-v="${v}"><button data-d="-1">↓</button><button data-d="0">↔</button><button data-d="1">↑</button></div></div>`).join("")}
   <button class="btn gold" id="ck" disabled>Check</button><div id="out"></div>`;
   box.querySelectorAll(".arrows").forEach(a=>a.querySelectorAll("button").forEach(b=>b.onclick=()=>{if($("#ck").dataset.done)return;a.querySelectorAll("button").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");pred[a.dataset.v]=+b.dataset.d;$("#ck").disabled=Object.keys(pred).length<sc.ask.length}));
   $("#ck").onclick=()=>{$("#ck").dataset.done=1;$("#ck").style.display="none";let bad=0;
    sc.ask.forEach(v=>{const truth=dir(H[v],B[v],0.03);total++;const a=box.querySelector(`.arrows[data-v="${v}"]`);a.querySelector(`[data-d="${truth}"]`).classList.add("right");if(pred[v]!==truth){bad++;mis++;a.querySelector(`[data-d="${pred[v]}"]`).classList.add("wrong");wr.push(`${esc(sc.n)}: ${v} ${truth>0?"↑":truth<0?"↓":"↔"}`)}});
    toast(bad?"bad":"ok",bad?`${bad} arrow${bad>1?"s":""} wrong – look at the loop.`:"All arrows right!");
    $("#out").innerHTML=`<div class="why ${bad?"bad":"ok"}">${esc(sc.why)}</div><div class="fig">${loopSVG(H,B)}<div class="legend"><span><i style="background:#b7bfcd"></i>normal (dashed)</span><span><i style="background:#c9a227"></i>this case</span></div></div>${statRow(H,B)}<button class="btn" id="nb">Next case →</button>`;
    $("#nb").onclick=()=>{n++;show();ROOT.scrollIntoView({block:"start"})};$("#out").scrollIntoView({behavior:"smooth",block:"start"})}};
  show();
 } else {
  const p=Object.assign({},BASE);
  const SL=[["symp","Sympathetic (β1)",0,2,0.1],["vagus","Vagus (M2)",0,2,0.1],["vol","Blood volume / venous return",-2,2,0.1],["after","Afterload (aortic pressure)",-2,2,0.1],["ino","Inotropic drug (− blocker … + digoxin)",-2,2,0.1],["pace","Pacemaker rate (0 = off)",0,220,10]];
  const MIS=[["Exercise like an athlete: reach CO ≥ 18 L/min",h=>h.CO>=18],["Make the heart efficient: EF ≥ 70 %",h=>h.EF>=0.7],["Show the danger of tachycardia: pace ≥ 190/min AND CO below 5 L/min",(h,q)=>q.pace>=190&&h.CO<5],["Simulate shock after bleeding: CO < 3 L/min with only blood volume moved",(h,q)=>h.CO<3&&q.vol<0&&q.symp===0&&q.vagus===0&&q.after===0&&q.ino===0&&!q.pace],["Pure Frank–Starling: raise SV ≥ 90 mL with ONLY blood volume",(h,q)=>h.SV>=90&&q.vol>0&&q.symp===0&&q.ino===0&&q.after<=0&&!q.pace&&q.vagus===0]];
  const done=new Set();
  box.innerHTML=`<p class="intro">${esc(st.intro)}</p><div id="ms"></div><div class="fig" id="lp"></div><div id="sr"></div>${SL.map(([k,lab,mn,mx,stp])=>`<div class="slider"><label><span>${lab}</span><span id="v_${k}">0</span></label><input type="range" min="${mn}" max="${mx}" step="${stp}" value="0" data-k="${k}"></div>`).join("")}<button class="btn ghost" id="rs">Reset to normal</button><button class="btn gold" id="fn">Finish</button>`;
  const draw=()=>{const h=heart(p);$("#lp").innerHTML=loopSVG(h,B);const ox=$("#lp").nextElementSibling;if(ox&&ox.classList.contains("exbox"))ox.remove();$("#sr").innerHTML=statRow(h,B);
   MIS.forEach((m,i)=>{if(!done.has(i)&&m[1](h,p)){done.add(i);toast("ok","Mission complete: "+m[0])}});
   $("#ms").innerHTML=MIS.map((m,i)=>`<div class="mission ${done.has(i)?"done":""}">${done.has(i)?"✓":"○"} ${esc(m[0])}</div>`).join("")};
  box.querySelectorAll("input[type=range]").forEach(r=>r.oninput=()=>{p[r.dataset.k]=+r.value;$("#v_"+r.dataset.k).textContent=r.dataset.k==="pace"?(+r.value?r.value+"/min":"off"):(+r.value>0?"+":"")+(+r.value).toFixed(1);draw()});
  $("#rs").onclick=()=>{Object.assign(p,BASE);box.querySelectorAll("input[type=range]").forEach(r=>{r.value=0;$("#v_"+r.dataset.k).textContent=r.dataset.k==="pace"?"off":"0"});draw()};
  $("#fn").onclick=()=>api.finish(MIS.length-done.size,MIS.length,MIS.filter((_,i)=>!done.has(i)).map(m=>"Mission not done: "+esc(m[0])));
  draw();box.querySelector('[data-k="pace"]').nextElementSibling;$("#v_pace").textContent="off";
 }
};

/* =====================================================================
   TAP-TO-EXPLAIN – every curve tells what happens at the point you tap
   ===================================================================== */
const NS="http://www.w3.org/2000/svg";
function svgEl(tag,at){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);return e}
function svgPt(svg,ev){const p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
function nearOn(els,x,y,n=90){let best=null;for(const el of els){let L=0;try{L=el.getTotalLength()}catch(e){continue}
 for(let i=0;i<=n;i++){const q=el.getPointAtLength(L*i/n),d=Math.hypot(q.x-x,q.y-y);if(!best||d<best.d)best={el,x:q.x,y:q.y,d}}}return best}
const r0=v=>Math.round(v);
const vals=rows=>`<div class="exv">${rows.map(([k,v])=>`<span><b>${v}</b>${k}</span>`).join("")}</div>`;
const LOCK={t:"Not drawn yet 🙂",b:"Answer the question first – then tap this part again and it explains itself.",c:"#9aa3b5",lock:1};

/* ---- action potentials ---- */
const APX={
 ventricular:{
  rest:{t:"Phase 4 – resting potential (≈ −90 mV)",c:"#c9a227",b:"The cell is at rest. Inward-rectifier K⁺ channels (I<sub>K1</sub>) stay open, so the membrane sits close to the K⁺ equilibrium potential. The Na⁺/K⁺-ATPase keeps the gradients. Nothing happens until the neighbouring cell depolarises it through gap junctions.<br><b>ECG:</b> TP segment (electrical diastole).<br><b>Clinic:</b> hyperkalaemia makes this potential less negative → fast Na⁺ channels inactivate → slower conduction, arrhythmias."},
  0:{t:"Phase 0 – rapid upstroke",c:"#d6303f",b:"Threshold (≈ −70 mV) is reached → fast voltage-gated Na⁺ channels open. The huge Na⁺ influx drives the membrane to about +25 mV in 1–2 ms. This fast upstroke is why the impulse spreads so quickly through the ventricle.<br><b>ECG:</b> the QRS complex.<br><b>Clinic:</b> class I antiarrhythmics (lidocaine, flecainide) block these Na⁺ channels → flatter upstroke, wider QRS."},
  1:{t:"Phase 1 – early repolarisation (notch)",c:"#7a5af8",b:"The Na⁺ channels inactivate (h-gate closes) and a <b>transient outward K⁺ current</b> (I<sub>to</sub>) opens for a moment → the small notch from +25 to ≈ +5 mV."},
  2:{t:"Phase 2 – plateau",c:"#2c6fd1",b:"<b>L-type Ca²⁺ channels</b> (DHP receptors) let Ca²⁺ in, and this inflow is balanced by K⁺ outflow (delayed rectifier) → the voltage stays near 0 mV for ≈ 200 ms.<br>The incoming Ca²⁺ triggers <b>Ca²⁺-induced Ca²⁺ release</b> from the SR (ryanodine receptors) → the cell contracts now.<br><b>Why it matters:</b> the long plateau = long absolute refractory period → the heart cannot be tetanised and has time to refill.<br><b>ECG:</b> ST segment (isoelectric because all cells are at the same voltage).<br><b>Clinic:</b> Ca²⁺-channel blockers (verapamil) shorten the plateau and reduce force."},
  3:{t:"Phase 3 – repolarisation",c:"#2a9d6f",b:"The L-type Ca²⁺ channels close, delayed-rectifier K⁺ channels (I<sub>Kr</sub>, I<sub>Ks</sub>) and then I<sub>K1</sub> carry K⁺ out → back to −90 mV. In the second half the cell is <b>relatively refractory</b>: a strong stimulus can already fire a new AP (vulnerable period).<br><b>ECG:</b> the T wave.<br><b>Clinic:</b> drugs that block I<sub>Kr</sub> (hERG) prolong phase 3 → long QT → torsades de pointes."}},
 pacemaker:{
  0:{t:"Early prepotential – funny current I<sub>f</sub>",c:"#d6303f",b:"After repolarisation the cell reaches its most negative value (≈ −60 mV). This <b>hyperpolarisation opens HCN channels</b> → I<sub>f</sub>, a slow Na⁺ inflow ('funny' because it opens on hyperpolarisation). The membrane drifts slowly upward – there is no stable rest.<br><b>Rate control:</b> sympathetic β1 → cAMP ↑ → more I<sub>f</sub> → steeper slope → faster HR. Vagus (M2, ACh) → less cAMP + more K⁺ out → flatter slope and more negative start → slower HR.<br><b>Clinic:</b> ivabradine blocks I<sub>f</sub> → lowers HR."},
  1:{t:"Late prepotential – T-type Ca²⁺",c:"#7a5af8",b:"From about −50 mV the <b>transient (T-type) Ca²⁺ channels</b> open and give the last push up to threshold (≈ −40 mV, dashed line). The steepness of the whole prepotential decides how often the SA node fires (≈ 70/min)."},
  2:{t:"Upstroke – L-type Ca²⁺ (phase 0)",c:"#2c6fd1",b:"At threshold the <b>L-type Ca²⁺ channels</b> open. The fast Na⁺ channels are inactivated at these voltages, so the upstroke is carried by Ca²⁺ and is <b>slow</b> (peak ≈ +10 mV).<br>That slowness is useful in the AV node: it causes the AV delay.<br><b>Clinic:</b> Ca²⁺-channel blockers and β-blockers slow the SA and AV node."},
  3:{t:"Repolarisation – K⁺ out (phase 3)",c:"#2a9d6f",b:"L-type Ca²⁺ channels inactivate and delayed-rectifier K⁺ channels carry K⁺ out → back to the maximum diastolic potential (≈ −60 mV). There is <b>no phase 1 and no plateau</b> in a pacemaker cell."}}};
APX.pacemaker.tail=Object.assign({},APX.pacemaker[0],{t:"Next prepotential starts (I<sub>f</sub>)"});
function exAP(svg,x,y){const kind=svg.dataset.kind,done=+svg.dataset.done,a=AP[kind];
 const n=nearOn([...svg.querySelectorAll("[data-seg]")],x,y);if(!n||n.d>30)return null;
 let key=n.el.dataset.seg;const idx=key==="rest"?4:key==="tail"?0:+key;if(idx>=done)return Object.assign({hl:n.el},LOCK);
 const info=(key==="rest"||(kind==="ventricular"&&key==="4"))?APX.ventricular.rest:APX[kind][key];
 const ms=(n.x-24)/a.xs,mv=40-(n.y-14)/1.08;
 return{t:info.t,c:info.c,b:vals([["ms",r0(ms)],["mV",r0(mv)]])+info.b,hl:n.el,pt:[n.x,n.y]}}

/* ---- ECG ---- */
const RNOTE={nsr:"Sinus rhythm: every P is followed by a QRS, regular RR.",mob1:"Mobitz I (Wenckebach): PR gets longer beat by beat until one P is blocked.",mob2:"Mobitz II: PR constant, then suddenly a P without QRS – His–Purkinje block, risk of complete block.",chb:"3rd-degree block: P waves and QRS complexes beat independently (AV dissociation); slow wide escape rhythm.",af:"Atrial fibrillation: no P waves, fibrillatory baseline, irregularly irregular RR.",flutter:"Atrial flutter: sawtooth F waves ≈ 300/min, regular conduction to the ventricles.",pvc:"Sinus rhythm with one premature ventricular complex (PVC)."};
function ecgExplain(m,spec,t){const ev=m.ev.filter(e=>e.k!=="ST").sort((a,b)=>a.t-b.t),Q=ev.filter(e=>e.k==="QRS"),r=spec.r;
 const hw=e=>e.k==="P"?0.06:e.k==="QRS"?(e.wide?0.1:0.055):(e.w||0.05)*2+0.02;
 let hit=null;for(const e of ev)if(Math.abs(t-e.t)<=hw(e)&&(!hit||Math.abs(t-e.t)<Math.abs(t-hit.t)))hit=e;
 const note=RNOTE[r]?`<div class="exn">This strip: ${RNOTE[r]}</div>`:"";
 if(r==="vf")return{t:"Ventricular fibrillation",c:"#d6303f",band:[0,m.L],b:"No P, no QRS, no T – only chaotic waves. Countless re-entry wavelets make the ventricle quiver instead of contracting → no cardiac output = cardiac arrest. <b>Defibrillate immediately.</b>"};
 if(hit){const e=hit,band=[e.t-hw(e),e.t+hw(e)];
  if(e.k==="P"){const q=Q.find(q=>q.t>e.t&&q.t-e.t<0.45&&!ev.some(p=>p.k==="P"&&p.t>e.t&&p.t<q.t));let b="<b>Atrial depolarisation.</b> The impulse leaves the SA node and spreads over both atria (right first, then left). Normal: < 0.12 s and < 2.5 mm high. The atria contract just after it (atrial kick).";
   if(r==="chb")b+="<br><b>Here:</b> this P has no fixed link to any QRS – the atria and ventricles beat independently.";
   else if(q){const pr=r0((q.t-e.t)*1000);b=vals([["ms PR interval",pr]])+b+`<br><b>Here:</b> PR ≈ ${pr} ms (normal 120–200) → ${pr>200?"<b>prolonged</b>: the AV node conducts too slowly.":"normal AV conduction."}`}
   else b+="<br><b>Here:</b> this P is <b>not followed by a QRS</b> → the impulse was blocked in the AV node / His bundle (dropped beat).";
   return{t:"P wave",c:"#2c6fd1",band,b:b+note}}
  if(e.k==="QRS"){const i=Q.indexOf(e),pv=Q[i-1],nx=Q[i+1],rr=pv?e.t-pv.t:nx?nx.t-e.t:null;
   let b=(rr?vals([["s RR",rr.toFixed(2)],["/min",r0(60/rr)]]):"")+"<b>Ventricular depolarisation</b> (phase 0 of the ventricular AP): His bundle → bundle branches → Purkinje fibres → septum, apex, free walls. Atrial repolarisation is hidden inside it. Normal < 0.10 s.";
   if(e.big)b+="<br><b>Here:</b> premature, wide and bizarre, no P before it, T in the opposite direction, then a compensatory pause → <b>PVC</b> from an ectopic focus in the ventricle.";
   else if(e.wide)b+="<br><b>Here:</b> wide QRS (≥ 0.12 s) → the impulse spreads slowly muscle-to-muscle, not through Purkinje fibres → ventricular (escape) origin or bundle-branch block.";
   else b+=`<br><b>Here:</b> narrow → it came down the normal His–Purkinje path.${ev.some(p=>p.k==="P"&&e.t-p.t>0&&e.t-p.t<0.4)?"":" No P wave before it → the atria are not driving the ventricle."}`;
   if(rr)b+=` Rate from this RR: 60 / ${rr.toFixed(2)} s ≈ ${r0(60/rr)}/min.`;
   return{t:"QRS complex",c:"#d6303f",band,b:b+note}}
  const q=Q.filter(q=>q.t<e.t).pop(),qt=q?(e.t-q.t)+0.1:null;
  let b=(qt?vals([["s QT",qt.toFixed(2)]]):"")+"<b>Ventricular repolarisation</b> (phase 3 of the ventricular AP). Repolarisation runs from epicardium to endocardium, opposite to depolarisation – so the T wave points the same way as the QRS. QT (start QRS → end T) is the whole ventricular AP, QTc < 0.42 s.";
  if((e.a||0.3)<0)b+="<br><b>Here:</b> the T is <b>inverted</b> → secondary to the abnormal depolarisation (after a PVC or wide QRS), or a sign of ischaemia.";
  if(m.ev.some(s=>s.k==="ST"&&q&&s.t===q.t))b+="<br><b>Here:</b> the T merges into an elevated ST segment.";
  return{t:"T wave",c:"#c9a227",band,b:b+note}}
 const prev=ev.filter(e=>e.t+hw(e)<t).pop(),next=ev.find(e=>e.t-hw(e)>t);
 const band=[prev?prev.t+hw(prev):0,next?next.t-hw(next):m.L];
 if(prev&&prev.k==="P"&&next&&next.k==="QRS")return{t:"PR segment",c:"#7a5af8",band,b:"Flat, because the impulse is being <b>held in the AV node</b> (AV delay ≈ 0.1 s) and runs through His bundle – too few cells to show on the surface. The delay lets the atria empty into the ventricles before they contract. Atrial repolarisation also happens now (hidden later in the QRS)."+note};
 if(prev&&prev.k==="QRS"&&next&&next.k==="T"){const st=m.ev.some(s=>s.k==="ST"&&s.t===prev.t);
  return{t:st?"ST segment – ELEVATED":"ST segment",c:st?"#d6303f":"#2a9d6f",band,b:"All ventricular cells are in the <b>plateau (phase 2)</b> at the same voltage → no current flows between them → the line is flat (isoelectric, within 0.5 mm). Mechanically: ejection."+(st?"<br><b>Here:</b> the segment is lifted above baseline → injury current from damaged, partly depolarised myocardium = <b>STEMI</b> (transmural infarction). Read which leads show it to localise the wall.":"")+note}}
 if(m.base&&r==="af")return{t:"Fibrillating baseline",c:"#d6303f",band,b:"Where a flat TP line and a P wave should be, there are only small irregular <b>f waves</b>: the atria fire chaotically at 350–600/min, nobody leads. The AV node lets through only some impulses at random → irregularly irregular RR. No atrial kick, risk of atrial thrombus → stroke."+note};
 if(m.base&&r==="flutter")return{t:"Flutter waves (sawtooth)",c:"#d6303f",band,b:"A <b>macro re-entry circuit</b> around the tricuspid annulus drives the atria at ≈ 300/min → regular sawtooth F waves instead of a flat baseline. The AV node blocks most of them (here every 2nd), so the ventricles beat regularly at a fraction of the rate."+note};
 return{t:"TP segment – electrical diastole",c:"#667085",band,b:"Ventricles fully repolarised and relaxed, the heart is filling. This flat line is the <b>true baseline</b> you compare ST elevation or depression with. It is the part that gets shorter when the heart rate rises."+note}}
function exEcg(svg,x){const spec=JSON.parse(svg.dataset.spec),m=ecgEvents(spec),t=x/25;if(t<0||t>m.L)return null;
 const q=svg.closest("#qb");if(q&&q.querySelector(".opt:not(:disabled),#ni:not(:disabled)"))return{t:"Answer first 🙂",c:"#9aa3b5",lock:1,b:"Read the strip yourself and answer the question. Afterwards tap any wave or line and the strip explains itself."};
 const r=ecgExplain(m,spec,t);if(r.band)r.band=r.band.map(v=>clamp(v,0,m.L)*25);return r}
const EBX=[["P wave",0.04,0.2,"#2c6fd1","<b>Atrial depolarisation</b> – the SA node fires and the wave spreads over both atria. < 0.12 s. The atria contract right after it."],["PR segment",0.2,0.29,"#7a5af8","<b>AV-node delay</b> (≈ 0.1 s): the impulse is held so the atria can empty into the ventricles. PR interval = start P → start QRS = 0.12–0.20 s."],["QRS complex",0.29,0.36,"#d6303f","<b>Ventricular depolarisation</b> via His bundle, bundle branches and Purkinje fibres. < 0.10 s. Atrial repolarisation hides inside it."],["ST segment",0.36,0.53,"#2a9d6f","<b>Plateau (phase 2)</b>: all ventricular cells are depolarised to the same voltage → flat. Mechanically the blood is being ejected."],["T wave",0.53,0.74,"#c9a227","<b>Ventricular repolarisation</b> (phase 3). Same direction as the QRS because repolarisation runs epicardium → endocardium. End of T ≈ S2."]];
function exEcgB(svg,x){const t=x/25,done=+svg.dataset.done;const k=EBX.findIndex(s=>t>=s[1]&&t<s[2]);
 if(k<0)return{t:"Baseline (TP)",c:"#667085",band:[t<0.04?0:0.74*25,t<0.04?1:20],b:"Electrical diastole: nothing is depolarising → flat line. The heart is relaxed and filling."};
 const s=EBX[k];if(k>=done)return Object.assign({band:[s[1]*25,s[2]*25]},LOCK);return{t:s[0],c:s[3],band:[s[1]*25,s[2]*25],b:s[4]}}

/* ---- cardiac cycle (Wiggers + PV loops) ---- */
const PHX=[
 {a:0,b:0.05,t:"Isovolumetric contraction",c:"#d6303f",x:"The QRS has just fired → the ventricle contracts. LV pressure rises above LA → <b>mitral valve closes = S1</b>. LV pressure is still below the aorta → aortic valve stays closed. <b>All valves closed</b>: pressure shoots up 10 → 80 mmHg while volume stays at EDV ≈ 120 mL. LA curve: small c wave (mitral leaflets bulge back)."},
 {a:0.05,b:0.15,t:"Rapid ejection",c:"#d6303f",x:"LV pressure passes aortic pressure (≈ 80 mmHg) → <b>aortic valve opens</b>. About 70 % of the stroke volume leaves in this first third of systole; LV and aortic pressure climb together to ≈ 120 mmHg and the volume curve drops steeply."},
 {a:0.15,b:0.30,t:"Reduced ejection",c:"#b9770e",x:"The ventricle starts to repolarise (T wave). Outflow slows, pressures fall; aortic pressure is now slightly above LV pressure but blood still moves forward by momentum. Volume reaches ESV ≈ 50 mL. Stroke volume = 120 − 50 ≈ 70 mL."},
 {a:0.30,b:0.38,t:"Isovolumetric relaxation",c:"#2a9d6f",x:"LV pressure drops below the aorta → blood swings back and snaps the <b>aortic valve shut = S2</b>, seen as the dicrotic notch (incisura) on the aortic curve. LV pressure is still above LA → mitral stays closed. <b>All valves closed</b>: pressure falls 100 → ~10 mmHg at constant volume (ESV 50 mL). Meanwhile the LA fills from the pulmonary veins (rising v wave)."},
 {a:0.38,b:0.55,t:"Rapid filling",c:"#2c6fd1",x:"LV pressure falls below LA → <b>mitral valve opens</b>. Blood stored in the atrium rushes in – about 70 % of ventricular filling happens now. LA pressure falls (y descent). A loud S3 here means a volume-overloaded ventricle (normal only in the young)."},
 {a:0.55,b:0.68,t:"Diastasis (slow filling)",c:"#2c6fd1",x:"Pressures in LA and LV are almost equal, the volume rises only slightly as blood flows straight through from the pulmonary veins. The <b>longest phase at rest – and the first to disappear</b> when the heart rate rises."},
 {a:0.68,b:0.80,t:"Atrial contraction (atrial kick)",c:"#7a5af8",x:"The P wave fired → the atria contract: <b>a wave</b> in the LA curve and the last 10–15 % of filling, topping the ventricle up to EDV ≈ 120 mL. Important at high heart rates and in stiff ventricles (S4 heard here). Lost in atrial fibrillation."}];
const phOf=t=>{const c=cyc(t);return PHX.find(p=>c>=p.a&&c<p.b)||PHX[6]};
function ecgAt(c){if(Math.abs(c-0.64)<0.05)return"P wave (atrial depolarisation)";if(c>0.735&&c<0.815||c<0.015)return"QRS (ventricular depolarisation)";if(Math.abs(c-0.25)<0.08)return"T wave (ventricular repolarisation)";if(c>0.69&&c<0.735)return"PR segment (AV delay)";if(c>=0.015&&c<0.17)return"ST segment (plateau)";return"TP segment (electrical diastole)"}
function cycleText(t){const c=cyc(t),ph=phOf(t),mit=c>=0.38,ao=c>=0.05&&c<0.30;
 const snd=c<0.03||c>0.77?"S1 (mitral + tricuspid close)":Math.abs(c-0.30)<0.03?"S2 (aortic + pulmonary close)":"";
 return{ph,head:vals([["LV mmHg",r0(pLV(t))],["Aorta mmHg",r0(pAo(t))],["LA mmHg",r0(pLA(t))],["LV mL",r0(vLV(t))]])+`<div class="exn">Mitral <b>${mit?"open":"closed"}</b> · Aortic <b>${ao?"open":"closed"}</b> · ECG: ${ecgAt(c)}${snd?" · 🔊 "+snd:""}</div>`}}
function curveNote(which,t){const c=cyc(t);
 if(which==="Ao")return c>=0.30&&c<0.34?"<b>Aorta – dicrotic notch:</b> the short back-flow that closes the aortic valve.":ao(c)?"<b>Aorta:</b> receives the stroke volume → systolic pressure ≈ 120 mmHg.":"<b>Aorta:</b> valve closed, pressure falls slowly to ≈ 80 mmHg diastolic – the elastic wall recoils and keeps blood flowing (Windkessel).";
 if(which==="LA")return Math.abs(c-0.72)<0.05?"<b>LA – a wave:</b> atrial contraction.":c<0.06?"<b>LA – c wave:</b> the closed mitral valve bulges back into the atrium.":c<0.38?"<b>LA – v wave rising:</b> the atrium fills from the pulmonary veins while the mitral valve is closed.":c<0.48?"<b>LA – y descent:</b> mitral opened, the atrium empties into the ventricle.":"<b>LA:</b> blood flows through it from the lungs into the ventricle.";
 if(which==="V")return c>=0.05&&c<0.30?"<b>LV volume falling</b> – ejection.":c>=0.38?"<b>LV volume rising</b> – filling (EDV ≈ 120 mL at the end).":"<b>LV volume flat</b> – all valves closed (isovolumetric).";
 if(which==="ECG")return"<b>ECG:</b> "+ecgAt(c)+". Electrical events always come just <i>before</i> the mechanical ones.";
 return"<b>LV pressure</b> – the curve that decides every valve: LV > LA closes the mitral, LV > aorta opens the aortic, and the reverse."}
const ao=c=>c>=0.05&&c<0.30;
function exWig(svg,x,y){if(x<22||x>318)return null;const t=T0+(x-22)/296*CY,ph=phOf(t);const X=u=>22+(u-T0)/CY*296;
 let a=ph.a<T0-1e-9?ph.a+CY:ph.a,b=ph.b<=T0+1e-9?ph.b+CY:ph.b;
 let which="LV";if(y>188)which="ECG";else if(y>116)which="V";else{const YP=p=>112-p*0.78;const d=[["LV",pLV(t)],["Ao",pAo(t)],["LA",pLA(t)]].map(([k,v])=>[k,Math.abs(YP(v)-y)]).sort((p,q)=>p[1]-q[1]);which=d[0][1]<12?d[0][0]:""}
 const T=cycleText(t);return{t:ph.t,c:ph.c,band:[X(a),X(b)],b:T.head+(which?`<div class="exn">${curveNote(which,t)}</div>`:"")+ph.x}}
function exPvm(svg,x,y){const Xv=v=>18+(v-30)*1.35,Yp=p=>120-p*0.85;let best=null;for(let t=0;t<CY;t+=0.002){const d=Math.hypot(Xv(vLV(t))-x,Yp(pLV(t))-y);if(!best||d<best.d)best={t,d}}
 if(best.d>18){const pl=svg.querySelector("polyline"),ip=svg.createSVGPoint();ip.x=x;ip.y=y;if(!(pl&&pl.isPointInFill&&pl.isPointInFill(ip)))return null;return{t:"Inside the loop = stroke work",c:"#b9770e",b:"The area enclosed by the loop is the external work of one beat (pressure × volume, ≈ 1 J). Width = stroke volume (120 − 50 = 70 mL)."}}
 const ph=phOf(best.t);let pts="";for(let t=ph.a;t<=ph.b+1e-9;t+=0.004)pts+=Xv(vLV(t)).toFixed(1)+","+Yp(pLV(t)).toFixed(1)+" ";
 return{t:ph.t,c:ph.c,poly:pts,pt:[Xv(vLV(best.t)),Yp(pLV(best.t))],b:cycleText(best.t).head+ph.x}}
const PV4=[{t:"Filling (A → B)",c:"#2c6fd1",b:"Mitral valve open, aortic closed. The ventricle fills from 50 to 120 mL while the pressure hardly rises (relaxed, compliant wall). The shape of this bottom line is the <b>EDPVR</b> – a stiff ventricle makes it steeper."},{t:"Isovolumetric contraction (B → C)",c:"#d6303f",b:"Both valves closed. The ventricle contracts: pressure 10 → 80 mmHg, volume fixed at EDV 120 mL. Begins with S1. The <b>width of the loop</b> is set here by the EDV (preload)."},{t:"Ejection (C → D)",c:"#c9a227",b:"Aortic valve open. Volume 120 → 50 mL, pressure peaks ≈ 120 mmHg. Higher afterload pushes this top line up and ends ejection at a bigger ESV."},{t:"Isovolumetric relaxation (D → A)",c:"#2a9d6f",b:"Both valves closed (starts with S2). Pressure falls 100 → ~5 mmHg at ESV 50 mL. Point D lies on the <b>ESPVR</b> – its slope is the contractility."}];
const PVC={A:"<b>A – mitral valve opens</b> (LV pressure < LA). End of isovolumetric relaxation, start of filling. Volume = ESV ≈ 50 mL.",B:"<b>B – mitral valve closes</b> (S1). End-diastolic point: EDV ≈ 120 mL, EDP ≈ 10 mmHg = preload.",C:"<b>C – aortic valve opens</b> when LV pressure reaches aortic diastolic pressure (≈ 80 mmHg) = afterload the ventricle must overcome.",D:"<b>D – aortic valve closes</b> (S2). End-systolic point: ESV ≈ 50 mL. It lies on the ESPVR line (contractility)."};
function exPv4(svg,x,y){const X=v=>30+v*1.55,Y=p=>150-p*1.05,done=+svg.dataset.done;
 const C=[["A",50,5,3,0],["B",120,10,0,1],["C",120,80,1,2],["D",50,100,2,3]];for(const[n,v,p,s1,s2]of C)if(Math.hypot(X(v)-x,Y(p)-y)<9){if(Math.min(s1,s2)>=done&&n!=="A")return Object.assign({pt:[X(v),Y(p)]},LOCK);return{t:"Point "+n,c:"#13284b",pt:[X(v),Y(p)],b:PVC[n]}}
 const n=nearOn([...svg.querySelectorAll("[data-seg]")],x,y);if(!n)return null;
 if(n.d>14){if(done>=4&&x>X(50)&&x<X(120)&&y<Y(5)&&y>Y(100))return{t:"Area = stroke work",c:"#b9770e",b:"Pressure × volume enclosed by the loop = the external work of one beat. Cardiac efficiency ≈ 20–25 %. Pressure work (high afterload) costs far more O₂ than volume work."};return null}
 const k=+n.el.dataset.seg;if(k>=done)return Object.assign({hl:n.el},LOCK);return Object.assign({hl:n.el,pt:[n.x,n.y]},PV4[k])}
function exLoop(svg,x,y){const h=JSON.parse(svg.dataset.h),B=svg.dataset.b&&svg.dataset.b!=="null"?JSON.parse(svg.dataset.b):null;const X=v=>34+v*1.25,Y=p=>162-p*0.92;
 const path=svg.querySelector('[data-seg="loop"]'),cmp=(k,u,d=0)=>B&&Math.abs(h[k]-B[k])>0.5?` (normal ${B[k].toFixed(d)}${u})`:"";
 const C=[[h.EDV,h.EDP,"End-diastole – mitral closes (S1)",`EDV = <b>${r0(h.EDV)} mL</b>${cmp("EDV"," mL")}, EDP ≈ ${r0(h.EDP)} mmHg. This is the <b>preload</b>: more venous return moves this corner to the right → Frank–Starling → bigger stroke volume.`],
  [h.EDV,h.Po,"Aortic valve opens",`The ventricle has reached aortic diastolic pressure ≈ <b>${r0(h.Po)} mmHg</b>${cmp("Po"," mmHg")} = the <b>afterload</b> it must overcome before any blood leaves.`],
  [h.ESV,h.Pes,"End-systole – aortic closes (S2)",`ESV = <b>${r0(h.ESV)} mL</b>${cmp("ESV"," mL")}. This corner sits on the ESPVR line: stronger contractility (β1, digoxin) moves it left → smaller ESV; higher afterload moves it right/up.`],
  [h.ESV,3,"Mitral valve opens",`Filling starts from ESV = ${r0(h.ESV)} mL.`]];
 for(const[v,p,t,b]of C)if(Math.hypot(X(v)-x,Y(p)-y)<10)return{t,c:"#13284b",pt:[X(v),Y(p)],b};
 const sv=vals([["mL SV",r0(h.SV)],["% EF",r0(h.EF*100)],["/min HR",r0(h.HR)],["L/min CO",h.CO.toFixed(1)]]);
 const n=nearOn([path],x,y,160);if(!n)return null;
 if(n.d>12){const ip=svg.createSVGPoint();ip.x=x;ip.y=y;if(path.isPointInFill&&path.isPointInFill(ip))return{t:"Inside the loop = stroke work",c:"#b9770e",b:sv+`Width of the loop = stroke volume = ${r0(h.EDV)} − ${r0(h.ESV)} = <b>${r0(h.SV)} mL</b>${cmp("SV"," mL")}. Area = pressure × volume = the work of one beat. Compare with the dashed normal loop.`};return null}
 const v=(n.x-34)/1.25,side=Math.abs(v-h.EDV)<3?"ivc":Math.abs(v-h.ESV)<3?"ivr":(162-n.y)/0.92<(h.EDP+h.Po)/2?"fill":"ej";
 const S={fill:["Filling (diastole)","#2c6fd1",`Mitral open: volume ${r0(h.ESV)} → ${r0(h.EDV)} mL at low pressure. This bottom line follows the EDPVR (compliance). ${h.HR>150?"<b>At this heart rate diastole is too short</b> → the ventricle cannot fill completely.":""}`],
  ivc:["Isovolumetric contraction","#d6303f",`All valves closed, volume fixed at EDV ${r0(h.EDV)} mL, pressure rises from ${r0(h.EDP)} to ${r0(h.Po)} mmHg.`],
  ej:["Ejection","#c9a227",`Aortic open: ${r0(h.SV)} mL leave the ventricle, peak pressure ≈ ${r0(h.Pp)} mmHg${cmp("Pp"," mmHg")}. A higher top line = more afterload or stronger contraction.`],
  ivr:["Isovolumetric relaxation","#2a9d6f",`All valves closed, volume fixed at ESV ${r0(h.ESV)} mL, pressure falls to near zero.`]}[side];
 const L=path.getTotalLength();let pts="";for(let i=0;i<=200;i++){const q=path.getPointAtLength(L*i/200),vv=(q.x-34)/1.25,sd=Math.abs(vv-h.EDV)<3?"ivc":Math.abs(vv-h.ESV)<3?"ivr":(162-q.y)/0.92<(h.EDP+h.Po)/2?"fill":"ej";if(sd===side)pts+=q.x.toFixed(1)+","+q.y.toFixed(1)+" "}
 return{t:S[0],c:S[1],b:sv+S[2],poly:pts,pt:[n.x,n.y]}}

const EXF={ap:exAP,ecg:exEcg,ecgb:exEcgB,wig:exWig,pvm:exPvm,pv4:exPv4,loop:exLoop};
function exShow(svg,r){svg.querySelectorAll(".exl").forEach(e=>e.remove());const fig=svg.closest(".fig")||svg.parentNode;let box=fig.nextElementSibling;
 if(!r){if(box&&box.classList.contains("exbox"))box.remove();return}
 const g=svgEl("g",{class:"exl","pointer-events":"none"}),vb=svg.viewBox.baseVal,col=r.c||"#c9a227";
 if(r.band)g.append(svgEl("rect",{x:r.band[0],y:vb.y,width:Math.max(0.5,r.band[1]-r.band[0]),height:vb.height,fill:col,opacity:0.14}));
 if(r.hl){const c=r.hl.cloneNode();c.removeAttribute("data-seg");c.setAttribute("stroke",col);c.setAttribute("stroke-width",(+r.hl.getAttribute("stroke-width")||2)+6);c.setAttribute("opacity",0.3);c.setAttribute("fill","none");c.removeAttribute("stroke-dasharray");g.append(c)}
 if(r.poly)g.append(svgEl("polyline",{points:r.poly,fill:"none",stroke:col,"stroke-width":Math.max(2,vb.width/45),opacity:0.35,"stroke-linecap":"round","stroke-linejoin":"round"}));
 if(r.pt)g.append(svgEl("circle",{cx:r.pt[0],cy:r.pt[1],r:Math.max(1,vb.width/80),fill:"#fff",stroke:col,"stroke-width":Math.max(0.4,vb.width/220)}));
 svg.insertBefore(g,svg.firstElementChild?svg.firstElementChild.nextSibling:null);
 if(!box||!box.classList.contains("exbox")){box=document.createElement("div");box.className="exbox";fig.after(box)}
 box.style.borderColor=col;box.innerHTML=`<button class="exx" aria-label="close">×</button><b class="ext" style="color:${col}">${r.t}</b><div>${r.b}</div>`;
 box.querySelector(".exx").onclick=()=>exShow(svg,null);
 const bb=box.getBoundingClientRect();if(bb.bottom>innerHeight)box.scrollIntoView({block:"nearest",behavior:"smooth"})}
ROOT.addEventListener("click",ev=>{const svg=ev.target.closest&&ev.target.closest("svg[data-ex]");if(!svg)return;const f=EXF[svg.dataset.ex];if(!f)return;
 const p=svgPt(svg,ev);let r=null;try{r=f(svg,p.x,p.y)}catch(e){console.error(e)}if(r)exShow(svg,r)});



/* =====================================================================
   12-LEAD LAB – electrodes on the body, cameras on the heart, walls & arteries
   ===================================================================== */
const WALL={inferior:{c:"#d6303f",n:"Inferior wall",a:"Right coronary artery (RCA) – in most people"},lateral:{c:"#2a9d6f",n:"Lateral wall",a:"Left circumflex (LCx) / diagonal branches of the LAD"},septal:{c:"#7a5af8",n:"Septum",a:"Left anterior descending (LAD) – septal branches"},anterior:{c:"#2c6fd1",n:"Anterior wall",a:"Left anterior descending (LAD)"},cavity:{c:"#667085",n:"No wall – looks into the cavity",a:"Diffuse ST↓ with ST↑ in aVR → think left main / 3-vessel disease"}};
const LEADS=[
 {n:"I",g:"limb",t:"Standard bipolar limb lead (Einthoven)",neg:"RA",pos:"LA",ang:0,w:"lateral",q:"Upright (positive)",x:"Looks from the left side. Lead I + lead III = lead II (Einthoven’s law)."},
 {n:"II",g:"limb",t:"Standard bipolar limb lead (Einthoven)",neg:"RA",pos:"LL",ang:60,w:"inferior",q:"Upright, usually the tallest QRS – the axis (+60°) runs almost parallel to it",x:"Best lead for P waves and the rhythm strip. Looks from below (inferior wall)."},
 {n:"III",g:"limb",t:"Standard bipolar limb lead (Einthoven)",neg:"LA",pos:"LL",ang:120,w:"inferior",q:"Usually upright, smaller; can be negative normally",x:"Looks from below and right (inferior wall)."},
 {n:"aVR",g:"aug",t:"Augmented unipolar limb lead (Goldberger)",neg:"LA + LL",pos:"RA",ang:-150,w:"cavity",q:"Negative – P, QRS and T all point down (the whole heart moves away from the right shoulder)",x:"‘a’ = augmented, ‘V’ = voltage, ‘R’ = right arm. If aVR is upright, check for swapped arm electrodes or dextrocardia."},
 {n:"aVL",g:"aug",t:"Augmented unipolar limb lead (Goldberger)",neg:"RA + LL",pos:"LA",ang:-30,w:"lateral",q:"Variable, often upright",x:"Looks from the upper left: high lateral wall."},
 {n:"aVF",g:"aug",t:"Augmented unipolar limb lead (Goldberger)",neg:"RA + LA",pos:"LL",ang:90,w:"inferior",q:"Upright",x:"‘F’ = foot. Looks straight up from below (+90°): inferior wall."},
 {n:"V1",g:"chest",t:"Unipolar chest (precordial) lead – Wilson",pos:"V1",loc:"4th intercostal space, RIGHT sternal border",h:-112,w:"septal",q:"rS – small r (septum), deep S (big left ventricle moving away)",x:"Sits over the right ventricle and septum. Best lead to see P-wave shape and right bundle branch block (rSR′)."},
 {n:"V2",g:"chest",t:"Unipolar chest (precordial) lead – Wilson",pos:"V2",loc:"4th intercostal space, LEFT sternal border",h:-88,w:"septal",q:"rS, the r a little bigger than in V1",x:"Septum. Find the angle of Louis (sternal angle) = 2nd rib → count down to the 4th space."},
 {n:"V3",g:"chest",t:"Unipolar chest (precordial) lead – Wilson",pos:"V3",loc:"Midway between V2 and V4",h:-65,w:"anterior",q:"RS – transition zone (R ≈ S) is usually V3–V4",x:"Place V4 first, then V3 halfway between V2 and V4."},
 {n:"V4",g:"chest",t:"Unipolar chest (precordial) lead – Wilson",pos:"V4",loc:"5th intercostal space, LEFT midclavicular line",h:-45,w:"anterior",q:"Rs – R now bigger than S",x:"Near the apex. V5 and V6 go on the SAME horizontal line as V4 (not in the 5th space further out)."},
 {n:"V5",g:"chest",t:"Unipolar chest (precordial) lead – Wilson",pos:"V5",loc:"Left anterior axillary line, level with V4",h:-20,w:"lateral",q:"qR – tallest R wave",x:"Lateral wall of the left ventricle."},
 {n:"V6",g:"chest",t:"Unipolar chest (precordial) lead – Wilson",pos:"V6",loc:"Left midaxillary line, level with V4",h:0,w:"lateral",q:"qR – small septal q, tall R",x:"Lateral wall. The R wave grows from V1 to V5 (R-wave progression)."}];
const ELEC={RA:{c:"#d6303f",cn:"red",ca:"white",loc:"Right arm (wrist or forearm)",p:[40,196]},LA:{c:"#e7b416",cn:"yellow",ca:"black",loc:"Left arm (wrist or forearm)",p:[220,196]},LL:{c:"#2a9d6f",cn:"green",ca:"red",loc:"Left leg (ankle or lower leg)",p:[158,292]},RL:{c:"#222",cn:"black",ca:"green",loc:"Right leg – NEUTRAL / ground electrode, it is NOT part of any lead",p:[102,292]},
 V1:{c:"#d6303f",cn:"red (C1)",ca:"red",p:[121,121]},V2:{c:"#e7b416",cn:"yellow (C2)",ca:"yellow",p:[139,121]},V3:{c:"#2a9d6f",cn:"green (C3)",ca:"green",p:[155,130]},V4:{c:"#8b5a2b",cn:"brown (C4)",ca:"blue",p:[171,139]},V5:{c:"#222",cn:"black (C5)",ca:"orange",p:[192,139]},V6:{c:"#7a5af8",cn:"violet (C6)",ca:"purple",p:[211,139]}};
const SPOTS={RA:[40,196],LA:[220,196],LL:[158,292],RL:[102,292],V1:[121,121],V2:[139,121],V3:[155,130],V4:[171,139],V5:[192,139],V6:[211,139],
 d1:[121,105],d2:[139,105],d3:[171,123],d4:[121,139],d5:[192,155],d6:[211,156],d7:[171,155],d8:[88,139],d9:[40,120],d10:[220,120]};
function bodySVG(sel,placed,spots){
 const ics=[[72,"1"],[89,"2"],[105,"3"],[121,"4"],[139,"5"],[156,"6"]];
 let s=`<svg viewBox="0 0 260 304" class="l12-body" data-l12="body">
 <path d="M70 58 Q130 40 190 58 L214 92 L218 228 Q130 246 42 228 L46 92 Z" fill="#fde9dc" stroke="#d9b8a3"/>
 <path d="M70 58 Q46 70 40 110 L30 200 L48 202 L58 120" fill="#fde9dc" stroke="#d9b8a3"/><path d="M190 58 Q214 70 220 110 L230 200 L212 202 L202 120" fill="#fde9dc" stroke="#d9b8a3"/>
 <path d="M80 230 L92 300 L114 300 L124 238 M136 238 L146 300 L168 300 L180 230" fill="#fde9dc" stroke="#d9b8a3"/>
 <path d="M100 26 Q130 4 160 26 Q166 50 150 58 L110 58 Q94 50 100 26 Z" fill="#fde9dc" stroke="#d9b8a3"/>
 <path d="M126 62 L134 62 L134 172 L126 172 Z" fill="#f3d5c2" stroke="#d9b8a3"/><path d="M76 64 L126 66 M134 66 L184 64" stroke="#c9a58f" stroke-width="3" stroke-linecap="round"/>
 ${ics.map(([y])=>`<path d="M${y<100?78:64} ${y} Q100 ${y+5} 126 ${y} M134 ${y} Q160 ${y+5} ${y<100?182:200} ${y}" stroke="#e8cbb8" fill="none"/>`).join("")}
 ${ics.map(([y,t])=>`<text x="62" y="${y+3}" font-size="6.5" fill="#b08a72" text-anchor="end">${t}</text>`).join("")}<text x="62" y="160" font-size="6" fill="#b08a72" text-anchor="end">ribs/ICS</text>
 <path d="M140 118 Q172 108 184 128 Q190 150 168 168 Q150 178 138 160 Q128 140 140 118 Z" fill="#f4b4b4" opacity=".55"/>
 <line x1="171" y1="70" x2="171" y2="225" stroke="#9aa3b5" stroke-dasharray="3 3" stroke-width=".7"/><text x="171" y="232" font-size="6" text-anchor="middle" fill="#667085">MCL</text>
 <line x1="192" y1="92" x2="192" y2="225" stroke="#9aa3b5" stroke-dasharray="3 3" stroke-width=".7"/><text x="192" y="240" font-size="6" text-anchor="middle" fill="#667085">AAL</text>
 <line x1="211" y1="92" x2="211" y2="225" stroke="#9aa3b5" stroke-dasharray="3 3" stroke-width=".7"/><text x="211" y="232" font-size="6" text-anchor="middle" fill="#667085">MAL</text>
 <text x="130" y="186" font-size="6" text-anchor="middle" fill="#b08a72">sternum</text><text x="130" y="60" font-size="5.5" text-anchor="middle" fill="#b08a72">angle of Louis = 2nd rib ↓</text>
 <text x="8" y="296" font-size="7" fill="#667085">patient’s RIGHT</text><text x="252" y="296" font-size="7" fill="#667085" text-anchor="end">patient’s LEFT</text>`;
 if(spots)for(const[k,[x,y]]of Object.entries(spots))s+=`<circle class="l12-spot" data-spot="${k}" cx="${x}" cy="${y}" r="6.5" fill="#fff" stroke="#9aa3b5" stroke-width="1.2" stroke-dasharray="2 1.5"/>`;
 const L=sel&&LEADS.find(l=>l.n===sel),act=new Set();if(L){if(L.g==="chest")act.add(L.pos);else{act.add(L.pos);L.neg.split(" + ").forEach(e=>act.add(e))}}
 if(L&&L.g!=="chest"){const P=ELEC[L.pos].p;L.neg.split(" + ").forEach(e=>{const N=ELEC[e].p;s+=`<line x1="${N[0]}" y1="${N[1]}" x2="${P[0]}" y2="${P[1]}" stroke="${WALL[L.w].c}" stroke-width="2.4" stroke-dasharray="5 3" opacity=".8"/>`})}
 if(L&&L.g==="chest"){const P=ELEC[L.pos].p;s+=`<line x1="160" y1="142" x2="${P[0]}" y2="${P[1]}" stroke="${WALL[L.w].c}" stroke-width="2.4" stroke-dasharray="4 3"/>`}
 for(const[k,e]of Object.entries(ELEC)){if(placed&&!placed.has(k))continue;const[x,y]=e.p,on=act.has(k),sg=L&&L.g!=="chest"?(k===L.pos?"+":act.has(k)?"−":""):"";
  s+=`<g class="l12-el" data-el="${k}"><circle cx="${x}" cy="${y}" r="${on?8.5:7}" fill="${e.c}" stroke="${on?"#13284b":"#fff"}" stroke-width="${on?2.2:1.4}"/><text x="${x}" y="${y+2.6}" font-size="${k.length>2?5:6.4}" text-anchor="middle" fill="#fff" font-weight="700">${k}</text>${sg?`<text x="${x+10}" y="${y-7}" font-size="11" font-weight="800" fill="#13284b">${sg}</text>`:""}</g>`}
 return s+"</svg>"}
function wheelSVG(sel){const cx=120,cy=112,r=84,P=(a,rr)=>[cx+rr*Math.cos(a*Math.PI/180),cy+rr*Math.sin(a*Math.PI/180)];
 let s=`<svg viewBox="0 0 240 242" data-l12="wheel"><text x="120" y="10" font-size="8" text-anchor="middle" fill="#667085">FRONTAL PLANE – limb leads (hexaxial)</text><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e3e6ee"/>
 <path d="M${cx-20} ${cy-10} Q${cx} ${cy-22} ${cx+18} ${cy-8} Q${cx+30} ${cy+10} ${cx+12} ${cy+24} Q${cx-8} ${cy+30} ${cx-22} ${cy+12} Q${cx-30} ${cy} ${cx-20} ${cy-10} Z" fill="#f4b4b4" opacity=".5"/>`;
 const L=sel&&LEADS.find(l=>l.n===sel);
 if(L&&L.g!=="chest"){const w=WALL[L.w].c;if(L.w==="inferior")s+=`<path d="M${cx-22} ${cy+12} Q${cx-8} ${cy+30} ${cx+12} ${cy+24}" stroke="${w}" stroke-width="6" fill="none" stroke-linecap="round"/>`;else if(L.w==="lateral")s+=`<path d="M${cx+18} ${cy-8} Q${cx+30} ${cy+10} ${cx+12} ${cy+24}" stroke="${w}" stroke-width="6" fill="none" stroke-linecap="round"/>`}
 LEADS.filter(l=>l.g!=="chest").forEach(l=>{const[a1,b1]=P(l.ang,r),[a2,b2]=P(l.ang+180,r),on=l.n===sel,c=on?WALL[l.w].c:"#9aa3b5",[tx,ty]=P(l.ang,r+16);
  s+=`<line x1="${a2}" y1="${b2}" x2="${cx}" y2="${cy}" stroke="${c}" stroke-dasharray="3 3" stroke-width="${on?2:1}"/><line x1="${cx}" y1="${cy}" x2="${a1}" y2="${b1}" stroke="${c}" stroke-width="${on?3.4:1.4}"/>
  <g class="l12-tap" data-lead="${l.n}"><circle cx="${a1}" cy="${b1}" r="${on?7:5}" fill="${on?c:"#fff"}" stroke="${c}" stroke-width="1.6"/><text x="${tx}" y="${ty+3}" font-size="${on?10:8.5}" font-weight="700" text-anchor="middle" fill="${on?c:"#13284b"}">${l.n}</text><text x="${tx}" y="${ty+12}" font-size="6.5" text-anchor="middle" fill="#667085">${l.ang>0?"+":""}${l.ang}°</text></g>`});
 return s+`<text x="6" y="238" font-size="6.5" fill="#667085">0° = patient’s left · + angles go DOWN (clockwise)</text></svg>`}
function transSVG(sel){const cx=110,cy=96,r=70,P=(a,rr)=>[cx+rr*Math.cos(a*Math.PI/180),cy+rr*Math.sin(a*Math.PI/180)];
 const L=sel&&LEADS.find(l=>l.n===sel),wc=k=>L&&L.g==="chest"&&L.w===k?WALL[k].c:"#f4b4b4";
 let s=`<svg viewBox="0 0 220 176" data-l12="trans"><text x="110" y="10" font-size="8" text-anchor="middle" fill="#667085">HORIZONTAL PLANE – chest leads (seen from the feet)</text>
 <ellipse cx="${cx}" cy="${cy+8}" rx="96" ry="62" fill="none" stroke="#e3e6ee"/><text x="${cx}" y="${cy+66}" font-size="6.5" text-anchor="middle" fill="#9aa3b5">spine (back)</text><text x="8" y="40" font-size="6.5" fill="#9aa3b5">↑ front (sternum)</text>
 <ellipse cx="${cx+8}" cy="${cy+4}" rx="26" ry="22" fill="${wc("lateral")}" opacity=".55"/><ellipse cx="${cx+8}" cy="${cy+4}" rx="15" ry="12" fill="#fff"/>
 <path d="M${cx-12} ${cy-14} Q${cx-34} ${cy-6} ${cx-26} ${cy+14} Q${cx-16} ${cy+6} ${cx-8} ${cy-2} Z" fill="#f8cfcf"/>
 <path d="M${cx-8} ${cy-14} L${cx-6} ${cy+12}" stroke="${wc("septal")}" stroke-width="6" stroke-linecap="round" opacity=".9"/>
 <path d="M${cx-2} ${cy-17} Q${cx+12} ${cy-22} ${cx+24} ${cy-12}" stroke="${wc("anterior")}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>
 <text x="${cx-22}" y="${cy+4}" font-size="6" fill="#667085">RV</text><text x="${cx+8}" y="${cy+6}" font-size="6" fill="#667085" text-anchor="middle">LV</text>`;
 LEADS.filter(l=>l.g==="chest").forEach(l=>{const on=l.n===sel,c=on?WALL[l.w].c:"#9aa3b5",[a,b]=P(l.h,r),[tx,ty]=P(l.h,r+13);
  s+=`<line x1="${cx}" y1="${cy}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${on?3:1.2}"/><g class="l12-tap" data-lead="${l.n}"><circle cx="${a}" cy="${b}" r="${on?7:5}" fill="${on?c:"#fff"}" stroke="${c}" stroke-width="1.6"/><text x="${tx}" y="${ty+3}" font-size="${on?10:8.5}" font-weight="700" text-anchor="middle" fill="${on?c:"#13284b"}">${l.n}</text></g>`});
 return s+`<text x="4" y="172" font-size="6.5" fill="#667085">patient’s right</text><text x="216" y="172" font-size="6.5" text-anchor="end" fill="#667085">patient’s left</text></svg>`}
function leadCard(n){const l=LEADS.find(x=>x.n===n),W=WALL[l.w];
 const how=l.g==="chest"?`<b>Electrode:</b> ${esc(l.loc)} · colour <b>${ELEC[l.pos].cn}</b> (Europe/IEC; USA: ${ELEC[l.pos].ca})`:l.g==="limb"?`<b>Negative:</b> ${l.neg} (${ELEC[l.neg].cn}) → <b>positive:</b> ${l.pos} (${ELEC[l.pos].cn}) · angle <b>${l.ang>0?"+":""}${l.ang}°</b>`:`<b>Positive:</b> ${l.pos} (${ELEC[l.pos].cn}) against the average of ${l.neg} · angle <b>${l.ang>0?"+":""}${l.ang}°</b>`;
 return `<div class="l12-card" style="border-color:${W.c}"><div class="l12-h"><b style="background:${W.c}">${l.n}</b><span>${esc(l.t)}</span></div>
 <p>${how}</p><p><b>Looks at:</b> <span style="color:${W.c};font-weight:700">${W.n}</span> · <b>Artery:</b> ${esc(W.a)}</p><p><b>Normal QRS:</b> ${esc(l.q)}</p><p class="mute">${esc(l.x)}</p></div>`}
const GROUPS=[["Inferior","II, III, aVF","inferior"],["Lateral","I, aVL, V5, V6","lateral"],["Septal","V1, V2","septal"],["Anterior","V3, V4","anterior"]];
function mountLeadExplorer(el,startLead){let sel=startLead||"II";
 const draw=()=>{el.innerHTML=`<div class="l12-chips">${LEADS.map(l=>`<button class="l12-chip ${l.n===sel?"on":""}" data-lead="${l.n}" style="--c:${WALL[l.w].c}">${l.n}</button>`).join("")}</div>
  <div class="l12-grid"><div class="fig">${bodySVG(sel)}</div><div><div class="fig">${wheelSVG(sel)}</div><div class="fig">${transSVG(sel)}</div></div></div>
  <div id="l12c">${leadCard(sel)}</div>
  <div class="l12-groups">${GROUPS.map(([g,ls,w])=>`<span style="--c:${WALL[w].c}"><b>${g}</b> ${ls}</span>`).join("")}<span style="--c:#667085"><b>aVR</b> cavity / right shoulder</span></div>
  <p class="mute l12-mn">🧠 Limb electrodes (Europe): <b>R</b>ed – <b>Y</b>ellow – <b>G</b>reen – <b>B</b>lack clockwise from the right arm: “<b>R</b>ide <b>Y</b>our <b>G</b>reen <b>B</b>ike”. Chest: red, yellow, green, brown, black, violet (V1→V6). Tap a lead, an electrode or a camera on the circles.</p>`;
  el.querySelectorAll("[data-lead]").forEach(b=>b.onclick=()=>{sel=b.dataset.lead;draw()});
  el.querySelectorAll(".l12-el").forEach(g=>g.onclick=()=>{const k=g.dataset.el,e=ELEC[k];const leads=LEADS.filter(l=>l.pos===k||(l.neg||"").includes(k)).map(l=>l.n);
   el.querySelector("#l12c").innerHTML=`<div class="l12-card" style="border-color:${e.c}"><div class="l12-h"><b style="background:${e.c}">${k}</b><span>Electrode · ${e.cn} (USA: ${e.ca})</span></div><p><b>Where:</b> ${esc(e.loc||LEADS.find(l=>l.pos===k).loc)}</p><p><b>Used in:</b> ${leads.length?leads.join(", "):"no lead – it only grounds the patient and reduces interference"}</p></div>`})};
 draw()}

R.leads12=(box,st,api)=>{let mis=0,total=0;const wr=[];
 const explore=()=>{box.innerHTML=`<p class="intro">${esc(st.intro)}</p><div id="lx"></div><button class="btn gold" id="go">I have explored – start the lab →</button>`;mountLeadExplorer($("#lx"));$("#go").onclick=wire};
 /* phase 1: wire the patient */
 const wire=()=>{const order=[...shuffle(["RA","LA","LL","RL"]),...["V1","V2","V4","V3","V5","V6"]];const placed=new Set();let k=0,miss=0;
  const step=()=>{if(k>=order.length){toast("ok","Patient wired!");return setTimeout(quiz,1100)}
   const id=order[k],e=ELEC[id],free=Object.fromEntries(Object.entries(SPOTS).filter(([s])=>!placed.has(s)));
   box.innerHTML=`<p class="intro"><b>Part 1 · Wire the patient.</b> Tap where this electrode goes. (${k+1}/${order.length})</p>
   <div class="l12-ask"><span class="l12-dot" style="background:${e.c}">${id}</span><b>Place ${id}</b>${id==="V3"?" <small>(V3 comes after V4 – halfway between V2 and V4)</small>":""}</div>
   <div class="fig l12-wire">${bodySVG(null,placed,free)}</div><div id="wh"></div>`;
   box.querySelectorAll(".l12-spot").forEach(c=>c.onclick=()=>{const sp=c.dataset.spot;total++;
    if(sp===id){placed.add(id);toast("ok",(e.loc||LEADS.find(l=>l.pos===id).loc)+" · "+e.cn);k++;miss=0;setTimeout(step,500)}
    else{mis++;miss++;toast("bad");const where=e.loc||LEADS.find(l=>l.pos===id).loc;wr.push(`<b>${id}</b>: ${esc(where)}`);
     $("#wh").innerHTML=`<div class="why bad">${miss>=2?`It is here: <b>${esc(where)}</b>.`:id[0]==="V"?"Count the ribs from the angle of Louis (2nd rib). Which space and which line?":"Think: which limb, which side of the patient? (Patient’s left = your right.)"}</div>`;
     if(miss>=2){const t=box.querySelector(`.l12-spot[data-spot="${id}"]`);if(t){t.setAttribute("stroke","#c9a227");t.setAttribute("stroke-width","3")}}}})};
  step()};
 /* phase 2: cameras, walls, arteries */
 const quiz=()=>{const Q=[];const lim=LEADS.filter(l=>l.g!=="chest");
  shuffle(LEADS.slice()).slice(0,5).forEach(l=>Q.push({k:"tap",l}));
  GROUPS.forEach(g=>Q.push({k:"group",g}));
  shuffle(lim.filter(l=>l.g==="limb")).slice(0,2).forEach(l=>Q.push({k:"pair",l}));
  Q.push({k:"mi",leads:"II, III, aVF",w:"inferior"},{k:"mi",leads:"V1–V4",w:"anterior"},{k:"mi",leads:"I, aVL, V5, V6",w:"lateral"});
  Q.push({k:"fact",q:"Which electrode is NOT part of any lead?",o:["Right leg (black)","Left leg (green)","V6","Right arm (red)"],c:0,x:"The right-leg electrode is the neutral (ground) electrode."},
   {k:"fact",q:"In a normal ECG, which lead shows P, QRS and T all negative?",o:["aVR","aVF","II","V6"],c:0,x:"aVR looks from the right shoulder; depolarisation moves away from it."},
   {k:"fact",q:"Where is V4?",o:["5th ICS, left midclavicular line","4th ICS, left sternal border","5th ICS, anterior axillary line","4th ICS, midclavicular line"],c:0,x:"V5 and V6 are on the same horizontal level as V4."});
  const list=[...shuffle(Q.filter(q=>q.k!=="fact")),...Q.filter(q=>q.k==="fact")];let n=0;
  const next=()=>{if(n>=list.length)return api.finish(mis,total,wr);const q=list[n];box.innerHTML=`<p class="intro"><b>Part 2 · Cameras, walls and arteries.</b> (${n+1}/${list.length})</p><div class="prog">${list.map((_,i)=>`<i class="${i<n?"d":""}"></i>`).join("")}</div><div id="qq"></div>`;
   const el=$("#qq"),done=(ok,txt)=>{total++;if(!ok){mis++;wr.push(txt)}el.insertAdjacentHTML("beforeend",`<div id="nx2"><button class="btn" style="margin-top:10px">Next →</button></div>`);el.querySelector("#nx2 button").onclick=()=>{n++;next()}};
   if(q.k==="tap"){const chest=q.l.g==="chest";el.innerHTML=`<h3>Tap the camera of <b>${q.l.n}</b> on the ${chest?"horizontal":"frontal"} plane</h3><div class="fig l12-q">${chest?transSVG(null):wheelSVG(null)}</div><div id="fb"></div>`;let tries=0;
    el.querySelectorAll(".l12-tap").forEach(g=>g.onclick=()=>{if(el.querySelector("#nx2"))return;const ok=g.dataset.lead===q.l.n;
     if(ok){toast("ok");el.querySelector(".fig").innerHTML=chest?transSVG(q.l.n):wheelSVG(q.l.n);el.querySelector("#fb").innerHTML=leadCard(q.l.n);done(tries===0,`${q.l.n}: ${chest?esc(q.l.loc):(q.l.ang>0?"+":"")+q.l.ang+"°"}`)}
     else{tries++;toast("bad",`That is ${g.dataset.lead}.`)}})}
   else if(q.k==="group"){const want=new Set(q.g[1].split(", ")),pick=new Set();el.innerHTML=`<h3>Select <b>all</b> leads that look at the <span style="color:${WALL[q.g[2]].c}">${q.g[0].toLowerCase()} ${q.g[2]==="septal"?"septum":"wall"}</span></h3><div class="l12-chips">${LEADS.map(l=>`<button class="l12-chip" data-p="${l.n}" style="--c:${WALL[q.g[2]].c}">${l.n}</button>`).join("")}</div><button class="btn gold" id="chk">Check</button><div id="fb"></div>`;
    el.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{const v=b.dataset.p;pick.has(v)?pick.delete(v):pick.add(v);b.classList.toggle("on")});
    el.querySelector("#chk").onclick=()=>{const ok=pick.size===want.size&&[...want].every(x=>pick.has(x));el.querySelector("#chk").remove();el.querySelectorAll("[data-p]").forEach(b=>{b.disabled=true;const v=b.dataset.p;if(want.has(v))b.classList.add("right");else if(pick.has(v))b.classList.add("wrong")});
     ok?toast("ok"):toast("bad");el.querySelector("#fb").innerHTML=`<div class="why ${ok?"ok":"bad"}"><b>${q.g[0]}: ${q.g[1]}</b> · ${esc(WALL[q.g[2]].a)}</div>`;done(ok,`${q.g[0]} wall = <b>${q.g[1]}</b>`)}}
   else{let opts,c,qt,x;
    if(q.k==="pair"){qt=`Which lead has its <b>negative</b> electrode on ${q.l.neg} and its <b>positive</b> on ${q.l.pos}?`;opts=["I","II","III","aVF"];c=opts.indexOf(q.l.n);x=`${q.l.n}: ${q.l.neg} (−) → ${q.l.pos} (+), ${q.l.ang>0?"+":""}${q.l.ang}°.`}
    else if(q.k==="mi"){qt=`ST elevation in <b>${q.leads}</b>. Which wall and which artery?`;const ws=["inferior","anterior","lateral","septal"];opts=ws.map(w=>WALL[w].n+" – "+WALL[w].a.split(" –")[0].split(" (in")[0]);c=ws.indexOf(q.w);x=`${WALL[q.w].n}: ${WALL[q.w].a}.`}
    else{qt=esc(q.q);opts=q.o;c=q.c;x=q.x}
    const ord=shuffle(opts.map((_,i)=>i));el.innerHTML=`<h3>${qt}</h3><div class="opts">${ord.map(i=>`<button class="opt" data-k="${i}">${esc(opts[i])}</button>`).join("")}</div><div id="fb"></div>`;let tries=0;
    el.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{if(b.disabled)return;const k=+b.dataset.k;if(k===c){b.classList.add("right");el.querySelectorAll(".opt").forEach(z=>z.disabled=true);toast("ok");el.querySelector("#fb").innerHTML=`<div class="why ok">${esc(x)}</div>`;done(tries===0,esc(x))}else{tries++;b.classList.add("wrong");b.disabled=true;toast("bad")}})}
   if(n>0)box.scrollIntoView({block:"start"})};
  next()};
 explore()};

/* =====================================================================
   CURVES ONLY – the important graphs of one lecture, embedded on the lecture page
   ===================================================================== */
function curvesGallery(id){
 const lab=k=>{const L=lecById(id)||{stages:[]};const st=L.stages&&L.stages.find(s=>s.kind===k);return st?st.steps.map(x=>x.l):[]};
 const fig=(h,cap,svg,extra="",cls="")=>`<h3 class="hgc-h">${h}</h3><p class="hgc-cap">${cap}</p><div class="fig ${cls}">${svg}</div>${extra}`;
 let html="";
 if(id===8)html=fig("Ventricular action potential","Contractile cell: fast Na⁺ upstroke, Ca²⁺ plateau, rest at −90 mV.",apSVG("ventricular",5,lab("ventricular")))
  +fig("Pacemaker potential (SA node)","No stable rest: I<sub>f</sub> and T-type Ca²⁺ climb to threshold, L-type Ca²⁺ upstroke.",apSVG("pacemaker",4,lab("pacemaker")));
 if(id===9)html=fig("One normal ECG beat","P · PR · QRS · ST · T – what each part means.",FIG.ecgbuild(5),"","small")
  +fig("The 12 leads – where the electrodes go and what each one sees","Tap a lead, an electrode or a camera. Colours = the wall it looks at.",`<div id="hgcLeads"></div>`)+fig("Normal sinus rhythm (lead II)","Tap a P, a QRS or a T: the strip measures PR, RR, heart rate and QT for you.",ecgSVG({r:"nsr",len:4,lead:"II"}),"","ecg");
 if(id===10){const W=wiggersBase();html=fig("Wiggers diagram – one heartbeat","LV, aorta, LA pressure, LV volume and ECG on one time axis. Tap any moment.",W.svg.replace(/<line id="cur"[^>]*\/>/,"").replace(/<circle id="d\w+"[^>]*\/>/g,"").replace(/opacity="0.25"/g,'opacity="1"')+`<div class="legend"><span><i style="background:#2c6fd1"></i>LV pressure</span><span><i style="background:#d6303f"></i>Aorta</span><span><i style="background:#2a9d6f"></i>LA</span><span><i style="background:#7a5af8"></i>LV volume</span><span><i style="background:#111"></i>ECG</span></div>`)
  +fig("Pressure–volume loop","A → B filling · B → C isovolumetric contraction · C → D ejection · D → A isovolumetric relaxation.",FIG.pv(4),"","small");}
 if(id===11){const B=heart({});const CASES=[["Normal",{}],["↑ Preload",{vol:1.5}],["↑ Afterload",{after:1.5}],["↑ Contractility",{ino:1.5}],["↓ Contractility",{ino:-1.5}],["Tachycardia 200/min",{pace:200}]];
  html=fig("Pressure–volume loop – what changes the pump?","Pick a change, then tap the loop. The dashed loop is normal.",`<div id="hgcLoop"></div>`,`<div class="hgc-btns">${CASES.map((c,k)=>`<button class="btn${k?" ghost":""}" data-c="${k}">${c[0]}</button>`).join("")}</div><div id="hgcStat"></div>`);
  ROOT.innerHTML=`<div class="hgc">${html}</div>`;
  const show=k=>{const h=heart(CASES[k][1]);$("#hgcLoop").innerHTML=loopSVG(h,k?B:null);$("#hgcStat").innerHTML=statRow(h,k?B:null);const ox=$("#hgcLoop").closest(".fig").nextElementSibling;if(ox&&ox.classList.contains("exbox"))ox.remove();
   ROOT.querySelectorAll("[data-c]").forEach(b=>b.classList.toggle("ghost",+b.dataset.c!==k))};
  ROOT.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>show(+b.dataset.c));show(0);
 } else ROOT.innerHTML=`<div class="hgc">${html}</div>`;
 const lx=document.getElementById("hgcLeads");if(lx){lx.closest(".fig").classList.add("l12-wrap");mountLeadExplorer(lx)}
 ROOT.insertAdjacentHTML("beforeend",`<p class="hgc-cap" style="margin-top:12px">Schematic curves drawn by the game. Want to build them yourself? <a href="${SITE}games/heart-games/#l${id}">Play the game ›</a></p>`)}
if(CURVES)curvesGallery(CURVES);else route();
})();
