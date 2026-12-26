'use strict';
const kind=document.currentScript.dataset.reaction;
const $=id=>document.getElementById(id),canvas=$('model'),ctx=canvas.getContext('2d');
const lessons={
 sn1:{example:'2-ブロモ-3-メチルブタン ＋ 2 H₂O → 2-メチル-2-ブタノール ＋ H₃O⁺ ＋ Br⁻',note:'この例で転位が起こりやすいのは、二級より安定な三級カルボカチオンができるためである。隣接するアルキル基の σ 結合から空の p 軌道へ電子密度が広がり、正電荷が分散する（超共役）。水は転位後の平面状の炭素を攻撃する。',steps:[
 [0,'出発物質','Br の付いた炭素と、その隣の H を持つ炭素に注目する。'],
 [0.14,'C–Br 結合の開裂','C–Br 結合の電子対が Br に移り、Br⁻ が離れていく。'],
 [.26,'二級カルボカチオン','Br⁻ が脱離し、もと Br があった炭素が平面状の二級カルボカチオンになる。'],
 [.46,'1,2-ヒドリド転位','紫色の H が C–H 結合の電子対とともに隣の炭素へ移る。すると正電荷の位置が変わり、より安定な三級カルボカチオンが生じる。'],
 [.62,'三級カルボカチオン','H を送り出した炭素は3個の炭素と結合している。ここに、より安定な三級カルボカチオンが生じる。'],
 [.75,'転位後の炭素を水が攻撃','水の酸素の孤立電子対が三級カルボカチオンに向かい、新しい C–O 結合ができる。'],
 [.89,'プロトンを受け取る水','付加によって生じた R–OH₂⁺ に別の水分子が近づく。移動する H を青色で示す。'],
 [.94,'水へのプロトン移動','別の水の酸素が青い H を受け取る。もとの O–H 結合の電子対はアルコール側の酸素に残る。'],
 [1,'アルコールと H₃O⁺ の生成','青い H は受け手の水に結合したまま、H₃O⁺ としてアルコールから離れる。紫色の H は転位後も炭素に結合している。']]},
 sn2:{example:'2-ブロモブタン ＋ I⁻ → 2-ヨードブタン ＋ Br⁻（アセトン中）',note:'I、反応中心の C、Br は一直線上に並ぶ。CH₃、CH₂CH₃、H の位置を追うと、背面攻撃に伴う立体反転が分かる。',steps:[
 [0,'背面からの接近','I⁻ が C–Br 結合の反対側から近づく。'],
 [.5,'遷移状態','C–I 結合の形成と C–Br 結合の切断が同時に進む。残りの3基はほぼ同一平面に並ぶ。この状態は単離できる中間体ではない。'],
 [1,'立体反転','Br⁻ が離れ、I が結合する。反応中心の四面体の向きが反転している。']]},
 e1:{example:'2-ブロモ-2-メチルプロパン ＋ H₂O → 2-メチルプロペン ＋ H₃O⁺ ＋ Br⁻（水中・加熱、脱離経路）',note:'Br⁻ の脱離が先に起こる。次に隣の β 炭素から H が取れ、C–H 結合の電子対が π 結合を作る。単結合の段階では回転できる。',steps:[
 [0,'出発物質','Br を持つ炭素が α 炭素。その隣のメチル基の一つを、β 炭素と3個の H に分けて表示する。'],
 [0.18,'C–Br 結合の開裂','C–Br 結合の電子対が Br に移り、Br⁻ が離れていく。'],
 [.34,'カルボカチオンの生成','Br⁻ が脱離する。α 炭素が平面状になり、三級カルボカチオンが生じる。'],
 [.62,'β 水素の引き抜き','水が β 水素を受け取る。同時に C–H 結合の電子対が α–β 炭素間の π 結合を作り始める。'],
 [1,'アルケンの生成','二重結合とその両端に直接結合した原子は同一平面に並ぶ。副生成物は H₃O⁺ と Br⁻。']]},
 e2:{example:'2-ブロモブタン ＋ エトキシド → (E)-2-ブテンを与える経路',note:'α–β 炭素間の結合を軸に見ると、切れる C–Br 結合と C–H 結合の二面角は 180°。ここでは二つの CH₃ が二重結合の反対側に残る配座を示す。',steps:[
 [0,'アンチペリプラナー配座','Br–Cα–Cβ–H の4原子が同じ平面にあり、Br と引き抜かれる H は反対向きにある。'],
 [.5,'一段階の協奏反応','エトキシドが β 水素を受け取るのと同時に、C–Br 結合が切れ、C=C の π 結合ができる。'],
 [1,'(E)-2-ブテンの生成','二重結合の両端が平面化する。二つの CH₃ は反対側に位置し、エタノールと Br⁻ が生じる。']]}
};
let t=0,playing=false,frame=0,last=0,yaw=.70,pitch=.23,axisView=false;
const lesson=()=>lessons[kind];
// Step buttons stop at representative frames. Captions start when motion begins.
const phaseStarts={
 sn1:[0,.03,.26,.35,.57,.65,.86,.91,.97],
 sn2:[0,.42,.88],
 e1:[0,.04,.34,.50,.83],
 e2:[0,.12,.88]
}[kind];
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,f)=>a+(b-a)*f;
const blend=(p,q,f)=>p.map((v,i)=>mix(v,q[i],f));
const colors={c:'#267563',h:'#657b78',br:'#975228',o:'#a9434a',i:'#74539a',track:'#7853a3',proton:'#245eac'};
function geometry(t){
 const ramp=(a,b)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)};
 const nodes={},bonds=[];
 function atom(id,label,p,element='c',opacity=1){nodes[id]={id,label,p,color:colors[element],opacity};return id}
 function bond(a,b,order=1,double=false){if(order>.008)bonds.push({a,b,order,double})}
 const k=kind;
 if(k==='sn2'){
  const loss=ramp(.12,.88), flat=1-2*loss;
  atom('a','C',[0,0,0]);
  ['CH₃','CH₂CH₃','H'].forEach((label,i)=>{
   const angle=(i*120+28)*Math.PI/180;
   atom('l'+i,label,[1.58*Math.cos(angle),1.58*Math.sin(angle),-.56*flat],i===2?'h':'c');bond('a','l'+i);
  });
  atom('br',loss>.96?'Br⁻':'Br',[0,1.35*ramp(.87,1),1.66+2.45*loss],'br');bond('a','br',1-loss);
  atom('nu',loss>.96?'I':'I⁻',[0,0,-3.45+1.8*loss],'i');bond('a','nu',loss);
 }else{
  const shift=k==='sn1',e1=k==='e1';
  const loss=shift?ramp(.03,.26):e1?ramp(.04,.34):ramp(.12,.88);
  const move=shift?ramp(.35,.57):e1?ramp(.50,.83):loss;
  const water=shift?ramp(.65,.86):0;
  atom('a',loss>.97&&(shift?move<.03:e1&&move<.03)?'C⁺':'C',[-.77,0,0]);
  atom('b',shift&&move>.97&&water<.03?'C⁺':'C',[.77,0,0]);bond('a','b');
  if(!shift)bond('a','b',move,true);
  // For each carbon the two retained ligands open from tetrahedral to trigonal angles.
  function pair(id,side,labels,offset){
   labels.forEach((label,i)=>{const y=i===0?1:-1;
    atom(id+i,label,[side*(.77+mix(.76,.52,Math.abs(offset))),y*1.27,-.71*offset],label==='H'?'h':'c');bond(id,id+i);
   });
  }
  pair('a',-1,['CH₃',e1?'CH₃':'H'],1-loss+(shift?move:0));
  pair('b',1,shift?['CH₃','CH₃']:e1?['H','H']:['H','CH₃'],shift?1-move+water:-(1-move));
  atom('br',loss>.96?'Br⁻':'Br',[-1.29-1.1*loss,2.20*ramp(shift?.23:e1?.30:.83,shift?.34:e1?.45:1),1.52+1.85*loss],'br');bond('a','br',1-loss);
  if(shift){
   const hp=blend([1.29,0,1.52],[-1.29,0,1.52],move);hp[2]+=.24*Math.sin(Math.PI*move);
   atom('h','H',hp,'track');bond('b','h',1-move);bond('a','h',move);
   if(t>=.58){
    const donor=[1.29+.5*(1-water),0,1.52+1.65*(1-water)];
    const transfer=ramp(.91,.97), depart=ramp(.97,1);
    const protonOpacity=1-ramp(.94,.97);
    const showProton=t>=.89 && protonOpacity>=.06;
    const donorLabel=t>=.89?(transfer<.5?'OH⁺':'OH'):(water>.96?'OH₂⁺':'H₂O');
    atom('nu',donorLabel,donor,'o',ramp(.58,.66));bond('b','nu',water);
    const approach=ramp(.86,.91);
    const acceptor=[1.85+1.0*(1-approach)+.9*depart,2.65+.75*depart,1.76];
    const donorH=[donor[0]+.10,donor[1]+.98,donor[2]+.12];
    const acceptorH=[acceptor[0]-.20,acceptor[1]-.72,acceptor[2]+.18];
    if(showProton){
     atom('proton','H',blend(donorH,acceptorH,transfer),'proton',protonOpacity);
     bond('nu','proton',1-transfer);
    }
    if(t>=.86){
     atom('acceptor',protonOpacity<.06?'H₃O⁺':transfer>=.5?'H₂O⁺':'H₂O',acceptor,'o',ramp(.86,.91));
     if(showProton)bond('acceptor','proton',transfer);
    }
   }
  }else{
   const trackedHOpacity=e1?1-ramp(.79,.83):1;
   const folded=e1 && trackedHOpacity<.06;
   atom('h','H',[1.29+.46*move,0,-1.52-.83*move],e1?'proton':'track',folded?0:trackedHOpacity);bond('b','h',1-move);
   if(!e1||t>=.42){
    const depart=e1?ramp(.83,1):0;
    atom('base',e1?(folded?'H₃O⁺':'H₂O'):(move>.97?'EtO':'EtO⁻'),
     [2.4-.05*move+.70*depart,.48*depart,-3.29+.55*move],'o',e1?ramp(.42,.51):1);
    bond('h','base',move);
   }
  }
 }
 return {nodes,bonds};
}
const frames = [...Array.from({length: 51}, (_, index) => index / 50), .89, .91, .969]
 .map(progress => Object.values(geometry(progress).nodes).filter(node => node.opacity > .008));
const modelPoints = frames.flatMap(atoms => atoms.map(atom => atom.p));
const initialWidth = Math.min(canvas.clientWidth || 300, 340);
const initialHeight = Math.min(canvas.clientHeight || 275, 300);
const fontFor = width => Math.max(11, Math.min(16, width / 28));
const initialFont = fontFor(initialWidth);
ctx.font = '600 ' + initialFont + 'px system-ui';
// Project the leaving and migrating bonds away from the retained groups.
const preset = { e1:{yaw:.12, pitch:.90}, sn1:{yaw:1.10, pitch:-.20} };
const baseAngle = preset[kind] ?? MoleculeLayout.clearAngle([{
 points: modelPoints,
 frames: frames.map(atoms => atoms.map(atom => ({
  position: atom.p, ...MoleculeLayout.labelSize(ctx, atom.label, initialFont)
 })))
}], initialWidth, initialHeight, {yaw, pitch});
({yaw, pitch} = baseAngle);
let modelView;
const orientation=createScreenRotation();

// An atom is a lone-pair source or an acceptor. A colon marks a bond.
const leaving=['a:br','br'];
const eliminate=[['base','h'],['b:h','a:b']];
const flows={
 sn1:[
  [0,0,.17,.25,[leaving]],
  [.26,.315,.44,.53,[['b:h','a']]],
  [.59,.65,.75,.83,[['nu','b']]],
  [.89,.91,.938,.957,[['acceptor','proton'],['nu:proton','nu']]]
 ],
 sn2:[[0,0,.50,.69,[['nu','a'],leaving]]],
 e1:[[0,0,.21,.33,[leaving]],[.42,.50,.66,.77,eliminate]],
 e2:[[0,0,.50,.68,[...eliminate,leaving]]]
}[kind];
function projectNodes(nodes,w,h) {
 const atoms=Object.values(nodes);
 for(const atom of atoms){
  Object.assign(atom,modelView.toScreen(atom.p),MoleculeLayout.labelSize(ctx,atom.label,fontFor(w)));
 }
 MoleculeLayout.placeLabels(atoms,w,h);
 return atoms;
}
const bendsByFlow=new Map();
function electronArrows(nodes,w,h) {
 for(const [start,inAt,outAt,end,arrows] of flows){
  if(t<start||t>=end)continue;
  const fade=Math.min(inAt===start?1:(t-start)/(inAt-start),(end-t)/(end-outAt),1);
  if(!bendsByFlow.has(arrows)){
   const samples=[inAt,(inAt+outAt)/2,outAt,(outAt+end)/2].map(at=>{
    const snapshot=geometry(at).nodes;
    projectNodes(snapshot,w,h);
    return new Map(Object.entries(snapshot));
   });
   bendsByFlow.set(arrows,MoleculeLayout.steadyBends(arrows,samples,w,h));
  }
  MoleculeLayout.drawFlow(ctx,{arrows,bends:bendsByFlow.get(arrows)},new Map(Object.entries(nodes)),fade*fade*(3-2*fade),w,h);
 }
}
function draw() {
 const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
 if (!w || !h) return;
 if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
  canvas.width = Math.round(w*dpr);
  canvas.height = Math.round(h*dpr);
 }
 if (modelView?.width !== w || modelView?.height !== h || modelView.yaw !== yaw || modelView.pitch !== pitch) {
  bendsByFlow.clear();
  modelView = MoleculeLayout.fit(modelPoints, w, h, {yaw, pitch}, undefined, orientation);
 }
 ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
 ctx.clearRect(0, 0, w, h);
 const {nodes, bonds} = geometry(t);
 const font = fontFor(w);
 ctx.font = '600 ' + font + 'px system-ui';
 const atoms=projectNodes(nodes,w,h);
 for (const edge of bonds) {
  const a = nodes[edge.a], b = nodes[edge.b];
  const partial = edge.order < .97;
  const length = Math.hypot(b.x-a.x, b.y-a.y) || 1;
  const offsetX = edge.double ? -(b.y-a.y)/length*6 : 0;
  const offsetY = edge.double ? (b.x-a.x)/length*6 : 0;
  ctx.save();
  ctx.globalAlpha = (.30 + .70*edge.order) * Math.min(a.opacity, b.opacity);
  ctx.strokeStyle = partial ? '#9c6a48' : '#456b60';
  ctx.lineWidth = edge.double ? 2.5 : 3;
  if (partial) ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(a.x + offsetX, a.y + offsetY);
  ctx.lineTo(b.x + offsetX, b.y + offsetY);
  ctx.stroke();
  ctx.restore();
 }
 MoleculeLayout.drawLeaders(ctx, atoms);
 electronArrows(nodes,w,h);
 for (const atom of atoms.sort((a, b) => a.depth - b.depth)) {
  if (atom.opacity <= .008) continue;
  ctx.save();
  ctx.globalAlpha = atom.opacity;
  ctx.fillStyle = '#f4faf6';
  ctx.strokeStyle = atom.color;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.ellipse(atom.labelX, atom.labelY, atom.rx, atom.ry, 0, 0, 2*Math.PI);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = atom.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(atom.label, atom.labelX, atom.labelY);
  ctx.restore();
 }
}
function update(){
 const l=lesson(),step=l.steps[phaseStarts.findLastIndex(start=>t>=start)];
 $('time').value=Math.round(t*1000);$('example').textContent=l.example;$('note').textContent=l.note;
 $('stage').textContent=step[1];$('caption').textContent=step[1];$('explain').textContent=step[2];
 $('play').textContent=playing?'一時停止':t>=1?'もう一度再生':'再生';
 draw();
}
function stop(){playing=false;last=0;cancelAnimationFrame(frame)}
function seek(value){stop();t=clamp(value);update()}
function tick(now){if(!playing)return;if(last)t=clamp(t+Math.min(now-last,90)/10000);last=now;if(t===1)stop();update();if(playing)frame=requestAnimationFrame(tick)}
$('play').onclick=()=>{if(playing)stop();else{if(t===1)t=0;playing=true;frame=requestAnimationFrame(tick)}update()};
$('time').oninput=e=>seek(Number(e.target.value)/1000);
$('next').onclick=()=>seek(lesson().steps.find(s=>s[0]>t+.00001)?.[0]??1);
$('back').onclick=()=>seek(lesson().steps.filter(s=>s[0]<t-.00001).at(-1)?.[0]??0);
$('reset').onclick=()=>seek(0);
function resetView(){({yaw,pitch}=baseAngle);axisView=false;if(kind==='e2')$('camera').textContent='C–C 軸に沿って見る'}
$('camera').onclick=()=>{orientation.reset();modelView=null;if(kind==='e2'&&!axisView){yaw=Math.PI/2;pitch=0;axisView=true;$('camera').textContent='斜めから見る'}else resetView();draw()};
attachModelRotation(canvas, (horizontal, vertical, roll) => {
  orientation.turn(horizontal, vertical, roll);
  modelView = null;
  draw();
});
window.addEventListener('resize',draw);update();
