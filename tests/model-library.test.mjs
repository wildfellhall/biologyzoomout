import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createModelCatalog,findModels,modelLibraryHref,validModelEntry} from '../src/model-library-index.js';
import {courseLessons} from '../src/course/lessons.js';
import {buildPath,routeForModel} from '../src/pathways.js';
import {processes} from '../src/processes.js';
const molecules=JSON.parse(fs.readFileSync(new URL('../public/data/molecules.json',import.meta.url))),ontology=JSON.parse(fs.readFileSync(new URL('../public/data/ontology.json',import.meta.url)));
const entries=createModelCatalog(molecules,ontology);
test('Model Search covers every course animation and molecule with a real rendering target',()=>{
 assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
 for(const lesson of courseLessons){const e=entries.find(e=>e.id===lesson.id);assert.ok(e);assert.equal(e.definition.data.topic,lesson.topic);assert.equal(e.process,`topic-${lesson.topic}`);}
 for(const m of molecules){const e=entries.find(e=>e.id===`model:${m.id}`);assert.equal(e.definition.data,m);}
 for(const e of entries){assert.ok(validModelEntry(e),e.id);if(e.model!=='lesson-lab'&&e.model!=='molecules'){const p=routeForModel(e.model);assert.ok(buildPath(p.id,p.organism).steps.some(s=>s.id===e.model),e.id);}if(e.process)assert.ok(processes[e.process].models.includes(e.model));}
});
test('Concept names, aliases, formulas and topic codes rank the relevant model first',()=>{
 for(const [query,id]of [['Calvin cycle','topic-3-4'],['Krebs cycle','topic-3-5'],['protein synthesis','topic-6-4'],['Golgi bodies','model:golgi'],['SER','model:smooth-er'],['mitochondria','model:mitochondrion'],['DNA replication','topic-6-2'],['3.4','topic-3-4'],['H₂O','model:water'],['natural selection','topic-7-1']])assert.equal(findModels(entries,query)[0]?.id,id,query);
 assert.ok(findModels(entries,'triglycerides').some(e=>e.id==='model:triolein'));
 assert.ok(!findModels(entries,'oil').some(e=>e.id==='model:ecosystem'),'Oil must not match soil');
 assert.ok(!findModels(entries,'protein synthesis').some(e=>e.id==='topic-3-4'),'Do not combine unrelated mentions of protein and ATP synthesis');
 assert.equal(findModels(entries,'nonexistentzzzz').length,0);
 assert.equal(entries.find(e=>e.id==='model:golgi').process,'golgi-sorting');
});
test('Filters and shareable result URLs retain the query without modifying lesson state',()=>{
 const filtered=findModels(entries,'',{category:'animations',unit:'8'});assert.ok(filtered.length);assert.ok(filtered.every(e=>e.category==='animations'&&e.units.includes(8)));
 const p=new URLSearchParams(modelLibraryHref({query:'CO₂ & light',unit:'3',category:'animations',render:'topic-3-4'}).slice(1));
 assert.ok(p.has('models'));assert.equal(p.get('q'),'CO₂ & light');assert.equal(p.get('render'),'topic-3-4');assert.equal(p.get('unit'),'3');assert.ok(!p.has('lesson'));
});
