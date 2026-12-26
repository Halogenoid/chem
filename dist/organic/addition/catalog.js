'use strict';

// These descriptions also drive the organic search index without loading the models.
const additionCatalog = [
  ['ene-hbr', 'ハロゲン化水素の付加（HBr）', 'Hydrohalogenation',
    'プロペン ＋ HBr → 2-ブロモプロパン',
    '求電子付加 マルコフニコフ Markovnikov カルボカチオン 溴化氢 马氏规则'],
  ['ene-br2', 'ハロゲンの付加（Br₂）', 'Halogenation',
    'プロペン ＋ Br₂ → 1,2-ジブロモプロパン',
    'ブロモニウムイオン 臭素 anti アンチ付加 溴鎓离子 溴化'],
  ['ene-water', '酸触媒による水和', 'Acid-catalyzed hydration',
    'プロペン ＋ H₂O → 2-プロパノール',
    'H₃O⁺ マルコフニコフ アルコール 2-メチルプロペン tert-ブタノール 脱水 水合'],
  ['ene-ohbr', 'ハロヒドリンの生成', 'Halohydrin formation',
    'プロペン ＋ Br₂ ＋ 2 H₂O → CH₃CH(OH)CH₂Br ＋ H₃O⁺ ＋ Br⁻',
    'ハロゲン化 ブロモニウムイオン エポキシド anti 溴醇 卤代醇'],
  ['ene-radical', 'HBr のラジカル付加', 'Radical addition of HBr',
    'プロペン ＋ HBr → 1-ブロモプロパン',
    '過酸化物効果 ROOR 反マルコフニコフ 連鎖 反马氏 自由基'],
  ['ene-carbene', 'カルベンの付加', 'Carbene addition',
    'cis-2-ブテン ＋ :CH₂ → cis-1,2-ジメチルシクロプロパン',
    'シクロプロパン化 一重項 メチレン 立体特異的 协同 卡宾'],
  ['ene-boron', 'ヒドロホウ素化・酸化', 'Hydroboration–oxidation',
    'プロペン → 1-プロパノール',
    'ヒドロボレーション ボラン 9-BBN H₂O₂ syn 反マルコフニコフ 硼氢化 氧化'],
  ['ene-h2', '接触水素化', 'Catalytic hydrogenation',
    'cis-2-ブテン ＋ H₂ → ブタン',
    '金属触媒 Pd syn シン付加 触媒還元 催化氢化'],
  ['yne-hbr', 'ハロゲン化水素の付加（HBr）', 'Hydrohalogenation',
    'プロピン → 2-ブロモプロペン → 2,2-ジブロモプロパン',
    'HBr 求電子付加 マルコフニコフ gem ジハロゲン化物 2当量 溴化氢'],
  ['yne-br2', 'ハロゲンの付加（Br₂）', 'Halogenation',
    '2-ブチン → ジブロモアルケン → テトラブロモアルカン',
    'Br₂ 臭素 anti アンチ付加 2当量 溴化'],
  ['yne-water', '水和とケト–エノール互変異性', 'Hydration and keto–enol tautomerism',
    'プロピン ＋ H₂O → エノール → アセトン',
    'Hg²⁺ 水銀 酸触媒 H₃O⁺ マルコフニコフ メチルケトン 水合 互变异构'],
  ['yne-radical', 'HBr のラジカル付加', 'Radical addition of HBr',
    '1-ヘキシン ＋ HBr → 1-ブロモ-1-ヘキセン',
    '過酸化物 ROOR 反マルコフニコフ ビニルラジカル 自由基 反马氏'],
  ['yne-nucleophile', '求核付加', 'Nucleophilic addition',
    'アセチレン ＋ エタノール → エチルビニルエーテル',
    'エトキシド EtO⁻ ビニル化 アルコキシド 亲核加成 乙炔'],
  ['yne-boron', 'ヒドロホウ素化・酸化', 'Hydroboration–oxidation',
    'プロピン → エノール → プロパナール',
    'ヒドロボレーション ボラン アルデヒド 反マルコフニコフ エノラート 硼氢化'],
  ['yne-reduction', '部分還元によるアルケンの生成', 'Partial reduction to alkenes',
    '2-ブチン → cis-2-ブテン または trans-2-ブテン',
    'Lindlar リンドラー 水素化 H₂ Na 液体アンモニア NH₃ syn anti 顺式 反式 部分还原']
].map(([slug, title, english, equation, keywords]) => {
  const alkene = slug.startsWith('ene-');
  const group = alkene ? 'アルケンの付加反応' : 'アルキンの付加反応';
  const aliases = alkene ? 'alkene 烯烃' : 'alkyne 炔烃';
  return {
    slug, title, group, english, equation,
    family: alkene ? 'alkene' : 'alkyne',
    panel: ({'ene-carbene':'three','ene-boron':'oxidation','ene-h2':'reduction','yne-reduction':'reduction'})[slug] ?? 'addition',
    terms: [aliases, 'addition 加成反应', english, equation, keywords].join(' '),
    href: '/organic/addition/?reaction=' + slug
  };
});
