(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const canvas = el('structure'), ctx = canvas.getContext('2d');
  const view = createScreenRotation();
  let face = 1, atoms = [], bonds = [];

  function update() {
    const trans = document.querySelector('[name=start]:checked').value === '1';
    const anti = document.querySelector('[name=mode]:checked').value === '0';
    el('up').textContent = trans ? 'H' : 'CH₃';
    el('down').textContent = trans ? 'CH₃' : 'H';
    el('product').textContent = anti ? 'CH₃–CHBr–CHBr–CH₃' : 'CH₃–CH(OH)–CH(OH)–CH₃';
    atoms = [];
    bonds = [[0,4,false]];
    const stereo = [];
    // Right-handed coordinates, z towards the reader. Spread terminal groups
    // along x for legibility. CIP order: X, adjacent CHX, methyl, hydrogen.
    for (const end of [-1,1]) {
      const z = end === 1 && anti ? -face : face;
      const u = end === 1 && trans ? -1 : 1;
      const i = atoms.length;
      stereo.push(end*z*u < 0 ? 'S' : 'R');
      atoms.push(
        [end*.53,0,0,end < 0 ? 'C2' : 'C3','#254940',.205],
        [end*.96,0,z*1.10,anti ? 'Br' : 'OH','#bc3936',.25],
        [end*1.12,u*.86,-z*.5,'CH₃','#287963',.25],
        [end*1.06,-u*.86,-z*.5,'H','#e5eeeb',.17]
      );
      for (let k=1;k<=3;k++) bonds.push([i,i+k,k===1]);
    }
    const meso = stereo[0] !== stereo[1];
    const name = ([a,b]) => '(2'+a+',3'+b+')';
    el('config').textContent = name(stereo) + (meso ? ' ≡ ' : ' + ') +
      name(stereo.map(s => s === 'S' ? 'R' : 'S'));
    el('result0').hidden = meso;
    el('result1').hidden = !meso;
    draw();
  }

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1,3);
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,w*dpr/2,h*dpr/2);
    const scale = Math.min(w,h)/3.54;
    const nodes = atoms.map(([x,y,z,label,color,size]) => {
      const p = view.apply(x,-y,z);
      return {x:p.x*scale,y:p.y*scale,depth:p.depth,label,color,r:size*scale};
    });
    const layers = [];
    for (const [i,j,added] of bonds) {
      const a=nodes[i], b=nodes[j];
      layers.push({depth:(a.depth+b.depth)/2, paint() {
        ctx.strokeStyle = added ? '#c54b43' : '#749388';
        ctx.lineWidth = scale*.063;
        const dx=b.x-a.x, dy=b.y-a.y, length=Math.hypot(dx,dy);
        if (length <= a.r+b.r) return;
        ctx.beginPath();
        ctx.moveTo(a.x+dx*a.r/length,a.y+dy*a.r/length);
        ctx.lineTo(b.x-dx*b.r/length,b.y-dy*b.r/length);
        ctx.stroke();
      }});
    }
    for (const {x,y,r,depth,color,label} of nodes) {
      layers.push({depth:depth+.001, paint() {
        const g = ctx.createRadialGradient(x-.36*r,y-.47*r,.04*r,x,y,r);
        g.addColorStop(0,label==='H'?'#fff':'#ffffff96');
        g.addColorStop(.6,'#ffffff00');
        g.addColorStop(1,'#001c213b');
        ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);
        ctx.fillStyle=color;ctx.fill();ctx.fillStyle=g;ctx.fill();
        ctx.fillStyle=label==='H'?'#233f37':'white';
        ctx.font='bold '+Math.min(15,scale*.172)+'px system-ui';
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(label,x,y,r*1.85);
      }});
    }
    layers.sort((a,b)=>a.depth-b.depth).forEach(layer=>layer.paint());
  }
  function reset() {view.reset();view.turn(0,.84);draw();}
  document.querySelectorAll('.switches input').forEach(node=>node.onchange=()=>{face=1;update();});
  el('flip').onclick=()=>{face=-face;update();};
  el('reset').onclick=reset;
  attachModelRotation(canvas,(...args)=>{view.turn(...args);draw();});
  view.turn(0,.84);
  update();
  new ResizeObserver(draw).observe(canvas);
})();
