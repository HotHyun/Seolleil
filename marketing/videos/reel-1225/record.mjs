// Records the trip flow at 1080x2220 (a tall phone screen). usage: node record.mjs <out-dir> <trip-url-file> <clip>
// Trip URLs are capability tokens: keep them in a file outside the repo and never print them.
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [out, tripFile, clip] = process.argv.slice(2);
const trip = readFileSync(tripFile, 'utf8').trim();
const b = await chromium.launch({ args: ['--force-device-scale-factor=3', '--window-size=360,740'] });
const ctx = await b.newContext({ viewport: null, locale: 'ko-KR', timezoneId: 'Asia/Seoul', permissions: ['clipboard-read', 'clipboard-write'],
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
  // The share URL is a live token, so show the masked form used on the home page.
  new MutationObserver(() => {
    const w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (/https?:\/\/\S+\/share\/[^\s•]+/.test(w.currentNode.data)) w.currentNode.data = 'https://seolleil.com/share/••••••••';
  }).observe(document, { childList: true, subtree: true, characterData: true });
});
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

if (clip === 'rental') {
  await open(`${trip}?view=rental_lift`); await p.evaluate(() => scrollTo(0, 278)); await wait(700);
  await start(); await wait(900);
  mark('pin'); await p.getByText('비젼 스키샵').first().click(); await wait(1500);
  mark('shop'); await p.locator('[role=dialog]').getByText('비젼 스키샵').first().click(); await wait(2000);
  mark('decide'); await p.getByRole('button', { name: '이 샵으로 정하기' }).click(); await wait(1500);
  mark('confirm'); await p.getByRole('button', { name: '이 샵으로 진행' }).click(); await wait(3500); mark('end');
}
if (clip === 'budget') { await open(`${trip}?view=budget`); await start(); await wait(700); mark('scroll'); await scroll(150, 900); await wait(2600); mark('end'); }
if (clip === 'prepare') { // not a recording: marks a few items done so the companion view has progress
  await open(`${trip}?view=checklist`); await p.getByText('준비물', { exact: true }).first().click(); await wait(500); await start();
  for (const name of ['장갑', '고글', '헬멧', '넥워머/마스크', '두꺼운 양말']) {
    const pick = p.locator(`xpath=//input[@aria-label="${name} 메모"]/ancestor::*[.//button[@role="combobox" or contains(normalize-space(.),"확인 필요") or contains(normalize-space(.),"예약 완료")]][1]//button[contains(normalize-space(.),"확인 필요") or contains(normalize-space(.),"예약 완료")]`).first();
    await pick.click(); await wait(300); await p.getByRole('option', { name: '준비 완료', exact: true }).first().click();
    await wait(1300);
  }
  console.log((await p.locator('main').innerText()).match(/\d+\/23 완료/)?.[0]); await p.screenshot({ path: `${out}/prepare.png` });
}
if (clip === 'share') {
  await open(trip); await start(); await wait(500);
  mark('menu'); await p.getByRole('button', { name: '트립 관리 메뉴' }).click(); await wait(800);
  mark('manage'); await p.getByRole('menuitem', { name: '공유 관리' }).click(); await wait(1100);
  const copy = p.locator('[role=dialog]').getByRole('button', { name: /복사/ }).first();
  if (!(await copy.count())) { await p.getByRole('button', { name: '새 링크' }).last().click(); await copy.waitFor(); await wait(500); }
  mark('copy'); await copy.click(); await wait(2200); mark('end');
}
if (clip === 'companion-checklist') {
  await open(readFileSync(tripFile.replace('trip.txt', 'share.txt'), 'utf8').trim() + '?view=checklist'); await start(); await wait(700);
  mark('scroll'); await scroll(260, 1300); await wait(2500); mark('end');
}
if (clip === 'companion') { await open(readFileSync(tripFile.replace('trip.txt', 'share.txt'), 'utf8').trim()); await start(); await wait(700); mark('scroll'); await scroll(430, 1500); await wait(2200); mark('end'); }
await cdp.send('Page.stopScreencast');
const end = Date.now() / 1000;
writeFileSync(`${dir}/list.txt`, frames.map(([f, t], i) => `file '${f}'\nduration ${Math.max(0.001, (frames[i + 1]?.[1] ?? end) - t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1)[0]}'`);
writeFileSync(`${dir}/marks.json`, JSON.stringify(marks));
console.log(clip, frames.length, JSON.stringify(marks));
await b.close();
