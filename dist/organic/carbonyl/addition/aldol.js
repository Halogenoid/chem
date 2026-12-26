'use strict';
(() => {
  const {A,H,B,N,C,S,M,add}=Ch10;
  // The donor fragment is drawn on the left. The pair a,b keeps its IDs
  // from the two starting molecules through addition, dehydration or cleavage.
  function basePath(id,name,l,r,t,alcohol,alkene,mode='base') {
    const lda=mode==='lda',retro=mode==='reverse', pre=mode==='silyl';
    const atoms={c:A('C',-3,.13),o:A('O',-3,2.03),l:A(l,-4.75,-.81),
      a:N(pre?'CH₂':'CH',-1.38,-.83),b:C('C',2.34,.13),u:A('O',2.34,2.02),r:A(r,3.92,-.83),t:A(t,1.36,-1.17,-.86)};
    const parts=['l:c c:a c=o b=u b:r b:t'];
    if(pre) {
      parts[0]='l:c c=a c:o b=u b:r b:t o:si';
      Object.assign(atoms,{si:B('SiMe₃',-4.93,2.77),ti:B('TiCl₄',3.89,3.25),p:hidden(H(-.8,3.3)),w:hidden(B('H₂O⁺',-1.95,3.99))});
      parts.push('w:p');
      return M(id,name,atoms,parts.join(' '),
        S('シリルエノールエーテル','CH₂=C(OSiMe₃)Et ＋ PhCHO','エノラートの O をシリル化し、二重結合の位置を固定する。TiCl₄ の配位でアルデヒドが求核攻撃を受けやすくなる。',{
          move:{ti:[3.53,2.93,.1],t:[1.22,-1.18,-.86]},form:'u:ti',flow:'u>ti',labels:{u:'O⁺',ti:'TiCl₄⁻'}}),
        S('α 炭素が付加する','EtCOCH₂CH(O–TiCl₃)Ph',
          '橙の炭素と紫の炭素の間に結合ができる。シリル基の脱離と Ti の配位子の変化はまとめて示す。',{
            break:'o:si',form:'c:a c=o a:b b:u',labels:{u:'O',si:'Me₃SiCl',ti:'TiCl₃'},flow:'o:si>c=o c=a>b b=u>u',
            move:{b:[.28,.1,.35],u:[.45,1.89,-.09],r:[1.84,-.81,-.31],t:[.49,-.18,2.18],ti:[2,2.95,.17],si:[-5.71,3.2,0]}}),
        S('加水分解','水による後処理','酸素と Ti の結合を切り、溶液からプロトンが供給される。',{break:'u:ti',labels:{u:'O⁻'},flow:'u:ti>u',hide:['ti','si'],show:['p','w']}),
        S('β-ヒドロキシケトン',alcohol,'元のシリルエノールエーテルの末端とアルデヒド炭素の結合を確認する。',{
          form:'p:u',break:'w:p',move:{p:[-.64,2.57,.3]},flow:'u>p w:p>w',labels:{u:'O',w:'H₂O'}}));
    }
    Object.assign(atoms,{h:H(-1.57,-2.39,.26),k:H(-.07,-1.59,1.45),q:B(lda?'i-Pr₂N⁻':'OH⁻',-1.2,-4.26,.53)});
    parts.push('a:h a:k');
    {Object.assign(atoms,{w:hidden(B('OH',2.98,3.7,.34)),p:hidden(H(1.85,2.98,.53))});parts.push('w:p')}
    const steps=[
      S('供与体から α-H を取る',l+'–CO–CH₃ → '+l+'–C(O⁻)=CH₂',
        lda?'ケトンを低温で LDA と反応させ、先にエノラートを作る。Li⁺ は省略。':'塩基が α-H を取り、C–H 結合の電子対と C=O の π 電子対が移る。右の分子は受容体として残る。',{
          move:{h:[-.18,-3.51,.21],k:[-1.34,-2.25,0],t:[1.36,-1.1,-.38]},labels:{o:'O⁻',q:lda?'i-Pr₂N':'OH'},form:'q:h a=c c:o',break:'a:h',flow:'q>h a:h>a=c c=o>o'}),
      S('二つの炭素をつなぐ','エノラート ＋ '+(r==='H'?'H':r)+'–CO–'+t+' → アルコキシド',
        'エノラートの α 炭素が右のカルボニル炭素を攻撃する。左の C=O は戻り、右の酸素が O⁻ になる。',{
          move:{b:[.27,.15,.25],u:[.27,1.93,-.37],r:[1.91,-.77,-.27],t:[.24,-.99,1.82],
            k:[-1.56,-2.09,1]},
          hide:['h','q'],show:lda?[]:['w','p'],
          labels:{o:'O',u:'O⁻'},form:'c=o c:a a:b b:u',flow:'o>c=o a=c>b b=u>u',motionMs:3550}),
      ...(lda?[S('水による後処理','リチウムアルコキシド ＋ H₂O','付加後に水を加え、酸素をプロトン化する。',{hide:['h','q'],show:['p','w']})]:[]),
      S('β-ヒドロキシ体の生成',alcohol,'アルコキシドが水から H を受け取る。残った C=O から数えると、新しい OH は β 位にある。',{
        form:'u:p',break:'p:w',flow:'u>p p:w>w',labels:{u:'O',w:'OH⁻'},move:{p:[1.45,2.54,-.12]}})
    ];
    if(lda) {atoms.b=hidden(atoms.b);atoms.u=hidden(atoms.u);atoms.r=hidden(atoms.r);atoms.t=hidden(atoms.t);
      steps.splice(1,0,S('受容体を加える',r+'CHO','エノラートを作ってからアルデヒドを加えると、どちらが α 炭素を供給するかを選べる。',{show:['b','u','r','t']}));}
    if(retro) {
      const last=reaction('','',atoms,parts.join(' '),...steps).steps.at(-1).end;
      return M(id,name,{...last.atoms,h:hidden(H(-2.06,-3.27,.59)),q:hidden(B('OH',-3.32,-3.82,.49))},'l:c c:a c=o a:k a:b b:u u:p b:t b:r q:h',
        S('OH の脱プロトン化',alcohol,'付加体の OH から塩基がプロトンを受け取る。',{break:'u:p',form:'p:w',labels:{u:'O⁻',w:'OH'},move:{p:[1.82,3.13,.46]},flow:'w>p u:p>u'}),
        S('新しくできた結合が切れる','CH₃CHO ＋ CH₂=CH–O⁻','O⁻ が C=O を作り、α–β 結合の電子対がエノラート側へ戻る。',{
          move:{b:[2.36,.13,0],u:[2.36,2.02,0],t:[1.03,-1.03,0],r:[4.04,-.87,0],k:[-.16,-.26,0]},
          show:['q','h'],hide:['w','p'],form:'b=u c=a c:o',break:'a:b',labels:{u:'O',o:'O⁻'},flow:'u>b=u a:b>a=c c=o>o'}),
        S('アルデヒドに戻る','2 CH₃CHO','水が α 炭素に H を渡し、二分子のアセトアルデヒドになる。',{
          move:{h:[-1.32,-2.24,.18]},form:'c=o c:a a:h',break:'q:h',flow:'o>c=o a=c>h q:h>q',labels:{o:'O',q:'OH⁻'}}));
    }
    if(!lda) steps.push(
      S('脱水の準備','β-ヒドロキシ体 ＋ OH⁻','加熱などで脱水が進む条件を考える。塩基が残った α-H の側に近づく。',{show:['q'],hide:['w'],break:'q:h',labels:{q:'OH⁻'},move:{q:[-.48,-3.92,1.26]}}),
      S('α-H が外れる','エノラートの形成','α 炭素からプロトンが外れ、負電荷を O まで分散できる共役塩基ができる。',{
        form:'k:q c=a c:o',break:'a:k',flow:'q>k a:k>a=c c=o>o',labels:{o:'O⁻',q:'OH'},move:{k:[-1.47,-3.09,.87]}}),
      S('脱離と共役系の生成',alkene,'C=O が再生し、α,β 位の間に C=C ができる。OH⁻ が脱離する。この段階的な脱離を E1cb と呼ぶ。',{
        form:'c=o c:a a=b',break:'b:u',labels:{u:'O⁻',o:'O'},flow:'o>c=o a=c>a=b b:u>u',
        move:{a:[-1.38,-.83,0],b:[.27,.13,0],r:[1.93,-.83,0],t:[.28,1.87,0],u:[2.65,2.63,.35],p:[4.02,3.16,.34]}}));
    return M(id,name,atoms,parts.join(' '),...steps);
  }
  function acidPath(directed) {
    const l=directed?'Ph':'Me',r=directed?'H':'Me';
    return M(directed?'internal':'acid',directed?'酸性｜2-ブタノンの内部側':'酸触媒｜アセトン',
      {c:A('C',-3,0),o:A('O',-3,1.8),m:A('Me',-4.62,-.92),a:N(directed?'CH':'CH₂',-1.37,-.94),h:H(-1.21,-2.36,0),
        ...(directed?{d:A('Me',-2.38,-2.4,-.69)}:{}),b:C('C',2.25,0),u:A('O',2.25,1.83),
        l:A(l,3.97,-.93),r:A(r,1.05,-1.23,-.49),w:B('H₂O⁺',-1.09,3.93),p:H(-2.24,3.12,.23),q:B('H₂O',.47,-3.58,.38),z:hidden(B('H₂O',.25,-4.26,1.33)),k:hidden(H(-.68,-2.24,1.04))},
      'c:m c:a c=o a:h b=u b:l b:r w:p'+(directed?' a:d':''),
      S('供与体の酸素をプロトン化','ケトン ＋ H₃O⁺','青い H を受け取った酸素に正電荷が生じる。',{form:'p:o',break:'p:w',flow:'o>p w:p>w',labels:{w:'H₂O',o:'O⁺'},move:{p:[-2.02,2.61,0]}}),
      S('エノールの形成',directed?'MeC(OH)=CHMe ＋ H₃O⁺':'MeC(OH)=CH₂ ＋ H₃O⁺','水が α-H を取る。中性のエノールが求核剤になる。',{
        form:'q:h c=a c:o',break:'a:h',labels:{q:'H₂O⁺',o:'O'},flow:'q>h a:h>a=c c=o>o',move:{h:[-.65,-3.03,.2],...(directed?{d:[-2.33,-2.46,-.06]}:{})}}),
      S('受容体の活性化',l+'–C(=OH⁺)–'+r,'もう一分子のカルボニル酸素がプロトンを受け取る。プロトンの移送に関わる溶媒分子は代表一つで示す。',{
        form:'u:h',break:'h:q',flow:'u>h h:q>q',labels:{q:'H₂O',u:'O⁺'},move:{h:[3.44,2.48,.01],q:[4.81,3.66,.1]},
        via:{h:[[3.95,-2.14,1.7],[4.79,1.17,1.58]],q:[[5.17,-2.93,1.7],[6.08,1.15,1.51]]}}),
      S('エノールの付加','α 炭素とカルボニル炭素の間に C–C 結合','左の O が C=O を作り、エノールの π 電子対が右の炭素へ向かう。右の酸素は OH になる。',{
        move:{b:[.3,.06,.36],u:[.25,1.86,-.3],h:[1.43,2.47,-.1],l:[1.96,-.86,-.28],r:[.4,-1.02,1.92]},
        form:'c=o c:a a:b b:u',flow:'o>c=o c=a>b b=u>u',labels:{o:'O⁺',u:'O'}}),
      S('OH を脱離基に変える',directed?'MeCOCH(Me)CH(OH₂⁺)Ph':'MeCOCH₂C(OH₂⁺)Me₂','溶媒を介したプロトン移動で β 位の OH が OH₂⁺ に変わり、水として脱離できる。',{
        break:'o:p',form:'u:p',move:{p:[-.63,2.89,.22]},hide:['w'],labels:{o:'O',u:'O⁺'},flow:'u>p o:p>o'}),
      S('水の脱離','β 位に正電荷','水が離れ、β 位にカチオンが生じる。',{break:'u:b',form:'a:k',show:['z','k'],flow:'b:u>u',labels:{u:'O',b:'C⁺',a:directed?'C':'CH'},translate:[['u h p',[1.5,.82,0]]]}),
      S('共役した C=C ができる',directed?'PhCH=C(Me)COCH₃ ＋ H₃O⁺':'MeCOCH=CMe₂ ＋ H₃O⁺','水が α-H を受け取る。α 炭素にまとめていた H が一つ減り、H₃O⁺ が再生する。',{
        form:'a=b z:k',break:'a:k',labels:{b:'C',z:'H₂O⁺'},move:{r:[.31,1.81,0],b:[.3,0,0],k:[-.27,-3.19,1.02]},flow:'z>k a:k>a=b'}));
  }
  // Reversible O-attack, shown as a comparison to the productive C pathway.
  const oxygenAttack=M('oxygen','比較｜エノラートの O 末端からの付加',
    {a:N('CH₂',-4.24,.51),h:H(-4.61,1.96),q:B('OH⁻',-3.93,3.83),
      c:A('CH',-2.54,-.37),o:A('O',-.95,.62),b:C('CH',2.35,-.34),
      u:A('O',2.28,-2.2),r:A('Me',3.96,.63)},'a:h a:c c=o b=u b:r',
    S('エノラートを作る','CH₃CHO ＋ OH⁻ ⇄ CH₂=CH–O⁻ ＋ H₂O','エノラートは α 炭素と酸素の両方が求核部位になりうる。ここでは O に負電荷を置いた共鳴式を使う。',{
      form:'q:h a=c c:o',break:'a:h',labels:{o:'O⁻',q:'OH'},move:{h:[-4.89,3.03,.14]},flow:'q>h a:h>a=c c=o>o'}),
    S('O 末端からの付加','CH₂=CH–O–CH(O⁻)CH₃','O の孤立電子対が別のアセトアルデヒドの炭素を攻撃する。新しい結合は C–O で、左の C=C は残る。',{
      form:'o:b b:u',labels:{o:'O',u:'O⁻'},flow:'o>b b=u>u',
      move:{b:[.78,-.25,.23],u:[.88,-2.03,-.44],r:[2.34,.64,-.23]}}),
    S('ヘミアセタール型の付加体が戻る','CH₂=CH–O⁻ ＋ CH₃CHO','右の O⁻ から C=O が戻ると C–O が切れ、エノラートが再生する。教材の主経路では C 末端が付加し、C–C 結合が残る。',{
      break:'o:b',form:'b=u',labels:{o:'O⁻',u:'O'},flow:'u>b=u o:b>o',
      move:{b:[2.35,-.34,0],u:[2.28,-2.2,0],r:[3.96,.63,0]}}));
  oxygenAttack.note='アセトアルデヒド二分子の反応。O 末端からの可逆的な付加を、C 末端から進む通常のアルドール反応と比べる。';

  function imineDonor(){
    const water=Ch10.hydrolysis(false,'Ph₂C(OH)CH₂CHO');
    const atoms={
      c:A('C',0,0),a:N('CH',-1.44,1.27),l:A('H',-1.41,-1.36),i:A('O',1.85,.08),
      k:H(-2.92,1,.09),j:H(-1.29,2.78,.12),
      n:A('N',2.34,-2.67,.56),ng:A('Cy',4.14,-2.86,.23),v:H(2.82,-1.47,.31),w:H(1.64,-3.85,.28),
      q:hidden(B('i-Pr₂N⁻',-4.82,-1.87,.08)),b:hidden(C('C',-4.92,.54)),u:hidden(A('O',-5.11,2.35)),
      f:hidden(A('Ph',-6.43,-.52)),r:hidden(A('Ph',-3.17,-.25,-.1)),
      acid:hidden(B('H₂O⁺',-.18,4.91)),ah:hidden(H(-1.71,4.7,.11)),
      ac:hidden(B('H₂O⁺',4.88,3.52,.2)),ph:hidden(H(3.08,3.38,.07)),z:hidden(B('H₂O⁺',-1.03,4.87)),p:hidden(H(-2.48,4.49)),...water.atoms
    };
    const model=M('imine','イミン経由｜アセトアルデヒドを供与体に',atoms,
      'a:c a:k a:j c:l c=i n:ng n:v n:w b=u b:f b:r z:p ac:ph acid:ah'+water.bonds,
      S('アルデヒドにアミンを付加','CH₃CHO ＋ CyNH₂','シクロヘキシルアミンの窒素がアセトアルデヒドに付加する。Cy はシクロヘキシル基。',{
        form:'n:c c:i',labels:{i:'O⁻',n:'N⁺'},flow:'n>c c=i>i',
        move:{i:[1.01,1.46,-.77],n:[1.43,-1.25,.79],ng:[2.7,-2.39,1.06],v:[2.69,-.32,.72],w:[.67,-2.59,.61]}}),
      S('プロトン移動','CH₃CH(OH)NHCy','溶媒を介して N から O にプロトンが渡る。矢印では正味の受け渡しを示す。',{
        form:'i:v',break:'n:v',labels:{i:'O',n:'N'},flow:'i>v n:v>n',move:{v:[2.45,1.91,-.46]},show:['ac','ph']}),
      S('OH を水に変える','CH₃CH(OH₂⁺)NHCy','H₃O⁺ が OH にプロトンを渡す。',{
        form:'i:ph',break:'ac:ph',flow:'i>ph ac:ph>ac',labels:{i:'O⁺',ac:'H₂O'},
        move:{ph:[.42,2.82,-.62],ac:[5.4,.5,.31]},via:{ph:[[1.53,3.52,-.44]]}}),
      S('水の脱離と C=N の形成','CH₃CH=NH⁺Cy ＋ H₂O','N の孤立電子対が π 結合を作り、C–O が切れて水が離れる。',{
        form:'c=n',break:'c:i',flow:'n>c=n c:i>i',labels:{n:'N⁺',i:'O'},
        move:{n:[1.85,0,0],ng:[2.83,1.62,-.29],i:[1.04,3.25,-.64],v:[2.32,3.94,-.26],
          ph:[-.12,4.21,-.53],w:[2.56,-1.31,.41],ac:[4.85,-1.96,.31]},via:{ng:[[3.05,-.37,.52]]},motionMs:3200}),
      S('イミンを作る','CH₃CH=NCy ＋ H₃O⁺','水が N の H を受け取り、イミンができる。',{
        form:'ac:w',break:'n:w',flow:'ac>w n:w>n',labels:{n:'N',ac:'H₂O⁺'},move:{w:[3.66,-3.14,.42]}}),
      S('塩基に切り替える','CH₃CH=NCy ＋ LDA','生成した水を除き、イミンの α 位にかさ高い塩基を近づける。Li⁺ は省略している。',{exchange:true,hide:['i','v','w','ac','ph'],show:['q']}),
      S('イミンの α-H を取る','⁻CH₂–CH=NCy ↔ CH₂=CH–N⁻Cy','LDA でアザエノラートを作る。共鳴式のうち、炭素に負電荷を置いた形で次の反応を示す。',{
        break:'a:k',form:'q:k',flow:'q>k a:k>a',labels:{a:'CH⁻',q:'i-Pr₂N'},move:{k:[-3.93,-.22,.24]}}),
      S('受容体を加える','ベンゾフェノン Ph₂C=O','イミンを介して求核剤になった橙の炭素と、求電子剤になる紫の炭素を見分ける。',{
        exchange:true,hide:['q','k'],show:['b','u','f','r']}),
      S('二つの炭素をつなぐ','Ph₂C(O⁻)CH₂CH=NCy','炭素からケトンの C=O に付加する。アルデヒド由来の C=N は残る。',{
        form:'a:b b:u',flow:'a>b b=u>u',labels:{a:'CH',u:'O⁻'},show:['z','p'],
        move:{b:[-3.18,.48,.13],u:[-3.92,2.23,.13],f:[-4.89,-.29,-.52],r:[-2.96,-1.31,.79]},motionMs:3100}),
      S('アルコキシドをプロトン化','Ph₂C(OH)CH₂CH=NCy','酸性の後処理でアルコールができる。次にイミンをアルデヒドへ戻す。',{
        form:'u:p',break:'z:p',flow:'u>p z:p>z',labels:{u:'O',z:'H₂O'},move:{p:[-5.29,2.37,.29],z:[-3.11,4.53,.08]},
        via:{p:[[-4.56,3.83,.16]]}}),
      ...water.steps,
      S('β 位の OH に酸を近づける','Ph₂C(OH)CH₂CHO ＋ H₃O⁺','加水分解で生じた β-ヒドロキシアルデヒドから、さらに水が失われる。',{
        exchange:true,hide:['ng','n','hx','hp','hs','hy','z'],show:['acid','ah']}),
      S('OH のプロトン化','Ph₂C(OH₂⁺)CH₂CHO','酸素がプロトン化され、水として離れやすくなる。',{
        break:'acid:ah',form:'u:ah',labels:{u:'O⁺',acid:'H₂O'},flow:'u>ah acid:ah>acid',move:{ah:[-3.37,3.51,.27]}}),
      S('水が脱離','Ph₂C⁺–CH₂CHO','フェニル基二つで安定化されたカチオンが生じる。',{
        break:'b:u',flow:'b:u>u',labels:{b:'C⁺',u:'O'},translate:[['u p ah',[-1.02,1.09,.46]]]}),
      S('脱水が完了','Ph₂C=CHCHO ＋ H₃O⁺','水が α-H を取ると共役した C=C ができる。二つのフェニル基はケトンに由来する。',{
        form:'a=b acid:j',break:'a:j',labels:{b:'C',acid:'H₂O⁺'},flow:'acid>j a:j>a=b',
        move:{j:[.07,3.52,.04],r:[-3.25,-1.4,.15],f:[-4.77,1.42,-.09]}}));
    model.modelKey='橙はアルデヒドの α 炭素、紫はケトンの炭素。Cy = シクロヘキシル、Ph = フェニル。';
    model.note='アルデヒドの C=O を一時的に C=N に変え、α 炭素を供与体にする。加水分解と脱水を経て不飽和アルデヒドを得る。';
    return model;
  }
  const caption='橙は供与体の α 炭素、紫は受容体のカルボニル炭素。Me = CH₃、Ph = C₆H₅。';
  add('aldol',caption,'付加で β-ヒドロキシ体ができ、脱水まで進むと α,β-不飽和カルボニル化合物になる。酸性経路では、水がプロトンを受け取ると H₃O⁺ が再生する。',[
    basePath('base','塩基触媒｜アセトアルデヒド','H','Me','H','CH₃CH(OH)CH₂CHO','CH₃CH=CHCHO　クロトンアルデヒド'),
    oxygenAttack,acidPath(false),basePath('acetone','塩基触媒｜アセトン','Me','Me','Me','MeCOCH₂C(OH)Me₂','MeCOCH=CMe₂　メシチルオキシド'),
    basePath('retro','逆アルドール｜付加体の開裂','H','Me','H','CH₃CH(OH)CH₂CHO','','reverse')],{
    question:'付加で止まるか、脱水まで進むか',
    lead:'アセトアルデヒド二分子は 3-ヒドロキシブタナールを与える。脱水で C=C と C=O が共役する。逆反応はまず β-ヒドロキシ体から考える。',
    rows:[['塩基触媒','エノラートが中性の分子に付加する。塩基性での脱水は α-H の引き抜きから進む。'],['酸触媒','エノールがプロトン化された分子に付加する。OH に H を与え、水として脱離させる。'],['アセトン','自己付加の平衡は原料側に偏る。生成物を塩基と接触しない場所へ移すと逆反応を抑えられる。']]
  },'基質と触媒');
  add('cross',caption,'左の分子が供与体、右の分子が受容体。供与体の C=O は残り、受容体の C=O が付加で OH に変わる。',[
    basePath('cinnamaldehyde','ベンズアルデヒドとアセトアルデヒド','H','Ph','H','PhCH(OH)CH₂CHO','PhCH=CHCHO　シンナムアルデヒド'),
    basePath('benzal','ベンズアルデヒドとアセトン','Me','Ph','H','PhCH(OH)CH₂COCH₃','PhCH=CHCOCH₃　ベンザルアセトン'),
    {...basePath('furyl','フルフラールとアセトン','Me','Fur','H','FurCH(OH)CH₂COCH₃','FurCH=CHCOCH₃'),modelKey:caption+' Fur は 2-フリル基。'},
    {...basePath('double','ベンザルアセトンの二度目の縮合','St','Ph','H','PhCH=CHCOCH₂CH(OH)Ph','PhCH=CHCOCH=CHPh　ジベンザルアセトン'),
      modelKey:caption+' St は PhCH=CH– を表す。',note:'最初の縮合で残ったメチル側を使い、もう一分子のベンズアルデヒドと縮合する。二つの C=C が C=O と共役する。'},
    {...basePath('pinacolone','ピナコロンとベンズアルデヒド','t-Bu','Ph','H','PhCH(OH)CH₂COCMe₃','PhCH=CHCOCMe₃　収率 88–93%'),
      modelKey:caption+' t-Bu = C(CH₃)₃。',note:'ピナコロンでは tert-ブチル側の α 炭素に H がない。反対側のメチル基だけがエノラートを作れる。'},
    {...basePath('acetone-donor','アセトンが供与体｜アルデヒドへ付加','Me','Me','H','MeCOCH₂CH(OH)Me','CH₃COCH=CHCH₃'),
      note:'アセトンの C=O が残るため、脱水後は不飽和ケトンになる。もう一つの交差経路と二種類の自己付加も競合する。'},
    {...basePath('ethanal-donor','アセトアルデヒドが供与体｜ケトンへ付加','H','Me','Me','OHCCH₂C(OH)Me₂','(CH₃)₂C=CHCHO'),
      note:'アセトアルデヒドの CHO が残るため、脱水後は不飽和アルデヒドになる。示した二種類の交差生成物が等量になるわけではない。'}],{
    question:'どちらの C=O が残るか',
    lead:'アセトアルデヒドとアセトンはどちらも α-H をもつ。供与体と受容体を入れ替えた二通りに、二種類の自己付加が加わる。ベンズアルデヒドは自らエノラートを作れない。',
    rows:[['交差付加の二通り','アセトンが供与体なら CH₃COCH₂CH(OH)CH₃、アセトアルデヒドが供与体なら (CH₃)₂C(OH)CH₂CHO。'],['自己付加の二通り','同じ原料同士では CH₃CH(OH)CH₂CHO と (CH₃)₂C(OH)CH₂COCH₃ が候補になる。'],['Claisen–Schmidt 反応','α-H のない芳香族アルデヒドを受容体に選び、交差アルドール縮合の組み合わせを絞る。'],['ベンズアルデヒド ＋ アセトン','アセトンが過剰なら片側の縮合が有利。両側で縮合すると PhCH=CHCOCH=CHPh ができる。'],['Claisen 縮合との区別','ここではアルデヒドの C=O に付加する。エステル同士の Claisen 縮合ではアシル炭素で求核置換が起こり、β-ケトエステルができる。']]
  },'組み合わせ');
  add('directed',caption,'どちらがエノラートになるかと、どちら側の α 炭素を使うかは別々に選ぶ。Et = C₂H₅。',[
    basePath('lda','LDA｜2-ブタノンとアセトアルデヒド','Et','Me','H','CH₃CH(OH)CH₂COCH₂CH₃','','lda'),
    basePath('terminal','末端側｜2-ブタノンとベンズアルデヒド','Et','Ph','H','PhCH(OH)CH₂COEt','PhCH=CHCOEt'),
    acidPath(true),basePath('silyl','シリルエノールエーテルと TiCl₄','Et','Ph','H','PhCH(OH)CH₂COEt','','silyl'),Ch10Cases.cyclicAldol(false),Ch10Cases.cyclicAldol(true),imineDonor()],{
    question:'二重結合の位置を固定する',
    lead:'先に作ったエノラートを Me₃SiCl で捕捉すれば、シリルエノールエーテルとして位置を選べる。これをルイス酸存在下でアルデヒドに付加させるのが向山アルドール反応。',
    rows:[['2-メチルシクロヘキサノン','教材のシリル化の例では Et₃N 条件で多置換側と他方が 78：22。LDA 条件では少置換側と他方が 99：1。'],['アルデヒドを供与体にする','イミンに変換し、α 位を脱プロトン化して付加させた後に加水分解する方法もある。']]
  },'位置の選び方');
})();

(() => {
  const {A,H,B,N,C,S,M,add}=Ch10;
  const ring=M('five','2,7-オクタンジオン',
    {l:A('Me',-5.69,1.79),c:A('C',-4.04,.88),o:A('O',-4,-.91),a:N('CH',-2.43,1.87),h:H(-2.21,3.32,.47),
      d:A('CH₂',-1.57,.27,-.37),e:A('CH₂',-.12,-.81,.32),f:A('CH₂',1.45,.28,-.26),b:C('C',2.39,1.87),
      m:A('Me',4.1,1.09),u:A('O',2.24,3.74),q:B('OH⁻',-.47,4.71,.62),k:hidden(H(-1.48,3.39,.93))},
    'l:c c=o c:a a:h a:d d:e e:f f:b b:m b=u',
    S('閉環する二つの炭素','CH₃CO(CH₂)₄COCH₃','左側の内側の α 炭素でエノラートが生じる。橙から紫まで、両端を含めて 5 個の炭素がある。',{
      move:{h:[-1.65,4.16,.62]},form:'c=a c:o q:h',break:'a:h',flow:'q>h a:h>a=c c=o>o',labels:{o:'O⁻',q:'OH'}}),
    S('分子内の付加','五員環を形成','エノラートが同じ分子内のもう一方の C=O を攻撃する。二つのカルボニル炭素のうち一方だけが環に入る。',{
      move:{a:[-1,2,.19],b:[.95,2,.2],m:[2.55,2.83,.9],u:[.76,3.71,-.64],h:[-.47,4.81,.47],q:[.72,5.63,.23]},
      translate:[['l c o',[1.51,0,.27]]],form:'a:b c:a c=o b:u',labels:{u:'O⁻',o:'O'},flow:'o>c=o a=c>b b=u>u'}),
    S('付加体ができる','β-ヒドロキシケトン','環上の O⁻ が水から H を受け取る。残ったアセチル基は環の外にある。',{
      move:{h:[-.41,4.19,-.37]},labels:{q:'OH⁻',u:'O'},form:'u:h',break:'q:h',flow:'u>h q:h>q'}),
    S('脱水の準備','塩基が α-H に近づく','橙の CH を C と H に展開する。',{labels:{a:'C'},show:['k'],form:'a:k',move:{q:[-2.31,4.97,1],k:[-1.64,3.22,1.08]},via:{q:[[-1.25,5.76,.8]]}}),
    S('α-H の引き抜き','エノラート','環の外のカルボニル基が負電荷を分散する。',{move:{k:[-1.46,3.72,1.44]},form:'q:k c=a c:o',break:'a:k',labels:{q:'OH',o:'O⁻'},flow:'q>k a:k>a=c c=o>o'}),
    S('環内に C=C ができる','1-アセチル-2-メチルシクロペンテン','OH⁻ が外れて C=O と共役した二重結合になる。教材の例での収率は 85%。',{
      translate:[['u h',[1.88,1.07,0]]],form:'a=b a:c c=o',break:'b:u',labels:{u:'O⁻',o:'O'},flow:'o>c=o a=c>a=b b:u>u'}));
  add('intra','橙と紫が結合して環が閉じる。Me = CH₃。','同じ分子内にエノラートを作れる部分と受容体がある。五員環や六員環を作れる組み合わせを探す。',[ring],{
    question:'環の大きさをどう数えるか',lead:'新しい結合の両端を含めて、元の鎖をたどる。CH₃CO–CH₂–CH₂–CH₂–CH₂–COCH₃ の内側の α 炭素を起点にすれば、CH₂ 四つとカルボニル炭素一つで五員環になる。',
    rows:[['逆向きに考える','生成物の C=C を見つけ、β 炭素に酸素を戻して α–β 結合を切ると、もとのジカルボニル化合物を復元できる。'],['ビニロジー','共役する C=C を介して、離れた炭素にも α 位に似た反応性が現れることがある。']]
  });
  add('vinylogy','橙は上の共役鎖の γ 炭素、紫は下の共役鎖の β 炭素。Me = CH₃。',
    '教材 p.485 の経路。最初の二回の縮合は正味の変化、環化は教材の形式的な曲矢印、最後は酸触媒での互変異性化を示す。',[Ch10Cases.vinylogy()],{
      question:'分子内アルドール縮合とどこが違うか',
      lead:'この例の閉環では、離れた γ 位の炭素が同じ分子の共役系に 1,4-付加する。分子内アルドール付加では、もう一方の C=O の炭素に結合する。',
      rows:[['ビニロジー','C=O と末端のメチル基の間に C=C が入っても、共役によって α 位に似た性質が γ 位に現れる。'],['炭素を数える','アセトン三分子の炭素は全部で九つ。六つが環を作り、残り三つがメチル基になる。']]
  });
})();
