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
// Compare the same two independent samples at half-equivalence and equivalence.
for(const [volume,acetic,hcl] of [[10,'4.757','1.477'],[20,'8.728','7.000']]){
  assert.deepEqual([0,1].map(acid=>math.titration(volume,.1,acid).toFixed(3)),[acetic,hcl]);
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
// The seven readings used in the table, worked example and Dixon test.
const sample=math.sampleSummary([3.5,3.1,3.3,4.0,3.2,3.8,4.5]);
near(sample.m,3.62857142857);
near(sample.aad,0.40408163265);
near(sample.sd,0.50237531028);
near(sample.rsd,0.13844988866);
near(sample.se,0.18988001940);
near(sample.width,0.46461967);
near(sample.lower,3.16395176);
near(sample.upper,4.09319110);
assert.equal(math.sampleSummary([.1,.2,-.3]).rsd,null);
const same=math.sampleSummary([.1,.1,.1]);
assert.equal(same.aad,0);
assert.equal(same.lower,same.upper);
near(math.sampleSummary([-1,-3]).rsd,Math.SQRT1_2);
near(math.sampleSummary([1e-12,3e-12]).rsd,Math.SQRT1_2);
// Decimal cancellation must not generate spurious test statistics or inverse predictions.
assert.equal(math.compare([.1,.2,.3],[.2,.3,.4],2),null);
assert.equal(math.regression([.1,.2,.3],[.1,.2,.1]),null);
near(math.regression([.1,.2,.3],[3e-12,2e-12,1e-12]).slope,-1e-11,1e-22);
near(math.compare([1e-12,2e-12,3e-12],[2e-12,4e-12,6e-12],2).t,2*Math.sqrt(3));
near(pooled.f,math.stats(y).variance/math.stats(x).variance);
near(pooled.t,.3311,.0001);
near(math.compare([1,2,3],[2,4,6,8],1).pF,math.fP(20/3,3,2));
for(const k of [1e-5,.1,1,10,1e5,2e16,1e20]){
  const {a,b,x}=math.ice(k);
  near(a+x,.2); near(b+x,.5); near(x*x/(a*b*k),1);
}
near(math.ice(2e16).a,6.6666666667e-18,1e-27);
near(math.buffer(5),2.803,.001);
near(math.titration(10,.001,0),4.798,.001);
near(math.titration(20,.001,0),7.735,.001);
console.log('Analytical chemistry: statistics, calibration, equilibria and titration checks passed.');

// Check the literal TeX that the lesson renderer reads from each HTML page.
const fs = require('node:fs');
const path = require('node:path');
const katex = require('../dist/vendor/katex-0.16.22/katex.min.js');
const root = path.resolve(__dirname, '../dist/analytical');
let count = 0;
for(const dir of fs.readdirSync(root,{withFileTypes:true})){
  if(!dir.isDirectory())continue;
  const file = path.join(root,dir.name,'index.html');
  if(!fs.existsSync(file))continue;
  const page=fs.readFileSync(file,'utf8');
  for(const match of page.matchAll(/<(div|span) class="(eq|inline-eq)" data-no-i18n>([^<]*)<\/\1>/g)){
    const source=match[3].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&').trim();
    assert.ok(page.includes('/physical/quantum/lesson.js') && page.includes('/analytical/notation.js'),file);
    assert.ok(source && (!source.includes('\\begin{aligned}') || source.includes('&')),source);
    katex.renderToString(source,{displayMode:match[2]==='eq',strict:'error',throwOnError:true});
    count++;
  }
}
assert.ok(count>0);
console.log('Verified '+count+' analytical chemistry equations with KaTeX.');
