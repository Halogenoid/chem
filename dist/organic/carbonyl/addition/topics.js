'use strict';

(() => {
  const headings = {
    carbon: '炭素求核剤の付加', nitrogen: '窒素求核剤の付加',
    oxygen: '酸素求核剤の付加', sulfur: '硫黄求核剤の付加',
    stereo: '立体選択性と Cram 則', conjugate: '1,2-付加と 1,4-共役付加'
  };
  for(const [key,[,title]] of Object.entries(carbonylCatalog)) headings[key]=title;
  const address = new URL(window.location.href);
  const key = address.searchParams.get('group');
  const group = Object.hasOwn(headings,key) ? key : 'carbon';
  const nav=document.querySelector('.topic-navigation');
  const subject=carbonylGuide.find(topic=>topic.groups.includes(group));
  const siblings=subject.groups.filter(key=>headings[key]);
  const short={carbon:'炭素',nitrogen:'窒素',oxygen:'酸素',sulfur:'硫黄',stereo:'立体選択性',alpha:'α 水素の反応',aldol:'アルドール反応',oxidation:'酸化・検出',reduction:'還元'};
  nav.hidden=siblings.length<=1;
  nav.replaceChildren(...siblings.map(key=>{
    const link=document.createElement('a');
    link.href='?group='+key;
    link.textContent=short[key]??headings[key];
    if(key===group)link.setAttribute('aria-current','page');
    return link;
  }));
  const routes = chapters.carbonylChapter = carbonylTopics[group];
  const bucket=(key,slug)=>carbonylOptionGroups[key]?.find(([,list])=>list.split(' ').includes(slug))?.[0];
  for(const route of routes){
    route.section=bucket(group,route.slug);
    for(const variant of route.variants??[])variant.section=bucket(route.slug,variant.substrate);
  }
  document.title = headings[group] + ' | Chem';
  document.getElementById('heading').textContent = headings[group];
  const sections = [...document.querySelectorAll('[data-for]')];
  const destinations = new Map();
  for (const [section, choices] of Object.entries(carbonylTopics)) {
    for (const choice of choices) destinations.set(choice.slug,section);
  }
  // Only show the next transformation or a close comparison. @ picks an exact example.
  const labels = {
    grignard:'グリニャール付加', lithium:'有機リチウム', cyanohydrin:'シアノヒドリン',
    acetylide:'アセチリド', crowding:'競争反応', nitrile:'ニトリルの加水分解',
    'nitrile@ester':'ニトリルのアルコール分解', 'nitrile@alanine':'アラニンへの加水分解',
    methacrylate:'メタクリル酸へ', 'methacrylate@ester':'メタクリル酸メチルへ', alkynol:'ビニルアセチレン',
    ammonia:'アンモニアの付加', imine:'イミン', enamine:'エナミン', oxime:'オキシム', hydrazone:'ヒドラゾン', strecker:'Strecker 反応',
    reverse:'加水分解', 'oxime-ez':'オキシムの E/Z', acidity:'酸の働き',
    hydrate:'水和の機構', hydrates:'水和しやすさ', acetal:'アセタール', cyclic:'環状ケタール',
    deprotect:'脱保護', protection:'ケトンの保護', diol:'ジオールの保護',
    bisulfite:'亜硫酸水素塩の付加', release:'付加物からの回収', thiol:'チオールの生成',
    thioacetal:'チオアセタール', desulfurize:'脱硫', 'desulfurize@water':'C=O の再生',
    cram:'Cram 則', hbond:'水素結合と攻撃面', position:'1,2 と 1,4', copper:'銅の効果',
    selectivity:'置換基の影響', halogen:'C=C への付加', aza:'アミンの共役付加', trans:'環の立体選択性'
  };
  const related = {
    grignard:'lithium crowding cram', 'grignard@ketone':'lithium@ketone crowding protection',
    lithium:'grignard cram acetylide', 'lithium@ketone':'grignard@ketone acetylide selectivity@chalcone',
    cyanohydrin:'nitrile nitrile@ester strecker', acetylide:'alkynol grignard@ketone',
    crowding:'grignard@ketone cram selectivity', nitrile:'cyanohydrin methacrylate',
    'nitrile@ester':'cyanohydrin methacrylate@ester', 'nitrile@alanine':'strecker cyanohydrin',
    methacrylate:'nitrile cyanohydrin', 'methacrylate@ester':'nitrile@ester cyanohydrin',
    alkynol:'acetylide lithium@ketone',
    ammonia:'imine strecker acidity', imine:'enamine reverse@imine acidity ammonia', enamine:'imine reverse@enamine aza',
    oxime:'oxime-ez hydrazone imine', hydrazone:'oxime imine acidity',
    strecker:'nitrile@alanine cyanohydrin ammonia', reverse:'imine enamine acidity',
    'reverse@enamine':'enamine imine acidity', 'oxime-ez':'oxime hydrazone', acidity:'imine enamine',
    hydrate:'hydrates acetal bisulfite', hydrates:'hydrate acetal', acetal:'deprotect@acetal cyclic hydrate',
    cyclic:'deprotect@cyclic protection diol', deprotect:'cyclic protection diol',
    'deprotect@acetal':'acetal hydrate', protection:'cyclic deprotect grignard@ketone',
    'protection@elimination':'cyclic deprotect position', diol:'cyclic deprotect protection',
    'cyanohydrin@acidic':'acidity nitrile strecker', 'cyanohydrin@basic':'nitrile hydrate',
    bisulfite:'release hydrate', release:'bisulfite hydrate', thiol:'thioacetal@chain thioacetal@ring',
    thioacetal:'desulfurize cyclic thiol', 'thioacetal@chain':'desulfurize@water acetal thiol',
    desulfurize:'thioacetal@ring cyclic', 'desulfurize@water':'thioacetal@chain deprotect@acetal',
    cram:'hbond grignard crowding', hbond:'cram cyanohydrin',
    position:'selectivity copper halogen aza',
    'position@water':'hydrate acetal aza', 'position@alcohol':'acetal hydrate aza',
    'position@acid':'aza halogen selectivity', 'position@enol':'trans aza copper',
    'position@direct':'grignard lithium selectivity', 'position@base':'copper trans aza',
    selectivity:'position copper crowding',
    copper:'position selectivity trans', halogen:'position aza', aza:'position@base imine enamine',
    trans:'copper@cu position@base cram'
  };
  labels['thioacetal@chain']='鎖状ジチオケタール';
  labels['thioacetal@ring']='環状ジチオケタール';
  for(const [,,rows] of Object.values(carbonylCatalog))
    for(const [slug,title,,,,targets] of rows){
      labels[slug]=title;
      related[slug]=targets;
    }
  for(const [slug,extra] of Object.entries({
    position:'michael','position@base':'michael','position@enol':'enol',aza:'michael',trans:'michael',
    oxime:'beckmann','oxime-ez':'beckmann',hydrazone:'deoxy@wolff','protection@elimination':'favorskii',
    cram:'hydride',desulfurize:'deoxy',grignard:'cyano@grignard',nitrile:'cyano',imine:'directed@imine',
    copper:'acyl@cuprate',crowding:'enol'
  })) related[slug]+=' '+extra;
  labels['deoxy@wolff']='Wolff–Kishner 還元';
  labels['cyano@grignard']='ニトリルからケトンへ';
  labels['acyl@cuprate']='酸塩化物と有機銅';
  Object.assign(labels,{
    'acidity@weak':'弱酸と脱水','michael@major':'多置換側（64%）','michael@minor':'少置換側（36%）',
    'michael@beta-cl':'β-Cl の脱離','aldol@base':'C 末端からの付加','aldol@oxygen':'O 末端からの付加',
    'directed@imine':'イミンを使う縮合','oxidize@air':'ラジカル連鎖','oxidize@peracid':'過酸から安息香酸へ',
    'acyl@capture':'Cl の付加','acyl@eliminate':'H の脱離','cyano@stephen':'Stephen 還元',
    'hydride@lialh4-ketone':'LiAlH₄ の四中心','hydride@nabh4-ketone':'NaBH₄ との比較',
    'hydride@lialh4-aldehyde':'LiAlH₄ の四中心','hydride@nabh4-aldehyde':'NaBH₄ との比較'
  });
  Object.assign(related,{
    'acidity@weak':'imine reverse@imine directed@imine',
    'michael@major':'michael@minor michael@beta-cl regio enol',
    'michael@minor':'michael@major michael@beta-cl regio enol',
    'michael@beta-cl':'michael@major position@base enol',
    'aldol@base':'aldol@oxygen enol cross intra michael',
    'aldol@oxygen':'aldol@base enol acetal',
    'directed@imine':'acidity@weak reverse@imine cyano@grignard aldol@base',
    'oxidize@air':'oxidize@peracid baeyer identify',
    'oxidize@peracid':'oxidize@air baeyer cannizzaro',
    'acyl@capture':'acyl@eliminate acyl@cuprate position',
    'acyl@eliminate':'acyl@capture acyl@cuprate michael',
    'cyano@grignard':'cyano@stephen reverse@imine grignard nitrile',
    'cyano@stephen':'cyano@grignard reverse@imine acyl',
    'hydride@lialh4-ketone':'hydride@nabh4-ketone borane cram acyl',
    'hydride@lialh4-aldehyde':'hydride@nabh4-aldehyde borane cram acyl',
    'hydride@nabh4-ketone':'hydride@lialh4-ketone borane cram acyl',
    'hydride@nabh4-aldehyde':'hydride@lialh4-aldehyde borane cram acyl',
    borane:'hydride@lialh4-ketone hydrogen mpv'
  });
  Object.assign(labels,{
    vinylogy:'イソホロンの環化','aldol@acetone':'アセトンの自己付加','alphax@protected':'保護して臭素化',
    'haloform@ethanol':'エタノールの検出','haloform@i':'アセトンの検出','acyl@al':'アルデヒドで止める',
    'acyl@excess':'過還元','acyl@amide':'アミド経由の合成','directed@ring-lda':'LDA・少置換側','directed@ring-et3n':'Et₃N・多置換側',
    'directed@silyl':'鎖状の向山反応','hydride@cram-major':'ケトンの主生成物','hydride@cram-minor':'ケトンの副生成物',
    'hydride@retained-ester':'エステルを残す','hydride@mono-eq':'2-Me・OH 赤道方向','hydride@mono-ax':'2-Me・OH 軸方向',
    'hydride@tri-eq':'3,3,5-Me₃・OH 赤道方向','hydride@tri-ax':'3,3,5-Me₃・OH 軸方向',
    'hydride@equatorial':'OH 赤道方向（88%）','hydride@axial':'OH 軸方向（12%）',
    'regio@kinetic':'速度論支配','regio@equilibrium':'熱力学支配','identify@silver':'銀鏡反応',
    'grignard@ketone':'ケトンへの付加'
  });
  Object.assign(related,{
    'acetal':'deprotect@acetal cyclic hydrate alphax@protected',
    'alphax@protected':'acetal deprotect@acetal enol',
    'hydrate@acid':'hydrates acetal bisulfite ethanolOx',
    'hydrate@base':'hydrates acetal bisulfite permanganateEtOH',
    'crowding':'grignard@ketone cram selectivity enol grignardOverview',
    'protection@ester':'cyclic deprotect@cyclic grignard@ketone grignardOverview',
    'haloform@ethanol':'haloform@i alphax identify@silver compareJones','haloform@i':'haloform@ethanol alphax identify',
    'identify':'oxidize haloform@ethanol cannizzaro',
    'aldol@acetone':'vinylogy aldol@base intra michael','intra':'vinylogy aldol michael directed',
    'michael':'position@base enol aldol vinylogy',
    'directed':'regio cross directed@ring-lda directed@ring-et3n',
    'directed@ring-lda':'directed@ring-et3n regio@kinetic directed@silyl michael@minor',
    'directed@ring-et3n':'directed@ring-lda regio@equilibrium directed@silyl michael@major',
    'regio@kinetic':'directed@ring-lda enol alphax','regio@equilibrium':'directed@ring-et3n enol alphax',
    'hydride@cram-major':'hydride@cram-minor cram hbond','hydride@cram-minor':'hydride@cram-major cram hbond',
    cram:'hydride@cram-major hbond grignard crowding',
    'hydride@retained-ester':'acyl@al acyl@excess protection hydride@lialh4-ketone',
    'hydride@equatorial':'hydride@axial hydride@tri-eq hydride@mono-eq',
    'hydride@axial':'hydride@equatorial hydride@tri-ax hydride@mono-ax',
    'hydride@tri-eq':'hydride@tri-ax hydride@mono-eq hydride@equatorial',
    'hydride@tri-ax':'hydride@tri-eq hydride@mono-ax hydride@axial',
    'hydride@mono-eq':'hydride@mono-ax hydride@tri-eq hydride@equatorial',
    'hydride@mono-ax':'hydride@mono-eq hydride@tri-ax hydride@axial',
    'acyl@al':'acyl@excess hydride@retained-ester acyl@amide cyano@stephen',
    'acyl@excess':'acyl@al hydride@retained-ester hydride@lialh4-aldehyde',
    'acyl@amide':'cyano@stephen reverse@imine acyl@al',
    'cyano@stephen':'acyl@amide cyano@grignard reverse@imine acyl',
    'grignard':'lithium crowding cram cyano@grignard grignardOverview',
    'grignard@ketone':'lithium@ketone crowding protection grignardOverview'
  });
  Object.assign(labels,{
    'borane@enone':'イソホロンの還元','hydrogen@enone':'共役エノンの水素化','metal@enone':'金属で共役還元',
    'michael@twice':'アセチルアセトンの二重付加','michael@malonate-twice':'マロン酸エステルの二重付加',
    'michael@nitro':'ニトロ化合物の付加','michael@ethanal':'アセトアルデヒドの付加',
    'aldol@base':'アセトアルデヒドの自己付加','cross@benzal':'一度目の縮合','cross@double':'二度目の縮合',
    'cross@acetone-donor':'アセトンが供与体','cross@ethanal-donor':'アセトアルデヒドが供与体',
    'enol@ring-d':'環の H/D 交換','enol@exchange':'アセトンの H/D 交換',
    'acyl@acetylene':'アセチレンへの付加','acyl@alkynyl':'アセチリドによる置換',
    'aryl@acylal':'二酢酸エステル経由','aryl@bromo':'臭素化と加水分解'
  });
  Object.assign(related,{
    'borane@enone':'vinylogy hydrogen@enone borane','hydrogen@enone':'borane@enone metal@enone position',
    'michael@twice':'michael@malonate-twice michael@ethanal michael@nitro',
    'michael@malonate-twice':'michael@twice michael@ethanal michael',
    'michael@nitro':'michael@ethanal michael@twice enol',
    'michael@ethanal':'michael@nitro michael@malonate-twice aldol@base',
    'cross@benzal':'cross@double cross@acetone-donor aldol@acetone',
    'cross@double':'cross@benzal aldol@acetone vinylogy',
    'cross@acetone-donor':'cross@ethanal-donor aldol@base aldol@acetone position',
    'cross@ethanal-donor':'cross@acetone-donor aldol@base aldol@acetone',
    'enol@ring-d':'enol@exchange regio michael@major michael@minor',
    'enol@exchange':'enol@ring-d regio alphax',
    'acyl@acetylene':'acyl@alkynyl acyl@capture position',
    'acyl@alkynyl':'acyl@acetylene acetylide acyl@cuprate',
    'aryl@acylal':'aryl@bromo acetal oxidize',
    'aryl@bromo':'aryl@acylal aryl oxidize'
  });
  related.vinylogy+=' borane@enone';
  related.baeyer+=' oxidize@peracid';

  // Start indexes on one continuous timeline. Keep short paths ungrouped.
  const phases={
    'enol@ring-d':[[0,'C2'],[3,'C6・1 個目'],[7,'C6・2 個目']],
    'michael@twice':[[0,'一回目'],[3,'二回目']],
    'michael@malonate-twice':[[0,'一回目'],[3,'二回目']],
    'cannizzaro@intra':[[0,'不均化'],[3,'酸性処理'],[5,'環化']],
    vinylogy:[[0,'縮合'],[3,'環化'],[5,'互変異性化']],
    'directed@ring-et3n':[[0,'シリル化'],[2,'付加'],[5,'後処理']],
    'directed@ring-lda':[[0,'シリル化'],[4,'付加'],[7,'後処理']],
    'acyl@excess':[[0,'アルデヒド'],[2,'過還元'],[4,'後処理']],
    'acyl@amide':[[0,'アミド'],[3,'イミン'],[6,'加水分解'],[10,'C–N 切断']],
    'protection@ester':[[0,'保護'],[7,'グリニャール付加','addition'],[13,'脱保護']],
    haloform:[[0,'三回の置換'],[8,'付加と開裂']],
    'haloform@ethanol':[[0,'酸化'],[2,'三回の置換'],[10,'付加と開裂']],
    'acidity@weak':[[0,'付加'],[3,'脱水']],
    'directed@imine':[[0,'イミン化'],[5,'C–C 形成'],[10,'加水分解'],[17,'脱水']],
    beckmann:[[0,'転位'],[2,'水の付加'],[5,'互変異性化']],
    'cyano@stephen':[[0,'還元'],[3,'加水分解'],[7,'C–N 切断']],
    'cyano@grignard':[[0,'C–C 形成'],[3,'加水分解'],[7,'C–N 切断']]
  };
  // The selected option can be longer than a single line on a phone.
  // Keep the native control for VoiceOver, touch and keyboard input.
  const wrapChoice=(id)=>{
    const select=document.getElementById(id);
    if(!select?.parentElement)return ()=>{};
    const box=document.createElement('div'),text=document.createElement('span');
    box.className='choice-wrap';
    text.setAttribute('aria-hidden','true');
    select.before(box);box.append(select,text);
    return value=>{text.textContent=value;};
  };
  const showRoute=wrapChoice('route'),showVariant=wrapChoice('condition');
  const panel=document.getElementById('insight');
  function info(slug) {
    const data=Ch10.entries[slug];
    panel.hidden=!data;
    panel.replaceChildren();
    if(!data) return;
    function node(tag,text){
      const item=document.createElement(tag);
      item.textContent=text;
      return item;
    }
    panel.append(node('h2',data.question),node('p',data.lead));
    if(data.rows?.length) {
      const dl=document.createElement('dl');
      for(const [term,meaning] of data.rows) dl.append(node('dt',term),node('dd',meaning));
      panel.append(dl);
    }
  }
  const links = document.getElementById('relatedLinks');
  const comparisons={
    compareJones:['別条件と比較（Jones 酸化）',carbonylShortcuts.ethanolOx[1]],
    permanganateEtOH:['エタノールの酸化（KMnO₄）','/organic/alcohol/oxidation/?reaction=kmno4&substrate=ethanol']
  };
  function showRelated(slug, substrate) {
    info(slug);
    const targets = related[slug+'@'+substrate] ?? related[slug];
    links.replaceChildren(...targets.split(' ').map(key => {
      const [reaction,example] = key.split('@');
      const params = new URLSearchParams({group:destinations.get(reaction), reaction});
      if (example) params.set('substrate',example);
      const link = document.createElement('a');
      const external=comparisons[reaction] ?? carbonylShortcuts[reaction];
      link.href = external?.[1] ?? '?' + params;
      const label = external?.[0] ?? labels[key] ?? labels[reaction];
      const michaelRatio = slug !== 'michael' && (key === 'michael@major' || key === 'michael@minor');
      link.textContent = michaelRatio ? 'Michael 付加・' + label : label;
      return link;
    }));
    const routes={pinacol:['pinacol-shift','periodate'],acetylide:['acetylide-sn2','dienes'],alkynol:['dienes'],hydrazone:['dnph'],oxime:['dnph'],identify:['dnph','metals'],ammonia:['hmt'],acetal:['vinylon'],intra:['aldol-ring'],beckmann:['beckmann-more','industry-co'],aryl:['nbs'],cleavage:['ozone']};
    for(const id of routes[slug]??[]){
      const next=pathways.byId[id],anchor=document.createElement('a');
      anchor.href=next.href;anchor.textContent=next.title;links.append(anchor);
    }
    const guide=({
      lithium:['有機リチウム試薬の調製','substitution-elimination/#organolithium'],
      copper:['有機銅試薬の調製','substitution-elimination/#organocopper'],
      enol:['α 水素の酸性','reaction-guide/#carbon']
    })[slug];
    if(guide){
      const anchor=document.createElement('a');
      anchor.textContent=guide[0];
      anchor.href='/organic/'+guide[1];
      links.append(anchor);
    }
    const acidTarget=({
      'enol@acid':['β-ケト酸の脱炭酸','reactions/?reaction=beta-keto'],
      'oxidize@acid':['カルボン酸の合成','#oxidation'],
      'nitrile@acid':['ニトリルの塩基性加水分解','reactions/?reaction=nitrile'],
      'acyl@rosenmund':['酸塩化物の合成','reactions/?reaction=chloride'],
      'borane@borane':['カルボン酸のボラン還元','reactions/?reaction=borane'],
      'lithium@ketone':['カルボン酸と MeLi','reactions/?reaction=lithium'],
      'hydride@lialh4-aldehyde':['カルボン酸からの還元','reactions/?reaction=lah']
    })[slug+'@'+substrate];
    if(acidTarget){
      const link=document.createElement('a');
      link.href='/organic/carboxylic-acids/'+acidTarget[1];
      link.textContent=acidTarget[0];
      links.append(link);
    }
    if (slug === 'enol' && substrate === 'acid') {
      const link = document.createElement('a');
      link.href = '/organic/addition/?reaction=yne-water';
      link.textContent = 'プロピンの水和からアセトンへ';
      links.append(link);
    }
    if(slug==='hydride' && /^(nabh4|lialh4)-(aldehyde|ketone)$/.test(substrate)){
      const [reaction,example]=substrate.split('-');
      const link=document.createElement('a');
      link.textContent='アルコールの合成で見る';
      link.href='/organic/alcohol/reduction/?'+new URLSearchParams({reaction,substrate:example});
      links.append(link);
    }
  }

  const single = routes.length === 1;
  if (single) {
    const field = document.getElementById('reactionField');
    field.hidden = true;
    const description = document.createElement('p');
    description.className = 'chem';
    description.textContent = routes[0].name;
    field.before(description);
  }
  // Keep links to individual models shareable after changing either selector.
  let active;
  for (const route of routes) {
    for (const variant of route.variants ?? [route]) {
      variant.phases = phases[route.slug+'@'+variant.substrate] ?? phases[route.slug];
      variant.showStep = () => {
        if (active === variant) return;
        if (active) {
          address.searchParams.delete('phase');
          address.searchParams.set('group', group);
          address.searchParams.set('reaction',route.slug);
          if (variant.substrate) address.searchParams.set('substrate',variant.substrate);
          else address.searchParams.delete('substrate');
          history.replaceState(null,'',address);
        }
        active = variant;
        showRoute(route.name);
        showVariant(variant.name);
        // Keep the URL and the directory marker in sync for old or invalid links.
        if (address.searchParams.get('group')!==group ||
            (address.searchParams.has('reaction') && address.searchParams.get('reaction')!==route.slug) ||
            (address.searchParams.has('substrate') && address.searchParams.get('substrate')!==variant.substrate)) {
          address.searchParams.set('group',group);
          address.searchParams.set('reaction',route.slug);
          if(variant.substrate)address.searchParams.set('substrate',variant.substrate);
          else address.searchParams.delete('substrate');
          history.replaceState(null,'',address);
        }
        document.title=(route.variants?variant.name+' | ':'')+(labels[route.slug]??route.name)+' | '+headings[group]+' | Chem';
        showRelated(route.slug, variant.substrate);
        for (const section of sections) {
          const applies = section.dataset.for.split(' ');
          section.hidden = !applies.includes(route.slug) && !applies.includes(route.slug+'@'+variant.substrate);
        }
      };
    }
  }
})();
