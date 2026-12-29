// Build the inverse of the actual chapter menus. A model can have several
// cross-links, but a search and a direct visit should teach the same route.
process.chdir(require('node:path').join(__dirname,'../dist/organic'));
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8');
const files=['trail','guide-search','pathways/catalog','pathways/hydrocarbons','addition/catalog',
  'alcohol/catalog','carboxylic-acids/catalog','carbonyl/catalog','carbonyl/reaction-names','carbonyl/finder'];
const {trailKey,pathways,hydrocarbonGroups,additionCatalog,alcohol,acidCatalog,carbonylGuide,carbonylPathways,carbonylLabels,carbon}
  =vm.runInNewContext(files.map(f=>read(f+'.js')).join('\n')+
  ';({trailKey,pathways,hydrocarbonGroups,additionCatalog,alcohol:createAlcoholIndex(),acidCatalog,carbonylGuide,carbonylPathways,carbonylLabels,carbon:createCarbonylIndex()})',{URLSearchParams});
const chapters={...pathways.names,'substitution-elimination':'ハロゲン化アルキル'};
const panels={},entries={};
const url=(href,chapter='')=>new URL(href.replaceAll('&amp;','&'),'https://local/organic/'+chapter+'/');
const text=s=>s.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').trim();
function add(panel,href,label=''){
  const key=trailKey(url(href));
  assert(panels[panel] || chapters[panel],panel);
  if(!entries[key])entries[key]=label?[panel,label]:[panel];
}
const acidSection=new Map(acidCatalog.filter(e=>e.slug).map(e=>[e.slug,e.section]));
for(const chapter of ['alcohol','ether','carboxylic-acids']){
  const html=read(chapter+'/index.html');
  for(const match of html.matchAll(/<details [^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g)){
    const [,id,body]=match,panel=chapter+'#'+id;
    const name=body.match(/class="guide-title">\s*<strong>(.*?)<\/strong>/)?.[1] ??
      body.match(/<summary>([^<]+)/)?.[1];
    assert(name,panel);
    panels[panel]=text(name);
    for(const [,href,label] of body.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)){
      const dest=url(href,chapter),slug=dest.searchParams.get('reaction');
      if(dest.pathname==='/organic/pathways/' && pathways.byId[slug]?.family===chapter){
        add(panel,dest.href,text(label));
      }else if(chapter==='carboxylic-acids' && dest.pathname==='/organic/carboxylic-acids/reactions/' && acidSection.get(slug)===id){
        add(panel,dest.href,text(label));
      }else if(chapter==='ether' && /^\/organic\/ether\/(epoxide|cleavage|synthesis|oxonium)\/$/.test(dest.pathname)){
        add(panel,dest.href,text(label));
      }
    }
  }
}
for(const e of alcohol.entries){
  if(!e.href.startsWith('/organic/alcohol/'))continue;
  // Some substrates appear under multiple reagents in the same panel.
  const name=e.section==='dehydration' ? e.label : e.title;
  add('alcohol#'+e.section,e.href,name);
}
for(const chapter of ['alkene','alkyne']){
  for(const [id,,title,,...rows] of hydrocarbonGroups(chapter==='alkene')){
    const panel=chapter+'#'+id;
    panels[panel]=title;
    for(const [,keys] of rows)for(const key of keys.split(' ')){
      const item=additionCatalog.find(e=>e.slug===key) ?? pathways.byId[key];
      if(item?.family===chapter && (!item.panel || item.panel===id))add(panel,item.href,item.title);
    }
  }
}
for(const topic of carbonylGuide){
  const panel='carbonyl#topic-'+topic.id;
  panels[panel]=topic.title;
  for(const [,keys] of topic.rows)for(const key of keys.split(' ')){
    const href=carbon.hrefFor(key);
    if(href.startsWith('/organic/carbonyl/industry/')){
      add(panel,href,carbonylLabels[key]??carbon.shortcuts[key]?.[0]);
      continue;
    }
    if(!href.startsWith('/organic/carbonyl/addition/'))continue;
    if(!topic.groups.includes(carbon.names[key.split('@')[0]][0]))continue;
    const label=carbonylLabels[key]??carbon.metadata[key]?.label;
    assert(label,key);
    add(panel,href,label);
  }
  for(const [,keys] of carbonylPathways[topic.id]??[])for(const key of keys.split(' ')){
    const item=pathways.byId[key];
    if(item.family==='carbonyl')add(panel,item.href,item.title);
  }
}
const halide='substitution-elimination';
for(const section of read(halide+'/index.html').matchAll(/<section id="([^"]+)"[^>]*>\s*<h2[^>]*>([^<]+)[\s\S]*?<\/section>/g)){
  const panel=halide+'#'+section[1];
  panels[panel]=text(section[2]);
  for(const [,href] of section[0].matchAll(/<a class="guide-topic direct-card" href="([^"]+)"/g))add(panel,url(href,halide).href);
}
panels['#common']='共通内容';
const common=read('index.html').match(/<details id="common">([\s\S]*?)<\/details>/)[1];
for(const [,href] of common.matchAll(/<a href="([^"]+)"/g))add('#common','/organic/'+href);
for(const page of ['aldehyde','ketone'])add('carbonyl','/organic/'+page+'/');
add('ether#oxonium','/organic/ether/oxonium/');
add('ether#epoxide-reactions','/organic/ether/epoxide/other/','HCN の例');
add('alcohol#dehydration','/organic/alcohol/dehydration/');
// Where the menu only has variant-specific buttons, fall back to the panel.
for(const [key,[panel]] of Object.entries(entries)){
  if(key.includes('@'))entries[key.split('@')[0]]??=[panel];
}
for(const item of [...pathways.list,...additionCatalog,...acidCatalog.filter(e=>e.slug)]){
  assert(entries[trailKey(url(item.href))],item.href);
}
for(const key of Object.keys(carbon.names))assert(entries['addition:'+key],key);
for(const key of ['e1','e2','sn2','sn1-carbocation-rearrangement','grignard'])assert(entries[key],key);
const used=new Set(Object.values(entries).map(([panel])=>panel));
for(const panel in panels)if(!used.has(panel))delete panels[panel];
const output='// Generated by scripts/reaction-trails.cjs from the chapter directories.\nconst reactionTrailIndex='+
 JSON.stringify({chapters,panels,entries},null,1).replace(/\[\n\s+("[^\n]*")(?:,\n\s+("[^\n]*"))?\n\s+\]/g,(_,p,b)=>'['+p+(b?','+b:'')+']')+';\n';
if(process.argv.includes('--check'))assert.equal(read('trail-index.js'),output,'Run node scripts/reaction-trails.cjs');
else fs.writeFileSync('trail-index.js',output);
console.log(Object.keys(entries).length+' directory routes in '+used.size+' sections.');
