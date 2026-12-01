// Chemically explicit connectivity with an authored, expanded teaching layout.
// These positions are not measured or energy-minimized conformers.
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const mul=(a,n)=>a.map(v=>v*n);
const norm=a=>mul(a,1/(Math.hypot(...a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function triglyceride(unsaturated=false){
 const atoms=[],bonds=[],chains=[],esters=[],cisBonds=[];
 const atom=(element,p,part)=>{const a={id:atoms.length+1,element,x:p[0],y:p[1],z:p[2],part};atoms.push(a);return a;};
 const bond=(a,b,order=1)=>bonds.push({a:a.id,b:b.id,order});
 const p=a=>[a.x,a.y,a.z];
 const glycerol=[atom('C',[-.65,1.26,0],'glycerol'),atom('C',[0,0,.2],'glycerol'),atom('C',[-.65,-1.26,0],'glycerol')];
 bond(glycerol[0],glycerol[1]);bond(glycerol[1],glycerol[2]);
 for(let k=0;k<3;k++){
  const lane=1-k,z=lane*.35;
  const o=atom('O',[1.1,lane*1.9,z],'ester'),c=atom('C',[2.35,lane*2.6,z],'ester'),oxo=atom('O',[2.8,lane*2.6+1.12,z],'ester');
  bond(glycerol[k],o);bond(o,c);bond(c,oxo,2);esters.push([glycerol[k].id,o.id,c.id,oxo.id]);
  const chain=[c];
  for(let j=1;j<18;j++){
   const angle=(unsaturated&&j>=10?(j%2?-30:-90):(j%2?-30:30))*Math.PI/180;
   const double=unsaturated&&j===9,length=double?1.34:1.52;
   const next=atom('C',add(p(chain.at(-1)),[length*Math.cos(angle),length*Math.sin(angle),0]),`chain-${k+1}`);
   bond(chain.at(-1),next,double?2:1);if(double)cisBonds.push([chain.at(-1).id,next.id]);chain.push(next);
  }
  chains.push(chain.map(a=>a.id));
 }
 // Complete every valence explicitly, including all hydrogens. Tetrahedral
 // hydrogen directions use the local heavy-atom frame; alkene H stays planar.
 const heavy=[...atoms];
 for(const a of heavy){
  const connected=bonds.filter(b=>b.a===a.id||b.b===a.id),valence=connected.reduce((n,b)=>n+b.order,0),count=(a.element==='C'?4:2)-valence;
  if(!count)continue;
  const neighbors=connected.map(b=>heavy.find(n=>n.id===(b.a===a.id?b.b:b.a))),vectors=neighbors.map(n=>norm(p(n).map((v,i)=>v-p(a)[i])));
  let outward=norm(mul(vectors.reduce((v,w)=>add(v,w),[0,0,0]),-1));
  const axis=norm(cross(vectors[0],[0,0,1])),perp=norm(cross(vectors[0],axis));
  for(let h=0;h<count;h++){
   let direction=outward;
   if(count===2){const normal=norm(cross(vectors[0],vectors[1]));direction=norm(add(mul(outward,.58),mul(normal,(h?1:-1)*.82)));}
   if(count===3){const angle=h*2*Math.PI/3;direction=norm(add(mul(vectors[0],-1/3),add(mul(axis,.943*Math.cos(angle)),mul(perp,.943*Math.sin(angle)))));}
   const hydrogen=atom('H',add(p(a),mul(direction,1.09)),a.part);bond(a,hydrogen);
  }
 }
 // Orient the bent example across the viewport so all three chains remain
 // legible beside the saturated example. This rigid rotation changes no bonds.
 if(unsaturated)for(const a of atoms){const x=a.x,y=a.y;a.x=x*Math.cos(Math.PI/6)-y*.5;a.y=x*.5+y*Math.cos(Math.PI/6);}
 const id=unsaturated?'triolein':'tristearin',cid=unsaturated?5497163:11146;
 return {id,name:unsaturated?'Triolein · oil example':'Tristearin · saturated fat example',family:'lipids',formula:unsaturated?'C57H104O6':'C57H110O6',atoms,bonds,cid,
  description:`A triglyceride containing glycerol and three ${unsaturated?'oleate (18:1 cis-Δ9)':'stearate (18:0)'} chains, connected by three ester linkages. Natural fats and oils are mixtures; this is one defined molecular example.`,
  source:{label:`PubChem CID ${cid} · molecular identity`,url:`https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`},
  coordinateNote:'Authored 3D teaching geometry with explicit atoms, bond orders and cis connectivity; not a PubChem 3D conformer, measured structure, or energy-minimized model. Bond lengths and torsions are illustrative. Hydrogen atoms are included.',
  coordinateMethod:'authored teaching layout',glycerol:glycerol.map(a=>a.id),esters,chains,cisBonds};
}
export const fatMolecules=[triglyceride(),triglyceride(true)];
