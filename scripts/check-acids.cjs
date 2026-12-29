const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const {join}=require('node:path');
const read=f=>fs.readFileSync(join(__dirname,'../dist/organic',f+'.js'),'utf8');
const code=['reaction-data','carboxylic-acids/catalog','carboxylic-acids/reactions/models','carboxylic-acids/directory'].map(read).join('\n');
const {models,equilibriumEster,industrialRoutes}=vm.runInNewContext(code+';({models:chapters.carboxylicAcids,equilibriumEster,industrialRoutes})');
const valences={
  'C⁺':3,'C⁻':3,'HSO₄':1,'HSO₄⁻':0,'Mes':1,'Et•':0,'Br•':0,'Ag⁺':0,'R':2,'R′':1,'R¹':1,'R²':1,
  C:4,CH:3,'CH₂':2,'CH⁻':2,H:1,Me:1,Et:1,Ar:1,Ph:1,'Me•':0,
  O:2,'¹⁸O':2,'O⁻':1,'O⁺':3,'O•':1,'¹⁸O⁺':3,OH:1,'OH⁻':0,'H₂O':0,'H₂O⁺':1,
  N:3,'NH₂⁺':2,'N⁻':2,'NH₂':1,'R₂N⁻':0,'R₂N':1,Cl:1,Br:1,'Br⁻':0,I:1,'I⁻':0,
  MgBr:1,'MgBr⁺':0,S:4,Li:1,'Li⁺':0,'BH₂':1,'BH₂⁻':2,'AlH₂':1,'AlH₂⁻':2,'AlH₃⁻':1,'AlH₃':0
};
let count=0;
for(const model of models){
  let previous;
  for(const [i,step] of model.steps.entries()){
    const tag=model.slug+' '+(i+1);
    if(previous)assert.strictEqual(previous,step.start,tag);
    previous=step.end;
    assert(step.detail && step.title && step.equation,tag);
    for(const frame of [step.start,step.end]){
      const totals={};
      for(const [key,n] of frame.bonds){
        const pair=key.split(':');
        assert.equal(frame.atoms[pair[0]].opacity,frame.atoms[pair[1]].opacity,tag+' '+key);
        for(const id of pair)totals[id]=(totals[id]||0)+n;
      }
      for(const [id,a] of Object.entries(frame.atoms)){
        assert(a.position.length===3 && a.position.every(Number.isFinite),tag+' '+id);
        if(a.opacity)assert.equal(totals[id]||0,valences[a.label],tag+' '+id+' '+a.label);
      }
    }
    for(const id of step.arrows.flat().flatMap(r=>r.split(/[:=#]/)))assert(step.start.atoms[id].opacity,tag+' '+id);
    for(const [oxygen,hs] of step.end.hydronium) assert.equal(hs.length,step.end.atoms[oxygen].label==='O⁺'?3:1);
    count++;
  }
}
const last=slug=>models.find(m=>m.slug===slug).steps.at(-1).end;
for(const slug of ['lactone','fischer']){
  const frame=last(slug);
  for(const bond of ['c:n','n:t','h:x','q:x'])assert(frame.bonds.has(bond));
  assert(frame.hydronium.has('w'));
}
assert(last('lactone').bonds.has('r:s'));
assert.equal(last('fischer').atoms.n.label,'¹⁸O');
assert(last('ionization').hydronium.has('w'));
assert(last('carbonation').bonds.has('c:r'));
assert(last('protonation').bonds.has('e:h'));
for(let i=1;i<=80;i++){
  const b=i/10,x=equilibriumEster(b);
  assert(x>0 && x<Math.min(1,b));
  assert(Math.abs(x*x/((1-x)*(b-x))-4)<1e-9);
}
console.log('Verified',models.length,'acid models,',count,'stages and ester equilibrium');

// Test atom destinations, including which C–O bond survives esterification.
const routes={
  dehydration:'c#n o:p o:q',anilide:'c:n n:s x:a',nylon:'c:n n:s x:a',
  'li-acid':'r:c c=o c:x x:p','li-ketone':'r:c c:b c=o x:q x:p',
  tertiary:'o:t n:q n:p c=x',acylium:'c:n n:t x:h x:p c=o',anion:'r:h c=x c=o',
  hunsdiecker:'r:b c=x c=o',delta:'c:n x:p',lactide:'c:v d:n x:s y:p',
  pla:'c:z d:n b:v',pcl:'c:z b:v',condensation:'c0:n1 c1:n2 x0:h1 x1:h2',
  oxalic:'c=v c=u a#o x:h',malonic:'a:b b=o b:r a:p',
  succinic:'a:x c:x y:p',glutaric:'a:x c:x y:p',adipic:'a:m3 c=x y:p',pimelic:'a:m4 c=x y:p'
};
for(const [slug,expected] of Object.entries(routes)){
  const model=models.find(m=>m.slug===slug);
  const frame=last(slug);
  for(const pair of expected.split(' ')){
    const key=pair.split(/[:=#]/).sort().join(':');
    assert.equal(frame.bonds.get(key),pair.includes('=')?2:pair.includes('#')?3:1,slug+' '+pair);
  }
  const charge=f=>Object.values(f.atoms).filter(a=>a.opacity).reduce((sum,a)=>sum+Number(a.label.includes('⁺'))-Number(a.label.includes('⁻')),0);
  for(const step of model.steps){
    // H₃O⁺ enters the visible frame for the acid-catalysed tautomerization.
    const incoming=slug==='malonic' && step===model.steps[2] ? 1 : 0;
    assert.equal(charge(step.start)+incoming,charge(step.end),slug+' '+step.title);
    for(const [id,a] of Object.entries(step.start.atoms)){
      const neutral=s=>s.replace(/[⁺⁻•]/g,'');
      assert.equal(neutral(a.label),neutral(step.end.atoms[id].label),slug+' '+id);
    }
  }
}
assert(last('tertiary').hydronium.has('w'));
assert(!last('pla').bonds.has('c:v') && !last('pcl').bonds.has('c:v'));
assert(last('anion').atoms.w.label==='H₂O');
console.log('Verified isotope labels, charges and product bonds for',Object.keys(routes).length,'additional routes');

// The acidity data are now plain text, available without the former pH controls.
const readHTML=f=>fs.readFileSync(join(__dirname,'../dist/organic',f,'index.html'),'utf8');
const acids=readHTML('carboxylic-acids'), common=readHTML('reaction-guide');
assert(!common.includes('type="range"'));
assert.deepEqual([...acids.matchAll(/<input id="([^"]+)" type="range"/g)].map(m=>m[1]),['ethanol']);
const values=common.split('<table class="isomer-values">')[1].split('</table>')[0];
const rows=[...values.matchAll(/<th scope="row">–([^<]+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td>/g)];
assert.deepEqual(rows.map(m=>m[1]),['NO₂','OH','OCH₃','CH₃','F','Cl','Br','I']);
for(const row of rows)assert(row.slice(2).every(n=>Number(n)>0&&Number(n)<5));
assert.equal(acids.split('class="acid-data"')[1].split('</table>')[0].match(/<tr><td>/g).length,6);
assert(common.includes('10.64') && common.includes('4.76') && common.includes('7.6 × 10<sup>5</sup>'));
assert.equal(industrialRoutes.length,7);
for(const [name,steps,note] of industrialRoutes) assert(name && steps.length && steps.every(s=>s.includes('→')) && note);
