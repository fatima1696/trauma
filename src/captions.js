/**
 * Top-third word-synced editorial captions strictly driven by captions.json.
 * Kept cleanly in the upper safe zone (y = 210) so captions never collide with heads.
 */
import { clamp, drawRoundedRect, easeOutBack, resetShadow } from './math.js';

export function renderCaptions(ctx, captionsData, t) {
  if (!captionsData || !Array.isArray(captionsData.phrases)) return;

  const phrase = captionsData.phrases.find((p) => t >= p.start - 0.04 && t <= p.end + 0.08);
  if (!phrase || !phrase.words || phrase.words.length === 0) return;

  const age = Math.max(0, t - phrase.start);
  const pop = clamp(easeOutBack(Math.min(1, age / 0.16), 1.18), 0, 1.08);
  const fadeOut = phrase.end - t < 0.08 ? clamp((phrase.end + 0.08 - t) / 0.16, 0, 1) : 1;

  // Determine active spoken word
  let activeIdx = -1;
  for (let i = 0; i < phrase.words.length; i++) {
    const w = phrase.words[i];
    if (t >= w.start - 0.03 && t <= w.end + 0.06) {
      activeIdx = i;
      break;
    }
    if (t > w.end) activeIdx = i;
  }
  if (activeIdx === -1) activeIdx = 0;

  ctx.save();
  const cy = 208;
  ctx.translate(540, cy);
  ctx.scale(0.94 + 0.06 * pop, 0.94 + 0.06 * pop);
  ctx.globalAlpha = fadeOut;

  const fontSize = 48;
  ctx.font = `900 ${fontSize}px 'Inter', sans-serif`;
  ctx.textBaseline = 'middle';

  const tokens = phrase.words.map((w) => w.word.toUpperCase());
  const spaceW = 18;
  const widths = tokens.map((tok) => ctx.measureText(tok).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, tokens.length - 1);

  // Subtle translucent dark glass backing pill
  const padX = 34;
  const boxH = 90;
  const boxW = Math.min(980, totalW + padX * 2);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(15, 12, 10, 0.84)';
  drawRoundedRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 24);
  ctx.fill();
  resetShadow(ctx);

  ctx.strokeStyle = 'rgba(246, 196, 83, 0.28)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 24);
  ctx.stroke();

  let cursorX = -totalW / 2;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const w = widths[i];
    const isActive = i === activeIdx;

    if (isActive) {
      const wAge = Math.max(0, t - phrase.words[i].start);
      const wScale = 1 + 0.05 * Math.sin(Math.min(1, wAge / 0.14) * Math.PI);

      ctx.save();
      ctx.translate(cursorX + w / 2, 0);
      ctx.scale(wScale, wScale);

      ctx.shadowColor = 'rgba(246, 196, 83, 0.42)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#f6c453';
      drawRoundedRect(ctx, -w / 2 - 11, -31, w + 22, 62, 14);
      ctx.fill();
      resetShadow(ctx);

      ctx.fillStyle = '#14100c';
      ctx.textAlign = 'center';
      ctx.fillText(tok, 0, 2);
      ctx.restore();
    } else {
      ctx.fillStyle = i < activeIdx ? '#f5efe6' : 'rgba(245, 239, 230, 0.86)';
      ctx.textAlign = 'left';
      ctx.fillText(tok, cursorX, 2);
    }

    cursorX += w + spaceW;
  }

  ctx.restore();
}
