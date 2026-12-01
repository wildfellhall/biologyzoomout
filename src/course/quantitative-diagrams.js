import {sampleLab,labs} from './labs.js';
import {esc} from '../node-detail.js';
const text=(x,y,v,anchor='start')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${esc(v)}</text>`;
export const graphKinds=new Set(['enzyme','enzyme-environment','feedback','selection','drift','resistance','speciation','pcr','population-growth','logistic']);
const seriesCache=new Map();
function series(kind,condition){
 const key=`${kind}:${condition}`;if(seriesCache.has(key))return seriesCache.get(key);
 const count=kind==='pcr'?8:['selection','drift','resistance','speciation'].includes(kind)?12:40;
 const values=Array.from({length:count+1},(_,i)=>{const t=i/count,s=sampleLab(kind,t,condition);return {x:kind==='pcr'?s.cycles:kind==='population-growth'||kind==='logistic'?s.time:kind==='feedback'?t:i,y:s.value};});
 seriesCache.set(key,values);return values;
}
export function quantitativeDiagram(kind,s){
 if(!graphKinds.has(kind))return null;
 let points,xLabel,yLabel=labs[kind].measure,xMax,currentX=s.generation,domain,detail='';
 if(kind==='enzyme'){
  xMax=20;xLabel='Substrate concentration [S] (model units)';yLabel='Initial rate (model units)';domain=10;currentX=s.substrate;
  points=Array.from({length:81},(_,i)=>({x:i/4,y:10*(i/4)/(2+i/4)}));detail='Same enzyme quantity · Vmax = 10 · Km = 2';
 }else if(kind==='enzyme-environment'){
  xMax=14;xLabel='pH';domain=100;currentX=s.ph;points=Array.from({length:85},(_,i)=>({x:i/6,y:100*Math.exp(-(((i/6-7)/2)**2))}));detail='Illustrative enzyme with optimum pH 7';
 }else{
  xMax=kind==='pcr'?8:kind==='feedback'?1:['population-growth','logistic'].includes(kind)?10:12;
  xLabel=kind==='pcr'?'PCR cycle':kind==='feedback'?'Model time (arbitrary units)':['population-growth','logistic'].includes(kind)?'Time (model units)':'Generation';
  currentX=kind==='pcr'?s.cycles:kind==='feedback'?s.t:['population-growth','logistic'].includes(kind)?s.time:Math.floor(s.t*12);
  points=series(kind,s.condition).filter(p=>p.x<=currentX+1e-8);
  domain=['selection','drift','resistance','speciation'].includes(kind)?1:Math.max(...labs[kind].options.flatMap(o=>series(kind,o.id).map(p=>p.y)));
  detail=kind==='logistic'?`N₀ = 100 · carrying capacity K = ${s.capacity}`:kind==='population-growth'?`N₀ = 100 · per-capita r = ${s.rate}`:kind==='pcr'?'Both primers permit ideal doubling; the missing-primer control does not.':kind==='drift'?`Population ${s.population} · one reproducible sampling trajectory`:kind==='speciation'?'Difference between allele frequencies · not a species threshold':kind==='feedback'?'Reference = 1 · compare the sign of the response':'Population frequency changes across generations.';
 }
 const x=v=>65+475*v/xMax,y=v=>145-105*v/domain;
 let body=`<path d="M65 36V145H550" stroke="#a3b39d" fill="none"/>`;
 for(const u of [0,.5,1])body+=text(x(u*xMax),166,Number((u*xMax).toFixed(1)),'middle')+text(55,y(u*domain)+5,(u*domain).toFixed(domain<=2?2:0),'end');
 if(kind==='logistic')body+=`<path d="M65 ${y(s.capacity)}H540" stroke="#c3a06b" stroke-dasharray="5 4"/>`;
 if(kind==='feedback')body+=`<path d="M65 ${y(1)}H540" stroke="#c3a06b" stroke-dasharray="5 4"/>`;
 body+=`<path d="${points.map((p,i)=>`${i?'L':'M'}${x(p.x)},${y(p.y)}`).join(' ')}" fill="none" stroke="#547c65" stroke-width="3"/><circle cx="${x(currentX)}" cy="${y(s.value)}" r="5" fill="#b95c43"/>`;
 body+=text(65,23,yLabel)+text(300,190,xLabel,'middle')+text(300,215,detail,'middle');
 return `<svg class="lesson-diagram concept-diagram" data-diagram="${kind}" data-visual-type="graph" viewBox="0 0 590 230" role="img" aria-label="${esc(`${yLabel} versus ${xLabel}`)}"><title>${esc(`${yLabel} versus ${xLabel}`)}</title>${body}</svg>`;
}
