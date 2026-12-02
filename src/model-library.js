import {BiologyScene} from './scene.js';
import {createModelCatalog,findModels,modelLibraryHref} from './model-library-index.js';
import {processes,phaseStarts} from './processes.js';
import {esc} from './node-detail.js';
import {featureNotes} from './field-notes.js';
import './model-library.css';

const labels={animations:'3D animation',structures:'3D structure',molecules:'3D molecule'};
export function createModelLibrary({molecules,ontology,protein,canAutoplay,onRoute}){
 const entries=createModelCatalog(molecules,ontology),page=document.createElement('main');page.id='model-library';page.hidden=true;
 page.innerHTML=`<section id="model-catalog" aria-labelledby="model-library-title"><div class="model-library-intro"><a href="#home">← Home</a><h1 id="model-library-title">Model Search</h1><label class="model-query"><span class="sr-only">Search biology models</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg><input id="model-query" type="search" placeholder="Try photosynthesis, Golgi, or natural selection" autocomplete="off" spellcheck="false"></label><div class="model-library-filters"><label>Show<select id="model-kind"><option value="all">All models</option><option value="animations">Animations</option><option value="structures">Structures</option><option value="molecules">Molecules</option></select></label><label>Unit<select id="model-unit"><option value="all">All units</option>${Object.entries(ontology.unit_names).map(([id,name])=>`<option value="${esc(id)}">${esc(id)} · ${esc(name)}</option>`).join('')}</select></label></div><p id="model-result-count" role="status"></p></div><div id="model-results"></div><button id="model-more" hidden>Show more models ↓</button></section>
 <section id="model-player" hidden aria-labelledby="model-player-title"><header class="model-player-heading"><a id="model-results-back">← Model Search</a><h1 id="model-player-title" tabindex="-1"></h1><div class="model-player-tools"><button id="model-labels" aria-pressed="false">Labels</button><button id="model-reset">Reset view</button><a id="model-lesson" hidden>Lesson ↗</a></div></header><div id="model-player-scene" class="scene"></div><p id="model-picked" role="status" hidden></p><div class="model-playback"><div class="model-playback-controls"><button id="model-play" aria-label="Play animation">Play</button><label class="sr-only" for="model-time">Animation progress</label><input id="model-time" type="range" min="0" max="1" value="0" step=".001"><output id="model-clock"></output><button id="model-replay">Replay</button></div><div class="model-player-options"><label id="model-stage-label">Stage<select id="model-stage"></select></label><label id="model-condition-label">Compare<select id="model-condition"></select></label></div><p id="model-caption"></p><details id="model-about"><summary>About this model</summary><p id="model-description"></p><p id="model-qualification"></p><a id="model-source" target="_blank" rel="noopener">Source ↗</a></details></div></section>`;
 document.querySelector('#app').append(page);
 const $=s=>page.querySelector(s);let params={},active=null,scene=null,shown=24,visible=false,lastEntry=null,lastKey='',catalogScroll=0;
 function route(extra={},replace=false){onRoute({...params,...extra},{replace});}
 function renderCatalog(){
  const matches=findModels(entries,params.query,params);$('#model-result-count').textContent=`${matches.length} model${matches.length===1?'':'s'}`;
  $('#model-results').innerHTML=matches.slice(0,shown).map(e=>`<a class="model-result" data-model-entry="${esc(e.id)}" href="${esc(modelLibraryHref({...params,render:e.id}))}"><span class="model-result-type">${labels[e.category]}${e.topic?` · ${e.topic}`:''}</span><h2>${esc(e.title)}</h2><p>${esc(e.description)}</p><span class="model-result-open">${e.process?'Play model':'Explore in 3D'} <span aria-hidden="true">↗</span></span></a>`).join('')||'<div class="model-empty"><h2>No matching model yet</h2><p>Try a broader concept or clear the filters. Search covers the models currently in Biology Zoomout.</p><button id="model-clear">Clear search</button></div>';
  $('#model-more').hidden=matches.length<=shown;
 }
 function onFrame(s,playing){
  if(!active||!s)return;
  $('#model-time').value=s.t;$('#model-time').setAttribute('aria-valuetext',s.time);$('#model-clock').textContent=s.time;
  $('#model-play').textContent=playing?'Pause':'Play';$('#model-play').setAttribute('aria-label',playing?'Pause animation':'Play animation');
  $('#model-caption').textContent=s.caption;$('#model-stage').value=String(s.phase);
 }
 function zoom(delta){if(!scene?.renderer)return;scene.viewZoom=Math.max(.55,Math.min(1.7,(scene.viewZoom||1)+delta*.3));scene.fitCamera();}
 function startPlayer(entry){
  active=entry;lastEntry=entry.id;$('#model-catalog').hidden=true;$('#model-player').hidden=false;
  $('#model-results-back').href=modelLibraryHref(params);$('#model-player-title').textContent=entry.title;
  $('#model-description').textContent=entry.description;$('#model-qualification').textContent=entry.note||'';$('#model-source').hidden=!entry.source;$('#model-source').href=entry.source||'#';
  $('#model-lesson').hidden=!entry.lesson;$('#model-lesson').href=entry.lesson?`#lesson=${entry.lesson}&part=${entry.lessonPart||'observe'}`:'#';
  $('#model-picked').hidden=true;$('#model-about').open=false;
  const config=entry.process&&processes[entry.process];
  $('#model-stage-label').hidden=!config;$('#model-stage').innerHTML=config?(entry.stageTitles?.length?entry.stageTitles:config.steps).map((text,i)=>`<option value="${i}">${esc(text)}</option>`).join(''):'';
  $('#model-condition-label').hidden=!entry.options;$('#model-condition').innerHTML=(entry.options||[]).map(o=>`<option value="${esc(o.id)}">${esc(o.label)}</option>`).join('');
  if(entry.condition)$('#model-condition').value=entry.condition;
  $('#model-time').hidden=!config;$('#model-clock').hidden=!config;$('#model-replay').hidden=!config;$('#model-play').hidden=false;
  if(!scene){scene=new BiologyScene($('#model-player-scene'),{
   onProcess:onFrame,onPosition(){},onZoom:zoom,
   onSelect(selection){
    const entry=entries.find(e=>e.id===`model:${selection.inspect}`);
    if(entry){route({render:entry.id});return;}
    const feature=featureNotes[selection.feature];
    const text=feature?`${feature.name}: ${feature.work}`:selection.atom?`${selection.element||selection.atom.element} · atom ${selection.atom.id}${selection.atom.part?` · ${selection.atom.part.replace('glycerol','glycerol backbone').replace('ester','ester linkage').replace('chain-','fatty-acid chain ')}`:''}`:selection.node?ontology.nodes.find(n=>n.id===selection.node)?.label:selection.label;
    if(text){$('#model-picked').textContent=text;$('#model-picked').hidden=false;}
   },
   onError(){ $('#model-player-scene').innerHTML='<p class="model-webgl-error">3D rendering is unavailable in this browser. The model explanation and source are still available below.</p>'; },
  });$('#model-player-scene').addEventListener('wheel',e=>{e.preventDefault();zoom(Math.sign(e.deltaY)*.18);},{passive:false});}
  const def={...entry.definition,protein};scene.active=true;scene.viewZoom=1;scene.setProcess(null);scene.setDefinitions([def]);scene.seek(0,true);scene.resetView();scene.setLabels(false);$('#model-labels').setAttribute('aria-pressed','false');
  scene.setPaused(!!config||scene.reducedMotion);scene.setProcess(entry.process);
  if(entry.condition)scene.setExperiment({condition:entry.condition});
  if(config)scene.playProcess(canAutoplay()&&!scene.reducedMotion);
  else{$('#model-play').textContent=scene.paused?'Rotate':'Pause rotation';$('#model-play').setAttribute('aria-label',scene.paused?'Rotate model':'Pause rotation');$('#model-caption').textContent='Drag to rotate · scroll or pinch to zoom';}
  if(!scene.renderer)$('#model-play').hidden=true;
  page.scrollTop=0;scene.resize();$('#model-player-title').focus({preventScroll:true});
 }
 function show(next={}){
  visible=true;page.hidden=false;
  params={query:String(next.q||next.query||'').slice(0,200),category:['animations','structures','molecules'].includes(next.type||next.category)?next.type||next.category:'all',unit:/^[1-8]$/.test(String(next.unit))?String(next.unit):'all'};
  const entry=entries.find(e=>e.id===next.render);
  if(entry){startPlayer(entry);return;}
  active=null;if(scene){scene.playProcess(false);scene.active=false;scene.clearHover();}
  $('#model-player').hidden=true;$('#model-catalog').hidden=false;$('#model-query').value=params.query;$('#model-kind').value=params.category;$('#model-unit').value=params.unit;
  const key=JSON.stringify(params);if(key!==lastKey){shown=24;catalogScroll=0;}lastKey=key;renderCatalog();page.scrollTop=catalogScroll;
  if(next.render)$('#model-result-count').textContent='That model is unavailable. Search the library below.';
  const previous=[...$('#model-results').querySelectorAll('a')].find(a=>a.dataset.modelEntry===lastEntry);
  (previous||$('#model-query')).focus({preventScroll:true});
 }
 function filter(){params={query:$('#model-query').value.slice(0,200),category:$('#model-kind').value,unit:$('#model-unit').value};shown=24;catalogScroll=0;lastKey=JSON.stringify(params);renderCatalog();route({render:null},true);}
 $('#model-query').oninput=filter;$('#model-kind').onchange=filter;$('#model-unit').onchange=filter;
 $('#model-more').onclick=()=>{shown+=24;renderCatalog();};
 $('#model-results').onclick=e=>{if(e.target.closest('a'))catalogScroll=page.scrollTop;if(e.target.closest('#model-clear')){params={};route({query:'',category:'all',unit:'all',render:null});}};
 $('#model-query').onkeydown=e=>{if(e.key==='Enter'){$('#model-results a')?.click();}if(e.key==='ArrowDown'){e.preventDefault();$('#model-results a')?.focus();}};
 $('#model-play').onclick=()=>{if(active?.process)scene.playProcess(!scene.processPlaying);else if(scene){scene.setPaused(!scene.paused);$('#model-play').textContent=scene.paused?'Rotate':'Pause rotation';$('#model-play').setAttribute('aria-label',scene.paused?'Rotate model':'Pause rotation');}};
 $('#model-time').oninput=e=>{const progress=Number(e.target.value);scene.playProcess(false);scene.seekProcess(progress);};
 $('#model-stage').onchange=e=>{const progress=phaseStarts[active.process][Number(e.target.value)]||0;scene.playProcess(false);scene.seekProcess(progress);};
 $('#model-condition').onchange=e=>{scene.setExperiment({condition:e.target.value});scene.playProcess(canAutoplay()&&!scene.reducedMotion);};
 $('#model-replay').onclick=()=>{scene.seekProcess(0);scene.playProcess(canAutoplay()&&!scene.reducedMotion);};
 $('#model-reset').onclick=()=>{scene.viewZoom=1;scene.resetView();};
 $('#model-labels').onclick=()=>{scene.setLabels(!scene.labelsVisible);$('#model-labels').setAttribute('aria-pressed',String(scene.labelsVisible));};
 document.addEventListener('keydown',e=>{if(!visible||!active||document.querySelector('dialog[open]')||e.target.closest('input,select,textarea,button,a,summary'))return;if(e.code==='Space'){e.preventDefault();$('#model-play').click();}if(e.key==='Escape'){e.preventDefault();route({render:null});}});
 return {show,hide(){visible=false;page.hidden=true;if(scene){scene.active=false;scene.playProcess(false);scene.clearHover();}},entries};
}
