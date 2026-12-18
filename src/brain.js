/**
 * High-Detail Multi-Lobe 2.5D Anatomical Brain & Limbic Survival Circuit X-Ray.
 * Includes distinct Frontal, Parietal, Occipital, and Temporal lobes, Striated Cerebellum,
 * Brainstem, Cortical Sulci/Gyri folds, Deep Limbic Amygdala + Thalamus + Locus Coeruleus
 * survival alarm loop, and Prefrontal Cortex (PFC) calming regulation bridge.
 */
import { clamp, hexToRgba, lerp, resetShadow } from './math.js';

export function drawAnatomicalBrainCutaway(
  ctx,
  {
    x = 540,
    y = 760,
    scale = 1.0,
    time = 0,
    facing = 1, // 1 = facing right (anterior frontal on right), -1 = facing left
    mode = 'survival', // 'survival' (crimson-amber amygdala alarm) | 'vigilance' (gold sensory network) | 'regulation' (emerald-gold PFC calming old fear)
    showSkull = true,
    intensity = 1.0,
  } = {}
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  // 1. Translucent Cranial / Head Profile Cutaway
  if (showSkull) {
    ctx.save();
    const skullGrad = ctx.createRadialGradient(10, -20, 30, 0, 0, 250);
    skullGrad.addColorStop(0, 'rgba(38, 30, 26, 0.76)');
    skullGrad.addColorStop(1, 'rgba(18, 14, 12, 0.92)');
    ctx.fillStyle = skullGrad;
    ctx.strokeStyle =
      mode === 'survival'
        ? 'rgba(239, 68, 68, 0.42)'
        : mode === 'regulation'
        ? 'rgba(52, 211, 153, 0.48)'
        : 'rgba(246, 196, 83, 0.45)';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(-175, 95);
    ctx.bezierCurveTo(-215, 35, -218, -95, -145, -162);
    ctx.bezierCurveTo(-70, -225, 85, -222, 156, -146);
    ctx.bezierCurveTo(192, -108, 198, -58, 194, -22);
    // Nasal bridge & brow ridge facing +X
    ctx.lineTo(216, 18);
    ctx.lineTo(196, 36);
    ctx.bezierCurveTo(196, 88, 174, 134, 124, 146);
    ctx.bezierCurveTo(64, 156, 18, 138, -22, 168);
    ctx.lineTo(-92, 168);
    ctx.bezierCurveTo(-116, 132, -148, 116, -175, 95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 2. Brainstem & Pons
  const stemGrad = ctx.createLinearGradient(-35, 65, 10, 168);
  stemGrad.addColorStop(0, '#9c6b5e');
  stemGrad.addColorStop(1, '#583831');
  ctx.fillStyle = stemGrad;
  ctx.beginPath();
  ctx.moveTo(-28, 66);
  ctx.bezierCurveTo(-8, 72, 18, 86, 12, 118);
  ctx.bezierCurveTo(6, 142, 2, 156, -6, 168);
  ctx.lineTo(-38, 166);
  ctx.bezierCurveTo(-34, 136, -42, 100, -28, 66);
  ctx.closePath();
  ctx.fill();

  // 3. Striated Cerebellum (posterior-inferior, left side when facing +1)
  const cerebGrad = ctx.createRadialGradient(-105, 78, 8, -105, 82, 72);
  cerebGrad.addColorStop(0, '#b97c6d');
  cerebGrad.addColorStop(1, '#6f4339');
  ctx.fillStyle = cerebGrad;
  ctx.strokeStyle = '#3f221c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-158, 62);
  ctx.bezierCurveTo(-172, 92, -146, 126, -98, 124);
  ctx.bezierCurveTo(-56, 122, -36, 98, -42, 70);
  ctx.bezierCurveTo(-68, 52, -128, 46, -158, 62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal cerebellar folia striations
  ctx.strokeStyle = 'rgba(48, 24, 19, 0.65)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) {
    const fy = 68 + i * 10.5;
    ctx.beginPath();
    ctx.moveTo(-152 + i * 4, fy);
    ctx.quadraticCurveTo(-98, fy + 6, -48 - i * 2, fy - 1);
    ctx.stroke();
  }

  // 4. Main Cerebral Cortex Silhouette (Occipital -> Parietal -> Frontal -> Temporal)
  const cortexGrad = ctx.createRadialGradient(18, -56, 20, -10, -28, 205);
  cortexGrad.addColorStop(0, '#e5ad94');
  cortexGrad.addColorStop(0.58, '#c6866e');
  cortexGrad.addColorStop(1, '#845041');

  ctx.fillStyle = cortexGrad;
  ctx.strokeStyle = '#47261e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  // Occipital pole (posterior left)
  ctx.moveTo(-168, 42);
  ctx.bezierCurveTo(-192, -4, -182, -84, -122, -132);
  // Parietal crown
  ctx.bezierCurveTo(-62, -176, 36, -178, 102, -138);
  // Frontal lobe (anterior right)
  ctx.bezierCurveTo(164, -102, 178, -28, 152, 24);
  ctx.bezierCurveTo(132, 54, 88, 54, 58, 44);
  // Temporal lobe sweep
  ctx.bezierCurveTo(72, 68, 46, 96, -8, 92);
  ctx.bezierCurveTo(-58, 88, -86, 68, -94, 54);
  ctx.bezierCurveTo(-124, 58, -150, 56, -168, 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 5. Major Anatomical Fissures (Central Sulcus + Lateral Sylvian Fissure) & Gyri Folds
  ctx.strokeStyle = 'rgba(62, 30, 22, 0.72)';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3.2;

  // Central sulcus (dividing Frontal & Parietal)
  ctx.beginPath();
  ctx.moveTo(-6, -162);
  ctx.bezierCurveTo(-16, -112, 4, -68, -10, -18);
  ctx.stroke();

  // Lateral (Sylvian) fissure (separating Temporal lobe)
  ctx.beginPath();
  ctx.moveTo(-88, 44);
  ctx.bezierCurveTo(-36, 22, 24, 18, 66, 38);
  ctx.stroke();

  // Parieto-occipital sulcus
  ctx.beginPath();
  ctx.moveTo(-116, -126);
  ctx.bezierCurveTo(-102, -78, -118, -36, -112, 4);
  ctx.stroke();

  // Fine cortical sulci branching folds
  ctx.lineWidth = 2.1;
  ctx.strokeStyle = 'rgba(68, 34, 26, 0.54)';
  const sulci = [
    [[34, -142], [46, -98], [26, -62]],
    [[78, -116], [96, -74], [74, -36]],
    [[112, -72], [136, -42], [116, -4]],
    [[36, -32], [74, -22], [108, 12]],
    [[-56, -146], [-48, -96], [-64, -52]],
    [[-88, -96], [-68, -56], [-86, -16]],
    [[-148, -56], [-128, -24], [-146, 16]],
    [[-54, 56], [-12, 52], [32, 66]],
  ];
  for (const [p0, p1, p2] of sulci) {
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]);
    ctx.stroke();
  }

  // 6. Active Regional Highlights & Deep Limbic Sub-Structures
  const pulse = 0.72 + 0.28 * Math.sin(time * 5.2);
  const glowAlpha = clamp(intensity, 0, 1);

  if (mode === 'survival') {
    // Crimson-Amber Deep Limbic Amygdala + Thalamus + Locus Coeruleus Alarm Loop!
    drawRegionGlow(ctx, -6, 36, 38, '#ef4444', 0.85 * glowAlpha * pulse); // Amygdala
    drawRegionGlow(ctx, -18, -4, 34, '#f59e0b', 0.65 * glowAlpha); // Thalamus sensory relay
    drawRegionGlow(ctx, -22, 94, 24, '#fb7185', 0.7 * glowAlpha * pulse); // Brainstem Locus Coeruleus
    drawRegionGlow(ctx, -138, -18, 48, '#f6c453', 0.45 * glowAlpha); // Occipital visual scan

    // Rapid neural alarm arcs from brainstem -> thalamus -> amygdala -> visual/auditory cortex
    const links = [
      [[-22, 94], [-18, -4]],
      [[-18, -4], [-6, 36]],
      [[-6, 36], [-138, -18]],
      [[-6, 36], [18, 62]],
      [[-18, -4], [96, -44]],
    ];
    drawNeuralImpulses(ctx, links, time * 2.3, '#fca5a5', '#f6c453', glowAlpha);
  } else if (mode === 'vigilance') {
    // Extreme Multi-Sensory Awareness Network (Auditory Temporal + Visual Occipital + Social Prefrontal)
    drawRegionGlow(ctx, -138, -16, 52, '#f6c453', 0.78 * glowAlpha * pulse); // Visual cortex
    drawRegionGlow(ctx, -10, 58, 48, '#fbbf24', 0.78 * glowAlpha * pulse); // Auditory / voice-tone temporal
    drawRegionGlow(ctx, 108, -36, 58, '#38bdf8', 0.68 * glowAlpha); // Prefrontal pattern prediction
    drawRegionGlow(ctx, -42, -96, 46, '#f6c453', 0.58 * glowAlpha); // Somatosensory parietal

    const links = [
      [[-138, -16], [-10, 58]],
      [[-10, 58], [108, -36]],
      [[-138, -16], [-42, -96]],
      [[-42, -96], [108, -36]],
    ];
    drawNeuralImpulses(ctx, links, time * 1.5, '#fde68a', '#38bdf8', glowAlpha);
  } else if (mode === 'regulation') {
    // Healing Mode: Warm Emerald-Gold Prefrontal Cortex soothing and regulating the Amygdala!
    const calmWave = 0.8 + 0.2 * Math.sin(time * 2.2);
    drawRegionGlow(ctx, 108, -32, 68, '#34d399', 0.85 * glowAlpha * calmWave); // Prefrontal Cortex (PFC)
    drawRegionGlow(ctx, -6, 36, 30, '#f6c453', 0.48 * glowAlpha); // Calmed Amygdala

    const links = [
      [[108, -32], [44, -6]],
      [[44, -6], [-6, 36]],
    ];
    drawNeuralImpulses(ctx, links, time * 0.9, '#6ee7b7', '#f6c453', glowAlpha);
  }

  ctx.restore();
}

function drawRegionGlow(ctx, cx, cy, radius, color, alpha) {
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, radius);
  g.addColorStop(0, hexToRgba(color, clamp(alpha, 0, 1)));
  g.addColorStop(0.5, hexToRgba(color, clamp(alpha * 0.45, 0, 1)));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // Crisp glowing core node
  ctx.fillStyle = '#fffbeb';
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, 5.2, 0, Math.PI * 2);
  ctx.fill();
  resetShadow(ctx);
  ctx.restore();
}

function drawNeuralImpulses(ctx, links, phase, lineColor, sparkColor, alpha) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  for (let i = 0; i < links.length; i++) {
    const [a, b] = links[i];
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2 - 18;

    ctx.strokeStyle = hexToRgba(lineColor, 0.58);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(mx, my, b[0], b[1]);
    ctx.stroke();

    // Traveling synaptic impulse spark along quadratic Bezier
    const u = (phase + i * 0.27) % 1;
    const inv = 1 - u;
    const sx = inv * inv * a[0] + 2 * inv * u * mx + u * u * b[0];
    const sy = inv * inv * a[1] + 2 * inv * u * my + u * u * b[1];

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = sparkColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    resetShadow(ctx);
  }
  ctx.restore();
}
