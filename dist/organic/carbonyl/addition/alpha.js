'use strict';
(() => {
  const {A,H,B,N,C,S,M,add}=Ch10;
  // Common atom names along the acceptor: o=c-a=b. e is the donor carbon.
  function michael(id,name,left,right,tail,product) {
    const viaEnol=id==='malonate';
    const atoms={c:A('C',1.65,0),o:A('O',1.65,1.8),t:A(tail,3.35,-.91),
      a:A('CHα',0,-.96),b:C('CH₂',-1.68,0),e:N('CH',-4.7,-1.58,1),
      l:A(left,-6.17,-.4,.55),r:A(right,-6.18,-2.96,.35),h:H(-3.45,-2.51,1.4),q:B('EtO⁻',-1.39,-3.7,1.5),
      ...(viaEnol?{w:hidden(B('EtO',4.12,3.61,.38)),p:hidden(H(2.88,3,.3))}:{})};
    return M(id,name,atoms,'c=o c:t c:a a=b l:e r:e e:h'+(viaEnol?' w:p':''),
      S('供与体の α-H を取る',left+'–CH₂–'+right+' ＋ EtO⁻ ⇄ エノラート ＋ EtOH',
        '二つのカルボニル基に挟まれた炭素から H が外れる。負電荷は両側の酸素にも分散する。ここでは C に負電荷を置いた共鳴式で示す。',{
          break:'e:h',form:'q:h',move:{h:[-2.67,-3.32,1]},labels:{e:'CH⁻',q:'EtO'},flow:'q>h e:h>e'}),
      S('β 炭素に結合する','供与体の C ＋ CH₂=CH–CO'+tail+' → 受容体側のエノラート',
        '橙の炭素から紫の β 炭素へ C–C 結合ができる。二つの π 結合の電子が連動して動き、負電荷が酸素へ移る。',{
          move:{e:[-3.32,-.94,.49],l:[-4.82,.08,-.23],r:[-3.73,-2.56,-.36],b:[-1.65,0,-.15],q:[.95,-4.1,.32],h:[-.3,-3.47,.27]},
          show:viaEnol?['w','p']:[],labels:{e:'CH',o:'O⁻'},form:'e:b a:b a=c c:o',flow:'e>b a=b>a=c c=o>o',motionMs:3400}),
      ...(viaEnol?[
        S('エノールができる','(EtO₂C)₂CH–CH₂–CH=C(OH)Me','教材の経路では、まずエノラートの酸素が溶媒の EtOH から H を受け取る。α 炭素と元のカルボニル炭素の間に C=C が残る。',{
          break:'w:p',form:'o:p',labels:{w:'EtO⁻',o:'O'},move:{p:[2.78,2.54,.16]},flow:'o>p w:p>w'}),
        S('互変異性化の始まり','エノール ⇄ エノラート','塩基が OH の H を取る。エノラートは酸素でも α 炭素でもプロトンを受け取れる。',{
          break:'o:p',form:'w:p',labels:{w:'EtO',o:'O⁻'},move:{p:[2.88,3,.3]},flow:'w>p o:p>o'})
      ]:[]),
      S('カルボニル基が戻る',product,
        viaEnol?'今度は α 炭素が EtOH から H を受け取り、C=O が戻る。二つのカルボニル炭素は 1,5 の位置関係になる。':'ここではエノラートの α 炭素が EtOH からプロトンを受け取る経路を示す。O でプロトン化してエノールを経ても、同じケト形に至る。',{
          break:'q:h',form:'a:h c:a c=o',labels:{o:'O',q:'EtO⁻'},move:{h:[0,-2.39,.61]},flow:'o>c=o a=c>h q:h>q'}));
  }
  function cyanoethylation(malonate=false) {
    const left=malonate?'EtO₂C':'Ac', right=malonate?'CO₂Et':'Ac', base=malonate?'EtO⁻':'Et₃N', acid=malonate?'EtO':'Et₃N⁺';
    const pair=malonate?'(EtO₂C)₂':'(MeCO)₂';
    // Both α hydrogens start on the same carbon. Each one ends up on a
    // different acceptor. Keep the first branch intact during the second pass.
    const atoms={e:N('C',-2,0),l:A(left,-3.58,1.03,-.4),r:A(right,-3.58,-1.03,.4)};
    const bonds=['e:l e:r'],steps=[];
    for(const i of [1,2]){
      const a='a'+i,b='b'+i,c='c'+i,n='n'+i,h='h'+i,q='q'+i;
      const d=i===1?1:-1;
      const entry=t=>i===1?t:hidden(t);
      atoms[h]=H(-.89,.81*d,.75*d);
      atoms[q]=entry(B(base,1.53,.8*d,.65*d));
      atoms[b]=entry(C('CH₂',-1.15,3.96*d,.16*d));
      atoms[a]=entry(A('CH',.55,3.06*d,.13*d));
      atoms[c]=entry(A('C',2.21,4.02*d,.13*d));
      atoms[n]=entry(A('N',3.76,4.91*d,.13*d));
      bonds.push('e:'+h,b+'='+a,a+':'+c,c+'#'+n);
      if(i===2)steps.push(S('もう一分子の受容体',pair+'CH–CH₂CH₂CN ＋ CH₂=CHCN','橙の炭素にはまだ H が一つある。過剰のアクリロニトリルがあると、同じ炭素で二回目の付加が起こりうる。',{
        hide:['q1'],show:[a,b,c,n,q]}));
      steps.push(S(i+' 回目の脱プロトン化',base+' が α-H を取る',
        '二つのアセチル基が負電荷を分散させる。ここでは炭素側の共鳴式を使う。',{
          break:'e:'+h,form:q+':'+h,move:{[h]:[.27,.82*d,.71*d]},labels:{e:'C⁻',[q]:acid},flow:q+'>'+h+' e:'+h+'>e'}),
        S(i+' 本目の C–C 結合','–CH₂–CH⁻–C≡N',
          'ニトリル炭素の隣が α 位、その次の末端が β 位。橙の炭素が紫の β 炭素に結合し、負電荷はシアノ基の隣に移る。',{
          form:'e:'+b+' '+b+':'+a,flow:'e>'+b+' '+b+'='+a+'>'+a,
          labels:{e:'C',[a]:'CH⁻'},move:{[b]:[-1.22,1.78*d,.59*d],[a]:[.64,2.03*d,.25*d],[c]:[1.81,3.51*d,.11*d],[n]:[2.93,4.92*d,0],
            [h]:[2.26,.96*d,.51*d],[q]:[3.46,.84*d,.32*d]},motionMs:3250}),
        S(i===1?'一回付加した生成物':'二回付加した生成物',pair+(i===1?'CH–CH₂CH₂CN':'C(CH₂CH₂CN)₂'),
          i===1?'プロトンを受け取り、最初の –CH₂CH₂CN が導入される。':'橙の炭素に二つの –CH₂CH₂CN がつき、もともとの二つの H がなくなる。',{
          break:q+':'+h,form:a+':'+h,flow:a+'>'+h+' '+q+':'+h+'>'+q,
          labels:{[a]:'CH',[q]:base},move:{[h]:[1.65,1.12*d,.64*d]}}));
    }
    const model=M(malonate?'malonate-twice':'twice',malonate?'マロン酸ジエチルとアクリロニトリル':'アセチルアセトンとアクリロニトリル',atoms,bonds.join(' '),...steps);
    model.note=malonate?'マロン酸ジエチルが供与体。二つのエステルに挟まれた炭素の H が、順に –CH₂CH₂CN に置き換わる。':'アセチルアセトンが供与体、アクリロニトリルが受容体。シアノ基に隣り合う二重結合を追う。Et₃N はトリエチルアミン。';
    return model;
  }
  // Further examples in the same table (p.477). Draw the carbon
  // resonance contributors so that the new C–C bond is easy to follow.
  function differentDonor(nitro) {
    const atoms={e:N(nitro?'C':'CH₂',-4.62,-1.23,.15),l:A(nitro?'NO₂':'CHO',-6.26,-.26),
      h:H(-3.48,-2.32,.47),q:B('OH⁻',-1.74,-3.46,.5),b:C('CH₂',-1.52,.14),
      a:A('CH',.18,-.82),t:A(nitro?'CO₂Me':'CN',1.91,.14)};
    if(nitro)Object.assign(atoms,{r:A('Me',-5.28,-2.87,-.56),m:A('Me',-3.54,-.11,1.29)});
    return {...M(nitro?'nitro':'ethanal',nitro?'2-ニトロプロパンとアクリル酸メチル':'アセトアルデヒドとアクリロニトリル',
      atoms,'e:l e:h b=a a:t'+(nitro?' e:r e:m':''),
      S('供与体から H を取る',nitro?'Me₂CHNO₂ ＋ OH⁻ ⇄ Me₂C⁻–NO₂ ＋ H₂O':'CH₃CHO ＋ OH⁻ ⇄ ⁻CH₂CHO ＋ H₂O',
        (nitro?'ニトロ基の隣で脱プロトン化し、ニトロナートができる。':'アルデヒドの α 位から H が外れ、エノラートができる。')+'炭素に負電荷を置いた共鳴式で示す。',{
          break:'e:h',form:'q:h',labels:{e:nitro?'C⁻':'CH₂⁻',q:'OH'},move:{h:[-2.86,-2.68,.42]},flow:'q>h e:h>e'}),
      S('受容体の β 位に付加',nitro?'Me₂C(NO₂)–CH₂–CH⁻–CO₂Me':'OHC–CH₂–CH₂–CH⁻–CN',
        '橙の炭素が末端の紫の炭素に結合する。負電荷は受容体側の'+(nitro?'エステル':'ニトリル')+'の隣に移る。',{
          form:'e:b a:b',labels:{e:nitro?'C':'CH₂',a:'CH⁻'},flow:'e>b b=a>a',
          move:{e:[-3.21,-.86,0],l:[-4.91,.14,0],q:[2.03,-3.28,.31],h:[.56,-3.54,.24],
            ...(nitro?{r:[-3.36,-2.68,-.59],m:[-2.56,.21,1.61]}:{})}}),
      S('α 位に H が入る',nitro?'Me₂C(NO₂)CH₂CH₂CO₂Me':'OHCCH₂CH₂CH₂CN',
        '水からプロトンを受け取ると、受容体の C=C が単結合になった付加体が得られる。',{
          break:'q:h',form:'a:h',labels:{a:'CH',q:'OH⁻'},move:{h:[.24,-2.32,.18]},flow:'a>h q:h>q'})),
      note:nitro?'2-ニトロプロパンにはニトロ基の隣に H が一つだけある。付加後は同じ炭素から再び H を取れない。':'アセトアルデヒドが供与体として働く例。生成物の両端に –CHO と –C≡N が残る。',
      modelKey:'橙は供与体の炭素、紫は受容体の β 炭素。'+(nitro?'Me = CH₃。NO₂ はニトロ基。':'CHO はアルデヒド基、CN はシアノ基。')};
  }
  function extended(far) {
    const target=far?'d':'b';
    return M(far?'six':'four',far?'共役系が長い場合｜1,6-付加':'同じ受容体｜1,4-付加',
      {o:A('O',3.6,1.9),c:A('C',3.6,.15),t:A('OMe',5.4,-.8),a:A('CHα',1.94,-.8),b:C('CHβ',.27,.15),
        g:A('CHγ',-1.38,-.8),d:C('CHδ',-3.03,.15),l:A('Me',-4.72,-.8),e:N('CH⁻',far?-3:.27,3.23,.7),
        p:A('Ac',far?-4.71:-1.37,4.1,.5),r:A('Ac',far?-1.43:1.87,4.16,.7),h:H(1.97,-3.23),q:B('B',3.3,-3.88)},
      't:c c=o c:a a=b b:g g=d d:l e:p e:r q:h',
      S(far?'δ 炭素を攻撃':'β 炭素を攻撃',far?'共役系の 6 位に付加（72%）':'共役系の 4 位に付加（8%）',
        'アセチルアセトンのエノラートを炭素側の共鳴式で示す。'+(far?'遠い二重結合まで電子が連動し、β,γ 間に二重結合が移る。':'近い二重結合だけが反応し、γ,δ 間の C=C は残る。'),{
          translate:[['e p r',[0,-1.39,.23]]],labels:{o:'O⁻',e:'CH'},
          form:'e:'+target+' c:o a=c a:b'+(far?' b=g g:d':''),flow:'e>'+target+(far?' g=d>b=g':'')+' a=b>a=c c=o>o'}),
      S('α 位のプロトン化',far?'1,7-ジカルボニル骨格':'1,5-ジカルボニル骨格',
        'B–H はプロトン供与体の略記。二つのカルボニル炭素の間を、新しい結合を通って数える。',{
          move:{h:[1.94,-2.27,.53]},labels:{o:'O',q:'B⁻'},break:'q:h',form:'a:h c:a c=o',flow:'o>c=o a=c>h q:h>q'}));
  }
  // The attacking α carbon is kept on the right in all three views.
  // The position of Me distinguishes the two regioisomeric enolates.
  function cyclicMichael(id) {
    const chloro=id==='beta-cl', other=id==='minor';
    const name=chloro?'β-クロロ受容体｜付加と脱離':other?'2-メチルシクロヘキサノン｜少置換側 36%':'2-メチルシクロヘキサノン｜多置換側 64%';
    const atoms={
      d:A('C',-3.05,.66),u:A('O',-3.05,2.48),l:A(other?'CH':'CH₂',-4.69,-.22),
      j:A('CH₂',-4.73,-2.11,.31),k:A('CH₂',-3.12,-3.04,-.24),v:A('CH₂',-1.52,-2.15,.35),
      e:N(other?'CH':'C',-1.43,-.22),m:A('Me',other?-6.27:-1.14,other?.57:1.46,-.87),
      h:H(.05,-.54,.77),q:B('EtO⁻',1.91,-1.33,.94),
      b:hidden(C(chloro?'CH':'CH₂',1.89,.4)),a:hidden(A('CH',3.58,-.22)),c:hidden(A('C',4.94,1.08)),
      o:hidden(A('O',4.52,2.86)),t:hidden(A('Me',6.67,.61)),
      ...(chloro?{x:hidden(A('Cl',1.24,-1.38,-.18))}:{})
    };
    const enolate=S('環の α-H を引き抜く','2-メチルシクロヘキサノン ＋ EtO⁻',
      (other?'メチル基のない側':'メチル基がついた側')+'の α-H が移り、エノラートができる。攻撃する α 炭素を画面右側の橙で示す。',{
        break:'e:h',form:'q:h d=e d:u',move:{h:[.93,-2.01,.87],q:[2.17,-2.59,.98]},
        labels:{q:'EtO',u:'O⁻'},flow:'q>h e:h>d=e d=u>u'});
    const encounter=S('受容体が近づく',chloro?'ClCH=CHCOCH₃':'CH₂=CHCOCH₃',
      chloro?'Cl とアセチル基が二重結合を挟んで反対側にある。紫の β 炭素に注目する。':'メチルビニルケトンの末端が β 炭素。供与体のどちらの α 炭素からでも、この位置が攻撃される。',{
        exchange:true,show:['b','a','c','o','t',...(chloro?['x']:[])],...(chloro?{hide:['q','h']}:{})});
    const addition=S('β 炭素への 1,4-付加',chloro?'–CH(Cl)–CH=C(O⁻)Me':'–CH₂–CH=C(O⁻)Me',
      '橙と紫の間に C–C 結合ができる。供与体の C=O が戻り、今度は受容体側がエノラートになる。',{
        form:'d=u d:e e:b b:a a=c c:o',labels:{u:'O',o:'O⁻'},flow:'u>d=u d=e>b b=a>a=c c=o>o',
        move:{b:[.52,.03,.39],a:[2.32,-.63,.05],c:[3.81,.54,.04],o:[3.58,2.33,.12],t:[5.53,-.08,.01],
          ...(chloro?{x:[.14,-1.81,1.24]}:{})},motionMs:3500});
    const end=chloro?S('Cl⁻ が離れ、C=C が戻る','–CH=CHCOCH₃ ＋ Cl⁻',
      'エノラートから二重結合が戻ると同時に Cl⁻ が脱離する。この例では元の Cl と同じ側に環が入り、二重結合の配置が保たれる。',{
        break:'b:x',form:'a:c c=o a=b',labels:{o:'O',x:'Cl⁻'},flow:'o>c=o a=c>a=b b:x>x',
        move:{x:[.6,-3.1,1.4],b:[.29,.59,.16],a:[1.99,-.26,.15],c:[3.58,.71,.12],o:[3.64,2.54,.19],t:[5.31,-.18,0]},motionMs:3200}):
      S('プロトン化でケトンへ',other?'6 位に –CH₂CH₂COCH₃　36%':'2 位に –CH₂CH₂COCH₃　64%',
        'EtOH が受容体の α 炭素に H を渡す。出発物質の環の番号で示した。64：36 は教材の EtONa / EtOH 条件での生成比。',{
          form:'a:h a:c c=o',break:'q:h',labels:{o:'O',q:'EtO⁻'},flow:'o>c=o a=c>h q:h>q',
          move:{h:[3.15,-1.84,.27],q:[1.36,-3.16,.65]},via:{h:[[2.23,-1.63,1.05]]}});
    const model=M(id,name,atoms,'d=u d:l l:j j:k k:v v:e e:d e:h '+(other?'l:m':'e:m')+' b=a a:c c=o c:t'+(chloro?' b:x':''),
      enolate,encounter,addition,end);
    if(chloro) model.note='教材 p.476 の図では受容体はケトン、途中と生成物はエステルとして描かれている。ここでは –COCH₃ に統一し、このモデルに対応する収率は示していない。';
    return model;
  }
  add('michael','橙は供与体の炭素、紫は受容体の攻撃位置。Ac = COCH₃、Et = C₂H₅、Me = CH₃。',
    '供与体は炭素求核剤を与え、受容体は電子求引基と共役した二重結合をもつ。カルボニル受容体の酸素を 1 位として数えると β 炭素は 4 位に当たる。',[
    michael('malonate','マロン酸ジエチルとメチルビニルケトン','EtO₂C','CO₂Et','Me','(EtO₂C)₂CH–CH₂–CH₂–COCH₃'),
    michael('diketone','アセチルアセトンとアクロレイン','Ac','Ac','H','(CH₃CO)₂CH–CH₂–CH₂–CHO'),
    michael('acetoacetate','アセト酢酸エチルとアクリル酸エチル','MeCO','CO₂Et','OEt','MeCOCH(CO₂Et)CH₂CH₂CO₂Et'),
    cyclicMichael('major'),cyclicMichael('minor'),cyclicMichael('beta-cl'),
    extended(true),extended(false),cyanoethylation(),cyanoethylation(true),differentDonor(true),differentDonor(false)],{
      question:'どこで炭素鎖が伸びるか',
      lead:'通常の Michael 付加では供与体の α 炭素と受容体の β 炭素が結合する。供与体にもカルボニル基があれば、典型的には 1,5-ジカルボニル骨格を作れる。',
      rows:[['2-メチルシクロヘキサノン','教科書の例では多置換側から 64%、他方から 36%。この比は基質と条件に依存する。'],['アクリロニトリル','活性メチレンに H が残ればもう一度付加できる。'],['共役ジエン酸エステル','1,6 と 1,4 の例を切り替えて、残る二重結合を比べる。数値はこの例の収率。'],['β-ハロ置換体','付加に続いてハロゲン化物イオンが脱離し、二重結合が再生する例がある。']]
    },'供与体・受容体');

  const core={c:A('C',0,0),o:A('O',0,1.78),l:A('Me',-1.66,-.96),a:C('CH₂',1.68,-.96),h:H(2.87,-.1,.23)};
  const skeleton='c=o c:l c:a a:h';
  function enolRoute(mode) {
    const acid=mode==='acid', d=mode==='exchange', br=mode==='br'||mode==='acidbr', acidic=acid||mode==='acidbr';
    const atoms={...core,q:B(acidic?'H₂O':d?'OD⁻':'OH⁻',4.38,.95,.29)};
    if(acidic) Object.assign(atoms,{w:B('H₂O⁺',-2.7,3.5),p:H(-1.34,3.03)});
    if(!br&&!acidic) Object.assign(atoms,{w:B(d?'OD':'OH',d?.85:-2.83,d?-4.13:3.43,d?.12:0),p:A(d?'D':'H',d?2.05:-1.58,d?-3.36:2.94,d?.04:0,'proton')});
    if(br) Object.assign(atoms,{x:N('Br',2.04,-3.92,1),y:N('Br',3.94,-4.22,1)});
    const steps=[];
    if(acidic) steps.push(S('酸素のプロトン化','Me₂C=O ＋ H₃O⁺ ⇄ Me₂C=OH⁺ ＋ H₂O',
      'カルボニル酸素の孤立電子対が H₃O⁺ から H を受け取る。隣の炭素から α-H を外しやすくなる。',{
        move:{p:[-1.15,2.49,.25]},form:'o:p',break:'w:p',labels:{o:'O⁺',w:'H₂O'},flow:'o>p w:p>w'}));
    steps.push(S(acidic?'水が α-H を取る':'エノラートを作る',acidic?'MeC(OH)=CH₂ ＋ H₃O⁺':d?'MeC(O⁻)=CH₂ ＋ HOD':'MeC(O⁻)=CH₂ ＋ H₂O',
      'C–H の電子対で C=C ができ、C=O の π 電子対は O に移る。'+(acidic?'中性のエノールとなり、酸が再生する。':'O と α 炭素に負電荷が分散する。'),{
        move:{h:[3.51,-.12,.38],a:[1.68,-.92,0]},
        form:'a=c c:o q:h',break:'a:h',flow:'q>h a:h>a=c c=o>o',labels:{o:acidic?'O':'O⁻',q:acidic?'H₂O⁺':d?'OD':'OH'}}));
    if(!acidic&&!br) steps.push(S(d?'D が α 炭素に入る':'酸素が H を受け取る',d?'MeCOCH₂D ＋ OD⁻':'MeC(OH)=CH₂ ＋ OH⁻',
      d?'重水が D を供給する。繰り返すと、交換できるほかの α-H も D に置き換わる。最初に H を受け取った OD⁻ は HOD になる。':'O 側がプロトン化されるとエノールになる。C 側でプロトン化されればケト形に戻る。',{
        form:d?'c=o c:a a:p':'o:p',break:'p:w',flow:d?'o>c=o a=c>p p:w>w':'o>p p:w>w',move:{p:d?[1.84,-2.39,.5]:[-1.19,2.51,.25]},labels:{o:'O',w:d?'OD⁻':'OH⁻'}}));
    if(br) {
      steps.push(S('α 炭素と Br が結合',acidic?'MeC(=OH⁺)CH₂Br ＋ Br⁻':'MeCOCH₂Br ＋ Br⁻',
        'C=C の π 電子対が Br₂ の一方の Br に向かい、Br–Br が切れるのと同時に C=O が戻る。',{
          move:{x:[1.79,-2.72,.55],y:[4.55,-3.6,.22]},form:'a:x c:a c=o',break:'x:y',flow:'o>c=o a=c>x x:y>y',labels:{o:acidic?'O⁺':'O',y:'Br⁻'}}));
      if(acidic)steps.push(S('酸素から H が外れる','CH₃COCH₂Br　ブロモアセトン','水がプロトンを受け取り、H₃O⁺ になる。Br の電子求引効果で次のエノール化が遅くなる。',{
        move:{p:[-1.54,3.14,0]},break:'o:p',form:'w:p',labels:{o:'O',w:'H₂O⁺'},flow:'w>p o:p>o'}));
    }
    return M(mode,({acid:'酸触媒｜エノール',base:'塩基触媒｜エノラートを経由',exchange:'H/D 交換｜重水から D が入る',acidbr:'酸性｜エノールを経由',br:'塩基性｜エノラートを経由'})[mode], atoms,
      skeleton+(atoms.p?' w:p':'')+(br?' x:y':''),...steps);
  }
  function ringExchange(){
    const atoms={c:A('C',0,1.94),o:A('O',0,3.74),a:C('C',1.72,.97),b:A('CH₂',1.72,-.97),
      d:A('CH₂',0,-1.94),e:A('CH₂',-1.72,-.97),f:C('C',-1.72,.97),m:A('Me',3.06,1.83,.86)};
    const steps=[];
    for(const [j,[id,x,y,z]] of [['a',3.16,.28,-.86],['f',-3.12,1.8,.9],['f',-3.16,.28,-.86]].entries()){
      const h='h'+j, p='p'+j, q='q'+j, w='w'+j, dir=Math.sign(x);
      const entry=a=>j?hidden(a):a;
      atoms[h]=H(x,y,z);
      atoms[p]=hidden(A('D',4.48*dir,y+.2,z,'proton'));
      atoms[w]=hidden(B('OD',5.63*dir,y+1,z));
      atoms[q]=entry(B('OD⁻',4.87*dir,y-.38,z));
      if(j) steps.push(S('次の α-H を選ぶ',j===1?'C6 の一つ目の H':'C6 の残る H',
        '交換済みの D はそのままにして、別の α-H を追う。図の交換順は一例で、反応の速さの順ではない。',{
        exchange:true,hide:['w'+(j-1)],show:[q]}));
      steps.push(S('OD⁻ が α-H を取る',j===0?'C2 からエノラートへ':'C6 からエノラートへ',
        'C–H の電子対で C=C ができ、カルボニル酸素に負電荷が移る。',{
          move:{[h]:[3.72*dir,y+.22,z]},labels:{o:'O⁻',[q]:'OD'},
          form:q+':'+h+' c='+id+' c:o',break:id+':'+h,flow:q+'>'+h+' '+id+':'+h+'>c='+id+' c=o>o'}),
        S('重水分子を示す','HOD と D₂O','H を受け取った HOD に代わり、D を渡す D₂O を示す。',{
          exchange:true,hide:[q,h],show:[w,p],form:p+':'+w,break:q+':'+h}),
        S('炭素が D を受け取る',j===2?'C₇H₁₂O → C₇H₉D₃O':(j+1)+' 個目の D が入る',
          j===2?'両側の α 位に計三つの D が入った。メチル基の H は β 位にあるため、この交換には含まれない。':'C=O が戻り、選んだ α 位に D が結合する。',{
          move:{[p]:[x,y,z]},form:'c=o c:'+id+' '+id+':'+p,break:p+':'+w,
          labels:{o:'O',[w]:'OD⁻'},flow:'o>c=o c='+id+'>'+p+' '+p+':'+w+'>'+w}));
    }
    return {...M('ring-d','2-メチルシクロヘキサノン｜3 個の H/D 交換',atoms,'c=o c:a a:b b:d d:e e:f f:c a:m a:h0 f:h1 f:h2',...steps),
      modelKey:'紫は二つの α 炭素。青の H が D（重水素）に置き換わる。',note:'NaOD / D₂O による同位体交換。十分に交換が進んだ場合を示す。C2 に一つ、C6 に二つの α 水素がある。'};
  }
  add('enol','紫は α 炭素。青は動く H または D。酸性条件では、水が H を受け取ると H₃O⁺ になる。',
    'アセトンの片側だけを展開した。カルボニル基に直接つながる炭素を α 炭素と呼び、そこに結合する H を α 水素と呼ぶ。',[
      enolRoute('base'),enolRoute('acid'),enolRoute('exchange'),ringExchange()],{
    question:'互変異性と共鳴はどう違うか',
    lead:'α-H を取った後の負電荷は、カルボニル酸素まで分散できる。この安定化が、普通のアルカンの H より α-H が外れやすい理由になる。',
    rows:[['ケト形 ⇄ エノール形','CH₃COCH₃ ⇄ CH₃C(OH)=CH₂。H の結合位置が変わる二つの異性体。'],['エノラートの共鳴','CH₃COCH₂⁻ ↔ CH₃C(O⁻)=CH₂。原子の位置が同じ一つのイオンを二つの式で表す。'],['H/D 交換','教科書の 2-メチルシクロヘキサノンでは環上の二つの α 位、計 3 個の H が交換される。']]
  },'経路');
  function regio(kinetic) {
    const a=kinetic?'CH₂':'CH', l=kinetic?'Et':'Me';
    return M(kinetic?'kinetic':'equilibrium',kinetic?'速度論支配｜末端側':'平衡条件｜内部側',
      {...core,l:A(l,-1.67,-.96),a:C(a,1.68,-.96),q:B(kinetic?'i-Pr₂N⁻':'EtO⁻',4.81,.82,.53),
        ...(!kinetic?{m:A('Me',1.67,-2.86,.26)}:{})},skeleton+(kinetic?'':' a:m'),
      S(kinetic?'取りやすい H を取る':'より置換されたエノラート',kinetic?'CH₂=C(O⁻)CH₂CH₃':'CH₃C(O⁻)=CHCH₃',
        kinetic?'2-ブタノンのメチル側を右に描いた。低温でかさ高い強塩基 LDA を使い、速くできる側を捕捉する。':'分子を左右逆に描いた。プロトンの授受が可逆なら、より安定な内部二重結合をもつ側の割合が高まる。',{
          form:'q:h c=a c:o',break:'a:h',flow:'q>h a:h>a=c c=o>o',move:{h:[3.73,.05,.34]},labels:{q:kinetic?'i-Pr₂N':'EtO',o:'O⁻'}}));
  }
  add('regio','右側に、選ばれた α 炭素を紫で示す。Et = CH₂CH₃。','同じ 2-ブタノンでも、どちらの α-H を取るかで二重結合の位置が変わる。',[regio(true),regio(false)],{
    question:'速さと安定性のどちらが効くか',
    lead:'温度、塩基の大きさと強さ、反応時間、捕捉の速さを合わせて考える。酸性か塩基性かだけでは決まらない。',
    rows:[['速度論支配','平衡に達する前に捕捉する。低温で LDA を用いると、立体障害の小さい側が有利になりやすい。'],['熱力学支配','異性体が行き来できる条件では安定性が組成を左右する。酸触媒下で生じる中性エノールも比較できる。']]
  },'2-ブタノン');
  add('alphax','紫は α 炭素、橙は Br。酸性条件では、プロトンの移動後に H₃O⁺ が再生する。','塩基性の図は最初の置換までを表示。引き続き同じ炭素で置換が進みやすい。',[enolRoute('acidbr'),enolRoute('br'),{...Ch10Cases.protectedBromination(),modelKey:'R = n-C₅H₁₁、Me = CH₃。紫はもとの α 炭素、橙は Br。',note:'保護、臭素化、脱保護の全体式を追う。各段階で変化する官能基を見比べる。'}],{
    question:'なぜ置換の回数が変わるか',lead:'二つの経路で、最初に生じる中間体と臭素化の後に残る α-H を見比べる。',
    rows:[['酸性','ハロゲンが入ると酸素が次のプロトンを受け取りにくくなり、一置換で止めやすい。'],['塩基性','ハロゲンの電子求引効果で残りの α-H が酸性になり、さらに置換されやすい。'],['アルデヒドの場合','教材には酸化を避けるためアセタールとしてハロゲン化し、加水分解する例もある。']]
  },'条件');
})();

(() => {
  const {A,H,B,N,C,S,M,add}=Ch10;
  function haloform(x,ethanol=false) {
    const formula=ethanol?'H':'CH₃';
    const atoms={r:A(ethanol?'H':'Me',-2,-.95),c:A('C',-.35,0),o:A(ethanol?'OH':'O',-.35,1.89),a:C('C',1.42,-.69),
      w:hidden(B('O⁻',-3.35,2.24,.82)),p:hidden(H(-4.61,1.78,.52))};
    const bonds=[ethanol?'r:c c:o c:a c:v':'r:c c=o c:a'], steps=[];
    if(ethanol){
      atoms.v=H(-1.57,.95,1.04);
      steps.push(Ch10.overall('まずエタノールを酸化','CH₃CH₂OH ＋ I₂ ＋ 2 OH⁻ → CH₃CHO ＋ 2 I⁻ ＋ 2 H₂O',
        '紫は末端のメチル炭素。隣の CH₂OH が CHO に変わる。I₂ と OH⁻ による酸化を全体式で示す。Jones 酸化とは試薬も反応条件も異なる。',{
          form:'c=o',break:'c:v',labels:{o:'O'},hide:['v'],move:{v:[-2.81,1.55,1.38]}}),
        S('アセトアルデヒドから出発','CH₃CHO ＋ I₂ ＋ OH⁻','メチルケトンの R を H に置き換えて考える。CHO の H はこの後も同じ炭素に残る。',{exchange:true,show:['q0','x0','y0']}));
    }
    const ends=[[2.82,.4,.62],[2.37,-2.14,-.72],[.92,-2.32,1.04]];
    for(let i=0;i<3;i++){
      const h='h'+i,q='q'+i,f='x'+i,g='y'+i;
      const [u,v,z]=ends[i], start=i||ethanol?hidden:a=>a;
      atoms[h]=H(u,v,z);
      atoms[q]=start(B('OH⁻',5.16,2.08,.15));
      atoms[f]=start(N(x,5.04,-1.53,1.04));
      atoms[g]=start(N(x,6.5,-1.69,1.04));
      bonds.push('a:'+h, f+':'+g);
      if(i) steps.push(S('次の試薬を表示','OH⁻ ＋ '+x+'₂','水とハロゲン化物イオンが離れ、次の置換に必要な試薬が近づく。',{
        exchange:true,hide:['h'+(i-1),'q'+(i-1),'y'+(i-1)],show:[q,f,g]}));
      steps.push(S((i+1)+' 回目の脱プロトン化','OH⁻ が α-H を取る',
        i?'すでに結合した '+x+' の電子求引効果で残りの α-H がさらに外れやすくなる。':'メチル基から最初の H が外れ、エノラートになる。',{
          move:{[h]:[4.14,1.22,1.02]},via:i?{[h]:[[3.73,-2.03,2.5],[3.96,-.3,2.54]]}:{},form:q+':'+h+' a=c c:o',break:'a:'+h,labels:{[q]:'OH',o:'O⁻'},flow:q+'>'+h+' a:'+h+'>a=c c=o>o'}));
      steps.push(S((i+1)+' 回目のハロゲン化',formula+'CO'+['CH₂'+x,'CH'+x+'₂','C'+x+'₃'][i],
        'エノラートの炭素と '+x+' が結合し、カルボニル基が戻る。'+(i===2?'同じ炭素に三つのハロゲンがそろった。':''),{
          move:{[f]:ends[i],[g]:[6.29,-2.72,.46]},via:i?{[f]:[[3.67,-3.17,1.18]]}:{},labels:{[g]:x+'⁻',o:'O'},break:f+':'+g,form:'a:'+f+' a:c c=o',flow:'o>c=o a=c>'+f+' '+f+':'+g+'>'+g}));
    }
    steps.push(S('OH⁻ が近づく',formula+'COC'+x+'₃ ＋ OH⁻','置換が三回終わると、次はカルボニル炭素が攻撃を受ける。',{show:['w','p'],hide:['h2','q2','y2']}),
      S('カルボニルへの付加','四面体中間体','OH⁻ の酸素が C に結合し、π 電子対が O に移る。',{
        move:{w:[-1.87,.94,1.32],p:[-3.19,.63,1.23],r:[-1.55,-1.24,-.62],o:[0,1.71,-.59]},labels:{o:'O⁻',w:'O'},form:'w:c c:o',flow:'w>c c=o>o'}),
      S('C–C 結合の開裂',formula+'COOH ＋ ⁻C'+x+'₃','C=O が再生し、C–C 結合の電子対を受け取ったトリハロメチル基が離れる。',{
        translate:[['a x0 x1 x2',[2,.16,0]]],move:{o:[-.3,1.83,0],w:[-1.94,.56,.01],p:[-2.76,1.67,.1]},
        labels:{o:'O',a:'C⁻'},form:'c=o',break:'a:c',flow:'o>c=o a:c>a'}),
      S('プロトン移動',formula+'COO⁻ ＋ CH'+x+'₃'+(ethanol?'（黄色沈殿）':''),'トリハロメチルアニオンがカルボン酸から H を受け取る。塩基性なので酸はカルボン酸イオンとして残る。',{
        move:{p:[2.15,.15,.1]},via:{p:[[-.46,2.88,2.25],[1.4,1.83,1.66]]},form:'a:p',break:'w:p',labels:{a:'C',w:'O⁻'},flow:'a>p w:p>w',motionMs:3150}));
    bonds.push('w:p');
    return M(ethanol?'ethanol':x.toLowerCase(),ethanol?'エタノール｜酸化からヨードホルムへ':x==='I'?'I₂｜ヨードホルム（黄色沈殿）':x==='Br'?'Br₂｜ブロモホルム':'Cl₂｜クロロホルム',atoms,bonds.join(' '),...steps);
  }
  add('haloform','紫の炭素が CHX₃ になる。青は移動する H、橙はハロゲン。',
    'アセトンの二つのメチル基は等価。片方だけを展開し、置換を三回、続いて求核付加と C–C 結合の開裂を示す。', ['I','Br','Cl'].map(x=>haloform(x)).concat({...haloform('I',true),note:'エタノールは先にアセトアルデヒドになる。片方の炭素が CHI₃、もう片方がギ酸イオンになる。'}),{
      question:'ヨードホルム反応で何が分かるか',
      lead:'RCOCH₃ ＋ 3 X₂ ＋ 4 OH⁻ → RCOO⁻ ＋ CHX₃ ＋ 3 X⁻ ＋ 3 H₂O',
      rows:[['CH₃CO–R','I₂ と塩基で黄色の CHI₃ が生じる。アセトアルデヒド（R = H）も陽性。'],['CH₃CH(OH)–R','先に酸化されて CH₃CO–R になれば陽性。エタノールもアセトアルデヒドを経て CHI₃ と HCOO⁻ を与える。']]
    },'基質とハロゲン');
})();
