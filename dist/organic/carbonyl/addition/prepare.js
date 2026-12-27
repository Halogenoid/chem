'use strict';
(() => {
  const {A,H,B,N,C,S,M,add,overall}=Ch10;
  function aryl(id) {
    const ac=id==='acylal',tri=id==='mesitylene',ket=id==='ethyl',br=id==='bromo',group=br?'Ar':ket?'Ph':'Ar',r=ket?'Me':'H';
    const atoms={a:A(group,-1.67,-.94),c:C('C',0,0),r:A(r,1.67,-.94),h:H(-.83,1.14,.97),k:H(.88,1.03,-.98),o:hidden(A('O',0,3.11)),
      ...(br?{x:hidden(N('Br',-1.82,2.75,.77)),y:hidden(N('Br',1.91,2.75,-.77))}:{})};
    if(ac)return {...M(id,'p-ニトロトルエン｜二酢酸エステル経由',
      {...atoms,x:hidden(N('OAc',-2.2,2.4,.66)),y:hidden(N('OAc',2.2,2.4,-.66))},'a:c c:r c:h c:k',
      overall('側鎖を二酢酸エステルに変える','ArCH₃ → ArCH(OAc)₂',
        'この反応では CrO₃ と無水酢酸を用いる。アルデヒドに相当する部分を、同じ炭素に二つのアセトキシ基がついた形で得る。',{
          break:'c:h c:k',form:'c:x c:y',hide:['h','k'],show:['x','y'],move:{x:[-1.18,1.26,1.1],y:[1.23,1.26,-1.1]}}),
      overall('酸性で加水分解する','ArCH(OAc)₂ ＋ H₂O → ArCHO ＋ 2 AcOH',
        '二つのアセトキシ基が外れ、同じベンジル位の炭素がアルデヒドの炭素になる。芳香環のニトロ基は残る。',{
          break:'c:x c:y',form:'c=o',show:['o'],hide:['x','y'],move:{o:[0,1.88,0]}})),
        modelKey:'Ar = p-NO₂C₆H₄、OAc = OCOCH₃。紫はベンジル位。',note:'p-ニトロベンズアルデヒドを得る経路。図は側鎖の正味の変化で、副生成物と酸素原子の由来は示していない。'};
    if(tri)return {...M(id,'メシチレンから 3,5-ジメチルベンズアルデヒド',atoms,'a:c c:r c:h c:k',
      overall('三つの等価なメチル基の一つを酸化','C₆H₃(CH₃)₃ → (CH₃)₂C₆H₃CHO',
        '1,3,5-トリメチルベンゼンの側鎖の一つが CHO に変わる。残る二つのメチル基は CHO に対してどちらもメタ位になる。',{
          break:'c:h c:k',form:'c=o',hide:['h','k'],show:['o'],move:{o:[0,1.88,0]}})),modelKey:'Ar = 3,5-(CH₃)₂C₆H₃。紫は酸化された側鎖の炭素。'};
    return M(id,br?'側鎖のハロゲン化と加水分解':ket?'エチルベンゼンからケトン':'o-キシレンからアルデヒド',
      atoms,'a:c c:r c:h c:k',
      ...(br?[overall('ベンジル位を二度臭素化','p-BrC₆H₄CH₃ → p-BrC₆H₄CHBr₂','光または加熱で側鎖の H を二つ Br に置き換える。芳香環に直接ついた Br は残る。',{
        break:'c:h c:k',form:'c:x c:y',move:{x:[-1.03,1.23,1.1],y:[1.14,1.19,-1.05]},hide:['h','k'],show:['x','y']})]:[]),
      overall(br?'加水分解して C=O へ':'ベンジル位の酸化',br?'p-BrC₆H₄CHBr₂ → p-BrC₆H₄CHO':ket?'PhCH₂Me → PhCOMe':'o-MeC₆H₄Me → o-MeC₆H₄CHO',
        br?'同じ炭素に二つのハロゲンをもつ中間体を加水分解し、アルデヒドに変換する。':ket?'ベンゼン環に隣接する炭素の二つの H が失われ、両側の炭素との結合を保ってケトンになる。':'二つのメチル基のうち片方だけをアルデヒドまで酸化した例。条件によってはさらに酸化される。',{
          form:'c=o',break:br?'c:x c:y':'c:h c:k',hide:br?['x','y']:['h','k'],show:['o'],move:{o:[0,1.88,0]}}));
  }
  add('aryl','紫はベンジル位の炭素。Ar は置換アリール基、Ph = C₆H₅、Me = CH₃。',
    'もとのベンジル位の炭素がそのままカルボニル炭素になる。この反応では炭素骨格が保たれる。',[aryl('methyl'),aryl('mesitylene'),aryl('ethyl'),aryl('acylal'),aryl('bromo')],{
    question:'アルデヒドとケトンのどちらになるか',lead:'側鎖が Ar–CH₃ なら酸化後に H が一つ残る。Ar–CH₂R なら二つの炭素置換基が残る。強い酸化条件では側鎖が開裂することもある。',
    rows:[['酸化を途中で止める工夫','別の経路では、まず Ar–CH(OAc)₂ をつくり、加水分解して Ar–CHO を得る。'],['別の合成法','芳香環へのアシル基の導入には Friedel–Crafts アシル化も利用できる。']]
  },'出発物質');
  function alkene(branched) {
    return M(branched?'branch':'linear',branched?'アルケン｜分岐アルデヒド':'アルケン｜直鎖アルデヒド',
      {a:A('CH',-1,0),b:A('CH₂',1,0),l:A('R',-2.54,-.91),c:C('C⁻',3.05,2.06),o:A('O⁺',4.67,3.07),
        h:H(-.49,3.27,.79),p:H(.89,3.27,.79)},'l:a a=b c#o h:p',
      overall('ヒドロホルミル化',branched?'RCH=CH₂ ＋ CO ＋ H₂ → RCH(CHO)CH₃':'RCH=CH₂ ＋ CO ＋ H₂ → RCH₂CH₂CHO',
        'CO の炭素が新しい –CHO の炭素になる。触媒サイクルを省略し、H とホルミル基のつく位置を示す。',{
          labels:{c:'C',o:'O'},form:'a:b c=o c:p '+(branched?'a:c b:h':'b:c a:h'),break:'h:p',
          move:branched?{c:[-1.73,1.74,-.12],o:[-3.55,2.04,-.16],p:[-.93,3.03,.23],h:[1.81,1.18,.57]}:
            {c:[1.95,1.55,.09],o:[3.78,1.49,.03],p:[1.22,2.92,.11],h:[-1.57,1.29,1.04]},
          via:branched?{o:[[.09,5.02,-.31]],c:[[.69,3.27,-.29]],h:[[1.28,1.38,1.33]],p:[[1.89,4.43,.31]]}:undefined,motionMs:3500}));
  }
  const alkyne=M('alkyne','アルキン｜プロピンの水和',
    {r:A('Me',-3.64,0),c:C('C',-1.78,0),a:A('CH',.03,0),x:A('O',-2.11,3.17,.21),j:H(-3.39,3.78,.46),s:hidden(B('H₂O',-5.42,3.27,.26)),h:H(-.82,3.39,.24),w:hidden(B('H₂O⁺',3.72,-2.89)),p:hidden(H(2.44,-2.45))},'r:c c#a x:h x:j w:p',
    overall('水和でエノールが生じる','CH₃C≡CH ＋ H₂O → CH₃C(OH)=CH₂','酸性条件で Hg²⁺ を触媒として水和する。図では触媒との結合を省き、OH の入る位置を示す。',{
      form:'c=a x:c a:h',break:'x:h',move:{r:[-3.17,-1.17,0],x:[-2.22,1.76,0],j:[-3.51,2.21,.11],h:[.93,1.16,.04]},show:['w','p']}),
    S('エノールのプロトン化','CH₃C(=OH⁺)CH₃','C=C の電子対が H₃O⁺ から H を受け取り、O の電子対で C=O ができる。',{
      form:'x=c c:a a:p',break:'w:p',move:{p:[.97,-1.14,.46]},labels:{x:'O⁺',w:'H₂O'},flow:'x>c=x c=a>p p:w>w',show:['s']}),
    S('ケト形に戻る','CH₃COCH₃　アセトン','酸素から水へプロトンが移り、H₃O⁺ が再生する。',{
      labels:{x:'O',s:'H₂O⁺'},move:{j:[-4.29,2.77,.46]},break:'x:j',form:'s:j',flow:'s>j x:j>x'}));
  add('unsaturated','紫は生成物のカルボニル炭素。R はアルキル基、Me = CH₃。','ヒドロホルミル化は炭素数を一つ増やす。アルキンの水和では炭素数が変わらない。',[alkene(false),alkene(true),alkyne],{
    question:'新しい C=O の炭素はどこから来たか',lead:'アルケンのヒドロホルミル化では CO に由来する。アルキンの水和では三重結合の炭素の一つが C=O になる。',
    rows:[['末端アルケン','ホルミル基のつく位置で直鎖と分岐の二通りがある。この例では直鎖が主生成物。'],['アルコールから','第一級アルコールの酸化でアルデヒド、第二級からケトンを得る。詳しい機構は関連反応から確認できる。']]
  },'経路');

  const chloride={r:A('Ar',-1.68,-.95),c:C('C',0,0),o:A('O',0,1.83),x:A('Cl',1.68,-.95)};
  const bonds='r:c c=o c:x';
  function acyl(id) {
    const excess=id==='excess';
    const rosen=id==='rosenmund',cu=id==='cuprate',yn=id==='alkynyl',cd=id==='cadmium';
    const m=rosen?'H':cu?'BuCu':yn?'Na⁺':cd?'CdCl':'AlL₃⁻',n=cu?'Bu':yn?'C⁻':cd?'Ph':'H';
    const title={rosenmund:'Rosenmund 還元｜アルデヒド',al:'かさ高いヒドリド｜アルデヒド',excess:'ヒドリド過剰｜アルコールまで',cuprate:'有機銅｜ケトン',alkynyl:'アセチリド｜アルキニルケトン',cadmium:'有機カドミウム｜ケトン'}[id];
    const atoms={...chloride,m:B(m,4.51,2.18,1),n:N(n,2.88,1.97,1.39),
      ...(yn?{a:N('C',4.32,3.02,1.4),b:A('R′',5.86,4.13,1.4),m:B('Na⁺',5.07,-.44,.15)}:{}),
      ...(cd||cu||yn?{r:A('R',-1.68,-.95)}:{}),
      ...(cu?{li:B('Li⁺',6.1,-1.56),m:B('BuCu⁻',4.51,2.18,1)}:{}),
      ...(id==='al'||excess?{r:A('C₆H₄',-1.86,-.95),cn:A('NC',-3.99,-2.13)}:{}),
      ...(excess?{q:hidden(B('AlL₃⁻',4.07,2.21,1.23)),h:hidden(N('H',2.45,1.59,1.12)),
        w:hidden(B('OH',2.59,3.53,.37)),p:hidden(H(1.22,3.55,.15))}:{})};
    const eq=cu?'RCOCl ＋ Bu₂CuLi → RCOBu ＋ BuCu ＋ LiCl':cd?'RCOCl ＋ PhCdCl → RCOPh ＋ CdCl₂':yn?'RCOCl ＋ NaC≡CR′ → RCOC≡CR′ ＋ NaCl':rosen?'ArCOCl ＋ H₂ → ArCHO ＋ HCl':'p-NC–C₆H₄–COCl → p-NC–C₆H₄–CHO';
    if(cu||cd||rosen) return M(id,title,atoms,bonds+' n:m',
      overall(rosen?'酸塩化物の水素化':'アシル炭素への炭素基の導入',eq,
        rosen?'活性を抑えた Pd/BaSO₄ 触媒を用い、アルデヒドからアルコールへの過還元を抑える。':
        '塩素が炭素基で置き換わり、ケトンができる。金属周辺の配位構造は省略し、移動する基の行き先を示す。',{
          move:{n:[1.59,-.94,.09],x:[4.04,-1.07,.43],m:[4.94,.13,.59]},break:'n:m c:x',form:cu?'c:n':'c:n m:x',...(cu?{labels:{x:'Cl⁻',m:'BuCu'}}:{ }),
          via:{n:[[2.09,.64,1.35]]}}));
    const follow=excess?[
      S('残った試薬とアルデヒド','p-NC–C₆H₄–CHO ＋ LiAlH(O-t-Bu)₃',
        'ここまではアルデヒドで止める経路と同じ。試薬が過剰に残る場合は、生成したアルデヒドもゆっくり還元される。',{exchange:true,hide:['m','x'],show:['q','h']}),
      S('二つ目のヒドリドが付加','p-NC–C₆H₄–CH₂O⁻','この段階の C=O には Cl がない。前のような脱離は起こらず、O⁻ が残る。',{
        break:'q:h',form:'c:h c:o',flow:'q:h>c c=o>o',labels:{q:'AlL₃',o:'O⁻'},
        move:{h:[1.32,.48,1.27],n:[1.16,-1.02,-.9],o:[-.06,1.81,-.64]}}),
      S('水で後処理','アルコキシド ＋ H₂O','左端のニトリル基はこの例では変化していない。',{exchange:true,hide:['q'],show:['w','p']}),
      S('第一級アルコールの生成','p-NC–C₆H₄–CH₂OH','水から H を受け取り、アルデヒドの炭素がヒドロキシメチル基の炭素になる。',{
        break:'w:p',form:'o:p',flow:'o>p w:p>w',labels:{o:'O',w:'OH⁻'},move:{p:[1.26,2.43,-.48]}})
    ]:[];
    return M(id,title,atoms,bonds+(yn?' n#a a:b':' n:m r:cn')+(excess?' q:h w:p':''),
      S('アシル炭素への求核付加',yn?'R′C≡C⁻ の炭素が付加':'LiAlH(O-t-Bu)₃ から H が移る',
        yn?'アセチリドの負電荷をもつ端が攻撃する。三重結合は残る。':'かさ高いアルコキシ基をもつアルミニウム試薬からヒドリドが移る。L = O-t-Bu。',{
          form:'c:o c:n',break:yn?'':'n:m',flow:yn?'n>c c=o>o':'n:m>c c=o>o',
          move:{n:[1.21,.7,1.29],o:[-.31,1.66,-.56],x:[1.44,-.92,-.79],...(yn?{a:[2.46,1.4,2.58],b:[3.71,2.1,3.87]}:{})},
          labels:{o:'O⁻',...(yn?{n:'C'}:{m:'AlL₃'})}}),
      S('塩化物イオンの脱離',eq,'酸素が C=O を再生し、Cl⁻ が外れる。'+(yn?'生成物は三重結合に隣接したケトン。':'さらに還元されると第一級アルコールになる。'),{
        form:'c=o',break:'c:x',flow:'o>c=o c:x>x',labels:{x:'Cl⁻',o:'O'},
        move:{o:[0,1.82,0],n:[1.62,-.93,.05],x:[2.36,-3.17,-.55],...(yn?{a:[3.24,-1.86,.1],b:[4.86,-2.79,.15]}:{})}}),...follow);
  }
  // Both branches share the ionisation and π-addition frames.
  function acylAlkene(trap) {
    const atoms={
      c:C('C',-4.13,-1.11,.52),o:A('O',-4.37,-2.97,.59),r:A('R',-5.64,-.04,.56),
      x:A('Cl',-2.44,-.37,.81),al:B('AlCl₃',-.77,-3.51,-.32),
      a:N('C',.34,.05,.07),h:H(-.15,-1.44,-.51),b:N('CH',2.26,.05,.06),
      j:A('CH₂',2.84,1.87,.25),k:A('CH₂',1.31,2.92,-.28),v:A('CH₂',-.26,1.87,.24)
    };
    return M(trap?'capture':'eliminate',trap?'シクロペンテン①｜Cl⁻ が付加':'シクロペンテン②｜H⁺ が脱離',
      atoms,'c=o c:r c:x a=b a:h b:j j:k k:v v:a',
      S('酸塩化物を活性化','RCOCl ＋ AlCl₃','ルイス酸 AlCl₃ が Cl の孤立電子対を受け取る。C–Cl 結合が切れやすくなる。',{
        form:'x:al',flow:'x>al',labels:{x:'Cl⁺',al:'AlCl₃⁻'},
        move:{al:[-1.84,-2.42,.24],x:[-2.29,-.55,.59]}}),
      S('アシリウムイオンの生成','R–C⁺=O ↔ R–C≡O⁺','C–Cl 結合の電子対が Cl に移る。図ではアシリウムイオンの炭素に正電荷を置いた共鳴式を使う。',{
        break:'c:x',flow:'c:x>x',labels:{x:'Cl',c:'C⁺'},
        move:{r:[-4.69,1.36,.79],c:[-3.25,.12,.68],o:[-1.86,-1.18,.54],x:[-.68,-3.22,-.49],al:[1.46,-3.75,-.62]},
        via:{x:[[-1.19,-1.84,-.36]],al:[[-.27,-3.81,-.31]]}}),
      S('共通の中間体を作る','C=C ＋ RCO⁺ → β-カルボカチオン',
        '環の π 電子対がアシル炭素に向かい、C–C 結合ができる。正電荷のある β 炭素に Cl が付くか、隣の α 炭素から H が外れるかで分かれる。',{
          form:'a:c a:b',flow:'a=b>c',labels:{b:'CH⁺',c:'C'},
          move:{c:[-1.48,-.47,1.14],o:[-2.17,-2.18,1.13],r:[-2.83,.88,1.23],
            h:[.78,-1.41,-.98],x:[2.84,-2.42,-1.14],al:[4.57,-3.41,-.92]},
          via:{x:[[1.46,-3.14,-.69]],al:[[3.63,-4.29,-.63]]},motionMs:3350}),
      trap?S('経路①｜Cl が β 位を捕捉','β-クロロケトン ＋ AlCl₃',
        'この低温条件では、AlCl₄⁻ から Cl が β 炭素に渡る。図ではアシル基と Cl を環の反対側に示している。',{
          break:'x:al',form:'x:b',flow:'x:al>b',labels:{al:'AlCl₃',b:'CH'},
          move:{x:[3.24,-1.31,-1.07],al:[5.19,-3.43,-.67]}}):
        S('経路②｜α-H が外れる','α,β-不飽和ケトン ＋ HCl ＋ AlCl₃',
          'α 位の H が引き抜かれ、C–H 結合の電子対が C=C を作る。カルボニル基と環の二重結合が共役する。',{
            break:'a:h x:al',form:'a=b x:h',flow:'x:al>h a:h>a=b',labels:{al:'AlCl₃',b:'CH'},
            move:{h:[1.38,-2.56,-.63],x:[2.96,-2.96,-.66],al:[5.73,-3.39,-.83],
              c:[-1.26,-.97,.04],o:[-1.24,-2.83,.09],r:[-2.94,-.04,.03]}}));
  }
  const acetylene={...M('acetylene','アセチレンへの付加｜β-クロロエノン',
    {r:A('R',-4.3,-.94),c:C('C',-2.63,0),o:A('O',-2.63,1.77),x:N('Cl',-.96,-.94),a:A('CH',2.3,.3),b:A('CH',4.12,.3)},
    'r:c c=o c:x a#b',overall('三重結合にアシル基と Cl が付加','RCOCl ＋ HC≡CH → RCOCH=CHCl',
      'アセチレンの一方の炭素がアシル炭素と、もう一方が Cl と結合する。生成物には C=C が残る。図では E/Z を指定しない。',{
        break:'c:x',form:'c:a a=b b:x',move:{a:[-.95,-.94,0],b:[.71,.02,0],x:[2.43,-.95,0]},via:{x:[[.6,-2.16,.86]]}})),
    modelKey:'紫はアシル炭素、橙は Cl。R は炭化水素基。',note:'中性のアセチレンへの付加と、アセチリドによるアシル置換を比較する。後者では三重結合が残る。'};
  add('acyl','紫はアシル炭素。橙は新しく結合する基。Ar はアリール基、Bu = n-ブチル。',
    'RCOCl の Cl が H に置き換わればアルデヒド、炭素基ならケトンになる。アルケンの二例は同じ中間体から分かれる。',[acyl('rosenmund'),acyl('al'),acyl('excess'),
      {...Ch10Cases.amideAldehyde(),modelKey:'紫はアシル炭素、橙はアニリン由来の N。Ar はアリール基、Ph = C₆H₅。',note:'アミドからイミンまでは正味の変化。加水分解でアルデヒドに入る O は水に由来する。'},
      acyl('cuprate'),acyl('alkynyl'),acyl('cadmium'),acylAlkene(true),acylAlkene(false),acetylene],{
    question:'なぜケトンやアルデヒドで止められるか',lead:'生成物も C=O をもつため、反応性の高い還元剤や有機金属試薬では次の付加まで進みうる。求める段階に合わせて試薬を選ぶ。',
    rows:[['Rosenmund 還元','アシル基をアルデヒドまで還元する。かさ高いヒドリドを使う方法もある。'],['有機銅試薬','酸塩化物とは反応しても、生成したケトンには低温では付加しにくい。'],['不飽和結合への付加','アルケンの例では同じカチオンから β-クロロケトンと不飽和ケトンが生じうる。アセチレンに付加すると RCOCH=CHCl になる。'],['芳香族酸塩化物','アミド、イミドイルクロリド、イミンを経て加水分解し、ArCHO にする経路もある。']]
  },'試薬と生成物');
  function cyano(grig) {
    const water=Ch10.hydrolysis(true,grig?'ArC(=O)R　ケトン':'ArCHO　アルデヒド');
    const atoms={
      r:A('Ar',-1.99,0),c:C('C',0,0),n:A('N',1.91,0),
      ng:grig?hidden(H(3.06,2.82,.47)):H(2.89,2.36,.23),
      l:grig?N('R',-.64,-2.95,.58):hidden(N('H',-1.51,-3.08,.32)),
      m:B(grig?'MgBr':'Cl',grig?1.42:.97,grig?-3.07:2.79,.61),
      ...(grig?{mw:hidden(B('OH',4.43,3.45,.63))}:{}),...water.atoms
    };
    const addition=grig?[
      S('ニトリルに一度付加','ArC≡N ＋ RMgBr → ArC(R)=N–MgBr',
        'R–Mg 結合の電子対がニトリル炭素に向かい、C≡N の π 電子対が N に移る。イミンのマグネシウム塩ができる。',{
          form:'c=n c:l n:m',break:'l:m',flow:'l:m>c c#n>n n>m',
          move:{r:[-1.13,1.59,.02],l:[-1.21,-1.48,-.13],m:[3.08,-1.69,.43]}}),
      S('水で後処理する','ArC(R)=N–MgBr ＋ H₂O','N にプロトンを渡す水が近づく。残った Grignard 試薬もここで失活する。',{show:['ng','mw']}),
      S('イミンを遊離させる','ArC(R)=NH ＋ MgBrOH','N が水の H を受け取る。Mg 塩の配位は簡略化している。',{
        break:'n:m mw:ng',form:'n:ng mw:m',flow:'n:m>ng mw:ng>mw mw>m',
        move:{ng:[2.83,1.53,.07],mw:[5.27,1.84,.44],m:[5.09,-.18,.56]},motionMs:3100})
    ]:[
      S('ニトリルのプロトン化','ArC≡N ＋ HCl → ArC≡NH⁺ ＋ Cl⁻','HCl に由来する H が N に結合する。',{
        break:'ng:m',form:'n:ng',flow:'n>ng ng:m>m',labels:{n:'N⁺',m:'Cl⁻'},
        move:{ng:[3.38,0,0],m:[-.27,2.43,.46]}}),
      S('Cl⁻ が炭素に付加','ArC(Cl)=NH','Cl⁻ が炭素を攻撃し、三重結合の π 電子対が N に戻る。この経路ではイミドイルクロリドが生じる。',{
        form:'c=n c:m',labels:{m:'Cl',n:'N'},flow:'m>c c#n>n',
        move:{ng:[2.83,1.53,.07],m:[-1.13,1.58,.36],r:[-1.21,-1.48,-.13]}}),
      overall('SnCl₂ による還元','ArC(Cl)=NH ＋ H⁺ ＋ 2 e⁻ → ArCH=NH ＋ Cl⁻',
        'Sn(II) による還元を半反応式で示す。塩の状態を省き、Cl が H に置き換わる正味の変化を追う。',{
          break:'c:m',form:'c:l',hide:['m'],show:['l'],labels:{m:'Cl⁻'},
          move:{m:[-3.52,2.89,.63],l:[-1.21,-1.48,-.13],r:[-1.13,1.59,.02]},
          via:{r:[[-2.39,.04,-.36]]},motionMs:3200})
    ];
    if(grig) water.steps[0].hide=['m','mw'];
    return M(grig?'grignard':'stephen',grig?'Grignard 試薬｜ケトン':'Stephen 還元｜芳香族アルデヒド',
      atoms,'r:c c#n '+(grig?'l:m mw:ng':'ng:m')+water.bonds,...addition,...water.steps);
  }
  add('cyano','紫はニトリル炭素。Ar はアリール基。窒素を含む中間体に注目する。',
    'ニトリルをイミンの段階に変換してから加水分解する。窒素は最終生成物のカルボニル基には残らない。',[cyano(true),cyano(false)],{
    question:'グリニャール試薬を使ってもケトンで止まる理由',lead:'ケトンが現れるのは水による後処理の段階。このとき試薬はすでに失活しているため、新たな C=O に再び付加しにくい。',
    rows:[['R を導入','ニトリルの炭素に R が結合してケトンになる。'],['H を導入','Stephen 還元では芳香族ニトリルからイミンを経てアルデヒドを得る。']]
  },'経路');
})();
