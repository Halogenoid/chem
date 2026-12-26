'use strict';

const { topic, selectionParam = 'reaction' } = document.currentScript.dataset;
const lessons = chapters[topic];
const el = id => document.getElementById(id);
const canvas = el('scene');
const context = canvas.getContext('2d');
const modelKey = el('modelKey');
const chapter7Reference = el('chapter7Reference');
const routePicker = el('route');
const conditionField = el('conditionField');
const conditionPicker = el('condition');
const comparisonPanel = el('comparison');
const slider = el('progress');
const playButton = el('play');
const prevButton = el('prev');
const nextButton = el('next');
const stepList = el('steps');
const phaseLinks = el('phaseLinks');
const stageCount = el('stageCount');
const phaseName = el('phaseName');
const explanations = el('explanations');

const unitsPerStep = 1000;
const leadTime = 650;
const motionTime = 2450;
const holdTime = 420;
const preferredAngle = { yaw: .38, pitch: .16 };
const piOffset = MoleculeLayout.piOffset;

let lesson;
let currentRoute = -1;
let index = 0;
let fraction = 0;
let baseAngle = preferredAngle;
let yaw = preferredAngle.yaw;
let pitch = preferredAngle.pitch;
let manualAngle = false;
const orientation = createScreenRotation();
let framing = [];
let playing = false;
let playbackFrame = 0;
let paintFrame = 0;
let lastTime = 0;
let stepClock = 0;
let shownStep = null;
let view = null;

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => value * value * (3 - 2 * value);
const mix = (a, b, amount) => a + (b - a) * amount;

function positionAt(start, end, waypoints, progress) {
  if (progress === 0) return start;
  if (progress === 1) return end;
  const points = [start, ...(waypoints ?? []), end];
  const elapsed = progress * (points.length - 1);
  const segment = Math.min(Math.floor(elapsed), points.length - 2);
  const fraction = smooth(elapsed - segment);
  return points[segment].map((value, axis) => mix(value, points[segment + 1][axis], fraction));
}

// Use the formula when the ion is intact. Unfold only while following a proton transfer.
function atomsAt(step, progress) {
  const from = step.start.hydronium, to = step.end.hydronium;
  const hydroniumLabels = new Set();
  const hydrogenOpacity = new Map();
  for (const [oxygen, hydrogens] of new Map([...from, ...to])) {
    const wasIntact = from.has(oxygen), willBeIntact = to.has(oxygen);
    // Unfold during reagent entry so a paused transfer starts with
    // the donor bond and both electron arrows already visible.
    const visible = step.unfoldIon === oxygen ? smooth(clamp((progress-.68)/.32))
      : step.expandedIon === oxygen ? 1
      : wasIntact && willBeIntact ? 0
      : wasIntact ? smooth(clamp(progress / .20)) : smooth(clamp((1 - progress) / .18));
    const folded = visible < .06;
    if (folded) hydroniumLabels.add(oxygen);
    // Never draw the transferred H a second time beside the full formula.
    for (const id of hydrogens) hydrogenOpacity.set(id, folded ? 0 : visible);
  }

  const amount = smooth(progress);
  return Object.entries(step.start.atoms).map(([id, start]) => {
    const end = step.end.atoms[id];
    const label = hydroniumLabels.has(id) ? 'H₃O⁺' : progress >= .73 ? end.label : start.label;
    // Exchange departing and incoming fragments sequentially when they
    // occupy the same part of a reaction scheme.
    const alpha = step.exchange && start.opacity !== end.opacity
      ? smooth(clamp(progress * 2 - (start.opacity ? 0 : 1))) : amount;
    const opacity = mix(start.opacity, end.opacity, alpha) * (hydrogenOpacity.get(id) ?? 1);
    return {
      id, label, ink: start.ink, opacity,
      position: step.path?.[id]?.(amount) ?? positionAt(start.position, end.position, step.via?.[id], progress)
    };
  });
}

function drawingFont(width) {
  return Math.max(11, Math.min(16, width / 28));
}

function framingPoints(route) {
  return route.steps.flatMap(step => Object.entries(step.start.atoms).flatMap(([id, start]) => {
    const end = step.end.atoms[id];
    return start.opacity || end.opacity ? [start.position, ...(step.via?.[id] ?? []), end.position] : [];
  }));
}

function getBaseAngle(selected) {
  if (selected.viewAngle) return selected.viewAngle;

  const width = Math.min(canvas.clientWidth || 300, 340);
  const height = Math.min(canvas.clientHeight || 275, 300);
  const font = drawingFont(width);
  context.font = '600 ' + font + 'px system-ui';
  const cases = (selected.variants ?? [selected]).map(route => ({
    points: framingPoints(route),
    frames: route.steps.flatMap(step => Array.from({ length: 11 }, (_, index) =>
      atomsAt(step, index / 10).filter(atom => atom.opacity >= .14).map(atom => ({
        position: atom.position, ...MoleculeLayout.labelSize(context, atom.label, font)
      }))
    ))
  }));
  return MoleculeLayout.clearAngle(cases, width, height, preferredAngle);
}

// Frame the complete route once for an angle. Scrubbing does not pan or zoom.
function fittedView(width, height) {
  if (view?.width !== width || view?.height !== height || view.yaw !== yaw || view.pitch !== pitch) {
    view = MoleculeLayout.fit(framing, width, height, { yaw, pitch }, lesson.padding, orientation);
  }
  return view;
}

function atomColor(atom) {
  const colors = {
    proton: '#225caa', hydrogen: '#596b65', water: '#117481',
    ethyl: '#99541b', base: '#515d92', trackedHalide: '#215f9b', hydride: '#a05218',
    reactionCenter: '#744497'
  };
  if (atom.ink) return colors[atom.ink];
  if (atom.label.startsWith('MnO₄')) return '#744497';
  if (atom.label.startsWith('MnO₂')) return '#795434';
  if (/^(Br|Cl|I)/.test(atom.label)) return '#895321';
  if (/^O/.test(atom.label)) return '#a03e43';
  return '#245f52';
}

function projectedAtoms(step, sceneView, font, progress, labels) {
  const positions = new Map();
  context.font = '600 ' + font + 'px system-ui';
  for (const atom of atomsAt(step, progress)) {
    if (labels?.[atom.id]) atom.label = labels[atom.id];
    positions.set(atom.id, {
      ...atom, ...sceneView.toScreen(atom.position), ...MoleculeLayout.labelSize(context, atom.label, font)
    });
  }
  return positions;
}

const normal = MoleculeLayout.normal;

function strokeBond(a, b, offset, opacity, partial) {
  const [nx, ny] = normal(a, b);
  context.save();
  context.globalAlpha = opacity;
  context.strokeStyle = partial ? '#9c6546' : '#4e6960';
  context.lineWidth = partial ? 2.1 : 2.5;
  context.lineCap = 'round';
  context.setLineDash(partial ? [4, 4] : []);
  context.beginPath();
  context.moveTo(a.x + nx * offset, a.y + ny * offset);
  context.lineTo(b.x + nx * offset, b.y + ny * offset);
  context.stroke();
  context.restore();
}

function drawBonds(step, positions, progress) {
  const keys = new Set([...step.start.bonds.keys(), ...step.end.bonds.keys()]);
  const amount = smooth(progress);
  for (const key of keys) {
    const [a, b] = key.split(':').map(id => positions.get(id));
    let order = mix(step.start.bonds.get(key) ?? 0, step.end.bonds.get(key) ?? 0, amount);
    // In a schematic twisting motion, dim only the pi line. Formal bond orders stay intact.
    if (step.piFade?.bond === key) order -= .72 * (step.piFade.direction === 'out' ? amount : 1-amount);
    const visibility = Math.min(a.opacity, b.opacity);
    if (order > .008 && visibility > .008) {
      strokeBond(a, b, 0, visibility * Math.min(order, 1), order < .97);
      if (order > 1.008) strokeBond(a, b, piOffset, visibility * Math.min(order - 1, 1), order < 1.97);
      if (order > 2.008) strokeBond(a, b, -piOffset, visibility * (order - 2), order < 2.97);
    }
  }
}

function drawAtoms(positions) {
  for (const atom of [...positions.values()].sort((a, b) => a.depth - b.depth)) {
    if (atom.opacity < .008) continue;
    const color = atomColor(atom);
    context.save();
    context.globalAlpha = atom.opacity;
    context.fillStyle = '#f8fcf8';
    context.beginPath();
    context.ellipse(atom.labelX, atom.labelY, atom.rx, atom.ry, 0, 0, 2 * Math.PI);
    context.fill();
    context.strokeStyle = color;
    context.lineWidth = 1.3;
    context.stroke();
    context.fillStyle = color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(atom.label, atom.labelX, atom.labelY);
    context.restore();
  }
}

function redraw() {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);

  // Compared structures share a camera, scale and timeline. Only the substituents differ.
  const models = lesson.models ?? [null];
  const modelWidth = width / models.length;
  const font = lesson.models ? Math.max(14, Math.min(19, modelWidth / 16)) : drawingFont(width);
  const step = lesson.steps[index];
  const camera = fittedView(modelWidth, height);
  models.forEach((labels, column) => {
    context.save();
    context.translate(column * modelWidth, 0);
    const positions = projectedAtoms(step, camera, font, fraction, labels);
    const atoms = [...positions.values()];
    MoleculeLayout.placeLabels(atoms, modelWidth, height);
    lesson.drawGuide?.(context, positions, step, fraction);
    drawBonds(step, positions, fraction);
    MoleculeLayout.drawLeaders(context, atoms);
    const opacity = 1 - smooth(clamp((fraction - .61) / .24));
    // Hold the curve direction while moving the slider. A new view gets new bends.
    if (['addition','carboxylicAcids','pathways'].includes(topic) && opacity && step.arrows.length && camera.flowStep !== step) {
      const samples = [0, .25, .5, .7].map(progress => {
        const sample = projectedAtoms(step, camera, font, progress, labels);
        MoleculeLayout.placeLabels([...sample.values()], modelWidth, height);
        return sample;
      });
      step.bends = MoleculeLayout.steadyBends(step.arrows, samples, modelWidth, height);
      camera.flowStep = step;
    }
    MoleculeLayout.drawFlow(context, step, positions, opacity, modelWidth, height);
    drawAtoms(positions);
    context.restore();
  });
}

function schedulePaint() {
  if (paintFrame) return;
  paintFrame = requestAnimationFrame(() => {
    paintFrame = 0;
    redraw();
  });
}

function update() {
  const step = lesson.steps[index];
  if (step !== shownStep) {
    shownStep = step;
    el('sceneTitle').textContent = step.title;
    lesson.showStep?.(step);
    [...explanations.children].forEach((paragraphs, position) => {
      paragraphs.setAttribute('aria-hidden', String(position !== index));
    });
    slider.setAttribute('aria-valuetext', (index + 1) + ' / ' + lesson.steps.length + '　' + step.title);
    if (stageCount) stageCount.textContent = (index + 1) + ' / ' + lesson.steps.length;
    if (phaseLinks && lesson.phases) {
      const group = lesson.phases.findLastIndex(([start]) => start <= index);
      const [first, title] = lesson.phases[group];
      const last = lesson.phases[group+1]?.[0] ?? lesson.steps.length;
      [...phaseLinks.children].forEach((button, i) => {
        if (i === group) button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
      });
      phaseName.textContent = title;
      [...stepList.children].forEach((button, i) => {button.hidden = i < first || i >= last;});
    }
    [...stepList.children].forEach((button, position) => {
      if (position === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
  }
  slider.value = Math.round((index + fraction) * unitsPerStep);
  const atEnd = index === lesson.steps.length - 1 && fraction === 1;
  const playLabel = playing ? '一時停止' : atEnd ? 'もう一度再生' : '再生';
  if ((window.ChemLanguage?.original(playButton)??playButton.textContent) !== playLabel) playButton.textContent = playLabel;
  prevButton.disabled = index === 0 && fraction === 0;
  nextButton.disabled = atEnd;
  schedulePaint();
}

function stop() {
  playing = false;
  cancelAnimationFrame(playbackFrame);
  lastTime = 0;
}

function seek(step, progress = 0) {
  stop();
  index = step;
  fraction = progress;
  update();
}

function renderComparison(comparison) {
  if (!comparisonPanel) return;
  comparisonPanel.hidden = !comparison;
  comparisonPanel.replaceChildren();
  if (!comparison) return;

  comparisonPanel.append(comparisonText('h2', comparison.title), comparisonText('p', comparison.intro));
  const columns = document.createElement('div');
  columns.className = 'comparison-columns';
  for (const [title, explanation] of comparison.columns) {
    const column = document.createElement('section');
    column.append(comparisonText('h3', title), comparisonText('p', explanation));
    columns.append(column);
  }
  comparisonPanel.append(columns, comparisonText('p', comparison.note, 'hint'));
}

function comparisonText(tag, value, className = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = value;
  return node;
}

// Keep the model's numeric ID even when related examples are grouped.
function fillPicker(picker, items) {
  const sections = new Map();
  items.forEach((item, position) => {
    const option = new Option(item.name, String(position));
    if (!item.section) { picker.add(option); return; }
    if (!sections.has(item.section)) {
      const heading = document.createElement('optgroup');
      heading.label = item.section;
      sections.set(item.section, heading);
      picker.append(heading);
    }
    sections.get(item.section).append(option);
  });
}

const alcoholTopic = ['halogenation','oxidation','reduction'].includes(topic);
function shareAlcoholSelection(route, example) {
  const url = new URL(location.href);
  url.searchParams.set('reaction', route.slug);
  if (route.variants) url.searchParams.set('substrate', example.substrate);
  else url.searchParams.delete('substrate');
  if (location.href !== url.href) history.replaceState(history.state, '', url);
  if (topic === 'reduction') {
    const link = el('compareHydride');
    if (!link) return;
    if (example.substrate === 'ester') {
      // No methyl acetate option in the carbonyl chapter. Name the comparison explicitly.
      link.href = '/organic/carbonyl/addition/?group=reduction&reaction=hydride&substrate=lialh4-aldehyde';
      link.textContent = '途中で生じるアセトアルデヒドの還元と比較（LiAlH₄）';
    } else {
      link.href = '/organic/carbonyl/addition/?' + new URLSearchParams({
        group:'reduction', reaction:'hydride', substrate:route.slug+'-'+example.substrate
      });
      link.textContent = '同じ反応をカルボニル基で見る';
    }
  }
  if (topic === 'oxidation') {
    const ethanol = route.slug==='ethanol' || (route.slug==='kmno4' && example.substrate==='ethanol');
    const hydrate = el('hydrateLink'), iodoform = el('iodoformLink');
    if (hydrate) {
      hydrate.hidden = !ethanol;
      const acid = route.slug === 'ethanol';
      hydrate.href = '/organic/carbonyl/addition/?group=oxygen&reaction=hydrate&substrate='+(acid?'acid':'base');
      hydrate.textContent = acid?'アセトアルデヒドの水和（酸触媒）':'水和機構と比較（塩基触媒）';
    }
    if (iodoform) iodoform.hidden = !ethanol;
  }
}

// Keep native selection, keyboard controls and the OS picker. A wrapping
// copy of the selected name avoids truncating long reagent / substrate names.
function wrapChoice(picker) {
  const box = document.createElement('span');
  box.className = 'reaction-choice';
  const value = document.createElement('span');
  value.setAttribute('aria-hidden','true');
  picker.before(box);
  box.append(picker,value);
  function sync() { const opt=picker.selectedOptions[0]; value.textContent = opt ? (window.ChemLanguage?.original(opt)??opt.textContent) : ''; }
  picker.addEventListener('change',sync);
  new MutationObserver(sync).observe(picker,{childList:true,subtree:true,characterData:true});
  sync();
}

function choose(route, variant = 0) {
  stop();
  const selected = lessons[route];
  if (route !== currentRoute) {
    currentRoute = route;
    if (conditionField) {
      conditionField.hidden = !selected.variants;
      conditionPicker.replaceChildren();
      if (selected.variants) {
        el('conditionLabel').textContent = selected.label;
        fillPicker(conditionPicker, selected.variants);
      }
      conditionPicker.value = String(variant);
    }
    renderComparison(selected.comparison);
    baseAngle = getBaseAngle(selected);
  }
  lesson = selected.variants?.[variant] ?? selected;
  if (alcoholTopic) shareAlcoholSelection(selected,lesson);
  if (selected.variantCamera) baseAngle = lesson.viewAngle ?? selected.viewAngle;
  if (!manualAngle) ({ yaw, pitch } = baseAngle);
  const reverseLink = el('mpvLink');
  if (reverseLink) reverseLink.hidden = selected.slug !== 'oppenauer';
  lesson.onSelect?.();
  framing = framingPoints(lesson);
  index = 0;
  fraction = 0;
  shownStep = null;
  view = null;
  if (modelKey) {
    modelKey.textContent = lesson.modelKey ?? '';
    modelKey.hidden = !lesson.modelKey;
  }
  if (chapter7Reference) {
    chapter7Reference.hidden = !(lesson.chapter7Reference || selected.chapter7Reference);
  }
  slider.max = unitsPerStep * lesson.steps.length;
  el('note').textContent = lesson.note;
  if (phaseLinks) {
    phaseName.textContent = '';
    phaseLinks.hidden = !lesson.phases;
    phaseLinks.replaceChildren();
    for (const [start, title] of lesson.phases ?? []) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = title;
      button.onclick = () => seek(start);
      phaseLinks.append(button);
    }
  }
  stepList.replaceChildren();
  explanations.replaceChildren();
  lesson.steps.forEach((step, position) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = step.title;
    button.onclick = () => seek(position);
    stepList.append(button);

    const paragraphs = document.createElement('div');
    paragraphs.className = 'explanation';
    const equation = document.createElement('p');
    equation.className = 'chem';
    equation.textContent = step.equation;
    const detail = document.createElement('p');
    detail.textContent = step.detail;
    paragraphs.append(equation, detail);
    if (step.summary || step.arrows.length) {
      const legend = document.createElement('p');
      legend.className = 'legend';
      legend.textContent = step.oneElectron ? '片かぎ矢印は電子 1 個の移動、点は不対電子。' : step.summary
        ? '反応前後の構造を比較。'
        : '紫の曲矢印は電子対の移動。二つの点は孤立電子対、破線は変化中の結合。';
      paragraphs.append(legend);
    }
    explanations.append(paragraphs);
  });
  update();
  // Other viewers resolve their URL in onSelect. Carbonyl may still have
  // just a group in the URL when its first reaction is selected.
  if (topic !== 'pathways') {
    if (topic === 'carbonylChapter') window.showReactionTrail?.(selected.slug, lesson.substrate);
    else window.showReactionTrail?.();
  }
}

function tick(now) {
  if (!playing) return;
  if (lastTime) stepClock += Math.min(now - lastTime, 80);
  lastTime = now;
  const step = lesson.steps[index];
  const duration = step.motionMs ?? motionTime;
  fraction = clamp((stepClock - leadTime) / duration);
  if (stepClock >= leadTime + duration + (step.holdMs ?? holdTime)) {
    if (index === lesson.steps.length - 1) stop();
    else {
      index++;
      stepClock = 0;
      fraction = 0;
    }
  }
  update();
  if (playing) playbackFrame = requestAnimationFrame(tick);
}

function selectReaction(route, substrate) {
  const variants = lessons[route].variants ?? [];
  const match = substrate ? variants.findIndex(item => item.substrate === substrate) : 0;
  choose(route, Math.max(0, match));
}

if (routePicker) {
  fillPicker(routePicker, lessons);
  routePicker.onchange = () => selectReaction(Number(routePicker.value), lesson.substrate);
}
if (conditionPicker) {
  conditionPicker.onchange = () => choose(currentRoute, Number(conditionPicker.value));
}

playButton.onclick = () => {
  if (playing) stop();
  else {
    if (fraction === 1 && index === lesson.steps.length - 1) {
      index = 0;
      fraction = 0;
    }
    const duration = lesson.steps[index].motionMs ?? motionTime;
    stepClock = fraction ? leadTime + fraction * duration : 0;
    playing = true;
    playbackFrame = requestAnimationFrame(tick);
  }
  update();
};

slider.oninput = event => {
  const position = Number(event.target.value) / unitsPerStep;
  const stage = Math.min(Math.floor(position), lesson.steps.length - 1);
  seek(stage, clamp(position - stage));
};
prevButton.onclick = () => seek(fraction > 0 ? index : Math.max(0, index - 1));
nextButton.onclick = () => {
  if (index < lesson.steps.length - 1) seek(index + 1);
  else seek(index, 1);
};
el('reset').onclick = () => seek(0);
el('camera').onclick = () => {
  manualAngle = false;
  orientation.reset();
  view = null;
  ({ yaw, pitch } = baseAngle);
  schedulePaint();
};
el('sideView')?.addEventListener('click', () => {
  manualAngle = true;
  orientation.reset();
  view = null;
  ({ yaw, pitch } = lesson.sideAngle);
  schedulePaint();
});

attachModelRotation(canvas, (horizontal, vertical, roll) => {
  manualAngle = true;
  orientation.turn(horizontal, vertical, roll);
  view = null;
  schedulePaint();
});
window.addEventListener('resize', schedulePaint);
const parameters = new URLSearchParams(window.location.search);
const requestedReaction = parameters.get(selectionParam);
const firstRoute = Math.max(0, lessons.findIndex(route => route.slug === requestedReaction));
if (routePicker) routePicker.value = String(firstRoute);
selectReaction(firstRoute, parameters.get('substrate'));
// A cross-chapter link can start inside a long mechanism without trimming the timeline.
const initialPhase = parameters.get('phase');
if (initialPhase && lesson.phases) {
  const start = lesson.phases.find(([, , id]) => id === initialPhase)?.[0];
  if (start !== undefined && start < lesson.steps.length) seek(start);
}
if (topic !== 'carbonylChapter') {
  document.querySelectorAll('.choices select:not([hidden])').forEach(wrapChoice);
}
