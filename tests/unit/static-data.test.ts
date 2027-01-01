import { getShopStartingPrice } from "@/lib/guides";
import { describe, expect, it } from "vitest";
import { officialRentalItems, officialRentalPrice, type OfficialRentalItems } from "@/data/official-rental-prices";
import { priceRules, rentalPriceRules } from "@/data/prices";
import { getResortLiftGuide } from "@/data/lift-discounts";
import { seasonResearchRecords } from "@/data/season-research";
import { getNearbyLodgingsForResort, nearbyLodgings } from "@/data/resort-map";
import { getResortStory } from "@/data/resort-content";
import { getRentalShopsForResort, rentalShops, resorts } from "@/data/resorts";
import { classifySeasonCategory, getStaticDataReport, validateStaticData } from "@/lib/data-validation";
import { getSellableLiftSlots } from "@/lib/pricing";

describe("static data validation", () => {
  it("separates verified High1 data from listing-only candidates", () => {
    const shops = getRentalShopsForResort("high1");
    expect(shops.some((shop) => shop.id === "high1-myski" && shop.pickupAvailable)).toBe(true);
    // 마이스키가 26/27 확인으로 넘어가 25/26 확인 업체는 포시즌 1곳만 남았다.
    expect(shops.filter((shop) => shop.dataStatus === "verified_25_26").length).toBe(1);
    expect(rentalPriceRules.some((rule) => rule.id === "high1-myski-lift-peak-7h" && rule.representativePrice === 53000)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "high1-repo4u" && rule.season === "2026-2027")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "high1-four-season" && rule.representativePrice === 12000)).toBe(true);
    expect(getNearbyLodgingsForResort("high1")).toHaveLength(12);
    expect(getNearbyLodgingsForResort("high1").filter((lodging) => lodging.id.startsWith("high1-kk-"))).toHaveLength(4);
  });

  it("prices every 26/27 official rental rule from the guide's official rental table", () => {
    const tables: Record<string, OfficialRentalItems> = officialRentalItems;
    const rules = rentalPriceRules.filter((rule) => rule.season === "2026-2027" && rule.rentalShopId?.endsWith("-official-rental"));
    const pricesOf = (items: OfficialRentalItems["equipment"] = []) => items.flatMap((item) => item.prices.map((entry) => entry.price));
    const mismatched = rules.filter((rule) => {
      const table = tables[rule.resortId];
      const equipment = pricesOf(table?.equipment);
      const clothing = pricesOf(table?.clothing);
      const allowed = rule.itemType === "equipment" ? equipment
        : rule.itemType === "clothing" ? clothing
        : rule.itemType === "equipment_clothing_package" ? equipment.flatMap((left) => clothing.map((right) => left + right))
        : pricesOf(table?.protective);
      return !allowed.includes(rule.representativePrice!);
    });
    expect(rules.length).toBeGreaterThan(0);
    expect(mismatched.map((rule) => rule.id)).toEqual([]);
    // 용평 4시간권 의류는 주간권(33,000원)이 아니라 한 타임 요금이다.
    expect(rules.find((rule) => rule.id === "yongpyong-official-rental-clothing-4h-26-27")).toMatchObject({ representativePrice: 22_000 });
    expect(() => officialRentalPrice("konjiam", "equip-full", "없는 라벨")).toThrow();
  });

  it("keeps resort, price, rental, and departure data internally consistent", () => {
    expect(validateStaticData().filter((issue) => issue.severity === "error")).toEqual([]);
  });

  it("covers every resort with official rental and official lodging data", () => {
    for (const resort of resorts) {
      expect(getRentalShopsForResort(resort.id).some((shop) => shop.id.endsWith("official-rental"))).toBe(true);
      expect(getNearbyLodgingsForResort(resort.id).some((lodging) => lodging.distanceMinutes === 0)).toBe(true);
    }
  });

  it("never exposes listing-only rental shops to the price calculator", () => {
    const listingOnlyIds = new Set(
      rentalShops
        .filter((shop) => shop.dataStatus === "listed_25_26" && !shop.id.endsWith("official-rental"))
        .map((shop) => shop.id)
    );

    expect(
      rentalPriceRules.some((rule) => rule.rentalShopId !== undefined && listingOnlyIds.has(rule.rentalShopId))
    ).toBe(false);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "jisan-yg-leports")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "muju-arirang")).toBe(true);
  });

  it("keeps the researched Konjiam rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("konjiam");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(10);
    expect(shops.some((shop) => shop.id === "konjiam-coconut" && shop.dataStatus === "verified_26_27")).toBe(true);
    // 목록에서 뺀 업체는 렌탈샵에도 가격 규칙에도 남지 않는다.
    for (const removed of ["konjiam-iwon", "konjiam-joy", "konjiam-kk-939836491", "konjiam-kk-1728013164"]) {
      expect(shops.some((shop) => shop.id === removed)).toBe(false);
      expect(rentalPriceRules.some((rule) => rule.rentalShopId === removed)).toBe(false);
    }
    // 25/26 확인가는 남기고 26/27 요금을 따로 더한다. 처음 확인한 업체는 26/27 규칙만 있다.
    const seasonsOf = (shopId: string) => new Set(rentalPriceRules.filter((rule) => rule.rentalShopId === shopId).map((rule) => rule.season));
    expect(seasonsOf("konjiam-goodgear")).toEqual(new Set(["2025-2026", "2026-2027"]));
    expect(seasonsOf("konjiam-coconut")).toEqual(new Set(["2026-2027"]));
    // 스키벅스는 26/27 목록에서 제외돼 25/26 참고 규칙만 남고,
    // 청춘스키는 26/27 확정으로 승격돼 25/26 시드 규칙이 사라진다.
    expect(seasonsOf("konjiam-skibucks")).toEqual(new Set(["2025-2026"]));
    expect(seasonsOf("konjiam-youthski")).toEqual(new Set(["2026-2027"]));
  });

  it("uses the standing reservation price for Konjiam shops and keeps the list price alongside", () => {
    const rule = (id: string) => rentalPriceRules.find((item) => item.id === id);

    expect(rule("konjiam-brothers-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 15000, listPrice: 50000 });
    expect(rule("konjiam-brothers-separate-sum-6h-26-27")).toMatchObject({ representativePrice: 45000, listPrice: 130000 });
    expect(rule("konjiam-coconut-clothing-4h-26-27")).toMatchObject({ representativePrice: 14900, listPrice: 20000 });
    expect(rule("konjiam-goodgear-equipment-ski-4h-26-27")?.listPrice).toBeUndefined();
    // 표에 없는 6시간 단품 요금은 만들지 않고 종일권 올렌탈만 둔다.
    // 스키벅스는 26/27 목록에서 제외돼 올렌탈도 25/26 참고 규칙이 된다.
    expect(rule("konjiam-skibucks-equipment-ski-6h-26-27")).toBeUndefined();
    expect(rule("konjiam-skibucks-package-weekend-6h-26-27")).toBeUndefined();
    expect(rule("konjiam-skibucks-package-weekend-6h-25-26")).toMatchObject({ representativePrice: 55000, dayType: "weekend" });
    // 청춘스키 26/27 요금표: 의류 6시간 20,000원(4시간 15,000원).
    expect(rule("konjiam-youthski-clothing-6h-26-27")).toMatchObject({ representativePrice: 20000, confidence: "confirmed" });
    expect(rule("konjiam-youthski-helmet-4h-26-27")).toMatchObject({ representativePrice: 5000, priceMax: 10000 });
    // V스키 보호구: '헬멧/보호대' 표는 6시간 헬멧 10,000원/보호대 5,000원.
    expect(rule("konjiam-vski-protective-6h-26-27")).toMatchObject({ representativePrice: 5000, confidence: "confirmed" });
    expect(rentalPriceRules.filter((item) => item.listPrice !== undefined).every((item) => item.listPrice! >= item.representativePrice!)).toBe(true);
    expect(new Set(rentalPriceRules.map((item) => item.id)).size).toBe(rentalPriceRules.length);
  });

  it("labels Konjiam shop lift tickets without a 26/27 price list as 25/26 references, and treats the boss 26/27 table as confirmed", () => {
    const rule = (id: string) => rentalPriceRules.find((item) => item.id === id);

    expect(rule("konjiam-kk-21962511-lift-4h-weekend-26-27")).toMatchObject({ itemType: "lift_ticket", representativePrice: 72000, listPrice: 96000, confidence: "confirmed" });
    expect(rule("konjiam-kk-21962511-lift-4h-weekend-26-27")?.referenceSeason).toBeUndefined();
    expect(rule("konjiam-kk-21962511-lift-2h-weekday-26-27")).toMatchObject({ representativePrice: 51000, listPrice: 69000, confidence: "confirmed" });
    // 2027-01-01 업체 정정 메일·요금 페이지 대조로 V스키 리프트권은 26/27 확정가가 됐고 실속세트가 추가됐다.
    expect(rule("konjiam-vski-lift-2h-weekday-26-27")).toMatchObject({ representativePrice: 52000, listPrice: 69000, confidence: "confirmed", lastCheckedAt: "2027-01-01" });
    expect(rule("konjiam-vski-lift-2h-weekday-26-27")?.referenceSeason).toBeUndefined();
    expect(rule("konjiam-vski-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 60000, listPrice: 81000 });
    expect(rule("konjiam-vski-package-short-weekday-4h-26-27")).toMatchObject({ itemType: "equipment_clothing_package", representativePrice: 25000 });
    expect(rule("konjiam-vski-package-long-weekend-6h-26-27")).toMatchObject({ itemType: "equipment_clothing_package", representativePrice: 35000 });
    expect(rule("konjiam-vski-lift-package-4h-weekday-clothing-26-27")).toMatchObject({ itemType: "lift_equipment_package", representativePrice: 85000 });
    // 스키벅스 리프트도 25/26 참고 규칙이 된다.
    expect(rule("konjiam-skibucks-lift-2h-weekday-26-27")).toBeUndefined();
    expect(rule("konjiam-skibucks-lift-2h-weekday-25-26")).toMatchObject({ representativePrice: 52000, confidence: "confirmed" });
    expect(rule("konjiam-skibucks-lift-2h-weekday-25-26")?.referenceSeason).toBeUndefined();
    // 타고놀자 리프트는 '상담 문의'만 표시돼 26/27 규칙에서 제외했다.
    expect(rule("konjiam-kk-1780581840-lift-6h-weekend-26-27")).toBeUndefined();
    expect(rule("konjiam-kk-1780581840-lift-4h-weekday-26-27")).toBeUndefined();
    // 2026-12-29 업체 제보·요금 페이지 대조로 현재 예약가(부가세 포함)로 교체하고 장비+의류 패키지를 추가했다.
    expect(rule("konjiam-brothers-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 62700, listPrice: 81000, label: "리프트권 4시간 주중 (부가세 포함)", lastCheckedAt: "2026-12-29" });
    expect(rule("konjiam-brothers-lift-4h-weekend-26-27")).toMatchObject({ representativePrice: 73700, listPrice: 96000 });
    expect(rule("konjiam-brothers-package-short-weekday-4h-26-27")).toMatchObject({ itemType: "equipment_clothing_package", representativePrice: 25000, dayType: "weekday" });
    expect(rule("konjiam-brothers-package-long-weekend-6h-26-27")).toMatchObject({ itemType: "equipment_clothing_package", representativePrice: 35000, dayType: "weekend" });
    // 지산 브라더스는 2026-12-29 업체 제보로 추가한 26/27 확정 업체다.
    expect(rule("jisan-brothers-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 10000, confidence: "confirmed", lastCheckedAt: "2026-12-29" });
    expect(rule("jisan-brothers-separate-sum-4h-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(rule("jisan-brothers-lift-4h-weekday-26-27")).toMatchObject({ itemType: "lift_ticket", representativePrice: 46000, confidence: "confirmed" });
    expect(rule("jisan-brothers-lift-4h-weekend-26-27")).toMatchObject({ representativePrice: 56000 });
    expect(rule("konjiam-ganjiboarder-lift-2h-weekend-26-27")).toMatchObject({ representativePrice: 65000, confidence: "confirmed" });
    expect(rule("konjiam-wski-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 79000, listPrice: 105000 });
    // 2026-12-18 HotHyun 제공 사진 기준 리프트권·패키지(보스·청춘스키·장비좋은집).
    expect(rule("konjiam-kk-21962511-lift-package-4h-weekday-26-27")).toMatchObject({ itemType: "lift_equipment_package", representativePrice: 75000 });
    expect(rule("konjiam-kk-21962511-lift-package-4h-weekday-clothing-26-27")).toMatchObject({ representativePrice: 90000 });
    expect(rule("konjiam-kk-21962511-equipment-ski-4h-26-27")).toBeUndefined();
    expect(rule("konjiam-youthski-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 60000, listPrice: 81000, confidence: "confirmed" });
    expect(rule("konjiam-youthski-lift-package-4h-weekday-26-27")).toMatchObject({ itemType: "lift_equipment_package", representativePrice: 75000 });
    expect(rule("konjiam-youthski-lift-package-4h-weekday-clothing-26-27")).toMatchObject({ representativePrice: 90000 });
    expect(rule("konjiam-goodgear-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 61000, listPrice: 81000, confidence: "confirmed" });
    expect(rule("konjiam-goodgear-lift-package-4h-weekday-26-27")).toMatchObject({ itemType: "lift_equipment_package", representativePrice: 81000 });
    expect(rule("konjiam-goodgear-lift-package-4h-weekday-clothing-26-27")).toMatchObject({ representativePrice: 101000 });
  });

  it("keeps the researched Yongpyong rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("yongpyong");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).map((shop) => shop.id).sort()).toEqual([
      "yongpyong-beaver", "yongpyong-drsnow", "yongpyong-kk-1225647759", "yongpyong-kk-12645162", "yongpyong-kk-2016256650",
      "yongpyong-kk-27162880", "yongpyong-kk-907138481", "yongpyong-kk-976958784", "yongpyong-korea-leisure", "yongpyong-point-ski",
      "yongpyong-rainbow", "yongpyong-ski-zone", "yongpyong-skinet", "yongpyong-tatata", "yongpyong-white-sports"
    ].sort());
    for (const id of ["yongpyong-white-sports", "yongpyong-tatata", "yongpyong-beaver", "yongpyong-korea-leisure", "yongpyong-ski-zone", "yongpyong-point-ski", "yongpyong-kk-2016256650"]) {
      expect(shops.some((shop) => shop.id === id && shop.dataStatus === "verified_26_27")).toBe(true);
    }
    expect(shops.some((shop) => shop.id === "yongpyong-skinet" && shop.dataStatus === "listed_25_26")).toBe(true);
    expect(shops.some((shop) => shop.id === "yongpyong-drsnow" && shop.dataStatus === "verified_25_26")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "yongpyong-white-sports")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "yongpyong-tatata")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "yongpyong-drsnow" && rule.season === "2025-2026" && rule.upcomingFallback)).toBe(true);
  });

  it("applies Yongpyong 26/27 shop prices and keeps child prices as reference fields", () => {
    const rule = (id: string) => rentalPriceRules.find((item) => item.id === id);

    expect(rule("yongpyong-beaver-equipment-ski")).toMatchObject({ season: "2025-2026", sourceUrl: "https://leisure-web.yanolja.com/leisure/10290859" });
    expect(rule("yongpyong-point-ski-equipment-ski")).toMatchObject({ season: "2025-2026", sourceUrl: "https://leisure-web.yanolja.com/leisure/10279706" });
    expect(rule("yongpyong-ski-zone-ski-tong-boots-4h-26-27")).toMatchObject({ representativePrice: 15000, confidence: "phone_confirmed", sourceType: "phone" });
    expect(rule("yongpyong-ski-zone-lift-4h-weekday-highlighted-33-26-27")).toMatchObject({ representativePrice: 53000, childPrice: 47000 });
    expect(rule("yongpyong-ski-zone-lift-4h-weekday-highlighted-33-26-27")?.listPrice).toBeUndefined();
    expect(rule("yongpyong-point-ski-standard-equipment-4h-26-27")).toMatchObject({ representativePrice: 20000, season: "2026-2027" });
    expect(rule("yongpyong-kk-2016256650-beginner-equipment-4h-26-27")).toMatchObject({ representativePrice: 20000, listPrice: 25000 });
    expect(rule("yongpyong-kk-2016256650-lift-4h-weekday-off-early-26-27")).toMatchObject({ representativePrice: 44000, childPrice: 38000 });
    expect(rule("yongpyong-kk-2016256650-lift-4h-weekday-off-early-26-27")?.listPrice).toBeUndefined();
    expect(rule("yongpyong-white-sports-lift-4h-weekday-35-official-26-27")).toMatchObject({ representativePrice: 51350, childPrice: 44850, confidence: "estimated" });
    expect(rule("yongpyong-white-sports-lift-4h-weekday-35-official-26-27")?.listPrice).toBeUndefined();
    expect(rule("yongpyong-beaver-lift-4h-weekday-off-early-26-27")).toMatchObject({ representativePrice: 44000, childPrice: 38000 });
    expect(rule("yongpyong-beaver-lift-4h-weekday-off-early-26-27")?.listPrice).toBeUndefined();
    expect(rule("yongpyong-tatata-lift-4h-weekday-season-26-27")).toMatchObject({ representativePrice: 53000, childPrice: 47000 });
    expect(rule("yongpyong-tatata-lift-4h-weekday-season-26-27")?.listPrice).toBeUndefined();
    expect(rule("yongpyong-skinet-equipment-ski-4h-26-27")).toBeUndefined();
    expect(getSellableLiftSlots("yongpyong", "2026-12-14")).toEqual(["4h", "6h", "full_day"]);
    expect(getSellableLiftSlots("yongpyong", "2026-12-19")).toEqual(["4h", "6h", "full_day"]);
  });

  it("keeps the researched Muju rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("muju");
    const rule = (id: string) => rentalPriceRules.find((item) => item.id === id);

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).map((shop) => shop.id).sort()).toEqual([
      "muju-arirang", "muju-baegam", "muju-hyundai", "muju-kk-1814631623", "muju-mentor",
      "muju-noritur", "muju-silkroad", "muju-skilife", "muju-skiworld", "muju-snowpark"
    ].sort());
    expect(["muju-snowpark", "muju-skilife", "muju-mentor", "muju-skiworld"].every((id) => shops.some((shop) => shop.id === id && shop.dataStatus === "verified_26_27"))).toBe(true);
    expect(shops.some((shop) => shop.id === "muju-kk-1814631623" && shop.dataStatus === "listed_25_26" && shop.url === "https://kingski.co.kr/" && shop.liftTicketSalesAvailable)).toBe(true);
    expect(["muju-kk-1786207473", "muju-kk-11651162", "muju-kk-25818042", "muju-kk-43361738", "muju-kk-11579297"].some((id) => shops.some((shop) => shop.id === id))).toBe(false);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "muju-snowpark")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "muju-skiworld")).toBe(true);
    expect(rule("muju-snowpark-equipment-ski-weekday-3h-26-27")).toMatchObject({ representativePrice: 20000, listPrice: 20000 });
    expect(shops.find((shop) => shop.id === "muju-snowpark")?.phone).toContain("010-2302-2355");
    expect(rule("muju-snowpark-clothing-weekend-6h-26-27")).toMatchObject({ representativePrice: 25000, listPrice: 25000 });
    expect(rule("muju-snowpark-lift-3h-weekday-26-27")).toMatchObject({ representativePrice: 46000, childPrice: 37000, listPrice: undefined });
    expect(rule("muju-skilife-equipment-ski-weekday-all-26-27")).toMatchObject({ representativePrice: 15000 });
    expect(rule("muju-skilife-clothing-weekday-all-26-27")).toMatchObject({ representativePrice: 25000 });
    expect(rule("muju-skilife-clothing-weekend-all-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(shops.find((shop) => shop.id === "muju-skilife")?.phone).toContain("010-4379-0913");
    expect(rule("muju-skilife-clothing-weekday-all-25-26")).toMatchObject({ representativePrice: 20000, season: "2025-2026" });
    expect(rule("muju-skiworld-equipment-ski-all-26-27")).toMatchObject({ representativePrice: 15000 });
    expect(rule("muju-skiworld-clothing-all-26-27")).toMatchObject({ representativePrice: 10000 });
    expect(rule("muju-mentor-equipment-ski-all-26-27")).toMatchObject({ representativePrice: 15000, listPrice: 50000 });
    expect(rule("muju-mentor-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 71000, childPrice: 56000, listPrice: undefined });
    // 2026-12-18 HotHyun 스크린샷 + 공식 페이지 재확인으로 장비 풀세트 값을 정정했다.
    expect(rule("muju-official-rental-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 33000, season: "2026-2027" });
    expect(rule("muju-official-rental-equipment-ski-6h-26-27")).toMatchObject({ representativePrice: 38000, season: "2026-2027" });
    expect(rule("muju-official-rental-separate-sum-6h-26-27")).toMatchObject({ representativePrice: 62000 });
    expect(rule("muju-official-rental-equipment-ski-4h-26-27")?.memo).toContain("소인 27,000원");
    expect(rule("muju-official-rental-equipment-ski-6h-26-27")?.memo).toContain("소인 30,000원");
    const mujuGuide = getResortLiftGuide("muju");
    expect(mujuGuide?.discounts.some((discount) => discount.id === "guest" && discount.rates.rental === 50)).toBe(true);
    expect(mujuGuide?.discounts.find((discount) => discount.id === "member")?.notes[0]).toContain("의류는 회원 30%");
    expect(mujuGuide?.notices.some((notice) => notice.includes("12/22(화) 12:00 재개장"))).toBe(true);
    expect(getSellableLiftSlots("muju", "2027-01-13")).toEqual(["3h", "4h", "6h"]);
    expect(getSellableLiftSlots("muju", "2027-01-16")).toEqual(["3h", "4h", "6h"]);
  });

  it("keeps the researched Alpensia rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("alpensia");
    const rule = (id: string) => rentalPriceRules.find((item) => item.id === id);

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(9);
    // 2026-12-18 HotHyun 노트 병합: 비버네·친절한·화이트스포츠 승격, 포인트스키·타타타·겨울이야기 신규,
    // 스키911·디스커버리·WAUG·용평스키존은 26/27 목록에서 제외(25/26 데이터만 유지).
    expect(shops.some((shop) => shop.id === "alpensia-ski911" && shop.dataStatus === "verified_25_26" && shop.pickupAvailable)).toBe(true);
    expect(shops.some((shop) => shop.id === "alpensia-kind-ski" && shop.dataStatus === "verified_26_27")).toBe(true);
    expect(shops.some((shop) => shop.id === "alpensia-beaver" && shop.dataStatus === "verified_26_27" && shop.liftTicketSalesAvailable)).toBe(true);
    // 용평스키존은 리프트권 표기가 명확하지 않아 2026-12-18 후속 결정으로 제외됐다.
    expect(shops.some((shop) => shop.id === "alpensia-ski-zone" && shop.dataStatus === "verified_26_27")).toBe(false);
    expect(shops.some((shop) => shop.id === "alpensia-winter-story" && shop.dataStatus === "verified_26_27" && shop.liftTicketSalesAvailable)).toBe(true);
    expect(shops.some((shop) => shop.id === "alpensia-point-ski" && shop.dataStatus === "verified_26_27" && shop.liftTicketSalesAvailable)).toBe(true);
    expect(shops.some((shop) => shop.id === "alpensia-tatata" && shop.dataStatus === "verified_26_27")).toBe(true);
    expect(shops.some((shop) => shop.id === "alpensia-kk-2016256650" && shop.dataStatus === "verified_26_27" && shop.latitude !== undefined && shop.longitude !== undefined)).toBe(true);
    expect(shops.some((shop) => shop.id === "alpensia-white-sports" && shop.dataStatus === "verified_26_27" && shop.latitude !== undefined && shop.longitude !== undefined)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "alpensia-ski911")).toBe(true);
    expect(rule("alpensia-beaver-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 20000, season: "2026-2027" });
    expect(rule("alpensia-beaver-lift-package-4h-weekday-26-27")).toMatchObject({ representativePrice: 55500, includesClothing: false });
    expect(rule("alpensia-beaver-lift-package-7h-weekend-clothing-26-27")).toMatchObject({ representativePrice: 96000, includesClothing: true });
    expect(rule("alpensia-kk-2016256650-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 20000, listPrice: 25000 });
    expect(rule("alpensia-kk-2016256650-clothing-7h-26-27")).toMatchObject({ representativePrice: 30000, listPrice: 40000 });
    expect(rule("alpensia-kk-2016256650-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 35500 });
    expect(rule("alpensia-white-sports-equipment-ski-7h-26-27")).toMatchObject({ representativePrice: 25000, confidence: "confirmed" });
    // 화이트스포츠 리프트는 공식가 40% 할인 계산값(추정)이라 확정으로 승격하지 않는다.
    expect(rule("alpensia-white-sports-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 35400, confidence: "estimated", verifiedByHuman: false });
    expect(rule("alpensia-white-sports-lift-night-weekday-26-27")).toMatchObject({ representativePrice: 27600, confidence: "estimated" });
    expect(rule("alpensia-point-ski-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 20000 });
    expect(rule("alpensia-point-ski-lift-night-weekday-26-27")).toMatchObject({ representativePrice: 28000 });
    expect(rule("alpensia-tatata-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 25000 });
    expect(rule("alpensia-tatata-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 35500 });
    // 스키존 26/27 규칙은 제외 결정으로 내렸다.
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "alpensia-ski-zone" && rule.season === "2026-2027")).toBe(false);
    // 타타타 패키지 2종은 타임별 번들로 슬롯에서 고를 수 있다(픽업·리프트 할인권 포함 혜택).
    expect(rule("alpensia-tatata-package-rental-package-weekday-4h-26-27")).toMatchObject({ representativePrice: 49900, itemType: "equipment_clothing_package" });
    expect(rule("alpensia-tatata-package-rental-package-weekend-full_day-26-27")).toMatchObject({ representativePrice: 59900 });
    expect(rule("alpensia-tatata-package-tatata-package-weekday-night-26-27")).toMatchObject({ representativePrice: 69900 });
    expect(rule("alpensia-tatata-package-tatata-package-weekend-7h-26-27")).toMatchObject({ representativePrice: 74900 });
    // 겨울이야기: 장비·의류 20,000/30,000원, 합산 40,000/60,000원이 장비+의류 특가와 같다.
    expect(rule("alpensia-winter-story-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 20000 });
    expect(rule("alpensia-winter-story-separate-sum-4h-26-27")).toMatchObject({ representativePrice: 40000 });
    expect(rule("alpensia-winter-story-separate-sum-full_day-26-27")).toMatchObject({ representativePrice: 60000 });
    expect(rule("alpensia-winter-story-lift-night-weekday-26-27")).toMatchObject({ representativePrice: 28000 });
    expect(rule("alpensia-winter-story-lift-4h-weekday-26-27")?.childPrice).toBeUndefined();
    expect(getSellableLiftSlots("alpensia", "2026-12-12")).toEqual(["4h", "7h", "night", "full_day"]);
    expect(getSellableLiftSlots("alpensia", "2027-01-13")).toEqual(["4h", "7h", "night", "full_day"]);
    expect(getSellableLiftSlots("alpensia", "2027-02-27")).toEqual(["4h", "7h", "night", "full_day"]);
  });

  it("keeps the researched Vivaldi rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("vivaldi");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(7);
    expect(shops.some((shop) => shop.id === "vivaldi-jamesboard" && shop.dataStatus === "verified_26_27")).toBe(true);
    const removed = ["vivaldi-thedream", "vivaldi-kk-1076294107", "vivaldi-kk-1517824190", "vivaldi-kk-9945048", "vivaldi-kk-174594683", "vivaldi-kk-655995239"];
    expect(shops.some((shop) => removed.includes(shop.id))).toBe(false);
    expect(["vivaldi-boss", "vivaldi-snowview", "vivaldi-teamkorea"].every((id) => shops.some((shop) => shop.id === id && shop.dataStatus === "verified_26_27" && shop.latitude !== undefined))).toBe(true);
    expect(shops.some((shop) => shop.id === "vivaldi-tomato" && shop.dataStatus === "verified_26_27")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "vivaldi-jamesboard")).toBe(true);
    const vivaldiRule = (id: string) => rentalPriceRules.find((item) => item.id === id);
    expect(vivaldiRule("vivaldi-tomato-equipment-ski-5h-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(vivaldiRule("vivaldi-tomato-equipment-ski-7h-26-27")).toBeUndefined();
    expect(vivaldiRule("vivaldi-tomato-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 57000 });
    expect(vivaldiRule("vivaldi-smile-clothing-7h-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(vivaldiRule("vivaldi-smile-equipment-ski-6h-26-27")).toMatchObject({ representativePrice: 25000 });
    expect(vivaldiRule("vivaldi-smile-lift-5h-weekday-26-27")).toBeUndefined();
    expect(vivaldiRule("vivaldi-smile-lift-package-5h-weekday-26-27")).toBeUndefined();
    expect(vivaldiRule("vivaldi-smile-lift-package-6h-weekend-clothing-26-27")).toMatchObject({ representativePrice: 110000, includesClothing: true });
    expect(vivaldiRule("vivaldi-vision-lift-5h-weekend-26-27")).toMatchObject({ representativePrice: 51000 });
    // 2026-12-17 비전 스크린샷 기준: 6시간 의류 포함 주말 90,000원. 4시간 의류 포함은
    // 같은 날 받은 깨끗한 사진으로 확인: 주중 70,000원·주말 75,000원.
    expect(vivaldiRule("vivaldi-vision-lift-package-6h-weekend-clothing-26-27")).toMatchObject({ representativePrice: 90000 });
    expect(vivaldiRule("vivaldi-vision-lift-package-4h-weekday-clothing-26-27")).toMatchObject({ representativePrice: 70000 });
    expect(vivaldiRule("vivaldi-vision-lift-package-4h-weekend-clothing-26-27")).toMatchObject({ representativePrice: 75000 });
    expect(vivaldiRule("vivaldi-boardyoon-lift-5h-weekday-26-27")).toMatchObject({ representativePrice: 44000 });
    expect(vivaldiRule("vivaldi-boardyoon-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 35000 });
    expect(vivaldiRule("vivaldi-teamkorea-equipment-ski-5h-26-27")).toMatchObject({ representativePrice: 25000 });
    expect(vivaldiRule("vivaldi-teamkorea-equipment-ski-6h-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(vivaldiRule("vivaldi-kk-15185675-lift-package-5h-weekday-25-26")).toMatchObject({ representativePrice: 58000, upcomingFallback: true });
    expect(vivaldiRule("vivaldi-kk-15185675-lift-package-5h-weekend-25-26")).toMatchObject({ representativePrice: 66000 });
    expect(vivaldiRule("vivaldi-kk-15185675-lift-package-6h-weekend-25-26")).toMatchObject({ representativePrice: 80000 });
    expect(vivaldiRule("vivaldi-kk-15185675-lift-package-6h-weekend-clothing-25-26")).toMatchObject({ representativePrice: 88000 });
    expect(rentalPriceRules.filter((rule) => rule.rentalShopId === "vivaldi-kk-15185675").every((rule) => rule.confidence === "confirmed" && rule.itemType.startsWith("lift"))).toBe(true);
  });

  it("keeps the High1 external shop 26/27 rules by season and slot", () => {
    const shops = getRentalShopsForResort("high1");
    const verifiedIds = ["high1-ski-no1", "high1-kk-8619810", "high1-seven-ski", "high1-high-and-high", "high1-kk-1274154187", "high1-repo4u", "high1-donggang-explorer", "high1-wolnam", "high1-myski", "high1-kk-1221061846", "high1-sereno", "high1-kk-1240262483", "high1-winter-world", "high1-noonnara", "high1-seolleim"];
    expect(verifiedIds.every((id) => shops.some((shop) => shop.id === id && shop.dataStatus === "verified_26_27"))).toBe(true);
    // 사이트를 확인하지 못한 업체와 25/26 값만 있는 업체는 그대로 둔다.
    expect(shops.some((shop) => shop.id === "high1-myski" && shop.dataStatus === "verified_26_27")).toBe(true);
    expect(shops.some((shop) => shop.id === "high1-kk-1240262483" && shop.dataStatus === "verified_26_27")).toBe(true);
    const rule = (id: string) => rentalPriceRules.find((item) => item.id === id);
    expect(rule("high1-kk-8619810-equipment-ski-3h-26-27")).toMatchObject({ representativePrice: 15000 });
    expect(rule("high1-kk-8619810-equipment-ski-7h-26-27")).toMatchObject({ representativePrice: 20000 });
    expect(rule("high1-kk-8619810-equipment-ski-full_day-26-27")).toMatchObject({ representativePrice: 25000 });
    expect(rule("high1-kk-8619810-lift-3h-weekday-off1-26-27")).toMatchObject({ representativePrice: 33000, validFrom: "2026-11-27", validTo: "2026-12-17" });
    expect(rule("high1-kk-8619810-lift-3h-weekend-off1-26-27")).toMatchObject({ representativePrice: 40000 });
    expect(rule("high1-kk-8619810-lift-full_day-weekend-peak-26-27")).toMatchObject({ representativePrice: 72000, validFrom: "2026-12-18", validTo: "2027-02-21" });
    // 2026-12-17 추가 확인분: 동강탐험대는 레포투유와 같은 제휴가지만 7시간 준성수기(43,000/52,000원)가 일반 공통가와 다르다.
    expect(rule("high1-donggang-explorer-lift-7h-weekday-off1-26-27")).toMatchObject({ representativePrice: 43000, validFrom: "2026-11-24", validTo: "2026-12-17" });
    expect(rule("high1-donggang-explorer-lift-7h-weekend-off1-26-27")).toMatchObject({ representativePrice: 52000 });
    // 스타스키샵 성수기는 12/19부터, 베스트스키샵 성수기는 12/20~2/22다.
    expect(rule("high1-kk-1221061846-lift-3h-weekday-peak-26-27")).toMatchObject({ representativePrice: 43000, validFrom: "2026-12-19", validTo: "2027-02-21" });
    expect(rule("high1-kk-1240262483-lift-3h-weekday-peak-26-27")).toMatchObject({ representativePrice: 43000, validFrom: "2026-12-20", validTo: "2027-02-22" });
    expect(rule("high1-myski-equipment-ski-3h-26-27")).toMatchObject({ representativePrice: 15000 });
    expect(rule("high1-kk-8619810-lift-7h-weekday-off2-26-27")).toMatchObject({ representativePrice: 44000, validFrom: "2027-02-22" });
    // 설래임 위치는 카카오 장소가 없어 네이버 장소(12442892) 기준으로 넣었다.
    expect(shops.find((shop) => shop.id === "high1-seolleim")).toMatchObject({
      latitude: 37.2071625,
      longitude: 128.844448,
      naverPlaceId: "12442892",
      address: "강원특별자치도 정선군 고한읍 고한리 120-4",
    });
    expect(shops.find((shop) => shop.id === "high1-seolleim")?.mapLinks?.naver).toContain("place/12442892");
    expect(rule("high1-ski-no1-clothing-4h-26-27")).toMatchObject({ representativePrice: 22000 });
    expect(rule("high1-ski-no1-lift-package-4h-weekend-off1-26-27")).toMatchObject({ representativePrice: 59000, includesClothing: false });
    expect(rule("high1-ski-no1-lift-package-full_day-weekday-clothing-peak-26-27")).toMatchObject({ representativePrice: 117000, includesClothing: true });
    expect(rule("high1-kk-1274154187-lift-3h-weekday-off1-26-27")).toMatchObject({ representativePrice: 34000, validFrom: "2026-11-24" });
    expect(rule("high1-kk-1274154187-lift-package-7h-weekend-off2-26-27")).toMatchObject({ representativePrice: 72000 });
    expect(rule("high1-seven-ski-clothing-full_day-26-27")).toMatchObject({ representativePrice: 20000 });
    expect(rule("high1-high-and-high-lift-3h-weekday-peak-26-27")).toMatchObject({ representativePrice: 42000 });
    expect(rule("high1-repo4u-lift-7h-weekday-off1-26-27")).toMatchObject({ representativePrice: 43000 });
    // 리프트에 정상가 비교가격(하이원 정상요금)은 listPrice로 넣지 않는다.
    expect(rentalPriceRules.filter((item) => item.rentalShopId?.startsWith("high1") && item.season === "2026-2027" && item.listPrice !== undefined)).toEqual([]);
  });

  it("keeps only Eden Valley shops found through Google with usable sites and verified price rules", () => {
    const shops = getRentalShopsForResort("edenvalley");
    const externalShops = shops.filter((shop) => !shop.id.endsWith("official-rental"));

    expect(new Set(externalShops.map((shop) => shop.id))).toEqual(new Set(["edenvalley-modooski", "edenvalley-kk-176524732", "edenvalley-ganzitag"]));
    expect(externalShops.every((shop) => shop.dataStatus === "verified_26_27" && shop.url)).toBe(true);
    expect(priceRules.find((rule) => rule.id === "edenvalley-lift-4h-26-27")).toMatchObject({ season: "2026-2027", adultPrice: 55000, childPrice: 44000 });
    expect(priceRules.find((rule) => rule.id === "edenvalley-lift-full_day-26-27")).toMatchObject({ season: "2026-2027", adultPrice: 77000, childPrice: 62000 });
    expect(getSellableLiftSlots("edenvalley", "2027-01-16")).toEqual(["4h", "full_day"]);
    expect(shops.find((shop) => shop.id === "edenvalley-official-rental")).toMatchObject({ dataStatus: "verified_26_27", liftTicketSalesAvailable: true });
    // 공식 렌탈 규칙은 1타임(4시간)·2타임(종일) 슬롯별로 나뉘었다. 2026-12-18 공식 사진으로 재확인했다.
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-official-rental-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 22000, priceMax: 22000, season: "2026-2027" });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-official-rental-equipment-ski-full_day-26-27")).toMatchObject({ representativePrice: 31000, priceMax: 31000, season: "2026-2027" });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-official-rental-clothing-4h-26-27")).toMatchObject({ representativePrice: 17000, priceMax: 17000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-official-rental-clothing-full_day-26-27")).toMatchObject({ representativePrice: 24000, priceMax: 24000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-official-rental-separate-sum-4h-26-27")).toMatchObject({ representativePrice: 39000, priceMax: 39000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-official-rental-separate-sum-full_day-26-27")).toMatchObject({ representativePrice: 55000, priceMax: 55000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-modooski-equipment-ski-weekday-all-26-27")).toMatchObject({ season: "2026-2027", representativePrice: 10000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-modooski-equipment-ski-weekend-all-26-27")).toMatchObject({ season: "2026-2027", representativePrice: 15000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-modooski-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 36000, childPrice: 29000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-modooski-lift-package-4h-weekday-26-27")).toMatchObject({ representativePrice: 46000, childPrice: 39000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-modooski-lift-package-full_day-weekend-26-27")).toMatchObject({ representativePrice: 75000, childPrice: 64000 });
    // 펀박스는 2026-12-18 네이버 예약 판매 상품 기준이다. 장비 주말가가 분리됐고, 리프트 단품·헬멧·고글은 판매 근거가 없어 규칙이 없다.
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-kk-176524732-equipment-ski-weekday-all-26-27")).toMatchObject({ representativePrice: 10000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-kk-176524732-equipment-ski-weekend-all-26-27")).toMatchObject({ representativePrice: 15000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-kk-176524732-lift-package-4h-weekday-26-27")).toMatchObject({ representativePrice: 40000, childPrice: 33000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-kk-176524732-lift-package-full_day-weekend-26-27")).toMatchObject({ representativePrice: 68000, childPrice: 58000 });
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "edenvalley-kk-176524732" && rule.itemType === "lift_ticket")).toBe(false);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "edenvalley-kk-176524732" && (rule.itemType === "helmet" || rule.itemType === "goggles"))).toBe(false);
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-kk-176524732-protective-all-26-27")).toMatchObject({ representativePrice: 5000 });
    // 간지택 5시간 패키지는 2026-12-18 요금표에 없어 삭제했다.
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-ganzitag-lift-package-4h-weekend-26-27")).toMatchObject({ representativePrice: 51000, childPrice: 43000 });
    expect(rentalPriceRules.find((rule) => rule.id === "edenvalley-ganzitag-lift-package-full_day-weekday-26-27")).toMatchObject({ representativePrice: 60000, childPrice: 50000 });
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "edenvalley-ganzitag" && rule.timeSlot === "5h")).toBe(false);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "edenvalley-superman")).toBe(false);
    expect(shops.some((shop) => ["edenvalley-kk-1900297618", "edenvalley-kk-425382370", "edenvalley-kk-12800471", "edenvalley-kk-2019016289"].includes(shop.id))).toBe(false);
  });

  it("keeps the researched Elysian rental directory and resort identities correct", () => {
    const shops = getRentalShopsForResort("elysian");
    const worldSki = shops.find((shop) => shop.id === "elysian-worldski");
    const vision = shops.find((shop) => shop.id === "elysian-vision");
    const star = shops.find((shop) => shop.id === "elysian-star");
    const canada = shops.find((shop) => shop.id === "elysian-canada");
    const k2 = shops.find((shop) => shop.id === "elysian-kk-1381558584");
    const mobydic = shops.find((shop) => shop.id === "elysian-mobydic");
    const visionRules = rentalPriceRules.filter((rule) => rule.rentalShopId === "elysian-vision");
    const starRules = rentalPriceRules.filter((rule) => rule.rentalShopId === "elysian-star");
    const canadaRules = rentalPriceRules.filter((rule) => rule.rentalShopId === "elysian-canada");
    const k2Rules = rentalPriceRules.filter((rule) => rule.rentalShopId === "elysian-kk-1381558584");
    const worldSkiRules = rentalPriceRules.filter((rule) => rule.rentalShopId === "elysian-worldski");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental"))).toHaveLength(5);
    expect(worldSki?.address).toContain("춘천시");
    expect(worldSki?.address).not.toContain("양산시");
    expect(vision).toMatchObject({ dataStatus: "verified_26_27", liftTicketSalesAvailable: true });
    expect(star).toMatchObject({ dataStatus: "verified_26_27", liftTicketSalesAvailable: true, pickupAvailable: true });
    expect(canada).toMatchObject({ dataStatus: "verified_26_27", liftTicketSalesAvailable: true });
    expect(k2).toMatchObject({ dataStatus: "verified_26_27", liftTicketSalesAvailable: true, url: expect.stringContaining("xn--k2-") });
    // 모비딕은 2026-12-14에 데이터에서 아예 제외했다. 자사 사이트에 공개 렌탈 가격이 없고, 예약 연결처(네이버 스마트스토어) 가격만 있어 대표 가격으로 쓰지 않기로 했다.
    expect(mobydic).toBeUndefined();
    expect(shops.some((shop) => ["elysian-leisure-friend", "elysian-mc-snow", "elysian-winter-and-ski", "elysian-kk-1430850658", "elysian-kk-1252930473", "elysian-kk-19880870", "elysian-kk-455593549", "elysian-kk-15418841"].includes(shop.id))).toBe(false);
    expect(new Set(visionRules.map((rule) => rule.season))).toEqual(new Set(["2026-2027"]));
    expect(visionRules.find((rule) => rule.id === "elysian-vision-equipment-ski-3h-26-27")).toMatchObject({ representativePrice: 10000, listPrice: undefined, timeSlot: "3h" });
    expect(visionRules.find((rule) => rule.id === "elysian-vision-equipment-ski-6h-26-27")).toMatchObject({ representativePrice: 15000, timeSlot: "6h" });
    expect(visionRules.filter((rule) => rule.itemType === "equipment" && rule.rideType === "ski").map((rule) => [rule.timeSlot, rule.representativePrice]).sort()).toEqual([["3h", 10000], ["4h", 10000], ["6h", 15000]]);
    expect(visionRules.filter((rule) => rule.itemType === "clothing").map((rule) => [rule.timeSlot, rule.representativePrice]).sort()).toEqual([["3h", 10000], ["4h", 10000], ["6h", 15000]]);
    expect(visionRules.some((rule) => rule.listPrice !== undefined)).toBe(false);
    expect(visionRules.some((rule) => rule.itemType === "lift_equipment_package")).toBe(false);
    expect(starRules.find((rule) => rule.id === "elysian-star-equipment-ski-all-26-27")).toMatchObject({ representativePrice: 10000, timeSlot: "all" });
    expect(starRules.find((rule) => rule.id === "elysian-star-clothing-all-26-27")).toMatchObject({ representativePrice: 10000, timeSlot: "all" });
    expect(canadaRules.find((rule) => rule.id === "elysian-canada-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 10000, timeSlot: "4h" });
    expect(canadaRules.find((rule) => rule.id === "elysian-canada-equipment-ski-6h-26-27")).toMatchObject({ representativePrice: 15000, timeSlot: "6h" });
    expect(k2Rules.find((rule) => rule.id === "elysian-kk-1381558584-equipment-ski-3h-26-27")).toMatchObject({ representativePrice: 20000, timeSlot: "3h" });
    expect(k2Rules.find((rule) => rule.id === "elysian-kk-1381558584-equipment-ski-6h-26-27")).toMatchObject({ representativePrice: 25000, timeSlot: "6h" });
    expect(worldSkiRules.find((rule) => rule.id === "elysian-worldski-lift-package-3h-weekday-offseason-26-27")).toMatchObject({ representativePrice: 47800, listPrice: 49800, validTo: "2026-12-18" });
    expect(worldSkiRules.find((rule) => rule.id === "elysian-worldski-lift-package-6h-weekend-peak-26-27")).toMatchObject({ representativePrice: 70000, listPrice: 72000, validFrom: "2026-12-19" });
    // 2026-12-18 병합: 계산기 마스터에서 소인 패키지 가격과 리프트 단독 판매가, 3/8~ 비수기 구간을 추가했고 성수기는 2027-03-07까지다.
    expect(worldSkiRules.find((rule) => rule.id === "elysian-worldski-lift-package-3h-weekday-offseason-26-27")).toMatchObject({ childPrice: 41300, childListPrice: 43300 });
    expect(worldSkiRules.find((rule) => rule.id === "elysian-worldski-lift-package-6h-weekend-peak-26-27")).toMatchObject({ childPrice: 60000, childListPrice: 62000, validTo: "2027-03-07" });
    expect(worldSkiRules.find((rule) => rule.id === "elysian-worldski-lift-package-3h-weekday-offseason-late-26-27")).toMatchObject({ representativePrice: 47800, listPrice: 49800, validFrom: "2027-03-08", validTo: "2027-03-31" });
    expect(worldSkiRules.find((rule) => rule.id === "elysian-worldski-lift-3h-weekday-offseason-26-27")).toMatchObject({ representativePrice: 42000, listPrice: 70000, childPrice: 34200, childListPrice: 57000 });
    expect(worldSkiRules.find((rule) => rule.id === "elysian-worldski-lift-6h-weekend-peak-26-27")).toMatchObject({ representativePrice: 60000, listPrice: 101000, childPrice: 50000, childListPrice: 81000, validTo: "2027-03-07" });
    expect(worldSkiRules.filter((rule) => rule.itemType === "lift_ticket")).toHaveLength(18);
    expect(worldSkiRules.filter((rule) => rule.itemType === "lift_equipment_package")).toHaveLength(18);
  });

  it("keeps the researched Oak Valley rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("oakvalley");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(9);
    expect(shops.some((shop) => shop.id === "oakvalley-advance" && shop.dataStatus === "verified_26_27")).toBe(true);
    expect(shops.some((shop) => shop.id === "oakvalley-mongski" && shop.address?.includes("구재로 282"))).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "oakvalley-advance" && rule.representativePrice === 14250)).toBe(true);
    // 2026-12-18 HotHyun 제공 노트·스크린샷으로 26/27 확인된 4곳이 가이드·트립 선택에 들어간다.
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "oakvalley-snb" && rule.itemType === "lift_ticket" && rule.timeSlot === "4h" && rule.representativePrice === 30000)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "oakvalley-snb" && rule.itemType === "lift_ticket" && rule.timeSlot === "full_day" && rule.representativePrice === 40000)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "oakvalley-ski1004" && rule.itemType === "equipment" && rule.representativePrice === 15000)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "oakvalley-better-ski" && rule.itemType === "lift_equipment_package" && rule.timeSlot === "full_day" && rule.representativePrice === 77000)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "oakvalley-cat-ski" && rule.itemType === "equipment" && rule.timeSlot === "full_day" && rule.representativePrice === 20000)).toBe(true);
    // 몽스키·마루스키는 2026-12-18 HotHyun 결정으로 렌탈샵 목록에서 제외 — 26/27 규칙 없음.
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "oakvalley-mongski")).toBe(false);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "oakvalley-maru")).toBe(false);
    // 25/26 리프트 시드는 유지한다: 삭제 시 data:validate는 통과하나 테스트 2건이 깨진다(missingTimeSlots·전환 완료 수 단언).
    const oakvalleyLegacyLift = priceRules.filter((rule) => rule.resortId === "oakvalley" && rule.season === "2025-2026");
    expect(oakvalleyLegacyLift).toHaveLength(6);
    expect(oakvalleyLegacyLift.every((rule) => rule.confidence === "estimated")).toBe(true);
    // 할인 블록: 투숙객은 장비 렌탈도 주중 50%·주말 40%(12/14 기록의 '렌탈 할인 없음'은 잘못된 판독), 야간은 12/24부터.
    const oakvalleyGuide = getResortLiftGuide("oakvalley");
    expect(oakvalleyGuide?.discounts.find((discount) => discount.id === "guest")?.rates).toMatchObject({ lift: 50, rental: 50, weekend: { lift: 40, rental: 40 } });
    expect(oakvalleyGuide?.notices.some((notice) => notice.includes("야간 운영은 2026년 12월 24일부터"))).toBe(true);
  });

  it("updates O2 external rental pricing and excludes the site-less Kakao listing", () => {
    const shops = getRentalShopsForResort("o2");
    const snowWorld = shops.find((shop) => shop.id === "o2-snow-world");
    const woori = shops.find((shop) => shop.id === "o2-woorihigh1");
    const official = shops.find((shop) => shop.id === "o2-official-rental");
    const officialRules = rentalPriceRules.filter((rule) => rule.rentalShopId === "o2-official-rental");
    const wooriRules = rentalPriceRules.filter((rule) => rule.rentalShopId === "o2-woorihigh1");

    expect(snowWorld?.address).toContain("오투로 149");
    expect(snowWorld?.clothingRentalAvailable).toBe(true);
    expect(snowWorld?.equipmentRentalAvailable).toBe(false);
    expect(snowWorld?.serviceNote).toContain("24/25");
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "o2-snow-world")).toBe(false);
    expect(shops.some((shop) => shop.id === "o2-kk-15620830")).toBe(false);
    expect(woori).toMatchObject({ dataStatus: "verified_26_27", equipmentRentalAvailable: true, clothingRentalAvailable: true, liftTicketSalesAvailable: false, deliveryAvailable: true });
    expect(woori?.phone).toContain("033-591-5330");
    expect(official).toMatchObject({ dataStatus: "verified_26_27", liftTicketSalesAvailable: true });
    expect(officialRules.find((rule) => rule.id === "o2-official-rental-equipment-ski-4h-weekday-26-27")).toMatchObject({ representativePrice: 24000, timeSlot: "4h", dayType: "weekday" });
    expect(officialRules.find((rule) => rule.id === "o2-official-rental-equipment-ski-4h-weekend-26-27")).toMatchObject({ representativePrice: 26000, dayType: "weekend" });
    expect(officialRules.find((rule) => rule.id === "o2-official-rental-equipment-ski-full_day-weekday-26-27")).toMatchObject({ representativePrice: 31000, timeSlot: "full_day" });
    expect(officialRules.find((rule) => rule.id === "o2-official-rental-equipment-ski-full_day-weekend-26-27")).toMatchObject({ representativePrice: 33000, dayType: "weekend" });
    expect(officialRules.find((rule) => rule.id === "o2-official-rental-clothing-full_day-26-27")).toMatchObject({ representativePrice: 26000, timeSlot: "full_day" });
    expect(officialRules.some((rule) => rule.listPrice !== undefined)).toBe(false);
    expect(wooriRules.find((rule) => rule.id === "o2-woorihigh1-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 15000, timeSlot: "4h", season: "2026-2027", listPrice: undefined });
    expect(wooriRules.find((rule) => rule.id === "o2-woorihigh1-equipment-ski-night-26-27")).toMatchObject({ representativePrice: 15000, timeSlot: "night" });
    expect(wooriRules.find((rule) => rule.id === "o2-woorihigh1-equipment-ski-full_day-26-27")).toMatchObject({ representativePrice: 25000, timeSlot: "full_day" });
    expect(wooriRules.find((rule) => rule.id === "o2-woorihigh1-clothing-all-26-27")).toMatchObject({ representativePrice: 15000, timeSlot: "all" });
    expect(wooriRules.some((rule) => rule.itemType === "lift_ticket" || rule.itemType === "lift_equipment_package")).toBe(false);
    expect(getSellableLiftSlots("o2", "2026-12-11")).toEqual(["4h", "night", "full_day"]);
    expect(getSellableLiftSlots("o2", "2026-12-12")).toEqual(["4h", "night", "full_day"]);
    expect(shops.some((shop) => shop.id === "o2-official-rental")).toBe(true);
    // 2026-12-18 HotHyun 제공 요금표 사진 + 공식 페이지 라이브 재확인: 26/27 리프트 전 값 일치, 5시간권 신규 없음.
    expect(priceRules.find((rule) => rule.id === "o2-lift-4h-weekday-26-27")).toMatchObject({ season: "2026-2027", adultPrice: 55000, childPrice: 37000 });
    expect(priceRules.find((rule) => rule.id === "o2-lift-full_day-weekend-26-27")).toMatchObject({ season: "2026-2027", adultPrice: 82000, childPrice: 60000 });
    // 25/26 리프트 시드는 유지한다: 삭제 시 data:validate 7건 오류(운영 리조트 리프트 규칙 필요 + 6개 슬롯 누락).
    const o2LegacyLift = priceRules.filter((rule) => rule.resortId === "o2" && rule.season === "2025-2026");
    expect(o2LegacyLift).toHaveLength(6);
    expect(o2LegacyLift.every((rule) => rule.confidence === "estimated")).toBe(true);
    // o2-resort-package 25/26 렌탈 시드 오버라이드는 데드 코드라 삭제했다 (해당 샵은 listed_25_26이라 규칙이 생성되지 않음).
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "o2-resort-package")).toBe(false);
    // 할인 블록: 5개 그룹 모두 리프트 40%·장비 30%·눈썰매·곤도라 20% (할인가 금액에서 역산).
    const o2Guide = getResortLiftGuide("o2");
    expect(o2Guide?.discounts).toHaveLength(5);
    expect(o2Guide?.discounts.every((discount) => discount.rates.lift === 40 && discount.rates.rental === 30 && discount.rates.sled === 20)).toBe(true);
  });

  it("keeps only Welli Hilli shops with Google-listed sites and applies the 26/27 rate policy", () => {
    const shops = getRentalShopsForResort("wellihilli");
    const ski911 = shops.find((shop) => shop.id === "wellihilli-ski911");
    const yongsung = shops.find((shop) => shop.id === "wellihilli-kk-15177973");
    const externalIds = shops.filter((shop) => !shop.id.endsWith("official-rental")).map((shop) => shop.id).sort();
    const rate = (id: string) => rentalPriceRules.find((rule) => rule.id === id);

    expect(externalIds).toEqual([
      "wellihilli-daegwallyeong-sports",
      "wellihilli-kk-15177973",
      "wellihilli-rocky",
      "wellihilli-ski911"
    ]);
    expect(ski911?.address).toContain("고원로 162");
    expect(ski911?.pickupAvailable).toBe(true);
    expect(ski911).toMatchObject({ dataStatus: "verified_26_27", liftTicketSalesAvailable: true, lastCheckedAt: "2026-12-14" });
    expect(yongsung).toMatchObject({ liftTicketSalesAvailable: true, dataStatus: "verified_26_27", phone: "033-342-4235 / 010-8866-2006" });
    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).every((shop) => shop.dataStatus === "verified_26_27")).toBe(true);

    expect(rate("wellihilli-rocky-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 20000, timeSlot: "4h" });
    expect(rate("wellihilli-rocky-equipment-ski-night-26-27")).toMatchObject({ representativePrice: 20000, timeSlot: "night" });
    expect(rate("wellihilli-rocky-equipment-ski-7h-26-27")).toMatchObject({ representativePrice: 25000, timeSlot: "7h" });
    expect(rate("wellihilli-rocky-clothing-7h-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(rate("wellihilli-daegwallyeong-sports-equipment-ski-7h-26-27")).toMatchObject({ representativePrice: 30000, timeSlot: "7h" });
    expect(rate("wellihilli-daegwallyeong-sports-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 38000, timeSlot: "4h" });
    expect(rate("wellihilli-daegwallyeong-sports-lift-7h-weekend-26-27")).toMatchObject({ representativePrice: 49500, timeSlot: "7h" });
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "wellihilli-daegwallyeong-sports" && rule.timeSlot === "night")).toBe(false);
    expect(shops.find((shop) => shop.id === "wellihilli-daegwallyeong-sports")).toMatchObject({ lastCheckedAt: "2026-12-17" });
    expect(rate("wellihilli-kk-15177973-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 20000 });
    expect(rate("wellihilli-kk-15177973-clothing-7h-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(rate("wellihilli-kk-15177973-equipment-ski-night-26-27")).toMatchObject({ representativePrice: 20000 });
    expect(rate("wellihilli-ski911-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 20000, timeSlot: "4h" });
    expect(rate("wellihilli-ski911-equipment-ski-7h-26-27")).toMatchObject({ representativePrice: 30000, timeSlot: "7h" });
    expect(rate("wellihilli-ski911-clothing-7h-26-27")).toMatchObject({ representativePrice: 20000 });
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "wellihilli-daegwallyeong-sports" && rule.season === "2025-2026")).toBe(false);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "wellihilli-ski911" && rule.season === "2026-2027")).toBe(true);
  });

  it("keeps the researched Jisan directory and confirmed 25/26 prices separated", () => {
    const shops = getRentalShopsForResort("jisan");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(12);
    expect(shops.some((shop) => ["jisan-boong", "jisan-roky", "jisan-camp", "jisan-season-company", "jisan-kk-16007036"].includes(shop.id))).toBe(false);
    expect(shops.some((shop) => shop.id === "jisan-boss" && shop.dataStatus === "verified_26_27")).toBe(true);
    expect(shops.some((shop) => shop.id === "jisan-snowman" && shop.pickupAvailable)).toBe(true);
    expect(shops.some((shop) => shop.id === "jisan-boardbox" && shop.dataStatus === "verified_25_26")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "jisan-boss" && rule.representativePrice === 10000)).toBe(true);
    // 지난 시즌 요금만 확인한 업체는 참고가로 쓴다. YG는 단품 없이 리프트+장비 묶음상품만 판다.
    expect(rentalPriceRules.filter((rule) => rule.rentalShopId === "jisan-yg-leports").every((rule) => rule.season === "2025-2026" && rule.upcomingFallback && rule.itemType === "lift_equipment_package")).toBe(true);
  });

  it("applies Jisan 26/27 shop prices by day type and lift period", () => {
    const rule = (id: string) => rentalPriceRules.find((item) => item.id === id);

    expect(rule("yongpyong-rainbow-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 25000, timeSlot: "4h" });
    expect(rule("yongpyong-rainbow-clothing-6h-26-27")).toMatchObject({ representativePrice: 30000, timeSlot: "6h" });
    expect(rule("yongpyong-rainbow-equipment-ski-full_day-26-27")).toMatchObject({ representativePrice: 35000, timeSlot: "full_day" });
    expect(rule("jisan-boss-equipment-ski-weekday-all-26-27")).toMatchObject({ representativePrice: 10000, dayType: "weekday", timeSlot: "all" });
    expect(rule("jisan-boss-clothing-weekend-all-26-27")).toMatchObject({ representativePrice: 15000, dayType: "weekend" });
    expect(rule("jisan-boss-separate-sum-weekend-all-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(rule("jisan-boss-lift-4h-weekday-low-26-27")).toMatchObject({ representativePrice: 38500, listPrice: 77000, validFrom: "2026-12-01", validTo: "2026-12-10" });
    expect(rule("jisan-boss-lift-4h-weekday-high-26-27")).toMatchObject({ representativePrice: 57500, validFrom: "2026-12-11", validTo: "2027-02-28" });
    expect(rule("jisan-rshop-equipment-ski-3h-26-27")).toMatchObject({ representativePrice: 10000, listPrice: 50000 });
    expect(rule("jisan-rshop-separate-sum-6h-26-27")).toMatchObject({ representativePrice: 45000, listPrice: 115000 });
    expect(rule("jisan-rshop-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 74000, listPrice: 99000 });
    expect(rule("jisan-kk-15988543-equipment-ski-6h-26-27")).toMatchObject({ representativePrice: 15000 });
    expect(rule("jisan-kk-15988543-equipment-ski-6h-26-27")?.listPrice).toBeUndefined();
    expect(rule("jisan-youthski-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 56200, listPrice: 75000, referenceSeason: "2025-2026" });
    expect(rule("jisan-snowland-clothing-all-26-27")).toMatchObject({ representativePrice: 10000, listPrice: 15000 });
    expect(rentalPriceRules.some((item) => item.rentalShopId === "jisan-snowland" && item.itemType === "lift_ticket")).toBe(false);
    expect(rule("jisan-snowman-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 82000 });
    // 룰렛(2026-12-20 업체 제보): 장비·의류·패키지는 확정, 리프트 단품은 공식가 40% 할인 추정가로 분리한다.
    expect(rule("jisan-roulette-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 10000, confidence: "confirmed", lastCheckedAt: "2026-12-20" });
    expect(rule("jisan-roulette-clothing-6h-26-27")).toMatchObject({ representativePrice: 30000, confidence: "confirmed" });
    expect(rule("jisan-roulette-helmet-4h-26-27")).toMatchObject({ representativePrice: 10000 });
    expect(rule("jisan-roulette-lift-package-4h-weekday-26-27")).toMatchObject({ representativePrice: 55000, listPrice: 87000, includesClothing: false, confidence: "confirmed" });
    expect(rule("jisan-roulette-lift-package-2h-weekend-26-27")).toMatchObject({ representativePrice: 59000, listPrice: 94000 });
    expect(rule("jisan-roulette-lift-package-6h-weekday-26-27")).toBeUndefined();
    expect(rule("jisan-roulette-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 46200, confidence: "estimated", verifiedByHuman: false });
    expect(rule("jisan-roulette-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 59400, confidence: "estimated" });
    expect(rule("jisan-snowman-equipment-ski-2h-26-27")?.lastCheckedAt).toBe("2026-12-18");
    expect(rule("jisan-yg-leports-lift-package-4h-weekday-25-26")).toMatchObject({ representativePrice: 63000, includesClothing: false, upcomingFallback: true });
    expect(rule("jisan-kk-21692268-lift-package-2h-weekend-25-26")).toMatchObject({ representativePrice: 72400, listPrice: 108000, includesClothing: true });
    expect(rule("jisan-boardbox-package-weekday-4h-25-26")).toMatchObject({ representativePrice: 40000, listPrice: 80000 });
    expect(rentalPriceRules.some((item) => item.id.startsWith("jisan-boardbox-package-") && item.timeSlot === "6h")).toBe(false);
    expect(rule("jisan-kk-10542380-lift-4h-weekday-full-25-26")).toMatchObject({ representativePrice: 48800, requiresFullRental: true });
    expect(rule("jisan-kk-391261606-lift-package-4h-weekday-25-26")).toMatchObject({ representativePrice: 60000, validFrom: "2026-02-01", validTo: "2026-02-28" });
    expect(rule("jisan-kk-391261606-lift-package-4h-weekend-25-26")).toBeUndefined();
    // 25/26만 있는 YG는 확정-전용 정책 이후 시작가가 없다. 25/26 규칙 자체는
    // 데이터에 남아 있어 재확인·폴백 근거로 쓴다.
    expect(getShopStartingPrice("jisan-yg-leports")).toBeUndefined();
  });

  it("keeps only Phoenix shops with actual websites and separates 25/26 from 26/27 prices", () => {
    const shops = getRentalShopsForResort("phoenix");
    const externalShops = shops.filter((shop) => !shop.id.endsWith("official-rental"));

    expect(externalShops.map((shop) => shop.id).sort()).toEqual([
      "phoenix-ace", "phoenix-baekya", "phoenix-feelgood", "phoenix-junski", "phoenix-kk-12601566", "phoenix-kk-14874961", "phoenix-kkookine", "phoenix-jetski", "phoenix-snowlab", "phoenix-snowland", "phoenix-torres"
    ].sort());
    expect(externalShops.every((shop) => Boolean(shop.url?.startsWith("https://")))).toBe(true);
    expect(shops.some((shop) => shop.id === "phoenix-junski" && shop.dataStatus === "verified_26_27")).toBe(true);
    expect(shops.some((shop) => shop.id === "phoenix-snowlab" && shop.pickupAvailable && shop.deliveryAvailable)).toBe(true);
    expect(shops.some((shop) => shop.id === "phoenix-ace" && shop.dataStatus === "verified_26_27")).toBe(true);
    for (const removed of ["phoenix-kk-19015994", "phoenix-kk-1092613225", "phoenix-kk-150573216", "phoenix-kk-1196327526"]) {
      expect(shops.some((shop) => shop.id === removed)).toBe(false);
      expect(rentalPriceRules.some((rule) => rule.rentalShopId === removed)).toBe(false);
    }
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "phoenix-junski" && rule.season === "2025-2026" && rule.representativePrice === 14160)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "phoenix-torres" && rule.season === "2025-2026" && rule.representativePrice === 29800)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "phoenix-snowland" && rule.season === "2026-2027")).toBe(false);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "phoenix-feelgood" && rule.season === "2026-2027")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "phoenix-ace" && rule.season === "2026-2027" && rule.confidence === "estimated")).toBe(true);
  });

  it("keeps Phoenix 26/27 rental, lift, and bundle rates aligned to official slots", () => {
    const shops = getRentalShopsForResort("phoenix");
    const rule = (id: string) => rentalPriceRules.find((item) => item.id === id);

    expect(shops.some(shop => shop.id === "phoenix-snowlab" && shop.dataStatus === "verified_26_27" && shop.liftTicketSalesAvailable)).toBe(true);
    expect(rule("phoenix-snowlab-equipment-ski-weekday-4h-26-27")).toMatchObject({ season: "2026-2027", timeSlot: "4h", dayType: "weekday", representativePrice: 14900, listPrice: 15900 });
    expect(rule("phoenix-snowlab-equipment-ski-weekend-night-26-27")).toMatchObject({ timeSlot: "night", dayType: "weekend", representativePrice: 17900, listPrice: 18900 });
    expect(rule("phoenix-snowlab-clothing-weekday-6h-26-27")).toMatchObject({ timeSlot: "6h", dayType: "weekday", representativePrice: 19900, listPrice: 20900 });
    expect(rule("phoenix-snowlab-helmet-4h-26-27")).toMatchObject({ representativePrice: 10000, listPrice: 11000 });
    expect(rule("phoenix-snowlab-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 58000, listPrice: undefined });
    expect(rule("phoenix-snowlab-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 65000, listPrice: undefined });
    expect(rule("phoenix-snowlab-lift-night-weekday-26-27")).toBeUndefined();
    expect(rentalPriceRules.filter(item => item.rentalShopId === "phoenix-snowlab").every(item => item.season === "2026-2027")).toBe(true);

    expect(rule("phoenix-feelgood-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 20000 });
    expect(rule("phoenix-feelgood-clothing-6h-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(rule("phoenix-junski-package-weekday-4h-26-27")).toMatchObject({ representativePrice: 35000 });
    expect(rule("phoenix-junski-package-weekend-6h-26-27")).toMatchObject({ representativePrice: 40000 });
    expect(rule("phoenix-baekya-equipment-ski-night-26-27")).toMatchObject({ representativePrice: 15000 });
    expect(rule("phoenix-baekya-clothing-6h-26-27")).toMatchObject({ representativePrice: 25000 });
    expect(rule("phoenix-kk-12601566-equipment-ski-all-26-27")).toMatchObject({ representativePrice: 15000, timeSlot: "all" });
    expect(rule("phoenix-kk-12601566-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 58000 });
    expect(rule("phoenix-kk-14874961-equipment-ski-night-26-27")).toMatchObject({ representativePrice: 15000 });
    expect(rule("phoenix-kk-14874961-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 65000 });
    expect(rule("phoenix-ace-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 20000, confidence: "estimated" });
    expect(rule("phoenix-ace-clothing-6h-26-27")).toMatchObject({ representativePrice: 30000, confidence: "estimated" });
  });

  it("matches Phoenix shop slots to official weekday and weekend lift sales", () => {
    expect(getSellableLiftSlots("phoenix", "2026-12-11")).toEqual(["4h", "6h", "night"]);
    expect(getSellableLiftSlots("phoenix", "2026-12-12")).toEqual(["4h", "6h", "night"]);
  });

  it("reports resort-level data quality metrics", () => {
    const report = getStaticDataReport(new Date("2026-05-16T00:00:00Z"));

    expect(report.resortCount).toBe(13);
    expect(report.resorts.every((resort) => resort.externalRentalShopCount >= 1)).toBe(true);
    expect(report.resorts.every((resort) => resort.missingTimeSlots.length === 0)).toBe(true);
    expect(report.estimatedPriceCount).toBeGreaterThan(0);
  });

  it("tracks the 26/27 transition without replacing 25/26 source data", () => {
    const report = getStaticDataReport(new Date("2026-08-11T00:00:00Z"));
    const priorityOneIds = report.seasonTransition.resorts
      .filter(resort => resort.priority === 1)
      .map(resort => resort.resortId);
    const priorityTwoIds = report.seasonTransition.resorts
      .filter(resort => resort.priority === 2)
      .map(resort => resort.resortId);
    const priorityThreeIds = report.seasonTransition.resorts
      .filter(resort => resort.priority === 3)
      .map(resort => resort.resortId);

    expect(report.seasonTransition).toMatchObject({
      sourceSeason: "2025-2026",
      targetSeason: "2026-2027",
      sourceShuttleSeason: "26/27",
      targetShuttleSeason: "26/27",
      completedTargetCount: 232,
      progressPercent: 38,
      researchRecordCount: 39,
      priorityOneResearchCount: 12,
      priorityTwoResearchCount: 15,
      priorityThreeResearchCount: 12,
      preliminaryResearchCount: 2,
      latestResearchAt: "2026-12-15"
    });
    expect(new Set(priorityOneIds)).toEqual(new Set(["high1", "vivaldi", "yongpyong", "phoenix"]));
    expect(new Set(priorityTwoIds)).toEqual(new Set(["konjiam", "jisan", "elysian", "wellihilli", "alpensia"]));
    expect(new Set(priorityThreeIds)).toEqual(new Set(["oakvalley", "o2", "muju", "edenvalley"]));
    const partiallyPublished = new Set(["vivaldi", "konjiam", "yongpyong", "alpensia", "high1", "wellihilli", "oakvalley", "phoenix", "elysian", "muju", "jisan", "edenvalley"]);
    // 오투는 공식 렌탈 26/27 요금이 25/26 참고가를 전부 대체해 렌탈은 확정(confirmed) 상태다. 리프트는 아직 검토 중이다.
    const confirmedRentalPublished = new Set(["o2"]);
    // 오투는 공식·외부 렌탈 일부를 반영했지만 기존 여행예약처 가격은 아직 대체하지 않았다.
    const liftOnlyPublished = new Set<string>();
    // 지산은 2026-12-14에 공식 리프트 26/27 요금(2·3·4·6시간)도 확인돼 부분 반영 상태가 됐다.
    // 에덴밸리는 2026-12-14에 공식 26/27 회권(1회권·2회권) 요금과 공식 렌탈이 확인돼 부분 반영 상태가 됐다. 1회권은 4시간, 2회권은 종일 슬롯에 대응시켰다.
    const rentalOnlyPublished = new Set<string>();
    // 하이원은 2026-12-15에 26/27 셔틀(퍼플버스 9개 + 오전차 4개 + 가람 3개)이 확인돼
    // 셔틀은 부분 반영 상태가 됐다. 25/26 노선 21개 중 11개(퍼플버스 8개 + 가람 3개)가
    // 26/27 확정 노선으로 대체됐고, 나머지 10개(제거된 4개 + 신규 6개 분)는 미대체 상태다.
    // 용평은 2026-12-15에 26/27 셔틀(퍼플버스 수도권 19개 + 귀가편 10개)이 확인돼
    // 셔틀은 부분 반영 상태가 됐다. 25/26 출발 노선 18개 중 16개(새벽 10개 + 오전 4개 +
    // 오후 1개 + 야간 1개)가 26/27 확정 노선으로 대체됐고, 나머지 2개(청량리선,
    // 수원·영통선)는 미대체 상태다. 안양선은 페이지 표기 "안양선"으로 이름을 바꾸고
    // replacementKey로 25/26 산본·안양선과 연결했다.
    // 휘닉스는 2026-12-15에 26/27 셔틀(퍼플버스 수도권 18개 + 귀가편 10개)이 확인돼
    // 셔틀은 부분 반영 상태가 됐다. 25/26 출발 노선 14개 중 12개(새벽 10개 + 오후 1개 +
    // 야간 1개)가 26/27 확정 노선으로 대체됐고, 나머지 2개(청량리선, 수원·영통선)는
    // 미대체 상태다. 안양선은 용평과 같이 페이지 표기 "안양선"으로 이름을 바꾸고
    // replacementKey로 25/26 산본·안양선과 연결했다. 오전차 4개는 25/26 휘닉스
    // 기준에 없어 신규 노선이다.
    // 비발디는 2026-12-15에 26/27 셔틀(국내 라이더스 17개 + 귀가편 15개 +
    // 외국인 전용 대명투어 4개 + 귀가편 4개)이 확인돼 25/26 출발 노선 20개
    // (국내 16개 + 외국인 4개)가 전부 26/27 확정 노선으로 대체됐고, 오전
    // 외국인 전용 홍대선 1개는 신규 노선이다. 미대체 노선이 0개라
    // classifySeasonCategory 기준 셔틀 상태는 확정(confirmed)이다 — 셔틀
    // 확정 1호 리조트. 국내 노선 페이지는 26/27 라벨이 없지만 HotHyun이
    // 포함을 선택했고, 라벨 미표기 사실은 국내 노선 요금 메모에 남겼다.
    // 야간·밤샘 노선 정류장은 라이브 페이지 기준으로 25/26 기록보다 자세히
    // 반영했다.
    // 웰리힐리는 2026-12-15에 26/27 셔틀(퍼플버스 수도권 16개 + 귀가편 4개)이
    // 확인돼 셔틀은 부분 반영 상태가 됐다. 25/26 출발 노선 16개 중 15개가
    // 26/27 확정 노선으로 대체됐고, 나머지 1개(청량리선)는 미대체 상태다.
    // 안양선은 용평·휘닉스와 같이 페이지 표기 "안양선"으로 이름을 바꾸고
    // replacementKey로 25/26 산본·안양선과 연결했다. 위례선 1개는 신규
    // 노선이다. 11:00 잠실 귀가편은 시즌표 기준 포함했고, 당일 조회
    // 미표시 건은 확인 필요 목록에 남겼다.
    // 알펜시아는 2026-12-15에 26/27 셔틀(퍼플버스 전 노선망 19개 + 귀가편 10개
    // + 진부역 무료 셔틀 4개)이 확인돼 셔틀은 확정 상태가 됐다. 25/26 출발
    // 노선 3개가 전부 대체됐다(명동선은 오전차에 replacementKey로 연결,
    // 진부역선 2개는 이름이 그대로). 13시 10분 귀가편은 26/27 시즌표에서
    // 사라졌다. 진부역 셔틀은 26/27 라벨이 없지만 시간·무료가 25/26과
    // 동일해 비발디 라이더스식 예외로 포함했고, 라벨 미표기 사유를 코드에
    // 기록했다. 오후차 14:30의 12-26 일자별 조회 미표시 건은 확인 필요
    // 목록에 남겼다.
    // 오투는 2026-12-15에 26/27 셔틀(태백역 연계선 2개 + 귀가편 2개)이
    // 확인돼 셔틀은 확정 상태가 됐다. 25/26 출발 노선 2개가 이름 그대로
    // 대체됐다. 페이지에 26/27 라벨·시즌 날짜·요금 문구가 없지만 시간은
    // 25/26과 동일해 비발디 라이더스·알펜시아 진부역식 예외로 포함했고,
    // 라벨·무료 미표기 사유를 코드에 기록했다. 구내 순환버스(콘도 ↔
    // 스키장)는 같은 표에 있으나 25/26 기준이 없어 이번에는 제외하고
    // 확인 필요 목록에 남겼다.
    // 오크밸리는 2026-12-15에 26/27 만종역 셔틀 4개 + 구내 순환버스 6개가
    // 확인돼 셔틀은 검토 중 상태가 됐다. 25/26 원주 셔틀(출발 노선 2개)은
    // 26/27 공지가 없어 대체되지 않았고, 만종역 셔틀은 별개 신규
    // 노선이라 완료 수치는 그대로다. 요금·운행 요일 미표기, 순환버스
    // 2~5회 귀가편 미표기, 대표번호 불일치는 확인 필요 목록에 남겼다.
    // 무주는 2026-12-15에 26/27 셔틀(무주레져투어 새벽선·오전선 + 귀가편
    // 2개)이 확인돼 셔틀은 확정 상태가 됐다. 25/26 출발 노선 2개가 이름
    // 그대로 대체됐고, 시간·요금은 25/26과 동일하며 소인 요금이 새로
    // 확인됐다. KD투어 수도권 노선은 달력에서 시간·요금이 뜨지 않아
    // 포함하지 않고 확인 필요 목록에 남겼다. 리조트 자체 쏠라티 셔틀은
    // 노선·시간이 없고, 재개일 12/26은 리조트 공지에서 미확인이다.
    // 엘리시안은 2026-12-15에 26/27 셔틀(수도권 9개 노선 + 백양리역
    // 순환선)이 확인돼 셔틀은 검토 중 상태가 됐다. 수도권은 무료·
    // 비예약제에서 하늘교육여행사 유료 예약제(편도 19,000원·왕복
    // 37,000원)로 바뀌었고 노선이 11개에서 9개로 재편됐다. 오전선
    // 2개와 강남2선은 대체되지 않았다. 백양리역 순환선은 이름 그대로
    // 대체됐고 무료 유지(스키·챌린지하우스 미운영). 춘천시내 셔틀은
    // 운영기간 미정이라 확인 필요 목록에 남겼다.
    // 시즌 전환 뒤라 출발·목표 셔틀 시즌이 모두 26/27이다. 26/27 출발
    // 노선이 확인된 10곳은 출발=목표라 셔틀이 확정(confirmed)으로 읽히고,
    // 26/27 노선이 없는 지산·곤지암·에덴밸리만 미공개(not_published)다.
    // 검토 중(in_review)인 셔틀 리조트는 현재 없다.
    const shuttleInReview = new Set<string>([]);
    const confirmedShuttle = new Set(["vivaldi", "alpensia", "o2", "muju", "high1", "yongpyong", "phoenix", "wellihilli", "oakvalley", "elysian"]);
    expect(report.seasonTransition.resorts.every(resort =>
      (confirmedShuttle.has(resort.resortId)
        ? resort.shuttle.status === "confirmed"
        : shuttleInReview.has(resort.resortId)
          ? resort.shuttle.status === "in_review"
          : resort.shuttle.status === "not_published") &&
      (partiallyPublished.has(resort.resortId)
        ? resort.lift.status === "in_review" && resort.rental.status === "in_review"
        : confirmedRentalPublished.has(resort.resortId)
          ? resort.lift.status === "in_review" && resort.rental.status === "confirmed"
          : liftOnlyPublished.has(resort.resortId)
          ? resort.lift.status === "in_review" && resort.rental.status === "not_published"
          : rentalOnlyPublished.has(resort.resortId)
            ? resort.lift.status === "not_published" && resort.rental.status === "in_review"
            : resort.lift.status === "not_published" && resort.rental.status === "not_published")
    )).toBe(true);
  });

  it("records official all-resort research without treating preliminary notices as trip prices", () => {
    const phoenixLift = seasonResearchRecords.find(record => record.resortId === "phoenix" && record.category === "lift");
    const phoenixRental = seasonResearchRecords.find(record => record.resortId === "phoenix" && record.category === "rental");
    const o2Lift = seasonResearchRecords.find(record => record.resortId === "o2" && record.category === "lift");
    const o2Rental = seasonResearchRecords.find(record => record.resortId === "o2" && record.category === "rental");
    const alpensiaLift = seasonResearchRecords.find(record => record.resortId === "alpensia" && record.category === "lift");
    const report = getStaticDataReport(new Date("2026-08-11T00:00:00Z"));
    const phoenixTransition = report.seasonTransition.resorts.find(resort => resort.resortId === "phoenix");
    const alpensiaTransition = report.seasonTransition.resorts.find(resort => resort.resortId === "alpensia");

    expect(seasonResearchRecords).toHaveLength(39);
    expect(phoenixLift).toMatchObject({
      targetSeason: "2026-2027",
      status: "published",
      announcedFacts: expect.arrayContaining([
        { label: "BASIC PASS", value: "1차 549,000원 · 2차 599,000원" },
        { label: "운영 기간", value: "개장일 ~ 2027-03-14 예정" }
      ])
    });
    expect(phoenixRental).toMatchObject({ targetSeason: "2026-2027", status: "preliminary" });
    expect(o2Lift).toMatchObject({ targetSeason: "2026-2027", status: "published", lastCheckedAt: "2026-12-12" });
    expect(o2Rental).toMatchObject({ targetSeason: "2026-2027", status: "published", lastCheckedAt: "2026-12-12" });
    expect(phoenixTransition?.lift).toMatchObject({
      status: "in_review",
      completedTargetCount: 3,
      research: { status: "published" }
    });
    expect(phoenixTransition?.rental).toMatchObject({
      status: "in_review",
      research: { status: "preliminary" }
    });
    expect(alpensiaLift).toMatchObject({
      targetSeason: "2026-2027",
      status: "published",
      announcedFacts: expect.arrayContaining([
        { label: "26/27 시즌패스", value: "X6+ 통합권 참여 리조트" }
      ])
    });
    expect(alpensiaTransition?.lift).toMatchObject({
      status: "in_review",
      completedTargetCount: 3,
      research: { status: "published" }
    });
  });

  it("derives every season publication state from replacement evidence", () => {
    expect(classifySeasonCategory(["a"], [])).toMatchObject({ status: "not_published", progressPercent: 0 });
    expect(classifySeasonCategory(["a", "b"], [
      { replacementKey: "a", confirmed: true, unavailable: false },
      { replacementKey: "b", confirmed: false, unavailable: false }
    ])).toMatchObject({ status: "in_review", completedTargetCount: 1, progressPercent: 50 });
    expect(classifySeasonCategory(["a"], [
      { replacementKey: "a", confirmed: true, unavailable: false }
    ])).toMatchObject({ status: "confirmed", progressPercent: 100 });
    expect(classifySeasonCategory(["a"], [
      { replacementKey: "a", confirmed: false, unavailable: true }
    ])).toMatchObject({ status: "unavailable", progressPercent: 100 });
  });

  it("keeps verified rental coordinates and exact place links together", () => {
    const located = rentalShops.filter((shop) => shop.latitude !== undefined && shop.longitude !== undefined);
    expect(located.length).toBeGreaterThanOrEqual(80);
    const kakaoCheckedAt = ["2026-07-16", "2026-11-19", "2026-11-30", "2026-12-12", "2026-12-14", "2026-12-29"];
    // 좌표가 있는 샵은 카카오 장소나 네이버 장소 중 하나로 확인돼야 한다. 설래임은 카카오 장소가 없어 네이버 장소(12442892)로 확인했다.
    expect(located.every((shop) =>
      (shop.kakaoPlaceId && kakaoCheckedAt.includes(shop.locationCheckedAt ?? "")) ||
      (shop.naverPlaceId && shop.locationCheckedAt === "2026-12-17")
    )).toBe(true);
    expect(located.every((shop) =>
      shop.kakaoPlaceId
        ? shop.mapLinks?.kakao === `https://place.map.kakao.com/${shop.kakaoPlaceId}`
        : shop.mapLinks?.naver === `https://map.naver.com/p/entry/place/${shop.naverPlaceId}`
    )).toBe(true);
  });

  it("keeps Kakao-discovered rental shops and lodgings unique, located and listing-only", () => {
    const discovered = rentalShops.filter((shop) => shop.id.includes("-kk-"));
    const lodgings = nearbyLodgings.filter((lodging) => lodging.id.includes("-kk-"));
    expect(discovered.length).toBeGreaterThanOrEqual(30);
    expect(lodgings.length).toBeGreaterThanOrEqual(40);
    // 뽀드득(2016256650)은 용평·알펜시아 두 리조트에서 같은 카카오 장소를 공유한다.
    expect(new Set(discovered.map((shop) => `${shop.resortId}:${shop.kakaoPlaceId}`)).size).toBe(discovered.length);
    // 우리하이원(고한·오투)과 화이트스포츠(용평·알펜시아)는 두 리조트에서 같은 카카오 장소를 공유한다.
    const existingPlaceKeys = new Set(
      rentalShops
        .filter((shop) => !shop.id.includes("-kk-") && shop.kakaoPlaceId)
        .map((shop) => `${shop.resortId}:${shop.kakaoPlaceId}`)
    );
    expect(discovered.some((shop) => existingPlaceKeys.has(`${shop.resortId}:${shop.kakaoPlaceId}`))).toBe(false);
    expect(new Set(discovered.map((shop) => `${shop.resortId}:${shop.name}`)).size).toBe(discovered.length);
    for (const resort of resorts) {
      expect(discovered.filter((shop) => shop.resortId === resort.id).length).toBeLessThanOrEqual(6);
      expect(lodgings.filter((lodging) => lodging.resortId === resort.id).length).toBeLessThanOrEqual(4);
    }
    // 가격을 확인하지 않은 업체는 가격 규칙을 만들지 않고 위치·연락처만 보여 준다.
    // 곤지암·지산처럼 가격을 확인해 올린 업체만 예외다.
    expect(discovered.every((shop) => shop.latitude !== undefined && shop.mapLinks?.kakao === `https://place.map.kakao.com/${shop.kakaoPlaceId}`)).toBe(true);
    const unverified = new Set(discovered.filter((shop) => shop.dataStatus === "listed_25_26").map((shop) => shop.id));
    // 지산·비발디·하이원·용평·알펜시아·엘리시안·웰리힐리는 확인한 업체만 가격 확인 상태가 된다.
    expect(discovered.filter((shop) => !["konjiam", "jisan", "vivaldi", "high1", "phoenix", "edenvalley", "yongpyong", "alpensia", "elysian", "wellihilli"].includes(shop.resortId)).every((shop) => shop.dataStatus === "listed_25_26")).toBe(true);
    expect(rentalPriceRules.some((rule) => unverified.has(rule.rentalShopId ?? ""))).toBe(false);
    expect(lodgings.every((lodging) => lodging.kakaoPlaceId && lodging.mapLinks?.kakao === `https://place.map.kakao.com/${lodging.kakaoPlaceId}`)).toBe(true);
  });

  it("provides decision-oriented detail stories without exposing internal scores", () => {
    for (const resort of resorts) {
      const story = getResortStory(resort);
      expect(story.headline.length).toBeGreaterThan(8);
      expect(story.bestFor).toHaveLength(3);
      expect(story.summary).not.toMatch(/\d+점/);
    }
  });
});
