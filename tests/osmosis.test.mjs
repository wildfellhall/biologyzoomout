import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {sampleLab,labs} from '../src/course/labs.js';
import {osmosisTracers} from '../src/course/osmosis-state.js';
import {makeOsmosisLesson} from '../src/course/osmosis-models.js';
import {cloneForView} from '../src/surfaces.js';
import {courseLessons} from '../src/course/lessons.js';
import {courseDiagram} from '../src/course/activities.js';
import {createModelCatalog,findModels} from '../src/model-library-index.js';
const state=(t,condition)=>sampleLab('osmosis',t,condition);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);

test('Tonicity changes volume while balanced water exchange continues and plant turgor limits expansion',()=>{
 const hypo=state(.5,'hypotonic'),hyper=state(.5,'normal'),iso=state(.5,'isotonic');
 assert.ok(hypo.value>1&&hyper.value<1);assert.equal(iso.value,1);
 assert.ok(hypo.inward>hypo.outward&&hyper.inward<hyper.outward);
 for(const condition of ['normal','hypotonic','isotonic','plant-hypotonic','plant-isotonic','plant-hypertonic']){
  for(const t of [0,.3,.7,1]){const s=state(t,condition);assert.equal(s.inward+s.outward,24);assert.ok(s.inward>0&&s.outward>0);close(s.radius**3,s.value);}
  const end=state(1,condition);assert.equal(end.inward,end.outward);
 }
 const p=state(1,'plant-hypotonic');assert.ok(p.value<state(1,'hypotonic').value);assert.equal(p.turgor,1);
 assert.equal(state(1,'plant-hypertonic').plasmolysis,1);assert.equal(state(1,'plant-isotonic').turgor,0);
 assert.notDeepEqual(osmosisTracers(state(.3,'isotonic')),osmosisTracers(state(.31,'isotonic')),'Stable volume must not freeze water exchange');
});

test('Contractile-vacuole discharge conserves the water budget; collection failure retains incoming water',()=>{
 for(let i=0;i<=100;i++)for(const condition of ['regulated','pump-blocked']){
  const s=state(i/100,condition);close(s.entered-s.expelled,s.retained);close(s.value,1+s.retained);
  assert.ok(s.stored>=-1e-12&&s.vacuoleFill<=1+1e-12);assert.ok(s.inward>s.outward);
  if(s.blocked){assert.equal(s.expelled,0);assert.equal(s.stored,0);assert.equal(s.poreOpen,false);}
  else close(s.stored,s.retained);
 }
 assert.ok(state(.7,'regulated').vacuoleFill>state(.2,'regulated').vacuoleFill);
 assert.ok(state(.99,'regulated').vacuoleFill<state(.8,'regulated').vacuoleFill);
 assert.equal(state(.6,'regulated').poreOpen,false);assert.equal(state(.85,'regulated').poreOpen,true);
 assert.equal(state(1,'regulated').value,1);assert.ok(state(1,'pump-blocked').value>1);
});

test('Tonicity and osmoregulation have direct search targets, valid conditions and an automatic lesson example',()=>{
 const read=name=>JSON.parse(fs.readFileSync(new URL(`../public/data/${name}.json`,import.meta.url)));
 const catalog=createModelCatalog(read('molecules'),read('ontology'));
 for(const [query,id,condition]of [['tonicity','topic-2-7',undefined],['osmoregulation','animation:osmoregulation','regulated'],['contractile vacuole','animation:osmoregulation','regulated'],['plasmolysis','animation:plant-tonicity','plant-hypotonic']]){
  const e=findModels(catalog,query)[0];assert.equal(e.id,id);assert.equal(e.process,'topic-2.7');assert.equal(e.condition,condition);if(condition)assert.ok(e.options.some(o=>o.id===condition));
 }
 assert.equal(courseLessons.find(l=>l.topic==='2.7').steps.find(s=>s.id==='example').view.condition,'regulated');
 for(const compact of [false,true]){
  globalThis.matchMedia=()=>({matches:compact});
  for(const o of labs.osmosis.options)for(const t of [0,.35,.8,1])assert.ok(!/NaN|undefined|Infinity/.test(courseDiagram('2.7',state(t,o.id))));
 }
 delete globalThis.matchMedia;
});

test('Actual 3D vacuole fills and discharges, the plant wall stays fixed, and backward scrubbing restores the rig',()=>{
 // Only the canvas texture surface is stubbed; Three.js geometry, materials,
 // transforms, anatomy and process updates below are the production objects.
 const data=()=>({data:new Uint8ClampedArray(256*256*4)});
 globalThis.document={createElement(){return {getContext(){return {createImageData:data,getImageData:data,putImageData(){},drawImage(){}};}};}};
 try{
  const host={root:new THREE.Group(),annotations:[],annotation(text,p,options){this.annotations.push({element:{textContent:text,classList:{add(){}}},position:new THREE.Vector3(...p),...options});}};
  makeOsmosisLesson.call(host);
  const copies=new Map();host.root.traverse(o=>{if(o.material){if(!copies.has(o.material))copies.set(o.material,cloneForView(o.material));o.material=copies.get(o.material);}});
  const obj=name=>host.root.getObjectByName(name),all=name=>{const a=[];host.root.traverse(o=>{if(o.name===name)a.push(o);});return a;};
  const snapshot=(t,c)=>{host.processRig.update(state(t,c));host.root.updateMatrixWorld(true);return {vacuole:obj('contractile-vacuole').scale.x,pore:obj('contractile-pore-gate').visible,outlet:obj('contractile-outlet').visible,water:all('contractile-discharged-water').map(o=>({p:o.position.toArray(),visible:o.visible})),body:obj('osmoregulation-protist').children[0].scale.x};};
  const early=snapshot(.2,'regulated'),filled=snapshot(.7,'regulated'),discharge=snapshot(.85,'regulated');
  assert.ok(filled.vacuole>early.vacuole);assert.ok(discharge.vacuole<filled.vacuole);assert.equal(discharge.pore,false);assert.equal(discharge.outlet,true);assert.ok(discharge.water.some(o=>o.visible&&o.p[0]>3.15));
  const blocked=snapshot(.85,'pump-blocked');assert.equal(blocked.pore,true);assert.equal(blocked.outlet,false);assert.ok(blocked.water.every(o=>!o.visible));assert.ok(blocked.body>discharge.body);
  assert.deepEqual(snapshot(.2,'regulated'),early);
  const walls=[];obj('osmosis-plant').traverse(o=>{if(o.userData.inspect==='cell-wall')walls.push(o);});assert.ok(walls.length);
  snapshot(1,'plant-hypotonic');const matrices=walls.map(o=>o.matrixWorld.toArray()),expanded=obj('osmosis-protoplast').scale.x;
  snapshot(1,'plant-hypertonic');assert.deepEqual(walls.map(o=>o.matrixWorld.toArray()),matrices);assert.ok(obj('osmosis-protoplast').scale.x<expanded);
  snapshot(.3,'isotonic');const waters=all('osmosis-water');assert.equal(new Set(waters.map(o=>o.material)).size,24);assert.ok(new Set(waters.map(o=>o.material.opacity.toFixed(3))).size>3);
  for(const condition of labs.osmosis.options.map(o=>o.id)){snapshot(.8,condition);host.root.traverse(o=>assert.ok([...o.position.toArray(),...o.scale.toArray()].every(Number.isFinite)));}
 }finally{delete globalThis.document;}
});
