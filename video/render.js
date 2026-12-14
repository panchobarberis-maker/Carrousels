// Renders an HTML animation (window.render(t)) frame-by-frame and pipes it into ffmpeg.
// Usage: node video/render.js <html> <out.mp4> [seconds=40] [fps=30]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const [html, out, secs = '40', fpsArg = '30'] = process.argv.slice(2);
  const fps = +fpsArg, frames = Math.round(+secs * fps);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(html), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.ready || null);
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  const only = process.env.STILLS; // e.g. "2,9,13" -> write PNG stills instead
  if (only) {
    for (const s of only.split(',')) {
      await page.evaluate(t => window.render(t), +s);
      await page.screenshot({ path: `${out}_${s}.png` });
    }
    await browser.close(); return;
  }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < frames; f++) {
    await page.evaluate(t => window.render(t), f / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) process.stderr.write(`frame ${f}/${frames}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
})();
