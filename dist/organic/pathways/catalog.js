'use strict';
// Shared by the chapter indexes and the reaction viewer. Page numbers are for source checks.
const pathways = (() => {
  const names={alcohol:'アルコール',ether:'エーテル',alkene:'アルケン',alkyne:'アルキン',carbonyl:'カルボニル基','carboxylic-acids':'カルボン酸'};
  const list=[], byId={};
  let family,group;
  function section(f,g){family=f;group=g}
  function add(id,title,pages,terms,related,model=false){
    const row={id,family,group,title,pages,terms:names[family]+' '+terms,
      related:related.split(' '),href:'/organic/pathways/?reaction='+id,textOnly:!model,
      resultType:model?'模型':'反応式'};
    list.push(row);byId[id]=row;
  }
  section('alcohol','隣接ジオールの反応');
  add('pinacol-shift','ピナコール転位','300–302','Pinacol rearrangement ピナコロン 1,2-転位 ヒドリド メチル カルボカチオン ジオール ケトン アルデヒド 频哪醇重排 频呐醇重排 频那醇重排 碳正离子迁移','coupling periodate hx-shift sn1',true);
  add('periodate','隣接ジオールの酸化開裂','298–300','過ヨウ素酸 HIO4 H5IO6 NaIO4 四酢酸鉛 Pb(OAc)4 Malaprade glycol cleavage 邻二醇 高碘酸 四醋酸铅','dihydroxylation pinacol-shift ozone',true);
  section('ether','酸化とオキソニウム塩');
  add('peroxide','自動酸化の連鎖機構','314','ラジカル 過酸化物 O2 ヒドロペルオキシド autoxidation 自动氧化 自由基','nbs radical',true);
  add('meerwein','トリアルキルオキソニウム塩の合成','314–315','Meerwein メールワイン試薬 BF3 AgBF4 エチル化 氧鎓盐 氧盐','oxonium mercury');
  section('ether','エーテルの合成と応用');
  add('mercury','アルコキシ水銀化・脱水銀化','324','アルケン Hg(OCOCF3)2 NaBH4 マルコフニコフ アルコキシマーキュレーション alkoxymercuration demercuration 烷氧汞化 去汞','mtbe hydration hx-shift',true);
  add('eo','エチレンオキシドの合成と開環重合','324–325','エポキシド 銀 酸化 エチレングリコール PEG ポリエーテル PET 界面活性剤 ethylene oxide 环氧乙烷 聚乙二醇','po epwater resin');
  add('po','プロピレンオキシドの合成と用途','325–326','エポキシド クロロヒドリン スチレン プロピレングリコール 不飽和ポリエステル propylene oxide 环氧丙烷','close eo epwater');
  add('resin','エポキシ樹脂の合成と硬化','326','エピクロロヒドリン ビスフェノール A エポキシド アミン epoxy resin 环氧树脂','epamine po close');
  add('ptc','相間移動触媒の働き','326–329','PTC 相移動触媒 クラウンエーテル 第四級アンモニウム塩 SN2 KCN NaCN phase transfer catalyst 相转移催化 冠醚','crown sn2 will',true);
  section('alkene','求電子付加');
  add('hx-shift','HX 付加とカルボカチオンの転位','343–344','ヒドリド移動 メチル移動 1,2 シフト 転移 HCl alkene carbocation rearrangement 烯烃 重排 碳正离子 氢迁移','hbr sn1 pinacol-shift ring-hx',true);
  add('ring-hx','環状アルケンの両面からの付加','344','HBr cis trans 立体選択性 1,2-ジメチルシクロヘキセン いす形 chair 环烯烃 两面','hbr hx-shift br2');
  add('acid-add','硫酸・カルボン酸の付加','345–346','硫酸水素アルキル 水和 エステル化 酢酸 H2SO4 分子内環化 テトラヒドロフラン 烯烃 硫酸 有机酸','hydration fischer mercury mtbe');
  section('alkene','カルベンと三員環');
  add('carbenes','カルベンの発生と立体化学','352–355','ジクロロカルベン α脱離 クロロホルム 一重項 三重項 CHCl3 carbene 卡宾','carbene simmons trichloro');
  add('simmons','Simmons–Smith 反応','355','シモンズ・スミス カルベノイド CH2I2 Zn シクロプロパン化 syn 环丙烷','carbenes carbene epoxidation',true);
  section('alkene','酸化と開裂');
  add('dihydroxylation','syn ジヒドロキシ化','358–359','KMnO4 OsO4 過マンガン酸カリウム 四酸化オスミウム シン付加 ジオール 酸化開裂 dihydroxylation 烯烃 高锰酸钾 四氧化锇 邻二醇','periodate epoxidation ozone',true);
  add('ozone','オゾン分解','359–360','オゾン酸化 オゾニド O3 還元 酸化開裂 アルデヒド ケトン ozonolysis 烯烃 臭氧分解','dihydroxylation yne-ox periodate acid-ox',true);
  section('alkene','還元');
  add('boron-h','ヒドロホウ素化とプロトン化','363–364','BH3 酢酸 重水素 還元 プロトノリシス hydroboration protonolysis 烯烃 硼氢化还原','boron yne-bh h2',true);
  add('wilkinson','均一系水素化と Wilkinson 触媒','365','ウィルキンソン Rh ロジウム PPh3 酸化的付加 還元的脱離 均相催化氢化','h2 diimide boron-h');
  add('diimide','ジイミド還元','366','ジアゼン HN=NH N2 syn diimide 二亚胺还原','h2 wilkinson',true);
  section('alkene','アリル位の反応と重合');
  add('nbs','アリル位のハロゲン化','366–368','NBS 臭素化 ラジカル 共鳴 塩素化 Wohl–Ziegler allylic bromination 烯丙位 溴代','br2 radical peroxide benzyl',true);
  add('rubber','付加重合とゴム','368–371','ポリエチレン 天然ゴム 合成ゴム イソプレン ブタジエン クロロプレン SBR NBR CR 重合 polymerization 聚合 橡胶','yne-poly nbs');
  section('alkyne','末端アルキン');
  add('acetylide-sn2','末端アルキンの酸性と炭素鎖の伸長','376–378, 388–389','アセチリド ナトリウムアミド NaNH2 SN2 アルキル化 acetylide 末端炔烃 炔负离子 碳链延长','acetylide sn2 metals diyne double-e2',true);
  add('metals','銀塩・銅塩による末端アルキンの識別','377–378','アセチリド Ag Cu アンモニア 銀アセチリド copper silver 炔烃 鉴别 银盐 亚铜盐','acetylide-sn2 diyne yne-sites');
  add('diyne','末端アルキンの酸化的カップリング','378, 389','グレーザー Glaser coupling ジイン 銅 酸化偶联 炔烃','metals acetylide-sn2 yne-ox',true);
  section('alkyne','付加と酸化');
  add('yne-sites','末端の置換と三重結合への付加','378–381','次亜臭素酸 HOBr 臭素 HBr 過酸化物 Br2 HI 位置選択性 ハロゲン化 エンイン 末端炔 溴代 取代 加成 反马氏','yne-hbr yne-br2 yne-radical metals br2');
  add('vinyl','アセチレンの水和とビニル化反応','381–383','水和 Hg アセトアルデヒド HCN シアン化水素 酢酸ビニル アクリロニトリル 求核付加 ROH ビニルエーテル 乙炔 氢氰酸 亲核加成','yne-nu yne-water yne-poly ethyne');
  add('yne-ox','アルキンの酸化と開裂','383','KMnO4 O3 過マンガン酸 オゾン分解 ジケトン カルボン酸 炔烃 高锰酸钾 臭氧分解','ozone acid-ox diyne',true);
  section('alkyne','還元');
  add('yne-reduce','完全還元と部分還元の比較','384–385','H2 Pt Pd Ni Lindlar リンドラー cis trans syn anti Na NH3 液体アンモニア オレイン酸 アルカン 水素化 炔烃 完全还原 部分还原','partial yne-bh yne-lah full-h2');
  add('yne-bh','ヒドロホウ素化による部分還元','384','プロトン化 酢酸 cis syn ボラン 炔烃 硼氢化还原','yne-boron boron-h partial yne-reduce',true);
  add('yne-lah','プロパルギルアルコール類の還元','385–386','LiAlH4 LAH trans E体 アリルアルコール 水素化アルミニウムリチウム 炔丙醇 还原','partial yne-bh');
  section('alkyne','合成と重合');
  add('double-e2','ジハロゲン化物の二重脱離','388','E2 脱ハロゲン化水素 ビニルハライド NaNH2 KOH 異性化 三重結合の移動 炔烃 二卤代烃 消除 三键迁移','e2 acetylide-sn2 yne-br2',true);
  add('yne-poly','アセチレンの二量化・環化','386','ビニルアセチレン ベンゼン シクロオクタテトラエン 重合 acetylene 乙炔 环化 聚合','vinyl alkynol ethyne');
  add('ethyne','アセチレンの工業的製法','374, 387','カルシウムカーバイド 炭化カルシウム メタン 熱分解 プラズマ 乙炔 电石','yne-poly vinyl');
  section('carbonyl','付加生成物の変換と検出');
  add('dienes','アルキノールからジエンへ','378, 461','アセチレン アセトン ホルムアルデヒド ブタジエン イソプレン 炔醇 二烯','acetylide alkynol rubber diyne');
  add('hmt','ホルムアルデヒドとアンモニアの縮合','463','ヘキサメチレンテトラミン ヘキサミン ウロトロピン メテナミン HMT 甲醛 氨 乌洛托品 六亚甲基四胺','ammonia imine industry-co');
  add('dnph','ヒドラゾンとセミカルバゾンによる検出','464–465','2,4-DNPH 24DNPH 2,4-ジニトロフェニルヒドラジン フェニルヒドラジン セミカルバジド アルデヒド ケトン 鑑別 苯肼 二硝基苯肼 氨基脲','hydrazone oxime silver-test',true);
  add('vinylon','ポリビニルアルコールのアセタール化','468','ビニロン ホルムアルデヒド PVA 保護 缩醛 维尼纶','acetal vinyl');
  section('carbonyl','環化・転位と工業的製法');
  add('aldol-ring','分子内アルドール縮合と環の大きさ','485','ジケトン 五員環 六員環 逆アルドール 分子内羟醛缩合','intra aldol');
  add('beckmann-more','ベックマン転位と移動基の判定','491','Beckmann ベックマン転位 加水分解 立体特異性 ナイロン 贝克曼重排','beckmann oxime industry-co');
  add('industry-co','Wacker 酸化と環状ケトンの工業合成','510–511','ワッカー 酸化 Pd Cu 触媒再生 エチレン アセトアルデヒド クメン シクロヘキサノン オキシム 环己酮 工业','co-factory beckmann-more adipic');
  section('carboxylic-acids','カルボキシ基の反応');
  add('pcl','塩化リンによる酸塩化物の生成','535–536','PCl3 PCl5 三塩化リン 五塩化リン 酰氯','chloride hvz');
  section('carboxylic-acids','脱炭酸反応');
  add('unsaturated','不飽和カルボン酸の脱炭酸','538','α,β β,γ 二重結合 異性化 不饱和羧酸 脱羧','beta-keto aromatic',true);
  add('ketoacid','α-ケト酸の脱炭酸','539','ピルビン酸 アルデヒド アシルアニオン α酮酸 α-酮酸 脱羧 醛','beta-keto aromatic unsaturated',true);
  add('aromatic','芳香族カルボン酸の脱炭酸','539','ヒドロキシ安息香酸 フェノール 酸触媒 芳香族羧酸 脱羧','ketoacid unsaturated');
  add('trichloro','トリクロロ酢酸とジクロロカルベン','539','α脱離 クロロホルム カルバニオン 三氯乙酸 二氯卡宾','anion carbenes');
  add('mixed-kolbe','交差コルベ電解と副反応','540','混合 Kolbe 電気分解 ラジカル 交叉 电解 脱羧','kolbe decarb-halogen diyne',true);
  add('decarb-halogen','Cristol 法と Kochi 反応','541','クリストル コチ コーチ ハンスディーカー ハロゲン化 脱炭酸 Hunsdiecker 脱羧 卤化','hunsdiecker mixed-kolbe');
  section('carboxylic-acids','多官能性カルボン酸の反応');
  add('anhydride','芳香族ジカルボン酸の環化','542','フタル酸 ホモフタル酸 無水物 五員環 六員環 芳香族二羧酸 环化','succinic glutaric');
  section('carboxylic-acids','カルボン酸の合成');
  add('diacid-carbon','ジカルボン酸の炭素鎖を伸ばす','544','ジアニオン αアルキル化 ジニトリル コハク酸 Br 二羧酸 烃基化','alkylation nitrile-acid acetylide-sn2');
  add('acid-process','工業合成の別経路','545–546','ギ酸 酢酸 安息香酸 アジピン酸 テレフタル酸 ブタジエン 工业制备 己二酸','acid-factory adipic diacid-carbon');
  function entries(f){
    return list.filter(e=>e.family===f ||
      (f==='alkene' && ['mercury','eo','po'].includes(e.id)) ||
      (f==='alcohol' && e.id==='dihydroxylation') ||
      (f==='carboxylic-acids' && ['ozone','yne-ox'].includes(e.id)) ||
      (f==='carbonyl' && ['pinacol-shift','periodate','ketoacid','ozone'].includes(e.id)));
  }
  function merge(base,f){
    const extra=simpleGuideIndex(entries(f).map(e=>f==='carboxylic-acids'&&e.family!==f?
      {...e,group:'カルボン酸の合成'}:e));
    const groups=[...new Set(base.entries.map(e=>e.group))];
    function join(a,b){
      const joined=[...a,...b].filter((e,i,all)=>all.findIndex(x=>x.href===e.href)===i);
      if(f==='carboxylic-acids')joined.sort((x,y)=>groups.indexOf(x.group)-groups.indexOf(y.group));
      return joined;
    }
    return {...base,entries:join(base.entries,extra.entries),search:q=>join(base.search(q),extra.search(q))};
  }
  return {list,byId,names,entries,merge};
})();
