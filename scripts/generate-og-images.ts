// OG 이미지(1200x630)를 정적 PNG로 미리 굽는다. 실행: pnpm og:generate
// Worker에서 실시간 생성하지 않는 이유: satori는 woff2를 읽지 못하고 글꼴이 번들 크기를 키운다.
// 디자인은 docs/design.md를 따른다: 평평한 중성 배경, 코발트 하나, 헤어라인, 가격 신뢰도 점. 그라데이션·글로우 없음.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "@playwright/test";
import { resorts } from "../src/data/resorts";
import { getGuideParams, guideTopicLabels } from "../src/lib/guides";

const root = path.resolve(__dirname, "..");
const fontUrl = `file://${path.join(root, "public/fonts/PretendardVariable.woff2")}`;

type Row = { label: string; dot: "confirmed" | "estimated" | "done" | "todo" | "none"; note: string };
type Card = { title: string; rows: Row[]; legend?: boolean };
type Slide = { out: string; kicker: string; title: string; sub: string; card: Card };

const priceRows: Row[] = [
  { label: "리프트권", dot: "confirmed", note: "확인됨" },
  { label: "렌탈", dot: "confirmed", note: "확인됨" },
  { label: "셔틀", dot: "estimated", note: "추정" }
];
const defaultCard: Card = { title: "총비용 비교", rows: priceRows, legend: true };
// 리조트·가이드 이미지는 리조트별 신뢰도를 단정할 수 없으므로 점 없이 항목만 보여 준다.
const itemsCard: Card = {
  title: "한곳에서 비교",
  rows: [
    { label: "리프트권", dot: "none", note: "시즌 가격" },
    { label: "렌탈", dot: "none", note: "시즌 요금" },
    { label: "셔틀", dot: "none", note: "노선·요금" }
  ]
};

const slides: Slide[] = [
  {
    out: "public/og-image.png",
    kicker: "국내 스키장 비교·스키 여행 계획",
    title: "스키장, 이동 시간과 총비용으로 비교해요",
    sub: "리프트권·렌탈·셔틀 시즌 가격과 준비 체크리스트를 한곳에서",
    card: defaultCard
  },
  {
    out: "public/og/share.png",
    kicker: "스키 트립 공유",
    title: "스키 트립에 초대받았어요",
    sub: "일정, 준비물, 렌탈·교통 선택과 비용을 함께 확인해 보세요",
    card: {
      title: "트립 준비 현황",
      rows: [
        { label: "렌탈", dot: "done", note: "준비 완료" },
        { label: "리프트권", dot: "done", note: "선택됨" },
        { label: "교통", dot: "todo", note: "정해야 해요" }
      ]
    }
  },
  ...resorts.map((resort) => ({
    out: `public/og/resorts/${resort.id}.png`,
    kicker: resort.region,
    title: resort.name,
    sub: "리프트권·렌탈·셔틀 시즌 가격 비교",
    card: itemsCard
  })),
  ...getGuideParams().flatMap(({ resortId, topic }) => {
    const resort = resorts.find((item) => item.id === resortId);
    if (!resort) return [];
    return [{
      out: `public/og/guides/${resortId}-${topic}.png`,
      kicker: resort.name,
      title: guideTopicLabels[topic],
      sub: "시즌 기준으로 정리했어요",
      card: itemsCard
    }];
  })
];

const esc = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function dot(kind: Row["dot"]) {
  if (kind === "none") return "";
  if (kind === "confirmed" || kind === "done") return `<i class="dot" style="background:${kind === "done" ? "hsl(222 100% 53%)" : "#10b981"}"></i>`;
  const color = kind === "estimated" ? "#f59e0b" : "hsl(218 12% 40%)";
  return `<i class="dot hollow" style="border-color:${color}"></i>`;
}

function html(slide: Slide) {
  const long = slide.title.length > 13;
  const rows = slide.card.rows
    .map((row) => `<div class="row">${dot(row.dot)}<span class="label">${esc(row.label)}</span><span class="note">${esc(row.note)}</span></div>`)
    .join("");
  const legend = slide.card.legend
    ? `<div class="legend"><span>${dot("confirmed")}확인됨</span><span>${dot("estimated")}추정</span></div>`
    : "";
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
@font-face{font-family:P;src:url("${fontUrl}");font-weight:400 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:hsl(210 25% 98%);color:hsl(222 30% 12%);font-family:P,sans-serif;word-break:keep-all;display:flex;padding:64px 72px;gap:56px;position:relative}
.left{flex:1;display:flex;flex-direction:column;min-width:0}
.brand{display:flex;align-items:center;gap:14px;font-size:30px;font-weight:600}
.brand svg{width:48px;height:48px}
.main{margin-top:auto;margin-bottom:auto;padding-top:24px}
.kicker{font-size:26px;font-weight:500;color:hsl(218 12% 40%)}
h1{margin-top:16px;font-size:${long ? 60 : 72}px;line-height:1.22;font-weight:600;letter-spacing:0}
.sub{margin-top:24px;font-size:28px;line-height:1.5;color:hsl(218 12% 40%);font-weight:400}
.url{font-size:22px;color:hsl(218 12% 40%);font-weight:500}
.card{width:360px;align-self:center;background:#fff;border:1px solid hsl(214 16% 88%);border-radius:20px;box-shadow:0 1px 2px hsl(222 30% 12% / .04);padding:28px 28px 20px}
.card h2{font-size:22px;font-weight:600;color:hsl(218 12% 40%);padding-bottom:16px;border-bottom:1px solid hsl(214 16% 88%)}
.row{display:flex;align-items:center;gap:14px;padding:22px 0;border-bottom:1px solid hsl(214 16% 88%)}
.row:last-of-type{border-bottom:0}
.label{font-size:28px;font-weight:600;flex:1}
.note{font-size:22px;font-weight:500;color:hsl(218 12% 40%)}
.dot{display:inline-block;width:14px;height:14px;border-radius:50%;flex:none}
.hollow{border:3px solid;background:transparent}
.legend{display:flex;gap:24px;padding-top:16px;border-top:1px solid hsl(214 16% 88%);font-size:20px;color:hsl(218 12% 40%);font-weight:500}
.legend span{display:flex;align-items:center;gap:10px}
.bar{position:absolute;left:0;top:0;width:100%;height:8px;background:hsl(222 100% 53%)}
</style></head><body>
<div class="bar"></div>
<div class="left">
<div class="brand"><svg viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="hsl(222 100% 53%)"/><g transform="translate(14 14) scale(1.5)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></g></svg>설레일</div>
<div class="main"><div class="kicker">${esc(slide.kicker)}</div><h1>${esc(slide.title)}</h1><p class="sub">${esc(slide.sub)}</p></div>
<div class="url">seolleil.com</div>
</div>
<div class="card"><h2>${esc(slide.card.title)}</h2>${rows}${legend}</div>
</body></html>`;
}

async function main() {
  const dir = mkdtempSync(path.join(tmpdir(), "og-"));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const slide of slides) {
    const file = path.join(dir, "slide.html");
    writeFileSync(file, html(slide));
    await page.goto(`file://${file}`);
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(root, slide.out);
    mkdirSync(path.dirname(out), { recursive: true });
    await page.screenshot({ path: out });
  }
  await browser.close();
  console.log(`generated ${slides.length} OG images`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
