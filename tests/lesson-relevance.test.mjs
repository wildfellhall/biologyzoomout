import test from 'node:test';
import assert from 'node:assert/strict';
import {fatMolecules} from '../src/lipid-chemistry.js';
import {courseContent} from '../src/course/content.js';
import {labs,sampleLab} from '../src/course/labs.js';
import {courseDiagram} from '../src/course/activities.js';
import {pathForMolecule,buildPath} from '../src/pathways.js';

test('Fat and oil models have complete formulas, valid valences and three ester-linked C18 chains',()=>{
 for(const [i,m] of fatMolecules.entries()){
  const elements={};for(const a of m.atoms)elements[a.element]=(elements[a.element]||0)+1;
  assert.deepEqual(elements,{C:57,O:6,H:i?104:110});
  for(const a of m.atoms){const sum=m.bonds.filter(b=>b.a===a.id||b.b===a.id).reduce((n,b)=>n+b.order,0);assert.equal(sum,{C:4,O:2,H:1}[a.element],`${m.id} atom ${a.id}`);}
  assert.equal(m.chains.length,3);assert.ok(m.chains.every(c=>c.length===18));
  assert.equal(new Set(m.chains.flat()).size,54);assert.equal(m.glycerol.length,3);
  for(const [g,o,c,oxo]of m.esters){for(const [a,b,order]of [[g,o,1],[o,c,1],[c,oxo,2]])assert.ok(m.bonds.some(x=>x.a===a&&x.b===b&&x.order===order));}
  assert.equal(m.cisBonds.length,i?3:0);assert.match(m.coordinateNote,/not a PubChem 3D conformer/);
 }
});
test('Oleate double bonds are at carbon 9–10 and retain cis substituent geometry',()=>{
 const m=fatMolecules[1],p=id=>{const a=m.atoms.find(a=>a.id===id);return [a.x,a.y,a.z];};
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 for(const [i,c]of m.chains.entries()){
  assert.deepEqual(m.cisBonds[i],[c[8],c[9]]);
  const axis=sub(p(c[9]),p(c[8])),left=cross(axis,sub(p(c[7]),p(c[8]))),right=cross(axis,sub(p(c[10]),p(c[9])));
  assert.ok(left.reduce((n,v,j)=>n+v*right[j],0)>0,'The neighboring carbon substituents must lie on the same side of C=C');
 }
});
test('Triglycerides zoom into storage droplets, never into a phospholipid bilayer',()=>{
 for(const molecule of fatMolecules)for(const organism of ['plant','animal']){
  const path=buildPath(pathForMolecule(molecule),organism).steps.map(s=>s.id);
  assert.deepEqual(path.slice(0,3),['molecules','lipid-droplet',`${organism}-cell`]);assert.ok(!path.includes('membrane')&&!path.includes('phospholipid'));
 }
});
test('Every course topic has an explicit diagram and no generic progress plot',()=>{
 for(const c of courseContent)for(const option of labs[c.sim].options)for(const t of [0,.5,1]){
  const output=courseDiagram(c.topic,sampleLab(c.sim,t,option.id));
  assert.ok(!output.includes('Model progress'),`${c.topic}: arbitrary progress axis`);
  assert.match(output,/<svg.*aria-label="[^\"]+"/);assert.ok(!/NaN|undefined|Infinity/.test(output));
 }
 for(const [topic,kind,needle]of [['2.1','organelles','Rough ER'],['1.5','lipid','3 ester linkages'],['2.10','endosymbiosis','Gene sequences'],['8.7','disturbance','Decomposition']]){
  const output=courseDiagram(topic,sampleLab(kind,.8));assert.match(output,/data-visual-type="mechanism"/);assert.ok(output.includes(needle));
 }
});
test('Graphs use the actual independent variable, with state-consistent selected values',()=>{
 for(const [topic,kind,condition,label]of [['3.1','enzyme','high','Substrate concentration'],['3.2','enzyme-environment','acid','pH'],['7.4','drift','large','Generation'],['8.3','population-growth','slow','Time (model units)'],['6.8','pcr','normal','PCR cycle']]){
  const c=courseContent.find(c=>c.sim===kind);assert.ok(c,topic);
  const output=courseDiagram(c.topic,sampleLab(kind,.7,condition));assert.match(output,/data-visual-type="graph"/);assert.ok(output.includes(label));
 }
 assert.equal(courseDiagram('3.1',sampleLab('enzyme',0,'high')),courseDiagram('3.1',sampleLab('enzyme',1,'high')),'Initial-rate comparison must not fabricate a rate-versus-animation-time curve');
 const blocked=sampleLab('replication',1,'polymerase-off');
 assert.equal(blocked.leading,0);assert.ok(blocked.unwound>0);
 assert.match(courseDiagram('6.2',blocked),/28 \/ 28 positions/,'Template opening must be independent of new-strand extension');
});
