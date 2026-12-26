'use strict';
// Links point to the original models, including their substrate and reaction mode.
const pathwayLink=(()=>{
  const external={
    e1:['E1 反応','substitution-elimination/e1/'],dehydration:['アルコールの脱水','alcohol/dehydration/?reaction=alkene'],
    'full-h2':['アルケンからアルカンへの水素化','addition/?reaction=ene-h2'],
    sn1:['SN1 と転位','substitution-elimination/sn1-carbocation-rearrangement/'],
    sn2:['SN2 と立体反転','substitution-elimination/sn2/'],
    e2:['E2 とアンチペリプラナー配座','substitution-elimination/e2/'],
    oxonium:['オキソニウム塩の反応','ether/oxonium/#transfer'],
    will:['Williamson 合成','ether/synthesis/?reaction=williamson'],
    mtbe:['アルコールの付加（MTBE）','ether/synthesis/?reaction=alkene-addition'],
    crown:['クラウンエーテル','ether/synthesis/?reaction=intramolecular#crown'],
    epwater:['水による開環','ether/epoxide/?mode=acid&reaction=propylene-water'],
    epamine:['アミンによる開環','ether/epoxide/?mode=base&reaction=amine'],
    close:['ハロヒドリンの閉環','ether/epoxide/?mode=formation&reaction=halohydrin'],
    epoxidation:['過酸によるエポキシ化','ether/epoxide/?mode=formation&reaction=peracid&substrate=z'],
    'co-factory':['アルデヒド・ケトンの製法','carbonyl/industry/'],
    'acid-ox':['酸化によるカルボン酸の合成','carboxylic-acids/#oxidation'],
    'acid-factory':['カルボン酸の工業的製法','carboxylic-acids/#industry'],
    adipic:['シクロヘキサノールからアジピン酸へ','alcohol/oxidation/?reaction=hno3&substrate=cyclohexanol']
  };
  for(const [key,name,group,slug,sub] of [
    ['coupling','ピナコールカップリング','reduction','pinacol'],
    ['acetylide','アセチリドのカルボニル付加','carbon'],
    ['alkynol','ビニルアセチレンの付加','carbon'],
    ['benzyl','ベンジル位の臭素化','synthesis','aryl','bromo'],
    ['imine','イミンの生成','nitrogen'],['ammonia','アンモニアの付加','nitrogen'],
    ['oxime','オキシムの生成','nitrogen'],['hydrazone','ヒドラゾンの生成','nitrogen'],
    ['silver-test','銀鏡反応','oxidation','identify','silver'],['acetal','アセタールの生成','oxygen'],
    ['aldol','自己アルドール反応','aldol'],['intra','分子内アルドール縮合','aldol'],
    ['beckmann','ベックマン転位','shift']
  ])external[key]=[name,'carbonyl/addition/?group='+group+'&reaction='+(slug||key)+(sub?'&substrate='+sub:'')];
  for(const [key,name,slug] of [
    ['fischer','フィッシャーエステル化'],['beta-keto','β-ケト酸の脱炭酸'],['anion','トリクロロ酢酸の脱炭酸'],
    ['hunsdiecker','ハンスディーカー反応'],['kolbe','コルベ電解'],['chloride','SOCl₂ とカルボン酸'],
    ['hvz','HVZ 反応'],['glutaric','グルタル酸の脱水'],['succinic','コハク酸の脱水'],
    ['alkylation','カルボン酸の α-アルキル化'],['nitrile-acid','ニトリルの加水分解','nitrile']
  ])external[key]=[name,'carboxylic-acids/reactions/?reaction='+(slug||key)];
  for(const [key,name,slug] of [
    ['carbene','カルベンの付加','ene-carbene'],['radical','HBr のラジカル付加','ene-radical'],
    ['hbr','HBr の求電子付加','ene-hbr'],['br2','Br₂ の付加','ene-br2'],
    ['hydration','酸触媒による水和','ene-water'],['boron','ヒドロホウ素化・酸化','ene-boron'],
    ['h2','接触水素化','ene-h2'],['partial','Lindlar 触媒と Na/NH₃','yne-reduction'],
    ['yne-boron','アルキンのヒドロホウ素化・酸化','yne-boron'],['yne-br2','アルキンへの Br₂ 付加','yne-br2'],
    ['yne-hbr','HBr の段階的な付加','yne-hbr'],['yne-radical','アルキンへのラジカル付加','yne-radical'],
    ['yne-water','水銀触媒によるアルキンの水和','yne-water'],
    ['yne-nu','アルコールのビニル化','yne-nucleophile']
  ])external[key]=[name,'addition/?reaction='+slug];
  return key=>{
    if(Object.hasOwn(pathways.byId,key))return pathways.byId[key];
    const [title,path]=external[key];
    return {title,href:'/organic/'+path};
  };
})();
