import { describe, expect, it } from "vitest";
import { getRentalOptionsForResort } from "@/lib/pricing";
import { accessoryAddonByKind, accessoryIdsForDay, filterFullSetEquipmentRules, getShopSlotAvailability, isFullSetEquipmentOption } from "@/lib/rental-slots";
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

describe("accessoryAddonByKind with real data", () => {
  const skiZone = () => getRentalOptionsForResort("yongpyong").find((item) => item.shop.id === "yongpyong-ski-zone")!;

  it("adds the cheapest confirmed accessory price per kind per day", () => {
    const rows = accessoryAddonByKind(skiZone().options, [{ date: "2026-12-19", timeSlot: "4h" }], ["helmet", "goggles", "protective_gear"]);
    expect(rows).toEqual([
      { kind: "helmet", label: "헬멧", amount: 5_000 },
      { kind: "goggles", label: "고글", amount: 5_000 },
      { kind: "protective_gear", label: "보호대", amount: 5_000 }
    ]);
  });

  it("sums the add-on across ski days", () => {
    const rows = accessoryAddonByKind(
      skiZone().options,
      [
        { date: "2026-12-19", timeSlot: "4h" },
        { date: "2026-12-20", timeSlot: "4h" }
      ],
      ["helmet", "goggles", "protective_gear"]
    );
    expect(rows.reduce((sum, row) => sum + row.amount, 0)).toBe(30_000);
  });

  it("exposes the cheapest rule id for the shop pick prefill", () => {
    const slots = getShopSlotAvailability(skiZone().options);
    const helmet = slots.find((slot) => slot.kind === "helmet")!;
    expect(helmet.cheapestPrice).toBe(5_000);
    expect(helmet.ruleId).not.toBeNull();
    const rule = skiZone().options.find((option) => option.id === helmet.ruleId);
    expect(rule?.itemType).toBe("helmet");
    expect(rule?.representativePrice ?? rule?.priceMin).toBe(5_000);
  });
});

describe("accessoryIdsForDay", () => {
  const day4h = { date: "2026-12-19", timeSlot: "4h" as const };
  const dayNight = { date: "2026-12-19", timeSlot: "night" as const };
  const rules = [
    rule("helmet-all", "helmet", 5_000, { label: "일반 헬멧", timeSlot: "all" }),
    rule("helmet-4h", "helmet", 4_000, { label: "헬멧 4시간", timeSlot: "4h" }),
    rule("goggles", "goggles", 5_000, { label: "일반 고글", timeSlot: "all" }),
    rule("set", "equipment", 15_000, { label: "일반 스키 4시간", timeSlot: "4h" })
  ];

  it("keeps ids that apply to the day", () => {
    expect(accessoryIdsForDay(rules, ["helmet-4h", "goggles"], day4h)).toEqual(["helmet-4h", "goggles"]);
  });

  it("falls back to the cheapest applicable rule of the same kind", () => {
    expect(accessoryIdsForDay(rules, ["helmet-4h"], dayNight)).toEqual(["helmet-all"]);
  });

  it("drops non-accessory and unknown ids", () => {
    expect(accessoryIdsForDay(rules, ["set", "missing", "goggles"], day4h)).toEqual(["goggles"]);
  });
});
