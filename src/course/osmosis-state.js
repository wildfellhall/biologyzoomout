const clamp=x=>Math.max(0,Math.min(1,x));
const ramp=(t,a,b)=>clamp((t-a)/(b-a));
export const osmosisSources={
 tonicity:'https://openstax.org/books/biology-2e/pages/5-2-passive-transport',
 regulation:'https://pubmed.ncbi.nlm.nih.gov/24016530/',
};
export const osmosisOptions=[
 ['normal','Animal cell · hypertonic'],['hypotonic','Animal cell · hypotonic'],['isotonic','Animal cell · isotonic'],
 ['plant-hypotonic','Plant cell · hypotonic'],['plant-isotonic','Plant cell · isotonic'],['plant-hypertonic','Plant cell · hypertonic'],
 ['regulated','Protist · vacuole working'],['pump-blocked','Protist · collection blocked'],
].map(([id,label])=>({id,label}));
export const osmosisStageTitles=['Water gradient','Water movement','Cell response','Water balance'];

// Chosen, dimensionless teaching trajectories; not fitted osmotic kinetics.
// The vacuole model accounts separately for entry, storage and discharge.
export function osmosisState(t,condition='normal'){
 t=clamp(t);const regulation=['regulated','pump-blocked'].includes(condition),plant=condition.startsWith('plant-');
 const phase=Math.min(3,Math.floor(t*4)),progress=ramp(t,.15,.85);
 if(regulation){
  const blocked=condition==='pump-blocked',cycle=t,completed=t===1?1:0;
  const fill=t,release=ramp(t,.75,1);
  const entered=.24*fill,expelled=blocked?0:.24*release;
  const stored=blocked?0:entered-expelled,retained=entered-expelled;
  const captions=blocked?[
   'Freshwater is hypotonic to this protist. Water still enters by osmosis when collection is blocked.',
   'ATP-dependent ion transport normally supports water collection. Here that collection mechanism is disabled; this does not make the plasma membrane impermeable to water.',
   'The contractile vacuole does not fill or discharge in this comparison. Incoming water remains in the cell, so its volume rises.',
   'Without discharge, incoming water accumulates. This model isolates collection failure; it does not simulate all effects of ATP depletion or cell rupture.',
  ]:[
   'Freshwater is hypotonic to the protist. Water enters across its plasma membrane, while nonpenetrating intracellular solutes remain inside.',
   'ATP-dependent ion transport supports osmotic water collection in the contractile-vacuole system. Water follows the osmotic gradient; ATP does not directly pump water molecules.',
   'Collected water enlarges the contractile vacuole near its discharge pore at the cell surface. The outlet opens during the final stage.',
   'The pore opens and excess water leaves. Repeated filling and discharge limit swelling even though osmotic water entry continues. One representative vacuole is shown.',
  ];
  return {regulation,plant:false,tonicity:'hypotonic',blocked,phase,cycle,completed,fill,release,entered,expelled,stored,retained,
   value:1+retained,radius:Math.cbrt(1+retained),vacuoleFill:stored/.18,poreOpen:!blocked&&cycle>=.75&&cycle<1,
   inward:18,outward:6,net:'inward',caption:captions[phase],status:blocked?'Collection blocked · cell swells':t===1?'Cycle complete · volume restored':cycle>=.75?'Discharging excess water':'Collecting excess water',
   metrics:[['Relative cell volume',(1+retained).toFixed(2)],['Net osmotic entry',entered.toFixed(3)],['Water discharged',expelled.toFixed(3)],['Stored in vacuole',stored.toFixed(3)]]};
 }
 const tonicity=condition.includes('isotonic')?'isotonic':condition.includes('hypotonic')?'hypotonic':'hypertonic';
 const direction=tonicity==='hypotonic'?1:tonicity==='hypertonic'?-1:0;
 const value=1+(direction>0?(plant?.12:.55):direction<0?-.45:0)*progress;
 const inward=12+Math.round(6*direction*(1-progress)),outward=24-inward;
 const turgor=plant&&direction>0?progress:0,plasmolysis=plant&&direction<0?progress:0;
 const response=plant?(direction>0?'Turgid · wall resists expansion':direction<0?'Plasmolysis · membrane withdraws':'Flaccid · little turgor'):(direction>0?'Swelling':direction<0?'Shrinking':'Stable volume');
 const captions=[
  `The surroundings are ${tonicity} relative to this ${plant?'plant':'animal'} cell. Gold particles represent nonpenetrating solute on both sides; their counts are illustrative.`,
  direction===0?'Water crosses both ways at equal average rates. Isotonic means no net water movement, not no molecular movement.':`Water crosses both ways, with initial net movement ${direction>0?'into':'out of'} the cell. The selected solute cannot cross the plasma membrane.`,
  plant?(direction>0?'Water enlarges the vacuole. The fixed wall resists further expansion, allowing turgor pressure to develop.':direction<0?'Water loss reduces vacuole and protoplast volume. The membrane pulls away from the rigid wall: plasmolysis.':'With little net water entry, the plant cell remains flaccid rather than developing substantial turgor.'):`The animal cell ${direction>0?'swells':direction<0?'shrinks':'keeps its volume'} as water balance changes. It has no rigid cell wall; lysis is outside this model.`,
  plant&&direction>0?'Turgor pressure can balance the osmotic tendency for water to enter. Water still exchanges in both directions; equal solute concentrations are not required.':'Net movement slows as the driving difference decreases. At the illustrated balance point, water continues to exchange in both directions.',
 ];
 return {regulation,plant,tonicity,phase,value,radius:Math.cbrt(value),turgor,plasmolysis,inward,outward,net:inward===outward?'balanced':inward>outward?'inward':'outward',
  outsideSolute:direction>0?6:direction<0?24:12,caption:captions[phase],status:response,
  metrics:[['Relative cell volume',value.toFixed(2)],['Net water movement',inward===outward?'Balanced':inward>outward?'Inward':'Outward'],...(plant?[['Cell state',response.split(' · ')[0]]]:[])]};
}

export function osmosisTracers(s){
 return Array.from({length:24},(_,i)=>{
  const inward=i<s.inward,u=(s.t*3+i/24)%1,angle=i*2.399963;
  const r=(inward?1.3-.55*u:.75+.55*u)*s.radius;
  return {inward,position:[Math.cos(angle)*3.15*r,Math.sin(angle)*2.3*r,.6],opacity:.2+.8*Math.sin(Math.PI*u)};
 });
}
