'use strict';
// The index and related links use the same destination, including the example
// selected inside each animation. The short label is used above the canvas.
const EtherNav = (() => {
  const root='/organic/ether/', alcohol='/organic/alcohol/dehydration/';
  const targets=new Map(), groups=new Map();
  const ref=(id,title,url)=>targets.set(id,{id,title,url});
  for (const kind of ['sn1','sn2','e1','e2']) ref(kind,kind.toUpperCase(),'/organic/substitution-elimination/'+kind+'/');
  ref('grignard','グリニャール試薬','/organic/grignard/');
  ref('carbonyl','C=O への付加','/organic/carbonyl/addition/?group=carbon&reaction=grignard');
  ref('hydride','LiAlH₄ と C=O','/organic/alcohol/reduction/?reaction=lialh4');
  ref('elimination','tert-ブタノールの E1',alcohol+'?reaction=alkene&example=tert-butanol');
  ref('waterAddition','2-メチルプロペンの水和','/organic/addition/?reaction=ene-water&substrate=isobutene');
  ref('bromohydrin','ハロヒドリンの生成','/organic/addition/?reaction=ene-ohbr');
  ref('ene','アルケンへの脱水',alcohol+'?reaction=alkene');
  let group;
  function category(title) {
    group=[];
    groups.set(title,group);
  }
  function add(id,title,url,related='',terms='',textOnly=false) {
    const target={id,title,url,related:related.split(' ').filter(Boolean),terms,textOnly};
    group.push(target); targets.set(id,target);
  }
  const text=(id,title,url,terms='')=>add(id,title,root+url,'',terms,true);
  function model(page,slug,example,id,title,related,terms='') {
    const epoxide=['formation','acid','base','compare','reduction'].includes(page);
    const dehydration=page==='alcohol';
    const base=dehydration?alcohol:root+(epoxide?'epoxide':page)+'/';
    const query=new URLSearchParams();
    if(epoxide) query.set('mode',page);
    query.set('reaction',slug);
    if(example) query.set('substrate',example);
    add(id,title,base+'?'+query,related,terms);
  }

  const cleavage=(...args)=>model('cleavage',...args);
  const ep=(mode,slug,id,title,related,terms='',example='')=>model(mode,slug,example,id,title,related,terms);
  const dehydrate=(...args)=>model('alcohol',...args);

  category('01 自動酸化');
  text('oxidation','自動酸化','#autoxidation','過酸化物 O2');
  category('02 オキソニウム塩');
  text('oxonium','オキソニウム塩の形成','oxonium/#protonation','プロトン化 硫酸 H2SO4 HCl');
  text('lewis','BF₃ への配位','oxonium/#lewis','ルイス酸 Lewis');
  text('transfer','オキソニウム塩のアルキル移動','oxonium/#transfer','エチル化');
  category('03 C–O 結合の開裂');
  cleavage('chain','methyl','methyl','HI・メチル側','oxonium anisole tertiary sn2','鎖状 酸開裂 SN2');
  cleavage('chain','anisole','anisole','HI・アニソール','oxonium benzyl methyl sn2','芳香族 アリール SN2');
  cleavage('chain','benzyl','benzyl','HBr・ベンジル側','oxonium anisole sn1','芳香族 アリール SN1');
  cleavage('tertiary','sn1','tertiary','第三級・SN1','oxonium leaving sn1 methyl','HBr');
  cleavage('tertiary','e1','leaving','第三級・E1','tertiary e1 elimination','脱離');
  cleavage('excess-hi','','excess','過剰の HI','methyl thfOpen sn2','メチルエチルエーテル');
  cleavage('thf-opening','','thfOpen','THF と HBr','thf ring hbr excess','環状エーテル 開環 過剰 テトラヒドロフラン');
  category('04 酸性開環');
  ep('acid','methanol','acid','MeOH・第三級側','base compare inversion stereo','メタノール 2-メチル-1,2-エポキシブタン');
  ep('acid','water','water','H₂O・第三級側','hydroxide waterProp acid compare','水 ジオール');
  ep('acid','hbr','hbr','HBr・第三級側','hbrProp close thfOpen oxonium','ハロヒドリン');
  ep('acid','propylene-hbr','hbrProp','HX・HBr（プロピレンオキシド）','hbr close oxonium thfOpen','ハロヒドリン');
  ep('acid','methanol-inversion','inversion','MeOH・立体反転','stereo base compare','メタノール 1,2-エポキシブタン');
  ep('acid','propylene-water','waterProp','H₂O・プロピレンオキシド','hydroxide meProp water','水 加水分解');
  ep('acid','propylene-methanol','meProp','MeOH・プロピレンオキシド','meoProp phenol compare','メタノール ROH');
  ep('acid','phenol','phenol','PhOH・フェノール','phenoxide meProp compare','ArOH プロピレンオキシド');
  text('cyano','HCN の開環例','epoxide/other/#nitrile','シアノ基');
  category('04 塩基性・求核開環');
  ep('base','methoxide','base','MeO⁻・末端攻撃','acid compare sn2 stereo','アルコキシド RO− メトキシド 2-メチル-1,2-エポキシブタン');
  ep('base','grignard','etmg','RMgX・エチレンオキシド','etmgProp grignard carbonyl','EtMgBr グリニャール');
  ep('base','hydroxide','hydroxide','OH⁻・加水分解','waterProp meoProp sn2','水酸化物イオン プロピレンオキシド');
  ep('base','propylene-methoxide','meoProp','RO⁻・MeO⁻','meProp phenoxide hydroxide compare','アルコキシド メトキシド プロピレンオキシド');
  ep('base','phenoxide','phenoxide','ArO⁻・PhO⁻','phenol meoProp sn2','フェノキシド プロピレンオキシド');
  ep('base','propylene-grignard','etmgProp','RMgX・プロピレンオキシド','etmg grignard carbonyl lah','EtMgBr グリニャール');
  ep('base','ammonia','ammonia','NH₃・アンモニア','amine hydroxide sn2','アミン プロピレンオキシド');
  ep('base','amine','amine','RNH₂・メチルアミン','ammonia hydroxide sn2','MeNH2 プロピレンオキシド');
  category('04 還元開環');
  ep('reduction','lialh4','lah','LiAlH₄ による開環','borane etmgProp hydride','ヒドリド 還元 プロピレンオキシド');
  ep('reduction','borane','borane','B₂H₆ による開環','lah lewis waterProp','BH3 ボラン 還元 プロピレンオキシド');
  category('04 比較・まとめ');
  ep('compare','comparison','compare','酸性と塩基性の比較','acid base inversion stereo','攻撃位置 立体反転 立体化学 開環 位置選択性','acid');
  ep('compare','comparison','compareBase','塩基性側から比較','base acid sn2 stereo','攻撃位置 立体反転 立体化学 開環 位置選択性','base');
  category('05 Williamson 合成');
  model('synthesis','williamson','good','williamson','Williamson 合成','pairs competition mtbe sn2','分子間 SN2 tBuO MeI');
  text('pairs','対称・非対称エーテルの例','synthesis/#williamson-examples','Williamson 硫酸エステル スルホン酸エステル');
  model('synthesis','williamson','e2','competition','Williamson と E2 の競争','williamson pairs e2 sn2','tBuBr MeO');
  model('synthesis','intramolecular','','ring','分子内 Williamson 合成','stereo thf thfOpen','THF 五員環 テトラヒドロフラン');
  ep('formation','halohydrin','close','ハロヒドリンの環化','bromohydrin stereo ring hbr peracid','分子内 Williamson SN2');
  ep('formation','halohydrin-stereo','stereo','環化と立体反転','close ring inversion compare','ハロヒドリン Williamson SN2 3-ブロモペンタン-2-オール');
  text('crown','18-クラウン-6 の合成','synthesis/?reaction=intramolecular#crown','Williamson K+ 配位');
  category('06 アルコールの脱水');
  dehydrate('intermolecular','etoh','primary','分子間脱水・第一級','thf williamson sn2 secondary','エタノール SN2');
  dehydrate('intermolecular','iproh','secondary','分子間脱水・第二級','primary mixed sn1 ene','イソプロパノール 2-プロパノール SN1');
  dehydrate('intermolecular','mixed','mixed','分子間脱水・第三級と第一級','elimination secondary mtbe sn1','tert-ブタノール エタノール 混合エーテル');
  dehydrate('intramolecular','thf','thf','1,4-ジオールの閉環','ring thfOpen primary thp','ブタンジオール THF 分子内脱水 テトラヒドロフラン 五員環');
  dehydrate('intramolecular','thp','thp','1,5-ジオールの閉環','thf dioxane ring','ペンタンジオール THP 分子内脱水 テトラヒドロピラン 六員環');
  dehydrate('intramolecular','dioxane','dioxane','1,4-ジオキサンの閉環','thp thf primary','ジエチレングリコール ジオール 分子内脱水 六員環');
  category('07 その他の合成法');
  model('synthesis','alkene-addition','','mtbe','アルケンへのアルコール付加','williamson mixed tertiary','MTBE 2-メチルプロペン メタノール');
  ep('formation','peracid','peracid','過酸・Z 体','peracidE close acid base','エポキシ化 シス アルケン','z');
  ep('formation','peracid','peracidE','過酸・E 体','peracid close acid base','エポキシ化 トランス アルケン','e');

  function link(id) {
    const target=targets.get(id);
    const a=document.createElement('a');
    a.href=target.url;
    a.textContent=target.title;
    return a;
  }
  function related(ids) {
    const box=document.getElementById('relatedLinks');
    if(!box)return;
    box.replaceChildren(...ids.map(link));
  }
  function mount(routes) {
    const reverse=new Map([...targets.values()].map(t=>[t.url,t]));
    let active;
    for(const route of routes) for(const lesson of route.variants??[route]) {
      lesson.onSelect=()=>{
        if (active===lesson) return;
        active=lesson;
        const url=new URL(window.location.href);
        const key=url.pathname===alcohol?'example':'reaction';
        if (route.slug) url.searchParams.set(key,route.slug);
        else url.searchParams.delete(key);
        if(lesson.substrate) url.searchParams.set('substrate',lesson.substrate);
        else url.searchParams.delete('substrate');
        if (url.pathname===root+'epoxide/' && route.slug==='comparison') url.searchParams.set('mode','compare');
        if (url.pathname!==alcohol) url.searchParams.delete('example');
        if (url.pathname!==root+'epoxide/') url.searchParams.delete('mode');
        const canonical=new URLSearchParams();
        for (const field of ['mode','reaction','example','substrate']) if(url.searchParams.has(field)) canonical.set(field,url.searchParams.get(field));
        const current=reverse.get(url.pathname+'?'+canonical);
        const isAlkene=url.pathname===alcohol && url.searchParams.get('reaction')==='alkene';
        if(current?.related) related(current.related);
        else if(isAlkene) related(route.slug==='tert-butanol'?['waterAddition','mixed','leaving','e1']:['e1','secondary']);
        document.querySelectorAll('[data-ether-show]').forEach(el=>{
          el.hidden=!el.dataset.etherShow.split(' ').includes(current?.id);
        });
        if(url.href!==window.location.href) history.replaceState(history.state,'',url.href);
      };
    }
  }
  function createIndex() {
    const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s−–ー・()\-]/g,'')
      .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
    // Supplement the short model titles with the actual substrate and reagent names.
    const aliases={
      oxidation:'ジエチルエーテル Et2O 過酸化物 autoxidation 乙醚',
      oxonium:'ジエチルエーテル oxonium エーテル 塩形成',
      lewis:'ジエチルエーテル 三フッ化ホウ素',transfer:'トリエチルオキソニウム',
      methyl:'メチルイソプロピルエーテル MeOiPr 第二級',
      anisole:'メトキシベンゼン PhOMe anisole 苯甲醚',
      benzyl:'ベンジルフェニルエーテル PhCH2OPh benzyl',
      tertiary:'メチル tert-ブチルエーテル MTBE',leaving:'メチル tert-ブチルエーテル MTBE',
      excess:'メトキシエタン MeOEt',
      acid:'CH3OH',water:'2-メチル-1,2-エポキシブタン',hbr:'2-メチル-1,2-エポキシブタン',
      inversion:'CH3OH',meProp:'CH3OH',base:'CH3O-',meoProp:'CH3O-',
      etmg:'オキシラン ethylene oxide 环氧乙烷',lah:'水素化アルミニウムリチウム LAH',
      williamson:'tert-ブトキシド ヨードメタン CH3I MTBE NaH',
      competition:'tert-ブチルブロミド メトキシド NaH',ring:'4-ブロモブタン-1-オール NaH',
      close:'1-ブロモプロパン-2-オール NaH',stereo:'OH⁻ 水酸化物イオン',
      primary:'EtOH ethanol ジエチルエーテル',secondary:'iPrOH isopropanol',mixed:'EtOH tert-butanol',
      thf:'1,4-ブタンジオール',thp:'1,5-ペンタンジオール',
      mtbe:'MeOH イソブテン',peracid:'過酢酸 (Z)-2-ブテン cis',peracidE:'過酢酸 (E)-2-ブテン trans'
    };
    const entries=[];
    for(const [heading,items] of groups) {
      const category=heading.slice(3);
      for(const item of items) {
        const tags=[heading,item.title, item.terms,aliases[item.id],'第7章'];
        if(item.id==='etmg'||item.id==='etmgProp')tags.push('Grignard グリニャール試薬 格氏试剂');
        if(item.url.startsWith(root+'epoxide/'))
          tags.push('Epoxide 环氧化物',item.url.includes('mode=formation')?'エポキシドの合成':'エポキシドの開環');
        if(tags.join(' ').includes('プロピレンオキシド'))
          tags.push('1,2-エポキシプロパン propylene oxide 环氧丙烷');
        if(heading.startsWith('05'))tags.push('ウィリアムソン ウィリアムソン合成 威廉姆森');
        if(Number(heading.slice(0,2))>=5)tags.push('エーテルの合成');
        if(item.url.includes('reaction=intramolecular'))tags.push('環状エーテルの合成');
        entries.push({title:item.title,href:item.url,group:category,ref:'第7章',
          textOnly:item.textOnly,terms:tags.join(' '),codes:guideCodes(tags),index:tags.filter(Boolean).map(normalize)});
      }
    }
    function search(value) {
      const terms=value.split(/\s+/).map(normalize).filter(Boolean);
      if(!terms.length)return [];
      const query=terms.join('');
      return entries.filter(e=>terms.every(t=>guideMatch(e,t)))
        .sort((a,b)=>Number(normalize(b.title)===query)-Number(normalize(a.title)===query));
    }
    return {entries,search};
  }
  function index() {
    const input=document.getElementById('etherFilter');
    const directory=document.getElementById('etherDirectory');
    const panels=Array.from(directory.querySelectorAll('details'));
    bindGuideExpansion(document.getElementById('expandEther'),panels);

    const {entries,search}=pathways.merge(createIndex(),'ether');
    const finder=mountGuideSearch({input,directory,entries,search});
    // Preserve the old chapter bookmarks and show an explanation even if
    // the user opened it from a search that temporarily hid its parent.
    function revealSection(){
      if(finder.saved())return;
      const id=location.hash.slice(1);
      if(!id)return;
      const section=document.getElementById(id);
      if(!section)return;
      if(id==='epoxide-index'||id==='reaction-index'){
        finder.show(id==='epoxide-index'?'エポキシド':'',id==='reaction-index');
      }else if(directory.contains(section)){
        finder.show();
        const lesson=section.closest('details');
        if(lesson)lesson.open=true;
      }
      section.scrollIntoView({block:'start'});
    }
    revealSection();
    window.addEventListener('hashchange',revealSection);
    document.addEventListener('click',event=>{
      const a=event.target.closest('a');
      if(a&&a.href===location.href&&a.hash&&!event.ctrlKey&&!event.metaKey)revealSection();
    });
  }
  return {index,mount,related,createIndex};
})();
