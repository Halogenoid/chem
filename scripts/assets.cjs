// Shared markup is expanded at maintenance time. No client-side includes.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');
const dist = path.resolve(__dirname, '../dist');
const read = file => fs.readFileSync(path.join(dist, file), 'utf8');
const fragments = {app: 'app-head.html', language: 'language-head.html'};

function version(...files) {
  const hash = createHash('sha256');
  for (const file of files) hash.update(read(file));
  return hash.digest('hex').slice(0, 12);
}

function render(file, html) {
  for (const [name, template] of Object.entries(fragments)) {
    if (name === 'language' && /http-equiv="refresh"/i.test(html)) continue;
    const start = '<!-- chem:' + name + ' -->';
    const end = '<!-- /chem:' + name + ' -->';
    assert(html.split(start).length === 2 && html.split(end).length === 2 &&
      html.indexOf(start) < html.indexOf(end), file + ': check ' + name + ' markers');
    const block = fs.readFileSync(path.join(__dirname, template), 'utf8').trimEnd();
    html = html.slice(0, html.indexOf(start) + start.length) + '\n' + block + '\n' +
      html.slice(html.indexOf(end));
  }
  // Resolve relative paths before fingerprinting, even for identically named files.
  return html.replace(/(<(?:link|script)\b[^>]*?\s(?:href|src)=["'])([^"'?#]+\.(?:js|css))(?:\?v=[\w.-]+)?(?=["'])/gi,
    (match, prefix, url) => {
      if (/^(?:[a-z]+:|\/\/)/i.test(url)) return match;
      const target = path.posix.resolve('/', path.posix.dirname(file), url).slice(1);
      return prefix + url + '?v=' + version(target);
    });
}

function update(file, body) {
  if (body === read(file)) return;
  if (process.argv.includes('--write')) fs.writeFileSync(path.join(dist, file), body);
  else throw Error(file + ' is stale. Run node scripts/assets.cjs --write');
}

function sync() {
  // Update nested dependencies before computing the hashes of their parents.
  const nested = [
    ['assets/language.js', ".json", 'assets/locale-zh.json', 'assets/locale-en.json'],
    ['organic/pathways/page.js', '../reaction-view.js', 'organic/reaction-view.js'],
    ['inorganic/directory.css', '/organic/guide-search.css', 'organic/guide-search.css']
  ];
  for (const [file, suffix, ...targets] of nested) {
    const source = read(file);
    const token = suffix + '?v=';
    assert.equal(source.split(token).length, 2, 'Check nested dependency in ' + file);
    const offset = source.indexOf(token) + token.length;
    update(file, source.slice(0, offset) + source.slice(offset).replace(/^[\w.-]*/, version(...targets)));
  }
  const pages = fs.readdirSync(dist, {recursive:true}).filter(file => file.endsWith('.html'));
  for (const file of pages) update(file, render(file.split(path.sep).join('/'), read(file)));
  console.log('Shared markup and assets: ' + pages.length + ' pages');
}

module.exports = {render};
if (require.main === module) {
  if (process.argv[2] === '--render') process.stdout.write(render(process.argv[3], fs.readFileSync(0, 'utf8')));
  else sync();
}
