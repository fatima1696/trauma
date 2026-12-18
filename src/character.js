/**
 * Richly Detailed 2.5D Editorial Vector Character System (src/character.js)
 *
 * Designed for high-life, non-repetitive character acting:
 * - Multi-layer hair (back volume + temple strands with head-turn inertia)
 * - Tailored layered clothing (stitched collar lapels, brass zipper, chest pocket, rolled cuffs, silver watch)
 * - Flush, expressive facial anatomy (dark irises with amber catchlight, upper lid creases,
 *   eye-saccade gaze offsets, asymmetric brows, subtle under-eye fatigue shading, zero white eyeball rings)
 * - Articulated 2-bone IK arms with sculpted multi-finger hand silhouettes & props
 * - Full seated, walking-stride, sofa-slump, and child-flashback poses
 */
import { clamp, drawRoundedRect, hexToRgba, lerp, resetShadow, solveTwoBoneIK } from './math.js';

const PALETTES = {
  maya: {
    skinLight: '#ecc6ab',
    skinMid: '#dca989',
    skinShadow: '#b88062',
    hairDark: '#1b1412',
    hairMid: '#2d211d',
    hairHighlight: '#4a362f',
    jacketLight: '#3c4a40',
    jacketMid: '#2b362e',
    jacketDark: '#1b231d',
    lapel: '#222c25',
    innerShirt: '#e7dcc8',
    pantsDark: '#191c21',
    pantsLight: '#23272f',
    shoe: '#2a201b',
    watchBand: '#495057',
    watchCase: '#d8dee9',
  },
  mayaChild: {
    skinLight: '#efd0b8',
    skinMid: '#dfb394',
    skinShadow: '#bc896b',
    hairDark: '#1c1513',
    hairMid: '#2f231e',
    hairHighlight: '#4a3730',
    jacketLight: '#49586b',
    jacketMid: '#364354',
    jacketDark: '#242e3b',
    lapel: '#2c3847',
    innerShirt: '#d8cfc2',
    pantsDark: '#1e222b',
    pantsLight: '#282e3a',
    shoe: '#3a322d',
  },
  marcus: {
    skinLight: '#e3b99c',
    skinMid: '#cf9d7e',
    skinShadow: '#a87559',
    hairDark: '#16181d',
    hairMid: '#252830',
    hairHighlight: '#3b404d',
    jacketLight: '#343c4c',
    jacketMid: '#252b37',
    jacketDark: '#171b24',
    lapel: '#1d222d',
    innerShirt: '#cfd6e0',
    pantsDark: '#14171f',
    pantsLight: '#1d212c',
    shoe: '#121317',
  },
  coworkerA: {
    skinLight: '#d9a482',
    skinMid: '#c48b67',
    skinShadow: '#9e6848',
    hairDark: '#181311',
    hairMid: '#29201c',
    hairHighlight: '#40322c',
    jacketLight: '#6b5344',
    jacketMid: '#544034',
    jacketDark: '#3b2c23',
    lapel: '#45342a',
    innerShirt: '#dfd5c7',
    pantsDark: '#1c2026',
    pantsLight: '#252a32',
    shoe: '#1b1815',
  },
  coworkerB: {
    skinLight: '#edd0ba',
    skinMid: '#dbb499',
    skinShadow: '#b5896d',
    hairDark: '#3b271c',
    hairMid: '#543828',
    hairHighlight: '#704c37',
    jacketLight: '#465763',
    jacketMid: '#34424c',
    jacketDark: '#232d35',
    lapel: '#2b3740',
    innerShirt: '#eae2d6',
    pantsDark: '#1b1e24',
    pantsLight: '#242931',
    shoe: '#1d1a18',
  },
};

export function drawDetailedCharacter(ctx, opts = {}) {
  const {
    role = 'maya',
    x = 540,
    y = 1200, // hip anchor Y
    scale = 1.0,
    time = 0,
    // Organic non-repetitive pose controls (driven progressively by shot timeline!)
    headTurn = 0, // -1 (facing left) .. 0 (front) .. +1 (facing right)
    headTilt = 0, // radians
    torsoLean = 0, // horizontal lean in px (unscaled)
    shoulderTension = 0, // 0 = relaxed shoulders, 1 = raised guarded shoulders
    breathDepth = 1.0,
    gazeX = 0, // -1 .. +1 eye saccade
    gazeY = 0, // -1 .. +1 vertical gaze
    lidOpen = 1.0, // 0 = closed, 1 = normal, 1.28 = hyper-alert wide
    fatigue = 0, // 0 .. 1 under-eye crescents
    expression = 'watchful', // 'watchful' | 'alert' | 'calm' | 'gentleSmile' | 'exhausted' | 'charmMask' | 'microTwitch' | 'speaking' | 'fearful'
    pose = 'standing', // 'standing' | 'seated' | 'walking' | 'bedHug'
    walkCycle = null, // explicit progressive phase (radians) when walking
    seatDir = 1, // 1 = knees right, -1 = knees left
    showLegs = true,
    viewerLeftHand = null,
    viewerRightHand = null,
    leftHandPose = 'relaxed', // 'relaxed' | 'open' | 'point' | 'cup' | 'fist' | 'blade'
    rightHandPose = 'relaxed',
    leftProp = null,
    rightProp = null,
    rimColor = '#f6c453',
    rimAlpha = 0.28,
    rimSide = 1, // 1 = right edge lit, -1 = left edge lit
    armArmor = 0, // 0..1 heavy iron forearm bracers metaphor (Shot 7)
  } = opts;

  const pal = PALETTES[role] || PALETTES.maya;
  const seed = role === 'maya' ? 0.7 : role === 'marcus' ? 2.4 : 4.1;

  // Natural asymmetrical breathing (slower inhale/exhale curve, never mechanical bounce)
  const breathCycle = Math.sin(time * 1.85 + seed) * 0.65 + Math.sin(time * 0.92 + seed) * 0.35;
  const breathY = breathCycle * 3.2 * breathDepth * scale;

  // Natural deterministic blink (aperiodic interval so blinks feel alive)
  const bPhase = (time + seed * 1.35) % 4.9;
  const autoBlink =
    bPhase > 4.68 && bPhase < 4.84 ? Math.sin(((bPhase - 4.68) / 0.16) * Math.PI) : 0;
  const effectiveLid = clamp(lidOpen * (1 - autoBlink * 0.95), 0.02, 1.32);

  const walkBob =
    pose === 'walking' && walkCycle !== null ? Math.abs(Math.sin(walkCycle)) * -11 * scale : 0;

  const hipX = x;
  const hipY = y + walkBob;
  const chestX = x + torsoLean * scale;
  const chestY =
    hipY - (role === 'mayaChild' ? 188 : 228) * scale + breathY - shoulderTension * 11 * scale;
  const neckBaseY = chestY - 24 * scale + shoulderTension * 5 * scale;
  const headX = chestX + headTurn * 10 * scale + torsoLean * 0.18 * scale;
  const headY = neckBaseY - (role === 'mayaChild' ? 78 : 88) * scale;

  ctx.save();

  // ==========================================================================
  // 1. LEGS (Standing, Walking Stride, Seated Booth/Sofa, or Bed-Hug)
  // ==========================================================================
  if (showLegs) {
    drawCharacterLegs(ctx, {
      pal,
      hipX,
      hipY,
      scale,
      pose,
      walkCycle: walkCycle ?? time * 4.2,
      seatDir,
      isChild: role === 'mayaChild',
    });
  }

  // ==========================================================================
  // 2. BACK HAIR VOLUME (Swings with slight counter-inertia behind shoulders)
  // ==========================================================================
  if (role === 'maya' || role === 'mayaChild' || role === 'coworkerB') {
    ctx.save();
    ctx.translate(headX - headTurn * 7 * scale, headY + 18 * scale);
    ctx.rotate(headTilt * 0.55 - headTurn * 0.04);
    ctx.scale(scale, scale);
    const bhGrad = ctx.createLinearGradient(0, -65, 0, 108);
    bhGrad.addColorStop(0, pal.hairMid);
    bhGrad.addColorStop(1, pal.hairDark);
    ctx.fillStyle = bhGrad;
    ctx.beginPath();
    ctx.moveTo(-66, -18);
    ctx.bezierCurveTo(-84, 34, -78, 88, -52, 106);
    ctx.quadraticCurveTo(0, 118, 54, 104);
    ctx.bezierCurveTo(78, 86, 82, 32, 66, -18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ==========================================================================
  // 3. LAYERED TORSO, COLLAR, LAPELS, ZIPPER & POCKET DETAILS
  // ==========================================================================
  drawTorsoAndJacket(ctx, {
    role,
    pal,
    hipX,
    hipY,
    chestX,
    chestY,
    scale,
    headTurn,
    shoulderTension,
    rimColor,
    rimAlpha,
    rimSide,
  });

  // ==========================================================================
  // 4. NECK, COLLARBONE SHADOW & EXPRESSIVE HEAD / FACE
  // ==========================================================================
  drawNeckAndHead(ctx, {
    role,
    pal,
    chestX,
    neckBaseY,
    headX,
    headY,
    scale,
    time,
    headTurn,
    headTilt,
    gazeX,
    gazeY,
    effectiveLid,
    fatigue,
    expression,
    rimColor,
    rimAlpha,
    rimSide,
  });

  // ==========================================================================
  // 5. ARTICULATED 2-BONE IK ARMS, CUFFS, WRISTWATCH & SCULPTED HANDS
  // ==========================================================================
  const shoulderSpan = (role === 'mayaChild' ? 54 : 66) * scale;
  const sLeftX = chestX - shoulderSpan + headTurn * 5 * scale;
  const sRightX = chestX + shoulderSpan + headTurn * 5 * scale;
  const sY = chestY - 8 * scale - shoulderTension * 8 * scale;

  // Default natural arm targets depend on pose (never stiff symmetry!)
  let defLeft = { x: chestX - 88 * scale, y: hipY + 12 * scale };
  let defRight = { x: chestX + 86 * scale, y: hipY + 16 * scale };
  if (pose === 'walking' && walkCycle !== null) {
    const swing = Math.sin(walkCycle);
    defLeft = {
      x: chestX - 42 * scale - swing * 48 * scale,
      y: hipY + 8 * scale - Math.abs(swing) * 12 * scale,
    };
    defRight = {
      x: chestX + 42 * scale + swing * 48 * scale,
      y: hipY + 8 * scale - Math.abs(swing) * 12 * scale,
    };
  } else if (pose === 'seated') {
    defLeft = { x: chestX - 58 * scale + seatDir * 24 * scale, y: hipY - 22 * scale };
    defRight = { x: chestX + 64 * scale + seatDir * 28 * scale, y: hipY - 24 * scale };
  } else if (pose === 'bedHug') {
    defLeft = { x: chestX + 18 * scale, y: hipY - 46 * scale };
    defRight = { x: chestX + 42 * scale, y: hipY - 38 * scale };
  }

  const tL = viewerLeftHand || defLeft;
  const tR = viewerRightHand || defRight;

  // Draw further arm first based on headTurn/facing so overlap depth is physically true
  const leftFirst = headTurn >= 0;
  const armConfigs = [
    {
      side: 'left',
      sx: sLeftX,
      sy: sY,
      tx: tL.x,
      ty: tL.y,
      outwardSign: -1,
      handPose: leftHandPose,
      prop: leftProp,
      hasWatch: role === 'maya',
    },
    {
      side: 'right',
      sx: sRightX,
      sy: sY,
      tx: tR.x,
      ty: tR.y,
      outwardSign: 1,
      handPose: rightHandPose,
      prop: rightProp,
      hasWatch: false,
    },
  ];
  const ordered = leftFirst ? armConfigs : [armConfigs[1], armConfigs[0]];

  for (const cfg of ordered) {
    drawArticulatedArm(ctx, {
      ...cfg,
      role,
      pal,
      scale,
      time,
      armArmor,
    });
  }

  ctx.restore();
}

function drawCharacterLegs(ctx, { pal, hipX, hipY, scale, pose, walkCycle, seatDir, isChild }) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.scale(scale, scale);

  const legLen = isChild ? 195 : 252;
  const legW = isChild ? 34 : 42;

  if (pose === 'seated') {
    // Thighs extending horizontally toward seatDir, knees bending down to floor
    for (const i of [-1, 1]) {
      const col = i === -1 ? pal.pantsDark : pal.pantsLight;
      const ox = i * 16;
      const kneeX = ox + seatDir * 118;
      const kneeY = 18 + i * 4;
      const ankleX = kneeX + seatDir * 10;
      const ankleY = legLen * 0.84;

      ctx.strokeStyle = col;
      ctx.lineWidth = legW;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ox, 12);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(ankleX, ankleY);
      ctx.stroke();

      drawShoe(ctx, ankleX, ankleY + 8, seatDir, pal.shoe);
    }
  } else if (pose === 'bedHug') {
    // Drawn-up knees hugged toward chest on bed edge
    for (const i of [-1, 1]) {
      const col = i === -1 ? pal.pantsDark : pal.pantsLight;
      const ox = i * 14;
      const kneeX = ox + 52 + i * 8;
      const kneeY = -68 + i * 5;
      const ankleX = ox + 78;
      const ankleY = 48;

      ctx.strokeStyle = col;
      ctx.lineWidth = legW * 0.92;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ox, 16);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(ankleX, ankleY);
      ctx.stroke();

      // Bare socks in childhood bedroom
      ctx.fillStyle = '#cfc5b6';
      drawRoundedRect(ctx, ankleX - 14, ankleY, 34, 18, 9);
      ctx.fill();
    }
  } else if (pose === 'walking') {
    // True 2-segment stride cycle (back leg first, front leg second)
    for (const i of [-1, 1]) {
      const phase = walkCycle + (i === -1 ? Math.PI : 0);
      const stride = Math.sin(phase);
      const lift = Math.max(0, -Math.cos(phase));
      const col = i === -1 ? pal.pantsDark : pal.pantsLight;

      const hipOffX = i * 14;
      const kneeX = hipOffX + stride * 46 + lift * 18;
      const kneeY = legLen * 0.48 - lift * 22;
      const ankleX = hipOffX + stride * 74 - lift * 16;
      const ankleY = legLen - lift * 28;

      ctx.strokeStyle = col;
      ctx.lineWidth = legW;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(hipOffX, 12);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(ankleX, ankleY);
      ctx.stroke();

      ctx.save();
      ctx.translate(ankleX, ankleY + 8);
      ctx.rotate(stride * 0.18);
      drawShoe(ctx, 0, 0, 1, pal.shoe);
      ctx.restore();
    }
  } else {
    // Grounded natural contrapposto stance
    for (const dir of [-1, 1]) {
      const lx = dir * 36;
      ctx.strokeStyle = dir === -1 ? pal.pantsDark : pal.pantsLight;
      ctx.lineWidth = legW;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, 12);
      ctx.lineTo(lx + dir * 4, legLen * 0.5);
      ctx.lineTo(lx + dir * 6, legLen);
      ctx.stroke();

      drawShoe(ctx, lx + dir * 6, legLen + 8, dir >= 0 ? 1 : -0.3, pal.shoe);
    }
  }

  ctx.restore();
}

function drawShoe(ctx, x, y, dirSign, color) {
  ctx.save();
  ctx.translate(x, y);
  const facing = dirSign >= 0 ? 1 : -1;
  ctx.scale(facing, 1);
  ctx.fillStyle = color;
  drawRoundedRect(ctx, -20, -10, 52, 23, 9);
  ctx.fill();
  // Crisp lighter rubber sole edge
  ctx.fillStyle = '#c8bfb2';
  drawRoundedRect(ctx, -20, 9, 52, 5, 2.5);
  ctx.fill();
  ctx.restore();
}

function drawTorsoAndJacket(
  ctx,
  { role, pal, hipX, hipY, chestX, chestY, scale, headTurn, shoulderTension, rimColor, rimAlpha, rimSide }
) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.scale(scale, scale);

  const dx = (chestX - hipX) / scale;
  const topY = (chestY - hipY) / scale - 22;
  const wTop = role === 'mayaChild' ? 54 : 68;
  const wWaist = role === 'mayaChild' ? 68 : 86;

  const jGrad = ctx.createLinearGradient(dx - wWaist, topY, dx + wWaist, 48);
  jGrad.addColorStop(0, pal.jacketLight);
  jGrad.addColorStop(0.55, pal.jacketMid);
  jGrad.addColorStop(1, pal.jacketDark);

  ctx.fillStyle = jGrad;
  ctx.beginPath();
  ctx.moveTo(-wWaist, 46);
  ctx.bezierCurveTo(-wWaist - 8, -55, dx - wTop - 24, topY + 38, dx - wTop, topY);
  ctx.quadraticCurveTo(dx, topY - 14 - shoulderTension * 6, dx + wTop, topY);
  ctx.bezierCurveTo(dx + wTop + 24, topY + 38, wWaist + 8, -55, wWaist, 46);
  ctx.closePath();
  ctx.fill();

  // Directional cinematic rim light along jacket silhouette
  if (rimAlpha > 0.03) {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = hexToRgba(rimColor, 0.5 * rimAlpha);
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (rimSide >= 0) {
      ctx.moveTo(dx + wTop - 4, topY);
      ctx.bezierCurveTo(dx + wTop + 22, topY + 38, wWaist + 6, -55, wWaist - 2, 46);
    } else {
      ctx.moveTo(dx - wTop + 4, topY);
      ctx.bezierCurveTo(dx - wTop - 22, topY + 38, -wWaist - 6, -55, -wWaist + 2, 46);
    }
    ctx.stroke();
    ctx.restore();
  }

  const centerShift = headTurn * 11;

  // Inner ribbed henley / dress shirt V-insert
  ctx.fillStyle = pal.innerShirt;
  ctx.beginPath();
  ctx.moveTo(dx - 28 + centerShift * 0.5, topY + 2);
  ctx.lineTo(dx + 28 + centerShift * 0.5, topY + 2);
  ctx.lineTo(dx + centerShift, topY + 114);
  ctx.closePath();
  ctx.fill();

  // Subtle ribbed shirt collar trim
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(dx - 22 + centerShift * 0.5, topY + 18);
  ctx.quadraticCurveTo(dx + centerShift * 0.6, topY + 30, dx + 22 + centerShift * 0.5, topY + 18);
  ctx.stroke();

  // Sculpted Jacket Notched Lapels
  ctx.fillStyle = pal.lapel;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dx + dir * 27 + centerShift * 0.5, topY + 1);
    ctx.lineTo(dx + dir * 54 + centerShift * 0.4, topY + 22);
    ctx.lineTo(dx + dir * 38 + centerShift * 0.6, topY + 56);
    ctx.lineTo(dx + dir * 48 + centerShift * 0.6, topY + 70);
    ctx.lineTo(dx + centerShift, topY + 118);
    ctx.closePath();
    ctx.fill();
  }

  // Center zipper track / blazer seam + utility pocket flap
  ctx.strokeStyle = role === 'maya' ? 'rgba(214, 184, 124, 0.42)' : 'rgba(0, 0, 0, 0.34)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(dx + centerShift, topY + 118);
  ctx.lineTo(centerShift * 0.4, 46);
  ctx.stroke();

  if (role === 'maya') {
    // Brass zipper pull tab
    ctx.fillStyle = '#d8b26e';
    drawRoundedRect(ctx, dx + centerShift - 3.5, topY + 122, 7, 15, 3);
    ctx.fill();

    // Left chest stitched utility pocket flap
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, dx - 58 + centerShift * 0.5, topY + 94, 36, 14, 4);
    ctx.stroke();
    drawRoundedRect(ctx, dx - 56 + centerShift * 0.5, topY + 96, 32, 42, 5);
    ctx.stroke();
  } else if (role === 'marcus') {
    // Sharp slate pocket square accent
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(dx + 32 + centerShift * 0.5, topY + 92);
    ctx.lineTo(dx + 46 + centerShift * 0.5, topY + 82);
    ctx.lineTo(dx + 54 + centerShift * 0.5, topY + 94);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawNeckAndHead(
  ctx,
  {
    role,
    pal,
    chestX,
    neckBaseY,
    headX,
    headY,
    scale,
    time,
    headTurn,
    headTilt,
    gazeX,
    gazeY,
    effectiveLid,
    fatigue,
    expression,
    rimColor,
    rimAlpha,
    rimSide,
  }
) {
  // 1. Neck & subtle collarbone notch shadow
  ctx.save();
  ctx.fillStyle = pal.skinMid;
  const nw = (role === 'mayaChild' ? 34 : 40) * scale;
  ctx.beginPath();
  ctx.moveTo(chestX - nw / 2, neckBaseY + 18 * scale);
  ctx.lineTo(headX - nw * 0.46, headY + 46 * scale);
  ctx.lineTo(headX + nw * 0.46, headY + 46 * scale);
  ctx.lineTo(chestX + nw / 2, neckBaseY + 18 * scale);
  ctx.closePath();
  ctx.fill();

  // Jaw cast shadow under chin
  ctx.fillStyle = hexToRgba(pal.skinShadow, 0.58);
  ctx.beginPath();
  ctx.ellipse(headX, headY + 62 * scale, nw * 0.52, 13 * scale, 0, 0, Math.PI);
  ctx.fill();
  ctx.restore();

  // 2. Head & Facial Features
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headTilt);
  const headScale = role === 'mayaChild' ? scale * 0.94 : scale;
  ctx.scale(headScale, headScale);

  const shiftX = headTurn * 15;

  // Ears (back ear tucked when turning)
  for (const dir of [-1, 1]) {
    const earVis = 1 - Math.max(0, dir * headTurn * 0.55);
    const ex = dir * 59 - headTurn * 4;
    ctx.fillStyle = dir * rimSide > 0 ? pal.skinMid : pal.skinShadow;
    ctx.beginPath();
    ctx.ellipse(ex, 7, 9 * earVis, 15, dir * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Subtle silver stud earring on Maya
    if (role === 'maya' && earVis > 0.55) {
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(ex + dir * 2, 18, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sculpted Jaw & Cranium Contour
  const faceGrad = ctx.createLinearGradient(-56 * rimSide, -65, 62 * rimSide, 68);
  faceGrad.addColorStop(0, pal.skinShadow);
  faceGrad.addColorStop(0.45, pal.skinMid);
  faceGrad.addColorStop(1, pal.skinLight);
  ctx.fillStyle = faceGrad;

  ctx.beginPath();
  ctx.moveTo(-60, -16);
  ctx.bezierCurveTo(-63, -64, -34, -84, 0, -84);
  ctx.bezierCurveTo(34, -84, 63, -64, 60, -16);
  ctx.bezierCurveTo(58, 28, 38, 66, shiftX * 0.35, 72);
  ctx.bezierCurveTo(-38, 66, -58, 28, -60, -16);
  ctx.closePath();
  ctx.fill();

  // Soft warm cheekbone contour blush
  ctx.fillStyle = 'rgba(196, 108, 88, 0.14)';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(shiftX + dir * 32, 18, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle rim highlight along temple/cheek
  if (rimAlpha > 0.05) {
    ctx.strokeStyle = hexToRgba(rimColor, 0.45 * rimAlpha);
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (rimSide >= 0) {
      ctx.moveTo(56, -34);
      ctx.bezierCurveTo(60, 8, 44, 52, 12, 69);
    } else {
      ctx.moveTo(-56, -34);
      ctx.bezierCurveTo(-60, 8, -44, 52, -12, 69);
    }
    ctx.stroke();
  }

  // ==========================================================================
  // FLUSH EXPRESSIVE EYES, EYELID CREASES, CATCHLIGHTS & ASYMMETRIC BROWS
  // ==========================================================================
  const eyeY = -3;
  const eyeSpacing = 24;

  for (const dir of [-1, 1]) {
    const persp = 1 - Math.max(0, -dir * headTurn * 0.22);
    const ex = shiftX + dir * eyeSpacing * persp;

    // Optional under-eye fatigue shading (Shot 6 exhaustion)
    if (fatigue > 0.04) {
      ctx.strokeStyle = `rgba(92, 52, 48, ${0.38 * clamp(fatigue, 0, 1)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ex, eyeY + 4, 10, 0.22 * Math.PI, 0.78 * Math.PI);
      ctx.stroke();
    }

    if (effectiveLid < 0.16) {
      // Gently closed / blinking lid curve
      ctx.strokeStyle = '#2d1c17';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 9, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY + 5, ex + 9, eyeY + 1);
      ctx.stroke();
    } else {
      const openH = clamp(5.4 * effectiveLid, 2.0, 7.6);
      const gx = ex + clamp(gazeX, -1, 1) * 3.4;
      const gy = eyeY + clamp(gazeY, -1, 1) * 2.0;

      // Subtle upper eyelid crease fold
      ctx.strokeStyle = 'rgba(112, 66, 50, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ex - 9.5, eyeY - openH - 3.2);
      ctx.quadraticCurveTo(ex, eyeY - openH - 6.2, ex + 9.5, eyeY - openH - 3.2);
      ctx.stroke();

      // Soft warm-ivory almond aperture (flush & subtle, never a staring white ring!)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - 9.5, eyeY);
      ctx.quadraticCurveTo(ex, eyeY - openH * 1.35, ex + 9.5, eyeY);
      ctx.quadraticCurveTo(ex, eyeY + openH * 1.15, ex - 9.5, eyeY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(246, 236, 224, 0.72)';
      ctx.fill();
      ctx.clip();

      // Rich dark espresso iris + pupil (fills vertical height so zero top/bottom white gap)
      ctx.fillStyle = role === 'marcus' ? '#1f262e' : '#261813';
      ctx.beginPath();
      ctx.arc(gx, gy, 5.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0d0907';
      ctx.beginPath();
      ctx.arc(gx, gy, expression === 'alert' || expression === 'fearful' ? 3.3 : 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Tiny warm living catchlight dot
      ctx.fillStyle = '#fff8eb';
      ctx.beginPath();
      ctx.arc(gx + 1.8, gy - 1.8, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Crisp upper lash line defining gaze
      ctx.strokeStyle = '#211410';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 10, eyeY + 0.5);
      ctx.quadraticCurveTo(ex, eyeY - openH * 1.35, ex + 10, eyeY + 0.5);
      ctx.stroke();
    }

    // Expressive Asymmetric Eyebrows
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 3.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const by = eyeY - 14;
    if (expression === 'alert' || expression === 'watchful') {
      // Focused perceptive arch
      const lift = expression === 'alert' ? -3 : -1;
      ctx.moveTo(ex - 11, by + lift + dir * 1);
      ctx.quadraticCurveTo(ex, by - 5 + lift, ex + 11, by + lift - dir * 1.5);
    } else if (expression === 'microTwitch') {
      // Marcus's mask slipping: one brow sharpens downward while the other stays polite
      const asym = dir === 1 ? 3.5 : -2.5;
      ctx.moveTo(ex - 11, by + asym);
      ctx.quadraticCurveTo(ex, by - 3 + asym, ex + 11, by - asym * 0.5);
    } else if (expression === 'exhausted' || expression === 'fearful') {
      // Inner brows drawn upward in sympathetic tension
      const innerX = ex - dir * 10;
      const outerX = ex + dir * 11;
      ctx.moveTo(innerX, by - 4.5);
      ctx.quadraticCurveTo(ex, by - 2, outerX, by + 3.5);
    } else {
      // Relaxed grounded brow
      ctx.moveTo(ex - 11, by);
      ctx.quadraticCurveTo(ex, by - 4, ex + 11, by + 0.5);
    }
    ctx.stroke();
  }

  // Understated Flush Nose Bridge & Tip Shadow
  ctx.strokeStyle = 'rgba(134, 80, 58, 0.56)';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  const noseDir = headTurn >= 0 ? 1 : -1;
  ctx.beginPath();
  ctx.moveTo(shiftX + noseDir * 1.5, -1);
  ctx.lineTo(shiftX + noseDir * 5.2, 20);
  ctx.quadraticCurveTo(shiftX + noseDir * 2, 24, shiftX - noseDir * 2.5, 22);
  ctx.stroke();

  // Nuanced Flush Mouth Expressions
  const mx = shiftX;
  const my = 42;
  ctx.lineCap = 'round';
  if (expression === 'gentleSmile') {
    ctx.strokeStyle = '#8b473b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(mx - 12, my - 1);
    ctx.quadraticCurveTo(mx, my + 7.5, mx + 13, my - 2);
    ctx.stroke();
  } else if (expression === 'charmMask') {
    // Polished social smile
    ctx.strokeStyle = '#7c3d32';
    ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.moveTo(mx - 13, my - 1);
    ctx.quadraticCurveTo(mx, my + 8, mx + 13, my - 1.5);
    ctx.stroke();
  } else if (expression === 'microTwitch') {
    // Subtle involuntary sneer/drop on one corner of the mouth!
    const twitch = Math.sin(time * 22) * 0.8;
    ctx.strokeStyle = '#6e3129';
    ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.moveTo(mx - 13, my + 4.5 + twitch);
    ctx.quadraticCurveTo(mx - 1, my - 1, mx + 13, my - 2.5);
    ctx.stroke();
  } else if (expression === 'speaking') {
    const open = 2.2 + Math.abs(Math.sin(time * 8.4)) * 4.6;
    ctx.fillStyle = '#5c251f';
    ctx.beginPath();
    ctx.ellipse(mx, my + 1, 9.5, open, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'exhausted' || expression === 'fearful') {
    ctx.strokeStyle = '#7e3e34';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mx - 10, my + 3.5);
    ctx.quadraticCurveTo(mx, my - 1.5, mx + 10, my + 3.5);
    ctx.stroke();
  } else {
    // Watchful / alert / calm poised lip line
    ctx.strokeStyle = '#844338';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mx - 11, my + 1);
    ctx.quadraticCurveTo(mx, my + 3.2, mx + 11, my + 0.5);
    ctx.stroke();
  }

  // ==========================================================================
  // LAYERED FRONT HAIR CROWN & TEMPLE STRANDS
  // ==========================================================================
  const hGrad = ctx.createLinearGradient(-64, -92, 64, -10);
  hGrad.addColorStop(0, pal.hairHighlight);
  hGrad.addColorStop(0.45, pal.hairMid);
  hGrad.addColorStop(1, pal.hairDark);
  ctx.fillStyle = hGrad;

  if (role === 'maya' || role === 'mayaChild' || role === 'coworkerB') {
    // Parted textured wave crown + framing loose temple tendrils
    ctx.beginPath();
    ctx.moveTo(-63, -12);
    ctx.bezierCurveTo(-72, -68, -36, -98, 4, -95);
    ctx.bezierCurveTo(46, -93, 72, -64, 63, -12);
    ctx.bezierCurveTo(46, -38, 16, -48, -16, -58);
    ctx.bezierCurveTo(-34, -40, -50, -28, -63, -12);
    ctx.closePath();
    ctx.fill();

    // Soft side-swept temple strand swaying gently with head motion
    const sway = Math.sin(time * 2.3) * 2.2 - headTurn * 3.5;
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-54, -28);
    ctx.quadraticCurveTo(-64 + sway, 4, -52 + sway * 1.2, 32);
    ctx.stroke();

    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(54, -24);
    ctx.quadraticCurveTo(63 + sway * 0.8, 2, 55 + sway, 24);
    ctx.stroke();
  } else {
    // Sharp structured side-part (Marcus / CoworkerA)
    ctx.beginPath();
    ctx.moveTo(-62, -14);
    ctx.bezierCurveTo(-69, -68, -34, -94, 6, -93);
    ctx.bezierCurveTo(46, -92, 69, -66, 62, -14);
    ctx.bezierCurveTo(42, -52, -38, -54, -62, -14);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawArticulatedArm(
  ctx,
  { side, sx, sy, tx, ty, outwardSign, handPose, prop, hasWatch, role, pal, scale, time, armArmor }
) {
  const dist = Math.hypot(tx - sx, ty - sy);
  const baseSeg = (role === 'mayaChild' ? 92 : 116) * scale;
  const seg = Math.max(76 * scale, Math.min(baseSeg, dist * 0.57 + 34 * scale));
  const ik = solveTwoBoneIK(sx, sy, tx, ty, seg, seg * 0.97, outwardSign);

  ctx.save();
  const sleeveW = (role === 'mayaChild' ? 25 : 31) * scale;

  // Upper arm jacket sleeve
  ctx.strokeStyle = side === 'left' ? pal.jacketDark : pal.jacketMid;
  ctx.lineWidth = sleeveW;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ik.elbowX, ik.elbowY);
  ctx.stroke();

  // Forearm sleeve
  ctx.strokeStyle = pal.jacketLight;
  ctx.lineWidth = sleeveW * 0.86;
  ctx.beginPath();
  ctx.moveTo(ik.elbowX, ik.elbowY);
  ctx.lineTo(ik.wristX, ik.wristY);
  ctx.stroke();

  // Forearm directional angle
  const angle = Math.atan2(ik.wristY - ik.elbowY, ik.wristX - ik.elbowX);

  // Rolled cream cuff / shirt cuff at wrist
  ctx.save();
  ctx.translate(ik.wristX, ik.wristY);
  ctx.rotate(angle);
  ctx.fillStyle = pal.innerShirt;
  drawRoundedRect(ctx, -12 * scale, -13 * scale, 14 * scale, 26 * scale, 5 * scale);
  ctx.fill();

  // Maya's silver wristwatch detail
  if (hasWatch) {
    ctx.fillStyle = pal.watchBand;
    drawRoundedRect(ctx, -4 * scale, -13 * scale, 7 * scale, 26 * scale, 2 * scale);
    ctx.fill();
    ctx.fillStyle = pal.watchCase;
    ctx.beginPath();
    ctx.arc(0, 0, 6.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional heavy iron bracer/armor metaphor (Shot 7 unclasping past survival armor)
  if (armArmor > 0.02) {
    ctx.save();
    ctx.globalAlpha = clamp(armArmor, 0, 1);
    ctx.fillStyle = '#3f4756';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2 * scale;
    drawRoundedRect(ctx, -64 * scale, -17 * scale, 56 * scale, 34 * scale, 7 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Sculpted Multi-Finger Hand Silhouette
  drawSculptedHand(ctx, { pal, scale, handPose, outwardSign });
  ctx.restore();

  // Held / Interactive Props anchored cleanly to wrist
  if (prop === 'ceramicMug') {
    drawHeldMug(ctx, ik.wristX, ik.wristY, scale, time);
  } else if (prop === 'goldContract') {
    drawGoldPromiseCard(ctx, ik.wristX, ik.wristY, scale, time);
  }

  ctx.restore();
}

function drawSculptedHand(ctx, { pal, scale, handPose, outwardSign }) {
  ctx.save();
  ctx.translate(10 * scale, 0);
  ctx.fillStyle = pal.skinLight;
  ctx.strokeStyle = hexToRgba(pal.skinShadow, 0.55);
  ctx.lineWidth = 1.4 * scale;

  if (handPose === 'open' || handPose === 'blade') {
    // Expressive open palm with distinct thumb + fanned fingers
    ctx.beginPath();
    ctx.ellipse(2 * scale, 0, 14 * scale, 11 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    // Thumb
    ctx.beginPath();
    ctx.ellipse(0, -11 * scale * outwardSign, 8 * scale, 4.2 * scale, -0.35 * outwardSign, 0, Math.PI * 2);
    ctx.fill();
    // Extended fingers
    for (let f = -1.5; f <= 1.5; f += 1) {
      ctx.beginPath();
      ctx.ellipse(14 * scale, f * 3.4 * scale, 9 * scale, 2.9 * scale, f * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (handPose === 'point') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 12 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedRect(ctx, 6 * scale, -4 * scale, 19 * scale, 7.5 * scale, 3.5 * scale);
    ctx.fill();
  } else {
    // Natural curved hand with thumb contour
    ctx.beginPath();
    ctx.ellipse(2 * scale, 0, 13.5 * scale, 10.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(4 * scale, -8.5 * scale, 7.5 * scale, 4 * scale, -0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeldMug(ctx, wx, wy, scale, time) {
  ctx.save();
  ctx.translate(wx + 8 * scale, wy - 8 * scale);
  // Ceramic handle
  ctx.strokeStyle = '#dfd3c3';
  ctx.lineWidth = 5.5 * scale;
  ctx.beginPath();
  ctx.arc(-19 * scale, 2 * scale, 11 * scale, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();

  // Warm stoneware mug body
  const mg = ctx.createLinearGradient(-20 * scale, -22 * scale, 22 * scale, 24 * scale);
  mg.addColorStop(0, '#f3eadf');
  mg.addColorStop(1, '#cbbba6');
  ctx.fillStyle = mg;
  drawRoundedRect(ctx, -20 * scale, -22 * scale, 42 * scale, 48 * scale, 8 * scale);
  ctx.fill();

  // Rising organic steam curls
  ctx.strokeStyle = 'rgba(255, 245, 224, 0.38)';
  ctx.lineWidth = 2.4 * scale;
  for (const s of [-7, 6]) {
    const drift = Math.sin(time * 2.4 + s) * 6;
    ctx.beginPath();
    ctx.moveTo(s * scale, -27 * scale);
    ctx.quadraticCurveTo((s + drift) * scale, -48 * scale, (s - drift * 0.5) * scale, -68 * scale);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGoldPromiseCard(ctx, wx, wy, scale, time) {
  ctx.save();
  ctx.translate(wx - 12 * scale, wy - 10 * scale);
  ctx.rotate(-0.12 + Math.sin(time * 3) * 0.03);
  ctx.shadowColor = 'rgba(246, 196, 83, 0.45)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2.5 * scale;
  drawRoundedRect(ctx, -38 * scale, -24 * scale, 76 * scale, 48 * scale, 8 * scale);
  ctx.fill();
  ctx.stroke();
  resetShadow(ctx);

  // Faux text lines on offered card
  ctx.fillStyle = '#92400e';
  drawRoundedRect(ctx, -26 * scale, -10 * scale, 52 * scale, 6 * scale, 3 * scale);
  ctx.fill();
  drawRoundedRect(ctx, -26 * scale, 3 * scale, 36 * scale, 5 * scale, 2.5 * scale);
  ctx.fill();
  ctx.restore();
}
