import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AccessorySlotPicker, ShopPriceBreakdown } from "@/components/trip/rental-compare-parts";
import { getRentalOptionsForResort } from "@/lib/pricing";
import { compareRentalShops, type ShopComparison } from "@/lib/rental-shop-comparison";
import { accessoryAddonByKind } from "@/lib/rental-slots";

function comparison(overrides: Partial<ShopComparison>): ShopComparison {
  return {
    shopId: "yongpyong-ski-zone",
    isOfficial: false,
    complete: false,
    missing: ["clothing"],
    picks: [],
    lift: 53_000,
    rental: null,
    equipment: 15_000,
    clothing: 0,
    bundle: 0,
    liftBundle: 0,
    liftBundleHasClothing: false,
    listLift: 53_000,
    listEquipment: 15_000,
    listClothing: 0,
    listBundle: 0,
    listLiftBundle: 0,
    perPerson: null,
    total: null,
    savings: null,
    usesShopLift: true,
    confidence: "phone_confirmed",
    reference: false,
    ...overrides
  };
}

const skiZoneOptions = () => getRentalOptionsForResort("yongpyong").find((item) => item.shop.id === "yongpyong-ski-zone")!.options;

describe("AccessorySlotPicker", () => {
  it("shows toggles only for accessory slots with confirmed prices", () => {
    const html = renderToStaticMarkup(
      createElement(AccessorySlotPicker, { options: skiZoneOptions(), selected: [], onToggle: () => {} })
    );
    expect(html).toContain("헬멧");
    expect(html).toContain("고글");
    expect(html).toContain("보호대");
    expect(html).toContain("₩5,000~");
    expect(html).toContain('aria-pressed="false"');
  });

  it("marks the selected kinds as pressed", () => {
    const html = renderToStaticMarkup(
      createElement(AccessorySlotPicker, { options: skiZoneOptions(), selected: ["helmet"], onToggle: () => {} })
    );
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  });

  it("shows no toggles when a shop has no confirmed accessory prices", () => {
    const groups = getRentalOptionsForResort("wellihilli");
    expect(groups.length).toBeGreaterThan(0);
    for (const group of groups) {
      const html = renderToStaticMarkup(
        createElement(AccessorySlotPicker, { options: group.options, selected: [], onToggle: () => {} })
      );
      expect(html).toContain("확정 가격이 없어요");
      expect(html).not.toContain("<button");
    }
  });
});

describe("ShopPriceBreakdown with accessory rows", () => {
  it("omits price rows without a price instead of labeling them", () => {
    const html = renderToStaticMarkup(createElement(ShopPriceBreakdown, {
      result: comparison({}),
      people: 2,
      needs: { equipment: true, clothing: true }
    }));
    expect(html).toContain("리프트권");
    expect(html).toContain("장비 렌탈");
    // 의류 가격이 없어 행 자체가 안 보인다. 배지도 없다.
    expect(html).not.toContain("의류 렌탈");
    expect(html).not.toContain("가격 미확인");
    expect(html).not.toContain("미확인");
  });

  it("adds chosen accessory slots to the shop card total", () => {
    const groups = getRentalOptionsForResort("yongpyong");
    const days = [{ date: "2026-12-19", timeSlot: "4h" as const }];
    const { results } = compareRentalShops(groups, days, 2, { rideType: "ski", needsEquipment: true, needsClothing: true });
    const result = results.find((item) => item.shopId === "yongpyong-ski-zone")!;
    // 기본 구성: 할인 리프트권 53,000 + 장비 15,000 + 의류 20,000 = 1인 88,000원, 2인 176,000원.
    expect(result.complete).toBe(true);
    expect(result.perPerson).toBe(88_000);
    expect(result.total).toBe(176_000);

    const accessoryRows = accessoryAddonByKind(skiZoneOptions(), days, ["helmet", "goggles", "protective_gear"]).map((row) => ({
      key: `accessory-${row.kind}`,
      label: `${row.label} 추가`,
      amount: row.amount
    }));
    const html = renderToStaticMarkup(
      createElement(ShopPriceBreakdown, { result, people: 2, needs: { equipment: true, clothing: true }, accessoryRows })
    );
    // 추가 슬롯 1인 15,000원 × 2명 = 30,000원. 총액은 176,000 + 30,000 = 206,000원.
    expect(html).toContain("헬멧 추가");
    expect(html).toContain("₩206,000");
    expect(html).toContain("추가 슬롯 포함");
    // 절약액은 리프트권·장비·의류 기본 구성 기준이라 그대로 둔다.
    expect(html).toContain("공식 대비 1인 ₩68,000 저렴");
  });
});
