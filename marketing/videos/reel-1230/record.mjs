// Records the public recommendation pages on seolleil.com at 1080x2220. Read-only; analytics calls are blocked.
// usage: node record.mjs <out-dir> <table|shop|form>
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

const result = 'https://seolleil.com/recommendations?' + new URLSearchParams({ visitDate: '2027-01-09', departureLocation: 'seoul-gangnam', peopleCount: 2, tripDuration: 'same_day', transportType: 'car', skillLevel: 'intermediate', rideType: 'ski', ownsEquipment: false, ownsClothing: true, liftTicketTimeSlot: '6h', priority1: 'transport', priority2: 'rental', priority3: 'scale' });
// Slides the comparison table sideways: all three resorts do not fit on a phone.
const slide = async (ms) => { await p.evaluate(async (ms) => { let e = document.querySelector('main table'); while (e && e.scrollWidth <= e.clientWidth + 4) e = e.parentElement; const to = e.scrollWidth - e.clientWidth, s = performance.now(); await new Promise((done) => { const f = (n) => { const k = Math.min(1, (n - s) / ms); e.scrollLeft = to * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2); k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); }, ms); };
// Radix selects have no accessible name here, so find each one through its visible label.
const pick = async (label, option) => { await p.locator('label,div').filter({ has: p.getByText(label, { exact: true }) }).filter({ has: p.getByRole('combobox') }).last().getByRole('combobox').first().click(); await wait(420); await p.getByRole('option', { name: option, exact: true }).click(); await wait(300); };
const tap = async (name) => { await p.getByRole('button', { name }).last().click(); };
if (clip === 'table') { await open(result); await start(); await wait(700); mark('slide'); await slide(2200); await wait(4500); mark('end'); }
if (clip === 'shop') { await open(result); await p.evaluate(() => scrollTo(0, 700)); await wait(400); await start(); await wait(900); mark('scroll'); await scroll(1160, 900); await wait(1300); await scroll(1480, 1000); await wait(4000); mark('end'); }
if (clip === 'form') {
  await open('https://seolleil.com/plan?mode=recommend'); await wait(1200);
  const day = async () => { await tap('여행 방문 날짜'); await wait(450); if (!(await p.getByRole('button', { name: /2027년 1월 9일/ }).count())) { await tap('Go to the Next Month'); await wait(450); } await p.getByRole('button', { name: /2027년 1월 9일/ }).first().click(); await wait(450); };
  // Off camera: ticket length, clothing, and priorities, so the result matches the other clips.
  await day(); await tap(/다음 단계/); await wait(500);
  await pick('실력', '중급'); await pick('의류 보유', '보유'); await pick('리프트 이용 시간', '6시간권');
  await p.locator('main summary').first().click(); await wait(300);
  await pick('1순위', '대중교통 편리'); await pick('2순위', '렌탈 편의'); await pick('3순위', '규모/코스');
  await p.locator('main summary').first().click(); await tap('이전 단계'); await wait(500); await day(); await p.keyboard.press('Escape'); await wait(400); // picking the same day again clears it await p.evaluate(() => scrollTo(0, 330)); await wait(500);
  await start(); await wait(400); mark('date'); await day(); mark('from'); await pick('이동 계산 기준 지역', '서울 강남'); await wait(200);
  mark('next'); await tap(/다음 단계/); await wait(900); mark('submit'); await tap(/추천/); await p.waitForURL(/recommendations/); mark('result'); await wait(5500); mark('end');
  console.log(decodeURIComponent(new URL(p.url()).search).slice(0, 420));
}
await cdp.send('Page.stopScreencast');
const end = Date.now() / 1000;
writeFileSync(`${dir}/list.txt`, frames.map(([f, t], i) => `file '${f}'\nduration ${Math.max(0.001, (frames[i + 1]?.[1] ?? end) - t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1)[0]}'`);
writeFileSync(`${dir}/marks.json`, JSON.stringify(marks));
console.log(clip, frames.length, JSON.stringify(marks));
await b.close();
