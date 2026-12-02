import { getShopStartingPrice } from "@/lib/guides";
import { describe, expect, it } from "vitest";
import { rentalPriceRules } from "@/data/prices";
import { seasonResearchRecords } from "@/data/season-research";
import { getNearbyLodgingsForResort, nearbyLodgings } from "@/data/resort-map";
import { getResortStory } from "@/data/resort-content";
import { getRentalShopsForResort, rentalShops, resorts } from "@/data/resorts";
import { classifySeasonCategory, getStaticDataReport, validateStaticData } from "@/lib/data-validation";

describe("static data validation", () => {
  it("separates verified High1 data from listing-only candidates", () => {
    const shops = getRentalShopsForResort("high1");
    expect(shops.some((shop) => shop.id === "high1-myski" && shop.pickupAvailable)).toBe(true);
    expect(shops.filter((shop) => shop.dataStatus === "verified_25_26").length).toBeGreaterThanOrEqual(4);
    expect(rentalPriceRules.some((rule) => rule.id === "high1-myski-lift-peak-7h" && rule.representativePrice === 53000)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "high1-repo4u")).toBe(false);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "high1-four-season" && rule.representativePrice === 12000)).toBe(true);
    expect(getNearbyLodgingsForResort("high1")).toHaveLength(12);
    expect(getNearbyLodgingsForResort("high1").filter((lodging) => lodging.id.startsWith("high1-kk-"))).toHaveLength(4);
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
  });

  it("uses the standing reservation price for Konjiam shops and keeps the list price alongside", () => {
    const rule = (id: string) => rentalPriceRules.find((item) => item.id === id);

    expect(rule("konjiam-brothers-equipment-ski-4h-26-27")).toMatchObject({ representativePrice: 15000, listPrice: 50000 });
    expect(rule("konjiam-brothers-separate-sum-6h-26-27")).toMatchObject({ representativePrice: 45000, listPrice: 130000 });
    expect(rule("konjiam-coconut-clothing-4h-26-27")).toMatchObject({ representativePrice: 14900, listPrice: 20000 });
    expect(rule("konjiam-goodgear-equipment-ski-4h-26-27")?.listPrice).toBeUndefined();
    // 표에 없는 6시간 단품 요금은 만들지 않고 종일권 올렌탈만 둔다.
    expect(rule("konjiam-skibucks-equipment-ski-6h-26-27")).toBeUndefined();
    expect(rule("konjiam-skibucks-package-weekend-6h-26-27")).toMatchObject({ representativePrice: 55000, dayType: "weekend" });
    expect(rule("konjiam-youthski-clothing-6h-26-27")).toMatchObject({ representativePrice: 15000, confidence: "confirmed" });
    expect(rule("konjiam-youthski-helmet-4h-26-27")).toMatchObject({ representativePrice: 5000, priceMax: 10000 });
    expect(rentalPriceRules.filter((item) => item.listPrice !== undefined).every((item) => item.listPrice! >= item.representativePrice!)).toBe(true);
    expect(new Set(rentalPriceRules.map((item) => item.id)).size).toBe(rentalPriceRules.length);
  });

  it("labels Konjiam shop lift tickets without a 26/27 price list as 25/26 references", () => {
    const rule = (id: string) => rentalPriceRules.find((item) => item.id === id);

    expect(rule("konjiam-kk-21962511-lift-4h-weekend-26-27")).toMatchObject({ itemType: "lift_ticket", representativePrice: 72000, listPrice: 96000, referenceSeason: "2025-2026", confidence: "estimated", verifiedByHuman: false });
    expect(rule("konjiam-vski-lift-2h-weekday-26-27")).toMatchObject({ representativePrice: 54000, referenceSeason: "2025-2026" });
    expect(rule("konjiam-skibucks-lift-2h-weekday-26-27")).toMatchObject({ representativePrice: 52000, confidence: "confirmed" });
    expect(rule("konjiam-skibucks-lift-2h-weekday-26-27")?.referenceSeason).toBeUndefined();
    expect(rule("konjiam-kk-1780581840-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 78000, confidence: "confirmed" });
    expect(rule("konjiam-brothers-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 66000, listPrice: 81000, label: "리프트권 4시간 주중 (부가세 포함)" });
    expect(rule("konjiam-ganjiboarder-lift-2h-weekend-26-27")).toMatchObject({ representativePrice: 65000, confidence: "confirmed" });
    expect(rule("konjiam-wski-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 79000, listPrice: 105000 });
  });

  it("keeps the researched Yongpyong rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("yongpyong");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(9);
    expect(shops.some((shop) => shop.id === "yongpyong-white-sports" && shop.dataStatus === "verified_25_26")).toBe(true);
    expect(shops.some((shop) => shop.id === "yongpyong-tatata" && shop.dataStatus === "listed_25_26")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "yongpyong-white-sports")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "yongpyong-tatata")).toBe(false);
  });

  it("keeps the researched Muju rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("muju");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(9);
    expect(shops.some((shop) => shop.id === "muju-snowpark" && shop.dataStatus === "verified_25_26")).toBe(true);
    expect(shops.some((shop) => shop.id === "muju-skiworld" && shop.dataStatus === "listed_25_26")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "muju-snowpark")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "muju-skiworld")).toBe(false);
  });

  it("keeps the researched Alpensia rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("alpensia");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(9);
    expect(shops.some((shop) => shop.id === "alpensia-ski911" && shop.dataStatus === "verified_25_26" && shop.pickupAvailable)).toBe(true);
    expect(shops.some((shop) => shop.id === "alpensia-kind-ski" && shop.dataStatus === "listed_25_26")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "alpensia-ski911")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "alpensia-kind-ski")).toBe(false);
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
    expect(vivaldiRule("vivaldi-smile-lift-5h-weekday-26-27")).toMatchObject({ representativePrice: 49500 });
    expect(vivaldiRule("vivaldi-smile-lift-package-5h-weekday-26-27")).toMatchObject({ representativePrice: 66000, includesClothing: false });
    expect(vivaldiRule("vivaldi-smile-lift-package-6h-weekend-clothing-26-27")).toMatchObject({ representativePrice: 110000, includesClothing: true });
    expect(vivaldiRule("vivaldi-vision-lift-5h-weekend-26-27")).toMatchObject({ representativePrice: 51000 });
    expect(vivaldiRule("vivaldi-vision-lift-package-6h-weekend-clothing-26-27")).toMatchObject({ representativePrice: 88000 });
    expect(vivaldiRule("vivaldi-boardyoon-lift-5h-weekday-26-27")).toMatchObject({ representativePrice: 49500, listPrice: 75000 });
    expect(vivaldiRule("vivaldi-teamkorea-equipment-ski-5h-26-27")).toMatchObject({ representativePrice: 25000 });
    expect(vivaldiRule("vivaldi-teamkorea-equipment-ski-6h-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(vivaldiRule("vivaldi-kk-15185675-lift-package-5h-weekday-25-26")).toMatchObject({ representativePrice: 58000, upcomingFallback: true });
    expect(vivaldiRule("vivaldi-kk-15185675-lift-package-5h-weekend-25-26")).toMatchObject({ representativePrice: 66000 });
    expect(vivaldiRule("vivaldi-kk-15185675-lift-package-6h-weekend-25-26")).toMatchObject({ representativePrice: 80000 });
    expect(vivaldiRule("vivaldi-kk-15185675-lift-package-6h-weekend-clothing-25-26")).toMatchObject({ representativePrice: 88000 });
    expect(rentalPriceRules.filter((rule) => rule.rentalShopId === "vivaldi-kk-15185675").every((rule) => rule.confidence === "confirmed" && rule.itemType.startsWith("lift"))).toBe(true);
  });

  it("keeps the researched Eden Valley rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("edenvalley");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(3);
    expect(shops.some((shop) => shop.id === "edenvalley-modooski" && shop.dataStatus === "verified_25_26")).toBe(true);
    expect(shops.some((shop) => shop.id === "edenvalley-jjeombbang" && shop.dataStatus === "listed_25_26" && shop.pickupAvailable)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "edenvalley-modooski")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "edenvalley-superman")).toBe(false);
  });

  it("keeps the researched Elysian rental directory and resort identities correct", () => {
    const shops = getRentalShopsForResort("elysian");
    const worldSki = shops.find((shop) => shop.id === "elysian-worldski");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(8);
    expect(worldSki?.address).toContain("춘천시");
    expect(worldSki?.address).not.toContain("양산시");
    expect(shops.some((shop) => shop.id === "elysian-vision" && shop.dataStatus === "listed_25_26")).toBe(true);
    expect(shops.some((shop) => shop.id === "elysian-star" && shop.pickupAvailable)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "elysian-worldski")).toBe(false);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "elysian-vision")).toBe(false);
  });

  it("keeps the researched Oak Valley rental directory and verified prices separated", () => {
    const shops = getRentalShopsForResort("oakvalley");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(9);
    expect(shops.some((shop) => shop.id === "oakvalley-advance" && shop.dataStatus === "verified_25_26")).toBe(true);
    expect(shops.some((shop) => shop.id === "oakvalley-mongski" && shop.address?.includes("구재로 282"))).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "oakvalley-advance" && rule.representativePrice === 14250)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "oakvalley-snb")).toBe(false);
  });

  it("keeps O2 external clothing rental separate from confirmed 25/26 pricing", () => {
    const shops = getRentalShopsForResort("o2");
    const snowWorld = shops.find((shop) => shop.id === "o2-snow-world");

    expect(snowWorld?.address).toContain("오투로 149");
    expect(snowWorld?.clothingRentalAvailable).toBe(true);
    expect(snowWorld?.equipmentRentalAvailable).toBe(false);
    expect(snowWorld?.serviceNote).toContain("24/25");
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "o2-snow-world")).toBe(false);
    expect(shops.some((shop) => shop.id === "o2-official-rental")).toBe(true);
  });

  it("keeps the researched Welli Hilli rental directory out of unverified pricing", () => {
    const shops = getRentalShopsForResort("wellihilli");
    const ski911 = shops.find((shop) => shop.id === "wellihilli-ski911");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(8);
    expect(ski911?.address).toContain("고원로 162");
    expect(ski911?.pickupAvailable).toBe(true);
    expect(shops.some((shop) => shop.id === "wellihilli-worldski" && shop.pickupAvailable)).toBe(true);
    expect(shops.some((shop) => shop.id === "wellihilli-daegwallyeong-sports" && shop.dataStatus === "listed_25_26")).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "wellihilli-daegwallyeong-sports")).toBe(false);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "wellihilli-rocky")).toBe(false);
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

    expect(rule("jisan-boss-equipment-ski-weekday-all-26-27")).toMatchObject({ representativePrice: 10000, dayType: "weekday", timeSlot: "all" });
    expect(rule("jisan-boss-clothing-weekend-all-26-27")).toMatchObject({ representativePrice: 15000, dayType: "weekend" });
    expect(rule("jisan-boss-separate-sum-weekend-all-26-27")).toMatchObject({ representativePrice: 30000 });
    expect(rule("jisan-boss-lift-4h-weekday-low-26-27")).toMatchObject({ representativePrice: 38500, listPrice: 77000, validFrom: "2026-12-01", validTo: "2026-12-10" });
    expect(rule("jisan-boss-lift-4h-weekday-high-26-27")).toMatchObject({ representativePrice: 57500, validFrom: "2026-12-11", validTo: "2027-02-28" });
    expect(rule("jisan-rshop-equipment-ski-3h-26-27")).toMatchObject({ representativePrice: 10000, listPrice: 50000 });
    expect(rule("jisan-rshop-separate-sum-6h-26-27")).toMatchObject({ representativePrice: 45000, listPrice: 115000 });
    expect(rule("jisan-rshop-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 74000, listPrice: 99000 });
    expect(rule("jisan-kk-15988543-equipment-ski-6h-26-27")).toMatchObject({ representativePrice: 15000, listPrice: 20000 });
    expect(rule("jisan-youthski-lift-4h-weekday-26-27")).toMatchObject({ representativePrice: 56200, listPrice: 75000, referenceSeason: "2025-2026" });
    expect(rule("jisan-snowland-clothing-all-26-27")).toMatchObject({ representativePrice: 10000, listPrice: 15000 });
    expect(rentalPriceRules.some((item) => item.rentalShopId === "jisan-snowland" && item.itemType === "lift_ticket")).toBe(false);
    expect(rule("jisan-snowman-lift-6h-weekend-26-27")).toMatchObject({ representativePrice: 82000 });
    expect(rule("jisan-yg-leports-lift-package-4h-weekday-25-26")).toMatchObject({ representativePrice: 63000, includesClothing: false, upcomingFallback: true });
    expect(rule("jisan-kk-21692268-lift-package-2h-weekend-25-26")).toMatchObject({ representativePrice: 72400, listPrice: 108000, includesClothing: true });
    expect(rule("jisan-boardbox-package-weekday-4h-25-26")).toMatchObject({ representativePrice: 40000, listPrice: 80000 });
    expect(rentalPriceRules.some((item) => item.id.startsWith("jisan-boardbox-package-") && item.timeSlot === "6h")).toBe(false);
    expect(rule("jisan-kk-10542380-lift-4h-weekday-full-25-26")).toMatchObject({ representativePrice: 48800, requiresFullRental: true });
    expect(rule("jisan-kk-391261606-lift-package-4h-weekday-25-26")).toMatchObject({ representativePrice: 60000, validFrom: "2026-02-01", validTo: "2026-02-28" });
    expect(rule("jisan-kk-391261606-lift-package-4h-weekend-25-26")).toBeUndefined();
    expect(getShopStartingPrice("jisan-yg-leports")).toMatchObject({ price: 55000, label: expect.stringContaining("리프트권+장비 묶음") });
  });

  it("keeps the researched Phoenix directory and confirmed 25/26 prices separated", () => {
    const shops = getRentalShopsForResort("phoenix");

    expect(shops.filter((shop) => !shop.id.endsWith("official-rental")).length).toBeGreaterThanOrEqual(8);
    expect(shops.some((shop) => shop.id === "phoenix-junski" && shop.dataStatus === "verified_25_26")).toBe(true);
    expect(shops.some((shop) => shop.id === "phoenix-snowlab" && shop.pickupAvailable && shop.deliveryAvailable)).toBe(true);
    expect(shops.some((shop) => shop.id === "phoenix-kkookine" && shop.liftTicketSalesAvailable)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "phoenix-junski" && rule.representativePrice === 14160)).toBe(true);
    expect(rentalPriceRules.some((rule) => rule.rentalShopId === "phoenix-feelgood")).toBe(false);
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
      sourceShuttleSeason: "25/26",
      targetShuttleSeason: "26/27",
      completedTargetCount: 43,
      progressPercent: 8,
      researchRecordCount: 39,
      priorityOneResearchCount: 12,
      priorityTwoResearchCount: 15,
      priorityThreeResearchCount: 12,
      preliminaryResearchCount: 2,
      latestResearchAt: "2026-12-02"
    });
    expect(new Set(priorityOneIds)).toEqual(new Set(["high1", "vivaldi", "yongpyong", "phoenix"]));
    expect(new Set(priorityTwoIds)).toEqual(new Set(["konjiam", "jisan", "elysian", "wellihilli", "alpensia"]));
    expect(new Set(priorityThreeIds)).toEqual(new Set(["oakvalley", "o2", "muju", "edenvalley"]));
    const partiallyPublished = new Set(["vivaldi", "konjiam", "yongpyong", "alpensia", "high1", "wellihilli", "oakvalley"]);
    // 엘리시안·휘닉스·무주·오투는 리프트 요금표만 게시됐고 렌탈은 아직 없다.
    const liftOnlyPublished = new Set(["elysian", "phoenix", "muju", "o2"]);
    // 지산은 렌탈샵 요금만 확인했고 공식 리프트 요금은 아직 없다.
    const rentalOnlyPublished = new Set(["jisan"]);
    expect(report.seasonTransition.resorts.every(resort =>
      resort.shuttle.status === "not_published" &&
      (partiallyPublished.has(resort.resortId)
        ? resort.lift.status === "in_review" && resort.rental.status === "in_review"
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
    expect(phoenixTransition?.lift).toMatchObject({
      status: "in_review",
      completedTargetCount: 3,
      research: { status: "published" }
    });
    expect(phoenixTransition?.rental).toMatchObject({
      status: "not_published",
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

  it("keeps verified rental coordinates and exact Kakao place links together", () => {
    const located = rentalShops.filter((shop) => shop.latitude !== undefined && shop.longitude !== undefined);
    expect(located.length).toBeGreaterThanOrEqual(80);
    expect(located.every((shop) => shop.kakaoPlaceId && ["2026-07-16", "2026-11-19", "2026-11-30"].includes(shop.locationCheckedAt ?? ""))).toBe(true);
    expect(located.every((shop) => shop.mapLinks?.kakao === `https://place.map.kakao.com/${shop.kakaoPlaceId}`)).toBe(true);
  });

  it("keeps Kakao-discovered rental shops and lodgings unique, located and listing-only", () => {
    const discovered = rentalShops.filter((shop) => shop.id.includes("-kk-"));
    const lodgings = nearbyLodgings.filter((lodging) => lodging.id.includes("-kk-"));
    expect(discovered.length).toBeGreaterThanOrEqual(50);
    expect(lodgings.length).toBeGreaterThanOrEqual(40);
    expect(new Set(discovered.map((shop) => shop.kakaoPlaceId)).size).toBe(discovered.length);
    const existingPlaceIds = new Set(rentalShops.filter((shop) => !shop.id.includes("-kk-")).map((shop) => shop.kakaoPlaceId).filter(Boolean));
    expect(discovered.some((shop) => existingPlaceIds.has(shop.kakaoPlaceId))).toBe(false);
    expect(new Set(discovered.map((shop) => shop.name)).size).toBe(discovered.length);
    for (const resort of resorts) {
      expect(discovered.filter((shop) => shop.resortId === resort.id).length).toBeLessThanOrEqual(6);
      expect(lodgings.filter((lodging) => lodging.resortId === resort.id).length).toBeLessThanOrEqual(4);
    }
    // 가격을 확인하지 않은 업체는 가격 규칙을 만들지 않고 위치·연락처만 보여 준다.
    // 곤지암·지산처럼 가격을 확인해 올린 업체만 예외다.
    expect(discovered.every((shop) => shop.latitude !== undefined && shop.mapLinks?.kakao === `https://place.map.kakao.com/${shop.kakaoPlaceId}`)).toBe(true);
    const unverified = new Set(discovered.filter((shop) => shop.dataStatus === "listed_25_26").map((shop) => shop.id));
    // 지산·비발디는 운영자가 확인한 업체만 가격 확인 상태가 된다.
    expect(discovered.filter((shop) => !["konjiam", "jisan", "vivaldi"].includes(shop.resortId)).every((shop) => shop.dataStatus === "listed_25_26")).toBe(true);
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
