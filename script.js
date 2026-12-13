const canvas = document.getElementById('bouquetCanvas');
const ctx = canvas.getContext('2d');
const messageOverlay = document.getElementById('messageOverlay');
const recipientDisplay = document.getElementById('recipientDisplay');
const noteDisplay = document.getElementById('noteDisplay');
const recipientInput = document.getElementById('recipientInput');
const noteInput = document.getElementById('noteInput');
const personalizeDrawer = document.getElementById('personalizeDrawer');
const windowActions = document.getElementById('windowActions');
const showControlsBtn = document.getElementById('showControlsBtn');
const copyFeedback = document.getElementById('copyFeedback');

let animationId = null;
let startTime = null;

function loadFromURL() {
  const params = new URLSearchParams(window.location.search);
  const to = params.get('to');
  const msg = params.get('msg');
  if (to) {
    recipientInput.value = to;
    recipientDisplay.textContent = to;
  }
  if (msg) {
    noteInput.value = msg;
    noteDisplay.textContent = msg;
  }
}

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
}

function easeOutBack(t) {
  const x = Math.min(Math.max(t, 0), 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

const stems = [
  { x0: 0, y0: 40, cx: -65, cy: -80, x1: -85, y1: -175, delay: 0.6, dur: 1.4 },
  { x0: 0, y0: 40, cx: -28, cy: -100, x1: -36, y1: -210, delay: 0.75, dur: 1.4 },
  { x0: 0, y0: 40, cx: 8, cy: -110, x1: 6, y1: -225, delay: 0.85, dur: 1.4 },
  { x0: 0, y0: 40, cx: 42, cy: -95, x1: 52, y1: -200, delay: 0.95, dur: 1.4 },
  { x0: 0, y0: 40, cx: 72, cy: -75, x1: 90, y1: -165, delay: 1.05, dur: 1.4 },
  { x0: 0, y0: 40, cx: -48, cy: -60, x1: -58, y1: -135, delay: 1.15, dur: 1.3 },
  { x0: 0, y0: 40, cx: 48, cy: -60, x1: 60, y1: -135, delay: 1.25, dur: 1.3 }
];

const leaves = [
  { x: -45, y: -95, angle: -0.7, scale: 1.0, delay: 1.4 },
  { x: 48, y: -90, angle: 0.75, scale: 1.0, delay: 1.5 },
  { x: -24, y: -135, angle: -0.55, scale: 0.9, delay: 1.65 },
  { x: 26, y: -140, angle: 0.6, scale: 0.9, delay: 1.75 },
  { x: -68, y: -130, angle: -0.85, scale: 0.85, delay: 1.85 },
  { x: 70, y: -125, angle: 0.85, scale: 0.85, delay: 1.95 }
];

const blooms = [
  { type: 'pink', x: -85, y: -175, size: 30, delay: 2.0 },
  { type: 'pink', x: 6, y: -225, size: 36, delay: 2.25 },
  { type: 'pink', x: 90, y: -165, size: 30, delay: 2.5 },
  { type: 'pink', x: -58, y: -135, size: 26, delay: 2.75 },
  { type: 'pink', x: 60, y: -135, size: 26, delay: 2.95 },
  { type: 'heart', x: -36, y: -210, size: 23, delay: 3.15 },
  { type: 'heart', x: 52, y: -200, size: 23, delay: 3.35 },
  { type: 'heart', x: -16, y: -165, size: 19, delay: 3.55 },
  { type: 'heart', x: 22, y: -168, size: 19, delay: 3.7 }
];

function drawKraftWrapBack(cx, cy, progress) {
  if (progress <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(progress, progress);

  ctx.beginPath();
  ctx.moveTo(-118, -145);
  ctx.lineTo(0, -188);
  ctx.lineTo(118, -145);
  ctx.lineTo(28, 118);
  ctx.lineTo(-28, 118);
  ctx.closePath();
  ctx.fillStyle = '#c89d72';
  ctx.fill();
  ctx.restore();
}

function drawStem(cx, cy, s, elapsed) {
  const t = easeOutCubic((elapsed - s.delay) / s.dur);
  if (t <= 0) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.strokeStyle = '#5c8a58';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';

  const steps = 30;
  const maxStep = Math.floor(steps * t);
  for (let i = 0; i <= maxStep; i++) {
    const u = i / steps;
    const px = (1 - u) * (1 - u) * s.x0 + 2 * (1 - u) * u * s.cx + u * u * s.x1;
    const py = (1 - u) * (1 - u) * s.y0 + 2 * (1 - u) * u * s.cy + u * u * s.y1;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function drawLeaf(cx, cy, l, elapsed) {
  const t = easeOutBack((elapsed - l.delay) / 0.8);
  if (t <= 0) return;

  ctx.save();
  ctx.translate(cx + l.x, cy + l.y);
  ctx.rotate(l.angle);
  ctx.scale(l.scale * t, l.scale * t);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(16, -16, 36, 0);
  ctx.quadraticCurveTo(16, 16, 0, 0);
  ctx.fillStyle = '#6da068';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(30, 0);
  ctx.strokeStyle = '#4e7a4a';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawPinkFlower(cx, cy, b, elapsed) {
  const t = easeOutBack((elapsed - b.delay) / 0.95);
  if (t <= 0) return;

  ctx.save();
  ctx.translate(cx + b.x, cy + b.y);
  ctx.scale(t, t);

  const outerPetals = 8;
  for (let i = 0; i < outerPetals; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / outerPetals);
    ctx.beginPath();
    ctx.ellipse(0, -b.size * 0.58, b.size * 0.36, b.size * 0.56, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f6a5b8';
    ctx.fill();
    ctx.restore();
  }

  const innerPetals = 6;
  for (let i = 0; i < innerPetals; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / innerPetals + 0.35);
    ctx.beginPath();
    ctx.ellipse(0, -b.size * 0.38, b.size * 0.28, b.size * 0.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#eb7593';
    ctx.fill();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, b.size * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd166';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(-b.size * 0.06, -b.size * 0.06, b.size * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3b0';
  ctx.fill();
  ctx.restore();
}

function drawHeartBloom(cx, cy, b, elapsed) {
  const t = easeOutBack((elapsed - b.delay) / 0.9);
  if (t <= 0) return;

  ctx.save();
  ctx.translate(cx + b.x, cy + b.y);
  ctx.scale(t, t);

  const s = b.size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.45);
  ctx.bezierCurveTo(-s * 1.1, -s * 0.25, -s * 0.55, -s * 1.05, 0, -s * 0.42);
  ctx.bezierCurveTo(s * 0.55, -s * 1.05, s * 1.1, -s * 0.25, 0, s * 0.45);
  ctx.closePath();

  const grad = ctx.createRadialGradient(-s * 0.2, -s * 0.35, 2, 0, 0, s);
  grad.addColorStop(0, '#ffe885');
  grad.addColorStop(1, '#f4b942');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(-s * 0.26, -s * 0.36, s * 0.14, s * 0.08, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fill();
  ctx.restore();
}

function drawKraftWrapFront(cx, cy, progress) {
  if (progress <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(progress, progress);

  // Left fold
  ctx.beginPath();
  ctx.moveTo(-118, -145);
  ctx.lineTo(15, -35);
  ctx.lineTo(-28, 118);
  ctx.closePath();
  ctx.fillStyle = '#dcb589';
  ctx.fill();

  // Right fold
  ctx.beginPath();
  ctx.moveTo(118, -145);
  ctx.lineTo(-12, -35);
  ctx.lineTo(28, 118);
  ctx.closePath();
  ctx.fillStyle = '#e6c39c';
  ctx.fill();

  // Pink ribbon band
  ctx.beginPath();
  ctx.moveTo(-46, 22);
  ctx.lineTo(46, 22);
  ctx.lineTo(40, 38);
  ctx.lineTo(-40, 38);
  ctx.closePath();
  ctx.fillStyle = '#f28ca3';
  ctx.fill();

  // Left bow loop
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.bezierCurveTo(-34, 6, -44, 48, 0, 32);
  ctx.fillStyle = '#f6a1b5';
  ctx.fill();

  // Right bow loop
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.bezierCurveTo(34, 6, 44, 48, 0, 32);
  ctx.fillStyle = '#f6a1b5';
  ctx.fill();

  // Ribbon tails
  ctx.beginPath();
  ctx.moveTo(-4, 34);
  ctx.lineTo(-22, 68);
  ctx.lineTo(-10, 66);
  ctx.lineTo(0, 36);
  ctx.fillStyle = '#e87a94';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(4, 34);
  ctx.lineTo(22, 68);
  ctx.lineTo(10, 66);
  ctx.lineTo(0, 36);
  ctx.fillStyle = '#e87a94';
  ctx.fill();

  // Center knot
  ctx.beginPath();
  ctx.arc(0, 30, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#df6884';
  ctx.fill();

  ctx.restore();
}

function render(now) {
  if (!startTime) startTime = now;
  const elapsed = (now - startTime) / 1000;

  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h * 0.63;

  const wrapProgress = easeOutBack(elapsed / 0.85);

  drawKraftWrapBack(cx, cy, wrapProgress);
  stems.forEach(s => drawStem(cx, cy, s, elapsed));
  leaves.forEach(l => drawLeaf(cx, cy, l, elapsed));
  drawKraftWrapFront(cx, cy, wrapProgress);

  blooms.forEach(b => {
    if (b.type === 'pink') drawPinkFlower(cx, cy, b, elapsed);
    else drawHeartBloom(cx, cy, b, elapsed);
  });

  if (elapsed >= 4.2 && !messageOverlay.classList.contains('visible')) {
    messageOverlay.classList.add('visible');
  }

  if (elapsed < 5.5) {
    animationId = requestAnimationFrame(render);
  }
}

function startAnimation() {
  if (animationId) cancelAnimationFrame(animationId);
  messageOverlay.classList.remove('visible');
  startTime = null;
  animationId = requestAnimationFrame(render);
}

document.getElementById('replayBtn').addEventListener('click', startAnimation);

document.getElementById('personalizeToggle').addEventListener('click', () => {
  copyFeedback.textContent = '';
  personalizeDrawer.classList.toggle('hidden');
});

document.getElementById('closeDrawerBtn').addEventListener('click', () => {
  personalizeDrawer.classList.add('hidden');
});

document.getElementById('applyBtn').addEventListener('click', () => {
  recipientDisplay.textContent = recipientInput.value.trim();
  noteDisplay.textContent = noteInput.value.trim() || "Flowers might fade, but this won't — just as my love for you ♥";
  personalizeDrawer.classList.add('hidden');
  startAnimation();
});

document.getElementById('copyLinkBtn').addEventListener('click', () => {
  const url = new URL(window.location.href);
  const toVal = recipientInput.value.trim();
  const msgVal = noteInput.value.trim();
  if (toVal) url.searchParams.set('to', toVal);
  else url.searchParams.delete('to');
  if (msgVal) url.searchParams.set('msg', msgVal);
  else url.searchParams.delete('msg');

  navigator.clipboard.writeText(url.toString()).then(() => {
    copyFeedback.textContent = 'Shareable link copied!';
  }).catch(() => {
    copyFeedback.textContent = 'Link updated in address bar — copy it from there!';
  });
  window.history.replaceState({}, '', url);
});

document.getElementById('hideControlsBtn').addEventListener('click', () => {
  windowActions.classList.add('hidden');
  showControlsBtn.classList.remove('hidden');
});

showControlsBtn.addEventListener('click', () => {
  windowActions.classList.remove('hidden');
  showControlsBtn.classList.add('hidden');
});

window.addEventListener('resize', () => {
  resizeCanvas();
  startAnimation();
});

loadFromURL();
resizeCanvas();
startAnimation();
