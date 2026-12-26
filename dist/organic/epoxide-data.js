'use strict';

const epoxideAbbreviation = 'Me = CH₃、Et = CH₂CH₃。';
const epoxideRingBonds = 'a:b a:ox b:ox';
const substitutedRingBonds = epoxideRingBonds + ' b:b1 b:b2';

// The two alkene substituents keep their relative faces as one O is delivered.
function peracidEpoxidation(cis) {
  const name = cis ? '(Z)-2-ブテン' : '(E)-2-ブテン';
  const side = cis ? -1 : 1;
  const product = cis ? 'cis-2,3-エポキシブタン' : 'trans-2,3-エポキシブタン';
  const relativePosition = cis ? '環の同じ側' : '環の反対側';
  return reaction(name + '｜過酢酸',
    '過酸の末端の O がアルケンの片面に付加する。二つの Me の相対配置が保たれる立体特異的な反応である。' + epoxideAbbreviation,
    {
      a: atom('C', -.67, 0, 0), b: atom('C', .67, 0, 0),
      aMe: atom(methyl, -1.51, -1.15, 0), aH: atom('H', -1.23, .92, 0),
      bMe: atom(methyl, 1.50, side * 1.17, 0), bH: atom('H', 1.22, -side * .93, 0),
      ox: atom('O', .84, .52, 2.55, 'water'),
      bridge: atom('O', 1.93, 1.39, 2.55),
      ac: atom('C', 2.93, 2.22, 2.28), carbonyl: atom('O', 2.70, 3.41, 2.48),
      acMe: atom(methyl, 4.20, 1.62, 2.02),
      acidH: atom('H', .71, 1.26, 3.11, 'proton')
    },
    'a=b a:aMe a:aH b:bMe b:bH ox:bridge bridge:ac ac=carbonyl ac:acMe ox:acidH',
    stage('過酸の末端 O が片面から近づく', name + ' ＋ CH₃CO₃H',
      '青緑の O が移る酸素。アルケンの片面から、C=C の二つの C の間に向かう。過酸の O–O と O–H の結合も追う。', {
        translate: [['ox bridge ac carbonyl acMe acidH', [-.84, -.30, -.37]]],
        motionMs: 2800
      }),
    stage('二本の C–O ができて三員環が閉じる', name + ' ＋ CH₃CO₃H → ' + product + ' ＋ CH₃CO₂H',
      '青緑の O が二つの C と同じ面で結合する。C=C は C–C になり、二本の C–O と合わせて三角形が閉じる。同時に過酸の O–O が切れ、酢酸ができる。二つの Me の相対配置は保たれる。', {
        move: {
          a: [-.74, 0, 0], b: [.74, 0, 0], ox: [0, .05, 1.22],
          aMe: [-1.55, -1.16, -.39], aH: [-1.24, .88, -.29],
          bMe: [1.56, side * 1.16, -.39], bH: [1.24, -side * .88, -.29],
          ac: [2.84, 1.49, 2.05], carbonyl: [2.15, 2.63, 2.17],
          bridge: [2.42, .32, 1.95], acMe: [4.30, 1.64, 2.09], acidH: [1.25, 2.59, 2.54]
        },
        break: 'ox:bridge ox:acidH', form: 'a:b a:ox b:ox bridge=ac ac:carbonyl carbonyl:acidH',
        flow: 'a=b>ox ox:acidH>b ox:bridge>ac=bridge ac=carbonyl>acidH',
        motionMs: 3600, holdMs: 950
      }),
    stage('三員環の Me を確認する｜' + (cis ? 'シス' : 'トランス'), product + ' ＋ CH₃CO₂H',
      '二つの Me は' + relativePosition + 'にある。模型を少し横から見て、C–C–O が作る平面に対する Me の向きを比べる。', {
        translate: [['ac carbonyl bridge acMe acidH', [.84, .35, -.10]]],
        motionMs: 1550
      }));
}

const halohydrinClosure = reaction('ハロヒドリンから三員環を作る',
  '1-ブロモプロパン-2-オールの O をアルコキシドにし、隣の CH₂–Br に分子内 SN2 を起こす。O を含む三員環になる。Na⁺ は図で省略している。',
  {
    a: atom('C', -.75, -.27, 0), b: atom('CH₂', .73, -.27, 0),
    me: atom(methyl, -1.32, -1.20, .93), h: atom('H', -1.17, -.64, -.88),
    ox: atom('O', -1.78, .63, .42, 'water'), oh: atom('H', -1.62, 1.52, .69, 'proton'),
    hyd: atom('H⁻', -.37, 2.20, .59, 'hydride'), x: atom('Br', 2.33, -1.05, -.34, 'trackedHalide')
  },
  'a:b a:me a:h a:ox ox:oh b:x',
  stage('O–H の H が取れる', 'CH₃CH(OH)CH₂Br ＋ NaH → CH₃CH(O⁻)CH₂Br ＋ H₂',
    'H⁻ が青い H を受け取り、H₂ ができる。O–H の電子対が青緑の O に残ってアルコキシドになる。', {
      move: { oh: [-1.04, 1.99, .68], hyd: [-.35, 2.25, .65] },
      labels: { hyd: 'H', ox: 'O⁻' }, break: 'ox:oh', form: 'oh:hyd', flow: 'hyd>oh ox:oh>ox'
    }),
  stage('O⁻ が C–Br の背面へ向く', 'CH₃CH(O⁻)CH₂Br',
    'C–C 単結合のまわりで向きが変わり、同じ分子の O⁻ が CH₂ の背面に近づく。', {
      move: { ox: [-.60, 1.04, .19] },
      via: { ox: [[-1.34, 1.03, .33]] },
      translate: [['oh hyd', [-1.03, .74, -.28]]], hide: ['oh', 'hyd']
    }),
  stage('分子内 SN2 で三員環が閉じる', 'CH₃CH(O⁻)CH₂Br → プロピレンオキシド ＋ Br⁻',
    'O⁻ が CH₂ を背面攻撃して C–O を作り、C–Br の電子対が Br に移る。C–C–O が三員環になる。攻撃される CH₂ には同じ H が二つあり、隣の Me が付いた炭素の立体配置は保たれる。', {
      move: { ox: [-.03, .93, .19], x: [3.28, -1.29, -.46] },
      labels: { ox: 'O', x: 'Br⁻' }, break: 'b:x', form: 'b:ox', flow: 'ox>b b:x>x'
    }));

const stereoHalohydrinClosure = withChapter7Reference(reaction('ハロヒドリンの環化｜(2R,3S) → (2R,3R)',
  '3-ブロモペンタン-2-オールの分子内 Williamson 合成。O がついていた C₂ は R のまま、Br がついていた紫の C₃ は背面攻撃で S から R に反転する。' + epoxideAbbreviation,
  {
    a: atom('C₂', -.75, -.27, 0), b: atom('C₃', .73, -.27, 0, 'reactionCenter'),
    me: atom(methyl, -1.32, -1.20, .93), ha: atom('H', -1.17, -.64, -.88),
    et: atom(ethyl, 1.42, .26, -1.05), hb: atom('H', 1.12, .30, 1.06),
    ox: atom('O', -1.78, .63, .42, 'water'), oh: atom('H', -1.62, 1.52, .69, 'proton'),
    base: atom('O⁻', -2.43, 2.65, .20, 'base'), baseH: atom('H', -2.92, 3.17, .43),
    x: atom('Br', 2.22, -1.42, -.32, 'trackedHalide')
  },
  'a:b a:me a:ha a:ox ox:oh b:et b:hb b:x base:baseH',
  stage('OH が脱プロトン化される', '(2R,3S)-3-ブロモペンタン-2-オール ＋ OH⁻',
    'OH⁻ が青い H を受け取り、水になる。元の O–H の電子対は青緑の O に残り、アルコキシドになる。', {
      move: { oh: [-1.90, 2.08, .49] },
      labels: { ox: 'O⁻', base: 'O' }, break: 'ox:oh', form: 'base:oh', flow: 'base>oh ox:oh>ox'
    }),
  stage('C–Br の反対側へ O⁻ が近づく', '(2R,3S) のアルコキシド',
    'C₂–C₃ 単結合の周りで向きが変わり、O⁻ が紫の C₃ を背面から攻撃できる位置に近づく。', {
      move: { ox: [-.60, 1.04, .19], x: [2.45, -1.14, -.29] },
      via: { ox: [[-1.32, 1.05, .42]] },
      translate: [['base baseH oh', [-.70, .55, .13]]]
    }),
  stage('C₃ が S から R に反転し、三員環が閉じる', '(2R,3R)-2,3-エポキシペンタン ＋ Br⁻ ＋ H₂O',
    'O⁻ の電子対で C₃–O が形成されると同時に、C₃–Br の電子対が青い Br に移る。C₂ の R 配置は保たれ、C₃ は S から R になる。', {
      move: { ox: [-.03, .93, .19], x: [3.52, -1.55, -.48], et: [1.45, -1.27, -.99], hb: [1.20, -.82, 1.05] },
      via: { et: [[2.06, -.46, -1.07]] },
      labels: { ox: 'O', x: 'Br⁻' }, break: 'b:x', form: 'b:ox', flow: 'ox>b b:x>x',
      motionMs: 3600, holdMs: 850
    })));
stereoHalohydrinClosure.slug = 'halohydrin-stereo';
stereoHalohydrinClosure.modelKey = '紫の C₃＝反転する炭素　青緑の O＝三員環に入る酸素';
stereoHalohydrinClosure.viewAngle = { yaw: -.8, pitch: -.16 };

function epoxideSkeleton(unsubstituted, reactionSite = 'a', ligands = [methyl, ethyl]) {
  return {
    a: atom('CH₂', -.74, -.21, .03, reactionSite === 'a' ? 'reactionCenter' : undefined),
    b: atom(unsubstituted ? 'CH₂' : 'C', .73, -.21, .03, reactionSite === 'b' ? 'reactionCenter' : undefined),
    ox: atom('O', 0, 1.01, .17),
    ...(unsubstituted ? {} : { b1: atom(ligands[0], 1.36, -.66, 1.08), b2: atom(ligands[1], 1.34, -.70, -1.19) })
  };
}

function openingGeometry(right, ethylOpening) {
  // The reacting centre inverts, and the other centre retains its attached oxygen.
  if (right) return {
    a: [-.78, -.18, .02], b: [.75, -.24, -.04], ox: [-1.26, 1.12, .28],
    b1: [1.45, .66, 1.18], b2: [1.43, .59, -1.29]
  };
  return {
    a: [-.74, -.24, -.04], b: [.79, -.17, .02], ox: [1.25, 1.13, .26],
    ...(ethylOpening ? {} : { b1: [1.47, -.77, 1.03], b2: [1.38, -.50, -1.28] })
  };
}

function basicEpoxideOpening(ethylOpening, group = methyl, propylene = false) {
  const ion = group === 'H' ? 'OH⁻' : group + 'O⁻';
  const product = 'CH₃CH(OH)CH₂' + (ethylOpening ? 'Et' : 'O'+group);
  const name = propylene ? (ethylOpening ? 'EtMgBr' : ion) + '｜プロピレンオキシド'
    : ethylOpening ? 'EtMgBr｜エチレンオキシド' : '塩基性｜MeO⁻ が CH₂ を攻撃';
  const nucleophile = ethylOpening
    ? {
        nuc: atom(ethyl, -3.10, -1.40, -.45, 'ethyl'),
        mg: atom('Mg', -4.19, -.54, -.31, 'base'),
        br: atom('Br', -4.98, .41, -.57)
      }
    : {
        nuc: atom('O⁻', -3.10, -1.70, -.36, 'water'),
        group: atom(group, -4.08, -1.05, -.61)
      };
  const quench = propylene ? '後処理 → ' + product : ethylOpening
    ? 'アルコキシド ＋ H₃O⁺ → 1-ブタノール ＋ H₂O'
    : 'アルコキシド ＋ H₂O → アルコール ＋ OH⁻';
  const attack = ethylOpening ? 'nuc:mg>a a:ox>ox' : 'nuc>a a:ox>ox';
  const model = reaction(name,
    (propylene ? (ethylOpening ? 'Et が末端に結合して C–C 結合ができる。' : ion+' が末端に結合して C–O 結合ができる。')+'メチル基が付いた炭素の配置は保たれる。'
      : ethylOpening
      ? 'エチレンオキシドの C 2 個が Et につながる。炭素数は 2 + 2 = 4。酸性処理で 1-ブタノールができる。'
      : 'MeO⁻ は置換の少ない CH₂ を背面から攻撃する。Me と Et を持つ炭素には、もとの環の O が結合したまま残り、立体配置も保たれる。')
      + ' 赤い O が最終的な OH になる。' + epoxideAbbreviation,
    {
      ...epoxideSkeleton(ethylOpening && !propylene, 'a', propylene ? [methyl, 'H'] : undefined), ...nucleophile,
      quench: hidden(atom(ethylOpening ? 'O⁺' : 'O', 3.72, 2.47, .47, 'water')),
      protonH: hidden(atom('H', 2.81, 2.14, .32, 'proton')),
      waterH: hidden(atom('H', 4.19, 3.19, .70)),
      spareH: hidden(atom('H', 4.19, 2.03, -.23))
    },
    (ethylOpening && !propylene ? epoxideRingBonds : substitutedRingBonds) + ' quench:protonH quench:waterH'
      + (ethylOpening ? ' quench:spareH nuc:mg mg:br' : ' nuc:group'),
    stage('CH₂ の背面に近づく', (propylene ? 'プロピレンオキシド' : ethylOpening ? 'エチレンオキシド' : 'エポキシド') + ' ＋ ' + (ethylOpening ? 'EtMgBr' : ion),
      ethylOpening
        ? '橙色の Et が炭素求核剤として働く。Et 側の炭素が、環の C–O 結合の反対側から近づく。'
        : ion + ' は、置換基が少なく立体障害の小さい紫の CH₂ を選び、C–O 結合の反対側から近づく。', {
        translate: [[Object.keys(nucleophile).join(' '), ethylOpening ? [1.16, -.22, .22] : [1.04, -.05, .25]]]
      }),
    stage('背面攻撃と同時に三員環が開く', (ethylOpening ? 'EtMgBr' : ion) + ' の付加 → アルコキシド',
      ethylOpening
        ? 'Et–Mg の電子対が C–C 結合を作る。同時に環の C–O の電子対が赤い O に移り、アルコキシドになる。'
        : ion + ' が紫の CH₂ に結合し、C–O の電子対は赤い O に戻る。紫の CH₂ には同じ H が二つあり、隣の不斉炭素では立体配置が保たれる。', {
        move: {
          ...openingGeometry(false, ethylOpening && !propylene), nuc: [-1.61, -1.35, -.13],
          ...(!ethylOpening ? { group: [-2.98, -1.08, -.39] } : {})
        },
        translate: ethylOpening ? [['mg br', [-.68, -.49, -.08]]] : [],
        labels: { ox: 'O⁻', ...(ethylOpening ? { mg: 'Mg⁺' } : { nuc: 'O' }) },
        break: ethylOpening ? 'a:ox nuc:mg' : 'a:ox', form: 'a:nuc', flow: attack
      }),
    stage('プロトン源が O⁻ に近づく', ethylOpening ? 'アルコキシドの酸性処理' : 'アルコキシド ＋ 水',
      '開環したあと、プロトン源が右上から赤い O⁻ に近づく。青い H の行き先を追う。', {
        show: ethylOpening ? ['quench', 'protonH', 'waterH', 'spareH'] : ['quench', 'protonH', 'waterH'],
        translate: [[ethylOpening ? 'quench protonH waterH spareH' : 'quench protonH waterH', [-.62, -.32, .08]]]
      }),
    stage('O–H ができてアルコールになる', quench,
      'O⁻ の孤立電子対が H との結合を作る。プロトン源の O–H の電子対はプロトン源の酸素に戻る。', {
        move: { protonH: [1.95, 1.79, .37] },
        translate: [[ethylOpening ? 'quench waterH spareH' : 'quench waterH', [.42, .22, .15]]],
        labels: { ox: 'O', quench: ethylOpening ? 'O' : 'O⁻' },
        break: 'quench:protonH', form: 'ox:protonH', flow: 'ox>protonH quench:protonH>quench'
      }));
  model.modelKey = '紫の CH₂＝攻撃される炭素　赤い O＝三員環にあった O';
  return model;
}

function acidicOxygenOpening({ water = false, textbookButane = false, phenol = false, propylene = false } = {}) {
  const nucleophile = water ? '水' : phenol ? 'フェノール' : 'メタノール';
  const product = propylene ? 'CH₃CH(O' + (water ? 'H' : phenol ? 'Ph' : 'Me') + ')CH₂OH' : textbookButane ? '(R)-2-メトキシブタン-1-オール' : water ? '1,2-ジオール' : 'メトキシアルコール';
  const subtitle = propylene ? (water ? 'H₂O' : phenol ? 'PhOH' : 'MeOH') + '｜プロピレンオキシド' : textbookButane ? 'MeOH｜(S)-1,2-エポキシブタンの反転' : water ? '酸性加水分解｜水が開環' : '酸性｜MeOH が置換の多い炭素を攻撃';
  const groups = propylene ? 'Me と H' : textbookButane ? 'Et と H' : 'Me と Et';
  const substrate = propylene ? 'プロピレンオキシド' : textbookButane ? '(S)-1,2-エポキシブタン' : 'エポキシド';
  const model = reaction(subtitle,
    'O をプロトン化すると C–O が分極する。この例では ' + nucleophile + ' が ' + groups
      + ' を持つ炭素を背面攻撃するため、攻撃された炭素の立体配置が反転する。' + epoxideAbbreviation,
    {
      ...epoxideSkeleton(false, 'b', propylene ? [methyl, 'H'] : textbookButane ? [ethyl, 'H'] : undefined), ...hydronium(2.65, 1.90, .36),
      nuc: atom('O', 3.82, -1.83, .47, 'water'),
      group: water ? atom('H', 4.57, -2.27, .69) : atom(phenol ? 'Ph' : methyl, 5.03, -2.43, .26),
      nucH: atom('H', 4.02, -.92, .67, 'proton')
    },
    substitutedRingBonds + solventBonds + ' nuc:group nuc:nucH',
    stage('三員環の O をプロトン化する', substrate + ' ＋ H₃O⁺ → プロトン化エポキシド ＋ H₂O',
      '赤い O の孤立電子対が H に向かう。酸の O–H の電子対は水に残る。三員環の O に正電荷が生じ、C–O が切れやすくなる。', {
        move: { proton: [.10, 1.88, .46] },
        labels: { ox: 'O⁺', solvent: 'O' },
        break: 'solvent:proton', form: 'ox:proton', flow: 'ox>proton solvent:proton>solvent'
      }),
    stage(nucleophile + 'が背面に近づく', 'プロトン化エポキシド ＋ ' + nucleophile,
      'この例ではプロトン化により、' + groups + ' が付いた紫の炭素に部分正電荷が発達しやすい。青緑の O が、そこへ C–O 結合の反対側から近づく。', {
        translate: [['nuc group nucH', [-1.77, .08, -.50]]]
      }),
    stage(textbookButane ? '背面攻撃で開環し、S から R に反転する' : '背面攻撃で開環し、立体配置が反転する',
      'プロトン化エポキシド ＋ ' + nucleophile + ' → 開環したオキソニウムイオン',
      '青緑の O が紫の C に結合し、赤い O への結合が同時に切れる。' + groups
        + ' が、結合の切れる側へ向きを変え、紫の炭素の立体配置が反転する。赤い O は隣の炭素に OH として残る。', {
        move: {
          ...openingGeometry(true, false), proton: [-1.61, 1.91, .56],
          nuc: [1.83, -1.14, -.17],
          group: water ? [2.44, -1.85, -.04] : [3.08, -1.77, -.10],
          nucH: [2.47, -.49, .12]
        },
        via: { b1: [[1.83, .04, 1.21]], b2: [[1.74, .01, -1.20]] },
        labels: { ox: 'O', nuc: 'O⁺' }, break: 'b:ox', form: 'b:nuc', flow: 'nuc>b b:ox>ox',
        motionMs: 3100, holdMs: 700
      }),
    stage('水が青緑の O 上の H に近づく', 'オキソニウムイオン ＋ H₂O',
      '最初に H⁺ を渡した水が、青緑の O 上にある青い H へ近づく。', {
        translate: [['solvent wh1 wh2', [.86, -1.40, .18]]]
      }),
    stage('H₃O⁺ が再生する', 'オキソニウムイオン ＋ H₂O → ' + product + ' ＋ H₃O⁺',
      '水が青い H を受け取り、O–H の電子対が青緑の O に戻る。水と受け取った H をまとめて H₃O⁺ と表示する。', {
        move: { nucH: [2.93, -.22, .46] }, labels: { nuc: 'O', solvent: 'O⁺' },
        break: 'nuc:nucH', form: 'solvent:nucH', flow: 'solvent>nucH nuc:nucH>nuc'
      }),
    stage('開環の生成物を確認する', product + ' ＋ H₃O⁺',
      '生成物では、紫の炭素に青緑の O が結合し、隣には赤い OH が残る。H₃O⁺ は一つのイオンとして離れる。', {
        translate: [['solvent wh1 wh2 nucH', [.7, .47, .14]]],
        motionMs: 1400
      }));
  model.modelKey = '紫の C＝攻撃される炭素　赤い O＝三員環にあった O　青緑の O＝外から攻撃する O';
  model.viewAngle = { yaw: -.01, pitch: -.50 };
  return model;
}

function halohydrinOpening(propylene=false) {
  const degree=propylene?'第二級':'第三級';
  return reaction(propylene?'HBr｜プロピレンオキシド':'HBr｜2-メチル-1,2-エポキシブタン',
  'この例では部分正電荷が発達しやすい'+degree+'側に Br⁻ が結合する。位置選択性は基質と条件に依存する。エポキシドの O は隣の炭素上の OH に残る。' + epoxideAbbreviation,
  {
    ...epoxideSkeleton(false, 'b', propylene ? [methyl,'H'] : undefined),
    acidH: atom('H', .97, 2.20, .24, 'proton'),
    nuc: atom('Br', 2.22, 2.71, .30, 'trackedHalide')
  },
  substitutedRingBonds + ' nuc:acidH',
  stage('HBr が環の O をプロトン化する', 'エポキシド ＋ HBr → プロトン化エポキシド ＋ Br⁻',
    '赤い O が青い H を受け取り、H–Br の電子対が Br に移る。', {
      move: { acidH: [.12, 1.88, .44], nuc: [2.56, 2.59, .51] },
      labels: { ox: 'O⁺', nuc: 'Br⁻' }, break: 'nuc:acidH', form: 'ox:acidH', flow: 'ox>acidH nuc:acidH>nuc'
    }),
  stage('Br⁻ が反応する側へ近づく', 'プロトン化エポキシド ＋ Br⁻',
    'プロトン化で部分正電荷が発達しやすい紫の'+degree+'炭素に、青い Br⁻ が C–O 結合の反対側から近づく。', {
      move: { nuc: [2.40, -1.59, -.22] },
      via: { nuc: [[3.24, .66, .30]] }
    }),
  stage('立体配置が反転してハロヒドリンができる', 'プロトン化エポキシド ＋ Br⁻ → ハロヒドリン',
    'Br⁻ の孤立電子対で C–Br ができ、C–O の電子対が酸素へ戻る。紫の炭素で立体配置が反転し、赤い O は隣の OH になる。', {
      move: { ...openingGeometry(true, false), acidH: [-1.63, 1.91, .58], nuc: [1.91, -1.65, -.23] },
      via: { b1: [[1.83, .04, 1.21]], b2: [[1.74, .01, -1.20]] },
      labels: { ox: 'O', nuc: 'Br' }, break: 'b:ox', form: 'b:nuc', flow: 'nuc>b b:ox>ox',
      motionMs: 3100
    }));
}

const acidMethanol = acidicOxygenOpening();
const baseMethoxide = withChapter7Reference(basicEpoxideOpening(false));
const textbookMethanol = withChapter7Reference(acidicOxygenOpening({ textbookButane: true }));
textbookMethanol.slug = 'methanol-inversion';

const acidBaseOpening = conditions('同じエポキシドの開環｜酸性と塩基性', '条件', [
    acidMethanol, baseMethoxide
  ], {
    title: 'どちらの炭素に入るか',
    intro: '同じエポキシドで、Me と Et を持つ炭素と CH₂ を比べる。',
    columns: [
      ['酸性｜MeOH', '環の O を先にプロトン化。第三級側に部分正電荷が発達しやすく、この例では MeOH がその炭素を背面攻撃し、立体配置が反転する。'],
      ['塩基性｜MeO⁻', '立体障害の小さい CH₂ を背面攻撃。隣の Me と Et が付いた炭素は立体配置を保つ。']
    ],
    note: '酸性での位置選択は基質と求核剤にも依存する。模型では攻撃された側の C–O が切れ、そこへ求核剤が結合する。'
  });
acidBaseOpening.viewAngle = { yaw: -.01, pitch: -.50 };

const alkeneEpoxidation = conditions('過酸によるエポキシ化｜立体配置を比較', 'アルケン', [
    peracidEpoxidation(true), peracidEpoxidation(false)
  ], {
    title: 'エポキシ化で Me の相対配置が保たれる',
    intro: '二本の C–O が同じ面にできるため、アルケンでの Me の相対配置が三員環でも保たれる。',
    columns: [
      ['(Z)-2-ブテン', 'アルケン上で同じ側にある Me は、生成したエポキシドでもシス。'],
      ['(E)-2-ブテン', 'アルケン上で反対側にある Me は、生成したエポキシドでもトランス。']
    ],
    note: '模型はそれぞれ一方の面からの反応を示す。'
  });
alkeneEpoxidation.viewAngle = { yaw: .09, pitch: -.78 };

const grignardRingOpening = basicEpoxideOpening(true);
grignardRingOpening.viewAngle = { yaw: -.73, pitch: -.26 };

// Nitrogen loses one proton after opening. Solvent carries the proton
// between the two heteroatoms, so no direct 1,4 H shift is implied.
function amineOpening(methylamine) {
  const name=methylamine?'MeNH₂':'NH₃',group=methylamine?'NHMe':'NH₂';
  const m=reaction(name+'｜プロピレンオキシド',
    '中性のアミンも孤立電子対で三員環を開く。ここでは一回の付加を示す。プロトン交換は水を介した模式図。',
    {...epoxideSkeleton(false,'a',[methyl,'H']),
      n:atom(group,-3.26,-2.32,-.32,'ethyl'),h:atom('H',-4.17,-1.33,-.16,'proton'),
      w:hidden(atom('OH',-3.66,1.03,.11,'water')),p:hidden(atom('H',-2.4,1.79,.12,'proton'))},
    substitutedRingBonds+' n:h w:p',
    stage('N の孤立電子対','プロピレンオキシド ＋ '+name,'環の酸素はプロトン化されていない。窒素は立体障害の小さい CH₂ の背面から近づく。',{
      translate:[['n h',[1.11,.47,.16]]]}),
    stage('背面攻撃と開環','CH₃CH(O⁻)CH₂–N⁺H'+(methylamine?'₂Me':'₃'),'N が C–N 結合を作るのと同時に、C–O 結合が切れる。N に正、環由来の O に負の電荷が生じる。',{
      move:{...openingGeometry(false,false),n:[-1.61,-1.48,-.16],h:[-2.82,-.99,-.11]},
      labels:{n:group+'⁺',ox:'O⁻'},form:'a:n',break:'a:ox',flow:'n>a a:ox>ox'}),
    stage('溶媒が近づく','双性イオン ＋ H₂O','溶媒との水素結合を介してプロトンが移動できる。水を一分子で代表させて示す。',{
      show:['w','p'],move:{w:[-2.27,1.35,.27],p:[-.89,1.65,.25]}}),
    stage('β-アミノアルコール','CH₃CH(OH)CH₂'+group,'水が N 上の H を受け取り、O⁻ が水から別の H を受け取る。どちらの電荷も消える。',{
      move:{w:[-2.35,1.45,.27],p:[.43,1.97,.39],h:[-2.97,.42,.21]},
      labels:{n:group,ox:'O'},break:'n:h w:p',form:'ox:p w:h',flow:'ox>p w:p>w w>h n:h>n',motionMs:3000}));
  m.modelKey='橙の N が攻撃する。赤い O が OH となり、青い二つの H は溶媒を介して移る。';
  return m;
}

function hydrideOpening(borane) {
  const id=borane?'b':'a';
  const product=borane?'CH₃CH₂CH₂OH｜1-プロパノール':'CH₃CH(OH)CH₃｜2-プロパノール';
  const atoms={...epoxideSkeleton(false,id,[methyl,'H']),
    m:borane?atom('BH₂',2.19,2.87,.28,'base'):atom('AlH₃⁻',-4.67,-1.68,.09,'base'),
    h:borane?atom('H',3.31,2.03,.27,'hydride'):atom('H',-3.21,-2.05,-.12,'hydride'),
    w:hidden(atom('OH',borane?-4.26:4.26,2.69,.43,'water')),
    p:hidden(atom('H',borane?-2.94:2.94,2.41,.22,'proton'))};
  const steps=borane?[
    stage('環の O が B に配位','エポキシド ＋ BH₃ ⇄ O→BH₃ 錯体','B₂H₆ に由来する BH₃ はルイス酸。環の O の電子対を受け取る。ここでは反応する B–H を一本だけ開いて示す。',{
      move:{m:[1.03,2.23,.04],h:[2.27,1.53,.01]},form:'ox:m',labels:{ox:'O⁺',m:'BH₂⁻'},flow:'ox>m'}),
    stage('四中心の配置','O–B–H と置換側の炭素','参考書の例では B–H から H を受け取るのは Me をもつ炭素。O と B のつながりを保ちながら近づく。',{
      move:{m:[1.47,1.6,.12],h:[2.03,.35,-.09],b1:[.88,-1.07,1.35],b2:[.53,-1.12,-1.14]}}),
    stage('H の移動と開環','CH₃CH₂CH₂OBH₂','B–H の電子対で置換側に C–H ができ、その側の C–O が切れる。末端 CH₂ と O の結合は残る。',{
      move:{m:[-.24,2.45,.31],ox:[-1.13,1.25,.18],h:[2.08,.37,.03],b:[.81,-.18,.02],b1:[1.13,-1.33,1.22],b2:[1.23,-1.13,-1.14]},
      labels:{ox:'O',m:'BH₂'},form:'b:h',break:'m:h b:ox',flow:'m:h>b b:ox>ox',motionMs:2850})
  ]:[
    stage('Al–H を背面に向ける','エポキシド ＋ AlH₄⁻','Al–H の H が求核的に働く。置換の少ない末端 CH₂ の C–O 結合の反対側へ近づく。Li⁺ は省略した。',{
      move:{m:[-3.11,-2.9,-.31],h:[-2.02,-1.95,-.12]}}),
    stage('H の移動と開環','CH₃CH(O⁻)CH₃','Al–H の結合電子対が末端炭素と H の結合を作る。同時に、その炭素と環の O の結合が切れる。遊離の H⁻ は経由しない。',{
      move:{...openingGeometry(false,false),h:[-1.39,-1.43,-.18],m:[-3.17,-2.35,-.24]},
      labels:{ox:'O⁻',m:'AlH₃'},break:'h:m a:ox',form:'a:h',flow:'m:h>a a:ox>ox',motionMs:2850})
  ];
  const m=reaction(borane?'B₂H₆｜ボランの配位':'LiAlH₄｜末端への攻撃',
    'プロピレンオキシドに対する二つの経路を比較。'+(borane?'この例では配位に続いて置換側に H が移る。':'末端炭素に H が入り、Me がついた炭素の配置は保たれる。')+
    '一回の移動に注目し、金属やホウ素に複数のアルコキシ基が結合する過程は省く。',
    atoms,substitutedRingBonds+' m:h w:p',...steps,
    stage('加水分解の準備','開環体 ＋ H₂O',borane?'水がホウ素を含む開環体に近づく。':'後処理では金属との配位を省いて、アルコキシドと水を示す。',{
      show:['w','p'],hide:borane?[]:['m']}),
    stage('アルコールの生成',product,borane?'加水分解に伴う O–B の切断と O–H の生成をまとめて示す。赤い O が末端の OH になる。':'アルコキシドの O が水の H を受け取り、第二級アルコールとなる。',{
      move:borane?{p:[-1.99,2.01,.26],m:[-2.41,3.68,.15],w:[-4.07,3.47,.38]}:{p:[1.98,1.92,.36],w:[3.98,2.82,.43]},
      form:borane?'ox:p w:m':'ox:p',break:borane?'ox:m w:p':'w:p',labels:borane?{}:{ox:'O',w:'OH⁻'},
      flow:borane?'w>m ox:m>ox ox>p w:p>w':'ox>p w:p>w',motionMs:2800}));
  m.modelKey='紫は H が入る炭素。橙の H は試薬由来、青の H は水由来。赤い O が OH になる。';
  return withChapter7Reference(m);
}


const epoxideLessons = {
  acid: [
    { ...acidMethanol, name: 'MeOH｜2-メチル-1,2-エポキシブタン' },
    { ...acidicOxygenOpening({ water: true }), name: 'H₂O｜2-メチル-1,2-エポキシブタン' },
    halohydrinOpening(),
    textbookMethanol,
    acidicOxygenOpening({ propylene:true, water:true }),
    acidicOxygenOpening({ propylene:true }),
    acidicOxygenOpening({ propylene:true, phenol:true }),
    halohydrinOpening(true)
  ],
  base: [
    { ...baseMethoxide, name: 'MeO⁻｜2-メチル-1,2-エポキシブタン' },
    grignardRingOpening,
    basicEpoxideOpening(false, 'H', true),
    basicEpoxideOpening(false, methyl, true),
    basicEpoxideOpening(false, 'Ph', true),
    basicEpoxideOpening(true, ethyl, true),
    amineOpening(false), amineOpening(true)
  ],
  reduction: [hydrideOpening(false), hydrideOpening(true)],
  compare: [acidBaseOpening],
  formation: [stereoHalohydrinClosure, halohydrinClosure, alkeneEpoxidation]
};

epoxideLessons.acid.forEach((m,i)=>m.slug=['methanol','water','hbr','methanol-inversion','propylene-water','propylene-methanol','phenol','propylene-hbr'][i]);
epoxideLessons.base.forEach((m,i)=>m.slug=['methoxide','grignard','hydroxide','propylene-methoxide','phenoxide','propylene-grignard','ammonia','amine'][i]);
epoxideLessons.acid.filter(m=>m.slug.endsWith('hbr')).forEach(m=>m.viewAngle={yaw:-.16,pitch:.24});
epoxideLessons.reduction[0].slug='lialh4';
epoxideLessons.reduction[1].slug='borane';
halohydrinClosure.slug='halohydrin';
alkeneEpoxidation.slug='peracid';
alkeneEpoxidation.variants[0].substrate='z';
alkeneEpoxidation.variants[1].substrate='e';
acidBaseOpening.slug='comparison';
acidBaseOpening.variants[0].substrate='acid';
acidBaseOpening.variants[1].substrate='base';
