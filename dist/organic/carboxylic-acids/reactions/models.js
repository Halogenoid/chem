'use strict';

// The common viewer keeps the last frame of every step as the next step's start.
// summary marks a net conversion. Only elementary electron moves get arrows.
chapters.carboxylicAcids = (() => {
  const H=(x,y,z=0)=>atom('H',x,y,z,'proton');
  const W=(label,x,y,z=0)=>atom(label,x,y,z,'water');
  const X=(label,x,y,z=0)=>atom(label,x,y,z,'ethyl');
  const hydride=(x,y,z=0)=>atom('H',x,y,z,'hydride');
  const bonds='r:c c=o c:x x:h';
  const acid=(label='Me')=>({
    r:atom(label,-1.58,-.91),c:atom('C',0,0),o:atom('O',0,1.7),
    x:atom('O',1.52,-.88),h:H(2.64,-.23)
  });
  const tetra={o:[.08,1.69,.23],r:[-1.54,-.53,-.76],x:[1.4,-.5,-.94],h:[2.54,.14,-1.03]};
  const flat={r:[-1.58,-.91,0],o:[0,1.7,0]};
  const waterIn={w:W('H₂O⁺',3.46,2.7),p:H(2.18,2.64)};
  const activate=()=>stage('カルボニル酸素のプロトン化','RCOOH ＋ H₃O⁺ ⇌ RC(=OH⁺)OH ＋ H₂O',
    'カルボニル酸素が H₃O⁺ から H⁺ を受け取る。カルボニル炭素は電子がさらに不足し、求核攻撃を受けやすくなる。',{
      break:'w:p',form:'o:p',labels:{w:'H₂O',o:'O⁺'},move:{p:[1.1,2.36,0]},flow:'o>p w:p>w'
    });
  const regenerate=()=>stage('酸触媒の再生','RC(=OH⁺)OR′ ＋ H₂O ⇌ RCOOR′ ＋ H₃O⁺',
    '水分子がカルボニル酸素から H⁺ を受け取る。エステルができ、酸触媒の H₃O⁺ が再生する。',{
      break:'o:p',form:'w:p',labels:{o:'O',w:'H₂O⁺'},move:{p:[2.26,2.68,0]},flow:'w>p o:p>o'
    });
  const legend=(m,key)=>Object.assign(m,{modelKey:key});
  const bringAcid=()=>stage('酸性にする','H₃O⁺ を加える',
    '前の反応が終わってから酸性にする。水とともに存在するイオンのうち、プロトン移動に関わるものを示す。',{
      show:['w','p'],motionMs:1450
    });
  function ionization(){
    return legend(reaction('酢酸の電離',
      '酢酸イオンでは二つの C–O 結合が等価になる。模型は電子対の移動を追えるように、共鳴構造の一つで表している。',
      {...acid(),w:W('H₂O',4.68,-.5)},bonds,
      stage('水が酸の H に近づく','CH₃COOH ＋ H₂O',
        '青い H はカルボキシ基の H。水の O が孤立電子対をこの H に向ける。',{
          move:{w:[4.12,.55,.15]},motionMs:1400
        }),
      stage('プロトンが水へ移る','CH₃COOH ＋ H₂O ⇌ CH₃COO⁻ ＋ H₃O⁺',
        '水の O が H と結合し、元の O–H の電子対は酢酸側に残る。酢酸イオンとオキソニウムイオンが一対で生じる。',{
          form:'w:h',break:'x:h',labels:{x:'O⁻',w:'H₂O⁺'},flow:'w>h x:h>x',
          move:{h:[3.48,.06,.2],w:[4.64,.62,.24],x:[1.49,-.86,0],o:[0,1.72,0]}
        })
    ),'Me = CH₃。青は電離する H、青緑は水分子。');
  }

  // The incoming alcohol oxygen n stays attached to its own carbon t.
  // In a hydroxy acid, r–s–t is already connected before the C–O bond closes.
  function esterification(ring){
    const branch=ring?{
      r:atom('CH₂',-1.68,-.68),s:atom('CH₂',-2.52,-2.13,.28),
      t:atom('CH₂',-1.63,-3.46,.94),n:W('O',-.03,-3.68,1.45),q:H(.82,-2.77,1.58)
    }:{
      n:W('¹⁸O',-.52,-2.91,1.95),q:H(.54,-2.38,2.07),t:atom('Et',-1.92,-3.58,1.56)
    };
    const incoming=ring?
      {r:[-1.63,-.55,-.63],s:[-1.92,-2.26,-.3],t:[-.41,-2.94,.37],n:[.43,-1.48,1.04],q:[1.58,-1.95,1.52]}:
      {n:[-.21,-1.29,1.41],q:[.82,-1.88,1.67],t:[-1.68,-2.16,1.3]};
    const final=ring?
      {r:[-1.67,-.43,0],s:[-1.85,-2.17,-.26],t:[-.3,-2.92,.12],n:[.91,-1.48,0],o:[.44,1.64,0]}:
      {...flat,n:[1.52,-.88,0],t:[1.57,-2.56,0]};
    const product=ring?'γ-ブチロラクトン':'酢酸エチル';
    return legend(reaction(product,ring?
      '環の中の原子は、カルボニル炭素、三つの CH₂、末端の OH に由来する O の計五つ。塩基性ではラクトンは開環してヒドロキシカルボン酸塩になる。':
      '¹⁸O はエタノールのエチル基とつながったまま残る。逆向きにたどると、エステルの酸触媒加水分解になる。水を除くと平衡はエステル側へ移る。',
      {...acid(),...waterIn,...branch,v:W('H₂O',3.14,-3.52,1.29)},
      bonds+' w:p n:q n:t'+(ring?' r:s s:t':''),
      activate(),
      stage(ring?'末端の OH が環を閉じる':'エタノールが付加する',ring?'分子内の O が攻撃 → 五員環の四面体中間体':'CH₃C(=OH⁺)OH ＋ Et¹⁸OH ⇌ CH₃C(OH)₂(¹⁸O⁺HEt)',
        (ring?'同じ分子の末端 OH の酸素':'エタノールの ¹⁸O')+' がカルボニル炭素を攻撃する。C=O の π 電子対が O に移り、平面状だった炭素の周りが四面体形になる。',{
          move:{...tetra,...incoming,p:[1.2,2.37,.26]},form:'c:o c:n',
          labels:{o:'O',n:ring?'O⁺':'¹⁸O⁺'},flow:'n>c c=o>o'
        }),
      stage('水が H⁺ を受け取る','–O⁺HR′ ＋ H₂O ⇌ –OR′ ＋ H₃O⁺',
        '新しく結合した酸素から、近くの水分子へ H⁺ が移る。ここでは溶媒によるプロトン移動を二段階に分けて示す。',{
          break:'n:q',form:'v:q',labels:{n:ring?'O':'¹⁸O',v:'H₂O⁺'},
          move:{q:[2.2,-2.31,1.02],v:[3.12,-3.03,.86]},flow:'v>q n:q>n'
        }),
      stage('脱離する OH のプロトン化','–OH ＋ H₃O⁺ ⇌ –OH₂⁺ ＋ H₂O',
        'カルボン酸にもともとあった OH が H⁺ を受け取る。これで中性の H₂O として脱離できる。',{
          move:{q:[2.02,-1.51,-.46],v:[3.59,-3.12,.41]},
          break:'v:q',form:'x:q',labels:{v:'H₂O',x:'O⁺'},flow:'x>q v:q>v'
        }),
      stage('水の脱離と C=O の再生','四面体中間体 ⇌ プロトン化されたエステル ＋ H₂O',
        '上側の O の孤立電子対が π 結合を作る。同時に C–OH₂⁺ 結合が切れ、水分子が離れる。'+(ring?'五員環の中に O が一つ残る。':'¹⁸O はエチル基とカルボニル炭素をつないでいる。'),{
          move:{...final,p:[1.24,2.39,0],x:[3.45,-.57,-.62],h:[4.38,.21,-.3],q:[3.98,-1.65,-.97]},
          form:'c=o',break:'c:x',labels:{o:'O⁺',x:'O'},flow:'o>c:o c:x>x'
        }),
      regenerate()
    ),ring?'青緑の O は末端の OH に由来する。青は移動する H。':
      'Me = CH₃、Et = CH₂CH₃。¹⁸O はエタノール由来の酸素。');
  }

  function protonation(){
    return legend(reaction('酢酸と EtMgBr',
      '酸の H が優先して引き抜かれる。生成したカルボン酸イオンでは負電荷が分散しており、通常はさらに EtMgBr を加えてもカルボニル炭素への付加は進みにくい。',
      {...acid(),e:atom('Et',4.47,.22,0,'base'),m:X('MgBr',5.44,-1.48)},bonds+' e:m',
      stage('C–Mg 結合と酸の H','Et–MgBr ＋ CH₃C(=O)OH',
        'C–Mg 結合は炭素側に分極している。エチル基の炭素が塩基としてカルボキシ基の H に近づく。',{
          move:{e:[3.9,.57,.34],m:[4.65,-1.22,.12]},motionMs:1450
        }),
      stage('エタンが生じる','EtMgBr ＋ CH₃COOH → EtH ＋ CH₃COO⁻ MgBr⁺',
        'C–Mg の電子対で C–H 結合を作り、O–H 結合の電子対は O に移る。Et とカルボニル炭素の間には結合ができない。',{
          move:{h:[3.26,1.14,.41],e:[4.38,1.8,.68],m:[3.45,-1.52,-.48]},
          form:'e:h',break:'x:h e:m',labels:{m:'MgBr⁺',x:'O⁻'},flow:'e:m>h x:h>x'
        })
    ),'EtH はエタン。マグネシウム塩はイオンに分けて表示。');
  }

  function carbonation(){
    return legend(reaction('EtMgBr と CO₂',
      'エチル基の炭素は二つ。CO₂ の炭素が一つ加わり、合計三つの炭素をもつプロピオン酸になる。MgBr⁺ は対イオンを簡略に表したもの。',
      {c:atom('C',0,0,0,'reactionCenter'),o:atom('O',-.8,1.5),x:atom('O',.8,-1.5),
       r:atom('Et',-3.51,-.82,.56,'base'),m:X('MgBr',-2.52,-2.53,.87),
       w:hidden(W('H₂O⁺',4.57,.83)),p:hidden(H(3.46,.09))},'c=o c=x m:r w:p',
      stage('CO₂ の炭素を攻撃','EtMgBr ＋ O=C=O → EtCOO⁻ MgBr⁺',
        'エチル基の炭素と CO₂ の炭素の間に結合ができる。片方の C=O の π 電子対は酸素へ移り、直線形の CO₂ が折れ曲がる。',{
          move:{...flat,x:[1.51,-.87,0],m:[1.14,-2.94,-.06]},
          via:{m:[[-.82,-3.34,.37]]},break:'m:r',form:'r:c c:x',labels:{x:'O⁻',m:'MgBr⁺'},flow:'r:m>c c=x>x'
        }),
      bringAcid(),
      stage('カルボン酸を遊離させる','EtCOO⁻ ＋ H₃O⁺ → EtCOOH ＋ H₂O',
        'カルボン酸イオンが H₃O⁺ から H⁺ を受け取ってプロピオン酸になる。先に酸を加えると EtMgBr が消費される。',{
          move:{p:[2.64,-.22,0],m:[2.61,-3.06,.04]},labels:{x:'O',w:'H₂O'},
          break:'w:p',form:'x:p',flow:'x>p w:p>w'
        })
    ),'Et = CH₂CH₃。紫の C は CO₂ に由来する炭素。');
  }

  function hvz(){
    return legend(reaction('酪酸の α 位の臭素化',
      'α 水素が必要なのは、酸臭化物のエノールを経由するため。平面状のエノールの両面から反応できるので、キラルな要因がなければ生成物はラセミ体になる。模型はその一方を示す。',
      {...acid(),r:atom('CH₂',-1.59,-.76),e:atom('Et',-3.12,.08),
        b:hidden(X('Br',1.52,-.88)),j:hidden(X('Br',-1.83,2.37,1.18)),
        k:hidden(X('Br',-3.54,2.53,1.04)),p:hidden(H(-.94,2.43))},
      bonds+' r:e j:k',
      stage('酸臭化物に変える','3 EtCH₂COOH ＋ PBr₃ → 3 EtCH₂COBr ＋ H₃PO₃',
        'PBr₃ によって OH が Br に置き換わる。酸臭化物は元の酸よりも α 水素が外れやすい。模型では酪酸 1 分子に注目する。',{
          break:'c:x',form:'c:b',hide:['x','h'],show:['b'],exchange:true,summary:true
        }),
      stage('酸臭化物のエノール化','EtCH₂C(=O)Br ⇌ EtCH=C(OH)Br',
        '酸触媒のもとでカルボニル酸素がプロトン化され、α 位から H⁺ が外れる。溶媒や酸塩基を介する過程をまとめて示す。',{
          move:{r:[-1.79,0,0],e:[-2.69,-1.54,0],o:[.91,1.51,0],b:[.91,-1.51,0],p:[2.18,1.61,0]},
          form:'r=c c:o o:p',labels:{r:'CH'},show:['p','j','k'],summary:true
        }),
      stage('α 炭素と Br が結合','EtCH=C(OH)Br ＋ Br₂ → EtCHBrC(=OH⁺)Br ＋ Br⁻',
        'エノールの π 電子対が Br と結合し、Br–Br が切れる。同時に酸素の孤立電子対で C=O が再生する。',{
          move:{r:[-1.68,-.48,0],j:[-2.56,.79,1.13],k:[-3.77,2.53,.38],e:[-2.49,-1.75,-.75],o:[.32,1.68,0],p:[1.55,2.12,0],b:[1.36,-1.07,0]},
          form:'c:r c=o r:j',break:'j:k',labels:{k:'Br⁻',o:'O⁺'},flow:'r=c>j j:k>k o>c:o'
        }),
      stage('α-ブロモ酸臭化物ができる','EtCHBrC(=OH⁺)Br → EtCHBrCOBr ＋ H⁺',
        '脱プロトン化により酸触媒が再生する。α 炭素の Br と、カルボニル炭素の Br を区別しよう。',{
          break:'o:p',hide:['p','k'],labels:{o:'O'},summary:true,motionMs:1450
        }),
      stage('酸臭化物を加水分解','EtCHBrCOBr ＋ H₂O → EtCHBrCOOH ＋ HBr',
        '後処理でアシル基側の Br が OH に置き換わる。α 位の Br は残り、2-ブロモ酪酸になる。未反応のカルボン酸との交換によっても生成物が得られる。',{
          hide:['b'],show:['x','h'],exchange:true,form:'c:x',break:'c:b',summary:true,
          move:{x:[1.36,-1.07,0],h:[2.54,-.64,0]}
        })
    ),'Et = CH₂CH₃。橙は Br。リン化合物と後処理の副生成物は省略。');
  }

  function amidation(){
    return legend(reaction('酢酸とアンモニア',
      '塩の段階で N とカルボニル炭素の間に共有結合はない。加熱して水を除くとアミドの生成が進む。第一級・第二級アミンでも、対応する置換アミドが得られる場合がある。',
      {...acid(),n:atom('NH₂',4.34,.65,.3,'base'),q:H(4.89,-.44,.51)},bonds+' n:q',
      stage('まずアンモニウム塩ができる','CH₃COOH ＋ NH₃ ⇌ CH₃COO⁻ ＋ NH₄⁺',
        'アンモニアの N が塩基として働く。酢酸から H⁺ を受け取り、酢酸アンモニウムになる。',{
          labels:{n:'NH₂⁺',x:'O⁻'},move:{h:[3.37,.01,.24]},form:'n:h',break:'x:h',flow:'n>h x:h>x'
        }),
      stage('加熱して中性分子が反応する','CH₃COO⁻ ＋ NH₄⁺ ⇌ CH₃COOH ＋ NH₃',
        '塩の生成は可逆的。NH₄⁺ には孤立電子対がない。平衡で生じた NH₃ が求核剤として使われる経路をたどる。',{
          labels:{n:'NH₂',x:'O'},move:{h:[2.64,-.23,0]},form:'x:h',break:'n:h',flow:'x>h n:h>n'
        }),
      stage('NH₃ が近づく','CH₃COOH ＋ NH₃',
        'N の孤立電子対がカルボニル炭素を向く。',{
          move:{n:[-.31,-2.76,1.86],q:[.8,-3.04,1.97]},
          via:{n:[[3.22,-2.53,1.47]],q:[[4.28,-3.18,1.65]]},motionMs:1650
        }),
      stage('C–N 結合の形成','CH₃COOH ＋ NH₃ ⇌ CH₃C(O⁻)(OH)NH₃⁺',
        'N がカルボニル炭素を攻撃すると、C=O の π 電子対が酸素に移る。正電荷と負電荷をもつ四面体中間体ができる。',{
          move:{...tetra,n:[-.27,-1.31,1.35],q:[.67,-2.06,1.46]},
          form:'c:n c:o',labels:{o:'O⁻',n:'NH₂⁺'},flow:'n>c c=o>o'
        }),
      stage('脱離基を作る','CH₃C(O⁻)(OH)NH₃⁺ ⇌ CH₃C(O⁻)(OH₂⁺)NH₂',
        '周囲の分子を介したプロトン移動をまとめて示す。N は中性になり、OH は H₂O として離れられる形になる。',{
          break:'n:q',form:'x:q',move:{q:[1.94,-1.57,-.61]},labels:{n:'NH₂',x:'O⁺'},summary:true
        }),
      stage('水が脱離する','CH₃C(O⁻)(OH₂⁺)NH₂ → CH₃CONH₂ ＋ H₂O',
        '酸素の孤立電子対で C=O が再生する。水が離れ、C–N 結合のあるアセトアミドが残る。',{
          move:{...flat,n:[1.52,-.88,0],x:[3.68,.39,-.43],h:[4.53,1.29,-.47],q:[4.33,-.66,-.72]},
          break:'c:x',form:'c=o',labels:{o:'O',x:'O'},flow:'o>c:o c:x>x'
        })
    ),'Me = CH₃。N に結合した H のうち、移動するものを分けて表示。');
  }

  function chloride(){
    return legend(reaction('塩化ベンゾイルの生成',
      '酸塩化物ではカルボニル炭素に Cl が直接結合している。塩化チオニルによるアルコールの置換とは、反応する炭素の種類が異なる。',
      {...acid('Ph'),s:atom('S',4.56,.66),a:atom('O',4.31,2.29),
       k:X('Cl',6.02,-.36,.73),j:X('Cl',3.88,-1.03,-.79)},bonds+' s=a s:k s:j',
      stage('アシルクロロスルフィトを作る','PhCOOH ＋ SOCl₂ → PhC(=O)OS(O)Cl ＋ HCl',
        'カルボン酸の酸素が SOCl₂ の硫黄と結合する。Cl⁻ の脱離とプロトン移動を含む活性化の過程をまとめて示す。',{
          move:{s:[3.02,.05,0],a:[3.02,1.7,0],j:[4.61,-.92,.68],k:[5.82,2.06,0],h:[6.76,1.19,.2]},
          break:'x:h s:k',form:'x:s k:h',summary:true
        }),
      stage('脱離基が分解し、Cl が結合する','PhC(=O)OS(O)Cl → PhCOCl ＋ SO₂',
        'C–O 結合が切れ、カルボニル炭素に Cl が結合する。硫黄を含む部分は SO₂ になる。ここでは置換と分解の前後を比較する。',{
          move:{j:[1.53,-.9,.08],x:[3.17,.04,0],s:[4.54,.91,0],a:[4.5,2.56,0],k:[6.49,1.1,.31],h:[7.04,-.14,.2]},
          via:{j:[[3.28,-2.07,.64]]},break:'c:x s:j',form:'c:j s=x',summary:true
        })
    ),'Ph = C₆H₅。中間体の前後を示した模式図。');
  }

  function lithium(){
    return legend(reaction('安息香酸と MeLi',
      'ケトンは水を加えた後に現れる。この時点で余分な MeLi も水と反応するため、生成したケトンへのさらなる付加を避けられる。',
      {...acid('Ph'),a:atom('Me',4.21,.61,0,'base'),l:X('Li',5.76,-.23),
       b:hidden(atom('Me',-.43,-2.98,1.74,'base')),k:hidden(X('Li',-1.95,-3.57,1.96)),
       p:hidden(H(1.09,2.36,.1)),q:hidden(H(2.61,.26,-.68))},bonds+' a:l b:k',
      stage('1 当量目は塩基として働く','PhCOOH ＋ MeLi → PhCOOLi ＋ CH₄',
        'メチル基が酸性の H を受け取る。安息香酸リチウムとメタンができる。',{
          move:{h:[3.4,1.23,0],a:[4.72,1.63,.13],l:[3.45,-1.39,-.3]},
          break:'a:l x:h',form:'a:h',labels:{l:'Li⁺',x:'O⁻'},flow:'a:l>h x:h>x'
        }),
      stage('2 当量目が近づく','PhCOOLi ＋ MeLi',
        'リチウムイオンは酸素に配位し、カルボニル炭素への付加を助ける。模型ではイオンの会合状態を簡略化している。',{
          show:['b','k'],hide:['a','h'],motionMs:1500
        }),
      stage('四面体のジアニオンができる','PhCOOLi ＋ MeLi → PhC(OLi)₂Me',
        '2 当量目のメチル基がカルボニル炭素と結合する。二つの O がそれぞれ負電荷をもつ。',{
          move:{o:tetra.o,r:tetra.r,x:tetra.x,b:[-.19,-1.49,1.23],k:[-1.93,1.87,.24]},
          via:{k:[[-3.18,-.97,.97]]},break:'b:k',form:'c:b c:o',
          labels:{k:'Li⁺',o:'O⁻'},flow:'b:k>c c=o>o'
        }),
      stage('加水分解でジオールになる','PhC(OLi)₂Me ＋ 2 H₂O → PhC(OH)₂Me ＋ 2 LiOH',
        '反応の後で水を加える。二つの酸素がともにプロトンを受け取る過程をまとめて示す。',{
          hide:['k','l'],show:['p','q'],form:'o:p x:q',labels:{o:'O',x:'O'},summary:true
        }),
      stage('水が外れてケトンが現れる','PhC(OH)₂Me ⇌ PhC(=O)Me ＋ H₂O',
        '同じ炭素に二つの OH がついた水和物から、プロトン移動と脱水を経てアセトフェノンが生じる。',{
          move:{...flat,b:[1.56,-.9,0],x:[3.78,.88,-.45],p:[3.21,1.98,-.46],q:[5.03,.84,-.54]},
          via:{p:[[2.74,2.53,-.21]]},break:'c:x o:p',form:'c=o x:p',summary:true
        })
    ),'Ph = C₆H₅、Me = CH₃。Li⁺ は対イオンとして表示。');
  }

  function reduce(borane){
    const R=borane?'Ar':'Me';
    const start=borane?[
      stage('ボランの配位','ArCOOH ＋ BH₃ → ArCOOH・BH₃',
        '電子不足の B がカルボニル酸素から孤立電子対を受け取る。ボランによる還元の一つの描き方をたどる。',{
          move:{m:[1.68,2.34,0],i:[2.27,1.16,1.01]},
          form:'o:m',labels:{o:'O⁺',m:'BH₂⁻'},flow:'o>m'
        }),
      stage('ヒドリドの移動','ArCOOH・BH₃ → ArCH(OH)OBH₂',
        'B–H 結合の電子対がカルボニル炭素と H の結合を作る。C=O の π 電子対は O に移る。',{
          move:{...tetra,m:[1.71,2.27,.13],i:[-.19,-1.13,1.16]},
          break:'m:i',form:'c:i c:o',labels:{m:'BH₂',o:'O'},flow:'m:i>c c=o>o'
        }),
      stage('アルデヒドを経る','ArCH(OH)OBH₂ → ArCHO ＋ BH₂OH',
        'ホウ素を含む部分が外れて C=O が再生する。アルデヒドは続く還元に速やかに使われる。',{
          move:{...flat,i:[1.33,-.78,0],m:[3.49,1.37,0],x:[3.74,-.28,0],h:[4.95,-.54,.13]},
          break:'o:m c:x',form:'c=o m:x',summary:true
        })
    ]:[
      stage('まず H₂ が発生する','MeCOOH ＋ AlH₄⁻ → MeCOO⁻ ＋ H₂ ＋ AlH₃',
        'ヒドリドが塩基として働く。Al–H の H とカルボキシ基の H が結合して水素分子が生じる。',{
          move:{m:[3.04,-1.87,.35],j:[4.11,-.86,.68],i:[2.46,-3.21,.49],h:[4.53,.24,.42]},
          break:'m:j x:h',form:'j:h',labels:{m:'AlH₂',x:'O⁻'},flow:'m:j>h x:h>x'
        }),
      stage('カルボン酸イオンの配位','MeCOO⁻ ＋ AlH₃ → [MeCOOAlH₃]⁻',
        '負電荷をもつ酸素が Al と結合する。カルボニル炭素にヒドリドが移れる配置になる。',{
          move:{m:[2.48,-2.26,.15],i:[1.19,-2.61,1.04],j:[5.17,.97,.74],h:[5.51,2.08,.42]},
          form:'x:m',labels:{m:'AlH₂⁻',x:'O'},flow:'x>m'
        }),
      stage('最初の C–H 結合ができる','[MeCOOAlH₃]⁻ → [MeCH(O⁻)OAlH₂]',
        'Al–H の電子対で C–H 結合を作る。カルボニル炭素の周りは四面体形になる。',{
          move:{o:tetra.o,x:tetra.x,r:tetra.r,i:[-.19,-1.13,1.16],m:[2.66,-1.46,-1.11]},
          break:'m:i',form:'c:i c:o',labels:{m:'AlH₂',o:'O⁻'},flow:'m:i>c c=o>o',hide:['h','j']
        }),
      stage('アルデヒドを経る','[MeCH(O⁻)OAlH₂] → MeCHO ＋ [OAlH₂]⁻',
        '酸素から電子対が戻り、アルミニウムを含む脱離基が外れる。生じたアセトアルデヒドはすぐにさらに還元される。',{
          move:{...flat,i:[1.33,-.78,0],x:[3.14,.64,-.3],m:[4.54,-.42,-.3]},
          break:'c:x',form:'c=o',labels:{o:'O',x:'O⁻'},flow:'o>c:o c:x>x'
        })
    ];
    const reagent=borane?{m:atom('BH₂',3.17,2.69,.17),i:hydride(3.81,1.54,.41)}:
      {m:atom('AlH₂⁻',4.73,-1.85,.56),j:hydride(3.92,-.57,.42),i:hydride(3.81,-2.99,.89)};
    return legend(reaction('第一級アルコールへの還元',borane?
      'Ar は p-NO₂C₆H₄。ニトロ基を保ったままカルボキシ基を還元できる例。実際のホウ素化合物の会合や配位子交換は省略している。':
      '最初の H は酸塩基反応で H₂ となる。炭素につく二つの H はヒドリドに由来し、OH の H は後処理に使う水に由来する。',
      {...acid(R),...reagent,k:hidden(hydride(-.45,-2.48,1.56)),
       d:hidden(atom(borane?'BH₂':'AlH₃⁻',-1.57,-3.57,1.89)),p:hidden(H(1.16,2.23,.13))},
      bonds+' m:i d:k'+(borane?'':' m:j'), ...start,
      stage('次の還元剤が近づく',R+'CHO ＋ '+(borane?'BH₃':'AlH₄⁻'),
        '新たなヒドリドがアルデヒドの炭素へ向かう。還元剤のうち、移動する H を分けて示す。',{
          hide:borane?['m','x','h']:['m','x'],show:['d','k'],motionMs:1400
        }),
      stage('二つ目の C–H 結合ができる',R+'CHO → '+R+'CH₂O'+(borane?'BH₂':'⁻'),
        'ヒドリドがカルボニル炭素に付加する。'+(borane?'同時に O と B が結合する。':'アルコキシドと AlH₃ の会合は省略する。'),{
          move:{r:tetra.r,o:tetra.o,i:[1.37,-.56,-.74],k:[-.18,-1.21,1.18],d:borane?[1.77,2.12,.12]:[1.78,-2.78,1.42]},
          via:borane?{d:[[1.77,-1.18,1.86]]}:undefined,break:'d:k',form:'c:k c:o'+(borane?' o:d':''),
          labels:borane?{}:{o:'O⁻',d:'AlH₃'},flow:borane?'d:k>c c=o>o o>d':'d:k>c c=o>o'
        }),
      stage('水で後処理する',R+'CH₂O'+(borane?'BH₂':'⁻')+' → '+R+'CH₂OH',
        '還元終了後に加水分解して遊離のアルコールを得る。'+(borane?'芳香環のニトロ基は残る。':'酢酸のカルボキシ基が CH₂OH に変わった。'),{
          hide:['d'],show:['p'],summary:true,exchange:true,form:'o:p',break:borane?'o:d':'',labels:{o:'O'}
        })
    ),(borane?'Ar = p-NO₂C₆H₄。':'Me = CH₃。Li⁺ は省略。')+'橙の H は還元剤、青の H は酸や水に由来する。');
  }

  function decarboxylation(malonic=false){
    const substrate=malonic?'HOOCCH₂COOH':'CH₃COCH₂COOH';
    const R=malonic?'HO':'CH₃',product=malonic?'酢酸':'アセトン';
    return legend(reaction(malonic?'マロン酸の脱炭酸':'アセト酢酸の脱炭酸',
      '脱炭酸の段階で六つの原子が輪のように並ぶのは遷移状態である。CO₂ が離れた直後のエノールから、酸触媒による互変異性化で'+product+'ができる。',
      {r:atom(malonic?'OH':'Me',-3.07,-.86),b:atom('C',-1.53,0),o:atom('O',-1.53,1.7),
       a:atom('CH₂',0,-.87),c:atom('C',1.53,0,0,'reactionCenter'),x:atom('O',1.53,1.7),
       h:H(2.61,2.37),y:atom('O',3.04,-.86),w:hidden(W('H₂O⁺',1.92,-2.97,1.21)),p:hidden(H(.7,-2.61,1.17))},
      'r:b b=o b:a a:c c:x x:h c=y w:p',
      stage('六員環状に並ぶ',substrate,
        'カルボキシ基の O–H が回転し、β 位のカルボニル酸素に H が近づく。移動する H も含めて六つの原子を数える。',{
          move:{h:[.22,2.08,.02]},via:{h:[[1.43,2.44,1.07]]},motionMs:1750
        }),
      stage('CO₂ が離れ、エノールができる',substrate+' → '+R+'C(OH)=CH₂ ＋ CO₂',
        'O–H の電子対が CO₂ の二重結合を作り、切れる C–C 結合の電子対が C=C を作る。同時にカルボニル基の π 電子対で O–H ができる。',{
          move:{h:[-.34,2.25,.12],c:[3.38,.83,0],x:[2.67,2.34,0],y:[4.09,-.68,0]},
          break:'a:c x:h',form:'o:h b:o a=b c=x',flow:'b=o>h x:h>c:x a:c>b:a',motionMs:3500
        }),
      stage('互変異性化の準備',R+'C(OH)=CH₂ ＋ H₃O⁺',
        'CO₂ が系外へ出る。エノールから C=O が再生する過程を、酸触媒の例で見る。',{
          hide:['c','x','y'],show:['w','p'],motionMs:1450
        }),
      stage('エノールの炭素が H⁺ を受け取る',R+'C(OH)=CH₂ ＋ H₃O⁺ ⇌ '+R+'C(=OH⁺)CH₃ ＋ H₂O',
        'C=C の電子対で末端炭素と H が結合し、酸素の孤立電子対が C=O を作る。',{
          move:{p:[.24,-2.13,.48],w:[2.74,-1.97,1.09]},form:'b:a a:p b=o',break:'w:p',
          labels:{w:'H₂O',o:'O⁺'},flow:'b=a>p w:p>w o>b:o'
        }),
      stage('水が酸素側へ移動する',R+'C(=OH⁺)CH₃ ＋ H₂O',
        '水の O が、プロトン化されたカルボニル酸素の H に近づく。',{
          move:{w:[1.46,1.77,.28]},via:{w:[[2.66,.39,1.28]]},motionMs:1450
        }),
      stage(product+'ができる',R+'C(=OH⁺)CH₃ ＋ H₂O ⇌ '+(malonic?'CH₃COOH':'CH₃COCH₃')+' ＋ H₃O⁺',
        '水が H⁺ を受け取ると酸触媒が再生する。'+(malonic?'三つの炭素のうち二つが酢酸に残る。':'四つの炭素のうち三つがアセトンに残る。'),{
          move:{w:[2.27,1.72,.31],h:[1.08,2.16,.11]},break:'o:h',form:'w:h',flow:'w>h o:h>o',labels:{o:'O',w:'H₂O⁺'}
        })
    ),'紫の C は CO₂ として離れる炭素。'+(malonic?'左端の OH は酢酸に残る。':'Me = CH₃。'));
  }

  function kolbe(){
    const atoms={};
    for(const side of [-1,1]){
      const suffix=side===1?'2':'1';
      atoms['m'+suffix]=atom('Me',side*1.26,0);
      atoms['c'+suffix]=atom('C',side*3.06,0);
      atoms['o'+suffix]=atom('O',side*3.92,1.52);
      atoms['x'+suffix]=atom('O⁻',side*3.92,-1.52);
    }
    return legend(reaction('酢酸イオンの陽極酸化',
      '陽極では二つの酢酸イオンからエタン 1 分子と CO₂ 2 分子が生じる。陰極では水が還元される（2 H₂O ＋ 2 e⁻ → H₂ ＋ 2 OH⁻）。',
      atoms,'m1:c1 c1=o1 c1:x1 m2:c2 c2=o2 c2:x2',
      stage('陽極で一電子酸化','2 CH₃COO⁻ → 2 CH₃COO• ＋ 2 e⁻',
        '酢酸イオンがそれぞれ電子を一つずつ陽極に渡す。電荷を失い、不対電子をもつアセトキシラジカルになる。',{
          labels:{x1:'O•',x2:'O•'},translate:[['m1 c1 o1 x1',[-.47,-.28,0]],['m2 c2 o2 x2',[.47,-.28,0]]],summary:true
        }),
      stage('ラジカルの脱炭酸','2 CH₃COO• → 2 CH₃• ＋ 2 CO₂',
        'C–C 結合の電子の一つはメチル基に残り、もう一つは酸素の不対電子と対を作る。両側で CO₂ が離れる。',{
          move:{m1:[-1.43,-.91,.58],m2:[1.43,-.91,-.58],c1:[-4.35,.58,0],c2:[4.35,.58,0],
            o1:[-3.79,2.13,0],x1:[-4.91,-.97,0],o2:[3.79,2.13,0],x2:[4.91,-.97,0]},
          break:'m1:c1 m2:c2',form:'c1=x1 c2=x2',labels:{m1:'Me•',m2:'Me•',x1:'O',x2:'O'},
          flow:'m1:c1>m1 m1:c1>c1:x1 x1>c1:x1 m2:c2>m2 m2:c2>c2:x2 x2>c2:x2',oneElectron:true
        }),
      stage('メチルラジカルが結合する','CH₃• ＋ •CH₃ → CH₃CH₃',
        '二つの不対電子が対になって新しい C–C 結合を作る。異なるカルボン酸塩を混ぜると、複数の組み合わせが生じうる。',{
          move:{m1:[-.93,0,.21],m2:[.93,0,-.21]},form:'m1:m2',labels:{m1:'Me',m2:'Me'},oneElectron:true,flow:'m1>m1:m2 m2>m1:m2'
        })
    ),'Me = CH₃。点は不対電子。陽極側の変化を表示。');
  }

  function nitrile(){
    return legend(reaction('アセトニトリルの加水分解',
      'ニトリルの炭素がそのままカルボキシ基の炭素になる。窒素は塩基性の水溶液ではアンモニアとして離れ、酸性にするとアンモニウムイオンになる。',
      {r:atom('Me',-1.87,0),c:atom('C',0,0,0,'reactionCenter'),n:atom('N',1.74,0,0,'base'),
       o:W('O⁻',-.74,3.08),q:H(.48,3.42),v:W('OH',4.61,.63),d:H(3.63,-.21,.2),
       x:hidden(W('O⁻',.34,-2.98,1.67)),h:hidden(H(1.57,-2.74,1.49)),
       w:hidden(W('H₂O⁺',4.41,.94)),p:hidden(H(3.34,.32))},
      'r:c c#n o:q v:d x:h w:p',
      stage('OH⁻ がニトリル炭素を攻撃','MeC≡N ＋ OH⁻ → MeC(OH)=N⁻',
        '分極した C≡N の炭素に OH⁻ が付加し、三重結合の π 電子対の一つが N へ移る。',{
          move:{...flat,q:[1.14,2.29,0],n:[1.53,-.88,0]},form:'c=n c:o',labels:{o:'O',n:'N⁻'},flow:'o>c c#n>n'
        }),
      stage('窒素が水から H⁺ を受け取る','MeC(OH)=N⁻ ＋ H₂O ⇌ MeC(OH)=NH ＋ OH⁻',
        '負電荷をもつ N が水からプロトンを受け取る。O–H 結合の電子対は水側に残る。',{
          move:{d:[2.58,-.21,.06]},break:'v:d',form:'n:d',labels:{n:'N',v:'OH⁻'},flow:'n>d v:d>v'
        }),
      stage('互変異性化でアミドになる','MeC(OH)=NH ⇌ MeC(=O)NH₂',
        '水や塩基を介して O から N へ正味で H が移り、C=N が C=O に替わる。複数のプロトン移動をまとめて示す。',{
          move:{q:[1.58,-2.16,.05]},via:{q:[[3.02,1.24,.73],[3.16,-1.66,.91]]},
          break:'o:q',form:'o=c c:n n:q',hide:['v'],summary:true
        }),
      stage('アミドの加水分解が始まる','MeCONH₂ ＋ OH⁻',
        '加熱を続けるとアミドも加水分解される。新たに加わる OH⁻ の O が、酸に含まれるもう一つの酸素になる。',{
          show:['x','h'],motionMs:1300
        }),
      stage('四面体中間体の生成','MeCONH₂ ＋ OH⁻ → MeC(O⁻)(OH)NH₂',
        'OH⁻ の電子対が C–O 結合を作り、C=O の π 電子対が酸素へ移る。',{
          move:{o:tetra.o,r:tetra.r,n:[1.44,-.54,-.91],d:[2.52,.04,-1.1],q:[1.75,-1.67,-1.45],
            x:[-.37,-1.47,1.13],h:[.61,-2.15,1.22]},
          form:'c:x c:o',labels:{x:'O',o:'O⁻'},flow:'x>c c=o>o'
        }),
      stage('アンモニアが離れる','MeC(O⁻)(OH)NH₂ → MeCOO⁻ ＋ NH₃',
        'C=O の再生、C–N 結合の切断、溶媒を介するプロトン移動をまとめた。塩基性では生成物は酢酸イオンとして存在する。',{
          move:{...flat,x:[1.52,-.88,0],n:[4.07,-1.89,-.29],d:[4.82,-.89,-.41],q:[4.65,-2.96,-.85],h:[2.98,-2.49,.26]},
          break:'c:n x:h',form:'c=o n:h',labels:{o:'O',x:'O⁻'},summary:true
        }),
      stage('酸性処理','NH₃ ＋ H₃O⁺ → NH₄⁺ ＋ H₂O',
        '酸を十分に加えると NH₃ は NH₄⁺ になる。次に酢酸イオンのプロトン化に注目する。',{
          hide:['n','d','q','h'],show:['w','p'],summary:true
        }),
      stage('酢酸ができる','MeCOO⁻ ＋ H₃O⁺ → MeCOOH ＋ H₂O',
        '酢酸イオンの O が H₃O⁺ から H⁺ を受け取る。ニトリルにあった二つの炭素は両方とも残っている。',{
          move:{p:[2.66,-.23,0]},break:'w:p',form:'x:p',labels:{w:'H₂O',x:'O'},flow:'x>p w:p>w'
        })
    ),'Me = CH₃。紫の C はもとのニトリル炭素。');
  }

  function alkylation(){
    return legend(reaction('プロピオン酸のメチル化',
      'LDA はリチウムジイソプロピルアミド。二つのプロトンを順に引き抜く。アルキル化の段階は SN2 で進むので、ヨードメタンや第一級のハロゲン化アルキルが適している。',
      {...acid(),r:atom('CH',-1.58,-.87),e:atom('Me',-3.06,-.04,-.54),q:H(-1.62,-2.18,.69),
       a:atom('R₂N⁻',4.51,.45,.03,'base'),b:hidden(atom('R₂N⁻',-3.13,-3.31,.84,'base')),
       t:hidden(atom('Me',-1.57,-3.67,.32,'ethyl')),j:hidden(X('I',-1.57,-5.49,.56)),
       w:hidden(W('H₂O⁺',4.42,.62,.04)),p:hidden(H(3.35,.06,.13))},
      bonds+' r:e r:q t:j w:p',
      stage('1 当量目の LDA','MeCH₂COOH ＋ R₂N⁻ → MeCH₂COO⁻ ＋ R₂NH',
        '最も酸性が強いカルボキシ基の H が先に外れる。この時点では α 炭素はまだ求核中心になっていない。',{
          move:{h:[3.43,-.31,0]},form:'a:h',break:'x:h',labels:{a:'R₂N',x:'O⁻'},flow:'a>h x:h>x'
        }),
      stage('2 当量目の LDA が近づく','MeCH₂COO⁻ ＋ R₂N⁻',
        '続いて α 水素に注目する。LDA の N が α 位の H に近づく。',{
          hide:['a','h'],show:['b'],motionMs:1250
        }),
      stage('ジアニオンを作る','MeCH₂COO⁻ ＋ R₂N⁻ → MeCH⁻COO⁻ ＋ R₂NH',
        'C–H の電子対は α 炭素側に残る。ジアニオンの共鳴構造のうち、α 炭素が負電荷をもつ形を示す。',{
          move:{q:[-2.24,-2.54,.67],e:[-3.13,0,0]},break:'r:q',form:'b:q',
          labels:{r:'CH⁻',b:'R₂N'},flow:'b>q r:q>r'
        }),
      stage('ヨードメタンを加える','MeCH⁻COO⁻ ＋ MeI',
        'α 炭素とヨードメタンの炭素、I がほぼ一直線に並ぶ。',{
          hide:['b','q'],show:['t','j'],exchange:true,motionMs:1450
        }),
      stage('SN2 で C–C 結合を作る','MeCH⁻COO⁻ ＋ MeI → MeCH(Me)COO⁻ ＋ I⁻',
        'α 炭素が I の反対側からメチル炭素を攻撃する。新しい C–C 結合の形成と C–I 結合の切断は同時に進む。',{
          move:{t:[-1.57,-2.63,.63],j:[-1.57,-4.98,1.21],e:[-3.04,-.04,-.54]},
          break:'t:j',form:'r:t',labels:{r:'CH',j:'I⁻'},flow:'r>t t:j>j'
        }),
      bringAcid(),
      stage('酸性に戻す','MeCH(Me)COO⁻ ＋ H₃O⁺ → MeCH(Me)COOH ＋ H₂O',
        '酸性処理で 2-メチルプロパン酸が得られる。増えた炭素はカルボキシ基の隣に枝としてついている。',{
          move:{p:[2.64,-.23,0]},break:'w:p',form:'x:p',labels:{w:'H₂O',x:'O'},flow:'x>p w:p>w'
        })
    ),'Me = CH₃、R = i-Pr。Li⁺ は省略。橙の Me が新しく入る。');
  }

  // Competing esterification pathways. The labelled oxygen is followed explicitly.
  function tertiary(){
    return legend(reaction('第三級アルコールのエステル化',
      'ここでは酢酸のカルボニル酸素が陽イオンを捕捉する経路を示す。水の再付加や E1 脱離によるイソブテンの生成とも競合する。酸中では生成したエステルも分解しやすい。',
      {r:atom('Me',-4,-1),c:atom('C',-2.5,0),o:atom('O',-2.5,1.7),x:atom('O',-1,-.9),h:H(-.9,-2.2),
       t:atom('C',1.6,1),a:atom('Me',.1,1.8,-.6),b:atom('Me',2.7,2.3,-.5),d:atom('Me',2.9,.2,1),
       n:W('¹⁸O',1.4,-.8),q:H(.75,-1.9),w:W('H₂O⁺',5,-1.6),p:H(3.68,-1.4)},
       bonds+' t:a t:b t:d t:n n:q w:p',
       stage('アルコール側の OH を活性化','t-Bu¹⁸OH ＋ H₃O⁺ ⇌ t-Bu¹⁸OH₂⁺ ＋ H₂O',
         'アルコールの ¹⁸O が H⁺ を受け取る。これで中性の水として離れられる。',{
           expandedIon:'w',break:'w:p',form:'n:p',labels:{w:'H₂O',n:'¹⁸O⁺'},move:{p:[2.56,-1.48,0]},flow:'n>p w:p>w'}),
       stage('第三級カルボカチオンの生成','t-Bu¹⁸OH₂⁺ → t-Bu⁺ ＋ H₂¹⁸O',
         'アルコールの C–¹⁸O 結合が切れ、電子対は酸素に残る。三つのメチル基がついた中心炭素はほぼ平面三角形になる。',{
           break:'t:n',labels:{t:'C⁺',n:'¹⁸O'},flow:'t:n>n',
           move:{t:[1.25,1.35,0],a:[.38,2.85,0],b:[3,1.35,0],d:[.38,-.15,0],n:[2,-2,0],p:[3.19,-2.55,0],q:[1.11,-2.96,0]}}),
       stage('酢酸の O が陽イオンを捕捉','MeC(=O)OH ＋ t-Bu⁺ → MeC(=O⁺–t-Bu)OH',
         '酢酸側の O と第三級炭素の間に新しい結合ができる。アルコール由来の ¹⁸O はすでに水の中にある。',{
           form:'o:t',labels:{t:'C',o:'O⁺'},flow:'o>t',
           move:{t:[-.84,2.35,1.1],a:[-1.13,4.1,.84],b:[.75,2.05,.43],d:[-.75,.8,2.25],w:[-3.2,-3.65,0] },
           via:{w:[[4,-4,0],[0,-4.5,0]]}}),
       stage('脱プロトン化と C=O の形成','プロトン化エステル ＋ H₂O → MeCOO–t-Bu ＋ H₃O⁺',
         '水が OH の H を受け取る。二つの C–O 結合の結合次数を書き換えると、中性の酢酸 tert-ブチルになる。',{
           break:'x:h',form:'w:h c=x c:o',labels:{o:'O',w:'H₂O⁺'},move:{h:[-2.06,-3.03,0]},flow:'w>h x:h>c:x c=o>o'})
     ),'Me = CH₃。青緑の ¹⁸O は tert-ブタノール由来。');
  }

  function acylium(){
    return legend(reaction('アシリウムイオンの生成',
      '二つのオルト位の Me が四面体中間体の形成を妨げる。強酸中で生成する直線状のアシリウムイオンには、メタノールが接近できる。Mes–C⁺=O と Mes–C≡O⁺ は同じイオンの共鳴構造。',
      {...acid('Mes'),a:atom('HSO₄',5.32,-1.18),p:H(3.17,-2.24),
       n:hidden(W('¹⁸O',.4,-3.27,1.17)),t:hidden(atom('Me',-1.14,-4,1)),q:hidden(H(1.64,-3.54,1))},
      bonds+' a:p n:t n:q',
      stage('強酸中でのプロトン化','MesCOOH ＋ H₂SO₄ ⇌ MesC(=O)OH₂⁺ ＋ HSO₄⁻',
        '濃硫酸中で、脱水できるプロトン化体に注目する。酸の OH に H⁺ がついた形で表す。',{
          break:'a:p',form:'x:p',move:{p:[1.64,-2.19,0]},labels:{a:'HSO₄⁻',x:'O⁺'},flow:'x>p a:p>a'}),
      stage('脱水で直線状のイオンに','MesC(=O)OH₂⁺ → Mes–C≡O⁺ ＋ H₂O',
        '水が離れ、もう一方の O の電子対が π 結合を作る。アシル炭素は sp 混成で、Mes–C–O が一直線になる。',{
          break:'c:x',form:'c#o',labels:{x:'O',o:'O⁺'},flow:'c:x>x o>c:o',
          move:{r:[-1.95,0,0],o:[1.7,0,0],x:[3.53,2.1,0],h:[4.78,1.68,0],p:[3.4,3.42,0],a:[4.9,-2.91,0]}}),
      stage('メタノールを加える','MesCO⁺ ＋ Me¹⁸OH',
        'まずアシリウムイオンを作り、その後にアルコールを加える。¹⁸O が攻撃するのは中央の炭素。',{show:['n','t','q']}),
      stage('アシル炭素への求核攻撃','MesCO⁺ ＋ Me¹⁸OH → MesC(=O)¹⁸O⁺HMe',
        'メタノールの O が結合し、三重結合の π 電子対の一つが O に戻る。炭素の周りは平面三角形になる。',{
          form:'c:n c=o',labels:{o:'O',n:'¹⁸O⁺'},flow:'n>c c#o>o',
          move:{r:[-1.62,.92,0],o:[1.48,.85,0],n:[0,-1.8,0],t:[-1.53,-2.72,.42],q:[1.16,-2.48,0]}}),
      stage('酸の再生','MesC(=O)¹⁸O⁺HMe ＋ HSO₄⁻ → MesCO¹⁸OMe ＋ H₂SO₄',
        'プロトンを失い、2,4,6-トリメチル安息香酸メチルが生じる。通常のフィッシャー経路と違い、アルコールが結合する前に水が離れる。',{
          break:'n:q',form:'a:q',labels:{a:'HSO₄',n:'¹⁸O'},move:{q:[3.46,-2.73,0]},flow:'a>q n:q>n'})
    ),'Mes = 2,4,6-(CH₃)₃C₆H₂。青緑はメタノールの ¹⁸O。');
  }

  function anion(){
    return legend(reaction('トリクロロ酢酸の脱炭酸',
      '三つの Cl の電子求引性が炭素上の負電荷を安定化する。プロトン源がある場合の経路を示す。条件によっては CCl₃⁻ から Cl⁻ が脱離し、ジクロロカルベンも生じうる。',
      {r:X('C',-1.8,0),i:atom('Cl',-2.65,1.53,-.6),j:atom('Cl',-2.65,-1.53,-.6),k:atom('Cl',-3.67,0,1.1),
       c:atom('C',0,0),o:atom('O',.88,1.5),x:atom('O',.88,-1.5),h:H(.23,-2.68),w:W('H₂O',-2.02,-3.94)},
      bonds+' r:i r:j r:k',
      stage('カルボキシ基の電離','CCl₃COOH ＋ H₂O ⇌ CCl₃COO⁻ ＋ H₃O⁺',
        '水が H⁺ を受け取り、トリクロロ酢酸イオンが生じる。負電荷は二つの O に分散している。',{
          break:'x:h',form:'w:h',labels:{x:'O⁻',w:'H₂O⁺'},move:{h:[-.78,-3.37,0]},flow:'w>h x:h>x'}),
      stage('結合電子対が炭素に残る','CCl₃COO⁻ → CCl₃⁻ ＋ CO₂',
        '加熱すると、C–C の電子対が Cl のついた炭素へ移る。同時に O の電子対が C=O を作り、直線状の CO₂ が離れる。',{
          break:'r:c',form:'c=x',labels:{r:'C⁻',x:'O'},flow:'r:c>r x>c:x',
          move:{c:[2.3,0,0],o:[2.3,1.72,0],x:[2.3,-1.72,0],w:[1,-3.6,0],h:[.04,-2.67,0]},unfoldIon:'w'}),
      stage('カルバニオンのプロトン化','CCl₃⁻ ＋ H₃O⁺ → CHCl₃ ＋ H₂O',
        '炭素に残った電子対で H⁺ と結合する。クロロホルムの炭素は、元のカルボキシ基の隣の炭素である。',{
          expandedIon:'w',break:'w:h',form:'r:h',labels:{r:'C',w:'H₂O'},move:{h:[-.51,-.31,.23]},flow:'r>h w:h>w'})
    ),'茶色の C はクロロホルムに残る炭素。');
  }

  function hunsdiecker(){
    return legend(reaction('銀塩の脱炭酸臭素化',
      '銀塩の炭素数は 3、生成するブロモエタンは 2。ここではラジカル対の再結合を示した。Et• が別の EtCOOBr から Br 原子を引き抜き、EtCOO• を再生する連鎖経路もある。',
      {r:X('Et',-2.5,0),c:atom('C',-.77,0),o:atom('O',.1,1.52),x:atom('O⁻',.1,-1.52),
       ag:atom('Ag⁺',1.52,1.93),b:atom('Br',2.35,-1.4,0,'trackedHalide'),d:atom('Br',4.1,-1.4)},
      'r:c c=o c:x b:d',
      stage('O–Br 結合の形成','EtCOOAg ＋ Br₂ → EtCOOBr ＋ AgBr',
        'カルボキシラートの酸素が Br₂ と反応し、次亜臭素酸アシルができる。もう一方の臭素は銀イオンと AgBr として沈殿する。',{
          break:'b:d',form:'x:b',labels:{x:'O',b:'Br',d:'Br⁻'},flow:'x>b b:d>d',
          move:{b:[1.82,-1.52,0],d:[4,1.4,0],ag:[2.56,1.4,0]}}),
      stage('O–Br 結合の均等開裂','EtCOOBr → EtCOO• ＋ Br•',
        'O と Br が電子を一つずつ受け取る。以後は一電子ずつの動きを片かぎ矢印で追う。',{
          hide:['ag','d'],break:'x:b',labels:{x:'O•',b:'Br•'},flow:'x:b>x x:b>b',oneElectron:true,
          move:{b:[1.15,-3.32,.3]}}),
      stage('CO₂ の放出','EtCOO• → Et• ＋ CO₂',
        'C–C の電子一つは Et に残り、もう一つは O の不対電子と対を作る。エチルラジカルが生じる。',{
          break:'r:c',form:'c=x',labels:{r:'Et•',x:'O'},flow:'r:c>r r:c>c:x x>c:x',oneElectron:true,
          move:{c:[1.68,.46,0],o:[1.68,2.16,0],x:[1.68,-1.24,0],b:[-1.08,-2.38,.33]}}),
      stage('臭素との結合','Et• ＋ Br• → EtBr',
        'エチルラジカルと臭素ラジカルが結合する。コルベ電解で二つのアルキル基が結合する場合と比べよう。',{
          form:'r:b',labels:{r:'Et',b:'Br'},flow:'r>r:b b>r:b',oneElectron:true,move:{b:[-1.15,-1.21,0]}})
    ),'Et = CH₃CH₂。青い Br は生成物に残る。AgBr はイオン対で示す。');
  }

  const net=(title,equation,detail,changes)=>stage(title,equation,detail,{summary:true,...changes});
  function deltaRing(){
    return legend(reaction('δ-ラクトンの生成',
      'δ 位の OH から六員環ができる。酸触媒による付加、プロトン移動、脱離の詳細は γ-ラクトンの模型と共通。環のひずみと鎖の配座の両方が環化に影響する。',
      {c:atom('C',.88,1.53),o:atom('O',1.7,3),x:atom('O',2.56,1.17),h:H(3.38,2.25),
       a:atom('CH₂',-.94,1.49),b:atom('CH₂',-1.83,0,.24),d:atom('CH₂',-.91,-1.55,.22),
       e:atom('CH₂',.88,-1.57,-.26),n:W('O',1.79,-3.08,-.2),p:H(3.07,-2.9)},
       'o=c c:x x:h c:a a:b b:d d:e e:n n:p',
       stage('末端を折り返す','HO(CH₂)₄COOH',
         'COOH の隣から α、β、γ、δ と数える。単結合の回転で末端の O がカルボニル炭素に近づく。',{
           move:{n:[2.52,-1,.7],p:[3.74,-.85,.94],x:[2.49,1.34,-.6]}}),
       net('分子内脱水の前後','5-ヒドロキシペンタン酸 ⇌ δ-バレロラクトン ＋ H₂O',
         '青緑の O が環に残る。四つの CH₂ とカルボニル炭素、O の合計で六員環となる。',{
           break:'c:x n:p',form:'c:n x:p',move:{n:[1.82,0,.1],x:[4.58,1.04,0],p:[5.31,-.05,0],h:[5.25,2.12,0]}})
    ),'青緑は環に入る O。縮合は総括変化で示す。');
  }

  // The same six ring atoms let the user follow lactide formation and opening.
  const lactideCore=()=>({
    c:atom('C',-1.65,.94),o:atom('O',-3.18,1.8),a:atom('CH',0,1.9,.1),m:atom('Me',0,3.49,.89),n:W('O',1.65,.94),
    d:atom('C',1.65,-.94),u:atom('O',3.18,-1.8),b:atom('CH',0,-1.9,-.1),k:atom('Me',0,-3.49,-.89),v:W('O',-1.65,-.94)
  });
  const halves='c=o c:a a:m a:n d=u d:b b:k b:v';
  function lactide(){
    const pair={...lactideCore(),x:atom('O',-2.86,-.3,-.3),h:H(-4.12,0,-.35),p:H(2.79,.36),
      y:atom('O',2.86,.3,-.3),q:H(4.12,0,-.35),s:H(-2.79,-.36)};
    for(const id of ['c','o','a','m','n','x','h','p'])pair[id].position[1]+=1.12;
    for(const id of ['d','u','b','k','v','y','q','s'])pair[id].position[1]-=1.12;
    return legend(reaction('乳酸からラクチドへ',
      '環状の二量体がラクチド。二段の縮合は結合の収支を表す。実際には乳酸のオリゴマーから分子内エステル交換で生成する経路もある。立体異性体は区別していない。',
      pair,halves+' c:x x:h n:p d:y y:q v:s',
      net('二分子をつなぐ','乳酸 2 分子 ⇌ 鎖状二量体 ＋ H₂O',
        '一方の COOH と他方のアルコール性 OH がエステル結合を作る。二量体には OH と COOH が一つずつ残る。',{
          break:'c:x v:s',form:'c:v x:s',
          move:{c:[-1.65,.94,0],o:[-3.18,1.8,0],v:[-1.65,-.94,0],a:[0,1.9,.1],b:[0,-1.9,-.1],
            x:[-4.6,0,0],h:[-5.5,.92,0],s:[-5.5,-.92,0]}}),
      net('二つ目のエステル結合で閉環','鎖状二量体 ⇌ ラクチド ＋ H₂O',
        '残る両端が反応する。環を一周すると –O–CH(Me)–C(=O)– が二組あり、外側の二つの Me は環の数に含めない。',{
          break:'d:y n:p',form:'d:n y:p',
          move:{...Object.fromEntries(Object.entries(lactideCore()).map(([id,a])=>[id,a.position])),
            y:[4.6,0,0],q:[5.5,-.92,0],p:[5.5,.92,0]}})
    ),'Me = CH₃。青緑の O はいずれも乳酸のアルコール性 OH に由来。');
  }

  function polymer(){
    // A folded trimer keeps every end group and both waters in the mobile frame.
    const unit=(i,coords)=>Object.fromEntries(['H','O','R','C','O','O','H'].map((label,j)=>
      ['hnrcoxp'[j]+i,atom(label,...coords[j],j===1?'water':label==='H'?'proton':undefined)]));
    const atoms={
      ...unit(0,[[-5.5,3,0],[-4.75,1.91,0],[-3.12,2.79,0],[-1.54,1.92,0],[-1.54,.22,0],[0,2.79,0],[0,4.1,0]]),
      ...unit(1,[[2.02,4.1,0],[2.02,2.79,0],[3.57,1.92,0],[5.13,2.79,0],[5.13,4.49,0],[6.69,1.92,0],[6.69,.62,0]]),
      ...unit(2,[[5.36,-2.71,0],[4.19,-2.05,0],[2.66,-2.94,0],[1.12,-2.05,0],[1.12,-.35,0],[-.42,-2.94,0],[-.42,-4.24,0]])
    };
    return legend(reaction('鎖状ポリエステルの生成',
      'n 分子が枝分かれのない一本の鎖を作ると、エステル結合は n−1 個、新たに生じる水も n−1 分子。単量体同士だけでなく鎖同士も反応できる。',
      atoms,[0,1,2].map(i=>'hN:nN nN:rN rN:cN cN=oN cN:xN xN:pN'.replaceAll('N',i)).join(' '),
      net('初めの縮合','単量体 2 分子 ⇌ 二量体 ＋ 水',
        '上の二分子をつなぐ。COOH の OH と隣のアルコール性 OH の H が水になる。青緑の O は鎖に残る。',{
          break:'c0:x0 n1:h1',form:'c0:n1 x0:h1',
          move:{x0:[-.35,5.16,0],p0:[-1.43,5.93,0],h1:[.77,5.89,0],
            n1:[0,2.79,0],r1:[1.56,1.92,.24],c1:[3.26,2.65,0],o1:[3.45,4.34,0],
            x1:[4.63,1.67,0],p1:[5.8,2.2,0]}}),
      net('末端でさらに縮合','二量体 ＋ 単量体 ⇌ 三量体 ＋ 水',
        '下の分子の OH が二量体の COOH と反応する。三量体にも OH と COOH が残り、水を除くと縮合が進む。',{
          break:'c1:x1 n2:h2',form:'c1:n2 x1:h2',
          move:{x1:[6.38,-.77,0],p1:[7.15,.34,0],h2:[7.09,-1.89,0],
            r1:[1.66,2.04,.18],c1:[3.04,1.26,0],o1:[4.4,2.3,0],n2:[2.94,-.56,0],
            r2:[1.54,-1.73,.24],c2:[-.04,-2.34,0],o2:[-.04,-.64,0],x2:[-1.58,-3.22,0],p2:[-1.58,-4.54,0]},
          via:{r2:[[2.22,-1.92,.16]]}})
    ),'R = (CH₂)₈。長い炭素鎖を省略し、三分子までの結合の変化を表示。');
  }

  function ringOpening(lactic){
    const base=lactic?lactideCore():{
      c:atom('C',-1.65,.94),o:atom('O',-3.18,1.8),a:atom('CH₂',-.4,2.24),
      n:atom('CH₂',1.35,1.99,.3),d:atom('CH₂',2.21,.49,.77),u:atom('CH₂',1.83,-1.27,.21),
      b:atom('CH₂',.2,-2.18,-.2),v:W('O',-1.65,-.94)};
    return legend(reaction('環状エステルの開環重合',
      '開始剤由来のアルコキシドを簡略化した模型。末端の O⁻ が次の環を開くと鎖が伸びる。実際の活性種は触媒や開始剤に依存する。縮合重合とは異なり、水は脱離しない。',
      {...base,r:atom('R′',-6.33,-1.58),z:X('O⁻',-4.83,-.71,.7)},
      (lactic?halves+' n:d':'c=o c:a a:n n:d d:u u:b b:v')+' c:v r:z',
      stage('鎖末端の付加','R′O⁻ ＋ 環状エステル → 四面体中間体',
        '鎖末端がカルボニル炭素を攻撃する。C=O の π 電子対は O に移り、環はまだ閉じている。',{
         form:'c:o c:z',labels:{o:'O⁻',z:'O'},move:{z:[-3.12,.14,1.19],r:[-4.64,-.77,1.32],o:[-2.67,2.24,-.98]},flow:'z>c c=o>o'}),
      stage('環内のアシル–O 結合が切れる',lactic?'R′O–C(=O)–CH(Me)–O–C(=O)–CH(Me)–O⁻':'R′O–C(=O)–(CH₂)₅–O⁻',
        (lactic?'ラクチド一環から乳酸単位が二つ':'ε-カプロラクトン一環から繰り返し単位が一つ')+'加わる。青緑の O が新たな反応末端になる。',{
          break:'c:v',form:'c=o',labels:{v:'O⁻',o:'O'},flow:'o>c:o c:v>v',
          move:{v:[-1.38,-2.73,0],z:[-3.23,.12,0],r:[-4.76,.98,0],o:[-1.65,2.68,0],a:[-.1,.05,.08],
            ...(lactic?{m:[-.1,1.85,.89],k:[1,-3.89,-.6],b:[.64,-2.13,-.04],v:[-1.07,-1.79,0],o:[-1.72,2.68,0],a:[-.1,.06,.08],c:[-1.65,.94,0],n:[1.5,.78,0],d:[2.1,-.93,0],u:[3.76,-1.2,0]}:{a:[-.12,.05,.17],o:[-1.73,2.68,-.9],z:[-3.17,.04,.32],n:[1.44,.93,.3],d:[2.93,.01,.4],u:[2.82,-1.8,.18],b:[1.2,-2.66,-.16],v:[-.42,-1.85,0]})}})
    ),'R′ は開始基または成長中の鎖。対イオンは省略。');
  }

  function oxalic(){
    return legend(reaction('シュウ酸の熱分解',
      '隣接する二つのカルボキシ基の片方が CO₂ として外れる。ギ酸から先の分解は条件によって変わる。ここでは脱水して CO が生じる場合を示す。',
      {a:atom('C',-.93,0),o:atom('O',-1.8,1.5),x:atom('O',-1.8,-1.5),q:H(-3.09,-1.48),c:atom('C',.93,0,0,'reactionCenter'),
       u:atom('O',1.8,1.5),v:atom('O',1.8,-1.5),h:H(.97,-2.55)},
      'a=o a:x x:q a:c c=u c:v v:h',
      net('ギ酸と二酸化炭素に分かれる','HOOC–COOH → HCOOH ＋ CO₂',
        '二つの炭素の間の結合が切れる。左の炭素はギ酸に、右の紫の炭素は CO₂ に入る。',{
          break:'a:c v:h',form:'a:h c=v',move:{h:[.48,0,0],c:[3,0,0],u:[3,1.7,0],v:[3,-1.7,0]}}),
      net('ギ酸の脱水が進む場合','HCOOH → CO ＋ H₂O',
        'ギ酸がさらに水を失うと一酸化炭素となる。CO を形式電荷を含むルイス構造で表した。',{
          break:'a:x a:h',form:'a#o x:h',labels:{a:'C⁻',o:'O⁺'},move:{a:[-.6,1.13,0],o:[-2.3,1.13,0],x:[-1.8,-1.6,0],h:[-.71,-2.33,0],q:[-2.88,-2.37,0]}})
    ),'紫の C は最初に CO₂ となる炭素。');
  }

  // In an anhydride an O closes the ring. In a ketone the ring is all carbon.
  function heatChain(n){
    const anhydride=n<4, size=anhydride?n+3:n+1;
    const name=['コハク酸','グルタル酸','アジピン酸','ピメリン酸'][n-2];
    const product=['無水コハク酸','無水グルタル酸','シクロペンタノン','シクロヘキサノン'][n-2];
    const ring=size===5?'五員環':'六員環';
    const rad=1.89/(2*Math.sin(Math.PI/size));
    const at=(i,f=1)=>[-f*rad*Math.sin(2*Math.PI*i/size),f*rad*Math.cos(2*Math.PI*i/size),0];
    const names=anhydride?['a',...Array.from({length:n},(_,i)=>'m'+i),'c']:['a',...Array.from({length:n},(_,i)=>'m'+i)];
    const coords={};
    names.forEach((id,i)=>{coords[id]=at(i+(anhydride?1:0));if(id.startsWith('m'))coords[id][2]=i%2?.25:-.25});
    if(anhydride)Object.assign(coords,{o:at(1,1+1.68/rad),c:at(-1),u:at(-1,1+1.68/rad),x:at(0)});
    else Object.assign(coords,{o:at(0,1+1.68/rad),c:[4.86,1,0],u:[4.86,2.7,0],x:[4.86,-.7,0]});
    const atoms={a:atom('C',-2.83,1.04),o:atom('O',-4.38,1.86),y:atom('O',-1.38,1.94),q:H(-1.36,3.24),
      c:atom('C',2.83,1.04,0,'reactionCenter'),u:atom('O',4.38,1.86),x:W('O',1.38,1.94),p:H(1.1,3.19)};
    const chain=['a'];
    for(let i=0;i<n;i++){
      const id='m'+i;
      chain.push(id);
      const pos=[
        [[-1,-.1],[1,-.1]],
        [[-1.91,-.58],[0,-1.32],[1.91,-.58]],
        [[-2.58,-.78],[-.94,-1.76],[.94,-1.76],[2.58,-.78]],
        [[-2.96,-.76],[-1.7,-2.1],[0,-2.76],[1.7,-2.1],[2.96,-.76]]
      ][n-2][i];
      atoms[id]=atom('CH₂',...pos,i%2?.32:-.32);
    }
    const end=chain.at(-1);
    const links=chain.slice(1).map((id,i)=>chain[i]+':'+id).join(' ');
    const approach=anhydride?{a:[-1.95,.57,0],o:[-3.59,.98,0],y:[-1.43,2.26,0],c:[1.95,.57,0],u:[3.59,.98,0],x:[.96,2.02,0],p:[-.14,2.82,0]}:
      {a:[-1.47,1.11,0],o:[-2.51,2.5,0],y:[-.03,1.93,0],c:[3.26,1.1,0],u:[4.9,1.59,0],x:[2,2.43,0],p:[.88,3.16,0],[end]:[1.47,.46,.3]};
    return legend(reaction(name+'の加熱',anhydride?
      '二つのカルボニル炭素がともに環に残る。間の CH₂ が '+n+' 個なので、橋渡しをする酸素と合わせて'+ring+'になる。':
      '高温でのケトン化を示す。カルボニル炭素が一つと CH₂ が '+n+' 個残るため、生成する環状ケトンは'+ring+'になる。温度や触媒で生成物は変わる。',
      atoms,links+' '+end+':c a=o a:y y:q c=u c:x x:p',
      stage('鎖を折り曲げて比べる','HOOC–(CH₂)'+('₀₁₂₃₄₅'[n])+'–COOH',
        anhydride?'両端の COOH が近づく。青緑の O を介して閉じると、どの原子が環に残るかを考える。':'酸無水物なら七員環以上になる。代わりに左端の炭素と右の COOH の隣の炭素が結合する場合を追う。',{move:{...approach,q:anhydride?[-2.52,3,0]:[-.76,3.11,.1]}}),
      net(anhydride?'脱水して環状酸無水物に':'脱水・脱炭酸して環状ケトンに',name+' → '+product+' ＋ H₂O'+(anhydride?'':' ＋ CO₂'),
        anhydride?'水が一分子外れる。二つの C=O の間に O が入った –CO–O–CO– を見つけよう。':'紫の C は CO₂ に入る。残った炭素同士で環を閉じる。複数段階をまとめた原子の収支を示している。',{
          break:'a:y x:p'+(anhydride?'':' '+end+':c'),form:'y:p '+(anhydride?'a:x':'a:'+end+' c=x'),
          move:{...coords,y:[-3.45,3.44,0],p:[-2.36,4.22,0],q:[-4.54,4.22,0]}})
    ),'紫の C の行き先を比較。青緑は右側の OH の酸素。');
  }


  // Default projections leave room for both the transferring H and the arrows.
  function dehydration(){
    return legend(reaction('アセトアミドの脱水',
      '第一級アミドからニトリルを作る。脱水剤による活性化を省き、結合の変化を追う。単に加熱すれば必ず進む反応ではない。',
      {r:X('Me',-1.55,-.9),c:atom('C',0,0),o:atom('O',0,1.75),n:atom('N',1.56,-.9),p:H(2.69,-.25),q:H(1.56,-2.2)},
      'r:c c=o c:n n:p n:q',
      net('イミド酸型で表す','MeC(=O)NH₂ ⇌ MeC(OH)=NH',
        '一方の H が O に移った互変異性体を使うと、脱水前後の原子の対応が分かる。実際の中間体は脱水剤により異なる。',{
          break:'n:p',form:'o:p c:o c=n',move:{p:[1.12,2.38,0]}}),
      net('三重結合を作る','MeC(OH)=NH → MeC≡N ＋ H₂O',
        'C–O 結合が切れ、C=N が C≡N になる。水は差し引きで失われる原子をまとめて示したもの。',{
          break:'c:o n:q',form:'c#n o:q',move:{r:[-1.8,-.55,0],c:[0,-.55,0],n:[1.65,-.55,0],q:[-1.12,2.38,0]},via:{q:[[-2.9,-1.9,1],[-2.9,1,1]]}})
    ),'Me = CH₃。脱水剤の例は P₂O₅。');
  }

  function amideLink(poly){
    const name=poly?'ナイロン 66 のアミド結合':'ベンズアニリドの生成';
    return legend(reaction(name,poly?'ジカルボン酸とジアミンの反応点を一組だけ取り出した。残った両端でも同じ縮合が進む。':'安息香酸とアニリンの混合物を加熱し、水を除くとアミドができる。',
      {...acid(poly?'R¹':'Ph'),n:atom('N',4.5,-.88),a:H(3.4,-1.58),b:H(4.5,.42),s:X(poly?'R²':'Ph',6.02,-1.76)},
      bonds+' n:a n:b n:s',
      net('二つの分子をつなぐ',poly?'–COOH ＋ H₂N– → –CONH– ＋ H₂O':'PhCOOH ＋ PhNH₂ → PhCONHPh ＋ H₂O',
        '塩の形成やプロトン移動を省いた総変化。カルボニル炭素と N の間に結合ができ、N 上の H が一つ残る。',{
          break:'c:x n:a',form:'c:n x:a',move:{x:[4.56,1.61,0],h:[3.46,2.26,0],a:[5.66,2.26,0],n:[1.52,-.88,0],b:[1.52,-2.17,0],s:[3.04,0,0]},
          via:{a:[[5.9,-.38,1.2]],b:[[2.58,-1.5,1.1]]}})
    ),poly?'左の R¹ は HOOC–(CH₂)₄–、右の R² は –(CH₂)₆–NH₂。':'Ph = C₆H₅。二つのフェニル基は生成物に残る。');
  }

  function lithiumCO2(excess){
    const atoms={r:X('Ph',-2.5,-1.67),k:X('Li',-3.78,-.55),c:atom('C',0,0),o:atom('O',0,1.74),x:atom('O',0,-1.74),
      p:hidden(H(2.66,-.2))};
    const steps=[stage('CO₂ に付加する','PhLi ＋ CO₂ → PhCOOLi',
      'フェニル基が CO₂ の炭素に結合し、安息香酸リチウムができる。ここまでの反応は両経路に共通する。',{
        break:'r:k',form:'r:c c:x',move:{r:[-1.55,-.9,0],x:[1.54,-.88,0],k:[3.21,-1.44,0]},
        via:{k:[[-1,-3.2,1]]},labels:{k:'Li⁺',x:'O⁻'},flow:'r:k>c c=x>x'})];
    if(excess){
      Object.assign(atoms,{b:hidden(X('Ph',.16,-3.4)),l:hidden(X('Li',-1.58,-3.55)),q:hidden(H(1.1,2.38))});
      steps.push(net('さらに PhLi が残る場合','PhCOOLi ＋ PhLi', '酸で処理する前に、残った PhLi がカルボキシラートに近づく。',{show:['b','l']}),
        stage('二つ目のフェニル基が付加する','PhCOOLi ＋ PhLi → Ph₂C(OLi)₂',
          'カルボニルの π 電子対が O に移る。二つの O がともに負電荷をもつ。',{
            break:'b:l',form:'b:c c:o',labels:{l:'Li⁺',o:'O⁻'},flow:'b:l>c c=o>o',
            move:{b:[0,-1.93,1.3],r:[-1.57,-.38,-.7],x:[1.57,-.38,-.7],l:[-1.97,1.98,0]},via:{l:[[-3.4,-.7,1]]}}),
        net('水で処理する','Ph₂C(OLi)₂ ＋ 2 H₂O → Ph₂C(OH)₂ ＋ 2 LiOH',
          '二つの酸素がプロトンを受け取る。模型では LiOH を省略した。',{hide:['k','l'],show:['p','q'],form:'x:p o:q',labels:{x:'O',o:'O'},move:{p:[2.68,.25,-.7]}}),
        net('ケトンが生じる','Ph₂C(OH)₂ ⇌ Ph₂CO ＋ H₂O','水が外れるとベンゾフェノンになる。二つの Ph の間にある炭素が CO₂ に由来する。',{
          break:'c:x o:q',form:'c=o x:q',move:{...flat,b:[1.55,-.9,0],x:[3.84,1.03,0],p:[4.95,1.69,0],q:[2.73,1.69,0]}}));
    }else steps.push(net('酸性に戻す','PhCOOLi ＋ H₃O⁺ → PhCOOH ＋ Li⁺ ＋ H₂O','PhLi が残っていない段階で酸性にすると、安息香酸が得られる。酸から移る H だけを示す。',{
      hide:['k'],show:['p'],form:'x:p',labels:{x:'O'}}));
    return legend(reaction(excess?'ケトンを生じる副反応':'有機リチウム試薬のカルボキシル化',
      'CO₂ が十分にあれば酸を得やすい。PhLi が局所的に過剰だと、さらに付加してケトンが生じる場合がある。',
      atoms,'r:k c=o c=x'+(excess?' b:l':''),...steps),'Ph = C₆H₅。Li⁺ の配位は省略。');
  }

  const camera={
    tertiary:[.05,-.08],acylium:[0,0],lactide:[0,0],pla:[.03,.03],pcl:[.05,.05],
    ionization:[.12,.08],hvz:[.6,.2],fischer:[.06,-.1],lactone:[.05,-.2],
    amide:[.05,.05],chloride:[.8,-.3],protonation:[.05,.08],lithium:[.1,0],
    lah:[.05,.1],borane:[.3,-.2],'beta-keto':[0,-.2],kolbe:[0,0],nitrile:[.4,.2],
    alkylation:[0,.2],carbonation:[.05,.08]
  };
  const build={
    dehydration,anilide:()=>amideLink(false),nylon:()=>amideLink(true),
    'li-acid':()=>lithiumCO2(false),'li-ketone':()=>lithiumCO2(true),
    tertiary,
    acylium,
    delta:deltaRing,
    lactide,
    condensation:polymer,
    pla:()=>ringOpening(true),
    pcl:()=>ringOpening(false),
    anion,
    hunsdiecker,
    oxalic,
    malonic:()=>decarboxylation(true),
    succinic:()=>heatChain(2),
    glutaric:()=>heatChain(3),
    adipic:()=>heatChain(4),
    pimelic:()=>heatChain(5),
    ionization,hvz,fischer:()=>esterification(false),lactone:()=>esterification(true),
    amide:amidation,chloride,protonation,lithium,lah:()=>reduce(false),borane:()=>reduce(true),
    'beta-keto':decarboxylation,kolbe,nitrile,alkylation,carbonation};
  return acidCatalog.filter(item=>item.slug).map(item=>({
    ...build[item.slug](),slug:item.slug,name:item.title,section:item.group,
    viewAngle:{yaw:(camera[item.slug]??[.04,.06])[0],pitch:(camera[item.slug]??[.04,.06])[1]}
  }));
})();
