'use strict';

function atom(label, x, y, z = 0, ink) {
  return { label, position: [x, y, z], ink, opacity: 1 };
}

function hidden(value) {
  return { ...value, opacity: 0 };
}

function bondKey(a, b) {
  return [a, b].sort().join(':');
}

function bondOrder(spec) {
  const bonds = new Map();
  for (const token of spec.split(' ').filter(Boolean)) {
    const [a, b] = token.split(/[:=#]/);
    bonds.set(bondKey(a, b), token.includes('#') ? 3 : token.includes('=') ? 2 : 1);
  }
  return bonds;
}

function stage(title, equation, detail, changes = {}) {
  return { title, equation, detail, ...changes };
}

function reactionFrame(atoms, bonds) {
  const hydronium = new Map();
  for (const [id, atom] of Object.entries(atoms)) {
    // Some routes draw three H atoms. Others keep two in the water label
    // and draw only the moving H. Count only isolated, singly bonded ions.
    const required = atom.label === 'O⁺' ? 3 : atom.label === 'H₂O⁺' ? 1 : 0;
    if (!required) continue;
    const attached = [];
    for (const key of bonds.keys()) {
      const [a, b] = key.split(':');
      if (a === id) attached.push(b);
      else if (b === id) attached.push(a);
    }
    if (attached.length === required && attached.every(ligand =>
      atoms[ligand].label === 'H' && bonds.get(bondKey(id, ligand)) === 1)) {
      hydronium.set(id, attached);
    }
  }
  return { atoms, bonds, hydronium };
}

// Every stage starts with the exact frame produced by the previous stage.
function reaction(name, note, atoms, bonds, ...stages) {
  let frame = reactionFrame(atoms, bondOrder(bonds));
  const steps = stages.map(changes => {
    const start = frame;
    const atoms = { ...start.atoms };
    const bonds = new Map(start.bonds);

    for (const [id, position] of Object.entries(changes.move ?? {})) {
      atoms[id] = { ...atoms[id], position };
    }
    for (const [ids, offset] of changes.translate ?? []) {
      for (const id of ids.split(' ')) {
        const position = atoms[id].position.map((value, index) => value + offset[index]);
        atoms[id] = { ...atoms[id], position };
      }
    }
    for (const [id, label] of Object.entries(changes.labels ?? {})) {
      atoms[id] = { ...atoms[id], label };
    }
    for (const id of changes.show ?? []) atoms[id] = { ...atoms[id], opacity: 1 };
    for (const id of changes.hide ?? []) atoms[id] = { ...atoms[id], opacity: 0 };
    for (const key of bondOrder(changes.break ?? '').keys()) bonds.delete(key);
    for (const [key, order] of bondOrder(changes.form ?? '')) bonds.set(key, order);
    frame = reactionFrame(atoms, bonds);

    const arrows = (changes.flow ?? '').split(' ').filter(Boolean).map(arrow => arrow.split('>'));
    return { ...changes, start, end: frame, arrows };
  });
  return { name, note, steps };
}

function conditions(name, label, variants, comparison) {
  return { name, label, variants, comparison };
}

function withChapter7Reference(model) {
  return { ...model, chapter7Reference: true };
}

const methyl = 'Me';
const ethyl = 'Et';
const abbreviation = 'Me = CH₃、Et = CH₂CH₃。';
const alcoholBonds = 'c:l1 c:l2 c:l3 c:o o:oh';

function ligands(x) {
  return { l1: [x, 1.43, .03], l2: [x, -.72, 1.13], l3: [x, -.72, -1.13] };
}

function alcohol(groups) {
  const atoms = {
    c: atom('C', 0, 0), o: atom('O', 1.44, 0),
    oh: atom('H', 1.78, -.73, .44, 'hydrogen')
  };
  for (const [index, [id, position]] of Object.entries(ligands(-.48)).entries()) {
    atoms[id] = atom(groups[index], ...position);
  }
  return atoms;
}

const ethanol = [methyl, 'H', 'H'];
const butan2ol = [ethyl, 'H', methyl];
const tertButanol = [methyl, methyl, methyl];
const deuteratedButanol = ['n-Pr', 'H', 'D'];

const hydrogenBromide = {
  proton: atom('H', 2.66, .49, .14, 'proton'),
  x: atom('Br', 3.94, .81, .08)
};

function protonateWithHBr() {
  return stage('ヒドロキシ基のプロトン化', 'R–OH + HBr → R–OH₂⁺ + Br⁻',
    'O の孤立電子対が H に向かう。同時に H–Br 結合の電子対が Br に移り、水として離れやすい –OH₂⁺ ができる。', {
      move: { proton: [1.79, .73, -.47], x: [3.37, 1.63, .36] },
      labels: { o: 'O⁺', x: 'Br⁻' },
      break: 'proton:x', form: 'o:proton', flow: 'o>proton proton:x>x'
    });
}

function approachFromBehind(halide, addHalide = false) {
  return stage(halide + '⁻ が背面に近づく', 'C–O 結合の反対側へ',
    addHalide
      ? 'NaI を加える。I⁻ が C–O 結合の反対側に近づく。図では Na⁺ を省略している。'
      : '先ほど生じた ' + halide + '⁻ を追う。' + halide + '⁻ が C–O 結合の延長線上に回り込む。', {
      move: { x: [-3.1, 0, 0] },
      via: addHalide ? {} : { x: [[1.63, 2.47, .64], [-1.75, 2.18, .67]] },
      show: addHalide ? ['x'] : []
    });
}

function backsideSubstitution(halide, equation, detail, leavingAtoms, productLabels = {}) {
  return stage('背面攻撃で C–' + halide + ' ができる', equation, detail, {
    move: { ...ligands(.48), x: [-1.67, 0, 0] },
    translate: [[leavingAtoms, [1.2, .75, -.17]]],
    labels: { x: halide, ...productLabels },
    break: 'c:o', form: 'c:x', flow: 'x>c c:o>o', curveSides: [-1]
  });
}

function carbocation(equation, detail, leavingAtoms, offset, label = 'O') {
  return stage('脱離とカルボカチオンの生成', equation, detail, {
    move: ligands(0),
    translate: [[leavingAtoms, offset]],
    labels: { c: 'C⁺', o: label },
    break: 'c:o', flow: 'c:o>o'
  });
}

const alcoholHalogenation = [
  reaction('HBr｜エタノール（第一級・SN2）', 'エタノールでは C–Br 結合の形成と C–O 結合の切断が同時に進む。' + abbreviation,
    { ...alcohol(ethanol), ...hydrogenBromide }, alcoholBonds + ' proton:x',
    protonateWithHBr(),
    approachFromBehind('Br'),
    backsideSubstitution('Br', 'CH₃CH₂OH₂⁺ + Br⁻ → CH₃CH₂Br + H₂O',
      'Br⁻ の孤立電子対が炭素との結合を作る。C–O 結合の電子対は酸素に戻り、赤い酸素は水として離れる。これは SN2 の一段階である。',
      'o oh proton', { o: 'O' })),
  reaction('HBr｜tert-ブタノール（第三級・SN1）', '三級炭素では、水の脱離で三級カルボカチオンができてから Br⁻ が結合する。' + abbreviation,
    { ...alcohol(tertButanol), ...hydrogenBromide }, alcoholBonds + ' proton:x',
    protonateWithHBr(),
    carbocation('(CH₃)₃COH₂⁺ → (CH₃)₃C⁺ + H₂O',
      'C–O 結合の電子対が酸素に残る。水が離れると、C⁺ を囲む三つの Me が平面状に並ぶ。', 'o oh proton', [1.1, -1.1, .15]),
    stage('Br⁻ が平面の外から結合する', '(CH₃)₃C⁺ + Br⁻ → (CH₃)₃CBr',
      'Br⁻ の孤立電子対がカルボカチオンの空の軌道に入り、四面体形の炭素になる。', {
        move: { ...ligands(-.48), x: [1.65, 0, 0] },
        labels: { c: 'C', x: 'Br' }, form: 'c:x', flow: 'x>c'
      }))
];

const phosphorusTribromide = {
  p: atom('P', 2.9, .17, -.05),
  x: atom('Br', 3.85, 1.24, .48, 'trackedHalide'),
  br2: atom('Br', 3.21, -1.25, .55),
  br3: atom('Br', 4.17, .09, -.82)
};

function phosphorusRoute(name, groups, product, stereochemistry) {
  return reaction('PBr₃｜' + name, '青い Br を、P–Br の切断から C–Br の形成まで追う。' + abbreviation,
    { ...alcohol(groups), ...phosphorusTribromide }, alcoholBonds + ' p:x p:br2 p:br3',
    stage('酸素がリンを攻撃する', 'R–OH + PBr₃ → [R–O(H)–PBr₂]⁺ + Br⁻',
      '酸素の孤立電子対が P–O 結合を作る。P–Br の電子対は Br に移り、Br⁻ が生じる。酸素には H が残り、三本の結合を持つ O⁺ になる。', {
        move: { p: [2.68, .31, -.32], x: [3.76, 1.99, .74], br2: [3.1, -1.09, .24], br3: [3.97, .01, -1.13] },
        labels: { o: 'O⁺', x: 'Br⁻' },
        break: 'p:x', form: 'o:p', flow: 'o>p p:x>x'
      }),
    approachFromBehind('Br'),
    backsideSubstitution('Br', '[R–O(H)–PBr₂]⁺ + Br⁻ → ' + product + ' + HOPBr₂',
      'Br⁻ が炭素を背面攻撃し、C–O 結合の電子対は O に移る。もとの酸素とその H は HOPBr₂ に残る。' + stereochemistry,
      'o oh p br2 br3', { o: 'O' }));
}

alcoholHalogenation.push(
  withChapter7Reference(phosphorusRoute('エタノール（第一級）', ethanol, 'CH₃CH₂Br', 'この段階で C–Br 結合ができる。')),
  phosphorusRoute('2-ブタノール（第二級）', butan2ol, 'CH₃CH(Br)CH₂CH₃', 'H・Me・Et の向きが反転する。')
);

const thionylActivation = [
  stage('酸素が硫黄を攻撃する', 'R–OH + SOCl₂ → R–O(H)⁺–S(O⁻)Cl₂',
    'アルコールの O が孤立電子対を S に与える。S=O の π 電子対は試薬側の O に移り、O⁻ が生じる。', {
      move: { s: [2.72, .17, -.22], ox: [2.78, 1.51, .13], cl: [2.88, -.96, .84], x: [3.93, -.49, -1.13] },
      labels: { o: 'O⁺', ox: 'O⁻' }, form: 'o:s s:ox', flow: 'o>s s=ox>ox'
    }),
  stage('S=O が戻り Cl⁻ が離れる', 'R–O(H)⁺–S(O⁻)Cl₂ → [R–O(H)–S(=O)Cl]⁺ + Cl⁻',
    '試薬側の O⁻ の電子対が S=O を作り直す。S–Cl 結合の電子対は、離れる Cl に移る。', {
      move: { x: [3.52, -1.91, .93] }, via: { x: [[4.13, -1.44, .41]] },
      labels: { ox: 'O', x: 'Cl⁻' }, break: 's:x', form: 's=ox',
      flow: 'ox>s=ox s:x>x'
    })
];

function thionylChloride(withPyridine) {
  const atoms = {
    ...alcohol(butan2ol),
    s: atom('S', 2.99, .15, -.13), ox: atom('O', 3.15, 1.58, -.1, 'water'),
    cl: atom('Cl', 3.17, -.92, .88, withPyridine ? undefined : 'trackedHalide'),
    x: atom('Cl', 4.27, -.35, -1.01, withPyridine ? 'trackedHalide' : undefined)
  };
  const bonds = alcoholBonds + ' s=ox s:cl s:x';

  if (withPyridine) {
    return reaction('ピリジンあり｜SN2・反転',
      '青い Cl を追う。ピリジンが塩基として H を受け取り、Cl⁻ はクロロスルフィトが付いている炭素の背面を攻撃する。Py = ピリジン。' + abbreviation,
      { ...atoms, py: atom('Py', 1.8, -2.22, .28, 'base') }, bonds,
      ...thionylActivation,
      stage('ピリジンが H を受け取る', '[R–O(H)–S(=O)Cl]⁺ + Py → R–O–S(=O)Cl + PyH⁺',
        'ピリジンの N の孤立電子対が H を受け取る。O–H 結合の電子対が O に戻り、クロロスルフィトが生じる。反応中心の C–O 結合と H・Me・Et の配置はこの段階で保たれる。', {
          move: { oh: [1.9, -1.54, .41], py: [1.94, -2.51, .39] },
          labels: { o: 'O', py: 'Py⁺' },
          break: 'o:oh', form: 'py:oh', flow: 'py>oh o:oh>o'
        }),
      approachFromBehind('Cl'),
      backsideSubstitution('Cl', 'R–O–S(=O)Cl + Cl⁻ → R–Cl + ⁻O–S(=O)Cl',
        '青い Cl⁻ が C–O 結合の反対側から炭素に電子対を与える。同時に C–O の電子対が O に移る。H・Me・Et が作る形が傘のように裏返り、炭素の立体配置が反転する。',
        'o s ox cl', { o: 'O⁻' }),
      stage('脱離した基が分解する', '⁻O–S(=O)Cl → SO₂ + Cl⁻',
        '離れた基の O⁻ が S=O を作り、S–Cl の電子対が茶色の Cl に移る。青い Cl は生成したアルキル基に結合したまま残る。', {
          move: { cl: [4.5, -.16, .39] }, translate: [['o s ox', [.33, .76, -.22]]],
          labels: { o: 'O', cl: 'Cl⁻' },
          break: 's:cl', form: 's=o', flow: 'o>s=o s:cl>cl'
        }));
  }

  return reaction('ピリジンなし｜SNi・保持',
    'ピリジンを加えないときの代表例。クロロスルフィトから密接イオン対を経て、青い Cl が同じ側から結合する。' + abbreviation,
    atoms, bonds,
    ...thionylActivation,
    stage('クロロスルフィトの生成', '[R–O(H)–S(=O)Cl]⁺ + Cl⁻ → R–O–S(=O)Cl + HCl',
      'O 上の H が離れ、O–H 結合の電子対がアルコール由来の O に戻る。この段階では C–O 結合も炭素の立体配置も保たれる。', {
        move: { oh: [3.09, -2.23, .92], x: [4.12, -2.48, 1.19] },
        labels: { o: 'O', x: 'Cl' },
        break: 'o:oh', form: 'x:oh', flow: 'x>oh o:oh>o'
      }),
    stage('密接イオン対ができる', 'R–O–S(=O)Cl → [R⁺ ⋯ ⁻O–S(=O)Cl]',
      'C–O 結合の電子対が O に移る。二つのイオンは近くにとどまり、青い Cl は、脱離した O と同じ側に残る。', {
        move: ligands(0), translate: [['o s ox cl', [.55, .25, 0]]],
        labels: { c: 'C⁺', o: 'O⁻' }, break: 'c:o', flow: 'c:o>o'
      }),
    stage('Cl が同じ側から結合する', '[R⁺ ⋯ ⁻O–S(=O)Cl] → R–Cl + SO₂',
      'O⁻ の電子対が二本目の S=O を作る。同じ側から Cl が炭素に移り、SO₂ が離れる。この経路では H・Me・Et の配置が保持される。', {
        move: { ...ligands(-.48), cl: [1.63, 0, 0] },
        translate: [['o s ox', [1.08, .76, -.34]]],
        labels: { c: 'C', o: 'O' }, break: 's:cl', form: 'c:cl s=o',
        flow: 'o>s=o s:cl>c:cl'
      }));
}

alcoholHalogenation.push(conditions('SOCl₂｜塩化チオニル', 'ピリジンの有無',
  [withChapter7Reference(thionylChloride(false)), thionylChloride(true)], {
    title: '立体配置が保持・反転する理由',
    intro: '出発物質はどちらも同じ 2-ブタノール。まず酸素側で反応してクロロスルフィト R–O–S(=O)Cl ができる。この時点では C–O 結合が残るため、H・Me・Et の立体配置は保たれる。',
    columns: [
      ['ピリジンなし（代表例）｜SNi・保持',
        'C–O 結合が切れても、脱離した基は炭素の近くにとどまる。近くにいる Cl が元の酸素と同じ側から結合するため、手前・奥から見た H・Me・Et の並びは出発物質と同じになる。'],
      ['ピリジンあり｜SN2・反転',
        'ピリジンは H を受け取る塩基として働く。外部の Cl⁻ が C–O 結合の反対側から入り、C–Cl ができると同時に C–O が切れる。H・Me・Et の三つの基が作る傘が反対向きに開くため、配置が反転する。']
    ],
    note: '模型を回して、同じ視点で置換の前後を比べる。保持・反転は炭素に結合した基の空間的な並びを指す。この比較は代表的な経路で、実際の生成物の立体化学には基質と溶媒も関わる。'
  }
));

alcoholHalogenation.push(withChapter7Reference(reaction('ベンゼンスルホン酸エステル｜NaI',
  'H と D（重水素）を持つ炭素を追う。エステル化では配置を保持し、続く SN2 で反転する。Ph = C₆H₅、n-Pr = CH₂CH₂CH₃、Py = ピリジン。',
  {
    ...alcohol(deuteratedButanol), s: atom('S', 2.96, .06, 0),
    ox: atom('O', 3.18, 1.31, -.42), oy: atom('O', 3.14, -.67, -.94),
    ph: atom('Ph', 4.09, .56, .8), cl: atom('Cl', 4.25, -.83, .55),
    py: atom('Py', 1.85, -2.39, .64, 'base'), x: hidden(atom('I⁻', -4.06, .67, 0))
  },
  alcoholBonds + ' s=ox s=oy s:ph s:cl',
  stage('酸素がスルホニル基に結合する', 'R–OH + PhSO₂Cl → [R–O(H)–SO₂Ph]⁺ + Cl⁻',
    'O の孤立電子対が S に向かい、S–Cl の電子対は Cl に移る。この段階の C–O 結合はそのままで、H と D の向きも同じである。', {
      move: { s: [2.73, .16, 0], ox: [2.92, 1.43, -.45], oy: [3.09, -.63, -.94], ph: [3.98, .61, .8], cl: [4.31, -1.83, .56] },
      labels: { o: 'O⁺', cl: 'Cl⁻' }, break: 's:cl', form: 'o:s', flow: 'o>s s:cl>cl'
    }),
  stage('ピリジンが H を受け取る', '[R–O(H)–SO₂Ph]⁺ + Py → R–O–SO₂Ph + PyH⁺',
    'ピリジンの N の孤立電子対が H を受け取る。O–H の電子対は O に戻り、炭素の立体配置を保持したスルホン酸エステルができる。', {
      move: { oh: [1.91, -1.79, .65], py: [1.95, -2.72, .64] },
      labels: { o: 'O', py: 'Py⁺' }, break: 'o:oh', form: 'py:oh', flow: 'py>oh o:oh>o'
    }),
  approachFromBehind('I', true),
  backsideSubstitution('I', 'R–O–SO₂Ph + I⁻ → R–I + ⁻O–SO₂Ph',
    'I⁻ が炭素を背面攻撃する。この段階で C–O 結合が切れ、H・D・n-Pr の向きが反転する。',
    'o s ox oy ph', { o: 'O⁻' })
)));

const grignard = [
  reaction('エチルマグネシウムブロミド＋アセトアルデヒド',
    '付加の後に酸性処理する。橙色の Et がアセトアルデヒドにつながり、炭素数は 2 + 2 = 4 になる。模型では生成物の一方の立体配置を示す。' + abbreviation,
    {
      et: atom(ethyl, -1.87, -.76, 1.95, 'ethyl'), mg: atom('Mg', -3.34, 1.10, 1.92),
      br: atom('Br', -3.46, -.26, 1.69),
      c: hidden(atom('Cδ⁺', .36, .12)), o: hidden(atom('Oδ⁻', .01, 1.42)),
      me: hidden(atom(methyl, 1.78, -.23)), ha: hidden(atom('H', -.50, -.82)),
      water: hidden(atom('O⁺', 2.78, 2.45, .54, 'water')),
      proton: hidden(atom('H', 1.88, 2.14, .62, 'proton')),
      wh1: hidden(atom('H', 3.47, 1.89, .76)), wh2: hidden(atom('H', 2.85, 3.32, .75))
    },
    'et:br c=o c:me c:ha water:proton water:wh1 water:wh2',
    stage('グリニャール試薬の生成', 'CH₃CH₂Br + Mg → CH₃CH₂MgBr',
      'エチル基を追う。無水条件下で C–Br の間に Mg が入り、C–Mg 結合では炭素側が電子に富む。この図は試薬生成の前後を比較している。', {
        move: { mg: [-3.28, -.55, 1.75], br: [-4.39, -1.06, 1.59] },
        break: 'et:br', form: 'et:mg mg:br', summary: true
      }),
    stage('カルボニルに近づく', 'CH₃CHO の Cδ⁺=Oδ⁻',
      'アセトアルデヒドの C=O は分極している。橙色の Et が C=O の近くから、カルボニル平面に対して斜めに Cδ⁺ へ近づく。', {
        show: ['c', 'o', 'me', 'ha'],
        translate: [['et mg br', [1.22, .08, .20]]]
      }),
    stage('C–C 結合の形成', 'CH₃CHO + EtMgBr → CH₃CH(O⁻)Et + MgBr⁺',
      'C–Mg 結合の電子対がエチル基とカルボニル炭素をつなぐ。同時に C=O の π 電子対は O に移る。炭素の配置は平面形から四面体形に変わる。', {
        move: {
          o: [.02, 1.46, -.37], me: [1.76, -.24, -.48], ha: [-.43, -.65, -.43],
          et: [.28, -.20, 1.48]
        },
        translate: [['mg br', [-.67, -.28, -.55]]],
        labels: { c: 'C', o: 'O⁻', mg: 'Mg⁺' },
        break: 'et:mg', form: 'c:o c:et', flow: 'et:mg>c c=o>o'
      }),
    stage('酸性処理で H₃O⁺ を加える', 'CH₃CH(O⁻)Et + H₃O⁺ → CH₃CH(OH)Et + H₂O',
      '付加が終わってから H₃O⁺ を加える。アルコキシドの O の孤立電子対が青い H を受け取り、2-ブタノールができる。', {
        show: ['water', 'proton', 'wh1', 'wh2'],
        translate: [['water proton wh1 wh2', [-.62, -.28, .04]]]
      }),
    stage('O–H ができる', '2-ブタノール ＋ 水',
      'アルコキシドの O は H と結合する。もとの水側の O–H 結合の電子対は水の O に戻る。新しい C–C 結合はそのまま残る。', {
        move: { proton: [.78, 1.97, -.04] }, labels: { o: 'O', water: 'O' },
        translate: [['water wh1 wh2', [.48, .27, .14]]],
        break: 'water:proton', form: 'o:proton',
        flow: 'o>proton water:proton>water'
      }))
];

function hydronium(x, y, z) {
  return {
    solvent: atom('O⁺', x, y, z, 'water'),
    proton: atom('H', x - .89, y - .37, z + .24, 'proton'),
    wh1: atom('H', x + .44, y + .61, z + .57),
    wh2: atom('H', x + .48, y + .28, z - .76)
  };
}

const solventBonds = ' solvent:proton solvent:wh1 solvent:wh2';

function acidProtonation(oxygen, position) {
  return stage('酸素のプロトン化', 'R–OH + H₃O⁺ ⇌ R–OH₂⁺ + H₂O',
    'アルコールの O が青い H を受け取る。酸触媒で –OH が –OH₂⁺ になり、水として離れやすくなる。', {
      move: { proton: position }, labels: { [oxygen]: 'O⁺', solvent: 'O' },
      break: 'solvent:proton', form: oxygen + ':proton', flow: oxygen + '>proton solvent:proton>solvent'
    });
}

// Stable addresses independent of the translated names in the pickers.
function identifyReaction(route, slug, substrates = []) {
  route.slug = slug;
  substrates.forEach((key,i) => { route.variants[i].substrate = key; });
}
const [hbrPrimary, hbrTertiary, pbrPrimary, pbrSecondary, thionyl, sulfonate] = alcoholHalogenation;
identifyReaction(hbrPrimary, 'hbr-ethanol');
identifyReaction(hbrTertiary, 'hbr-tert-butanol');
identifyReaction(pbrPrimary, 'pbr3-ethanol');
identifyReaction(pbrSecondary, 'pbr3-2-butanol');
identifyReaction(thionyl, 'socl2', ['without-pyridine', 'with-pyridine']);
identifyReaction(sulfonate, 'sulfonate');

const chapters = { grignard, halogenation: alcoholHalogenation };
