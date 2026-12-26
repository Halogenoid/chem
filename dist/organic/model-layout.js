'use strict';

const MoleculeLayout = (() => {
  const gap = 3;
  const margin = 4;
  const limit = (value, low, high) => Math.max(low, Math.min(high, value));

  function projector(yaw, pitch) {
    const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw);
    const cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
    return ([x, y, z]) => {
      const depth = z * cosYaw - x * sinYaw;
      return {
        x: x * cosYaw + z * sinYaw,
        y: depth * sinPitch - y * cosPitch,
        depth: y * sinPitch + depth * cosPitch
      };
    };
  }

  function fit(points, width, height, angles, padding, rotation) {
    const project = projector(angles.yaw, angles.pitch);
    const projected = points.map(project);
    const xs = projected.map(point => point.x);
    const ys = projected.map(point => point.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const horizontal = padding?.horizontal ?? Math.min(35, Math.max(24, width * .097));
    const vertical = padding?.vertical ?? 35;
    let unit = Math.max(1, Math.min(
      (width - 2 * horizontal) / Math.max(maxX - minX, 1),
      (height - 2 * vertical) / Math.max(maxY - minY, 1), 68
    ));
    const originX = (maxX + minX) / 2;
    const originY = (maxY + minY) / 2;
    // Rotate around one fixed centre for the whole timeline. Do not zoom
    // in when a long molecule turns edge-on. Only shrink to keep it in frame.
    const originZ = rotation ? (Math.max(...projected.map(p=>p.depth)) +
      Math.min(...projected.map(p=>p.depth))) / 2 : 0;
    function turn(p) {
      return rotation ? rotation.apply(p.x-originX, p.y-originY, p.depth-originZ)
        : {x:p.x-originX, y:p.y-originY, depth:p.depth};
    }
    if (rotation) {
      const extents = projected.map(turn);
      unit = Math.max(1, Math.min(unit,
        (width/2-horizontal) / Math.max(.5,...extents.map(p=>Math.abs(p.x))),
        (height/2-vertical) / Math.max(.5,...extents.map(p=>Math.abs(p.y)))));
    }
    return {
      width, height, ...angles,
      toScreen(position) {
        const point = turn(project(position));
        return {
          x: width / 2 + unit * point.x,
          y: height / 2 + unit * point.y,
          depth: point.depth
        };
      }
    };
  }

  function overlap(a, b, spacing = gap) {
    return [
      a.rx + b.rx + spacing - Math.abs(b.labelX - a.labelX),
      a.ry + b.ry + spacing - Math.abs(b.labelY - a.labelY)
    ];
  }

  function labelSize(context, label, font) {
    return { rx: Math.max(8, context.measureText(label).width / 2 + 3.5), ry: font * .72 };
  }

  // Choose a single angle for the whole timeline, including short-lived intermediates.
  function clearAngle(cases, width, height, preferred) {
    let best = preferred, bestScore = Infinity;
    for (const dyaw of [0, -.3, .3, -.62, .62, -.92, .92]) {
      for (const dpitch of [0, -.23, .23, -.45, .45]) {
        const candidate = { yaw: preferred.yaw + dyaw, pitch: preferred.pitch + dpitch };
        let score = 9 * (dyaw * dyaw + dpitch * dpitch);
        let worst = 0;
        let count = 0;
        for (const { frames, points } of cases) {
          const view = fit(points, width, height, candidate);
          for (const frame of frames) {
            const positions = frame.map(atom => {
              const point = view.toScreen(atom.position);
              return { ...atom, labelX: point.x, labelY: point.y };
            });
            for (let a = 0; a < positions.length; a++) {
              for (let b = a + 1; b < positions.length; b++) {
                const [x, y] = overlap(positions[a], positions[b]);
                if (x > 0 && y > 0) {
                  const area = x * y;
                  score += area;
                  worst = Math.max(worst, area);
                }
              }
            }
            count++;
          }
        }
        score = score / count + worst * .22;
        if (score < bestScore) {
          best = candidate;
          bestScore = score;
        }
      }
    }
    return best;
  }

  function keepInFrame(point, axis, value, width, height) {
    return axis === 'labelX'
      ? limit(value, point.rx + margin, width - point.rx - margin)
      : limit(value, point.ry + margin, height - point.ry - margin);
  }

  function collides(a, b, spacing = gap) {
    const [x, y] = overlap(a, b, spacing);
    return x > .08 && y > .08;
  }

  // Separate the labels in screen space. The 3D atom coordinates and bonds are untouched.
  function placeLabels(atoms, width, height) {
    const visible = atoms.filter(atom => atom.opacity > .008);
    for (const atom of visible) {
      atom.labelX = keepInFrame(atom, 'labelX', atom.x, width, height);
      atom.labelY = keepInFrame(atom, 'labelY', atom.y, width, height);
    }

    for (let pass = 0; pass < 24; pass++) {
      let moved = false;
      for (let i = 0; i < visible.length; i++) {
        const a = visible[i];
        for (let j = i + 1; j < visible.length; j++) {
          const b = visible[j];
          const [x, y] = overlap(a, b);
          if (x <= .08 || y <= .08) continue;
          const axis = x < y ? 'labelX' : 'labelY';
          const direction = Math.sign(b[axis] - a[axis]) || 1;
          const displacement = (Math.min(x, y) + .12) * direction;
          const oldA = a[axis], oldB = b[axis];
          a[axis] = keepInFrame(a, axis, oldA - displacement / 2, width, height);
          b[axis] = keepInFrame(b, axis, oldB + displacement + a[axis] - oldA, width, height);
          a[axis] = keepInFrame(a, axis, oldA - displacement + b[axis] - oldB, width, height);
          moved = true;
        }
      }
      if (!moved) break;
    }

    // A dense projection can pin a cluster against an edge. Look for a clear nearby label position.
    for (let i = 0; i < visible.length; i++) {
      const atom = visible[i];
      const other = visible.filter((_, index) => index !== i);
      if (!other.some(candidate => collides(atom, candidate))) continue;
      const originX = atom.labelX, originY = atom.labelY;
      let free = false;
      for (let radius = 4; !free && radius <= Math.max(width, height); radius += 4) {
        for (let direction = 0; direction < 16; direction++) {
          const angle = direction * Math.PI / 8;
          atom.labelX = keepInFrame(atom, 'labelX', originX + radius * Math.cos(angle), width, height);
          atom.labelY = keepInFrame(atom, 'labelY', originY + radius * Math.sin(angle), width, height);
          free = !other.some(candidate => collides(atom, candidate));
          if (free) break;
        }
      }
      if (!free) { atom.labelX = originX; atom.labelY = originY; }
    }
  }

  function drawLeaders(context, atoms) {
    context.save();
    context.strokeStyle = '#70847d';
    context.fillStyle = '#526d63';
    context.lineWidth = 1;
    for (const atom of atoms) {
      if (atom.opacity <= .008 || Math.hypot(atom.labelX - atom.x, atom.labelY - atom.y) < 5) continue;
      context.globalAlpha = atom.opacity * .82;
      context.beginPath();
      context.moveTo(atom.x, atom.y);
      context.lineTo(atom.labelX, atom.labelY);
      context.stroke();
      context.beginPath();
      context.arc(atom.x, atom.y, 2, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  // Both model viewers use the same projected bonds and electron-pair arrows.
  const piOffset = 5;
  const arrowColor = '#744497';
  function normal(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = Math.hypot(dx, dy) || 1;
    return [-dy / length, dx / length];
  }

  function arrowAnchor(reference, positions) {
    if (!/[:=#]/.test(reference)) {
      const atom = positions.get(reference);
      return { ...atom, x: atom.labelX ?? atom.x, y: atom.labelY ?? atom.y };
    }
    const [a, b] = reference.split(/[:=#]/).sort().map(id => positions.get(id));
    const [nx, ny] = normal(a, b);
    const offset = reference.includes('#') ? -piOffset : reference.includes('=') ? piOffset : 0;
    return {
      x: (a.x + b.x) / 2 + offset * nx, y: (a.y + b.y) / 2 + offset * ny,
      opacity: Math.min(a.opacity, b.opacity)
    };
  }

  function outsideAtom(atom, toward, gap) {
    if (!atom.rx) return atom;
    const dx = toward.x - atom.x, dy = toward.y - atom.y;
    const length = Math.hypot(dx, dy) || 1;
    const radius = 1 / (Math.hypot(dx / length / atom.rx, dy / length / atom.ry) || 1);
    return { x: atom.x + (radius + gap) * dx / length, y: atom.y + (radius + gap) * dy / length };
  }

  const bends = [1, 1.5, -1, -1.5];
  function flowCurve(a, b, side, width, height, atoms, fixed) {
    const distance = Math.hypot(b.x - a.x, b.y - a.y);
    const [nx, ny] = normal(a, b);
    const bend = Math.min(55, Math.max(28, distance * .47));
    let best;
    let bestScore = Infinity;
    for (const [option, multiplier] of (fixed ? [fixed] : bends).entries()) {
      const control = {
        x: Math.max(10, Math.min(width - 10, (a.x + b.x) / 2 + nx * bend * side * multiplier)),
        y: Math.max(10, Math.min(height - 10, (a.y + b.y) / 2 + ny * bend * side * multiplier))
      };
      const start = outsideAtom(a, control, 6);
      const end = outsideAtom(b, control, 3);
      let score = option * .35;
      for (const t of [.12, .24, .36, .48, .60, .72, .84, .95]) {
        const x = (1 - t) ** 2 * start.x + 2 * t * (1 - t) * control.x + t ** 2 * end.x;
        const y = (1 - t) ** 2 * start.y + 2 * t * (1 - t) * control.y + t ** 2 * end.y;
        for (const atom of atoms) {
          if (atom.opacity > .15 && Math.hypot(
            (x - atom.labelX) / (atom.rx + 2), (y - atom.labelY) / (atom.ry + 2)
          ) < 1) score++;
        }
      }
      if (score < bestScore) {
        best = { start, end, control, score };
        bestScore = score;
      }
      if (score === 0) break;
    }
    return best;
  }

  // Use one bend throughout a moving bond change. Re-evaluating each
  // frame can make an arrow jump to the other side of a rotating bond.
  function steadyBends(arrows, samples, width, height) {
    return arrows.map(([source, target], i) => {
      const side = i % 2 ? -1 : 1;
      let best = 1, cost = Infinity;
      for (const [rank, bend] of bends.entries()) {
        let score = rank * .35;
        for (const positions of samples) {
          const a = arrowAnchor(source, positions), b = arrowAnchor(target, positions);
          score += flowCurve(a,b,side,width,height,[...positions.values()],bend).score;
        }
        if (score < cost) { best = bend; cost = score; }
        if (!cost) break;
      }
      return best;
    });
  }

  function drawFlow(context, step, positions, opacity, width, height) {
    if (!opacity) return;
    for (const [number, [source, target]] of step.arrows.entries()) {
      const a = arrowAnchor(source, positions);
      const b = arrowAnchor(target, positions);
      const distance = Math.hypot(b.x - a.x, b.y - a.y);
      const visibility = Math.min(a.opacity, b.opacity);
      if (distance < 6 || visibility < .008) continue;
      const side = step.curveSides?.[number] ?? (number % 2 ? -1 : 1);
      const { start, end, control } = flowCurve(a, b, side, width, height, [...positions.values()], step.bends?.[number]);
      context.save();
      context.globalAlpha = opacity * visibility;
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.quadraticCurveTo(control.x, control.y, end.x, end.y);
      context.strokeStyle = '#f7fbf8';
      context.lineWidth = 4.5;
      context.stroke();
      context.strokeStyle = arrowColor;
      context.lineWidth = 2.2;
      context.stroke();

      context.fillStyle = arrowColor;
      if (a.rx && !step.oneElectron) {
        const [px, py] = normal(start, control);
        for (const offset of [-2.35, 2.35]) {
          context.beginPath();
          context.arc(start.x + offset * px, start.y + offset * py, 1.55, 0, 2 * Math.PI);
          context.fill();
        }
      }
      const angle = Math.atan2(end.y - control.y, end.x - control.x);
      context.beginPath();
      context.moveTo(end.x, end.y);
      if (step.oneElectron) {
        context.lineTo(end.x - 9 * Math.cos(angle + .51), end.y - 9 * Math.sin(angle + .51));
        context.stroke();
      } else {
        for (const side of [-1, 1]) {
          context.lineTo(end.x - 9 * Math.cos(angle + side * .42), end.y - 9 * Math.sin(angle + side * .42));
        }
        context.closePath();
        context.fill();
      }
      context.restore();
    }
  }

  return { fit, labelSize, clearAngle, placeLabels, drawLeaders, drawFlow, steadyBends, normal, piOffset };
})();
