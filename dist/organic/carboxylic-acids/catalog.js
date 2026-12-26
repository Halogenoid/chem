'use strict';

// Shared subjects are indexed here so both search pages use the same URLs.
const acidBaseGuides=[
  ['', '酸性・塩基性の比較', '酸の強さ 塩基の強さ pKa pKaH pH 共役酸 共役塩基 プロトン 酸塩基 酸碱强弱 酸碱性 共同内容 强酸 强碱 acid base strength acidity basicity'],
  ['functional','酸性と共役塩基','フェノール 酢酸 エタノール アルコール カルボン酸 共鳴 負電荷 酸の強さ 苯酚 乙酸 乙醇 酸性比較 pKa phenol ethanol'],
  ['bases','塩基性と共役酸','孤立電子対 メチルアミン アニリン アンモニア アミン 共役酸 碱性 苯胺 甲胺 胺 pKa pKaH amine aniline'],
  ['effects','置換基の効果','pKa 誘起効果 共鳴効果 電子求引基 電子供与基 クロロ酢酸 フェノール アニリン 置換基と酸の強さ カルボン酸 酸性 塩基性 酸碱 取代基 诱导效应 共振效应 吸电子 给电子 氯乙酸 inductive resonance'],
  ['positions','オルト・メタ・パラの比較','置換基の影響 置換基と酸の強さ カルボン酸 電場効果 オルト効果 安息香酸 サリチル酸 ニトロ安息香酸 分子内水素結合 pKa 羧酸 取代基 苯甲酸 诱导效应 共振效应 邻位效应 ortho meta para'],
  ['carbon','C–H 結合の酸性','末端アルキン エノラート α 水素 α-H カルボニル基 共鳴 アセチレン 混成軌道 sp 碳氢键 末端炔烃 α氢'],
  ['equilibrium','酸塩基平衡の向き','プロトン移動 メチルアミン 酢酸 pKa 平衡定数 酸碱平衡 平衡方向 acid base equilibrium']
].map(([anchor,title,terms])=>({title,href:'/organic/acid-base/'+(anchor?'#'+anchor:''),terms:'酸性 塩基性 酸塩基 酸碱 '+terms,textOnly:true}));

// One catalogue supplies both finders, the lesson links and the model selector.
const acidCatalog = (() => {
  const base = '/organic/carboxylic-acids/';
  const entries = [];
  function guide(id, title, group, english, keywords) {
    entries.push({section:id, title, group, english, href:base+'#'+id, textOnly:true,
      terms:['カルボン酸 羧酸 carboxylic acids', english, keywords].join(' ')});
  }
  function model(slug, title, group, section, english, equation, keywords) {
    entries.push({slug, title, group, section, english, equation, href:base+'reactions/?reaction='+slug,
      terms:['カルボン酸 羧酸 carboxylic acids', english, equation, keywords].join(' ')});
  }
  function shared(section, group, title, href, terms) {
    entries.push({section,group,title,href:'/organic/'+href,terms:'カルボン酸 羧酸 '+terms});
  }
  const basics='基礎', changes='カルボキシ基の反応', preparation='カルボン酸の合成';
  const alpha='α 位の反応', decarb='脱炭酸反応', multi='多官能性カルボン酸の反応';
  // One overview in the directory, with exact subheadings for targeted searches.
  const headings=[
    ['names','分類と命名','Nomenclature','二塩基酸 二元羧酸 命名 リンゴ酸 乳酸 ヒドロキシ ジカルボン酸'],
    ['structure','カルボキシ基の構造と共鳴','Structure and nomenclature','RCOOH COOH カルボキシ基 アシル基 ギ酸 酢酸 プロピオン酸 酪酸 安息香酸 乳酸 モノカルボン酸 ジカルボン酸 α 位 系統名 カルボキシラート 共鳴 结构 命名 共振'],
    ['properties','水素結合と物性','Hydrogen bonding','二量体 溶解度 沸点 融点 分子間 水溶性 氢键 物理性质'],
    ['acidity','酸性と電離','Acidity and pH','pH pKa 酸の強さ 酸性 電離 解離 誘起効果 置換基 共鳴 分離 抽出 シュウ酸 マロン酸 コハク酸 グルタル酸 マレイン酸 フマル酸 ニトロ安息香酸 炭酸水素ナトリウム NaHCO₃ ジカルボン酸 順丁烯二酸 顺丁烯二酸 反丁烯二酸 马来酸 富马酸 诱导效应 酸性 萃取'],
  ].map(([anchor,title,english,keywords])=>({
    title,href:base+'#'+anchor,section:'basics',group:basics,textOnly:true,
    terms:'カルボン酸 羧酸 carboxylic acids '+english+' '+keywords
  }));
  guide('basics','カルボン酸の構造と性質',basics,'Structure and properties',
    headings.map(e=>e.title+' '+e.terms).join(' '));
  entries[0].headings=headings;
  model('ionization','酢酸の電離',basics,'basics','Dissociation of acetic acid','CH₃COOH ＋ H₂O ⇌ CH₃COO⁻ ＋ H₃O⁺','酸性 酢酸イオン 共役塩基 カルボキシラート 水 共鳴 乙酸 解离 酸碱');
  // Keep the cross-chapter comparisons discoverable from the acid finder, too.
  for (const anchor of ['effects','positions']){
    const item=acidBaseGuides.find(e=>e.href.endsWith('#'+anchor));
    entries.push({...item,section:'basics',group:basics,resultType:'共通内容'});
  }
  guide('ester','エステル化の三つの経路と平衡',changes,'Esterification equilibrium','酢酸 エタノール 酢酸エチル フィッシャー 収率 平衡定数 Fischer 酯化 产率');
  model('fischer','フィッシャーエステル化',changes,'ester','Fischer esterification','CH₃COOH ＋ Et¹⁸OH ⇌ CH₃C(=O)¹⁸OEt ＋ H₂O','酢酸 エタノール EtOH アルコール フィッシャー 酢酸エチル エステル化 平衡 酸触媒 加水分解 付加 脱離 18O 求核アシル置換 酯化 同位素 乙酸乙酯');
  model('tertiary','第三級アルコールのエステル化',changes,'ester','Esterification via a carbocation','MeCOOH ＋ t-Bu¹⁸OH ⇌ MeCOO–t-Bu ＋ H₂¹⁸O','三級醇 三级醇 碳正离子 叔丁醇 tert-ブタノール tert-butyl SN1 カルボカチオン アルキル酸素開裂 AAL1 三级醇酯化 叔醇');
  model('acylium','アシリウムイオンを経るエステル化',changes,'ester','Esterification via an acylium ion','MesCOOH ＋ Me¹⁸OH → MesCO¹⁸OMe ＋ H₂O','酰基正离子 アシルカチオン アシル陽イオン メシト酸 2,4,6-トリメチル安息香酸 立体障害 硫酸 AAc1 酰基正离子酯化');
  model('amide','アンモニウム塩とアミドの生成',changes,'amide','Ammonium salts and amide formation','CH₃COOH ＋ NH₃ ⇌ CH₃COONH₄ → CH₃CONH₂ ＋ H₂O','アミン アンモニア 酢酸 アセトアミド 脱水 加熱 铵盐 酰胺 氨 胺');
  model('dehydration','第一級アミドの脱水',changes,'amide','Amide dehydration','CH₃CONH₂ → CH₃CN ＋ H₂O','P₂O₅ ニトリル アセトニトリル 酰胺脱水 腈');
  model('anilide','安息香酸とアニリン',changes,'amide','Amidation','PhCOOH ＋ PhNH₂ → PhCONHPh ＋ H₂O','ベンズアニリド アミン アミド 苯胺 苯甲酸');
  model('chloride','SOCl₂ による酸塩化物の生成',changes,'chloride','Acid chloride formation','PhCOOH ＋ SOCl₂ → PhCOCl ＋ SO₂ ＋ HCl','安息香酸 塩化ベンゾイル 塩化チオニル 塩化アシル PCl₃ PCl₅ 酰氯 氯化亚砜 酸ハロゲン化物');
  guide('bromide','酸臭化物の生成',changes,'Acyl bromide','PBr₃ 三臭化リン 酰溴 酸ハロゲン化物 HVZ');
  model('protonation','グリニャール試薬との酸塩基反応',changes,'metals','Protonation of a Grignard reagent','CH₃COOH ＋ EtMgBr → CH₃COOMgBr ＋ EtH','RMgX Grignard エタン エチルマグネシウムブロミド カルボン酸塩 酢酸 プロトン化 格氏试剂 酸碱');
  model('lithium','有機リチウム試薬によるケトンの合成',changes,'metals','Ketone synthesis with organolithium reagents','PhCOOH → PhCOOLi → PhC(OLi)₂Me → PhCOMe','カルボン酸 安息香酸 メチルリチウム MeLi CH₃Li RLi アセトフェノン 有机锂 酮');
  guide('reduction','還元剤の選び方',changes,'Chemoselectivity','NaBH₄ LAH LiAlH₄ BH₃ ボラン 選択性 ヒドリド 還元 还原 硼烷');
  model('lah','LiAlH₄ による還元',changes,'reduction','Reduction with lithium aluminium hydride','CH₃COOH → CH₃CHO → CH₃CH₂OH','LAH 酢酸 アセトアルデヒド 乙酸 還元 水素化アルミニウムリチウム ヒドリド 第一級アルコール エタノール 还原 氢化铝锂');
  model('borane','BH₃ による還元',changes,'reduction','Reduction with borane','p-NO₂C₆H₄COOH → p-NO₂C₆H₄CH₂OH','B₂H₆ ボラン ジボラン ニトロ安息香酸 還元 第一級アルコール 硼烷 还原 選択性 選択的還元 ボラン');
  model('hvz','α 位の臭素化（HVZ 反応）',alpha,'alpha','Hell–Volhard–Zelinsky reaction','CH₃CH₂CH₂COOH → CH₃CH₂CHBrCOOH','Br₂ PBr₃ 赤リン 酪酸 2-ブロモ酪酸 臭化アシル エノール ハロゲン化 α 水素 α-H ヘル ボルハルト ゼリンスキー 溴化 卤代 α ハロゲン化 HVZ 反応');
  model('alkylation','カルボン酸の α-アルキル化',alpha,'alkylation','α-Alkylation of carboxylic acids','CH₃CH₂COOH → CH₃CH(CH₃)COOH','リチウム塩 ジアニオン LDA SN2 アルキル化 プロピオン酸 锂盐 烷基化 α 位');
  model('beta-keto','β-ケト酸の脱炭酸',decarb,'decarboxylation','Decarboxylation of a β-keto acid','CH₃COCH₂COOH → CH₃COCH₃ ＋ CO₂','アセト酢酸 ケト エノール 互変異性化 六員環状遷移状態 アセトン 二酸化炭素 脱羧 β-酮酸');
  guide('decarboxylation','β-ケト酸とマロン酸の脱炭酸',decarb,'Decarboxylation pathways','β-ケト酸 マロン酸 脱羧 脱炭酸 比較');
  model('anion','カルバニオンを経る脱炭酸',decarb,'carbanion','Anionic decarboxylation','CCl₃COOH → CHCl₃ ＋ CO₂','トリクロロ酢酸 クロロホルム 负离子机理 脱羧 碳负离子 三氯乙酸');
  model('kolbe','コルベ電解',decarb,'electrolysis','Kolbe electrolysis','2 CH₃COO⁻ → CH₃CH₃ ＋ 2 CO₂ ＋ 2 e⁻（陽極）','脱炭酸 ラジカル 酢酸イオン 酸化 エタン 電気分解 脱羧 电解 自由基');
  model('hunsdiecker','ハンスディーカー反応',decarb,'silver','Hunsdiecker reaction','EtCOOAg ＋ Br₂ → EtBr ＋ CO₂ ＋ AgBr','銀塩 ラジカル プロピオン酸銀 脱炭酸臭素化 汉斯狄克 自由基 溴代 脱羧 Kochi コチ反応 フンスディーカー フンスディッカー ハンスディッカー');
  model('lactone','分子内エステル化',multi,'hydroxy','Lactonization','4-ヒドロキシ酪酸 ⇌ γ-ブチロラクトン ＋ H₂O','γ ラクトン 環化 ヒドロキシ酸 五員環 内酯 羟基酸 分子内酯化');
  guide('hydroxy','ラクトンの生成と環の大きさ',multi,'Hydroxy acids','ラクトン ヒドロキシ酸 δ γ 分子内エステル化 大環状ラクトン 高希釈 内酯 マクロラクトン');
  model('delta','δ-ラクトンの生成',multi,'hydroxy','Six-membered lactone formation','HO(CH₂)₄COOH ⇌ δ-バレロラクトン ＋ H₂O','デルタ 六員環 内酯 环化 羟基酸 分子内エステル化 酯化');
  model('lactide','乳酸からラクチドへ',multi,'lactide-ring','Cyclic diester formation','2 CH₃CH(OH)COOH ⇌ ラクチド ＋ 2 H₂O','交酯 丙交酯 環状二量体 lactide ジエステル 分子間 縮合 α-ヒドロキシ酸 ラクチド 丙交酯');
  model('condensation','ポリエステルの縮合重合',multi,'polyester','Polycondensation of hydroxy acids','n HO–R–COOH → HO–[R–CO–O]ₙ₋₁–R–COOH ＋ (n−1) H₂O','縮重合 脱水縮合 重縮合 聚酯 缩聚 polyester ヒドロキシ酸');
  model('pla','ラクチドの開環重合',multi,'polyester','Ring-opening polymerization of lactide','n ラクチド → ポリ乳酸（乳酸単位 2n 個）','PLA 聚乳酸 开环聚合 交酯 ポリエステル polylactic acid');
  model('pcl','ε-カプロラクトンの開環重合',multi,'polyester','Ring-opening polymerization of ε-caprolactone','n ε-カプロラクトン → ポリカプロラクトン','PCL 己内酯 聚酯 开环聚合 ポリエステル 七員環 縮合との比較');
  model('nylon','ナイロン 66 の縮合重合',multi,'polyamide','Nylon 66','–COOH ＋ H₂N– → –CONH– ＋ H₂O','ナイロン66 ナイロン6,6 ポリアミド アジピン酸 ヘキサメチレンジアミン 尼龙66 聚酰胺 縮重合');
  guide('diacids','ジカルボン酸の加熱',multi,'Heating dicarboxylic acids','脱水 脱炭酸 シュウ酸 マロン酸 コハク酸 グルタル酸 アジピン酸 ピメリン酸 酸無水物 環状 ケトン 二元酸 二元羧酸 受热 加热 酸酐 脱羧 ブラン則 Blanc 則 ブランの法則');
  model('oxalic','シュウ酸の熱分解',multi,'diacids','Oxalic acid decomposition','HOOC–COOH → HCOOH ＋ CO₂','草酸 乙二酸 ギ酸 脱炭酸 一酸化炭素 脱羧');
  model('malonic','マロン酸の脱炭酸',multi,'diacids','Decarboxylation of malonic acid','HOOC–CH₂–COOH → CH₃COOH ＋ CO₂','丙二酸 脱羧 酢酸 六員環状 エノール');
  model('succinic','コハク酸の脱水',multi,'diacids','Succinic anhydride formation','HOOC–(CH₂)₂–COOH → 無水コハク酸 ＋ H₂O','丁二酸 琥珀酸 酸無水物 五員環');
  model('glutaric','グルタル酸の脱水',multi,'diacids','Glutaric anhydride formation','HOOC–(CH₂)₃–COOH → 無水グルタル酸 ＋ H₂O','戊二酸 酸無水物 六員環');
  model('adipic','アジピン酸の環化',multi,'diacids','Ketonic decarboxylation of adipic acid','HOOC–(CH₂)₄–COOH → シクロペンタノン ＋ CO₂ ＋ H₂O','己二酸 环戊酮 環状ケトン 五員環 脱炭酸 脱羧');
  model('pimelic','ピメリン酸の環化',multi,'diacids','Ketonic decarboxylation of pimelic acid','HOOC–(CH₂)₅–COOH → シクロヘキサノン ＋ CO₂ ＋ H₂O','庚二酸 环己酮 環状ケトン 六員環 脱炭酸 脱羧');
  guide('oxidation','酸化による合成',preparation,'Oxidation','第一級アルコール アルデヒド アルケン 酸化開裂 醇 醛 氧化');
  shared('oxidation',preparation,'エタノールの Jones 酸化','alcohol/oxidation/?reaction=ethanol&substrate=water','酢酸 アルコール CrO₃ ジョーンズ 乙醇 氧化');
  shared('oxidation',preparation,'エタノールの KMnO₄ 酸化','alcohol/oxidation/?reaction=kmno4&substrate=ethanol','第一級アルコール 過マンガン酸カリウム 高锰酸钾 酢酸塩');
  shared('oxidation',preparation,'プロパナールの酸化','carbonyl/addition/?group=oxidation&reaction=oxidize&substrate=acid','アルデヒド プロピオン酸 丙醛 氧化');
  model('nitrile','ニトリルの加水分解（塩基性）',preparation,'hydrolysis','Basic hydrolysis of nitriles','CH₃CN → CH₃CONH₂ → CH₃COO⁻ → CH₃COOH','ニトリル アセトニトリル アミドの加水分解 酸性処理 OH⁻ MeCN 腈 水解 乙腈');
  shared('hydrolysis',preparation,'シアノヒドリンの加水分解（酸性）','carbonyl/addition/?group=carbon&reaction=nitrile&substrate=acid','ニトリル α ヒドロキシ酸 酸触媒 腈 氰醇 水解');
  guide('hydrolysis','ニトリルからジカルボン酸へ',preparation,'Dinitrile hydrolysis','ジニトリル 二腈 水解 スクシノニトリル サクシノニトリル コハク酸 シアン化ナトリウム NaCN');
  guide('derivatives','カルボン酸誘導体の加水分解',preparation,'Hydrolysis','エステルの加水分解 けん化 鹸化 アミドの加水分解 酸塩化物 酯水解 皂化 酰胺水解');
  model('carbonation','グリニャール試薬と CO₂',preparation,'carbonation','Carboxylation of a Grignard reagent','EtMgBr ＋ CO₂ → EtCOOMgBr → EtCOOH','Grignard RMgX カルボキシル化 二酸化炭素 エチルマグネシウムブロミド ドライアイス プロピオン酸 炭素鎖 伸長 格氏试剂 二氧化碳 羧化');
  model('li-acid','有機リチウム試薬と CO₂',preparation,'lithiation','Carboxylation','PhLi ＋ CO₂ → PhCOOLi → PhCOOH','安息香酸 フェニルリチウム 有机锂 二氧化碳 羧化 RLi');
  model('li-ketone','過剰の PhLi によるケトンの生成',preparation,'lithiation','Further addition','CO₂ ＋ 2 PhLi → Ph₂C(OLi)₂ → Ph₂CO','有機リチウム試薬 ベンゾフェノン フェニルリチウム 有机锂 二氧化碳 酮 RLi');
  guide('industry','工業的な製法',preparation,'Industrial production','工業合成 ギ酸 酢酸 メタノール カルボニル化 安息香酸 トルエン アジピン酸 テレフタル酸 ナイロン 工业制备 工业制法 甲酸 乙酸 苯甲酸 己二酸 对苯二甲酸 PET p-キシレン ロジウム アセトアルデヒド');
  shared('industry',preparation,'シクロヘキサノールからアジピン酸へ','alcohol/oxidation/?reaction=hno3&substrate=cyclohexanol','硝酸 HNO3 酸化開裂 ナイロン ジカルボン酸 己二酸');
  return entries;
})();
function createAcidIndex() {
  const all=simpleGuideIndex(acidCatalog);
  const headingIndex=simpleGuideIndex(acidCatalog.find(e=>e.headings).headings);
  return {entries:all.entries,search(query){
    const matching=headingIndex.search(query);
    return all.search(query).map(e=>e.headings && matching.length===1 ? matching[0] : e);
  }};
}
