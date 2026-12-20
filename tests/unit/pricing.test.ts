import { describe, expect, it } from "vitest";
import { costWarningLabel } from "@/components/trip/cost-warning";
import { optionAppliesToDay } from "@/lib/trip-ski-plan";
import { getCostWarning } from "@/lib/trip-cost-summary";
import { resorts } from "@/data/resorts";
import { priceRules, rentalPriceRules } from "@/data/prices";
import { getSkiShuttleRoutes } from "@/data/ski-shuttles";
import { estimateOwnCarReference, estimateTransportCost, estimateTransportPlanCost, estimateTripCost, getRentalOptionsForResort, getSellableLiftSlots, isLiftSlotNotSold, liftTicketSavings, resolveLiftPrice } from "@/lib/pricing";
import { tripInput } from "../fixtures/trip-input";
import { createEmptySkiDay, createLegacySkiPlan, enumerateTripDates, rebuildSkiSchedule, skiDaysForExtendedEndDate, SKI_PLAN_VERSION, type TripSkiPlan } from "@/lib/trip-ski-plan";

describe("pricing", () => {
  const konjiam = resorts.find((resort) => resort.id === "konjiam")!;

  it("estimates lift, rental, and transport costs for a rental trip", () => {
    const estimate = estimateTripCost(konjiam, tripInput());

    expect(estimate.items.map((item) => item.key)).toEqual(
      expect.arrayContaining(["lift_ticket", "rental", "transport"])
    );
    expect(estimate.min).toBeGreaterThan(0);
    expect(estimate.max).toBeGreaterThanOrEqual(estimate.min);
    // 자차 교통비는 0원 확정이라 더 이상 전체 confidence를 estimated로 만들지 않는다.
    expect(estimate.confidence).toBe("confirmed");
  });

  it("does not add rental cost when equipment and clothing are owned unless rental is a priority", () => {
    const estimate = estimateTripCost(
      konjiam,
      tripInput({ ownsEquipment: true, ownsClothing: true, priorities: ["beginner", "close", "cheap"] })
    );

    expect(estimate.items.find((item) => item.key === "rental")).toBeUndefined();
  });

  it("charges zero for car transport and keeps the distance estimate as reference only", () => {
    const transport = estimateTransportCost(konjiam, tripInput({ transportType: "car" }));

    expect(transport).toMatchObject({ key: "transport", label: "자차 교통비", representative: 0, min: 0, max: 0, confidence: "confirmed" });
    // 서울 강남→곤지암 왕복 84km 기준 참고 추정치. 합산에는 들어가지 않는다.
    expect(transport.referenceAmount).toBe(19_982);
    expect(transport.note).toContain("정산에 포함하지 않아요");
  });

  it("keeps the old car formula as a reference-only estimate", () => {
    // 서울 강남→용평 왕복 370km: (370/11)×1700 + 18000 = 75,182원.
    const yongpyong = resorts.find((resort) => resort.id === "yongpyong")!;
    expect(estimateOwnCarReference(yongpyong, tripInput({ transportType: "car" }))).toMatchObject({
      amount: 75_182,
      distanceKm: 185,
      note: expect.stringContaining("왕복 370km")
    });
    expect(estimateOwnCarReference(konjiam, tripInput({ departureLocation: "unknown-place", transportType: "car" }))).toBeNull();
  });

  it("marks public-transit cost unavailable without a selected shuttle route", () => {
    const transport = estimateTransportCost(konjiam, tripInput({ transportType: "public_transit" }));

    expect(transport).toMatchObject({ key: "transport", confidence: "unavailable" });
    expect(transport.representative).toBeUndefined();
    expect(transport.note).toContain("셔틀 노선을 선택하면");
  });

  it("marks a selected shuttle route with an unlisted fare as unavailable, not a generic estimate", () => {
    const high1 = resorts.find((resort) => resort.id === "high1")!;
    const route = getSkiShuttleRoutes("high1", "26/27").find(item => item.id === "osung-daegu-1-26-27")!;
    expect(route.fare?.type).toBe("unknown");

    const direct = estimateTransportCost(high1, tripInput({ transportType: "public_transit" }), route);
    expect(direct).toMatchObject({ key: "transport", confidence: "unavailable" });
    expect(direct.representative).toBeUndefined();
    expect(direct.note).toContain("요금이 공개되지 않아");

    const plan: TripSkiPlan = { version: 2, days: [createEmptySkiDay("2026-12-20")], lodgingNights: [], transportLegs: [
      { direction: "outbound", date: "2026-12-20", transportType: "shuttle", shuttleRouteId: route.id, shuttleStopId: route.stops[0].id },
      { direction: "return", date: "2026-12-20", transportType: "shuttle", shuttleRouteId: route.id, shuttleStopId: route.stops[0].id }
    ] };
    expect(estimateTransportPlanCost(high1, tripInput({ transportType: "shuttle", peopleCount: 2 }), plan)).toMatchObject({
      confidence: "unavailable"
    });
    expect(estimateTransportPlanCost(high1, tripInput({ transportType: "shuttle", peopleCount: 2 }), plan).representative).toBeUndefined();
  });

  it("charges zero for a car plan on both legs and keeps the full reference amount", () => {
    const plan: TripSkiPlan = { version: 2, days: [createEmptySkiDay("2026-12-20")], lodgingNights: [], transportLegs: [
      { direction: "outbound", date: "2026-12-20", transportType: "car", shuttleRouteId: null, shuttleStopId: null },
      { direction: "return", date: "2026-12-20", transportType: "car", shuttleRouteId: null, shuttleStopId: null }
    ] };
    const transport = estimateTransportPlanCost(konjiam, tripInput({ transportType: "car" }), plan);

    expect(transport).toMatchObject({ key: "transport", representative: 0, min: 0, max: 0, confidence: "confirmed" });
    expect(transport.referenceAmount).toBe(19_982);
  });

  it("returns grouped rental options for a resort", () => {
    const options = getRentalOptionsForResort("konjiam");

    expect(options.length).toBeGreaterThanOrEqual(2);
    expect(options[0].options.length).toBeGreaterThan(0);
  });

  it("limits trip rental selection to shops with confirmed 26/27 prices", () => {
    const expectedGroups: Record<string, number> = {
      konjiam: 11, jisan: 7, vivaldi: 10, elysian: 6, phoenix: 7, yongpyong: 9,
      high1: 18, wellihilli: 5, oakvalley: 7, alpensia: 9, o2: 2, muju: 5, edenvalley: 4
    };
    let total = 0;
    for (const resort of resorts) {
      const groups = getRentalOptionsForResort(resort.id);
      expect(groups.length).toBe(expectedGroups[resort.id]);
      total += groups.length;
      for (const group of groups) {
        expect(group.options.length).toBeGreaterThan(0);
        for (const option of group.options) {
          expect(option.season).toBe("2026-2027");
          expect(["confirmed", "phone_confirmed"]).toContain(option.confidence);
        }
      }
    }
    expect(total).toBe(100);
  });

  it("uses date-specific lift rules before all-day fallback rules", () => {
    const weekday = estimateTripCost(konjiam, tripInput({ visitDate: "2026-01-14", liftTicketTimeSlot: "4h" }));
    const weekend = estimateTripCost(konjiam, tripInput({ visitDate: "2026-01-17", liftTicketTimeSlot: "4h" }));

    expect(weekday.items.find((item) => item.key === "lift_ticket")?.representative).toBe(162000);
    expect(weekend.items.find((item) => item.key === "lift_ticket")?.representative).toBe(192000);
  });

  it("does not use 25/26 reference prices on 26/27 dates; unselected rental defaults to the official price", () => {
    const high1 = resorts.find((resort) => resort.id === "high1")!;
    const liftOption = rentalPriceRules.find(rule => rule.id === "high1-myski-lift-peak-7h")!;
    const jisan = resorts.find((resort) => resort.id === "jisan")!;
    const rentalOption = rentalPriceRules.find(rule => rule.resortId === "jisan" && rule.upcomingFallback && rule.itemType !== "lift_ticket")!;
    const estimate = estimateTripCost(konjiam, tripInput({ visitDate: "2027-01-16", liftTicketTimeSlot: "4h" }));
    const referenceRentalEstimate = estimateTripCost(
      jisan,
      tripInput({ visitDate: "2027-01-16", liftTicketTimeSlot: "4h" }),
      rentalOption.id
    );
    const selectedLiftEstimate = estimateTripCost(
      high1,
      tripInput({ visitDate: "2027-01-16", liftTicketTimeSlot: "7h" }),
      undefined,
      undefined,
      liftOption.id
    );

    expect(resolveLiftPrice("jisan", "4h", "2027-01-16")).toMatchObject({ season: "2026-2027", confidence: "confirmed", adultPrice: 94000 });
    expect(resolveLiftPrice("jisan", "4h", "2027-01-16")).not.toHaveProperty("referenceSeason");
    expect(resolveLiftPrice("konjiam", "4h", "2027-01-16")).toMatchObject({ season: "2026-2027", confidence: "confirmed", adultPrice: 96000 });
    expect(resolveLiftPrice("konjiam", "4h", "2027-01-16")).not.toHaveProperty("referenceSeason");
    expect(resolveLiftPrice("konjiam", "4h", "2027-01-14")).toMatchObject({ adultPrice: 81000 });
    expect(estimate.items.find(item => item.key === "lift_ticket")).toMatchObject({ representative: 192000, confidence: "confirmed" });
    expect(estimate.items.find(item => item.key === "lift_ticket")?.label).not.toContain("25/26 참고가");
    // 곤지암 미선택 렌탈은 공식 별도 대여 합산 주말 67,000원 × 2명이다.
    expect(estimate.items.find(item => item.key === "rental")).toMatchObject({ representative: 134000, confidence: "confirmed" });
    // 25/26 규칙을 고른 옛 선택은 합계에서 빠진다. 공식 가격으로 대체하지 않는다.
    expect(referenceRentalEstimate.items.find(item => item.key === "rental")).toMatchObject({ confidence: "unavailable" });
    expect(referenceRentalEstimate.items.find(item => item.key === "rental")?.representative).toBeUndefined();
    // 25/26 샵 리프트권을 고른 옛 선택은 공식 리프트권으로 계산한다.
    expect(selectedLiftEstimate.items.find(item => item.key === "lift_ticket")).toMatchObject({ representative: 176000, confidence: "confirmed" });
    // 마이스키에 26/27 규칙이 생겨 25/26 규칙의 폴백은 끝났다. 26/27 규칙(주말 성수기 7시간 57,000원)으로 계산한 절감액은 나온다.
    expect(liftTicketSavings(liftOption, "2027-01-16")).toBeNull();
    const newLiftOption = rentalPriceRules.find(rule => rule.id === "high1-myski-lift-7h-weekend-peak-26-27")!;
    expect(liftTicketSavings(newLiftOption, "2027-01-16")).toMatchObject({ officialPrice: 88000, shopPrice: 57000, savedPerPerson: 31000 });
    expect(resolveLiftPrice("konjiam", "4h", "2027-12-16")).toBeUndefined();
  });

  it("uses the published 26/27 Konjiam lift prices and treats slots missing from the table as not sold", () => {
    expect(resolveLiftPrice("konjiam", "2h", "2026-12-23")).toMatchObject({ season: "2026-2027", adultPrice: 69000, confidence: "confirmed" });
    expect(resolveLiftPrice("konjiam", "2h", "2026-12-26")).toMatchObject({ season: "2026-2027", adultPrice: 83000, confidence: "confirmed" });
    expect(resolveLiftPrice("konjiam", "6h", "2026-12-26")).toMatchObject({ adultPrice: 105000 });
    // 26/27 요금표에 없는 시간권은 25/26 값으로 대신하지 않는다.
    expect(resolveLiftPrice("konjiam", "3h", "2026-12-26")).toBeUndefined();
    expect(resolveLiftPrice("konjiam", "night", "2026-12-26")).toBeUndefined();
    expect(resolveLiftPrice("konjiam", "full_day", "2026-12-26")).toBeUndefined();
    // 개장일이 확정되기 전인 11월 방문일도 가격이 비지 않는다.
    expect(resolveLiftPrice("konjiam", "4h", "2026-11-21")).toMatchObject({ season: "2026-2027", adultPrice: 96000 });
  });

  it("uses the current official Vivaldi 26/27 lift and equipment rates by day type", () => {
    expect(resolveLiftPrice("vivaldi", "5h", "2026-12-23")).toMatchObject({
      season: "2026-2027",
      adultPrice: 75000,
      childPrice: 68000,
      dayType: "weekday"
    });
    expect(resolveLiftPrice("vivaldi", "5h", "2026-12-26")).toMatchObject({
      season: "2026-2027",
      adultPrice: 91000,
      childPrice: 82000,
      dayType: "weekend"
    });
    expect(rentalPriceRules.find(rule => rule.id === "vivaldi-official-rental-equipment-ski-5h-weekday-26-27")).toMatchObject({
      timeSlot: "5h",
      representativePrice: 34000,
      memo: expect.stringContaining("소인 31,000원")
    });
    expect(rentalPriceRules.find(rule => rule.id === "vivaldi-official-rental-helmet-7h-26-27")).toMatchObject({
      representativePrice: 7000,
      label: "안전헬멧 렌탈 8시간"
    });
  });

  it("estimates Konjiam equipment and clothing as separately priced items", () => {
    const weekday = estimateTripCost(konjiam, tripInput({
      visitDate: "2026-12-23",
      liftTicketTimeSlot: "4h",
      peopleCount: 1
    }));
    const weekend = estimateTripCost(konjiam, tripInput({
      visitDate: "2026-12-26",
      liftTicketTimeSlot: "4h",
      peopleCount: 1
    }));

    // 기본 추정은 공식 가격이다. 평일은 공식 별도 대여 합산 64,000원, 주말은 67,000원.
    expect(weekday.items.find(item => item.key === "rental")).toMatchObject({
      label: "장비·의류 별도 대여 합산 (4h)",
      representative: 64000,
      note: expect.stringContaining("묶음상품이 아니다")
    });
    expect(weekend.items.find(item => item.key === "rental")).toMatchObject({ representative: 67000 });
    const official = estimateTripCost(konjiam, tripInput({ visitDate: "2026-12-26", liftTicketTimeSlot: "4h", peopleCount: 1 }), "konjiam-official-rental-separate-sum-4h-weekend-26-27");
    expect(official.items.find(item => item.key === "rental")).toMatchObject({ representative: 67000, note: expect.stringContaining("공식 묶음상품이 아니다") });
  });

  it("defaults unselected rental to the official price instead of the cheapest shop price", () => {
    const yongpyong = resorts.find((resort) => resort.id === "yongpyong")!;
    const estimate = estimateTripCost(yongpyong, tripInput({ visitDate: "2026-12-19", liftTicketTimeSlot: "4h", peopleCount: 2 }));

    // 용평 2026-12-19(토) 2명: 공식 리프트 4시간 79,000원 + 공식 장비·의류 합산 66,000원.
    // 예전 기본값은 가장 싼 샵(비버네 40,000원)이었다.
    expect(estimate.items.find(item => item.key === "lift_ticket")).toMatchObject({ representative: 158000, confidence: "confirmed" });
    expect(estimate.items.find(item => item.key === "rental")).toMatchObject({ representative: 132000, confidence: "confirmed", sourceName: "모나용평 26/27시즌 장비·의류 렌탈 요금" });
  });

  it("marks rental unavailable and excludes it from the total when the resort has no official rental price", () => {
    const jisan = resorts.find((resort) => resort.id === "jisan")!;
    const estimate = estimateTripCost(jisan, tripInput({ visitDate: "2027-01-16", liftTicketTimeSlot: "4h", peopleCount: 2 }));

    const rental = estimate.items.find(item => item.key === "rental");
    const lift = estimate.items.find(item => item.key === "lift_ticket");
    const transport = estimate.items.find(item => item.key === "transport");
    expect(rental).toMatchObject({ confidence: "unavailable" });
    expect(rental?.representative).toBeUndefined();
    expect(estimate.representative).toBe((lift?.representative ?? 0) + (transport?.representative ?? 0));
  });

  it("defaults equipment-only rental to the official equipment price", () => {
    const vivaldi = resorts.find((resort) => resort.id === "vivaldi")!;
    const estimate = estimateTripCost(vivaldi, tripInput({ visitDate: "2026-12-23", liftTicketTimeSlot: "5h", peopleCount: 1, ownsClothing: true }));

    // 비발디 공식 장비 5시간 주중 34,000원. 공식 의류 가격은 없다.
    expect(estimate.items.find(item => item.key === "rental")).toMatchObject({ representative: 34000, confidence: "confirmed" });
  });

  it("marks clothing unavailable when the resort sells no official clothing rental", () => {
    const vivaldi = resorts.find((resort) => resort.id === "vivaldi")!;
    const estimate = estimateTripCost(vivaldi, tripInput({ visitDate: "2026-12-23", liftTicketTimeSlot: "5h", peopleCount: 1, ownsEquipment: true, ownsClothing: false, priorities: ["beginner", "close", "cheap"] }));

    expect(estimate.items.find(item => item.key === "rental")).toMatchObject({ confidence: "unavailable" });
  });

  it("combines official equipment and clothing prices when the resort has no official package", () => {
    const wellihilli = resorts.find((resort) => resort.id === "wellihilli")!;
    const estimate = estimateTripCost(wellihilli, tripInput({ visitDate: "2026-12-23", liftTicketTimeSlot: "4h", peopleCount: 1 }));

    // 웰리힐리 공식 패키지 규칙은 없어 장비 35,000원 + 의류 25,000원을 합친다.
    expect(estimate.items.find(item => item.key === "rental")).toMatchObject({ representative: 60000, confidence: "confirmed" });
  });

  it("charges V스키 weekend equipment prices from Friday", () => {
    const vski = getRentalOptionsForResort("konjiam").find(group => group.shop.id === "konjiam-vski")!;
    const equipmentOn = (date: string) => vski.options
      .filter(option => option.itemType === "equipment" && option.rideType === "ski" && optionAppliesToDay(option, { date, timeSlot: "4h" }))
      .map(option => option.representativePrice);

    expect(equipmentOn("2026-12-24")).toEqual([10000]);
    expect(equipmentOn("2026-12-25")).toEqual([15000]);
    expect(equipmentOn("2026-12-26")).toEqual([15000]);
  });

  it("lists only the lift time slots a resort sells on the visit date", () => {
    expect(getSellableLiftSlots("konjiam", "2026-12-26")).toEqual(["2h", "4h", "6h"]);
    expect(getSellableLiftSlots("yongpyong", "2026-12-20")).toEqual(["4h", "6h", "full_day"]);
    // 지난 시즌 날짜는 그 시즌 요금표 기준이다.
    expect(getSellableLiftSlots("konjiam", "2026-01-17")).toEqual(expect.arrayContaining(["3h", "4h", "night", "full_day"]));
    // 판단할 요금 자료가 없는 날짜는 빈 배열이다.
    expect(getSellableLiftSlots("konjiam", "2030-01-01")).toEqual([]);
    expect(isLiftSlotNotSold("konjiam", "3h", "2026-12-26")).toBe(true);
    expect(isLiftSlotNotSold("konjiam", "4h", "2026-12-26")).toBe(false);
    expect(isLiftSlotNotSold("konjiam", "3h", "2030-01-01")).toBe(false);
  });

  it("says the selected lift time slot is not sold instead of asking to check the price", () => {
    const estimate = estimateTripCost(konjiam, tripInput({ visitDate: "2026-12-26", liftTicketTimeSlot: "3h" }));
    expect(estimate.items.find(item => item.key === "lift_ticket")).toMatchObject({ confidence: "unavailable", label: "리프트권 · 3시간권 미판매" });
  });

  it("labels 25/26 shuttle fares as reference prices on 26/27 dates", () => {
    // 지난 시즌(25/26) 노선을 26/27 방문일에 쓰면 참고가로 표시한다.
    // 26/27 노선은 26/27 날짜에 확정가로 표시돼야 한다.
    const found = resorts.flatMap(resort => getSkiShuttleRoutes(resort.id, "25/26").map(route => ({ resort, route })))
      .find(({ resort, route }) => {
        const estimate = estimateTripCost(resort, tripInput({ visitDate: "2026-01-20", transportType: "public_transit" }), undefined, route);
        return estimate.items.find(item => item.key === "transport")?.confidence === "confirmed";
      });
    expect(found).toBeDefined();
    const { resort, route } = found!;
    const current = estimateTripCost(resort, tripInput({ visitDate: "2026-01-20", transportType: "public_transit" }), undefined, route);
    const upcoming = estimateTripCost(resort, tripInput({ visitDate: "2026-12-20", transportType: "public_transit" }), undefined, route);

    expect(current.items.find(item => item.key === "transport")?.referenceSeason).toBeUndefined();
    expect(upcoming.items.find(item => item.key === "transport")).toMatchObject({ confidence: "estimated", referenceSeason: "2025-2026" });
    expect(upcoming.items.find(item => item.key === "transport")?.label).toContain("25/26 참고가");
  });

  it("stops using reference prices for a resort once its 26/27 prices are published", () => {
    expect(priceRules.filter(rule => rule.season === "2025-2026" && rule.resortId === "yongpyong").every(rule => rule.upcomingFallback === false)).toBe(true);
    expect(priceRules.filter(rule => rule.season === "2025-2026" && rule.resortId === "high1").every(rule => rule.upcomingFallback === false)).toBe(true);
    expect(priceRules.filter(rule => rule.season === "2025-2026" && rule.resortId === "jisan").every(rule => rule.upcomingFallback === false)).toBe(true);
    expect(resolveLiftPrice("yongpyong", "6h", "2026-12-20")).not.toHaveProperty("referenceSeason");
    expect(resolveLiftPrice("jisan", "4h", "2026-12-20")).not.toHaveProperty("referenceSeason");
  });

  it("uses the published 26/27 High1 lift table and drops slots that are not in it", () => {
    expect(resolveLiftPrice("high1", "3h", "2026-12-20")).toMatchObject({ season: "2026-2027", adultPrice: 66000, confidence: "confirmed" });
    expect(resolveLiftPrice("high1", "4h", "2026-12-20")).toMatchObject({ adultPrice: 73000 });
    expect(resolveLiftPrice("high1", "7h", "2027-01-16")).toMatchObject({ adultPrice: 88000 });
    expect(resolveLiftPrice("high1", "full_day", "2027-01-16")).toMatchObject({ adultPrice: 111000 });
    expect(resolveLiftPrice("high1", "5h", "2026-12-20")).toBeUndefined();
    expect(resolveLiftPrice("high1", "6h", "2026-12-20")).toBeUndefined();
    expect(getSellableLiftSlots("high1", "2026-12-20")).toEqual(["3h", "4h", "7h", "full_day"]);
    // 25/26 날짜는 그 시즌 요금표를 따른다.
    expect(resolveLiftPrice("high1", "4h", "2026-01-17")).toMatchObject({ season: "2025-2026", adultPrice: 68000 });
  });

  it("applies published 26/27 lift prices only to 26/27 visit dates", () => {
    expect(resolveLiftPrice("yongpyong", "6h", "2026-12-20")).toMatchObject({ season: "2026-2027", adultPrice: 89000, childPrice: 79000 });
    expect(resolveLiftPrice("yongpyong", "full_day", "2027-01-16")).toMatchObject({ adultPrice: 99000 });
    expect(resolveLiftPrice("yongpyong", "6h", "2026-02-14")).toMatchObject({ season: "2025-2026", adultPrice: 96000 });
    expect(resolveLiftPrice("yongpyong", "2h", "2026-12-20")).toBeUndefined();
    expect(resolveLiftPrice("alpensia", "night", "2027-01-16")).toMatchObject({ season: "2026-2027", adultPrice: 46000 });
    expect(resolveLiftPrice("alpensia", "full_day", "2027-03-08")).toBeUndefined();
  });

  it("prices a rental-shop lift ticket independently and reports verified savings", () => {
    const high1 = resorts.find((resort) => resort.id === "high1")!;
    const liftOption = rentalPriceRules.find(rule => rule.id === "high1-myski-lift-peak-7h")!;
    const savings = liftTicketSavings(liftOption, "2026-01-17");
    const estimate = estimateTripCost(high1, tripInput({ visitDate: "2026-01-17", peopleCount: 3, liftTicketTimeSlot: "7h" }), undefined, undefined, liftOption.id);

    expect(savings).toMatchObject({ officialPrice: 82000, shopPrice: 53000, savedPerPerson: 29000, discountRate: 35 });
    expect(estimate.items.find(item => item.key === "lift_ticket")).toMatchObject({ representative: 159000, sourceName: "하이원 마이스키" });
  });

  it("uses a selected shuttle's structured round-trip fare instead of the generic estimate", () => {
    const jisan = resorts.find((resort) => resort.id === "jisan")!;
    const route = getSkiShuttleRoutes("jisan", "25/26")[0];
    // 25/26 노선을 검증하므로 방문 날짜도 25/26 시즌으로 맞춘다.
    const estimate = estimateTripCost(jisan, tripInput({ visitDate: "2026-01-10", transportType: "shuttle", peopleCount: 3 }), undefined, route);
    expect(estimate.items.find(item => item.key === "transport")).toMatchObject({ label: "셔틀 왕복 비용", representative: 114000, confidence: "confirmed", sourceName: "투어윈도우글로벌" });
  });

  it("applies Jisan's round-trip discount across direction-specific routes", () => {
    const jisan = resorts.find((resort) => resort.id === "jisan")!;
    const routes = getSkiShuttleRoutes("jisan", "25/26");
    const outbound = routes.find(route => route.id === "jisan-cityhall")!;
    const returning = routes.find(route => route.id === "jisan-return-cityhall-1800")!;
    const plan: TripSkiPlan = { version: 2, days: [createEmptySkiDay("2026-01-17")], lodgingNights: [], transportLegs: [
      { direction: "outbound", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: outbound.id, shuttleStopId: outbound.stops[0].id },
      { direction: "return", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: returning.id, shuttleStopId: returning.stops[0].id }
    ] };

    expect(estimateTransportPlanCost(jisan, tripInput({ transportType: "shuttle", peopleCount: 2 }), plan)).toMatchObject({ label: "셔틀 왕복 비용", representative: 76000, confidence: "confirmed", sourceName: "투어윈도우글로벌" });
  });

  it("keeps a confirmed zero cost for a selected free resort shuttle", () => {
    // 오투는 26/27에 요금 미표기(unknown)가 돼 무료 확정 대상이 아니다.
    // 같은 의도(무료 확정 셔틀 0원)는 26/27에도 무료가 확인된 알펜시아
    // 진부역 셔틀로 검증한다.
    const alpensia = resorts.find((resort) => resort.id === "alpensia")!;
    const route = getSkiShuttleRoutes("alpensia", "26/27").find(item => item.id === "alpensia-jinbu-1100-26-27")!;
    expect(estimateTransportCost(alpensia, tripInput({ transportType: "shuttle" }), route)).toMatchObject({ label: "무료 셔틀", representative: 0, min: 0, max: 0, confidence: "confirmed" });
  });

  it("adds Muju's city-specific one-way fares across separate direction routes", () => {
    const muju = resorts.find((resort) => resort.id === "muju")!;
    const routes = getSkiShuttleRoutes("muju", "26/27");
    const outbound = routes.find(route => route.id === "muju-mujuro-early-26-27")!;
    const returning = routes.find(route => route.id === "muju-mujuro-return-1630-26-27")!;
    const outboundStop = outbound.stops.find(stop => stop.city === "군산")!;
    const returnStop = returning.stops.find(stop => stop.city === "군산")!;
    const plan: TripSkiPlan = { version: 2, days: [createEmptySkiDay("2026-01-17")], lodgingNights: [], transportLegs: [
      { direction: "outbound", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: outbound.id, shuttleStopId: outboundStop.id },
      { direction: "return", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: returning.id, shuttleStopId: returnStop.id }
    ] };

    expect(estimateTransportPlanCost(muju, tripInput({ transportType: "shuttle", peopleCount: 2 }), plan)).toMatchObject({ representative: 128000, min: 128000, max: 128000, confidence: "confirmed" });
  });

  it("counts one shared season pass across direction-specific Phoenix routes", () => {
    const phoenix = resorts.find((resort) => resort.id === "phoenix")!;
    const routes = getSkiShuttleRoutes("phoenix", "26/27");
    const outbound = routes.find(route => route.id === "phoenix-kd-sadang-26-27")!;
    const returning = routes.find(route => route.id === "phoenix-return-1700-central-26-27")!;
    const plan: TripSkiPlan = { version: 2, days: [createEmptySkiDay("2026-01-17")], lodgingNights: [], transportLegs: [
      { direction: "outbound", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: outbound.id, shuttleStopId: outbound.stops[0].id },
      { direction: "return", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: returning.id, shuttleStopId: returning.stops[0].id }
    ] };

    expect(estimateTransportPlanCost(phoenix, tripInput({ transportType: "shuttle", peopleCount: 3 }), plan)).toMatchObject({ label: "셔틀 교통시즌권", representative: 870000, confidence: "confirmed" });
  });

  it("counts Alpensia's direction-specific direct routes as one round-trip product", () => {
    const alpensia = resorts.find((resort) => resort.id === "alpensia")!;
    // 명동 직행선은 26/27에 교통시즌권(305,000원)이 붙어 왕복 요금 분기가
    // 타지 않으므로, 왕복 상품 분기는 시즌권이 없는 인천공항 직행선으로 검증한다.
    const routes = getSkiShuttleRoutes("alpensia", "26/27");
    const outbound = routes.find(route => route.id === "alpensia-kd-airport-26-27")!;
    const returning = routes.find(route => route.id === "alpensia-return-1010-airport-26-27")!;
    const plan: TripSkiPlan = { version: 2, days: [createEmptySkiDay("2026-01-17")], lodgingNights: [], transportLegs: [
      { direction: "outbound", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: outbound.id, shuttleStopId: outbound.stops[0].id },
      { direction: "return", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: returning.id, shuttleStopId: returning.stops[0].id }
    ] };

    expect(estimateTransportPlanCost(alpensia, tripInput({ transportType: "shuttle", peopleCount: 2 }), plan)).toMatchObject({ label: "셔틀 왕복 비용", representative: 160000, confidence: "confirmed", sourceName: "경기대원고속관광" });
  });

  it("adds Vivaldi foreign shuttle one-way fares across separate direction routes", () => {
    const vivaldi = resorts.find((resort) => resort.id === "vivaldi")!;
    const routes = getSkiShuttleRoutes("vivaldi", "26/27");
    const outbound = routes.find(route => route.id === "vivaldi-foreign-hongdae-0630-26-27")!;
    const returning = routes.find(route => route.id === "vivaldi-foreign-return-1700-hongdae-26-27")!;
    const plan: TripSkiPlan = { version: 2, days: [createEmptySkiDay("2026-01-17")], lodgingNights: [], transportLegs: [
      { direction: "outbound", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: outbound.id, shuttleStopId: outbound.stops[0].id },
      { direction: "return", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: returning.id, shuttleStopId: returning.stops[0].id }
    ] };

    expect(estimateTransportPlanCost(vivaldi, tripInput({ transportType: "shuttle", peopleCount: 2 }), plan)).toMatchObject({ representative: 40000, min: 40000, max: 40000, confidence: "confirmed" });
  });

  it("adds lift and split rental selections across multiple ski dates", () => {
    const high1 = resorts.find((resort) => resort.id === "high1")!;
    const first = createEmptySkiDay("2026-01-16", "5h");
    first.rentalShopId = "high1-ski-no1";
    first.equipmentOptionId = "high1-ski-no1-equipment-5h";
    first.clothingOptionId = "high1-ski-no1-clothing-grade";
    const second = createEmptySkiDay("2026-01-17", "full_day");
    second.rentalShopId = "high1-ski-no1";
    second.equipmentOptionId = "high1-ski-no1-equipment-full-day";
    second.clothingOptionId = "high1-ski-no1-clothing-grade";
    const plan: TripSkiPlan = { version: 2, days: [first, second], lodgingNights: [], transportLegs: [
      { direction: "outbound", date: "2026-01-16", transportType: "car", shuttleRouteId: null, shuttleStopId: null },
      { direction: "return", date: "2026-01-17", transportType: "car", shuttleRouteId: null, shuttleStopId: null }
    ] };

    const estimate = estimateTripCost(high1, tripInput({ visitDate: "2026-01-16", peopleCount: 2 }), undefined, undefined, undefined, plan);

    expect(estimate.items.find(item => item.key === "rental")).toMatchObject({ representative: 166000 });
    expect(estimate.items.find(item => item.key === "lift_ticket")?.representative).toBeGreaterThan(0);
  });

  it("adds nightly lodging and different outbound/return transport choices", () => {
    const plan: TripSkiPlan = {
      version: 2,
      days: [createEmptySkiDay("2026-01-16", "4h")],
      lodgingNights: [
        { date: "2026-01-16", lodgingName: "A", lodgingUrl: null, cost: 120000 },
        { date: "2026-01-17", lodgingName: "B", lodgingUrl: null, cost: 90000 }
      ],
      transportLegs: [
        { direction: "outbound", date: "2026-01-16", transportType: "car", shuttleRouteId: null, shuttleStopId: null },
        { direction: "return", date: "2026-01-18", transportType: "bus", shuttleRouteId: null, shuttleStopId: null }
      ]
    };
    const estimate = estimateTripCost(konjiam, tripInput({ visitDate: "2026-01-16", endDate: "2026-01-18" }), undefined, undefined, undefined, plan);
    expect(estimate.items.find(item => item.key === "lodging")).toMatchObject({ representative: 210000, confidence: "confirmed" });
    expect(estimate.items.find(item => item.key === "transport")?.label).toBe("가는 길·돌아오는 길 교통비");
  });

  it("uses High1 stop-specific one-way fares when outbound and return destinations differ", () => {
    const high1 = resorts.find((resort) => resort.id === "high1")!;
    const plan: TripSkiPlan = {
      version: 2,
      days: [createEmptySkiDay("2026-01-16", "4h")],
      lodgingNights: [],
      transportLegs: [
        { direction: "outbound", date: "2026-01-16", transportType: "shuttle", shuttleRouteId: "daewon-honam", shuttleStopId: "daewon-honam-4" },
        { direction: "return", date: "2026-01-17", transportType: "shuttle", shuttleRouteId: "daewon-honam", shuttleStopId: "daewon-honam-1" }
      ]
    };
    const estimate = estimateTripCost(high1, tripInput({ visitDate: "2026-01-16", endDate: "2026-01-17", peopleCount: 2, transportType: "shuttle" }), undefined, undefined, undefined, plan);

    expect(estimate.items.find(item => item.key === "transport")).toMatchObject({ representative: 240000, confidence: "confirmed" });
  });
});

describe("lift and equipment packages", () => {
  it("counts a selected package once and adds no separate lift ticket", () => {
    const jisan = resorts.find((resort) => resort.id === "jisan")!;
    const input = tripInput({ visitDate: "2027-01-13", peopleCount: 2 });
    const plan: TripSkiPlan = {
      version: SKI_PLAN_VERSION,
      days: [{ ...createEmptySkiDay("2027-01-13", "4h"), rentalShopId: "jisan-yg-leports", packageOptionId: "jisan-yg-leports-lift-package-4h-weekday-25-26" }],
      lodgingNights: [],
      transportLegs: []
    };
    const estimate = estimateTripCost(jisan, input, undefined, undefined, undefined, plan);
    // 25/26 묶음상품은 26/27 방문일에 가격을 매길 수 없어 리프트권은 공식
    // 가격으로, 렌탈은 합계에서 빠진다.
    expect(estimate.items.find((item) => item.key === "lift_ticket")).toMatchObject({ representative: 154000 });
    expect(estimate.items.find((item) => item.key === "rental")).toMatchObject({ confidence: "unavailable" });
    expect(estimate.items.find((item) => item.key === "rental")?.representative).toBeUndefined();
  });

  it("counts a confirmed 26/27 lift package once: lift 0, rental is package plus clothing", () => {
    const high1 = resorts.find((resort) => resort.id === "high1")!;
    const input = tripInput({ visitDate: "2026-12-23", peopleCount: 1 });
    const plan: TripSkiPlan = {
      version: SKI_PLAN_VERSION,
      days: [{ ...createEmptySkiDay("2026-12-23", "4h"), rentalShopId: "high1-ski-no1", packageOptionId: "high1-ski-no1-lift-package-4h-weekday-peak-26-27", clothingOptionId: "high1-ski-no1-clothing-4h-26-27" }],
      lodgingNights: [],
      transportLegs: []
    };
    const estimate = estimateTripCost(high1, input, undefined, undefined, undefined, plan);
    // 묶음 63,000원 + 의류 22,000원 = 85,000원. 공식 4시간권 73,000원을
    // 따로 더하면 이중 계산이 된다.
    expect(estimate.items.find((item) => item.key === "lift_ticket")).toMatchObject({ representative: 0 });
    expect(estimate.items.find((item) => item.key === "rental")).toMatchObject({ representative: 85_000, confidence: "confirmed" });
  });

  it("sums the slot selections of one shop: equipment, clothing, helmet, goggles, protective gear", () => {
    const yongpyong = resorts.find((resort) => resort.id === "yongpyong")!;
    const input = tripInput({ visitDate: "2026-12-19", peopleCount: 2 });
    const plan: TripSkiPlan = {
      version: SKI_PLAN_VERSION,
      days: [{ ...createEmptySkiDay("2026-12-19", "4h"),
        rentalShopId: "yongpyong-ski-zone",
        equipmentOptionId: "yongpyong-ski-zone-ski-tong-boots-4h-26-27",
        clothingOptionId: "yongpyong-ski-zone-clothing-standard-4h-26-27",
        accessoryOptionIds: [
          "yongpyong-ski-zone-helmet-all-26-27",
          "yongpyong-ski-zone-goggles-all-26-27",
          "yongpyong-ski-zone-protective-all-26-27"
        ] }],
      lodgingNights: [],
      transportLegs: []
    };
    const estimate = estimateTripCost(yongpyong, input, undefined, undefined, undefined, plan);
    // 1인 장비 15,000 + 의류 20,000 + 헬멧 5,000 + 고글 5,000 + 보호대 5,000 = 50,000원, 2인 100,000원.
    // 스키존 규칙은 전화 확인(phone_confirmed)이다.
    expect(estimate.items.find((item) => item.key === "rental")).toMatchObject({ representative: 100_000, confidence: "phone_confirmed" });
    expect(estimate.items.find((item) => item.key === "lift_ticket")).toMatchObject({ representative: 158_000 });
  });

  it("doubles the official-default total for a two-day Yongpyong trip", () => {
    const yongpyong = resorts.find((resort) => resort.id === "yongpyong")!;
    const input = tripInput({ visitDate: "2026-12-19", peopleCount: 2 });
    const plan = createLegacySkiPlan({
      visitDate: new Date("2026-12-19T00:00:00Z"),
      endDate: new Date("2026-12-20T00:00:00Z"),
      liftTicketTimeSlot: "4h",
      transportType: "car",
      createDaysForRange: true
    });
    const estimate = estimateTripCost(yongpyong, input, undefined, undefined, undefined, plan);
    // 1일 기본 총액 290,000원(공식 리프트 158,000 + 공식 렌탈 132,000 + 자차 0)의 2배.
    expect(estimate.items.find((item) => item.key === "lift_ticket")).toMatchObject({ representative: 316_000, confidence: "confirmed" });
    expect(estimate.items.find((item) => item.key === "rental")).toMatchObject({ representative: 264_000, confidence: "confirmed" });
    expect(estimate.items.find((item) => item.key === "transport")).toMatchObject({ representative: 0, confidence: "confirmed" });
    expect(estimate.representative).toBe(580_000);
    expect(getCostWarning(estimate.items ?? []).kind).toBeNull();
  });

  it("prices inherited Ski Zone slots on both days of a two-day trip", () => {
    const yongpyong = resorts.find((resort) => resort.id === "yongpyong")!;
    const input = tripInput({ visitDate: "2026-12-19", peopleCount: 2 });
    const day = (date: string) => ({ ...createEmptySkiDay(date, "4h"),
      rentalShopId: "yongpyong-ski-zone",
      equipmentOptionId: "yongpyong-ski-zone-ski-tong-boots-4h-26-27",
      clothingOptionId: "yongpyong-ski-zone-clothing-standard-4h-26-27",
      liftTicketOptionId: "yongpyong-ski-zone-lift-4h-weekend-highlighted-33-26-27",
      accessoryOptionIds: [
        "yongpyong-ski-zone-helmet-all-26-27",
        "yongpyong-ski-zone-goggles-all-26-27",
        "yongpyong-ski-zone-protective-all-26-27"
      ] });
    const plan: TripSkiPlan = { version: SKI_PLAN_VERSION, days: [day("2026-12-19"), day("2026-12-20")], lodgingNights: [], transportLegs: [] };
    const estimate = estimateTripCost(yongpyong, input, undefined, undefined, undefined, plan);
    // 1일 206,000원(샵 할인 리프트 53,000×2 + 풀슬롯 50,000×2)의 2배.
    expect(estimate.items.find((item) => item.key === "lift_ticket")).toMatchObject({ representative: 212_000, confidence: "phone_confirmed" });
    expect(estimate.items.find((item) => item.key === "rental")).toMatchObject({ representative: 200_000, confidence: "phone_confirmed" });
    expect(estimate.representative).toBe(412_000);
    expect(getCostWarning(estimate.items ?? []).kind).toBeNull();
  });

  it("keeps only the fitting lines priced when an inherited rule does not fit the second day", () => {
    const yongpyong = resorts.find((resort) => resort.id === "yongpyong")!;
    const input = tripInput({ visitDate: "2026-12-19", peopleCount: 2 });
    const day1 = { ...createEmptySkiDay("2026-12-19", "4h"),
      rentalShopId: "yongpyong-ski-zone",
      equipmentOptionId: "yongpyong-ski-zone-ski-tong-boots-4h-26-27",
      clothingOptionId: "yongpyong-ski-zone-clothing-standard-4h-26-27",
      liftTicketOptionId: "yongpyong-ski-zone-lift-4h-weekend-highlighted-33-26-27",
      accessoryOptionIds: [
        "yongpyong-ski-zone-helmet-all-26-27",
        "yongpyong-ski-zone-goggles-all-26-27",
        "yongpyong-ski-zone-protective-all-26-27"
      ] };
    // 둘째날은 6시간권으로 바꿨다. 물려받은 4시간 장비·의류 규칙은 안 맞고,
    // 시간 구분 없는 추가 슬롯(헬멧·고글·보호대)만 맞는다.
    const day2 = { ...day1, date: "2026-12-20", timeSlot: "6h" as const, liftTicketOptionId: "yongpyong-ski-zone-lift-4h-weekend-highlighted-33-26-27" };
    const plan: TripSkiPlan = { version: SKI_PLAN_VERSION, days: [day1, day2], lodgingNights: [], transportLegs: [] };
    const estimate = estimateTripCost(yongpyong, input, undefined, undefined, undefined, plan);
    // 렌탈: 1일 풀슬롯 100,000원 + 2일 추가 슬롯만 30,000원 = 130,000원.
    // 4시간 장비·의류(2인 70,000원)는 합계에 안 들어간다.
    expect(estimate.items.find((item) => item.key === "rental")).toMatchObject({ representative: 130_000, confidence: "unavailable" });
    // 안 맞는 선택은 합계에서 빠진 라인으로 남아 총액 경고를 띄운다.
    expect(getCostWarning(estimate.items ?? []).kind).toBe("unavailable");
    expect(costWarningLabel("unavailable")).toBe("일부 금액 미포함");
  });

  it("adds a ski day with inherited slots when the trip is extended to a third day", () => {
    const yongpyong = resorts.find((resort) => resort.id === "yongpyong")!;
    const input = tripInput({ visitDate: "2026-12-19", peopleCount: 2 });
    const plan2 = createLegacySkiPlan({
      visitDate: new Date("2026-12-19T00:00:00Z"),
      endDate: new Date("2026-12-20T00:00:00Z"),
      liftTicketTimeSlot: "4h",
      transportType: "car",
      createDaysForRange: true
    });
    const dates = enumerateTripDates("2026-12-19", "2026-12-21");
    const plan3 = rebuildSkiSchedule(plan2, skiDaysForExtendedEndDate(plan2, "2026-12-20", dates, "4h"), "2026-12-19", "2026-12-21");
    expect(plan3.days.map((day) => day.date)).toEqual(["2026-12-19", "2026-12-20", "2026-12-21"]);
    const estimate = estimateTripCost(yongpyong, input, undefined, undefined, undefined, plan3);
    // 1일 기본 총액 290,000원(공식 리프트 158,000 + 공식 렌탈 132,000 + 자차 0)의 3배.
    expect(estimate.items.find((item) => item.key === "lift_ticket")).toMatchObject({ representative: 474_000, confidence: "confirmed" });
    expect(estimate.items.find((item) => item.key === "rental")).toMatchObject({ representative: 396_000, confidence: "confirmed" });
    expect(estimate.representative).toBe(870_000);
    expect(getCostWarning(estimate.items ?? []).kind).toBeNull();
  });

  it("falls back to the official lift on the extended Monday when the inherited lift rule is weekend-only", () => {
    const yongpyong = resorts.find((resort) => resort.id === "yongpyong")!;
    const input = tripInput({ visitDate: "2026-12-19", peopleCount: 2 });
    const day = (date: string) => ({ ...createEmptySkiDay(date, "4h"),
      rentalShopId: "yongpyong-ski-zone",
      equipmentOptionId: "yongpyong-ski-zone-ski-tong-boots-4h-26-27",
      clothingOptionId: "yongpyong-ski-zone-clothing-standard-4h-26-27",
      liftTicketOptionId: "yongpyong-ski-zone-lift-4h-weekend-highlighted-33-26-27",
      accessoryOptionIds: [
        "yongpyong-ski-zone-helmet-all-26-27",
        "yongpyong-ski-zone-goggles-all-26-27",
        "yongpyong-ski-zone-protective-all-26-27"
      ] });
    const plan2: TripSkiPlan = { version: SKI_PLAN_VERSION, days: [day("2026-12-19"), day("2026-12-20")], lodgingNights: [], transportLegs: [] };
    const dates = enumerateTripDates("2026-12-19", "2026-12-21");
    const plan3 = rebuildSkiSchedule(plan2, skiDaysForExtendedEndDate(plan2, "2026-12-20", dates, "4h"), "2026-12-19", "2026-12-21");
    expect(plan3.days[2]).toMatchObject({ date: "2026-12-21", timeSlot: "4h", rentalShopId: "yongpyong-ski-zone", liftTicketOptionId: "yongpyong-ski-zone-lift-4h-weekend-highlighted-33-26-27" });
    const estimate = estimateTripCost(yongpyong, input, undefined, undefined, undefined, plan3);
    // 토·일 할인 리프트권 53,000×2인×2일 = 212,000원 + 월요일 공식 리프트권 158,000원.
    // 렌탈은 4시간 풀슬롯이 월요일에도 맞아 50,000×2인×3일 = 300,000원.
    expect(estimate.items.find((item) => item.key === "lift_ticket")).toMatchObject({ representative: 370_000, confidence: "phone_confirmed" });
    expect(estimate.items.find((item) => item.key === "rental")).toMatchObject({ representative: 300_000, confidence: "phone_confirmed" });
    expect(estimate.representative).toBe(670_000);
    expect(getCostWarning(estimate.items ?? []).kind).toBeNull();
  });

  it("keeps only the fitting lines priced when the extended day changes to a 6-hour ticket", () => {
    const yongpyong = resorts.find((resort) => resort.id === "yongpyong")!;
    const input = tripInput({ visitDate: "2026-12-19", peopleCount: 2 });
    const day = (date: string) => ({ ...createEmptySkiDay(date, "4h"),
      rentalShopId: "yongpyong-ski-zone",
      equipmentOptionId: "yongpyong-ski-zone-ski-tong-boots-4h-26-27",
      clothingOptionId: "yongpyong-ski-zone-clothing-standard-4h-26-27",
      liftTicketOptionId: "yongpyong-ski-zone-lift-4h-weekend-highlighted-33-26-27",
      accessoryOptionIds: [
        "yongpyong-ski-zone-helmet-all-26-27",
        "yongpyong-ski-zone-goggles-all-26-27",
        "yongpyong-ski-zone-protective-all-26-27"
      ] });
    const plan2: TripSkiPlan = { version: SKI_PLAN_VERSION, days: [day("2026-12-19"), day("2026-12-20")], lodgingNights: [], transportLegs: [] };
    const dates = enumerateTripDates("2026-12-19", "2026-12-21");
    const plan3 = rebuildSkiSchedule(plan2, skiDaysForExtendedEndDate(plan2, "2026-12-20", dates, "4h"), "2026-12-19", "2026-12-21");
    // 연장된 셋째날을 6시간권으로 바꿨다. 물려받은 4시간 장비·의류 규칙은 안 맞고,
    // 시간 구분 없는 추가 슬롯(헬멧·고글·보호대)만 맞는다.
    const plan3six: TripSkiPlan = { ...plan3, days: [plan3.days[0], plan3.days[1], { ...plan3.days[2], timeSlot: "6h" as const }] };
    const estimate = estimateTripCost(yongpyong, input, undefined, undefined, undefined, plan3six);
    // 렌탈: 1·2일 풀슬롯 200,000원 + 3일 추가 슬롯만 30,000원 = 230,000원.
    // 4시간 장비·의류(2인 70,000원)는 합계에 안 들어간다.
    expect(estimate.items.find((item) => item.key === "rental")).toMatchObject({ representative: 230_000, confidence: "unavailable" });
    expect(getCostWarning(estimate.items ?? []).kind).toBe("unavailable");
    expect(costWarningLabel("unavailable")).toBe("일부 금액 미포함");
  });
});

describe("Jisan weekend lift prices", () => {
  it("uses the weekend price on weekends and the weekday price otherwise", () => {
    expect(resolveLiftPrice("jisan", "4h", "2027-01-16")).toMatchObject({ season: "2026-2027", adultPrice: 94000, confidence: "confirmed" });
    expect(resolveLiftPrice("jisan", "4h", "2027-01-16")).not.toHaveProperty("referenceSeason");
    expect(resolveLiftPrice("jisan", "2h", "2027-01-17")).toMatchObject({ adultPrice: 84000 });
    expect(resolveLiftPrice("jisan", "6h", "2027-01-16")).toMatchObject({ adultPrice: 99000 });
    expect(resolveLiftPrice("jisan", "4h", "2027-01-13")).toMatchObject({ adultPrice: 77000 });
    expect(resolveLiftPrice("jisan", "4h", "2027-01-15")).toMatchObject({ adultPrice: 77000 });
    // 야간권·종일권은 26/27 가격을 확인하지 못해 26/27 규칙에 넣지 않았다. 공식 요금 페이지가 열리면 재확인한다.
    expect(resolveLiftPrice("jisan", "night", "2027-01-16")).toBeUndefined();
    expect(resolveLiftPrice("jisan", "full_day", "2027-01-16")).toBeUndefined();
  });
});
