'use strict';
function hydrocarbonGroups(ene){
  return ene?[
    ['addition','alkene','求電子付加とラジカル付加','付加する位置と、カルボカチオンの転位',
      ['ハロゲン化水素','ene-hbr hx-shift ring-hx ene-radical'],['ハロゲンと水','ene-br2 ene-ohbr ene-water'],['酸とアルコール','acid-add mtbe mercury']],
    ['three','propane','三員環をつくる反応','炭素を加えるか、酸素を加えるか',
      ['シクロプロパン','carbenes ene-carbene simmons'],['エポキシド','epoxidation close eo po']],
    ['oxidation','diol','酸化と開裂','二つの OH の向きと C=C の切断位置',
      ['アルコールへ','ene-boron dihydroxylation'],['結合を切る','ozone periodate acid-ox']],
    ['reduction','h','アルケンの還元','水素の供給源と触媒の違い',
      ['水素化','ene-h2 wilkinson'],['ほかの還元法','diimide boron-h']],
    ['allylic','allyl','アリル位の反応と重合','二重結合の隣で起こる反応と鎖の成長',
      ['置換と付加','nbs ene-br2'],['高分子','rubber dienes']],
    ['formation','alkene','アルケンをつくる反応','脱離とアルキンの部分還元',
      ['脱離','e1 e2 dehydration'],['部分還元','partial yne-bh yne-lah']]
  ]:[
    ['terminal','terminal','末端アルキンの反応','末端の H を見分け、炭素鎖を伸ばす',
      ['酸性と識別','acetylide-sn2 metals'],['炭素間の結合','diyne acetylide dienes']],
    ['addition','alkyne','三重結合への付加','一回目と二回目の違い、エノールの互変異性',
      ['ハロゲン化','yne-sites yne-hbr yne-br2 yne-radical'],['カルボニルへ','yne-water yne-boron'],['求核付加','yne-nucleophile vinyl']],
    ['oxidation','ketone','アルキンの酸化','ジケトンで止める場合と開裂する場合',
      ['酸化剤の比較','yne-ox ozone'],['カップリング','diyne']],
    ['reduction','cis','アルキンの還元','cis 体と trans 体をつくり分ける',
      ['還元の進み方','yne-reduce full-h2'],['部分還元','yne-reduction yne-bh yne-lah']],
    ['formation','cc','アルキンの合成とアセチレンの重合','二重脱離と炭素鎖の組み立て',
      ['アルキンの合成','double-e2 acetylide-sn2 ethyne'],['アセチレンの変換','yne-poly vinyl']]
  ];
}

if(typeof document!=='undefined')(()=>{
  const family=document.body.dataset.family,ene=family==='alkene';
  const $=id=>document.getElementById(id);
  const add=additionCatalog.filter(e=>e.slug.startsWith(ene?'ene-':'yne-'));
  const catalog=new Map(add.map(e=>[e.slug,e]));
  function find(key){return catalog.get(key)??pathwayLink(key)}
  const icons={
    alkene:'<path d="M15 45 27 24H53L65 45"/><path class="breaking-bond" style="stroke-dasharray:2.5 4" d="M29 18.5H51"/><path class="new-bond" d="M27 24 15 3 M53 24 65 3"/>',
    alkyne:'<path d="M3 28H77 M27 33H53"/><path class="breaking-bond" style="stroke-dasharray:2.5 4" d="M29 22.5H51"/><path class="new-bond" d="M27 28 15 7 M53 28 65 7"/>',
    propane:'<path d="M6 36 27 24H53L74 36"/><path class="new-bond" d="M27 24 40 2 53 24"/>',
    diol:'<path d="M6 36 27 24H53L74 36"/><path class="new-bond" d="M27 24V13 M53 24V13"/><text x="27" y="10">OH</text><text x="53" y="10">OH</text>',
    h:'<path d="M6 36 27 24H53L74 36"/><path class="new-bond" d="M27 24V13 M53 24V13"/><text x="27" y="10">H</text><text x="53" y="10">H</text>',
    allyl:'<path d="M8 36 29 24 50 36 71 24 M8 31 25 21"/><path class="new-bond" d="M50 36V19"/><text x="50" y="15">Br</text>',
    terminal:'<path d="M5 27H49 M24 22H49 M24 32H49"/><path class="breaking-bond" d="M49 27H65"/><text x="73" y="32">H</text>',
    cc:'<path d="M4 26H50 M24 21H50 M24 31H50"/><path class="new-bond" d="M50 26H73"/>',
    ketone:'<path d="M6 40 27 28H53L74 40"/><path class="new-bond" d="M24.6 25V16 M29.4 25V16 M50.6 25V16 M55.4 25V16"/><text x="27" y="13">O</text><text x="53" y="13">O</text>',
    cis:'<path d="M9 39 27 24H53L71 39 M29 29H51"/><path class="new-bond" d="M27 24 19 14 M53 24 61 14"/><text x="14" y="12">H</text><text x="66" y="12">H</text>'
  };
  const groups=hydrocarbonGroups(ene);
  const node=(tag,cls,value)=>{
    const el=document.createElement(tag);
    el.className=cls;if(value)el.textContent=value;return el;
  };
  const directory=$('hydroDirectory'),panels=[],seen=new Map();
  for(const [id,icon,title,caption,...rows] of groups){
    const panel=node('details','guide-topic'),summary=node('summary',''),drawing=node('span','guide-drawing'),heading=node('span','guide-title');
    panel.id=id;
    drawing.innerHTML='<svg viewBox="0 0 80 48" aria-hidden="true">'+icons[icon]+'</svg>';
    heading.append(node('strong','',title),node('small','',caption));
    summary.append(drawing,heading);panel.append(summary);
    const body=node('div','lesson');
    for(const [name,keys] of rows){
      const row=node('div','method'),links=node('nav','');
      links.setAttribute('aria-label',name);
      for(const key of keys.split(' ')){
        const e=find(key),link=node('a','',e.title);
        link.href=e.href;
        links.append(link);
        if(seen.has(e.href)){
          seen.get(e.href).terms+=' '+name+' '+title;
          continue;
        }
        const simple=['e1','e2'].includes(key);
        seen.set(e.href,{...e,textOnly:e.textOnly??key==='acid-ox',group:title,
          explanationAnchor:simple?'#caption':undefined,
          terms:[pathways.names[family],ene?'烯烃 alkene':'炔烃 alkyne',name,e.terms||''].join(' ')});
      }
      row.append(node('strong','',name),links);body.append(row);
    }
    if(!ene&&id==='reduction')body.prepend(node('p','order','CH₃C≡CCH₃ ＋ 2 H₂ → CH₃CH₂CH₂CH₃　（Pd、Pt、Ni など）'));
    panel.append(body);directory.append(panel);panels.push(panel);
  }
  bindGuideExpansion($('expandHydro'),panels);
  const finder=mountGuideSearch({input:$('hydroFilter'),directory,grouped:true,...simpleGuideIndex([...seen.values()])});
  function reveal(){
    const panel=$(location.hash.slice(1));
    if(!(panel instanceof HTMLDetailsElement)||finder.saved())return;
    finder.show();panel.open=true;panel.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',reveal);reveal();
})();
