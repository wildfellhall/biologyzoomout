import {createSearchIndex,normalizeSearch} from './search-index.js';
import {courseLessons} from './course/lessons.js';
import {contentFor} from './course/content.js';
import {labs} from './course/labs.js';
import {processes,processesFor} from './processes.js';
import {modelInfo} from './content.js';
import {structureInfo} from './structures.js';
import {pathwayInfo} from './pathways.js';
import {osmosisSources} from './course/osmosis-state.js';

const aliases={
 '3.4':'photosynthesis calvin benson cycle light dependent independent reactions carbon fixation rubisco chlorophyll photophosphorylation',
 '3.5':'cellular respiration krebs citric acid cycle glycolysis fermentation electron transport chain etc oxidative phosphorylation chemiosmosis',
 '1.5':'fats oils triglycerides triacylglycerols saturated unsaturated ester glycerol lipids',
 '1.7':'protein polypeptide amino acids denaturation tertiary folding',
 '2.1':'cells cell organelles rough endoplasmic reticulum golgi secretory pathway',
 '2.7':'osmosis tonicity hypotonic hypertonic isotonic water movement osmoregulation contractile vacuole freshwater protist turgor plasmolysis',
 '4.5':'mitosis cell division interphase prophase metaphase anaphase telophase cytokinesis',
 '5.1':'meiosis gametes haploid diploid homologous chromosomes',
 '6.2':'dna replication helicase polymerase ligase okazaki fragments leading lagging strands',
 '6.3':'transcription mrna rna splicing introns exons',
 '6.4':'translation protein polypeptide synthesis ribosome trna codons anticodons',
 '7.1':'natural selection evolution adaptation darwin',
 '7.4':'genetic drift bottleneck founder effect',
 '8.7':'ecology eutrophication algae algal bloom oxygen nutrients pollution',
 golgi:'golgi body bodies apparatus sorting secretion',
 mitochondrion:'mitochondria mitochondrial organelle cristae matrix',
 'rough-er':'rough er rer endoplasmic reticulum protein synthesis',
 'smooth-er':'smooth er ser endoplasmic reticulum lipids calcium detoxification',
};
const stop=new Set('a an the of to in on with and is are how does do can i what show me model models animation animated 3d for from'.split(' '));
const tokens=value=>normalizeSearch(value).split(/\s+/).filter(s=>s&&!stop.has(s));
const preferredQuery={'protein synthesis':'topic-6-4','polypeptide synthesis':'topic-6-4','dna replication':'topic-6-2','calvin cycle':'topic-3-4','krebs cycle':'topic-3-5','cellular respiration':'topic-3-5','natural selection':'topic-7-1','golgi bodies':'model:golgi','golgi body':'model:golgi','smooth er':'model:smooth-er','rough er':'model:rough-er','mitochondria':'model:mitochondrion','fats oils':'topic-1-5'};
export function createModelCatalog(molecules,ontology){
 const moleculeMap=new Map(molecules.map(m=>[m.id,m])),nodeMap=new Map(ontology.nodes.map(n=>[n.id,n])),entries=[];
 const add=e=>{e.titleText=normalizeSearch(e.title);e.text=normalizeSearch(`${e.title} ${e.topic||''} ${e.description} ${e.terms||''} ${aliases[e.topic||e.model]||''}`);e.words=e.text.split(/\s+/);entries.push(e);};
 for(const l of courseLessons){const c=contentFor(l.topic),lab=labs[c.sim];add({id:l.id,title:l.title,description:c.objective,category:'animations',topic:l.topic,units:[l.unitNumber],model:'lesson-lab',process:`topic-${l.topic}`,lesson:l.id,definition:{id:'lesson-lab',data:{id:l.topic,topic:l.topic}},options:lab.options,stageTitles:(lab.stages||[]).map(s=>s.title),note:lab.note,source:l.source,terms:`${c.explanation} ${lab.prompt} ${(lab.stages||[]).map(s=>`${s.title} ${s.text}`).join(' ')} ${l.nodes.map(id=>nodeMap.get(id)?.label||'').join(' ')}`});}
 const waterBalance=entries.find(e=>e.topic==='2.7');
 add({...waterBalance,id:'animation:osmoregulation',title:'Osmoregulation · contractile vacuole',description:'Follow water collection and discharge in a freshwater protist. Block collection to see why its cell volume rises.',condition:'regulated',lessonPart:'example',options:labs.osmosis.options.filter(o=>['regulated','pump-blocked'].includes(o.id)),source:osmosisSources.regulation,terms:'osmoregulation contractile vacuole freshwater protist paramecium ATP ion transport filling discharge water balance'});
 add({...waterBalance,id:'animation:plant-tonicity',title:'Plant tonicity · turgor and plasmolysis',description:'Compare a plant cell in hypotonic, isotonic and hypertonic surroundings. Watch the vacuole change while the wall stays fixed.',condition:'plant-hypotonic',options:labs.osmosis.options.filter(o=>o.id.startsWith('plant-')),source:osmosisSources.tonicity,terms:'plant tonicity turgor pressure plasmolysis flaccid vacuole cell wall osmosis'});
 for(const item of createSearchIndex(molecules,ontology).filter(e=>e.kind==='models')){
  const m=moleculeMap.get(item.id),info=m||pathwayInfo[item.id]||structureInfo[item.id]||modelInfo[item.id];
  const units=[...new Set((info.nodes||[]).map(id=>Number(id.match(/^APBIO-(\d)/)?.[1])).filter(Boolean))];
  if(m)units.push(1);
  add({id:`model:${item.id}`,title:item.title,description:m?.description||info.summary,category:m?'molecules':'structures',model:m?'molecules':item.id,units,definition:m?{id:'molecules',data:m}:{id:item.id},process:m?null:processesFor(item.id)[0]?.id||null,note:m?.coordinateNote||info.note,source:info.source?.url,terms:item.text});
  if(!m)for(const p of processesFor(item.id)){
   // One result for each distinct process, even if several structures host it.
   if(entries.some(e=>e.id===`process:${p.id}`))continue;
   add({id:`process:${p.id}`,title:p.name,description:p.steps[0],category:'animations',model:item.id,units,definition:{id:item.id},process:p.id,note:p.note,source:p.source,terms:`${item.text} ${p.steps.join(' ')} ${p.id} ${aliases[item.id]||''}`});
  }
 }
 return entries;
}
export function findModels(entries,query='',{category='all',unit='all'}={}){
 const normalized=normalizeSearch(query),words=tokens({ser:'smooth er',rer:'rough er',meiois:'meiosis'}[normalized]||query),q=words.join(' ');
 const primary=preferredQuery[q];
 const matches=(e,w)=>{const stem=w.endsWith('ies')?w.slice(0,-3)+'y':w.length>4&&w.endsWith('s')&&!w.endsWith('ss')?w.slice(0,-1):w;return e.words.some(v=>v===w||v===w+'s'||(w.length>3&&v.startsWith(stem)));};
 const preferred=['topic-3-4','topic-3-5','topic-6-2','topic-6-4','topic-4-5','topic-5-1','model:golgi','topic-1-5','topic-8-7'];
 return entries.filter(e=>(category==='all'||e.category===category)&&(unit==='all'||e.units.includes(Number(unit)))&&(e.id===primary||words.every(w=>matches(e,w)))&&(!primary||e.id===primary||e.text.includes(q)))
  .map(e=>({e,score:!q?Math.max(0,100-preferred.indexOf(e.id))*Number(preferred.includes(e.id)):(e.id===primary?300:0)+(e.topic===q?250:0)+(e.titleText===q?200:0)+(e.titleText.startsWith(q)?80:0)+words.filter(w=>e.titleText.includes(w)).length*20+(e.topic?5:0)}))
  .sort((a,b)=>b.score-a.score||a.e.title.localeCompare(b.e.title)).map(x=>x.e);
}
export function modelLibraryHref({query='',category='all',unit='all',render=null}={}){
 const p=new URLSearchParams();if(render)p.set('render',render);if(query)p.set('q',query);if(category!=='all')p.set('type',category);if(unit!=='all')p.set('unit',unit);
 return `#models${p.size?'&'+p:''}`;
}
export const validModelEntry=e=>e.definition?.id&&(!e.process||!!processes[e.process]);
