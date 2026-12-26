'use strict';
// More worked examples from chapter 10. Bond changes that combine several
// operations are marked as net transformations, separate from electron flow.
const Ch10Cases = (() => {
  const {A,H,B,N,C,S,M,overall}=Ch10;

  function vinylogy(){
    // c is the central ketone, a and x its alpha carbons. The two distal
    // atoms g and y become neighbours when the six-membered ring closes.
    const atoms={
      c:A('C',-1.85,0),o:A('O',-3.67,0),a:A('Me',-.92,1.64),x:A('Me',-.92,-1.64),
      y:C('C',2.9,-1.91),v:A('O',1.83,-.51),d:A('Me',2.28,-3.64),e:A('Me',4.73,-1.64),
      b:hidden(A('C',2.72,1.82)),u:hidden(A('O',1.27,.79)),
      m:hidden(A('Me',2.44,3.63)),g:hidden(N('CH₂',4.46,1.1)),h:hidden(H(5.76,1.93)),
      w:hidden(B('H₂O⁺',-3.65,-3.32,.33)),p:hidden(H(-2.13,-3.21,.11))
    };
    return M('phorone','アセトンからイソホロンへ',atoms,'c=o c:a c:x y=v y:d y:e b=u b:m b:g g:h w:p',
      overall('アセトン二分子の縮合','2 CH₃COCH₃ → CH₃COCH=CMe₂ ＋ H₂O',
        '自己アルドール付加と脱水でメシチルオキシドになる。まず炭素骨格を追う。二段階の機構は関連反応の「アセトンの自己付加」で確認できる。',{
          hide:['v'],break:'y:v',form:'x=y',labels:{x:'CH'},move:{y:[1.06,-1.64,0],v:[1.11,.4,1.42],d:[1.97,-3.22,.1],e:[2.15,-.12,.01]}}),
      S('三分子目のアセトン','CH₃COCH=CMe₂ ＋ Me₂CO',
        '残ったメチル側でも縮合できる。三分子目のメチル基のうち、橙の炭素が後で環に入る。',{
          exchange:true,show:['b','u','m','g','h'],move:{e:[2.73,-.84,.56]}}),
      overall('共役鎖を両側に伸ばす','Me₂C=CH–CO–CH=CMe₂　ホロン',
        'もう一度の付加と脱水をまとめて示す。中央の C=O の両側に C=C があり、同じ分子の中に供与部と受容部がそろう。',{
          form:'a=b',break:'b:u',labels:{a:'CH'},hide:['u'],move:{b:[1,1.64,0],m:[1.87,3.28,0],g:[2.39,.71,.52],h:[3.92,1.14,.6],e:[2.66,-1.22,-1.03]}}),
      S('γ 位と β 位を近づける','O=C–Cα=Cβ–CγH₃',
        '上の鎖を C=O から数えると、橙の炭素は γ 位。共役する二重結合を介して、α 位に似た反応性が現れる。下の鎖では紫の炭素が β 位に当たる。',{
          move:{g:[2.32,.44,.68],h:[3.8,.41,.98],e:[2.65,-1.85,-1.06],y:[.97,-1.98,.04],d:[.4,-3.78,.37]}}),
      S('分子内 1,4-付加','γ 炭素と反対側の β 炭素の間に C–C 結合',
        '橙と紫がつながると六員環になる。下側の π 電子が C=O 側へ移り、エノールができる。教材の曲矢印はプロトン移動を含む形式的な電子の収支を示す。',{
          break:'g:h',form:'g:y x:y c=x c:o o:h',flow:'o>h g:h>g:y x=y>x=c c=o>o',
          move:{g:[1.96,0,.32],h:[-4.4,1.31,0],y:[1,-1.64,-.05],d:[.74,-3.46,.9],e:[2.72,-2.1,-.72]},
          via:{h:[[2.15,2.15,2.22],[-.41,3.24,2.88],[-3.01,2.36,1.41]]},motionMs:4200}),
      S('エノールを酸性の水中で追う','エノール ＋ H₃O⁺','青い H が次に入る位置を見る。環の上側の C=C はこのまま残る。',{exchange:true,show:['w','p']}),
      S('α 炭素に H が移る','C=C–OH → CH–C=OH⁺','環の下側で C=C がプロトンを受け取る。酸素の孤立電子対で C=O が戻る。',{
        form:'x:p c:x c=o',break:'w:p',flow:'c=x>p w:p>w o>c=o',labels:{o:'O⁺',w:'H₂O'},move:{p:[-1.72,-2.97,.18],w:[-5.49,-1.35,.43]}}),
      S('共役したケトンが残る','イソホロン　3,5,5-トリメチルシクロヘキサ-2-エン-1-オン',
        '水が O から H を受け取って H₃O⁺ が再生する。もとの C=O が 1 位、メチル基は 3 位に一つ、5 位に二つある。',{
          form:'w:h',break:'o:h',flow:'w>h o:h>o',labels:{o:'O',w:'H₂O⁺'},move:{h:[-5.32,.1,.53]}}));
  }

  function cyclicAldol(kinetic){
    // Keep the methyl at the same ring atom. Reflect the approaching
    // aldehyde, so exchanging routes does not turn the ring upside down.
    const s=kinetic?-1:1, site=kinetic?'f':'a', at=(x,y,z=0)=>[x*s,y,z];
    const ratio=kinetic?'少置換側 99%、多置換側 1%':'多置換側 78%、少置換側 22%';
    const atoms={
      c:A('C',0,.83),o:A('O',0,2.67),a:(kinetic?A:N)(kinetic?'CH':'C',1.63,-.1),m:A('Me',3.14,.05,-1.08),
      d:A('CH₂',1.63,-1.97,.32),e:A('CH₂',0,-2.91,-.27),j:A('CH₂',-1.63,-1.97,.32),f:(kinetic?N:A)(kinetic?'CH':'CH₂',-1.63,-.1),
      h:H(...at(2.53,.78,1.04)),q:B(kinetic?'i-Pr₂N⁻':'Et₃N',...at(4.48,1.72,1.28)),
      si:B('SiMe₃',...at(-3.3,3.41)),x:B('Cl',...at(-4.87,2.76)),
      b:hidden(C('CH',...at(4.65,1.31,.97))),u:hidden(A('O',...at(4.49,3.14,.85))),ph:hidden(A('Ph',...at(6.26,.36,1.2))),
      ti:hidden(B('TiCl₄',...at(6.42,4.38,.98))),
      w:hidden(B('H₂O⁺',...at(5.52,4.17,.33))),p:hidden(H(...at(4.02,4.48,.62)))
    };
    if(kinetic){atoms.si=hidden(atoms.si);atoms.x=hidden(atoms.x);}
    const steps=kinetic?[
      S('空いた側から α-H を取る','2-メチルシクロヘキサノン ＋ LDA',
        '低温で、かさ高い塩基がメチル基のない側の H を先に引き抜く。負電荷は酸素にも分散する。対イオンの Li⁺ は省略した。',{
          break:'f:h',form:'q:h c=f c:o',labels:{q:'i-Pr₂N',o:'O⁻'},flow:'q>h f:h>f=c c=o>o',move:{h:at(3.33,.93,1.23)}}),
      S('捕捉試薬を加える','エノラート ＋ Me₃SiCl','先にできたエノラートの O⁻ に注目する。',{exchange:true,show:['si','x'],hide:['q','h']}),
      S('O をシリル化','シリルエノールエーテル ＋ Cl⁻','O が Si に結合し、Cl⁻ が離れる。少置換側の二重結合の位置を保つ。',{
        form:'o:si',break:'si:x',labels:{o:'O',x:'Cl⁻'},flow:'o>si si:x>x',move:{si:at(-1.67,3.42),x:at(-4.21,2.91)}})
    ]:[
      overall('平衡条件でシリル化','2-メチルシクロヘキサノン ＋ Et₃N ＋ Me₃SiCl',
        '教材の Et₃N / DMF の例では多置換側のシリルエノールエーテルが多い。平衡と捕捉の結果をまとめて示す。',{
          form:'q:h c=a c:o o:si',break:'a:h si:x',labels:{q:'Et₃N⁺',x:'Cl⁻'},move:{si:at(-1.67,3.42),x:at(-4.21,2.91),h:at(3.33,.93,1.23)}})
    ];
    return M(kinetic?'ring-lda':'ring-et3n',kinetic?'LDA｜環の少置換側（99%）':'Et₃N｜環の多置換側（78%）',
      atoms,'c=o c:a a:m a:d d:e e:j j:f f:c '+site+':h si:x w:p b=u b:ph',...steps,
      S('主成分を分ける',ratio,'この比はシリルエノールエーテルの位置異性体の割合。分離した主成分を次に使う。メチル基と C=C の位置関係を確かめよう。',{
        exchange:true,hide:['x','q','h'],move:{si:at(-1.77,3.65)}}),
      S('ベンズアルデヒドと合わせる','PhCHO ＋ TiCl₄','シリルエノールエーテルの二重結合の端と、紫のアルデヒド炭素の間に新しい結合ができる。',{
        exchange:true,show:['b','ph','u','ti']}),
      S('ルイス酸で C=O を活性化','PhCHO と TiCl₄ の配位','ベンズアルデヒドの O が Ti に配位する。酸素に電子が偏り、カルボニル炭素が攻撃を受けやすくなる。',{
        form:'u:ti',flow:'u>ti',labels:{u:'O⁺',ti:'TiCl₄⁻'},move:{ti:at(6.07,4.07,.87)}}),
      S('向山アルドール付加','環の '+(kinetic?'6':'2')+' 位と PhCHO の炭素が結合',
        '橙の炭素が紫の炭素と結合し、環の C=O が戻る。塩化物の移動と脱シリル化は簡略化している。番号は出発物質に合わせた。',{
          form:'c=o c:'+site+' '+site+':b b:u',break:'o:si',labels:{si:'Me₃SiCl',u:'O',ti:'TiCl₃'},
          flow:'o:si>c=o c='+site+'>b b=u>u',motionMs:3300,
          move:{b:at(3.07,.72,1.26),u:at(2.65,2.55,1.07),ph:at(4.78,.14,1.12),ti:at(4.07,3.53,1.28),si:at(-3.44,3.77)}}),
      S('酸性で後処理','O–Ti 結合を加水分解','配位した生成物からアルコールになる過程を、O–Ti 結合の切断とプロトン化に分けて見る。',{
          break:'u:ti',flow:'u:ti>u',labels:{u:'O⁻'},hide:['si','ti'],show:['w','p']}),
      S('β-ヒドロキシケトン','単離収率 '+(kinetic?'81%':'60%'),
        (kinetic?'Me と新しい側鎖は C=O の両隣にある。':'Me と新しい側鎖は同じ炭素につく。')+'この収率は分離したシリルエノールエーテルからの値。立体異性体の比は示していない。',{
          form:'u:p',break:'w:p',labels:{w:'H₂O',u:'O'},flow:'u>p w:p>w',move:{p:at(3.66,3.58,1.46)}}));
  }

  function cramHydride(major){
    // Newman convention: look down the +z end at the ketone. The back
    // stereocentre is fixed (S), while H and Me exchange at the front.
    const s=major?-1:1;
    return {...M(major?'cram-major':'cram-minor',major?'H 側から付加｜主生成物（2.5）':'Me 側から付加｜副生成物（1）',
      {c:C('C',0,0,1.16),o:A('O',0,1.74,1.93),me:A('Me',0,-1.74,1.93),
        back:A('C',0,0,-.85),sm:A('H',-1.51,.86,-1.57),mid:A('Me',1.57,.92,-1.57),ph:A('Ph',0,-1.82,-1.57),
        h:N('H',s*3.29,-.38,1.77),al:B('AlH₃⁻',s*4.55,.9,1.48),
        w:hidden(B('OH',2.6,3.6,1.64)),p:hidden(H(1.22,3.49,1.61))},
      'c=o c:me c:back back:sm back:mid back:ph h:al w:p',
      S('隣の不斉炭素を基準にする','(S)-3-フェニル-2-ブタノン ＋ LiAlH₄',
        'C=O 側から隣の炭素を見たとき、奥の Ph が下、H が左上、Me が右上となる配座を考える。橙の H は'+(major?'小さい H':'Me')+' 側から近づく。',{
          move:{h:[s*2.67,-.27,1.66],al:[s*3.99,.63,1.66]}}),
      S('ヒドリドが付加','MeCOCH(Ph)Me → MeCH(O⁻)CH(Ph)Me',
        'Al–H の電子対がカルボニル炭素に向かう。平面の炭素が四面体になり、ここに新しい不斉中心ができる。奥の炭素の結合は変わらない。',{
          break:'al:h',form:'c:h c:o',flow:'al:h>c c=o>o',labels:{al:'AlH₃',o:'O⁻'},
          move:{h:[s*1.34,-.77,1.76],me:[-s*1.63,-.95,1.84],o:[0,1.81,1.83],al:[s*4.13,1.49,1.66]}}),
      S('水で後処理','アルコキシド ＋ H₂O','金属への配位は省き、水がプロトンを渡すところを示す。',{exchange:true,hide:['al'],show:['w','p']}),
      S(major?'主生成物の配置':'副生成物の配置','3-フェニル-2-ブタノール　主：副 = 2.5：1',
        '手前の OH を上にして見ると、橙の H は'+(major?'左下':'右下')+'にある。二つの生成物はジアステレオマーで、この比はこのケトンに対する教材の値。',{
          form:'o:p',break:'w:p',flow:'o>p w:p>w',labels:{o:'O',w:'OH⁻'},move:{p:[1.17,2.69,1.76]}})),
      modelKey:'紫は C=O の炭素、橙は移動する H。Me = CH₃、Ph = C₆H₅。奥の配置は共通。',
      viewAngle:{yaw:.384,pitch:.52}};
  }

  function selectiveKetone(){
    return M('retained-ester','エステルを残してケトンを還元',
      {a:A('CH',-5.17,0),b:A('CH₂',-4.24,1.61,.32),d:A('CH₂',-2.39,1.61,-.32),e:A('CH',-1.46,0,.25),
        f:A('CH₂',-2.39,-1.61,-.32),g:A('CH₂',-4.24,-1.61,.32),v:A('O',-6.94,0,-.32),
        t:A('C',-8.02,1.51,-.13),u:A('O',-7.23,3.12,-.11),j:A('Me',-9.92,1.36,-.17),
        c:C('C',.39,.1,.05),o:A('O',1.31,1.71,.04),r:A('Me',1.4,-1.49,.02),
        h:N('H',3.36,.04,1.53),al:B('AlL₃⁻',4.78,.89,1.47),w:hidden(B('OH',3.99,3.22,.66)),p:hidden(H(2.57,3.64,.67))},
      'a:b b:d d:e e:f f:g g:a a:v v:t t=u t:j e:c c=o c:r al:h w:p',
      S('二つの C=O を見分ける','AcO–C₆H₁₀–COCH₃ ＋ LiAlH(O-t-Bu)₃',
        '環の左は –O–C(=O)Me をもつエステル、右はケトン。教材の低温の例では右の C=O にヒドリドが移る。',{
          move:{h:[2.85,.03,1.52],al:[4.38,.76,1.31]}}),
      S('ケトンに選択的に付加','AcO–C₆H₁₀–CH(O⁻)CH₃',
        'Al–H から H が移り、紫の炭素が四面体になる。左の C=O とエステルの C–O は両方とも残る。',{
          form:'c:h c:o',break:'al:h',flow:'al:h>c c=o>o',labels:{o:'O⁻',al:'AlL₃'},
          move:{h:[1.14,.21,1.56],o:[1.12,1.64,-.75],r:[1.23,-1.46,-.7]}}),
      S('水が近づく','アルコキシド ＋ H₂O','還元剤との配位は省いて示す。',{exchange:true,hide:['al'],show:['w','p']}),
      S('第二級アルコールの生成','AcO–C₆H₁₀–CH(OH)CH₃','水のプロトンが右の O に渡る。通常の LiAlH₄ はエステルも還元しうるため、試薬の違いに注意する。',{
          form:'o:p',break:'w:p',flow:'o>p w:p>w',labels:{o:'O',w:'OH⁻'},move:{p:[2.49,1.83,-.28]}}));
  }

  // The same camera and chair are used on both sides of each comparison.
  // C1, C3 and C5 have axial bonds directed towards +z.
  function borohydrideChair(bulky,eq){
    const s=eq?1:-1, percent=bulky?(eq?36:64):(eq?69:31);
    const oh=eq?'エクアトリアル':'アキシアル';
    const extra=bulky?{
      m:A('Me',-.98,1.7,2.23),n:A('Me',-1.98,3.28,-.32),k:A('Me',-1.9,-3.29,-.32)
    }:{m:A('Me',1.91,-3.26,.31),n:A('H',.97,-1.7,-1.96)};
    return {...M((bulky?'tri':'mono')+(eq?'-eq':'-ax'),(bulky?'3,3,5-Me₃':'2-Me')+'｜OH '+oh+'（'+percent+'%）',
      {c:C('C',1.96,0,.15),o:A('O',3.79,0,.06),a:A('CH₂',.98,1.7,-.33),b:A(bulky?'C':'CH₂',-.98,1.7,.33),
        d:A('CH₂',-1.96,0,-.33),e:A(bulky?'CH':'CH₂',-.98,-1.7,.33),f:A(bulky?'CH₂':'C',.98,-1.7,-.33),
        ...extra,q:B('BH₃⁻',4.23,.24,s*3.61),h:N('H',2.73,.07,s*3.02),
        w:hidden(B('H₂O⁺',6.11,1.87,.04)),p:hidden(H(4.81,1.8,.11))},
      'c=o c:a a:b b:d d:e e:f f:c q:h w:p '+(bulky?'b:m b:n e:k':'f:m f:n'),
      S('環の置換基を確認する',(bulky?'3,3,5-トリメチル':'2-メチル')+'シクロヘキサノン ＋ NaBH₄',
        bulky?'3 位のアキシアルな Me が片側からの攻撃を妨げる。':'2 位の Me をエクアトリアルに置く。この配座では 3 位に軸方向の Me がない。',{
          move:{h:eq?[2.09,.01,2.65]:[3.87,.06,-1.61],q:eq?[3.43,.15,3.64]:[5.28,.17,-2.36]}}),
      S('ヒドリドが付加',eq?'軸方向から H が入る':'反対の面から H が入る',
        'B–H の電子対が C に移る。'+(eq?'H がアキシアルになり、O は環の外へ張り出す。':'H がエクアトリアルになり、O は軸方向を向く。'),{
          break:'q:h',form:'c:h c:o',flow:'q:h>c c=o>o',labels:{q:'BH₃',o:'O⁻'},
          move:{c:[1.96,0,.33],o:eq?[3.72,0,-.29]:[1.96,0,2.21],h:eq?[1.96,0,1.93]:[3.55,0,-.2]}}),
      S('酸性で後処理','アルコキシド ＋ H₃O⁺','ホウ素への配位は省略した。溶液から O に H が渡る。',{
          exchange:true,hide:['q'],show:['w','p'],move:eq?{}:{w:[4.83,1.45,3.71],p:[3.38,1.32,3.33]}}),
      S('OH の向きと生成比','OH が'+oh+'　'+percent+'%',
        (bulky?'この基質では OH がアキシアルの生成物が多い。':'この基質では OH も Me もエクアトリアルになる生成物が多い。')+'比率は教材で示された条件に対応する。',{
          form:'o:p',break:'w:p',flow:'o>p w:p>w',labels:{o:'O',w:'H₂O'},move:{p:eq?[4.92,.71,.03]:[3.24,.34,2.98]}})),
      modelKey:'橙は B–H から移る H、青は O に渡る H。Me = CH₃。分子を回して環の上下を比べられる。',
      viewAngle:{yaw:.14,pitch:-.63}};
  }

  function amideAldehyde(){
    const water=Ch10.hydrolysis(false,'ArCHO ＋ PhNH₂','Ph');
    water.steps[0].hide=['x2'];
    return M('amide','アミドとイミンを経て芳香族アルデヒドへ',
      {r:A('Ar',-1.67,1),c:C('C',0,0),o:A('O',1.54,1),x:A('Cl',-.03,-1.87),
        n:N('N',3.47,-1.04,.81),ng:A('Ph',4.88,.23,.98),h:H(4.44,-2.07,1.01),j:H(2.26,-1.81,.45),
        q:B('B',2.67,-3.87,.52),x2:hidden(A('Cl',-1.91,-2.65,.31)),l:hidden(N('H',-1.48,-3.07,.32)),
        ...water.atoms},'r:c c=o c:x n:ng n:h n:j'+water.bonds,
      S('アニリンの付加','ArCOCl ＋ PhNH₂','アニリンの窒素が酸塩化物の炭素を攻撃する。橙の N と Ph の結合を最後まで追う。',{
        form:'c:n c:o',flow:'n>c c=o>o',labels:{n:'N⁺',o:'O⁻'},
        move:{n:[1.56,-.35,1.12],ng:[3.03,.69,1.38],o:[1.03,1.43,-.81],x:[-.54,-1.49,-1],h:[2.37,-1.23,2.26],j:[1.55,-1.38,.03]}}),
      S('Cl⁻ が脱離','ArCONH₂⁺Ph ＋ Cl⁻','O⁻ が C=O を再生して Cl⁻ が離れる。',{
        form:'c=o',break:'c:x',flow:'o>c=o c:x>x',labels:{o:'O',x:'Cl⁻'},
        move:{o:[-.11,-1.86,0],x:[-2.54,-2.41,-.62],n:[1.65,.91,.24],ng:[2.97,1.93,-.48],h:[2.71,.64,1.43],j:[2.03,-.36,-.53]},
        via:{o:[[1.07,-.22,-1.42]]}}),
      S('アミドができる','ArCONHPh','塩基が N から H を一つ受け取る。B は溶液中でプロトンを受け取る塩基を表す。',{
        break:'n:j',form:'q:j',flow:'q>j n:j>n',labels:{n:'N',q:'B⁺'},move:{j:[2.41,-2.42,.24],h:[2.78,.03,.39],ng:[1.95,2.76,.1]}}),
      overall('アミドとイミド酸','ArCONHPh ⇄ ArC(OH)=NPh','教材に描かれた互変異性の関係。プロトン授受をまとめて示す。平衡は通常アミド側に偏る。',{
        form:'c:o o:h c=n',break:'n:h',hide:['x','q','j'],
        move:{r:[-1.13,1.59,.02],n:[1.91,0,0],ng:[2.85,1.56,.11],o:[-1.21,-1.48,-.13],h:[-.47,-2.71,.19],j:[4.76,-2.53,.38],q:[5.02,-3.98,.66]},via:{h:[[1.71,-2.03,.81]]}}),
      overall('イミドイルクロリドへの変換','ArCONHPh ＋ PCl₅ → ArC(Cl)=NPh ＋ POCl₃ ＋ HCl',
        'アミドからの全体式。リンを含む中間体は省略し、酸素が外れて Cl が結合する変化を示す。',{
          break:'c:o',form:'c:x2',hide:['o','h'],show:['x2'],move:{o:[.12,-2.85,.53],h:[1.31,-3.55,.64],x2:[-1.21,-1.48,-.13]}}),
      overall('SnCl₂ による還元','ArC(Cl)=NPh ＋ H⁺ ＋ 2 e⁻ → ArCH=NPh ＋ Cl⁻',
        '還元の半反応式。Cl が H に置き換わり、N に Ph のついたイミンができる。',{
          break:'c:x2',form:'c:l',show:['l'],labels:{x2:'Cl⁻'},move:{x2:[-3.27,-.71,.46],l:[-1.21,-1.48,-.13]}}),
      ...water.steps);
  }

  function protectedBromination(){
    return M('protected','ヘプタナール｜アセタール経由の臭素化',
      {r:A('R',-3.38,.24),a:C('CH',-1.68,-.74),c:A('CH',0,.23),o:A('O',0,2.03),h:H(-1.84,-2.28),
        m:hidden(A('OMe',1.38,2.97,.36)),n:hidden(A('OMe',2.84,-1,.44)),
        x:hidden(N('Br',-2.27,-3.79,.41)),y:hidden(N('Br',-4.18,-3.75,.32)),
        u:hidden(A('O',.82,3.07,.3,'water'))},'r:a a:h a:c c=o x:y',
      overall('アルデヒドを保護する','RCH₂CHO ＋ 2 MeOH ⇄ RCH₂CH(OMe)₂ ＋ H₂O',
        'アルデヒドは直接ハロゲン化すると酸化も起きやすい。ここではジメチルアセタールに変える。詳しい付加と脱水は「アセタール」を参照。',{
          break:'c:o',form:'c:m c:n',hide:['o'],show:['m','n'],move:{m:[.13,2.06,.57],n:[1.61,-.59,-.55],o:[-1.04,3.19,.25]}}),
      S('α 位を確認する','RCH₂CH(OMe)₂ ＋ Br₂','もとのアルデヒド炭素に隣接する紫の炭素を追う。',{exchange:true,show:['x','y']}),
      overall('隣の炭素を臭素化','RCHBrCH(OMe)₂ ＋ HBr','教材の変換式で置き換わる H を示す。個々の中間体や副反応は省略している。',{
        break:'a:h x:y',form:'a:x h:y',move:{x:[-1.84,-2.54,0],h:[-3.44,-2.41,.29],y:[-4.94,-2.66,.33]}}),
      overall('アセタールを加水分解','RCHBrCH(OMe)₂ ＋ H₂O → RCHBrCHO ＋ 2 MeOH',
        '酸性の水で C=O を戻す。Br は同じ炭素に残り、2-ブロモヘプタナールになる。',{
          break:'c:m c:n',form:'c=u',hide:['m','n','h','y'],show:['u'],move:{m:[-1.17,2.84,.76],n:[3.06,-1.54,-.19],u:[0,2.03,.02]}}));
  }
  return {vinylogy,cyclicAldol,cramHydride,selectiveKetone,borohydrideChair,amideAldehyde,protectedBromination};
})();
