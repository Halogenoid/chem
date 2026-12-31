'use strict';
// All concentrations in mol/L unless a widget explicitly converts its units.
const AnalysisMath = (() => {
  const kw=1e-14, acetic=1.75e-5, ammonia=1.75e-5;
  function solvePH(charge) {
    // Positive net charge at low pH, negative at high pH.
    let lo=-2, hi=16;
    for(let i=0;i<65;i++){
      const mid=(lo+hi)/2, h=10**(-mid);
      if(charge(h,kw/h)>0) lo=mid; else hi=mid;
    }
    return (lo+hi)/2;
  }
  function acidPH(total,base,ka=acetic){
    // base = analytical excess of spectator cation over spectator anion.
    return solvePH((h,oh)=>h+base-oh-(ka===Infinity?total:total*ka/(ka+h)));
  }
  function solute(kind,c){
    switch(kind){
      case 0: return acidPH(c,0,Infinity);
      case 1: return acidPH(0,c);
      case 2: return acidPH(c,0);
      case 3: return 14-acidPH(c,0,ammonia);
      case 4: return acidPH(c,c);
      case 5: return acidPH(c,0,kw/ammonia);
    }
  }
  const titration=(v,c,acid)=>acidPH(20*c/(20+v),v*c/(20+v),acid===0?acetic:Infinity);
  const buffer=v=>acidPH(15/(100+v),(5-v)/(100+v));
  function phosphate(pH){
    const parts=[1];
    for(const pk of [1.96,7.12,12.32]) parts.push(parts.at(-1)*10**(pH-pk));
    const sum=parts.reduce((s,x)=>s+x,0);
    return parts.map(x=>x/sum);
  }
  const solubility=(k,c)=>2*k/(Math.sqrt(c*c+4*k)+c);
  // A + B ⇌ C + D. Rationalize the physical root, then recover
  // the residual A from mass action instead of subtracting nearly equal values.
  function ice(k){
    const x=.2/(.7+Math.sqrt(.09+.4/k));
    const a=x*x/(k*(.5-x));
    return {x,a,b:.3+a};
  }
  const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
  function stats(x){
    const n=x.length, m=mean(x),sorted=x.slice().sort((a,b)=>a-b);
    const median=(sorted[Math.floor(n/2)]+sorted[Math.floor((n-1)/2)])/2;
    const variance=x.every(a=>a===x[0])?0:x.reduce((s,a)=>s+(a-m)**2,0)/(n-1);
    return {n,m,sorted,median,variance,sd:Math.sqrt(variance)};
  }
  function regression(x,y){
    const a=mean(x), b=mean(y);
    let xx=0,xy=0,yy=0;
    for(let i=0;i<x.length;i++){
      const dx=x[i]-a,dy=y[i]-b;
      xx+=dx*dx; xy+=dx*dy; yy+=dy*dy;
    }
    if(!xx || !yy || !xy || x.every(v=>v===x[0]) || y.every(v=>v===y[0]))return null;
    // A symmetric data set may leave roundoff in the centered cross product.
    // Compare at the scale of the data so small, well-resolved slopes survive.
    if(Math.abs(xy)<=8*Number.EPSILON*x.length*Math.sqrt(xx*yy))return null;
    const slope=xy/xx;
    return {slope, intercept:b-slope*a, r2:Math.min(1,xy*xy/(xx*yy))};
  }
  // Positive arguments only. Shift before applying Stirling's expansion.
  function logGamma(x){
    let k=0;
    while(x<16){k-=Math.log(x);x++}
    const z=1/(x*x);
    return k+(x-.5)*Math.log(x)-x+.5*Math.log(2*Math.PI)
      +(1/12-z*(1/360-z*(1/1260-z*(1/1680-z/1188))))/x;
  }
  // Regularized incomplete beta by continued fraction on the smaller tail.
  function ibeta(x,a,b){
    if(x<=0)return 0;
    if(x>=1)return 1;
    if(x>(a+1)/(a+b+2))return 1-ibeta(1-x,b,a);
    const front=Math.exp(logGamma(a+b)-logGamma(a)-logGamma(b)+a*Math.log(x)+b*Math.log1p(-x))/a;
    const safe=t=>Math.abs(t)<1e-100?1e-100:t;
    let c=1,d=1/safe(1-(a+b)*x/(a+1)),v=d;
    for(let m=1;m<=250;m++){
      const r=a+2*m;
      let delta=1;
      for(const term of [m*(b-m)*x/((r-1)*r),-(a+m)*(a+b+m)*x/(r*(r+1))]){
        d=1/safe(1+term*d); c=safe(1+term/c);delta=c*d;v*=delta;
      }
      if(Math.abs(delta-1)<1e-13)break;
    }
    return Math.min(1,Math.max(0,front*v));
  }
  const tP=(t,df)=>ibeta(df/(df+t*t),df/2,.5);
  function fP(f,a,b){
    const x=a*f/(a*f+b),y=b/(a*f+b);
    return Math.min(1,2*ibeta(x,a/2,b/2),2*ibeta(y,b/2,a/2));
  }
  function critical(df){
    let lo=0,hi=13;
    for(let i=0;i<42;i++){
      const m=(lo+hi)/2;
      if(tP(m,df)>.05)lo=m;else hi=m;
    }
    return (lo+hi)/2;
  }
  function sampleSummary(values){
    const summary=stats(values);
    const {n,m,sd,sorted}=summary;
    const aad=sd===0?0:mean(values.map(v=>Math.abs(v-m)));
    const se=sd/Math.sqrt(n),crit=critical(n-1),width=crit*se;
    // Symmetric decimal readings can leave a tiny nonzero mean after summation.
    const scale=Math.max(Math.abs(sorted[0]),Math.abs(sorted[n-1]));
    const rsd=Math.abs(m)<=Number.EPSILON*scale?null:sd/Math.abs(m);
    return {...summary,aad,rsd,se,crit,width,lower:m-width,upper:m+width};
  }
  function compare(x,y,mode){
    // The handout compares B with A, in both the variance ratio and mean difference.
    if(mode===2){
      if(x.length!==y.length)return null;
      const diffs=y.map((v,i)=>v-x[i]);
      const a=stats(diffs);
      // Subtracting decimal readings can make a constant difference look variable.
      if(diffs.every((d,i)=>Math.abs(d-a.m)<=4*Number.EPSILON*Math.max(Math.abs(x[i]),Math.abs(y[i]),Math.abs(a.m))))return null;
      const t=a.m/(a.sd/Math.sqrt(a.n)),df=a.n-1;
      return {t,df,p:tP(t,df),sd:a.sd,d:a.m};
    }
    const a=stats(x),b=stats(y),u=a.variance/a.n,v=b.variance/b.n;
    if(!u||!v)return null;
    const f=b.variance/a.variance;
    let df=a.n+b.n-2;
    const pooled=((a.n-1)*a.variance+(b.n-1)*b.variance)/df;
    if(mode===1)df=(u+v)**2/(u*u/(a.n-1)+v*v/(b.n-1));
    const t=(b.m-a.m)/Math.sqrt(mode===1?u+v:pooled*(1/a.n+1/b.n));
    return {t,df,p:tP(t,df),f,sp:Math.sqrt(pooled),pF:fP(f,b.n-1,a.n-1)};
  }
  return {ice,acidPH,solute,titration,buffer,phosphate,solubility,stats,sampleSummary,regression,compare,critical,tP,fP};
})();
if(typeof module!=='undefined')module.exports=AnalysisMath;
