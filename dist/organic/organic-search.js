'use strict';
// The directory reuses the chapter indexes. No animation data is loaded here.
function createOrganicIndex(commonTopics=[]){
  const mechanism='/organic/substitution-elimination/';
  const halides='ハロゲン化アルキル';
  const organometallics='有機金属試薬';
  const metals=[
    {title:organometallics,href:mechanism+'#organometallics',terms:'金属との反応 極性 有机金属试剂 organometallic reagents',textOnly:true},
    {title:'グリニャール試薬｜調製から酸性処理まで',href:'/organic/grignard/',terms:'グリニャール反応 グリニア試薬 Grignard 格氏试剂 RMgX EtMgBr アルコールの合成 ブロモエタン Mg アセトアルデヒド 2-ブタノール エチルマグネシウムブロミド 水 カルボニル 求核付加'},
    {title:'有機リチウム試薬',href:mechanism+'#organolithium',terms:'リチウム 調製 RLi EtLi MeLi PhLi 有机锂 organolithium',textOnly:true},
    {title:'有機銅試薬',href:mechanism+'#organocopper',terms:'ギルマン試薬 ジアルキル銅リチウム R2CuLi Me2CuLi CuI 有机铜 吉尔曼 Gilman cuprate organocopper 1,4-付加 共役付加 カップリング 偶联',textOnly:true}
  ].map(e=>({...e,group:organometallics,terms:halides+' 卤代烃 有机金属 '+e.terms}));
  const models=[
    ['SN2','sn2','背面攻撃 立体反転 2-ブロモブタン NaI I⁻ ヨウ化物 アセトン Walden 亲核取代'],
    ['SN1＋転位','sn1-carbocation-rearrangement','カルボカチオン 1,2-ヒドリド転位 2-ブロモ-3-メチルブタン 2-メチル-2-ブタノール 水 H2O 重排 亲核取代'],
    ['E2','e2','アンチペリプラナー 強塩基 β-H エトキシド EtO⁻ 2-ブロモブタン 2-ブテン anti-periplanar 消除'],
    ['E1','e1','カルボカチオン 2-ブロモ-2-メチルプロパン 2-メチルプロペン 水 加熱 β-H 消除']
  ].map(([title,page,terms])=>({title,href:mechanism+page+'/',terms:halides+' 卤代烃 '+terms,
    group:title.startsWith('S')?'求核置換反応':'脱離反応',ref:'OpenStax 第11章',explanationAnchor:'#caption'}));
  const comparisons=[
    ['SN1 と SN2 の比較','substitution','求核置換反応 立体配置 反転'],
    ['E1 と E2 の比較','elimination','脱離反応 β-H 塩基 配座']
  ].map(([title,id,terms])=>({title,href:mechanism+'#'+id,terms:halides+' '+terms,group:id==='substitution'?'求核置換反応':'脱離反応',textOnly:true}));
  const references=[
    ['有機反応の基礎因子','reaction-guide/','早見表 反応予測 反应预测速查表 有机反应的基本因素 key factors in organic reactions reaction prediction guide'],
    ["有機反応の選択性", "selectivity/", "selectivity 选择性 選択性"],
    ["化学選択性", "selectivity/#chemical", "NaBH4 LiAlH4 還元 化学选择性 chemoselectivity"],
    ["位置選択性", "selectivity/#region", "区域选择性 位置选择性 马氏规则 Markovnikov Zaitsev Hofmann エポキシド regioselectivity"],
    ["立体選択性", "selectivity/#stereo", "立体选择性 stereoselectivity 面选择性 面選択性 立体障害 Re Si syn anti cis trans エナンチオ ジアステレオ"],
    ["立体特異性", "selectivity/#specific", "立体专一性 stereospecificity 2-ブテン syn anti cis trans Br2 OsO4 meso メソ ラセミ 外消旋 内消旋"],
    ["反応経路の競合", "selectivity/#competition", "SN1 SN2 E1 E2 反应路径竞争 消除 取代 competition"],
    ["速度論支配と熱力学支配", "selectivity/#control", "速度論 熱力学 动力学 热力学 kinetic thermodynamic control ブタジエン"],
    ["触媒表面での付加", "selectivity/#surface", "H2 Pd Pt Ni syn 接触水素化 加氢"],
    ["協奏的な付加", "selectivity/#concert", "四中心遷移状態 四中心过渡态 BH3 syn 硼氢化 hydroboration OsO4 KMnO4"],
    ["架橋中間体と背面攻撃", "selectivity/#bridge", "anti Br2 卤代醇 溴鎓离子 bromonium ハロヒドリン"],
    ["平面状のカルボカチオン", "selectivity/#planar", "HBr 水和 HX carbocation"],
    ["環状アルケンの面選択性", "selectivity/#faces", "steric hindrance 面选择性 环烯烃 立体障害 Re Si"],
    ['複雑な置換基の命名法','notation/naming/#branches','复杂支链 複雑な側鎖 枝分かれ 分岐 bis tris tetrakis iso sec tert neo butan-2-yl branched substituents'],
    ['有機化合物の命名法','notation/naming/','IUPAC nomenclature naming 命名 主鎖 主链 番号 置換基 取代基 接尾辞 官能基 3-メチルブタン-2-オール 有机命名'],
    ['構造式の読み方','notation/#formulas','有機分子の構造と表記 骨格式 2-ブタノール 结构式'],
    ['試薬・溶媒の略号','symbols/#reagents','化学の略号・記号 試薬 溶媒 缩写 试剂 溶剂'],
    ['置換基・原子団の略号','symbols/#groups','構造式 略記号 R Ar Me Et Pr Bu Ph Bn Ac Bz OMe OEt OAc Ts OTs TMS メチル フェニル ベンジル tert-Bu'],
    ['α 炭素・β 炭素と α 水素','notation/#positions','α位 β位 α-H β-H α碳 α氢 α carbon β carbon'],
    ['炭素の分類','notation/#degree','第一級 第二級 第三級 第四級 一級 二級 三級'],
    ['ギリシャ文字一覧','symbols/#greek','Greek 希腊字母'],
    ['脱離基','reaction-guide/#leaving','早見表 I Br Cl F トシラート OTs leaving group 离去基团'],
    ['求核性と塩基性の違い','reaction-guide/#nucleophile','早見表 求核剤と塩基 求核性と塩基性 親核性 N3 EtO tBuO tert-BuO H2O 親核 亲核剂 亲核性 碱性 nucleophile nucleophilicity basicity'],
    ['溶媒','reaction-guide/#solvent','早見表 極性 非プロトン性 水 アセトン メタノール DMSO DMF 溶剂 solvent'],
    ['立体障害','reaction-guide/#stereochemistry','早見表 立体効果 かさ高い steric hindrance 空间位阻'],
    ['二級炭素でも SN2 は起こる？','reaction-guide/#secondary','早見表 判断例 反応の予測 反应预测 reaction prediction 2-ブロモブタン NaI アセトン tert-BuOK E2']
  ].map(([title,url,terms])=>({title,href:'/organic/'+url,terms,textOnly:true}));
  const families=simpleGuideIndex([
    {title:'アルデヒド',terms:'Aldehydes RCHO 醛',href:'/organic/aldehyde/',textOnly:true},
    {title:'ケトン',terms:'Ketones 酮',href:'/organic/ketone/',textOnly:true}
  ]);
  const chapters=[
    [halides,simpleGuideIndex([...models,...comparisons,...metals])],
    ['共通内容',simpleGuideIndex([...references,...acidBaseGuides,...compoundIndex])],
    ['反応・化合物',simpleGuideIndex([
      {title:halides,terms:'ハロゲン化炭化水素 ハロゲン化アルキル ハロゲン化物 置換・脱離 卤代烃 卤代烷 Halogenated Hydrocarbons Alkyl halides',href:mechanism,textOnly:true,resultType:'目次'},
      {title:'アルケン',terms:'Alkenes C=C 烯烃',href:'/organic/alkene/',textOnly:true,resultType:'目次'},
      {title:'アルキン',terms:'Alkynes C≡C 炔烃',href:'/organic/alkyne/',textOnly:true,resultType:'目次'}
    ])],
    ...Object.entries(pathways.names).map(([id,title])=>[title,simpleGuideIndex([
      ...additionCatalog.filter(e=>e.family===id),
      ...pathways.list.filter(e=>e.family===id)
    ])]),
    ['アルコール',createAlcoholIndex()],
    ['エーテル',EtherNav.createIndex()],
    ['カルボニル基',families],
    ['カルボニル基',createCarbonylIndex()],
    ['反応・化合物',simpleGuideIndex([
      {title:'カルボン酸',terms:'Carboxylic acids RCOOH 羧酸',href:'/organic/carboxylic-acids/',textOnly:true,resultType:'目次'}
    ])],
    ['カルボン酸',createAcidIndex()]
  ];
  // Promote one definition for a complete abbreviation. Prefixes, names and
  // multi-word searches still use the ordinary reaction index.
  const definitions = new Map();
  for(const entry of [...substituentIndex, ...compoundIndex]){
    for(const ab of entry.title.split('｜')[0].split(', ')) definitions.set(guideKey(ab), entry);
  }
  for(const [alias,ab] of [['tert-Bu','t-Bu'],['sec-Bu','s-Bu'],['LiAlH4','LAH'],
      ['TEA','Et₃N'],['tert-BuOK','t-BuOK'],['KOtBu','t-BuOK'],['DIBAL','DIBAL-H']]){
    definitions.set(guideKey(alias),definitions.get(guideKey(ab)));
  }
  function collect(query){
    // Searching for the directory itself returns its four direct destinations.
    if (query && commonTopics.length && ['共通内容','通用知识','共同内容','coreconcepts'].includes(guideKey(query))) {
      return commonTopics;
    }
    const found=new Map();
    for(const [chapter,source] of chapters){
      for(const entry of query?source.search(query):source.entries){
        // The alcohol directory also links to the acid models.
        if(chapter==='アルコール' && entry.href.startsWith('/organic/carboxylic-acids/'))continue;
        // The carbonyl guide's default Grignard model is the aldehyde example.
        if(entry.slug==='grignard'&&found.has(entry.href+'&substrate=aldehyde'))continue;
        if(found.has(entry.href))continue;
        // Keep the full listings under their original chapters and include direct
        // links to the Grignard addition phase and the ethanol iodoform example.
        if(!query && chapter==='アルコール' &&
           (entry.section==='acetal'||entry.href.startsWith('/organic/ether/')))continue;
        if(entry.href.endsWith('reaction=protection&substrate=ester') &&
           found.has(entry.href+'&phase=addition'))continue;
        let origin=chapter;
        if(entry.href==='/organic/grignard/')origin=halides;
        else if(entry.href.startsWith('/organic/alcohol/dehydration/')&&!entry.href.includes('reaction=alkene'))origin='アルコール・エーテル';
        else if(entry.href.startsWith('/organic/alcohol/'))origin='アルコール';
        else if(entry.href.startsWith('/organic/ether/epoxide/'))origin='エーテル';
        else if(entry.href.startsWith('/organic/carbonyl/addition/'))origin=entry.section==='grignard'?'グリニャール試薬・カルボニル基':'カルボニル基';
        else if(entry.href.startsWith('/organic/notation/'))origin='共通内容';
        let group=entry.section==='grignard'||entry.title.startsWith(entry.group+'｜')?'':entry.group?.replace(/^カルボン酸の/,'');
        if(entry.href.startsWith('/organic/addition/'))group=group.replace(origin+'の','');
        found.set(entry.href,{...entry,group,chapter:origin});
      }
    }
    const list=[...found.values()];
    if(query){
      const key=guideKey(query);
      const rank=e=>{
        const title=guideKey(e.title);
        if(title===key)return 0;
        if(title.startsWith(key))return 1;
        if(e.href==='/organic/grignard/'&&['grignard','ぐりにゃる試薬','格氏','格氏试剂','rmgx'].includes(key))return 1;
        return e.textOnly?3:2;
      };
      list.sort((a,b)=>rank(a)-rank(b));
      const raw=query.trim().normalize('NFKC');
      const exact=raw==='pH'||/\s/.test(raw)?null:definitions.get(key);
      if(exact){
        const isGroup=exact.href.includes('#group-');
        // For a group symbol, check the original spelling in the chemical
        // names and formulas. Ph occurs in PhOH and PPh₃, but not in pH or phase.
        const symbol=exact.title.split('｜')[0].split(', ')[0];
        const pattern=isGroup && new RegExp(symbol+'(?![a-z])');
        const rest=list.filter(e=>{
          if(e.href===exact.href)return false;
          if(!isGroup)return true;
          if(e.href.endsWith('#groups'))return false;
          const source=[e.title,e.terms,e.group,e.equation].join(' ').normalize('NFKC');
          return pattern.test(source) || (symbol==='Ph' && /phenyl|フェニル|苯基/i.test(source));
        });
        return [{...exact,definition:true,chapter:'共通内容'}, ...rest];
      }
    }
    return list;
  }
  return {entries:collect(''),search:collect};
}
if(typeof document!=='undefined'){
  function followCommonBookmark(){
    if(location.hash==='#common')document.getElementById('common').open=true;
  }
  followCommonBookmark();
  window.addEventListener('hashchange',followCommonBookmark);
  const topics=[...document.querySelectorAll('#common .common-topics > a')].map(link=>({
    title:link.querySelector('strong').firstChild.textContent.trim(),
    href:link.getAttribute('href'),textOnly:true,resultType:'共通内容',directoryItem:true
  }));
  mountGuideSearch({
    input:document.getElementById('organicFilter'),
    directory:document.getElementById('organicDirectory'),
    ...createOrganicIndex(topics)
  });
}
