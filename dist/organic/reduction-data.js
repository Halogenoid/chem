'use strict';

const reductionNote = '橙の H は B–H または Al–H 結合から来て炭素に結合する。青の H はプロトン化で酸素に結合する。対イオンと B・Al への配位は省略し、結合電子対の移動を示す。';

const aluminumApproach = [1.15, -.62, -.15];
const aluminumRecoil = [-.22, .42, -.10];
const aluminumDeparture = [-.62, 1.26, -.27];
const workupAtoms = ['solvent', 'proton', 'wh1', 'wh2'];
const workupApproach = [-.97, -.41, -.30];
const waterDeparture = [.55, .25, .20];

function hydrideDonor(metal, prefix, metalPosition) {
  const [x, y, z] = metalPosition;
  const center = prefix + 'metal', hydrogen = prefix + 'h';
  const atoms = {
    [center]: atom(metal + '⁻', x, y, z, 'base'),
    [hydrogen]: atom('H', x + .98, y + .14, z + .21, 'hydride'),
    [prefix + 'h1']: atom('H', x - .33, y + .79, z - .40),
    [prefix + 'h2']: atom('H', x - .39, y - .76, z - .45),
    [prefix + 'h3']: atom('H', x - .37, y - .04, z + .92)
  };
  const ids = Object.keys(atoms);
  const fragment = ids.filter(id => id !== hydrogen);
  const bonds = ids.filter(id => id !== center).map(id => center + ':' + id).join(' ');
  return { atoms, ids, fragment, center, hydrogen, bonds };
}

function firstAluminumApproach(donor, formula) {
  return stage('Al–H がカルボニル炭素に近づく', formula + ' + AlH₄⁻',
    '橙の H は Al に結合している。次の段階で、この Al–H 結合の電子対がカルボニル炭素に向かう。', {
      translate: [[donor.ids.join(' '), aluminumApproach]]
    });
}

function hydrideAddition(metal, donor, title, equation, otherLigand, detail, translate = []) {
  return stage(title, equation, detail, {
    move: { [donor.hydrogen]: [.08, -.09, 1.34], o: [1.31, .1, -.5], me: [-.76, 1.22, -.43], [otherLigand]: [-.81, -1.18, -.43] },
    translate: metal === 'Al' ? [[donor.fragment.join(' '), aluminumRecoil], ...translate] : translate,
    labels: { c: 'C', o: 'O⁻', [donor.center]: metal },
    break: donor.center + ':' + donor.hydrogen,
    form: 'c:o c:' + donor.hydrogen, flow: donor.center + ':' + donor.hydrogen + '>c c=o>o'
  });
}

function hiddenSolvent(x, y, z) {
  return Object.fromEntries(Object.entries(hydronium(x, y, z)).map(([id, value]) => [id, hidden(value)]));
}

// Follow the one Al–H bond that supplies H. Contacts in the four-centre
// geometry are guides, so the transition state is never a stable frame.
function lithiumReduction(name, formula, primary) {
  const model = reaction(name,
    '教科書の模式図に沿って、Li⁺ への配位と四中心の配置を示す。橙は Al から C に移る H、青は水から O に移る H。AlH₃ は残りの H 三つをまとめた表記。' + abbreviation,
    { c:atom('C',0,0), o:atom('O',0,1.96), me:atom(methyl,-1.78,-.81),
      side:atom(primary?'H':ethyl,1.11,-1.57), li:atom('Li⁺',-3.43,3.64,.31,'base'),
      al:atom('AlH₃⁻',4.72,2.34,.73,'base'), h:atom('H',4.26,.53,1.15,'hydride'),
      w:hidden(atom('OH',2.61,5.02,.37,'water')), p:hidden(atom('H',1.11,4.47,.41,'proton')) },
    'c=o c:me c:side al:h w:p',
    stage('カルボニル酸素が Li⁺ に配位',formula+' ＋ Li⁺[AlH₄]⁻',
      '酸素の孤立電子対が Li⁺ に向く。青緑の点線は配位を示す。C=O が分極して炭素が攻撃を受けやすくなる。',{
        flow:'o>li', move:{li:[-1.68,3,.23],al:[3.59,2.25,.93],h:[3.19,.5,1.37]}}),
    stage('Al–H を C=O に近づける','O・C・H・Al の四中心',
      '移る H を C 側に、Al を O 側に向ける。薄い補助線をたどると、四つの原子の並びが見える。',{
        move:{al:[2.28,2.03,1.17],h:[2.04,.14,1.53]}}),
    stage('四員環状の遷移状態を通る','Al–H → C–H　　C=O → C–O–Al',
      'Al–H の電子対が C–H を作り、C=O の π 電子対が O–Al 結合を作る。四中心の配置は結合が入れ替わる途中に現れる。',{
        flow:'al:h>c c=o>o:al',break:'al:h',form:'c:h c:o o:al',
        move:{h:[1.46,.11,1.15],o:[-.19,1.89,-.36],me:[-1.72,-.79,-.53],side:[.93,-1.5,-.82],al:[1.87,2.4,.48]},
        via:{h:[[1.89,.17,1.36]],al:[[2.02,2.21,.88]]},motionMs:3900}),
    stage('後処理で水が加わる','Li⁺[RO–AlH₃]⁻ ＋ H₂O',
      '一回の移動でできたアルコキシアルミナートを例に、O–Al 部分の加水分解を追う。Li⁺ の溶媒和は省略している。',{
        show:['w','p'],move:{li:[-2.65,3.69,.39]}}),
    stage('O–Al が切れてアルコールになる',primary?'CH₃CH₂OH　エタノール':'CH₃CH(OH)CH₂CH₃　2-ブタノール',
      '水が Al と結合し、アルコキシ基が H を受け取る。生成物の酸素はもとの C=O に由来する。アルミニウム側のその後の加水分解は省略した。',{
        break:'o:al w:p',form:'o:p al:w',flow:'w>al o:al>p w:p>w',
        move:{p:[.57,3.23,-.26],al:[3.67,2.12,.53],w:[3.85,4.06,.28]},motionMs:3450}));
  model.substrate = primary ? 'aldehyde' : 'ketone';
  model.viewAngle = {yaw:-.17,pitch:-.085};
  model.drawGuide = (ctx,pts,step,progress)=>{
    const index=model.steps.indexOf(step);
    const guide=(a,b,opacity,color)=>{
      if(opacity<=0) return;
      const first=pts.get(a),second=pts.get(b);
      ctx.save();
      ctx.setLineDash([3,4]);
      ctx.strokeStyle=color;
      ctx.lineWidth=1.7;
      ctx.globalAlpha=opacity;
      ctx.beginPath();ctx.moveTo(first.x,first.y);ctx.lineTo(second.x,second.y);ctx.stroke();
      ctx.restore();
    };
    guide('o','li',index===0?progress:index<3?1:index===3?1-progress:0,'#28736e');
    const amount=index===1?progress:index===2?Math.max(0,1-progress*2):0;
    guide('c','h',amount,'#946034');
    guide('al','o',amount,'#946034');
  };
  return model;
}

function carbonylReduction(metal, primary) {
  const name = primary
    ? 'アルデヒド｜アセトアルデヒド（第一級アルコールを生成）'
    : 'ケトン｜2-ブタノン（第二級アルコールを生成）';
  const formula = primary ? 'CH₃CHO' : 'CH₃COCH₂CH₃';
  if (metal === 'Al') return lithiumReduction(name, formula, primary);
  const donor = hydrideDonor('B', 'd', [-2.1, .04, 2.02]);
  const model = reaction(name, reductionNote + abbreviation,
    {
      c: atom('Cδ⁺', 0, 0), o: atom('Oδ⁻', 1.34, 0), me: atom(methyl, -.77, 1.22, 0),
      side: atom(primary ? 'H' : ethyl, -.77, -1.22, 0),
      ...donor.atoms, ...hiddenSolvent(3.45, .68, .67)
    },
    'c=o c:me c:side ' + donor.bonds + solventBonds,
    hydrideAddition(metal, donor, 'ヒドリドがカルボニル炭素に移る', formula + ' + BH₄⁻ → アルコキシド',
      'side', metal + '–H 結合の電子対がカルボニル炭素に向かい、新しい C–H 結合ができる。同時に C=O の π 電子対が O に移る。炭素のまわりは平面形から四面体形になる。'),
    stage('酸素がプロトンを受け取る準備',
      'アルコキシド → ' + (primary?'エタノール':'2-ブタノール'),
      'アルコキシドの O は溶媒のアルコールや後処理の水から H を受け取る。模型では水系のプロトン源を H₃O⁺ で表す。', {
        show: workupAtoms, hide: donor.fragment, unfoldIon: 'solvent'
      }),
    stage('O–H ができてアルコールになる',
      (primary ? 'CH₃CH₂O⁻ + H₃O⁺ → CH₃CH₂OH + H₂O' : 'CH₃CH(O⁻)CH₂CH₃ + H₃O⁺ → CH₃CH(OH)CH₂CH₃ + H₂O'),
      'O⁻ の孤立電子対が青の H と結合する。水側の O–H 結合の電子対は水の O に残る。橙の H は、最初にできた C–H 結合に残る。', {
        expandedIon: 'solvent', move: { proton: [1.91, .68, .05] }, labels: { o: 'O', solvent: 'O' },
        break: 'solvent:proton', form: 'o:proton', flow: 'o>proton solvent:proton>solvent'
      }));
  model.substrate = primary ? 'aldehyde' : 'ketone';
  return model;
}

const firstAluminum = hydrideDonor('Al', 'first', [-3.42, .72, 2.28]);
const secondAluminum = hydrideDonor('Al', 'second', [-3.08, .14, 3.14]);
const methoxyAcid = {
  methWater: hidden(atom('O⁺', -4.20, -.72, 1.32, 'water')),
  methProton: hidden(atom('H', -3.29, -.84, 1.37, 'proton')),
  methH1: hidden(atom('H', -4.62, .09, 1.62)),
  methH2: hidden(atom('H', -4.67, -1.36, 1.02))
};

const esterReduction = reaction('エステル｜酢酸メチル（第一級アルコールを生成）',
  reductionNote + ' エステルの C=O 側はエタノールになる。青緑色のメトキシ基は、後処理でメタノールになる。' + abbreviation,
  {
    c: atom('Cδ⁺', 0, 0), o: atom('O', 1.30, 0),
    me: atom(methyl, -.76, 1.21), methO: atom('O', -.80, -1.21, 0, 'water'),
    meth: atom(methyl, -1.94, -1.53, .13),
    ...firstAluminum.atoms,
    ...Object.fromEntries(Object.entries(secondAluminum.atoms).map(([id, value]) => [id, hidden(value)])),
    ...hiddenSolvent(4, .83, .90), ...methoxyAcid
  },
  'c=o c:me c:methO methO:meth ' + firstAluminum.bonds + ' ' + secondAluminum.bonds
    + solventBonds + ' methWater:methProton methWater:methH1 methWater:methH2',
  firstAluminumApproach(firstAluminum, 'CH₃C(=O)OCH₃'),
  hydrideAddition('Al', firstAluminum, '一つ目のヒドリドが付加する', 'CH₃C(=O)OCH₃ → CH₃CH(O⁻)OCH₃',
    'methO', 'Al–H の電子対が炭素と結合し、π 電子対は O に移る。赤い O⁻ と青緑色のメトキシ基が結合した四面体中間体になる。',
    [['meth', [-.01, .03, -.43]]]),
  stage('中間体が崩れてアルデヒドになる', 'CH₃CH(O⁻)OCH₃ → CH₃CHO + CH₃O⁻',
    '赤い O⁻ の孤立電子対が C=O を作り直す。同時に C–OCH₃ の電子対が青緑色の O に移る。メトキシ基が離れ、最初の橙の H を持つアセトアルデヒドができる。', {
      move: { o: [1.32, 0, 0], me: [-.74, 1.22, 0], firsth: [-.71, -1.19, 0] },
      translate: [['methO meth', [-1.67, -.59, -.09]], [firstAluminum.fragment.join(' '), aluminumDeparture]],
      hide: firstAluminum.fragment,
      labels: { o: 'O', methO: 'O⁻' }, break: 'c:methO', form: 'c=o', flow: 'o>c=o c:methO>methO'
    }),
  stage('次の Al–H が近づく', 'アセトアルデヒド → アルコキシド',
    '生成したアセトアルデヒドのカルボニル炭素に、次の Al–H 結合が近づく。次に移る H を橙色で示す。', {
      show: secondAluminum.ids,
      translate: [[secondAluminum.ids.join(' '), [.98, -.06, -.99]]]
    }),
  hydrideAddition('Al', secondAluminum, '二つ目のヒドリドが付加する', 'CH₃CHO → CH₃CH₂O⁻',
    'firsth', '次の Al–H の電子対が再び炭素に向かう。π 電子対が赤い O へ移り、同じ炭素の上に二つの橙の H が残る。'),
  stage('後処理で二つの O をプロトン化する', 'CH₃CH₂O⁻ と CH₃O⁻ の後処理',
    'ヒドリド移動のあとで、二つのアルコキシドそれぞれに青い H を与える水系後処理を示す。', {
      hide: secondAluminum.fragment,
      show: [...workupAtoms, ...Object.keys(methoxyAcid)],
      translate: [
        [secondAluminum.fragment.join(' '), aluminumDeparture], [workupAtoms.join(' '), workupApproach],
        [Object.keys(methoxyAcid).join(' '), [.34, -.02, -.68]]
      ]
    }),
  stage('エタノールとメタノールができる',
    'CH₃CH₂O⁻ + CH₃O⁻ + 2 H₃O⁺ → CH₃CH₂OH + CH₃OH + 2 H₂O',
    '赤い O と青緑色の O がそれぞれ青い H を受け取る。エステルの二つの酸素が最終的にどちらのアルコールへ入るかを追う。', {
      move: { proton: [1.96, .62, .06], methProton: [-2.92, -.92, -.34] },
      translate: [['solvent wh1 wh2', waterDeparture], ['methWater methH1 methH2', [-.40, .44, .20]]],
      labels: { o: 'O', methO: 'O', solvent: 'O', methWater: 'O' },
      break: 'solvent:proton methWater:methProton', form: 'o:proton methO:methProton',
      flow: 'o>proton solvent:proton>solvent methO>methProton methWater:methProton>methWater'
    }));

const reductionComparison = {
  title: 'NaBH₄ と LiAlH₄ の使い分け',
  intro: 'どちらも C=O の炭素にヒドリドを渡す。アルデヒドは第一級アルコールに、ケトンは第二級アルコールになる。',
  columns: [
    ['NaBH₄｜水素化ホウ素ナトリウム',
      '典型的にはアルデヒドやケトンを還元する。同じ 2-ブタノンを選ぶと、B–H の H が C に入り、元の C=O の O が OH になるのを追える。'],
    ['LiAlH₄｜水素化アルミニウムリチウム',
      'アルデヒド・ケトンに加えて、エステルやカルボン酸も還元できる。酢酸メチルの例では、中間体の C–O が切れてアルデヒドを経由し、さらにもう一度ヒドリドが付加する。']
  ],
  note: '酸素のプロトン化に由来する O–H と、ヒドリド付加に由来する C–H を色で区別している。'
};

esterReduction.substrate = 'ester';
chapters.reduction = [
  conditions('NaBH₄｜水素化ホウ素ナトリウム', '基質',
    [carbonylReduction('B', false), carbonylReduction('B', true)], reductionComparison),
  {
    ...conditions('LiAlH₄｜水素化アルミニウムリチウム', '基質',
      [carbonylReduction('Al', false), carbonylReduction('Al', true), esterReduction], reductionComparison),
    variantCamera: true,
    // Keep the departing Al fragment clear of the incoming workup species on narrow screens.
    viewAngle: { yaw: -.54, pitch: -.29 }
  }
];

chapters.reduction[0].slug='nabh4';
chapters.reduction[1].slug='lialh4';
