import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const p=await browser.newPage();
 await p.route('**/energy-rig-check',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Energy rig checks</title>'}));
 await p.goto('http://127.0.0.1:5174/energy-rig-check');
 const result=await p.evaluate(async()=>{
  const THREE=await import('/node_modules/three/build/three.module.js'),{makeEnergyLesson}=await import('/src/course/energy-models.js'),{sampleLab}=await import('/src/course/labs.js'),{cloneForView}=await import('/src/surfaces.js');
  const visible=o=>{for(let a=o;a;a=a.parent)if(!a.visible)return false;return true;};
  const results={};
  for(const kind of ['photosynthesis','respiration']){
   const owner={root:new THREE.Group(),annotations:[],annotation(text,p,options){this.annotations.push({element:document.createElement('span'),...options});}};
   makeEnergyLesson.call(owner,kind);
   const copies=new Map();owner.root.traverse(o=>{if(o.material){if(!copies.has(o.material))copies.set(o.material,cloneForView(o.material));o.material=copies.get(o.material);}});
   const named=name=>{const a=[];owner.root.traverse(o=>{if(o.name===name)a.push(o);});return a;};
   const step=(t,condition='normal')=>{owner.processRig.update(sampleLab(kind,t,condition));const rot=named('energy-atp-rotor')[0],head=named('energy-atp-head')[0];return {
    electrons:named('energy-electron').filter(visible).length,atp:named('energy-ATP').filter(visible).length,
    rotor:rot.rotation.y,head:head.rotation.toArray(),
    proton:named('energy-proton')[0].position.toArray(),
    carbon:named('calvin-RuBP').filter(visible).length*5+named('calvin-triose').filter(visible).length*3+named('calvin-CO2').filter(visible).length,
    recycling:named('fermentation-recycling').some(visible),
    coordinates:named('energy-electron').map(p=>p.position.toArray()),
   };};
   const a=kind==='photosynthesis'?.255:.505,b=kind==='photosynthesis'?.275:.525;
   results[kind]={start:step(a),later:step(b),restored:step(a),active:step(.65),blocked:step(.65,kind==='photosynthesis'?'dark':'ferment'),other:step(.65,kind==='photosynthesis'?'no-carbon':'no-recycle'),calvin:[.76,.84,.9,.96,1].map(t=>step(t).carbon)};
  }
  return results;
 });
 for(const [kind,r]of Object.entries(result)){
  assert.ok(r.later.proton[1]>r.start.proton[1],`${kind}: H+ must move from lower stroma/matrix to upper lumen/intermembrane compartment`);
  assert.notEqual(r.start.rotor,r.later.rotor);assert.deepEqual(r.start.head,r.later.head,'Catalytic head must remain fixed');assert.deepEqual(r.restored,r.start,'Backward scrubbing restores all state');
  assert.ok(r.active.electrons>0&&r.active.atp>0);assert.equal(r.blocked.electrons,0);assert.equal(r.blocked.atp,0);assert.equal(r.blocked.rotor,0);
 }
 assert.ok(result.photosynthesis.other.electrons>0);assert.ok(result.photosynthesis.calvin.every(n=>n===18),'Visible carbon skeletons must conserve 18 carbons throughout the cycle');
 assert.equal(result.respiration.blocked.recycling,true);assert.equal(result.respiration.other.recycling,false);
 console.log('PASS Actual 3D rigs: carbon conservation, H+ direction, fixed head / rotating shaft, condition gates and reversible scrubbing');
}finally{await browser.close();}
