'use strict';
// Short button labels and full search titles share the same deep link.
function createAlcoholIndex(){
  const entries=[];
  function group(section,group,ref,terms,rows) {
    for(const [label,target,keywords=''] of rows) {
      const href=target.startsWith('/')?target:'/organic/alcohol/'+section+'/?'+target;
      const title=section==='grignard'?'グリニャール試薬｜'+label:group==='その他の酸化'?label:group+'｜'+label;
      entries.push({section,group,ref,title,label,href,terms:terms+' '+keywords});
    }
  }
  group('halogenation','HBr','第7章','ハロゲン化 臭化水素 置換 臭化アルキル',[
    ['エタノール（SN2）','reaction=hbr-ethanol','第一級 EtOH ethanol 乙醇'],
    ['tert-ブタノール（SN1）','reaction=hbr-tert-butanol','第三級 tBuOH tert-butanol 叔丁醇']
  ]);
  group('halogenation','PBr₃','第7章','ハロゲン化 三臭化リン 臭化アルキル SN2',[
    ['エタノール','reaction=pbr3-ethanol','第一級 EtOH ethanol 乙醇'],
    ['2-ブタノール','reaction=pbr3-2-butanol','第二級 反転 2-butanol']
  ]);
  group('halogenation','SOCl₂','第7章','ハロゲン化 塩化チオニル 2-ブタノール 第二級 2-butanol 塩化アルキル thionyl chloride 氯化亚砜',[
    ['ピリジンなし（SNi・保持）','reaction=socl2&substrate=without-pyridine','without pyridine 无吡啶 保留'],
    ['ピリジンあり（SN2・反転）','reaction=socl2&substrate=with-pyridine','with pyridine 有吡啶 反转']
  ]);
  group('halogenation','脱離基への変換','第7章','スルホン酸エステル 置換 反転 SN2 PhSO2Cl 重水素 ピリジン',[
    ['ベンゼンスルホン酸エステルと NaI','reaction=sulfonate','ヨウ化ナトリウム']
  ]);
  group('dehydration','アルケンの生成','第7章','アルコールの脱水 分子内脱水 脱離 アルケン elimination',[
    ['2-ブタノール → 1-ブテン','reaction=alkene&substrate=terminal','第二級 2-butanol 末端'],
    ['2-ブタノール → (E)-2-ブテン','reaction=alkene&substrate=e','第二級 2-butanol trans トランス'],
    ['2-ブタノール → (Z)-2-ブテン','reaction=alkene&substrate=z','第二級 2-butanol cis シス'],
    ['tert-ブタノール → 2-メチルプロペン','reaction=alkene&example=tert-butanol','第三級 E1 tBuOH tert-butanol 叔丁醇']
  ]);
  group('dehydration','分子間脱水','第7章','エーテルの合成 アルコールの脱水',[
    ['エタノール','reaction=intermolecular&substrate=etoh','第一級 ジエチルエーテル SN2 EtOH ethanol 乙醇'],
    ['2-プロパノール','reaction=intermolecular&substrate=iproh','第二級 イソプロパノール ジイソプロピルエーテル SN1 iPrOH'],
    ['tert-ブタノールとエタノール','reaction=intermolecular&substrate=mixed','第三級 第一級 混合エーテル EtOH SN1']
  ]);
  group('dehydration','ジオールの分子内脱水','第7章','環状エーテルの合成 アルコールの脱水 閉環',[
    ['1,4-ブタンジオール → THF','reaction=intramolecular&substrate=thf','五員環 テトラヒドロフラン'],
    ['1,5-ペンタンジオール → THP','reaction=intramolecular&substrate=thp','六員環 テトラヒドロピラン'],
    ['ジエチレングリコール → 1,4-ジオキサン','reaction=intramolecular&substrate=dioxane','六員環']
  ]);
  group('oxidation','KMnO₄','7.9','過マンガン酸カリウム 酸化 高锰酸钾',[
    ['エタノール','reaction=kmno4&substrate=ethanol','第一級 EtOH ethanol 乙醇'],
    ['2-エチルヘキサン-1-オール','reaction=kmno4&substrate=ethylhexanol','第一級 塩基性'],
    ['2-ブタノール','reaction=kmno4&substrate=2-butanol','第二級 2-butanol'],
    ['tert-ブタノール（中性・塩基性）','reaction=kmno4&substrate=tert-butanol','第三級 tBuOH tert-butanol'],
    ['tert-ブタノール（酸性）','reaction=kmno4&substrate=tert-butanol-acid','第三級 tBuOH tert-butanol']
  ]);
  group('oxidation','活性 MnO₂','7.9','二酸化マンガン アリル位 選択的 酸化',[
    ['アリルアルコール','reaction=mno2&substrate=allyl','第一級'],
    ['両末端に OH があるジオール','reaction=mno2&substrate=diol'],
    ['3-ブテン-2-オール','reaction=mno2&substrate=3-buten-2-ol','第二級']
  ]);
  group('oxidation','Jones 酸化','7.9','クロム酸 ジョーンズ CrO3',[
    ['エタノール（水が塩基）','reaction=ethanol&substrate=water','第一級 EtOH ethanol 乙醇'],
    ['エタノール（環状経路）','reaction=ethanol&substrate=cyclic','第一級 EtOH ethanol 乙醇'],
    ['2-ブタノール（水が塩基）','reaction=2-butanol&substrate=water','第二級 2-butanol'],
    ['2-ブタノール（環状経路）','reaction=2-butanol&substrate=cyclic','第二級 2-butanol']
  ]);
  group('oxidation','硝酸による酸化','7.9','HNO3',[
    ['シクロヘキサノール','reaction=hno3&substrate=cyclohexanol','第二級'],
    ['3-クロロプロパン-1-オール','reaction=hno3&substrate=chloropropanol','第一級'],
    ['グリセルアルデヒド','reaction=hno3&substrate=glyceraldehyde','両末端']
  ]);
  group('oxidation','その他の酸化','7.9','酸化',[
    ['オッペナウアー酸化','reaction=oppenauer','2-ブタノール Oppenauer 第二級'],
    ['Pfitzner–Moffatt 酸化','reaction=pfitzner-moffatt','4-ニトロベンジルアルコール DMSO モファット']
  ]);
  for(const [id,name,terms] of [['nabh4','NaBH₄','水素化ホウ素ナトリウム 硼氢化钠'],['lialh4','LiAlH₄','水素化アルミニウムリチウム LAH 氢化铝锂']]){
    const rows=[
      ['2-ブタノン','reaction='+id+'&substrate=ketone','ケトン 第二級 2-ブタノール butanone 丁酮'],
      ['アセトアルデヒド','reaction='+id+'&substrate=aldehyde','エタノール 第一級 acetaldehyde 乙醛']
    ];
    if(id==='lialh4')rows.push(['酢酸メチル','reaction=lialh4&substrate=ester','エステル 第一級 methyl acetate 乙酸甲酯']);
    group('reduction',name,'10.11','アルコールの合成 カルボニル化合物の還元 ヒドリド還元 '+terms,rows);
  }
  group('grignard','カルボニル基への付加','10.5','アルコールの合成 Grignard 格氏试剂 RMgX EtMgBr カルボニル 求核付加',[
    ['調製から酸性処理まで','/organic/grignard/','ブロモエタン Mg アセトアルデヒド 2-ブタノール エチルマグネシウムブロミド 水'],
    ['アルデヒドへの付加（アセトアルデヒド）','/organic/carbonyl/addition/?group=carbon&reaction=grignard&substrate=aldehyde','アセトアルデヒド 乙醛 acetaldehyde'],
    ['ケトンへの付加（アセトン）','/organic/carbonyl/addition/?group=carbon&reaction=grignard&substrate=ketone','アセトン 丙酮 acetone']
  ]);
  const carbonyl='/organic/carbonyl/addition/?group=',epoxide='/organic/ether/epoxide/?mode=';
  group('acetal','カルボニル基の保護','10.5','アルコール カルボニル 酸触媒 保護基',[
    ['アセタールの生成',carbonyl+'oxygen&reaction=acetal','アルデヒド メタノール ブタナール acetal 缩醛'],
    ['環状ケタールの生成',carbonyl+'oxygen&reaction=cyclic','ケトン ジオール ketal 缩酮']
  ]);
  group('oxidation','ヨードホルム反応','10.7','アルコールの酸化 I₂ OH⁻ ヨウ素 碘仿 iodoform',[
    ['エタノールから CHI₃ へ',carbonyl+'alpha&reaction=haloform&substrate=ethanol','アセトアルデヒド EtOH 乙醇']
  ]);
  group('grignard','エステルへの付加','10.5','アルコールの合成 Grignard 格氏试剂 RMgX エステル',[
    ['エステルへの二段階の付加',carbonyl+'oxygen&reaction=protection&substrate=ester&phase=addition','ケトンの保護 ケタール 第三級 酯']
  ]);
  group('grignard','エポキシドの開環','第7章','アルコールの合成 Grignard 格氏试剂 RMgX EtMgBr エポキシド 開環 环氧 开环',[
    ['エチレンオキシド',epoxide+'base&reaction=grignard','第一級 1-ブタノール ethylene oxide 环氧乙烷'],
    ['プロピレンオキシド',epoxide+'base&reaction=propylene-grignard','第二級 2-ペンタノール propylene oxide 环氧丙烷']
  ]);
  group('epoxide','加水分解','第7章','エポキシド 開環 ジオール プロピレンオキシド',[
    ['酸性（H₂O）',epoxide+'acid&reaction=propylene-water','酸触媒'],
    ['塩基性（OH⁻）',epoxide+'base&reaction=hydroxide','水酸化物イオン']
  ]);
  group('epoxide','還元開環','第7章','エポキシド 開環 プロピレンオキシド アルコールの合成',[
    ['LiAlH₄',epoxide+'reduction&reaction=lialh4','ヒドリド'],
    ['B₂H₆',epoxide+'reduction&reaction=borane','ボラン ジボラン']
  ]);
  group('ester','フィッシャーエステル化','','アルコール エタノール カルボン酸 酢酸 酢酸エチル ¹⁸O Fischer esterification 酯化',[
    ['酢酸とエタノール','/organic/carboxylic-acids/reactions/?reaction=fischer']
  ]);
  group('ester','第三級アルコール','','アルコール 第三級 酢酸 置換 酯化 叔丁醇 三级醇',[
    ['tert-ブタノール','/organic/carboxylic-acids/reactions/?reaction=tertiary','カルボカチオン ¹⁸O']
  ]);
  group('ester','アシリウムイオン経由','','アルコール エステル化 メタノール 酰基正离子 酯化',[
    ['2,4,6-トリメチル安息香酸とメタノール','/organic/carboxylic-acids/reactions/?reaction=acylium','メシト酸']
  ]);
  group('reduction','カルボン酸の還元','','第一級アルコール 羧酸 还原',[
    ['LiAlH₄ と酢酸','/organic/carboxylic-acids/reactions/?reaction=lah','LAH エタノール'],
    ['BH₃ とニトロ安息香酸','/organic/carboxylic-acids/reactions/?reaction=borane','ボラン B₂H₆']
  ]);
  return simpleGuideIndex(entries);
}
