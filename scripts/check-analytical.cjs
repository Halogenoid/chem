// Run with node scripts/check-analytical.cjs. No dependencies or network needed.
const assert = require('node:assert/strict');
const math = require('../dist/analytical/math.js');
function near(actual, expected, tolerance=1e-8) {
  assert.ok(Math.abs(actual-expected)<tolerance, actual+' ≠ '+expected);
}
near(math.critical(1),12.706204736);
near(math.critical(6),2.446911851);
near(math.critical(99),1.984216952);
const x=[50,47,42,45,41,52], y=[55,53,40,42,48,45];
const pooled=math.compare(x,y,0);
near(pooled.pF,0.503113484);
near(pooled.p,0.747407847);
near(math.compare(y,x,0).pF,pooled.pF);
near(math.compare(x,y,1).t,pooled.t);
assert.equal(math.compare(x,y.slice(1),2),null);
assert.equal(math.compare(x,x,2),null);
assert.equal(math.regression([1,1,1],[1,2,3]),null);
const line=math.regression([0,1,2],[3,5,7]);
near(line.slope,2); near(line.intercept,3); near(line.r2,1);
for(const c of [.001,.01,.1]){
  near(math.titration(20,c,1),7);
  assert.ok(math.titration(20,c,0)>7);
  for(const acid of [0,1]){
    const list=[0,10,19.99,20,20.01,40].map(v=>math.titration(v,c,acid));
    assert.ok(list.every((p,i)=>!i||p>list[i-1]));
  }
}
// The paired weak-acid and weak-base examples use Ka = Kb = 1.75e-5.
near(math.solute(2,1e-3),3.9072,0.00005);
near(math.solute(3,1e-3),10.0928,0.00005);
near(math.solute(0,1e-7),6.7910,0.00005);
near(math.buffer(3),3.946957405);
near(math.solute(0,1e-10),6.999782853);
for(let i=0;i<=140;i++)near(math.phosphate(i/10).reduce((a,b)=>a+b),1);
const phosphates=math.phosphate(7.12);
near(phosphates[1],phosphates[2]);
for(const c of [0,.00001,.005]) {
  const s=math.solubility(1e-10,c);
  near(s*(s+c)/1e-10,1);
}
console.log('Analytical chemistry: statistics, calibration, equilibria and titration checks passed.');
