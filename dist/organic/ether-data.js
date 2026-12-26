'use strict';

const etherAbbreviation = 'Me = CH₃、Et = CH₂CH₃、Ph = C₆H₅、tBu = C(CH₃)₃。';
const etherWater = 'solvent wh1 wh2';
const etherAlkoxideBonds = 'nuc:alkyl nuc:ohH';

function moveEtherGroup(atoms, offset) {
  return Object.fromEntries(Object.entries(atoms).map(([id, value]) => [
    id, { ...value, position: value.position.map((component, axis) => component + offset[axis]) }
  ]));
}

function hideEtherGroup(atoms) {
  return Object.fromEntries(Object.entries(atoms).map(([id, value]) => [id, hidden(value)]));
}

function williamsonAlkoxide() {
  return stage('NaH でアルコキシドを作る', 'ROH ＋ NaH → RO⁻Na⁺ ＋ H₂',
    'NaH の H⁻ が、アルコールの O–H にある青い H を受け取る。H–H 結合ができ、O–H の電子対が赤い O に残って RO⁻ になる。', {
      move: { ohH: [-1.99, 1.26, -.03], hyd: [-1.26, 1.48, .16] },
      labels: { nuc: 'O⁻', hyd: 'H' },
      break: 'nuc:ohH', form: 'ohH:hyd', flow: 'hyd>ohH nuc:ohH>nuc'
    });
}

function williamsonSubstrate(elimination) {
  const center = { c: atom('C', 1.18, .10, .02) };
  if (elimination) return {
    atoms: {
      ...center, x: atom('Br', 2.91, .32, .02, 'trackedHalide'),
      beta: atom('CH₂', .44, -1.20, .02), betaH: atom('H', -.59, -1.41, .02, 'proton'),
      upper: atom(methyl, .97, 1.07, 1.12), rear: atom(methyl, .98, .54, -1.38)
    },
    bonds: 'c:x c:beta beta:betaH c:upper c:rear'
  };
  return {
    atoms: {
      ...center, x: atom('I', 3.02, .10, .02, 'trackedHalide'),
      a: atom('H', .81, 1.09, .26), b: atom('H', .80, -.31, -.94), d: atom('H', .81, -.48, .90)
    },
    bonds: 'c:x c:a c:b c:d'
  };
}

function williamsonChoice(elimination) {
  const { atoms: halo, bonds } = williamsonSubstrate(elimination);
  const offset = [1.27, .22, .13];
  const alkylHalide = elimination ? 'tBuBr' : 'MeI';
  const donor = elimination ? 'MeO⁻' : 'tBuO⁻';
  return reaction(elimination ? 'MeO⁻ ＋ tBuBr｜E2' : 'tBuO⁻ ＋ MeI｜SN2',
    (elimination
      ? '第三級炭素には三つの炭素基があり、背面が混み合う。メトキシドが隣の炭素の β-H を取る経路を見る。メチル基の H を一つだけ青で分けて表示している。'
      : '立体障害の大きい tBu 基を O 側に置く。攻撃される炭素はメチル基なので、tBuO⁻ がその背面へ近づける。')
      + ' 図では Na⁺ を省略している。' + etherAbbreviation,
    {
      alkyl: atom(elimination ? methyl : 'tBu', -4.40, -.65, -.18),
      nuc: atom('O', -3.15, .04, .22), ohH: atom('H', -2.52, .75, .04, 'proton'),
      hyd: atom('H⁻', -.60, 1.82, .20, 'hydride'),
      ...hideEtherGroup(moveEtherGroup(halo, offset))
    },
    etherAlkoxideBonds + ' ' + bonds,
    williamsonAlkoxide(),
    stage(elimination ? 'C–Br と β-H の向きを見る' : 'ヨードメタンの背面へ近づく', donor + ' ＋ ' + alkylHalide,
      elimination
        ? 'H₂ が離れ、tert-ブチルブロミドが近づく。Cα–Cβ 軸に沿う向きから見ると、青い β-H と C–Br がアンチペリプラナーに並ぶ。'
        : 'H₂ が離れ、右からヨードメタンが近づく。赤い O⁻ は C–I 結合の反対側へ進む。', {
        translate: [
          ['ohH hyd', [.03, 1.28, -.33]],
          [Object.keys(halo).join(' '), offset.map(value => -value)],
          ['nuc alkyl', elimination ? [1.40, -1.55, .11] : [2.17, -.12, -.10]]
        ],
        hide: ['ohH', 'hyd'], show: Object.keys(halo)
      }),
    elimination
      ? stage('β-H が取れ、アルケンになる', 'MeO⁻ ＋ tBuBr → (CH₃)₂C=CH₂ ＋ MeOH ＋ Br⁻',
        '赤い O⁻ が青い β-H を受け取る。Cβ–H の電子対が Cα=Cβ を作り、同時に C–Br 結合の電子対が Br に移る。', {
          move: {
            nuc: [-1.78, -1.65, .47], alkyl: [-3.03, -2.02, .08], betaH: [-1.01, -1.25, .36],
            beta: [.39, -1.12, .02], upper: [.64, 1.43, .02], rear: [2.66, .04, .03],
            x: [3.89, .91, .23]
          },
          labels: { nuc: 'O', x: 'Br⁻' }, break: 'c:x beta:betaH',
          form: 'nuc:betaH c=beta', flow: 'nuc>betaH beta:betaH>c=beta c:x>x'
        })
      : stage('背面攻撃でエーテルができる', 'tBuO⁻ ＋ MeI → tBu–O–Me ＋ I⁻',
        'O⁻ の孤立電子対がメチル炭素に向かい、C–I 結合の電子対が I に移る。二つの変化が同時に起こる。', {
          move: {
            nuc: [-.25, .19, .10], alkyl: [-1.54, -.43, -.12],
            a: [1.58, 1.11, .23], b: [1.56, -.34, -.90], d: [1.58, -.50, .84], x: [4.00, .85, .14]
          },
          labels: { nuc: 'O', x: 'I⁻' }, break: 'c:x', form: 'nuc:c', flow: 'nuc>c c:x>x'
        }));
}

const williamsonRing = reaction('分子内 Williamson 合成｜THF',
  '4-ブロモブタン-1-オールの O が、同じ鎖の C–Br に結合した炭素を攻撃する。生成物の五員環は C 4 個と O 1 個。Na⁺ は図で省略している。',
  {
    a: atom('CH₂', 1.58, .33, .20), b: atom('CH₂', .83, -1.03, -.17),
    c: atom('CH₂', -.67, -1.08, .14), alkyl: atom('CH₂', -1.31, .26, -.14),
    nuc: atom('O', -2.42, 1.24, .16), ohH: atom('H', -2.33, 2.15, .44, 'proton'),
    hyd: atom('H⁻', -1.23, 3.07, .50, 'hydride'),
    x: atom('Br', 3.13, -.63, .34, 'trackedHalide')
  },
  'a:b b:c c:alkyl a:x ' + etherAlkoxideBonds,
  stage('鎖の端をアルコキシドにする', 'HO–(CH₂)₄–Br ＋ NaH → ⁻O–(CH₂)₄–Br ＋ H₂',
    'H⁻ が O–H の H を受け取り、O–H の電子対が赤い O に残る。', {
      move: { ohH: [-1.93, 2.66, .40], hyd: [-1.24, 2.97, .52] },
      labels: { nuc: 'O⁻', hyd: 'H' },
      break: 'nuc:ohH', form: 'ohH:hyd', flow: 'hyd>ohH nuc:ohH>nuc'
    }),
  stage('鎖が曲がって両端が近づく', '⁻O–(CH₂)₄–Br',
    '炭素鎖の単結合が回転し、末端の O⁻ が C–Br 結合の反対側へ近づく。', {
      move: { nuc: [-.42, 1.61, .10] },
      via: { nuc: [[-1.63, 1.72, .22]] },
      translate: [['ohH hyd', [-1.07, .63, -.21]]], hide: ['ohH', 'hyd']
    }),
  stage('分子内 SN2 で五員環が閉じる', '⁻O–(CH₂)₄–Br → THF ＋ Br⁻',
    '赤い O の孤立電子対が炭素へ向かう。C–O の形成と C–Br の切断が同時に起こる。O を含めて五つの原子が環を作る。', {
      move: { a: [1.26, .48, .23], nuc: [.01, 1.29, .08], x: [4.05, -.81, .43] },
      labels: { nuc: 'O', x: 'Br⁻' }, break: 'a:x', form: 'nuc:a', flow: 'nuc>a a:x>x'
    }));

const alcoholAddition = reaction('アルケンへの付加｜MTBE',
  '2-メチルプロペンにメタノールが付加し、メチル tert-ブチルエーテル（MTBE）ができる。酸から来た青い H は炭素に残り、別の H が酸触媒を再生する。' + etherAbbreviation,
  {
    c: atom('C', 0, 0, .03), end: atom('CH₂', 1.31, -.22, .03),
    me1: atom(methyl, -.73, 1.19, .03), me2: atom(methyl, -.79, -1.07, .03),
    nuc: atom('O', -3.17, .09, .47), alkyl: atom(methyl, -4.38, -.47, .15),
    ohH: atom('H', -3.23, .98, .79, 'proton'),
    ...hydronium(2.95, 1.68, .54)
  },
  'c=end c:me1 c:me2 ' + etherAlkoxideBonds + solventBonds,
  stage('π 結合が H⁺ を受け取る', '(CH₃)₂C=CH₂ ＋ H₃O⁺ ⇌ (CH₃)₃C⁺ ＋ H₂O',
    'C=C の電子対が、末端炭素と H の結合を作る。もう一方の炭素に正電荷が残り、第三級カルボカチオンになる。', {
      move: { proton: [1.87, .55, .40], end: [1.46, -.04, -.05] },
      labels: { c: 'C⁺', solvent: 'O' },
      break: 'solvent:proton', form: 'c:end end:proton', flow: 'c=end>proton solvent:proton>solvent'
    }),
  stage('メタノールが C⁺ に近づく', '(CH₃)₃C⁺ ＋ MeOH',
    'メタノールが平面状のカチオンの面の外から近づき、O の孤立電子対を C⁺ に向ける。', {
      translate: [['nuc alkyl ohH', [1.35, .01, .74]]]
    }),
  stage('メタノールの O が結合する', '(CH₃)₃C⁺ ＋ MeOH → tBu–O(H)⁺–Me',
    '赤い O の孤立電子対で新しい C–O を作る。O は三本の結合を持つオキソニウムイオンになる。', {
      move: {
        nuc: [-1.31, .11, .67], alkyl: [-2.52, -.54, .26], ohH: [-1.37, .96, 1.02],
        me1: [-.49, 1.25, -.74], me2: [-.46, -1.23, -.75]
      },
      labels: { c: 'C', nuc: 'O⁺' }, form: 'c:nuc', flow: 'nuc>c'
    }),
  stage('水が O 上の H に近づく', 'tBu–O(H)⁺–Me ＋ H₂O',
    '最初に H⁺ を渡した水を追う。赤い O に付いた H が次に移る。', {
      translate: [[etherWater, [-3.92, .77, .23]]]
    }),
  stage('酸触媒が再生する', 'tBu–O(H)⁺–Me ＋ H₂O → tBu–O–Me ＋ H₃O⁺',
    '水の O が H を受け取り、O–H の電子対は赤い O に戻る。C–O–C を持つ中性のエーテルができる。', {
      move: { ohH: [-1.30, 1.57, .92] }, labels: { nuc: 'O', solvent: 'O⁺' },
      break: 'nuc:ohH', form: 'solvent:ohH', flow: 'solvent>ohH nuc:ohH>nuc'
    }));

const williamsonComparison = conditions('Williamson 合成｜二通りの組み合わせ', '求核剤と基質', [williamsonChoice(false), williamsonChoice(true)], {
    title: '同じエーテルを狙う二通りの組み合わせ',
    intro: '目標は Me–O–tBu。メチル基と tert-ブチル基のうち、どちらをハロゲン化アルキル側に置くかで反応が変わる。',
    columns: [
      ['tBuO⁻ ＋ MeI', '攻撃されるのはメチル炭素。立体障害が小さく、SN2 でエーテルができる。'],
      ['MeO⁻ ＋ tBuBr', '第三級炭素への背面攻撃は難しい。β-H が引き抜かれ、E2 でアルケンができる。']
    ],
    note: 'Williamson 合成で非対称エーテルを作るときは、ハロゲン化アルキル側にメチル基や第一級の基を置くと考えやすい。'
  });
williamsonComparison.viewAngle = { yaw: -.85, pitch: -.38 };
chapters.etherSynthesis = [williamsonComparison, williamsonRing];

function etherAcid(halide) {
  return {
    acidH: atom('H', .83, 1.64, .43, 'proton'),
    x: atom(halide, -.47, 2.20, .39, 'trackedHalide')
  };
}

function etherSkeleton(groups) {
  const atoms = alcohol(groups);
  delete atoms.oh;
  return atoms;
}

function activateEther(halide, anion = halide + '⁻') {
  return stage('エーテルの O がプロトン化される', 'R–O–R′ ＋ ' + (halide === 'CF₃CO₂' ? halide + 'H' : 'H' + halide) + ' → R–O(H)⁺–R′ ＋ ' + anion,
    '赤い O が酸の H に孤立電子対を与える。酸の結合の電子対は共役塩基に移る。O は両側の炭素との結合を保ったまま H を持つ。', {
      move: { acidH: [1.59, .75, .49], x: [-.78, 2.22, .29] },
      labels: { o: 'O⁺', x: anion }, break: 'x:acidH', form: 'o:acidH', flow: 'o>acidH x:acidH>x'
    });
}

function methylEtherCleavage({ name, residue, product, sentence, note }) {
  return reaction(name, note + ' ' + etherAbbreviation,
    {
      ...etherSkeleton(['H', 'H', 'H']), ...etherAcid('I'),
      residue: atom(residue, 2.62, -.66, -.18)
    },
    'c:l1 c:l2 c:l3 c:o o:residue x:acidH',
    activateEther('I'),
    stage('I⁻ が背面に近づく', 'R–O(H)⁺–Me ＋ I⁻',
      '青い I⁻ が、切れる C–O 結合の反対側からメチル炭素に向かう。', {
        move: { x: [-2.84, .21, .61] }
      }),
    backsideSubstitution('I', 'プロトン化エーテル ＋ I⁻ → ' + product,
      sentence + ' C–I ができるのと同時に C–O の電子対が赤い O に戻り、中性のアルコールまたはフェノールが離れる。',
      'o residue acidH', { o: 'O' }));
}

const benzylEtherCleavage = reaction('アリール＋ベンジル｜ベンジルフェニルエーテルと HBr',
  'Ph–CH₂–O–Ph の例。O に直接結合するベンジル側の炭素は sp³。開裂で生じるベンジルカチオンの正電荷は芳香環に共鳴で分散できる。' + etherAbbreviation,
  {
    ...etherSkeleton(['Ph', 'H', 'H']), ...etherAcid('Br'),
    residue: atom('Ph', 2.62, -.66, -.18)
  },
  'c:l1 c:l2 c:l3 c:o o:residue x:acidH',
  activateEther('Br'),
  stage('ベンジル側の C–O が切れる', 'PhCH₂–O(H)⁺–Ph ⇌ PhCH₂⁺ ＋ PhOH',
    'C–O の電子対は赤い O に戻る。O は芳香環に残ってフェノールになる。芳香環の隣には平面状のベンジルカチオンができる。', {
      move: ligands(0), translate: [['o residue acidH', [1.38, -.69, .05]]],
      labels: { c: 'C⁺', o: 'O' }, break: 'c:o', flow: 'c:o>o'
    }),
  stage('Br⁻ が空の軌道に近づく', 'PhCH₂⁺ ＋ Br⁻',
    '青い Br⁻ が、芳香環の隣の C⁺ の平面の外から近づく。', {
      move: { x: [-2.27, -.13, .78] }, via: { x: [[-2.38, 1.20, .49]] }
    }),
  stage('Br⁻ がベンジルカチオンを捕捉する', 'PhCH₂⁺ ＋ Br⁻ → PhCH₂Br',
    'Br⁻ の孤立電子対が C–Br を作る。芳香環と O の結合はフェノールに残る。', {
      move: { ...ligands(.48), x: [-1.69, -.11, .32] },
      labels: { c: 'C', x: 'Br' }, form: 'c:x', flow: 'x>c'
    }));

function tertiaryEtherCleavage(elimination) {
  const acid = elimination ? 'CF₃CO₂' : 'Br';
  const substituents = elimination ? [methyl, 'CH₂', methyl] : tertButanol;
  const beta = elimination ? { betaH: atom('H', -1.14, -1.17, 1.73, 'proton') } : {};
  return reaction(elimination ? 'メチル＋第三級｜E1' : 'メチル＋第三級｜SN1',
    (elimination
      ? '共役塩基の求核性が低い酸を使う例。第三級カチオンから β-H が取れると 2-メチルプロペンになる。'
      : 'tert-ブチル側の C–O が切れ、第三級カルボカチオンとメタノールができる。Br⁻ の捕捉を追う。')
      + ' 第三級の例では置換と脱離の両方を考える。' + etherAbbreviation,
    { ...etherSkeleton(substituents), ...etherAcid(acid), residue: atom(methyl, 2.63, -.68, -.12), ...beta },
    'c:l1 c:l2 c:l3 c:o o:residue x:acidH' + (elimination ? ' l2:betaH' : ''),
    activateEther(acid),
    stage('第三級側の C–O が切れる', 'tBu–O(H)⁺–Me ⇌ (CH₃)₃C⁺ ＋ MeOH',
      'C–O の電子対が O に残る。メタノールが離れ、残った三つの炭素基が C⁺ のまわりで平面状になる。', {
        move: { ...ligands(0), ...(elimination ? { betaH: [-.63, -1.29, 1.84] } : {}) },
        translate: [['o residue acidH', [1.38, -.69, .05]]],
        labels: { c: 'C⁺', o: 'O' }, break: 'c:o', flow: 'c:o>o'
      }),
    stage(elimination ? '塩基が β-H に近づく' : 'Br⁻ が平面の外から近づく',
      elimination ? '(CH₃)₃C⁺ ＋ CF₃CO₂⁻' : '(CH₃)₃C⁺ ＋ Br⁻',
      elimination
        ? 'カルボカチオンの隣で、青い H が付いた炭素を見る。酸の共役塩基がその H に向かう。'
        : '青い Br⁻ が、平面状のカルボカチオンの空の軌道に近づく。', {
        move: { x: elimination ? [-2.63, -.80, 2.06] : [-2.31, -.13, .71] },
        via: elimination ? { x: [[-2.70, 1.01, 1.49]] } : { x: [[-2.37, 1.13, .48]] }
      }),
    elimination
      ? stage('β-H が外れ、C=C ができる', '(CH₃)₃C⁺ ＋ CF₃CO₂⁻ → (CH₃)₂C=CH₂ ＋ CF₃CO₂H',
        '塩基が β-H を受け取り、Cβ–H の電子対が C=C の π 結合を作る。メタノールは離れた位置に残る。', {
          move: { betaH: [-1.69, -.94, 1.94], l1: [.02, 1.39, -.18], l2: [.06, -.59, 1.09], l3: [-.05, -.74, -1.20] },
          labels: { c: 'C', x: 'CF₃CO₂' }, break: 'l2:betaH', form: 'c=l2 x:betaH',
          flow: 'x>betaH l2:betaH>c=l2'
        })
      : stage('Br⁻ が C⁺ を捕捉する', '(CH₃)₃C⁺ ＋ Br⁻ → tBuBr',
        'Br⁻ の孤立電子対で C–Br 結合を作り、第三級炭素の形が平面形から四面体形に変わる。', {
          move: { ...ligands(.48), x: [-1.69, -.11, .32] },
          labels: { c: 'C', x: 'Br' }, form: 'c:x', flow: 'x>c'
        }));
}

const excessHI = reaction('過剰の HI｜生じたアルコールも置換される',
  'メチルエチルエーテルの例。第 1 段階で MeI とエタノールができる。十分な HI があると、エタノールも置換されて EtI と水が生じる。' + etherAbbreviation,
  {
    ...etherSkeleton(['H', 'H', 'H']), ...etherAcid('I'),
    right: atom('CH₂', 2.56, -.76, -.13), rightMe: atom(methyl, 2.92, -1.27, -1.36),
    acid2H: hidden(atom('H', 3.45, 2.82, .30, 'proton')),
    x2: hidden(atom('I', 4.73, 2.98, .43, 'trackedHalide'))
  },
  'c:l1 c:l2 c:l3 c:o o:right right:rightMe x:acidH x2:acid2H',
  activateEther('I'),
  stage('最初の I⁻ がメチル炭素に近づく', 'Me–O(H)⁺–Et ＋ I⁻',
    'メチル側の C–O 結合の延長線に I⁻ が近づく。', {
      move: { x: [-2.83, .18, .58] },
      via: { x: [[-2.27, 1.30, .63]] }
    }),
  backsideSubstitution('I', 'Me–O(H)⁺–Et ＋ I⁻ → MeI ＋ EtOH',
    'メチル炭素で SN2 が起こる。赤い O はエタノールに残る。', 'o right rightMe acidH', { o: 'O' }),
  stage('2 分子目の HI がエタノールに近づく', 'EtOH ＋ HI',
    '生成した MeI は左に残る。2 分子目の HI が右からエタノールへ近づき、次のプロトン移動の準備が整う。', {
      show: ['acid2H', 'x2'], translate: [['acid2H x2', [-.27, -.69, -.11]]]
    }),
  stage('エタノールの O がプロトン化される', 'EtOH ＋ HI → EtOH₂⁺ ＋ I⁻',
    '赤い O が青い H を受け取る。H–I の電子対は I に移り、エタノールの –OH は水として脱離しやすくなる。', {
      move: { acid2H: [2.09, .21, .32], x2: [5.40, 1.60, .69] },
      via: { acid2H: [[2.09, 1.70, 1.33]] },
      labels: { o: 'O⁺', x2: 'I⁻' }, break: 'acid2H:x2', form: 'o:acid2H', flow: 'o>acid2H acid2H:x2>x2'
    }),
  stage('2 個目の I⁻ が背面に近づく', 'EtOH₂⁺ ＋ I⁻',
    '今度は、エタノールの CH₂ が攻撃される炭素。I⁻ は赤い O の反対側に向かう。', {
      move: { x2: [5.66, -1.01, .05] }
    }),
  stage('エチル炭素で SN2 が起こる', 'EtOH₂⁺ ＋ I⁻ → EtI ＋ H₂O',
    '2 個目の I⁻ が、エタノールのもとの C–O 結合の反対側から近づく。エチル炭素との結合ができ、水が離れる。赤い O は水へ入る。', {
      move: { x2: [5.25, -.79, -.12], right: [3.79, -.26, -.27] },
      translate: [['o acidH acid2H', [-.65, .73, .04]]],
      labels: { o: 'O', x2: 'I' }, break: 'o:right', form: 'right:x2', flow: 'x2>right right:o>o'
    }));
excessHI.viewAngle = { yaw: -.73, pitch: -.50 };
excessHI.slug = 'excess-hi';

const thfCleavage = withChapter7Reference(reaction('環状エーテル｜THF と HBr',
  'THF の C–O が一本切れ、O は 4-ブロモブタン-1-オールの OH に残る。過剰の HBr があると、この OH も置換されて 1,4-ジブロモブタンになる。',
  {
    a: atom('CH₂', 1.10, .42, .03), b: atom('CH₂', .71, -.99, .12),
    c: atom('CH₂', -.78, -1.00, 0), d: atom('CH₂', -1.20, .43, .16),
    o: atom('O', -.03, 1.35, .09),
    firstH: atom('H', 1.00, 2.45, .36, 'proton'), firstBr: atom('Br', 2.32, 2.90, .39, 'trackedHalide'),
    secondH: hidden(atom('H', -5.08, 1.94, .62, 'proton')),
    secondBr: hidden(atom('Br', -6.35, 2.39, .40, 'trackedHalide'))
  },
  'a:b b:c c:d a:o d:o firstBr:firstH secondBr:secondH',
  stage('環の O がプロトン化される', 'THF ＋ HBr → プロトン化 THF ＋ Br⁻',
    '赤い O の孤立電子対が青い H と結合する。H–Br の電子対は Br に移り、環の C–O が切れやすくなる。', {
      move: { firstH: [.14, 2.20, .25], firstBr: [2.72, 1.97, .75] },
      labels: { o: 'O⁺', firstBr: 'Br⁻' }, break: 'firstBr:firstH', form: 'o:firstH',
      flow: 'o>firstH firstBr:firstH>firstBr'
    }),
  stage('Br⁻ が環の炭素の背面へ向かう', 'プロトン化 THF ＋ Br⁻',
    'THF の O に隣接する二つの炭素は等価である。模型では右の炭素を選び、C–O 結合の反対側へ Br⁻ が回る。', {
      move: { firstBr: [3.06, -.58, .35] }, via: { firstBr: [[3.36, .82, .64]] }
    }),
  stage('環が開き、ブロモアルコールになる', 'THF ＋ HBr → BrCH₂CH₂CH₂CH₂OH',
    'Br⁻ が C–Br を作るのと同時に一本の C–O が切れる。もう一本の C–O は残り、鎖の反対側に OH ができる。', {
      move: {
        a: [1.69, .48, .10], b: [.54, -.43, .14], c: [-.85, .13, -.03], d: [-2.02, -.64, .22],
        o: [-3.20, .07, .24], firstH: [-3.95, .63, .20], firstBr: [3.10, .64, .24]
      },
      via: { d:[[-2.08,.18,.23]], o:[[-2.29,1.58,.35]], firstH:[[-3.15,2.09,.23]],
        c:[[-.79,-.68,.04]], b:[[.63,-.86,.12]] },
      labels: { o: 'O', firstBr: 'Br' }, break: 'a:o', form: 'a:firstBr', flow: 'firstBr>a a:o>o',
      motionMs: 3360, holdMs: 940
    }),
  stage('過剰の HBr が末端の OH に近づく', '4-ブロモブタン-1-オール ＋ HBr',
    'ここからは HBr が過剰な場合。二分子目の HBr が左から近づく。右側の C–Br はそのまま残る。', {
      show: ['secondH', 'secondBr'], translate: [['secondH secondBr', [.98, -.38, .04]]]
    }),
  stage('末端の OH が水として外れやすくなる', 'Br(CH₂)₄OH ＋ HBr → Br(CH₂)₄OH₂⁺ ＋ Br⁻',
    '赤い O がもう一つの H を受け取り、–OH₂⁺ になる。H–Br の電子対は Br に移る。', {
      move: { secondH: [-3.14, .89, .76], secondBr: [-5.82, .80, -.13] },
      labels: { o: 'O⁺', secondBr: 'Br⁻' }, break: 'secondBr:secondH', form: 'o:secondH',
      flow: 'o>secondH secondBr:secondH>secondBr'
    }),
  stage('Br⁻ が末端炭素の背面へ回る', 'Br(CH₂)₄OH₂⁺ ＋ Br⁻',
    'Br⁻ は鎖の下を通り、–OH₂⁺ がついた炭素へ C–O 結合の反対側から近づく。', {
      move: { secondBr: [-.33, -1.93, -.16] },
      via: { secondBr: [[-5.37, -1.62, -.47], [-2.65, -2.27, -.49]] },
      motionMs: 3200
    }),
  stage('二つ目の C–Br が形成される', 'Br(CH₂)₄OH₂⁺ ＋ Br⁻ → Br(CH₂)₄Br ＋ H₂O',
    '末端の CH₂ で SN2 が起こり、二つ目の C–Br ができる。赤い O は二つの H とともに水として離れる。', {
      move: { d: [-2.12, -.53, .32], secondBr: [-1.30, -1.93, .22] },
      translate: [['o firstH secondH', [-.94, 1.08, .17]]],
      labels: { o: 'O', secondBr: 'Br' }, break: 'd:o', form: 'd:secondBr', flow: 'secondBr>d d:o>o',
      holdMs: 750
    })));
thfCleavage.slug = 'thf-opening';
thfCleavage.viewAngle = { yaw: .36, pitch: -.16 };
thfCleavage.modelKey = '赤い O＝環の酸素　青い Br＝それぞれの HBr から移った Br';

chapters.etherCleavage = [
  conditions('開裂部位を比べる｜メチル・アリール・ベンジル', '基質', [
    methylEtherCleavage({
      name: 'メチル＋第二級｜HI', residue: 'iPr',
      product: 'MeI ＋ iPrOH',
      sentence: 'I⁻ は立体障害の小さいメチル炭素を攻撃する。',
      note: 'メチルイソプロピルエーテルの例。iPr = CH(CH₃)₂。'
    }),
    methylEtherCleavage({
      name: 'アリール＋メチル｜アニソールと HI', residue: 'Ph',
      product: 'MeI ＋ PhOH',
      sentence: 'I⁻ はメチル炭素を攻撃する。芳香環に直結した Ar–O では飽和炭素への背面攻撃と同じ向きの SN2 ができない。',
      note: 'アニソール Ph–O–Me の例。芳香環の炭素に結合していた O はフェノールに残る。'
    }),
    benzylEtherCleavage
  ], {
    title: 'Ar–O と Ar–CH₂–O',
    intro: '芳香環があるときは、その隣に CH₂ を挟んでいるかを先に見る。',
    columns: [
      ['アニソール｜Ph–O–Me', 'O が芳香環に直結する側は残り、I⁻ はメチル炭素に結合する。'],
      ['ベンジル側｜Ph–CH₂–O–Ph', 'ベンジル側の C–O が切れると、共鳴で安定化される PhCH₂⁺ ができる。この例では Br⁻ がその C⁺ を捕捉する。']
    ],
    note: 'Ph はフェニル基。芳香環は模型内でひとまとめに表示している。'
  }),
  conditions('第三級側が開裂する例｜SN1 と E1', '経路', [tertiaryEtherCleavage(false), tertiaryEtherCleavage(true)], {
    title: '同じ第三級カルボカチオンからの分岐',
    intro: 'プロトン化されたメチル tert-ブチルエーテルから MeOH が離れ、第三級カルボカチオンができる例。',
    columns: [
      ['SN1｜Br⁻ が捕捉する', 'Br⁻ が C⁺ に結合すると tert-ブチルブロミドができる。'],
      ['E1｜β-H を取る', '共役塩基が隣の炭素の H を受け取ると 2-メチルプロペンができる。']
    ],
    note: 'CF₃CO₂H はトリフルオロ酢酸。基質や条件によって経路の比率が変わる。'
  }),
  excessHI
];

// Stable deep links for reaction and example selectors.
williamsonComparison.slug='williamson';
williamsonComparison.variants[0].substrate='good';
williamsonComparison.variants[1].substrate='e2';
williamsonRing.slug='intramolecular';
alcoholAddition.slug='alkene-addition';
const [chainCleavage,tertiaryCleavage]=chapters.etherCleavage;
chainCleavage.slug='chain';
tertiaryCleavage.slug='tertiary';
chainCleavage.variants.forEach((m,i)=>m.substrate=['methyl','anisole','benzyl'][i]);
tertiaryCleavage.variants.forEach((m,i)=>m.substrate=['sn1','e1'][i]);
