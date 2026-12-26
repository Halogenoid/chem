import {unitCellScene, repeatScene, coordinationScene, stackingScene, voidScene} from './geometry.mjs';
import {attachViewer} from './viewer.mjs?v=59';

const fccWeights = [['corner', '頂点', '8 × 1/8 = 1'], ['face', '面心', '6 × 1/2 = 3']];
const structures = {
  sc: {
    stacking: {period: 'A', direction: '[001]', unit: '正方格子層', note: '正方形に並ぶ原子の真上に、次の層の原子が重なる。'},
    name: '単純立方構造',
    summary: '立方体の8つの頂点に原子が並ぶ。',
    weights: [['corner', '頂点', '8 × 1/8 = 1']],
    atoms: 1,
    coordination: 6,
    packing: '52.4%',
    contact: '立方体の稜に沿って接する。',
    equation: 'a = 2r',
    coordinationNote: '中心から x・y・z 方向に2個ずつ。',
    example: 'α-Po（ポロニウム）',
  },
  bcc: {
    stacking: {period: 'AB', direction: '[001]', unit: '正方格子層', note: 'A 層の正方形の中心の真上に B 層の原子がくる。HCP と違い、最密層ではない。'},
    name: '体心立方構造',
    summary: '立方体の頂点と、立方体の中心に原子がある。',
    weights: [['corner', '頂点', '8 × 1/8 = 1'], ['interior', '体心', '1 × 1 = 1']],
    atoms: 2,
    coordination: 8,
    packing: '68.0%',
    contact: '体対角線上で、頂点・体心・反対の頂点が並んで接する。',
    equation: '√3 a = 4r',
    coordinationNote: '体心の原子を、立方体の上の頂点4個と下の頂点4個が囲む。',
    example: 'α-Fe（フェライト）、W（タングステン）',
  },
  fcc: {
    stacking: {period: 'ABC', direction: '[111]', unit: '最密層', note: '体対角線に沿って最密層をたどると、CCP と同じく第4層で A に戻る。'},
    name: '面心立方構造',
    summary: '立方体の頂点と、6つの面の中心に原子がある。',
    weights: fccWeights,
    atoms: 4,
    coordination: 12,
    packing: '74.0%',
    contact: '面対角線上で、頂点・面心・反対の頂点が並んで接する。',
    equation: '√2 a = 4r',
    coordinationNote: '面心を中心に、xy・yz・zx に平行な3つの平面に4個ずつ。',
    example: 'Al（アルミニウム）、Cu（銅）',
  },
  ccp: {
    stacking: {period: 'ABC', direction: '[111]', unit: '最密層', note: '第3層は A・B のどちらとも重ならない C。第4層は A の真上にくる。'},
    name: '立方最密充填',
    summary: 'FCC と同じ原子配列を、三角形のくぼみに球を重ねて表したもの。',
    weights: fccWeights,
    atoms: 4,
    coordination: 12,
    packing: '74.0%',
    contact: '同じ層では、1個の原子の周りに6個が接する。a は FCC の立方体の一辺。',
    equation: 'a/√2 = 2r',
    coordinationNote: '中心と同じ層に6個、上の層に3個、下の層に3個。',
    example: 'Al（アルミニウム）、Cu（銅）',
  },
  hcp: {
    stacking: {period: 'AB', direction: '[0001]', unit: '最密層', note: '六角柱の高さ方向に最密層を重ねる。第3層は第1層 A の真上にくる。'},
    name: '六方最密構造',
    summary: '六角柱の上下の面は A 層に、内部の3個の原子は B 層に属する。',
    weights: [
      ['corner', '頂点（A層）', '12 × 1/6 = 2'],
      ['face', '上下の面心（A層）', '2 × 1/2 = 1'],
      ['interior', '内部（B層）', '3 × 1 = 3'],
    ],
    atoms: 6,
    coordination: 12,
    packing: '74.0%',
    contact: '同じ層の原子が基底面内で接する。高さ c は A 層から次の A 層まで。',
    equation: 'a = 2r　　c/a = √(8/3)（理想値）',
    coordinationNote: '中心と同じ層に6個、上下に3個ずつ。上と下の3個は水平位置がそろう。',
    example: 'Mg（マグネシウム）、α-Ti（チタン）',
  },
  diamond: {
    stacking: {period: 'ABC', direction: '[111]', unit: '二重層', note: '近接する2枚の原子層を1組として、A・B・C と重ねる。最密充填ではない。'},
    name: 'ダイヤモンド構造',
    summary: 'FCC の原子位置に加え、8つの四面体位置のうち4つを占める。ダイヤモンドではすべて炭素原子。',
    weights: [...fccWeights, ['interior', '内部の四面体位置', '4 × 1 = 4']],
    atoms: 8,
    coordination: 4,
    packing: '34.0%',
    contact: '立方体の体対角線の 1/4 が結合の長さ。等大球モデルでは、この長さを 2r とする。',
    equation: '√3 a / 4 = 2r',
    coordinationNote: '濃い4本の線が、正四面体の頂点に向かう共有結合。結合角は約109.47°。',
    example: 'C（ダイヤモンド）、Si（ケイ素）、Ge（ゲルマニウム）',
  },
};

const hcpPrimitiveWeights = [
  ['corner', '頂点（A層）', '共有分の合計 1'],
  ['interior', '内部（B層）', '1 × 1 = 1'],
];

const modes = {coordination: '配位数', cell: '構造', repeat: '繰り返し'};
const layerGroups = [['plane', '同じ層'], ['above', '上の層'], ['below', '下の層']];
const coordinationGroups = {
  sc: [['plane', 'x 方向'], ['above', 'y 方向'], ['below', 'z 方向']],
  bcc: [['above', '上の頂点'], ['below', '下の頂点']],
  fcc: [['plane', 'xy 面'], ['above', 'yz 面'], ['below', 'zx 面']],
  ccp: layerGroups,
  hcp: layerGroups,
  diamond: [],
};
const coordinationViews = {
  sc: [-.78, .62],
  bcc: [-.4, .22],
  fcc: [-.78, .62],
  ccp: [-.66, .5],
  hcp: [-.96, .28],
  diamond: [-.4, .24],
};

const $ = id => document.getElementById(id);
const cellCanvas = $('cell-canvas');
const cellViewer = attachViewer(cellCanvas);
const state = {structure: 'diamond', mode: 'cell', primitive: false, focus: null, coordinationFocus: null};

function buttonGroup(id, attribute, callback) {
  const buttons = [...$(id).querySelectorAll('button')];
  for (const button of buttons) {
    button.addEventListener('click', () => callback(button.dataset[attribute]));
  }
  return value => {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset[attribute] === String(value)));
    }
  };
}

function dot(color) {
  const marker = document.createElement('span');
  marker.className = 'dot';
  marker.dataset.color = color;
  marker.setAttribute('aria-hidden', 'true');
  return marker;
}

function addLegend(entries) {
  const items = entries.map(([color, label]) => {
    const item = document.createElement('li');
    item.append(dot(color), label);
    return item;
  });
  $('cell-legend').replaceChildren(...items);
}

function shapeWeights() {
  return state.structure === 'hcp' && state.primitive ? hcpPrimitiveWeights : structures[state.structure].weights;
}

function updateCoordinationGroups(scene) {
  const container = $('coordination-groups');
  if (container.dataset.structure !== state.structure) {
    const buttons = coordinationGroups[state.structure].map(([group, label]) => {
      const button = document.createElement('button');
      const count = document.createElement('b');
      button.type = 'button';
      button.dataset.group = group;
      count.textContent = scene.atoms.filter(item => item.group === group).length + '個';
      button.append(dot(group), label, count);
      button.addEventListener('click', () => {
        state.coordinationFocus = state.coordinationFocus === group ? null : group;
        updateModel();
      });
      return button;
    });
    container.replaceChildren(...buttons);
    container.dataset.structure = state.structure;
  }
  for (const button of container.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.group === state.coordinationFocus));
  }
}

function updateReading() {
  const id = state.structure;
  const structure = structures[id];
  const primitive = id === 'hcp' && state.primitive;
  const $note = $('weight-note');
  const {period, direction, unit, note} = structure.stacking;
  const pattern = period.repeat(6 / period.length);
  const letters = Array.from(pattern, letter => {
    const span = document.createElement('span');
    span.dataset.color = letter;
    span.textContent = letter;
    return span;
  });
  $('stack-pattern').replaceChildren(...letters, '…');
  $('stack-direction').textContent = direction + ' 方向';
  $('stack-unit').textContent = unit;
  $('stack-note').textContent = note;
  $('stack-link').hidden = !['ccp', 'fcc', 'hcp'].includes(id);
  $('structure-name').textContent = structure.name;
  $('structure-summary').textContent = primitive
    ? 'ひし形柱は六角柱の1/3の体積をもつ。A層とB層に1個ずつの原子が属する。'
    : structure.summary;
  $('cell-label').textContent = id === 'hcp' ? '区画の原子数'
    : id === 'ccp' ? '立方体の原子数' : '単位格子の原子数';
  $('atom-count').textContent = primitive ? 2 : structure.atoms;
  $('coordination').textContent = structure.coordination;
  $('packing').textContent = structure.packing;
  $('contact-heading').textContent = id === 'diamond' ? '結合の向きと長さ' : '原子が接する方向';
  $('contact-text').textContent = structure.contact;
  $('contact-equation').textContent = structure.equation;
  $('example').textContent = structure.example;
  $note.hidden = id !== 'hcp' && id !== 'ccp';
  if (id === 'hcp') {
    $note.textContent = primitive
      ? 'A 層と B 層の原子を1個ずつ数える。'
      : '六角柱の頂点は平面内の3区画と上下2区画で共有する。六角柱はひし形柱3個分。';
  } else if (id === 'ccp') {
    $note.textContent = 'FCC の立方体で数えた場合。';
  }

  const rows = shapeWeights().map(([group, label, calculation]) => {
    const row = document.createElement(id === 'ccp' ? 'div' : 'button');
    const location = document.createElement('span');
    const count = document.createElement('b');
    row.className = 'weight-row';
    if (id === 'ccp') {
      location.textContent = label;
    } else {
      row.type = 'button';
      row.dataset.group = group;
      row.setAttribute('aria-pressed', 'false');
      location.append(dot(group), label);
      row.addEventListener('click', () => {
        const changingMode = state.mode !== 'cell';
        state.mode = 'cell';
        state.focus = state.focus === group ? null : group;
        updateModel(changingMode);
      });
    }
    count.textContent = calculation;
    row.append(location, count);
    return row;
  });
  $('weight-list').replaceChildren(...rows);
}

function resetCellView() {
  if (state.mode === 'coordination') {
    cellViewer.setView(...coordinationViews[state.structure]);
  } else if (state.structure === 'ccp') {
    cellViewer.setView(-.38, .56);
  } else {
    cellViewer.reset();
  }
}

function updateModel(resetView = false) {
  const {structure: id, mode, primitive, focus} = state;
  const structure = structures[id];
  const counting = mode === 'coordination';
  const touching = !counting && (id === 'ccp' || $('touching').checked);
  const guide = $('contact-guide').checked;
  let scene;
  let legend;
  let caption;

  if (counting) {
    scene = coordinationScene(id, state.coordinationFocus);
    legend = [];
    caption = '赤い球が中心原子。' + structure.coordinationNote;
    $('model-count').textContent = scene.atoms.length - 1;
    updateCoordinationGroups(scene);
  } else if (id === 'ccp') {
    scene = stackingScene('ccp', mode === 'repeat' ? 6 : 3);
    legend = [['A', 'A 層'], ['B', 'B 層'], ['C', 'C 層']];
    caption = mode === 'repeat'
      ? 'A・B・C を2回重ねた6層。'
      : 'A・B・C の3層。第3層 C は A・B とは異なる水平位置にある。';
  } else if (mode === 'repeat') {
    scene = repeatScene(id, primitive);
    legend = [];
    caption = id === 'diamond'
      ? 'C–C 結合が立体的に連なる。濃い部分が最初の区画。'
      : '同じ区画を3方向に並進させて並べた。濃い部分が最初の区画で、境界の原子は隣の区画と共有する。';
  } else {
    scene = unitCellScene(id, {primitive, guide, focus});
    legend = shapeWeights().map(([group, label]) => [group, label]);
    if (guide) legend.push(['guide', id === 'diamond' ? '体対角線の 1/4' : '原子が接する方向']);
    if (id === 'diamond') {
      caption = '濃い実線が C–C 結合。球の色は立方体内の位置を示す。';
    } else {
      caption = touching
        ? '等大球が接する大きさで表示。境界にある球は全体を描いている。'
        : '球を小さく描いて原子の中心位置を表示。「原子の数え方」で位置を選ぶと、模型で強調される。';
    }
  }

  const cellModeLabel = id === 'ccp' ? '積層' : '構造';
  document.querySelector('[data-mode="cell"]').textContent = cellModeLabel;
  if (resetView) resetCellView();
  cellViewer.setScene(scene, {touching, atomScale: counting ? .32 : .34});
  const cellDescription = id === 'diamond' ? '単位格子' : cellModeLabel;
  cellCanvas.setAttribute('aria-label', structure.name + (counting
    ? '、' + structure.coordination + '配位'
    : 'の' + (mode === 'cell' ? cellDescription : modes[mode])));
  if ($('model-caption').textContent !== caption) $('model-caption').textContent = caption;
  addLegend(legend);
  $('coordination-badge').hidden = !counting;
  $('coordination-groups').hidden = !counting || coordinationGroups[id].length === 0;
  $('cell-controls').hidden = counting || id === 'ccp';
  $('guide-control').hidden = mode !== 'cell';
  $('hcp-options').hidden = id !== 'hcp';
  for (const button of $('weight-list').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.group === focus));
  }
  markStructure(id);
  markMode(mode);
  markSize(primitive);
}

function chooseStructure(id, mode = state.mode) {
  state.structure = id;
  state.mode = mode;
  state.focus = null;
  state.coordinationFocus = null;
  updateReading();
  updateModel(true);
  if (!$('stack-link').hidden) {
    stack = id === 'hcp' ? 'hcp' : 'ccp';
    updateStack();
  }
}

const markStructure = buttonGroup('structure-options', 'structure', id => chooseStructure(id));
const markMode = buttonGroup('mode-options', 'mode', mode => {
  state.mode = mode;
  state.focus = null;
  state.coordinationFocus = null;
  updateModel(true);
});
const markSize = buttonGroup('hcp-options', 'primitive', choice => {
  state.primitive = choice === 'true';
  if (state.mode === 'coordination') state.mode = 'cell';
  state.focus = null;
  updateReading();
  updateModel(true);
});

for (const id of ['touching', 'contact-guide']) {
  $(id).checked = false;
  $(id).addEventListener('change', () => updateModel());
}
$('reset-cell').addEventListener('click', resetCellView);
for (const link of document.querySelectorAll('[data-select-structure]')) {
  link.addEventListener('click', () => {
    const id = link.dataset.selectStructure;
    chooseStructure(id, 'coordination');
    document.querySelector('[data-structure="' + id + '"]').focus({preventScroll: true});
  });
}

const stackCanvas = $('stack-canvas');
const stackViewer = attachViewer(stackCanvas, {yaw: -.38, tilt: .56});
let stack = 'ccp';
let layers = 3;

function updateStack() {
  const scene = stackingScene(stack, layers);
  const sequence = scene.labels.map((letter, index) => {
    const item = document.createElement('li');
    item.dataset.color = letter;
    item.textContent = letter;
    item.setAttribute('aria-label', '第' + (index + 1) + '層 ' + letter);
    return item;
  });
  stackViewer.setScene(scene, {touching: true});
  stackCanvas.setAttribute('aria-label', (stack === 'ccp' ? '立方' : '六方') + '最密充填 ' + layers + '層');
  $('layer-sequence').replaceChildren(...sequence);
  let caption = '同じ層では、1個の球を6個の球が囲む。';
  if (layers === 2) {
    caption = '第2層 B は第1層 A にある三角形のくぼみの片方を埋める。';
  } else if (layers >= 3) {
    caption = stack === 'hcp'
      ? '第3層は第1層と同じ位置 A に乗り、ABAB… と繰り返す。'
      : '第3層は A、B のどちらとも異なる位置 C に乗り、ABCABC… と繰り返す。';
  }
  $('stack-caption').textContent = caption;
  markStack(stack);
  markLayers(layers);
}

$('stack-link').addEventListener('click', () => {
  stack = state.structure === 'hcp' ? 'hcp' : 'ccp';
  layers = 4;
  stackViewer.reset();
  updateStack();
});

const markStack = buttonGroup('stack-options', 'stack', id => {
  stack = id;
  updateStack();
});
const markLayers = buttonGroup('layer-options', 'layers', count => {
  layers = Number(count);
  updateStack();
});
$('stack-top').addEventListener('click', () => stackViewer.setView(0, Math.PI / 2));
$('stack-reset').addEventListener('click', stackViewer.reset);

const voids = {
  tetrahedral: {
    name: '四面体空隙',
    caption: '一方の層の3個と隣の層の1個が囲む。母体原子1個あたり2か所。',
    position: 'FCC では (1/4, 1/4, 1/4) などにあり、立方体1個あたり8か所。',
    ratio: '√(3/2) − 1 ≈ 0.225',
  },
  octahedral: {
    name: '八面体空隙',
    caption: '上下の層の3個ずつ、計6個が囲む。母体原子1個あたり1か所。',
    position: 'FCC では体心と稜の中点にあり、立方体1個あたり 1 + 12 × 1/4 = 4 か所。',
    ratio: '√2 − 1 ≈ 0.414',
  },
};

const voidCanvas = $('void-canvas');
const voidViewer = attachViewer(voidCanvas, {yaw: -.46, tilt: .42});
let currentVoid = 'tetrahedral';

function updateVoid() {
  const shape = voids[currentVoid];
  voidViewer.setScene(voidScene(currentVoid), {touching: $('void-touching').checked});
  voidCanvas.setAttribute('aria-label', shape.name + 'の立体模型');
  $('void-caption').textContent = shape.caption;
  $('void-position').textContent = shape.position;
  $('void-radius').textContent = '空隙に入る最大半径 / 母体球の半径 = ' + shape.ratio;
  markVoid(currentVoid);
}

const markVoid = buttonGroup('void-options', 'void', id => {
  currentVoid = id;
  updateVoid();
});
$('void-reset').addEventListener('click', voidViewer.reset);
$('void-touching').addEventListener('change', updateVoid);

const initialStructure = new URLSearchParams(window.location.search).get('structure');
chooseStructure(Object.hasOwn(structures, initialStructure) ? initialStructure : state.structure);
updateStack();
updateVoid();
