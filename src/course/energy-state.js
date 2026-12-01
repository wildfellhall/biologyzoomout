const clamp=x=>Math.max(0,Math.min(1,x));
export function energyLessonState(kind,t,condition='normal'){
 t=clamp(t);const phase=Math.min(3,Math.floor(t*4)),local=clamp(t*4-phase);
 const light=condition!=='dark',carbon=condition!=='no-carbon',oxygen=condition==='normal',recycling=condition!=='no-recycle';
 return {kind,t,phase,local,light,carbon,oxygen,recycling,
  electronFlow:kind==='photosynthesis'?light:oxygen,
  protonPumps:kind==='photosynthesis'?['cytochrome-b6f']:['complex-I','complex-III','complex-IV'],
  protonSource:kind==='photosynthesis'?'stroma':'matrix',protonDestination:kind==='photosynthesis'?'lumen':'intermembrane-space',
  atpSynthaseActive:kind==='photosynthesis'?light:oxygen,
  carbonFixation:kind==='photosynthesis'&&light&&carbon,
  oxidativeCarbon:kind==='respiration'&&oxygen,
  fermentation:kind==='respiration'&&!oxygen&&recycling,
  calvin:!light||!carbon?'blocked':local<.28?'fixation':local<.58?'reduction':local<.78?'export':'regeneration',
 };
}
// Carbon skeleton accounting, per net triose phosphate. These are counts of
// carbon atoms, not complete molecular formulas or measured reaction rates.
export const calvinCarbon={co2:3,rubp:3*5,pga:6*3,g3p:6*3,export:3,regenerated:3*5,atp:9,nadph:6};
