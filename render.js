/**
 * Deterministic Playwright + FFmpeg Renderer (render.js)
 *
 * - Measures exact audio/voiceover.mp3 duration via ffprobe (1:1 audio-video lock)
 * - Mixes voiceover.mp3 (0 dB) + procedural SFX (-13.5..-16.5 dB) + 90 BPM ambient pad (-25.5 dB)
 *   via FFmpeg adelay + amix (compatible with FFmpeg 4.x through 9.1+)
 * - Steps window.setTime(t) deterministically at 30fps in headless Chromium (1080x1920)
 * - Supports `--preview` (renders 2 credit-saving verification PNGs) and `--mix-only`
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.png': 'image/png',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const relPath = cleanUrl === '/' ? '/index.html' : cleanUrl;
      const fullPath = path.join(rootDir, decodeURIComponent(relPath));

      if (!fullPath.startsWith(rootDir) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function measureAudioDuration(audioPath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', audioPath],
    { encoding: 'utf-8' }
  ).trim();
  return parseFloat(out);
}

function amixSupportsNormalizeFlag() {
  try {
    const help = execFileSync('ffmpeg', ['-hide_banner', '-h', 'filter=amix'], { encoding: 'utf-8' });
    return help.includes('normalize');
  } catch {
    return false;
  }
}

function mixAudioTrack(durationSec) {
  const voPath = path.join(__dirname, 'audio', 'voiceover.mp3');
  const sfxDir = path.join(__dirname, 'audio', 'sfx');
  const manifestPath = path.join(sfxDir, 'sfx_manifest.json');
  const outAudio = path.join(__dirname, 'audio', 'mixed_audio.m4a');

  if (!fs.existsSync(manifestPath)) {
    execFileSync('ffmpeg', ['-y', '-i', voPath, '-c:a', 'aac', '-b:a', '192k', outAudio], { stdio: 'inherit' });
    return outAudio;
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const inputs = ['-i', voPath];
  const filterLines = [];
  const mixLabels = ['[vo]'];

  filterLines.push(`[0:a]volume=${manifest.voiceoverGainDb ?? 0}dB[vo]`);

  let inputIdx = 1;
  if (manifest.ambientPad && fs.existsSync(path.join(sfxDir, manifest.ambientPad.file))) {
    inputs.push('-i', path.join(sfxDir, manifest.ambientPad.file));
    filterLines.push(`[${inputIdx}:a]volume=${manifest.ambientPad.gainDb ?? -25.5}dB[amb]`);
    mixLabels.push('[amb]');
    inputIdx++;
  }

  for (let i = 0; i < (manifest.cues || []).length; i++) {
    const cue = manifest.cues[i];
    const cueFile = path.join(sfxDir, cue.file);
    if (!fs.existsSync(cueFile) || cue.time >= durationSec) continue;
    inputs.push('-i', cueFile);
    const delayMs = Math.max(0, Math.round(cue.time * 1000));
    const lbl = `[s${i}]`;
    filterLines.push(`[${inputIdx}:a]volume=${cue.gainDb ?? -15}dB,adelay=${delayMs}|${delayMs}${lbl}`);
    mixLabels.push(lbl);
    inputIdx++;
  }

  const hasNorm = amixSupportsNormalizeFlag();
  if (hasNorm) {
    filterLines.push(
      `${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95[aout]`
    );
  } else {
    filterLines.push(
      `${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:dropout_transition=0,volume=${mixLabels.length},alimiter=limit=0.95[aout]`
    );
  }

  execFileSync(
    'ffmpeg',
    [
      '-y',
      ...inputs,
      '-filter_complex',
      filterLines.join(';'),
      '-map',
      '[aout]',
      '-t',
      durationSec.toFixed(4),
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      outAudio,
    ],
    { stdio: 'inherit' }
  );

  console.log(`[mix] Mixed ${mixLabels.length} audio layers (${durationSec.toFixed(2)}s) -> ${outAudio}`);
  return outAudio;
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    for (const channel of ['chrome', 'msedge']) {
      try {
        console.log(`[render] Falling back to local channel="${channel}"`);
        return await chromium.launch({ headless: true, channel });
      } catch {
        // continue
      }
    }
    throw new Error('Could not launch Playwright Chromium, Chrome, or Edge.');
  }
}

async function main() {
  const args = process.argv.slice(2);
  const isPreview = args.includes('--preview');
  const isMixOnly = args.includes('--mix-only');

  const voPath = path.join(__dirname, 'audio', 'voiceover.mp3');
  const duration = measureAudioDuration(voPath);
  const totalFrames = Math.round(duration * FPS);

  if (isMixOnly) {
    mixAudioTrack(duration);
    return;
  }

  const { server, url } = await startStaticServer(__dirname);
  const browser = await launchBrowser();

  try {
    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__READY__ === true, null, { timeout: 15000 });

    if (isPreview) {
      const previewDir = path.join(__dirname, 'preview');
      fs.mkdirSync(previewDir, { recursive: true });
      // Credit-saving 2-frame verification:
      // t = 17.3s (Shot 3: Maya severing Marcus's crimson manipulation strings + facial detail)
      // t = 57.6s (Shot 8: Golden-hour Prefrontal-Amygdala brain X-ray + Real Danger vs Old Fear + Maya smile)
      const stamps = [
        { t: 17.3, name: 'preview_t17.png' },
        { t: 57.6, name: 'preview_t57.png' },
      ];
      for (const s of stamps) {
        await page.evaluate((timeVal) => window.setTime(timeVal), s.t);
        const outPng = path.join(previewDir, s.name);
        await page.screenshot({ path: outPng, type: 'png' });
        console.log(`[preview] Saved ${outPng} (t = ${s.t}s)`);
      }
      return;
    }

    const mixedAudio = mixAudioTrack(duration);
    const outMp4 = path.join(__dirname, 'output.mp4');

    console.log(`[render] Rendering ${totalFrames} frames (${duration.toFixed(3)}s @ ${FPS}fps) -> ${outMp4}`);

    const ff = spawn(
      'ffmpeg',
      [
        '-y',
        '-f',
        'image2pipe',
        '-vcodec',
        'png',
        '-r',
        String(FPS),
        '-i',
        '-',
        '-i',
        mixedAudio,
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-c:v',
        'libx264',
        '-crf',
        '16',
        '-preset',
        'medium',
        '-pix_fmt',
        'yuv420p',
        '-r',
        String(FPS),
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-shortest',
        '-movflags',
        '+faststart',
        outMp4,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] }
    );

    for (let frame = 0; frame < totalFrames; frame++) {
      const t = frame / FPS;
      await page.evaluate((timeVal) => window.setTime(timeVal), t);
      const buf = await page.screenshot({ type: 'png' });
      const canWrite = ff.stdin.write(buf);
      if (!canWrite) {
        await new Promise((res) => ff.stdin.once('drain', res));
      }
      if (frame % 150 === 0 || frame === totalFrames - 1) {
        console.log(`[render] Frame ${frame + 1}/${totalFrames} (${((frame / totalFrames) * 100).toFixed(1)}%)`);
      }
    }

    ff.stdin.end();
    await new Promise((resolve, reject) => {
      ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`FFmpeg exited with ${code}`))));
    });

    console.log(`[render] Done! Saved ${outMp4}`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
