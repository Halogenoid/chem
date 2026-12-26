'use strict';

function attachModelRotation(canvas, rotate) {
  const hint = canvas.parentElement.querySelector('.rotation-hint');
  // A narrow desktop window still has a mouse. Follow the primary pointer
  // initially, then the device actually used on convertible computers.
  const coarse = window.matchMedia('(pointer: coarse)');
  function showHint(touch) {
    const message = touch
      ? '2本指で回転\nひねって面内回転'
      : '左ドラッグで回転\n2本指の横移動で面内回転';
    if (hint.textContent !== message) hint.textContent = message;
  }
  hint.title = 'Shift キーを押しながら左右にドラッグしても面内回転できます。';
  showHint(coarse.matches);
  coarse.addEventListener?.('change', event => showHint(event.matches));

  const sensitivity = .009;
  let pointerDrag = null;
  const dragFrom = (previous, next, roll = 0) => {
    const dx = (next.x - previous.x) * sensitivity;
    const dy = (next.y - previous.y) * sensitivity;
    if (dx || dy || roll) rotate(dx, dy, roll);
  };

  canvas.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse') showHint(false);
    if (event.pointerType === 'touch' || event.button !== 0 || pointerDrag) return;
    canvas.setPointerCapture(event.pointerId);
    pointerDrag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', event => {
    if (pointerDrag?.id !== event.pointerId) return;
    if (!(event.buttons & 1)) {
      endPointerDrag(event);
      return;
    }
    const next = { id: event.pointerId, x: event.clientX, y: event.clientY };
    if (event.shiftKey) rotate(0, 0, (next.x - pointerDrag.x) * sensitivity);
    else dragFrom(pointerDrag, next);
    pointerDrag = next;
  });
  function endPointerDrag(event) {
    if (pointerDrag?.id !== event.pointerId) return;
    pointerDrag = null;
    canvas.classList.remove('dragging');
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, endPointerDrag);
  }

  // Track the midpoint and angle independently. TouchList order can change.
  let pair = null;
  let touching = false;
  let gestureAngle = null;
  function fingers(event) {
    if (event.touches.length !== 2 || event.targetTouches.length !== 2) return null;
    let [a, b] = event.targetTouches;
    if (a.identifier > b.identifier) [a, b] = [b, a];
    const vx = b.clientX - a.clientX, vy = b.clientY - a.clientY;
    return {
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2,
      vx, vy, span: Math.hypot(vx, vy)
    };
  }
  function resetTouches(event) {
    touching = event.targetTouches.length > 0;
    gestureAngle = null;
    pair = event.type === 'touchcancel' ? null : fingers(event);
    if (pair && event.cancelable) event.preventDefault();
  }
  canvas.addEventListener('touchstart', event => {
    showHint(true);
    resetTouches(event);
  }, { passive: false });
  canvas.addEventListener('touchmove', event => {
    if (!pair) return;
    const next = fingers(event);
    if (next && event.cancelable) {
      event.preventDefault();
      // Signed angle between successive finger vectors, including across ±π.
      const roll = Math.min(pair.span, next.span) < 12 ? 0 : Math.atan2(
        pair.vx * next.vy - pair.vy * next.vx,
        pair.vx * next.vx + pair.vy * next.vy
      );
      dragFrom(pair, next, roll);
    }
    pair = next;
  }, { passive: false });
  for (const type of ['touchend', 'touchcancel']) {
    canvas.addEventListener(type, resetTouches, { passive: false });
  }

  // WebKit reports trackpad twists in degrees since gesturestart. Touchscreens
  // can fire both APIs for the same action, so direct touches take precedence.
  canvas.addEventListener('gesturestart', event => {
    if (!touching) gestureAngle = event.rotation ?? 0;
  });
  canvas.addEventListener('gesturechange', event => {
    if (touching || gestureAngle === null || !Number.isFinite(event.rotation)) return;
    const delta = (event.rotation - gestureAngle) * Math.PI / 180;
    gestureAngle = event.rotation;
    if (!delta) return;
    event.preventDefault();
    rotate(0, 0, delta);
  }, { passive: false });
  canvas.addEventListener('gestureend', () => { gestureAngle = null; });

  // Horizontal trackpad scroll also works on browsers without rotation events.
  canvas.addEventListener('wheel', event => {
    if (touching || gestureAngle !== null || event.ctrlKey || event.metaKey ||
        Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientWidth : 1;
    rotate(0, 0, -event.deltaX * unit * sensitivity);
  }, { passive: false });

  const keys = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] };
  canvas.addEventListener('keydown', event => {
    const offset = keys[event.key];
    if (!Array.isArray(offset)) return;
    event.preventDefault();
    if (event.shiftKey && offset[0]) rotate(0, 0, offset[0]);
    else rotate(...offset);
  });
}

// Camera-space basis: right, down, towards the observer. Rotate about the
// screen axis perpendicular to each drag, even after turning upside down.
// All viewers supply their own preset transform BEFORE this rotation.
function createScreenRotation() {
  let rows;
  function reset() { rows = [[1,0,0],[0,1,0],[0,0,1]]; }
  reset();
  function turn(dx, dy, roll = 0) {
    const angle = Math.hypot(dx, dy);
    if (angle) orbit(dx, dy, angle);
    if (roll) {
      // Screen y increases downward, so positive angles turn clockwise.
      const [right, down] = rows;
      const c = Math.cos(roll), s = Math.sin(roll);
      for (let i = 0; i < 3; i++) {
        const x = right[i], y = down[i];
        right[i] = c * x - s * y;
        down[i] = s * x + c * y;
      }
    }
  }
  function orbit(dx, dy, angle) {
    const u = dx / angle, v = dy / angle, c = Math.cos(angle), s = Math.sin(angle);
    const [right,down,near] = rows;
    for (let i = 0; i < 3; i++) {
      const along = right[i]*u + down[i]*v;
      const change = (c-1)*along + s*near[i];
      right[i] += u*change;
      down[i] += v*change;
      near[i] = c*near[i] - s*along;
    }
  }
  function apply(x,y,depth) {
    const dot = row => row[0]*x + row[1]*y + row[2]*depth;
    return {x:dot(rows[0]), y:dot(rows[1]), depth:dot(rows[2])};
  }
  return {apply,turn,reset};
}
