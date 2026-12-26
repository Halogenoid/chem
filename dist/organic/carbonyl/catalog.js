'use strict';
// One record per reaction family, shared by the finder and the model pages.
// Individual substrates are chosen in the viewer and can be linked with @.
const carbonylCatalog = {
  conjugate: ['共役付加','1,2-付加と 1,4-共役付加',[
    ['michael','Michael 付加','マイケル付加','475–477','マロン酸 1,4 供与体 受容体 1,6 迈克尔 麦克尔','position@base enol aldol']
  ]],
  alpha: ['α水素','α 水素の反応',[
    ['enol','エノール化','Enolization','477–479','α-H エノラート 重水素 互変異性 共鳴 交换 enolate 烯醇化','regio alphax aldol michael'],
    ['regio','位置選択性','Kinetic / thermodynamic control','478–479, 487–488','速度論支配 熱力学支配 LDA 動力学 动力学 热力学','enol directed alphax'],
    ['alphax','α-ハロゲン化','α-Halogenation','480–481','臭素化 α卤化 bromination','haloform enol favorskii protection@elimination'],
    ['haloform','ハロホルム反応','Haloform reaction','481–482','ヨードホルム 碘仿 卤仿 I₂ iodoform','alphax identify cleavage']
  ]],
  aldol: ['縮合','アルドール反応',[
    ['aldol','自己アルドール反応','Aldol reaction','482–485','付加 脱水 自身缩合 羟醛缩合 酸 塩基 逆 aldol condensation','enol cross intra michael'],
    ['cross','交差アルドール縮合','Crossed aldol','486','Claisen–Schmidt クライゼン シュミット 克莱森 施密特 交叉缩合 交叉羟醛缩合 交错羟醛缩合 交差アルドール ベンズアルデヒド crossed aldol','aldol directed cannizzaro michael'],
    ['intra','分子内アルドール縮合','Intramolecular aldol','485','環化 分子内缩合 分子内羟醛缩合 閉環 環状','aldol michael directed'],
    ['vinylogy','ビニロジーと分子内 1,4-付加','Vinylogy','485','イソホロン ホロン メシチルオキシド アセトン 插烯规则 插烯系规则 插烯 异佛尔酮 异佛耳酮 异佛乐酮 phorone isophorone mesityl oxide','aldol@acetone intra michael enol'],
    ['directed','位置を選ぶアルドール反応','Directed aldol','487–489','定向缩合 定向羟醛缩合 LDA シリルエノールエーテル TiCl₄ 向山 Mukaiyama イミン','regio cross imine aldol']
  ]],
  shift: ['転位','アルデヒド・ケトンの転位',[
    ['beckmann','ベックマン転位','Beckmann','490–491','オキシム ラクタム カプロラクタム 贝克曼 重排 ナイロン','oxime oxime-ez baeyer'],
    ['favorskii','ファヴォルスキー転位','Favorskii','492','Favorski ファボルスキー 環縮小 α-ハロケトン 缩环 法沃斯基','alphax protection@elimination baeyer'],
    ['benzilic','ベンジル酸転位','Benzilic acid','492–493','ベンジル ジケトン 二苯乙醇酸 benzil','baeyer cannizzaro pinacol'],
    ['baeyer','バイヤー・ビリガー酸化','Baeyer–Villiger','493–494, 497','バイヤー・ヴィリガー ラクトン 過酸 拜耳 氧化重排 BV','beckmann favorskii cleavage']
  ]],
  oxidation: ['酸化','酸化とアルデヒドの検出',[
    ['oxidize','アルデヒドの酸化','Aldehyde oxidation','494–495','自動酸化 自氧化 過酸 酸素 radical autoxidation','identify cannizzaro cleavage'],
    ['cannizzaro','カニッツァロ反応','Cannizzaro','495–496','不均化 歧化 康尼查罗 交差 分子内 カンニッツァーロ','aldol cross oxidize mpv'],
    ['cleavage','ケトンの酸化開裂','Oxidative cleavage','496–497','酸化的開裂 環状 断裂 酮的氧化','baeyer oxidize haloform'],
    ['identify','銀鏡反応とフェーリング反応','Tollens / Fehling','497','トレンス 银镜 斐林 銀 アルデヒドの検出','oxidize haloform cannizzaro']
  ]],
  reduction: ['還元','カルボニル基の還元',[
    ['deoxy','メチレンへの還元','Clemmensen / Wolff–Kishner','497–499','クレメンゼン ウォルフ キシュナー 黄鸣龙 Huang Minlon ヒドラゾン 脱酸素 脱硫','hydrazone desulfurize hydride'],
    ['hydrogen','接触水素化','Catalytic hydrogenation','499–500','水素添加 Pt Pd 触媒 催化氢化','hydride metal position'],
    ['hydride','ヒドリド還元','NaBH₄ / LiAlH₄','500–501','水素化ホウ素ナトリウム 水素化アルミニウムリチウム 氢化物 Cram 硼氢化钠','cram borane mpv acyl'],
    ['borane','ボラン還元','Diborane','501–502','ジボラン B₂H₆ 乙硼烷 BH₃ 硼烷 硼酸酯 水解 ホウ酸エステル 加水分解','hydride hydrogen mpv'],
    ['mpv','MPV 還元','Meerwein–Ponndorf–Verley','502','メールワイン ポンドルフ オッペナウアー Oppenauer 异丙醇铝','oppenauer hydride cannizzaro'],
    ['metal','金属による還元','Electron transfer','503–504','一電子移動 ラジカルアニオン Li NH₃ 共役 活泼金属','pinacol hydrogen position'],
    ['pinacol','ピナコールカップリング','Pinacol coupling','503–504','二分子還元 频哪醇 偶联','metal benzilic aldol']
  ]],
  synthesis: ['合成','アルデヒド・ケトンの合成',[
    ['aryl','芳香族の側鎖から','Benzylic oxidation','505','芳烃 ベンジル位 側鎖酸化 ハロゲン化 NBS','acyl unsaturated oxidize'],
    ['unsaturated','アルケン・アルキンから','Hydroformylation / hydration','506','ヒドロホルミル化 水和 烯烃 炔烃 羰基合成','enol aryl alcoholOx industry'],
    ['acyl','酸塩化物から','Rosenmund / acyl substitution','506–508','ローゼンムント 酰氯 還元 ジアルキル銅リチウム 有機銅','cyano hydride copper'],
    ['cyano','ニトリルから','Stephen / Grignard','508–509','ステファン グリニャール 腈 格氏','grignard imine acyl nitrile']
  ]]
};
const carbonylShortcuts = {
  positions:['α 炭素・β 炭素と α 水素','/organic/notation/#positions'],
  grignardOverview:['グリニャール試薬の基礎','/organic/grignard/'],
  oppenauer:['オッペナウアー酸化','/organic/alcohol/oxidation/?reaction=oppenauer'],
  alcoholOx:['第一級アリルアルコールからアルデヒドへ（MnO₂）','/organic/alcohol/oxidation/?reaction=mno2&substrate=allyl'],
  ethanolOx:['エタノールの酸化（Jones・アセトアルデヒドを経由）','/organic/alcohol/oxidation/?reaction=ethanol&substrate=water'],
  butanolOx:['2-ブタノールから2-ブタノンへ（Jones）','/organic/alcohol/oxidation/?reaction=2-butanol&substrate=water'],
  industry:['工業的製法','/organic/carbonyl/industry/']
};

// A single chapter order for the landing page, the model picker and search.
// A shortcut ending in @example points directly to that substrate.
const carbonylGuide = [
  {id:'addition-co',short:'求核付加',title:'C=O への求核付加',ref:'10.5',groups:['carbon','nitrogen','oxygen','sulfur','stereo'],
   hint:'炭素・窒素・酸素・硫黄の求核剤',
   rows:[
    ['炭素求核剤','grignard lithium crowding cyanohydrin acetylide alkynol'],
    ['シアノヒドリンから','nitrile methacrylate'],
    ['窒素求核剤','ammonia imine enamine acidity reverse oxime oxime-ez hydrazone strecker'],
    ['酸素求核剤','hydrate hydrates acetal cyclic deprotect protection diol'],
    ['硫黄求核剤','bisulfite release thiol thioacetal desulfurize'],
    ['立体選択性','cram hbond']
   ]},
  {id:'conjugate',short:'共役系',title:'共役系への付加',ref:'10.6',groups:['conjugate'],
   hint:'1,2 と 1,4 の比較・Michael 付加',
   rows:[
    ['比較・まとめ','position selectivity copper'],
    ['付加の例','halogen aza trans'],
    ['Michael 付加','michael michael@major michael@beta-cl michael@six michael@twice'],
    ['関連反応','enol vinylogy']
   ]},
  {id:'alpha',short:'α 位・縮合',title:'α 位の反応と縮合',ref:'10.7–10.8',groups:['alpha','aldol'],
   hint:'エノール化・α 置換・アルドール',
   rows:[
    ['α 水素の反応','enol enol@ring-d regio alphax alphax@protected haloform haloform@ethanol'],
    ['アルドール反応','aldol intra vinylogy cross cross@acetone-donor directed'],
    ['位置を選ぶ','directed@ring-et3n directed@ring-lda directed@imine']
   ]},
  {id:'shift',short:'転位',title:'転位反応',ref:'10.9',groups:['shift'],
   hint:'環拡大・環縮小・酸素の挿入',
   rows:[
    ['環の大きさが変わる例','beckmann favorskii'],
    ['転位と酸化','benzilic baeyer']
   ]},
  {id:'redox',short:'酸化・還元',title:'酸化・還元と検出',ref:'10.10–10.11',groups:['oxidation','reduction'],
   hint:'銀鏡反応・水素化・脱酸素',
   rows:[
    ['酸化・不均化','oxidize cannizzaro cleavage baeyer'],
    ['検出','identify identify@copper haloform'],
    ['C=O を CH₂ に','deoxy deoxy@wolff deoxy@nickel'],
    ['アルコールへの還元','hydrogen hydride borane mpv metal pinacol'],
    ['還元の選択性','hydride@equatorial hydride@cram-major hydride@retained-ester hydride@tri-eq hydride@mono-eq']
   ]},
  {id:'synthesis',short:'合成',title:'アルデヒド・ケトンの合成',ref:'10.12–10.13',groups:['synthesis','industry'],
   hint:'原料別の合成法・工業的製法',
   rows:[
    ['出発物質','aryl unsaturated acyl cyano'],
    ['アルコールの酸化','alcoholOx ethanolOx butanolOx oppenauer'],
    ['酸塩化物から','acyl@rosenmund acyl@al acyl@excess acyl@amide acyl@cuprate acyl@capture'],
    ['工業的製法','industry formaldehyde acetaldehyde acetone cyclohexanone']
   ]}
];

const carbonylLabels = {
  grignard:'グリニャール試薬',lithium:'有機リチウム',crowding:'競争反応',cyanohydrin:'シアノヒドリン',
  acetylide:'アセチリド',alkynol:'ビニルアセチレン',nitrile:'ニトリルの変換',methacrylate:'脱水とメタクリル酸',
  ammonia:'アンモニア',imine:'イミン',enamine:'エナミン',acidity:'酸の働き',reverse:'イミン・エナミンの加水分解',
  oxime:'オキシム', 'oxime-ez':'オキシムの E/Z',hydrazone:'ヒドラゾン',strecker:'Strecker 反応',
  hydrate:'水和',hydrates:'水和平衡',acetal:'アセタール',cyclic:'環状ケタール',deprotect:'脱保護',
  protection:'ケトンの保護',diol:'ジオールの保護',bisulfite:'亜硫酸水素塩の付加',release:'付加物からの回収',
  thiol:'チオール',thioacetal:'チオアセタール',desulfurize:'脱硫・加水分解',cram:'Cram 則',hbond:'水素結合と攻撃面',
  position:'1,2-付加と 1,4-付加',halogen:'C=C への求電子付加',selectivity:'試薬と置換基の影響',copper:'銅の効果',
  aza:'アミンの共役付加',trans:'環状基質の立体配置',
  michael:'Michael 付加の基本','michael@major':'α 位の選択','michael@beta-cl':'β-Cl の脱離','michael@six':'1,6-付加','michael@twice':'連続付加',
  'enol@ring-d':'環の H/D 交換','alphax@protected':'アセタール経由の臭素化','haloform@ethanol':'エタノールとヨードホルム',
  cross:'交差アルドール縮合','cross@acetone-donor':'供与体の比較',vinylogy:'ビニロジーとイソホロン',
  'directed@ring-et3n':'向山アルドール（Et₃N）','directed@ring-lda':'向山アルドール（LDA）','directed@imine':'イミン経由',
  identify:'銀鏡反応','identify@copper':'フェーリング反応',deoxy:'Clemmensen 還元','deoxy@nickel':'チオケタールの脱硫','deoxy@wolff':'Wolff–Kishner 還元',
  hydride:'NaBH₄・LiAlH₄','hydride@equatorial':'4-t-Bu 体','hydride@cram-major':'Cram 則とケトン',
  'hydride@retained-ester':'エステルの保持','hydride@tri-eq':'3,3,5-トリメチル体','hydride@mono-eq':'2-メチル体',
  'acyl@rosenmund':'Rosenmund 還元','acyl@al':'アルデヒドで止める','acyl@excess':'過還元','acyl@amide':'アミド経由','acyl@cuprate':'有機銅','acyl@capture':'アルケンへの付加',
  industry:'製法の一覧'
};

// Section headings inside long native selectors keep iOS and keyboard controls.
const carbonylOptionGroups = {
  carbon:[['有機金属','grignard lithium crowding'],['シアノヒドリンとその変換','cyanohydrin nitrile methacrylate'],['アルキン','acetylide alkynol']],
  nitrogen:[['アミンとアンモニア','ammonia imine enamine acidity reverse'],['アンモニア誘導体など','oxime oxime-ez hydrazone strecker']],
  oxygen:[['水','hydrate hydrates'],['アルコールと保護基','acetal cyclic deprotect protection diol']],
  conjugate:[['比較・まとめ','position selectivity copper'],['付加の例','halogen aza trans'],['Michael 付加','michael']],
  reduction:[['酸素を除く','deoxy'],['水素化とヒドリド移動','hydrogen hydride borane mpv'],['電子移動','metal pinacol']],
  cross:[['Claisen–Schmidt 反応','cinnamaldehyde benzal double furyl pinacolone'],['アセトンとアセトアルデヒド','acetone-donor ethanal-donor']],
  michael:[['供与体と受容体','malonate diketone acetoacetate'],['位置選択性と脱離','major minor beta-cl'],['共役鎖の長さ','six four'],['アクリロニトリルへの連続付加','twice malonate-twice'],['ほかの供与体','nitro ethanal']],
  selectivity:[['鎖状のエノン','phenyl phenyl14 ethyl ethyl12'],['大きな置換基','tbuPh tbuEt'],['アルデヒドとカルコン','cinnamaldehyde cinnamylEt chalcone']],
  directed:[['鎖状のケトン','lda terminal internal silyl'],['環状のケトン・向山アルドール','ring-et3n ring-lda'],['アルデヒドを供与体に','imine']],
  hydride:[['単純なカルボニル化合物','nabh4-ketone nabh4-aldehyde lialh4-ketone lialh4-aldehyde'],['LiAlH₄・4-tert-ブチル体','equatorial axial'],['LiAlH₄・Cram 則','cram-major cram-minor'],['かさ高い還元剤','retained-ester'],['NaBH₄・環状ケトン','tri-eq tri-ax mono-eq mono-ax']],
  acyl:[['アルデヒドと過還元','rosenmund al excess amide'],['ケトンの合成','cuprate alkynyl cadmium'],['アルケン・アルキンとの反応','capture eliminate acetylene']]
};

const carbonylPathways={
  'addition-co':[['付加後の反応','dienes hmt vinylon']],
  alpha:[['環の大きさ','aldol-ring']],
  shift:[['移動基を追う','pinacol-shift beckmann-more']],
  redox:[['誘導体による検出','dnph']],
  synthesis:[['開裂・脱炭酸','periodate ozone ketoacid'],['触媒と原料','industry-co']]
};
