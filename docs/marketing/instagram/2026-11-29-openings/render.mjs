// 개장 현황 릴스 이미지(1080x1920) 생성: node docs/marketing/instagram/2026-11-29-openings/render.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const dir = dirname(fileURLToPath(import.meta.url));
const font = readFileSync(join(dir, "../../../../public/fonts/PretendardVariable.woff2")).toString("base64");

const rows = [
  ["휘닉스 스노우파크", "11/22(일)", "open"],
  ["모나 용평", "11/22(일)", "open"],
  ["하이원리조트", "11/24(화)", "open"],
  ["오투리조트", "11/26(목)", "open"],
  ["비발디파크", "11/27(금)", "open"],
  ["무주 덕유산", "11/27(금)", "open"],
  ["알펜시아", "11/28(토)", "open"],
  ["엘리시안 강촌", "11/28(토)", "open"],
  ["웰리힐리파크", "12/4(금)", "soon"],
  ["오크밸리", "12/11(금)", "soon"],
  ["곤지암리조트", "12월 중", "tbd"],
  ["에덴밸리", "12월 중순 목표", "tbd"],
  ["지산 포레스트", "미정", "tbd"]
];
const label = { open: "개장", soon: "예정", tbd: "미정" };

const flake = (x, y, r, o) =>
  `<g transform="translate(${x} ${y})" stroke="#fff" stroke-width="${r / 9}" stroke-linecap="round" opacity="${o}">` +
  [0, 60, 120]
    .map((a) => `<g transform="rotate(${a})"><path fill="none" d="M0 ${-r}V${r}M${-r / 4} ${-r * 0.8}L0 ${-r * 0.55}L${r / 4} ${-r * 0.8}M${-r / 4} ${r * 0.8}L0 ${r * 0.55}L${r / 4} ${r * 0.8}"/></g>`)
    .join("") +
  "</g>";

const html = `<!doctype html><html lang="ko"><meta charset="utf-8"><style>
@font-face{font-family:P;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:45 920}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;font-family:P;color:#14213d;
  background:linear-gradient(#a9d6f5 0%,#d3ebfb 45%,#eef7fd 100%);position:relative}
svg{position:absolute;left:0;top:0}
main{position:relative;padding:200px 70px 0;text-align:center}
h2{font-size:58px;font-weight:800;color:#0d2a5c}
h1{font-size:98px;font-weight:900;color:#0b57f0;letter-spacing:-3px;line-height:1.15;
  -webkit-text-stroke:10px #fff;paint-order:stroke fill}
.badge{display:inline-block;margin-top:18px;padding:10px 44px;border-radius:99px;background:#0b57f0;color:#fff;font-size:38px;font-weight:700}
table{width:100%;margin-top:34px;border-collapse:collapse;background:#fff;table-layout:fixed}
th,td{border:2px solid #4b5a75;height:63px;font-size:33px;font-weight:700;white-space:nowrap}
th{background:#0b57f0;color:#fff;font-size:31px}
td.open{background:#bfdcfb;color:#0a3fae;font-weight:900}
td.soon{background:#ffbe4d}
td.tbd{background:#e8eaee;color:#566074}
.cta{display:inline-block;margin-top:30px;padding:16px 46px;border-radius:99px;background:#fff;border:4px solid #0b57f0;color:#0b57f0;font-size:40px;font-weight:800}
footer{position:absolute;left:70px;bottom:60px;font-size:34px;font-weight:800;color:#0b57f0}
</style><body>
<svg width="1080" height="1920" viewBox="0 0 1080 1920">
${flake(95, 120, 70, 0.9)}${flake(205, 215, 40, 0.8)}${flake(70, 290, 28, 0.7)}${flake(985, 130, 46, 0.8)}
<path fill="#8fb8df" d="M0 1640L170 1480L260 1560L430 1420L590 1590L760 1470L890 1570L1080 1450V1920H0Z"/>
<path fill="#fff" d="M430 1420L490 1483L450 1475L425 1500L400 1470L370 1475ZM170 1480L220 1524L185 1520L160 1540L120 1527ZM760 1470L815 1512L775 1508L748 1530L710 1507Z"/>
<path fill="#dbeefb" d="M0 1710Q250 1590 540 1690T1080 1640V1920H0Z"/>
<path fill="#fff" d="M0 1800Q330 1700 640 1790T1080 1760V1920H0Z"/>
<path stroke="#44546f" stroke-width="5" d="M640 1545L1080 1470"/>
<path stroke="#44546f" stroke-width="8" d="M925 1497V1560"/>
<rect x="855" y="1555" width="150" height="130" rx="34" fill="#e8394a"/>
<rect x="875" y="1575" width="50" height="55" rx="10" fill="#cfeaff"/>
<rect x="935" y="1575" width="50" height="55" rx="10" fill="#cfeaff"/>
</svg>
<main>
<h2>스키장 13곳</h2>
<h1>지금 열린 곳은?</h1>
<div class="badge">2026.11.29 기준 · 8곳 개장</div>
<table>
<colgroup><col style="width:42%"><col style="width:35%"><col style="width:23%"></colgroup>
<tr><th>스키장</th><th>개장일</th><th>상태</th></tr>
${rows.map(([n, d, s]) => `<tr><td>${n}</td><td>${d}</td><td class="${s}">${label[s]}</td></tr>`).join("")}
</table>
<div class="cta">같이 갈 친구에게 보내기</div>
</main>
<footer>설레일 | seolleil.com</footer>
</body></html>`;

writeFileSync(join(process.env.TMPDIR ?? dir, "openings.html"), html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(dir, "openings-2026-11-29.png") });
await browser.close();
