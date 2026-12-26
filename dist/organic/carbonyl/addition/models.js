'use strict';

// Coordinates remain tied to atom IDs throughout each route. Each proton being
// transferred has its own ID. Me, Ph, etc. represent unchanged groups.
const carbonylTopics = (() => {
  const bond = 'c=o c:l c:r';
  const proton = (x,y,z) => atom('H',x,y,z,'proton');
  const incoming = (label,x,y,z) => atom(label,x,y,z,'ethyl');
  const base = (label,x,y,z) => atom(label,x,y,z,'base');
  const carbonyl = (left,right) => ({
    c: atom('Cδ⁺',0,0), o: atom('Oδ⁻',0,1.78),
    l: atom(left,-1.65,-.95), r: atom(right,1.65,-.95)
  });
  const tetra = (side=1) => ({
    l:[-1.55,-.9,-.64*side], r:[1.55,-.9,-.64*side],
    o:[0,1.8,-.64*side], nu:[0,0,1.93*side]
  });
  const item = (slug, model, modelKey) => Object.assign(model,{slug,modelKey});
  const choice = (substrate, model) => Object.assign(model,{substrate});
  const pair = (slug,name,label,variants,comparison) => item(slug,conditions(name,label,variants,comparison));
  const alkoxide = '赤はもとのカルボニル酸素、橙は付加する基、青は移動する H。';
  const water = {h:hidden(proton(1.45,3.55,0)), donor:hidden(base('OH',2.68,4.18,0))};
  const workup = (product,extra='') => [
    stage('水による後処理', 'アルコキシドに H₂O が近づく',
      '付加でできた O⁻ がプロトンを受け取る。水は付加が終わってから加える。'+extra,{
        show:['donor','h'],translate:[['h donor',[-.46,-.48,0]]],motionMs:1550
      }),
    stage('アルコールの生成',product,'O⁻ の電子対で O–H 結合ができ、水の O–H 結合の電子対は水の酸素へ戻る。',{
      move:{h:[1.12,2.35,0],donor:[2.95,3.66,0]},form:'o:h',break:'donor:h',
      labels:{o:'O',donor:'OH⁻'},flow:'o>h donor:h>donor'
    })
  ];
  function organometal(ketone,lithium) {
    const metal=lithium?'Li':'MgBr';
    const title=ketone?'ケトン｜アセトン':'アルデヒド｜アセトアルデヒド';
    const formula=ketone?'Me₂C=O':'MeCHO';
    const end=ketone?'Me₂C(OH)Et':'MeCH(OH)Et';
    const model=reaction(title,
      'ホルムアルデヒドなら第一級、その他のアルデヒドなら第二級、ケトンなら第三級アルコールになる。図では金属との会合や溶媒和を省き、イオン対で示した。',
      {...carbonyl('Me',ketone?'Me':'H'),...water,nu:incoming('Et',0,-.95,3.65),m:base(metal,1.75,-1.5,3.92)},
      bond+' nu:m donor:h',
      stage('炭素の求核攻撃',formula+' ＋ Et'+metal+' → アルコキシド',
        'C–'+(lithium?'Li':'Mg')+' 結合は炭素側に分極している。結合の電子対で新たな C–C 結合ができ、C=O の π 電子対が O へ移る。',{
          move:{...tetra(),m:[3.18,.25,1.7]},labels:{c:'C',o:'O⁻',m:metal+'⁺'},
          break:'nu:m',form:'c:o c:nu',flow:'nu:m>c c=o>o',motionMs:3300
        }),
      ...workup(end, '先に水があると有機金属試薬がプロトンを受け取り、炭化水素になる。'));
    model.modelKey=alkoxide+' Me = CH₃、Et = CH₂CH₃。';
    return model;
  }
  // Rotate the three ligands rigidly around C–C*. The bond axis and the old configuration stay fixed.
  function cram(sign) {
    const major=sign===1;
    const phase={ph:0,et:-2*Math.PI/3,small:2*Math.PI/3};
    const path={},ligands={},end={};
    for (const [id,a] of Object.entries(phase)) {
      const orbit=t=>{
        const theta=a-.86*(1-t);
        return [-2.19+.88*Math.cos(theta),-1.26-1.524*Math.cos(theta),1.76*Math.sin(theta)];
      };
      path[id]=orbit;
      ligands[id]=atom({ph:'Ph',et:'Et',small:'H'}[id],...orbit(0));
      end[id]=orbit(1);
    }
    const m=reaction(major?'H 側からの攻撃｜主生成物':'Et 側からの攻撃｜副生成物',
      'Ph が大、Et が中、H が小。この例で主生成物と副生成物の比は 2.5 対 1。既存の C* は同じ配置を保ち、新しい不斉中心の配置だけが異なる。古典的な Cram 則の配座モデルを示し、溶媒和や会合は省略した。',
      {...carbonyl('C*','H'),...water,...ligands,nu:incoming('Me',2.62,.32,3.55*sign),m:base('MgI',2.82,2.31,3.18*sign)},
      bond+' nu:m l:ph l:et l:small donor:h',
      stage('酸素が Mg に配位する','(S)-EtCH(Ph)CHO ＋ MeMgI',
        '酸素が孤立電子対を Mg に供与する。O と Mg の配位を点線で示す。Me はまだ Mg に結合している。',{
          move:{m:[1.12,2.38,1.55*sign],nu:[.79,.77,2.86*sign]},flow:'o>m'
        }),
      stage('C–C* 軸のまわりで配座を選ぶ','O···Mg と Ph が反対側になる配座',
        'Mg が配位した O の側は混み合う。C–C* 単結合を軸に回して、大きな Ph が O と反対になる配座を見る。C* の配置は変わらない。',{
          move:end,path,motionMs:3350,holdMs:820
        }),
      stage(major?'H 側から Me が入る':'Et 側から Me が入る','EtCH(Ph)CHO → EtCH(Ph)CH(OMgI)Me',
        (major?'小さい H の側は Me が近づきやすい。':'Et と Me が互いに近づくため、こちらは立体反発が大きい。')+
        'C–Mg の電子対が C–C 結合を作り、C=O の π 電子対が O に移る。',{
          move:{...tetra(sign),m:[1.83,2.16,.12*sign]},translate:[['ph et small',[.1,.05,-.64*sign]]],
          labels:{c:'C',o:'O'},break:'nu:m',form:'c:o c:nu o:m',flow:'nu:m>c c=o>o',motionMs:3350
        }),
      stage('アルコキシドと水','EtCH(Ph)CH(OMgI)Me ＋ H₂O',
        '後処理で水が加わる。O–Mg 結合をイオン対に分けて表し、次に O が受け取る H を青く示す。',{
          show:['h','donor'],move:{m:[3.76,1.61,1.23*sign],h:[1.08,3.37,0],donor:[2.38,3.96,0]},
          break:'o:m',labels:{m:'MgI⁺',o:'O⁻'},flow:'o:m>o'
        }),
      workup('EtCH(Ph)CH(OH)Me　'+(major?'主生成物':'副生成物'))[1]);
    m.modelKey='(S)-2-フェニルブタナール。橙の Me と C* 上の H・Et の位置を比べる。';
    m.drawGuide=(ctx,pts,s,t)=>{
      const i=m.steps.indexOf(s);
      if(i>2)return;
      const x=pts.get('o'),y=pts.get('m');
      ctx.save();ctx.strokeStyle='#526a98';ctx.setLineDash([4,4]);ctx.lineWidth=2;
      ctx.globalAlpha=i===0?t:i===1?1:1-t;
      ctx.beginPath();ctx.moveTo(x.x,x.y);ctx.lineTo(y.x,y.y);ctx.stroke();ctx.restore();
    };
    return m;
  }

  const metals = (lithium) => pair(lithium?'lithium':'grignard',lithium?'有機リチウム試薬｜EtLi':'グリニャール試薬｜EtMgBr','基質',
    [choice('aldehyde',organometal(false,lithium)),choice('ketone',organometal(true,lithium))]);
  const stereo=[pair('cram','Cram 則｜MeMgI の付加','攻撃する側',
    [choice('major',cram(1)),choice('minor',cram(-1))])];
  const cyanide=item('cyanohydrin',reaction('シアノヒドリン｜アセトン',
    '付加は可逆的。強い酸性では、CN⁻ がプロトンを受け取って HCN となるため、求核剤の濃度が低くなる。',
    {...carbonyl('Me','Me'),nu:incoming('CN⁻',0,-.95,3.58),h:proton(1.46,3.12,0),donor:base('CN',2.85,3.78,0)},
    bond+' donor:h',
    stage('CN⁻ の炭素が攻撃','Me₂C=O ＋ CN⁻ ⇄ Me₂C(O⁻)CN',
      'CN⁻ の炭素側の孤立電子対がカルボニル炭素に向かい、π 電子対が O に移る。付加によって炭素数が一つ増える。',{
        move:tetra(),labels:{c:'C',o:'O⁻',nu:'CN'},form:'c:o c:nu',flow:'nu>c c=o>o'
      }),
    stage('プロトンの受け渡し','Me₂C(O⁻)CN ＋ HCN ⇄ Me₂C(OH)CN ＋ CN⁻',
      'O⁻ が HCN の H を受け取り、H–C 結合の電子対がシアノ基の炭素へ戻る。CN⁻ が再生する。',{
        move:{h:[1.12,2.38,0],donor:[3.2,3.54,0]},break:'donor:h',form:'o:h',
        labels:{o:'O',donor:'CN⁻'},flow:'o>h donor:h>donor'
      })), 'CN は –C≡N を表す。橙の CN が生成物に入る。');
  const ringAtoms = {
    ...carbonyl('CH₂','CH₂'),a:atom('CH₂',-1.68,-2.8,.3),
    b:atom('CH₂',0,-3.74,-.14),d:atom('CH₂',1.68,-2.8,.3)
  };
  const ringBonds = bond+' l:a a:b b:d d:r';
  const acetylide=item('acetylide',reaction('アセチリド｜シクロヘキサノン',
    '末端アルキンに由来する求核剤で C–C 結合を作る。三重結合を残したまま、隣に OH をもつプロパルギルアルコールが得られる。',
    {...ringAtoms,...water,nu:incoming('⁻C≡CH',.1,-.94,3.85)},ringBonds+' h:donor',
    stage('アセチリドの付加','シクロヘキサノン ＋ ⁻C≡CH → アルコキシド',
      '負電荷をもつ末端炭素が攻撃する。三重結合の π 電子は使わず、カルボニル基の π 電子対が酸素に移る。',{
        move:{...tetra(),a:[-1.68,-2.75,-.26],b:[0,-3.27,-1.14],d:[1.68,-2.75,-.26]},
        labels:{c:'C',o:'O⁻',nu:'C≡CH'},form:'c:o c:nu',flow:'nu>c c=o>o'
      }),
    ...workup('1-エチニルシクロヘキサン-1-オール')),alkoxide+' 対イオンは省略。');


  // Acid-catalyzed additions use an explicit acid/base pair. Only the
  // transferable hydrogens are expanded on the nucleophile.
  const acid={ha:proton(1.33,3.1,0),cat:base('A',2.69,3.75,0)};
  const acidKey='H–A は酸触媒。青の H と赤のカルボニル酸素の行方を追う。';
  const activate=()=>stage('酸素のプロトン化','C=O ＋ H–A ⇄ C=OH⁺ ＋ A⁻',
    'カルボニル酸素の孤立電子対で H を受け取る。C=OH⁺ と C⁺–OH は共鳴構造で、炭素の求電子性が高まる。',{
      move:{ha:[1.13,2.45,0],cat:[3.25,2.19,.6]},labels:{o:'O⁺',cat:'A⁻'},
      form:'o:ha',break:'ha:cat',flow:'o>ha ha:cat>cat'
    });
  const acidLimit=reaction('酸性側｜求核剤が減る',
    'プロトンが C=O に結合すると炭素の求電子性は高まる。一方で CN⁻ は HCN となり、求核剤として働ける割合が下がる。二つの平衡を並べて比較する。',
    {...carbonyl('Me','Me'),...acid,cn:incoming('CN⁻',4.78,-1.08,.34),
      hp:proton(5.47,1.14,.41),z:base('A',6.86,1.51,.24)},bond+' ha:cat z:hp',
    activate(),
    stage('求核剤のプロトン化','CN⁻ ＋ HA ⇌ HCN ＋ A⁻',
      'CN⁻ の炭素の孤立電子対が H を受け取る。酸性側ではこの平衡が HCN 側に偏り、攻撃に使える CN⁻ が少なくなる。',{
        move:{hp:[5.18,.22,.29],z:[7.39,1.93,.43]},form:'cn:hp',break:'z:hp',labels:{cn:'CN',z:'A⁻'},flow:'cn>hp z:hp>z',holdMs:900}),
    stage('カルボニル基に戻る','Me₂C=OH⁺ ＋ A⁻ ⇌ Me₂C=O ＋ HA',
      '酸素のプロトン化は可逆的。ここでは付加が起きず、共役塩基がプロトンを受け取る場合を示す。',{
        move:{ha:[1.87,3.42,0],cat:[3.25,3.61,0]},labels:{o:'Oδ⁻',cat:'A'},
        form:'cat:ha',break:'o:ha',flow:'cat>ha o:ha>o'
      }));
  acidLimit.modelKey='H–A は酸。左はカルボニル基、右は求核剤に対する酸の作用。';
  const baseLimit=reaction('塩基性側｜付加の逆反応',
    'O⁻ の電子対で C=O が再びできると、CN⁻ が離れる。塩基性側で起こりうる逆反応を示している。',
    {c:atom('C',0,0),l:atom('Me',-1.55,-.9,-.64),r:atom('Me',1.55,-.9,-.64),o:atom('O',0,1.8,-.64),
      nu:incoming('CN',0,0,1.93),h:proton(1.16,2.45,0),donor:base('OH⁻',3.18,3.5,0)},
    bond.replace('c=o','c:o')+' c:nu o:h',
    stage('OH の脱プロトン化','Me₂C(OH)CN ＋ OH⁻ ⇌ Me₂C(O⁻)CN ＋ H₂O',
      'OH からプロトンが外れると、付加直後と同じアルコキシドになる。',{
        move:{h:[2.05,2.88,0]},labels:{o:'O⁻',donor:'OH'},form:'donor:h',break:'o:h',flow:'donor>h o:h>o'}),
    stage('付加の逆反応','Me₂C(O⁻)CN ⇌ Me₂C=O ＋ CN⁻',
      'O の孤立電子対で C=O を作ると同時に C–C 結合が切れ、その電子対は CN 側の炭素に戻る。',{
        move:{o:[0,1.78,0],l:[-1.65,-.95,0],r:[1.65,-.95,0],nu:[0,-1.22,3.85]},
        labels:{o:'O',nu:'CN⁻'},break:'c:nu',form:'c=o',flow:'o>c=o c:nu>nu'}));
  baseLimit.modelKey='橙は付加した CN。逆反応では C–CN が切れる。';
  const cyanohydrin=pair('cyanohydrin','シアノヒドリン｜アセトン','酸塩基の影響',[
    choice('addition',{...cyanide,name:'付加とプロトン化'}),choice('acidic',acidLimit),choice('basic',baseLimit)]);

  const carbon=[metals(false),metals(true),cyanohydrin,acetylide];
  const neutralize=(title,formula,detail)=>stage(title,formula,detail,{
    move:{hx:[3.45,.8,1.94],cat:[3.54,1.95,1.18]},
    form:'cat:hx',break:'nu:hx',labels:{cat:'A',nu:'O'},flow:'cat>hx nu:hx>nu'
  });
  const hydrateAcid=reaction('酸触媒｜H₂O が攻撃','二つの OH は同じ炭素につく。赤い O はもとの C=O、橙の O は水に由来する。',
    {...carbonyl('Me','H'),...acid,nu:incoming('O',0,-.97,3.59),hx:proton(1.3,-.65,3.95),hy:proton(-1.22,-.63,4.04)},
    bond+' ha:cat nu:hx nu:hy',activate(),
    stage('水の付加','CH₃CH=OH⁺ ＋ H₂O ⇄ CH₃CH(OH)OH₂⁺',
      '中性の水が酸素の孤立電子対で C を攻撃する。π 電子対が赤の O に戻り、結合が三つになった水由来の O が正電荷をもつ。',{
        move:{...tetra(),ha:[1.05,2.45,-.2],hx:[1.29,.47,2.47],hy:[-1.23,.38,2.53]},
        labels:{c:'C',o:'O',nu:'O⁺'},form:'c:o c:nu',flow:'nu>c c=o>o'
      }),
    neutralize('酸触媒の再生','CH₃CH(OH)OH₂⁺ ＋ A⁻ ⇄ CH₃CH(OH)₂ ＋ HA',
      'A⁻ が結合した水の H を一つ受け取る。O–H の電子対が橙の O に戻り、同じ炭素に二つの OH が結合した gem-ジオールになる。'));
  hydrateAcid.modelKey=acidKey;
  const hydrateBase=reaction('塩基触媒｜OH⁻ が攻撃','酸触媒でも塩基触媒でも生成物は同じ。触媒は平衡に達するまでの速さに影響する。',
    {...carbonyl('Me','H'),nu:incoming('OH⁻',0,-.97,3.59),h:proton(1.33,3.14,0),donor:base('OH',2.78,3.77,0)},
    bond+' h:donor',
    stage('OH⁻ の付加','CH₃CHO ＋ OH⁻ ⇄ CH₃CH(O⁻)OH',
      '塩基性では求核性の高い OH⁻ が先に炭素を攻撃する。π 電子対がカルボニル酸素に移り、アルコキシドになる。',{
        move:tetra(),form:'c:o c:nu',labels:{c:'C',o:'O⁻',nu:'OH'},flow:'nu>c c=o>o'
      }),
    stage('OH⁻ の再生','CH₃CH(O⁻)OH ＋ H₂O ⇄ CH₃CH(OH)₂ ＋ OH⁻',
      'O⁻ が水から H を受け取り、gem-ジオールになる。H を渡した水は OH⁻ になり、次の反応を触媒する。',{
        move:{h:[1.06,2.44,0],donor:[3.1,3.55,0]},form:'o:h',break:'h:donor',
        labels:{o:'O',donor:'OH⁻'},flow:'o>h h:donor>donor'
      }));
  hydrateBase.modelKey=alkoxide;
  const hydrate=pair('hydrate','水和｜アセトアルデヒド','触媒',
    [choice('acid',hydrateAcid),choice('base',hydrateBase)]);
  // In this view the substrate stays to the left, the attacking molecule
  // approaches from the front right and the leaving water travels upwards.
  const inclined = (left,right) => ({
    c:atom('Cδ⁺',0,0),o:atom('Oδ⁻',1.41,1.24,.1),
    l:atom(left,-1.67,.38,.89),r:atom(right,.26,-1.62,-.99)
  });
  const inclinedAcid = {ha:proton(1.12,3.13,.1),cat:base('A',2.52,3.5,.24)};
  const tilt = {l:[-1.57,.73,.89],r:[-.7,-1.57,-.9],o:[.7,1.6,-.87],nu:[1.57,-.73,.91],
    ha:[-.16,2.59,-.74],hx:[2.33,.28,1.41],cat:[3.91,1.33,1.26]};
  function activateInclined() {
    const step=activate();
    step.move={ha:[.96,2.49,.14],cat:[3.97,1.78,1.35]};
    return step;
  }
  const relay={hx:[2.72,1.13,.95],cat:[3.9,1.91,.83]};
  // The same A⁻ which accepts hx carries it back to the departing OH.
  const activateLeaving=()=>stage('OH を脱離基に変える','C–OH ＋ H–A ⇄ C–OH₂⁺ ＋ A⁻',
    'OH のままでは離れにくい。O がもう一度プロトンを受け取ると、中性の水として離れられる。',{
      move:{hx:[1.87,2.25,-.66],cat:[3.52,2.95,.05]},
      labels:{o:'O⁺',cat:'A⁻'},form:'o:hx',break:'cat:hx',flow:'o>hx hx:cat>cat',motionMs:2950
    });
  // Move the entire leaving water as a unit while restoring trigonal geometry.
  function leave(ion) {
    return stage('水の脱離','四面体中間体 ⇄ '+ion+' ＋ H₂O',
      '隣の原子の孤立電子対で π 結合を作る。同時に C–O 結合の電子対が赤の O に移り、水が離れる。',{
        move:{nu:[1.78,-.39,.37],l:[-1.19,1.47,.55],r:[-.59,-1.08,-.92]},
        translate:[['o ha hx',[-.37,1.47,-.32]]],break:'c:o',form:'c=nu',flow:'nu>c=nu c:o>o',
        labels:{o:'O',nu:'N⁺'},motionMs:2850
      });
  }
  function nitrogenModel(kind,name,x,product,ring=false) {
    const secondary=kind==='enamine', strecker=kind==='strecker', ammonia=kind==='ammonia';
    const substrate=ring?'シクロヘキサノン':secondary?'アセトン':strecker?'アセトアルデヒド':ammonia?'ホルムアルデヒド':'ベンズアルデヒド';
    const amine=ring?'ピロリジン':secondary?'ジメチルアミン':strecker||ammonia?'アンモニア':kind==='imine'?'アニリン':kind==='oxime'?'ヒドロキシルアミン':'ヒドラジン';
    const info=ammonia?'アンモニアの N が付加してアミノメタノールになる。脱水で生じるメタンイミンは不安定で、さらに反応しやすい。ここでは C=N ができるところまでを示す。':secondary?'第二級アミンからできたイミニウムイオンには N–H がない。隣の炭素に α-H が必要になる。':
      strecker?'イミニウムイオンへの CN⁻ の付加で α-アミノニトリルになる。ニトリル基の加水分解で α-アミノ酸が得られる。':
      'H₂N–X のうち、NH₂ の N がカルボニル炭素に結合する。生成物は C=N–X を含み、X の種類で名称が変わる。';
    const loss=leave('イミニウムイオン');
    Object.assign(loss.move, {x:[2.39,-1.98,.31],y:[2.94,.68,.71]});
    if(secondary) Object.assign(loss.move,{alphaH:[-2.74,1.67,.51],cat:[3.98,4.53,.6]});
    if(ring) Object.assign(loss.move,{
      a:[-3.03,1.38,.84],b:[-3.77,-.25,.13],d:[-2.42,-1.29,-.68],alphaH:[-.93,2.83,.39],
      p:[4.28,-1.97,.12],q:[4.68,-.21,.54],x:[2.32,-1.94,.23],y:[2.96,.74,.56]
    });
    const end=secondary?
      stage('α-H を失う',product,'A⁻ がカルボニル炭素の隣にある α-H を受け取る。C–H の電子対で C=C ができ、C=N の π 電子対が N に戻る。',{
        move:ring?{alphaH:[-2.22,3.03,.22],cat:[-3.54,3.62,.21]}:{alphaH:[-3.18,2.08,.46],cat:[-4.39,2.73,.52]},
        labels:{nu:'N',cat:'A'},form:'cat:alphaH l=c c:nu',break:'l:alphaH',
        flow:'cat>alphaH l:alphaH>l=c c=nu>nu'
      }):strecker?
      stage('イミニウムへの付加',product,'CN⁻ の炭素が C=N⁺ の炭素を攻撃し、π 電子対が N に戻る。シアノヒドリンの OH に相当する位置に NH₂ が残る。',{
        move:{cn:[.99,1.53,-.81],l:[-1.55,.76,.8],r:[-.94,-1.67,-.73],nu:[1.48,-.78,.87]},
        form:'c:cn c:nu',labels:{nu:'N',cn:'CN'},flow:'cn>c c=nu>nu'
      }):
      stage('N–H の脱プロトン化',product,'A⁻ が N 上の H を受け取り、N–H の電子対は N に戻る。C=N 結合はそのまま残る。',{
        move:{y:[3.16,1.63,.59],cat:[3.99,2.68,.52]},
        form:'cat:y',break:'nu:y',labels:{cat:'A',nu:'N'},flow:'cat>y nu:y>nu'
      });
    const model=reaction(name,info,
      {...inclined(ring?'CH':secondary?'CH₂':strecker?'Me':ammonia?'H':'Ph',ring?'CH₂':secondary?'Me':'H'),...inclinedAcid,
        nu:incoming('N',2.76,-1.17,2.83),hx:proton(3.12,.02,3.26),
        x:incoming(x,2.47,-2.73,3.61),y:secondary?incoming(ring?'CH₂':'Me',4.42,-1.25,2.98):proton(4.21,-1.45,2.98),
        ...(secondary?{alphaH:ring?proton(-1.93,1.79,.83):proton(-3.19,.92,.95)}:{}),
        ...(ring?{a:atom('CH₂',-3.08,-.89,.45),b:atom('CH₂',-2.58,-2.62,-.28),d:atom('CH₂',-.83,-2.98,-.49),
          p:incoming('CH₂',4.05,-3.59,3.28),q:incoming('CH₂',5.31,-2.57,2.62)}:{}),
        ...(strecker?{cn:hidden(incoming('CN⁻',2.4,2.83,-2.79))}:{})},
      (ring?ringBonds+' x:p p:q q:y':bond)+' cat:ha nu:hx nu:x nu:y'+(secondary?' l:alphaH':''),activateInclined(),
      stage('窒素の求核攻撃',substrate+' ＋ '+amine+' → 付加中間体',
        '窒素の孤立電子対が C–N 結合を作り、C=O の π 電子対が O に戻る。四つの結合をもつ N は正電荷を帯びる。',{
          move:{...tilt,x:[1.44,-2.27,1.84],y:[3.08,-1.01,.32],
            ...(ring?{a:[-3.15,-.19,.75],b:[-3.57,-1.83,-.1],d:[-2.19,-2.59,-.73],alphaH:[-1.77,2.09,1.09],
              p:[3.09,-3.12,1.4],q:[4.23,-1.84,.84]}:{})},
          form:'c:o c:nu',labels:{o:'O',nu:'N⁺',c:'C'},flow:'nu>c c=o>o'
        }),
      stage('カルビノールアミン','C(OH)–N⁺H ⇄ C(OH)–N ＋ H⁺',
        'A⁻ が窒素から H を受け取る。OH とアミノ基が同じ炭素に結合した中性の中間体になる。',{
          move:relay,labels:{cat:'A',nu:'N'},
          form:'cat:hx',break:'nu:hx',flow:'cat>hx nu:hx>nu'
        }),
      activateLeaving(),loss,
      ...(secondary?[stage('塩基が α-H に近づく','Cα–H と C=N⁺ が隣り合う',
        'N に結合しているのは三つの炭素で、N–H 結合がない。塩基はイミニウム炭素の隣の H に近づく。',{
          move:{cat:ring?[-3.49,3.74,.35]:[-3.74,2.75,.6]},via:{cat:[[.01,5.76,.86]]},motionMs:2850
        })]:[]),
      ...(strecker?[stage('C=N⁺ への接近','CH₃CH=NH₂⁺ ＋ CN⁻','脱水後の C=N⁺ も求核攻撃を受けやすい。',{
        show:['cn'],move:{cn:[1.88,2.05,-2.28]},motionMs:1250
      })]:[]),end);
    model.modelKey=acidKey+(ammonia?' 橙の N はアンモニアに由来する。':ring?' 左の環の α-H に注目。':secondary||strecker?' Me = CH₃。':' Ph = C₆H₅。');
    return item(kind,model,model.modelKey);
  }
  const nitrogen=[
    nitrogenModel('imine','第一級アミン｜イミン','Ph','PhCH=NPh　イミン（シッフ塩基）'),
    pair('enamine','第二級アミン｜エナミン','反応物',[
      choice('ring',nitrogenModel('enamine','シクロヘキサノン＋ピロリジン','CH₂','1-(シクロヘキサ-1-エン-1-イル)ピロリジン',true)),
      choice('simple',nitrogenModel('enamine','アセトン ＋ ジメチルアミン','Me','CH₂=C(Me)NMe₂　エナミン'))
    ]),
    nitrogenModel('oxime','ヒドロキシルアミン｜オキシム','OH','PhCH=N–OH　ベンズアルデヒドオキシム'),
    nitrogenModel('hydrazone','ヒドラジン｜ヒドラゾン','NH₂','PhCH=N–NH₂　ヒドラゾン'),
    nitrogenModel('strecker','Strecker 反応','H','CH₃CH(NH₂)CN　α-アミノニトリル'),
    nitrogenModel('ammonia','アンモニアの付加と脱水','H','CH₂=NH　メタンイミン')
  ];


  function acetal(cyclic,sulfur) {
    const x=sulfur?'S':'O', reagent=sulfur?(cyclic?'1,2-エタンジチオール':'メタンチオール'):cyclic?'エチレングリコール':'メタノール';
    const hemi=sulfur?'ヘミチオケタール':cyclic?'ヘミケタール':'ヘミアセタール';
    const product=sulfur?(cyclic?'環状ジチオケタール':'Me₂C(SMe)₂'):cyclic?'環状ケタール':'CH₃CH₂CH₂CH(OMe)₂';
    const loss=leave(sulfur?'チオカルベニウムイオン':'オキソカルベニウムイオン');
    loss.labels.nu=x+'⁺';
    const ring = cyclic && !sulfur;
    Object.assign(loss.move,{u:[2.81,-1.95,.73],v:[4.44,-1.32,-.05],two:[4.57,.54,-.61],hy:[5.76,1.17,-.65]},
      ring?{a:[-3.03,1.38,.84],b:[-3.77,-.25,.13],d:[-2.42,-1.29,-.68]}:{});
    const hemiStage=neutralize(hemi+'の生成','–C(OH)('+x+'H⁺R)– ⇄ –C(OH)('+x+'R)– ＋ H⁺',
      'A⁻ が付加した '+x+' から H を受け取る。もとの OH と新しい '+x+'R が同じ炭素についた段階が'+hemi+'である。');
    hemiStage.labels.nu=x;
    hemiStage.move=relay;
    const title=sulfur?(cyclic?'ジチオール｜環状':'チオール 2 分子｜鎖状'):cyclic?'ジオール｜環状ケタール':'アルコール｜アセタール';
    return item(sulfur?'thioacetal':cyclic?'cyclic':'acetal',reaction(title,
      sulfur?(cyclic?'硫黄を二つ含む五員環ができる。':'メタンチオールが二分子付加し、水が一分子離れる。')+'酸素のアセタールより加水分解されにくい。':
        cyclic?'一分子のジオールの両端が同じ炭素と結合する。生成する五員環とシクロヘキサン環は一つの炭素を共有する。':
        '全段階が可逆的。水を除くとアセタール側に、酸性で水を過剰にするとカルボニル化合物側に平衡が移る。',
      {...inclined(ring?'CH₂':sulfur?'Me':'n-Pr',ring?'CH₂':sulfur?'Me':'H'),...inclinedAcid,
        ...(ring?{a:atom('CH₂',-3.08,-.89,.45),b:atom('CH₂',-2.58,-2.62,-.28),d:atom('CH₂',-.83,-2.98,-.49)}:{}),
        nu:incoming(x,2.48,-1.16,2.72),hx:proton(2.87,.12,3.15),u:incoming(cyclic?'CH₂':'Me',3.13,-2.68,3.32),
        v:incoming(cyclic?'CH₂':'Me',4.98,-2.59,3.02),two:incoming(x,5.63,-.96,2.63),hy:proton(6.88,-.62,2.88)},
      (ring?ringBonds:bond)+' cat:ha nu:hx nu:u v:two two:hy'+(cyclic?' u:v':''),
      activateInclined(),
      stage('最初の付加',(sulfur?'アセトン':cyclic?'シクロヘキサノン':'ブタナール')+' ＋ '+reagent,
        reagent+'の '+x+' が炭素に結合する。カルボニル基の π 電子対は O に移る。',{
          move:{...tilt,u:[2.6,-2.22,1.29],v:[4.34,-1.98,.69],two:[5.03,-.32,.35],hy:[6.32,-.07,.71],
            ...(ring?{a:[-3.15,-.19,.75],b:[-3.57,-1.83,-.1],d:[-2.19,-2.59,-.73]}:{})},
          form:'c:o c:nu',labels:{c:'C',o:'O',nu:x+'⁺'},flow:'nu>c c=o>o'
        }),
      hemiStage,activateLeaving(),loss,
      stage(cyclic?'分子内で閉環':'二分子目の付加','C='+x+'⁺R → C('+x+'R)('+x+'H⁺R)',
        (cyclic?'同じ分子のもう一方の末端が攻撃し、五員環を閉じる。':'別の'+reagent+'の '+x+' が同じ炭素を攻撃する。')+
        'π 電子対は先に結合していた '+x+' に戻る。',{
          move:{nu:[1.23,-1.07,1.09],l:[-1.18,1.13,.97],r:[-1.18,-1.13,-.97],two:[1.23,1.07,-1.09],
            u:cyclic?[2.92,-.72,.76]:[2.74,-1.97,.49],v:cyclic?[2.92,.72,-.76]:[3.07,.94,-.64],
            hy:[1.96,2.19,-1.32],cat:[3.87,2.76,-.25],
            ...(ring?{a:[-2.97,1.33,.78],b:[-3.92,0,.3],d:[-2.97,-1.33,-.78]}:{})},
          form:'c:nu c:two',labels:{nu:x,two:x+'⁺'},flow:'two>c c=nu>nu'
        }),
      stage('触媒の再生',product+' ＋ H₂O',
        'A⁻ が最後の H を受け取り、酸触媒が再生する。生成物には二つの '+x+' が結合し、赤い酸素は水に入る。',{
          move:{hy:[3.02,2.62,-.99],cat:[4.37,2.88,-.56]},form:'cat:hy',break:'two:hy',
          labels:{two:x,cat:'A'},flow:'cat>hy two:hy>two'
        })),acidKey+(sulfur?' Me = CH₃。':cyclic?'':' n-Pr = CH₃CH₂CH₂、Me = CH₃。'));
  }
  const oxygen=[hydrate,acetal(false,false),acetal(true,false)];
  function bisulfiteExample(key,name,left,right,formula,product) {
    const ring=key==='cyclic';
    const m=item('bisulfite',reaction(name,
    '付加物はイオン性で結晶として分離できる場合がある。反応は可逆的で、付加物からもとのカルボニル化合物を取り出せる。',
    {...(ring?ringAtoms:carbonyl(left,right)),nu:incoming('S',0,-.9,3.6),s1:atom('O',-.92,-2.23,4.03),
      s2:atom('O⁻',1.38,-1.58,4.08),s3:atom('O',.37,.71,4.12),h:proton(1.39,1.38,4.24)},
    (ring?ringBonds:bond)+' nu=s1 nu:s2 nu:s3 s3:h',
    stage('硫黄からの攻撃',formula+' ＋ HSO₃⁻ ⇄ '+product+'(O⁻)SO₃H',
      'S の孤立電子対がカルボニル炭素に向かい、C=O の π 電子対が O に移る。新しくできる結合は C–S である。',{
        move:{...tetra(),...(ring?{a:[-1.68,-2.75,-.26],b:[0,-3.27,-1.14],d:[1.68,-2.75,-.26]}:{}),s1:[-1.26,-.92,2.61],s2:[1.43,-.75,2.5],s3:[.12,1.67,2.6],h:[1.31,2.27,2.37]},
        form:'c:nu c:o nu=s2',labels:{s2:'O',c:'C',o:'O⁻'},flow:'nu>c c=o>o s2>nu=s2'
      }),
    stage('プロトン移動',product+'(O⁻)SO₃H ⇄ '+product+'(OH)SO₃⁻',
      'プロトン移動によって赤の O が OH になり、スルホン酸基は –SO₃⁻ になる。溶媒を介した受け渡しをまとめて示した。',{
        move:{h:[1.14,2.43,-.33]},form:'o:h',break:'s3:h',labels:{o:'O',s3:'O⁻'},flow:'o>h s3:h>s3'
      })),'橙の S が攻撃する。Na⁺ とスルホン酸基の他の共鳴構造は省略。');
    return choice(key,m);
  }
  const bisulfite=pair('bisulfite','亜硫酸水素イオンの付加','基質',[
    bisulfiteExample('aldehyde','アセトアルデヒド','Me','H','CH₃CHO','CH₃CH'),
    bisulfiteExample('acetone','アセトン','Me','Me','Me₂CO','Me₂C'),
    bisulfiteExample('butanone','2-ブタノン','Me','Et','MeCOEt','MeEtC'),
    bisulfiteExample('pentanone','3-ペンタノン','Et','Et','Et₂CO','Et₂C'),
    bisulfiteExample('cyclic','シクロヘキサノン','','','環状 (CH₂)₅CO','環状 (CH₂)₅C'),
    bisulfiteExample('aryl','アセトフェノン','Ph','Me','PhCOMe','PhMeC')
  ]);
  const sulfur=[bisulfite,pair('thioacetal','チオアセタールの生成','求核剤',[
    choice('ring',acetal(true,true)),choice('chain',acetal(false,true))
  ])];


  const enone={
    c:atom('C',0,0),o:atom('O',0,1.78),me:atom('Me',-1.58,-.94),
    a:atom('CHα',1.69,-.92),b:atom('CHβ',3.35,0,0,'reactionCenter'),tail:atom('Me',5.05,-.9)
  };
  const conjugated='c=o me:c c:a a=b b:tail';
  const direct=reaction('1,2-付加｜カルボニル炭素','もとの C=C は残り、OH が二重結合の隣につく。RLi などでよく見られる経路である。',
    {...enone,nu:incoming('Nu⁻',0,-1.03,3.65),...water},conjugated+' donor:h',
    stage('C=O に求核付加','MeCOCH=CHMe → MeC(O⁻)(Nu)CH=CHMe',
      '求核剤は 2 位のカルボニル炭素を攻撃する。C=O の π 電子対だけが O に移り、α,β 間の二重結合は残る。',{
        move:{me:[-1.55,-.9,-.64],o:[0,1.8,-.64],nu:[0,0,1.93]},translate:[['a b tail',[0,0,-.64]]],
        form:'c:o c:nu',labels:{o:'O⁻',nu:'Nu'},flow:'nu>c c=o>o'
      }),
    ...workup('MeC(OH)(Nu)CH=CHMe　アリルアルコール誘導体'));
  const betaMove={nu:[3.35,.48,1.77],tail:[4.91,-.79,-.72],b:[3.35,0,-.46]};
  const conjugateBase=reaction('1,4-付加｜塩基性・α 位に H','共鳴式は同じエノラートの電子分布を表す。ここでは α 炭素がプロトンを受け取る経路を示す。O がプロトン化されるとエノールを経由する。',
    {...enone,nu:incoming('Nu⁻',3.33,1.05,3.67),h:hidden(proton(1.52,-3.68,.2)),donor:hidden(base('OH',.25,-4.35,.3))},
    conjugated+' h:donor',
    stage('β 炭素への攻撃','MeCOCH=CHMe → MeC(O⁻)=CHCH(Nu)Me',
      '4 位の β 炭素に Nu が結合する。C=C の π 電子対はカルボニル炭素と α 炭素の間へ、C=O の π 電子対は O へ移る。',{
        move:betaMove,form:'b:nu a:b a=c c:o',labels:{o:'O⁻',nu:'Nu'},flow:'nu>b a=b>a=c c=o>o',motionMs:3300
      }),
    stage('エノラートと水','MeC(O⁻)=CH– ↔ MeC(=O)–CH⁻–',
      '負電荷は O と α 炭素に分散する。二つの式を結ぶ ↔ は共鳴を表す。プロトン源となる水が近づく。',{
        show:['donor','h'],translate:[['donor h',[0,.82,0]]],motionMs:1550
      }),
    stage('α 炭素のプロトン化','MeCOCH₂CH(Nu)Me ＋ OH⁻',
      'O の電子対で C=O が戻り、π 電子対が水の H と α 炭素の結合を作る。もとの C=C が単結合に変わる。',{
        move:{h:[1.72,-2.29,.38],donor:[-.41,-3.26,.22]},form:'c=o a:c a:h',break:'h:donor',
        labels:{o:'O',donor:'OH⁻'},flow:'o>c=o a=c>h h:donor>donor'
      }));
  const conjugateAcid=reaction('1,4-付加｜HCl','酸性での共役付加を HCl の例で示す。エノールからケト形への変換では、溶媒がプロトンの受け渡しを助ける。',
    {...enone,h:proton(1.29,3.18,0),nu:incoming('Cl',2.76,3.52,0),
      acid:base('A',.24,-3.66,.24),ah:proton(1.65,-3.24,.2)},conjugated+' h:nu acid:ah',
    stage('共役系の活性化','O=C–C=C ＋ HCl ⇄ HO⁺=C–C=C ＋ Cl⁻',
      '酸素に H が結合すると、正電荷は共鳴によってカルボニル炭素と β 炭素にも分散する。',{
        move:{h:[1.07,2.38,0],nu:[3.52,1.92,2.53]},form:'o:h',break:'nu:h',labels:{o:'O⁺',nu:'Cl⁻'},flow:'o>h nu:h>nu'
      }),
    stage('β 炭素への付加','MeC(OH)=CHCH(Cl)Me　エノール',
      'Cl⁻ が β 炭素に結合する。共役した二つの π 結合の電子が順に移り、エノールになる。',{
        move:betaMove,form:'b:nu a:b a=c c:o',labels:{o:'O',nu:'Cl'},flow:'nu>b a=b>a=c c=o>o'
      }),
    stage('ケト形への互変異性化','エノール ＋ HA ⇄ MeC(=OH⁺)CH₂CH(Cl)Me ＋ A⁻',
      'エノールの二重結合が酸から H を受け取り、α 炭素に H がつく。O の孤立電子対で C=O ができる。',{
        move:{ah:[1.72,-2.29,.38],acid:[-2.85,1.94,0]},via:{acid:[[-3.49,-2.01,.7]]},
        form:'c=o c:a a:ah',break:'acid:ah',labels:{o:'O⁺',acid:'A⁻'},flow:'o>c=o a=c>ah ah:acid>acid',motionMs:3200
      }),
    stage('カルボニル基の再生','MeCOCH₂CH(Cl)Me ＋ HA',
      'A⁻ が O から H を受け取る。β 位に Cl、α 位に H が加わり、ケトンが得られる。',{
        move:{h:[-1.69,2.66,0],acid:[-2.99,2.09,0]},via:{h:[[0,3.4,0]]},break:'o:h',form:'acid:h',
        labels:{o:'O',acid:'A'},flow:'acid>h o:h>o'
      }));
  // Adding neutral oxygen nucleophiles requires a separate deprotonation.
  function oxyMichael(methanol) {
    const group=methanol?'OMe':'OH', name=methanol?'MeOH':'H₂O';
    const attached=methanol?'O⁺Me':'O⁺H';
    const enol='MeC(OH)=CHCH('+group+')Me',product='MeCOCH₂CH('+group+')Me';
    return reaction('1,4-付加｜'+name+'・酸触媒','酸で活性化された共役系に'+(methanol?'メタノール':'水')+'が付加する経路。平衡や位置選択性は基質と条件で変わる。酸を HA、溶媒の塩基を B で表す。',
      {...enone,h:proton(1.01,3.05),cat:base('A',-.53,3.67),
        nu:incoming(group,3.57,2.32,2.34),p:proton(5.11,2.81,2.43),q:base('B',6.76,2.8,2.24),
        acid:hidden(base('A',.01,-3.95,.24)),ah:hidden(proton(1.57,-3.31,.2))},
      conjugated+' h:cat p:nu acid:ah',
      stage('共役系の活性化','O=C–C=C ＋ HA ⇄ HO⁺=C–C=C ＋ A⁻','カルボニル酸素が H を受け取る。共鳴で正電荷が分散し、β 炭素も電子対を受け取りやすくなる。',{
        move:{h:[1.06,2.48,.1],cat:[-2.31,2.46,.03]},form:'o:h',break:'cat:h',labels:{o:'O⁺',cat:'A⁻'},flow:'o>h cat:h>cat'}),
      stage(name+' の β 付加','β 位で C–O 結合ができる','求核剤の O が β 炭素を攻撃し、二つの π 電子対が移る。付加した O は結合が三つになり、正電荷をもつ。',{
        move:{...betaMove,nu:[3.52,1.11,1.26],p:[4.97,1.42,1.69],q:[6.67,1.77,1.82]},form:'b:nu a:b a=c c:o',labels:{o:'O',nu:attached},flow:'nu>b a=b>a=c c=o>o'}),
      stage('エノールの生成',enol,'溶媒が付加した O から H を受け取る。次に酸が α 炭素に近づく。',{
        move:{p:[5.79,1.44,1.46],q:[7.14,1.97,1.61]},labels:{nu:group,q:'B⁺'},break:'nu:p',form:'q:p',flow:'q>p nu:p>nu',show:['acid','ah']}),
      stage('α 炭素のプロトン化','エノール → プロトン化ケトン','α 炭素がプロトンを受け取ると同時に O の孤立電子対が C=O を作る。',{
        move:{ah:[1.72,-2.29,.38],acid:[-.28,-3.83,.21]},form:'c=o c:a a:ah',break:'acid:ah',labels:{o:'O⁺',acid:'A⁻'},flow:'o>c=o a=c>ah ah:acid>acid'}),
      stage('ケト形への互変異性化',product,'O が H を放して酸触媒が再生する。β 位に '+group+' が残り、C=O が戻る。',{
        move:{h:[-1.26,3.17,0],cat:[-2.54,2.64,0]},via:{h:[[.15,3.47,.25]]},form:'cat:h',break:'o:h',labels:{cat:'A',o:'O'},flow:'cat>h o:h>o'}));
  }
  const baseEnol=reaction('1,4-付加｜塩基性・エノール経由','同じエノラートが O でプロトン化される場合。エノールができた後、塩基が再び O–H から H を取り、α 炭素がプロトン化される。',
    {...enone,nu:incoming('Nu⁻',3.33,1.05,3.67),h:hidden(proton(1.52,-3.68,.2)),donor:hidden(base('OH',.25,-4.35,.3)),
      z:base('OH',-2.46,3.21,.39),p:proton(-1.09,2.97,.27)},conjugated+' h:donor z:p',
    stage('β 炭素への攻撃','Nu⁻ ＋ MeCOCH=CHMe → エノラート','Nu⁻ が β 炭素と結合し、二つの π 結合の電子対が動く。負電荷は O と α 炭素に分散する。',{
      move:betaMove,form:'b:nu a:b a=c c:o',labels:{o:'O⁻',nu:'Nu'},flow:'nu>b a=b>a=c c=o>o'}),
    stage('O のプロトン化','MeC(OH)=CHCH(Nu)Me','ここでは O が水から H を受け取る。C=C が残ったこの形をエノールという。',{
      form:'o:p',break:'z:p',labels:{o:'O',z:'OH⁻'},move:{p:[-1.08,2.48,.19],z:[-2.98,3.57,.45]},flow:'o>p z:p>z'}),
    stage('塩基による脱プロトン化','エノール ＋ OH⁻ ⇄ エノラート ＋ H₂O','OH⁻ がエノールの H を受け取り、O–H の電子対が O に戻る。α 炭素の近くに別の水分子を示す。',{
      show:['h','donor'],form:'z:p',break:'o:p',labels:{o:'O⁻',z:'OH'},move:{p:[-1.37,3.24,.19],z:[-2.82,3.53,.39],donor:[.25,-3.53,.3],h:[1.52,-2.86,.2]},flow:'z>p o:p>o'}),
    stage('α 炭素のプロトン化','MeCOCH₂CH(Nu)Me ＋ OH⁻','α 炭素が水から H を受け取るとケト形になる。O から α 炭素へ H が直接飛び移るわけではない。',{
      move:{h:[1.72,-2.29,.38],donor:[-.41,-3.26,.22]},form:'c=o a:c a:h',break:'h:donor',labels:{o:'O',donor:'OH⁻'},flow:'o>c=o a=c>h h:donor>donor'}));
  const aqueous=oxyMichael(false),alcoholic=oxyMichael(true);

  for (const model of [direct,conjugateBase,conjugateAcid,baseEnol,aqueous,alcoholic]) {
    model.modelKey='O が 1 位、C が 2 位、CHα が 3 位、紫の CHβ が 4 位。Me = CH₃。';
  }
  const conjugate=[pair('position','1,2-付加と 1,4-付加｜ペント-3-エン-2-オン','付加の経路',
    [choice('direct',direct),choice('base',conjugateBase),choice('acid',conjugateAcid),choice('enol',baseEnol),choice('water',aqueous),choice('alcohol',alcoholic)])];
  // Use one camera throughout the route, including the return of the catalyst.
  for (const route of [...nitrogen, ...oxygen.slice(1),sulfur[1]]) route.viewAngle={yaw:-.10,pitch:-.12};
  nitrogen[4].viewAngle={yaw:.016,pitch:-.154};
  oxygen[2].viewAngle={yaw:-.17,pitch:-.053};
  acetylide.viewAngle={yaw:.626,pitch:-.552};
  conjugate[0].viewAngle={yaw:-.24,pitch:-.4};
  stereo[0].viewAngle={yaw:-.32,pitch:.56};
  return {carbon,nitrogen,oxygen,sulfur,stereo,conjugate};
})();

