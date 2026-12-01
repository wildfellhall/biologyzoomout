import * as THREE from 'three';
import {fatMolecules} from '../lipid-chemistry.js';
import {group,ball,rod,rim,organic} from '../surfaces.js';
import {sampleLab} from './labs.js';

export function makeLipidLesson(){
 const root=this.root,models=[];
 const label=(text,p)=>this.annotation(text,p,{processOnly:true});
 for(const [i,data] of fatMolecules.entries()){
  const holder=group(root,[0,i? -1.9:1.9,0]),model=group(holder);
  const owner={root:model,molecularStyle:'ball',annotation(){}};
  this.makeMolecule.call(owner,data);
  const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3()),scale=Math.min(6.2/size.x,2.55/size.y);
  model.position.copy(center).multiplyScalar(-scale);model.scale.setScalar(scale);
  const highlights=[];
  for(const ids of [data.glycerol,data.esters.flat(),data.chains.flat(),data.cisBonds.flat()]){
   const set=new Set(ids),items=[];
   for(const a of data.atoms.filter(a=>set.has(a.id))){const h=ball(model,[a.x,a.y,a.z],.59,'#ddba61','glow',{opacity:.3,depthWrite:false,emissive:'#c79b36',emissiveIntensity:.28});items.push(h);}
   highlights.push(items);
  }
  label(i?'Triolein · oil example':'Tristearin · saturated fat example',[-.1,i?-.25:3.15,.4]);
  label(i?'C₅₇H₁₀₄O₆ · 3 cis C=C':'C₅₇H₁₁₀O₆ · no C=C',[-.1,i?-3.35:.7,.4]);
  models.push({holder,highlights});
 }
 this.processRig={visualFamily:'cellular-lipid',cameraScale:.94,bounds:new THREE.Box3(new THREE.Vector3(-3.6,-3.8,-1.4),new THREE.Vector3(3.6,3.7,1.4)),update:s=>{
  s=s||sampleLab('lipid',0);models.forEach(({holder,highlights},i)=>{holder.rotation.y=.08*Math.sin(s.t*Math.PI*2);highlights.forEach((items,j)=>items.forEach(h=>h.visible=j===s.phase));});
 }};
 this.processRig.update(null);
}

export function makeLipidDroplet(){
 organic(this.root,[0,0,0],[2.2,2.2,2.2],'#c6a76b',{cut:true,roughness:.12});rim(this.root,[2.2,2.2],'#91b3a0',.065);
 for(let i=0;i<80;i++){
  const y=1-2*(i+.5)/80,a=i*2.399,r=Math.sqrt(1-y*y),direction=new THREE.Vector3(r*Math.cos(a),y,r*Math.sin(a));
  if(direction.z>.15)continue;
  const head=direction.clone().multiplyScalar(2.24),tail=direction.clone().multiplyScalar(1.9);
  ball(this.root,head.toArray(),.13,'#91b3a0','membrane');
  for(const dx of [-.05,.05])rod(this.root,[head.x+dx,head.y,head.z],[tail.x+dx,tail.y,tail.z],.025,'#ddbd7b');
 }
 for(let i=0;i<18;i++){
  const angle=i*2.399,r=Math.sqrt(i/18)*1.7,g=group(this.root,[Math.cos(angle)*r,Math.sin(angle)*r,.3]);g.rotation.z=angle;
  rod(g,[0,-.12,0],[0,.12,0],.035,'#7fa8a0');for(let j=0;j<3;j++)rod(g,[0,(j-1)*.12,0],[.35,(j-1)*.12,0],.023,'#e1c485');
 }
 this.annotation('Neutral triglyceride core',[.25,.35,.6],'APBIO-1.5-01');
 this.annotation('One phospholipid surface layer',[-.3,2.2,0],'APBIO-1.5-03');
}
