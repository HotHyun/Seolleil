import { describe, expect, it } from "vitest";
import { getRentalOptionsForResort } from "@/lib/pricing";
import { filterFullSetEquipmentRules, getShopSlotAvailability, isFullSetEquipmentOption } from "@/lib/rental-slots";
import type { RentalPriceRule } from "@/lib/types";

function rule(id: string, itemType: RentalPriceRule["itemType"], price: number, extra: Partial<RentalPriceRule> = {}): RentalPriceRule {
  return {
    id,
    rentalShopId: "test-shop",
    resortId: "test",
    providerType: "external_shop",
    season: "2026-2027",
    itemType,
    label: id,
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    dayType: "all",
    timeSlot: "4h",
    rideType: "all",
    representativePrice: price,
    sourceType: "official_site",
    confidence: "confirmed",
    lastCheckedAt: "2026-12-16",
    verifiedByHuman: true,
    ...extra
  } as RentalPriceRule;
}

describe("filterFullSetEquipmentRules", () => {
  it("excludes single items when timed full-set rules exist", () => {
    const rules = [
      rule("full-4h", "equipment", 15_000, { label: "일반 스키(통부츠) 4시간", rideType: "ski" }),
      rule("full-6h", "equipment", 20_000, { label: "일반 스키(통부츠) 6시간", timeSlot: "6h", rideType: "ski" }),
      rule("poles", "equipment", 5_000, { label: "스키폴", timeSlot: "all", rideType: "ski" }),
      rule("boots", "equipment", 15_000, { label: "스키 버클부츠", timeSlot: "all", rideType: "ski" })
    ];
    expect(filterFullSetEquipmentRules(rules).map((item) => item.id)).toEqual(["full-4h", "full-6h"]);
  });

  it("keeps all-rules when a shop only sells full sets without time slots", () => {
    const rules = [
      rule("ski-set", "equipment", 25_000, { label: "스키 장비 렌탈", timeSlot: "all", rideType: "ski" }),
      rule("board-set", "equipment", 25_000, { label: "보드 장비 렌탈", timeSlot: "all", rideType: "snowboard" })
    ];
    expect(filterFullSetEquipmentRules(rules).map((item) => item.id)).toEqual(["ski-set", "board-set"]);
  });

  it("keeps the full-set option check scoped to the ride type", () => {
    const rules = [
      rule("ski-set", "equipment", 15_000, { timeSlot: "4h", rideType: "ski" }),
      rule("poles", "equipment", 5_000, { timeSlot: "all", rideType: "ski" })
    ];
    expect(isFullSetEquipmentOption(rules, "ski-set", "ski")).toBe(true);
    expect(isFullSetEquipmentOption(rules, "poles", "ski")).toBe(false);
    expect(isFullSetEquipmentOption(rules, "ski-set", "snowboard")).toBe(false);
  });
});

describe("getShopSlotAvailability with real data", () => {
  it("shows full-set equipment and accessory starting prices for Yongpyong Ski Zone", () => {
    const group = getRentalOptionsForResort("yongpyong").find((item) => item.shop.id === "yongpyong-ski-zone")!;
    const slots = getShopSlotAvailability(group.options);
    const byKind = new Map(slots.map((slot) => [slot.kind, slot.cheapestPrice]));
    // 단품 스키폴 5,000원이 아니라 풀세트 일반 스키 4시간 15,000원이 시작가다.
    expect(byKind.get("equipment")).toBe(15_000);
    expect(byKind.get("clothing")).toBe(20_000);
    expect(byKind.get("helmet")).toBe(5_000);
    expect(byKind.get("goggles")).toBe(5_000);
    expect(byKind.get("protective_gear")).toBe(5_000);
  });

  it("marks accessory slots as unavailable when a shop has no confirmed accessory prices", () => {
    const groups = getRentalOptionsForResort("wellihilli");
    expect(groups.length).toBeGreaterThan(0);
    for (const group of groups) {
      const byKind = new Map(getShopSlotAvailability(group.options).map((slot) => [slot.kind, slot.cheapestPrice]));
      expect(byKind.get("helmet")).toBeNull();
      expect(byKind.get("goggles")).toBeNull();
      expect(byKind.get("protective_gear")).toBeNull();
    }
  });
});
