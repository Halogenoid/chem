'use strict';

chapters.addition = (() => {
  // a is the left carbon, b the right. The alkene starts in the xy plane.
  // The sign of z selects the face from which a new group approaches.
  const carbon = { a: atom('C', -.9, 0), b: atom('C', .9, 0) };
  const hydrogen = (x, y, z = 0) => atom('H', x, y, z, 'proton');
  const halogen = (x, y, z = 0) => atom('Br', x, y, z, 'ethyl');
  const oxygen = (label, x, y, z = 0) => atom(label, x, y, z, 'water');
  const alkeneBonds = 'a=b a:l a:m b:r b:n';
  const alkyneBonds = 'a#b a:l b:r';
  function alkene(leftLower = 'H', rightUpper = 'H') {
    return {
      ...carbon, l: atom('Me', -1.82, 1.58), m: atom(leftLower, -1.82, -1.58),
      r: atom(rightUpper, 1.82, 1.58), n: atom('H', 1.82, -1.58)
    };
  }
  function alkyne(left = 'Me', right = 'H') {
    return { ...carbon, l: atom(left, -2.8, 0), r: atom(right, 2.8, 0) };
  }
  function leftFace(face) {
    return { l: [-1.52, 1.46, -.84*face], m: [-1.52, -1.46, -.84*face] };
  }
  function rightFace(face) {
    return { r: [1.52, 1.46, -.84*face], n: [1.52, -1.46, -.84*face] };
  }
  const bromineKey = 'Me = CH₃。青は移動する H、橙は Br。';
  const frontH = [1.43, 0, 1.45];
  const frontBr = [1.56, 0, 1.93];
  const backBr = [-1.56, 0, -1.93];
  const backO = [-1.52, 0, -1.65];
  const boundH = [-2.63, -.48, -1.92];
  const retainedH = [-1.93, 1.09, -2.17];

  function ionicHBr() {
    const model = reaction('HBr の求電子付加',
      'H が末端の CH₂ に結合すると、隣に第二級カルボカチオンが生じる。逆向きでは第一級になるため、通常は第二級を経る経路が優先する（マルコフニコフ則）。',
      { ...alkene(), h: hydrogen(.62, 1.92, 1.88), x: halogen(-1.11, 2.4, 2.12) },
      alkeneBonds + ' h:x',
      stage('π 結合が H を受け取る', 'CH₃CH=CH₂ ＋ HBr → CH₃CH⁺CH₃ ＋ Br⁻',
        'π 電子対が末端炭素と H の結合を作る。H–Br の電子対は Br に移り、中央の炭素に正電荷が残る。', {
          move: { ...rightFace(1), h: frontH, x: [-3.44, 1.15, .15] },
          form: 'a:b b:h', break: 'h:x', labels: { a: 'C⁺', x: 'Br⁻' }, flow: 'a=b>h h:x>x'
        }),
      stage('Br⁻ が中央の炭素を攻撃', 'CH₃CH⁺CH₃ ＋ Br⁻ → CH₃CHBrCH₃',
        '平面状の C⁺ に Br⁻ が電子対を与える。二つのメチル基は等価で、どちらの面から攻撃しても同じ生成物になる。', {
          move: { ...leftFace(-1), x: backBr }, via: { x: [[-3.1, -.25, -1.75]] },
          form: 'a:x', labels: { a: 'C', x: 'Br' }, flow: 'x>a'
        })
    );
    model.modelKey = bromineKey;
    return model;
  }

  function alcoholProtonLoss(product) {
    return stage('水がプロトンを受け取る', 'R–OH₂⁺ ＋ H₂O → ' + product + ' ＋ H₃O⁺',
      '別の水分子が青い H を受け取る。O–H の電子対はアルコール側に残り、溶媒側に H₃O⁺ ができる。', {
        move: { p: [-3.32, -1.63, -2.1], w: [-3.6, -2.74, -2.12] },
        break: 'o:p', form: 'w:p', labels: { o: 'O', w: 'H₂O⁺' },
        flow: 'w>p o:p>o'
      });
  }

  function hydration(tertiary) {
    const product = tertiary ? '(CH₃)₃COH' : 'CH₃CH(OH)CH₃';
    const cation = tertiary ? '(CH₃)₃C⁺' : 'CH₃CH⁺CH₃';
    const substrate = tertiary ? '(CH₃)₂C=CH₂' : 'CH₃CH=CH₂';
    const model = reaction(tertiary ? '2-メチルプロペン' : 'プロペン',
      '水が多い条件では水和が進む。逆に、酸性条件で加熱し水を除くとアルコールの脱水が進む。' +
      (tertiary ? 'ここで生じる第三級カルボカチオンは、tert-ブタノールの E1 脱水でも現れる。' : 'プロペンでは中央の炭素に OH がつき、第二級アルコールになる。'),
      { ...alkene(tertiary ? 'Me' : 'H'), h: hydrogen(.66, 2.45, 1.8),
        w: oxygen('H₂O⁺', -.52, 3.05, 1.9), o: oxygen('O', -3.42, .91, -1.7),
        keep: atom('H', -2.88, 1.96, -1.93), p: hydrogen(-4.27, .07, -1.87) },
      alkeneBonds + ' w:h o:p o:keep',
      stage('酸と水の役割', substrate + ' ＋ H₃O⁺',
        '二重結合に近づく H₃O⁺ のうち、移動する H を分けて示す。もう一つの水分子は次に求核剤として働く。', {
          move: { h: [.5, .85, 2.19], w: [-.76, 1.58, 2.47] }, unfoldIon: 'w', motionMs: 1400
        }),
      stage('末端炭素に H が付加', substrate + ' ＋ H₃O⁺ → ' + cation + ' ＋ H₂O',
        'π 電子対が H と新しい結合を作り、置換基の多い側に' + (tertiary ? '第三級' : '第二級') + 'カルボカチオンが生じる。', {
          expandedIon: 'w', move: { ...rightFace(1), h: frontH, w: [-3.56, 2.63, .9] },
          form: 'a:b b:h', break: 'w:h', flow: 'a=b>h w:h>w', labels: { w: 'H₂O', a: 'C⁺' }
        }),
      stage('水がカルボカチオンを攻撃', cation + ' ＋ H₂O → R–OH₂⁺',
        '水の O が空の p 軌道に電子対を与える。O は炭素と二つの H に結合して正電荷を持つ。', {
          move: { ...leftFace(-1), o: backO, keep: retainedH, p: boundH, w: [-3.85, -1.55, -1.75] },
          via: { w: [[-4.45, .64, -.55]] }, form: 'a:o', labels: { a: 'C', o: 'O⁺' }, flow: 'o>a'
        }),
      alcoholProtonLoss(product)
    );
    model.modelKey = 'Me = CH₃。水色は水由来の酸素、青は移動する H。';
    if (tertiary) {
      model.equation = '2-メチルプロペン ＋ H₂O → tert-ブタノール';
      model.related = [
        ['逆反応：tert-ブタノールの脱水', '../alcohol/dehydration/?reaction=alkene&example=tert-butanol'],
        ['E1 による 2-メチルプロペンの生成', '../substitution-elimination/e1/']
      ];
    }
    model.substrate = tertiary ? 'isobutene' : 'propene';
    return model;
  }

  function bromination(inWater) {
    const atoms = { ...alkene(), x: halogen(0, .87, 3.18), y: halogen(-1.98, 1.26, 3.65) };
    if (inWater) Object.assign(atoms, {
      o: oxygen('O', -3.14, .17, -2.7), keep: atom('H',-2.67,1.28,-2.92), p: hydrogen(-4.27, -.07, -2.65),
      w: oxygen('H₂O', -3.76, -1.71, -1.74)
    });
    const steps = [
      stage('架橋したブロモニウムイオン', 'CH₃CH=CH₂ ＋ Br₂ → ブロモニウムイオン ＋ Br⁻',
        'π 電子が Br₂ を分極させる。一方の Br が二つの炭素を橋渡しし、もう一方が Br⁻ として離れる。', {
          move: { ...leftFace(1), ...rightFace(1), x: [0, 0, 1.64], y: [-3.52, 2.3, .32] },
          form: 'a:b a:x b:x', break: 'x:y', labels: { x: 'Br⁺', y: 'Br⁻' },
          flow: 'a=b>x x:y>y x>a'
        })
    ];
    if (inWater) {
      steps.push(stage('水が反対側から開環', 'ブロモニウムイオン ＋ H₂O → CH₃CH(OH₂⁺)CH₂Br',
        'より置換された中央の炭素に正電荷が偏る。水は架橋 Br の反対側からその炭素を攻撃し、C–Br 結合の一つが切れる。', {
          move: { ...leftFace(-1), x: frontBr, o: backO, keep: retainedH, p: boundH },
          form: 'a:o', break: 'a:x', labels: { o: 'O⁺', x: 'Br' }, flow: 'o>a a:x>x'
        }), alcoholProtonLoss('CH₃CH(OH)CH₂Br'));
    } else {
      steps.push(stage('Br⁻ が背面から開環', 'ブロモニウムイオン ＋ Br⁻ → CH₃CHBrCH₂Br',
        'Br⁻ が架橋 Br と反対の面から攻撃する。攻撃を受けた炭素と架橋 Br の結合が切れ、二つの Br が異なる面から入る。', {
          move: { ...leftFace(-1), x: frontBr, y: backBr }, via: { y: [[-3.14, .17, -2.38]] },
          break: 'a:x', form: 'a:y', labels: { x: 'Br', y: 'Br' }, flow: 'y>a a:x>x'
        }));
    }
    const model = reaction(inWater ? 'Br₂ と水' : 'Br₂ の付加',
      '模型は二つの面のうち一方から始めた例。反対の面から始まる経路では鏡像体が生じ、アキラルな条件ではラセミ体になる。' +
      (inWater ? '生成したハロヒドリンは塩基を使うとエポキシドに変換できる。' : '不活性な溶媒中の例。水中では水が開環に加わり、ハロヒドリンが生じやすい。'),
      atoms, alkeneBonds + ' x:y' + (inWater ? ' o:p o:keep' : ''), ...steps);
    model.modelKey = inWater ? 'Me = CH₃。Br と OH が二重結合の反対の面から入る（anti 付加）。' : 'Me = CH₃。橙の Br が三員環を作り、反対の面から Br⁻ が近づく。';
    return model;
  }

  function radicalHBr(triple) {
    const initial = triple ? alkyne('Bu') : alkene();
    const alkyl = triple ? 'Bu' : 'Me';
    const firstProduct = triple ? 'Bu–C•=CHBr' : 'Me–CH•–CH₂Br';
    const product = triple ? 'Bu–CH=CHBr' : 'Me–CH₂–CH₂Br';
    const model = reaction('過酸化物存在下の HBr 付加',
      '開始段階で生じた Br• と同じ役割を、連鎖成長で新たに生じた Br• が担う。ラジカル同士が結合すると連鎖は停止する。' +
      (triple ? 'ここでは 1 当量の付加で止めた例を示す。二重結合の E/Z のうち一方を描いた。' :
        'Br• が末端に入ると、より安定な第二級炭素ラジカルが残る。過酸化物効果は HBr に特徴的で、HCl や HI には同じ規則を適用できない。'),
      { ...initial, u: atom('RO', -2.68, 3.05), v: atom('OR', -.85, 3.05),
        k: hydrogen(.64, 3.05), x: halogen(2.24, 3.05),
        h: hydrogen(-1.1, -2.84, -.22), y: halogen(-2.81, -3.04, -.32) },
      (triple ? alkyneBonds : alkeneBonds) + ' u:v x:k h:y',
      stage('開始 ①　過酸化物の均等開裂', 'RO–OR → 2 RO•',
        '熱や光で O–O 結合が切れ、二つの O が電子を 1 個ずつ受け取る。R は有機基を表す。', {
          move: { u: [-3.49, 3.2, 0], v: [-.63, 2.65, 0] }, labels: { u: 'RO•', v: '•OR' },
          break: 'u:v', flow: 'u:v>u u:v>v', oneElectron: true
        }),
      stage('開始 ②　Br• が生じる', 'RO• ＋ HBr → ROH ＋ Br•',
        'RO• が HBr から水素原子を引き抜く。H–Br の電子の一方は新しい O–H 結合へ、他方は Br に残る。', {
          move: { v: [-1.42, 3.12, 0], k: [-.14, 3.12, 0], x: [1.52, 2.6, 1.28] },
          labels: { v: 'RO', x: 'Br•' }, break: 'x:k', form: 'v:k',
          flow: 'v>v:k x:k>v:k x:k>x', oneElectron: true
        }),
      stage('連鎖成長 ①　Br• が末端に付加', alkyl + (triple ? '–C≡CH' : '–CH=CH₂') + ' ＋ Br• → ' + firstProduct,
        'Br• の電子と π 電子の一方で末端の C–Br 結合を作る。もう 1 個の π 電子は内側の炭素に残り、' +
        (triple ? 'ビニルラジカルになる。' : '第二級炭素ラジカルになる。'), {
          hide: ['u','v','k'], move: triple
            ? { l: [-1.87, 1.54, 0], r: [1.87, -1.54, 0], x: [1.95, 1.76, 0] }
            : { ...rightFace(1), x: frontBr },
          form: triple ? 'a=b b:x' : 'a:b b:x', labels: { a: 'C•', x: 'Br' },
          flow: triple ? 'x>b:x a#b>b:x a#b>a' : 'x>b:x a=b>b:x a=b>a', oneElectron: true
        }),
      stage('連鎖成長 ②　水素原子を引き抜く', firstProduct + ' ＋ HBr → ' + product + ' ＋ Br•',
        '炭素ラジカルが別の HBr から H を受け取る。新たな Br• が次の分子に付加できるため、連鎖が続く。', {
          move: { ...(triple ? {} : leftFace(-1)), h: triple ? [-1.7, -1.31, 0] : [-1.45, 0, -1.45], y: [-3.65, -2.21, 0] },
          break: 'h:y', form: 'a:h', labels: { a: 'C', y: 'Br•' },
          flow: 'a>a:h h:y>a:h h:y>y', oneElectron: true
        })
    );
    model.modelKey = (triple ? 'Bu = n-C₄H₉。' : 'Me = CH₃。') + '点は不対電子。開始剤の断片は連鎖成長に入ると省略する。';
    return model;
  }

  function cyclopropanation() {
    const model = reaction('一重項メチレンの付加',
      '二つの結合が協奏的にできるため、元の二重結合の cis 配置が三員環に引き継がれる。三重項カルベンの段階的な付加では立体関係が変わりうる。',
      { ...alkene('H', 'Me'), carbene: atom('CH₂', 0, .6, 3.68, 'reactionCenter') }, alkeneBonds,
      stage('一重項カルベンが片面から接近', 'cis-MeCH=CHMe ＋ :CH₂',
        '一重項メチレンには空の軌道と孤立電子対がある。二つのメチル基が C=C の同じ側にあることを確認する。', {
          move: { carbene: [0, 0, 2.67] }, motionMs: 1350
        }),
      stage('二つの C–C 結合が同時にできる', 'cis-1,2-ジメチルシクロプロパン',
        'π 電子対がカルベン炭素に向かい、カルベンの孤立電子対ももう一方の炭素との結合を作る。二つの Me は環の同じ面に残る。', {
          move: { carbene: [0, 0, 1.56], l: [-1.97, 1.43, -.63], m: [-1.97, -1.43, -.63],
            r: [1.97, 1.43, -.63], n: [1.97, -1.43, -.63] },
          form: 'a:b a:carbene b:carbene', flow: 'a=b>carbene carbene>a'
        })
    );
    model.modelKey = 'Me = CH₃。紫の CH₂ が三員環の新しい頂点になる。';
    return model;
  }

  function onMetal(triple, trans = false) {
    const substrate = trans ? 'trans-2-ブテン' : 'cis-2-ブテン';
    const product = triple ? 'cis-2-ブテン（Z）' : 'ブタン';
    const model = reaction(triple ? 'H₂・Lindlar 触媒（cis）' : substrate,
      triple ? 'Lindlar 触媒ではアルケンのさらなる還元が抑えられる。通常の Pd などで過剰の H₂ を使うとアルカンまで進みやすい。' :
        '金属表面で二つの H が同じ面から入る。生成したブタンでは C–C 単結合のまわりに回転できる。模型では付加直後の配置を示す。',
      { ...(triple ? alkyne('Me', 'Me') : alkene('H', 'Me')),
        ...(trans ? { r: atom('H', 1.82, 1.58), n: atom('Me', 1.82, -1.58) } : {}),
        h: hydrogen(-.62, -2.68, 1.4), k: hydrogen(.62, -2.68, 1.4),
        metal: atom('Pd', -1.76, -3.84, 1.68), site: atom('Pd', 1.76, -3.84, 1.68) },
      (triple ? alkyneBonds : alkeneBonds) + ' h:k',
      stage('H₂ が表面に解離吸着', 'H₂ → 2 H（吸着）',
        'Pd 表面で H–H 結合が切れ、二つの H が表面に吸着する。二つの Pd は金属表面の一部を表す。', {
          move: { h: [-1.46, -2.36, 1.6], k: [1.46, -2.36, 1.6] },
          break: 'h:k', form: 'metal:h site:k', summary: true
        }),
      stage('同じ面から水素が移る', (triple ? '2-ブチン' : substrate) + ' ＋ H₂ → ' + product,
        '多重結合が金属表面に吸着し、その面から順に水素を受け取る。二回の移動をまとめて示す。' +
        (triple ? '二つの Me は残った二重結合の同じ側に位置する。' : '二重結合の π 結合が失われ、新しい C–H 結合が二つできる。'), {
          move: triple
            ? { l: [-1.8, 1.55, 0], r: [1.8, 1.55, 0], h: [-1.68, -1.35, 0], k: [1.68, -1.35, 0] }
            : { ...leftFace(1), ...rightFace(1), h: [-1.43, 0, 1.45], k: frontH },
          form: triple ? 'a=b a:h b:k' : 'a:b a:h b:k', break: 'metal:h site:k', summary: true,
          hide: ['metal','site'], motionMs: 3050
        })
    );
    model.modelKey = 'Me = CH₃。青い二つの H に注目。金属表面での syn 付加の模式図。';
    model.substrate = trans ? 'trans' : 'cis';
    model.equation = triple ? '2-ブチン ＋ H₂ → cis-2-ブテン' : substrate + ' ＋ H₂ → ブタン（Pd）';
    if (trans) {
      model.related = [
        ['E2 による trans-2-ブテンの生成', '../substitution-elimination/e2/'],
        ['2-ブチンの部分還元', '?reaction=yne-reduction&substrate=trans']
      ];
    }
    return model;
  }

  function hydroboration(triple) {
    const alkyl = triple ? 'MeCH=CH' : 'MeCH₂CH₂';
    const borane = triple ? 'かさ高いジシアミルボラン' : '9-BBN';
    const end = triple ? 'アンチマルコフニコフ型の位置選択により、末端に OH を持つエノールが生じる。互変異性化するとアルデヒドになる。' :
      '水和と比べて OH がつく位置が逆になる。B が入った炭素では、酸化で C–B が C–O に置き換わるときに立体配置が保持される。';
    const bPosition = triple ? [1.93, 1.64, 0] : [1.58, 0, 1.84];
    const oPosition = triple ? [1.8, 1.52, 0] : [1.48, 0, 1.66];
    const pPosition = triple ? [3.06, 1.56, 0] : [2.7, .14, 2.02];
    const atoms = {
      ...(triple ? alkyne() : alkene()),
      boron: atom('BR₂', 1.15, 2.6, 2.23, 'reactionCenter'), h: hydrogen(-.54, 2.42, 2.2),
      o: hidden(oxygen('O⁻', 3.64, 1.76, 1.29)), q: hidden(oxygen('OH', 4.43, .45, 1.38)),
      w: hidden(oxygen('OH', 4.52, 2.84, .31)), p: hidden(hydrogen(3.68, 1.91, .51))
    };
    const steps = [
      stage('B と H が同じ面から付加', (triple ? 'MeC≡CH' : 'MeCH=CH₂') + ' ＋ H–BR₂ → ' + alkyl + '–BR₂',
        'π 電子対が B の空軌道に向かい、B–H の電子対がもう一方の炭素に移る。四中心遷移状態を経て、かさ高い B が末端側に入る。', {
          move: triple ? { l: [-1.8, -1.55, 0], r: [1.8, -1.55, 0], h: [-1.68, 1.36, 0], boron: bPosition }
            : { ...leftFace(1), ...rightFace(1), h: [-1.43, 0, 1.45], boron: bPosition },
          form: (triple ? 'a=b' : 'a:b') + ' a:h b:boron', break: 'boron:h',
          flow: (triple ? 'a#b' : 'a=b') + '>boron boron:h>a', motionMs: 3150
        }),
      stage('酸化剤の導入', 'H₂O₂ ＋ OH⁻ ⇄ HOO⁻ ＋ H₂O',
        '酸化段階では塩基性の過酸化水素水を使う。ここでは、これから B を攻撃する HOO⁻ を表示する。', {
          show: ['o','q'], motionMs: 1200
        }),
      stage('HOO⁻ がホウ素を攻撃', alkyl + '–BR₂ ＋ HOO⁻ → [' + alkyl + '–BR₂–OOH]⁻',
        '負電荷を持つ O の孤立電子対が B に向かう。B は四配位になり、形式電荷が −1 になる。', {
          form: 'boron:o', labels: { boron: 'BR₂⁻', o: 'O' }, flow: 'o>boron',
          move: { o: triple ? [3.48, 1.46, 0] : [3.05, .66, 1.93], q: [4.31, .06, .74] }
        }),
      stage('炭素基が B から O へ移動', '[' + alkyl + '–BR₂–OOH]⁻ → ' + alkyl + '–O–BR₂ ＋ OH⁻',
        'C–B 結合の電子対が C–O 結合を作るのと同時に、O–O 結合の電子対が離れる OH 側へ移る。', {
          move: { o: oPosition, boron: [2.37, 2.83, 1.08], q: [4.14, -.98, 1.52] },
          form: 'b:o', break: 'b:boron o:q', labels: { boron: 'BR₂', q: 'OH⁻' },
          flow: 'b:boron>o o:q>q', show: ['w','p'], motionMs: 3100
        }),
      stage('加水分解で O–H ができる', alkyl + '–O–BR₂ ＋ H₂O → ' + alkyl + '–OH ＋ R₂BOH',
        '加水分解の前後を示す。炭素と酸素の結合を保ったまま O–B が切れ、' +
        (triple ? '末端に OH を持つエノールになる。' : '第一級アルコールの 1-プロパノールになる。'), {
          form: 'o:p boron:w', break: 'boron:o w:p', summary: true,
          move: { p: pPosition, boron: [2.57, 3.34, .91], w: [4.17, 3.38, .51] }
        })
    ];
    if (triple) {
      steps.push(
        stage('エノールが脱プロトン化', 'MeCH=CH–OH ＋ OH⁻ ⇄ MeCH=CH–O⁻ ＋ H₂O',
          'OH⁻ がエノールの OH から H を受け取る。生じるエノラートでは負電荷が O と隣の炭素に分散する。', {
            hide: ['boron','w'], form: 'q:p', break: 'o:p', labels: {o:'O⁻',q:'OH'},
            move: { q: [3.35, 2.93, 0], p: [2.49, 2.33, 0] }, flow: 'q>p o:p>o'
          }),
        stage('水が α 炭素へ近づく', 'MeCH=CH–O⁻ ↔ MeCH⁻–CH=O',
          '二つの式は同じエノラートの共鳴構造。溶媒の水が α 炭素にプロトンを渡せる位置へ移動する。', {
            move: { q: [-3.62, .66, 0], p: [-2.56, .33, 0] }, via: { q: [[0,3.54,0]], p: [[0,2.46,0]] }
          }),
        stage('α 炭素が H を受け取る', 'MeCH=CH–O⁻ ＋ H₂O → MeCH₂CHO ＋ OH⁻',
          'O の孤立電子対が C=O を作り、C=C の π 電子対が H を受け取る。末端の炭素には H が一つ残り、プロパナールになる。', {
            move: { l: [-1.52, -1.46, .84], h: [-1.51, 1.31, .76], p: [-1.45, 0, -1.45], q: [-3.75, -.02, -.86] },
            labels: {o:'O',q:'OH⁻'}, form: 'a:b b=o a:p', break: 'q:p', flow: 'o>b=o a=b>p q:p>q'
          })
      );
    }
    const model = reaction('ヒドロホウ素化・酸化', end + ' 図では ' + borane + ' を H–BR₂ と略し、基質由来の炭素基の移動を追う。',
      atoms, (triple ? alkyneBonds : alkeneBonds) + ' boron:h o:q w:p', ...steps);
    model.modelKey = 'Me = CH₃。紫は B を含む基。水色の O が ' + (triple ? 'アルデヒドの酸素になる。' : '末端炭素に結合する。');
    return model;
  }

  function alkyneHBr() {
    const model = reaction('HBr の段階的な付加',
      '1 当量と過剰の HBr を比較する。二回とも Br は内側の炭素に入り、同じ炭素に Br が二つ結合した gem-ジブロミドになる。1 当量でも二段目が進むことがある。',
      { ...alkyne(), x: halogen(-1.06, 2.85), h: hydrogen(.81, 2.85),
        y: hidden(halogen(-1.18, -2.86, -1.58)), k: hidden(hydrogen(.81, -2.86, -1.58)) },
      alkyneBonds + ' x:h y:k',
      stage('1 回目の付加　C≡C → C=C', 'MeC≡CH ＋ HBr → MeC(Br)=CH₂',
        '末端の炭素に H、内側の炭素に Br が入る。曲矢印は最初の付加全体の電子の移動をまとめたもの。炭素のまわりの配置は直線形から平面三角形に変わる。', {
          form:'a=b a:x b:h', break:'x:h', flow:'a#b>h h:x>x x>a',
          move:{l:[-1.85,-1.57,0],r:[1.85,-1.57,0],x:[-1.95,1.82,0],h:[1.73,1.44,0]}
        }),
      stage('さらに HBr を加える', 'MeC(Br)=CH₂ ＋ HBr',
        '1 回目の生成物に残った二重結合が、次の HBr と反応する。', { show:['y','k'], motionMs:1350 }),
      stage('末端にもう一つ H が入る', 'MeC(Br)=CH₂ ＋ HBr → MeC⁺(Br)CH₃ ＋ Br⁻',
        'π 電子対がプロトンを受け取る。隣の Br の孤立電子対が正電荷を持つ炭素の空軌道に電子密度を与えられる。', {
          form:'a:b b:k', break:'y:k', labels:{a:'C⁺', y:'Br⁻'}, flow:'a=b>k y:k>y',
          move:{h:[1.46,1.32,.76], r:[1.52,-1.46,.84], k:[1.43,0,-1.45], y:[-3.48,-.39,-1.86]}
        }),
      stage('Br⁻ が同じ炭素に結合', 'MeC⁺(Br)CH₃ ＋ Br⁻ → MeCBr₂CH₃',
        '二つ目の Br が正電荷のある炭素に結合し、2,2-ジブロモプロパンになる。', {
          move: { l:[-1.52,-1.46,.84], x:[-1.65,1.68,.97], y:backBr },
          form:'a:y', labels:{a:'C',y:'Br'}, flow:'y>a'
        })
    );
    model.modelKey = bromineKey;
    return model;
  }

  function alkyneBromination() {
    const model = reaction('Br₂ の段階的な付加',
      '2-ブチンは対称なので位置の違いは生じない。1 当量では主に E 体のジブロモアルケンを与える。さらに付加すると各炭素に Br が二つずつ結合する。',
      { ...alkyne('Me','Me'), x: halogen(-1.01, 2.64), y: halogen(1.02, 2.64),
        u: hidden(halogen(.12, .64, 3.36)), v: hidden(halogen(-1.87, .93, 3.78)) },
      alkyneBonds + ' x:y u:v',
      stage('1 当量の Br₂ が付加', 'MeC≡CMe ＋ Br₂ → (E)-MeC(Br)=C(Br)Me',
        '二つの Br が三重結合の反対側に入る例。π 結合が一つ残り、二つの Br が二重結合の反対側に位置する E 体になる。', {
          form:'a=b a:x b:y', break:'x:y', flow:'a#b>x x:y>y y>b',
          move:{l:[-1.82,-1.58,0],r:[1.82,1.58,0],x:[-1.97,1.84,0],y:[1.97,-1.84,0]},
          via:{y:[[1.2,0,1.98]]}
        }),
      stage('2 当量目の Br₂ が接近', 'MeC(Br)=C(Br)Me ＋ Br₂',
        '残った C=C への付加を追う。両方の炭素にすでに Br が一つずつついている。', {show:['u','v'],motionMs:1300}),
      stage('三員環を経る経路', 'ジブロモアルケン ＋ Br₂ → ブロモニウムイオン ＋ Br⁻',
        '二重結合の π 電子対が Br₂ と反応する。ここでは Br が橋渡しする経路を示す。', {
          move:{l:[-1.52,-1.46,-.84],r:[1.52,1.46,-.84],x:[-1.64,1.66,-.96],y:[1.64,-1.66,-.96],u:[0,0,1.64],v:[-3.62,.31,-1]},
          form:'a:b a:u b:u', break:'u:v', labels:{u:'Br⁺',v:'Br⁻'},flow:'a=b>u u:v>v u>a'
        }),
      stage('四つの Br を持つ生成物', 'MeCBr₂–CBr₂Me',
        'Br⁻ の攻撃と同時に架橋が開き、2,2,3,3-テトラブロモブタンになる。', {
          move:{l:[-1.52,-1.46,.84],x:[-1.64,1.66,.96],u:frontBr,v:backBr},
          break:'a:u', form:'a:v', labels:{u:'Br',v:'Br'},flow:'v>a a:u>u'
        })
    );
    model.modelKey = 'Me = CH₃。橙は Br。1 回目の曲矢印は付加全体の電子の移動をまとめたもの。';
    return model;
  }

  function alkyneWater() {
    const model = reaction('プロピンの水和',
      '酸性水溶液中での Hg²⁺ 触媒による水和。末端アルキンの内側に OH が入るので、プロピンからはメチルケトンができる。Hg の配位子と対イオンは省略した。エノールの H は水を介して交換される。',
      { ...alkyne(), hg: atom('Hg²⁺', .51, -2.59, -.78, 'reactionCenter'),
        o: oxygen('O', -1.32, 2.47), p: hydrogen(-2.52, 2.64),
        w: oxygen('H₂O', -4.16, 2.34), oh: hydrogen(-.81, 3.64),
        acid: hidden(oxygen('H₂O⁺', 3.37, 2.94)), h: hidden(hydrogen(2.12, 2.54)),
        base: hidden(oxygen('H₂O', -3.95, 1.9)) },
      alkyneBonds + ' o:p o:oh acid:h',
      stage('Hg²⁺ による三重結合の活性化', 'MeC≡CH ＋ Hg²⁺ → π 錯体',
        'Hg²⁺ が三重結合の π 電子と相互作用し、水の攻撃を受けやすくする。', {
          move: { hg: [.18, -1.58, -.45] }, motionMs: 1600
        }),
      stage('水が内側の炭素を攻撃', 'MeC≡CH ＋ Hg²⁺ ＋ H₂O → MeC(OH₂⁺)=CH–Hg⁺',
        '水の酸素がメチル基に近い炭素に結合し、末端炭素に C–Hg 結合ができる。π 結合の一つが残る。', {
          move: { l: [-1.83,-1.58,0], r:[1.83,1.58,0], o:[-1.79,1.55,0], p:[-3.05,1.26,0], oh:[-1.26,2.69,0], hg:[2.03,-1.9,0] },
          form: 'a=b a:o b:hg', labels: {hg:'Hg⁺',o:'O⁺'}, flow:'o>a a#b>hg'
        }),
      stage('水がプロトンを受け取る', 'MeC(OH₂⁺)=CH–Hg⁺ ＋ H₂O → MeC(OH)=CH–Hg⁺ ＋ H₃O⁺',
        '溶媒の水が H を受け取る。炭素に結合した酸素は中性の OH になる。', {
          form:'w:p', break:'o:p', labels:{o:'O',w:'H₂O⁺'},
          move:{w:[-4.18,.13,0], p:[-3.35,.97,0]}, flow:'w>p o:p>o'
        }),
      stage('酸が C–Hg 結合に近づく', 'MeC(OH)=CH–Hg⁺ ＋ H₃O⁺',
        '水溶液中の H₃O⁺ が C–Hg 結合にプロトンを渡す様子を追う。', {
          unfoldIon:'w', move:{w:[.39,-3.29,0],p:[.52,-2.06,0]},
          via:{w:[[-3.6,-2.96,.5]],p:[[-2.93,-2.38,1.38]]}
        }),
      stage('Hg²⁺ が再生しエノールになる', 'MeC(OH)=CH–Hg⁺ ＋ H₃O⁺ → MeC(OH)=CH₂ ＋ H₂O ＋ Hg²⁺',
        'C–Hg 結合が C–H 結合に置き換わる。OH が二重結合の炭素に直接ついた構造をエノールという。', {
          expandedIon:'w', move:{p:[1.68,-1.35,0], hg:[3.68,-2.08,0]},
          form:'b:p', break:'w:p b:hg', labels:{w:'H₂O',hg:'Hg²⁺'}, flow:'b:hg>p w:p>w'
        }),
      stage('ケト形への変換を準備', 'MeC(OH)=CH₂ ＋ H₃O⁺',
        'ここから酸触媒による互変異性化を示す。別の H₃O⁺ と水が酸・塩基として働く。', {
          hide:['w','hg'], show:['base','acid','h'], unfoldIon:'acid',
          move:{acid:[2.49,2.41,2.32], h:[1.14,1.54,2.22], oh:[-2.97,1.53,0]}
        }),
      stage('エノールの末端が H を受け取る', 'MeC(OH)=CH₂ ＋ H₃O⁺ → MeC(=OH⁺)CH₃ ＋ H₂O',
        'π 電子対がプロトンを受け取り、酸素の孤立電子対から C=O の π 結合ができる。', {
          expandedIon:'acid', move:{r:[1.52,1.46,-.84], p:[1.43,-1.31,-.76], h:frontH, acid:[3.56,2.51,.78]},
          break:'acid:h', form:'a:b a=o b:h', labels:{o:'O⁺',acid:'H₂O'},flow:'a=b>h acid:h>acid o>a=o'
        }),
      stage('脱プロトン化でアセトンが生じる', 'MeC(=OH⁺)CH₃ ＋ H₂O → MeCOCH₃ ＋ H₃O⁺',
        '水が O 上の H を受け取ると、カルボニル基が中性になり、酸触媒が再生する。', {
          move:{base:[-4.21,.77,0],oh:[-3.53,1.72,0]}, form:'base:oh',break:'o:oh',
          labels:{o:'O',base:'H₂O⁺'},flow:'base>oh o:oh>o'
        })
    );
    model.modelKey = 'Me = CH₃。紫は水銀種。水色の O がカルボニル酸素になる。';
    return model;
  }

  function vinylEther() {
    const model = reaction('アセチレンへのエタノール付加',
      '塩基性条件で加熱したときのビニル化を示す。最初の求核剤はエトキシドで、プロトンを渡すエタノールから別のエトキシドが生じる。',
      { ...alkyne('H'), o:oxygen('EtO⁻',1.68,2.78), q:oxygen('EtO',-3.2,2.85), h:hydrogen(-1.89,2.6) },
      alkyneBonds + ' q:h',
      stage('エトキシドが三重結合を攻撃', 'HC≡CH ＋ EtO⁻ → ⁻CH=CH–OEt',
        'エトキシドの O が片方の炭素に電子対を与える。π 電子対の一つがもう一方の炭素に移り、ビニルアニオンが生じる。', {
          move:{l:[-1.82,-1.58,0],r:[1.82,-1.58,0],o:[1.85,1.64,0]},
          form:'a=b b:o', labels:{a:'C⁻',o:'OEt'},flow:'o>b a#b>a'
        }),
      stage('エタノールから H を受け取る', '⁻CH=CH–OEt ＋ EtOH → CH₂=CH–OEt ＋ EtO⁻',
        '負電荷を持つ炭素の電子対がエタノールの H と結合する。二重結合に直接 OEt が結合したビニルエーテルが残る。', {
          move:{h:[-1.68,1.35,0],q:[-3.65,2.44,0]},break:'q:h',form:'a:h',
          labels:{a:'C',q:'EtO⁻'},flow:'a>h q:h>q'
        })
    );
    model.modelKey = 'Et = CH₂CH₃。水色は O を含む基、青は移動する H。';
    return model;
  }

  function dissolvingMetal() {
    const model = reaction('Na・液体 NH₃（trans）',
      '電子移動とプロトン化が交互に進む。置換基同士が離れた配置をとりやすく、2-ブチンから主に trans-2-ブテンが生じる。Na⁺ は省略し、ラジカルアニオンは一つの共鳴構造で示す。',
      { ...alkyne('Me','Me'), e:atom('e⁻',0,2.4,0,'reactionCenter'),
        k:hidden(atom('e⁻',.53,-2.52,0,'reactionCenter')),
        u:hidden(atom('H₂N',-3.64,-2.64)), h:hidden(hydrogen(-2.41,-2.34)),
        v:hidden(atom('NH₂',3.64,2.64)), p:hidden(hydrogen(2.41,2.34)) },
      alkyneBonds + ' u:h v:p',
      stage('1 個目の電子を受け取る', 'MeC≡CMe ＋ e⁻ → [MeC=CMe]•⁻',
        'Na から供給された溶媒和電子が π* 軌道に入り、ラジカルアニオンが生じる。二つの Me が離れる向きに分子が曲がる。', {
          form:'a=b', move:{l:[-2.32,1.17,0],r:[2.32,-1.17,0],e:[-.9,.12,0]},
          labels:{a:'C⁻',b:'C•'}, hide:['e'], show:['u','h'], oneElectron:true, flow:'e>a=b'
        }),
      stage('1 回目のプロトン化', 'MeC⁻=C•Me ＋ NH₃ → MeCH=C•Me ＋ NH₂⁻',
        '負電荷を持つ側の炭素が NH₃ から H を受け取る。反対側の炭素に不対電子が残る。', {
          move:{l:[-1.82,1.58,0], h:[-1.68,-1.35,0]},break:'u:h',form:'a:h',
          labels:{a:'C',u:'NH₂⁻'},show:['k'],flow:'a>h u:h>u'
        }),
      stage('2 個目の電子を受け取る', 'MeCH=C•Me ＋ e⁻ → MeCH=C⁻Me',
        'ビニルラジカルが電子を受け取ってビニルアニオンになる。', {
          move:{k:[.94,-.22,0],r:[1.82,-1.58,0]},hide:['k'],show:['v','p'],labels:{b:'C⁻'},oneElectron:true,flow:'k>b'
        }),
      stage('2 回目のプロトン化', 'MeCH=C⁻Me ＋ NH₃ → trans-MeCH=CHMe ＋ NH₂⁻',
        '二つ目の H が最初の H と反対側に入る。生成物は二つの Me が二重結合の反対側にある E 体。', {
          move:{p:[1.68,1.35,0]},form:'b:p',break:'v:p',labels:{b:'C',v:'NH₂⁻'},flow:'b>p v:p>v'
        })
    );
    model.modelKey = 'Me = CH₃。青い二つの H は別々の NH₃ から移る。';
    model.equation = '2-ブチン → trans-2-ブテン（Na・液体 NH₃）';
    model.related = [
      ['trans-2-ブテンの接触水素化', '?reaction=ene-h2&substrate=trans'],
      ['E2 による trans-2-ブテンの生成', '../substitution-elimination/e2/']
    ];
    model.substrate = 'trans';
    return model;
  }

  const reactions = {
    'ene-hbr': ionicHBr(),
    'ene-br2': bromination(false),
    'ene-water': conditions('酸触媒による水和', '基質', [hydration(false), hydration(true)]),
    'ene-ohbr': bromination(true),
    'ene-radical': radicalHBr(false),
    'ene-carbene': cyclopropanation(),
    'ene-boron': hydroboration(false),
    'ene-h2': conditions('接触水素化', '基質', [onMetal(false), onMetal(false, true)]),
    'yne-hbr': alkyneHBr(),
    'yne-br2': alkyneBromination(),
    'yne-water': alkyneWater(),
    'yne-radical': radicalHBr(true),
    'yne-nucleophile': vinylEther(),
    'yne-boron': hydroboration(true),
    'yne-reduction': conditions('部分還元', '還元条件', [onMetal(true), dissolvingMetal()], {
      title: '2-ブチンの部分還元',
      intro: '二つのメチル基が、残った二重結合のどちら側にあるかを比べる。',
      columns: [
        ['H₂・Lindlar 触媒', '触媒表面から同じ面に H が入る。cis-2-ブテン（Z）が主生成物。'],
        ['Na・液体 NH₃', '電子とプロトンを交互に受け取る。trans-2-ブテン（E）が主生成物。']
      ],
      note: '上の「還元条件」を切り替えると、同じ出発物質から二つの経路を追える。'
    })
  };
  // A single camera per reaction keeps the π bond and incoming groups apart
  // on narrow displays, including when switching between conditions.
  const angles = {
    'ene-hbr': [.60, -.30], 'ene-br2': [.72, -.37], 'ene-water': [.53, .18],
    'ene-ohbr': [.72, -.36], 'ene-radical': [-.30, -.70], 'ene-carbene': [.14, -.67],
    'ene-boron': [.70, -.40], 'ene-h2': [.08, .84],
    'yne-hbr': [-.30, .50], 'yne-br2': [-.10, -.78], 'yne-water': [.50, -.30],
    'yne-radical': [0, 0], 'yne-nucleophile': [0, 0], 'yne-boron': [-.60, .30],
    'yne-reduction': [0, 0]
  };
  for (const [slug, [yaw, pitch]] of Object.entries(angles)) {
    reactions[slug].viewAngle = { yaw, pitch };
  }
  return additionCatalog.map(({slug, group, title}) => ({
    ...reactions[slug], slug, name: title, section: group
  }));
})();
