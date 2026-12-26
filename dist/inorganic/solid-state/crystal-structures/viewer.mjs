const palettes = {
  corner: ['#d4f3e7', '#59aa94', '#216858'],
  face: ['#dbeef7', '#83b5d0', '#386782'],
  interior: ['#fff0c8', '#dea86a', '#95581e'],
  center: ['#ffe2d9', '#d78978', '#963f30'],
  plane: ['#d4f3e7', '#59aa94', '#216858'],
  above: ['#fff0c8', '#dea86a', '#95581e'],
  below: ['#eee7ff', '#ac9bce', '#65508c'],
  A: ['#d4f3e7', '#59aa94', '#216858'],
  B: ['#fff0c8', '#dea86a', '#95581e'],
  C: ['#eee7ff', '#ac9bce', '#65508c'],
  opening: ['#fff7c3', '#e5bb43', '#936818'],
};

const strokes = {
  cell: ['#4d796d', 1.55, []],
  context: ['#9eb7ab', 1, []],
  bond: ['#614e39', 2.2, []],
  guide: ['#a35c24', 3, []],
  neighbor: ['#7e735f', 1.35, [4, 4]],
};

export function attachViewer(canvas, {yaw: initialYaw = -.58, tilt: initialTilt = .38} = {}) {
  const context = canvas.getContext('2d');
  let scene;
  let frame = 0;
  const orientation = globalThis.createScreenRotation();
  let yaw = initialYaw;
  let tilt = initialTilt;

  function draw() {
    frame = 0;
    if (!scene || !context) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const marginFactor = window.matchMedia('(max-width: 37rem)').matches ? .48 : .455;
    const scale = Math.min(width, height) * marginFactor / scene.extent;
    const cosYaw = Math.cos(yaw);
    const sinYaw = Math.sin(yaw);
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);

    function project(point) {
      const [x, y, z] = point.map((value, axis) => value - scene.center[axis]);
      const across = x * cosYaw - y * sinYaw;
      const forward = x * sinYaw + y * cosYaw;
      const q = orientation.apply(across, forward*sinTilt - z*cosTilt, z*sinTilt + forward*cosTilt);
      return { x: width / 2 + q.x * scale, y: height / 2 + q.y * scale, depth:q.depth };
    }

    context.lineCap = 'round';
    for (const {from, to, kind, muted} of scene.lines) {
      const start = project(from);
      const end = project(to);
      const [color, thickness, dash] = strokes[kind];
      context.globalAlpha = muted ? .2 : 1;
      context.strokeStyle = color;
      context.lineWidth = thickness;
      context.setLineDash(dash);
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.stroke();
    }

    context.setLineDash([]);
    context.lineWidth = 1;
    const projected = scene.atoms.map(item => ({...item, ...project(item.point)}));
    projected.sort((a, b) => a.depth - b.depth);
    for (const item of projected) {
      const radius = item.radius * scale;
      const colors = palettes[item.group];
      const gradient = context.createRadialGradient(
        item.x - radius * .3, item.y - radius * .36, radius * .06,
        item.x, item.y, radius,
      );
      gradient.addColorStop(0, colors[0]);
      gradient.addColorStop(.61, colors[1]);
      gradient.addColorStop(1, colors[2]);
      context.globalAlpha = item.muted ? .25 : 1;
      context.fillStyle = gradient;
      context.strokeStyle = colors[2];
      context.beginPath();
      context.arc(item.x, item.y, radius, 0, 2 * Math.PI);
      context.fill();
      context.stroke();
      if (item.label && !item.muted) {
        const fontSize = Math.max(10, Math.min(16, radius * .91));
        context.font = '700 ' + fontSize + 'px system-ui, sans-serif';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.lineWidth = 2.5;
        context.strokeStyle = '#f9fffbdd';
        context.fillStyle = '#183e35';
        context.strokeText(item.label, item.x, item.y);
        context.fillText(item.label, item.x, item.y);
        context.lineWidth = 1;
      }
    }
    context.globalAlpha = 1;
  }

  function queueDraw() {
    if (!frame) frame = window.requestAnimationFrame(draw);
  }

  function setScene(next, {touching = false, atomScale = .34} = {}) {
    const center = [0, 1, 2].map(axis => {
      const coordinates = next.atoms.map(item => item.point[axis]);
      return (Math.min(...coordinates) + Math.max(...coordinates)) / 2;
    });
    const radius = next.contactRadius * (touching ? 1 : atomScale);
    const atoms = next.atoms.map(item => ({...item, radius: item.radius ?? radius}));
    const distanceFromCenter = point => Math.hypot(...point.map((value, axis) => value - center[axis]));
    const extent = Math.max(
      ...atoms.map(item => distanceFromCenter(item.point) + item.radius),
      ...next.lines.flatMap(edge => [distanceFromCenter(edge.from), distanceFromCenter(edge.to)]),
    );
    scene = {...next, atoms, center, extent};
    queueDraw();
  }

  function setView(nextYaw, nextTilt) {
    orientation.reset();
    yaw = nextYaw;
    tilt = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, nextTilt));
    queueDraw();
  }

  globalThis.attachModelRotation(canvas, (horizontal, vertical, roll) => {
    orientation.turn(horizontal, vertical, roll);
    queueDraw();
  });
  new ResizeObserver(queueDraw).observe(canvas);

  return {setScene, setView, reset: () => setView(initialYaw, initialTilt)};
}
