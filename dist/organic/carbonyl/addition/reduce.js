'use strict';
(() => {
  const {A,H,B,N,C,S,M,add,overall}=Ch10;
  const ketone={c:C('C',0,0),o:A('O',0,1.82),l:A('Me',-1.67,-.96),r:A('Et',1.67,-.96)};
  const carbonyl='l:c c:r c=o';
  const clemmensen=M('acid','酸性｜Clemmensen 還元',
    {...ketone,l:A('Ph',-1.67,-.96),r:A('Me',1.67,-.96),h:hidden(H(-2.25,2.82,1.51)),k:hidden(H(2.12,2.7,-1.21))},carbonyl,
    overall('C=O を CH₂ に変える','PhCOCH₃ → PhCH₂CH₃　Zn(Hg) / HCl',
      'アセトフェノンがエチルベンゼンになる。金属表面で進む反応のため、図では基質と生成物の結合を比較し、亜鉛表面の素過程は省略した。',{
        break:'c:o',form:'c:h c:k',move:{h:[-.44,.92,1.21],k:[.46,.93,-1.2],o:[.1,3.68,0]},hide:['o'],show:['h','k']}));
  const wolff=M('wolff','塩基性｜Wolff–Kishner 還元（黄鳴龍法）',
    {l:A('Ph',-3.51,.98),r:A('Et',-3.51,-.98),c:C('C',-1.89,0),n:A('N',0,0),t:N('N',1.15,1.54),
      h:H(2.54,1.34,.22),j:H(.72,2.91,-.16),q:B('B⁻',4.18,.69,.4),s:B('B⁻',-1.54,4.05,-.12)},'l:c c:r c=n n:t t:h t:j',
    S('ヒドラゾンの脱プロトン化','PhC(=NNH₂)Et → PhC(=NNH⁻)Et','ケトンとヒドラジンの縮合で生じたヒドラゾンから始める。塩基が末端 N のプロトンを取る。',{
      move:{h:[3.06,.07,.63]},form:'q:h',break:'t:h',flow:'q>h t:h>t',labels:{t:'N⁻',q:'B'}}),
    S('プロトン供与体が近づく','PhC(=NNH⁻)Et ↔ PhC⁻(–N=NH)Et','負電荷は炭素側にも分散している。式の二つの構造は同一イオンの共鳴式。溶媒によるプロトン移動を B–H で表す。',{
      move:{h:[-1.41,-2.74,.69],q:[-.12,-3.29,1.01]},via:{q:[[2.22,-2.31,1.28]],h:[[.98,-1.88,1.04]]}}),
    S('炭素のプロトン化','PhCH(Et)–N=NH','末端 N の電子対から N=N ができ、C=N の電子対で炭素が H を受け取る。',{
      move:{h:[-1.51,-1.28,.86],r:[-3.3,-.84,-.79]},break:'q:h',form:'c:n n=t c:h',flow:'t>n=t c=n>h q:h>q',labels:{t:'N',q:'B⁻'}}),
    S('もう一つの N–H が切れる','PhCH(Et)–N=N⁻','塩基が残った N–H から H を受け取る。',{move:{j:[-.43,3.42,-.1]},break:'t:j',form:'s:j',labels:{s:'B',t:'N⁻'},flow:'s>j t:j>t'}),
    S('窒素が脱離','PhCH⁻Et ＋ N₂','N≡N ができるのと同時に C–N の電子対が炭素に残る。安定な窒素分子の生成が反応を進める。',{
      move:{n:[1.57,.25,.12],t:[2.82,1.55,.12],s:[-.47,2.73,.11],j:[-1.51,2.02,.57]},form:'n#t',break:'c:n',flow:'t>n#t c:n>c',labels:{t:'N',c:'C⁻'}}),
    S('炭素が再び H を受け取る','PhCH₂CH₂CH₃　プロピルベンゼン','炭素が溶媒からプロトンを受け取る。もとのカルボニル炭素は CH₂ に変わった。',{
      move:{j:[-1.41,.99,-1.04],l:[-3.29,.86,.79]},form:'c:j',break:'s:j',flow:'c>j s:j>s',labels:{c:'C',s:'B⁻'}}));
  const thio=carbonylTopics.sulfur.find(route=>route.slug==='desulfurize').variants.find(m=>m.substrate==='nickel');
  add('deoxy','紫はもとのカルボニル炭素。Me = CH₃、Et = C₂H₅、Ph = C₆H₅。B⁻ は塩基。',
    'C=O を CH₂ にする還元。アルコールを作る場合との違いは、酸素が生成物に残らないこと。',[
      clemmensen,wolff,{...thio,name:'中性付近｜チオケタールの脱硫'}],{
    question:'官能基が耐えられる条件で選ぶ',lead:'カルボニル酸素を除いて炭素骨格を残す。アルデヒドなら末端の –CHO は –CH₃ になる。',
    rows:[['酸性','Clemmensen 還元は酸に安定な基質に用いる。'],['塩基性','Wolff–Kishner 還元はヒドラゾンを経る。黄鳴龍法では高沸点溶媒と塩基を用いる。'],['脱硫','あらかじめチオケタールを作り、ラネーニッケルで水素化脱硫する。チオケタール化と脱硫の条件は異なる。']]
  },'還元法');
  function hydrogen(id) {
    const ald=id==='aldehyde',unsat=id==='enone';
    return M(id,ald?'アルデヒド｜第一級アルコールへ':unsat?'共役した C=C を先に還元':'ケトン｜第二級アルコールへ',
      {...ketone,l:A(ald?'Et':'Me',-1.67,-.96),r:A(ald?'H':unsat?'CH':'Et',1.67,-.96),
        ...(unsat?{b:A('CH',3.34,0),m:A('Me',5.01,-.96)}:{}),
        h:N('H',unsat?2.34:2.26,2.11,1.95),k:N('H',unsat?3.73:3.66,2.11,1.95)},
      carbonyl+' h:k'+(unsat?' r=b b:m':''),
      overall('触媒表面での水素化',unsat?'MeCOCH=CHMe ＋ H₂ → MeCOCH₂CH₂Me':ald?'EtCHO ＋ H₂ → EtCH₂OH':'MeCOEt ＋ H₂ → MeCH(OH)Et',
        unsat?'この例では Pd/C で C=C が先に還元される。触媒や水素量が変われば C=O の還元も起こりうる。':'Pt、Pd、Ni などを使う接触還元。図では水素の行き先を示し、触媒表面への吸着は省略。',{
          break:'h:k',form:unsat?'r:b r:h b:k':'c:o c:h o:k',move:unsat?{h:[1.74,-2.24,1.01],k:[3.42,1.32,1.01]}:
          {h:[1.04,.62,1.27],k:[-1.56,2.46,.21],o:[-.32,1.76,-.48],l:[-1.54,-.98,.13],r:[1.42,-.83,-.88]}}));
  }
  add('hydrogen','橙は水素分子に由来する H。Me = CH₃、Et = C₂H₅。','接触水素化では触媒表面に近づける面が立体選択性に関係する。',[hydrogen('aldehyde'),hydrogen('ketone'),hydrogen('enone')],{
    question:'C=O と C=C のどちらを残すか',lead:'共役エノンを例にすると、接触水素化では C=C を先に還元して飽和ケトンを得る場合がある。C=O を選択的に還元すればアリルアルコールになる。',
    rows:[['環状基質','環の内側と外側で混み方が異なると、金属表面に近づきやすい面から水素が加わりやすい。']]
  },'基質');
  function chair(eq) {
    const s=eq?1:-1;
    return {...M(eq?'equatorial':'axial',eq?'環状｜OH がエクアトリアル（88%）':'環状｜OH がアキシアル（12%）',
      {c:C('C',1.9,0,.17),o:A('O',3.73,0,.02),a:A('CH₂',.95,1.64,-.34),b:A('CH₂',-.95,1.64,.34),
        d:A('CH',-1.9,0,-.34),e:A('CH₂',-.95,-1.64,.34),f:A('CH₂',.95,-1.64,-.34),t:A('t-Bu',-3.69,0,.29),
        q:B('AlH₃⁻',3.94,1.04,s*3.73),h:N('H',2.73,.33,s*3.05),w:hidden(B('OH',6.19,1.34,0)),k:hidden(H(5.17,.62,.11))},
      'c=o c:a a:b b:d d:e e:f f:c d:t q:h w:k',
      S('ヒドリドが付加','4-tert-ブチルシクロヘキサノン ＋ LiAlH₄','大きな t-Bu 基で環の配座がほぼ固定される。'+(eq?'軸方向からの付加で O は環の外へ張り出す向きになる。':'もう一方の面から付加し、O が軸方向を向く。'),{
        break:'q:h',form:'c:h c:o',flow:'q:h>c c=o>o',labels:{q:'AlH₃',o:'O⁻'},move:{c:[1.9,0,.34],h:eq?[1.9,0,1.9]:[3.45,0,-.2],o:eq?[3.64,0,-.25]:[1.9,0,2.11]}}),
      S('水で後処理','アルコキシド ＋ H₂O','錯体の配位を省略し、アルコキシドのプロトン化を示す。',{hide:['q'],show:['w','k'],move:eq?{}:{w:[4.39,1.4,3.46],k:[3.37,.52,3.07]}}),
      S('アルコールの配座',eq?'trans 体　88%':'cis 体　12%','t-Bu 基はエクアトリアルのまま。'+(eq?'OH もエクアトリアルになる。':'OH はアキシアルになる。'),{
        form:'o:k',break:'w:k',flow:'o>k w:k>w',labels:{o:'O',w:'OH⁻'},move:{k:eq?[4.65,.69,.18]:[2.85,.43,2.86]}})),
      viewAngle:{yaw:-.47,pitch:.86},modelKey:'橙は Al–H の H。t-Bu = C(CH₃)₃。示した割合はこの基質と試薬の組み合わせでの値。'};
  }
  const {cramHydride,selectiveKetone,borohydrideChair}=Ch10Cases;
  const selectExample={...selectiveKetone(), modelKey:'紫はケトンの炭素、橙は移動する H。左端は酢酸エステル。L = O-t-Bu。'};
  const hydrides=chapters.reduction.flatMap((r,i)=>r.variants.slice(0,2).map(m=>({...m,name:(i?'LiAlH₄':'NaBH₄')+'｜'+(m.substrate==='ketone'?'2-ブタノン':'アセトアルデヒド'),substrate:r.slug+'-'+m.substrate,viewAngle:m.viewAngle??r.viewAngle??{yaw:.36,pitch:.19}})));
  add('hydride','橙は B–H または Al–H に由来する H、青は酸素につく H。Me = CH₃、Et = C₂H₅。',
    'C=O をアルコールに還元する。酸素はもとのカルボニル基に由来する。',[...hydrides,chair(true),chair(false),cramHydride(true),cramHydride(false),selectExample,borohydrideChair(true,true),borohydrideChair(true,false),borohydrideChair(false,true),borohydrideChair(false,false)],{
    question:'還元力と立体選択性',lead:'立体障害が小さい側からの接近と、安定な生成物を与える経路が常に一致するとは限らない。環状例ではそれぞれ同じ基質の二つの面を比べる。',
    rows:[['NaBH₄','通常の条件ではアルデヒド・ケトンを還元し、単純なエステルを残しやすい。'],['LiAlH₄','エステルなども還元する。エーテル中でのヒドリド移動後に加水分解する。'],['環状ケトン','OH がエクアトリアルの生成物を先に示すと、4-t-Bu 体と LiAlH₄ は 88：12。NaBH₄ では 3,3,5-トリメチル体が 36：64、2-メチル体が 69：31。'],['Cram 則','この例では、カルボニル基の隣に不斉中心をもつ (S)-3-フェニル-2-ブタノンから、二つのアルコールが 2.5：1 の割合で生じる。']]
  },'試薬と基質');
  const borane=M('borane','ボランとケトン',
    {...ketone,b:B('BH₂',2.8,3.16,.6),h:N('H',3.86,2.19,.92),w:hidden(A('OH',2.71,5.43,.1,'water')),p:hidden(H(1.23,5.26,.17))},carbonyl+' b:h p:w',
    S('酸素が B に配位','MeCOEt ＋ BH₃','電子不足の B がカルボニル酸素から電子対を受け取る。ジボラン由来のボラン一単位で示す。',{
      form:'o:b',labels:{o:'O⁺',b:'BH₂⁻'},flow:'o>b',move:{b:[1.68,2.28,.47],h:[2.28,.96,1.09]}}),
    S('H が炭素へ移る','MeCH(OBH₂)Et','B–H から炭素へ H が移り、O–B 結合が残る。',{
      form:'c:h c:o',break:'b:h',labels:{o:'O',b:'BH₂'},flow:'b:h>c c=o>o',move:{h:[.94,.46,1.25],o:[-.18,1.76,-.5],r:[1.45,-.88,-.72]}}),
    overall('残る二つの B–H も反応','ROBH₂ ＋ 2 MeCOEt → B(OR)₃',
      'R は CH(Me)Et。ほかの二分子も同じ型の還元を受ける。左の一分子に注目し、残りの二つを (OR)₂ としてまとめる。',{
        labels:{b:'B(OR)₂'},move:{b:[2.17,2.1,.21]},show:['w','p']}),
    S('水の酸素がホウ素に付加','B(OR)₃ ＋ H₂O','ホウ酸エステルの B が水の孤立電子対を受け取る。水が結合している間、B は四配位になる。',{
      form:'w:b',flow:'w>b',labels:{b:'B⁻(OR)₂',w:'OH⁺'},
      move:{w:[2.34,4.06,.31],p:[.92,4.33,.21]}}),
    S('O–B の切断とプロトン移動','B(OR)₃ ＋ H₂O → ROH ＋ (RO)₂BOH',
      '水から H がアルコキシ基へ移る。O–B 結合の電子対はアルコキシ基の O に戻る。もとのカルボニル酸素が 2-ブタノールの OH になる。残る二つの OR も加水分解されるとホウ酸になる。',{
      form:'o:p',break:'b:o w:p',labels:{b:'B(OR)₂',w:'OH'},flow:'o>p w:p>w b:o>o',
      move:{p:[.15,3.29,.03],b:[3.71,1.79,.27],w:[3.95,3.64,.29]},motionMs:3200}));
  const boraneEnone={...M('enone','イソホロン｜カルボニル基と C=C',
    {c:C('C',0,1.98),o:A('O',0,3.84),a:A('CH',1.71,.98),b:A('C',1.71,-.98),
     d:A('CH₂',0,-1.98),e:A('C',-1.71,-.98),f:A('CH₂',-1.71,.98),
     m:A('Me',3.38,-1.93),j:A('Me',-3.2,-1.86,1.06),k:A('Me',-3.26,-.31,-1.04),
     z:B('BH₂',2,4.35,.09),h:N('H',3.47,3.83,.31),
     x:hidden(B('BH₂',5.46,1.69,.36)),y:hidden(N('H',5.46,.19,.36)),p:hidden(H(-2.02,4.27,.11)),newOH:hidden(A('OH',3.5,1.51,.48,'water'))},
     'c=o c:a a=b b:d d:e e:f f:c b:m e:j e:k z:h x:y',
     overall('まず C=O が還元される','イソホロン → アリルアルコールのホウ素誘導体',
       'カルボニル炭素に H が移り、もとの酸素が B に結合する。この段階では環の C=C は残る。',{
        break:'z:h',form:'c:o o:z c:h',move:{o:[-.86,3.49,.28],z:[.42,4.57,.33],h:[1.18,2.81,-.68]}}),
     S('次のボランが近づく','環の C=C と BH₃','隣り合う二つの炭素を比べる。下の炭素にはメチル基がついている。',{show:['x','y']}),
     overall('C=C のヒドロホウ素化','C=C → C(BH₂)–C(H)',
       '二重結合のうち、置換基の少ない炭素に B がつき、もう一方に H がつく。図は位置関係を示し、立体異性体の比は扱わない。',{
         break:'x:y',form:'a:b a:x b:y',move:{x:[3.5,1.51,.48],y:[3.16,-.4,.69]}}),
     overall('酸化と加水分解','H₂O₂ / NaOH → 3,5,5-トリメチルシクロヘキサン-1,2-ジオール',
       'C–B が C–OH に変わり、もとのカルボニル酸素も OH になる。二つの OH が隣り合う。ホウ素を含む副生成物は省略した。',{
       break:'o:z a:x',form:'o:p a:newOH',hide:['x','z'],show:['newOH','p'],exchange:true})),
     modelKey:'紫はもとのカルボニル炭素、青緑は酸化で導入する OH。Me = CH₃。',note:'反応の前後で、どの結合が変わったかを比べる。不飽和化合物の還元順序は基質と試薬によって異なる。'};
  add('borane','橙は B–H の H、青は加水分解由来の H。Me = CH₃、Et = C₂H₅。','BH₃ のうち一つの B–H に注目する。実際には複数回の移動を経てホウ酸エステルになる。',[borane,boraneEnone],{
    question:'酸素とホウ素の結合を追う',lead:'アルデヒドの場合は 6 RCHO ＋ B₂H₆ → 2 B(OCH₂R)₃。加水分解で 6 RCH₂OH が得られる。不飽和基質では、C=O の還元に続いて C=C のヒドロホウ素化・酸化が進む場合もある。'});
})();

(() => {
  const {A,H,B,N,C,S,M,add,overall}=Ch10;
  const mpv=M('butanone','2-ブタノン',
    {a:N('C',-2.19,-.49,.22),x:A('O',-1.59,1.21,.02,'water'),al:B('AlL₂',0,2.11,0),h:H(-.95,-1.08,-.56),
      l:A('Me',-4.05,-.64,-.13),r:A('Me',-2.49,-2.22,1.16),
      c:C('C',4.23,-.39,.06),o:A('O',4.27,1.39,.03),m:A('Me',5.91,-1.27,.09),e:A('Et',2.65,-1.35,.07),
      w:hidden(B('i-PrO',1.06,4.67,.38)),p:hidden(H(2.18,4.08,.3))},
    'a:x a:h a:l a:r x:al c=o c:m c:e w:p',
    S('二つの酸素が Al に結合','2-ブタノン ＋ Al(O-i-Pr)₃','ケトンの酸素がアルミニウムに配位し、Al–O–C–H–C–O が六員環状に並ぶ。',{
      move:{o:[1.61,1.21,.04],c:[1.73,-.59,.07],m:[3.43,-1.43,.07],e:[.82,-1.92,-.28]},form:'o:al',labels:{o:'O⁺',al:'AlL₂⁻'},flow:'o>al'}),
    S('六員環状の遷移状態','イソプロポキシ基が酸化され、ケトンが還元される','左の C–H の H が電子対とともに右の炭素へ移る。同時に左で C=O ができ、右でアルコキシドが生じる。',{
      break:'a:h x:al',form:'a=x c:h c:o',flow:'x:al>a=x a:h>c c=o>o',labels:{o:'O',al:'AlL₂'},
      move:{h:[.45,-1.23,.91],a:[-3.13,-.43,.01],x:[-3.13,1.4,0],l:[-4.81,-1.39,-.04],r:[-1.51,-1.39,.05],
        m:[3.31,-1.19,.76],e:[1.42,-1.74,-1.36]},via:{h:[[-.12,-1.34,.96]]},show:['w','p'],motionMs:3500}),
    S('アルコール交換','MeCOEt ＋ i-PrOH ⇄ MeCH(OH)Et ＋ Me₂CO','2-プロパノールと配位子が入れ替わり、2-ブタノールが遊離する。Al の触媒が再生する。',{
      move:{p:[2.99,2.15,.39],w:[.17,3.94,.22]},translate:[['c o e m h',[.79,-.05,.06]]],
      break:'al:o w:p',form:'al:w o:p',flow:'w>al al:o>o o>p w:p>w'}));
  add('mpv','青は移る H、青緑の O はアセトンの酸素。L = O-i-Pr、Me = CH₃、Et = C₂H₅。',
    '2-プロパノールが水素供与体になる。生じるアセトンを系外へ移すと平衡が還元側に傾く。',[mpv],{
    question:'オッペナウアー酸化との関係',lead:'同じ水素移動を逆向きに使える。MPV 還元では 2-プロパノールからケトンへ、オッペナウアー酸化ではアルコールからアセトンなどへヒドリドが移る。'});
  const carbonyl={c:C('C',-1.71,0),o:A('O',-1.71,1.83),l:A('Me',-3.38,-.94),r:A('Me',-.04,-.94)};
  const bonds='c=o c:l c:r';
  const set=(title,eq,detail,delta)=>S(title,eq,detail,{...delta,oneElectron:true});
  const metal=M('alcohol','一分子の還元｜アルコール',
    {...carbonyl,m:B('M',1.35,1.64,.46),p:H(-3.36,3.2),q:B('A',-4.7,3.91),
      n:hidden(B('M',1.54,1.13,1)),h:hidden(H(.65,1.46,.98)),s:hidden(B('A',1.98,2.21,1))},
    bonds+' q:p h:s',
    set('一電子移動','Me₂CO ＋ e⁻ → [Me₂C•–O⁻]','金属から一電子が入る。負電荷と不対電子をあわせもつケチルラジカルアニオンができる。',{
      form:'c:o',flow:'m>o c=o>c c=o>o',labels:{c:'C•',o:'O⁻',m:'M⁺'}}),
    S('酸素へのプロトン化','Me₂C•–OH','プロトン源 HA から H を受け取る。炭素には不対電子が残る。',{
      break:'q:p',form:'o:p',flow:'o>p q:p>q',move:{p:[-2.84,2.66,.17]},hide:['m'],show:['n'],labels:{o:'O',q:'A⁻'}}),
    set('二つ目の電子','Me₂C⁻–OH','炭素上の不対電子と受け取った電子が対になり、炭素の負イオンになる。',{
      flow:'n>c',labels:{c:'C⁻',n:'M⁺'},move:{n:[3.31,-.39,.8]},show:['h','s']}),
    S('炭素へのプロトン化','Me₂CHOH','炭素が H を受け取り、2-プロパノールが生じる。',{
      break:'s:h',form:'c:h',flow:'c>h s:h>s',labels:{c:'C',s:'A⁻'},move:{h:[-.53,.52,1.06],r:[-.14,-.81,-.69]}}));
  const enone=M('enone','共役系の還元｜C=C',
    {c:A('C',-1.65,0),o:A('O',-3.3,.96),r:A('Me',-1.65,-1.82),a:A('CHα',0,.95),b:C('CHβ',1.66,0),t:A('Me',3.35,.94),
      m:B('M',-4.61,-1.12),n:hidden(B('M',4.84,-.87)),h:H(1.86,-3.01,.39),w:B('NH₂',3.33,-3.28,.44),
      p:hidden(H(-.2,3.11,.17)),q:hidden(B('H₂O⁺',1.18,3.91,.26))},
    'r:c c=o c:a a=b b:t w:h p:q',
    set('共役系に一電子が入る','MeCOCH=CHMe ＋ e⁻ → ラジカルアニオン','不対電子と負電荷が共役系に分散する。図は β 位に負電荷を置いた共鳴式。',{
      form:'a:b c=a c:o',labels:{o:'O•',b:'CH⁻',m:'M⁺'},flow:'m>b c=o>c=a a=b>c=a a=b>b c=o>o',motionMs:3100}),
    S('β 位のプロトン化','β 炭素が NH₃ から H を受け取る','紫の炭素に H が結合し、中性のラジカルが残る。',{
      move:{h:[1.74,-1.56,.53]},break:'w:h',form:'b:h',flow:'b>h w:h>w',labels:{w:'NH₂⁻',b:'CHβ'},show:['n']}),
    set('エノラートになる','もう一電子が加わる','ラジカルが一電子を受け取る。後処理前の中間体をエノラートの共鳴式で表した。',{
      flow:'n>o',labels:{o:'O⁻',n:'M⁺'},hide:['m','w']}),
    S('後処理','エノラート ＋ H₃O⁺','酸性の水で後処理する。',{show:['p','q'],hide:['n']}),
    S('飽和ケトン','MeCOCH₂CH₂Me','α 炭素に H が入り、カルボニル基が再生する。',{
      form:'a:p a:c c=o',break:'p:q',move:{p:[.1,2.47,.67]},flow:'o>c=o a=c>p p:q>q',labels:{o:'O',q:'H₂O'}}));
  add('metal','M は一電子を渡す金属の模式表示。点は不対電子。Me = CH₃、HA はプロトン源。',
    '一電子移動とプロトンの受け取りを区別する。金属イオンの会合や溶媒和は省略した。',[metal,enone],{
    question:'一電子を受け取った後の分岐',lead:'ケチルがプロトンを受け取ってさらに還元されればアルコールになる。二分子のケチルが結合すればピナコール型のジオールになる。',
    rows:[['共役系','Li / 液体 NH₃ などでは共役した C=C が還元される。条件や試薬量によっては C=O の還元まで進む。']]
  },'還元される部分');
  const pinacol=M('acetone','アセトン二分子',
    {c:C('C',-2.68,0),o:A('O',-2.68,1.83),l:A('Me',-4.35,-.94),r:A('Me',-1.06,-.92),
      b:C('C',2.68,0),u:A('O',2.68,1.83),j:A('Me',4.35,-.94),k:A('Me',1.06,-.92),
      m:B('M',-.1,2.64),n:B('M',1.12,3.33),w:hidden(B('OH',-3.94,3.9)),q:hidden(B('OH',3.94,3.9)),
      p:hidden(H(-2.57,3.41)),h:hidden(H(2.57,3.41))},bonds+' b=u b:j b:k w:p q:h',
    set('二分子が各一電子を受け取る','2 Me₂CO ＋ 2 e⁻ → 2 Me₂C•–O⁻','電子が一つずつ入り、二つのケチルラジカルアニオンができる。',{
      form:'c:o b:u',labels:{c:'C•',b:'C•',u:'O⁻',o:'O⁻',m:'M⁺',n:'M⁺'},flow:'m>o c=o>o c=o>c n>u b=u>u b=u>b'}),
    set('炭素同士が結合','⁻O–CMe₂–CMe₂–O⁻','二つの不対電子が対を作り、二つのカルボニル炭素が直接結合する。',{
      move:{c:[-.99,0,0],b:[.99,0,0],o:[-1.43,1.73,-.25],u:[1.43,1.73,.25],l:[-2.65,-.81,-.79],r:[-1.21,-1.19,1.39],j:[2.65,-.81,.79],k:[1.21,-1.19,-1.39]},
      form:'c:b',labels:{b:'C',c:'C'},flow:'b>c:b c>c:b',hide:['m','n'],show:['w','q','p','h']}),
    S('二つの O⁻ がプロトン化','HO–CMe₂–CMe₂–OH　ピナコール','後処理で隣り合う二つの炭素に OH がついた 1,2-ジオールを得る。',{
      move:{p:[-2.54,2.45,.13],h:[2.54,2.45,-.13]},form:'p:o h:u',break:'w:p q:h',flow:'o>p w:p>w u>h q:h>q',labels:{o:'O',u:'O',w:'OH⁻',q:'OH⁻'}}));
  add('pinacol','紫は結合する二つのカルボニル炭素。M は一電子供与体、Me = CH₃。','ラジカルアニオンの二量化が新しい C–C 結合を生む。',[pinacol],{
    question:'アルドール付加との違い',lead:'ピナコールカップリングでは二つのカルボニル炭素が結合する。アルドール付加では α 炭素とカルボニル炭素の間に結合ができる。'});
})();
