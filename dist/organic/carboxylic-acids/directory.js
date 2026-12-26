'use strict';

// K = x² / ((1 − x)(b − x)). Use the smaller, physical root.
function equilibriumEster(b) {
  return 8*b / (4*(1+b)+Math.sqrt(16*(1+b)**2 - 48*b));
}
const industrialRoutes=[
 ['ギ酸　／　CO と水酸化ナトリウム',['CO ＋ NaOH → HCOONa','2 HCOONa ＋ H₂SO₄ → 2 HCOOH ＋ Na₂SO₄'],'CO の炭素がそのままギ酸の炭素になる。ギ酸塩を酸性にすると遊離のギ酸に戻る。'],
 ['ギ酸　／　ギ酸メチル経由',['CH₃OH ＋ CO → HCOOCH₃','HCOOCH₃ ＋ H₂O → HCOOH ＋ CH₃OH'],'ギ酸の C は CO から来る。メタノールの C はギ酸に入らず、最後にメタノールとして戻る。'],
 ['酢酸　／　メタノール',['CH₃OH ＋ CO → CH₃COOH'],'ロジウムとヨウ化物を用いる触媒系が一例。メチル基はメタノールから、COOH の炭素は CO から来る。'],
 ['酢酸　／　アセトアルデヒド',['2 CH₃CHO ＋ O₂ → 2 CH₃COOH'],'金属塩を触媒とする空気酸化で CHO が COOH に変わる。炭素骨格は変わらない。'],
 ['安息香酸　／　トルエン',['2 C₆H₅CH₃ ＋ 3 O₂ → 2 C₆H₅COOH ＋ 2 H₂O'],'コバルト塩などを使う空気酸化。芳香環を残し、側鎖の C をカルボキシ基の C にする。'],
 ['アジピン酸　／　シクロヘキサン',['シクロヘキサン → シクロヘキサノールとシクロヘキサノンの混合物','混合物 → HOOC–(CH₂)₄–COOH'],'空気酸化でできた混合物をさらに硝酸で酸化する。環の C–C 結合が切れ、両端が COOH になる。'],
 ['テレフタル酸　／　p-キシレン',['p-キシレン → p-トルイル酸','p-トルイル酸 → テレフタル酸','C₆H₄(CH₃)₂ ＋ 3 O₂ → C₆H₄(COOH)₂ ＋ 2 H₂O'],'酢酸を溶媒に金属触媒を用いて空気酸化する。上の二段は二つの側鎖の変化、最後の式は総反応を示す。']
];

function setupIndustrialRoutes(byId){
  const process=byId('process');
  industrialRoutes.forEach(([name],i)=>process.add(new Option(name,i)));
  function factory(){
    const [,steps,info]=industrialRoutes[process.value];
    const list=document.createElement('ol');
    for(const formula of steps){
      const li=document.createElement('li');
      li.textContent=formula;
      list.append(li);
    }
    const tip=document.createElement('p');
    tip.textContent=info;
    byId('processSteps').replaceChildren(list,tip);
  }
  process.onchange=factory;
  factory();
  window.addEventListener('pageshow',factory);
}

if (typeof document !== 'undefined') {
  const byId = id=>document.getElementById(id);
  setupIndustrialRoutes(byId);
  const directory=byId('acidDirectory');
  bindGuideExpansion(byId('expandAcids'), [...directory.querySelectorAll('details')]);
  const finder=mountGuideSearch({input:byId('acidFilter'),directory,grouped:true,...pathways.merge(createAcidIndex(),'carboxylic-acids')});
  function reveal(){
    if(finder.saved())return;
    const target=byId(location.hash.slice(1));
    const panel=target?.closest('details.guide-topic');
    if(!panel)return;
    finder.show();
    panel.open=true;
    target.scrollIntoView({block:'start'});
  }
  // A local explanation may already be the current hash. Let Back restore
  // the search even in that case, without creating another document.
  byId('acidResults').addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!link?.hash || link.pathname!==location.pathname || event.defaultPrevented ||
       event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    history.pushState(null,'',link.href);
    reveal();
  });
  window.addEventListener('hashchange',reveal);
  window.addEventListener('popstate',reveal);

  document.querySelector('.acid-jump a[href="#basics"]').addEventListener('click',()=>{
    byId('basics').open=true;
  });
  const slider=byId('ethanol');
  const percent=f=>(100*f).toFixed(1)+'%';
  function ester(){
    const b=Number(slider.value), x=equilibriumEster(b);
    byId('ethanolValue').textContent=b.toFixed(1)+' mol';
    byId('esterValue').textContent=x.toFixed(3)+' mol';
    byId('esterPart').style.width=x*100+'%';
    byId('equilibrium').textContent='酢酸の '+percent(x)+' が反応し、エタノールは '+(b-x).toFixed(3)+' mol 残る。';
  }
  slider.oninput=ester;
  ester();
  reveal();
  window.addEventListener('pageshow',()=>{ester();reveal()});
}
