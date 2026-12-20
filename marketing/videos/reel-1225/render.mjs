// Renders a reel's index.html (REEL=reel-1225 by default, or REEL=reel-1227) to a silent 1080x1920 30fps MP4, or to stills.
// usage: node render.mjs <clips-dir with <clip>/j/%04d.jpg> <out.mp4> [stills: 1x timeline seconds,comma-separated]
// Run from the repo root so @playwright/test resolves.
import { chromium } from '@playwright/test';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [clips, outFile, stills] = process.argv.slice(2);
const FPS = 30, WORKERS = 4;
const count = Object.fromEntries(readdirSync(clips, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => { try { return [d.name, readdirSync(`${clips}/${d.name}/j`).length]; } catch { return [d.name, 0]; } }));
const b = await chromium.launch();
const open = async () => {
  const page = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
  await page.goto(pathToFileURL(resolve(`marketing/videos/${process.env.REEL ?? 'reel-1225'}/index.html`)).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const frame = async (page, t, path) => {
  await page.evaluate(async ({ t, clips, count }) => {
    const s = srcFrame(t), img = document.getElementById('vid');
    if (s) { const src = `file://${clips}/${s[0]}/j/${String(Math.min(count[s[0]], s[1])).padStart(4, '0')}.jpg`; if (img.getAttribute('src') !== src) { const top = document.getElementById('top'); img.src = top.src = src; await Promise.all([img.decode(), top.decode()]); } }
    render(t);
  }, { t, clips, count });
  await page.screenshot({ path, type: 'jpeg', quality: 94 });
};
if (stills) { const p = await open(); for (const s of stills.split(',')) await frame(p, +s, `${outFile}-${s}.jpg`); }
else {
  const tmp = `${process.env.TMPDIR ?? '/tmp'}/${process.env.REEL ?? 'reel-1225'}-frames`; rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  const pages = await Promise.all(Array.from({ length: WORKERS }, open));
  const total = Math.round(FPS * await pages[0].evaluate(() => window.DURATION / window.SPEED)), speed = await pages[0].evaluate(() => window.SPEED);
  await Promise.all(pages.map(async (p, w) => { for (let i = w; i < total; i += WORKERS) await frame(p, (i / FPS) * speed, `${tmp}/${String(i).padStart(4, '0')}.jpg`); }));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', `${tmp}/%04d.jpg`, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-vf', 'scale=out_range=tv', '-movflags', '+faststart', outFile]);
  console.log('frames', total);
}
await b.close();
