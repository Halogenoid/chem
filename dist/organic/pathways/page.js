'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const node=(tag,cls,text)=>{
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text)n.textContent=text;
    return n;
  };
  const url=new URL(location.href),id=url.searchParams.get('reaction');
  const item=Object.hasOwn(pathways.byId,id)?pathways.byId[id]:pathways.list[0];
  const lesson=pathwayLessons[item.id];
  const family=pathways.names[item.family];
  $('groupTitle').textContent=item.title;
  window.showReactionTrail?.(item.id);
  document.title=item.title+' | '+family+' | Chem';
  $('concept').textContent=lesson.title;
  $('intro').textContent=lesson.intro;
  if(item.id==='yne-lah'||item.id==='pinacol-shift'){
    const reference=item.id==='yne-lah'?['Vanderbilt University','https://www.vanderbilt.edu/AnS/Chemistry/Rizzo/Chem220b/Q_A_2006.html']:['Chem-Station, Pinacol Rearrangement','https://en.chem-station.com/reactions-2/2014/10/pinacol-rearrangement.html'];
    const link=node('a','',reference[0]);link.href=reference[1];
    $('sources').append('補足　',link);
  }
  // Keep each molecule with its highlight and break between species first.
  function renderFormula(target,text){
    target.replaceChildren();
    target.dataset.formula=text;
    text=window.ChemLanguage?.translate(text)??text;
    for(const part of text.split(/ (?=[＋→⇌] )/)){
      const species=node('span','species');
      for(const piece of part.split(/([*][^*]+[*]|~[^~]+~)/g)){
        if(/^[*~]/.test(piece))species.append(node('span',piece[0]==='*'?'new':'old',piece.slice(1,-1)));
        else if(piece)species.append(piece);
      }
      if(target.childNodes.length)target.append(' ');
      target.append(species);
    }
    return target;
  }
  function formula(text){return renderFormula(node('div','formula'),text)}
  document.addEventListener('chem-language',()=>{
    document.querySelectorAll('[data-formula]').forEach(el=>renderFormula(el,el.dataset.formula));
  });
  const cards=[];
  let hiddenCount=0;
  function practiceLabel(){
    $('test').textContent=hiddenCount?'すべて表示':'答えを隠す';
    $('test').setAttribute('aria-pressed',String(hiddenCount>0));
  }
  for(const [title,condition,start,end,reason] of lesson.rows){
    const box=node('article','scheme');
    box.append(node('h3','',title));
    const row=node('div','equation'),arrow=node('div','arrow',condition);
    arrow.append(node('span','sr-only','、結果は'));
    const result=formula(end),why=node('p','',reason),show=node('button','reveal','答えを見る');
    row.append(formula(start),arrow,result,show);
    box.append(row,why);
    function conceal(flag){result.hidden=why.hidden=flag;show.hidden=!flag}
    show.onclick=()=>{
      conceal(false);hiddenCount--;practiceLabel();
      result.tabIndex=-1;result.focus({preventScroll:true});
    };
    conceal(false);cards.push(conceal);$('examples').append(box);
  }
  $('test').onclick=()=>{
    const hide=hiddenCount===0;
    hiddenCount=hide?cards.length:0;practiceLabel();
    cards.forEach(f=>f(hide));
  };
  for(const key of item.related){
    const dest=pathwayLink(key),link=node('a','',dest.title);
    link.href=dest.href;$('related').append(link);
  }
  const principle={
  "ring-hx": [
    "環状アルケンの面選択性",
    "/organic/selectivity/#faces"
  ],
  "dihydroxylation": [
    "協奏的な付加",
    "/organic/selectivity/#concert"
  ],
  "hx-shift": [
    "平面状のカルボカチオン",
    "/organic/selectivity/#planar"
  ],
  "yne-reduce": [
    "立体選択性",
    "/organic/selectivity/#stereo"
  ],
  "simmons": [
    "立体選択性",
    "/organic/selectivity/#stereo"
  ]
}[item.id];
  if(principle){
    const jump=node('a','',principle[0]);jump.href=principle[1];$('related').append(jump);
  }
  if(item.textOnly){$('viewer').remove();return}
  const route=pathwayModels[item.id]();
  route.slug=item.id;
  chapters.pathways=[route];
  for(const example of route.variants??[route])example.onSelect=()=>{
    renderFormula($('overall'),example.equation);
    url.searchParams.set('reaction',route.slug);
    if(example.substrate)url.searchParams.set('substrate',example.substrate);
    else url.searchParams.delete('substrate');
    url.hash=location.hash;
    if(url.href!==location.href)history.replaceState(history.state,'',url);
  };
  $('viewer').inert=true;
  $('viewer').hidden=false;
  const viewer=document.createElement('script');
  viewer.src='../reaction-view.js?v=86f5805c9fef';
  viewer.dataset.topic='pathways';
  viewer.onerror=()=>{
    $('viewer').replaceChildren(node('p','hint','模型を読み込めませんでした。ページを再読み込みしてください。'));
    $('viewer').inert=false;
  };
  viewer.onload=()=>{
    $('viewer').inert=false;
    if(location.hash==='#explanations'&&!history.state?.guideSearch)$('explanations').scrollIntoView();
  };
  document.body.append(viewer);
})();
