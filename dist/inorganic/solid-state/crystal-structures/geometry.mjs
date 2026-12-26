const root3 = Math.sqrt(3);
const tolerance = 1e-8;
const origin = [0, 0, 0];
const cubeAxes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const hexHeight = Math.sqrt(8 / 3);
const hexAxes = [[1, 0, 0], [-1 / 2, root3 / 2, 0], [0, 0, hexHeight]];
const layerB = [1 / 2, root3 / 6, 0];
const hcpBasis = [origin, [layerB[0], layerB[1], hexHeight / 2]];
const cubeCorners = [0, 1].flatMap(x => [0, 1].flatMap(y => [0, 1].map(z => [x, y, z])));
const faceCenters = [
  [0, .5, .5], [1, .5, .5], [.5, 0, .5],
  [.5, 1, .5], [.5, .5, 0], [.5, .5, 1],
];
const fccBasis = [origin, faceCenters[0], faceCenters[2], faceCenters[4]];
const diamondInterior = fccBasis.map(point => point.map(coordinate => coordinate + .25));
const bodyCenter = [.5, .5, .5];

const lattices = {
  sc: {axes: cubeAxes, basis: [origin], nearest: 1},
  bcc: {axes: cubeAxes, basis: [origin, bodyCenter], nearest: root3 / 2},
  fcc: {axes: cubeAxes, basis: fccBasis, nearest: Math.SQRT1_2},
  hcp: {axes: hexAxes, basis: hcpBasis, nearest: 1},
  diamond: {axes: cubeAxes, basis: [...fccBasis, ...diamondInterior], nearest: root3 / 4},
};

const add = (a, b) => a.map((component, axis) => component + b[axis]);
const scale = (point, factor) => point.map(component => component * factor);
const length = point => Math.hypot(...point);
const distance = (a, b) => Math.hypot(...a.map((component, axis) => component - b[axis]));
const up = (point, z) => add(point, [0, 0, z]);
const atom = (point, group, extra = {}) => ({point, group, ...extra});
const line = (from, to, kind = 'cell') => ({from, to, kind});
const path = (points, kind) => points.slice(1).map((point, index) => line(points[index], point, kind));

function latticeOffset(axes, i, j, k) {
  return add(add(scale(axes[0], i), scale(axes[1], j)), scale(axes[2], k));
}

function edgesAtDistance(points, edgeLength, kind = 'cell') {
  return points.flatMap((point, index) => points.slice(index + 1)
    .filter(other => Math.abs(distance(point, other) - edgeLength) < tolerance)
    .map(other => line(point, other, kind)));
}

function prismEdges(base, height) {
  const top = base.map(point => up(point, height));
  return [
    ...path([...base, base[0]]),
    ...path([...top, top[0]]),
    ...base.map((point, index) => line(point, top[index])),
  ];
}

function hexagonalCell(primitive) {
  const [a, b] = hexAxes;
  const base = primitive
    ? [origin, a, add(a, b), b]
    : Array.from({length: 6}, (_, i) => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3), 0]);
  const atoms = base.flatMap(point => [atom(point, 'corner'), atom(up(point, hexHeight), 'corner')]);
  if (primitive) {
    atoms.push(atom(hcpBasis[1], 'interior'));
  } else {
    atoms.push(atom(origin, 'face'), atom(up(origin, hexHeight), 'face'));
    for (const index of [0, 2, 4]) {
      const middle = scale(add(base[index], base[index + 1]), 1 / 3);
      atoms.push(atom(up(middle, hexHeight / 2), 'interior'));
    }
  }
  return {
    atoms,
    lines: prismEdges(base, hexHeight),
    guide: [line(up(origin, hexHeight), up(a, hexHeight), 'guide')],
  };
}

function cubicCell(id) {
  const atoms = cubeCorners.map(point => atom(point, 'corner'));
  const lines = edgesAtDistance(cubeCorners, 1);
  if (id === 'bcc') atoms.push(atom(bodyCenter, 'interior'));
  if (id === 'fcc' || id === 'diamond') atoms.push(...faceCenters.map(point => atom(point, 'face')));
  if (id === 'diamond') {
    atoms.push(...diamondInterior.map(point => atom(point, 'interior')));
    lines.push(...edgesAtDistance(atoms.map(site => site.point), lattices.diamond.nearest, 'bond'));
  }
  const contactPaths = {
    sc: [[0, 0, 1], [1, 0, 1]],
    bcc: [[0, 0, 0], bodyCenter, [1, 1, 1]],
    fcc: [[0, 0, 1], [.5, .5, 1], [1, 1, 1]],
    diamond: [origin, diamondInterior[0]],
  };
  return {atoms, lines, guide: path(contactPaths[id], 'guide')};
}

export function unitCellScene(id, {primitive = false, guide = false, focus = null} = {}) {
  const cell = id === 'hcp' ? hexagonalCell(primitive) : cubicCell(id);
  return {
    atoms: cell.atoms.map(item => ({...item, muted: focus !== null && item.group !== focus})),
    lines: guide ? [...cell.lines, ...cell.guide] : cell.lines,
    contactRadius: lattices[id].nearest / 2,
  };
}

function pointKey(point) {
  return point.map(component => Math.round(component / tolerance)).join(',');
}

export function repeatScene(id, primitive = false) {
  const cell = id === 'hcp' ? hexagonalCell(primitive) : cubicCell(id);
  const axes = id === 'hcp' && !primitive
    ? [[1.5, root3 / 2, 0], [0, root3, 0], hexAxes[2]]
    : lattices[id].axes;
  const atoms = new Map();
  const lines = new Map();

  for (const i of [0, 1]) {
    for (const j of [0, 1]) {
      for (const k of [0, 1]) {
        const offset = latticeOffset(axes, i, j, k);
        const primary = i + j + k === 0;
        for (const item of cell.atoms) {
          const point = add(item.point, offset);
          const key = pointKey(point);
          if (!atoms.has(key)) atoms.set(key, {...item, point, muted: !primary});
        }
        for (const edge of cell.lines) {
          const from = add(edge.from, offset);
          const to = add(edge.to, offset);
          const key = [pointKey(from), pointKey(to)].sort().join('|');
          if (!lines.has(key)) lines.set(key, line(from, to, primary ? edge.kind : 'context'));
        }
      }
    }
  }
  return {atoms: [...atoms.values()], lines: [...lines.values()], contactRadius: lattices[id].nearest / 2};
}

function orientFccLayers([x, y, z]) {
  return [(x - y) * Math.SQRT1_2, (x + y - 2 * z) / Math.sqrt(6), (x + y + z) / root3];
}

function coordinationFrame(id) {
  const offsets = {
    sc: [origin],
    bcc: [[-.5, -.5, -.5]],
    fcc: [[-.5, -.5, 0], [-.5, -.5, -1]],
  };
  const edges = edgesAtDistance(cubeCorners, 1);
  return (offsets[id] ?? []).flatMap(offset => edges.map(edge => (
    line(add(edge.from, offset), add(edge.to, offset), 'context')
  )));
}

function coordinationGroup(id, point) {
  const [x, y, z] = point;
  const isZero = value => Math.abs(value) < tolerance;
  if (id === 'sc') return !isZero(x) ? 'plane' : !isZero(y) ? 'above' : 'below';
  if (id === 'fcc') return isZero(z) ? 'plane' : isZero(x) ? 'above' : 'below';
  if (id === 'diamond' || isZero(z)) return 'plane';
  return z > 0 ? 'above' : 'below';
}

export function coordinationScene(id, focus = null) {
  const latticeId = id === 'ccp' ? 'fcc' : id;
  const {axes, basis, nearest} = lattices[latticeId];
  const neighbors = [];
  for (const i of [-1, 0, 1]) {
    for (const j of [-1, 0, 1]) {
      for (const k of [-1, 0, 1]) {
        const offset = latticeOffset(axes, i, j, k);
        for (const site of basis) {
          const point = add(offset, site);
          if (Math.abs(length(point) - nearest) < tolerance) neighbors.push(point);
        }
      }
    }
  }

  const groups = ['plane', 'above', 'below'];
  const sites = (id === 'ccp' ? neighbors.map(orientFccLayers) : neighbors)
    .map(point => atom(point, coordinationGroup(id, point)))
    .sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group));
  const shell = sites.map((site, index) => ({
    ...site,
    label: String(index + 1),
    muted: focus !== null && site.group !== focus,
  }));
  const frame = coordinationFrame(id);
  if (id === 'diamond') {
    frame.push(...edgesAtDistance(sites.map(site => site.point), Math.SQRT1_2, 'context'));
  } else if (id === 'ccp' || id === 'hcp') {
    for (const group of groups) {
      const points = sites.filter(site => site.group === group).map(site => site.point);
      frame.push(...edgesAtDistance(points, nearest, 'context'));
    }
  }
  const connection = id === 'diamond' ? 'bond' : 'neighbor';
  return {
    atoms: [atom(origin, 'center'), ...shell],
    lines: [
      ...frame,
      ...shell.map(item => ({
        ...line(origin, item.point, connection),
        muted: item.muted,
      })),
    ],
    contactRadius: nearest / 2,
  };
}

const ring = Array.from({length: 6}, (_, i) => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3), 0]);
const layerOrigins = {A: origin, B: layerB, C: scale(layerB, -1)};

export function stackingScene(id, count) {
  const sequence = id === 'hcp' ? 'AB' : 'ABC';
  const labels = sequence.repeat(Math.ceil(count / sequence.length)).slice(0, count).split('');
  const atoms = labels.flatMap((label, index) => {
    const offset = up(layerOrigins[label], index * hexHeight / 2);
    return [origin, ...ring].map(point => atom(add(point, offset), label));
  });
  return {atoms, lines: [], contactRadius: .5, labels};
}

export function voidScene(type) {
  const tetrahedral = type === 'tetrahedral';
  const size = Math.SQRT1_2 / 2;
  const points = tetrahedral
    ? [[size, size, size], [size, -size, -size], [-size, size, -size], [-size, -size, size]]
    : cubeAxes.flatMap(axis => [scale(axis, Math.SQRT1_2), scale(axis, -Math.SQRT1_2)]);
  return {
    atoms: [...points.map(point => atom(point, 'corner')), atom(origin, 'opening', {radius: length(points[0]) - .5})],
    lines: [...edgesAtDistance(points, 1), ...points.map(point => line(origin, point, 'neighbor'))],
    contactRadius: .5,
  };
}
