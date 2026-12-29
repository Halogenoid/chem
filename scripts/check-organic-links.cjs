// Verify organic directory entries against the actual lesson and substrate IDs.
// Run after carbonyl-index.cjs --check.
process.chdir(require('node:path').join(__dirname,'../dist/organic'));
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const files=['pathways/catalog','guide-search','carbonyl/catalog','carbonyl/reaction-names','carbonyl/finder','ether/navigation','alcohol/catalog','addition/catalog','symbols/catalog','carboxylic-acids/catalog','organic-search'];
const run=(files,expr)=>vm.runInNewContext(files.map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+';'+expr,{URLSearchParams});
const {global,alcohol,ether,carbon,names}=run(files,'({global:createOrganicIndex(),alcohol:createAlcoholIndex(),ether:EtherNav.createIndex(),carbon:createCarbonylIndex(),names:carbonylNames})');
const {chapters,dehydrationTopics,epoxideLessons,alcoholAddition,thfCleavage}=run(['reaction-data','oxidation-data','reduction-data','dehydration-data','ether-data','epoxide-data'],'({chapters,dehydrationTopics,epoxideLessons,alcoholAddition,thfCleavage})');
const acids=run(files.slice(0,-1),'createAcidIndex()');
const {acidModels,acidLinks}=run(['reaction-data','carboxylic-acids/catalog','carboxylic-acids/reactions/models','carboxylic-acids/reactions/navigation'],'({acidModels:chapters.carboxylicAcids,acidLinks})');
const additions = run(['reaction-data','addition/catalog','addition/models'], 'chapters.addition');
const menu = fs.readFileSync('substitution-elimination/index.html', 'utf8');
const {additionCatalog,hydrocarbonGroups}=run(['addition/catalog','pathways/hydrocarbons'],'({additionCatalog,hydrocarbonGroups})');
assert(menu.includes('ハロゲン化アルキル') && !menu.includes('class="addition-list"'));
assert(menu.includes('href="../grignard/"'));
assert.equal(additions.length,15);
for (const route of additions) {
  const target = 'addition/?reaction=' + route.slug;
  const item=additionCatalog.find(e=>e.slug===route.slug);
  const ene=route.slug.startsWith('ene-');
  const chapter=ene?'アルケン':'アルキン';
  const panel=hydrocarbonGroups(ene).find(row=>row[0]===item.panel);
  assert.equal(item.family,ene?'alkene':'alkyne');
  assert(panel.slice(4).some(([,keys])=>keys.split(' ').includes(route.slug)),target);
  assert(!menu.includes('href="../'+target+'"'),target);
  const matches=global.entries.filter(entry=>entry.href==='/organic/'+target);
  assert.equal(matches.length,1,target);
  assert.equal(matches[0].chapter,chapter,target);
  for (const model of route.variants ?? [route]) {
    assert(model.steps.length > 0, target);
    for (const step of model.steps) {
      for (const ref of step.arrows.flat()) {
        for (const id of ref.split(/[:=#]/)) assert(step.start.atoms[id], target + ' ' + ref);
      }
    }
  }
}
const base='https://local';
const check=e=>{
  const url=new URL(e.href,base),path=url.pathname,html=fs.readFileSync('..'+path+'index.html','utf8'), q=k=>url.searchParams.get(k);
  assert(e.title,e.href);
  if(url.hash)assert(html.includes('id="'+url.hash.slice(1)+'"'),e.href);
  if(e.textOnly)return;
  assert(html.includes('<canvas'),e.href);
  assert(html.includes('id="'+(e.explanationAnchor||'#explanations').slice(1)+'"'),e.href);
  const reaction=q('reaction'),sub=q('substrate'),kind=path.split('/')[3];
  if (path === '/organic/carboxylic-acids/reactions/') {
    assert(acidModels.some(route=>route.slug===reaction),e.href);
  } else if (path === '/organic/addition/') {
    assert(additions.some(route => route.slug === reaction), e.href);
  } else if(path.includes('carbonyl/addition/')){
    const [group,_,variants]=names[reaction];
    assert.equal(group,q('group'),e.href);
    if(sub)assert(sub in variants,e.href);
  }else if(path.includes('/alcohol/')||path.includes('/ether/')){
    const routes=kind==='dehydration'?dehydrationTopics[reaction]:kind==='epoxide'?epoxideLessons[q('mode')]:path.includes('/ether/')?[...chapters.etherSynthesis,...chapters.etherCleavage,alcoholAddition,thfCleavage]:chapters[kind];
    const slug=kind==='dehydration'?q('example'):reaction;
    const selected=slug?routes.find(r=>r.slug===slug):routes[0];
    assert(selected,e.href);
    if(sub)assert(selected.variants.some(r=>r.substrate===sub),e.href);
  }
}
for(const idx of [global,alcohol,ether,carbon,acids]){
 assert.equal(idx.entries.length,new Set(idx.entries.map(r=>r.href)).size);
 idx.entries.forEach(check);console.log('Checked:',idx.entries.length)
}
const directory=fs.readFileSync('index.html','utf8');
const common=directory.match(/<details id="common">([\s\S]*?)<\/details>/)[1];
assert(directory.indexOf('<details id="common">')<directory.indexOf('href="substitution-elimination/"'));
assert.deepEqual([...common.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]),
  ['symbols/','notation/','reaction-guide/','selectivity/']);
const topics=[...common.matchAll(/<a href="([^"]+)"/g)].map(m=>({href:m[1]}));
const directoryIndex=run(files,'createOrganicIndex('+JSON.stringify(topics)+')');
for(const query of ['共通内容','通用知识','Core Concepts']){
  assert.deepEqual(Array.from(directoryIndex.search(query),e=>e.href),topics.map(e=>e.href),query);
}
const guide=fs.readFileSync('reaction-guide/index.html','utf8');
for(const id of ['strength','functional','bases','effects','positions','carbon','equilibrium',
                 'nucleophile','leaving','solvent','stereochemistry','secondary']){
  assert.equal(guide.split('id="'+id+'"').length,2,id);
  assert(global.entries.some(e=>e.href==='/organic/reaction-guide/#'+id),id);
}
assert(!global.entries.some(e=>e.href.startsWith('/organic/acid-base/')));
const acidBase=base+'/organic/carboxylic-acids/';
const lessons=fs.readFileSync('carboxylic-acids/index.html','utf8');
const sections=[...lessons.matchAll(/<h2 id="[^"]+">([^<]+)<\/h2>/g)].map(m=>m[1]);
assert.deepEqual(Array.from(new Set(acids.entries.map(e=>e.group))),sections);
const panels=new Map([...lessons.matchAll(/<details class="guide-topic" id="([^"]+)">([\s\S]*?)\n    <\/details>/g)].map(m=>[m[1],m[2]]));
for (const sub of ['names','structure','properties','acidity']){
  assert(panels.get('basics').includes('<h3 id="'+sub+'">'));
  assert(!panels.has(sub));
}
assert(!panels.has('effects'));
assert(panels.get('basics').split('</summary>')[0].includes('stroke-dasharray="1 4"'));
for(const [query,suffix] of [['格氏试剂','/grignard/'],['RLi','#organolithium'],['有机铜','#organocopper'],['有機金属試薬','#organometallics'],['卤代烃','/substitution-elimination/']]){
  const e=global.search(query).find(e=>e.href.endsWith(suffix));
  assert(e,query);
  if(!suffix.endsWith('elimination/'))assert.equal(e.chapter,'ハロゲン化アルキル',query);
}
for(const [q,suffix] of [['酸碱性','/reaction-guide/#strength'],['亲核性','#nucleophile'],['steric hindrance','#stereochemistry'],['离去基团','#leaving'],['溶剂','#solvent'],['反応の予測','#secondary'],['共役酸','#bases'],['置換基の効果','#effects'],['邻位效应','#positions'],['α 水素','#carbon']]){
  assert(global.search(q).some(e=>e.chapter==='共通内容'&&e.href.endsWith(suffix)),q);
}
for(const item of acids.entries){
  assert(panels.has(item.section),item.section);
  if(item.slug)assert(panels.get(item.section).includes('href="reactions/?reaction='+item.slug+'"'),item.slug);
  assert(lessons.includes('id="'+item.section+'"'),item.section);
  assert(global.entries.some(e=>e.href===item.href),item.href);
  if(!item.slug)continue;
  assert(lessons.includes('href="reactions/?reaction='+item.slug+'"'),item.slug);
  for(const [title,target] of acidLinks.get(item.slug)){
    const url=new URL(target,acidBase+'reactions/');
    check({title,href:url.href,textOnly:!url.search});
  }
}
for(const [q,slug] of [['フィッシャー','fischer'],['羧酸 格氏试剂 CO2','carbonation'],['HVZ','hvz'],['LiAlH4 酢酸','lah'],['α アルキル化','alkylation'],
  ['酰基正离子','acylium'],['Hunsdiecker','hunsdiecker'],['三级醇','tertiary'],['负离子','anion'],
  ['アニリン','anilide'],['第一級アミド','dehydration'],['ナイロン66','nylon'],
  ['PhLi','li-acid'],['ベンゾフェノン','li-ketone'],['酯化','acylium'],['酯化','tertiary'],
  ['交酯','lactide'],['聚乳酸','pla'],['己二酸','adipic']]){
  for(const idx of [global,acids])assert(idx.search(q).some(e=>e.slug===slug),q);
}
for(const [q,id] of [['ブラン則','diacids'],['エステルの加水分解','derivatives'],['大環状ラクトン','hydroxy'],
  ['選択性','reduction'],['酸臭化物','bromide'],['邻位效应','positions'],['クロロ酢酸','effects'],['乳酸 ヒドロキシ','names'],['水素結合','properties'],['カルボキシラート','structure'],['反丁烯二酸','acidity'],['工业制法','industry'],['二元羧酸 受热','diacids']]){
  for(const idx of [global,acids])assert(idx.search(q).some(e=>e.href.endsWith('#'+id)),q);
}
for(const e of carbon.entries) e.variants.forEach(check)
const links=new Set(alcohol.entries.map(e=>e.href));
for(const [kind,routes] of Object.entries({...chapters,...dehydrationTopics})){
 const isD=!!dehydrationTopics[kind];
 if(!isD&&!['halogenation','oxidation','reduction'].includes(kind))continue;
 for(const r of routes) for(const v of r.variants??[r]) {
 const query='reaction='+(isD?kind:r.slug)+(isD&&r.slug?'&example='+r.slug:'')+(v.substrate?'&substrate='+v.substrate:'');
 const expected='/organic/alcohol/'+(isD?'dehydration':kind)+'/?'+query;
 assert(links.has(expected),expected)
 }
}
// Check static links from the shared reaction pages too, including variants
// that are not present in the collapsed table of contents.
for(const page of ['aldehyde','ketone','grignard','acid-base','substitution-elimination','alcohol/halogenation','alcohol/reduction','alcohol/oxidation','carbonyl/addition','carboxylic-acids']){
  const html=fs.readFileSync(page+'/index.html','utf8');
  for(const [,href] of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)){
    const url=new URL(href.replaceAll('&amp;','&'),base+'/organic/'+page+'/');
    if(url.origin===base && url.searchParams.has('reaction'))check({title:page,href:url.href});
  }
}
for(const idx of [global,alcohol,carbon]){
  for(const q of ['グリニャール エステル','格氏试剂 酯','RMgX エステル']){
    const hits=idx.search(q);
    assert(hits.some(e=>e.href.endsWith('reaction=protection&substrate=ester&phase=addition')),q);
    hits.forEach(check);
  }
}
for(const reaction of ['nabh4','lialh4'])for(const substrate of ['aldehyde','ketone']){
  assert(links.has('/organic/alcohol/reduction/?reaction='+reaction+'&substrate='+substrate));
  assert(reaction+'-'+substrate in names.hydride[2]);
}
const library=run(files,'compoundIndex');
assert.equal(library.length,28);
const symbols=fs.readFileSync('symbols/index.html','utf8');
const groups=run(files,'substituentIndex');
assert.equal(groups.length,20);
for(const entry of [...groups,...library]){
  check(entry);
  for(const key of entry.title.split('｜')[0].split(', ')){
    const hits=global.search(key);
    assert(hits[0]?.definition && hits[0].formula && hits[0].english,key);
    assert.equal(hits[0].href,entry.href,key);
    assert.equal(hits.filter(e=>e.href===entry.href).length,1,key);
  }
}
for(const key of ['pH','PhOH','SN2','Ph CH3','']){
  assert(!global.search(key).some(e=>e.definition),key);
}
for(const [alias,target] of [['Ｐｈ','Ph'],['LiAlH4','LAH'],['Et3N','Et₃N'],['tert-Bu','t-Bu'],['DIBAL','DIBAL-H']]){
  assert.equal(global.search(alias)[0].href,global.search(target)[0].href,alias);
}
const phenyl=global.search('Ph');
assert(phenyl.some(e=>e.title.includes('PhOH')));
assert(phenyl.some(e=>e.title.includes('PhMgBr')));
assert(!phenyl.some(e=>e.title==='相間移動触媒の働き'||e.title==='酸性と電離'));
assert(!symbols.slice(symbols.indexOf('<section id="greek"')).includes('href="../notation/"'));
for(const entry of library){
  const id=entry.href.split('#')[1];
  assert(fs.existsSync('symbols/structures/'+id+'.svg'));
  assert(global.search(entry.title.split('｜')[0]).some(e=>e.href===entry.href),id);
}
for (const [,target] of symbols.matchAll(/<a href="([^"]+)"/g)){
  const url=new URL(target.replaceAll('&amp;','&'),base+'/organic/symbols/');
  if(url.origin===base)check({title:'試薬・溶媒',href:url.href,textOnly:!url.search});
}
