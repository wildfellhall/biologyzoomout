import test from 'node:test';
import assert from 'node:assert/strict';
import {energyLessonState,calvinCarbon as c} from '../src/course/energy-state.js';
import {diagramText,wrapDiagramText} from '../src/course/diagram-layout.js';
test('Light and carbon supply independently gate the two photosynthetic pathways',()=>{
 const noCarbon=energyLessonState('photosynthesis',.9,'no-carbon'),dark=energyLessonState('photosynthesis',.9,'dark');
 assert.equal(noCarbon.electronFlow,true);assert.equal(noCarbon.atpSynthaseActive,true);assert.equal(noCarbon.carbonFixation,false);
 assert.equal(dark.carbon,true);assert.equal(dark.electronFlow,false);assert.equal(dark.atpSynthaseActive,false);assert.equal(dark.carbonFixation,false);
});
test('Oxygen loss disables oxidative coupling; fermentation restores NAD+ recycling only',()=>{
 for(const condition of ['ferment','no-recycle']){const s=energyLessonState('respiration',1,condition);assert.equal(s.electronFlow,false);assert.equal(s.oxidativeCarbon,false);assert.equal(s.atpSynthaseActive,false);assert.equal(s.fermentation,condition==='ferment');}
 const s=energyLessonState('respiration',.8);assert.deepEqual(s.protonPumps,['complex-I','complex-III','complex-IV']);assert.equal(s.protonSource,'matrix');assert.equal(s.protonDestination,'intermembrane-space');
});
test('Calvin carbon accounting preserves 18 carbons and exports a net three carbons',()=>{
 assert.equal(c.co2+c.rubp,c.pga);assert.equal(c.pga,c.g3p);assert.equal(c.g3p,c.export+c.regenerated);assert.equal(c.export,c.co2);assert.equal(c.rubp,c.regenerated);assert.equal(c.atp,9);assert.equal(c.nadph,6);
});
test('Boxed diagram labels wrap without truncation and reject insufficient vertical space',()=>{
 const label='Supplied by light reactions',lines=wrapDiagramText(label,146);
 assert.ok(lines.length>1);assert.equal(lines.join(' '),label);
 assert.match(diagramText(label,{x:0,y:0,width:146,height:60}),/<tspan/);
 assert.throws(()=>diagramText(label,{x:0,y:0,width:40,height:10}),/Diagram label needs/);
});
