// Records the public shuttle guide on seolleil.com at 1080x2220. Read-only; analytics calls are blocked.
// usage: node record.mjs <out-dir> <go|back>-<elysian|alpensia>
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
const [out, clip] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--force-device-scale-factor=3', '--window-size=360,740'] });
const ctx = await b.newContext({ viewport: null, locale: 'ko-KR', timezoneId: 'Asia/Seoul',
  userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
await ctx.addInitScript(() => {
  addEventListener('pointerdown', (e) => {
    const d = document.createElement('div');
    Object.assign(d.style, { position: 'fixed', left: `${e.clientX - 24}px`, top: `${e.clientY - 24}px`, width: '48px', height: '48px', borderRadius: '50%',
      background: 'rgba(20,26,38,.28)', border: '2px solid rgba(255,255,255,.9)', zIndex: 2147483647, pointerEvents: 'none', transition: 'transform .5s ease-out, opacity .5s ease-out' });
    document.documentElement.appendChild(d);
    requestAnimationFrame(() => { d.style.transform = 'scale(1.5)'; d.style.opacity = '0'; });
    setTimeout(() => d.remove(), 650);
  }, true);
});
await ctx.route(/umami/, (r) => r.abort());
const p = await ctx.newPage(); p.setDefaultTimeout(12000);
const dir = `${out}/${clip}`; mkdirSync(dir, { recursive: true });
const cdp = await ctx.newCDPSession(p); const frames = []; const marks = []; let t0 = 0;
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
  const f = `${dir}/f${String(frames.length).padStart(5, '0')}.jpg`; writeFileSync(f, Buffer.from(data, 'base64')); frames.push([f, metadata.timestamp]);
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});
const start = async () => { await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1080, maxHeight: 2220, everyNthFrame: 1 }); t0 = Date.now() / 1000; };
const mark = (n) => marks.push([n, +(Date.now() / 1000 - t0).toFixed(2)]);
const wait = (ms) => p.waitForTimeout(ms);
const scroll = (y, ms) => p.evaluate(({ y, ms }) => new Promise((r) => {
  const s = scrollY, d = y - s, t = performance.now(), e = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  const f = (n) => { const k = Math.min(1, (n - t) / ms); scrollTo(0, s + d * e(k)); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f);
}), { y, ms });
const open = async (url) => { await p.goto(url, { waitUntil: 'networkidle' }); await wait(1500); };

const guide = async (resort, query) => {
  await open(`https://seolleil.com/guides/${resort}/shuttle`); await p.evaluate(() => scrollTo(0, 400)); await wait(400);
  const box = p.getByPlaceholder(/어디서|예:/).first();
  return { box, type: async () => { await box.click(); await wait(350); for (const c of query) { await p.keyboard.insertText(c); await wait(230); } await wait(300); await box.evaluate((e) => e.blur()); } };
};
const Q = { elysian: ['백양리', /백양리역 무료/], alpensia: ['진부', /진부역/] };
const [kind, resort] = clip.split('-');
const g = await guide(resort, Q[resort][0]); const route = p.locator('button,summary', { hasText: Q[resort][1] }).first();
if (kind === 'go') { // type the station, then open the route
  await start(); await wait(500); mark('type'); await g.type(); await wait(500); mark('route'); await route.click(); await wait(700); await scroll(520, 700); await wait(3000); mark('end');
}
if (kind === 'back') { // switch to the return direction, then open the route
  await g.type(); await wait(500); await start(); await wait(400); mark('toggle'); await p.getByText('돌아오는 편', { exact: true }).first().click(); await wait(900); mark('route'); await route.click(); await wait(600); await scroll(540, 600); await wait(3000); mark('end');
}
await cdp.send('Page.stopScreencast');
const end = Date.now() / 1000;
writeFileSync(`${dir}/list.txt`, frames.map(([f, t], i) => `file '${f}'\nduration ${Math.max(0.001, (frames[i + 1]?.[1] ?? end) - t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1)[0]}'`);
writeFileSync(`${dir}/marks.json`, JSON.stringify(marks));
console.log(clip, frames.length, JSON.stringify(marks));
await b.close();
