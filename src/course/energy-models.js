import * as THREE from 'three';
import {ball,rod,path,organic,mesh,surface,group,sphere} from '../surfaces.js';
import {organelleAnatomy} from '../detailed-models.js';
import {sampleLab} from './labs.js';
import {energyLessonState} from './energy-state.js';
const TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const range=(t,a,b)=>clamp((t-a)/(b-a));
const C={electron:'#35c0c4',proton:'#e4af39',carbon:'#617f8a',oxygen:'#cf6b54',atp:'#87b797',carrier:'#ad83bb'};
function curvePoint(points,t){const n=points.length-1,i=Math.min(n-1,Math.floor(clamp(t)*n));return lerp(points[i],points[i+1],clamp(t)*n-i);}
function arrow(parent,a,b,color){rod(parent,a,b,.018,color);const end=new THREE.Vector3(...b),dir=end.clone().sub(new THREE.Vector3(...a)).normalize();const head=mesh(parent,new THREE.ConeGeometry(.085,.19,12),surface(color),end.toArray());head.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);}
function carbonChain(parent,n,p=[0,0,0],color=C.carbon){
 const g=group(parent,p);g.userData.carbonCount=n;
 for(let i=0;i<n;i++){const a=[(i-(n-1)/2)*.22,(i%2)*.12,0];ball(g,a,.105,color,'atom');if(i)rod(g,[(i-1-(n-1)/2)*.22,((i-1)%2)*.12,0],a,.028,color,'atom');}return g;
}
function co2(parent,p){const g=group(parent,p);ball(g,[0,0,0],.095,C.carbon,'atom');for(const x of [-.19,.19]){ball(g,[x,0,0],.085,C.oxygen,'atom');rod(g,[0,0,0],[x,0,0],.026,'#b5ada0','atom');}return g;}
function nucleotide(parent,p,phosphates=3){const g=group(parent,p);organic(g,[-.13,0,0],[.12,.19,.08],C.atp,{kind:'atom'});for(let i=0;i<phosphates;i++){ball(g,[i*.14,0,0],.075,C.proton,'atom');if(i)rod(g,[(i-1)*.14,0,0],[i*.14,0,0],.02,C.atp);}return g;}
function carrier(parent,p){const g=group(parent,p);for(let i=0;i<3;i++)ball(g,[i*.12,Math.sin(i)*.09,0],.095,C.carrier,'atom');g.userData.electron=ball(g,[.33,.03,.04],.055,C.electron,'glow',{emissive:C.electron,emissiveIntensity:.5});return g;}
function complex(parent,x,color,{n=8,height=.62,radius=.34}={}){
 const g=group(parent,[x,0,0]);
 for(let i=0;i<n;i++){const a=i/n*TAU;organic(g,[Math.cos(a)*radius,.08*Math.sin(i*2.3),Math.sin(a)*radius],[.15,height*(.82+.15*Math.sin(i)),.14],color,{roughness:.1,detail:24});}
 for(let i=0;i<5;i++)organic(g,[Math.sin(i*2.4)*.25,-height*.7,Math.cos(i*2.4)*.2],[.21,.16,.19],color,{roughness:.14,detail:20});
 return g;
}
function bilayer(parent,light,holes){
 const heads=[],tails=[];
 for(let i=0;i<45;i++)for(let j=0;j<5;j++){
  const x=-3.5+i*7/44,z=(j-2)*.24;if(holes.some(h=>Math.abs(x-h)<.42&&Math.abs(z)<.45))continue;
  for(const sign of [-1,1]){heads.push([x,sign*.3,z]);for(const d of [-.035,.035])tails.push([x+d,sign*.15,z]);}
 }
 const dummy=new THREE.Object3D();
 const head=new THREE.InstancedMesh(sphere,surface(light?'#87aa69':'#c38e70'),heads.length);
 heads.forEach((p,i)=>{dummy.position.set(...p);dummy.scale.set(.073,.073,.073);dummy.updateMatrix();head.setMatrixAt(i,dummy.matrix);});
 const tail=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.018,.24,6),surface('#d1b97f'),tails.length);
 tails.forEach((p,i)=>{dummy.position.set(...p);dummy.scale.set(1,1,1);dummy.updateMatrix();tail.setMatrixAt(i,dummy.matrix);});
 for(const m of [head,tail]){m.castShadow=true;m.receiveShadow=true;parent.add(m);}
}
function atpSynthase(parent,x){
 const g=group(parent,[x,0,0]),rotor=group(g);rotor.name='energy-atp-rotor';
 for(let i=0;i<12;i++){const a=i/12*TAU;organic(rotor,[Math.cos(a)*.22,0,Math.sin(a)*.22],[.075,.32,.075],'#cca04b',{detail:20});}
 rod(rotor,[.04,.15,0],[.04,-.95,.03],.058,'#c89942');
 ball(rotor,[.1,-.78,.05],.085,'#e7c36e','atom');
 // The catalytic head and peripheral stator stay fixed while the c-ring and
// central shaft rotate. The head faces the stroma/matrix, below this membrane.
 const head=group(g);head.name='energy-atp-head';
 for(let i=0;i<6;i++){const a=i/6*TAU;organic(head,[Math.cos(a)*.29,-.94,Math.sin(a)*.29],[.19,.24,.19],i%2?'#c69750':'#e0b96c',{roughness:.12,detail:24});}
 path(g,[[.39,.15,.1],[.5,-.3,.1],[.5,-.93,.1],[.2,-1.15,.1]],.045,'#8c9d95');
 organic(g,[-.3,0,.1],[.16,.32,.2],'#c4b08a',{detail:24});
 return {g,rotor};
}
function membraneRig(parent,light){
 const g=group(parent),xs=light?[-2.55,-.85,.85]:[-2.65,-1.5,-.25,1.15];
 bilayer(g,light,[...xs,2.7]);
 const names=light?['photosystem-II','cytochrome-b6f','photosystem-I']:['complex-I','complex-II','complex-III','complex-IV'];
 xs.forEach((x,i)=>{const p=complex(g,x,['#8aa477','#bb8eaa','#7c9cac','#bd8b75'][i],{n:light&&i!==1?12:8,radius:light&&i!==1?.38:.29,height:!light&&i===1?.38:.6});p.name=names[i];if(!light&&i===1)p.position.y=-.25;});
 if(light){const fnr=complex(g,1.4,C.carrier,{n:4,height:.22,radius:.12});fnr.position.y=-1;fnr.name='NADP-reductase';}
 const atp=atpSynthase(g,2.7);
 const route=light?[[-2.55,0,.5],[-1.7,.05,.5],[-.85,.05,.5],[-.1,.7,.4],[.85,.05,.5],[1.3,-.75,.45],[1.65,-1.3,.45]]:[[-3.1,-.85,.4],[-2.65,.05,.5],[-1.05,.05,.5],[-.25,.05,.5],[.45,.72,.4],[1.15,.05,.5],[1.35,-.85,.4]];
 path(g,route,.018,'#7bb7b1');
 const electrons=Array.from({length:5},()=>ball(g,[0,0,0],.07,C.electron,'glow',{emissive:C.electron,emissiveIntensity:.6}));
 electrons.forEach(p=>p.name='energy-electron');
 const second=light?null:ball(g,[0,0,0],.065,C.electron,'glow',{emissive:C.electron,emissiveIntensity:.6});if(second)second.name='complex-II-electron';
 const pumps=light?[-.85]:[-2.65,-.25,1.15],protons=Array.from({length:18},()=>ball(g,[0,0,0],.065,C.proton,'atom'));
 protons.forEach(p=>p.name='energy-proton');
 pumps.forEach(x=>arrow(g,[x-.3,-.85,.45],[x-.3,.96,.45],'#cfad63'));
 arrow(g,[2.7,1.1,.45],[2.7,-1.45,.45],'#cfad63');
 const photons=Array.from({length:2},()=>{const p=group(g);path(p,[[0,.35,0],[.13,.23,0],[-.06,.12,0],[.09,0,0]],.035,'#f3c555','glow');p.name='energy-photon';return p;});
 const oxygen=group(g);for(const x of [-.085,.085])ball(oxygen,[x,0,0],.1,C.oxygen,'atom');oxygen.name='energy-oxygen';
 const waters=Array.from({length:2},()=>{const p=group(g);ball(p,[0,0,0],.09,C.oxygen,'atom');for(const x of [-.09,.09])ball(p,[x,-.07,0],.05,'#e8e0cc','atom');p.name='energy-water';return p;});
 const ATP=nucleotide(g,[2.8,-1.8,0]),ADP=nucleotide(g,[2,-1.8,0],2),pi=ball(g,[2.4,-1.8,0],.075,C.proton,'atom');ATP.name='energy-ATP';
 const NADPH=carrier(g,[1.25,-1.9,0]);NADPH.name='energy-NADPH';
 return {g,update(s){
  const enabled=s.electronFlow,u=s.local,cycle=(u*2)%1;
  electrons.forEach((p,i)=>{p.visible=enabled;p.position.set(...curvePoint(route,(cycle+i/5)%1));});
  if(second){second.visible=enabled;second.position.set(...curvePoint([[-1.65,-1.2,.5],[-1.5,-.1,.5],[-1.05,.05,.5]],cycle));}
  protons.forEach((p,i)=>{
   const x=-3.1+(i%9)*.68,z=.62+(i%2)*.1;
   let pos=[x,-.75-(i%3)*.18,z];
   if(enabled){const v=(cycle+i/18)%1,pump=pumps[i%pumps.length];pos=v<.3?lerp([pump,-.8,z],[pump,1.05,z],v/.3):v<.7?lerp([pump,1.05,z],[2.7,1.05,z],(v-.3)/.4):lerp([2.7,1.05,z],[2.7,-1.45,z],(v-.7)/.3);}
   p.position.set(...pos);
  });
  atp.rotor.rotation.y=enabled?s.t*TAU*12:0;
  photons.forEach((p,i)=>{p.visible=light&&enabled;p.position.set(i?.85:-2.55,2-range((u*3+i*.5)%1,0,1)*1.7,.55);});
  oxygen.visible=enabled;oxygen.position.set(light?-3.05-.25*cycle:1.35,light?1.3+.35*cycle:-1.5+cycle*.35,.5);
  waters.forEach((p,i)=>{p.visible=enabled;p.position.set(light?-3.2+cycle*.5:1.5+cycle*.4,light?1.05+i*.25:-1.25-i*.22,.5);});
  ATP.visible=enabled;ADP.visible=true;pi.visible=true;const b=(u*2)%1;
  ADP.position.set(...lerp([1.85,-1.7,.4],[2.7,-1.15,.4],b));pi.position.set(...lerp([2.1,-2.1,.4],[2.7,-1.15,.4],b));ATP.position.set(...lerp([2.7,-1.15,.4],[3.15,-2,.4],b));
  NADPH.visible=light&&enabled;NADPH.position.set(1.1,-1.65-cycle*.3,.4);
 }};
}
function overview(parent,light){
 const g=group(parent),org=organelleAnatomy(g,light);org.scale.setScalar(1.35);org.rotation.x=.22;org.position.y=.25;
 // Small protein complexes on the exposed membranes give the cutaway depth.
 for(let i=0;i<12;i++){const x=(i%6-2.5)*.65,y=(Math.floor(i/6)-.5)*.72;const p=complex(org,x,light?'#afbf7a':'#bfa46d',{n:4,height:.15,radius:.1});p.position.set(x,y,.48);p.scale.setScalar(.5);}
 return g;
}
function calvinRig(parent){
 const g=group(parent);const ring=Array.from({length:61},(_,i)=>{const a=i/60*TAU;return [Math.cos(a)*1.8,Math.sin(a)*1.38,.1];});path(g,ring,.035,'#9cb592');
 for(const a of [0,TAU/3,2*TAU/3])arrow(g,[Math.cos(a)*1.8,Math.sin(a)*1.38,.1],[Math.cos(a+.12)*1.8,Math.sin(a+.12)*1.38,.1],'#9cb592');
 const enzyme=complex(g,-1.5,'#8ba68b',{n:8,height:.32,radius:.35});enzyme.position.y=.5;enzyme.rotation.z=.4;
 const rubp=Array.from({length:3},(_,i)=>carbonChain(g,5,[-1.5,1.2-i*.65,.55]));rubp.forEach(m=>m.name='calvin-RuBP');
 const gas=Array.from({length:3},(_,i)=>co2(g,[-3.1,1.35-i*.42,.5]));gas.forEach(m=>m.name='calvin-CO2');
 const triose=Array.from({length:6},(_,i)=>carbonChain(g,3,[.5+(i%2)*.9,.85-Math.floor(i/2)*.65,.5]));triose.forEach(m=>m.name='calvin-triose');
 const carrierDots=Array.from({length:3},(_,i)=>carrier(g,[3,-.5+i*.4,.3]));
 const ATP=nucleotide(g,[2.6,1.7,.5]);
 return {g,update(s){const u=s.local,active=s.carbonFixation;
  rubp.forEach((p,i)=>{p.visible=!active||u<.28||u>=.88;p.position.set(-1.4,1.05-i*.6,.55);});
  gas.forEach((p,i)=>{p.visible=s.carbon&&(!active||u<.28);p.position.set(...lerp([-3.15,1.4-i*.4,.5],[-1.35,1.05-i*.6,.55],active?range(u,0,.28):0));});
  triose.forEach((p,i)=>{p.visible=active&&u>=.28&&(i===0||u<.88);const start=[.45+(i%2)*.85,.8-Math.floor(i/2)*.65,.5];const end=i===0?[3.05,-.7,.5]:[-1.4,1.05-(i%3)*.6,.55];p.position.set(...lerp(start,end,range(u,i===0?.58:.78,i===0?.78:.88)));});
  carrierDots.forEach((p,i)=>{p.visible=s.light&&active&&u>.28&&u<.58;p.position.set(...lerp([2.9,1.4-i*.4,.4],[.8,.8-i*.4,.5],range(u,.28,.58)));});
  ATP.visible=s.light&&active;ATP.position.set(...lerp([2.8,-1.65,.5],[-1,-1.2,.5],range(u,.58,1)));
 }};
}
function carbonRespiration(parent){
 const g=group(parent),org=organelleAnatomy(g,false);org.position.set(.8,0,-.4);org.scale.setScalar(.95);
 const ring=Array.from({length:49},(_,i)=>[.7+Math.cos(i/48*TAU)*1.05,Math.sin(i/48*TAU)*.6,.7]);path(g,ring,.03,'#c4a173');
 const pyruvate=[carbonChain(g,3,[-2.8,.65,.8]),carbonChain(g,3,[-2.8,-.65,.8])];
 const acetyl=[carbonChain(g,2,[0,.6,.9]),carbonChain(g,2,[0,-.6,.9])];
 const gases=Array.from({length:6},()=>co2(g,[0,0,0]));gases.forEach(p=>p.name='respiration-CO2');
 const carriers=Array.from({length:4},()=>carrier(g,[0,0,0]));
 return {g,update(s){const u=s.local;
  pyruvate.forEach((p,i)=>{p.visible=!s.oxygen||u<.3;p.position.set(...lerp([-2.8,i?.65:-.65,.8],[-.5,i?.5:-.5,.8],s.oxygen?range(u,0,.3):0));});
  acetyl.forEach((p,i)=>{p.visible=s.oxygen&&u>=.3&&u<.8;const a=range(u,.3,.8)*TAU+i*Math.PI;p.position.set(.7+Math.cos(a)*.9,Math.sin(a)*.5,.85);});
  gases.forEach((p,i)=>{const start=i<2?.3:.55;p.visible=s.oxygen&&u>start+(i%2)*.1;p.position.set(...lerp([.7,0,.9],[1.1+(i%3)*.75,1.25+Math.floor(i/3)*.4,.9],range(u,start,1)));});
  carriers.forEach((p,i)=>{p.visible=s.oxygen&&u>.35+i*.1;p.position.set(.1+i*.65,-1.25,.8);});
 }};
}
function glycolysisRig(parent){
 const g=group(parent),glucose=carbonChain(g,6,[-2,0,.5]),pyruvate=[carbonChain(g,3,[1,.5,.5]),carbonChain(g,3,[1,-.5,.5])];
 const enzymes=[complex(g,-.8,'#9cb5a3',{n:7,height:.4,radius:.35}),complex(g,.5,'#aa95b2',{n:6,height:.36,radius:.3})];enzymes.forEach(p=>p.rotation.z=Math.PI/2);
 arrow(g,[-2.4,-1.15,0],[2,-1.15,0],'#9daf9d');
 const atps=[nucleotide(g,[1.8,-1.7,.4]),nucleotide(g,[2.5,-1.7,.4])],nadh=[carrier(g,[1.8,1.5,.4]),carrier(g,[2.5,1.5,.4])];
 const recycle=path(g,[[1.8,.8,.3],[2.6,1.35,.3],[0,1.9,.3],[-1.2,1.1,.3]],.035,C.carrier);recycle.name='fermentation-recycling';
 return {g,update(s){const u=s.local,progress=s.phase===0?u:s.recycling?u:.35;
  glucose.visible=progress<.45;glucose.position.x=-2+range(progress,0,.45)*1.5;
  pyruvate.forEach((p,i)=>{p.visible=progress>=.45;p.position.set(.8+range(progress,.45,1)*1.3,i?.55:-.55,.5);});
  atps.forEach(p=>p.visible=progress>.6);nadh.forEach((p,i)=>{
   p.visible=s.fermentation||progress>.5;
   const turn=(u+i*.5)%1;
   p.position.set(...(s.fermentation?curvePoint([[1.8,.8,.6],[2.6,1.35,.6],[0,1.9,.6],[-1.2,1.1,.6],[-.8,0,.6],[.8,.6,.6],[1.8,.8,.6]],turn):[1.8+i*.7,1.5,.4]));
   p.userData.electron.visible=!s.fermentation||turn>=.6;
  });recycle.visible=s.fermentation;
 }};
}
export function makeEnergyLesson(kind){
 const light=kind==='photosynthesis',root=this.root;
 const anatomy=light?overview(root,true):null,membrane=membraneRig(root,light),carbon=light?calvinRig(root):carbonRespiration(root),glycolysis=light?null:glycolysisRig(root);
 let calvinLabel;
 const annotation=(text,p,visibleWhen)=>{this.annotation(text,p,{processOnly:true,visibleWhen:s=>visibleWhen(energyLessonState(kind,s?.t||0,s?.condition||'normal'))});return this.annotations.at(-1).element;};
 const stageTitle=annotation('',[0,2.55,.4],()=>true);
 if(light){
  annotation('Grana · stacked thylakoids',[-.9,-1.6,.5],s=>s.phase===0);annotation('Stroma',[2.2,1.2,.5],s=>s.phase===0);
  annotation('Photosystem II',[-2.55,-1.12,.6],s=>s.phase===1);annotation('Cytochrome b₆f',[-.85,-1.12,.6],s=>s.phase===1);annotation('Photosystem I',[.85,1.15,.6],s=>s.phase===1);
  annotation('H₂O → O₂',[-2.7,1.6,.6],s=>s.phase===1&&s.light);
  annotation('Lumen · H⁺ accumulates',[-.2,1.6,.5],s=>s.phase===2);annotation('Stroma',[-2,-1.9,.5],s=>s.phase===2);
  annotation('NADPH',[1,-2.2,.5],s=>s.phase===2&&s.light);annotation('ATP',[2.9,-2.3,.5],s=>s.phase===2&&s.light);
  annotation('3 CO₂',[-3,2,.5],s=>s.phase===3&&s.carbon&&(!s.carbonFixation||s.local<.28));annotation('RuBP · 3 × 5C',[-1.4,-1.7,.5],s=>s.phase===3&&(!s.carbonFixation||s.local<.28||s.local>=.88));
  calvinLabel=annotation('',[.9,1.7,.5],s=>s.phase===3);annotation('G3P · 3C out',[2.8,-1.15,.6],s=>s.phase===3&&s.carbonFixation&&s.local>=.74);
  annotation('9 ATP + 6 NADPH per net G3P',[0,-2.3,.5],s=>s.phase===3&&s.carbonFixation);
 }else{
  annotation('Glucose · 6C',[-2.2,.85,.6],s=>s.phase===0);annotation('2 pyruvate · 3C each',[1.7,.95,.6],s=>s.phase===0&&s.local>.45);
  annotation('Net 2 ATP',[2.1,-2.1,.5],s=>s.phase===0&&s.local>.6);annotation('2 NADH',[2.1,2,.5],s=>s.phase===0&&s.local>.5);
  annotation('Matrix · citric acid cycle',[.8,-1.85,.5],s=>s.phase===1);annotation('CO₂ released',[2.3,2.05,.5],s=>s.phase===1&&s.oxygen&&s.local>.3);annotation('NADH / FADH₂',[1,-1.5,.6],s=>s.phase===1&&s.oxygen&&s.local>.5);
  for(const [x,name] of [[-2.65,'I'],[-1.5,'II'],[-.25,'III'],[1.15,'IV']])annotation(name,[x,-.75,.7],s=>s.phase===2);
  annotation('Intermembrane space · H⁺',[0,1.7,.5],s=>s.phase>=2&&s.oxygen);annotation('Matrix',[-2.5,-1.85,.5],s=>s.phase>=2&&s.oxygen);
  annotation('O₂ → H₂O',[1.2,-2,.6],s=>s.phase>=2&&s.oxygen);annotation('ATP',[2.95,-2.3,.6],s=>s.phase>=2&&s.oxygen);
  annotation('NADH → NAD⁺',[.3,2,.5],s=>s.phase>=2&&s.fermentation);annotation('Fermentation supports glycolysis',[0,-2.25,.5],s=>s.phase>=2&&s.fermentation);
 }
 annotation('ATP synthase',[2.7,1.4,.5],s=>light?s.phase===2:s.phase===3&&s.oxygen);
 this.processRig={visualFamily:`cellular-${kind}`,cameraScale:.9,bounds:new THREE.Box3(new THREE.Vector3(-3.8,-2.7,-1.5),new THREE.Vector3(3.8,2.9,1.5)),update:input=>{
  const sample=input||sampleLab(kind,0),s=energyLessonState(kind,sample.t,sample.condition);
  if(anatomy){anatomy.visible=s.phase===0;anatomy.rotation.y=.08*Math.sin(s.local*TAU);}
  membrane.g.visible=light?s.phase===1||s.phase===2:s.phase>=2&&s.oxygen;
  carbon.g.visible=light?s.phase===3:s.phase===1;
  if(glycolysis)glycolysis.g.visible=s.phase===0||s.phase>=2&&!s.oxygen;
  membrane.update(s);carbon.update(s);glycolysis?.update(s);
  stageTitle.textContent=light?['Inside the chloroplast',s.light?'Light drives electron transfer':'No light · electron transfer stopped',s.light?'Proton return powers ATP synthesis':'No light · no new ATP or NADPH',!s.carbon?'No CO₂ · no carbon fixation':!s.light?'No supplied ATP / NADPH':'Calvin cycle · carbon accounting'][s.phase]:['Glycolysis · cytosol',s.oxygen?'Carbon oxidation · mitochondrial matrix':'Oxidation limited without carrier recycling',s.oxygen?'Electrons reach oxygen':s.recycling?'NAD⁺ recycling · cytosol':'NAD⁺ depleted · glycolysis stalls',s.oxygen?'Proton return powers ATP synthesis':s.recycling?'Glycolytic ATP · oxidative pathway stopped':'No NAD⁺ recycling · output limited'][s.phase];
  if(calvinLabel)calvinLabel.textContent=!s.carbonFixation?'Cycle cannot complete':s.calvin==='fixation'?'Rubisco fixes CO₂':s.calvin==='reduction'?'6 × 3C → G3P':s.calvin==='export'?'One G3P leaves':'5 × 3C regenerate 3 × 5C';
 }};
 this.processRig.update(null);
}
