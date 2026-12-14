import { describe, expect, it } from "vitest";
import { getRentalOptionsForResort } from "@/lib/pricing";
import { compareRentalShops, pickShopDay, type ComparisonContext } from "@/lib/rental-shop-comparison";
import type { RentalPriceRule, RentalShop } from "@/lib/types";

const date = "2027-01-10";
const day = { date, timeSlot: "4h" as const };

function shop(id: string): RentalShop {
  return { id, resortId: "test", name: id, equipmentRentalAvailable: true, clothingRentalAvailable: true, lastCheckedAt: "2026-07-16" } as RentalShop;
}

function rule(shopId: string, itemType: RentalPriceRule["itemType"], price: number, extra: Partial<RentalPriceRule> = {}): RentalPriceRule {
  return { id: `${shopId}-${itemType}-${price}`, rentalShopId: shopId, resortId: "test", providerType: "external_shop", season: "26/27", itemType, label: itemType, validFrom: "2026-11-01", validTo: "2027-03-31", dayType: "all", timeSlot: "4h", rideType: "all", representativePrice: price, sourceType: "official_site", confidence: "confirmed", lastCheckedAt: "2026-07-16", verifiedByHuman: true, ...extra } as RentalPriceRule;
}

const context: ComparisonContext = { rideType: "ski", needsEquipment: true, needsClothing: true, officialLift: () => ({ price: 60_000, confidence: "confirmed", reference: false }) };

const official = { shop: shop("test-official-rental"), options: [rule("test-official-rental", "equipment", 40_000), rule("test-official-rental", "clothing", 20_000)] };
const cheap = { shop: shop("cheap"), options: [rule("cheap", "equipment", 25_000), rule("cheap", "clothing", 15_000), rule("cheap", "lift_ticket", 45_000)] };
const bundled = { shop: shop("bundled"), options: [rule("bundled", "equipment", 30_000), rule("bundled", "clothing", 20_000), rule("bundled", "equipment_clothing_package", 42_000)] };
const noClothing = { shop: shop("no-clothing"), options: [rule("no-clothing", "equipment", 20_000)] };

describe("pickShopDay", () => {
  it("uses the shop discount ticket only when it is cheaper than the official ticket", () => {
    expect(pickShopDay(cheap, day, context)).toMatchObject({ lift: 45_000, liftSource: "shop", liftTicketOptionId: cheap.options[2].id });
    expect(pickShopDay(official, day, context)).toMatchObject({ lift: 60_000, liftSource: "official", liftTicketOptionId: null });
    const expensive = { shop: shop("pricey"), options: [rule("pricey", "equipment", 1), rule("pricey", "clothing", 1), rule("pricey", "lift_ticket", 70_000)] };
    expect(pickShopDay(expensive, day, context)).toMatchObject({ lift: 60_000, liftSource: "official" });
  });

  it("takes the package when it beats equipment plus clothing", () => {
    const pick = pickShopDay(bundled, day, context);
    expect(pick).toMatchObject({ rental: 42_000, bundle: 42_000, equipment: 0, clothing: 0, packageOptionId: bundled.options[2].id, equipmentOptionId: null, clothingOptionId: null });
  });

  it("splits the rental price into equipment and clothing", () => {
    expect(pickShopDay(cheap, day, context)).toMatchObject({ equipment: 25_000, clothing: 15_000, bundle: 0 });
  });

  it("shows an equal-priced separate sum as equipment and clothing with their list prices", () => {
    const group = { shop: shop("listed"), options: [
      rule("listed", "equipment", 15_000, { listPrice: 50_000 }),
      rule("listed", "clothing", 20_000),
      rule("listed", "equipment_clothing_package", 35_000, { id: "listed-separate-sum-4h", listPrice: 70_000 })
    ] };
    expect(pickShopDay(group, day, context)).toMatchObject({ rental: 35_000, bundle: 0, equipment: 15_000, listEquipment: 50_000, listClothing: 20_000, packageOptionId: null });
  });

  it("skips equipment or clothing the traveler already owns", () => {
    expect(pickShopDay(cheap, day, { ...context, needsClothing: false }).rental).toBe(25_000);
    expect(pickShopDay(cheap, day, { ...context, needsEquipment: false, needsClothing: false }).rental).toBe(0);
  });

  it("reports what is missing instead of guessing a price", () => {
    expect(pickShopDay(noClothing, day, context)).toMatchObject({ rental: null, missing: ["clothing"] });
    expect(pickShopDay({ shop: shop("empty"), options: [] }, day, { ...context, officialLift: () => null }).missing).toEqual(["equipment", "clothing", "lift"]);
  });
});

describe("lift and equipment packages", () => {
  const equipmentOnly = { shop: shop("bundle-only"), options: [rule("bundle-only", "lift_equipment_package", 63_000, { includesClothing: false }), rule("bundle-only", "clothing", 10_000)] };

  it("covers lift and equipment with one price and adds clothing that is not included", () => {
    const pick = pickShopDay(equipmentOnly, day, context);
    expect(pick).toMatchObject({ lift: 0, liftSource: "package", rental: 73_000, liftBundle: 63_000, clothing: 10_000, packageOptionId: equipmentOnly.options[0].id, clothingOptionId: equipmentOnly.options[1].id, liftTicketOptionId: null, missing: [] });
  });

  it("stays incomplete when required clothing has no price, and is skipped when equipment is owned", () => {
    const group = { shop: equipmentOnly.shop, options: [equipmentOnly.options[0]] };
    expect(pickShopDay(group, day, context).missing).toContain("clothing");
    expect(pickShopDay(group, day, { ...context, needsClothing: false })).toMatchObject({ rental: 63_000, missing: [] });
    expect(pickShopDay(group, day, { ...context, needsEquipment: false, needsClothing: false })).toMatchObject({ lift: 60_000, liftBundle: 0 });
  });

  it("keeps separate prices when they are not more expensive than the package", () => {
    const group = { shop: shop("both"), options: [...cheap.options, rule("both", "lift_equipment_package", 90_000, { includesClothing: true })] };
    expect(pickShopDay(group, day, context)).toMatchObject({ lift: 45_000, rental: 40_000, liftBundle: 0 });
  });

  it("uses the shop's own package with clothing instead of adding clothing to the smaller package", () => {
    const group = { shop: shop("two-packages"), options: [
      rule("two-packages", "clothing", 10_000),
      rule("two-packages", "lift_equipment_package", 60_000, { includesClothing: false }),
      rule("two-packages", "lift_equipment_package", 80_000, { includesClothing: true })
    ] };
    expect(pickShopDay(group, day, context)).toMatchObject({ rental: 80_000, clothing: 0, liftBundleHasClothing: true });
    expect(pickShopDay(group, day, { ...context, needsClothing: false })).toMatchObject({ rental: 60_000 });
  });

  it("compares a package against the official lift ticket plus official rental only", () => {
    const [result] = compareRentalShops([equipmentOnly], [day], 1, context).results;
    expect(result).toMatchObject({ complete: true, perPerson: 73_000, savings: null });
    const both = compareRentalShops([official, equipmentOnly], [day], 1, context).results.find(item => item.shopId === "bundle-only");
    expect(both?.savings).toMatchObject({ perPerson: 120_000 - 73_000, basis: "all" });
    expect(both?.liftBundleHasClothing).toBe(false);
  });

  it("applies a full-rental discount ticket only when equipment and clothing are both rented", () => {
    const group = { shop: shop("full"), options: [...cheap.options.slice(0, 2), rule("full", "lift_ticket", 50_000), rule("full", "lift_ticket", 40_000, { requiresFullRental: true })] };
    expect(pickShopDay(group, day, context).lift).toBe(40_000);
    expect(pickShopDay(group, day, { ...context, needsClothing: false }).lift).toBe(50_000);
  });
});

describe("compareRentalShops", () => {
  const groups = [official, cheap, bundled, noClothing];

  it("totals every ski day and measures savings against the official lift ticket plus official rental", () => {
    const { baseline, results } = compareRentalShops(groups, [day, { date: "2027-01-11", timeSlot: "4h" }], 2, context);
    expect(baseline).toMatchObject({ lift: 120_000, rental: 120_000, perPerson: 240_000, shopId: "test-official-rental" });
    const byId = Object.fromEntries(results.map(result => [result.shopId, result]));
    expect(byId.cheap).toMatchObject({ complete: true, lift: 90_000, equipment: 50_000, clothing: 30_000, perPerson: 2 * (45_000 + 40_000), total: 2 * 2 * 85_000 });
    expect(byId.cheap.savings).toMatchObject({ perPerson: 240_000 - 170_000, total: (240_000 - 170_000) * 2, rate: 29, basis: "all" });
    expect(byId["test-official-rental"].savings).toMatchObject({ perPerson: 0 });
  });

  it("lists complete shops first by total and leaves incomplete shops without a saving", () => {
    const { results } = compareRentalShops(groups, [day], 1, context);
    expect(results.map(result => result.shopId)).toEqual(["cheap", "bundled", "test-official-rental", "no-clothing"]);
    expect(results.at(-1)).toMatchObject({ complete: false, savings: null, perPerson: null, missing: ["clothing"] });
  });

  it("ranks a cheaper package first even when its saving cannot be computed", () => {
    const packaged = { shop: shop("packaged"), options: [rule("packaged", "lift_equipment_package", 70_000, { includesClothing: true })] };
    const { results } = compareRentalShops([cheap, packaged], [day], 1, context);
    expect(results.map(result => result.shopId)).toEqual(["packaged", "cheap"]);
    expect(results[0].savings).toBeNull();
  });

  it("falls back to a lift-only comparison when the resort has no official rental prices", () => {
    const { baseline, results } = compareRentalShops([cheap], [day], 1, context);
    expect(baseline.rental).toBeNull();
    expect(results[0].savings).toMatchObject({ perPerson: 15_000, basis: "lift_only" });
  });

  it("compares only the lift ticket when the traveler owns all equipment", () => {
    const { results } = compareRentalShops(groups, [day], 1, { ...context, needsEquipment: false, needsClothing: false });
    expect(results.find(result => result.shopId === "cheap")).toMatchObject({ perPerson: 45_000, savings: { perPerson: 15_000, basis: "lift_only" } });
  });
});

// 실제 화면과 같은 데이터·계산으로, 가격을 반영한 리조트의 외부 렌탈샵이 "가격 일부 미확인"으로 빠지지 않는지 확인한다.
describe("refreshed resorts price coverage", () => {
  const cases = [
    { resortId: "konjiam", slots: ["2h", "4h", "6h"], withoutPrice: [] as string[] },
    // YG레포츠와 산타마을은 리프트+장비 묶음만 있고 의류 가격이 없다.
    { resortId: "jisan", slots: ["2h", "3h", "4h", "6h"], withoutPrice: ["jisan-kk-391261606", "jisan-yg-leports"] },
    { resortId: "vivaldi", slots: ["5h", "6h"], withoutPrice: [] as string[] },
    {
      resortId: "yongpyong",
      slots: ["4h", "6h", "full_day"],
      withoutPrice: [] as string[],
      withoutPriceBySlot: {
        "4h": ["yongpyong-skinet", "yongpyong-kk-27162880", "yongpyong-kk-1225647759", "yongpyong-kk-12645162", "yongpyong-kk-976958784", "yongpyong-kk-907138481"],
        "6h": ["yongpyong-white-sports", "yongpyong-skinet", "yongpyong-kk-27162880", "yongpyong-kk-1225647759", "yongpyong-kk-12645162", "yongpyong-kk-976958784", "yongpyong-kk-907138481"],
        full_day: ["yongpyong-white-sports", "yongpyong-skinet", "yongpyong-kk-27162880", "yongpyong-kk-1225647759", "yongpyong-kk-12645162", "yongpyong-kk-976958784", "yongpyong-kk-907138481"]
      }
    },
    { resortId: "phoenix", slots: ["4h", "6h", "night"], withoutPrice: ["phoenix-snowland", "phoenix-kkookine", "phoenix-jetski"] },
    { resortId: "wellihilli", slots: ["4h", "7h", "night"], withoutPrice: [], withoutPriceBySlot: { night: ["wellihilli-ski911"] } },
    {
      resortId: "elysian",
      slots: ["3h", "4h", "6h"],
      withoutPrice: ["elysian-worldski"],
      withoutPriceBySlot: {
        "3h": ["elysian-canada", "elysian-worldski"]
      }
    },
    // 가격을 확인하지 못한 업체(목록만 있거나 25/26 값만 있는 곳)는 의류를 포함하면 가격 미확인으로 남는다.
    { resortId: "high1", slots: ["3h", "4h", "7h", "full_day"], withoutPrice: ["high1-kk-22529916", "high1-kk-1221061846", "high1-kk-11584330", "high1-kk-1240262483", "high1-noonnara", "high1-donggang-explorer", "high1-winter-world", "high1-seolleim", "high1-wolnam", "high1-sereno"] },
    { resortId: "muju", slots: ["3h", "4h", "6h"], withoutPrice: ["muju-silkroad", "muju-noritur", "muju-kk-1814631623"] },
    { resortId: "o2", slots: ["4h", "night", "full_day"], withoutPrice: ["o2-resort-package", "o2-snow-world"] },
    { resortId: "edenvalley", slots: ["2h", "3h", "4h", "6h", "night", "full_day"], withoutPrice: [] as string[] },
    { resortId: "alpensia", slots: ["4h", "night", "full_day", "7h"], withoutPrice: ["alpensia-discovery", "alpensia-tatata", "alpensia-waug-rental"] },
    { resortId: "oakvalley", slots: ["4h", "night", "full_day"], withoutPrice: ["oakvalley-ski1004", "oakvalley-mongski", "oakvalley-better-ski", "oakvalley-snb", "oakvalley-maru", "oakvalley-cat-ski", "oakvalley-kk-2139504484", "oakvalley-kk-1594414369", "oakvalley-kk-1191110680", "oakvalley-kk-1899737316", "oakvalley-kk-12557804", "oakvalley-kk-921912297", "oakvalley-firstclub"], withoutPriceBySlot: { full_day: ["oakvalley-advance", "oakvalley-ski1004", "oakvalley-mongski", "oakvalley-better-ski", "oakvalley-snb", "oakvalley-maru", "oakvalley-cat-ski", "oakvalley-kk-2139504484", "oakvalley-kk-1594414369", "oakvalley-kk-1191110680", "oakvalley-kk-1899737316", "oakvalley-kk-12557804", "oakvalley-kk-921912297", "oakvalley-firstclub"] } }
  ] as const;

  it.each(cases)("prices every external $resortId shop on its sellable lift slots", testCase => {
    const { resortId, slots, withoutPrice } = testCase;
    for (const date of ["2026-12-05", "2027-01-13", "2027-02-27"]) {
      for (const timeSlot of slots) {
        const { results } = compareRentalShops(getRentalOptionsForResort(resortId), [{ date, timeSlot }], 2, { rideType: "ski", needsEquipment: true, needsClothing: true });
        const incomplete = results.filter(result => !result.isOfficial && !result.complete).map(result => result.shopId).sort();
        const expected = "withoutPriceBySlot" in testCase ? (testCase.withoutPriceBySlot as Record<string, readonly string[] | undefined>)[timeSlot] ?? withoutPrice : withoutPrice;
        expect(incomplete, `${resortId} ${date} ${timeSlot}`).toEqual([...expected].sort());
      }
    }
  });

  it("uses DrSnow's stored 25/26 rates as labeled references for 26/27 visits", () => {
    const drsnow = getRentalOptionsForResort("yongpyong").find(group => group.shop.id === "yongpyong-drsnow");
    expect(drsnow).toBeDefined();

    const { results } = compareRentalShops([drsnow!], [{ date: "2027-01-13", timeSlot: "4h" }], 1, {
      rideType: "ski",
      needsEquipment: true,
      needsClothing: true
    });

    // 패키지 60,000원(장비+의류)이 따로 빌린 합계와 같아 코드는 패키지를 고른다.
    expect(results[0]).toMatchObject({
      shopId: "yongpyong-drsnow",
      complete: true,
      equipment: 0,
      clothing: 0,
      bundle: 60_000,
      reference: true,
      confidence: "estimated"
    });
  });
});
