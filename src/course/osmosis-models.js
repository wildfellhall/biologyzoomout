import * as THREE from 'three';
import {ball,rod,path,organic,group,rim} from '../surfaces.js';
import {cellAnatomy,nucleusAnatomy,organelleAnatomy} from '../detailed-models.js';
import {osmosisState,osmosisTracers} from './osmosis-state.js';
const TAU=Math.PI*2,water='#63b9d0',gold='#e0b35c';
const named=(o,name)=>{o.name=name;return o;};
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

export function makeOsmosisLesson(){
 const root=this.root;
 const animal=named(cellAnatomy(root,false),'osmosis-animal');
 const plant=named(cellAnatomy(root,true),'osmosis-plant'),plantInterior=group(plant);
 for(const child of [...plant.children])if(child!==plantInterior&&child.userData.inspect!=='cell-wall')plantInterior.add(child);
 plantInterior.name='osmosis-protoplast';
 const protist=named(group(root),'osmoregulation-protist'),protistBody=group(protist);
 organic(protistBody,[0,0,-.2],[3.15,2.3,1.3],'#7a9b95',{cut:true,roughness:.1});
 rim(protistBody,[3.15,2.3],'#aac9bb',.05);
 const nucleus=nucleusAnatomy(protistBody,true);nucleus.scale.setScalar(.65);nucleus.position.set(-1.05,.35,.1);
 for(const [i,p]of [[-1.5,-1,.1],[.4,-1.3,0],[-.1,1.5,0]].entries()){
  const m=organelleAnatomy(protistBody,false,true);m.scale.setScalar(.25);m.position.set(...p);m.rotation.z=i*.7;
 }
 const cilia=[];
 for(let i=0;i<68;i++){
  const a=i/68*TAU,base=[3.15*Math.cos(a),2.3*Math.sin(a),.1];
  const tuft=group(protistBody,base);path(tuft,[[0,0,0],[Math.cos(a)*.13,Math.sin(a)*.13,.02],[Math.cos(a)*.27-.05,Math.sin(a)*.27,.06]],.014,'#a2b8ad');cilia.push(tuft);
 }
 for(let i=0;i<45;i++){const a=i*2.4,r=Math.sqrt((i+.5)/45);ball(protistBody,[Math.cos(a)*2.65*r,Math.sin(a)*1.85*r,-.55],.035,'#c4bb9d','atom');}
 const center=[2.3,.5,.4],pore=[3.02,.68,.35];
 const vacuole=named(group(protistBody,center),'contractile-vacuole');
 organic(vacuole,[0,0,0],[1,1,.65],water,{opacity:.7,roughness:.025});rim(vacuole,[1,1],'#a7e0df',.035);
 const poreRing=named(rim(protistBody,[.16,.22],'#e9c06e',.035),'contractile-pore');poreRing.position.set(...pore);poreRing.rotation.y=Math.PI/2;
 const gate=named(organic(protistBody,pore,[.04,.22,.16],'#90b0a0'),'contractile-pore-gate');
 const outlet=named(path(protistBody,[center,lerp(center,pore,.5),pore],.075,'#8fbfbd'),'contractile-outlet');
 const canals=[],collectors=[],pumps=[];
 for(let i=0;i<6;i++){
  const a=Math.PI*(.45+i/5*1.1),start=[center[0]+Math.cos(a)*.95,center[1]+Math.sin(a)*.85,.58];
  canals.push(named(path(protistBody,[start,lerp(start,center,.5),center],.035,'#8fbfbd'),'contractile-collecting-canal'));
  const pump=organic(protistBody,lerp(start,center,.25),[.08,.11,.08],gold,{roughness:.2});pump.name='contractile-ion-pump';pumps.push(pump);
  collectors.push({dot:named(ball(protistBody,start,.055,water,'atom'),'contractile-collected-water'),start});
 }
 const expelled=Array.from({length:10},()=>named(ball(protistBody,pore,.055,water,'atom'),'contractile-discharged-water'));
 const atp=named(group(protistBody,[1.45,-.85,.9]),'contractile-ATP');
 for(let i=0;i<3;i++){ball(atp,[i*.15,0,0],.07,gold,'atom');if(i)rod(atp,[(i-1)*.15,0,0],[i*.15,0,0],.025,'#b8c7a3');}
 const incoming=Array.from({length:24},()=>named(ball(root,[0,0,0],.06,water,'atom',{transparent:true}),'osmosis-water'));
 incoming.forEach(o=>o.material=o.material.clone());
 const outside=Array.from({length:24},(_,i)=>named(ball(root,[Math.cos(i*2.4)*4.15,Math.sin(i*2.4)*3.1,.25],.075,gold,'atom'),'osmosis-external-solute'));
 const inside=Array.from({length:12},(_,i)=>named(ball(root,[0,0,0],.065,gold,'atom'),'osmosis-internal-solute'));
 const label=(text,p,visibleWhen)=>{this.annotation(text,p,{processOnly:true,visibleWhen});const element=this.annotations.at(-1).element;element.classList.add('osmosis-label');return element;};
 const status=label('',[0,3.7,.2]);
 const flux=label('',[0,-3.55,.3]);
 label('Rigid cell wall',[-2.6,-2.25,.2],s=>s.plant);
 label('Contractile vacuole',[1.35,1.65,.9],s=>s.regulation);
 label('Discharge pore',[3.4,1.3,.3],s=>s.regulation);
 const energy=label('',[1.4,-1.05,1],s=>s.regulation);
 this.processRig={visualFamily:'cellular-osmosis',cameraScale:1,bounds:new THREE.Box3(new THREE.Vector3(-4.65,-4,-2.4),new THREE.Vector3(4.65,4,2.4)),update:s=>{
  s=s||{t:0,...osmosisState(0)};
  animal.visible=!s.plant&&!s.regulation;plant.visible=s.plant;protist.visible=s.regulation;
  animal.scale.setScalar(s.radius);plantInterior.scale.setScalar(s.radius/Math.cbrt(1.12)/.96);protistBody.scale.setScalar(s.radius);
  // Named anatomy and independent material ownership support reversible scrubbing.
  const tracers=osmosisTracers(s);incoming.forEach((o,i)=>{o.position.set(...tracers[i].position);o.material.opacity=tracers[i].opacity;});
  outside.forEach((o,i)=>o.visible=i<(s.regulation?6:s.outsideSolute));
  inside.forEach((o,i)=>{const a=i*2.4;o.position.set(Math.cos(a)*2.1*s.radius,Math.sin(a)*1.45*s.radius,.9);});
  vacuole.scale.setScalar(.08+.52*Math.cbrt(s.vacuoleFill||0));
  gate.visible=!s.poreOpen;outlet.visible=!!s.poreOpen;
  collectors.forEach(({dot,start},i)=>{dot.visible=s.regulation&&!s.blocked&&s.t<1;dot.position.set(...lerp(start,center,(s.t*5+i/6)%1));});
  expelled.forEach((o,i)=>{o.visible=!!s.poreOpen;const u=((s.release||0)*3+i/10)%1;o.position.set(...(u<.4?lerp(center,pore,u/.4):lerp(pore,[4.3,.68+(i%3-1)*.15,.35],(u-.4)/.6)));});
  pumps.forEach(o=>o.scale.setScalar(s.blocked?.65:1+.12*Math.sin(s.t*TAU*5)));
  atp.visible=s.regulation&&!s.blocked;atp.rotation.z=s.t*TAU;
  cilia.forEach((o,i)=>o.rotation.z=.12*Math.sin(s.t*TAU*4+i*.4));
  status.textContent=`${s.status} · volume ${s.value.toFixed(2)}×`;
  flux.textContent=s.regulation?'Osmotic entry continues; the vacuole removes excess water':s.net==='balanced'?'Water exchanges both ways · no net movement':`Water exchanges both ways · net ${s.net}`;
  energy.textContent=s.blocked?'Collection machinery blocked':'ATP supports ion transport';
 }};
 this.processRig.update(null);
}
