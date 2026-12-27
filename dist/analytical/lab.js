'use strict';
(()=>{
  const M=AnalysisMath;
  const green='#286b5e', purple='#744497', orange='#dc8b30', red='#c33838', pale='#d7e5dd';
  const fmt=(x,n=4)=>Number(x.toPrecision(n)).toString().replace('e-','e−');
  const scientific=(x,n)=>fmt(x,n).replace(/e\+?([−\d]+)/,' × 10<sup>$1</sup>');
  const percent=x=>fmt(x*100,3)+'%';
  const P=x=>x<.0001?'&lt; 0.0001':x.toFixed(4);
  const result=(...pairs)=>'<div class="result">'+pairs.map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>';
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
  function plot({x0=0,x1,y0=0,y1,nx=4,ny=4,xlabel,ylabel,lines=[],points=[],at,guide}){
    const X=v=>56+293*(v-x0)/(x1-x0),Y=v=>184-153*(v-y0)/(y1-y0);
    let s=txt(56,17,ylabel,'start')+txt(350,222,xlabel,'end');
    for(const v of grid(y0,y1,ny))s+=line(56,Y(v),349,Y(v),pale)+txt(49,Y(v)+4,fmt(v,3),'end');
    for(const v of grid(x0,x1,nx))s+=line(X(v),31,X(v),184,pale)+txt(X(v),201,fmt(v,3));
    s+=line(56,31,56,184)+line(56,184,349,184);
    if(guide!=null)s+=line(X(guide),31,X(guide),184,orange,'4 3',1.8);
    for(const [points,color,dash] of lines){
      const xy=points.map(([x,y])=>X(x).toFixed(2)+','+Y(y).toFixed(2)).join(' ');
      s+=`<polyline fill="none" stroke="${color}" stroke-linejoin="round" stroke-width="2.5" stroke-dasharray="${dash||'none'}" points="${xy}"/>`;
    }
    for(const [x,y,col] of points)s+=dot(X(x),Y(y),col||green);
    if(at){
      const [x,y]=at;
      s+=line(X(x),31,X(x),184,purple,'3 3',1.6);
      if(y!=null)s+=line(56,Y(y),X(x),Y(y),purple,'3 3')+dot(X(x),Y(y),purple,5);
    }
    return svg(230,s);
  }
  function bars(items){
    return svg(items.length*33+6,items.map(([name,v,color],i)=>{
      const y=i*33+7;
      return txt(72,y+13,name,'end')+`<rect x="83" y="${y}" width="212" height="15" rx="4" fill="${pale}"/><rect x="83" y="${y}" width="${212*v}" height="15" rx="4" fill="${color}"/>`+txt(365,y+13,percent(v),'end');
    }).join(''));
  }
  function scale(value,x){
    const v=Math.round(value*100), low=Math.max(0,Math.min(4940,Math.floor(v/10)*10-30)), y=37+(v-low)*2;
    let s=txt(x,18,value.toFixed(2)+' mL');
    s+=`<path d="M${x-30} ${y-12} Q${x} ${y+12} ${x+30} ${y-12} V174 H${x-30}Z" fill="#ad8bd5" opacity=".32"/>`;
    s+=`<path d="M${x-30} ${y-12} Q${x} ${y+12} ${x+30} ${y-12}" stroke="${purple}" stroke-width="2" fill="none"/>`;
    for(let i=0;i<=6;i++){
      const v=low+10*i,ty=37+20*i;
      s+=line(x-30,ty,x-(v%50===0?7:15),ty)+txt(x-37,ty+4,(v/100).toFixed(1),'end');
    }
    return s+line(x-30,25,x-30,174)+line(x+30,25,x+30,174)+line(x-24,y,x+51,y,red,'4 2')+dot(x,y,red,3);
  }
  const widgets={
    burette({start,end}){
      if(end<start)fail('終わりの目盛りを初めの目盛り以上にしてください。');
      return svg(182,scale(start,99)+scale(end,282)+line(162,101,192,101)+line(192,101,185,94)+line(192,101,185,108))+
        result(['滴下量',(end-start).toFixed(2)+' mL'],['ΔV',end.toFixed(2)+' − '+start.toFixed(2)]);
    },
    density({w,rho,M}){
      const mass=1000*rho, solute=mass*w/100;
      return result(['c',fmt(solute/M)+' mol/L'],['溶液 1 L の質量',fmt(mass,6)+' g'],['溶質の質量',fmt(solute,6)+' g'])+
      hint(fmt(mass,6)+' × '+fmt(w/100,6)+' ÷ '+M+' ≈ '+fmt(solute/M)+' mol/L');
    },
    dilute({c,a,b}){
      if(a>b)fail('希釈後の体積は原液の体積以上にしてください。');
      return result(['c₂',fmt(c*a/b)+' mol/L'],['n',fmt(c*a)+' mmol'],['V₂ / V₁',fmt(b/a)])+hint(c+' × '+a+' ÷ '+b+' ≈ '+fmt(c*a/b)+' mol/L');
    },
    trace({v,rho}){
      return result(['μg/L',fmt(v*rho)],['mg/L',fmt(v*rho/1000)],['ppm',fmt(v/1000)],['ppt',fmt(v*1000)]);
    },
    sample({a,end}){
      const {m,n,sorted,sd,variance,median}=M.stats(many(a));
      const se=sd/Math.sqrt(n),crit=M.critical(n-1),width=crit*se;
      const min=sorted[0],max=sorted[n-1];
      let chart='';
      if(max>min){
        const left=Math.min(min,m-width),right=Math.max(max,m+width);
        const X=x=>37+298*(x-left)/(right-left);
        const counts=new Map();
        for(const v of sorted)counts.set(v,(counts.get(v)||0)+1);
        const pts=Array.from(counts,([v,n])=>n>5
          ?dot(X(v),37,green,3.5)+txt(X(v),25,'×'+n)
          :Array.from({length:n},(_,i)=>dot(X(v),37-7*i,green,3.5)).join('')).join('');
        chart=svg(108,pts+line(37,46,335,46)+line(X(m-width),72,X(m+width),72,purple,'',3)+line(X(m-width),66,X(m-width),78,purple)+line(X(m+width),66,X(m+width),78,purple)+dot(X(m),72,purple,5)+txt(37,99,fmt(left))+txt(335,99,fmt(right)))+
          legend([['測定値',green],['平均と95%信頼区間',purple]]);
      }
      let out=chart+result(['x̄',fmt(m,6)],['n',n],['中央値',fmt(median,6)],['s²',fmt(variance)],['s',fmt(sd)],['RSD',m?percent(sd/Math.abs(m)):'—'],['s/√n',fmt(se)],['t*',fmt(crit)],['95% CI',fmt(m-width,6)+' – '+fmt(m+width,6)]);
      if(max===min)return out+hint('全測定値が同じため、Q は定義できない。');
      if(n<3||n>10)return out+hint('Q検定は3～10個の値で表示します。');
      const gap=end===0?max-sorted[n-2]:sorted[1]-min,q=gap/(max-min);
      const qc=[.970,.829,.710,.625,.568,.526,.493,.466][n-3];
      return out+hint('Q = '+fmt(gap)+' / '+fmt(max-min)+' ≈ '+q.toFixed(4)+'　 Q₀.₀₅ = '+qc.toFixed(3))+
        hint(q>qc?'Q が臨界値を超える。棄却を検討できる。':'棄却する十分な根拠がない。');
    },
    compare({a,b,kind}){
      const x=many(a),y=many(b);
      if(kind===2&&x.length!==y.length)fail('対応のある二群は同じ個数にしてください。');
      const r=M.compare(x,y,kind);
      if(!r)fail('分散がゼロです。値またはペアの差を確認してください。');
      const A=M.stats(x),B=M.stats(y);
      let out=result(['x̄<sub>A</sub>',fmt(A.m,6)],['x̄<sub>B</sub>',fmt(B.m,6)],[kind===2?'d̄':'x̄<sub>B</sub> − x̄<sub>A</sub>',fmt(kind===2?r.d:B.m-A.m)],
        ['s<sub>A</sub>²',fmt(A.variance)],['s<sub>B</sub>²',fmt(B.variance)],
        ...(kind===2?[['s<sub>d</sub>',fmt(r.sd)]]:kind===0?[['S<sub>p</sub>',fmt(r.sp)]]:[]));
      if(kind===2)out+=hint('dᵢ = '+y.map((v,i)=>fmt(v-x[i],6)).join(', '));
      if(kind!==2)out+=hint('F = '+fmt(r.f)+'　 df = ('+(B.n-1)+', '+(A.n-1)+')　 p '+(r.pF<.0001?'':'= ')+P(r.pF))+
        hint(r.pF<.05?'分散に有意差あり。':'分散に有意差は認められない。');
      return out+hint('t = '+fmt(r.t)+'　 df = '+fmt(r.df,5)+'　 p '+(r.p<.0001?'':'= ')+P(r.p))+
        hint(r.p<.05?'平均値に有意差あり。':'平均値に有意差は認められない。');
    },
    propagate({op,a,b,u,v}){
      if(op===3&&!b)fail('0 では割れません。');
      const z=[a+b,a-b,a*b,a/b][op];
      const err=op<2?Math.hypot(u,v):op===2?Math.hypot(b*u,a*v):Math.hypot(u/b,a*v/b/b);
      if(!Number.isFinite(z+err))fail('値の範囲を確認してください。');
      return result(['z',fmt(z,6)],['u(z)',fmt(err)])+hint(op===3?'u(z) ≈ √[(u(a)/b)² + (a u(b)/b²)²]':op<2?'u(z) = √('+u+'² + '+v+'²)':'u(z) ≈ √[('+b+' × '+u+')² + ('+a+' × '+v+')²]');
    },
    calibrate({x,y,signal,noise}){
      const xs=many(x),ys=many(y);
      if(xs.length!==ys.length||xs.length<3||Math.min(...xs)<0)
        fail('濃度と信号は3組以上、濃度は0以上にしてください。');
      const fit=M.regression(xs,ys);
      if(!fit)fail('直線を使って逆算できません。標準液の値を確認してください。');
      const {slope:m,intercept:b,r2}=fit;
      const c=(signal-b)/m,lo=Math.min(...xs),hi=Math.max(...xs),inside=c>=lo&&c<=hi;
      const s0=lo*m+b,s1=hi*m+b;
      const low=Math.min(...ys,s0,s1),high=Math.max(...ys,s0,s1),pad=.08*(high-low);
      const chart=plot({x0:lo,x1:hi,y0:low-pad,y1:high+pad,ny:3,xlabel:'x (mg/L)',ylabel:'y',
        lines:[[[[lo,s0],[hi,s1]],green]],points:xs.map((v,i)=>[v,ys[i],green]),at:inside?[c,signal]:null});
      const lod=3*noise/Math.abs(m),loq=10*noise/Math.abs(m);
      return chart+result(['試料濃度',!inside?'—':c<lod?'&lt; LOD':c<loq?'&lt; LOQ':fmt(c)+' mg/L'],['m',fmt(m)],['b',fmt(b)],['R²',fmt(r2,5)],['LOD',fmt(lod)+' mg/L'],['LOQ',fmt(loq)+' mg/L'])+
        hint('x = ('+signal+' − ('+fmt(b)+')) / '+fmt(m)+' ≈ '+fmt(c)+' mg/L')+
        (!inside?hint('検量範囲外。外挿値を定量結果として使わず、希釈や標準液の範囲を見直す。'):
        c<lod?hint('推定検出限界未満。'):
        c<loq?hint('検出範囲内だが、推定定量限界未満。'):'');
    },
    spike({cs,vs,vx,s0,s1}){
      if(s1<=s0)fail('このモデルでは添加後の信号が添加前より大きい必要があります。');
      return result(['cₓ',fmt(cs*vs/vx*s0/(s1-s0))+' mg/L'],['S₁ − S₀',fmt(s1-s0)])+hint(cs+' × ('+vs+' / '+vx+') × '+s0+' / '+fmt(s1-s0));
    },
    ice({k}){
      const {a,b,x}=M.ice(k);
      return result(['K',scientific(k,4)],['x (mol/L)',fmt(x,6)],['[A] (mol/L)',scientific(a,4)])+
        '<table><thead><tr><th>mol/L</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>'+
        '<tr><th>'+'初期'+'</th><td>0.20</td><td>0.50</td><td>0</td><td>0</td></tr>'+
        '<tr><th>'+'変化'+'</th><td>−x</td><td>−x</td><td>+x</td><td>+x</td></tr>'+
        '<tr><th>'+'平衡'+'</th>'+[a,b,x,x].map(v=>'<td>'+fmt(v,3)+'</td>').join('')+'</tr></tbody></table>';
    },
    prepare({target,strength,volume}){
      const r=10**(target-7.12),y=strength/(3*r+1),x=r*y;
      return result(['無水 NaH₂PO₄',(y*volume*.120).toPrecision(3)+' g'],['無水 Na₂HPO₄',(x*volume*.142).toPrecision(3)+' g'],['x / y',fmt(r)],['μ',fmt(3*x+y)+' mol/L'])+
        hint('x ≈ '+fmt(x)+' mol/L, y ≈ '+fmt(y)+' mol/L');
    },
    solid({k,c}){
      const added=c/1000,s=M.solubility(k,added),s0=Math.sqrt(k);
      return plot({x1:5,y1:1000*s0,nx:5,ylabel:'s (mmol/L)',xlabel:'c (mmol/L)',at:[c,1000*s],
        lines:[[grid(0,1,180).map(t=>[5*t*t,1000*M.solubility(k,.005*t*t)]),green]]})+
        result(['s',fmt(s)+' mol/L'],['s (c = 0)',fmt(s0)+' mol/L'],['s / s₀',percent(s/s0)],['[B⁻]',fmt(s+added)+' mol/L'])+hint('K<sub>eq</sub> = '+fmt(s)+' × '+fmt(s+added)+' ≈ '+fmt(k));
    },
    ionic({salt,c}){
      const z=salt+1,mu=c/2000*(z*z+z);
      const f=10**(-.509*z*z*Math.sqrt(mu));
      const ion=['Na⁺','Ca²⁺','La³⁺'][salt];
      return result(['μ',fmt(mu)+' mol/L'],['f ('+ion+')',fmt(f)],['a ('+ion+')',fmt(f*c/1000)])+hint('μ = ½ × ('+z+'² + '+z+') × '+c+' mmol/L');
    },
    titrate({vol,level,acid}){
      const c=[.1,.01,.001][level],ph=v=>M.titration(v,c,acid),y=ph(vol);
      const volumes=[...grid(0,19,76),...grid(19.01,19.99,98),19.999,19.9999,20,20.0001,20.001,...grid(20.01,20.99,98),...grid(21,40,76)];
      return plot({x1:40,y1:14,ny:7,xlabel:'NaOH (mL)',ylabel:'pH',guide:20,at:[vol,y],lines:[[volumes.map(v=>[v,ph(v)]),green]]})+
        result(['pH',y.toFixed(3)],['pH (10 mL)',ph(10).toFixed(3)],['pH (20 mL)',ph(20).toFixed(3)])+
        hint(vol===20?'当量点。加えた OH⁻ と初めの酸は等モル。':
        vol>20?'当量点を過ぎ、NaOH が過剰。':
        vol===10?'半当量点。酸の半分を中和した。':
        '当量点より前。橙の線は当量体積を示す。');
    },
    ph({kind,c}){
      const ph=M.solute(kind,c);
      return result(['pH',ph.toFixed(4)],['pOH',(14-ph).toFixed(4)],['c',fmt(c)+' mol/L'],['[H⁺]',fmt(10**(-ph))+' mol/L'],['[OH⁻]',fmt(10**(ph-14))+' mol/L'])+
        hint(['HCl → H⁺ + Cl⁻','NaOH → Na⁺ + OH⁻','CH₃COOH ⇌ CH₃COO⁻ + H⁺','NH₃ + H₂O ⇌ NH₄⁺ + OH⁻','CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻','NH₄⁺ ⇌ NH₃ + H⁺'][kind]);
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
        hint('[HPO₄²⁻] / [H₂PO₄⁻] ≈ '+fmt(a[2]/a[1]));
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
    form.addEventListener('reset',()=>setTimeout(()=>render(form),0));
    for(const b of form.querySelectorAll('button[data-vol]'))b.addEventListener('click',()=>{
      form.elements.namedItem('vol').value=b.dataset.vol;render(form);
    });
    render(form);
  }
})();
