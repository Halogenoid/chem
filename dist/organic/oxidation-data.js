'use strict';

function oxidationAlcohol(retained, carbonGroup = methyl) {
  const atoms = alcohol([carbonGroup, 'H', retained]);
  atoms.l2 = { ...atoms.l2, ink: 'proton' };
  return atoms;
}

const carbonylPose = { o: [1.27, 0, 0], l1: [-.74, 1.24, 0], l3: [-.74, -1.24, 0] };

function carbonylSummary(equation) {
  return stage('C=O の形成', equation,
    '元の酸素を赤、OH が付いた炭素の H を青で示す。酸化の前後で O–H と C–H が失われ、C–O が二重結合になる。', {
      move: carbonylPose, hide: ['oh', 'l2'],
      break: 'o:oh c:l2', form: 'c=o', summary: true
    });
}

const hydrationWater = {
  wet: hidden(atom('O', -2.36, -1.62, 1.25, 'water')),
  wetH1: hidden(atom('H', -2.22, -.86, 1.68, 'proton')),
  wetH2: hidden(atom('H', -2.98, -1.79, 1.9))
};

function aldehydeHydration() {
  return [
    stage('水が近づく', 'CH₃CHO + H₂O ⇌ CH₃CH(OH)₂',
      '水の酸素を青緑色で表示する。水和で同じ炭素に二つの OH が付く。', {
        show: ['wet', 'wetH1', 'wetH2']
      }),
    stage('アルデヒドの水和', 'CH₃CHO + H₂O ⇌ CH₃CH(OH)₂',
      '水の O が加わり、プロトンの移動を経て水和物ができる。赤は元のアルコールの酸素、青緑は水に由来する酸素である。', {
        move: {
          o: [1.37, .28, -.31], l1: [-.77, 1.12, -.64], l3: [-.78, -1.13, -.57],
          wet: [-.28, -.04, 1.38], wetH1: [1.78, .93, .12], wetH2: [-.63, -.8, 1.83]
        },
        break: 'wet:wetH1', form: 'c:o c:wet o:wetH1', summary: true
      }),
    stage('酢酸への酸化', 'CH₃CH(OH)₂ + [O] → CH₃COOH',
      '水和物の C–H と、赤い酸素上の O–H が酸化で失われる。青緑色の酸素は酢酸の OH に残る。', {
        move: { o: [1.27, 0, 0], l1: [-.75, 1.22, 0], wet: [-.75, -1.2, 0], wetH2: [-.48, -2.07, .16] },
        hide: ['l3', 'wetH1'], break: 'c:l3 o:wetH1', form: 'c=o', summary: true
      })
  ];
}

const chromicAcid = {
  cr: atom('Cr(VI)', 2.9, .34, -.11, 'base'),
  cx: atom('O', 3.08, 1.63, -.5, 'water'),
  cy: atom('O', 2.18, -.65, 1.07, 'water'),
  terminal: atom('OH', 4.23, .6, .01, 'water'),
  cw: atom('O', 3.35, -.8, -.85, 'water'),
  ch: atom('H', 4.12, -1.37, -.77)
};

const chromicAcidBonds = ' cr=cx cr=cy cr:terminal cr:cw cw:ch';

function chromateSteps(product, cyclic) {
  const ester = stage('クロム酸エステルができる', 'R₂CHOH + H₂CrO₄ ⇌ R₂CH–O–Cr(=O)₂OH + H₂O',
    'アルコールの赤い O が Cr(VI) と結合する。O–H の H が水へ移り、C–O–Cr を含むクロム酸エステルができる。ここはエステル化とプロトン移動の前後を示す。', {
      move: {
        cr: [2.94, .34, -.13], cx: [3.25, 1.59, -.58], cy: [2.05, -.61, .97],
        terminal: [4.21, .58, -.10], cw: [.97, -2.27, .71],
        ch: [1.76, -2.79, .71], oh: [.16, -2.66, .73]
      },
      break: 'o:oh cr:cw', form: 'o:cr cw:oh', summary: true
    });

  if (cyclic) {
    return [ester,
      stage('クロム酸基の O が H に向く', 'C–O–Cr–O···H の環状配置',
        '青い α-H の近くにクロム酸エステル自身のオキソ酸素を向ける。C–O–Cr–O–H が一時的に環状に並ぶ。', {
          move: { cy: [1.55, -.8, 1.15], l2: [-.20, -.85, 1.18] }
        }),
      stage('環状の経路で C=O ができる', 'クロム酸エステル → ' + product + ' + H₂CrO₃（Cr(IV)）',
        'エステル内の O が青い H を受け取る。同時に C–H の電子対が C=O を作り、赤い O と Cr の結合が切れる。H の受け手はクロム酸基の酸素なので、H₂CrO₃ と表される Cr(IV) 種が生じる。', {
          move: { ...carbonylPose, l2: [2.3, -1.43, .93] },
          translate: [['cr cx cy terminal', [.71, .46, -.18]]],
          labels: { cr: 'Cr(IV)' },
          break: 'c:l2 o:cr', form: 'c=o cr:cy cy:l2',
          flow: 'cr=cy>cy:l2 c:l2>c=o o:cr>cr'
        })];
  }

  return [ester,
    stage('水が H を取り C=O ができる', 'クロム酸エステル + H₂O → ' + product + ' + HCrO₃⁻（Cr(IV)）+ H₃O⁺',
      '水の O が青い α-H を受け取る。C–H の電子対が C=O の π 結合を作り、O–Cr の電子対は Cr 側へ移る。水は H₃O⁺ になり、Cr(VI) はこの段階で Cr(IV) に還元される。', {
        move: { ...carbonylPose, l2: [.30, -1.58, 1.01] },
        translate: [['cr cx cy terminal', [.7, .49, -.31]]],
        labels: { cr: 'Cr(IV)⁻', cw: 'O⁺' },
        break: 'c:l2 o:cr', form: 'c=o cw:l2',
        flow: 'cw>l2 c:l2>c=o o:cr>cr'
      })];
}

function jonesOxidation(name, primary) {
  const title = 'クロム酸（Jones）｜' + name + (primary ? '（第一級）' : '（第二級）');
  const product = primary ? 'アセトアルデヒド' : '2-ブタノン';
  const note = primary
    ? '含水酸性条件では、生成したアセトアルデヒドが水和し、さらに酢酸まで酸化される。'
    : '第二級アルコールでは、酸化された炭素に二つの炭素基が残るため、生成物はケトンになる。';
  const variants = [false, true].map(cyclic => reaction(
    cyclic ? '環状経路｜クロム酸基内の O' : '水が塩基となる経路',
    note + abbreviation,
    {
      ...oxidationAlcohol(primary ? 'H' : ethyl),
      ...chromicAcid,
      ...(primary ? hydrationWater : {})
    },
    alcoholBonds + chromicAcidBonds + (primary ? ' wet:wetH1 wet:wetH2' : ''),
    ...chromateSteps(product, cyclic),
    ...(primary ? aldehydeHydration() : [])
  ));
  return conditions(title, 'α-H を受け取る酸素', variants, {
    title: 'クロム酸酸化の二つの描き方',
    intro: '共通する中間体は R₂CH–O–Cr(=O)₂OH。OH が結合していた炭素の H が移るとき、同時に C=O が形成され、Cr(VI) が Cr(IV) になる。',
    columns: [
      ['水が塩基となる経路', '水の孤立電子対が α-H を取る。モデルでは H₃O⁺ と HCrO₃⁻ の生成までを示す。'],
      ['エステル内の O が受け取る環状経路', 'クロム酸基の O が同じ分子内で α-H を受け取る。モデルでは新しい O–H 結合を持つ H₂CrO₃ を示す。']
    ],
    note: 'Cr(IV) はこの機構図で追う途中の酸化数。反応液ではさらに低い酸化数のクロム種も生じる。'
  });
}

const branchedPrimaryOxidation = reaction('2-エチルヘキサン-1-オール（第一級・塩基性）',
  'R = CH(CH₂CH₃)(CH₂)₃CH₃。図では反応する末端を拡大し、カルボン酸カリウムと酸性処理後のカルボン酸を順に示す。',
  {
    ...oxidationAlcohol('H', 'R'),
    carboxyl: hidden(atom('O⁻', -.72, -1.26, 0, 'water')),
    manganese: atom('MnO₄⁻', 3.25, .8, -.37), potassium: atom('K⁺', 2.67, -1.07, -.12),
    ...Object.fromEntries(Object.entries(hydronium(1.35, -2.16, .53)).map(([key, value]) => [key, hidden(value)]))
  },
  alcoholBonds + solventBonds,
  stage('カルボン酸カリウムが生じる',
    '3 RCH₂OH + 4 KMnO₄ → 3 RCOOK + 4 MnO₂↓ + KOH + 4 H₂O',
    'この水・塩基性条件では、第一級アルコールの末端がカルボキシラートになり、K⁺ が対イオンになる。紫色の過マンガン酸イオンは褐色の MnO₂ に還元される。模型では有機分子一つと代表的な無機種を示す。', {
      move: { ...carbonylPose, potassium: [-1.86, -1.94, -.53], manganese: [3.1, -1.07, -.37] },
      labels: { manganese: 'MnO₂↓' }, show: ['carboxyl'], hide: ['l2', 'l3', 'oh'],
      break: 'c:l2 c:l3 o:oh', form: 'c=o c:carboxyl', summary: true
    }),
  stage('酸性処理', 'RCOO⁻ + H₃O⁺ → RCOOH + H₂O',
    '酸性処理で H₃O⁺ を加える。次の段階でカルボキシラートの酸素がプロトンを受け取る。', {
      show: ['solvent', 'proton', 'wh1', 'wh2']
    }),
  stage('カルボン酸が生成する', '2-エチルヘキサン酸 R–COOH',
    '青緑色の O が青い H を受け取る。二つの酸素を持つ基が COO⁻ から COOH に変わる。', {
      move: { proton: [-.45, -2.13, .52], potassium: [-2.47, -2.11, -.5] },
      labels: { carboxyl: 'O', solvent: 'O' },
      break: 'solvent:proton', form: 'carboxyl:proton',
      flow: 'carboxyl>proton solvent:proton>solvent'
    }));

const tertiaryPermanganateAcidic = reaction('tert-ブタノール（第三級・酸性）',
  '酸性で脱水したあと、強い酸化でアルケンの二重結合が切れる例。最初の赤い酸素は水に入り、末端の炭素は CO₂ になる。' + abbreviation,
  {
    c: atom('C', 0, 0), l1: atom(methyl, -.67, 1.19, -.54),
    l2: atom(methyl, -.67, -1.14, -.58),
    b: atom('CH₂', .09, .02, 1.54), bh: atom('H', .16, -.80, 2.27, 'proton'),
    o: atom('O', 1.41, .08, -.62), oh: atom('H', 1.83, .83, -.83),
    ...hydronium(3.66, -.36, -.65),
    leftO: hidden(atom('O', 0, -1.48, .22, 'water')),
    rightO1: hidden(atom('O', 2.9, 1.0, .25, 'water')),
    rightO2: hidden(atom('O', 2.9, -1.24, .25, 'water'))
  },
  'c:l1 c:l2 c:b b:bh c:o o:oh' + solventBonds,
  acidProtonation('o', [1.96, -.53, -.58]),
  stage('水が離れる', '(CH₃)₃COH₂⁺ → (CH₃)₃C⁺ + H₂O',
    'C–O 結合の電子対が赤い O に戻る。水が離れ、三つの炭素基を持つ平面状のカルボカチオンになる。', {
      move: { l1: [-.76, 1.3, 0], l2: [-.76, -1.3, 0], b: [1.42, 0, 0], bh: [1.83, -.79, .61] },
      translate: [['o oh proton', [1.21, 1.39, -.20]], ['solvent wh1 wh2', [-.50, -1.3, 1.17]]],
      labels: { c: 'C⁺', o: 'O' }, break: 'c:o', flow: 'c:o>o'
    }),
  stage('β-H が取れアルケンが生じる', '(CH₃)₃C⁺ + H₂O → (CH₃)₂C=CH₂ + H₃O⁺',
    '水が青い β-H を取る。C–H の電子対が隣の炭素との π 結合を作り、2-メチルプロペンが生じる。', {
      move: { bh: [2.43, -1.35, .59] },
      labels: { c: 'C', solvent: 'O⁺' }, break: 'b:bh', form: 'c=b solvent:bh',
      flow: 'solvent>bh b:bh>c=b'
    }),
  stage('C=C が酸化開裂する', '(CH₃)₂C=CH₂ + 4 [O] → (CH₃)₂C=O + CO₂ + H₂O',
    'アルケンの二つの炭素を追う。Me が二つ付いていた炭素はアセトンの C=O になり、末端の CH₂ の炭素はさらに酸化されて CO₂ になる。', {
      move: { leftO: [1.28, 0, 0], b: [3.5, .15, .28], rightO1: [3.5, 1.31, .28], rightO2: [3.5, -1.01, .28] },
      translate: [['o oh proton', [-.78, .57, -.24]], ['solvent wh1 wh2 bh', [-.55, -.38, .28]]],
      labels: { b: 'C' }, show: ['leftO', 'rightO1', 'rightO2'],
      break: 'c:b', form: 'c=leftO b=rightO1 b=rightO2', summary: true
    }));

const permanganate = conditions('KMnO₄｜過マンガン酸カリウム', '基質と条件', [
  reaction('エタノール（第一級）', '第一級アルコールは強い酸化条件でカルボン酸まで酸化される。ここでは酸性処理後の生成物を示す。' + abbreviation,
    { ...oxidationAlcohol('H'), ...hydrationWater }, alcoholBonds + ' wet:wetH1 wet:wetH2',
    carbonylSummary('CH₃CH₂OH + [O] → CH₃CHO + H₂O'), ...aldehydeHydration()),
  branchedPrimaryOxidation,
  reaction('2-ブタノール（第二級）', '第二級アルコールの OH が付いた炭素は、酸化されるとケトンの炭素になる。' + abbreviation,
    oxidationAlcohol(ethyl), alcoholBonds,
    carbonylSummary('CH₃CH(OH)CH₂CH₃ + [O] → CH₃COCH₂CH₃ + H₂O')),
  reaction('tert-ブタノール（第三級・中性／塩基性）', 'OH が直接付いた炭素に注目し、その四つの結合を確認する。' + abbreviation,
    alcohol(tertButanol), alcoholBonds,
    stage('OH が付いた炭素に H がない', 'tert-ブタノール｜中性・塩基性の KMnO₄',
      '中心炭素は O 一つと Me 三つに結合している。C=O を生じる通常のアルコール酸化に必要な α-H がなく、この条件では酸化されにくい。')),
  tertiaryPermanganateAcidic
], {
  title: '級数と液性で生成物が変わる',
  intro: '「第一級」「第二級」「第三級」は OH が付いた炭素につながる炭素の数。酸化の違いは、その炭素に残る H と C–C の結合を見ると分かる。',
  columns: [
    ['第一級｜カルボン酸塩からカルボン酸へ', '水・塩基性で酸化すると RCOO⁻ が得られる。酸性処理で H が付き RCOOH になる。'],
    ['第二級｜ケトン', 'α-H が取れ、二つの炭素基を持つ C=O になる。'],
    ['第三級｜酸性では脱水が先', '通常のアルコール酸化に必要な α-H がない。酸性の例では、先に生じる C=C が酸化開裂する。']
  ],
  note: '酸性の図は、脱水と酸化開裂を区別して示した例。'
});

function allylicOxidation(name, product, retained, hasRemoteOH = false) {
  const atoms = {
    ...oxidationAlcohol(retained, 'CH'),
    vinyl: atom(hasRemoteOH ? 'CH' : 'CH₂', -1.81, 1.81, .08)
  };
  let bonds = alcoholBonds + ' l1=vinyl';
  if (hasRemoteOH) {
    Object.assign(atoms, {
      chain1: atom('CH₂', -2.81, .73, -.32),
      chain2: atom('CH₂', -4.06, 1.10, -.51), remoteOH: atom('OH', -5.04, .17, -.58, 'water')
    });
    bonds += ' vinyl:chain1 chain1:chain2 chain2:remoteOH';
  }
  const detail = hasRemoteOH
    ? 'C=C のすぐ隣にある OH が酸化される。二重結合と、離れた位置にある青緑色の OH は生成物にも残る。'
    : 'C=C のすぐ隣の炭素に付いた OH が C=O に変わる。モデルで C=C と、新しくできる C=O を見分ける。';
  const change = carbonylSummary(name + ' → ' + product);
  change.title = 'アリル位の OH を酸化する';
  change.detail = detail;
  change.move = { ...carbonylPose, vinyl: [-2.02, 1.67, .02] };
  return reaction(name, detail + abbreviation, atoms, bonds, change);
}

const manganeseDioxide = conditions('活性 MnO₂｜選択的な酸化', '基質', [
  allylicOxidation('アリルアルコール（第一級）', 'アクロレイン CH₂=CH–CHO', 'H'),
  allylicOxidation('両末端に OH があるジオール（アリル位を酸化）', 'HOCH₂CH₂CH=CHCHO', 'H', true),
  allylicOxidation('3-ブテン-2-オール（第二級）', 'CH₂=CH–C(=O)–CH₃', methyl)
], {
  title: 'どちらの OH が酸化されるか',
  intro: '活性 MnO₂ はアリル位などのアルコールを選択的に酸化できる。ジオールの例では赤い OH が C=O になり、離れた位置にある青緑色の OH は残る。',
  columns: [
    ['第一級アリルアルコール', 'アリルアルコール CH₂=CH–CH₂OH では、アルケンを保ってアルデヒド CH₂=CH–CHO ができる。'],
    ['第二級アリルアルコール', 'OH が付いた炭素に二つの炭素基が結合している場合、その位置がケトンの C=O になる。']
  ],
  note: '活性 MnO₂ は二酸化マンガンを酸化剤として使う。KMnO₄ 酸化で褐色の MnO₂ が生じる場合とは、マンガン種の役割が異なる。'
});

const alcoholOxidation = [
  permanganate, manganeseDioxide,
  { ...jonesOxidation('エタノール', true), slug: 'ethanol' },
  { ...jonesOxidation('2-ブタノール', false), slug: '2-butanol' }
];

const ring = Object.fromEntries(Array.from({ length: 6 }, (_, index) => {
  const angle = index * Math.PI / 3 + Math.PI / 6;
  const [x, y, z] = [1.82 * Math.sin(angle), 1.57 * Math.cos(angle), .28 * (-1) ** index];
  return ['k' + index, atom((index === 0 ? 'CHOH' : 'CH₂') + '·' + (index + 1), x, y, z)];
}));

const ringOxidation = reaction('シクロヘキサノール（第二級）', '硝酸酸化によるアジピン酸の代表例。数字は同じ炭素を追跡するための目印である。',
  ring, 'k0:k1 k1:k2 k2:k3 k3:k4 k4:k5 k5:k0',
  stage('環状ケトンへの酸化', 'シクロヘキサノール → シクロヘキサノン',
    '環を保ったまま、1 番の炭素の CHOH が C=O に変わる。', { labels: { k0: 'CO·1' }, summary: true }),
  stage('開環してアジピン酸になる', 'シクロヘキサノン → HOOC–(CH₂)₄–COOH',
    '多段階酸化の前後を表示する。1 番と 6 番の炭素間の結合が切れ、六つの炭素が一本の鎖になって両端に COOH を持つ。', {
      move: Object.fromEntries(Array.from({ length: 6 }, (_, index) => ['k' + index, [3.9 - 1.56 * index, (.5 - index % 2) * 1.35, 0]])),
      labels: { k0: 'COOH·1', k5: 'COOH·6' }, break: 'k0:k5', summary: true
    })
);

const chloroAlcoholOxidation = reaction('3-クロロプロパン-1-オール（第一級）',
  '塩素が付いた末端と、OH が付いた末端を見分ける。図の希硝酸による酸化では、OH 側が COOH に変わる。',
  {
    ...oxidationAlcohol('H', 'CH₂'), chain: atom('CH₂', -1.81, 1.76, .48),
    cl: atom('Cl', -2.8, .67, .52),
    carboxylOH: hidden(atom('OH', -.74, -1.23, -.04, 'water'))
  },
  alcoholBonds + ' l1:chain chain:cl',
  stage('OH 側の末端がカルボン酸になる', 'ClCH₂CH₂CH₂OH → ClCH₂CH₂COOH',
    '酸化前後で、左側の C–Cl 結合と三つの炭素を追う。赤い O に隣接した炭素がカルボキシ基になり、3-クロロプロパン酸ができる。', {
      move: carbonylPose, hide: ['l2', 'l3', 'oh'], show: ['carboxylOH'],
      break: 'c:l2 c:l3 o:oh', form: 'c=o c:carboxylOH', summary: true
    }));

const glyceraldehydeOxidation = reaction('グリセルアルデヒド（両末端を酸化）',
  '図の例ではアルデヒド末端と第一級アルコール末端の両方が酸化される。中央の OH の位置に注目する。',
  {
    c: atom('C', 0, 0), o: atom('OH', 1.35, -.1, .63), h: atom('H', -1.28, -.12, .63),
    top: atom('CHO', -.37, 1.43, -.58), bottom: atom('CH₂OH', .40, -1.43, -.58)
  },
  'c:o c:h c:top c:bottom',
  stage('両端がカルボン酸になる', 'OHC–CH(OH)–CH₂OH → HOOC–CH(OH)–COOH',
    '上の CHO と下の CH₂OH がどちらも COOH になり、タルトロン酸（2-ヒドロキシマロン酸）が生じる。中央には同じ COOH が二つ結合するため、この炭素のキラリティーが失われる。', {
      labels: { top: 'COOH', bottom: 'COOH' }, summary: true
    }));

alcoholOxidation.push(conditions('硝酸｜酸化の例', '基質', [
  ringOxidation, chloroAlcoholOxidation, glyceraldehydeOxidation
], {
  title: '酸化される位置と炭素骨格を比較',
  intro: '有機生成物に残る結合を前後で見比べる。硝酸酸化の結果は基質と条件によって変わる。',
  columns: [
    ['鎖状の例', '3-クロロプロパン-1-オールでは OH 側の末端が COOH になる。グリセルアルデヒドでは両端が COOH になる。'],
    ['環状の例', 'シクロヘキサノールからのアジピン酸生成では、環の C–C 結合が切れる。炭素数は六つのまま、両端に COOH を持つ鎖になる。']
  ],
  note: '各模型は多段階の酸化における骨格と官能基の変化を示す。'
}));

const oppenauerOxidation = reaction('オッペナウアー酸化｜2-ブタノール',
  '2-ブタノールは酸化されて 2-ブタノンに、アセトンは還元されて 2-プロパノールになる。全体は可逆反応で、アセトンを過剰にすると平衡が生成物側に偏る。'
    + abbreviation + 'tBu = C(CH₃)₃、OtBu = OC(CH₃)₃。模型では一つの Al 中心を追う。',
  {
    c: atom('C', -3.76, -.96, .05), o: atom('O', -3.79, .46, .05),
    me: atom(methyl, -4.76, -1.46, 1.06), et: atom(ethyl, -4.16, -1.46, -1.33),
    h: atom('H', -2.74, -1.32, .29, 'proton'), oh: atom('H', -2.99, .77, .47, 'hydrogen'),
    al: atom('Al', 0, 1.55, -.12, 'base'),
    ligand1: atom('OtBu', -1.26, 2.57, -.81, 'base'), ligand2: atom('OtBu', 1.24, 2.64, .54, 'base'),
    tbo: atom('O', .24, .27, 1.08, 'base'), tbu: atom('tBu', .39, -.81, 1.95, 'base'),
    ace: atom('C', 3.60, -.52, -.04), w: atom('O', 3.57, .81, -.04, 'water'),
    m1: atom(methyl, 4.68, -1.27, .66), m2: atom(methyl, 2.52, -1.27, -.74)
  },
  'c:o c:me c:et c:h o:oh al:ligand1 al:ligand2 al:tbo tbo:tbu w=ace ace:m1 ace:m2',
  stage('2-ブタノールが Al に近づく', '2-ブタノール ＋ Al(OtBu)₃ ＋ アセトン',
    '赤い O を持つ 2-ブタノールが酸化される基質。まずその O が Al(OtBu)₃ に近づく。青緑の O を持つアセトンは、後で H を受け取る。', {
      translate: [['c o me et h oh', [2.17, .30, 0]]]
    }),
  stage('配位子が入れ替わる', 'CH₃CH(OH)CH₂CH₃ ＋ Al(OtBu)₃ ⇌ CH₃CH[OAl(OtBu)₂]CH₂CH₃ ＋ tBuOH',
    '赤い O が Al と結合する。もとの O–H の灰色の H は tert-ブトキシ基の O に移り、tert-ブタノール（tBuOH）が離れる。', {
      translate: [['tbo tbu', [.65, -2.78, -.32]]],
      move: { oh: [1.77, -2.36, .42] },
      via: { oh: [[.66, -.15, .59]] },
      break: 'o:oh al:tbo', form: 'o:al tbo:oh',
      flow: 'o>al tbo>oh o:oh>o al:tbo>tbo'
    }),
  stage('アセトンの O が Al に配位する', 'Al–O 結合を持つ錯体 ＋ アセトン',
    '青緑の O の孤立電子対が、赤い O と結合している Al に向かう。二つの O が同じ Al につながり、青い H がアセトンの炭素に向く。', {
      translate: [['ace w m1 m2', [-1.98, -.13, .18]]],
      form: 'al:w', flow: 'w>al'
    }),
  stage('六員環状の配置でヒドリドが移る', '六員環状の遷移状態 → 2-ブタノン ＋ (CH₃)₂CHOAl(OtBu)₂',
    'Al、二つの O、二つの C、青い H が六員環状に並ぶ。青い H は C–H の電子対と一緒にアセトンの炭素へ移る。赤い O 側に C=O ができて 2-ブタノンが離れ、青緑の O 側は Al に結合したアルコキシドになる。', {
      move: {
        c: [-2.54, -.56, -.15], o: [-2.25, .72, -.08], me: [-3.98, -.76, -.50], et: [-1.51, -1.62, .09],
        ace: [1.73, -.68, .12], w: [1.57, .73, .08],
        m1: [2.94, -1.14, .86], m2: [1.64, -1.18, -1.29], h: [.81, -.98, .72]
      },
      break: 'o:al c:h', form: 'c=o w:ace ace:h', flow: 'o:al>c=o c:h>ace w=ace>w'
    }),
  stage('tert-ブタノールが戻る', '(CH₃)₂CHOAl(OtBu)₂ ＋ tBuOH',
    '先ほど離れた tert-ブタノールが近づく。灰色の H がアセトン由来の青緑の O に向く。', {
      move: { tbo: [-.18, .28, 1.80], tbu: [.07, -.83, 2.59], oh: [.65, .57, 1.44] },
      via: {
        tbo: [[-.47, -2.28, 1.35], [-.55, -.62, 1.70]],
        tbu: [[.09, -3.21, 2.15], [-.16, -1.72, 2.40]],
        oh: [[.40, -2.12, 1.06], [.18, -.22, 1.30]]
      }
    }),
  stage('2-プロパノールが離れ、触媒が再生する', '(CH₃)₂CHOAl(OtBu)₂ ＋ tBuOH ⇌ (CH₃)₂CHOH ＋ Al(OtBu)₃',
    '灰色の H が青緑の O に移って 2-プロパノールが離れる。tert-ブトキシ基は Al に再結合し、Al(OtBu)₃ が再生する。青い H は 2-プロパノールの炭素に残る。', {
      move: { tbo: [.24, .27, 1.08], tbu: [.39, -.81, 1.95], oh: [2.66, 1.19, .39] },
      translate: [['ace w m1 m2 h', [1.70, -.15, -.06]]],
      break: 'al:w tbo:oh', form: 'al:tbo w:oh',
      flow: 'tbo>al w>oh tbo:oh>tbo al:w>w'
    }));

oppenauerOxidation.modelKey = '赤い O＝2-ブタノール由来　青緑の O＝アセトン由来　紫の Al＝触媒';
// Keep the two H trajectories separate in the default projection.
oppenauerOxidation.viewAngle = { yaw: -.18, pitch: -.20 };
oppenauerOxidation.slug = 'oppenauer';
alcoholOxidation.push(oppenauerOxidation);

const moffattOxidation = reaction('Pfitzner–Moffatt 酸化｜4-ニトロベンジルアルコール',
  'DMSO（ジメチルスルホキシド）を DCC（ジシクロヘキシルカルボジイミド）とリン酸で活性化する。第一級アルコールはアルデヒド、第二級アルコールはケトンになる。'
    + 'DMSO の酸素はジシクロヘキシル尿素（DCU）に、基質の酸素は生成物の C=O に入る。Ar = 4-NO₂–C₆H₄、Cy = C₆H₁₁。Me = CH₃。',
  {
    c: atom('C', -3.78, -.55, .18), o: atom('O', -2.44, -.52, .08),
    ar: atom('Ar', -4.44, .72, -.29),
    h: atom('H', -3.81, -1.03, 1.15, 'proton'), h2: atom('H', -4.58, -1.08, -.15),
    oh: atom('H', -1.98, .25, -.29, 'hydrogen'),
    s: atom('S⁺', -.49, -.62, .31), dsO: atom('O⁻', .03, .59, .12, 'water'),
    sMe: atom(methyl, -.05, -1.97, -.70), sm2: atom('CH₂', -1.40, -.18, 1.67),
    sh: atom('H', -1.13, -1.05, 2.05, 'hydrogen'),
    dc: atom('C', 2.22, 1.06, -.02),
    n1: atom('N', 2.16, 2.30, .09, 'base'), n2: atom('N', 2.33, -.17, -.05, 'base'),
    cy1: atom('Cy', 3.28, 3.06, -.25), cy2: atom('Cy', 3.62, -.37, -.13),
    acid: atom('H₂PO₄', 4.55, -1.91, .52, 'base'), acidH: atom('H', 3.64, -1.70, .60, 'hydrogen'),
    base: hidden(atom('B', 1.47, -2.65, 1.23, 'base'))
  },
  'c:o c:ar c:h c:h2 o:oh s:dsO s:sMe s:sm2 sm2:sh dc=n1 dc=n2 n1:cy1 n2:cy2 acid:acidH',
  stage('DCC の N がプロトン化される', 'CyN=C=NCy ＋ H₃PO₄ ⇌ [CyN=C=N(H)Cy]⁺ ＋ H₂PO₄⁻',
    '左の ArCH₂OH が酸化される基質。中央の DMSO は硫黄と酸素の電荷を分けた構造で示す。まず、リン酸が右の DCC の N に H⁺ を渡し、N=C=N の中央の C を攻撃されやすくする。', {
      move: { acidH: [2.78, -.97, .30] }, labels: { n2: 'N⁺', acid: 'H₂PO₄⁻' },
      break: 'acid:acidH', form: 'n2:acidH', flow: 'n2>acidH acid:acidH>acid'
    }),
  stage('DMSO の O が DCC に付加する', 'Me₂S⁺–O⁻ ＋ プロトン化 DCC → 活性化 DMSO',
    '青緑の O の孤立電子対が DCC の中央の C に向かう。同時に C=N⁺ の π 電子対が N に移る。できた付加体では、正に帯電した S が次の攻撃を受ける。', {
      translate: [['s dsO sMe sm2 sh', [.74, .41, -.04]]],
      move: { n1: [2.82, 2.14, .16], cy1: [4.19, 2.40, -.10], n2: [2.80, -.15, -.19], cy2: [4.15, -.33, -.30], acidH: [2.56, -.92, .34] },
      labels: { dsO: 'O', n2: 'N' },
      form: 'dc:dsO dc:n2', flow: 'dsO>dc dc=n2>n2'
    }),
  stage('アルコールの O が S に近づく', '4-ニトロベンジルアルコール ＋ 活性化 DMSO',
    '赤い O の孤立電子対が S⁺ を攻撃できる向きから近づく。赤い O は、このあとアルデヒドの酸素になる。', {
      translate: [['c o ar h h2 oh', [.98, .30, -.13]]]
    }),
  stage('アルコキシスルホニウムと DCU ができる', '活性化 DMSO ＋ ArCH₂OH → ArCH₂O–S⁺Me₂ ＋ DCU',
    '赤い O が S と結合し、S と青緑の O の結合が切れる。プロトン移動を伴って青緑の O 側は C=O を持つ尿素（DCU）となり、右へ離れる。', {
      move: {
        s: [.16, -.45, .33], o: [-1.48, -.16, .19], sm2: [-.61, -1.58, 1.01],
        sh: [-.34, -2.45, 1.39], sMe: [1.60, -1.36, -.23],
        h: [-2.45, -.98, .91], dsO: [1.83, 1.44, .02], oh: [3.29, 3.43, .18]
      },
      translate: [['dc n1 n2 cy1 cy2 acidH', [.77, .43, -.20]], ['acid', [.39, -.12, 0]]],
      via: { oh: [[.40, 2.23, .55]] },
      hide: ['acid'], show: ['base'],
      break: 'o:oh s:dsO', form: 'o:s dc=dsO dc:n1 n1:oh',
      flow: 'o>s s:dsO>dc=dsO dc=n1>n1 n1>oh o:oh>o'
    }),
  stage('硫黄イリドができる', 'ArCH₂O–S⁺(Me)CH₃ ＋ B → ArCH₂O–S⁺(Me)CH₂⁻ ＋ BH⁺',
    '塩基 B が S に結合したメチル基から灰色の H を受け取る。C–H 結合の電子対がその炭素に残り、同じ分子に S⁺ と CH₂⁻ を持つイリドになる。', {
      move: { sh: [.51, -2.61, 1.28] },
      labels: { sm2: 'CH₂⁻', base: 'B⁺' },
      break: 'sm2:sh', form: 'base:sh', flow: 'base>sh sm2:sh>sm2'
    }),
  stage('環状の水素移動でアルデヒドができる', 'ArCH₂O–S⁺(Me)CH₂⁻ → ArCHO ＋ Me₂S',
    '教科書でまとめて描かれている脱離を、五員環状の配置で表す。CH₂⁻ が基質の青い α-H を受け取り、C–H の電子対で C=O ができる。O–S の電子対は S に戻り、4-ニトロベンズアルデヒドと硫化ジメチルが生じる。', {
      move: {
        c: [-3.35, -.16, .02], o: [-2.07, -.12, .01],
        ar: [-4.10, 1.10, -.14], h2: [-3.84, -1.08, .16],
        s: [1.56, -.91, .31], sMe: [2.96, -1.74, -.27],
        sm2: [.54, -1.94, 1.18], h: [-.30, -1.80, 1.86]
      },
      translate: [['base sh', [2.12, -.29, -.33]]],
      labels: { sm2: 'CH₂', s: 'S' },
      break: 'c:h o:s', form: 'c=o sm2:h', flow: 'sm2>h c:h>c=o o:s>s'
    }));

moffattOxidation.modelKey = '赤い O＝アルコール由来　青緑の O＝DMSO 由来　青い H＝基質の α-H';
alcoholOxidation.push(moffattOxidation);

identifyReaction(permanganate, 'kmno4', ['ethanol','ethylhexanol','2-butanol','tert-butanol','tert-butanol-acid']);
identifyReaction(manganeseDioxide, 'mno2', ['allyl','diol','3-buten-2-ol']);
for (const jones of alcoholOxidation.slice(2,4)) {
  identifyReaction(jones, jones.slug, ['water','cyclic']);
}
identifyReaction(alcoholOxidation[4], 'hno3', ['cyclohexanol','chloropropanol','glyceraldehyde']);
identifyReaction(moffattOxidation, 'pfitzner-moffatt');
chapters.oxidation = alcoholOxidation;
