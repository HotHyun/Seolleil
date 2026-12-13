// 사용자가 보게 될 빈 가격을 실제 계산 엔진으로 점검한다 (로컬 임시 스크립트).
import { resorts } from "../../src/data/resorts";
import { getRentalOptionsForResort, getSellableLiftSlots, resolveLiftPrice } from "../../src/lib/pricing";
import { compareRentalShops } from "../../src/lib/rental-shop-comparison";
import type { TimeSlot } from "../../src/lib/types";

const dates = [{ label: "평일", date: "2027-01-12" }, { label: "주말", date: "2027-01-16" }];
const slots: TimeSlot[] = ["2h", "3h", "4h", "5h", "6h", "7h", "night", "full_day"];

for (const resort of resorts) {
  const lines: string[] = [];
  for (const { label, date } of dates) {
    const sellable = getSellableLiftSlots(resort.id, date);
    const cells = slots.map(slot => {
      const rule = resolveLiftPrice(resort.id, slot, date);
      if (!rule) return `${slot}:없음`;
      const price = "adultPrice" in rule ? rule.adultPrice ?? rule.priceMin : rule.priceMin;
      const tag = rule.referenceSeason ? "참고" : rule.confidence === "confirmed" ? "확정" : rule.confidence;
      return `${slot}:${price ? price.toLocaleString() : "?"}(${tag})`;
    });
    lines.push(`  리프트 ${label} ${date} 판매슬롯[${sellable.join(",")}] ${cells.join(" ")}`);
  }
  const groups = getRentalOptionsForResort(resort.id);
  for (const { label, date } of dates) {
    const { baseline, results } = compareRentalShops(groups, [{ date, timeSlot: "4h" }], 1, { rideType: "ski", needsEquipment: true, needsClothing: true });
    const complete = results.filter(result => result.complete).length;
    const missing: Record<string, number> = {};
    for (const result of results) for (const part of result.missing) missing[part] = (missing[part] ?? 0) + 1;
    lines.push(`  렌탈 ${label} 4h: 샵 ${results.length}곳 중 완전 ${complete}곳, 미확인 ${JSON.stringify(missing)} · 공식기준 리프트 ${baseline.lift ?? "없음"} 렌탈 ${baseline.rental ?? "없음"}`);
    if (label === "평일") {
      const bad = results.filter(result => !result.complete).map(result => groups.find(group => group.shop.id === result.shopId)?.shop.name).slice(0, 40);
      lines.push(`    미확인 샵: ${bad.join(" / ") || "-"}`);
    }
  }
  console.log(`\n■ ${resort.name} (${resort.id})\n${lines.join("\n")}`);
}
