'use strict';

function buteneRoute(terminal, cis = false) {
  const name = terminal ? '1-ブテン' : cis ? '(Z)-2-ブテン' : '(E)-2-ブテン';
  const y = cis ? 1.08 : -1.08;
  return reaction(name,
    '2-ブタノールから水が離れ、隣の β 炭素の H が取れる。脱離する側と配座によって生成物が変わる。通常は 2-ブテンが優勢で、E 体が Z 体より安定である。' + abbreviation,
    {
      a: atom('Cα', -.74, 0), b: atom('Cβ', .76, 0),
      l: atom(terminal ? ethyl : methyl, -1.47, .96, -.55),
      ha: atom('H', -1.46, -.94, -.48), o: atom('O', -1.21, .05, 1.34),
      oh: atom('H', -1.66, .74, 1.89),
      right: atom(terminal ? 'H' : methyl, 1.38, y, -.48),
      hb: atom('H', 1.39, -y, -.48), h: atom('H', 1.31, .15, 1.28, 'proton'),
      ...hydronium(.67, 2.11, 1.86)
    },
    'a:b a:l a:ha a:o o:oh b:right b:hb b:h' + solventBonds,
    acidProtonation('o', [-.32, .44, 1.94]),
    stage('水が離れ、Cα が平面になる', 'R–OH₂⁺ → R⁺ + H₂O',
      'Cα–O 結合の電子対は赤い酸素に戻り、H を二つ持つ水が離れる。Cα は平面状のカルボカチオンになる。', {
        move: { l: [-1.48, 1.19, 0], ha: [-1.48, -1.19, 0] },
        translate: [['o oh proton', [-.75, 1.18, .57]]],
        labels: { a: 'Cα⁺', o: 'O' }, break: 'a:o', flow: 'a:o>o'
      }),
    stage('水が β 位の H に近づく', terminal ? '末端の β 炭素を選ぶ' : 'エチル側の β 炭素を選ぶ',
      '青い H がこの経路で取れる β 位の水素。水の酸素が近づく。Cα–Cβ 間が単結合のうちに配座を変えられる。', {
        via:{solvent:[[2.81,2.19,1.65]],wh1:[[3.25,2.8,2.22]],wh2:[[3.29,2.47,.89]]},
        translate: [['solvent wh1 wh2', [2.49, -1.94, -.18]]]
      }),
    stage('C=C ができる', 'カルボカチオン + H₂O → ' + name + ' + H₃O⁺',
      '水の O が青い β-H を受け取る。Cβ–H の電子対は Cα と Cβ の間に移り、π 結合になる。', {
        move: { right: [1.47, y, 0], hb: [1.47, -y, 0], h: [2.07, -.12, 1.62] },
        labels: { a: 'Cα', solvent: 'O⁺' }, break: 'b:h', form: 'a=b solvent:h',
        flow: 'solvent>h b:h>a=b'
      }));
}

const etherOProton = [1.79, .73, -.46];
const leavingWater = ['o oh proton', [1.24, -1.32, .19]];
const carbocationPose = { l1: [0, 1.34, -.12], l2: [0, -.59, 1.09], l3: [0, -.74, -1.08] };

function etherWaterLoss(pose) {
  return stage('水が離れてカルボカチオンができる', 'R–OH₂⁺ ⇌ R⁺ ＋ H₂O',
    'C–O 結合の電子対を赤い O が受け取り、水として離れる。中心の C⁺ と、その炭素に残った三つの基がほぼ同じ平面に並ぶ。', {
      move: pose, translate: [leavingWater], labels: { c: 'C⁺', o: 'O' },
      break: 'c:o', flow: 'c:o>o'
    });
}

function etherBaseApproach(offset) {
  return stage('水がオキソニウムイオンに近づく', 'オキソニウムイオン ＋ H₂O',
    '最初に H を渡した分子を追う。残った水が、青緑の O に結合している H のそばへ移動する。', {
      translate: [['solvent wh1 wh2', offset]]
    });
}

function etherDeprotonation(equation, hydrogenPosition) {
  return stage('脱プロトン化でエーテルができる', equation,
    '水の O が青い H を受け取る。O–H 結合の電子対が青緑の O に戻り、中性のエーテルと H₃O⁺ ができる。', {
      move: { oh2: hydrogenPosition }, labels: { o2: 'O', solvent: 'O⁺' },
      break: 'o2:oh2', form: 'solvent:oh2', flow: 'solvent>oh2 o2:oh2>o2'
    });
}

function intermolecularEther({ name, groups, partner, alkyl, product, note, sn2 = false }) {
  const approach = stage(sn2 ? '二分子目のエタノールが背面に近づく' : partner + 'の O が C⁺ に近づく',
    sn2 ? 'EtOH₂⁺ ＋ EtOH' : 'カルボカチオン ＋ ' + partner,
    sn2
      ? '青緑の O が、赤い O との C–O 結合の反対側から近づく。'
      : '水が離れたあと、別のアルコールの青緑の O が、平面状の C⁺ に面の外から近づく。', {
      translate: [['o2 oh2 r2', [.94, .06, -.12]]]
    });
  const attachment = stage(sn2 ? 'SN2 で C–O–C ができる' : 'SN1 型の捕捉で C–O–C ができる',
    sn2 ? 'EtOH₂⁺ ＋ EtOH → Et₂OH⁺ ＋ H₂O' : 'カルボカチオン ＋ ' + partner + ' → オキソニウムイオン',
    sn2
      ? '青緑の O の孤立電子対が炭素を背面攻撃する。新しい C–O 結合ができるのと同時に、赤い O が水として離れる。'
      : '青緑の O の孤立電子対が C⁺ との結合を作る。青緑の O は H を持ったまま炭素二つと結合し、オキソニウムイオンになる。', {
      move: { ...ligands(.48), o2: [-1.39, .13, .10], oh2: [-1.56, .94, .58], r2: [-2.63, -.51, -.11] },
      translate: sn2 ? [leavingWater] : [],
      labels: sn2 ? { o: 'O', o2: 'O⁺' } : { c: 'C', o2: 'O⁺' },
      break: sn2 ? 'c:o' : '', form: 'c:o2', flow: sn2 ? 'o2>c c:o>o' : 'o2>c'
    });
  return reaction(name, note + ' 青緑の O が生成物の C–O–C に残る。' + abbreviation + 'iPr = CH(CH₃)₂。',
    {
      ...alcohol(groups), ...hydronium(2.89, 1.88, .44),
      o2: atom('O', -3.18, .02, .47, 'water'),
      oh2: atom('H', -3.18, .85, .92, 'proton'),
      r2: atom(alkyl, -4.42, -.56, .23)
    },
    alcoholBonds + solventBonds + ' o2:oh2 o2:r2',
    acidProtonation('o', etherOProton),
    ...(sn2 ? [] : [etherWaterLoss(carbocationPose)]),
    approach, attachment,
    etherBaseApproach([-3.77, .30, -.23]),
    etherDeprotonation('オキソニウムイオン ＋ H₂O → ' + product + ' ＋ H₃O⁺', [-1.21, 1.33, .58]));
}

const diethylEther = intermolecularEther({
  name: '第一級｜ジエチルエーテル（SN2）',
  groups: ethanol, partner: 'エタノール', alkyl: ethyl, product: 'Et–O–Et',
  note: 'エタノール二分子からジエチルエーテルができる例。酸触媒で第一級炭素上の –OH が水として離れやすくなる。',
  sn2: true
});

const diisopropylEther = intermolecularEther({
  name: '第二級｜ジイソプロピルエーテル（SN1 型）',
  groups: [methyl, 'H', methyl], partner: '2-プロパノール', alkyl: 'iPr', product: 'iPr–O–iPr',
  note: '2-プロパノールの分子間脱水を SN1 型で表した例。第二級では β-H が取れてプロペンになる E1 も競争する。'
});

const mixedEther = intermolecularEther({
  name: '第三級＋第一級｜エチル tert-ブチルエーテル',
  groups: tertButanol, partner: 'エタノール', alkyl: ethyl, product: '(CH₃)₃C–O–Et',
  note: 'tert-ブタノールが水を失い、比較的安定な第三級カルボカチオンになる。エタノールの O がこれを捕捉すると、混合エーテルができる。水による捕捉や E1 も競争する。'
});

const tertiaryElimination = withChapter7Reference(reaction('tert-ブタノール｜2-メチルプロペン（E1）',
  'tert-ブタノール同士では O の周りが混み合う。酸性ではエーテルの開裂や、C⁺ が水を取り込んでアルコールに戻る反応も起こりうる。β-H が取れる経路では 2-メチルプロペンが生じる。' + abbreviation,
  {
    ...alcohol(tertButanol),
    l2: atom('CH₂', -.91, -.84, .76), betaH: atom('H', -1.74, -1.19, 1.25, 'proton'),
    ...hydronium(2.89, 1.88, .44)
  },
  alcoholBonds + solventBonds + ' l2:betaH',
  acidProtonation('o', etherOProton),
  etherWaterLoss({
    l1: [-.10, 1.45, .02], l2: [-1.26, -.70, .26], l3: [1.37, -.69, -.28],
    betaH: [-2.05, -.40, .84]
  }),
  stage('水が β-H に近づく', '(CH₃)₃C⁺ ＋ H₂O',
    '水は炭素に結合する経路と、隣の炭素から β-H を受け取る経路をとりうる。ここでは青い β-H を追う。', {
      translate: [['solvent wh1 wh2', [-5.88, -.56, -.24]]],
      via: { solvent: [[-.24, 2.28, .59]], wh1: [[.20, 2.89, 1.16]], wh2: [[.24, 2.56, -.17]] }
    }),
  stage('β 脱離で C=C ができる', '(CH₃)₃C⁺ ＋ H₂O → (CH₃)₂C=CH₂ ＋ H₃O⁺',
    '水が β-H を受け取る。同時に Cβ–H の電子対が C⁺ と Cβ の間に移り、2-メチルプロペンの π 結合になる。', {
      move: { betaH: [-2.49, .54, .35], l2: [-1.18, -.63, .12] },
      labels: { c: 'C', solvent: 'O⁺' }, break: 'l2:betaH', form: 'c=l2 solvent:betaH',
      flow: 'solvent>betaH l2:betaH>c=l2'
    })));
tertiaryElimination.slug = 'tert-butanol';

function addPositions(position, offset) {
  return position.map((value, axis) => value + offset[axis]);
}

function cyclicEther(chain, name, diol, product) {
  const size = chain.length + 1;
  const radius = 1.52 / (2 * Math.sin(Math.PI / size));
  const ring = Array.from({ length: size }, (_, index) => {
    const angle = Math.PI / 2 - index * 2 * Math.PI / size;
    return [radius * Math.cos(angle), radius * Math.sin(angle), index % 2 ? .24 : -.17];
  });
  const terminal = 'chain' + chain.length;
  const chainAtoms = Object.fromEntries(ring.slice(1).map((position, index) => [
    'chain' + (index + 1), atom(chain[index], ...position, chain[index] === 'O' ? 'base' : undefined)
  ]));
  chainAtoms.chain1.position = addPositions(ring[1], [.32, .06, .16]);
  const leavingDirection = addPositions(ring[1], ring[0].map(value => -value));
  const leavingOffset = leavingDirection.map(value => 1.43 * value / Math.hypot(...leavingDirection));
  const leaving = addPositions(chainAtoms.chain1.position, leavingOffset);
  const initialAttacker = addPositions(chainAtoms[terminal].position, [-.86, 1.11, .24]);
  const poisedAttacker = addPositions(ring[0], [-.55, .12, -.02]);
  const chains = Array.from({ length: chain.length - 1 }, (_, index) => 'chain' + (index + 1) + ':chain' + (index + 2)).join(' ');
  return reaction(name,
    diol + 'の一端の OH がプロトン化される。もう一端の青緑の O が同じ分子の炭素を攻撃し、' + size + ' 員環が閉じる。',
    {
      ...chainAtoms,
      o: atom('O', ...leaving), oh: atom('H', ...addPositions(leaving, [.46, -.73, .36]), 'hydrogen'),
      o2: atom('O', ...initialAttacker, 'water'),
      oh2: atom('H', ...addPositions(initialAttacker, [-.64, .62, .32]), 'proton'),
      ...hydronium(3.78, 1.55, .66)
    },
    chains + ' chain1:o o:oh ' + terminal + ':o2 o2:oh2' + solventBonds,
    acidProtonation('o', addPositions(leaving, [.41, .71, .43])),
    stage('同じ鎖の反対側の O が近づく', diol + 'の一端をプロトン化',
      '鎖の単結合のまわりの回転で両端が近づく。青緑の O は、赤い O との C–O 結合の反対側に向かう。', {
        move: { o2: poisedAttacker, oh2: addPositions(poisedAttacker, [.40, .83, .28]) }
      }),
    stage('分子内 SN2 で環が閉じる', diol + 'から環状オキソニウムイオンへ',
      '青緑の O の孤立電子対で新しい結合を作ると同時に、赤い O が水として離れる。環を一周すると ' + size + ' 個の原子がある。', {
        move: { chain1: ring[1], o2: ring[0], oh2: addPositions(ring[0], [.54, .75, .25]) },
        translate: [['o oh proton', [1.16, -.80, .12]]],
        labels: { o2: 'O⁺', o: 'O' }, break: 'chain1:o', form: 'chain1:o2', flow: 'o2>chain1 chain1:o>o'
      }),
    etherBaseApproach([-2.62, radius + .02, -.18]),
    etherDeprotonation('環状オキソニウムイオン ＋ H₂O → ' + product + ' ＋ H₃O⁺',
      [1.06, radius + .73, .27]));
}

const butanolDehydration = conditions('2-ブタノールの脱水', '生成するアルケン', [
  buteneRoute(true), buteneRoute(false), buteneRoute(false, true)
], {
  title: 'どの β-H が外れるか',
  intro: 'β 炭素の選び方で二重結合の位置が決まり、2-ブテンでは配座の違いから E 体と Z 体が生じうる。',
  columns: [
    ['末端側', '1-ブテンを与える。'],
    ['内側', '2-ブテンを与える。この例では 2-ブテンが優先し、E 体の方が安定である。']
  ],
  note: '模型では一つの経路を選んで、青い β-H の行き先を追う。'
});

const intermolecularDehydration = withChapter7Reference(conditions('分子間脱水でエーテルをつくる', '反応例', [
  diethylEther, diisopropylEther, mixedEther
], {
  title: 'どちらの O がエーテルに残るか',
  intro: '同じアルコール二分子からエーテルができるときは、2 ROH ⇌ R–O–R ＋ H₂O。別の分子の炭素を攻撃した側の O が、エーテルに残る。',
  columns: [
    ['第一級｜エタノール二分子', '別のアルコールの O が背面から攻撃し、C–O の形成と水の脱離が同時に起こる。'],
    ['第二級｜2-プロパノールの例', '水が離れたあとに別のアルコールがカチオンを捕捉する経路を示す。'],
    ['第三級＋第一級｜混合エーテル', 'tert-ブタノールから生じた第三級カルボカチオンを、エタノールの O が捕捉する例。']
  ],
  note: '異なるアルコールの組み合わせでは、いくつかのエーテルが競争して生じうる。'
}));

const intramolecularDehydration = withChapter7Reference(conditions('ジオールの分子内脱水', 'ジオール', [
  cyclicEther(Array(4).fill('CH₂'), '1,4-ブタンジオール｜テトラヒドロフラン', '1,4-ブタンジオール', 'テトラヒドロフラン（THF）'),
  cyclicEther(Array(5).fill('CH₂'), '1,5-ペンタンジオール｜テトラヒドロピラン', '1,5-ペンタンジオール', 'テトラヒドロピラン（THP）'),
  cyclicEther(['CH₂', 'CH₂', 'O', 'CH₂', 'CH₂'], 'ジエチレングリコール｜1,4-ジオキサン',
    'ジエチレングリコール', '1,4-ジオキサン')
], {
  title: '環の中に入る C と O を数える',
  intro: '二つの末端 OH のうち一方の O が環に入る。鎖の途中にも O があれば、その O も環に数える。',
  columns: [
    ['1,4-ブタンジオール', 'C 4 個 ＋ O 1 個の五員環（THF）。'],
    ['1,5-ペンタンジオール', 'C 5 個 ＋ O 1 個の六員環（THP）。'],
    ['ジエチレングリコール', 'C 4 個 ＋ O 2 個の六員環（1,4-ジオキサン）。鎖にあった O は紫で表示する。']
  ],
  note: '環の大きさと、鎖がとる配座によって環化のしやすさが変わる。'
}));

const dehydrationTopics = {
  alkene: [butanolDehydration, tertiaryElimination],
  intermolecular: [intermolecularDehydration],
  intramolecular: [intramolecularDehydration]
};

intermolecularDehydration.variants.forEach((m,i)=>m.substrate=['etoh','iproh','mixed'][i]);
intramolecularDehydration.variants.forEach((m,i)=>m.substrate=['thf','thp','dioxane'][i]);
butanolDehydration.variants.forEach((m,i)=>m.substrate=['terminal','e','z'][i]);
butanolDehydration.viewAngle={yaw:-.10,pitch:-.90};
tertiaryElimination.viewAngle={yaw:-.4,pitch:-.24};
