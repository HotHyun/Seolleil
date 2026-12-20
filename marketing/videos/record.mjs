// Records Seolleil prod flows as 1080x1920 (360x640 @3x) videos.
import { chromium } from '@playwright/test';
const out = process.argv[2];
const which = process.argv[3] ?? 'all';

const tapIndicator = () => {
  addEventListener('pointerdown', (e) => {
    const d = document.createElement('div');
    Object.assign(d.style, { position: 'fixed', left: `${e.clientX - 22}px`, top: `${e.clientY - 22}px`, width: '44px', height: '44px',
      borderRadius: '50%', background: 'rgba(37,99,235,.28)', border: '2px solid rgba(37,99,235,.7)', zIndex: 2147483647,
      pointerEvents: 'none', transition: 'transform .45s ease-out, opacity .45s ease-out' });
    document.documentElement.appendChild(d);
    requestAnimationFrame(() => { d.style.transform = 'scale(1.6)'; d.style.opacity = '0'; });
    setTimeout(() => d.remove(), 600);
  }, true);
};

async function smoothScrollTo(page, y, ms = 1200) {
  await page.evaluate(({ y, ms }) => new Promise((r) => {
    const s = scrollY, d = y - s, t0 = performance.now();
    const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    const f = (now) => { const t = Math.min(1, (now - t0) / ms); scrollTo(0, s + d * ease(t)); t < 1 ? requestAnimationFrame(f) : r(); };
    requestAnimationFrame(f);
  }), { y, ms });
}
const topOf = (page, sel) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().top + scrollY);

async function session(name, fn, scheme = 'light') {
  // --force-device-scale-factor makes screencast frames 1080x1920; DPR emulation alone yields 360x640
  const b = await chromium.launch({ args: ['--force-device-scale-factor=3', '--window-size=360,640'] });
  const ctx = await b.newContext({
    viewport: null, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36', locale: 'ko-KR', timezoneId: 'Asia/Seoul',
    colorScheme: scheme,
  });
  await ctx.addInitScript(tapIndicator);
  const page = await ctx.newPage();
  const { mkdirSync, writeFileSync } = await import('node:fs');
  const dir = `${out}/${name}`; mkdirSync(dir, { recursive: true });
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const f = `${dir}/f${String(frames.length).padStart(5, '0')}.jpg`;
    writeFileSync(f, Buffer.from(data, 'base64')); frames.push([f, metadata.timestamp]);
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  // start only after first paint, so no blank white frames
  page.startRec = () => cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
  await fn(page);
  await cdp.send('Page.stopScreencast');
  const end = Date.now() / 1000;
  const list = frames.map(([f, t], i) => `file '${f}'\nduration ${((frames[i + 1]?.[1] ?? Math.max(t + 0.5, end)) - t).toFixed(4)}`);
  list.push(`file '${frames.at(-1)[0]}'`);
  writeFileSync(`${dir}/list.txt`, list.join('\n'));
  await ctx.close(); await b.close();
  console.log(name, frames.length, 'frames');
}

const recommend = async (page) => {
  await page.goto('https://seolleil.com/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800); await page.startRec();
  await page.waitForTimeout(1800);
  const y = await topOf(page, 'h2:has-text("어디 갈지 모르겠다면")');
  await smoothScrollTo(page, y - 70, 1800);
  await page.waitForTimeout(700);
  const form = page.locator('form[action="/recommendations"]').last();
  await form.getByLabel('방문 날짜').click();
  await page.waitForTimeout(700);
  await page.locator('[role="gridcell"] button, td button').filter({ hasText: /^26$/ }).first().click();
  await page.waitForTimeout(800);
  await form.getByRole('button', { name: '추천 보기' }).click();
  await page.waitForURL(/recommendations/);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  const h = await page.evaluate(() => document.body.scrollHeight);
  await smoothScrollTo(page, Math.min(1100, h - 640), 3500);
  await page.waitForTimeout(1500);
};

const prices = async (page) => {
  await page.goto('https://seolleil.com/resorts/konjiam', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800); await page.startRec();
  await page.waitForTimeout(1500);
  const lift = await topOf(page, 'h3:has-text("리프트권 확인")');
  await smoothScrollTo(page, lift - 110, 2000);
  await page.waitForTimeout(2200);
  const rental = await topOf(page, 'h3:has-text("주변 렌탈샵")');
  await smoothScrollTo(page, rental - 100, 1600);
  await page.waitForTimeout(1200);
  await smoothScrollTo(page, rental + 900, 4000);
  await page.waitForTimeout(1200);
};

if (which === 'all' || which === 'recommend') await session('recommend', recommend);
if (which === 'all' || which === 'prices') await session('prices', prices);
