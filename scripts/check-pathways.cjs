const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
process.chdir(require('node:path').join(__dirname,'../dist/organic'));
const {pathways,lessons,builders,link,models,epoxide,organic,carbon}=vm.runInNewContext(['guide-search','carbonyl/catalog','carbonyl/reaction-names','carbonyl/finder','ether/navigation','alcohol/catalog','addition/catalog','symbols/catalog','carboxylic-acids/catalog','pathways/catalog','organic-search','reaction-data','epoxide-data','addition/models','pathways/lessons','pathways/models','pathways/links'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+';({pathways,lessons:pathwayLessons,builders:pathwayModels,link:pathwayLink,models:chapters.addition,epoxide:epoxideLessons,organic:createOrganicIndex(),carbon:carbonylNames})',{URLSearchParams});
const totals={entries:0,schemes:0,models:0,variants:0,stages:0,related:0};
const val={'C':4,'CH':3,'CH₂':2,'CH⁺':2,'C⁺':3,'C⁻':3,'CH•':2,'CH₂•':1,'Me':1,'Et':1,'EtO':1,'Ph':1,'Pr':1,'H':1,'H₂O⁺':1,'O':2,'OH':1,'O⁻':1,'O⁺':3,'O•':1,'H₂O':0,'H₃O⁺':0,'OH⁺':2,'OH₂⁺':1,'N':3,'NH₂⁺':2,'NH₂':1,'NH':2,'NH⁺':3,'Br':1,'Cl':1,'Cl⁻':0,'Br⁻':0,'Br•':0,'Me•':0,'Et•':0,'NH₂⁻':0};
Object.assign(val,{'t-Bu':1,'Ar':1,'CONH₂':1,'X•':0,'X':1,'O₂':0,'R':1,'R•':0,'X⁻':0,'Na⁺':0,'Q⁺':0,'I':1,'ZnI':1,'BR₂':1,'OAc':1,'Cu':1,'D':1,'HgX':1,'IO₄⁻':0,
 'IO₃⁻':[0,2],'MnO₂⁻':[2,4],'OsO₂':[2,4],'HgX⁺':[0,2]});
const base='https://local/organic/';
assert.equal(new Set(pathways.list.map(e=>e.id)).size,pathways.list.length);
assert.equal(Object.keys(lessons).length,pathways.list.length);
for(const entry of pathways.list){
 const id=entry.id,L=lessons[id];totals.entries++;
 assert(L?.rows?.length&&L.intro&&L.title,id);
 assert.equal(typeof builders[id]==='function',!entry.textOnly,id);
 assert(organic.search(entry.title).some(e=>e.href===entry.href),id);
 for(const row of L.rows){
  totals.schemes++;
  assert(row.length===5&&row.every(Boolean),id);
  for(const field of row)for(const ch of ['*','~'])assert(field.split(ch).length%2===1,field);
 }
 for(const key of entry.related){
   const target=link(key),u=new URL(target.href,base),param=k=>u.searchParams.get(k),r=param('reaction'),sub=param('substrate');
   assert(target.title&&target.href&&target.href!==entry.href,id+' '+key);
   const s=fs.readFileSync('..'+u.pathname+'index.html','utf8');
   if(u.hash)assert(s.includes('id="'+u.hash.slice(1)+'"'),target.href);
   if(u.pathname.endsWith('/pathways/'))assert(lessons[r],target.href);
   if(u.pathname.endsWith('/carbonyl/addition/'))assert(carbon[r][0]===param('group')&&(!sub||sub in carbon[r][2]),target.href);
   else if(u.pathname.endsWith('/addition/'))assert(models.some(m=>m.slug===r),target.href);
   if(u.pathname.endsWith('/epoxide/'))assert(epoxide[param('mode')].some(m=>m.slug===r&&(!sub||m.variants.some(v=>v.substrate===sub))),target.href);
   totals.related++;
 }
 if(entry.textOnly)continue;
 totals.models++;
 const route=builders[id]();
 for(const item of route.variants??[route]){
  totals.variants++;let last;
  assert(item.steps.length&&item.note&&item.equation&&item.name,id);
  for(const [n,s] of item.steps.entries()){
   const tag=id+' '+item.substrate+' '+(n+1);
   totals.stages++;
   if(last)assert.equal(last,s.start,tag);
   last=s.end;assert(s.title&&s.equation&&s.detail,tag);
   for(const a of s.arrows.flat())for(const ref of a.split(/[:=#]/))assert(s.start.atoms[ref]?.opacity>0,tag+' '+a);
   for(const f of [s.start,s.end]){
    const v={};
    for(const [bond,k] of f.bonds){
     const [a,b]=bond.split(':');
     assert(f.atoms[a]&&f.atoms[b],tag+' '+bond);
     assert.equal(f.atoms[a].opacity,f.atoms[b].opacity,tag+' '+bond);
     for(const x of [a,b])v[x]=(v[x]||0)+k;
    }
    for(const [x,a] of Object.entries(f.atoms)){
      assert(a.position?.length===3&&a.position.every(Number.isFinite),tag+' '+x);
      if(!a.opacity)continue;
      const expected=val[a.label];
      assert([].concat(expected).includes(v[x]||0),tag+' '+x+' '+a.label+' has bond order '+(v[x]||0));
      for(const [y,b] of Object.entries(f.atoms))if(y>x&&b.opacity)assert(Math.hypot(...a.position.map((p,i)=>p-b.position[i]))>.68,tag+' '+x+' '+y);
    }
   }
  }
 }
}
for(const [query,id] of [['ピナコール転位','pinacol-shift'],['频哪醇重排','pinacol-shift'],['オゾン分解','ozone'],['NBS','nbs'],['2,4-DNPH','dnph'],['Kochi','decarb-halogen'],['炔负离子','acetylide-sn2'],['ジイミド','diimide'],['OsO4','dihydroxylation'],['HOBr','yne-sites'],['完全還元','yne-reduce'],['三重結合の移動','double-e2']])assert(organic.search(query).some(e=>e.id===id),query);
console.log(totals);
