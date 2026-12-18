/**
 * Deterministic Entry Point (src/main.js)
 * Exposes window.setTime(t) for Playwright frame-exact capture and supports live preview playback.
 */
import { renderCaptions } from './captions.js';
import { renderSceneTimeline } from './scenes.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

let captionsData = { duration: 59.5829, phrases: [] };
let currentTime = 0;
let deterministicLocked = false;

async function boot() {
  try {
    const res = await fetch('./captions.json', { cache: 'no-store' });
    if (res.ok) {
      captionsData = await res.json();
    }
  } catch (err) {
    console.warn('[main] Could not fetch captions.json:', err);
  }

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  drawAt(currentTime);
  window.__READY__ = true;

  // Interactive browser preview fallback when opened outside Playwright render.js
  if (!navigator.webdriver) {
    const t0 = performance.now();
    const tick = (now) => {
      if (deterministicLocked) return;
      const dur = captionsData.duration || 59.5829;
      drawAt(((now - t0) / 1000) % dur);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

function drawAt(t) {
  currentTime = t;
  const dur = captionsData.duration || 59.5829;
  ctx.clearRect(0, 0, 1080, 1920);
  renderSceneTimeline(ctx, t, dur);
  renderCaptions(ctx, captionsData, t);
}

window.setTime = (t) => {
  deterministicLocked = true;
  drawAt(Number(t) || 0);
};

boot();
