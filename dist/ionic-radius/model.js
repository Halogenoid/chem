'use strict';
const $=id=>document.getElementById(id), canvas=$('model'), ctx=canvas.getContext('2d');
const scale=(v,s)=>v.map(x=>x*s);
const unit=v=>scale(v,1/Math.hypot(...v));
const distance=(v,w)=>Math.hypot(...v.map((x,i)=>x-w[i]));
const cube=[], close=[];
for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])cube.push(unit([x,y,z]));
for(let axis=0;axis<3;axis++)for(const a of [-1,1])for(const b of [-1,1]){
 const p=[a,b];p.splice(axis,0,0);close.push(unit(p));
}
const shapes=[
 {name:'直線',min:0,p:[[1,0,0],[-1,0,0]],text:'陽イオンの両側に陰イオンが1個ずつ接する。'},
 {name:'正三角形',min:2/Math.sqrt(3)-1,p:[[1,0,0],[-.5,Math.sqrt(3)/2,0],[-.5,-Math.sqrt(3)/2,0]],text:'3個の陰イオンが同じ平面内で陽イオンを囲む。'},
 {name:'正四面体',min:Math.sqrt(1.5)-1,p:cube.filter(v=>v[0]*v[1]*v[2]>0),text:'4個の陰イオンは正四面体の頂点にある。'},
 {name:'正八面体',min:Math.SQRT2-1,p:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],text:'同じ面に4個、その上下に1個ずつ、合計6個が接する。'},
 {name:'立方体',min:Math.sqrt(3)-1,p:cube,text:'8個の陰イオンは立方体の頂点にある。'},
 {name:'最密充填の例',min:1,p:close,text:'中心の球に12個の同じ大きさの球が接する。'}
];
for(let i=1;i<shapes.length;i++){
 const pool=shapes[i].p.slice(),ordered=[];
 for(const p of shapes[i-1].p){
  let best=0;for(let j=1;j<pool.length;j++)if(distance(p,pool[j])<distance(p,pool[best]))best=j;
  ordered.push(pool.splice(best,1)[0]);
 }
 shapes[i].p=ordered.concat(pool);
}
const startRatio = Number($('ratio').min) / 10000;
// Each frame is orthonormal. Its third coordinate is the signed distance
// from the cut. Only centres in the plane contribute full circles.
const sections = {
  2: {
    name: '中心を通る断面',
    frame: ([x,y,z]) => [x,y,z],
    caption: '左右の陰イオンの中心間距離は 2(R + r)。陽イオンの半径 r が 0 に近づくと、この距離は 2R に近づく。'
  },
  3: {
    name: '正三角形の断面',
    frame: ([x,y,z]) => [y,-x,z],
    caption: '3個の陰イオンの中心を結ぶと正三角形になる。底辺の中点を M とすると、陽イオンの中心 O は中線 AM を 2：1 に分ける。'
  },
  4: {
    name: '正四面体の断面',
    frame: diagonalPlane,
    caption: '正四面体の一辺 AB と、向かいの辺の中点 M を通る断面。陰イオンの中心は A、B の2個が面上にあり、残る2個は面の手前と奥にある。臨界半径比では、この2個が M で接する。'
  },
  6: {
    name: '正方形の断面',
    frame: ([x,y,z]) => [(x+y)/Math.SQRT2, (y-x)/Math.SQRT2, z],
    caption: '正八面体の中央を切ると、面上の4個の陰イオンの中心が正方形を作る。残る2個は面の上下にある。対角線の半分が R + r。'
  },
  8: {
    name: '体対角線を含む断面',
    frame: diagonalPlane,
    caption: '立方体の向かい合う2本の辺を通る断面。面上の4頂点が作る長方形の長辺は面対角線、短辺は立方体の一辺。長方形の対角線が体対角線で、長さは 2(R + r)。'
  },
  12: {
    name: '最密層の断面',
    frame: ([x,y,z]) => [(x-y)/Math.SQRT2, (x+y-2*z)/Math.sqrt(6), (x+y+z)/Math.sqrt(3)],
    caption: '中心を通る最密層では、同じ大きさの球6個が正六角形を作る。この面の上と下に3個ずつあるので、配位数は 6 + 3 + 3 = 12。'
  }
};
function diagonalPlane([x,y,z]) {
  return [(x+y)/Math.SQRT2, z, (x-y)/Math.SQRT2];
}
const yaw = .55, tilt = .48;
const orientation = createScreenRotation();
const sectionOrientation = createScreenRotation();
let ratio=startRatio,guide='',playing=false,last=0,hold=0,frame=0;
function state(){
 let i=0;while(i+1<shapes.length&&ratio>=shapes[i+1].min)i++;
 const a=shapes[i],b=shapes[i+1],f=b?(ratio-a.min)/(b.min-a.min):0;
 const t=guide ? 0 : Math.max(0,Math.min(1,(f-.72)/.28)),u=t*t*(3-2*t);
 const points=(u?b:a).p.map((v,j)=>{
  const fresh=j>=a.p.length;
  const dir=u&&!fresh?unit(v.map((x,k)=>a.p[j][k]*(1-u)+x*u)):v;
  return {p:scale(dir,1+ratio+(fresh?(1-u)*1.25:0)),id:j,fresh,alpha:fresh?Math.min(1,u*4):1};
 });
 return {a,b,points,moving:u>0};
}
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);
 const section = guide === 'section';
 const s = Math.min(w,h) * (section ? .46 / (2 + ratio) : .158);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 const {a,points,moving}=state();
 const count = a.p.length;
 function project(o){
  const [x,y,z]=o.p,X=x*Math.cos(yaw)-y*Math.sin(yaw),Y=x*Math.sin(yaw)+y*Math.cos(yaw);
  const q=section ? sectionOrientation.apply(x,y,z)
    : orientation.apply(X,-Y*Math.sin(tilt)-z*Math.cos(tilt),Y*Math.cos(tilt)-z*Math.sin(tilt));
  return {...o,x:w/2+s*q.x,y:h/2+s*q.y,depth:q.depth};
 }
 function line(p,q,color='#47796688',dash=[],width=1.4){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=1;
 }
 const visible = section
   ? points.map(o => ({...o, p: sections[count].frame(o.p)}))
       .filter(o => Math.abs(o.p[2]) < 1e-6).map(project)
   : points.map(project);
 const center=project({p:[0,0,0],center:true,alpha:1});
 if(guide==='cube'){
  const corners=cube.map(v=>project({p:scale(v,1+ratio)}));
  corners.forEach((p,i)=>corners.slice(i+1).forEach(q=>{if(Math.abs(distance(p.p,q.p)-(1+ratio)*2/Math.sqrt(3))<1e-6)line(p,q,'#7956a6',[4,3])}));
 }
 if (!section && !moving && count>2) {
  const edge=Math.min(...a.p.flatMap((p,i)=>a.p.slice(i+1).map(q=>distance(p,q))));
  visible.forEach((p,i)=>visible.slice(i+1).forEach(q=>{if(Math.abs(distance(a.p[p.id],a.p[q.id])-edge)<1e-6)line(p,q)}));
 }
 if (!section) visible.forEach(p=>{if(!p.fresh)line(p,center,'#54776588',[3,4])});
 for(const p of [...visible,center].sort((a,b)=>a.depth-b.depth)){
  const rad=s*(p.center?ratio:1),ghost=$('ghost').checked&&!p.center;
  const colors=p.center?['#ffe5a6','#eca047','#bc7029']:p.fresh?['#e9deff','#bba3dd','#8465ac']:['#d9f1dd','#86c5af','#438e7b'];
  const grad=ctx.createRadialGradient(p.x-rad*.27,p.y-rad*.32,0,p.x,p.y,rad);
  colors.forEach((c,i)=>grad.addColorStop(i/2,c+(ghost?['48','48','80'][i]:'')));
  ctx.save();ctx.globalAlpha=p.alpha;ctx.fillStyle=grad;ctx.beginPath();ctx.arc(p.x,p.y,rad,0,Math.PI*2);ctx.fill();ctx.strokeStyle=p.center?'#b26c24':p.fresh?'#8264a9':'#418875aa';ctx.stroke();
  if(!section && rad>6){ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=p.center?'#793c13':'#275f50';ctx.fillText(p.center?'+':'−',p.x,p.y)}
  ctx.restore();
 }
 if (section && count>2) {
   const ring = visible.slice().sort((a,b) => Math.atan2(a.p[1],a.p[0]) - Math.atan2(b.p[1],b.p[0]));
   if (count === 4) ring.push(project({p:[0,-(1+ratio)/Math.sqrt(3),0]}));
   ring.forEach((p,i) => line(p,ring[(i+1)%ring.length],'#2f6a5dc9',[],1.6));
   visible.forEach(p=>line(p,center,'#315c4b77',[3,4]));
 }
 if (guide === 'diag' || (section && (count === 6 || count === 8))) {
   const p = visible[0];
   const q = visible.find(o => distance(o.p, scale(p.p,-1)) < 1e-6);
   if (q) line(p, q, '#ad5627', [5,3], 2);
 }
 if (section) {
   const mark = point => {
     ctx.fillStyle = '#86451d';
     ctx.beginPath();
     ctx.arc(point.x,point.y,2.6,0,Math.PI*2);
     ctx.fill();
   };
   const label = (point, text, xOffset, yOffset) => {
     ctx.font = 'bold 14px system-ui';
     ctx.fillStyle = '#633813';
     ctx.strokeStyle = '#fbfffa';
     ctx.textAlign = 'center';
     ctx.textBaseline = 'middle';
     ctx.lineWidth = 3;
     ctx.strokeText(text, point.x+xOffset, point.y+yOffset);
     ctx.fillText(text, point.x+xOffset, point.y+yOffset);
     ctx.lineWidth = 1;
   };
   if (count === 2) {
     line(visible[0], visible[1], '#a85625', [5,3], 1.6);
     if (s*ratio <= 6) { mark(center); label(center,'O',0,-14); }
   } else if (count === 3) {
     const top = visible.find(o => o.p[1] < 0);
     const mid = project({p:[0,(1+ratio)/2,0]});
     line(top, mid, '#a85625', [5,3], 2);
     label(top, 'A', 12, -12);
     for (const p of visible) if (p !== top) label(p, p.p[0] < 0 ? 'B' : 'C', 0, 15);
     label(center, 'O', 15, -9);
     mark(mid);
     label(mid, 'M', 0, 14);
   } else if (count === 4) {
     const mid = project({p:[0,-(1+ratio)/Math.sqrt(3),0]});
     line(mid, center, '#a85625', [5,3], 2);
     mark(mid);
     label(mid, 'M', 0, -12);
     for (const p of visible) label(p, p.p[0] < 0 ? 'A' : 'B', 0, 15);
   }
   for (const p of visible) label(p,'−',0,0);
   if (s*ratio > 6) label(center,'+',0,0);
 }
}
const derivations = [...document.querySelectorAll('[data-coordination]')];
let activeCount;
function update(){
 const {a,b,moving}=state(),n=a.p.length;
 const section = guide === 'section';
 $('value').textContent=ratio.toFixed(4);
 $('ratio').setAttribute('aria-valuetext',ratio.toFixed(4));
 $('ratio').value=Math.round(ratio*10000);
 $('name').textContent=moving?n+'配位 → '+b.p.length+'配位':n+'配位｜'+a.name;
 const guides = {
   section: sections[n].caption,
   cube: '紫の破線は補助立方体の辺。陰イオンの中心を結ぶ正四面体の辺は立方体の面対角線になる。',
   diag: '破線は中心を通り、反対側の頂点まで伸びる体対角線。'
 };
 $('caption').textContent=guides[guide]||(moving?'紫色の陰イオンが'+(b.p.length-n)+'個近づき、配置が変わる。':a.text);
 $('approaching').hidden = !moving;
 $('view').hidden = !guide;
 $('view').textContent = section ? sections[n].name : guide === 'cube' ? '補助立方体' : guide === 'diag' ? '体対角線' : '';
 canvas.setAttribute('aria-label', $('name').textContent + '｜' + ($('view').textContent || '立体模型'));
 $('cut').textContent=section?'立体に戻す':n+'配位の断面を見る';
 $('play').textContent=playing?'一時停止':ratio>=1?'もう一度再生':'再生';
 if (activeCount !== n) {
   activeCount = n;
   sectionOrientation.reset();
   for (const panel of derivations) {
     const active = Number(panel.dataset.coordination) === n;
     panel.open = active;
     panel.classList.toggle('active',active);
   }
   [...$('choices').children].forEach((el,i)=>el.setAttribute('aria-pressed',a===shapes[i]));
 }
 draw();
}
function stop(){playing=false;cancelAnimationFrame(frame);last=0;hold=0}
function select(i, mode = guide === 'section' ? 'section' : '', selectedRatio = shapes[i].min || .1){
 stop();
 guide = mode;
 // A representative 2-coordinate example keeps the central ion visible.
 // Only the animation and reset start at the zero-radius limit.
 ratio = selectedRatio;
 sectionOrientation.reset();
 activeCount = undefined;
 update();
}
shapes.forEach((v,i)=>{
 const b=document.createElement('button');b.textContent=v.p.length+'配位';b.onclick=()=>select(i);$('choices').append(b);
 const row=$('ranges').insertRow(),range=i===5?'1（等大球）':(i===0?'0 より大':v.min.toFixed(4))+' ～ '+shapes[i+1].min.toFixed(4)+' 未満';
 for(const text of [range,v.p.length,v.name])row.insertCell().textContent=text;
});
for (const button of document.querySelectorAll('[data-section], [data-guide]')) {
 button.onclick = () => {
   const section = button.hasAttribute('data-section');
   const index = section
     ? shapes.findIndex(shape => shape.p.length === Number(button.dataset.section))
     : Number(button.dataset.guide);
   orientation.reset();
   select(index, section ? 'section' : ({2:'cube',4:'diag'}[index] || ''));
   canvas.scrollIntoView({block:'center', behavior: 'smooth'});
 };
}
function tick(now){
 if(!playing)return;
 const dt=last?Math.min(70,now-last):0;last=now;
 if(hold>0)hold-=dt;else{
  const next=ratio+dt*.000043,hit=shapes.find(q=>q.min>ratio&&q.min<=next);
  if(hit){ratio=hit.min;hold=950}else ratio=Math.min(1,next);
 }
 if(ratio>=1)stop();update();if(playing)frame=requestAnimationFrame(tick);
}
$('play').onclick=()=>{
 if (playing) stop();
 else {
   guide = '';
   if (ratio >= 1) ratio = startRatio;
   playing = true;
   frame = requestAnimationFrame(tick);
 }
 update();
};
$('reset').onclick = () => {
 orientation.reset();
 select(0, '', startRatio);
};
$('cut').onclick = () => {
 stop();
 guide = guide === 'section' ? '' : 'section';
 sectionOrientation.reset();
 update();
};
const currentRotation = () => guide === 'section' ? sectionOrientation : orientation;
$('reset-camera').onclick = () => {
 currentRotation().reset();
 draw();
};
$('ratio').oninput = event => {
 stop();
 if (guide !== 'section') guide = '';
 const value = Number(event.target.value);
 // The exact limiting ratios lie between the slider's discrete ticks.
 const boundary = shapes.find(shape => Math.round(shape.min * 10000) === value);
 ratio = boundary ? boundary.min : value / 10000;
 update();
};
$('ghost').onchange = draw;
attachModelRotation(canvas, (horizontal, vertical, roll) => {
 currentRotation().turn(horizontal, vertical, roll);
 draw();
});
window.addEventListener('resize',draw);
update();
