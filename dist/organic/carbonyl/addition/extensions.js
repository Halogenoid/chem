'use strict';

// One continuous set of atom IDs per pathway. "summary" is used for net
// transformations for which a curved arrow would imply a specific mechanism.
(() => {
  const {carbon, nitrogen, oxygen, sulfur, stereo} = carbonylTopics;
  const A=atom, H=(x,y,z=0)=>A('H',x,y,z,'proton');
  const N=(label,x,y,z=0)=>A(label,x,y,z,'ethyl');
  const B=(label,x,y,z=0)=>A(label,x,y,z,'base');
  const s=stage, net=(title,eq,detail,delta)=>s(title,eq,detail,{summary:true,...delta});
  const model=(name,note,atoms,bonds,...steps)=>({
    ...reaction(name,note,atoms,bonds,...steps),
    modelKey:'橙は反応に加わる基、青は移動する H。Me = CH₃、Et = C₂H₅、Ph = C₆H₅。'
  });
  const variant=(substrate,m)=>({...m,substrate});
  function add(group,slug,name,options,label='経路',yaw=0,pitch=0) {
    const item=Array.isArray(options)?conditions(name,label,options):{...options,name};
    group.push({...item,slug,viewAngle:{yaw,pitch}});
  }

  // Fixed H and Mg positions display the six-membered transition arrangement.
  function congested(mode) {
    const reduce=mode==='reduce',base=mode==='base';
    const r=reduce?'t-Bu':base?'i-Pr':'Et';
    const atoms={c:A('C',0,0),o:A('O',1.65,1),left:A('i-Pr',-1.65,1),
      a:A('CHMe₂',0,-1.86,-.32),m:B('MgBr',4.93,1.2,.25),nu:N(reduce?'C':r,4.95,-.84,.55)};
    if(base)Object.assign(atoms,{a:A('C',0,-1.86,-.32),g:A('Me',-.9,-3.18,.63),f:A('Me',-1.83,-1.76,-.82),h:H(1.46,-2.25,.18)});
    if(reduce)Object.assign(atoms,{b:N('CH₂',3.2,-1.93,1),h:H(2.19,-1.06,1.12),
      g:A('Me',6.45,-1.71,1.48),f:A('Me',5.61,-2.23,-.69)});
    if(!base)Object.assign(atoms,{w:hidden(B('OH',2.81,4.52)),t:hidden(H(2.06,3.31))});
    const approach=s('酸素と Mg が近づく','i-Pr–CO–i-Pr ＋ '+r+'MgBr',
      '両側のイソプロピル基がカルボニル炭素の周囲をふさぐ。酸素と Mg の相互作用を点線で示す。',{
        translate:[[(reduce?'m nu b g f h':'m nu'),[-.93,.14,0]]]
      });
    const transfer=base?s('α-H を引き抜く','i-PrCOCHMe₂ → i-PrC(OMgBr)=CMe₂ ＋ プロパン',
      '試薬の炭素が塩基として働く。C–H の電子対が C=C を作り、C=O の π 電子対は O に移る。新しい C–C 結合はできない。',{
        move:{h:[3.06,-1.93,1.22],nu:[4.51,-1.34,1.1],m:[3.31,1.28,.22]},
        form:'o:m c:o c=a nu:h',break:'a:h nu:m',flow:'nu:m>h a:h>c=a c=o>o o>m',motionMs:3450
      }):reduce?s('β-H が移る','i-PrCOi-Pr ＋ t-BuMgBr → i-Pr₂CHOMgBr ＋ CH₂=CMe₂',
      '試薬側の β-C–H 結合から H が電子対ごとカルボニル炭素へ移る。C–Mg 結合の電子対でアルケンができ、C=O は単結合になる。',{
        move:{h:[1.26,-.6,1.11],m:[3.32,1.1,.48],b:[3.79,-2.03,.66],nu:[5.21,-.8,.54],f:[6.5,-1.91,-.23],g:[6.13,.81,1]},
        form:'c:h c:o o:m nu=b',break:'b:h nu:m',flow:'b:h>c c=o>o nu:m>nu=b o>m',motionMs:3500
      }):s('Et が付加する','i-Pr₂C=O → i-Pr₂C(Et)OMgBr',
      'Et–Mg 結合の電子対が C–C 結合を作る。π 電子対が O に移り、付加した炭素が四面体形になる。',{
        move:{nu:[1.56,-.9,1.06],m:[3.36,1.18,.3],a:[-.33,-1.83,-.85],left:[-1.48,.96,.82],o:[1.46,1.04,-.64]},
        form:'c:nu c:o o:m',break:'nu:m',flow:'nu:m>c c=o>o o>m'
      });
    const result=model(base?'エノラート形成｜i-PrMgBr':reduce?'還元｜t-BuMgBr':'通常の付加｜EtMgBr',
      'i-Pr = CH(CH₃)₂、t-Bu = C(CH₃)₃。付加と競争する二つの経路では、基質の α-H と試薬の β-H のどちらが動くかに注目する。各経路は代表例を示す。',
      atoms,'c=o c:left c:a m:nu'+(base?' a:h a:g a:f':reduce?' b:h b:nu nu:f nu:g w:t':' w:t'),
      approach,transfer,...(base?[]:[
        s('後処理','アルコキシド ＋ H₂O','付加または還元が終わってから水で処理する。Mg 塩は簡略化して示す。',{
          show:['w','t'],translate:[['w t',[-.42,-.41,0]]],break:'o:m',labels:{o:'O⁻',m:'MgBr⁺'},flow:'o:m>o'}),
        s('OH の生成',reduce?'i-Pr₂CHOH　第二級アルコール':'i-Pr₂C(Et)OH　第三級アルコール',
          '酸素が水から H を受け取る。還元では基質の炭素数は変わらず、付加では Et の分だけ増える。',{
            move:{t:[1.42,2.43,0],w:[3.02,3.26,.22]},break:'w:t',form:'o:t',labels:{o:'O',w:'OH⁻'},flow:'o>t w:t>w'})
      ]));
    result.modelKey='基質はジイソプロピルケトン。'+(base?'青は基質の α-H。':reduce?'青は試薬の β-H。':'橙の Et が新しい C–C 結合を作る。');
    result.drawGuide=(ctx,points,step,t)=>{
      if(step!==result.steps[0] && step!==result.steps[1])return;
      const u=points.get('o'),v=points.get('m');
      ctx.save();ctx.setLineDash([4,5]);ctx.strokeStyle='#51699c';ctx.globalAlpha=step===result.steps[0]?t:1-t;
      ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(v.x,v.y);ctx.stroke();ctx.restore();
    };
    return variant(mode,result);
  }
  add(carbon,'crowding','グリニャール試薬の競争反応',['add','base','reduce'].map(congested),'反応の分岐');

  function hBond(face) {
    // Keep all four bonds at the neighbouring stereocentre on the same face.
    const sign=face==='small'?1:-1;
    const m=model(sign>0?'小さい基の側｜優先':'大きい基の側｜比較',
      '古典的な Cram の第二則の模式図。水素結合で配座が固定されるときの予測で、溶媒や置換基によって選択性は変わる。金属によるキレート形成とは区別する。',
      {c:A('C',0,0),o:A('O',.52,1.79),r:A('Me',1.52,-1.08),
        a:A('C*',-1.89,-.55),x:A('O',-2.49,1.26,.32),h:H(-1.44,2.08,.42),
        l:A('Et',-3.22,-1.18,-1.32),sm:A('H',-2.13,-1.84,1.09),
        nu:N('CN⁻',.18,-.94,3.41*sign),p:hidden(H(1.42,3.19)),q:hidden(B('CN',2.92,3.34))},
      'c=o c:r c:a a:x x:h a:l a:sm p:q',
      s('配座を固定する','O–H···O=C','隣の OH とカルボニル酸素の間の水素結合を点線で示す。Et は大きい基、H は小さい基である。',{
        move:{x:[-2.22,1.25,.18],h:[-1.08,1.89,.18]}}),
      s('面を選んで付加','EtCH(OH)COMe → EtCH(OH)C(O⁻)(CN)Me',
        (sign>0?'H の側から近づくと立体反発が小さい。':'こちらの面では Et との立体反発が大きい。')+'CN⁻ の炭素から新しい結合ができる。',{
          move:{nu:[0,0,1.93*sign],o:[.62,1.72,-.66*sign],r:[1.45,-.99,-.63*sign]},
          translate:[['a x h l sm',[.15,.08,-.63*sign]]],labels:{o:'O⁻',nu:'CN'},form:'c:o c:nu',flow:'nu>c c=o>o'
        }),
      s('プロトン源の接近','アルコキシド ＋ HCN','負電荷をもつ O にプロトン源が近づく。',{show:['p','q']}),
      s('生成物を比較','EtCH(OH)C(OH)(CN)Me','C* の配置は保持される。二つの面からの付加で、新たにできた不斉中心だけが異なる。',{
        move:{p:[1.66,2.46,.03],q:[3.32,3.53,0]},labels:{o:'O',q:'CN⁻'},form:'o:p',break:'p:q',flow:'o>p p:q>q'
      }));
    m.modelKey='基質は α-ヒドロキシケトン。C* はもとの不斉中心。';
    m.drawGuide=(ctx,pts,step,t)=>{
      if(step!==m.steps[0] && step!==m.steps[1])return;
      const h=pts.get('h'),o=pts.get('o');
      ctx.save();ctx.strokeStyle='#477588';ctx.setLineDash([3,4]);ctx.globalAlpha=step===m.steps[0]?t:1-t;
      ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.lineTo(o.x,o.y);ctx.stroke();ctx.restore();
    };
    return variant(face,m);
  }
  add(stereo,'hbond','Cram 第二則と水素結合',['small','large'].map(hBond),'攻撃面',.56,.56);


  function nitrile(kind) {
    const ester=kind==='ester',amino=kind==='alanine';
    const group=amino?'MeCH(NH₂)':'Me₂C(OH)';
    const final=amino?'アラニン':ester?'2-ヒドロキシ-2-メチルプロパン酸メチル':'2-ヒドロキシ-2-メチルプロパン酸';
    const o=ester?'v':'u';
    const m=model(amino?'アミノニトリル → アラニン':ester?'シアノヒドリン → エステル':'シアノヒドリン → カルボン酸',
      'R = '+group+'。ニトリルの炭素がカルボキシ基の炭素になる。プロトン移動は溶媒を介する段階をまとめ、アミノ基・酸の状態は中性式で示す。',
      {r:A('R',-2,0),c:A('C',0,0),n:A('N',1.82,0),p:H(3.31,.81),base:B('A',4.7,1.1),
        u:N('O',-.06,2.96,1),h:H(1.28,3.41,.9),sub:ester?N('Me',-1.54,3.72,1.14):H(-1.34,3.59,1.13),
        v:hidden(A('O',-.17,-3.8,1)),k:hidden(H(1.21,-4.16,.8)),j:hidden(H(-1.46,-4.24,1.04))},
      'r:c c#n p:base u:h u:sub v:k v:j',
      s('ニトリルの活性化','R–C≡N → R–C≡NH⁺','N がプロトンを受け取り、ニトリル炭素の求電子性が高まる。',{
        move:{p:[3.16,0,0],base:[4.6,1.79,0]},form:'n:p',break:'p:base',labels:{n:'N⁺',base:'A⁻'},flow:'n>p p:base>base'}),
      s(ester?'メタノールの付加':'水の付加',ester?'R–C(=NH)–O⁺HMe':'R–C(=NH)–OH₂⁺',
        'O がニトリル炭素を攻撃する。三重結合の π 電子対の一つが N に移る。',{
          move:{u:[.02,1.91,.44],h:[1.21,2.56,.55],sub:[-1.29,2.69,.36],n:[1.66,-.91,-.39],p:[2.24,-2.25,-.58],r:[-1.66,-.91,-.24]},
          labels:{u:'O⁺',n:'N'},form:'c:u c=n',flow:'u>c c#n>n'}),
      s(ester?'イミデートの生成':'イミド酸の生成',ester?'R–C(=NH)–OMe':'R–C(=NH)–OH','A⁻ が O の H を受け取り、中性の付加体ができる。',{
        move:{h:[2.67,2.33,.61],base:[4,1.92,.35]},form:'base:h',break:'u:h',labels:{u:'O',base:'A'},flow:'base>h u:h>u'}),
      s('窒素のプロトン化',ester?'R–C(=NH₂⁺)–OMe':'R–C(=NH₂⁺)–OH',
        '窒素がプロトンを受け取る。'+(ester?'ここで水がイミデートの炭素を攻撃できる。':'続いて O の電子対で C=O を作ると、プロトン化アミドの共鳴式になる。'),{
          move:{h:[2.96,.02,-.36],base:[4.33,1.12,.55]},labels:{n:'N⁺',base:'A⁻'},form:'n:h',break:'base:h',flow:'n>h base:h>base'}),
      ...(!ester?[s('アミドへの互変異性化','R–CONH₂','O–H の H が外れ、C=O と C–N の組み合わせに変わる。水和でまずアミドができる。',{
        move:{sub:[2.84,2.76,.23],base:[4.17,2.36,.22]},via:{sub:[[.63,3.42,.19]]},break:'u:sub',form:'c=u c:n base:sub',labels:{n:'N',base:'A'},flow:'base>sub u:sub>c=u c=n>n'}),
        s('アミドの活性化','R–C(=OH⁺)NH₂','酸素のプロトン化でアミドのカルボニル炭素が水の攻撃を受けやすくなる。',{
          move:{sub:[-1.25,2.59,.3],base:[4.09,1.78,0]},via:{sub:[[.63,3.42,.19]]},break:'base:sub',form:'u:sub',labels:{u:'O⁺',base:'A⁻'},flow:'u>sub base:sub>base'})]:[]),
      s('水が近づく',ester?'イミデート ＋ H₂O':'プロトン化アミド ＋ H₂O','もう一つの酸素は水から入る。',{show:['v','k','j'],translate:[['v k j',[-.41,.61,0]]]}),
      s('四面体中間体',ester?'R–C(OMe)(OH₂⁺)NH₂':'R–C(OH)(OH₂⁺)NH₂','水の O が攻撃し、π 電子対が'+(ester?' N ':' O ')+'に戻る。',{
        move:{r:[-1.89,-.32,-.77],n:[1.9,-.12,-.71],h:[3.01,.61,-.64],p:[2.37,-1.46,-.86],v:[-.34,-1.86,1.05],k:[.84,-2.62,1.06],j:[-1.63,-2.54,.89]},
        labels:{n:'N',u:'O',v:'O⁺'},form:'c:v c:n c:u',flow:ester?'v>c c=n>n':'v>c c=u>u'}),
      s('脱離基の準備','–NH₂ → –NH₃⁺','溶媒を介して O から N にプロトンが移る。NH₃ が離れられる状態になる。',{
        move:{k:[1.2,-1.17,.64]},break:'v:k',form:'n:k',labels:{n:'N⁺',v:'O'},flow:'n>k v:k>v'}),
      s('アンモニアの脱離',ester?'R–C(=OH⁺)OMe ＋ NH₃':'R–C(=OH⁺)OH ＋ NH₃',
        '酸素の電子対が C=O を作り、C–N の電子対は N に戻る。',{
          translate:[['n p h k',[1.51,-.94,.03]]],move:{u:[.91,1.68,.22],v:[.89,-1.66,-.19],sub:[-.08,2.91,.17],j:[-.12,-2.82,-.2],r:[-1.91,0,0]},
          break:'c:n',form:'c='+o,labels:{n:'N',[o]:'O⁺'},flow:o+'>c='+o+' c:n>n'}),
      s('脱プロトン化',group+(ester?'COOMe':'COOH')+'　'+final,'O から H が外れてカルボニル基が残る。酸性水溶液中のアンモニアは主に NH₄⁺ となる。',{
        move:ester?{j:[2.65,-2.24,-.36],k:[2.45,-.08,.66],h:[4.51,-.29,-.54],p:[4.19,-2.21,.52]}:{sub:[2.74,2.21,.43],base:[4.07,2.53,.36]},
        labels:ester?{v:'O',n:'N⁺'}:{u:'O',base:'A'},break:ester?'v:j':'u:sub',form:ester?'n:j':'base:sub',flow:ester?'n>j v:j>v':'base>sub u:sub>u'}));
    m.modelKey='R = '+group+'。橙の O は最初に付加する'+(ester?'メタノール':'水')+'の酸素。';
    return variant(kind,m);
  }
  add(carbon,'nitrile','ニトリルの変換',['acid','ester','alanine'].map(nitrile),'変換');
  function methacrylate(ester) {
    const co=ester?'COOMe':'COOH';
    return variant(ester?'ester':'acid',model(ester?'メタクリル酸メチルへ':'酸 → メタクリル酸',
      'カルボキシ基またはエステル基は残る。隣り合う二つの炭素の間に新しい二重結合が生じる。脱水の結合変化をまとめて示す。',
      {c:A('C',0,0),r:A(co,2.1,-.65,-.36),a:A('CH₂',-1.87,-.8,.56),me:A('Me',.04,-1.97,-.87),o:A('OH',.04,1.88,.53),h:H(-3.1,.13,.67),
        p:H(1.58,3.12,.49),b:B('A',2.98,3.24,.31)},'c:r c:a c:me c:o a:h p:b',
      s('OH をプロトン化','Me₂C(OH)'+co+' → Me₂C(OH₂⁺)'+co,'OH がプロトンを受け取り、水として離れやすくなる。',{
        labels:{o:'OH⁺',b:'A⁻'},form:'o:p',break:'p:b',move:{p:[1.17,2.56,.1],b:[-.99,3.62,0]},via:{b:[[1.54,4.13,0]]},flow:'o>p p:b>b'}),
      s('脱水と二重結合の形成','CH₂=C(Me)'+co+' ＋ H₂O','隣の炭素から H が取れ、C–H の電子対で C=C ができる。水の脱離と脱プロトン化を一つの段階で表した。',{
        translate:[['o p',[1.41,1.12,.1]]],move:{me:[.93,-1.64,0],a:[-1.92,0,0],r:[1.24,1.31,0],h:[-2.85,1.8,0],b:[-2.64,3.25,0]},
        break:'c:o a:h',form:'a=c b:h',labels:{o:'OH',b:'A'},flow:'b>h a:h>a=c c:o>o'})));
  }
  add(carbon,'methacrylate','α-ヒドロキシ酸などの脱水',[methacrylate(false),methacrylate(true)],'出発物質');


  function ethynyl() {
    return model('ビニルアセチレンの付加','末端の炭素が結合し、C=C と C≡C の両方が生成物に残る。',
      {c:A('C',0,0),l:A('R',-1.62,1.1),r:A('R′',-1.63,-1.04),o:A('O',1.23,1.49),
        n:N('C⁻',2.74,-1.18,1.36),b:N('C',4.61,-1.18,1.36),
        v:N('CH',6.39,-1.18,1.36),z:N('CH₂',7.31,.42,1.26),
        h:hidden(H(1.85,3.09)),w:hidden(B('OH',3.25,3.43))},
      'c:l c:r c=o n#b h:w b:v v=z',
      s('末端炭素の付加','C=O ＋ ⁻C≡C–R″ → C(O⁻)–C≡C–R″','反応するアセチリドを出発点とする。末端炭素の孤立電子対で新しい C–C 結合ができる。',{
        form:'c:o c:n',flow:'n>c c=o>o',labels:{n:'C',o:'O⁻'},move:{o:[1.14,1.56,-.79],r:[-1.33,-1.25,-.86],l:[-1.41,1.11,.94]},
        translate:[['n b v z',[-1.39,.34,-.19]]]}),
      s('プロトン源の接近','アルコキシド ＋ H₂O','付加が完了した後にプロトンを受け取る。',{show:['h','w']}),
      s('プロトン化','RR′C(OH)C≡CCH=CH₂','O⁻ が H を受け取り、アルキノールが得られる。',{
        move:{h:[.62,2.87,-.32],w:[3.66,3.61,0]},labels:{o:'O',w:'OH⁻'},break:'h:w',form:'o:h',flow:'o>h h:w>w'}));
  }
  add(carbon,'alkynol','ビニルアセチレンの付加',ethynyl(),'反応例',-.09,.12);

  // Reuse the coordinates of each forward intermediate. Each reverse step
  // has its own electron sources and sinks, including both proton transfers.
  const back=(source,name,note,descriptions)=>{
    const steps=source.steps.slice().reverse().map((original,index)=>{
      const [title,equation,detail,flow='']=descriptions[index];
      const via=Object.fromEntries(Object.entries(original.via??{}).map(([key,path])=>[key,[...path].reverse()]));
      return {title,equation,detail,flow,arrows:flow?flow.split(' ').map(a=>a.split('>')):[],
        start:original.end,end:original.start,via,motionMs:original.motionMs};
    });
    return {name,note,steps,modelKey:'赤の O は加水分解に使う水の酸素。H–A は酸触媒。'};
  };
  function unmask(type) {
    const cyclic=type==='cyclic',enamine=type==='enamine',amine=type==='imine'||enamine;
    const product=cyclic?'シクロヘキサノン ＋ エチレングリコール':enamine?'シクロヘキサノン ＋ ピロリジン':amine?'ベンズアルデヒド ＋ アニリン':'ブタナール ＋ 2 MeOH';
    const source=(amine?nitrogen:oxygen).find(r=>r.slug===type);
    return variant(type,back(enamine?source.variants[0]:source,cyclic?'環状ケタール':enamine?'エナミン':amine?'イミン':'鎖状アセタール',
      '水の酸素が最終的にカルボニル酸素になる。生成反応と逆向きにプロトン移動と結合の変化を追う。',[
        ...(amine?(enamine?[
          ['α 炭素のプロトン化','エナミン → イミニウムイオン','C=C の電子対で H を受け取り、N の孤立電子対で C=N ができる。','l=c>alphaH cat:alphaH>cat nu>c=nu'],
          ['溶媒中の移動','イミニウムイオン ＋ A⁻','共役塩基が移動する間、イミニウム炭素は平面構造をとる。']
        ]:[['N のプロトン化','PhCH=NPh → PhCH=NH⁺Ph','窒素が H を受け取り、イミニウム炭素の求電子性が高まる。','nu>y cat:y>cat']]):[
          ['エーテル酸素のプロトン化','–OR → –O⁺HR','片方の酸素が H を受け取る。これでアルコールとして離れられる。','two>hy cat:hy>cat'],
          [cyclic?'五員環の開環':'一分子目の脱離','オキソカルベニウムイオンの生成','もう一つの O が π 結合を作り、プロトン化された O との結合が切れる。','nu>c=nu c:two>two']
        ]),
        ['水の求核付加','H₂O が正電荷を帯びた系に付加','赤の O が炭素を攻撃し、π 電子対が隣の原子へ移る。','o>c c=nu>nu'],
        ['水由来の O から脱プロトン化',amine?'カルビノールアミン':'ヘミアセタール型中間体','A⁻ が H を受け取り、OH が残る。','cat>hx o:hx>o'],
        [amine?'アミノ基のプロトン化':'アルコキシ基のプロトン化','脱離基の準備','酸触媒から H を受け取り、中性分子として離れる準備が整う。','nu>hx cat:hx>cat'],
        ['C=O の再形成',amine?'アミンが離れる':'アルコールが離れる','赤の O の孤立電子対から π 結合ができ、脱離する原子に結合電子対が戻る。','o>c=o c:nu>nu'],
        ['酸触媒の再生',product,'最後の脱プロトン化で中性のカルボニル化合物が得られる。','cat>ha o:ha>o']
      ]));
  }
  add(oxygen,'deprotect','加水分解｜アセタールの脱保護',[unmask('cyclic'),unmask('acetal')],'保護基',-.12,-.09);
  add(nitrogen,'reverse','加水分解｜イミンとエナミン',[unmask('imine'),unmask('enamine')],'出発物質',-.1,-.12);

  // Rotate around the C=N axis with constant N–O and O–H lengths.
  function isomer(z) {
    const sign=z?1:-1;
    function turn(offset) {
      const spin=(x,r)=>t=>{
        const angle=(offset+t)*Math.PI/2;
        return [x,r*Math.cos(angle),r*Math.sin(angle)];
      };
      const path={o:spin(1.98,1.53*sign),h:spin(3.28,1.37*sign)};
      if(z) path.p=spin(1.79,-1.28);
      const move=Object.fromEntries(Object.entries(path).map(([id,f])=>[id,f(1)]));
      if(z)move.q=offset?[3.82,2.68,.26]:[5.31,0,.25];
      return {move,path,motionMs:2100,piFade:{bond:'c:n',direction:offset?'in':'out'}};
    }
    const m=model(z?'Z → E｜酸の作用':'E → Z｜光の作用',
      z?'酸による異性化を、N のプロトン化で結合のねじれが容易になるモデルで示す。溶媒や置換基によっては付加と脱離を経る経路もある。':
        '光で励起された分子の一部が配置を変え、Z 体として基底状態に戻る経路を示す。光を当てた分子が全て Z 体になるわけではない。',
      {c:A('C',-.91,0),n:A('N',.91,0),pH:A('Ph',-1.95,1.58),a:A('H',-1.94,-1.58),
        o:N('O',1.98,1.53*sign),h:H(3.28,1.37*sign),
        ...(z?{p:H(2.13,-2.33),q:B('A',3.49,-2.71)}:{})},
      'pH:c c:a c=n n:o o:h'+(z?' p:q':''),
      ...(z?[s('N のプロトン化','(Z)-PhCH=NOH ＋ HA ⇄ PhCH=N⁺H–OH ＋ A⁻',
        'N の孤立電子対が H を受け取る。初めは Ph と OH が C=N の同じ側にある。',{
          move:{p:[1.79,-1.28,0],q:[3.97,-2.66,.1]},form:'n:p',break:'p:q',labels:{n:'N⁺',q:'A⁻'},flow:'n>p p:q>q'})]
        :[s('光の吸収','(E)-PhCH=NOH ＋ hν → 励起状態',
          '初めは Ph と OH が反対側。光を吸収すると電子状態が変わり、π 結合による回転の制限が弱まる。',{motionMs:1250})]),
      s('C=N のまわりでねじれる',z?'PhCH=N⁺H–OH ↔ PhCH⁺–NH–OH':'励起されたオキシム',
        (z?'左と右は同じイオンの共鳴式。':'光励起に伴う電子状態の変化は曲矢印では表さない。')+'破線は π 結合の拘束が弱まる様子を模式的に示す。N–O は切れない。',turn(0)),
      s('反対側に OH が移る',z?'Ph と OH が反対側になる':'基底状態へ戻り、Z 体が生じる',
        'N–O の向きが変わる。C=N の π 結合が回復すると、再び配置が固定される。',turn(1)),
      ...(z?[s('酸の再生','PhCH=N⁺H–OH ＋ A⁻ ⇄ (E)-PhCH=NOH ＋ HA',
        'A⁻ が窒素の H を取り、電子対が N に戻る。Ph と OH が反対側の E 体になる。',{
          move:{p:[2.52,2.38,0]},break:'n:p',form:'p:q',labels:{n:'N',q:'A'},flow:'q>p n:p>n'})]:[]));
    m.modelKey='Ph = フェニル基。橙の O が C=N のどちら側にあるかを比べる。';
    return variant(z?'z':'e',m);
  }
  add(nitrogen,'oxime-ez','オキシムの E/Z 異性化',[isomer(true),isomer(false)],'出発配置',.16,.32);


  const weak=model('弱酸の補助','カルボニル酸素への水素結合が求核攻撃を助ける。HA は弱酸、A⁻ はその共役塩基。プロトンを受け渡す様子を脱水後まで追う。',
    {c:A('C',0,0),o:A('O',0,1.8),l:A('Ph',-1.66,-.9),r:A('H',1.66,-.9),
      h:H(1.72,3.37),a:B('A',3.23,3.65),n:N('NHPh',.08,-3.03,1.8),p:H(1.84,-2.66,1.86),k:hidden(H(1.22,-3.39,.8))},
    'c=o c:l c:r a:h n:p',
    s('水素結合で活性化','PhCHO···H–A','弱酸と酸素が水素結合を作ると、C=O の分極が強まる。',{move:{h:[1.23,2.56,0],a:[2.75,2.97,0]}}),
    s('付加とプロトン移動','PhCH(OH)NH₂⁺Ph ＋ A⁻','遊離アミンの N が攻撃する。π 電子対は O に移り、酸から H が渡る。',{
      form:'n:c c:o o:h',break:'a:h',labels:{n:'NH⁺Ph',a:'A⁻'},move:{l:[-1.68,-.46,-.76],r:[1.68,-.46,-.76],n:[0,-1.92,1.15],p:[1.51,-1.86,1.59],h:[1,2.6,.19],a:[3.46,.39,.6]},flow:'n>c c=o>o o>h a:h>a'}),
    s('カルビノールアミン','PhCH(OH)NHPh ＋ HA','A⁻ が N からプロトンを受け取り、弱酸が戻る。',{
      form:'a:p',break:'n:p',labels:{n:'NHPh',a:'A'},move:{p:[2.91,-1.15,.5],a:[3.9,.02,.59]},flow:'a>p n:p>n'}),
    s('弱酸が OH に近づく','PhCH(OH)NHPh ··· HA','OH を水として離れやすくするため、HA が酸素に近づく。',{
      move:{a:[4.16,1.89,.48],p:[2.77,1.81,.3]},via:{p:[[3.12,.19,.61]]}}),
    s('OH のプロトン化','PhCH(OH₂⁺)NHPh ＋ A⁻','OH の酸素が弱酸からプロトンを受け取る。',{
      form:'o:p',break:'a:p',move:{p:[1.18,1.17,.47],h:[-.79,2.82,.16]},labels:{o:'O⁺',a:'A⁻'},flow:'o>p a:p>a'}),
    s('水が離れ、C=N ができる','PhCH=NH⁺Ph ＋ H₂O','N の孤立電子対が π 結合を作り、C–O 結合の電子対は水に残る。N 上の H をここで分けて示す。',{
      break:'c:o',form:'c=n n:k',flow:'n>c=n c:o>o',labels:{o:'O',n:'N⁺Ph'},
      move:{c:[0,-.17,0],l:[-1.65,.81,-.31],r:[1.65,.81,-.31],n:[0,-2.1,.2],k:[1.36,-2.63,.34],a:[3.63,-2.39,.75],o:[.12,3.15,.19],h:[-.98,4,.15],p:[1.31,3.83,.31]},show:['k'],motionMs:3200}),
    s('イミンと弱酸の再生','PhCH=NPh ＋ HA','A⁻ が N のプロトンを受け取る。イミンが残り、初めの弱酸が再生する。',{
      form:'a:k',break:'n:k',flow:'a>k n:k>n',labels:{n:'NPh',a:'A'},move:{k:[2.36,-2.28,.45]}}));
  weak.drawGuide=(ctx,pts,step,f)=>{
    if(step!==weak.steps[0] && step!==weak.steps[1])return;
    ctx.save();ctx.strokeStyle='#4e6960';ctx.setLineDash([3,4]);ctx.globalAlpha=step===weak.steps[0]?f:1-f;
    ctx.beginPath();ctx.moveTo(pts.get('o').x,pts.get('o').y);ctx.lineTo(pts.get('h').x,pts.get('h').y);ctx.stroke();ctx.restore();
  };
  const excess=model('強い酸性','アミンがプロトンを受け取ると、N の孤立電子対が N–H 結合に使われる。遊離アミンが減るため求核付加は遅くなる。',
    {n:N('NH₂',0,0),x:A('Ph',-1.87,0),h:H(2.45,.65),a:B('A',3.88,.25)},'n:x h:a',
    s('窒素がプロトンを受け取る','PhNH₂ ＋ HA ⇄ PhNH₃⁺ ＋ A⁻','酸が多いとカルボニル基の活性化と並行して、求核剤そのもののプロトン化が進む。',{
      form:'n:h',break:'h:a',move:{h:[1.28,.82,.36],a:[4.21,.16,0]},labels:{n:'NH₂⁺',a:'A⁻'},flow:'n>h h:a>a'}));
  add(nitrogen,'acidity','アミンの付加と酸性度',[variant('weak',weak),variant('excess',excess)],'酸の作用');

  // Use the same atom trajectories for different hydration equilibria.
  const hydrate=oxygen[0].variants[0];
  const hydratable=[
    ['formal','ホルムアルデヒド','H','H','HCHO','CH₂(OH)₂','水中ではほぼ全てが水和物になる。'],
    ['acetone','アセトン','Me','Me','Me₂CO','Me₂C(OH)₂','二つのメチル基によって付加が不利になり、水和物はごくわずかである。'],
    ['chloral','クロラール','CCl₃','H','CCl₃CHO','CCl₃CH(OH)₂','CCl₃ の強い電子求引効果により水和しやすくなる。'],
    ['keto','α-ケトアルデヒド','RCO','H','RCOCHO','RCOCH(OH)₂','隣のカルボニル基が電子を引く。図ではアルデヒド側が水和する。']
  ].map(([slug,name,l,r,formula,product,note])=>{
    const first=hydrate.steps[0].start.atoms;
    const example=model(name,note,{...first,l:{...first.l,label:l},r:{...first.r,label:r}},'c=o c:l c:r ha:cat nu:hx nu:hy',
      ...hydrate.steps.map(({title,detail,move,labels,flow,form,break:broken},i)=>s(title,
        [formula+' ＋ H–A ⇄ プロトン化体 ＋ A⁻','プロトン化体 ＋ H₂O ⇄ 四面体中間体',product+' ＋ H–A'][i],detail,{move,labels,flow,form,break:broken})));
    example.modelKey='基質は '+formula+'。橙の O は水に由来する。H–A は酸触媒。';
    return variant(slug,example);
  });
  add(oxygen,'hydrates','水和平衡｜置換基の影響',hydratable,'基質',.21,.69);
  // The same acid-catalysed cycle is used in three syntheses. Only the atoms
  // of the protecting group are rewound; the reaction at the other site persists.
  const protectNote='橙の二つの O がケタールの環に入る。保護、ほかの部位での反応、加水分解の順に追う。プロトンを受け渡す酸分子を二つの H–A で示す。';
  const oxy={c:A('C',-2.47,0),o:A('O',-2.47,1.94),
    x:N('O',-5.04,2.79),y:N('O',-.01,2.79),a:N('CH₂',-3.49,3.99),b:N('CH₂',-1.52,3.99),
    hx:H(-6.32,2.06),hy:H(.92,3.81),hp:H(-3.56,1.38,1.15),cat:B('A',-5.01,.75,.71),ha2:H(1.39,2.84,-.24),ca2:B('A',2.95,3.8,.21)};
  const protonBonds=' x:hx y:hy cat:hp';
  const soluteOut=['cat','hp','hx','hy','o'];
  const out=[...soluteOut,'ha2','ca2'];
  function ketal(glycerol=false) {
    const pos=(normal,gly)=>glycerol?gly:normal;
    const proton=pos('ha2','hx'),acid=pos('ca2','cat');
    return [
      s('保護 ①　C=O の活性化','C=O ＋ HA ⇄ C=OH⁺ ＋ A⁻','カルボニル酸素がプロトンを受け取る。'+(glycerol?'保護するのはグリセリンの隣り合う二つの OH。':'保護するのはケトンの C=O。'),{
        move:pos({hp:[-3.64,2.21,.46],cat:[-6.93,3.78,.5]},{hp:[-2.94,4.97,.16],cat:[-4.81,5.28,.36]}),
        via:pos({cat:[[-7.4,.99,.66]]},{}),form:'o:hp',break:'hp:cat',labels:{o:'O⁺',cat:'A⁻'},flow:'o>hp cat:hp>cat'}),
      s('保護 ②　一つ目の O が付加','C=OH⁺ ＋ HO–R → C(OH)–O⁺H–R','左側の O がカルボニル炭素を攻撃する。π 電子対は赤い酸素に戻る。',{
        move:pos({x:[-4.03,1.15,.89],a:[-4.29,3.09,.73],b:[-3.18,4.49,.1],y:[-1.31,4.84,.06],hy:[-.56,5.95,.31],
            o:[-1.83,1.71,-.52],hp:[-3.06,2.42,-.77],hx:[-5.53,1.0,.45],cat:[-7.06,2.78,.09],
            ha2:[.29,2.74,-.05],ca2:[1.76,3.81,-.19]},
          {c:[-.55,1.73,0],o:[-1.57,3.27,-.51],hp:[-2.88,3.41,-.86],me:[.28,3.18,1.63],m:[1.06,1.65,-1.13],
            hx:[-3.29,.64,.61],cat:[-4.72,1.85,.1]}),
        labels:{o:'O',x:'O⁺'},form:'x:c c:o',flow:'x>c c=o>o'}),
      s('保護 ③　ヘミケタール','–C(OH)(O⁺HR) → –C(OH)(OR)','A⁻ が付加した酸素から H を受け取る。まだ OH と OR が一つずつ残る。',{
        move:pos({hx:[-5.99,2.08,.34],cat:[-6.98,3.12,.17]},{hx:[-4.17,1.09,.27],cat:[-5.09,2.18,.31]}),
        form:'cat:hx',break:'x:hx',labels:{cat:'A',x:'O'},flow:'cat>hx x:hx>x'}),
      s('保護 ④　脱離基を作る','–C–OH ＋ HA ⇄ –C–OH₂⁺ ＋ A⁻','元のカルボニル酸素がもう一つの H を受け取る。中性の水として離れられるようになる。',{
        move:pos({ha2:[-.67,2.36,-.72],ca2:[1.29,3.59,-.42],y:[-1.63,4.95,.51],hy:[-.87,6.09,.38]},
          {hx:[-1.04,4.5,-.73],cat:[-1.64,5.99,-.59]}),
        via:pos({},{hx:[[-3.97,4.58,-1.27]],cat:[[-4.62,5.85,-1.2]]}),
        form:'o:'+proton,break:acid+':'+proton,labels:{o:'O⁺',[acid]:'A⁻'},flow:'o>'+proton+' '+proton+':'+acid+'>'+acid,motionMs:3300}),
      s('保護 ⑤　水が離れる','–C(OH₂⁺)(OR) → C=O⁺R ＋ H₂O','一つ目の O の孤立電子対が π 結合を作り、赤い O は水として離れる。正電荷は O と C に分散する。',{
        move:pos({o:[.74,5.18,-.19],ha2:[1.55,6.19,-.56],hp:[-.35,5.21,-.17],
          x:[-3.87,1.38,.39],a:[-4.22,3.2,.48],b:[-3.04,4.46,-.21],y:[-1.72,3.79,-.31],hy:[-1.85,5.27,.18],ca2:[3.68,3.91,.18]},
          {o:[-4.7,3.07,-.6],hp:[-5.87,2.53,-.65],hx:[-4.91,4.39,-.44],cat:[2.97,3.42,.57]}),
        via:pos({o:[[.01,3.16,-.25]],hp:[[-1.16,3.03,-.45]],ha2:[[1.17,3.33,-.06]],ca2:[[3.21,3.95,.12]],y:[[-2.02,4.73,.05]],hy:[[-1.71,6.14,.26]]},{cat:[[.94,5.35,.11]]}),
        break:'c:o',form:'c=x',labels:{o:'O',x:'O⁺'},flow:'x>c=x c:o>o',motionMs:2950}),
      s('保護 ⑥　二つ目の O で閉環','分子内付加 → 五員環','もう一方の OH が同じ炭素を攻撃する。新しい C–O 結合ができて五員環が閉じる。',{
        move:pos({x:[-3.91,1.21,.83],y:[-1.02,1.21,-.83],a:[-3.46,2.99,.68],b:[-1.52,2.99,-.68],hy:[.11,1.89,-.44],ca2:[2.0,3.56,-.29]},
          {c:[0,1.29,0],x:[-1.49,.12,.42],y:[1.49,.12,-.42],l:[-.98,-1.48,.29],r:[.98,-1.48,-.29],me:[-1.09,2.75,.92],m:[1.09,2.75,-.92],hy:[2.64,.87,-.24],cat:[3.82,2.28,.38]}),
        form:'c:y c:x',labels:{x:'O',y:'O⁺'},flow:'y>c c=x>x'}),
      s('保護 ⑦　環状ケタール','環状ケタール ＋ H₂O ＋ HA','環の O が H を失って酸触媒が再生する。ケタール部分には反応性の高い C=O がなくなった。',{
        move:pos({hy:[.51,3.12,-.34],ca2:[1.94,3.75,-.31]},{hy:[3.27,1.57,.19],cat:[4.4,2.44,.29]}),
        break:'y:hy',form:acid+':hy',labels:{[acid]:'A',y:'O'},flow:acid+'>hy y:hy>y'})
    ];
  }
  // Generate the reverse electron transfers explicitly. Preserve the complete
  // coordinates of all spectators and the new bonds from the intervening reaction.
  function hydrolysis(atoms,eq,glycerol=false) {
    const forward=reaction('','',atoms,'c=o'+protonBonds+(glycerol?'':' ca2:ha2'),...ketal(glycerol));
    const reverse=[
      ['環の O をプロトン化','ケタール ＋ HA','環の O がプロトンを受け取り、アルコールとして離れやすくなる。','y>hy cat:hy>cat'],
      ['五員環を開く','ケタールの開環','もう一つの O の孤立電子対で π 結合ができ、一つ目の C–O が切れる。','x>c=x c:y>y'],
      ['水が付加','オキソカルベニウムイオン ＋ H₂O','水から来た赤い O が炭素を攻撃する。π 電子対は橙の O に戻る。','o>c c=x>x'],
      ['ヘミケタールに戻る','–C(OH₂⁺)(OR) → –C(OH)(OR)','結合した水から A⁻ が H を受け取る。','cat>hx o:hx>o'],
      ['二つ目の脱離基','OR のプロトン化','残った OR の O が H を受け取る。','x>hx cat:hx>cat'],
      ['C=O の再形成','プロトン化ケトン ＋ ジオール','水から入った O の孤立電子対で π 結合を作り、二つ目の C–O が切れる。','o>c=o c:x>x'],
      ['酸触媒を再生',eq,'最後に O から H が離れ、ケトンと二つの OH が戻る。ほかの部位で作った結合は残る。','cat>hp o:hp>o']
    ];
    return forward.steps.reverse().map((st,i)=>{
      const [title,eq,desc,flow]=reverse[i],move={},labels={},via={};
      for(const k in st.move) move[k]=st.start.atoms[k].position;
      for(const k in st.labels) labels[k]=st.start.atoms[k].label;
      for(const k in st.via) via[k]=[...st.via[k]].reverse();
      const form=[],broken=[];
      for (const [k,order] of st.start.bonds) if (st.end.bonds.get(k)!==order) form.push(order===2?k.replace(':','='):k);
      for (const k of st.end.bonds.keys()) if (!st.start.bonds.has(k)) broken.push(k);
      const arrows=!glycerol && (i===0||i===3)?flow.replaceAll('cat','ca2').replaceAll('hx','ha2'):flow;
      return s('脱保護 '+('①②③④⑤⑥⑦'[i])+'　'+title,eq,desc,{move,labels,via,flow:arrows,form:form.join(' '),break:broken.join(' '),motionMs:st.motionMs});
    });
  }

  const ketoester=model('エステルへの選択的付加',protectNote,
    {...oxy,me:A('Me',-4.08,-1.12,.1),chain:A('(CH₂)₃',-.42,-1.18),d:A('C',1.98,-.1),e:A('O',2.08,1.82),z:A('OR′',3.68,-1.11),
      r1:hidden(N('R',5.51,1.6,1.5)),mg:hidden(B('MgX',6.74,2.77,1.52)),zw:hidden(B('OH',3.57,4.21)),zh:hidden(H(2.79,3.17)),r2:hidden(N('R',.79,-3.71,.34)),m2:hidden(B('MgX',2.47,-4.1,.37))},
    'c=o c:me c:chain chain:d d=e d:z x:a a:b b:y r1:mg r2:m2 zw:zh'+protonBonds+' ca2:ha2',...ketal(),
    s('一当量目の接近','保護したケトエステル ＋ RMgX','脱水後、水を除いた段階で試薬が近づく。ケタールには攻撃される C=O がない。',{hide:out,show:['r1','mg']}),
    s('エステルへの付加','–COOR′ → –C(O⁻)(R)OR′','C–Mg 結合の電子対がエステルの炭素を攻撃し、π 電子対は酸素へ移る。',{
      move:{r1:[3.66,1.07,1.32],z:[3.52,-1.25,-.75],mg:[5.85,2.6,1.54]},form:'d:r1 d:e',break:'r1:mg',labels:{e:'O⁻',mg:'MgX⁺'},flow:'r1:mg>d d=e>e'}),
    s('アルコキシ基の脱離','–C(O⁻)(R)OR′ → –COR ＋ R′O⁻','C=O が戻ると同時に OR′ が離れ、右側に新しいケトンが生じる。',{
      form:'d=e',break:'d:z',labels:{e:'O',z:'OR′⁻'},move:{z:[5.54,-1.71,-.71]},show:['r2','m2'],flow:'e>d=e d:z>z'}),
    s('二当量目の付加','–COR → –C(O⁻)R₂','生じたケトンに二つ目の R が入る。左側の五員環は維持される。',{
      form:'d:r2 d:e',break:'r2:m2',labels:{e:'O⁻',m2:'MgX⁺'},move:{r2:[2.71,-1.9,-.95],m2:[4.41,-3.64,.2]},flow:'r2:m2>d d=e>e'}),
    s('水の接近','–C(O⁻)R₂ ＋ H₂O','有機マグネシウム試薬の反応が終わってから水を加える。金属イオンと副生成物は省略する。',{show:['zw','zh'],hide:['m2','mg','z']}),
    s('O⁻ のプロトン化','–C(O⁻)R₂ → –C(OH)R₂','右側のアルコキシドが水からプロトンを受け取る。',{form:'e:zh',break:'zw:zh',flow:'e>zh zw:zh>zw',labels:{e:'O',zw:'OH⁻'},move:{zh:[3.33,2.22,.4]}}),
    s('加水分解の準備','環状ケタール ＋ H₂O','ここからは酸性の水中。加水分解に使う水と酸触媒を示す。',{hide:['zw'],show:out}),
    ...hydrolysis(oxy,'MeCO(CH₂)₃C(OH)R₂'));
  const halo=model('環状ケトンを保護して脱離',protectNote+' α-ハロケトンのままでは塩基による Favorskii 転位が競争しうる。',
    {...oxy,l:A('CH₂',-4,-.94,-.5),d:A('CH₂',-4,-2.81),f:A('CH₂',-2.42,-3.8,.33),e:A('CH',-.8,-2.85),r:A('CH',-.8,-.94,.44),
      br:A('Br',.72,-.42,1.72),h:H(.65,-3.53,-1.11),base:hidden(B('OH⁻',2.61,-3.88,-1))},
    'c=o c:l l:d d:f f:e e:r r:c x:a a:b b:y e:h r:br'+protonBonds+' ca2:ha2',...ketal(),
    s('脱離の配座','C–H と C–Br がアンチに並ぶ','六員環で、脱離基と隣の H がトランスジアキシアルとなる配座から反応する。',{
      hide:out,show:['base'],move:{h:[-1.77,-4.09,-1.38],br:[.82,.07,1.88],base:[.22,-5.16,-1.97]}}),
    s('E2 脱離','C–C → C=C ＋ Br⁻','塩基が H を取り、C–H の電子対で二重結合ができると同時に Br⁻ が離れる。',{
      move:{h:[.66,-3.74,-1.11],base:[2,-4.09,-1.24],br:[2.45,.57,2.06],r:[-.81,-.92,.11]},labels:{base:'OH',br:'Br⁻'},form:'base:h r=e',break:'r:br e:h',flow:'base>h e:h>r=e r:br>br'}),
    s('加水分解の準備','環状ケタール ＋ H₂O','塩基による脱離の後、酸性の水中で環状ケタールを開く。',{show:out,hide:['base','h','br']}),
    ...hydrolysis(oxy,'シクロヘキサ-2-エン-1-オン'));
  ketoester.modelKey='左がケトン、右がエステル。橙の O が環に入り、赤い O は水として離れる。';
  halo.padding={vertical:20,horizontal:21};
  halo.modelKey='橙の O 二つが保護基に入る。青の β-H と Br が脱離すると C=C ができる。';
  add(oxygen,'protection','カルボニル基の保護と選択反応',[variant('ester',ketoester),variant('elimination',halo)],'目的',-.16,-.08);


  const gly={l:A('CH₂',-1.36,-1.67,.5),r:A('CH',1.22,-1.65,-.38),d:A('CH₂',3.09,-2.24,.1),
        x:N('O',-1.93,.07,.35),y:N('O',1.8,.1,-.22),c:A('C',0,3.48),o:A('O',-1.77,4.21),
        me:A('Me',1.36,4.88,.35),m:A('Me',.37,1.71,-.32),w:A('O',4.34,-.93),h:H(5.64,-1.27),
            ac:hidden(N('C',5.44,1.29)),ao:hidden(A('O',4.26,2.79)),ar:hidden(A('R',7.16,2.34)),cl:hidden(A('Cl',6.73,.04)),base:hidden(B('B',7.53,-1.81)),
        hx:H(-3.14,.53,.6),hy:H(2.91,.82,-.2),hp:H(-3.17,5.49,.09),cat:B('A',-4.57,5.95,.18)};
  const glycerol=model('グリセリン → モノエステル',
      '二つの OH を一時的に環に取り込み、残った OH だけをアシル化する。酸触媒は H–A で示す。',gly,
      'l:x r:y r:d c=o l:r c:me c:m d:w w:h ac=ao ac:ar ac:cl'+protonBonds,...ketal(true),
        s('保護後の分離','環状ケタールをもつアルコール','酸触媒と生成した水を除く。右側の末端には一つだけ遊離の OH が残る。',{hide:soluteOut,motionMs:1150}),
        s('残った OH を選ぶ','保護したグリセリン ＋ RCOCl','遊離の OH は一つだけ。生成した水を除いた後、酸塩化物が近づく。',{show:['ac','ao','ar','cl','base'],translate:[['ac ao ar cl',[-.46,.12,-.13]]]}),
        s('求核付加','ROH ＋ R′COCl → 四面体中間体','遊離の酸素の電子対が酸塩化物の炭素に向かい、π 電子対が O に移る。',{
          form:'w:ac ac:ao',labels:{w:'O⁺',ao:'O⁻'},move:{ac:[4.39,.94,.33],ao:[3.08,2.16,-.34],ar:[5.36,2.37,.91],cl:[6.02,.4,-.49]},flow:'w>ac ac=ao>ao'}),
        s('Cl⁻ の脱離','四面体中間体 → プロトン化エステル','酸素の電子対で C=O が戻り、C–Cl の電子は塩素へ移る。',{
          form:'ac=ao',break:'ac:cl',labels:{ao:'O',cl:'Cl⁻'},move:{cl:[7.49,.42,0]},flow:'ao>ac=ao ac:cl>cl'}),
        s('脱プロトン化','–CH₂OH → –CH₂OCOR','塩基が H を受け取ると、中性のエステルになる。',{
          form:'base:h',break:'w:h',labels:{w:'O',base:'B⁺'},move:{h:[6.44,-1.26,.01]},flow:'base>h w:h>w'}),
        s('副生成物の分離','エステルをもつケタール','塩を除き、できたエステル結合を保ったまま脱保護する。',{hide:['base','h','cl'],motionMs:1200}),
        s('脱保護する部位','残すのはエステル結合','エステル側の結合を変えずに向きだけを変え、五員環の O を確認する。',{move:{w:[4.72,-1.63,.1],ac:[6.24,-.52,.18],ar:[7.87,-1.28,.17],ao:[6.04,1.27,-.05]},motionMs:1350}),
        s('加水分解の準備','保護体 ＋ H₂O','塩を除き、酸性の水中でケタールを加水分解する。',{show:soluteOut,motionMs:1250}),
        ...hydrolysis(gly,'HOCH₂CH(OH)CH₂OCOR ＋ アセトン',true));
  glycerol.modelKey='上はアセトン、下はグリセリン。橙の O を二つ保護し、右端の OH を残す。';
  add(oxygen,'diol','グリセリン｜二つの OH の保護',glycerol,'基質',-.08,-.08);

  const sn2=model('チオールの生成','チオール RSH の硫黄には孤立電子対がある。この硫黄が、次のカルボニル基への付加で求核中心になる。',
    {c:A('C',0,0),r:A('H',-.53,1.57),u:A('H',-.54,-.82,1.31),v:A('H',-.54,-.82,-1.31),br:A('Br',1.91,0),nu:N('HS⁻',-3.52,0)},'c:r c:u c:v c:br',
    s('背面攻撃','CH₃Br ＋ HS⁻ → CH₃SH ＋ Br⁻','硫黄が C–Br 結合の反対側から近づく。C–S の形成と C–Br の切断が同時に進む。',{
      move:{nu:[-1.85,0,0],br:[3.72,0,0]},translate:[['r u v',[1.08,0,0]]],form:'nu:c',break:'c:br',labels:{nu:'HS',br:'Br⁻'},flow:'nu>c c:br>br'}));
  sn2.modelKey='橙の S が進入する側と Br が離れる側は正反対。';
  add(sulfur,'thiol','チオールの生成｜HS⁻ の置換',sn2,'求核剤',.40,.25);
  const bis=sulfur[0].variants[0];
  function release(isAcid){
    const m=back(bis,isAcid?'酸を加える':'炭酸塩を加える','遊離した亜硫酸水素イオンが別の化学種に変わると、付加平衡が解離側へ移る。',[
      ['プロトン移動','MeCH(OH)SO₃⁻ ⇄ MeCH(O⁻)SO₃H','付加の逆過程を示す。実際のプロトン移動には溶媒や酸・塩基が関与する。','s3>h o:h>o'],
      ['C–S 結合の切断','MeCH(O⁻)SO₃H ⇄ MeCHO ＋ HSO₃⁻','酸素から C=O が再形成され、C–S の電子対が S に戻る。','o>c=o nu:c>nu nu=s2>s2']
    ]);
    const last=m.steps.at(-1).end;
    const after=reactionFrame({...last.atoms},new Map(last.bonds));
    if(isAcid) {
      after.atoms.s2={...last.atoms.s2,label:'O'};
      after.atoms.s3={...last.atoms.s3,label:'OH',position:[.16,1.32,5.37]};
      after.atoms.h={...last.atoms.h,position:[1.31,1.92,5.49]};
      after.bonds.delete(bondKey('nu','s3'));
      after.bonds.set(bondKey('nu','s2'),2);
    } else {
      after.atoms.s3={...last.atoms.s3,label:'O⁻'};
      after.atoms.h=hidden({...last.atoms.h,position:[2.31,3.03,4.56]});
      after.bonds.delete(bondKey('s3','h'));
    }
    m.modelKey='橙の S を追う。最後の段階は硫黄を含む生成物をまとめて示す。';
    m.steps.push({...net('付加平衡を移す',isAcid?'HSO₃⁻ ＋ H⁺ → SO₂ ＋ H₂O':'2 HSO₃⁻ ＋ CO₃²⁻ → 2 SO₃²⁻ ＋ CO₂ ＋ H₂O',
      isAcid?'酸性で SO₂ が生じる。':'炭酸イオンがプロトンを受け取り、亜硫酸イオンが生じる。'),arrows:[],start:last,end:after});
    return variant(isAcid?'acid':'base',m);
  }
  add(sulfur,'release','亜硫酸水素塩付加物の分解',[release(true),release(false)],'条件',.68,.61);
  const desulf=model('ラネーニッケルで脱硫','水素化分解の前後を原子ごとに追う。点線は表面との接触、Ni–H は吸着水素の記号。変化を部位別に分けた模式図で、金属表面での素反応や順序は表さない。',
    {c:A('C',0,0),l:A('Me',-1.42,1.08,.96),r:A('Me',1.42,1.08,-.96),x:N('S',-1.56,-1.16,-.95),y:N('S',1.56,-1.16,.95),
      a:A('CH₂',-.95,-2.94,-.52),b:A('CH₂',.95,-2.94,.52),h:H(-4.43,-.64,-.24),p:H(4.43,-.64,.24),
      ni:B('Ni',-4.72,-2.17,-.34),nj:B('Ni',4.72,-2.17,.34),u:H(-4.23,-3.61,-.49),v:H(4.23,-3.61,.49)},
    'c:l c:r c:x c:y x:a a:b b:y h:ni p:nj u:ni v:nj',
    net('硫黄と表面の接触','環状チオケタール ＋ 水素を吸着した Ni','二つの S がニッケル表面に近づく。元のカルボニル炭素とジチオール由来の炭素を区別して追う。',{
      translate:[['h ni u',[1.16,0,0]],['p nj v',[-1.16,0,0]]]}),
    net('カルボニル由来の炭素','Me₂C(S–)₂ → Me₂CH₂','二つの C–S 結合の位置に C–H 結合ができる。アセトン由来の部分はプロパンになる。',{
      move:{h:[-1.29,-.87,-.72],p:[1.29,-.87,.72],x:[-2.72,-2.28,-.52],y:[2.72,-2.28,.52],ni:[-4.21,-2.12,-.27],nj:[4.21,-2.12,.27]},
      form:'c:h c:p x:ni y:nj',break:'c:x c:y h:ni p:nj'}),
    net('ジチオール由来の炭素','–SCH₂CH₂S– → CH₃CH₃','残る二つの C–S 結合も C–H に変わる。二炭素の部分はエタンになり、硫黄は Ni に捕捉される。',{
      move:{u:[-2.13,-3.68,-.67],v:[2.13,-3.68,.67],x:[-3.16,-1.52,-.56],y:[3.16,-1.52,.56],ni:[-4.7,-1.97,-.32],nj:[4.7,-1.97,.32]},
      break:'x:a y:b ni:u nj:v',form:'a:u b:v'}));
  desulf.modelKey='橙の S は Ni 側に残る。青の H は二つの炭素骨格に分かれて結合する。';
  desulf.drawGuide=(ctx,pts,step,t)=>{
    if(step===desulf.steps[2])return;
    ctx.save();ctx.globalAlpha=step===desulf.steps[0]?t:1-t;ctx.strokeStyle='#51699c';ctx.setLineDash([4,5]);
    for (const [i,j] of [['x','ni'],['y','nj']]) {
      const a=pts.get(i),b=pts.get(j);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    }
    ctx.restore();
  };
  const dethio=model('カルボニル基の再生','金属イオンによる硫黄の捕捉と加水分解を、鎖状の例で示す。配位子、対イオン、溶媒を介した交換は省略した一つの模式経路。B はプロトンを受け取る塩基。',
    {c:A('C',0,0),l:A('R',-1.67,1,.78),r:A('R′',1.67,1,-.78),x:N('SMe',-1.76,-1.33,-.66),y:N('SMe',1.76,-1.33,.66),
      o:A('O',-4.21,2.26,.67),p:H(-5.64,2.63,.38),h:H(-3.88,.85,.61),m:B('Hg²⁺',-4.68,-2.75,.15),
      u:hidden(B('B',-4.83,.52,.64)),v:hidden(B('B',-3.22,3.65,.42))},'c:l c:r c:x c:y o:p o:h',
    s('硫黄への配位','R–C(SMe)₂–R′ ＋ Hg²⁺','S の電子対が Hg²⁺ に向かう。金属への配位で片方の C–S 結合が切れやすくなる。',{
      move:{m:[-3.26,-2.47,-.3]},form:'x:m',labels:{x:'S⁺Me',m:'Hg⁺'},flow:'x>m'}),
    s('一つ目の C–S 結合の開裂','R–C(=S⁺Me)–R′ ＋ MeSHg⁺','もう一方の S が電子対を与えて炭素を安定化する。配位した S が結合電子対を受け取る。',{
      move:{x:[-2.08,-4.51,-.56],m:[.04,-4.29,-.1],y:[1.34,-1.58,.48],o:[-1.85,-1.04,1.39],p:[-3.21,-1.18,1.14],h:[-1.13,-2.37,1.23]},
      via:{x:[[-1.61,-3.27,-.16]],m:[[-1.59,-5.36,-.42]],o:[[-3.73,.28,1.5]],h:[[-3.19,-1.02,1.43]],p:[[-5.07,.39,1.43]]},form:'c=y',break:'c:x',labels:{x:'SMe',y:'S⁺Me'},flow:'y>c=y c:x>x'}),
    s('水の付加','R–C(OH₂⁺)(SMe)–R′','水の O が炭素に付加し、C=S の π 電子対が S に戻る。',{
      show:['u'],move:{o:[-1.39,-1.16,1.06],h:[-1.19,-2.49,1.32],p:[-2.72,-.96,1.36],u:[-4.28,-.7,1.13]},
      form:'o:c c:y',labels:{o:'O⁺',y:'SMe'},flow:'o>c c=y>y'}),
    s('ヘミチオアセタール','R–C(OH)(SMe)–R′','水由来の O が H を一つ失う。残った S にも水銀が配位する。',{
      move:{p:[-3.52,-1.54,1.13],u:[-4.77,-.94,1.18],m:[1.52,-3.48,.15],x:[-.57,-4.6,-.51]},break:'o:p',form:'u:p m:y',labels:{u:'B⁺',o:'O',m:'Hg',y:'S⁺Me'},flow:'u>p o:p>o y>m'}),
    s('二つ目の C–S 結合の開裂','R–C(=OH⁺)–R′ ＋ Hg(SMe)₂','O の孤立電子対が C=O を作り、残る S が炭素から離れる。',{
      move:{o:[0,-1.79,0],h:[-1.18,-2.32,.16],m:[1.75,-4.16,.15],y:[3.69,-3.61,.3],v:[-2.84,-3.08,.23]},
      show:['v'],hide:['u','p'],form:'c=o',break:'c:y',labels:{o:'O⁺',y:'SMe'},flow:'o>c=o c:y>y'}),
    s('脱プロトン化','R–C(=O)–R′','塩基が H を受け取る。脱硫の場合と違い、元のカルボニル基が戻る。',{
      move:{h:[-1.88,-2.43,.19],v:[-3.13,-3.19,.19]},form:'v:h',break:'o:h',labels:{o:'O',v:'B⁺'},flow:'v>h o:h>o'}));

  add(sulfur,'desulfurize','チオアセタールの変換',[variant('nickel',desulf),variant('water',dethio)],'反応条件',0,.4);

})();
