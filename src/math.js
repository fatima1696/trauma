/**
 * Core deterministic math, easing, 2-bone IK, and Canvas 2D vector helpers.
 * Zero Date.now() or frame-delta dependencies — strictly pure functions of `t`.
 */

export function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function easeInOutCubic(x) {
  const t = clamp(x, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutCubic(x) {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

export function easeInCubic(x) {
  const t = clamp(x, 0, 1);
  return t * t * t;
}

export function easeOutQuart(x) {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 4);
}

export function easeOutBack(x, overshoot = 1.45) {
  const t = clamp(x, 0, 1);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + overshoot * Math.pow(t - 1, 2);
}

export function smoothRange(t0, t1, t) {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return easeInOutCubic(clamp((t - t0) / (t1 - t0), 0, 1));
}

export function linearRange(t0, t1, t) {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return clamp((t - t0) / (t1 - t0), 0, 1);
}

export function pulseWindow(t0, t1, t, fade = 0.28) {
  const enter = smoothRange(t0, t0 + fade, t);
  const exit = 1 - smoothRange(t1 - fade, t1, t);
  return clamp(enter * exit, 0, 1);
}

export function resetShadow(ctx) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

export function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function hexToRgba(hex, alpha = 1) {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

/**
 * Gravity-aware 2-bone analytic IK solver with foreshortening support.
 * Selects the natural outward/downward elbow bend so arms never snap backwards.
 */
export function solveTwoBoneIK(sx, sy, tx, ty, L1, L2, outwardSign = 1) {
  const dx = tx - sx;
  const dy = ty - sy;
  const rawDist = Math.hypot(dx, dy) || 0.001;
  const maxReach = (L1 + L2) * 0.992;
  const minReach = Math.abs(L1 - L2) + 4;
  const d = clamp(rawDist, minReach, maxReach);

  const ux = dx / rawDist;
  const uy = dy / rawDist;
  const wx = sx + ux * d;
  const wy = sy + uy * d;

  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

  // Two candidate elbows
  const px1 = -uy;
  const py1 = ux;
  const e1x = sx + (ux * cosA + px1 * sinA) * L1;
  const e1y = sy + (uy * cosA + py1 * sinA) * L1;

  const e2x = sx + (ux * cosA - px1 * sinA) * L1;
  const e2y = sy + (uy * cosA - py1 * sinA) * L1;

  // Score candidates: strong downward gravity preference + outward side clearance
  const score1 = (e1y - sy) * 1.35 + (e1x - sx) * outwardSign * 0.45;
  const score2 = (e2y - sy) * 1.35 + (e2x - sx) * outwardSign * 0.45;

  if (score1 >= score2) {
    return { elbowX: e1x, elbowY: e1y, wristX: wx, wristY: wy };
  }
  return { elbowX: e2x, elbowY: e2y, wristX: wx, wristY: wy };
}

/**
 * Apply multi-plane parallax transform around canvas center (540, 960).
 * depthFactor = 0.55 (distant background), 1.0 (midground subject), 1.48 (foreground frame).
 */
export function applyParallaxCamera(ctx, cam, depthFactor = 1.0) {
  const panX = (cam.panX || 0) * depthFactor;
  const panY = (cam.panY || 0) * depthFactor;
  const zoomDelta = (cam.zoom || 1) - 1;
  const scale = Math.max(0.4, 1 + zoomDelta * depthFactor);
  const roll = (cam.roll || 0) * (0.4 + 0.6 * depthFactor);

  ctx.translate(540 - panX, 960 - panY);
  if (Math.abs(roll) > 0.0001) ctx.rotate(roll);
  ctx.scale(scale, scale);
  ctx.translate(-540, -960);
}
