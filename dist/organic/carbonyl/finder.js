'use strict';
function createCarbonylIndex(){
  const names=typeof carbonylTopics==='undefined'?carbonylNames:Object.fromEntries(
    Object.entries(carbonylTopics).flatMap(([group,routes])=>routes.map(r=>[r.slug,[group,r.name,
      Object.fromEntries((r.variants??[]).map(v=>[v.substrate,v.name]))]])));
  const groups=Object.fromEntries(carbonylGuide.flatMap(section=>section.groups.map(key=>[key,section])));
  const shortcuts={...carbonylShortcuts};
  for(const [id,title] of Object.entries({formaldehyde:'ホルムアルデヒド',acetaldehyde:'アセトアルデヒド',acetone:'アセトン',cyclohexanone:'シクロヘキサノン'}))
    shortcuts[id]=[title,'/organic/carbonyl/industry/#'+id];
  const metadata=Object.fromEntries(Object.entries(carbonylCatalog).flatMap(([group,[,title,items]])=>
    items.map(([id,label,en,pages,words])=>[id,{title,label,en,pages,words}])));
  const sections={carbon:'炭素求核剤',nitrogen:'窒素求核剤',oxygen:'酸素求核剤',sulfur:'硫黄求核剤',stereo:'立体選択性',conjugate:'共役系への付加'};
  const entries=[];
  const aliases={
    grignard:'Grignard 格氏 格氏试剂 RMgX グリニャール試薬 亲核加成',lithium:'RLi 有机锂',cyanohydrin:'HCN cyanohydrin 氰醇',nitrile:'nitrile ニトリル 腈',
    imine:'imine Schiff 塩基 シッフ 亚胺',enamine:'enamine 烯胺',oxime:'oxime 肟',hydrazone:'hydrazone 腙',strecker:'ストレッカー 氨基酸',
    hydrate:'hydrate 水合',acetal:'acetal hemiacetal 缩醛',cyclic:'ketal 缩酮',protection:'protect 保護基 保护',cram:'クラム 立体 构型 2.5:1 (S)-2-苯基丁醛 phenylbutanal',
    acetylide:'acetylide 炔化物 炔钠',alkynol:'乙烯基乙炔',ammonia:'氨 ammonia',hbond:'水素結合 氢键 Cram rule',
    acidity:'酸性度 弱酸 强酸',deprotect:'脱保护 水解',diol:'甘油 glycerol グリセリン',
    methacrylate:'甲基丙烯酸',halogen:'亲电加成 卤素',aza:'胺 1,4',selectivity:'选择性 立体障害',
    trans:'反式 外消旋', reverse:'亚胺水解 水解',regio:'α位 位置选择',vinylogy:'乙烯插入 丙酮 异佛尔酮 插烯规则',
    thioacetal:'thioacetal 硫缩醛',bisulfite:'bisulfite 亜硫酸 亚硫酸氢钠',position:'conjugate addition 共役付加 共轭加成 α,β-不飽和 α,β-不饱和 α,β-不飽和カルボニル化合物 ペント-3-エン-2-オン',copper:'Gilman CuBr 銅 有机铜'
  };
  function normalize(text){
    return text.normalize('NFKC').toLowerCase().replace(/[∶：]/g,':').replace(/[，、]/g,',').replace(/alpha|アルファ/g,'α').replace(/beta|ベータ/g,'β').replace(/[()（）]/g,'').replace(/[\s–—･・‒−-]/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
  }
  // Resolve a specific reagent or named method directly to its example.
  // Variant aliases supplement the names shown by the model selectors.
  const examples={
    grignard:[['aldehyde','アセトアルデヒドと EtMgBr','乙醛 aldehyde acetaldehyde'],['ketone','アセトンと EtMgBr','丙酮 ketone acetone']],
    cyanohydrin:[['acidic','酸性でのシアノヒドリン形成','酸性 HCN'],['basic','塩基性での逆反応','碱性']],
    protection:[['elimination','保護して E2 脱離','E2 消除'],['ester','ケトンを保護してエステルへ付加','酯基 格氏试剂 グリニャール試薬 RMgX Grignard']],
    bisulfite:[['acetone','ケトンの収率比較','丙酮 56.2%'],['cyclic','シクロヘキサノンの付加','环己酮 35%']],
    position:[['enol','エノールを経由する共役付加','互变异构'],['water','水の共役付加','水合'],['alcohol','アルコールの共役付加','甲醇']],
    copper:[['cubr','CuBr による 1,4-付加','CuBr'],['cu','有機銅の共役付加','Gilman ギルマン Me₂CuLi 有机铜']],
    selectivity:[['phenyl','PhMgBr の付加','PhMgBr'],['ethyl','EtMgBr の付加','EtMgBr'],['chalcone','カルコンと PhLi','カルコン PhLi 查尔酮']],
    crowding:[['base','かさ高い試薬とエノラート形成','i-PrMgBr'],['reduce','グリニャール試薬による還元','t-BuMgBr']],
    hydrates:[['chloral','クロラールの水和','三氯乙醛 chloral']],
    halogen:[['hoBr','ブロモヒドリンの生成','HOBr 溴醇']],
    acidity:[['weak','弱酸によるイミン形成','弱酸 氢键 弱酸催化 亚胺 水素結合 weak acid'],['excess','アミンのプロトン化','強酸 强酸']],
    michael:[
      ['major','2-メチルシクロヘキサノンの多置換側','多取代 64% 64:36 64∶36 2-甲基环己酮 2-methylcyclohexanone'],
      ['minor','2-メチルシクロヘキサノンの少置換側','少取代 36%'],
      ['beta-cl','β-クロロ受容体の付加と脱離','β-ハロ β-Cl β卤代 β氯代 卤代受体 β-chloro addition elimination'],
      ['twice','アセチルアセトンとアクリロニトリル','乙酰丙酮 丙烯腈 acrylonitrile シアノエチル化 连续加成'],
      ['malonate-twice','マロン酸ジエチルとアクリロニトリル','丙二酸二乙酯 丙烯腈 diethyl malonate acrylonitrile シアノエチル化 连续加成'],
      ['nitro','2-ニトロプロパンとアクリル酸メチル','硝基丙烷 丙烯酸甲酯 nitropropane methyl acrylate'],
      ['ethanal','アセトアルデヒドとアクリロニトリル','乙醛 丙烯腈 acetaldehyde acrylonitrile'],
      ['malonate','マロン酸ジエチルとメチルビニルケトン','丙二酸二乙酯 甲基乙烯基酮 diethyl malonate methyl vinyl ketone MVK'],['six','Michael 付加と 1,6-付加の比較','1,6'],['diketone','アセチルアセトンとアクロレイン','乙酰丙酮 丙烯醛 acrolein'],['acetoacetate','アセト酢酸エチルとアクリル酸エチル','乙酰乙酸乙酯 丙烯酸乙酯']],
    enol:[['exchange','アセトンの H/D 交換','D₂O 重水 氘 交换 丙酮'],['ring-d','環の H/D 交換｜二つの α 位','2-甲基环己酮 NaOD D₂O 重水 氘 交换 α氢 deuterium isotope'],['acid','酸触媒によるエノール化','酸触媒']],
    regio:[['equilibrium','熱力学支配のエノール化','平衡 热力学 thermodynamic']],
    alphax:[['protected','ヘプタナールの保護と α-臭素化','正庚醛 α溴代 醛保护 缩醛 溴化 アセタール 480 heptanal']],
    haloform:[['ethanol','エタノールのヨードホルム反応','乙醇 酒精 ethanol 碘仿 481 482'],['br','ブロモホルム反応','CHBr₃ 溴仿 bromoform'],['cl','クロロホルム反応','CHCl₃ 氯仿 chloroform']],
    aldol:[['oxygen','エノラートの O 末端からの付加','O攻撃 O端 氧端 O末端 O-attack'],['base','エノラートの C 末端からの付加','C攻撃 C端 碳端 C末端 C-attack'],['retro','逆アルドール反応','retro aldol 逆羟醛'],['acetone','アセトンの自己アルドール反応','丙酮 diacetone']],
    cross:[['double','二度目の縮合｜ジベンザルアセトン','二苄叉丙酮 二亚苄基丙酮 dibenzalacetone'],
      ['pinacolone','ピナコロンとベンズアルデヒド','频哪酮 频呐酮 pinacolone 苯甲醛 叔丁基'],
      ['acetone-donor','交差付加｜アセトンが供与体','アセトアルデヒド 乙醛 丙酮 供体 acetone acetaldehyde'],
      ['ethanal-donor','交差付加｜アセトアルデヒドが供与体','アセトン 乙醛 丙酮 供体 acetone acetaldehyde'],
      ['cinnamaldehyde','ベンズアルデヒドとアセトアルデヒド','肉桂醛 苯甲醛 乙醛 cinnamaldehyde ベンズアルデヒド シンナムアルデヒド'],
      ['furyl','フルフラールとアセトン','糠醛 furfural'],['benzal','ベンズアルデヒドとアセトン','苯甲醛 丙酮 benzalacetone']],
    directed:[['imine','イミンを使う交差アルドール反応','アザエノラート ベンゾフェノン 亚胺 定向羟醛 二苯甲酮 azaenolate imine'],['silyl','シリルエノールエーテルのアルドール反応','TiCl₄ 向山 Mukaiyama'],['terminal','末端側からの縮合','2-ブタノン 丁酮'],
      ['ring-et3n','向山アルドール｜環の多置換側','Et3N 三乙胺 热力学 78:22 60% 2-甲基环己酮 2-メチルシクロヘキサノン シリル化 硅烯醇醚 TMSCl Mukaiyama 488'],
      ['ring-lda','向山アルドール｜環の少置換側','LDA 动力学 99:1 81% 2-甲基环己酮 2-メチルシクロヘキサノン シリル化 硅烯醇醚 TMSCl Mukaiyama 488']],
    baeyer:[['chain','アセトフェノンの酸化','苯乙酮 acetophenone']],
    beckmann:[['ring','環拡大とラクタムの生成','カプロラクタム 己内酰胺 互变异构 互変異性化 lactam']],
    oxidize:[['air','ベンズアルデヒドの自動酸化','自氧化 autoxidation radical ラジカル 自由基 鱼钩 单电子 片かぎ'],['peracid','過酸とアルデヒドから安息香酸へ','過安息香酸 过酸 过氧苯甲酸 过氧化苯甲酸 peracid']],
    cannizzaro:[['mixed','交差カニッツァロ反応','交叉 crossed'],['intra','分子内カニッツァロ反応とラクトン化','intramolecular ジアルデヒド 内酯 羟基酸 lactone 分子内歧化']],
    cleavage:[['ring','シクロヘキサノンの酸化開裂','アジピン酸 环己酮 己二酸 環状']],
    identify:[['silver','銀鏡反応（Tollens）','银镜 トレンス'],['copper','フェーリング反応（Fehling）','斐林 菲林 Cu₂O']],
    deoxy:[['acid','Clemmensen 還元','クレメンゼン 克莱门森 Zn(Hg)'],['wolff','Wolff–Kishner 還元','ウォルフ キシュナー 黄鳴龍 黄鸣龙 Huang Minlon ヒドラゾン'],['nickel','チオケタールの脱硫','ラネーニッケル Raney Ni']],
    borane:[['enone','イソホロンから隣接ジオールへ','异佛尔酮 异佛耳酮 二醇 isophorone ヒドロホウ素化 ジオール']],
    hydrogen:[['enone','共役エノンの接触水素化','Pd/C enone']],
    hydride:[['lialh4-ketone','LiAlH₄ と 2-ブタノン','氢化铝锂 水素化アルミニウムリチウム 丁酮 四中心 四員環状 四元环 配位 遷移状態'],['lialh4-aldehyde','LiAlH₄ とアセトアルデヒド','氢化铝锂 水素化アルミニウムリチウム 乙醛'],['nabh4-aldehyde','NaBH₄ とアセトアルデヒド','硼氢化钠 水素化ホウ素ナトリウム 乙醛'],['nabh4-ketone','NaBH₄ と 2-ブタノン','硼氢化钠 水素化ホウ素ナトリウム 丁酮'],['equatorial','4-t-Bu 体｜OH がエクアトリアル','88:12 4-tert-ブチル 叔丁基 equatorial LiAlH4'],['axial','4-t-Bu 体｜OH がアキシアル','4-tert-ブチル 叔丁基 axial LiAlH4'],
      ['cram-major','Cram 則｜(S)-3-フェニル-2-ブタノン','2.5:1 苯基丁酮 3-苯基-2-丁酮 phenylbutanone LiAlH4 主生成物'],
      ['cram-minor','Cram 則｜Me 側からの付加','副生成物 LiAlH4'],
      ['retained-ester','エステルを残してケトンを還元','选择性 保留酯 保留酯基 LiAlH(O-t-Bu)3 LiAlH(OtBu)3 AcO エステル 還元'],
      ['tri-eq','NaBH₄｜3,3,5-トリメチル体（OH 赤道方向）','36:64 36% 椅式 三甲基环己酮 トリメチルシクロヘキサノン 平伏'],['tri-ax','NaBH₄｜3,3,5-トリメチル体（OH 軸方向）','64% 椅式 三甲基环己酮 トリメチルシクロヘキサノン 直立'],
      ['mono-eq','NaBH₄｜2-メチル体（OH 赤道方向）','69:31 69% 平伏 椅式 2-甲基环己酮 2-メチルシクロヘキサノン'],['mono-ax','NaBH₄｜2-メチル体（OH 軸方向）','31% 直立 椅式 2-甲基环己酮 2-メチルシクロヘキサノン']],
    aryl:[['methyl','o-キシレンの酸化','邻二甲苯 xylene'],['ethyl','エチルベンゼンの酸化','乙苯 ethylbenzene'],['acylal','p-ニトロトルエンからアルデヒドへ','ジアセタート アシラール acylal 二乙酸酯 对硝基甲苯 对硝基苯甲醛 CrO3'],['mesitylene','メシチレンの側鎖酸化','均三甲苯 1,3,5-トリメチルベンゼン mesitylene'],['bromo','側鎖のハロゲン化と加水分解','NBS']],
    unsaturated:[['alkyne','プロピンの水和','アルキン 炔烃 丙炔 hydration']],
    acyl:[
      ['excess','酸塩化物の過還元｜アルコールまで','過剰 过量 过还原 醛还原成醇 LiAlH(O-t-Bu)3 LiAlH(OtBu)3 507'],
      ['amide','芳香族酸塩化物からアミドを経てアルデヒドへ','イミドイルクロリド 酰胺 亚胺酰氯 芳香醛 芳香酰氯 PCl5 SnCl2 amide imidoyl 508'],
      ['acetylene','アセチレンと酸塩化物の付加','乙炔 炔烃 酰氯 β氯代烯酮 acetylene'],
      ['capture','シクロペンテンから β-クロロケトン','アルケン 烯烃 环戊烯 β氯代 Cl捕捉 alkene cyclopentene 酰氯与烯烃'],
      ['eliminate','シクロペンテンから不飽和ケトン','脱離 消除 共轭烯酮 α,β-不飽和ケトン'],
      ['rosenmund','Rosenmund 還元','ローゼンムント 罗森蒙德 Pd/BaSO₄'],['cuprate','有機銅と酸塩化物','ジアルキル銅リチウム 有机铜'],['cadmium','有機カドミウムと酸塩化物','有机镉 cadmium'],['alkynyl','アセチリドと酸塩化物','炔化物'],['al','酸塩化物のヒドリド還元','LiAlH(O-t-Bu)₃']],
    cyano:[['stephen','Stephen 還元','ステファン 斯蒂芬 SnCl₂ 腈还原'],['grignard','ニトリルとグリニャール試薬','格氏 Grignard 腈与格氏试剂 イミンの加水分解 亚胺水解']]
  };
  function hrefFor(key){
    const [slug,example]=key.split('@');
    if(shortcuts[slug])return shortcuts[slug][1];
    const [group]=names[slug];
    return '/organic/carbonyl/addition/?group='+group+'&reaction='+slug+(example?'&substrate='+example:'');
  }
  const subsection={carbon:'10.5.2',nitrogen:'10.5.3',oxygen:'10.5.4',sulfur:'10.5.5',
      enol:'10.7.1 10.7.2',regio:'10.7.2',alphax:'10.7.3',haloform:'10.7.4',aldol:'10.8.1 10.8.2 10.8.3',
      beckmann:'10.9.1',favorskii:'10.9.2',benzilic:'10.9.3',baeyer:'10.9.4 10.10.2',
      oxidize:'10.10.1',cannizzaro:'10.10.1',cleavage:'10.10.2',deoxy:'10.11.1',metal:'10.11.3',pinacol:'10.11.3',
      aryl:'10.12.1',unsaturated:'10.12.2',acyl:'10.12.3',cyano:'10.12.3'};
  for(const [slug,[group,name,variants]] of Object.entries(names)){
    const meta=metadata[slug],section=groups[group],category=sections[group]??meta.title;
    const title=slug==='cross'?carbonylLabels.cross:meta?.label??carbonylLabels[slug];
    const tokens=[name,title,aliases[slug],meta?.en,meta?.words,category];
    if(group==='alpha')tokens.push('α 位 α位反应');
    if(group==='aldol')tokens.push('縮合 缩合 羟醛');
    if(group==='oxidation')tokens.push('氧化');
    if(group==='reduction')tokens.push('还原');
    if(group==='shift')tokens.push('重排');
    if(group==='conjugate')tokens.push('共轭 共役付加 α,β-不飽和 α,β-不饱和');
    if(['position','selectivity','copper'].includes(slug))tokens.push('比較・まとめ 比较 位置選択性');
    if(group==='synthesis')tokens.push('合成 制备');
    if(section.id==='addition-co')tokens.push('求核剤 求核付加 亲核加成');
    const ref={alpha:'10.7',aldol:'10.8',oxidation:'10.10',reduction:'10.11',synthesis:'10.12'}[group]??section.ref;
    tokens.push(ref);
    if(slug==='michael')tokens.push('10.6.3');
    if(group==='conjugate'&&slug!=='michael')tokens.push(slug==='position'?'10.6.1 10.6.2':slug==='trans'?'10.6.2':'10.6.1');
    tokens.push(subsection[slug]??subsection[group]??(group==='aldol'?'10.8.3':group==='reduction'?'10.11.2':''));

    const variantsIndex=Object.entries(variants).map(([id,label])=>{
      const match=examples[slug]?.find(v=>v[0]===id);
      const fields=[label,match?.[1],match?.[2]];
      return {href:hrefFor(slug+'@'+id),title:match?.[1]??label,terms:fields.join(' '),
        codes:guideCodes(fields),index:normalize(fields.join(' '))};
    });
    const pages=new Set();
    // Printed page ranges for the older lessons predate the shared catalogue.
    const sheet={
      crowding:[460],cyanohydrin:[460,461],hbond:[461],nitrile:[461],methacrylate:[461],strecker:[461],
      acetylide:[462],alkynol:[462],imine:[463,464],enamine:[463,464],reverse:[463],acidity:[463,464],
      ammonia:[464],oxime:[465],'oxime-ez':[465],hydrate:[465,466],hydrates:[466],
      acetal:[466,467],cyclic:[467],deprotect:[467,468],protection:[468],diol:[468],
      bisulfite:[469,470],release:[469,470],thiol:[470],thioacetal:[470,471],desulfurize:[470,471,499],
      position:[471,472,473,474],halogen:[472],selectivity:[472,473],copper:[473],trans:[474],aza:[472]
    };
    for(const page of sheet[slug]??[]) pages.add(String(page));
    for(const [,first,last] of (meta?.pages??'').matchAll(/(\d{3})(?:–(\d{3}))?/g)){
      for(let i=+first;i<=+(last??first);i++)pages.add(String(i));
    }
    entries.push({slug,title,group:category,href:hrefFor(slug),ref,primary:normalize(title),
      terms:tokens.join(' '),codes:guideCodes(tokens),index:normalize(tokens.join(' ')),pages,variants:variantsIndex});
  }
  const extraWords={positions:'α 位 β 位 α碳 β碳 α氢 α-H β炭素 位置の読み方 alpha carbon beta carbon alpha hydrogen',grignardOverview:'Grignard 格氏',industry:'工業 工业',formaldehyde:'甲醛 formaldehyde',acetaldehyde:'乙醛 Wacker ワッカー acetaldehyde',
    acetone:'クメン 丙酮 acetone 异丙苯',cyclohexanone:'环己酮 cyclohexanone',oppenauer:'Oppenauer',alcoholOx:'アルコールの酸化 醇氧化 第一級 アクロレイン',ethanolOx:'アルコールの酸化 第一級 醇氧化 乙醇',butanolOx:'アルコールの酸化 第二級 ケトン 醇氧化 丁酮'};
  for(const [slug,[title,href]] of Object.entries(shortcuts)){
    const ref=slug==='positions'?'10.7.1':slug==='grignardOverview'?'RMgX':href.startsWith('/organic/alcohol/oxidation/')?'7.9':'10.13';
    entries.push({slug,title,href,ref,textOnly:slug==='positions'||ref==='10.13',group:slug==='positions'?'共通内容':ref==='7.9'?'アルコール':ref==='RMgX'?'有機化学':'工業的製法',primary:normalize(title),
      terms:extraWords[slug],codes:guideCodes([title,extraWords[slug]]),index:normalize([title,ref,extraWords[slug]].join(' ')),pages:new Set(({formaldehyde:['509','510'],acetaldehyde:['510'],acetone:['510','511'],cyclohexanone:['511']})[slug]??[]),variants:[]});
  }

  // Do not combine words from different examples. A generic lookup gets one
  // entry per reaction, a particular substrate opens with that option selected.
  const mainRoutes=new Map();
  for(const [slug,terms] of Object.entries({
    aldol:'aldol aldolreaction aldolcondensation 羟醛 羟醛缩合 アルドール アルドール反応 アルドール縮合',
    grignard:'grignard grignardreagent 格氏 格氏试剂 グリニャール グリニャール試薬 RMgX'
  })) for(const term of terms.split(' ')) mainRoutes.set(normalize(term),slug);
  function search(value){
    const terms=value.trim().replace(/(?:p\.?|第)\s*(\d{3})\s*[頁页]?/gi,'p$1 ').split(/\s+/).map(normalize).filter(Boolean);
    if(!terms.length)return [];
    const q=terms.join(''),results=[];
    const mainRoute=mainRoutes.get(q);
    for(const entry of entries){
      if(entry.slug===mainRoute){
        results.push({...entry,score:110});
        continue;
      }
      const common=t=>guideMatch(entry,t)||entry.pages.has(t.replace(/^p\.?/,''));
      const family=terms.every(common);
      const broad=entry.primary.includes(q)&&entry.slug!=='identify'||q===entry.ref;
      const specific=terms.filter(t=>!entry.primary.includes(t)&&entry.variants.some(v=>guideMatch(v,t)));
      // A family keyword cannot override a conflicting reagent/substrate pair.
      const hits=entry.variants.filter(v=>terms.every(t=>common(t)||guideMatch(v,t))&&
        terms.some(t=>guideMatch(v,t))&&specific.every(t=>guideMatch(v,t)));
      if(family&&(broad||(!hits.length&&specific.length<2)))results.push({...entry,score:entry.primary===q?100:broad?85:60});
      if(!hits.length||family&&broad)continue;
      for(const v of hits){
        const direct=terms.every(t=>guideMatch(v,t));

        if(entry.slug==='protection' && v.href.endsWith('substrate=ester') &&
           terms.some(t=>/^(ぐりにゃー?る|grignard|rmgx|格氏)/.test(t))){
          results.push({...v,href:v.href+'&phase=addition',title:'グリニャール試薬のエステルへの付加',group:entry.title,ref:entry.ref,score:80});
        }else results.push({...v,group:entry.title,ref:entry.ref,score:direct?80:65});
      }
    }
    return results.sort((a,b)=>b.score-a.score);
  }

  return {entries,search,names,groups,shortcuts,metadata,hrefFor};
}

function mountCarbonylGuide(){
  const root=document.getElementById('carbonylGuide');
  if(!root)return;
  const dialog=document.getElementById('guideDialog');
  const {entries,search,names,groups,shortcuts,metadata,hrefFor}=pathways.merge(createCarbonylIndex(),'carbonyl');
  const el=(tag,cls,text)=>{
    const item=document.createElement(tag);
    if(cls)item.className=cls;
    if(text)item.textContent=text;
    return item;
  };
  // Small structural cues for the six subject areas. The highlighted atoms
  // locate the transformation or the group to look for in the product.
  const drawings={
    'addition-co':'<path d="M14 41 40 26 66 41 M37.6 21V16 M42.4 21V16"/><text x="40" y="13">O</text><circle cx="40" cy="26" r="3.5"/>',
    conjugate:'<path d="M8 39 29 27 50 39 M26.6 25V14 M31.4 25V14"/><text x="29" y="11">O</text><path class="accent" d="M50 39 71 27 M53 42.5 73 31"/>',
    alpha:'<path d="M8 39 29 27 50 39 71 27 M26.6 25V14 M31.4 25V14"/><text x="29" y="11">O</text><text x="50" y="30">α</text><circle cx="50" cy="39" r="3.5"/>',
    shift:'<path d="M21 13 40 2 59 13V35L40 46 21 35Z"/><path class="accent" d="M40 2 59 13V35"/><circle cx="59" cy="13" r="3.5"/>',
    redox:'<path d="M14 42 40 27 66 42 M40 27V13"/><text x="46" y="10">OH</text>',
    synthesis:'<path d="M4 39 22 28.5 40 39 58 28.5 M55.6 26.5V14 M60.4 26.5V14 M58 28.5 68 34.5"/><text x="58" y="11">O</text><text x="75" y="44">H</text>'
  };

  const input=document.getElementById('findReaction');
  const directory=el('section','directory');
  directory.id='allReactions';
  const heading=el('header','directory-heading'),expand=el('button','text-button','すべて開く');
  expand.type='button';
  heading.append(el('h2','','反応の目次'),expand);
  directory.append(heading);
  const panels=[],links=[];

  for(const section of carbonylGuide){
    const panel=el('details','guide-topic'),summary=el('summary'),drawing=el('span','guide-drawing');
    panel.id='topic-'+section.id;
    drawing.innerHTML='<svg viewBox="0 0 80 48" aria-hidden="true">'+drawings[section.id]+'</svg>';
    const label=el('span','guide-title');
    label.append(el('strong','',section.title),el('small','',section.hint));
    summary.append(drawing,label);
    panel.append(summary);
    for(const [group,keys] of section.rows){
      const row=el('div','guide-row'),nav=el('nav');
      nav.setAttribute('aria-label',group);
      for(const key of keys.split(' ')){
        const target=key.split('@')[0];
        const anchor=el('a','',carbonylLabels[key]??metadata[key]?.label??shortcuts[key]?.[0]);
        anchor.href=hrefFor(key);
        links.push({key,anchor,panel,target});
        nav.append(anchor);
      }
      row.append(el('strong','',group),nav);
      panel.append(row);
    }
    for(const [name,ids] of carbonylPathways[section.id]??[]){
      const row=el('div','guide-row'),nav=el('nav');
      nav.setAttribute('aria-label',name);
      for(const key of ids.split(' ')){
        const entry=pathways.byId[key],anchor=el('a','',entry.title);
        anchor.href=entry.href;nav.append(anchor);
      }
      row.append(el('strong','',name),nav);panel.append(row);
    }
    panels.push(panel);
    directory.append(panel);
  }
  bindGuideExpansion(expand,panels);
  root.append(directory);
  const finder=mountGuideSearch({input,directory,entries,search,dialog});
  if(dialog){
    const menuKey='chem-carbonyl-menu';
    try{
      const saved=JSON.parse(sessionStorage.getItem(menuKey));
      if(saved)panels.forEach(p=>{p.open=saved.includes(p.id)});
    }catch{}
    const saveMenu=()=>{
      try{sessionStorage.setItem(menuKey,JSON.stringify(panels.filter(p=>p.open).map(p=>p.id)))}catch{}
    };
    dialog.addEventListener('click',saveMenu,true);
    dialog.addEventListener('close',saveMenu);
    const opener=document.getElementById('openGuide');
    const current=()=>{
      const params=new URL(window.location.href).searchParams;
      const group=groups[params.get('group')]??groups.carbon;
      const slug=params.get('reaction')??Object.keys(names).find(key=>names[key][0]===(params.get('group')??'carbon'));
      const key=slug+'@'+(params.get('substrate')??Object.keys(names[slug]?.[2]??{})[0]);
      const panel=panels.find(p=>p.id==='topic-'+group.id);
      for(const row of links)row.anchor.removeAttribute('aria-current');
      const mark=links.find(row=>row.key===key&&row.panel===panel)??links.find(row=>row.key===slug&&row.panel===panel);
      mark?.anchor.setAttribute('aria-current','page');
      panels.forEach(p=>{
        if(p===panel)p.open=true;
        const header=p.querySelector('summary');
        if(p===panel)header.setAttribute('aria-current','location');
        else header.removeAttribute('aria-current');
      });
    };
    opener.onclick=()=>{
      const play=document.getElementById('play');
      if(play && (window.ChemLanguage?.original(play)??play.textContent)==='一時停止')play.click();
      finder.show();current();
      dialog.returnValue='';
      dialog.showModal();
      dialog.scrollTop=0;
    };
    dialog.querySelector('button[data-close]').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{
      if(e.target===dialog&&!dialog.firstElementChild.contains(e.target)){
        const r=dialog.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
      }
    });
    for(const {anchor} of links)anchor.addEventListener('click',()=>dialog.close());
  }else{
    const deepLink=()=>{
      if(finder.saved())return;
      const hash=window.location.hash.slice(1);
      // Keep bookmarks from before the notation guide moved to 有機化学.
      if(hash==='positions'){
        window.location.replace(shortcuts.positions[1]);
        return;
      }
      if(hash==='finder'){finder.show();input.focus({preventScroll:true});return;}
      const target=hash==='otherReactions'?'topic-alpha':hash;
      if(target==='reactions'){finder.show();return;}
      if(!target.startsWith('topic-')&&target!=='allReactions')return;
      finder.show();
      const panel=panels.find(p=>p.id===target);
      if(panel)panel.open=true;
      if(target==='allReactions')panels.forEach(p=>{p.open=true});
      (panel??directory).scrollIntoView({block:'start'});
    };
    window.addEventListener('hashchange',deepLink);
    deepLink();
  }
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',mountCarbonylGuide);
