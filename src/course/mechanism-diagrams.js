import {esc} from '../node-detail.js';
import {transportPositions} from './visual-state.js';
import {flowCards,diagramText} from './diagram-layout.js';
const green='#547c65',gold='#c3a06b',red='#b95c43',blue='#6f98a4';
const t=(x,y,value,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${esc(value)}</text>`;
const line=(a,b,color=green,dash=false)=>`<path d="M${a.join(' ')}L${b.join(' ')}" stroke="${color}" stroke-width="2.5" ${dash?'stroke-dasharray="5 4"':''} fill="none"/>`;
const dot=(x,y,r=8,color=green)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const box=(x,y,w,h,color='#e7ece1')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${color}" stroke="#a3b39d"/>`;
const svg=(kind,title,body,compact)=>`<svg class="lesson-diagram concept-diagram" data-diagram="${kind}" data-visual-type="mechanism" viewBox="0 0 ${compact?'320 390':'590 255'}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${body}</svg>`;
export const mechanismKinds=new Set(['water','elements','polymer','carbohydrate','lipid','nucleic','dna-structure','folding','organelles','cell-size','membrane-fluidity','permeability','active-transport','channel','osmosis','vesicles','compartments','endosymbiosis','coupling','photosynthesis','respiration','communication','reception','cascade','recombination','gene-regulation','specialization','origin','response','community','biodiversity','disturbance','replication']);
export function mechanismDiagram(kind,s){
 if(!mechanismKinds.has(kind))return null;
 const compact=typeof matchMedia==='function'&&matchMedia('(max-width: 639px)').matches;
 let hasFlow=false;
 const flow=(items,relations)=>{hasFlow=true;return flowCards(items,relations,compact);};
 const note=value=>diagramText(value,hasFlow&&compact?{x:14,y:328,width:292,height:57}:{x:20,y:205,width:550,height:40});
 let title='',body='';
 if(kind==='water'){
  title='Water polarity and intermolecular hydrogen bonds';
  for(const [x,y] of [[135,100],[300,100],[465,100]])body+=line([x,y],[x-33,y-26],red)+line([x,y],[x+33,y-26],red)+dot(x,y,22,'#d99584')+dot(x-33,y-26,13,'#e2decd')+dot(x+33,y-26,13,'#e2decd')+t(x,y+5,'O')+t(x-33,y-47,'δ+')+t(x+33,y-47,'δ+')+t(x,y+48,'δ−');
  body+=line([174,79],[276,99],blue,true)+line([339,79],[441,99],blue,true)+note('Solid: O–H covalent bond · dashed: attraction between molecules');
 }else if(kind==='elements'){
  title='Nitrogen supply limits protein assembly';body=flow([['Carbon supply','Capacity: 100'],['Nitrogen supply',`Capacity: ${s.limit}`],['Assembled protein',`${s.value} model units`]],['+','→'])+note('Every new protein requires nitrogen as well as carbon.');
 }else if(kind==='polymer'||kind==='carbohydrate'){
  title=kind==='polymer'?'Hydrolysis changes links while conserving six residues':'Linkage specificity controls carbohydrate hydrolysis';
  for(let i=0;i<6;i++){const cut=kind==='polymer'?[1,3].slice(0,s.broken):Array.from({length:s.broken},(_,j)=>j);if(i<5&&!cut.includes(i))body+=line([75+i*88,104],[75+(i+1)*88,104],gold);body+=dot(75+i*88,104,20,i%2?gold:green)+t(75+i*88,109,i+1);if(cut.includes(i))body+=t(119+i*88,84,'×');}
  body+=t(295,35,kind==='polymer'?`${s.water} H₂O consumed · ${s.value} fragments`:s.condition==='beta'?'β linkage: incompatible with this enzyme':'α linkage: recognized by this enzyme')+note('Six original residues remain; only their connections change.');
 }else if(kind==='lipid'){
  title='Triglyceride composition: glycerol, ester linkages and three fatty-acid chains';
  body+=t(295,24,'Both: glycerol + 3 ester linkages + 3 fatty-acid chains');
  for(let i=0;i<2;i++){const x=25+i*295;body+=box(x,43,245,125)+t(x+122,67,i?'Triolein':'Tristearin')+t(x+122,94,i?'C₅₇H₁₀₄O₆':'C₅₇H₁₁₀O₆')+t(x+122,125,i?'3 × 18:1 cis-Δ9 chains':'3 × 18:0 chains')+t(x+122,151,i?'3 cis C=C bonds':'No C=C bonds');}
  body+=note('Each C=C replaces two C–H bonds: triolein has six fewer H atoms.');
 }else if(kind==='nucleic'||kind==='dna-structure'){
  title='Antiparallel complementary base pairing';const top=kind==='nucleic'?'AGTCAT':s.gc?'GCGCGC':'ATATGC',bottom=kind==='nucleic'?s.sequence:s.gc?'CGCGCG':'TATACG';
  body+=t(34,70,'3′')+t(555,70,'5′')+t(34,150,'5′')+t(555,150,'3′');
  for(let i=0;i<6;i++){const x=90+i*80;body+=box(x-24,48,48,35)+box(x-24,126,48,35)+t(x,72,top[i])+t(x,150,bottom[i]);const count=top[i]==='G'||top[i]==='C'?3:2;for(let j=0;j<count;j++)body+=line([x-7+j*7,89],[x-7+j*7,119],gold,true);}
  body+=note(kind==='nucleic'?'A pairs with T in DNA, or U in RNA; G pairs with C.':'A–T: 2 hydrogen bonds · G–C: 3 hydrogen bonds');
 }else if(kind==='folding'){
  title='Protein conformation changes without cutting the peptide backbone';
  const points=Array.from({length:18},(_,i)=>{const a=i*.9;return [295+(Math.cos(a)*95)*s.fold+(i-8.5)*27*(1-s.fold),100+Math.sin(a)*52*s.fold];});
  for(let i=0;i<18;i++){if(i)body+=line(points[i-1],points[i]);body+=dot(...points[i],6,i%3?green:gold);}
  body+=t(295,25,s.condition==='denature'?'Stabilizing interactions disrupted':'Folded conformation')+note('18 residues · 17 backbone links · same amino-acid sequence');
 }else if(kind==='organelles'){
  title='Secretory cargo follows ER to Golgi to the cell surface';
  const stage=s.blocked?0:s.t<.43?0:s.t<.65?1:2;
  body=flow([['Rough ER',s.blocked?'12 packets retained':stage===0?'Cargo synthesized':'Exported cargo'],['Golgi',stage===1?'Processing cargo':'Sorting compartment'],['Outside the cell',`${s.value} / 12 released`]],s.blocked?['×','→']:['→','→']);
  body+=note(s.blocked?'An ER export block prevents downstream delivery.':'Luminal cargo is released when a carrier fuses with the surface.');
 }else if(kind==='cell-size'){
  title='Cell surface area and volume scale differently';
  body+=`<circle cx="145" cy="104" r="${22+s.radius*12}" fill="#e0e8dc" stroke="${green}" stroke-width="3"/>`+line([145,104],[145+22+s.radius*12,104])+t(145,31,`r = ${s.radius.toFixed(1)} μm`)+t(345,78,`Area = 4πr² = ${s.area.toFixed(1)} μm²`)+t(345,111,`Volume = 4πr³/3 = ${s.volume.toFixed(1)} μm³`)+t(345,148,`Area / volume = ${s.value.toFixed(2)} μm⁻¹`)+note('Doubling radius gives 4× area, 8× volume, and half the ratio.');
 }else if(kind==='membrane-fluidity'){
  title='Phospholipid tail geometry and packing at fixed temperature';
  for(let i=0;i<9;i++)for(const sign of [-1,1]){const x=80+i*53,y=105+sign*52;body+=dot(x,y,10,green);for(const dx of [-5,5])body+=line([x+dx,y-sign*10],[x+dx,y-sign*30],gold)+line([x+dx,y-sign*30],[x+dx+(s.bent&&i%2?17:0),y-sign*47],gold);}
  body+=t(295,25,s.bent?'Cis-unsaturated tails interrupt close alignment':'Straighter saturated tails align more closely')+note('Polar heads face water on both sides; tails occupy the interior.');
 }else if(['permeability','active-transport','channel','compartments'].includes(kind)){
  title={permeability:'Solute crossing depends on compatibility with the lipid core','active-transport':'ATP-dependent uphill transport',channel:'A selective channel connects two compartments',compartments:'A boundary maintains a concentration difference'}[kind];
  body+=box(38,100,514,19,'#ddcda7');
  if(kind==='channel'||kind==='active-transport')body+=box(278,91,34,38,s.blocked?'#cc9b8d':'#a6bbcf');
  for(const p of transportPositions(kind,s))body+=dot(295+p[0]*90,110-p[1]*30,4,blue);
  body+=t(295,26,kind==='active-transport'?(s.blocked?'No ATP: pump stopped':'ATP → ADP + Pᵢ powers uphill transfer'):kind==='channel'?(s.blocked?'Channel closed':`${24-s.value} outside / ${s.value} inside`):kind==='permeability'?(s.blocked?'Hydrated ion remains outside':'Small nonpolar solute enters the lipid core'):`${s.value.toFixed(0)}% of the initial difference retained`)+note('Particles are conserved across the two compartments.');
 }else if(kind==='osmosis'){
  title=s.regulation?'Contractile-vacuole osmoregulation balances water entry and discharge':'Tonicity changes water balance in animal and plant cells';
  body=s.regulation?flow([['Freshwater','Net osmotic entry'],['Contractile vacuole',s.blocked?'Collection blocked':s.poreOpen?'Pore open: discharge':s.t===1?'Cycle complete':'Collecting water'],['Cell volume',`${s.value.toFixed(2)} × initial`]],s.blocked?['→','×']:['→','→'])+note(s.blocked?'Water still enters; blocked collection prevents discharge.':'ATP supports ion transport; water follows osmotically.'):flow([['Surroundings',s.tonicity],['Net water movement',s.net==='balanced'?'Balanced exchange':s.net],['Cell response',s.status]])+note(s.plant?'Wall dimensions stay fixed. Turgor can balance osmotic entry.':'Water crosses both ways; nonpenetrating solute remains on its side.');
 }else if(kind==='vesicles'){
  title='Bulk cargo changes compartments through membrane enclosure or fusion';body=flow([['Outside',`${s.value} cargo packets`],['Membrane',s.inward?'Enclosure':'Fusion'],['Inside',`${6-s.value} cargo packets`]],s.inward?['→','→']:['←','←'])+note('Cargo remains within a vesicle lumen until membrane continuity changes.');
 }else if(kind==='endosymbiosis'){
  title='Evidence for bacterial ancestry of organelles';body=flow([['Gene sequences',s.supported?'Bacterial relationship':'Not supplied'],['Translation machinery',s.supported?'Bacterial-like features':'Not supplied'],['Ancestry inference',s.supported?'Independent support':'Shape alone is weak']],['+','→'])+note('Evidence supports an inference; this is not a historical-event animation.');
 }else if(kind==='coupling'){
  title='Energetic coupling combines favorable and unfavorable reactions';body=flow([['Energy-requiring step','ΔG = +12 kJ/mol'],['Energy-releasing step','ΔG = −30 kJ/mol'],['Coupled total',s.blocked?'Coupling broken':'ΔG = −18 kJ/mol']],['+','→'])+note(s.blocked?'The unfavorable step cannot use the separate energy release.':'A physical coupling mechanism makes the combined pathway favorable.');
 }else if(kind==='photosynthesis'){
  title='Chloroplast light reactions supply carriers for stromal carbon fixation';body=flow([['Thylakoid membrane',s.light?'Light + H₂O → O₂':'No light input'],['ATP + NADPH',s.light?'Supplied by light reactions':'No new carrier supply'],['Stroma: CO₂ fixation',s.carbon?(s.light?'Organic carbon produced':'No supplied energy'):'No CO₂ input']])+note('CO₂ supplies carbon; ATP and NADPH supply energy and reducing power.');
 }else if(kind==='respiration'){
  title='Respiration links cytosolic glycolysis, electron carriers and mitochondrial ATP production';body=flow([['Cytosol','Glycolysis'],[s.oxygen?'Mitochondrion':'NAD⁺ regeneration',s.oxygen?'O₂ accepts electrons':s.recycled?'Fermentation operates':'Recycling blocked'],['ATP output',s.oxygen?'Oxidative + glycolytic':s.recycled?'Glycolytic only':'Glycolysis limited']])+note('The mitochondrial proton gradient powers ATP synthase.');
 }else if(['communication','reception','cascade'].includes(kind)){
  title='Signal delivery, receptor activation and downstream response';const count=kind==='cascade'?s.value:Math.round(s.value/5);
  body=flow([['Receptor',s.constitutive?'Active without ligand':kind==='communication'&&s.blocked?'Signal cannot reach it':kind==='reception'&&s.blocked?'Cannot transmit signal':'Receives ligand'],['Intracellular relays',s.bypass?'Blocked; bypass applied':s.blocked?'Signal interrupted':'Transmit activation'],['Response targets',`${count} / 20 active`]],s.bypass?['×','↗']:s.blocked?['×','×']:['→','→'])+note('Ligand binding does not require the ligand to enter the cytosol.');
 }else if(kind==='recombination'){
  title='Crossing over exchanges DNA between nonsister chromatids';const types=s.recombined?['AB','Ab','aB','ab']:['AB','AB','ab','ab'];
  types.forEach((v,i)=>{const y=47+i*33;body+=line([155,y],[295,y],v[0]==='A'?green:gold)+line([295,y],[435,y],v[1]==='B'?green:gold)+t(120,y+5,v[0])+t(470,y+5,v[1]);});body+=note(`${s.recombined?2:0} recombinant chromatids out of four`);
 }else if(kind==='gene-regulation'){
  title='A repressor controls access to a regulatory site';body=flow([['Operator',s.blocked?'Repressor bound':s.condition==='operator'?'Cannot bind repressor':'Repressor released'],['RNA polymerase',s.blocked?'Access blocked':'Transcription permitted'],['RNA products',s.value]],s.blocked?['×','×']:['→','→'])+note('The DNA template remains; regulation changes its use.');
 }else if(kind==='specialization'){
  title='Identical DNA can produce different expression patterns';body=flow([['Same DNA','Genes X and Y'],['Regulatory state',s.condition==='state-y'?'Favor gene Y':'Favor gene X'],['Output mixture',`X ${s.distribution[0]*100}% / Y ${s.distribution[1]*100}%`]])+note('Different gene expression does not require different genomes.');
 }else if(kind==='origin'){
  title='A hypothetical protocell compares catalytic and uncatalyzed assembly';body=flow([['Compartment','Activated precursors'],['Catalytic component',s.catalyst?'RNA-like catalyst':'No catalyst'],['Assembly products',s.value.toFixed(1)]])+note('A mechanism hypothesis, not a reconstruction of the origin of life.');
 }else if(kind==='response'){
  title='Directional light leads to differential shoot growth';body+=line([295,157],[295+s.value*1.7,59],green)+dot(295+s.value*1.7,59,14,gold)+line([270,157],[320,157],gold)+t(295,26,s.condition==='uniform'?'Uniform illumination':'Light arrives from the right')+t(450,111,`${s.value.toFixed(0)}° shoot bend`)+note('Roots stay fixed; growth changes shoot orientation.');
 }else if(kind==='community'){
  title='Predators indirectly affect plants through herbivores';body=flow([['Predators',s.predator],['Herbivores',s.herbivore.toFixed(0)],['Plant biomass',`${s.plant.toFixed(0)}%`]],['−','−'])+note('Each minus sign indicates a negative effect on the next level.');
 }else if(kind==='biodiversity'){
  title='Different response traits contribute to ecosystem function';
  s.contributors.forEach((v,i)=>{const x=120+i*175;body+=box(x-42,150-v*85,84,v*85,'#b6c9ab')+t(x,167,`Type ${i+1}`)+t(x,50,`${Math.round(v*100)}%`);});body+=note(`Mean function retained: ${s.value.toFixed(0)}% · same initial function`);
 }else if(kind==='disturbance'){
  title='Nutrient enrichment links algal production, decomposition and oxygen demand';body=flow([['Algal production',`Index ${s.algae.toFixed(0)}`],['Decomposition',`Index ${s.decomposition.toFixed(0)}`],['Dissolved oxygen',`Index ${s.value.toFixed(0)}`]],['→','−'])+note('The later oxygen decline follows decomposer respiration.');
 }else if(kind==='replication'){
  title='Leading and lagging strand synthesis at a replication fork';body=flow([['Templates opened',`${Math.floor(s.unwound)} / 28 positions`],['New DNA',`Leading ${s.leading} / lagging ${s.lagging.length}`],['Fragment joins',s.sealed?'Nicks sealed':s.lagging.length?`${s.nicks} unsealed nicks`:'No fragments yet']])+note('New DNA is made 5′ → 3′; lagging fragments need repeated starts.');
 }
 return svg(kind,title,body,hasFlow&&compact);
}
