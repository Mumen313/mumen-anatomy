// Builds the micrograph pins + model answers of the written part. Input: decrypted data.bin saved as /home/claude/w/data.json (original drawings).
import fs from 'fs';import {enc,P} from './crypt.mjs';import MODELS from './models.mjs';
const D=JSON.parse(fs.readFileSync('/home/claude/w/data.json'));
if(MODELS.length!==125)throw Error('models '+MODELS.length);
D.SHORT.forEach((q,i)=>q[5]=MODELS[i]);
const U='https://upload.wikimedia.org/wikipedia/commons/',T='https://thumb.wikimedia.org/wikipedia/commons/thumb/';
const I={
clara:['c/c2/Clara_cell_lung_-_TEM.jpg',640,480,'Louisa Howard, public domain'],
leuko:['a/a9/Human_leukocyte%2C_showing_golgi_-_TEM.jpg',640,480,'Louisa Howard, public domain'],
panc:['b/bf/Pancreatic_cells_-_TEM.jpg',640,480,'Louisa Howard, public domain'],
mito:['0/0c/Mitochondria%2C_mammalian_lung_-_TEM.jpg',640,480,'Louisa Howard, public domain'],
cilia:['a/a8/Bronchiolar_area_cilia_cross-sections_1.jpg',1600,1278,'Louisa Howard & Michael Binder, public domain'],
centri:['1/10/Spindle_centriole_-_embryonic_brain_mouse_-_TEM.jpg',1283,1600,'Louisa Howard & Miguel Marin-Padilla, public domain'],
nuc:['7/76/Mammalian_pancreatic_tissue%2C_nuclear_pores_and_rough_endoplasmic_reticulum.jpg',640,480,'Louisa Howard, public domain'],
nuc2:['e/ec/Mammalian_pancreatic_acinar_cell%2C_nuclear_pores_-TEM.jpg',640,480,'Louisa Howard, public domain'],
ajc:['0/09/Transmission_electron_micrograph_of_a_normal_apical_junctional_complex_%28AJC%29%2C_the_structure_between_two_adjacent_enterocytes_from_the_ileal_epithelium_region_of_a_21_d_old_chick.jpg',1228,955,'Shini, Aland & Bryden, CC BY 4.0'],
musc:['3/3a/Human_skeletal_muscle_tissue_2_-_TEM.jpg',2191,1630,'Louisa Howard, public domain'],
neuron:['9/98/Nervous_Tissue_Spinal_Cord_Motor_Neuron_%2841850850452%29.jpg',3264,1840,'Berkshire Community College, CC0'],
syn:['3/30/HeuserNeuro.jpg',412,500,'John Heuser, public domain'],
cs:['0/09/Expanded_blastocyst_with_cytoplasmic_strings_%28CS%2B_group%29_and_without_CS_%28CS-_group%29.jpg',796,386,'Joo et al., CC BY 4.0'],
tri:['c/ce/Trilaminar-human-embryo.jpg',1541,1167,'Ed Uthman, CC BY-SA 3.0'],
chick:['1/1f/Chick_Fig_344_Arey_1924_29.jpg',860,661,'L. B. Arey 1924, public domain'],
chick2:['e/e8/Chick_Fig_343_Arey_1924_28.jpg',884,563,'L. B. Arey 1924, public domain'],
sperm:['4/4e/Sperm_stained.JPG',2272,1704,'Bobjgalindo, CC BY-SA 4.0'],
foll1:['3/33/Graafian_Follicle%2C_Human_Ovary_%283595817584%29.jpg',1035,1432,'Ed Uthman, CC BY 2.0'],
foll2:['8/87/Graafian_Follicle%2C_Human_Ovary_%283595010317%29.jpg',1555,1293,'Ed Uthman, CC BY 2.0'],
bone:['7/7a/Connective_Tissue_Compact_Bone_%2841068143724%29.jpg',3264,1840,'Berkshire Community College, CC0'],
bone2:['6/6e/Connective_Tissue_Compact_Bone_%2841068141944%29.jpg',3264,1840,'Berkshire Community College, CC0']};
const url=k=>{const [p,w]=I[k];return w>1280?T+p+'/1280px-'+p.split('/')[2]:U+p};
const r1=x=>Math.round(x*10)/10;
// panels laid side by side in a 400-wide box; crop in % of the picture; pins: [panel, targetX%, targetY%, badge dx, dy (units), names]
function make(id,o){
  const gap=o.panels.length>1?6:0;const asp=o.panels.map(([k,c])=>((c[2]-c[0])*I[k][1])/((c[3]-c[1])*I[k][2]));
  const H=(400-gap*(asp.length-1))/asp.reduce((a,b)=>a+b,0);const [pt,pb]=o.pad||[0,0],FH=H+pt+pb;let x=0;const pos=asp.map(a=>{const w=a*H,q={x,w};x+=w+gap;return q});
  let svg=o.pad?`<rect width="400" height="${r1(FH)}" fill="#e8e8e8"/>`:'';o.panels.forEach(([k,c,masks],i)=>{const [,W,h]=I[k];const m=(masks||[]).map(([a,b,w2,h2,f])=>Array.isArray(f)?`<svg x="${r1(a/100*W)}" y="${r1(b/100*h)}" width="${r1(w2/100*W)}" height="${r1(h2/100*h)}" viewBox="${[f[0]/100*W,f[1]/100*h,w2/100*W,h2/100*h].map(r1).join(' ')}"><image href="${url(k)}" width="${W}" height="${h}"/></svg>`:`<rect x="${r1(a/100*W)}" y="${r1(b/100*h)}" width="${r1(w2/100*W)}" height="${r1(h2/100*h)}" fill="${f}"/>`).join('');
    svg+=`<svg x="${r1(pos[i].x)}" y="${pt}" width="${r1(pos[i].w)}" height="${r1(H)}" viewBox="${[c[0]/100*W,c[1]/100*h,(c[2]-c[0])/100*W,(c[3]-c[1])/100*h].map(r1).join(' ')}" preserveAspectRatio="none"><image href="${url(k)}" width="${W}" height="${h}" preserveAspectRatio="none"/>${m}</svg>`});
  const at=(i,X,Y)=>{const c=o.panels[i][1];return [r1(pos[i].x+(X-c[0])/(c[2]-c[0])*pos[i].w),r1((Y-c[1])/(c[3]-c[1])*H+pt)]};
  const p=o.p.map(([i,X,Y,dx,dy,n])=>{const [a,b]=at(i,X,Y),bx=r1(a+dx),by=r1(b+dy);if(bx<9||bx>391||by<9||by>FH-9)console.log('badge out',id,n,bx,by,'H',r1(H));return [bx,by,n,a,b]});
  if(o.span){const [i,x1,y1,x2,y2]=o.span,[a,b]=at(i,x1,y1),[c,d]=at(i,x2,y2);svg+=`<path d="M${a} ${b}L${c} ${d}" stroke="#1d1226" stroke-width="4"/><path d="M${a} ${b}L${c} ${d}" stroke="#ffd400" stroke-width="2"/>`}
  const old=D.SCHEMES.find(s=>s.id===(o.drawing||id));
  const seen=new Set();const cr=o.panels.filter(([k])=>!seen.has(k)&&seen.add(k)).map(([k])=>['Picture: '+I[k][3],'https://commons.wikimedia.org/wiki/File:'+I[k][0].split('/')[2]]);
  return {id,t:o.t,s:o.s,k:o.k||'micro',cap:o.cap,vb:`0 0 400 ${r1(FH)}`,svg,p,cr,...(old&&o.drawing!==null?{dsvg:old.svg,dp:old.p}:{})};
}
const C='Cytology',G='Gen. Histology',E='Embryology';
const L=[
make('cell',{t:'Secretory cell – nucleus and organelles',s:C,cap:'Transmission electron micrograph (TEM) of a secretory cell of the airways.',panels:[['clara',[0,0,100,94]]],p:[
 [0,78,82,28,-30,'nucleolus'],[0,65,68,-26,24,'euchromatin|nucleoplasm'],[0,72,51,24,-26,'heterochromatin'],[0,50,70,-30,8,'nuclear envelope|nuclear membrane'],[0,30,38,-28,-24,'rough endoplasmic reticulum|RER|rough ER|granular ER|ergastoplasm'],[0,41.5,83.5,-26,14,'mitochondrion|mitochondria'],[0,55,33,26,-24,'secretory granule|granule|secretory vesicle']]}),
make('golgi',{t:'Golgi apparatus',s:C,drawing:null,cap:'TEM. Left: overview of two neighbouring cells. Right: one Golgi stack of a white blood cell, strongly magnified.',panels:[['panc',[0,0,100,94]],['leuko',[0,0,100,94]]],p:[
 [0,30,31,-24,-22,'Golgi apparatus|Golgi|Golgi complex|dictyosome'],[0,26,70,-22,10,'nucleus'],[0,49,17,6,-16,'mitochondrion|mitochondria'],[0,68,52,10,30,'intercellular space|extracellular space|extracellular matrix'],[1,35,84,-32,2,'cisternae|flattened sacs|Golgi stack|cisterna'],[1,36,41,26,-22,'vesicle|transport vesicle|secretory vesicle|Golgi vesicle']]}),
make('mito',{t:'Mitochondrion',s:C,cap:'TEM of two mitochondria in a lung cell. Dark double lines = membranes.',panels:[['mito',[0,0,100,94]]],p:[
 [0,41.4,58,30,18,'mitochondrial membranes|outer and inner membrane|envelope|double membrane|outer membrane|inner membrane'],[0,24,57.6,8,-44,'crista|cristae'],[0,11,53,-24,-30,'matrix|mitochondrial matrix'],[0,46,78,24,14,'cytoplasm|cytosol|hyaloplasm']]}),
make('nucleus',{t:'Interphase nucleus and nuclear envelope',s:C,cap:'TEM of a pancreatic acinar cell. Left: overview. Right: the nuclear envelope, magnified.',panels:[['nuc',[0,0,100,94]],['nuc2',[0,8,50,68]]],p:[
 [0,78,78,-30,6,'nucleolus'],[0,45,62,-22,14,'euchromatin|nucleoplasm'],[0,18,14,26,24,'heterochromatin'],[0,5,60,12,26,'rough endoplasmic reticulum|RER|rough ER|granular ER|ergastoplasm'],[0,76,9,14,10,'mitochondrion|mitochondria'],[1,13,37,34,-10,'nuclear pore|nuclear pore complex|pore'],[1,11,53,40,22,'perinuclear cistern|perinuclear space|nuclear envelope|nuclear membrane']]}),
make('axoneme',{t:'Cilium and centriole in cross-section',s:C,cap:'TEM. Left: cilium of the airways. Right: centriole.',panels:[['cilia',[0,4,25,42]],['centri',[44,65,72,87]]],p:[
 [0,10.2,12.5,-28,-28,'peripheral doublet|doublet|microtubule doublet|doublets'],[0,11.5,22.4,10,52,'central pair|central microtubules|central singlets|central microtubule'],[0,22.6,24,-4,58,'plasma membrane|cell membrane|ciliary membrane'],[1,52.2,74,-22,40,'microtubule triplet|triplet|triplets']]}),
make('junctions',{t:'Junctional complex between two intestinal cells',s:C,cap:'TEM of the apical border of two enterocytes. The pale line is the gap between the two cells.',panels:[['ajc',[0,40,56,96],[[4,66,7.5,5.5,[2.4,72.5]],[10,41,7.5,5,[19,44]],[30.5,65,5.2,4.5,[24,56]],[39.3,59.6,6.2,5,[30,52]],[23,77.8,6.5,4.6,[24,71]],[37.2,73,7,5,[46,74]]]]],p:[
 [0,8,77,4,-52,'microvilli|microvillus|brush border|striated border'],[0,13.5,50,0,-40,'terminal web'],[0,27.5,84,-6,-40,'zonula occludens|tight junction|occluding junction'],[0,32,74.5,8,-54,'zonula adherens|adherens junction|belt desmosome|intermediate junction'],[0,41.5,66.6,6,-38,'desmosome|macula adherens'],[0,48.5,68.5,34,22,'intercellular space|intercellular cleft|extracellular space'],[0,36,75.5,34,10,'junctional complex|terminal bar']]}),
make('sarcomere',{t:'Sarcomere of skeletal muscle',s:G,cap:'TEM of human skeletal muscle in long section. The yellow line runs from one dark line to the next.',panels:[['musc',[8,12,92,96]]],span:[0,24.5,56.5,58,90],p:[
 [0,36.5,42.5,-26,-18,'Z disc|Z line|Z band|Z disk'],[0,41,48,34,-26,'I band|I-band|isotropic band'],[0,48,66,34,16,'M line|M band|H zone|H band'],[0,50,51,36,-6,'A band|A-band|anisotropic band'],[0,41.2,73.2,-34,20,'sarcomere'],[0,80,34,-14,-26,'endomysium|connective tissue|extracellular matrix']]}),
make('neuron',{t:'Multipolar neuron',s:G,cap:'Motor neuron of the spinal cord, smear preparation (light microscope). The small dark dots are nuclei of glial cells.',panels:[['neuron',[8,0,100,100]]],p:[
 [0,57,66,-26,26,'perikaryon|cell body|soma'],[0,62,60.5,48,14,'nucleus|nucleolus'],[0,68,38,-24,-28,'dendrite|dendrites'],[0,33,65,-10,30,'axon|neurite|axon process'],[0,91,57.5,-10,-34,'glial cell nucleus|glial cell|glia|neuroglia|nucleus of a glial cell']]}),
make('synapse',{t:'Neuromuscular synapse',s:G,cap:'TEM of a nerve ending on a skeletal muscle fibre.',panels:[['syn',[1,2,98.5,99]]],p:[
 [0,50,41,-2,-30,'presynaptic terminal|axon terminal|terminal bouton|bouton|nerve ending|axon'],[0,57,57,70,-46,'synaptic vesicles|synaptic vesicle|vesicles|vesicle'],[0,28.5,49.7,-66,-24,'mitochondrion|mitochondria'],[0,48,73,-90,-44,'synaptic cleft|cleft'],[0,74.4,44,60,-22,'Schwann cell|Schwann|teloglia'],[0,40,92,-28,6,'muscle fibre|muscle fiber|muscle cell|myofibrils|myofilaments|sarcoplasm'],[0,60,79.4,62,34,'junctional fold|postsynaptic fold|subneural fold|secondary synaptic cleft|secondary cleft']]}),
make('osteon',{t:'Osteon (Haversian system) of compact bone',s:G,cap:'Ground section of dry human bone. Left: whole osteon. Right: osteocyte lacunae, magnified.',panels:[['bone2',[14,30,40,78]],['bone',[26,8,62,74]]],p:[
 [0,27.2,50.5,22,-34,'Haversian canal|central canal|osteonal canal|canal of Havers'],[0,22.5,58,-20,24,'lamellae|concentric lamellae|bone lamellae|lamella'],[0,35.6,44,-6,-34,'cement line|cementing line|reversal line'],[1,43.2,32,28,-22,'lacuna|lacunae|osteocyte|osteocyte lacuna'],[1,36.4,40,-20,26,'canaliculi|canaliculus|bone canaliculi']]}),
make('blastocyst',{t:'Human blastocyst (day 5–6)',s:E,cap:'Living human blastocyst (light microscope). The red arrows belong to the original picture – ignore them.',panels:[['cs',[1,2,46.8,98]]],p:[
 [0,22,8.6,-60,18,'zona pellucida'],[0,42.8,52,-4,60,'trophoblast|trophoblast cells|trophectoderm'],[0,20,66,-90,-20,'embryoblast|inner cell mass|ICM'],[0,33,43,-60,-50,'blastocoel|blastocyst cavity|cavity']]}),
make('implant',{t:'Implanted embryo, day 9 (bilaminar disc)',s:E,panels:[['tri',[0,0,1,1]]],p:[]}),
make('week3',{t:'Human embryo in week 3 with amnion and yolk sac',s:E,drawing:null,cap:'Section of a real human embryo (H&E). Top: chorionic villi. Middle: the embryonic disc between two cavities.',panels:[['tri',[0,2,99,92]]],p:[
 [0,45,18,-40,-6,'chorionic villus|villus|chorionic villi|villi|chorion|tertiary villus'],[0,52,47.8,-6,-28,'epiblast|ectoderm|embryonic disc|neuroectoderm|neural plate'],[0,79,61,22,-14,'amniotic cavity|amnion cavity'],[0,74,54.8,14,-30,'amnion|amniotic membrane|amnioblasts'],[0,42,64,-10,8,'yolk sac cavity|yolk sac|secondary yolk sac'],[0,45,76.4,-24,24,'yolk sac wall|blood island|blood islands|wall of the yolk sac'],[0,10,42,12,-8,'chorionic cavity|extraembryonic coelom']]}),
make('groove',{t:'Neural groove stage',pad:[34,30],s:E,k:'section',drawing:null,cap:'Cross-section of a chick embryo, traced under the microscope. The human embryo looks alike at the end of week 3.',panels:[['chick',[1.2,26,90.5,55],[[0,26,19.5,7,'#e6e6e6'],[19,26,11,.9,'#e6e6e6'],[63.8,28,15.5,4,'#ececec'],[54,26,13,2,'#ececec'],[0,52.8,16,2.2,'#e9e9e9'],[17,53.5,8,1.5,'#e9e9e9'],[33,53.3,24,1.7,'#e9e9e9'],[74,51.7,10,3.3,'#eeeeee'],[65,54,14,1,'#eeeeee']]]],p:[
 [0,45.8,33.5,0,-16,'neural groove'],[0,41,37,-22,-20,'neural plate|neural fold|neuroectoderm|neural folds'],[0,45,46,-14,18,'notochord'],[0,29,32,-14,-16,'ectoderm|surface ectoderm'],[0,53.5,32.5,14,-18,'neural crest'],[0,58,40,30,-28,'paraxial mesoderm|segmental zone|mesoderm|somite'],[0,54,48,10,16,'endoderm']]}),
make('trilaminar',{t:'Embryo with somites, cross-section (week 4)',s:E,k:'section',pad:[34,34],cap:'Cross-section of a chick embryo, traced under the microscope. The human embryo in week 4 has the same plan.',panels:[['chick2',[18,23,76,52],[[18,23,16,8.6,'#e8e8e8'],[33,23,8,3.8,'#e8e8e8'],[39,23,7.5,1,'#e8e8e8'],[62.8,23.6,14,5,'#ebebeb'],[57.5,23,8.6,.6,'#ebebeb'],[62.5,51,10,1,'#ebebeb']]]],p:[
 [0,51.8,31,14,-22,'neural tube|spinal cord'],[0,43.6,30.2,-16,-26,'ectoderm|surface ectoderm'],[0,50.3,42,0,24,'notochord'],[0,45.5,38,-6,-54,'somite|somites|paraxial mesoderm'],[0,60.3,37.5,14,-34,'intermediate mesoderm|pronephric tubule|nephrotome|pronephros'],[0,33,41,-20,-28,'somatic mesoderm|parietal mesoderm|somatopleure|somatic layer'],[0,33.5,46.5,-14,22,'splanchnic mesoderm|visceral mesoderm|splanchnopleure|splanchnic layer'],[0,68,42,24,4,'intraembryonic coelom|coelom|body cavity'],[0,43,45,-4,28,'dorsal aorta|aorta|descending aorta'],[0,53.4,44.7,8,34,'endoderm']]}),
make('sperm',{t:'Spermatozoon',s:E,cap:'Stained human sperm smear (light microscope, oil immersion). The end piece is too thin to see here.',panels:[['sperm',[38,12,82,40]]],p:[
 [0,75.9,25.3,18,-34,'acrosome|acrosomal cap|acrosomal region'],[0,73.2,26.5,10,40,'head|nucleus'],[0,71.3,26.3,-20,34,'neck|connecting piece'],[0,68.8,26.1,-14,-32,'middle piece|midpiece|mitochondrial sheath'],[0,55,25,0,-30,'principal piece|main piece|tail|flagellum']]}),
make('follicle',{t:'Mature (Graafian) ovarian follicle',s:E,cap:'Human ovary (H&E). Left: whole follicle. Right: the oocyte, magnified.',panels:[['foll1',[0,0,100,100]],['foll2',[14,14,82,86]]],p:[
 [0,14,50,4,-26,'theca folliculi|theca|theca interna|theca externa'],[0,78,50,18,-12,'granulosa|membrana granulosa|stratum granulosum|granulosa cells'],[0,45,45,-6,24,'antrum|follicular fluid|liquor folliculi|antrum folliculi'],[0,67,20,24,-26,'cumulus oophorus|cumulus'],[1,49,44,0,-10,'oocyte|primary oocyte|secondary oocyte|egg cell|ovum'],[1,65,44,32,-20,'zona pellucida'],[1,31.5,58,-22,16,'corona radiata']]}),
];
const old=id=>D.SCHEMES.find(s=>s.id===id);
const drawn=(id,cap)=>({...old(id),vb:'0 0 400 300',k:'draw',cap});
const out=L.map(s=>s.id==='implant'?drawn('implant','No free micrograph of this stage exists that may be used here, so this one stays a drawing.'):s);
out.splice(1,0,drawn('membrane','A model of the molecules – far too small for any microscope picture, so this one is always drawn.'));
out.find(s=>s.id==='implant').cap='Day 9 is drawn as a scheme. The next picture shows a real human embryo a few days later.';
D.SCHEMES=out;
// data fixes
const q=t=>D.SHORT.find(x=>x[0].startsWith(t));
q('Differential count')[1]=['55|60|65|50|70','25|30|35|20|40'];
q('Parts of the spermatozoon')[1]=['head','neck','middle piece|midpiece','principal piece|principal|main piece','end piece|end|terminal piece'];
fs.writeFileSync('/home/claude/w/new.json',JSON.stringify(D));await enc(P+'data.bin',Buffer.from(JSON.stringify(D)));
console.log(out.map(s=>s.id+':'+s.p.length).join(' '));
