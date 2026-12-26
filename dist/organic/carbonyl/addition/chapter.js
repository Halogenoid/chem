'use strict';
// A route is a sequence of atom-mapped states. Only the reacting atoms are
// expanded. Nonparticipating groups retain their identity during each move.
const Ch10 = (() => {
  const A=atom, H=(x,y,z)=>A('H',x,y,z,'proton'), B=(l,x,y,z)=>A(l,x,y,z,'base'),
    N=(l,x,y,z)=>A(l,x,y,z,'ethyl'), C=(l,x,y,z)=>A(l,x,y,z,'reactionCenter');
  const S=stage, overall=(name,eq,detail,delta)=>S(name,eq,detail,{...delta,summary:true});
  const M=(substrate,name,atoms,bonds,...steps)=>({...reaction(name,'',atoms,bonds,...steps),substrate});
  // Choose a stable view across a complete route, including transient
  // atoms. Similar substrates share a camera to simplify comparison.
  const cameras = {"michael":{"major":[.68,-.255],"minor":[.68,-.255],"beta-cl":[.51,-.425],"malonate":[0.425,0],"twice":[0,-0.765],"malonate-twice":[0,-.68],"diketone":[-0.085,-0.17],"acetoacetate":[-0.085,-0.17]},
    "vinylogy":{"phorone":[.17,.085]},
    "alphax":{"protected":[-.51,.425],"acidbr":[-0.085,-0.17]},
    "haloform":{"default":[-0.765,-0.68]},
    "aldol":{"base":[0.595,-0.425],"acid":[0.68,-0.425],"acetone":[0.68,-0.51],"retro":[0.68,-0.34]},
    "cross":{"default":[0.595,-0.425]},
    "hydride":{"retained-ester":[-.58,-.34]},
    "directed":{"ring-et3n":[-.34,-.17],"ring-lda":[.34,-.17],"imine":[-.34,.34],"lda":[0.085,0.255],"terminal":[0.595,-0.425],"internal":[0.595,-0.425],"silyl":[-0.595,-0.085]},
    "intra":{"five":[-0.34,-0.085]},
    "beckmann":{"ring":[.17,-.17]},
    "oxidize":{"peracid":[-.17,.085]},
    "favorskii":{"ester":[0.51,-0.34],"salt":[0.255,-0.17]},
    "benzilic":{"benzil":[0.34,0.255]},
    "cannizzaro":{"intra":[0.085,-0.425]},
    "deoxy":{"wolff":[-0.085,0.425]},
    "hydrogen":{"enone":[-0.68,-0.17]},
    "mpv":{"butanone":[0.17,-0.34]},
    "metal":{"alcohol":[-0.34,0.34]},
    "pinacol":{"acetone":[-0.085,-0.17]},
    "enol":{"ring-d":[0,-.17]},
    "aryl":{"acylal":[0,-.425],"bromo":[0.0,-0.51]},
    "unsaturated":{"branch":[-0.425,0.425],"alkyne":[0.17,0.0]},
    "acyl":{"amide":[.085,-.255],"capture":[-.34,-.085],"eliminate":[-.34,-.085],"alkynyl":[-0.255,0.17]},
    "cyano":{"grignard":[-.17,-.085]}};
  const entries = {};
  function add(id,caption,note,items,extra={},label='反応例') {
    const group=Object.keys(carbonylCatalog).find(k=>carbonylCatalog[k][2].some(([slug])=>slug===id));
    const [,title,english,pages]=carbonylCatalog[group][2].find(([slug])=>slug===id);
    for(const m of items) {
      const angle=cameras[id]?.[m.substrate] ?? cameras[id]?.default;
      if(angle) m.viewAngle={yaw:angle[0],pitch:angle[1]};
      m.note = m.note || note;
      m.modelKey ??= caption;
    }
    const row = items.length===1 ? items[0] : conditions(title,label,items);
    row.name=title+'｜'+english;
    row.slug=id;
    row.viewAngle ??= {yaw:-.17,pitch:-.085};
    row.variantCamera=true;
    entries[id]={title,english,pages,caption,note,...extra};
    (carbonylTopics[group]??=[]).push(row);
  }
  // Shared hydrolysis of C=N–ng. The N substituent is H for a
  // nitrile-derived imine Cy in the directed aldol sequence, and Ph in the amide route.
  function hydrolysis(cyano,product,group='Cy') {
    const amine=cyano?'NH₃':group+'NH₂';
    const atoms={
      hs:hidden(B('H₂O⁺',5.37,-1.77,.31)),hp:hidden(H(3.99,-1.35,.21)),
      ho:hidden(A('O',-.04,-3.42,1.53,'water')),hx:hidden(H(1.25,-3.99,1.37)),hy:hidden(H(-1.24,-4.1,1.56))
    };
    const steps=[
      S('イミンを酸性の水溶液へ','C=N ＋ H₃O⁺ ＋ H₂O','青緑の水の酸素を追うと、加水分解後の C=O の由来がわかる。',{
        exchange:true,show:Object.keys(atoms)}),
      S('イミンの N をプロトン化','C=N → C=N⁺H','窒素が H₃O⁺ から H を受け取ると、隣の炭素に水が付加しやすくなる。',{
        break:'hs:hp',form:'n:hp',flow:'n>hp hs:hp>hs',labels:{n:'N⁺',hs:'H₂O'},
        move:{hp:[2.65,-1.28,.25],hs:[4.51,-2.81,.43]}}),
      S('水が C=N に付加','C=N⁺H → C(OH₂⁺)–NH','水の O が炭素と結合する。C=N の π 電子対は窒素へ移る。',{
        form:'c:n c:ho',labels:{n:'N',ho:'O⁺'},flow:'ho>c c=n>n',
        move:{n:[1.86,.04,-.42],ng:[2.7,1.52,-.86],hp:[3.16,-.77,-.24],
          ho:[.22,-1.91,1.12],hx:[1.58,-2.46,1.11],hy:[-.73,-3.01,1.3],l:[-1.41,-1.11,-.82]}}),
      S('水がプロトンを受け取る','C(OH₂⁺)–NH ＋ H₂O → C(OH)–NH ＋ H₃O⁺','付加した水から H が溶媒に移り、中性のカルビノールアミンになる。',{
        break:'ho:hx',form:'hs:hx',labels:{ho:'O',hs:'H₂O⁺'},flow:'hs>hx ho:hx>ho',
        move:{hx:[2.87,-2.69,1.07],hs:[4.35,-2.75,.62]}}),
      S('N を脱離できる形にする','C(OH)–NH ＋ H₃O⁺ → C(OH)–NH₂⁺ ＋ H₂O','H₃O⁺ から N にプロトンが渡る。C–N が切れたときに '+amine+' として離れられる。',{
        break:'hs:hx',form:'n:hx',labels:{n:'N⁺',hs:'H₂O'},flow:'n>hx hs:hx>hs',
        move:{hx:[1.86,-1.29,1.2],hp:[3.39,.05,-.85],hs:[2.66,-4.62,.54]},via:{hx:[[2.11,-2.06,1.1]]}}),
      S('C–N が切れ、C=O が戻る','プロトン化したカルボニル化合物 ＋ '+amine,'O の孤立電子対から π 結合ができ、C–N の電子対が窒素へ戻る。',{
        break:'c:n',form:'c=ho',flow:'ho>c=ho c:n>n',labels:{ho:'O⁺',n:'N'},
        move:{ho:[1.41,-1.18,.12],hy:[1.07,-2.66,.17],l:[-1.75,-.53,-.02],
          n:[4.18,.18,-.15],ng:[4.53,1.84,-.21],hx:[3.89,-1.26,.48],hp:[5.63,.04,-.39]},motionMs:3100}),
      S('酸素から H を外す',product,'水がプロトンを受け取って H₃O⁺ になり、中性の C=O が残る。'+(cyano?'酸性溶液では遊離した NH₃ は主に NH₄⁺ になる。':group==='Ph'?'水の O がアルデヒドの O になり、アニリンは酸性条件でプロトン化されうる。':'β 位にはケトン由来の OH が残る。'),{
        break:'ho:hy',form:'hs:hy',labels:{ho:'O',hs:'H₂O⁺'},flow:'hs>hy ho:hy>ho',move:{hy:[1.65,-3.71,.23]}})
    ];
    return {atoms,bonds:' hs:hp ho:hx ho:hy',steps};
  }
  return {A,H,B,N,C,S,M,add,overall,entries,hydrolysis};
})();
