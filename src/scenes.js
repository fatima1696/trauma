/**
 * 9:16 Cinematic Multi-Plane 2.5D Vector Scene Director (src/scenes.js)
 *
 * Built following @[plugin:cinematic-skills] (shot-director):
 * - 3 true parallax depth planes in every shot (BG 0.55x, MG 1.0x, FG 1.48x)
 * - Sealed single-purpose camera moves (dolly push, pedestal tilt, lateral tracking truck,
 *   true Dolly Zoom / Vertigo corridor stretch, held stillness, crane pull-back)
 * - Consistent 180-degree screen geography & colour-by-POV grading
 * - Non-repetitive progressive character acting across every second (zero idle bounce loops)
 */
import { drawAnatomicalBrainCutaway } from './brain.js';
import { drawDetailedCharacter } from './character.js';
import {
  applyParallaxCamera,
  clamp,
  drawRoundedRect,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  hexToRgba,
  lerp,
  linearRange,
  resetShadow,
  smoothRange,
} from './math.js';

export function renderSceneTimeline(ctx, t, duration = 59.5829) {
  ctx.save();

  if (t < 7.05) {
    renderShot1_CafeAwareness(ctx, t);
  } else if (t < 13.85) {
    renderShot2_MicroCuesOTS(ctx, t);
  } else if (t < 21.25) {
    renderShot3_ManipulationAndPrediction(ctx, t);
  } else if (t < 28.15) {
    renderShot4_IntuitionToSurvivalDollyZoom(ctx, t);
  } else if (t < 37.30) {
    renderShot5_ChildhoodDoorwayMemory(ctx, t);
  } else if (t < 43.05) {
    renderShot6A_LateNightExhaustion(ctx, t);
  } else if (t < 47.20) {
    renderShot6B_WalkingHypervigilance(ctx, t);
  } else if (t < 53.95) {
    renderShot7_DawnUnclaspingArmor(ctx, t);
  } else {
    renderShot8_HealingRegulationFinale(ctx, t, duration);
  }

  // Subtle theatrical vignette & 35mm cinema polish
  drawCinemaVignette(ctx, t);
  ctx.restore();
}

function drawCinemaVignette(ctx) {
  const vg = ctx.createRadialGradient(540, 920, 440, 540, 960, 1180);
  vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vg.addColorStop(0.75, 'rgba(8, 6, 5, 0.22)');
  vg.addColorStop(1, 'rgba(6, 4, 3, 0.62)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 1080, 1920);
}

function drawAmbientMotes(ctx, t, count = 18, color = '#f6c453', alphaScale = 0.35) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const px = ((i * 173 + t * (12 + (i % 5) * 3)) % 1140) - 30;
    const py = ((i * 257 - t * (14 + (i % 4) * 4)) % 1960 + 1960) % 1960;
    const r = 1.8 + (i % 3) * 1.1;
    const a = (0.35 + 0.65 * Math.sin(t * 1.8 + i)) * alphaScale;
    ctx.fillStyle = hexToRgba(color, clamp(a, 0, 1));
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHudTag(ctx, x, y, label, sublabel, accent = '#f6c453', pop = 1) {
  if (pop <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  const s = clamp(pop, 0, 1.12);
  ctx.scale(s, s);
  ctx.globalAlpha = clamp(pop, 0, 1);

  ctx.font = `800 22px 'JetBrains Mono', monospace`;
  const w1 = ctx.measureText(label).width;
  ctx.font = `600 17px 'Inter', sans-serif`;
  const w2 = sublabel ? ctx.measureText(sublabel).width : 0;
  const boxW = Math.max(w1, w2) + 40;
  const boxH = sublabel ? 74 : 48;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgba(18, 15, 13, 0.88)';
  drawRoundedRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 14);
  ctx.fill();
  resetShadow(ctx);

  ctx.strokeStyle = hexToRgba(accent, 0.72);
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 14);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = `800 21px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, sublabel ? -6 : 7);

  if (sublabel) {
    ctx.fillStyle = 'rgba(245, 239, 230, 0.84)';
    ctx.font = `600 16px 'Inter', sans-serif`;
    ctx.fillText(sublabel, 0, 19);
  }
  ctx.restore();
}

// ============================================================================
// SHOT 1 (0.00s - 7.05s): Evening Café Booth — Extreme Perceptual Awareness
// ============================================================================
function renderShot1_CafeAwareness(ctx, t) {
  // Sealed slow dolly push-in tightening toward Maya as she detects room cues
  const push = smoothRange(0.0, 6.8, t);
  const cam = {
    panX: lerp(-14, 28, push),
    panY: lerp(12, -32, push),
    zoom: lerp(1.0, 1.15, push),
  };

  // Base warm charcoal-espresso evening grade
  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#14100d');
  bg.addColorStop(0.55, '#1d1612');
  bg.addColorStop(1, '#100c0a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x parallax) ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);

  // Rain-streaked evening café window on right
  ctx.fillStyle = '#141b24';
  drawRoundedRect(ctx, 560, 360, 440, 760, 16);
  ctx.fill();
  ctx.strokeStyle = '#382920';
  ctx.lineWidth = 14;
  ctx.stroke();

  // Distant blurred city street bokeh lights outside rain glass
  const bokehs = [
    [660, 620, 44, '#f59e0b'],
    [820, 560, 56, '#38bdf8'],
    [740, 780, 38, '#fb7185'],
    [900, 700, 48, '#f6c453'],
  ];
  for (const [bx, by, br, bc] of bokehs) {
    const g = ctx.createRadialGradient(bx, by, 4, bx, by, br);
    g.addColorStop(0, hexToRgba(bc, 0.34));
    g.addColorStop(1, hexToRgba(bc, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sliding rain streaks on glass
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.16)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 14; r++) {
    const rx = 590 + r * 29;
    const ry = 380 + ((t * (75 + (r % 4) * 18) + r * 97) % 690);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 34);
    ctx.stroke();
  }

  // Hanging warm Edison pendant lamps + volumetric amber light cones
  for (const lx of [310, 760]) {
    ctx.strokeStyle = '#2d221c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, 395);
    ctx.stroke();

    const cone = ctx.createLinearGradient(lx, 395, lx, 1320);
    cone.addColorStop(0, 'rgba(246, 196, 83, 0.24)');
    cone.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(lx - 28, 405);
    ctx.lineTo(lx + 28, 405);
    ctx.lineTo(lx + 280, 1320);
    ctx.lineTo(lx - 280, 1320);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2c201a';
    ctx.beginPath();
    ctx.arc(lx, 405, 34, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(lx, 410, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Living World Scale Reference: Café patron/server walking smoothly across background with tray
  const serverU = linearRange(0.0, 7.05, t);
  const serverX = lerp(920, 440, serverU);
  ctx.save();
  ctx.globalAlpha = 0.46;
  drawDetailedCharacter(ctx, {
    role: 'coworkerA',
    x: serverX,
    y: 1220,
    scale: 0.56,
    time: t,
    pose: 'walking',
    walkCycle: t * 4.8,
    headTurn: -0.65,
    gazeX: -0.6,
    expression: 'calm',
    viewerLeftHand: { x: serverX - 58, y: 1125 },
    leftHandPose: 'open',
    rimAlpha: 0.15,
  });
  // Server's brass drink tray + clinking glass at t=2.42s!
  const glassTilt = t > 2.35 && t < 3.1 ? Math.sin((t - 2.35) * 18) * 0.24 : 0;
  ctx.translate(serverX - 66, 1116);
  ctx.fillStyle = '#855836';
  drawRoundedRect(ctx, -38, -4, 76, 8, 4);
  ctx.fill();
  ctx.rotate(glassTilt);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
  drawRoundedRect(ctx, -10, -32, 20, 28, 4);
  ctx.fill();
  ctx.restore();
  ctx.restore(); // end BG

  // --- MIDGROUND PLANE (1.0x parallax): Maya's Non-Repetitive Café Performance ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Tufted leather café booth seatback behind Maya
  const boothGrad = ctx.createLinearGradient(90, 920, 520, 1520);
  boothGrad.addColorStop(0, '#3d2219');
  boothGrad.addColorStop(1, '#21110c');
  ctx.fillStyle = boothGrad;
  drawRoundedRect(ctx, 85, 955, 360, 560, 28);
  ctx.fill();
  ctx.strokeStyle = '#5c3426';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Progressive Non-Repetitive Acting Choreography:
  // Phase A (0..2.35s): Lifts mug partway toward lips
  // Phase B (2.35..3.5s): Off-screen clink! Eyes dart right FIRST, mug pauses in mid-air, head turns smoothly right
  // Phase C (3.5..6.8s): Sets mug deliberately down onto table while sensory awareness arcs expand
  const liftMug = smoothRange(0.2, 2.1, t) * (1 - smoothRange(3.7, 5.3, t));
  const eyeDart = smoothRange(2.35, 2.62, t); // Eyes lead head by ~0.25s!
  const headTurn = lerp(0.14, 0.78, smoothRange(2.55, 3.35, t));
  const mugX = lerp(475, 422, liftMug);
  const mugY = lerp(1206, 1068, liftMug);

  drawDetailedCharacter(ctx, {
    role: 'maya',
    x: 350,
    y: 1295,
    scale: 1.02,
    time: t,
    pose: 'seated',
    seatDir: 1,
    headTurn,
    headTilt: lerp(0.02, -0.04, eyeDart),
    torsoLean: lerp(4, 16, smoothRange(2.6, 4.2, t)),
    gazeX: lerp(0.15, 0.95, eyeDart),
    gazeY: lerp(0.08, -0.14, eyeDart),
    lidOpen: lerp(1.0, 1.22, smoothRange(2.4, 3.2, t)),
    expression: t < 2.4 ? 'calm' : 'alert',
    viewerLeftHand: { x: 430, y: 1236 },
    viewerRightHand: { x: mugX, y: mugY },
    rightProp: 'ceramicMug',
    rimColor: '#f6c453',
    rimAlpha: 0.45,
    rimSide: 1,
  });

  // Rich Walnut Café Tabletop in front of Maya
  const tableGrad = ctx.createLinearGradient(180, 1245, 980, 1340);
  tableGrad.addColorStop(0, '#5a3622');
  tableGrad.addColorStop(1, '#2b180e');
  ctx.fillStyle = tableGrad;
  drawRoundedRect(ctx, 210, 1250, 760, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#1f110a';
  ctx.fillRect(540, 1306, 48, 360);

  // Expanding Golden Perceptual Awareness Radar Rings & Micro-Event Vectors (t >= 3.6s)
  const radarOn = smoothRange(3.55, 4.4, t);
  if (radarOn > 0.02) {
    const templeX = 398;
    const templeY = 935;
    ctx.save();
    for (let ring = 0; ring < 3; ring++) {
      const p = ((t * 0.65 + ring * 0.33) % 1);
      const rad = 70 + p * 460;
      const alpha = (1 - p) * 0.52 * radarOn;
      ctx.strokeStyle = hexToRgba('#f6c453', alpha);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(templeX, templeY, rad, -0.68, 0.65);
      ctx.stroke();
    }

    // Precision golden sensory lock lines connecting Maya's perception to room micro-cues
    const targets = [
      { tx: 715, ty: 785, label: 'ACOUSTIC SHIFT', sub: 'Tray glass tilt · 14°', delay: 4.1 },
      { tx: 775, ty: 1055, label: 'CADENCE SCAN', sub: 'Footstep pace +18%', delay: 4.75 },
      { tx: 690, ty: 545, label: 'AIR PRESSURE', sub: 'Entry draft micro-cue', delay: 5.35 },
    ];
    for (const tg of targets) {
      const pop = easeOutBack(clamp((t - tg.delay) / 0.38, 0, 1), 1.25);
      if (pop <= 0.01) continue;
      ctx.strokeStyle = hexToRgba('#f6c453', 0.48 * clamp(pop, 0, 1));
      ctx.setLineDash([7, 7]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(templeX + 34, templeY - 6);
      ctx.lineTo(tg.tx, tg.ty);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#f6c453';
      ctx.beginPath();
      ctx.arc(tg.tx, tg.ty, 6 * clamp(pop, 0, 1), 0, Math.PI * 2);
      ctx.fill();

      drawHudTag(ctx, tg.tx, tg.ty - 52, tg.label, tg.sub, '#f6c453', pop);
    }
    ctx.restore();
  }

  ctx.restore(); // end MG

  // --- FOREGROUND PLANE (1.48x parallax): Out-of-focus window mullion & table foreground ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  ctx.fillStyle = 'rgba(12, 9, 7, 0.78)';
  ctx.fillRect(-90, 0, 135, 1920);
  drawAmbientMotes(ctx, t, 14, '#f6c453', 0.32);
  ctx.restore();
}

// ============================================================================
// SHOT 2 (7.05s - 13.85s): OTS Micro-Expression Twitch -> Pedestal Tilt Under Table
// ============================================================================
function renderShot2_MicroCuesOTS(ctx, t) {
  // Sealed two-stage camera move joined by a clear trigger at t=11.25s ("and behavior"):
  // Stage A (7.05..11.25s): Tight push-in on Marcus's voice tone & mouth micro-twitch
  // Stage B (11.25..13.85s): Pedestal tilt down below the walnut table to expose hidden tapping fingers & pivoting shoe!
  const pushA = smoothRange(7.05, 11.15, t);
  const tiltDown = smoothRange(11.25, 12.25, t);

  const cam = {
    panX: lerp(-12, 14, pushA),
    panY: lerp(-95, 210, tiltDown),
    zoom: lerp(1.06, 1.14, pushA) - tiltDown * 0.08,
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#131115');
  bg.addColorStop(1, '#0d0b0e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x) ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);
  // Warm walnut shelving & soft spotlight behind Marcus
  const spot = ctx.createRadialGradient(570, 780, 40, 570, 880, 560);
  spot.addColorStop(0, 'rgba(246, 196, 83, 0.17)');
  spot.addColorStop(1, 'rgba(246, 196, 83, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 200, 1080, 1500);

  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = 520 + shelf * 210;
    ctx.fillStyle = '#241a16';
    ctx.fillRect(140, sy, 800, 14);
  }
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Marcus's Micro-Expression & Under-Table Restless Behavior ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Marcus seated across the table:
  // 7.05..10.15s: Speaking smoothly with 'charmMask'
  // 10.15..11.35s: Polite mask falters into asymmetric 'microTwitch' sneer while eyes shift sideways!
  // 11.35..13.85s: Right fingers drum nervously against his knee under the table!
  const maskSlip = t >= 10.15 && t <= 11.45;
  const fingerDrum = t >= 11.2 ? Math.sin(t * 24) * 11 : 0;
  const shoePivot = smoothRange(11.45, 12.6, t);

  // Chair behind Marcus
  ctx.fillStyle = '#241d1b';
  drawRoundedRect(ctx, 415, 920, 310, 540, 24);
  ctx.fill();

  drawDetailedCharacter(ctx, {
    role: 'marcus',
    x: 575,
    y: 1265,
    scale: 1.08,
    time: t,
    pose: 'seated',
    seatDir: -1,
    headTurn: lerp(-0.12, -0.26, smoothRange(9.2, 11.0, t)),
    headTilt: maskSlip ? 0.04 : -0.02,
    gazeX: maskSlip ? 0.72 : -0.18, // Darting sideways away from eye contact when mask slips!
    gazeY: maskSlip ? 0.25 : 0,
    lidOpen: maskSlip ? 0.86 : 1.02,
    expression: t < 9.9 ? 'speaking' : maskSlip ? 'microTwitch' : 'charmMask',
    // Left hand visible above table gesturing politely; Right hand hidden BELOW table drumming knee!
    viewerLeftHand: {
      x: 455 + Math.sin(t * 3.4) * 18,
      y: 1125 + Math.cos(t * 2.8) * 10,
    },
    leftHandPose: 'open',
    viewerRightHand: {
      x: 505,
      y: 1320 + fingerDrum,
    },
    rightHandPose: 'point',
    rimColor: '#f6c453',
    rimAlpha: 0.34,
    rimSide: -1,
  });

  // Pivoting exit-pointed shoe highlight on floor when camera tilts down (Stage B)
  if (shoePivot > 0.05) {
    ctx.save();
    ctx.translate(450, 1508);
    ctx.strokeStyle = hexToRgba('#fb7185', 0.85 * shoePivot);
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Walnut Café Tabletop Bisecting Upper Social Mask vs. Lower Hidden Behavior!
  const tGrad = ctx.createLinearGradient(120, 1185, 960, 1245);
  tGrad.addColorStop(0, '#4f2f1e');
  tGrad.addColorStop(1, '#26150d');
  ctx.fillStyle = tGrad;
  drawRoundedRect(ctx, 130, 1185, 840, 52, 10);
  ctx.fill();
  // Subtle underside shadow apron
  ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
  ctx.fillRect(160, 1237, 780, 24);

  // Cue 1 (8.2s - 11.2s): Live Vocal Tone Waveform Dip ("tiny changes in tone")
  const tonePop = smoothRange(8.2, 8.65, t) * (1 - smoothRange(11.3, 11.7, t));
  if (tonePop > 0.02) {
    ctx.save();
    ctx.globalAlpha = tonePop;
    const wx = 290;
    const wy = 735;
    ctx.fillStyle = 'rgba(16, 14, 18, 0.88)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, wx - 165, wy - 68, 330, 136, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = `800 19px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'left';
    ctx.fillText('VOCAL PITCH · -14 Hz', wx - 142, wy - 34);

    // Animated waveform dropping sharply in frequency on the right half
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const px = wx - 140 + u * 280;
      const freq = u < 0.52 ? 15 : 6.5;
      const amp = u < 0.52 ? 22 : 11;
      const drop = u >= 0.52 ? 14 : 0;
      const py = wy + 12 + drop + Math.sin(u * freq + t * 10) * amp;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Cue 2 (10.1s - 11.55s): Forensic Magnifier Ring on Mouth Micro-Twitch ("facial expressions")
  const exprPop = easeOutBack(clamp((t - 10.1) / 0.32, 0, 1), 1.3) * (1 - smoothRange(11.35, 11.7, t));
  if (exprPop > 0.02) {
    const mx = 562;
    const my = 916;
    ctx.save();
    ctx.globalAlpha = clamp(exprPop, 0, 1);
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mx, my, 46, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(mx + 44, my - 12);
    ctx.lineTo(mx + 145, my - 70);
    ctx.stroke();

    drawHudTag(ctx, mx + 245, my - 96, 'MICRO-EXPRESSION', '0.4s lip-corner drop', '#f6c453', exprPop);
    ctx.restore();
  }

  // Cue 3 (11.55s - 13.85s): Under-Table Restless Finger Tap & Exit Foot Angle ("and behavior")
  const behPop = easeOutBack(clamp((t - 11.55) / 0.38, 0, 1), 1.25);
  if (behPop > 0.02) {
    ctx.save();
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(512, 1322, 44, 0, Math.PI * 2);
    ctx.stroke();

    drawHudTag(ctx, 760, 1345, 'CONCEALED TENSION', 'Knee tap · Foot aimed at exit', '#fb7185', behPop);
    ctx.restore();
  }

  ctx.restore(); // end MG

  // --- FOREGROUND PLANE (1.48x): Maya's Blurred OTS Left-Frame Silhouette ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  ctx.fillStyle = '#0d0b0a';
  ctx.beginPath();
  ctx.arc(85, 920, 138, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(95, 1380, 230, 320, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// SHOT 3 (13.85s - 21.25s): Spotting Manipulation & Causal Domino Prediction
// ============================================================================
function renderShot3_ManipulationAndPrediction(ctx, t) {
  // Lateral tracking truck left keeping consistent 180° screen direction
  const track = smoothRange(13.85, 21.1, t);
  const cam = {
    panX: lerp(42, -36, track),
    panY: lerp(8, -14, track),
    zoom: lerp(1.01, 1.09, track),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#12131a');
  bg.addColorStop(1, '#0d0d12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Moody Arched Gallery Windows & Columns ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);
  for (const wx of [250, 560, 870]) {
    ctx.fillStyle = '#181c28';
    drawRoundedRect(ctx, wx - 95, 420, 190, 680, 95);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.fillStyle = '#141318';
  ctx.fillRect(0, 1465, 1200, 480);
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Maya Severing Manipulation Threads + Predicting Domino Chain ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Progressive Choreography:
  // 13.85..16.5s: Marcus leans in offering golden promise card; Maya steps back 45px in discernment
  // 16.5..18.2s: Crimson puppeteer strings appear from Marcus's hidden hand; Maya sweeps right arm down to SEVER them!
  // 18.2..21.25s: Ghostly 3-step domino chain projects & topples ahead BEFORE Marcus finishes!
  const stepBack = smoothRange(14.3, 16.2, t);
  const marcusReach = smoothRange(14.1, 16.4, t);
  const severProgress = smoothRange(16.85, 17.35, t);
  const isSevered = t >= 17.22;

  const mayaX = lerp(330, 275, stepBack);
  const marcusX = lerp(805, 735, marcusReach);

  // Marcus leaning persuasively from frame-right
  const cardX = lerp(705, 590, marcusReach);
  const cardY = lerp(1110, 1055, marcusReach);

  drawDetailedCharacter(ctx, {
    role: 'marcus',
    x: marcusX,
    y: 1255,
    scale: 0.98,
    time: t,
    pose: 'standing',
    headTurn: -0.62,
    torsoLean: -18 * marcusReach,
    gazeX: -0.75,
    expression: isSevered ? 'microTwitch' : 'charmMask',
    viewerLeftHand: { x: cardX, y: cardY },
    leftProp: 'goldContract',
    viewerRightHand: { x: marcusX + 52, y: 1015 },
    rightHandPose: 'open',
    rimColor: '#fb7185',
    rimAlpha: 0.35,
    rimSide: -1,
  });

  // Crimson Puppeteer Manipulation Strings from Marcus's back fingers toward Maya / Gold Card
  const threadVis = smoothRange(15.2, 16.0, t);
  if (threadVis > 0.02) {
    ctx.save();
    const anchorX = marcusX + 52;
    const anchorY = 1005;
    const targets = [
      [cardX - 18, cardY - 12],
      [mayaX + 92, 980],
      [mayaX + 86, 1115],
    ];
    for (let i = 0; i < targets.length; i++) {
      const [tx, ty] = targets[i];
      const cutX = lerp(anchorX, tx, 0.58);
      const cutY = lerp(anchorY, ty, 0.58);

      ctx.strokeStyle = hexToRgba('#ef4444', 0.82 * threadVis);
      ctx.lineWidth = 2.8;

      if (!isSevered) {
        ctx.beginPath();
        ctx.moveTo(anchorX, anchorY);
        ctx.quadraticCurveTo((anchorX + tx) / 2, Math.min(anchorY, ty) - 42 + i * 16, tx, ty);
        ctx.stroke();
      } else {
        // Recoiling snapped crimson ends!
        const recoil = smoothRange(17.22, 18.0, t);
        ctx.globalAlpha = clamp(1 - recoil * 0.65, 0.2, 1);
        ctx.beginPath();
        ctx.moveTo(anchorX, anchorY);
        ctx.quadraticCurveTo(
          lerp(cutX, anchorX - 30, recoil),
          cutY + recoil * (45 + i * 18),
          lerp(cutX, anchorX - 55, recoil),
          cutY + recoil * 95
        );
        ctx.stroke();
      }
    }

    // Golden severing spark burst at t = 17.22s!
    if (t >= 17.15 && t <= 17.85) {
      const sp = (t - 17.15) / 0.7;
      for (let k = 0; k < 10; k++) {
        const ang = (k / 10) * Math.PI * 2;
        const sx = 505 + Math.cos(ang) * sp * 85;
        const sy = 1045 + Math.sin(ang) * sp * 85;
        ctx.fillStyle = hexToRgba('#f6c453', 1 - sp);
        ctx.beginPath();
        ctx.arc(sx, sy, 4 * (1 - sp), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Maya's decisive thread-severing hand sweep (arcing from raised guard at y=940 down through y=1145!)
  const preGuard = smoothRange(15.0, 16.5, t);
  const rHandX = lerp(mayaX + 68, 512, preGuard) - smoothRange(17.45, 18.4, t) * 85;
  const rHandY =
    t < 16.85
      ? lerp(1240, 935, preGuard)
      : lerp(935, 1155, severProgress);

  drawDetailedCharacter(ctx, {
    role: 'maya',
    x: mayaX,
    y: 1255,
    scale: 1.0,
    time: t,
    pose: 'standing',
    headTurn: 0.68,
    torsoLean: -10 * stepBack,
    gazeX: 0.82,
    gazeY: t > 18.3 ? -0.35 : 0.05,
    lidOpen: 1.15,
    expression: 'alert',
    viewerLeftHand: { x: mayaX - 52, y: 1185 },
    viewerRightHand: { x: rHandX, y: rHandY },
    rightHandPose: 'blade',
    rimColor: '#f6c453',
    rimAlpha: 0.46,
    rimSide: 1,
  });

  // Predictive 3-Step Ghost Domino Forecast ("often predict outcomes before they happen", 18.3s..21.25s)
  const predPop = smoothRange(18.35, 18.9, t);
  if (predPop > 0.02) {
    ctx.save();
    ctx.globalAlpha = predPop;
    const panelX = 540;
    const panelY = 560;

    ctx.fillStyle = 'rgba(15, 19, 28, 0.88)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.58)';
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, panelX - 380, panelY - 145, 760, 265, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = `800 20px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('PATTERN SIMULATION · 3 STEPS AHEAD', panelX, panelY - 102);

    const steps = [
      { label: '1. FLATTERY', delay: 18.6, col: '#f6c453' },
      { label: '2. GUILT HOOK', delay: 19.15, col: '#fb923c' },
      { label: '3. CONTROL COST', delay: 19.7, col: '#ef4444' },
    ];
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      const dx = panelX - 215 + i * 215;
      const dy = panelY + 52;
      const fall = smoothRange(st.delay, st.delay + 0.48, t) * 0.62;

      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(fall);
      ctx.fillStyle = hexToRgba(st.col, 0.24);
      ctx.strokeStyle = st.col;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, -22, -112, 44, 112, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#f8fafc';
      ctx.font = `700 17px 'Inter', sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(st.label, dx, dy + 36);
    }
    ctx.restore();
  }

  ctx.restore(); // end MG

  // --- FOREGROUND PLANE (1.48x): Opening Dark Column Wipe ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  const wipeX = lerp(220, -260, smoothRange(13.85, 14.55, t));
  ctx.fillStyle = '#09090d';
  ctx.fillRect(wipeX, 0, 175, 1920);
  ctx.restore();
}

// ============================================================================
// SHOT 4 (21.25s - 28.15s): "Sixth Sense" Halo -> TRUE DOLLY ZOOM Survival Brain
// ============================================================================
function renderShot4_IntuitionToSurvivalDollyZoom(ctx, t) {
  // Stage A (21.25..25.35s): Serene indigo-gold "Intuition / 6th Sense" astrolabe halo
  // Stage B (25.35..28.15s): TRUE DOLLY ZOOM (Vertigo effect)!
  //   Subject scale stays locked dead-center while the corridor background stretches deeply away!
  const vertigo = smoothRange(25.35, 27.4, t);

  const bg = ctx.createRadialGradient(540, 880, 80, 540, 960, 1150);
  bg.addColorStop(0, vertigo > 0.3 ? '#261215' : '#1b1a2e');
  bg.addColorStop(1, '#0b0a0f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- RECEDING CORRIDOR PERSPECTIVE (Stretches dramatically during Dolly Zoom!) ---
  ctx.save();
  const vpX = 540;
  const vpY = 910;
  const stretch = lerp(1.0, 2.45, vertigo);
  ctx.strokeStyle =
    vertigo > 0.2
      ? hexToRgba('#ef4444', 0.22 + 0.24 * vertigo)
      : 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 2.5;

  // Nested perspective door frames pulling backward into infinity during dolly zoom
  for (let d = 1; d <= 7; d++) {
    const depth = Math.pow(d / 7, stretch);
    const fw = lerp(110, 1040, depth);
    const fh = lerp(190, 1840, depth);
    drawRoundedRect(ctx, vpX - fw / 2, vpY - fh * 0.48, fw, fh, 12);
    ctx.stroke();
  }
  // Converging architectural corner rays
  for (const [cx, cy] of [
    [0, 0],
    [1080, 0],
    [0, 1920],
    [1080, 1920],
  ]) {
    ctx.beginPath();
    ctx.moveTo(vpX, vpY);
    ctx.lineTo(cx, cy);
    ctx.stroke();
  }
  ctx.restore();

  // Stage A Ethereal "Sixth Sense / Intuition" Astrolabe Rings (fades out as survival truth hits!)
  const haloAlpha = smoothRange(21.35, 22.1, t) * (1 - smoothRange(25.25, 25.75, t));
  if (haloAlpha > 0.02) {
    ctx.save();
    ctx.translate(540, 935);
    ctx.globalAlpha = haloAlpha;

    for (let r = 0; r < 2; r++) {
      ctx.save();
      ctx.rotate(t * (r === 0 ? 0.35 : -0.28));
      ctx.strokeStyle = r === 0 ? 'rgba(246, 196, 83, 0.55)' : 'rgba(165, 180, 252, 0.45)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash(r === 0 ? [14, 10] : []);
      ctx.beginPath();
      ctx.arc(0, 0, 240 + r * 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawHudTag(ctx, 0, -355, '“A SIXTH SENSE?”', 'Perceived as mystical intuition', '#a5b4fc', haloAlpha);
    ctx.restore();
  }

  // --- LOCKED CENTER SUBJECT (Constant size during Dolly Zoom per shot-director rules!) ---
  const eyesClosed = smoothRange(22.1, 22.7, t) * (1 - smoothRange(25.3, 25.48, t));
  const handToChest = smoothRange(21.8, 23.4, t) * (1 - smoothRange(25.4, 26.1, t));

  drawDetailedCharacter(ctx, {
    role: 'maya',
    x: 540,
    y: 1475,
    scale: 1.34,
    time: t,
    pose: 'standing',
    showLegs: false,
    headTurn: 0.08,
    shoulderTension: vertigo * 0.72,
    lidOpen: lerp(1.0 - eyesClosed * 0.94, 1.26, vertigo),
    expression: vertigo > 0.35 ? 'alert' : 'calm',
    viewerRightHand: {
      x: lerp(655, 558, handToChest),
      y: lerp(1465, 1215, handToChest),
    },
    rightHandPose: 'open',
    rimColor: vertigo > 0.3 ? '#ef4444' : '#a5b4fc',
    rimAlpha: 0.48,
  });

  // Stage B High-Detail Anatomical Survival Brain X-Ray Igniting! (25.4s .. 28.15s)
  if (vertigo > 0.04) {
    ctx.save();
    ctx.globalAlpha = vertigo;
    drawAnatomicalBrainCutaway(ctx, {
      x: 540,
      y: 610,
      scale: 1.18,
      time: t,
      facing: 1,
      mode: 'survival',
      showSkull: true,
      intensity: vertigo,
    });

    // Connector callout lines from Maya's temples up to the X-ray brain
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.42)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(465, 920);
    ctx.lineTo(355, 705);
    ctx.moveTo(615, 920);
    ctx.lineTo(725, 705);
    ctx.stroke();
    ctx.setLineDash([]);

    drawHudTag(
      ctx,
      540,
      365,
      'SURVIVAL RESPONSE',
      'Amygdala + Thalamus hyper-scan circuit',
      '#ef4444',
      easeOutBack(clamp((t - 25.55) / 0.4, 0, 1), 1.2)
    );
    ctx.restore();
  }
}

// ============================================================================
// SHOT 5 (28.15s - 37.30s): Childhood Bedroom Doorway ("Every Word, Silence, Energy")
// ============================================================================
function renderShot5_ChildhoodDoorwayMemory(ctx, t) {
  // Colour-by-POV desaturated midnight-slate past memory room + creeping push-in
  const creep = smoothRange(28.15, 37.1, t);
  const cam = {
    panX: lerp(-20, 26, creep),
    panY: lerp(10, -18, creep),
    zoom: lerp(1.0, 1.14, creep),
  };

  const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
  bg.addColorStop(0, '#0e141f');
  bg.addColorStop(0.65, '#141d2b');
  bg.addColorStop(1, '#0a0e16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Bedroom Wall, Freezing Wall Clock & Tall Closed Door ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);

  // Baseboard & floorboards
  ctx.fillStyle = '#0c111a';
  ctx.fillRect(-100, 1450, 1300, 480);
  ctx.fillStyle = '#1d2738';
  ctx.fillRect(-100, 1434, 1300, 16);

  // Bedroom Wall Clock (ticks until t=34.48s "every silence", then FREEZES dead still!)
  const clockX = 305;
  const clockY = 560;
  ctx.fillStyle = '#182232';
  ctx.strokeStyle = '#3b4c66';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(clockX, clockY, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const secTime = t < 34.48 ? Math.floor(t * 2) / 2 : 34.5;
  const secAng = (secTime % 60) * ((Math.PI * 2) / 60) - Math.PI / 2;
  ctx.strokeStyle = t >= 34.48 && t < 35.55 ? '#38bdf8' : '#94a3b8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(clockX, clockY);
  ctx.lineTo(clockX + Math.cos(secAng) * 42, clockY + Math.sin(secAng) * 42);
  ctx.stroke();

  // Tall Closed Wooden Bedroom Door on Frame-Right (Threat Geography consistent on right!)
  const doorX = 695;
  const doorY = 540;
  const doorW = 285;
  const doorH = 905;

  ctx.fillStyle = '#1c2433';
  drawRoundedRect(ctx, doorX - 14, doorY - 14, doorW + 28, doorH + 14, 6);
  ctx.fill();

  const dGrad = ctx.createLinearGradient(doorX, doorY, doorX + doorW, doorY + doorH);
  dGrad.addColorStop(0, '#273142');
  dGrad.addColorStop(1, '#161d29');
  ctx.fillStyle = dGrad;
  ctx.fillRect(doorX, doorY, doorW, doorH);

  // Brass doorknob
  ctx.fillStyle = '#9a7b4f';
  ctx.beginPath();
  ctx.arc(doorX + 34, doorY + 485, 11, 0, Math.PI * 2);
  ctx.fill();

  // Erratic Hallway Amber Light Leak under threshold — darkened when a heavy shadow passes at t=35.5s!
  const shadowPass = smoothRange(35.45, 36.15, t) * (1 - smoothRange(36.85, 37.25, t));
  const leakAlpha = lerp(0.75, 0.18, shadowPass);

  const leak = ctx.createRadialGradient(doorX + doorW / 2, doorY + doorH, 10, doorX + doorW / 2, doorY + doorH + 90, 320);
  leak.addColorStop(0, hexToRgba('#f59e0b', leakAlpha));
  leak.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = leak;
  ctx.beginPath();
  ctx.moveTo(doorX, doorY + doorH);
  ctx.lineTo(doorX + doorW, doorY + doorH);
  ctx.lineTo(doorX + doorW + 130, doorY + doorH + 210);
  ctx.lineTo(doorX - 180, doorY + doorH + 210);
  ctx.closePath();
  ctx.fill();

  // Two distinct footstep shadow blocks under door gap ("every shift in energy")
  if (shadowPass > 0.05) {
    ctx.fillStyle = `rgba(6, 8, 12, ${0.9 * shadowPass})`;
    ctx.fillRect(doorX + 68, doorY + doorH - 4, 52, 16);
    ctx.fillRect(doorX + 148, doorY + doorH - 4, 52, 16);
  }
  ctx.restore(); // end BG

  // --- MIDGROUND PLANE (1.0x): Child Maya on Bed Edge Reacting to Word -> Silence -> Energy ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Childhood Bed Frame & Quilted Blanket on Frame-Left
  ctx.fillStyle = '#1e2738';
  drawRoundedRect(ctx, 75, 1280, 440, 220, 18);
  ctx.fill();
  ctx.fillStyle = '#2d3b52';
  drawRoundedRect(ctx, 85, 1235, 420, 82, 22);
  ctx.fill();

  // Progressive 3-cue sensory tracking (no looping!):
  // - 33.6..34.45s ("Every word"): gaze tilts UP toward upper door acoustic wave
  // - 34.45..35.5s ("every silence"): breath freezes, gaze checks frozen clock
  // - 35.5..37.3s ("every shift in energy"): gaze locks DOWN onto hallway shadow & floor ripples
  const onWord = t >= 33.6 && t < 34.48;
  const onSilence = t >= 34.48 && t < 35.5;
  const onEnergy = t >= 35.5;

  const targetGazeY = onWord ? -0.55 : onSilence ? -0.35 : onEnergy ? 0.72 : 0.05;
  const targetGazeX = onSilence ? -0.2 : 0.88;

  drawDetailedCharacter(ctx, {
    role: 'mayaChild',
    x: 275,
    y: 1265,
    scale: 0.96,
    time: t,
    pose: 'bedHug',
    headTurn: onSilence ? 0.35 : 0.72,
    headTilt: onWord ? -0.06 : onEnergy ? 0.07 : 0,
    shoulderTension: 0.78,
    breathDepth: onSilence ? 0.12 : 0.85, // Holds breath in the silence!
    gazeX: targetGazeX,
    gazeY: targetGazeY,
    lidOpen: 1.24,
    expression: 'fearful',
    rimColor: '#93c5fd',
    rimAlpha: 0.38,
    rimSide: 1,
  });

  // Visualized Sensory Cues:
  // 1) "EVERY WORD" (33.65s..34.48s): Sharp acoustic waveform shards at upper door
  if (t >= 33.65) {
    const wordA = t < 34.5 ? smoothRange(33.65, 33.85, t) : 0.28;
    ctx.save();
    ctx.globalAlpha = wordA;
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const px = 560 + i * 9;
      const py = 740 + (i % 2 === 0 ? -1 : 1) * Math.sin((i / 28) * Math.PI) * 28;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    drawHudTag(ctx, 685, 675, 'EVERY WORD', 'Tone & volume spikes', '#f6c453', wordA);
    ctx.restore();
  }

  // 2) "EVERY SILENCE" (34.48s..35.52s): Razor-flat blue silence line
  if (t >= 34.48) {
    const silA = t < 35.52 ? smoothRange(34.48, 34.7, t) : 0.28;
    ctx.save();
    ctx.globalAlpha = silA;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(480, 965);
    ctx.lineTo(830, 965);
    ctx.stroke();
    drawHudTag(ctx, 655, 910, 'EVERY SILENCE', '0.0 dB sudden drop', '#38bdf8', silA);
    ctx.restore();
  }

  // 3) "EVERY SHIFT IN ENERGY" (35.52s..37.3s): Concentric floorboard vibration ripples from door threshold!
  if (t >= 35.52) {
    const enA = smoothRange(35.52, 35.85, t);
    ctx.save();
    for (let r = 0; r < 3; r++) {
      const p = ((t - 35.52) * 0.9 + r * 0.33) % 1;
      ctx.strokeStyle = hexToRgba('#fb7185', (1 - p) * 0.75 * enA);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(810, 1445, 70 + p * 420, 18 + p * 76, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawHudTag(ctx, 735, 1345, 'SHIFT IN ENERGY', 'Footstep cadence & pressure', '#fb7185', enA);
    ctx.restore();
  }

  // Compact Vigilance Brain Wiring Badge in upper-left memory sky
  const brainWire = smoothRange(30.6, 31.6, t);
  if (brainWire > 0.03) {
    ctx.save();
    ctx.globalAlpha = brainWire * 0.92;
    drawAnatomicalBrainCutaway(ctx, {
      x: 265,
      y: 475,
      scale: 0.62,
      time: t,
      facing: 1,
      mode: 'vigilance',
      showSkull: true,
      intensity: brainWire,
    });
    ctx.restore();
  }

  ctx.restore(); // end MG

  // --- FOREGROUND PLANE (1.48x): Dark Doorframe Vignette Edge ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  drawAmbientMotes(ctx, t, 10, '#93c5fd', 0.22);
  ctx.restore();
}

// ============================================================================
// SHOT 6A (37.30s - 43.05s): 2:14 AM Apartment Sofa — Exhaustion & Inability to Relax
// ============================================================================
function renderShot6A_LateNightExhaustion(ctx, t) {
  const push = smoothRange(37.3, 43.0, t);
  const cam = {
    panX: lerp(-10, 16, push),
    panY: lerp(0, -22, push),
    zoom: lerp(1.0, 1.12, push),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#111318');
  bg.addColorStop(1, '#0b0c10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Apartment Window, Sweeping Headlight & 2:14 AM Digital Clock ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);

  // Apartment Venetian-blind window on right
  ctx.fillStyle = '#171e2b';
  drawRoundedRect(ctx, 650, 440, 320, 560, 10);
  ctx.fill();
  for (let b = 0; b < 14; b++) {
    ctx.fillStyle = '#0f131c';
    ctx.fillRect(650, 452 + b * 39, 320, 14);
  }

  // Passing streetcar headlight beam sweeping across wall at t=41.5s ("struggle to relax")!
  const beamSweep = linearRange(41.35, 42.65, t);
  if (beamSweep > 0 && beamSweep < 1) {
    const bx = lerp(880, 220, beamSweep);
    const hg = ctx.createLinearGradient(bx - 130, 460, bx + 130, 1180);
    hg.addColorStop(0, 'rgba(224, 242, 254, 0)');
    hg.addColorStop(0.5, 'rgba(224, 242, 254, 0.18)');
    hg.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(bx - 90, 440);
    ctx.lineTo(bx + 110, 440);
    ctx.lineTo(bx - 60, 1280);
    ctx.lineTo(bx - 260, 1280);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing red-amber 2:14 AM bedside/shelf digital clock
  ctx.fillStyle = '#18181f';
  drawRoundedRect(ctx, 150, 620, 175, 74, 12);
  ctx.fill();
  ctx.fillStyle = '#fb7185';
  ctx.font = `800 34px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('2:14 AM', 237, 669);
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Maya Trying to Rest, Rubbing Temple, Then Jolting Alert ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Modern fabric sofa back & cushions
  ctx.fillStyle = '#252630';
  drawRoundedRect(ctx, 165, 1020, 680, 430, 36);
  ctx.fill();
  ctx.fillStyle = '#1c1d26';
  drawRoundedRect(ctx, 145, 1285, 720, 190, 26);
  ctx.fill();

  // Progressive Non-Repetitive Acting:
  // 37.3..41.2s: Slumps forward rubbing her forehead/temple in deep exhaustion
  // 41.35..43.05s ("You struggle to relax"): Passing headlight makes her jolt upright, drop her hand, and snap her gaze right!
  const rubPhase = smoothRange(37.6, 38.8, t) * (1 - smoothRange(41.2, 41.7, t));
  const joltAlert = smoothRange(41.4, 41.9, t);

  const templeRubX = 505 + Math.sin(t * 3.2) * 7;
  const templeRubY = 918;

  drawDetailedCharacter(ctx, {
    role: 'maya',
    x: 475,
    y: 1310,
    scale: 1.04,
    time: t,
    pose: 'seated',
    seatDir: 1,
    headTurn: lerp(-0.1, 0.72, joltAlert),
    headTilt: lerp(0.14 * rubPhase, -0.04, joltAlert),
    torsoLean: lerp(-12 * rubPhase, 14, joltAlert),
    shoulderTension: lerp(0.35, 0.96, joltAlert),
    fatigue: 0.92,
    gazeX: lerp(-0.1, 0.94, joltAlert),
    gazeY: lerp(0.35, -0.22, joltAlert),
    lidOpen: lerp(0.58, 1.25, joltAlert),
    expression: joltAlert > 0.5 ? 'alert' : 'exhausted',
    viewerLeftHand: { x: 405, y: 1255 },
    viewerRightHand: {
      x: lerp(555, templeRubX, rubPhase),
      y: lerp(1245, templeRubY, rubPhase),
    },
    rightHandPose: 'open',
    rimColor: '#93c5fd',
    rimAlpha: 0.34,
    rimSide: 1,
  });

  // Depleting Nervous System Battery / Reserve HUD ("constant alertness is exhausting")
  const meterPop = smoothRange(38.6, 39.2, t);
  if (meterPop > 0.02) {
    ctx.save();
    ctx.globalAlpha = meterPop;
    const mx = 215;
    const my = 945;
    ctx.fillStyle = 'rgba(15, 15, 20, 0.9)';
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
    ctx.lineWidth = 2.4;
    drawRoundedRect(ctx, mx - 90, my - 125, 180, 235, 18);
    ctx.fill();
    ctx.stroke();

    const pct = Math.round(lerp(24, 9, smoothRange(38.6, 42.8, t)));
    ctx.fillStyle = '#ef4444';
    ctx.font = `800 32px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(`${pct}%`, mx, my - 72);

    ctx.fillStyle = 'rgba(248, 250, 252, 0.76)';
    ctx.font = `700 15px 'Inter', sans-serif`;
    ctx.fillText('NEURAL RESERVE', mx, my - 44);

    // Vertical battery bar
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, mx - 32, my - 22, 64, 110, 8);
    ctx.stroke();

    const fillH = (pct / 100) * 98;
    ctx.fillStyle = '#ef4444';
    drawRoundedRect(ctx, mx - 26, my + 82 - fillH, 52, Math.max(8, fillH), 5);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// SHOT 6B (43.05s - 47.20s): Gimbal Walk Past Coworkers ("Question Intentions & Wait for Wrong")
// ============================================================================
function renderShot6B_WalkingHypervigilance(ctx, t) {
  // Smooth lateral gimbal tracking alongside Maya as she walks left-to-right
  const walkU = linearRange(43.05, 47.2, t);
  const mayaX = lerp(310, 680, walkU);
  const cam = {
    panX: lerp(-95, 95, walkU),
    panY: 0,
    zoom: 1.04,
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#161820');
  bg.addColorStop(1, '#101117');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Daylight Office/Studio Corridor & Two Chatting Coworkers ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.65);

  // Glass partition frames
  for (let gx = 80; gx < 1100; gx += 260) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 4;
    ctx.strokeRect(gx, 420, 230, 860);
  }
  ctx.fillStyle = '#15161d';
  ctx.fillRect(-200, 1460, 1500, 480);

  // Two friendly coworkers talking calmly over coffee in background-left/center
  drawDetailedCharacter(ctx, {
    role: 'coworkerA',
    x: 335,
    y: 1215,
    scale: 0.78,
    time: t,
    pose: 'standing',
    headTurn: 0.55,
    expression: 'gentleSmile',
    viewerRightHand: { x: 405, y: 1125 + Math.sin(t * 3) * 8 },
    rightHandPose: 'open',
    rimAlpha: 0.2,
  });

  drawDetailedCharacter(ctx, {
    role: 'coworkerB',
    x: 515,
    y: 1215,
    scale: 0.78,
    time: t,
    pose: 'standing',
    headTurn: -0.55,
    expression: 'speaking',
    viewerLeftHand: { x: 455, y: 1140 },
    leftProp: 'ceramicMug',
    rimAlpha: 0.2,
  });

  // Hypervigilant Threat-Scan Callouts tethering to harmless coworker gestures!
  const q1 = easeOutBack(clamp((t - 43.3) / 0.35, 0, 1), 1.2);
  const q2 = easeOutBack(clamp((t - 45.05) / 0.38, 0, 1), 1.2);

  if (q1 > 0.02) {
    ctx.strokeStyle = hexToRgba('#f59e0b', 0.7 * clamp(q1, 0, 1));
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    drawRoundedRect(ctx, 265, 890, 320, 310, 16);
    ctx.stroke();
    ctx.setLineDash([]);
    drawHudTag(ctx, 425, 830, 'QUESTIONING INTENTIONS', '“Are they talking about me?”', '#f59e0b', q1);
  }
  if (q2 > 0.02) {
    drawHudTag(ctx, 435, 695, 'WAITING FOR IMPACT', 'Bracing for something to go wrong', '#ef4444', q2);
  }
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Maya Walking in Continuous Authentic 2-Leg Stride ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // As Maya walks forward (+X), she glances back over her right/left shoulder toward the coworkers
  // while pulling her jacket lapel protectively with her right hand!
  const glanceBack = smoothRange(43.3, 44.2, t);
  const walkPhase = (t - 43.05) * 5.4;

  drawDetailedCharacter(ctx, {
    role: 'maya',
    x: mayaX,
    y: 1335,
    scale: 0.98,
    time: t,
    pose: 'walking',
    walkCycle: walkPhase,
    headTurn: lerp(0.35, -0.48, glanceBack),
    shoulderTension: 0.72,
    fatigue: 0.65,
    gazeX: lerp(0.3, -0.92, glanceBack),
    lidOpen: 1.14,
    expression: 'watchful',
    // Right hand holds her opposite collar lapel guardedly while left arm swings naturally with stride!
    viewerRightHand: {
      x: mayaX - 18,
      y: 1120,
    },
    rightHandPose: 'fist',
    rimColor: '#f59e0b',
    rimAlpha: 0.35,
    rimSide: -1,
  });
  ctx.restore();

  // --- FOREGROUND PLANE (1.48x): Passing Corridor Mullion ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  ctx.fillStyle = 'rgba(10, 11, 15, 0.84)';
  ctx.fillRect(940, 0, 160, 1920);
  ctx.restore();
}

// ============================================================================
// SHOT 7 (47.20s - 53.95s): Held Stillness & Dawn Turn — Unclasping Old Survival Armor
// ============================================================================
function renderShot7_DawnUnclaspingArmor(ctx, t) {
  // shot-director Rule: Held stillness through "But here's the truth:" (47.2..49.35s),
  // then a slow rising pedestal + push-in as Maya unclasps & sets down the past's heavy armor!
  const rise = smoothRange(49.35, 53.85, t);
  const dawnWarmth = smoothRange(47.6, 53.4, t);

  const cam = {
    panX: 0,
    panY: lerp(14, -36, rise),
    zoom: lerp(1.0, 1.11, rise),
  };

  // Cool night charcoal warming into rich golden daybreak
  const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
  bg.addColorStop(0, lerpColor('#12151e', '#2a2018', dawnWarmth));
  bg.addColorStop(0.55, lerpColor('#171a24', '#3d2a1c', dawnWarmth));
  bg.addColorStop(1, '#120f0d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Tall Studio Window & Slanting Golden Sunrise Beams ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);

  const winGrad = ctx.createLinearGradient(180, 340, 880, 1180);
  winGrad.addColorStop(0, hexToRgba('#fde68a', 0.14 + 0.36 * dawnWarmth));
  winGrad.addColorStop(1, 'rgba(246, 196, 83, 0.03)');
  ctx.fillStyle = winGrad;
  drawRoundedRect(ctx, 190, 360, 700, 840, 18);
  ctx.fill();

  // Window muntin crossbars
  ctx.strokeStyle = '#1e1916';
  ctx.lineWidth = 14;
  ctx.strokeRect(190, 360, 700, 840);
  ctx.beginPath();
  ctx.moveTo(540, 360);
  ctx.lineTo(540, 1200);
  ctx.moveTo(190, 780);
  ctx.lineTo(890, 780);
  ctx.stroke();

  // Volumetric golden morning sunbeams slanting across room
  if (dawnWarmth > 0.05) {
    const beam = ctx.createLinearGradient(220, 380, 820, 1650);
    beam.addColorStop(0, hexToRgba('#fde68a', 0.28 * dawnWarmth));
    beam.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(210, 370);
    ctx.lineTo(740, 370);
    ctx.lineTo(1020, 1720);
    ctx.lineTo(340, 1720);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#171310';
  ctx.fillRect(-100, 1510, 1300, 420);
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Maya Unclasping Heavy Past Armor & Opening Hands to Light ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Progressive Non-Repetitive Acting:
  // 47.2..49.5s: Held stillness looking calmly down at heavy iron survival bracers on her forearms
  // 49.5..51.3s: Right hand reaches across to left forearm to unclasp the iron bracers
  // 51.3..53.95s: Armor plates drop to floor at her feet; shoulders relax down, hands open into sunbeam!
  const reachUnclasp = smoothRange(49.4, 50.35, t) * (1 - smoothRange(50.7, 51.5, t));
  const armorOff = smoothRange(50.45, 51.1, t);
  const openToSun = smoothRange(51.4, 53.3, t);

  const lHandX = lerp(455, 410, openToSun);
  const lHandY = lerp(1150, 1105, openToSun);
  const rHandX = lerp(lerp(625, 472, reachUnclasp), 670, openToSun);
  const rHandY = lerp(lerp(1155, 1138, reachUnclasp), 1100, openToSun);

  drawDetailedCharacter(ctx, {
    role: 'maya',
    x: 540,
    y: 1280,
    scale: 1.02,
    time: t,
    pose: 'standing',
    headTurn: lerp(-0.14, 0.06, openToSun),
    headTilt: lerp(0.08, -0.03, openToSun),
    shoulderTension: lerp(0.68, 0.0, openToSun),
    breathDepth: lerp(0.9, 1.35, openToSun),
    gazeX: lerp(-0.12, 0.08, openToSun),
    gazeY: lerp(0.45, -0.08, openToSun),
    lidOpen: 1.02,
    expression: openToSun > 0.55 ? 'gentleSmile' : 'calm',
    viewerLeftHand: { x: lHandX, y: lHandY },
    viewerRightHand: { x: rHandX, y: rHandY },
    leftHandPose: openToSun > 0.3 ? 'open' : 'relaxed',
    rightHandPose: openToSun > 0.3 ? 'open' : 'relaxed',
    armArmor: 1 - armorOff,
    rimColor: '#fde68a',
    rimAlpha: 0.25 + 0.45 * dawnWarmth,
    rimSide: -1,
  });

  // Heavy Iron Past-Survival Bracers/Shield Plates Falling & Resting on Floor!
  if (armorOff > 0.01) {
    const dropY = lerp(1145, 1525, easeInOutCubic(armorOff));
    ctx.save();
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(540 + side * (95 + armorOff * 38), dropY);
      ctx.rotate(side * armorOff * 0.42);
      ctx.fillStyle = '#363e4c';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      drawRoundedRect(ctx, -38, -18, 76, 36, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  const badgePop = easeOutBack(clamp((t - 51.6) / 0.45, 0, 1), 1.2);
  if (badgePop > 0.02) {
    drawHudTag(
      ctx,
      540,
      680,
      'PAST PROTECTION ≠ FUTURE PRISON',
      'Releasing chronic survival armor',
      '#fde68a',
      badgePop
    );
  }

  ctx.restore();

  // --- FOREGROUND PLANE (1.48x): Rising Golden Dawn Dust Motes ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  drawAmbientMotes(ctx, t, 22, '#fde68a', 0.42 * dawnWarmth);
  ctx.restore();
}

// ============================================================================
// SHOT 8 (53.95s - End): Golden-Hour Healing — Real Danger vs. Old Fear
// ============================================================================
function renderShot8_HealingRegulationFinale(ctx, t, duration) {
  // Gentle crane pull-back & rise revealing spacious warm golden-hour calm
  const crane = smoothRange(53.95, duration - 0.3, t);
  const cam = {
    panX: 0,
    panY: lerp(18, -18, crane),
    zoom: lerp(1.09, 1.0, crane),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#1f241f');
  bg.addColorStop(0.52, '#2d261d');
  bg.addColorStop(1, '#14110e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Warm Golden-Hour Sunburst & Park Horizon ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);

  const sun = ctx.createRadialGradient(540, 820, 40, 540, 820, 680);
  sun.addColorStop(0, 'rgba(253, 230, 138, 0.34)');
  sun.addColorStop(0.55, 'rgba(246, 196, 83, 0.12)');
  sun.addColorStop(1, 'rgba(246, 196, 83, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 150, 1080, 1500);

  // Soft rolling park ridge & distant warm tree silhouettes
  ctx.fillStyle = '#181c18';
  ctx.beginPath();
  ctx.moveTo(-100, 1490);
  ctx.quadraticCurveTo(320, 1420, 680, 1465);
  ctx.quadraticCurveTo(960, 1495, 1200, 1445);
  ctx.lineTo(1200, 1920);
  ctx.lineTo(-100, 1920);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Regulated Brain Cutaway + Grounded Smiling Maya ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Upper Calibration Visual: Prefrontal Cortex Calming Amygdala ("real danger vs. old fear")
  const brainIn = easeOutCubic(clamp((t - 54.05) / 0.7, 0, 1));
  ctx.save();
  ctx.globalAlpha = brainIn;
  drawAnatomicalBrainCutaway(ctx, {
    x: 540,
    y: 545,
    scale: 0.96,
    time: t,
    facing: 1,
    mode: 'regulation',
    showSkull: true,
    intensity: brainIn,
  });
  ctx.restore();

  // Side-by-Side Comparison Cards around the Regulated Brain (56.1s .. end)
  const diffPop = easeOutBack(clamp((t - 56.15) / 0.48, 0, 1), 1.2);
  if (diffPop > 0.02) {
    // Left Card: REAL DANGER (Present Reality Check — Calm Clear Signal)
    drawComparisonCard(ctx, {
      x: 280,
      y: 835,
      title: 'REAL DANGER',
      subtitle: 'Present safety verified',
      color: '#34d399',
      mode: 'steady',
      time: t,
      pop: diffPop,
    });

    // Right Card: OLD FEAR (Past Echo — Jagged Static Dissolving into Harmless Motes!)
    drawComparisonCard(ctx, {
      x: 800,
      y: 835,
      title: 'OLD FEAR',
      subtitle: 'Past echo · Letting go',
      color: '#f6c453',
      mode: 'dissolve',
      time: t,
      pop: easeOutBack(clamp((t - 57.1) / 0.48, 0, 1), 1.2),
    });
  }

  // Maya's Grounded Healing Performance:
  // Takes a deep restorative breath, briefly closes her eyes in peace (55.3..56.0s),
  // lifts her right hand gently to feel a drifting sunbeam mote, and settles into a warm smile.
  const reliefBlink = smoothRange(55.25, 55.55, t) * (1 - smoothRange(55.85, 56.15, t));
  const sunTouch = smoothRange(55.8, 57.8, t);

  drawDetailedCharacter(ctx, {
    role: 'maya',
    x: 540,
    y: 1500,
    scale: 1.12,
    time: t,
    pose: 'standing',
    showLegs: false,
    headTurn: lerp(0.05, 0.16, sunTouch),
    headTilt: lerp(0, -0.04, sunTouch),
    shoulderTension: 0,
    breathDepth: 1.4,
    gazeX: lerp(0, 0.22, sunTouch),
    gazeY: lerp(0, -0.15, sunTouch),
    lidOpen: 1.0 - reliefBlink * 0.92,
    expression: 'gentleSmile',
    viewerLeftHand: { x: 428, y: 1470 },
    viewerRightHand: {
      x: lerp(648, 736, sunTouch),
      y: lerp(1465, 1322, sunTouch),
    },
    rightHandPose: 'open',
    rimColor: '#fde68a',
    rimAlpha: 0.62,
    rimSide: 1,
  });

  // Glowing golden sunbeam mote hovering warmly above Maya's open palm
  if (sunTouch > 0.1) {
    const mx = 758;
    const my = 1292 + Math.sin(t * 2.2) * 6;
    const mg = ctx.createRadialGradient(mx, my, 2, mx, my, 28);
    mg.addColorStop(0, `rgba(255, 251, 235, ${0.95 * sunTouch})`);
    mg.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Final Grounded Closing Thesis Plaque at Bottom Safe Zone
  const outroPop = easeOutBack(clamp((t - 57.6) / 0.5, 0, 1), 1.15);
  if (outroPop > 0.02) {
    drawHudTag(
      ctx,
      540,
      1735,
      'HEALING = PRESENT CLARITY',
      'Your awareness now serves you — not old fear',
      '#34d399',
      outroPop
    );
  }

  ctx.restore();

  // --- FOREGROUND PLANE (1.48x): Warm Sunlit Bokeh Motes ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  drawAmbientMotes(ctx, t, 24, '#fde68a', 0.45);
  ctx.restore();
}

function drawComparisonCard(ctx, { x, y, title, subtitle, color, mode, time, pop }) {
  if (pop <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  const s = clamp(pop, 0, 1.08);
  ctx.scale(s, s);
  ctx.globalAlpha = clamp(pop, 0, 1);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 20;
  ctx.fillStyle = 'rgba(17, 19, 18, 0.9)';
  drawRoundedRect(ctx, -215, -88, 430, 176, 20);
  ctx.fill();
  resetShadow(ctx);

  ctx.strokeStyle = hexToRgba(color, 0.72);
  ctx.lineWidth = 2.4;
  drawRoundedRect(ctx, -215, -88, 430, 176, 20);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = `800 23px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(title, 0, -44);

  ctx.fillStyle = 'rgba(245, 239, 230, 0.82)';
  ctx.font = `600 17px 'Inter', sans-serif`;
  ctx.fillText(subtitle, 0, -16);

  // Signal graph inside card
  if (mode === 'steady') {
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const px = -165 + u * 330;
      const py = 36 + Math.sin(u * Math.PI * 3 + time * 2.5) * 18;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else {
    // Jagged crimson old-fear echo on left half dissolving into floating gold motes on right half!
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 22; i++) {
      const u = i / 22;
      const px = -165 + u * 155;
      const py = 36 + (i % 2 === 0 ? -1 : 1) * (1 - u * 0.65) * 24;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    for (let m = 0; m < 8; m++) {
      const drift = ((time * 0.55 + m * 0.14) % 1);
      const mx = -5 + drift * 165;
      const my = 36 - drift * 22 + Math.sin(time * 2 + m) * 10;
      ctx.fillStyle = hexToRgba('#fde68a', (1 - drift) * 0.9);
      ctx.beginPath();
      ctx.arc(mx, my, 3.8 * (1 - drift * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function lerpColor(hexA, hexB, t) {
  const u = clamp(t, 0, 1);
  const a = parseInt(hexA.replace('#', ''), 16);
  const b = parseInt(hexB.replace('#', ''), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, u));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, u));
  const bl = Math.round(lerp(a & 255, b & 255, u));
  return `rgb(${r}, ${g}, ${bl})`;
}
