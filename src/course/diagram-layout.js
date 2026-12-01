import {esc} from '../node-detail.js';
const cache=new Map();
let context;
// Measure the same font used by SVG labels. The fallback supports Node audits.
function width(text,size){
 if(typeof document!=='undefined'){context??=document.createElement('canvas').getContext('2d');context.font=`${size}px Arial`;return context.measureText(text).width;}
 return [...text].reduce((n,c)=>n+(/[ilI.,:;'′]/.test(c)?.3:/[MW@]/.test(c)?.9:.6)*size,0);
}
export function wrapDiagramText(value,maxWidth,size=15){
 const text=String(value),key=`${text}:${maxWidth}:${size}`;if(cache.has(key))return cache.get(key);
 const lines=[];let line='';
 for(const word of text.split(/\s+/)){
  if(line&&width(`${line} ${word}`,size)>maxWidth){lines.push(line);line='';}
  // Also accommodate an unusually long scientific token without truncating it.
  for(const c of (line?' ':'')+word){if(width(line+c,size)>maxWidth&&line){lines.push(line);line='';}line+=c;}
 }
 if(line)lines.push(line);cache.set(key,lines);return lines;
}
export function diagramText(value,{x,y,width:w,height:h,size=15,lineHeight=19,center=true}){
 const lines=wrapDiagramText(value,w-2,size),needed=lines.length*lineHeight;
 if(needed>h)throw new Error(`Diagram label needs ${needed}px, only ${h}px available: ${value}`);
 const baseline=y+(h-needed)/2+size,tx=center?x+w/2:x;
 return `<text class="diagram-box-text" style="font:${size}px Arial,sans-serif" text-anchor="${center?'middle':'start'}" data-text-bounds="${x},${y},${w},${h}">${lines.map((line,i)=>`<tspan x="${tx}" y="${baseline+i*lineHeight}">${esc(line)}</tspan>`).join('')}</text>`;
}
export function flowCards(items,relations=['→','→'],compact=false){
 return `<g class="diagram-flow" data-compact="${compact}">${items.map(([title,value],i)=>{
  if(compact){const y=8+i*108;return `<g class="diagram-card"><rect x="10" y="${y}" width="300" height="86" rx="10" fill="#e7ece1" stroke="#a3b39d"/>`+diagramText(title,{x:22,y:y+8,width:276,height:24})+diagramText(value,{x:22,y:y+38,width:276,height:40})+`</g>`+(i<2?`<text x="160" y="${y+103}" text-anchor="middle">${esc({'→':'↓','←':'↑','↗':'↓'}[relations[i]]||relations[i])}</text>`:'');}
  const x=20+i*190;
  return `<g class="diagram-card"><rect x="${x}" y="44" width="170" height="136" rx="10" fill="#e7ece1" stroke="#a3b39d"/>`+
   diagramText(title,{x:x+12,y:55,width:146,height:40})+
   diagramText(value,{x:x+12,y:106,width:146,height:60})+`</g>`+
   (i<2?`<text x="${x+180}" y="117" text-anchor="middle">${esc(relations[i])}</text>`:'');
 }).join('')}</g>`;
}
