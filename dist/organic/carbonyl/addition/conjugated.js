'use strict';
(() => {
  const A=atom, nu=(label,x,y,z)=>A(label,x,y,z,'ethyl');
  const H=(x,y,z)=>A('H',x,y,z,'proton'), B=(label,x,y,z)=>A(label,x,y,z,'base');
  const S=stage, list=carbonylTopics.conjugate;
  const chain={c:A('C',-1.69,0),o:A('O',-3.31,.96),r:A('Me',-1.69,-1.87),
    a:A('CHα',0,.96),b:A('CHβ',1.66,0,0,'reactionCenter'),t:A('Me',3.37,.96)};
  const bonds='r:c c=o c:a a=b b:t';
  const choice=(id,m)=>({...m,substrate:id});
  function group(slug,title,label,items,yaw=0,pitch=0) {
    list.push({...conditions(title,label,items),slug,viewAngle:{yaw,pitch}});
  }
  function electrophile(water) {
    const m=reaction(water?'HOBr 型｜ブロモヒドリン':'Br₂｜ジブロミド',
      'C=O が保たれたまま C=C に付加する。ブロモニウムイオンを反対側から開くため二つの基は anti に入る。'+(water?'この臭素水の反応では、α 炭素に Br、β 炭素に OH が結合する。':''),
      {...chain,x:nu('Br',.65,3.35,1.89),y:nu('Br',2.54,3.69,2.05),
        ...(water?{w:A('OH',2.43,-3.14,-1.52),h:H(3.79,-2.83,-1.76),base:B('B',5.66,-1.83,-1.32)}:{})},
      bonds+' x:y'+(water?' w:h':''),
      S('ブロモニウムイオンの形成','C=C ＋ Br₂ → 架橋イオン ＋ Br⁻','C=C の π 電子対が Br に向かい、Br–Br 結合が切れる。Br の電子対が隣の炭素と結合し三員環を作る。',{
        move:{x:[.92,2.19,1.23],y:water?[4.77,2.79,.71]:[4.23,-2.44,-1.3],t:[3.39,.61,-.38]},
        via:water?{}:{y:[[5.49,1.03,0]]},form:'a:b a:x x:b',break:'x:y',labels:{x:'Br⁺',y:'Br⁻'},flow:'a=b>x x:y>y x>b',motionMs:3200}),
      S('背面から開環',water?'MeCOCHBrCH(OH₂⁺)Me':'MeCOCHBrCHBrMe',
        (water?'水の酸素':'Br⁻')+'が橋の反対側から β 炭素を攻撃する。β 炭素と架橋 Br の結合が切れる。',{
          form:water?'w:b':'y:b',break:'b:x',flow:(water?'w':'y')+'>b b:x>x',labels:water?{x:'Br',w:'OH⁺'}:{x:'Br',y:'Br'},
          move:{x:[.03,2.69,1.05],b:[1.69,0,.39],t:[3.31,.92,.91],...(water?{w:[1.93,-1.71,-.94],h:[3.11,-2.29,-.63]}:{y:[1.93,-1.71,-.94]})}
        }),
      ...(water?[S('脱プロトン化','MeCOCHBrCH(OH)Me','塩基が H を取り、C=C の位置に Br と OH が加わったブロモヒドリンが得られる。',{
        move:{h:[4.37,-2.31,-.68]},break:'w:h',form:'base:h',labels:{w:'OH',base:'B⁺'},flow:'base>h w:h>w'})]:[]));
    return choice(water?'hoBr':'bromine',m);
  }
  group('halogen','C=C への求電子付加','付加する基',[electrophile(false),electrophile(true)],.09,.1);

  function metalCase(id,title,left,tail,r,metal,direct,ring=false) {
    const cu=metal==='Cu',x=direct?-1.69:1.66;
    const input=ring?'2-シクロヘキセノン':tail+'CH=CH'+(left==='H'?'CHO':'CO'+left);
    const product=ring?(direct?'1-メチルシクロヘキサ-2-エン-1-オール':'3-メチルシクロヘキサノン'):
      (direct?tail+'CH=CHC(OH)('+r+')'+left:tail+'CH('+r+')CH₂CO'+left);
    const atoms={...chain,r:A(left,-1.69,-1.87),t:A(tail,3.37,.96),
      ...(ring?{t:A('CH₂',1.66,-1.91,-.52),d:A('CH₂',0,-2.76,.34),r:A('CH₂',-1.69,-1.88,-.29)}:{}),
      n:nu(r,x+(direct?-.12:1.01),direct?3.02:ring?2.75:-2.91,2.95),
      m:B(metal,direct?-3.6:4.47,direct?3.37:ring?2.94:-2.85,2.8),
      h:hidden(H(direct?-5.05:0,direct?1.63:3.18,.06)),w:hidden(B('OH',direct?-5.99:-1.21,direct?2.61:4.16,.02))};
    const m=reaction(title, (cu?'銅を介する反応は移る有機基と基質の電子の移動を形式的に示す。[Cu] は銅を含む成分の略記で、配位子と副生成物は省略。':'有機金属試薬は移る基と金属部分に分けて示す。金属塩の会合は省略。'),
      atoms,bonds+' n:m h:w'+(ring?' t:d d:r':''),
      S(direct?'1,2-付加｜C=O を攻撃':'1,4-付加｜β 位を攻撃',title,
        direct?'有機基からカルボニル炭素へ新しい結合ができる。π 電子が O に移り、α,β 間の二重結合は残る。':
        '有機基が β 炭素に結合する。α,β 間の π 電子対、次に C=O の π 電子対が移り、エノラートになる。',{
          form:direct?'n:c c:o':'n:b a:b a=c c:o',break:'n:m',flow:direct?'n:m>c c=o>o':'n:m>b a=b>a=c c=o>o',
          move:direct?{n:[-1.62,1.81,1.41],o:[-3.42,.76,-.71],r:[-1.61,-1.85,-.6],m:[-3.83,3.91,.22]}:
            {n:[ring?3.21:1.83,ring?.71:-1.72,1.25],m:[4.91,ring?2.72:-2.81,.41],b:[1.72,0,-.31]},
          labels:{o:'O⁻',m:cu?'[Cu]':metal+'⁺'},motionMs:3250}),
      S('後処理','中間体 ＋ H₂O',direct?'アルコキシド酸素が水から H を受け取る準備をする。':'負電荷は O と α 炭素に分散している。ここでは α 炭素でプロトン化する。',{show:['h','w']}),
      S(direct?'アリルアルコールの生成':'カルボニル基の再生',product,
        direct?'酸素がプロトンを受け取り、C=C が残る。':'O の電子対が C=O を作り、α 炭素に H が入る。新しい置換基は β 位に残る。',{
          form:direct?'o:h':'a:h c:a c=o',break:'h:w',flow:direct?'o>h h:w>w':'o>c=o a=c>h h:w>w',
          labels:{o:'O',w:'OH⁻'},move:{h:direct?[-4.62,1.4,-.12]:[.36,2.38,.45]}}));
    m.modelKey='基質は '+input+'。紫は β 炭素、橙は移る基。Me = CH₃、Et = C₂H₅、Ph = C₆H₅。';
    return choice(id,m);
  }
  group('selectivity','鎖状基質と試薬の比較','基質と試薬',[
    metalCase('phenyl','PhMgBr｜1,2 体 88%','Me','Ph','Ph','MgBr',true),
    metalCase('phenyl14','PhMgBr｜1,4 体 12%','Me','Ph','Ph','MgBr',false),
    metalCase('ethyl','EtMgBr｜1,4 体 60%','Me','Ph','Et','MgBr',false),
    metalCase('ethyl12','EtMgBr｜1,2 体 40%','Me','Ph','Et','MgBr',true),
    metalCase('tbuPh','t-Bu 置換体 ＋ PhMgBr｜1,4','t-Bu','Ph','Ph','MgBr',false),
    metalCase('tbuEt','t-Bu 置換体 ＋ EtMgBr｜1,4','t-Bu','Ph','Et','MgBr',false),
    metalCase('cinnamaldehyde','シンナムアルデヒド＋PhMgBr','H','Ph','Ph','MgBr',true),
    metalCase('cinnamylEt','シンナムアルデヒド＋EtMgBr','H','Ph','Et','MgBr',true),
    metalCase('chalcone','カルコン ＋ PhLi｜1,2','Ph','Ph','Ph','Li',true)
  ],.065,-.08);
  group('copper','環状エノン｜銅の有無','試薬',[
    metalCase('mg','MeMgI｜1,2-付加','','','Me','MgI',true,true),
    metalCase('cubr','MeMgI ＋ CuBr｜1,4-付加','','','Me','Cu',false,true),
    metalCase('cu','Me₂CuLi｜1,4-付加','','','Me','Cu',false,true)
  ],.12,-.09);

  const aza=reaction('アミンの共役付加','イミンの生成では窒素がカルボニル炭素につく。ここでは β 位にアミノ基が残る。プロトン移動は溶媒を介した模式図で示す。',
    {...chain,n:nu('NHR',1.83,-3.11,1.91),h:H(3.28,-2.81,2.21),p:H(-4.55,2.42),q:B('A',-3.32,3.23),
      u:B('B',5.09,-1.67,.76),tH:H(-.01,3.01),w:B('A',1.26,3.68)},bonds+' n:h p:q w:tH',
    S('β 炭素への攻撃','MeCOCH=CHMe ＋ RNH₂ → 双性イオン','アミンの N が β 位を攻撃する。N は正、カルボニル酸素は負の形式電荷をもつ。',{
      form:'n:b a:b a=c c:o',move:{n:[1.83,-1.81,1.24],h:[3.27,-1.94,1.39]},labels:{n:'N⁺HR',o:'O⁻'},flow:'n>b a=b>a=c c=o>o'}),
    S('エノールへのプロトン移動','MeC(OH)=CHCH(NHR)Me','溶媒を介した受け渡しをまとめて示す。酸素に H がつき、N の正電荷が消える。',{
      form:'o:p u:h',break:'n:h p:q',move:{h:[4.08,-2.18,.81],p:[-4.48,1.46,.31],q:[-3.85,3.48,.14]},labels:{n:'NHR',o:'O',u:'B⁺',q:'A⁻'},flow:'o>p p:q>q u>h n:h>n',motionMs:3400}),
    S('互変異性化','MeCOCH₂CH(NHR)Me','溶媒から α 位に H が入り、酸素がプロトンを失ってケト形に戻る。酸・塩基の回収は省略した。',{
      form:'c=o c:a a:tH q:p',break:'o:p w:tH',move:{tH:[.13,2.48,.48],p:[-4.62,2.49,.06]},labels:{q:'A',w:'A⁻'},flow:'q>p o:p>c=o a=c>tH w:tH>w'}));
  list.push({...aza,slug:'aza',name:'アミンの 1,4-付加',viewAngle:{yaw:.03,pitch:.04}});

  function ringStereo(sign) {
    const m=reaction(sign>0?'手前の面から｜経路 A':'奥の面から｜経路 B',
      'この環状基質では、新しく入った Ph と α-H が trans になる例を示す。アキラルな条件で二つの面が等価なら、鏡像体が等量ずつ得られる。全ての 1,4-付加に共通する規則ではない。',
      {c:A('C',-1.7,1.02),o:A('O',-1.7,2.94),ph:A('Ph',-3.39,.05),a:A('Cα',0,0),b:A('CHβ',1.71,1.02,0,'reactionCenter'),
        d:A('CH₂',3.4,.04,0),e:A('CH₂',3.43,-1.9,-.58*sign),f:A('CH₂',1.66,-2.91,.58*sign),g:A('CH₂',0,-1.96,0),
        n:nu('Ph',1.79,3.73,2.8*sign),m:B('MgBr',3.81,3.78,2.63*sign),
        h:hidden(H(-3.16,4.04)),w:hidden(B('OH',-4.54,3.58)),p:hidden(H(-1.39,-1.23,-2.57*sign)),q:hidden(B('OH',-2.84,-1.72,-2.85*sign))},
      'ph:c c=o c:a a=b b:d d:e e:f f:g g:a n:m h:w p:q',
      S('半いす形の配座を比べる','二つの等価な配座 ⇄ 環の反転','二重結合の近くはほぼ平面で、離れた二つの炭素が上下に動く。経路 A と B では環の折れ方と Ph の接近面が鏡映関係になる。',{
        move:{e:[3.43,-1.9,.58*sign],f:[1.66,-2.91,-.58*sign],n:[1.79,3.56,2.59*sign],m:[3.81,3.61,2.42*sign]}}),
      S('環の片面から付加','1-ベンゾイルシクロヘキセン ＋ PhMgBr','Ph が β 位に入り、共役系の π 電子が移る。切り替えると環の反対側からの経路を見られる。',{
        form:'b:n a:b a=c c:o',break:'n:m',move:{d:[3.4,.04,.12*sign],e:[3.43,-1.9,.86*sign],f:[1.66,-2.91,-.31*sign],g:[0,-1.96,.47*sign],n:[1.59,2.61,1.38*sign],b:[1.66,1.02,-.21*sign],m:[4.57,3.12,.32*sign]},
        labels:{o:'O⁻',m:'MgBr⁺'},flow:'n:m>b a=b>a=c c=o>o'}),
      S('後処理','エノラート ＋ H₂O','水が近づき、エノラートの酸素が H を受け取る。',{show:['h','w']}),
      S('エノールの生成','PhC(OH)=Cα–CHβ(Ph)','O⁻ がプロトン化される。この時点では α 炭素はまだ平面形である。',{
        show:['p','q'],form:'o:h',break:'h:w',labels:{o:'O',w:'OH⁻'},move:{h:[-2.91,3.49,.14],w:[-5.01,3.74,0]},flow:'o>h h:w>w'}),
      S('反対側からプロトン化','trans 関係の Ph と α-H','互変異性化で溶媒から α 位に H が入る。Ph と H の向きが環の上下で反対になる。図では溶媒とのプロトン交換をまとめて示す。',{
        form:'c=o a:c a:p w:h',break:'o:h p:q',labels:{w:'OH',q:'OH⁻'},move:{p:[-.98,-.95,-1.82*sign],h:[-3.84,4.12,.28],a:[0,.15,.34*sign],g:[.05,-1.8,.83*sign]},
        flow:'w>h o:h>c=o a=c>p p:q>q',motionMs:3550}));
    m.modelKey='橙の Ph と青の α-H の向きを、環を傾けて比べる。Ph = C₆H₅。';
    return choice(sign>0?'front':'back',m);
  }
  group('trans','環状基質の立体選択性','攻撃面',[ringStereo(1),ringStereo(-1)],-.18,.29);
})();
