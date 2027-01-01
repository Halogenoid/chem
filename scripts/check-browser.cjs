// Run against the unmodified source tree. No public server or live-site traffic.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const playwright = require('playwright');
const dist = path.join(__dirname, '..', 'dist');
let origin;
// Use real navigations. Intercepted document responses can change reload
// timing, referrers and history restoration across engines.
const mime = {html:'text/html', css:'text/css', js:'text/javascript', mjs:'text/javascript',
  json:'application/json', svg:'image/svg+xml', woff2:'font/woff2', ico:'image/x-icon',
  png:'image/png', webmanifest:'application/manifest+json'};
const server = http.createServer((req,res) => {
  let file;
  try {
    const url = new URL(req.url,origin);
    file = path.resolve(dist,'.'+decodeURIComponent(url.pathname)+(url.pathname.endsWith('/')?'index.html':''));
    if (url.origin!==origin || !file.startsWith(dist+path.sep) || !fs.statSync(file).isFile()) {
      throw Error('Not a site file');
    }
  } catch {
    res.writeHead(404).end();
    return;
  }
  res.setHeader('Content-Type',mime[path.extname(file).slice(1)] || 'application/octet-stream');
  fs.createReadStream(file).on('error',err => res.destroy(err)).pipe(res);
});
const full = process.argv[2] === 'full';
assert(full || process.argv[2] === 'focused', 'Use full or focused');
const changed = JSON.parse(process.env.CHEM_TARGETS || '[]');
const affects = prefix => full || changed.some(p => p.startsWith(prefix));
const organic = affects('dist/organic/');
const analytical = affects('dist/analytical/');
const formulas = analytical || affects('dist/physical/');
const widths = [390, 820, 1366];
const lessons = fs.readdirSync(dist, {recursive:true})
  .filter(name => name.endsWith('index.html'))
  .map(name => name.split(path.sep).join('/'))
  .filter(name => !/http-equiv="refresh"/i.test(fs.readFileSync(path.join(dist,name),'utf8')));
const targets = lessons.filter(name => full || changed.some(file => {
  if (file === 'dist/'+name) return true;
  if (!file.endsWith('.html') && file.startsWith('dist/')) {
    return name.startsWith(file.split('/')[1]+'/');
  }
  return false;
}));

async function language(page, code) {
  await page.evaluate(code => document.querySelector('[data-language="'+code+'"]').click(), code);
  await page.waitForFunction(code => window.ChemLanguage?.language === code &&
    document.querySelector('[data-language="'+code+'"]').getAttribute('aria-pressed') === 'true', code);
}

async function history(page) {
  await page.goto(origin+'/');
  const version = (await page.locator('.credit-version').innerText()).match(/\d+/)[0];
  await page.evaluate(() => {
    for (const lang of ['zh','en','ja','zh','en']) document.querySelector('[data-language="'+lang+'"]').click();
  });
  await page.waitForFunction(() => window.ChemLanguage?.language === 'en');
  await page.locator('.credit-history').click();
  await page.waitForFunction(() => window.ChemLanguage?.language === 'en' && document.querySelector('dl'));
  const latest = page.locator('#v'+version);
  assert.equal(await page.locator('.heading a').getAttribute('href'), '#v'+version);
  const date = await latest.locator('time').getAttribute('datetime');
  const translations = new Set();
  for (const code of ['en','zh','ja']) {
    await language(page,code);
    assert.equal((await latest.locator('time').innerText()).trim(),date);
    const value = (await latest.locator('dd').innerText()).trim();
    assert(value);
    translations.add(value);
  }
  assert.equal(translations.size,3,'Latest release missing a translation');
  await language(page,'zh');
  // Use the page's native reload. A protocol reload can create a fresh
  // navigation without a referrer in Firefox, which should start in Japanese.
  const loaded = page.waitForEvent('load');
  await page.evaluate(() => location.reload());
  await loaded;
  await page.waitForFunction(() => window.ChemLanguage?.language === 'zh');
  await page.goBack();
  await page.waitForFunction(() => window.ChemLanguage?.language === 'zh' && document.querySelector('.credit-version'));
  await page.goForward();
  await page.waitForFunction(() => window.ChemLanguage?.language === 'zh' && document.querySelector('dl'));
}

async function reversal(page) {
  await page.goto(origin+'/physical/quantum/formulas/');
  const toggle = page.locator('.formula-header button').first();
  await toggle.waitFor();
  // Seek the real animation to deterministic intermediate frames. A correct
  // final height alone would miss a jump to the endpoint on reversal.
  await toggle.evaluate(button => {
    const region = document.getElementById(button.getAttribute('aria-controls'));
    button.click();
    for (const fraction of [.1,.3,.5,.7,.9,.5]) {
      const anim = region.getAnimations()[0];
      if (!anim) throw Error('Missing symbol table transition');
      anim.pause();
      anim.currentTime = anim.effect.getTiming().duration * fraction;
      const before = region.getBoundingClientRect().height;
      const opacity = Number(getComputedStyle(region).opacity);
      button.click();
      const next = region.getAnimations()[0];
      if (!next || next === anim) throw Error('Reversal left an old animation running');
      next.currentTime = 0;
      if (Math.abs(region.getBoundingClientRect().height-before)>2 ||
          Math.abs(Number(getComputedStyle(region).opacity)-opacity)>.03) {
        throw Error('Symbol table jumped at '+fraction);
      }
    }
    for (let n=0;n<10;n++) button.click();
  });
  await language(page,'en');
  await page.waitForFunction(() => {
    const box = document.querySelector('.formula-scroll');
    return !box.hidden && !box.inert && box.getAnimations().length===0 &&
      box.offsetHeight>0 && box.querySelector('th')?.textContent==='Symbol';
  });
  await page.emulateMedia({reducedMotion:'reduce'});
  await toggle.click();
  await page.waitForFunction(() => document.querySelector('.formula-scroll').hidden);
  await page.emulateMedia({reducedMotion:'no-preference'});
}

async function chapters(page) {
  await page.goto(origin+'/analytical/acid-base/');
  await page.evaluate(() => scrollTo(0,document.body.scrollHeight));
  await page.locator('.chapter-trigger').click();
  const hash = await page.evaluate(() => {
    const links = document.querySelectorAll('.chapter-dialog a');
    links[0].click();
    links[links.length-1].click();
    return links[links.length-1].hash;
  });
  await page.waitForFunction(hash => location.hash===hash && !document.querySelector('dialog.chapter-dialog').open, hash);
  await page.locator('.back-to-top:not(.chapter-trigger)').click();
  await page.waitForFunction(() => scrollY < 2);
  assert(!await page.locator('.site-toolbar nav a:first-child:focus-visible').count(),'Unexpected home focus');
}

async function titration(page) {
  await page.goto(origin+'/analytical/acid-base/');
  const lab = page.locator('[data-lab="titrate"]');
  await lab.evaluate(form => {
    for (const volume of ['19.99','20.01','10','20']) {
      form.querySelector('[data-vol="'+volume+'"]').click();
      form.querySelectorAll('.titration-mode button')[volume==='10'?0:1].click();
    }
  });
  const pair = await lab.locator('.paired-ph').innerText();
  assert(pair.includes('8.728') && pair.includes('7.000'),pair);
  assert.equal(await lab.locator('[name=vol]').inputValue(),'20');
  await lab.locator('[type=reset]').click();
  await lab.locator('.paired-ph').waitFor({state:'detached'});
  assert.equal(await lab.locator('[name=vol]').inputValue(),'10');
}

async function reactions(page) {
  await page.goto(origin+'/organic/');
  const search = page.locator('#organicFilter');
  await search.fill('Ph');
  await page.locator('#organicResults a').first().waitFor();
  await search.fill('zzzzzzzzzzzz');
  await page.locator('#organicResults').waitFor({state:'hidden'});
  await search.press('Escape');
  assert.equal(await search.inputValue(),'');
  await page.locator('#organicDirectory').waitFor();
  await page.goto(origin+'/organic/substitution-elimination/sn2/');
  const model = page.locator('#model');
  await model.hover();
  await page.mouse.down();
  try {
    await page.mouse.move(1,1,{steps:3});
    assert(await model.evaluate(el => el.classList.contains('dragging')));
  } finally { await page.mouse.up(); }
  assert(!await model.evaluate(el => el.classList.contains('dragging')));
  await page.evaluate(() => {
    for (const id of ['play','next','back','play','reset']) document.getElementById(id).click();
  });
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  assert.equal(await page.locator('#time').inputValue(),'0');
}

async function decisions(page) {
  await page.goto(origin+'/analytical/statistics/');
  const sample = page.locator('[data-lab="sample"]');
  const readings = sample.locator('input');
  for (const values of ['1 1.03 2','2 2.03 3','2 2.0299 3']) {
    await readings.fill(values);
    assert.equal((await sample.locator('.answer .hint').innerText()).includes('超える'),values.includes('0299'));
  }
  await readings.fill('10.001 10.002 10.003');
  const ticks = await sample.locator('svg text').allTextContents();
  assert.notEqual(ticks[0],ticks[1]);
  await page.goto(origin+'/analytical/quality/');
  const fit = page.locator('[data-lab="calibrate"]');
  await fit.locator('[name=x]').fill('0 1 2');
  for (const [ys,signal,expected] of [
    ['0.2 0.3 0.4','0.4','2 mg/L'],['0.2 0.3 0.4','0.400001','—'],
    ['0.1 0.2 0.3','0.13','0.3 mg/L'],['0.1 0.2 0.3','0.12999','< LOQ'],
    ['0.1 0.2 0.3','0.109','< LOQ'],['0.1 0.2 0.3','0.10899','< LOD']
  ]) {
    await fit.locator('[name=y]').fill(ys);
    await fit.locator('[name=signal]').fill(signal);
    assert.equal(await fit.locator('.result b').first().innerText(),expected);
  }
}

async function studyControls(page) {
  await page.goto(origin+'/electron-configuration/');
  const next = page.locator('#nextBtn');
  await next.press('Enter');
  await next.press('Space');
  assert.equal(await page.locator('#zLabel').innerText(),'3');
  await page.locator('#prevBtn').click();
  assert.equal(await page.locator('#zLabel').innerText(),'2');
  await page.goto(origin+'/ionic-radius/');
  await page.locator('#choices button').nth(3).click();
  await page.locator('#ratio').press('ArrowLeft');
  assert.equal(await page.locator('#value').innerText(),'0.4141');
  await page.goto(origin+'/physical/quantum/symbols/');
  for (const code of ['ja','zh','en']) {
    await language(page,code);
    for (const token of ['ψₙ','Δpₓ','∇²','Eₙ']) {
      await page.locator('#lookup').fill(token);
      assert.equal(await page.locator('tr[data-keys]:not([hidden])').count(),1,token);
    }
  }
}

async function translatedGuides(page) {
  await page.goto(origin+'/organic/symbols/');
  await language(page,'en');
  const kind = page.locator('#kind');
  const [selected] = await kind.selectOption({index:1});
  await language(page,'zh');
  // As in history(), use a native reload so Firefox preserves this entry.
  const loaded = page.waitForEvent('load');
  await page.evaluate(() => location.reload());
  await loaded;
  await page.waitForFunction(() => window.ChemLanguage?.language==='zh');
  assert.equal(await kind.inputValue(),selected);
  assert.equal(await page.locator('#reagents article:not([hidden])').count(),3);
  for (const path of ['carbonyl/','alkyne/','pathways/?reaction=aldol-ring']) {
    await page.goto(origin+'/organic/'+path);
    if (path.startsWith('pathways')) await page.locator('#test').click();
    else await page.evaluate(()=>document.querySelectorAll('details').forEach(el=>el.open=true));
    for(const code of ['zh','en']){
      await language(page,code);
      assert.doesNotMatch(await page.locator('main').innerText(),/[ぁ-ゖァ-ヺ]/);
    }
  }
}

async function run(engine) {
  const browser = await playwright[engine].launch();
  try {
    console.log(engine,browser.version(),full?'full':'focused',targets.length,'layout pages');
    const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror',err => errors.push(page.url()+' '+err.message));
    page.on('response',response => {
      if (response.status()>=400) errors.push(response.status()+' '+response.url());
    });
    for (const test of [history,chapters,...(formulas?[reversal]:[]),...(analytical?[titration,decisions]:[]),...(organic?[reactions,translatedGuides]:[]),...(full?[studyControls]:[])]) {
      console.log(engine,test.name);
      try { await test(page); }
      catch (error) {
        console.error(test.name,errors,await page.evaluate(() => ({
          url:location.pathname, navigation:performance.getEntriesByType('navigation')[0]?.type,
          referrer:document.referrer, language:window.ChemLanguage?.language,
          saved:sessionStorage.getItem('chem-language'), ready:document.readyState
        })).catch(()=>page.url()));
        throw error;
      }
      assert.deepEqual(errors,[]);
    }
    for (const name of targets) {
      await page.goto(origin+'/'+name.slice(0,-10));
      await page.evaluate(() => document.fonts.ready.then(()=>true));
      for (const width of widths) {
        await page.setViewportSize({width,height:844});
        const overflow = await page.evaluate(async () => {
          const measure = () => document.documentElement.scrollWidth-innerWidth;
          if (measure()<=2) return;
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
          if (measure()<=2) return;
          const nodes = [...document.body.querySelectorAll('*')];
          const el = nodes.find(e => e.getBoundingClientRect().right>innerWidth+2) ||
            nodes.reverse().find(e => e.clientWidth && e.scrollWidth>e.clientWidth+2 &&
              e.getBoundingClientRect().left+e.scrollWidth>innerWidth+2);
          return [measure(),el?.tagName,el?.id,el?.getAttribute('class'),el?.clientWidth,el?.scrollWidth];
        });
        if (overflow) console.warn('REVIEW overflow',engine,name,width,overflow);
      }
      assert.deepEqual(errors,[]);
    }
    console.log('PASS',engine);
  } finally { await browser.close(); }
}

(async () => {
  await new Promise((resolve,reject) => server.once('error',reject).listen(0,'127.0.0.1',resolve));
  origin = 'http://127.0.0.1:'+server.address().port;
  try {
    for (const engine of ['chromium','webkit','firefox']) {
      try { await run(engine); }
      catch (error) { console.error('FAIL',engine,error); process.exitCode=1; }
    }
  } finally { server.close(); }
})();
