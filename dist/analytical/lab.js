'use strict';
(()=>{
  const M=AnalysisMath;
  const green='#286b5e', purple='#744497', orange='#dc8b30', red='#c33838', pale='#d7e5dd';
  const fmt=(x,n=4)=>Number(x.toPrecision(n)).toString().replace('e-','e−');
  // Allow only roundoff at a decision boundary, scaled to the operands.
  const below=(a,b,scale=0)=>b-a>16*Number.EPSILON*Math.max(Math.abs(a),Math.abs(b),scale);
  function distinct(a,b,precision=4){
    while(precision<17 && a!==b && fmt(a,precision)===fmt(b,precision))precision++;
    return [fmt(a,precision),fmt(b,precision)];
  }
  const percent=x=>fmt(x*100,3)+'%';
  const tex=String.raw;
  // Only format finite numbers from the calculation. Keep the chart labels as SVG text.
  const num=(x,n=4)=>fmt(x,n).replace('−','-').replace(/e\+?(-?\d+)/,'\\times 10^{$1}');
  const P=x=>x<.0001?'p<0.0001':'p='+x.toFixed(4);
  const typeset=(expression,displayMode=false)=>{
    const tag=displayMode?'div':'span';
    const body=window.katex?window.katex.renderToString(expression,{displayMode,throwOnError:false}):
      expression.replaceAll('&','&amp;').replaceAll('<','&lt;');
    return '<'+tag+(displayMode?' class="eq"':'')+' data-no-i18n>'+body+'</'+tag+'>';
  };
  const equation=expression=>typeset(expression,true);
  const symbols={c:'c',n:'n',m:'m',b:'b',s:'s',z:'z','u(z)':'u(z)',K:'K','s (c = 0)':'s\\;(c=0)',
    'CH₃COO⁻':tex`\mathrm{CH}_3\mathrm{COO}^-`,'CH₃COOH':tex`\mathrm{CH}_3\mathrm{COOH}`};
  const label=k=>Object.hasOwn(symbols,k)?typeset(symbols[k]):k;
  const result=(...pairs)=>'<div class="result">'+pairs.map(([k,v])=>'<div><span>'+label(k)+'</span><b>'+v+'</b></div>').join('')+'</div>';
  const hint=s=>'<p class="hint">'+s+'</p>';
  const fail=msg=>{throw new RangeError(msg)};
  const many=s=>{
    const raw=s.normalize('NFKC').trim().split(/[\s,;、]+/);
    if(raw.length<2||raw.length>100||raw.some(v=>!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v)||!(Math.abs(+v)<=1e12)||(+v!==0&&Math.abs(+v)<1e-12)))
      fail('2～100個の数値を空白かコンマで区切ってください。');
    return raw.map(Number);
  };
  const svg=(h,content)=>`<svg class="plot" viewBox="0 0 372 ${h}" aria-hidden="true">${content}</svg>`;
  const line=(x,y,u,v,color=green,dash='',w=1.3)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`;
  const dot=(x,y,color,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="white" stroke-width="1"/>`;
  const txt=(x,y,s,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
  const legend=items=>'<div class="legend">'+items.map(([name,color])=>`<span><i style="background:${color}"></i><span>${name}</span></span>`).join('')+'</div>';
  const grid=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
  // Coordinates are shared by the plotted curve and its movable reading point.
  function plot({x0=0,x1,y0=0,y1,nx=4,ny=4,xlabel,ylabel,lines=[],points=[],at,guide,half}){
    const X=v=>56+293*(v-x0)/(x1-x0),Y=v=>184-153*(v-y0)/(y1-y0);
    let s=txt(56,17,ylabel,'start')+txt(350,222,xlabel,'end');
    for(const v of grid(y0,y1,ny))s+=line(56,Y(v),349,Y(v),pale)+txt(49,Y(v)+4,fmt(v,3),'end');
    for(const v of grid(x0,x1,nx))s+=line(X(v),31,X(v),184,pale)+txt(X(v),201,fmt(v,3));
    s+=line(56,31,56,184)+line(56,184,349,184);
    if(half!=null)s+=line(X(half),31,X(half),184,green,'2 3',1.4);
    if(guide!=null)s+=line(X(guide),31,X(guide),184,orange,'4 3',1.8);
    for(const [points,color,dash] of lines){
      const xy=points.map(([x,y])=>X(x).toFixed(2)+','+Y(y).toFixed(2)).join(' ');
      s+=`<polyline fill="none" stroke="${color}" stroke-linejoin="round" stroke-width="2.5" stroke-dasharray="${dash||'none'}" points="${xy}"/>`;
    }
    if(at){
      const [x,y]=at;
      s+=line(X(x),31,X(x),184,purple,'3 3',1.6);
      if(y!=null)s+=line(56,Y(y),X(x),Y(y),purple,'3 3')+dot(X(x),Y(y),purple,5);
    }
    for(const [x,y,col,r] of points)s+=dot(X(x),Y(y),col||green,r);
    return svg(230,s);
  }
  function bars(items){
    return svg(items.length*33+6,items.map(([name,v,color],i)=>{
      const y=i*33+7;
      return txt(72,y+13,name,'end')+`<rect x="83" y="${y}" width="212" height="15" rx="4" fill="${pale}"/><rect x="83" y="${y}" width="${212*v}" height="15" rx="4" fill="${color}"/>`+txt(365,y+13,percent(v),'end');
    }).join(''));
  }
  // Only the reading point moves. Reuse the dense sampling near equivalence.
  const curves=new Map();
  function curve(c,acid){
    const key=c+'-'+acid;
    if(!curves.has(key)){
      const volumes=[...grid(0,19,76),...grid(19.01,19.99,98),19.999,19.9999,20,20.0001,20.001,...grid(20.01,20.99,98),...grid(21,40,76)];
      curves.set(key,volumes.map(v=>[v,M.titration(v,c,acid)]));
    }
    return curves.get(key);
  }
  const widgets={
    density({w,rho,M}){
      const mass=1000*rho, solute=mass*w/100;
      return result(['c',fmt(solute/M)+' mol/L'],['溶液 1 L の質量',fmt(mass,6)+' g'],['溶質の質量',fmt(solute,6)+' g'])+
        equation(tex`c=\frac{${num(mass,6)}\times ${num(w/100,6)}}{${num(M,8)}}\approx ${num(solute/M)}\,\mathrm{mol/L}`);
    },
    dilute({c,a,b}){
      if(a>b)fail('希釈後の体積は原液の体積以上にしてください。');
      return result([typeset('c_2'),fmt(c*a/b)+' mol/L'],['n',fmt(c*a)+' mmol'],[typeset('V_2/V_1'),fmt(b/a)])+
        equation(tex`c_2=\frac{${num(c,8)}\times ${num(a,8)}}{${num(b,8)}}\approx ${num(c*a/b)}\,\mathrm{mol/L}`);
    },
    trace({v,rho}){
      return result(['μg/L',fmt(v*rho)],['mg/L',fmt(v*rho/1000)],['ppm',fmt(v/1000)],['ppt',fmt(v*1000)]);
    },
    sample({a,end}){
      const {m,n,sorted,sd,variance,median,aad,rsd,se,crit,width,lower,upper}=M.sampleSummary(many(a));
      const min=sorted[0],max=sorted[n-1];
      let chart='';
      if(max>min){
        const left=Math.min(min,lower),right=Math.max(max,upper);
        const X=x=>37+298*(x-left)/(right-left);
        const [leftTick,rightTick]=distinct(left,right);
        const counts=new Map();
        for(const v of sorted)counts.set(v,(counts.get(v)||0)+1);
        const pts=Array.from(counts,([v,n])=>n>5
          ?dot(X(v),37,green,3.5)+txt(X(v),25,'×'+n)
          :Array.from({length:n},(_,i)=>dot(X(v),37-7*i,green,3.5)).join('')).join('');
        chart=svg(108,pts+line(37,46,335,46)+line(X(lower),72,X(upper),72,purple,'',3)+line(X(lower),66,X(lower),78,purple)+line(X(upper),66,X(upper),78,purple)+dot(X(m),72,purple,5)+txt(37,99,leftTick)+txt(335,99,rightTick))+
          legend([['測定値',green],['平均と95%信頼区間',purple]]);
      }
      const [lowLimit,highLimit]=distinct(lower,upper,6);
      let out=chart+result(
        [typeset(tex`\bar x`),fmt(m,6)],['n',n],['中央値',fmt(median,6)],
        ['平均偏差',fmt(aad)],[typeset(tex`s^2`),fmt(variance)],
        ['実験標準偏差',fmt(sd)],['RSD',rsd==null?'—':percent(rsd)],
        ['平均値の標準誤差',fmt(se)],[typeset(tex`t^*`),fmt(crit)],
        ['95% 信頼区間の半幅',fmt(width)],['下側信頼限界',lowLimit],['上側信頼限界',highLimit]);
      if(max===min)return out+hint('全測定値が同じため、Q は定義できない。');
      if(n<3||n>10)return out+hint('Q検定は3～10個の値で表示します。');
      const gap=end===0?max-sorted[n-2]:sorted[1]-min,q=gap/(max-min);
      const qc=[.970,.829,.710,.625,.568,.526,.493,.466][n-3];
      return out+equation(tex`Q=\frac{${num(gap)}}{${num(max-min)}}\approx ${q.toFixed(4)},\quad Q_{0.05}=${qc.toFixed(3)}`)+
        hint(below(qc*(max-min),gap,Math.max(Math.abs(min),Math.abs(max)))?'Q が臨界値を超える。棄却を検討できる。':'棄却する十分な根拠がない。');
    },
    compare({a,b,kind}){
      const x=many(a),y=many(b);
      if(kind===2&&x.length!==y.length)fail('対応のある二群は同じ個数にしてください。');
      const r=M.compare(x,y,kind);
      if(!r)fail('分散がゼロです。値またはペアの差を確認してください。');
      const A=M.stats(x),B=M.stats(y);
      let out=result([typeset(tex`\bar x_A`),fmt(A.m,6)],[typeset(tex`\bar x_B`),fmt(B.m,6)],[kind===2?typeset(tex`\bar d`):typeset(tex`\bar x_B-\bar x_A`),fmt(kind===2?r.d:B.m-A.m)],
        [typeset(tex`s_A^2`),fmt(A.variance)],[typeset(tex`s_B^2`),fmt(B.variance)],
        ...(kind===2?[[typeset(tex`s_d`),fmt(r.sd)]]:kind===0?[[typeset(tex`S_p`),fmt(r.sp)]]:[]));
      if(kind===2)out+=hint(typeset('d_i')+' = '+y.map((v,i)=>fmt(v-x[i],6)).join(', '));
      if(kind!==2)out+=equation(tex`F=${num(r.f)},\quad\mathrm{df}=(${B.n-1},${A.n-1}),\quad ${P(r.pF)}`)+
        hint(r.pF<.05?'分散に有意差あり。':'分散に有意差は認められない。');
      return out+equation(tex`t=${num(r.t)},\quad\mathrm{df}=${num(r.df,5)},\quad ${P(r.p)}`)+
        hint(r.p<.05?'平均値に有意差あり。':'平均値に有意差は認められない。');
    },
    propagate({op,a,b,u,v}){
      if(op===3&&!b)fail('0 では割れません。');
      const z=[a+b,a-b,a*b,a/b][op];
      const err=op<2?Math.hypot(u,v):op===2?Math.hypot(b*u,a*v):Math.hypot(u/b,a*v/b/b);
      if(!Number.isFinite(z+err))fail('値の範囲を確認してください。');
      const expression=op===3?tex`u(z)\approx\sqrt{\left(\frac{u(a)}b\right)^2+\left(\frac{a\,u(b)}{b^2}\right)^2}`:
        op<2?tex`u(z)=\sqrt{(${num(u,8)})^2+(${num(v,8)})^2}`:
        tex`u(z)\approx\sqrt{(${num(b,8)}\times ${num(u,8)})^2+(${num(a,8)}\times ${num(v,8)})^2}`;
      return result(['z',fmt(z,6)],['u(z)',fmt(err)])+equation(expression);
    },
    calibrate({x,y,signal,noise}){
      const xs=many(x),ys=many(y);
      if(xs.length!==ys.length||xs.length<3||Math.min(...xs)<0)
        fail('濃度と信号は3組以上、濃度は0以上にしてください。');
      const fit=M.regression(xs,ys);
      if(!fit)fail('直線を使って逆算できません。標準液の値を確認してください。');
      const {slope:m,intercept:b,r2}=fit;
      const raw=(signal-b)/m,lo=Math.min(...xs),hi=Math.max(...xs);
      const scale=Math.max(Math.abs(signal),Math.abs(b))/Math.abs(m);
      const inside=!below(raw,lo,scale)&&!below(hi,raw,scale);
      const c=inside?Math.min(hi,Math.max(lo,raw)):raw;
      const s0=lo*m+b,s1=hi*m+b;
      const low=Math.min(...ys,s0,s1),high=Math.max(...ys,s0,s1),pad=.08*(high-low);
      const chart=plot({x0:lo,x1:hi,y0:low-pad,y1:high+pad,ny:3,xlabel:'x (mg/L)',ylabel:'y',
        lines:[[[[lo,s0],[hi,s1]],green]],points:xs.map((v,i)=>[v,ys[i],green]),at:inside?[c,signal]:null});
      const lod=3*noise/Math.abs(m),loq=10*noise/Math.abs(m);
      return chart+result(['試料濃度',!inside?'—':below(c,lod,scale)?'&lt; LOD':below(c,loq,scale)?'&lt; LOQ':fmt(c)+' mg/L'],['m',fmt(m)],['b',fmt(b)],[typeset(tex`R^2`),fmt(r2,5)],['LOD',fmt(lod)+' mg/L'],['LOQ',fmt(loq)+' mg/L'])+
        equation(tex`x=\frac{${num(signal,8)}-(${num(b)})}{${num(m)}}\approx ${num(c)}\,\mathrm{mg/L}`)+
        (!inside?hint('検量範囲外。外挿値を定量結果として使わず、希釈や標準液の範囲を見直す。'):
        below(c,lod,scale)?hint('推定検出限界未満。'):
        below(c,loq,scale)?hint('検出範囲内だが、推定定量限界未満。'):'');
    },
    spike({cs,vs,vx,s0,s1}){
      if(s1<=s0)fail('このモデルでは添加後の信号が添加前より大きい必要があります。');
      return result([typeset(tex`c_x`),fmt(cs*vs/vx*s0/(s1-s0))+' mg/L'],[typeset(tex`S_1-S_0`),fmt(s1-s0)]) +
        equation(tex`c_x=${num(cs,8)}\times\frac{${num(vs,8)}}{${num(vx,8)}}\times\frac{${num(s0,8)}}{${num(s1-s0)}}`);
    },
    ice({k}){
      const {a,b,x}=M.ice(k);
      return result(['K',typeset(num(k))],['x (mol/L)',fmt(x,6)],['[A] (mol/L)',typeset(num(a))])+
        '<table><thead><tr><th>mol/L</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>'+
        '<tr><th>'+'初期'+'</th><td>0.20</td><td>0.50</td><td>0</td><td>0</td></tr>'+
        '<tr><th>'+'変化'+'</th><td>−x</td><td>−x</td><td>+x</td><td>+x</td></tr>'+
        '<tr><th>'+'平衡'+'</th>'+[a,b,x,x].map(v=>'<td>'+fmt(v,3)+'</td>').join('')+'</tr></tbody></table>';
    },
    prepare({target,strength,volume}){
      const r=10**(target-7.12),y=strength/(3*r+1),x=r*y;
      return result(['無水 NaH₂PO₄',(y*volume*.120).toPrecision(3)+' g'],['無水 Na₂HPO₄',(x*volume*.142).toPrecision(3)+' g'],[typeset(tex`x/y`),fmt(r)],[typeset(tex`\mu`),fmt(3*x+y)+' mol/L'])+
        equation(tex`\begin{aligned}x&\approx ${num(x)}\,\mathrm{mol/L}\\y&\approx ${num(y)}\,\mathrm{mol/L}\end{aligned}`);
    },
    solid({k,c}){
      const added=c/1000,s=M.solubility(k,added),s0=Math.sqrt(k);
      return plot({x1:5,y1:1000*s0,nx:5,ylabel:'s (mmol/L)',xlabel:'c (mmol/L)',at:[c,1000*s],
        lines:[[grid(0,1,180).map(t=>[5*t*t,1000*M.solubility(k,.005*t*t)]),green]]})+
        result(['s',fmt(s)+' mol/L'],['s (c = 0)',fmt(s0)+' mol/L'],[typeset(tex`s/s_0`),percent(s/s0)],[typeset(tex`[\mathrm B^-]`),fmt(s+added)+' mol/L']) +
        equation(tex`K_{\rm eq}=${num(s)}\times ${num(s+added)}\approx ${num(k)}`);
    },
    ionic({salt,c}){
      const z=salt+1,mu=c/2000*(z*z+z);
      return result([typeset(tex`\mu`),fmt(mu)+' mol/L']) +
        equation(tex`\begin{aligned}\mu&=\frac12\big(${z}^2+${z}\big)\times ${num(c,8)}\,\mathrm{mmol/L}\\&=${num(mu*1000,8)}\,\mathrm{mmol/L}\end{aligned}`);
    },
    titrate({vol,level,acid,compare}){
      const c=[.1,.01,.001][level],ph=v=>M.titration(v,c,acid);
      const axes={x1:40,y1:14,ny:7,xlabel:'NaOH (mL)',ylabel:'pH',guide:20,half:10};
      const note=hint(vol===20?'当量点。加えた OH⁻ と初めの酸は等モル。':
        vol>20?'当量点を過ぎ、NaOH が過剰。':
        vol===10?'半当量点。酸の半分を中和した。':
        '当量点より前。橙の線は当量体積を示す。');
      const guides=hint('10 mL は半当量点、20 mL は当量点。');
      if(compare){
        const a=M.titration(vol,c,0),b=M.titration(vol,c,1);
        return plot({...axes,lines:[[curve(c,0),green],[curve(c,1),purple,'5 3']],
          at:[vol,null],points:[[vol,a,green,5],[vol,b,purple,3.3]]})+
          '<div class="paired-ph">'+result(['CH₃COOH', 'pH '+a.toFixed(3)],['HCl','pH '+b.toFixed(3)])+'</div>'+guides+note;
      }
      const y=ph(vol);
      return plot({...axes,at:[vol,y],lines:[[curve(c,acid),green]]})+
        result(['pH',y.toFixed(3)],['pH (10 mL)',ph(10).toFixed(3)],['pH (20 mL)',ph(20).toFixed(3)])+guides+note;
    },
    ph({kind,c}){
      const ph=M.solute(kind,c);
      return result(['pH',ph.toFixed(4)],['pOH',(14-ph).toFixed(4)],['c',fmt(c)+' mol/L'],[typeset(tex`[\mathrm H^+]`),fmt(10**(-ph))+' mol/L'],[typeset(tex`[\mathrm{OH}^-]`),fmt(10**(ph-14))+' mol/L'])+
        equation([
          tex`\mathrm{HCl}\rightarrow\mathrm H^++\mathrm{Cl}^-`,
          tex`\mathrm{NaOH}\rightarrow\mathrm{Na}^++\mathrm{OH}^-`,
          tex`\mathrm{CH}_3\mathrm{COOH}\rightleftharpoons\mathrm{CH}_3\mathrm{COO}^-+\mathrm H^+`,
          tex`\mathrm{NH}_3+\mathrm H_2\mathrm O\rightleftharpoons\mathrm{NH}_4^++\mathrm{OH}^-`,
          tex`\mathrm{CH}_3\mathrm{COO}^-+\mathrm H_2\mathrm O\rightleftharpoons\mathrm{CH}_3\mathrm{COOH}+\mathrm{OH}^-`,
          tex`\mathrm{NH}_4^+\rightleftharpoons\mathrm{NH}_3+\mathrm H^+`
        ][kind]);
    },
    buffer({v}){
      const acetate=Math.max(0,5-v),ha=15-acetate;
      return result(['pH',M.buffer(v).toFixed(3)],['CH₃COO⁻',fmt(acetate)+' mmol'],['CH₃COOH',fmt(ha)+' mmol'],['過剰の HCl',fmt(Math.max(0,v-5))+' mmol'])+
        bars([['CH₃COO⁻',acetate/15,green],['CH₃COOH',ha/15,purple]])+
        hint('物質量と割合は中和直後の計算値。pH は再平衡後の値。');
    },
    phosphate({ph}){
      const a=M.phosphate(ph),names=['H₃PO₄','H₂PO₄⁻','HPO₄²⁻','PO₄³⁻'],colors=[green,purple,orange,red];
      const values=grid(0,14,200).map(x=>[x,M.phosphate(x)]);
      const lines=names.map((_,j)=>[values.map(([x,parts])=>[x,100*parts[j]]),colors[j],['','6 2','','3 2'][j]]);
      return plot({x1:14,y1:100,nx:7,xlabel:'pH',ylabel:'α (%)',lines,at:[ph,null]})+
        legend(names.map((n,i)=>[n+' '+percent(a[i]),colors[i]]))+
        equation(tex`\frac{[\mathrm{HPO}_4^{2-}]}{[\mathrm H_2\mathrm{PO}_4^-]}\approx ${num(a[2]/a[1])}`);
    }
  };
  function render(form){
    const out=form.querySelector('.answer'),values={};
    try{
      for(const el of form.elements){
        if(!el.name)continue;
        if(!el.checkValidity())fail('空欄、単位、数値の範囲を確認してください。');
        values[el.name]=el.type==='text'?el.value:Number(el.value);
        if(el.type==='range')el.parentElement.querySelector('output').value=el.value;
      }
      if(form.dataset.lab==='titrate'){
        values.compare=form.dataset.mode==='compare';
        form.elements.acid.parentElement.hidden=values.compare;
        form.querySelectorAll('.titration-mode button').forEach((b,i)=>
          b.setAttribute('aria-pressed',String(i===Number(values.compare))));
      }
      out.innerHTML=widgets[form.dataset.lab](values);
    }catch(e){
      if(!(e instanceof RangeError))throw e;
      out.replaceChildren();
      const warning=document.createElement('p');
      warning.className='error';warning.textContent=e.message;out.append(warning);
    }
  }
  for(const form of document.querySelectorAll('form[data-lab]')){
    form.addEventListener('input',()=>render(form));
    form.addEventListener('submit',e=>{e.preventDefault();render(form)});
    form.querySelectorAll('.titration-mode button').forEach((b,i)=>b.addEventListener('click',()=>{
      form.dataset.mode=i?'compare':'single';
      render(form);
    }));
    form.addEventListener('reset',()=>setTimeout(()=>{delete form.dataset.mode;render(form)},0));
    for(const b of form.querySelectorAll('button[data-vol]'))b.addEventListener('click',()=>{
      form.elements.namedItem('vol').value=b.dataset.vol;render(form);
    });
    render(form);
  }
})();
