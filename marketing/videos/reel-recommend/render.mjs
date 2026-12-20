// Renders index.html frame by frame to 1080x1920 30fps MP4.
// usage: node render.mjs <recorded-frames-dir> <out.mp4> [only-seconds,comma-separated for stills]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
const [srcDir, outFile, stills] = process.argv.slice(2);
const FPS = 30, DURATION = 19;
const b = await chromium.launch();
const page = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
await page.goto(pathToFileURL(new URL('./index.html', import.meta.url).pathname).href);
await page.evaluate(() => document.fonts.ready);
const frame = async (t, path) => {
  await page.evaluate(async ({ t, srcDir }) => {
    const img = document.getElementById('vid');
    const src = `file://${srcDir}/${String(srcFrame(t)).padStart(4, '0')}.jpg`;
    if (img.getAttribute('src') !== src) { img.src = src; await img.decode().catch(() => {}); }
    render(t);
  }, { t, srcDir });
  await page.screenshot({ path, type: 'jpeg', quality: 93 });
};
const tmp = `${process.env.TMPDIR}/reel-frames`; mkdirSync(tmp, { recursive: true });
if (stills) { for (const s of stills.split(',')) await frame(+s, `${outFile}-${s}.jpg`); }
else {
  for (let i = 0; i < FPS * DURATION; i++) await frame(i / FPS, `${tmp}/${String(i).padStart(4, '0')}.jpg`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', `${tmp}/%04d.jpg`, '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outFile]);
}
await b.close();
