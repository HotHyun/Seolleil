import { describe, expect, it } from "vitest";
import { rentalPriceRules } from "@/data/prices";
import {
  createEmptySkiDay,
  createLegacySkiPlan,
  enumerateTripDates,
  lodgingPlanIsComplete,
  optionAppliesToDay,
  parseTripSkiPlan,
  rentalPriceAvailability,
  rebuildSkiSchedule,
  skiDaysForExtendedEndDate,
  SKI_PLAN_VERSION,
  transportPlanIsComplete,
  tripDayTypeLabel
} from "@/lib/trip-ski-plan";

describe("trip ski plan", () => {
  it("enumerates an inclusive trip range and rejects ranges over 14 days", () => {
    expect(enumerateTripDates("2026-01-15", "2026-01-17")).toEqual(["2026-01-15", "2026-01-16", "2026-01-17"]);
    expect(enumerateTripDates("2026-01-01", "2026-01-15")).toHaveLength(14);
    expect(enumerateTripDates("2026-99-01", "2026-99-02")).toEqual([]);
  });

  it("preserves per-day choices when the ski schedule changes", () => {
    const first = { ...createEmptySkiDay("2026-01-16", "4h"), rentalShopId: "shop-a", equipmentOptionId: "gear-a", accessoryOptionIds: ["helmet-a"] };
    const plan = rebuildSkiSchedule({ version: 2, days: [first], lodgingNights: [], transportLegs: [
      { direction: "outbound", date: "2026-01-16", transportType: "car", shuttleRouteId: null, shuttleStopId: null },
      { direction: "return", date: "2026-01-16", transportType: "car", shuttleRouteId: null, shuttleStopId: null }
    ] }, [
      { date: "2026-01-16", timeSlot: "6h" },
      { date: "2026-01-17", timeSlot: "full_day" }
    ], "2026-01-16", "2026-01-18");
    expect(plan.days[0]).toMatchObject({ date: "2026-01-16", timeSlot: "6h", rentalShopId: "shop-a", equipmentOptionId: "gear-a" });
    // 새로 생긴 날짜는 빈 날이 아니라 첫날의 샵·렌탈·추가 슬롯을 물려받는다.
    expect(plan.days[1]).toMatchObject({ date: "2026-01-17", timeSlot: "full_day", rentalShopId: "shop-a", equipmentOptionId: "gear-a", accessoryOptionIds: ["helmet-a"] });
    expect(plan.days[1].accessoryOptionIds).not.toBe(first.accessoryOptionIds);
    expect(plan.lodgingNights.map(night => night.date)).toEqual(["2026-01-16", "2026-01-17"]);
    expect(plan.transportLegs).toMatchObject([{ direction: "outbound", date: "2026-01-16" }, { direction: "return", date: "2026-01-18" }]);
  });

  it("inherits from the nearest existing day when a date is added between two days", () => {
    const earlier = { ...createEmptySkiDay("2026-01-16", "4h"), rentalShopId: "shop-a", equipmentOptionId: "gear-a" };
    const later = { ...createEmptySkiDay("2026-01-18", "4h"), rentalShopId: "shop-b", equipmentOptionId: "gear-b" };
    const plan = rebuildSkiSchedule({ version: 2, days: [earlier, later], lodgingNights: [], transportLegs: [] }, [
      { date: "2026-01-16", timeSlot: "4h" },
      { date: "2026-01-17", timeSlot: "4h" },
      { date: "2026-01-18", timeSlot: "4h" }
    ], "2026-01-16", "2026-01-18");
    // 01-17은 양쪽에서 똑같이 1일 거리라 더 이른 날짜(shop-a)를 물려받는다.
    expect(plan.days[1]).toMatchObject({ date: "2026-01-17", rentalShopId: "shop-a", equipmentOptionId: "gear-a" });
  });

  it("creates one ski day per date in the range for a new trip", () => {
    const options = rentalPriceRules.filter(rule => rule.rentalShopId === "yongpyong-ski-zone");
    const equipment = options.find(rule => rule.id === "yongpyong-ski-zone-ski-tong-boots-4h-26-27")!;
    const plan = createLegacySkiPlan({
      visitDate: new Date("2026-12-19T00:00:00Z"),
      endDate: new Date("2026-12-20T00:00:00Z"),
      liftTicketTimeSlot: "4h",
      transportType: "car",
      selectedRentalShopId: "yongpyong-ski-zone",
      selectedRentalOptionId: equipment.id,
      selectedLiftTicketOptionId: "yongpyong-ski-zone-lift-4h-weekend-highlighted-33-26-27",
      rentalOptions: options,
      createDaysForRange: true
    });
    expect(plan.days.map(day => day.date)).toEqual(["2026-12-19", "2026-12-20"]);
    expect(plan.days[0]).toMatchObject({ rentalShopId: "yongpyong-ski-zone", equipmentOptionId: equipment.id, liftTicketOptionId: "yongpyong-ski-zone-lift-4h-weekend-highlighted-33-26-27", timeSlot: "4h" });
    // 둘째날도 첫날 선택을 그대로 물려받는다.
    expect(plan.days[1]).toMatchObject({ rentalShopId: "yongpyong-ski-zone", equipmentOptionId: equipment.id, liftTicketOptionId: "yongpyong-ski-zone-lift-4h-weekend-highlighted-33-26-27", timeSlot: "4h" });
    expect(plan.days[1].accessoryOptionIds).not.toBe(plan.days[0].accessoryOptionIds);
  });

  it("adds new ski days when the end date is extended, inheriting the nearest day's time slot", () => {
    const first = { ...createEmptySkiDay("2026-12-19", "4h"), rentalShopId: "shop-a", equipmentOptionId: "gear-a", accessoryOptionIds: ["helmet-a"] };
    const plan = { version: SKI_PLAN_VERSION, days: [first], lodgingNights: [], transportLegs: [] };
    // 끝날짜 +1일
    const extended = skiDaysForExtendedEndDate(plan, "2026-12-19", ["2026-12-19", "2026-12-20"], "4h");
    expect(extended).toEqual([{ date: "2026-12-19", timeSlot: "4h" }, { date: "2026-12-20", timeSlot: "4h" }]);
    // 끝날짜 +2일
    const extended2 = skiDaysForExtendedEndDate(plan, "2026-12-19", ["2026-12-19", "2026-12-20", "2026-12-21"], "4h");
    expect(extended2.map((day) => day.date)).toEqual(["2026-12-19", "2026-12-20", "2026-12-21"]);
    // 새로 생긴 날짜는 가장 가까운 날짜의 선택을 물려받는다.
    const rebuilt = rebuildSkiSchedule(plan, extended2, "2026-12-19", "2026-12-21");
    expect(rebuilt.days[2]).toMatchObject({ date: "2026-12-21", timeSlot: "4h", rentalShopId: "shop-a", equipmentOptionId: "gear-a", accessoryOptionIds: ["helmet-a"] });
    expect(rebuilt.days[2].accessoryOptionIds).not.toBe(first.accessoryOptionIds);
  });

  it("inherits the latest day's time slot when the end date is extended past a night-ticket day", () => {
    const first = { ...createEmptySkiDay("2026-12-19", "4h"), rentalShopId: "shop-a" };
    const second = { ...createEmptySkiDay("2026-12-20", "night"), rentalShopId: "shop-a" };
    const plan = { version: SKI_PLAN_VERSION, days: [first, second], lodgingNights: [], transportLegs: [] };
    const extended = skiDaysForExtendedEndDate(plan, "2026-12-20", ["2026-12-19", "2026-12-20", "2026-12-21"], "4h");
    expect(extended).toEqual([
      { date: "2026-12-19", timeSlot: "4h" },
      { date: "2026-12-20", timeSlot: "night" },
      { date: "2026-12-21", timeSlot: "night" }
    ]);
  });

  it("adds no days when the end date is shortened and keeps existing behavior", () => {
    const first = { ...createEmptySkiDay("2026-12-19", "4h"), rentalShopId: "shop-a" };
    const second = { ...createEmptySkiDay("2026-12-20", "4h"), rentalShopId: "shop-a" };
    const plan = { version: SKI_PLAN_VERSION, days: [first, second], lodgingNights: [], transportLegs: [] };
    const shortened = skiDaysForExtendedEndDate(plan, "2026-12-20", ["2026-12-19"], "4h");
    expect(shortened).toEqual([{ date: "2026-12-19", timeSlot: "4h" }]);
    // 기존 날짜가 하나도 없으면 빈 목록이라 호출 쪽 폴백(첫날 1개)이 동작한다.
    expect(skiDaysForExtendedEndDate({ version: SKI_PLAN_VERSION, days: [], lodgingNights: [], transportLegs: [] }, "2026-12-19", ["2026-12-19", "2026-12-20"], "4h")).toEqual([]);
  });

  it("keeps a single first day when the range flag is not passed (legacy parsing)", () => {
    const plan = parseTripSkiPlan(null, {
      visitDate: new Date("2026-12-19T00:00:00Z"),
      endDate: new Date("2026-12-20T00:00:00Z"),
      liftTicketTimeSlot: "4h",
      transportType: "car"
    });
    expect(plan.days.map(day => day.date)).toEqual(["2026-12-19"]);
  });

  it("migrates a legacy package selection into the first ski date", () => {
    const packageOption = rentalPriceRules.find(option => option.itemType === "equipment_clothing_package")!;
    const plan = parseTripSkiPlan(null, {
      visitDate: new Date("2026-01-17T00:00:00Z"),
      liftTicketTimeSlot: "4h",
      selectedRentalShopId: packageOption.rentalShopId,
      selectedRentalOptionId: packageOption.id,
      rentalOptions: rentalPriceRules
    });
    expect(plan.days[0]).toMatchObject({ date: "2026-01-17", packageOptionId: packageOption.id });
    expect(tripDayTypeLabel(plan.days[0].date)).toBe("주말");
  });

  it("migrates legacy lodging totals and round-trip transport into daily plan data", () => {
    const plan = parseTripSkiPlan(null, {
      visitDate: new Date("2026-01-16T00:00:00Z"),
      endDate: new Date("2026-01-18T00:00:00Z"),
      liftTicketTimeSlot: "4h",
      transportType: "shuttle",
      shuttleRouteId: "route-a",
      shuttleStopId: "stop-a",
      lodgingName: "테스트 숙소",
      lodgingCostInput: 210001
    });
    expect(plan.lodgingNights).toEqual([
      expect.objectContaining({ date: "2026-01-16", lodgingName: "테스트 숙소", cost: 105001 }),
      expect.objectContaining({ date: "2026-01-17", lodgingName: "테스트 숙소", cost: 105000 })
    ]);
    expect(plan.transportLegs).toEqual([
      expect.objectContaining({ direction: "outbound", date: "2026-01-16", transportType: "public_transit", shuttleRouteId: "route-a" }),
      expect.objectContaining({ direction: "return", date: "2026-01-18", transportType: "public_transit", shuttleRouteId: "route-a" })
    ]);
  });

  it("matches rental rules using both day and time conditions", () => {
    const option = rentalPriceRules.find(rule => rule.id === "high1-ski-no1-equipment-5h")!;
    expect(optionAppliesToDay(option, { date: "2026-01-16", timeSlot: "5h" })).toBe(true);
    expect(optionAppliesToDay(option, { date: "2026-01-16", timeSlot: "full_day" })).toBe(false);
  });

  it("uses 25/26 reference prices for 26/27 dates and keeps later seasons unavailable", () => {
    const options = rentalPriceRules.filter(rule => rule.rentalShopId === "high1-ski-no1");
    expect(rentalPriceAvailability(options, { date: "2026-01-16", timeSlot: "5h" })).toBe("available");
    expect(rentalPriceAvailability(options, { date: "2026-12-24", timeSlot: "5h" })).toBe("available");
    expect(rentalPriceAvailability(options, { date: "2027-12-24", timeSlot: "5h" })).toBe("outside_validity");
    expect(rentalPriceAvailability([], { date: "2026-12-24", timeSlot: "5h" })).toBe("no_catalog");
  });

  it("requires lodging details but not an optional shuttle route to complete transit planning", () => {
    const plan = parseTripSkiPlan(null, {
      visitDate: new Date("2026-01-16T00:00:00Z"),
      endDate: new Date("2026-01-18T00:00:00Z"),
      liftTicketTimeSlot: "4h",
      transportType: "shuttle"
    });
    expect(lodgingPlanIsComplete(plan)).toBe(false);
    expect(transportPlanIsComplete(plan)).toBe(true);
    plan.lodgingNights = plan.lodgingNights.map(night => ({ ...night, lodgingName: "숙소" }));
    plan.transportLegs = plan.transportLegs.map(leg => ({ ...leg, shuttleRouteId: "route", shuttleStopId: "stop" }));
    expect(lodgingPlanIsComplete(plan)).toBe(true);
    expect(transportPlanIsComplete(plan)).toBe(true);
  });
});
