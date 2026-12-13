import { chromium } from "@playwright/test";
import { buildContentSecurityPolicy } from "../../src/lib/security-headers";
const needsEval = (url: string) => /^https:\/\/seolleil\.com\/(resorts|trips|share|my-trips\/[^/?]+)/.test(url);

async function main() {
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
// Report-Only로 주입해 기능은 막지 않고 위반만 수집한다.
await ctx.route("**/*", async (route) => {
  const req = route.request();
  if (req.resourceType() !== "document" || !req.url().startsWith("https://seolleil.com")) return route.continue();
  const resp = await route.fetch();
  const headers = { ...resp.headers(), "content-security-policy-report-only": buildContentSecurityPolicy({ allowEval: needsEval(req.url()) }) };
  await route.fulfill({ response: resp, headers });
});
const page = await ctx.newPage();
await page.addInitScript(() => { document.addEventListener('securitypolicyviolation', (e) => console.log('CSPV ' + e.violatedDirective + ' | ' + e.blockedURI + ' | ' + e.sourceFile + ':' + e.lineNumber + ' | ' + (e.sample || '').slice(0, 80))); });
const violations = new Map<string, string>();
page.on("console", (m) => { const t = m.text(); if (/^CSPV /.test(t)) violations.set(t.slice(0, 220), page.url().replace("https://seolleil.com", "")); });
const visit = async (path: string, wait = 1500) => { await page.goto("https://seolleil.com" + path, { waitUntil: "networkidle" }); await page.waitForTimeout(wait); };
for (const p of ["/", "/resorts", "/resorts/konjiam", "/plan", "/login", "/privacy", "/recommendations?visitDate=2027-01-10&departureLocation=seoul-gangnam&peopleCount=2&tripDuration=overnight&transportType=car&skillLevel=beginner&rideType=ski&ownsEquipment=false&ownsClothing=false&priority1=beginner&priority2=close&priority3=rental&liftTicketTimeSlot=4h&lodgingCostInput=&endDate=2027-01-12"]) await visit(p, 2500);
// trip with kakao map
let editUrl = "";
try {
  await page.getByRole("button", { name: /이 스키장으로 트립 만들기/ }).first().click();
  await page.getByRole("button", { name: "로그인 없이 링크로 만들기" }).click();
  await page.waitForURL(/\/trips\/[^?]+/, { timeout: 30000 });
  editUrl = page.url().split("?")[0];
  for (const v of ["rental_lift", "lodging", "transport", "budget", "checklist"]) { await page.goto(`${editUrl}?view=${v}`, { waitUntil: "networkidle" }); await page.waitForTimeout(2500); }
} catch (e) { console.log("trip flow error", String(e).slice(0, 150)); }
// login: google button presence only (popup not opened)
await visit("/login?mode=signup", 2500);
try { const [popup] = await Promise.all([page.waitForEvent("popup", { timeout: 8000 }).catch(() => null), page.getByRole("button", { name: /Google/ }).first().click()]); await page.waitForTimeout(4000); console.log("google popup opened:", Boolean(popup)); if (popup) await popup.close(); } catch (e) { console.log("google click error", String(e).slice(0, 120)); }
if (editUrl) { try { await page.goto(editUrl); await page.getByRole("button", { name: "트립 관리 메뉴" }).click(); await page.getByRole("menuitem", { name: "트립 삭제" }).click(); await page.getByRole("button", { name: "트립 삭제" }).click(); await page.waitForURL(/\/$/, { timeout: 30000 }); console.log("cleanup: deleted"); } catch { console.log("CLEANUP FAILED"); } }
console.log("violations:", violations.size);
for (const [m, u] of violations) console.log(" -", u, "|", m);
await browser.close();

}
main().catch((e) => { console.error(e); process.exitCode = 1; });
