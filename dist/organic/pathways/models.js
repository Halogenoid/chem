'use strict';
// Atom IDs persist across frames, including the atoms that leave the main molecule.
// Summary transitions represent net changes rather than elementary steps.
const pathwayModels=(()=>{
  const builders={};
  const A=atom, S=stage;
  const track=(name,x,y,z=0)=>A(name,x,y,z,'proton');
  const sum=(title,equation,detail,change)=>S(title,equation,detail,{...change,summary:true});
  function make(name,equation,key,note,atoms,bonds,...steps){
    const result=reaction(name,note,atoms,bonds,...steps);
    return Object.assign(result,{equation,modelKey:key});
  }
  function variants(label,items){
    return {label,variants:Object.entries(items).map(([substrate,model])=>({...model,substrate}))};
  }
  function pinacol(h){
    const group=h?'H':'Me';
    return make(h?'ヒドリド移動｜フェニルエタン-1,2-ジオール':'メチル移動｜ピナコール',
      h?'PhCH(OH)CH₂OH → PhCH₂CHO ＋ H₂O':'Me₂C(OH)–C(OH)Me₂ → Me₃C–C(=O)Me ＋ H₂O',
      '青の '+group+' が移動する。'+(h?'Ph はフェニル基。':'Me はメチル基。'),
      '水として出た O と、生成物の C=O に残る O を見分ける。脱離と移動が協奏的に進む場合もある。分子内の 1,2-移動なので、移動基だけが単独のイオンとして離れる段階はない。',
      {l:A('C',-.8,0),r:A('C',.8,0),a:A(h?'Ph':'Me',-1.7,-1,-.84),b:A(h?'H':'Me',-1.52,-.42,1.44),
       x:A(h?'H':'Me',1.76,-1.08,.65),g:track(group,1.38,1.35,.55),
       leave:A('OH',-1.52,1.34,-.32),o:A('O',1.4,.08,-1.46),h:A('H',2.38,.54,-1.5),
       w:A('H₂O⁺',-3.85,1.8),p:A('H',-2.78,1.7),base:hidden(A('H₂O',4.23,-.2,-.52))},
      'l:r l:a l:b l:leave r:x r:g r:o o:h w:p',
      S('一方の OH がプロトンを受け取る','–OH ＋ H₃O⁺ ⇌ –OH₂⁺ ＋ H₂O',
        h?'ベンジル位から水が離れると、隣の芳香環が正電荷を安定化できる。':'対称なジオールなので、どちらの OH から始めても同じ生成物になる。',
        {break:'w:p',form:'leave:p',labels:{leave:'OH⁺',w:'H₂O'},move:{p:[-2.4,1.03,-.4],w:[-3.95,1.35,0]},flow:'leave>p w:p>w',expandedIon:'w'}),
      S('水が脱離する','C–OH₂⁺ → C⁺ ＋ H₂O','C–O 結合の電子対を酸素が受け取る。左の炭素には三つの結合と空の p 軌道が残る。左上の水が、ここで離れた水分子。',
        {labels:{leave:'H₂O','l':'C⁺'},hide:['p','w'],break:'l:leave leave:p',
          move:{leave:[-3.15,1.88,0],p:[-3.85,2.1,0],a:[-1.53,-1.18,-.51],b:[-1.54,1.17,.51]},flow:'l:leave>leave'}),
      S(group+' の移動と C=O の形成',h?'PhCH⁺–CH₂OH → PhCH₂–CH=OH⁺':'Me₂C⁺–C(OH)Me₂ → Me₃C–C(=OH⁺)Me',
        '右の C–'+group+' 結合が左の空の軌道に電子対を渡す。同時に右の O の孤立電子対が C=O をつくり、正電荷は O に移る。',
        {break:'r:g',form:'l:g r=o',labels:{l:'C',o:'O⁺'},show:['base'],
         move:{g:[-1.46,1.35,-.35],a:[-1.62,-1.12,-.64],b:[-1.38,-.26,1.34],x:[1.57,-1.22,.2],o:[1.52,1.1,-.36],h:[2.53,1.04,-.4]},
         via:{g:[[.04,1.86,.6]],b:[[-1.69,.52,1.46]]},flow:'r:g>l o>r:o'}),
      S('水が H⁺ を受け取る','C=OH⁺ ＋ H₂O → C=O ＋ H₃O⁺','水が塩基として働く。O–H 結合の電子対は元のカルボニル酸素に戻り、酸触媒が再生する。',
        {break:'o:h',form:'base:h',labels:{o:'O',base:'H₂O⁺'},move:{h:[3.27,.29,-.48]},flow:'base>h o:h>o'}));
  }
  builders['pinacol-shift']=()=>variants('移動基',{methyl:pinacol(false),hydride:pinacol(true)});
  builders.periodate=()=>make('過ヨウ素酸塩','Me₂C(OH)–CH(OH)Me → Me₂CO ＋ MeCHO',
    'I はヨウ素。酸化剤の周辺の O とプロトン移動は簡略化。','二つの酸素が同時に酸化剤に届く配置ほど環化しやすい。右の炭素に結合した H は生成物にも残る。',
    {a:A('C',-.82,0),b:A('CH',.82,0),m:A('Me',-1.78,-1,-.52),n:A('Me',-1.56,-.22,1.32),k:A('Me',1.79,-.95,.69),
     x:A('OH',-1.24,1.44),y:A('OH',1.24,1.44),i:A('IO₄⁻',0,3.25)},
    'a:b a:m a:n b:k a:x b:y',
    sum('環状エステルをつくる','1,2-ジオール ＋ IO₄⁻ → 環状エステル ＋ H₂O','二つの OH の酸素とヨウ素をつないで五員環をつくる。図の IO₃ は環の外側の酸素を含む略記。',
      {labels:{x:'O',y:'O',i:'IO₃⁻'},form:'i:x i:y',move:{i:[0,2.24,0]}}),
    sum('二つのカルボニルに分かれる','環状エステル → Me₂CO ＋ MeCHO ＋ IO₃⁻','C–C 結合と二つの O–I 結合が切れ、両側に C=O ができる。ヨウ素は＋7 から＋5 に還元される。',
      {break:'a:b i:x i:y',form:'a=x b=y',move:{a:[-1.8,0,0],b:[1.8,0,0],m:[-2.6,-1.18,0],n:[-.97,-1.16,0],k:[2.65,-1.15,0],x:[-1.82,1.29,0],y:[1.82,1.29,0],i:[0,2.9,0]}}));
  builders.peroxide=()=>make('自動酸化','EtOCH₂Me ＋ O₂ → EtOCH(OOH)Me',
    '• は不対電子。Et はエチル基、Me はメチル基。','新しいラジカルが次の O₂ と反応できる。模型では開始剤を X•、もう一分子のエーテルを R–H とした。',
    {c:A('CH',0,0),a:A('EtO',-1.42,-.42,.4),m:A('Me',1.26,-.82,-.45),h:A('H',.08,1.15),x:A('X•',.16,2.68),
     o:hidden(A('O₂',-.97,3.38,-.42)),p:hidden(A('O•',1.05,2.12)),r:hidden(A('R',3.85,1.1)),q:hidden(track('H',2.77,1.25))},'a:c c:m c:h r:q',
    sum('水素原子を引き抜く','EtOCH₂Me ＋ X• → EtO–ĊH–Me ＋ XH','C–H 結合の電子の一つが炭素に残る。酸素に隣接したラジカルが生じる。',
      {flow:'x>x:h c:h>x:h c:h>c',oneElectron:true,break:'c:h',form:'x:h',labels:{x:'X',c:'CH•'},move:{x:[-2.82,2.21,0],h:[-2.86,1.12,0]},show:['o']}),
    sum('酸素が結合する','EtO–ĊH–Me ＋ O₂ → EtOCH(OO•)Me','炭素と酸素の間に σ 結合ができる。末端の O に不対電子がある。',
      {hide:['x','h'],show:['p','r','q'],labels:{c:'CH',o:'O'},form:'c:o o:p',move:{o:[-.24,1.42,.28]}}),
    sum('別の分子から H を受け取る','ROO• ＋ RH → ROOH ＋ R•','O の不対電子と C–H 結合の電子一つが O–H 結合をつくる。もう一つの電子は C に残り、新しいラジカルが生じる。',
      {flow:'p>p:q r:q>p:q r:q>r',oneElectron:true,break:'r:q',form:'p:q',labels:{r:'R•',p:'O'},move:{q:[1.97,1.56,0]}}));
  builders.mercury=()=>make('アルコキシ水銀化','t-BuCH=CH₂ ＋ EtOH → t-BuCH(OEt)CH₃',
    'X は CF₃COO。青の O がエタノール由来。','最後の還元は結合の変化を示したもの。アルコールが入る位置と、HgX が外れた位置を比較する。',
    {a:A('CH',-.73,0),b:A('CH₂',.73,0),r:A('t-Bu',-1.58,-1.25),hg:A('HgX⁺',0,2.44),o:track('O',-2.74,2,-1),e:A('Et',-4,1.54,-1),p:A('H',-2.89,3,-1),x:A('X⁻',-4.49,3.36,-.6),h:hidden(A('H',3,1.58))},
    'a=b a:r o:e o:p',
    sum('架橋したイオンをつくる','C=C ＋ HgX⁺ → メルクリニウムイオン','二重結合の両炭素が水銀に結合する。正電荷は三員環全体に分布し、ここでは Hg 側に＋を付けて示す。',
      {form:'a:b a:hg b:hg',move:{hg:[0,1.42,1.05]}}),
    S('EtOH が反対側から攻撃','架橋イオン ＋ EtOH → t-BuCH(O⁺HEt)CH₂HgX','内部炭素と Hg の結合が切れ、EtOH の O が結合する。酸素にはまだ H がある。',
      {break:'a:hg',form:'a:o',flow:'o>a a:hg>hg',labels:{o:'O⁺',hg:'HgX'},move:{o:[-1.54,1.04,-.95],e:[-2.94,.79,-1.23],p:[-1.74,2.09,-1.24],hg:[1.76,1.26,.48],x:[-3.01,3.03,-1]}}),
    S('脱プロトン化','R–O⁺HEt ＋ X⁻ → R–OEt ＋ HX','酸素から H⁺ が外れ、電荷を持たないエーテルになる。',
      {break:'o:p',form:'x:p',flow:'x>p o:p>o',labels:{o:'O',x:'X'},move:{p:[-2,3,-1]}}),
    sum('脱水銀化','–CH₂HgX → –CH₃','NaBH₄ による還元で、HgX の位置に H が入る。水銀とホウ素を含む副生成物は省略した。',
      {break:'b:hg',form:'b:h',show:['h'],hide:['hg','x','p'],move:{h:[1.58,.76,.2],hg:[1.87,2.83,0]}}));
  builders.ptc=()=>make('相間移動触媒','EtBr ＋ NaCN → EtCN ＋ NaBr',
    '初期視点で上が有機相、下が水相。Q⁺ は第四級アンモニウム。','Q⁺ は反応前後で消費されない。イオン対を共有結合の線でつながずに示した。',
    {m:A('Me',1.56,2.68,.44),a:A('CH₂',1.2,1.32),b:A('Br',2.92,1.32),c:track('C⁻',-1.36,-1.74),n:A('N',-2.59,-1.74),q:A('Q⁺',-2.66,1.6),x:A('Br⁻',-1.23,1.6),na:A('Na⁺',.4,-1.74)},'m:a a:b c#n',
    sum('水相との境界でイオン交換','Q⁺Br⁻ ＋ NaCN → Q⁺CN⁻ ＋ NaBr','Br⁻ が水相に移り、CN⁻ が Q⁺ とイオン対をつくる。',
      {move:{x:[1.7,-1.72,0],c:[-1.34,-.43,.28],n:[-2.58,-.43,.28],q:[-3.83,.44,0]}}),
    sum('求核剤が有機相に入る','Q⁺CN⁻（界面）→ Q⁺CN⁻（有機相）','反応するのは CN⁻ の C。C–Br 結合の延長線上に近づく。',{translate:[['c n',[.18,1.75,-.28]],['q',[0,1.45,0]]]}),
    S('炭素側から SN2 置換','CH₃CH₂Br ＋ CN⁻ → CH₃CH₂CN ＋ Br⁻','新たに Br⁻ が離れる。Q⁺ はこの Br⁻ と対になって次のイオン交換に参加する。',
      {break:'a:b',form:'a:c',labels:{c:'C',b:'Br⁻'},flow:'c>a a:b>b',move:{a:[.24,1.32,0],m:[-.31,2.73,-.23],b:[2.59,.96,0],q:[3.73,1.91,0]},via:{q:[[0,3.95,0]]}}));
  function hx(h,shift){
    const g=h?'H':'Me',ratio=h?(shift?60:40):(shift?83:17);
    const product=h?(shift?'Me₂C(Cl)–CH₂Me':'Me₂CH–CH(Cl)Me'):(shift?'Me₂C(Cl)–CH(Me)₂':'Me₃C–CH(Cl)Me');
    const first=h?'Me₂CH':'Me₃C';
    return make((h?'ヒドリド':'メチル')+(shift?'移動':'移動なし')+'（'+ratio+'%）',first+'–CH=CH₂ ＋ HCl → '+product,
      '青は移動候補の '+g+'。Me は CH₃。','数字はこの基質に HCl を付加させた教科書の例。下の四つの式で同じ出発物の経路を比べる。',
      {a:A('C',-1.52,0),b:A('CH',0,0),c:A('CH₂',.88,-1.2),m:A('Me',-2.24,-1.22,-.68),n:A('Me',-2.3,.08,1.27),g:track(g,-1.91,1.39,-.36),p:A('H',2.38,-1.57),x:A('Cl',3.42,-.83)},
      'a:m a:n a:g a:b b=c p:x',
      S('末端炭素に H が付加',first+'–CH=CH₂ ＋ HCl → '+first+'–CH⁺–Me ＋ Cl⁻','内部炭素に空の p 軌道を持つ第二級カルボカチオンができる。',
        {break:'p:x',form:'b:c c:p',labels:{x:'Cl⁻',b:'CH⁺'},flow:'b=c>p p:x>x',move:{p:[1.95,-1.19,0],x:[2.12,1.92,.4]}}),
      ...(shift?[S('1,2-'+(h?'ヒドリド':'メチル')+'移動',first+'–CH⁺–Me → '+(h?'Me₂C⁺–CH₂Me':'Me₂C⁺–CH(Me)₂'),
        '青い '+g+' が結合電子対とともに隣の炭素へ移る。正電荷を持つのは、移動基が離れた側の第三級炭素になる。',
        {break:'a:g',form:'b:g',flow:'a:g>b',labels:{a:'C⁺',b:'CH'},move:{g:[.73,1.25,.43],n:[-2.32,1.15,.4],x:[-1.17,2.87,-1.27]},via:{g:[[-.58,1.76,.13]],x:[[.25,2.87,-1]]}})]:[]),
      S('Cl⁻ が結合する',product+'　'+ratio+'%',shift?'転位後の第三級炭素に Cl がつく。':'転位を経由せず、最初の第二級炭素に Cl がつく。',
        {form:shift?'a:x':'b:x',labels:shift?{a:'C',x:'Cl'}:{b:'CH',x:'Cl'},flow:shift?'x>a':'x>b',
         move:{x:shift?[-1.88,.48,-1.62]:[.66,1.38,.52],n:shift?[-2.15,1.28,.74]:[-2.3,.08,1.27]}}));
  }
  builders['hx-shift']=()=>variants('経路',{methyl:hx(false,true),direct:hx(false,false),hydride:hx(true,true),capture:hx(true,false)});
  const alkeneCore=()=>({a:A('CH',-.74,0),b:A('CH',.74,0),m:A('Me',-1.54,-1.23),n:A('Me',1.54,-1.23)});
  const alkeneBonds='a=b a:m b:n';
  builders.simmons=()=>make('Simmons–Smith','cis-2-ブテン ＋ ICH₂ZnI → cis-1,2-ジメチルシクロプロパン ＋ ZnI₂',
    '青の CH₂ が新たな環の頂点になる。','環の平面を横から見ると、二つの Me が同じ側にある。遊離カルベンを経ずに炭素を一つ加える。',
    {...alkeneCore(),g:track('CH₂',0,1.96,1.67),i:A('I',-1.83,2.72,1.82),z:A('ZnI',1.85,2.67,1.6)},alkeneBonds+' g:i g:z',
    sum('片面から接近する','C=C ＋ ICH₂ZnI','同じ面から二つの炭素へ近づく。中間体を単離できることを表す段階ではない。',{translate:[['g i z',[0,-.87,-.18]]]}),
    sum('二つの結合が同時にできる','cis-1,2-ジメチルシクロプロパン ＋ ZnI₂','C=C が単結合になり、二つの炭素がともに CH₂ と結合する。',
      {break:'g:i g:z',form:'a:b a:g b:g i:z',move:{g:[0,.74,1.08],i:[-.94,2.84,.48],z:[.94,2.84,.48],m:[-1.73,-1.13,.36],n:[1.73,-1.13,.36]}}));
  function diol(os){
    const name=os?'OsO₄':'KMnO₄';
    return make(name+'｜syn 付加','cis-2-ブテン → meso-2,3-ブタンジオール',
      '青は同じ面から入る二つの O。金属部分は略記。','出発物が cis-2-ブテンの場合、二つの OH が同じ面から入ると内部に対称面を持つ meso 体になる。',
      {...alkeneCore(),x:track('O',-1.17,1.87,1.33),y:track('O',1.17,1.87,1.33),z:A(os?'OsO₂':'MnO₂⁻',0,2.99,1.33)},alkeneBonds+' x=z z=y',
      sum('環状エステルができる','C=C ＋ '+(os?'OsO₄':'MnO₄⁻')+' → 五員環状の中間体','同じ面に二つの C–O 結合ができる。金属に結合する残りの酸素はまとめて示す。',
        {form:'a:b a:x b:y x:z z:y',move:{x:[-1.21,.91,1.02],y:[1.21,.91,1.02],z:[0,1.91,1.91],m:[-1.37,-1.32,.17],n:[1.37,-1.32,.17]}}),
      sum('C–O を残して金属を外す',os?'還元処理 → 1,2-ジオール':'加水分解 → 1,2-ジオール','炭素と酸素の結合を保ったまま、二つの O がそれぞれ OH になる。無機生成物は省略。',
        {break:'x:z z:y',hide:['z'],labels:{x:'OH',y:'OH'},move:{z:[0,3.1,2],x:[-1.37,.87,1.04],y:[1.37,.87,1.04]}}));
  }
  builders.dihydroxylation=()=>variants('酸化剤',{permanganate:diol(false),osmium:diol(true)});
  function ozone(oxidative){
    return make(oxidative?'酸化的後処理｜H₂O₂':'還元的後処理｜Me₂S','Me₂C=CHMe → Me₂CO ＋ '+(oxidative?'MeCOOH':'MeCHO'),
      '青い H を持つ側を追う。O₃ の結合は共鳴式の一つ。','オゾニドに至る骨格変化を示す。酸化的後処理ではアルデヒド側だけがさらに酸化される。',
      {a:A('C',-.76,0),b:A('C',.76,0),m:A('Me',-1.56,-1.21),n:A('Me',-1.56,1.21),p:A('Me',1.56,-1.21),h:track('H',1.45,1.01),
       x:A('O⁻',-1.19,3.01,.94),y:A('O⁺',0,3.71,1),z:A('O',1.19,3.01,.94),oh:hidden(A('OH',.62,2.22,-.45))},
      'a=b a:m a:n b:p b:h x:y y=z',
      sum('一次オゾニドの生成','C=C ＋ O₃ → 一次オゾニド','O が三つ連続する五員環ができる。',
        {form:'a:b a:x b:z y:z',labels:{x:'O',y:'O'},move:{x:[-1.15,1.13,.82],y:[0,1.94,1.12],z:[1.15,1.13,.82],n:[-1.85,.21,-1.04],h:[1.57,.19,-.88]},via:{n:[[-1.91,.47,-.72]],h:[[1.72,.4,-.46]]}}),
      sum('環が二つに分かれる','Me₂C=O ＋ MeCH=O⁺–O⁻','カルボニル化合物とカルボニルオキシドの組が生じる。一方の開裂方向を示す。',
        {break:'a:b x:y',form:'a=x b=z',labels:{z:'O⁺',y:'O⁻'},move:{a:[-1.7,0,0],b:[1.7,0,0],m:[-2.55,-1.21,0],n:[-2.55,1.21,0],x:[-.58,0,0],p:[2.94,-.88,0],h:[1.76,1.13,0],z:[.71,-.76,0],y:[.62,-2.12,.18]},via:{z:[[.09,.28,.87]],y:[[-.02,-.48,1.97]],x:[[-1.35,.74,.19]],h:[[2.13,.76,-.62]]}}),
      sum('再結合してオゾニドになる','カルボニル化合物 ＋ カルボニルオキシド → オゾニド','新しい五員環には O–O 結合が一つと、両側を炭素に挟まれた O が一つある。',
        {form:'a:x b:x b:z y:a',labels:{z:'O',y:'O'},move:{a:[-1.2,0,0],b:[1.2,0,0],m:[-2.44,-.28,.87],n:[-2.17,.61,-.92],p:[2.42,-.18,.9],h:[1.93,.47,-.78],x:[0,.87,.26],y:[-.73,-1.3,.19],z:[.73,-1.3,-.17]}}),
      sum('後処理で環を開く','Me₂CO ＋ MeCHO','両側で C=O ができる。酸化的後処理でも、まずこの段階の炭素骨格を考える。酸素の交換や副生成物は省略。',
        {break:'b:x y:a y:z',form:'a=x b=z',hide:['y'],move:{a:[-1.67,0,0],b:[1.67,0,0],x:[-1.67,1.27,0],z:[1.67,-1.27,0],m:[-.54,-.92,0],n:[-2.87,-.79,0],p:[2.87,.8,0],h:[.69,.62,0]},via:{m:[[-1.68,-1.27,.81]],h:[[1.37,1.06,-.57]],y:[[-.67,-2.44,.45]]}}),
      ...(oxidative?[sum('アルデヒドを酸化する','MeCHO ＋ H₂O₂ → MeCOOH ＋ H₂O','C–H を持つ側のアルデヒドが酸になる。ここでは水素の交換を追わず、官能基の変化を示す。',
        {break:'b:h',form:'b:oh',hide:['h'],show:['oh'],exchange:true,move:{oh:[.58,.79,0]}})]:[]));
  }
  builders.ozone=()=>variants('後処理',{reductive:ozone(false),oxidative:ozone(true)});
  function boron(yne,d){
    const a=yne?'C':'CH',b=yne?'C':'CH₂',label=d?'D':'H';
    return make(d?'重水素標識｜AcOD':'酢酸｜AcOH',yne?'MeC≡CMe → cis-MeCH=CHMe':'MeCH=CH₂ → '+(d?'MeCH₂CH₂D':'MeCH₂CH₃'),
      '青は酢酸に由来する '+label+'。B の置換基は R で略記。','最初にホウ素が結合した位置に、後から酢酸由来の原子が入る。',
      {a:A(a,-.74,0),b:A(b,.74,0),m:A('Me',yne?-2.24:-1.55,yne?0:-1.22),...(yne?{n:A('Me',2.24,0)}:{}),
       h:A('H',-.54,1.87,.77),z:A('BR₂',.76,1.87,.77),p:hidden(track(label,2.67,1.21)),o:hidden(A('OAc',2.85,2.37))},
      (yne?'a#b b:n':'a=b')+' a:m h:z o:p',
      S('B と H が同じ面から付加',yne?'MeC≡CMe → MeCH=C(BR₂)Me':'MeCH=CH₂ → MeCH₂CH₂BR₂','π 電子対が B に向かい、B–H 結合の電子対が隣の炭素と H の結合をつくる。',
        {break:'h:z',form:(yne?'a=b':'a:b')+' a:h b:z',flow:(yne?'a#b':'a=b')+'>z h:z>a',show:['o','p'],
        move:{h:[-1.36,.96,yne?0:.71],z:[1.45,1.36,yne?0:.73],...(yne?{m:[-1.54,-1.24,0],n:[1.54,-1.24,0]}:{})}}),
      sum('C–B が C–'+label+' に変わる','C–B ＋ AcO'+label+' → C–'+label+' ＋ AcO–B','酢酸との反応では C–B を C–O に酸化しない。'+(yne?'二つの H は同じ側に並ぶ。':'還元後は二重結合が残らない。'),
        {break:'b:z o:p',form:'b:p z:o',move:{p:[1.35,.95,yne?0:.64],z:[1.28,2.85,.32],o:[2.81,2.7,.29]}}));
  }
  builders['boron-h']=()=>variants('酸',{acetate:boron(false,false),deuterium:boron(false,true)});
  builders['yne-bh']=()=>boron(true,false);
  builders.diimide=()=>make('ジイミド','MeCH=CHMe ＋ HN=NH → MeCH₂CH₂Me ＋ N₂',
    '青はジイミドの二つの H。','電子対三つが環状に移動する。二つの H は二重結合の同じ面に届く。',
    {...alkeneCore(),x:A('N',-.64,2.89,1.35),y:A('N',.64,2.89,1.35),h:track('H',-1.25,2.12,.96),k:track('H',1.25,2.12,.96)},alkeneBonds+' x=y x:h y:k',
    sum('同じ面から近づく','cis-HN=NH ＋ cis-2-ブテン','N=N の同じ側に H が二つある。',{translate:[['x y h k',[0,-.48,0]]]}),
    S('二つの H を渡す','ブタン ＋ N₂','二つの N–H 結合が切れ、N≡N と二つの C–H 結合ができる。',
      {break:'x:h y:k',form:'a:b a:h b:k x#y',flow:'a=b>h x:h>x:y y:k>b',move:{x:[-.57,3.16,1],y:[.57,3.16,1],h:[-1.25,.8,.71],k:[1.25,.8,.71]}}));
  builders.nbs=()=>make('アリル位の臭素化','CH₂=CHCH₃ ＋ NBS → CH₂=CHCH₂Br ＋ スクシンイミド',
    '青は引き抜かれるアリル位の H。• は不対電子。','NBS が臭素を補給する段階は下の式を参照。Br₂ の付加とは異なり、C=C は残る。',
    {a:A('CH₂',-2.39,-.41),b:A('CH',-1.12,.32),c:A('CH₂',.23,-.39),h:track('H',1.02,.4,.19),r:A('Br•',1.97,1.52,.26),x:hidden(A('Br',1.87,-1.59)),y:hidden(A('Br',3.86,-1.59))},
    'a=b b:c c:h x:y',
    sum('アリルラジカルをつくる','CH₂=CHCH₃ ＋ Br• → CH₂=CHCH₂• ＋ HBr','Br• が H 原子を受け取る。π 結合の隣の炭素に不対電子が残る。',
      {flow:'r>r:h c:h>r:h c:h>c',oneElectron:true,break:'c:h',form:'r:h',labels:{r:'Br',c:'CH₂•'},move:{h:[1.65,1.18,.19],r:[3.06,1.78,0]},show:['x','y']}),
    sum('Br₂ から Br を取る','CH₂=CHCH₂• ＋ Br₂ → CH₂=CHCH₂Br ＋ Br•','アリルラジカルが Br 原子と結び付き、もう一方の Br は次の連鎖を担う。',
      {flow:'c>c:x x:y>c:x x:y>y',oneElectron:true,break:'x:y',form:'c:x',labels:{c:'CH₂',y:'Br•'},move:{x:[1.88,-.97,.2],y:[4,-.38,0]}}));
  builders['acetylide-sn2']=()=>make('アセチリドのアルキル化','MeC≡CH → MeC≡C⁻ → MeC≡CCH₂Me',
    '青は元の末端炭素。対イオンの Na⁺ は省略。','新しい結合は sp 炭素と sp³ 炭素の間にできる。二つの炭素を含むハロゲン化物を使うと鎖が二つ伸びる。',
    {m:A('Me',-3.81,0),a:A('C',-2.33,0),b:track('C',-1.09,0),h:A('H',0,0),n:A('NH₂⁻',1.65,0),
     c:hidden(A('CH₂',1.22,0)),k:hidden(A('Me',1.82,1.3,.53)),x:hidden(A('Br',3.12,0))},'m:a a#b b:h c:k c:x',
    S('末端の H⁺ を引き抜く','MeC≡CH ＋ NH₂⁻ → MeC≡C⁻ ＋ NH₃','C–H 結合の電子対が末端炭素上に残り、炭素求核剤になる。',
      {break:'b:h',form:'n:h',flow:'n>h b:h>b',labels:{n:'NH₂',b:'C⁻'},move:{h:[.66,-1.54,0],n:[1.67,-1.54,0]}}),
    sum('C–Br の背面から近づく','MeC≡C⁻ ＋ MeCH₂Br','求核炭素、攻撃される炭素、Br を一直線に並べる。',{hide:['n','h'],show:['c','k','x']}),
    S('炭素鎖が伸びる','MeC≡C⁻ ＋ MeCH₂Br → MeC≡CCH₂Me ＋ Br⁻','電子対が新しい C–C 結合をつくるのと同時に Br⁻ が外れる。',
      {break:'c:x',form:'b:c',flow:'b>c c:x>x',labels:{b:'C',x:'Br⁻'},move:{c:[.39,0,0],k:[1.13,1.24,-.47],x:[3.42,-.42,0]}}));
  builders.diyne=()=>make('酸化的カップリング','2 MeC≡CH ＋ [O] → MeC≡C–C≡CMe ＋ H₂O',
    '青は元の二つの末端炭素。銅錯体の配位子は省略。','銅種の会合状態や酸化数の変化を省いた炭素骨格の比較。二本の三重結合の間に単結合ができる。',
    {a:A('Me',-3.97,1.46),b:A('C',-2.57,1.46),c:track('C',-1.36,1.46),d:A('H',-.28,1.46),e:A('Me',3.97,-1.46),f:A('C',2.57,-1.46),g:track('C',1.36,-1.46),h:A('H',.28,-1.46)},
    'a:b b#c c:d e:f f#g g:h',
    sum('銅アセチリドをつくる','MeC≡CH → MeC≡CCu','二つの末端の H が銅に置き換わる。',{labels:{d:'Cu',h:'Cu'},move:{d:[.49,1.46,0],h:[-.49,-1.46,0]}}),
    sum('二つの末端を結合する','2 MeC≡CCu → MeC≡C–C≡CMe（有機生成物）','酸化的カップリングによって 2,4-ヘキサジインになる。',
      {break:'c:d g:h',form:'c:g',hide:['d','h'],translate:[['a b c',[.63,-1.46,0]],['e f g',[-.63,1.46,0]]]}));
  function yneOx(cleave){
    return make(cleave?'酸化開裂｜3-ヘプチン':'穏やかな酸化｜3-ヘプチン',cleave?'PrC≡CEt → PrCOOH ＋ EtCOOH':'PrC≡CEt → PrCOCOEt',
      'Pr は n-プロピル基、Et はエチル基。青は元の三重結合炭素。','酸化剤を省いて有機物の構造を示す。穏やかな酸化では中央の C–C が残り、開裂では二つの酸に分かれる。',
      {a:track('C',-.61,0),b:track('C',.61,0),m:A('Pr',-2.12,0),n:A('Et',2.12,0),x:hidden(A('O',-1,2.5)),y:hidden(A('O',1,-2.5)),o:hidden(A('OH',.39,-2.33)),p:hidden(A('OH',-.39,2.33))},'a#b a:m b:n',
      sum('二つの C=O をつくる','PrC≡CEt → PrCOCOEt','過マンガン酸塩による酸化の途中で生じうるジケトンの骨格を示す。オゾンの経路とは区別する。',
        {form:'a:b a=x b=y',show:['x','y'],move:{a:[-.76,0,0],b:[.76,0,0],x:[-1.42,1.1,0],y:[1.42,-1.1,0],m:[-1.55,-1.28,0],n:[1.55,1.28,0]}}),
      ...(cleave?[sum('C–C が切れて酸になる','PrCOOH ＋ EtCOOH','酸化開裂・酸処理後の生成物は酪酸とプロピオン酸になる。',
        {break:'a:b',form:'a:o b:p',show:['o','p'],move:{a:[-2,0,0],b:[2,0,0],x:[-2.63,1.1,0],y:[2.63,-1.1,0],m:[-2.77,-1.35,0],n:[2.77,1.35,0],o:[-.66,0,0],p:[.66,0,0]}})]:[]));
  }
  builders['yne-ox']=()=>variants('酸化条件',{cleavage:yneOx(true),mild:yneOx(false)});
  builders['double-e2']=()=>make('二重脱離','MeCHBr–CHBrMe → MeC(Br)=CHMe → MeC≡CMe',
    '青は塩基が引き抜く H。二度目の脱離に適した配置を示す。','モデルは隣り合う炭素の間で二度とも anti 脱離する立体配置の一例。ビニルハライドの脱離には強い塩基を要する。',
    {a:A('C',-.77,0),b:A('C',.77,0),m:A('Me',-1.51,-1.14,-.64),n:A('Me',1.51,1.14,.64),x:A('Br',-1.65,1.49,-.69),y:A('Br',1.64,0,-1.69),
     h:track('H',-1.26,0,.98),k:track('H',1.24,-.87,.42),p:A('NH₂⁻',-2.25,.12,2.38),q:hidden(A('NH₂⁻',2.62,-2.25))},'a:b a:m a:x a:h b:n b:y b:k',
    S('一度目の脱離','MeCHBr–CHBrMe ＋ NH₂⁻ → MeC(Br)=CHMe ＋ NH₃ ＋ Br⁻','左の C–H と右の C–Br が切れ、一つ目の π 結合ができる。',
      {break:'a:h b:y',form:'a=b p:h',flow:'p>h a:h>a:b b:y>y',labels:{p:'NH₂',y:'Br⁻'},move:{a:[-.7,0,0],b:[.7,0,0],m:[-1.49,-1.26,0],n:[1.49,1.26,0],x:[-1.63,1.56,0],k:[1.27,-.95,0],h:[-2.61,.36,1.4],p:[-3.52,.74,1.28],y:[3.58,1.28,-.56]},show:['q']}),
    S('二度目の脱離','MeC(Br)=CHMe ＋ NH₂⁻ → MeC≡CMe ＋ NH₃ ＋ Br⁻','残る H と Br が反対側にある。二つ目の π 結合ができ、三重結合の周りが直線形になる。',
      {break:'b:k a:x',form:'a#b q:k',flow:'q>k b:k>a:b a:x>x',hide:['h','p','y'],labels:{q:'NH₂',x:'Br⁻'},move:{k:[1.61,-1.91,0],x:[-2.54,1.75,0],a:[-.61,0,0],b:[.61,0,0],m:[-2.12,0,0],n:[2.12,0,0]}}));
  function hydrazone(group,label){
    return make(label,'Me₂CO ＋ H₂N–NH'+group+' → Me₂C=N–NH'+group+' ＋ H₂O',
      '青は C に結合する N。Me は CH₃。'+(group==='Ar'?'Ar は 2,4-ジニトロフェニル基。':group==='Ph'?'Ph はフェニル基。':''),
      '溶媒が仲介するプロトン移動をまとめて示した。弱酸性では求核性を保ちながら脱水を促進できる。',
      {a:A('C',-1.35,0),o:A('O',-1.35,1.26),m:A('Me',-2.63,-.86),n:A('Me',-.22,-1.03),x:track('NH₂',1.36,.53,.84),y:A('NH',2.51,1.42,.52),z:A(group,3.78,.81,.17)},'a=o a:m a:n x:y y:z',
      S('末端窒素が付加','Me₂C=O ＋ H₂N–X → Me₂C(O⁻)–NH₂⁺–X','末端 N の孤立電子対が結合をつくり、C=O の π 電子対が酸素へ移る。X は –NH'+group+'。',
        {form:'a:o a:x',flow:'x>a a=o>o',labels:{o:'O⁻',x:'NH₂⁺'},move:{x:[.03,.46,.56],y:[1.14,1.45,.46],z:[2.41,.76,.11],o:[-1.91,1.26,-.41],n:[-.92,-1.12,-.89]}}),
      sum('溶媒を介してプロトンが移る','Me₂C(OH)–NH–X','O⁻ は H⁺ を受け取り、正電荷を持つ N からは H⁺ が外れる。',{labels:{o:'OH',x:'NH'}}),
      sum('OH を脱離基に変える','–OH ＋ H₃O⁺ → –OH₂⁺ ＋ H₂O','酸によって水として脱離できるようになる。',{labels:{o:'OH₂⁺'}}),
      S('水の脱離と C=N 形成','Me₂C=NH⁺–X ＋ H₂O','N の孤立電子対が C=N の π 結合をつくり、C–O 結合の電子対は O が受け取る。',
        {break:'a:o',form:'a=x',flow:'x>a:x a:o>o',labels:{o:'H₂O',x:'NH⁺'},move:{o:[-3.14,2.22,0],m:[-2.15,1.28,0],n:[-2.15,-1.28,0],x:[-.05,0,0],y:[.71,1.13,0],z:[2.07,.72,0]}}),
      sum('脱プロトン化','Me₂C=NH⁺–X ＋ H₂O → Me₂C=N–X ＋ H₃O⁺','水が N から H⁺ を受け取り、電荷のない生成物ができる。',{labels:{x:'N',o:'H₃O⁺'}}));
  }
  builders.dnph=()=>variants('試薬',{dnph:hydrazone('Ar','2,4-DNPH'),phenyl:hydrazone('Ph','フェニルヒドラジン'),semi:hydrazone('CONH₂','セミカルバジド')});
  builders.unsaturated=()=>make('β,γ-不飽和酸','CH₂=CHCH₂COOH → CH₃CH=CH₂ ＋ CO₂',
    '青はカルボキシ基から γ 炭素へ移る H。','ここでは 3-ブテン酸を使う。α 炭素は COOH に隣接した CH₂。生成物での二重結合の位置に注目する。',
    {c:A('C',1.42,-.14),o:A('O',2.61,-.42),p:A('O',.97,1.18),h:track('H',-.02,1.45),a:A('CH₂',.31,-1.18,.24),b:A('CH',-1.08,-.69),g:A('CH₂',-1.39,.61)},'c=o c:p p:h c:a a:b b=g',
    S('六員環状の配置から脱炭酸','CH₂=CH–CH₂–COOH → CH₃–CH=CH₂ ＋ CO₂','π 電子対が H を受け取り、O–H の電子対が C=O をつくる。切れる C–C 結合の電子対が新しい π 結合になる。',
      {break:'p:h c:a',form:'c=p a=b b:g g:h',flow:'b=g>h p:h>p:c a:c>a:b',move:{a:[-.32,-.57,0],b:[-1.68,-.57,0],g:[-2.46,.69,0],h:[-1.92,1.65,.23],c:[2.23,.46,0],p:[2.23,1.64,0],o:[2.23,-.72,0]}}));
  builders.ketoacid=()=>make('α-ケト酸','CH₃COCOOH → CH₃CHO ＋ CO₂',
    '青はアルデヒドの炭素。Me は CH₃。','電荷の移動を追うため、教科書にならってアシルアニオン相当の構造を描いた。溶液中で遊離のアニオンを単離できることを意味しない。',
    {m:A('Me',-2.03,-.91),a:track('C',-.76,0),x:A('O',-.93,1.25),c:A('C',.76,0),o:A('O',1.39,-1.15),p:A('O',1.51,1.1),h:A('H',2.48,1.04),w:A('H₂O',3.87,.91)},'m:a a=x a:c c=o c:p p:h',
    S('カルボキシラートで表す','MeCOCOOH ＋ H₂O ⇌ MeCOCOO⁻ ＋ H₃O⁺','カルボキシ基の H⁺ を水が受け取った形から電子を追う。',{break:'p:h',form:'w:h',labels:{p:'O⁻',w:'H₂O⁺'},move:{w:[3.67,1.03,0],h:[2.72,1.1,0]},flow:'w>h p:h>p'}),
    S('炭素間の結合が切れる','MeCOCOO⁻ → Me–C⁻=O ＋ CO₂','C–C 結合の電子対をケト基の炭素側に置く。右側は直線形の CO₂ になる。',
      {break:'a:c',form:'c=p',flow:'p>p:c a:c>a',labels:{a:'C⁻',p:'O'},move:{c:[2.63,-1.41,0],p:[3.8,-1.41,0],o:[1.46,-1.41,0],w:[1.91,.91,0],h:[.99,.52,0]},unfoldIon:'w'}),
    S('炭素が H⁺ を受け取る','Me–C⁻=O ＋ H₃O⁺ → MeCHO ＋ H₂O','カルボニル炭素に H が結合してアセトアルデヒドになる。',
      {break:'w:h',form:'a:h',flow:'a>h w:h>w',labels:{a:'C',w:'H₂O'},move:{h:[.2,-.52,0]},expandedIon:'w'}));
  builders['mixed-kolbe']=()=>make('交差コルベ電解','CH₃COO⁻ ＋ EtCOO⁻ → CH₃CH₂CH₃ ＋ 2 CO₂ ＋ 2 e⁻',
    '陽極だけを表示。青はプロピオン酸イオンのエチル基。','ラジカル同士が異なる場合の生成物を示した。メチル同士、エチル同士が結合する経路も競争する。',
    {a:A('Me',-1.14,0),b:track('Et',1.14,0),c:A('C',-2.64,0),d:A('C',2.64,0),p:A('O⁻',-3.34,1.17),q:A('O⁻',3.34,1.17),x:A('O',-3.34,-1.11),y:A('O',3.34,-1.11)},'a:c b:d c:p d:q c=x d=y',
    sum('陽極で電子を失う','RCOO⁻ → RCOO• ＋ e⁻','それぞれが電子を一つずつ放出し、カルボキシラジカルになる。',{labels:{p:'O•',q:'O•'}}),
    sum('二つの CO₂ が外れる','MeCOO• ＋ EtCOO• → Me• ＋ Et• ＋ 2 CO₂','炭素数が一つずつ少ないラジカルが生じる。',
      {break:'a:c b:d',form:'c=p d=q',labels:{a:'Me•',b:'Et•',p:'O',q:'O'},move:{p:[-2.64,1.17,0],q:[2.64,1.17,0],x:[-2.64,-1.17,0],y:[2.64,-1.17,0]}}),
    S('異なるラジカルが結合する','Me• ＋ Et• → Me–Et','二つの不対電子が一組になり、プロパンができる。',{form:'a:b',move:{a:[-.77,0,0],b:[.77,0,0]},labels:{a:'Me',b:'Et'},oneElectron:true,flow:'a>a:b b>a:b'}));
  return builders;
})();
