// egg alone .com Replicated Logic
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

// The exact bezier coordinates representing the egg white shape from Config.js
const eggPath = [
  -254.2, 374.5, -343.6, 343.6, -412.5, 287.4, -481.5, 231.1, -519.3, 158.2,
  -558.5, 82.7, -558.5, 0, -558.5, -82.7, -519.3, -158.2, -481.5, -231.1,
  -412.5, -287.3, -343.6, -343.6, -254.2, -374.5, -161.6, -406.4, -60.2, -406.4,
  42.5, -406.4, 152.6, -374.9, 261.7, -343.6, 352.4, -288.7, 447, -231.3,
  500.5, -160.4, 558.5, -83.6, 558.5, -2.6, 558.5, 78.4, 500.5, 156,
  447, 227.7, 352.4, 286.1, 261.6, 342.1, 152.6, 374.1, 42.4, 406.4,
  -60.2, 406.4, -161.6, 406.4, -254.2, 374.5
];

// State Variables
let rotation = Math.random() * 360; // Start at random rotation like the original site
let isDragging = false;
let isPlaying = true;
let direction = 1; // 1 = Clockwise, -1 = Counter-clockwise
const autoSpeed = 30; // Degrees per second (matches 0.5 degrees per frame at 60fps)

// Dimensions
let width = window.innerWidth;
let height = window.innerHeight;
let dpr = window.devicePixelRatio || 1;

// Drag Physics State
let startAngle = 0;
let baseRotation = 0;

// Momentum physics state
let lastPointerTime = 0;
let lastPointerRotation = 0;
let dragVelocity = 0; // degrees per second
let momentumVelocity = 0; // degrees per second
const DECAY_FACTOR = 0.96; // how fast the spin slows down (friction)
const MOMENTUM_THRESHOLD = 5; // minimum velocity to keep spin active

// Generate polygon points from path to compute bounding box on rotation
const polygonPoints = getEggPolygon(eggPath);

/**
 * Interpolates quadratic bezier points to approximate the egg's boundary polygon
 */
function getEggPolygon(path) {
  const points = [];
  const n = path.length;
  for (let i = 0; i < n - 4; i += 4) {
    const x0 = path[i];
    const y0 = path[i+1];
    const x1 = path[i+2];
    const y1 = path[i+3];
    const x2 = path[i+4];
    const y2 = path[i+5];
    
    // Estimate segment length for density calculation
    const dx1 = x1 - x0, dy1 = y1 - y0;
    const dx2 = x2 - x1, dy2 = y2 - y1;
    const approxLen = Math.sqrt(dx1*dx1 + dy1*dy1) + Math.sqrt(dx2*dx2 + dy2*dy2);
    
    // Interpolate points
    const steps = Math.max(15, Math.ceil(approxLen / 8));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const mt = 1 - t;
      const x = mt * mt * x0 + 2 * mt * t * x1 + t * t * x2;
      const y = mt * mt * y0 + 2 * mt * t * y1 + t * t * y2;
      points.push({ x, y });
    }
  }
  return points;
}

/**
 * Returns the axis-aligned bounding box of the polygon when rotated by angleDegrees
 */
function getRotatedBoundingBox(points, angleDegrees) {
  const angleRad = (angleDegrees * Math.PI) / 180;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  
  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    // Rotate point around local origin (0, 0)
    const rx = pt.x * cos - pt.y * sin;
    const ry = pt.x * sin + pt.y * cos;
    
    if (rx < minX) minX = rx;
    if (rx > maxX) maxX = rx;
    if (ry < minY) minY = ry;
    if (ry > maxY) maxY = ry;
  }
  
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY
  };
}

/**
 * Draws the egg white shape on canvas
 */
function drawEggWhite(ctx, path) {
  ctx.beginPath();
  ctx.moveTo(path[0], path[1]);
  for (let i = 2; i < path.length; i += 4) {
    ctx.quadraticCurveTo(path[i], path[i+1], path[i+2], path[i+3]);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws the egg yolk circle on canvas
 */
function drawYolk(ctx) {
  ctx.beginPath();
  // Center is at (-80, 6.4), radius is 220
  ctx.arc(-80, 6.4, 220, 0, 2 * Math.PI);
  ctx.fill();
}

/**
 * Normalizes an angle to be within [0, 360) range
 */
function normalizeAngle(angle) {
  return ((angle % 360) + 360) % 360;
}

/**
 * Calculates the shortest path between two angles (handling 0/360 boundary)
 */
function getAngleDifference(a, b) {
  let diff = a - b;
  while (diff < -180) diff += 360;
  while (diff > 180) diff -= 360;
  return diff;
}

/**
 * Resize handler that scales canvas with devicePixelRatio
 */
function handleResize() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = window.devicePixelRatio || 1;
  
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  
  // Update canvas style for layout sizing
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
}

window.addEventListener('resize', handleResize);
handleResize();

/**
 * Main animation loop
 */
let lastFrameTime = performance.now();

function animate(currentTime) {
  const dt = Math.min((currentTime - lastFrameTime) / 1000, 0.1); // cap dt
  lastFrameTime = currentTime;

  if (isDragging) {
    momentumVelocity = 0;
  } else {
    if (Math.abs(momentumVelocity) > MOMENTUM_THRESHOLD) {
      // Physics-based spin decay (friction)
      momentumVelocity *= Math.pow(DECAY_FACTOR, dt * 60);
      rotation += momentumVelocity * dt;
      rotation = normalizeAngle(rotation);
    } else {
      momentumVelocity = 0;
      if (isPlaying) {
        // Automatic rotation (30 degrees/sec)
        rotation += direction * autoSpeed * dt;
        rotation = normalizeAngle(rotation);
      }
    }
  }

  // Draw frame
  render();

  requestAnimationFrame(animate);
}

/**
 * Render the current frame
 */
function render() {
  // Clear canvas with black
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Calculate bounding box of the rotated polygon in local coordinate space
  const rect = getRotatedBoundingBox(polygonPoints, rotation);
  
  // Calculate scaling factor to maximize either width or height of the viewport
  // If the rotated bounding box is taller relative to width than the screen, match height, otherwise match width.
  const canvasW = canvas.width;
  const canvasH = canvas.height;
  
  const scale = (rect.width / rect.height) < (canvasW / canvasH) 
    ? (canvasH / rect.height) 
    : (canvasW / rect.width);
  
  // Calculate translation coordinates so that the rotated bounding box is centered
  const tx = (canvasW - rect.width * scale) / 2 - rect.x * scale;
  const ty = (canvasH - rect.height * scale) / 2 - rect.y * scale;
  
  ctx.save();
  
  // Translate to center the egg
  ctx.translate(tx, ty);
  ctx.scale(scale, scale);
  
  // Rotate around the local origin (0, 0)
  ctx.rotate((rotation * Math.PI) / 180);
  
  // Draw egg white (White)
  ctx.fillStyle = '#FFFFFF';
  drawEggWhite(ctx, eggPath);
  
  // Draw yolk (Yellow)
  ctx.fillStyle = '#FFFF00';
  drawYolk(ctx);
  
  ctx.restore();
}

// Start animation loop
requestAnimationFrame(animate);

/**
 * Pointer Event Handlers for Dragging
 */
function handlePointerDown(e) {
  isDragging = true;
  momentumVelocity = 0;
  
  const clientX = e.clientX || (e.touches && e.touches[0].clientX);
  const clientY = e.clientY || (e.touches && e.touches[0].clientY);
  
  // Center is the canvas center
  const screenCenterX = width / 2;
  const screenCenterY = height / 2;
  
  // Calculate starting pointer angle relative to center
  const radians = Math.atan2(clientY - screenCenterY, clientX - screenCenterX);
  startAngle = radians * (180 / Math.PI);
  baseRotation = rotation;
  
  // Physics tracking
  lastPointerTime = performance.now();
  lastPointerRotation = rotation;
  dragVelocity = 0;
  
  if (e.type === 'touchstart') {
    e.preventDefault();
  }
}

function handlePointerMove(e) {
  if (!isDragging) return;
  
  const clientX = e.clientX || (e.touches && e.touches[0] && e.touches[0].clientX);
  const clientY = e.clientY || (e.touches && e.touches[0] && e.touches[0].clientY);
  
  if (clientX === undefined || clientY === undefined) return;
  
  const screenCenterX = width / 2;
  const screenCenterY = height / 2;
  
  const radians = Math.atan2(clientY - screenCenterY, clientX - screenCenterX);
  const currentAngle = radians * (180 / Math.PI);
  
  const angleDiff = currentAngle - startAngle;
  
  const prevRotation = rotation;
  rotation = normalizeAngle(baseRotation + angleDiff);
  
  // Calculate instantaneous velocity
  const now = performance.now();
  const dt = (now - lastPointerTime) / 1000;
  
  if (dt > 0.005) {
    const rDiff = getAngleDifference(rotation, prevRotation);
    dragVelocity = rDiff / dt;
    lastPointerTime = now;
    lastPointerRotation = rotation;
  }
}

function handlePointerUp() {
  if (!isDragging) return;
  isDragging = false;
  
  const timeSinceLastMove = (performance.now() - lastPointerTime) / 1000;
  
  // If the release was quick, apply momentum
  if (timeSinceLastMove < 0.1 && Math.abs(dragVelocity) > 20) {
    momentumVelocity = Math.min(Math.max(dragVelocity, -1800), 1800); // Clamp peak speed
    direction = momentumVelocity > 0 ? 1 : -1;
  } else {
    momentumVelocity = 0;
  }
}

// Attach listeners
if (window.PointerEvent) {
  canvas.addEventListener('pointerdown', handlePointerDown);
  document.addEventListener('pointermove', handlePointerMove);
  document.addEventListener('pointerup', handlePointerUp);
  document.addEventListener('pointercancel', handlePointerUp);
} else {
  canvas.addEventListener('mousedown', handlePointerDown);
  document.addEventListener('mousemove', handlePointerMove);
  document.addEventListener('mouseup', handlePointerUp);
  
  canvas.addEventListener('touchstart', handlePointerDown, { passive: false });
  document.addEventListener('touchmove', handlePointerMove, { passive: false });
  document.addEventListener('touchend', handlePointerUp);
}
