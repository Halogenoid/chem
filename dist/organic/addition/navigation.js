'use strict';

(() => {
  const catalog = new Map(additionCatalog.map(item => [item.slug, item]));
  const links = {
    'ene-hbr': [['過酸化物ありの HBr 付加', 'ene-radical'], ['酸触媒による水和', 'ene-water'], ['アルキンへの HBr 付加', 'yne-hbr']],
    'ene-br2': [['水中でのハロヒドリン生成', 'ene-ohbr'], ['アルキンへの Br₂ 付加', 'yne-br2']],
    'ene-water': [['ヒドロホウ素化・酸化', 'ene-boron'], ['アルコールの脱水', '../alcohol/dehydration/?reaction=alkene']],
    'ene-ohbr': [['ハロヒドリンからエポキシドへ', '../ether/epoxide/?mode=formation&reaction=halohydrin'], ['Br₂ の付加', 'ene-br2']],
    'ene-radical': [['過酸化物なしの HBr 付加', 'ene-hbr'], ['アルキンへのラジカル付加', 'yne-radical']],
    'ene-carbene': [['同じ基質の接触水素化', 'ene-h2'], ['過酸によるエポキシ化', '../ether/epoxide/?mode=formation&reaction=peracid&substrate=z']],
    'ene-boron': [['酸触媒による水和', 'ene-water'], ['アルキンのヒドロホウ素化', 'yne-boron']],
    'ene-h2': [['2-ブチンの部分還元', 'yne-reduction'], ['カルベンの付加', 'ene-carbene']],
    'yne-hbr': [['アルケンへの HBr 付加', 'ene-hbr'], ['過酸化物ありの HBr 付加', 'yne-radical'], ['Br₂ の付加', 'yne-br2']],
    'yne-br2': [['アルケンへの Br₂ 付加', 'ene-br2'], ['HBr の段階的な付加', 'yne-hbr']],
    'yne-water': [['プロピンからプロパナールへ', 'yne-boron'], ['アセトンのエノール化', '../carbonyl/addition/?group=alpha&reaction=enol&substrate=acid']],
    'yne-radical': [['過酸化物なしの HBr 付加', 'yne-hbr'], ['アルケンへのラジカル付加', 'ene-radical']],
    'yne-nucleophile': [['アルキンの水和', 'yne-water'], ['エーテルの合成', '../ether/synthesis/']],
    'yne-boron': [['プロピンからアセトンへ', 'yne-water'], ['アルケンのヒドロホウ素化', 'ene-boron'], ['アルデヒドの反応', '../aldehyde/']],
    'yne-reduction': [['アルケンの接触水素化', 'ene-h2'], ['E2 による 2-ブテンの生成', '../substitution-elimination/e2/']]
  };

  function select(item, example) {
    const url = new URL(location.href);
    url.searchParams.set('reaction', item.slug);
    if (example.substrate) url.searchParams.set('substrate', example.substrate);
    else url.searchParams.delete('substrate');
    if (url.href !== location.href) history.replaceState(history.state, '', url);

    document.title = item.title + ' | ' + item.group + ' | Chem';
    document.getElementById('groupTitle').textContent = item.group;
    const family = item.slug.startsWith('ene-') ? 'alkene' : 'alkyne';
    document.getElementById('english').textContent = family === 'alkene'
      ? 'Addition Reactions of Alkenes' : 'Addition Reactions of Alkynes';
    document.getElementById('overall').textContent = example.equation ?? item.equation;
    const destinations = example.related ?? links[item.slug];
    const side={
      'ene-hbr':['hx-shift','ring-hx'],'ene-br2':['nbs'],'ene-carbene':['simmons','carbenes'],
      'ene-water':['acid-add','mercury'],'ene-boron':['boron-h','dihydroxylation'],'ene-h2':['diimide','wilkinson'],
      'ene-ohbr':['po'],'ene-radical':['nbs'],'yne-br2':['yne-sites','double-e2'],'yne-water':['yne-ox','vinyl'],
      'yne-hbr':['yne-sites'],'yne-radical':['yne-sites'],
      'yne-boron':['yne-bh'],'yne-reduction':['yne-reduce','yne-lah','yne-bh'],'yne-nucleophile':['vinyl']
    };
    const extra=(side[item.slug]??[]).map(id=>[pathways.byId[id].title,pathways.byId[id].href]);
    const principle={
  "ene-br2": [
    "架橋中間体と背面攻撃",
    "/organic/selectivity/#bridge"
  ],
  "ene-ohbr": [
    "架橋中間体と背面攻撃",
    "/organic/selectivity/#bridge"
  ],
  "ene-boron": [
    "協奏的な付加",
    "/organic/selectivity/#concert"
  ],
  "ene-h2": [
    "触媒表面での付加",
    "/organic/selectivity/#surface"
  ],
  "ene-hbr": [
    "平面状のカルボカチオン",
    "/organic/selectivity/#planar"
  ],
  "ene-water": [
    "平面状のカルボカチオン",
    "/organic/selectivity/#planar"
  ],
  "ene-radical": [
    "位置選択性",
    "/organic/selectivity/#region"
  ],
  "yne-reduction": [
    "立体選択性",
    "/organic/selectivity/#stereo"
  ],
  "ene-carbene": [
    "立体特異性",
    "/organic/selectivity/#specific"
  ]
}[item.slug];
    if(principle)extra.push(principle);
    document.getElementById('related').replaceChildren(...[...destinations,...extra].map(([title, target]) => {
      const link = document.createElement('a');
      link.href = catalog.get(target)?.href ?? target;
      link.textContent = title;
      return link;
    }));
  }

  // A related reaction in the other family still opens its own selector.
  const requested = new URLSearchParams(location.search).get('reaction');
  const family = (catalog.get(requested) ?? additionCatalog[0]).family;
  chapters.addition = chapters.addition.filter(route => catalog.get(route.slug).family === family);
  for (const route of chapters.addition) {
    const item = catalog.get(route.slug);
    for (const example of route.variants ?? [route]) {
      example.onSelect = () => select(item, example);
    }
  }
})();
