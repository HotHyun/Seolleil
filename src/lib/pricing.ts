import { formatCurrency } from "@/lib/utils";
import { departureLocations, getRentalShopsForResort } from "@/data/resorts";
import { priceRules, rentalPriceRules } from "@/data/prices";
import { getAllSkiShuttleRoutes, getSkiShuttleRoutes } from "@/data/ski-shuttles";
import type {
  CostEstimate,
  CostItem,
  DayType,
  PriceConfidence,
  PriceRule,
  RentalPriceRule,
  SkiShuttleRoute,
  SkiResort,
  TimeSlot,
  TripInput
} from "@/lib/types";
import { optionAppliesToDay, rentalOptionIds, type TripSkiPlan } from "@/lib/trip-ski-plan";
import { normalizeTransportType } from "@/lib/transport";
import { CURRENT_SEASON, CURRENT_SHUTTLE_SEASON, MISSING_CLOTHING_KEY, PREVIOUS_SHUTTLE_SEASON, timeSlotLabels } from "@/lib/constants";
import { isConfirmedUpcomingRule, isPricableForDate, isUpcomingSeasonDate, ruleForDate } from "@/lib/season-fallback";

function appendToIndex<T>(index: Map<string, T[]>, key: string, value: T) {
  const values = index.get(key);
  if (values) values.push(value);
  else index.set(key, [value]);
}

const liftRulesByResort = new Map<string, PriceRule[]>();
for (const rule of priceRules) {
  if (rule.itemType === "lift_ticket") appendToIndex(liftRulesByResort, rule.resortId, rule);
}

const rentalRulesByResort = new Map<string, RentalPriceRule[]>();
const rentalRulesByShop = new Map<string, RentalPriceRule[]>();
for (const rule of rentalPriceRules) {
  appendToIndex(rentalRulesByResort, rule.resortId, rule);
  if (rule.rentalShopId) appendToIndex(rentalRulesByShop, rule.rentalShopId, rule);
}

function combineConfidence(items: CostItem[]): PriceConfidence {
  if (items.some((item) => item.confidence === "unavailable")) return "unavailable";
  if (items.some((item) => item.confidence === "estimated")) return "estimated";
  if (items.some((item) => item.confidence === "phone_confirmed")) return "phone_confirmed";
  return "confirmed";
}

function getVisitDayType(visitDate: string): DayType {
  const date = new Date(`${visitDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "all";
  const day = date.getDay();
  if (day === 5) return "friday";
  if (day === 0 || day === 6) return "weekend";
  return "weekday";
}

function dayTypeScore(ruleDayType: DayType, visitDayType: DayType) {
  if (ruleDayType === visitDayType) return 4;
  if (visitDayType === "friday" && ruleDayType === "weekday") return 3;
  if (ruleDayType === "all") return 1;
  return 0;
}

// 26/27 방문일에 25/26 참고가는 쓰지 않는다. 26/27 공식 가격이 없으면
// undefined를 돌려줘 합계에서 뺀다. 25/26 방문일에는 그 시즌
// 규칙이 직접 가격이다.
export function resolveLiftPrice(resortId: string, timeSlot: TimeSlot, visitDate: string) {
  return pickLiftRule(resortId, timeSlot, visitDate, visitDate);
}

const liftSlotOrder: TimeSlot[] = ["2h", "3h", "4h", "5h", "6h", "7h", "night", "full_day"];

/**
 * 방문일에 이 스키장이 판매하는 리프트 시간권. 요금표에 가격이 있는 시간권만 판매하는 것으로 본다.
 * 새 시즌 공식 요금표가 게시되면 그 표에 없는 시간권은 판매하지 않는 것이다(직전 시즌 값을 이어 쓰지 않는다).
 * 날짜에 맞는 요금 자료가 하나도 없으면 판단할 수 없으므로 빈 배열을 돌려준다.
 */
export function getSellableLiftSlots(resortId: string, visitDate: string): TimeSlot[] {
  return liftSlotOrder.filter(slot => {
    const rule = resolveLiftPrice(resortId, slot, visitDate);
    return rule !== undefined && rule.confidence !== "unavailable";
  });
}

/** 요금표로 판매 시간권을 알 수 있는데 선택한 시간권이 그 안에 없으면 true. */
export function isLiftSlotNotSold(resortId: string, slot: TimeSlot, visitDate: string) {
  const sellable = getSellableLiftSlots(resortId, visitDate);
  return sellable.length > 0 && !sellable.includes(slot);
}

function pickLiftRule(resortId: string, timeSlot: TimeSlot, matchDate: string, visitDate: string) {
  const visitDayType = getVisitDayType(visitDate);
  let bestRule: PriceRule | undefined;
  let bestScore = 0;

  for (const rule of liftRulesByResort.get(resortId) ?? []) {
    if (
      rule.validFrom > matchDate ||
      rule.validTo < matchDate ||
      (rule.timeSlot !== timeSlot && rule.timeSlot !== "all")
    ) continue;

    const score = dayTypeScore(rule.dayType, visitDayType);
    if (score > bestScore) {
      bestRule = rule;
      bestScore = score;
    }
  }

  return bestRule;
}

// 렌탈이 필요한지: 장비·의류 각각. 장비 보유자도 렌탈을 우선순위에 두면 장비가 필요하다.
function rentalNeedFor(input: TripInput) {
  return {
    equipment: !input.ownsEquipment || input.priorities.includes("rental"),
    clothing: !input.ownsClothing
  };
}

// 공식(리조트 직영) 렌탈 규칙: `${resortId}-official-rental` 샵의 resort_official 규칙.
function isOfficialRentalRule(rule: RentalPriceRule, resortId: string) {
  return rule.rentalShopId === `${resortId}-official-rental` && rule.providerType === "resort_official";
}

// 공식 26/27 확정 렌탈 중 해당 날짜·이용 시간에 맞는 가장 싼 규칙. 시간권이
// 딱 맞는 규칙이 없으면(예: 휘닉스 야간권의 장비) 날짜가 맞는 공식 규칙 중
// 가장 싼 것을 쓴다. 공식 가격이 없으면 undefined.
function pickOfficialRentalPart(
  resortId: string,
  itemType: RentalPriceRule["itemType"],
  input: TripInput,
  date: string,
  timeSlot: TimeSlot
): RentalPriceRule | undefined {
  const candidates = (rentalRulesByResort.get(resortId) ?? []).filter(
    (rule) =>
      rule.itemType === itemType &&
      isOfficialRentalRule(rule, resortId) &&
      isConfirmedUpcomingRule(rule) &&
      rule.validFrom <= date &&
      rule.validTo >= date &&
      (itemType !== "equipment" || input.rideType === "both" || rule.rideType === input.rideType || rule.rideType === "all")
  );
  const applicable = candidates.filter((rule) => optionAppliesToDay(rule, { date, timeSlot }));
  const pool = applicable.length ? applicable : candidates;
  return pool.reduce<RentalPriceRule | undefined>(
    (cheapest, rule) => (!cheapest || (rule.representativePrice ?? Infinity) < (cheapest.representativePrice ?? Infinity) ? rule : cheapest),
    undefined
  );
}

// 렌탈 미선택 시 기본값: 26/27 확정 공식 렌탈. 장비·의류가 둘 다 필요하면
// 패키지(별도 대여 합산 포함) 규칙을 먼저 보고, 없으면 장비+의류 공식 규칙을
// 합친다. 공식 의류 가격만 없으면 장비 규칙을 돌려주고 의류는 missingClothingItem으로 따로 알린다.
// 장비 가격이 없으면 undefined를 돌려줘 합계에서 뺀다.
function resolveOfficialRentalDefault(
  resortId: string,
  input: TripInput,
  date: string,
  timeSlot: TimeSlot
): RentalPriceRule | undefined {
  const need = rentalNeedFor(input);
  if (!need.equipment && !need.clothing) return undefined;
  if (need.equipment && need.clothing) {
    const packaged = pickOfficialRentalPart(resortId, "equipment_clothing_package", input, date, timeSlot);
    if (packaged) return packaged;
    const equipment = pickOfficialRentalPart(resortId, "equipment", input, date, timeSlot);
    const clothing = pickOfficialRentalPart(resortId, "clothing", input, date, timeSlot);
    if (!equipment || !clothing) return equipment;
    const equipmentPrice = equipment.representativePrice ?? 0;
    const clothingPrice = clothing.representativePrice ?? 0;
    return {
      ...equipment,
      id: `${resortId}-official-rental-combined-${timeSlot}-26-27`,
      itemType: "equipment_clothing_package",
      rideType: "all",
      label: "공식 장비·의류 렌탈",
      representativePrice: equipmentPrice + clothingPrice,
      priceMin: (equipment.priceMin ?? equipmentPrice) + (clothing.priceMin ?? clothingPrice),
      priceMax: (equipment.priceMax ?? equipmentPrice) + (clothing.priceMax ?? clothingPrice),
      memo: `공식 묶음상품이 따로 없어 공식 장비 ${equipmentPrice.toLocaleString()}원과 공식 의류 ${clothingPrice.toLocaleString()}원을 각각 대여할 때의 합계다.`
    };
  }
  return pickOfficialRentalPart(resortId, need.equipment ? "equipment" : "clothing", input, date, timeSlot);
}

// 장비·의류를 모두 빌려야 하는데 기본값이 공식 장비뿐이면, 빠진 의류를 금액 없는 항목으로 돌려준다.
function missingClothingItem(input: TripInput, fallback: RentalPriceRule): CostItem | undefined {
  const need = rentalNeedFor(input);
  if (!need.equipment || !need.clothing || fallback.itemType !== "equipment") return undefined;
  return { key: MISSING_CLOTHING_KEY, label: "의류 렌탈", confidence: "unavailable" };
}

function resolveRentalPrice(
  resortId: string,
  input: TripInput,
  selectedRentalOptionId?: string,
  strictDate = true
): RentalPriceRule | undefined {
  if (selectedRentalOptionId) {
    const selected = (rentalRulesByResort.get(resortId) ?? []).find(
      (rule) => rule.id === selectedRentalOptionId && rule.resortId === resortId && rule.itemType !== "lift_ticket" && rule.itemType !== "lift_equipment_package"
    );
    if (!selected) return undefined;
    // 26/27 방문일에 26/27 확정 규칙이 아닌 선택은 가격을 매길 수 없다.
    if (!isPricableForDate(selected, input.visitDate)) return undefined;
    if (!strictDate) return selected;
    return optionAppliesToDay(selected, { date: input.visitDate, timeSlot: input.liftTicketTimeSlot })
      ? ruleForDate(selected, input.visitDate)
      : undefined;
  }

  // 미선택: 가장 싼 샵 가격이 아니라 26/27 확정 공식 렌탈이 기본값이다.
  // 샵 가격은 사용자가 직접 샵을 골랐을 때만 쓴다.
  return resolveOfficialRentalDefault(resortId, input, input.visitDate, input.liftTicketTimeSlot);
}

export function liftTicketSavings(option: RentalPriceRule, visitDate: string) {
  if (option.itemType !== "lift_ticket" || !option.timeSlot || !option.representativePrice) return null;
  if (!optionAppliesToDay(option, { date: visitDate, timeSlot: option.timeSlot })) return null;
  const official = resolveLiftPrice(option.resortId, option.timeSlot, visitDate);
  const officialPrice = official?.adultPrice ?? official?.priceMin;
  if (!officialPrice || officialPrice <= option.representativePrice) return null;
  const savedPerPerson = officialPrice - option.representativePrice;
  return {
    officialPrice,
    shopPrice: option.representativePrice,
    savedPerPerson,
    discountRate: Math.round(savedPerPerson / officialPrice * 100)
  };
}

export function estimateTransportCost(resort: SkiResort, input: TripInput, shuttleRoute?: SkiShuttleRoute): CostItem {
  const transportType = normalizeTransportType(input.transportType);
  if (transportType === "public_transit" && shuttleRoute?.fare) {
    const fare = shuttleRoute.fare;
    const perPerson = fare.roundTripAdult ?? (fare.oneWayAdult !== undefined ? fare.oneWayAdult * 2 : fare.seasonPassAdult);
    if (perPerson !== undefined) {
      const total = perPerson * input.peopleCount;
      const isSeasonPass = fare.roundTripAdult === undefined && fare.seasonPassAdult !== undefined;
      return { key: "transport", label: isSeasonPass ? "셔틀 교통시즌권" : fare.type === "free" ? "무료 셔틀" : "셔틀 왕복 비용", representative: total, min: total, max: total, confidence: "confirmed", sourceName: shuttleRoute.operator, sourceUrl: shuttleRoute.sourceUrl, bookingUrl: shuttleRoute.bookingUrl, lastCheckedAt: shuttleRoute.lastCheckedAt, note: fare.note ?? `${shuttleRoute.name} · ${isSeasonPass ? "1인 시즌권" : fare.roundTripAdult !== undefined ? "1인 왕복" : "1인 편도 2회"} 기준` };
    }
  }

  if (transportType === "public_transit") {
    // 셔틀 노선을 고르지 않았거나, 고른 노선의 요금이 미표기면 대중교통
    // 비용은 추정하지 않는다. 교통 단계에서 셔틀 노선을 고르면 확정
    // 요금으로 정산한다. 금액이 없어 합계에서 빠지고 "일부 금액 미포함"으로 뜬다.
    return {
      key: "transport",
      label: "대중교통 교통비",
      confidence: "unavailable",
      note: shuttleRoute ? "선택한 셔틀 노선의 요금이 공개되지 않아 정산에 포함하지 않았어요. 요금을 확인하거나 실제 금액을 직접 입력해 주세요." : "셔틀 노선을 선택하면 확정 요금으로 정산해요. 교통 단계에서 노선을 골라 주세요."
    };
  }

  // 자차 이동 비용은 정산에 포함하지 않는다. 왕복 거리·연비·유가·통행료
  // 기준 추정치는 참고 금액(referenceAmount)으로만 싣고, 합산은 0원이다.
  const carReference = estimateOwnCarReference(resort, input);
  if (!carReference) {
    return {
      key: "transport",
      label: "교통비",
      confidence: "unavailable",
      note: "출발지 기준 거리 정보가 없습니다."
    };
  }

  return {
    key: "transport",
    label: "자차 교통비",
    representative: 0,
    min: 0,
    max: 0,
    confidence: "confirmed",
    referenceAmount: carReference.amount,
    note: "자차 이동 비용은 정산에 포함하지 않아요. 기름값·통행료·주차비는 추가 비용으로 직접 입력할 수 있어요."
  };
}

// 자차 왕복 이동 비용의 참고 추정치. 정산 합산에는 쓰지 않고 교통 탭과
// 정산 화면에서 "자차 예상 비용" 참고 정보로만 보여준다.
export function estimateOwnCarReference(resort: SkiResort, input: TripInput): { amount: number; distanceKm: number; note: string } | null {
  return estimateOwnCarReferenceForDeparture(resort, input.departureLocation);
}

export function estimateOwnCarReferenceForDeparture(resort: SkiResort, departureLocation: string): { amount: number; distanceKm: number; note: string } | null {
  const departure = departureLocations.find((location) => location.id === departureLocation);
  const distance = departure?.distances[resort.id];
  if (!distance) return null;

  const fuelEfficiency = 11;
  const fuelPrice = 1700;
  const toll = distance.km > 120 ? 18000 : distance.km > 80 ? 12000 : 7000;
  const amount = Math.round(((distance.km * 2) / fuelEfficiency) * fuelPrice + toll);
  return {
    amount,
    distanceKm: distance.km,
    note: `왕복 ${distance.km * 2}km, 평균 연비 ${fuelEfficiency}km/L, 유가 ${fuelPrice.toLocaleString("ko-KR")}원/L, 통행료 추정 기준`
  };
}

// 저장된 트립의 셔틀 노선은 현 시즌(26/27) 것을 먼저 찾고, 없으면 지난 시즌
// (25/26) 노선까지 뒤져 본다. 시즌이 바뀌어도 예전 트립의 교통비 계산이
// generic 추정치로 떨어지지 않게 한다. 레거시 경로(트립 재계산)에서도 쓴다.
export function findShuttleRoute(resortId: string, routeId: string | null | undefined): SkiShuttleRoute | undefined {
  if (!routeId) return undefined;
  const routes = getAllSkiShuttleRoutes(resortId);
  return routes.find(route => route.id === routeId && route.season === CURRENT_SHUTTLE_SEASON)
    ?? routes.find(route => route.id === routeId);
}

export function estimateTransportPlanCost(resort: SkiResort, input: TripInput, plan: TripSkiPlan): CostItem {
  const [outbound, returning] = plan.transportLegs;
  if (!outbound || !returning) return estimateTransportCost(resort, input);
  const outboundType = normalizeTransportType(outbound.transportType);
  const returningType = normalizeTransportType(returning.transportType);
  if (outboundType === "public_transit" && returningType === "public_transit") {
    const outboundRoute = findShuttleRoute(resort.id, outbound.shuttleRouteId);
    const returnRoute = findShuttleRoute(resort.id, returning.shuttleRouteId);
    const seasonPassAdult = outboundRoute?.fare?.seasonPassAdult;
    if (outboundRoute && returnRoute && seasonPassAdult !== undefined && returnRoute.fare?.seasonPassAdult === seasonPassAdult && returnRoute.operator === outboundRoute.operator && returnRoute.sourceUrl === outboundRoute.sourceUrl) {
      const total = seasonPassAdult * input.peopleCount;
      return { key: "transport", label: "셔틀 교통시즌권", representative: total, min: total, max: total, confidence: "confirmed", sourceName: outboundRoute.operator, sourceUrl: outboundRoute.sourceUrl, bookingUrl: outboundRoute.bookingUrl, lastCheckedAt: outboundRoute.lastCheckedAt, note: `${outboundRoute.operator} 동일 교통시즌권으로 선택한 가는 편·오는 편 이용` };
    }
    const roundTripAdult = outboundRoute?.fare?.roundTripAdult;
    const hasLegOrStopFare = Boolean(
      outboundRoute?.stops.some(stop => stop.oneWayFareAdult !== undefined || stop.roundTripFareAdult !== undefined) ||
      returnRoute?.stops.some(stop => stop.oneWayFareAdult !== undefined || stop.roundTripFareAdult !== undefined)
    );
    if (outboundRoute && returnRoute && !hasLegOrStopFare && roundTripAdult !== undefined && returnRoute.fare?.roundTripAdult === roundTripAdult && returnRoute.operator === outboundRoute.operator && returnRoute.sourceUrl === outboundRoute.sourceUrl) {
      const total = roundTripAdult * input.peopleCount;
      return { key: "transport", label: roundTripAdult === 0 ? "무료 셔틀" : "셔틀 왕복 비용", representative: total, min: total, max: total, confidence: "confirmed", sourceName: outboundRoute.operator, sourceUrl: outboundRoute.sourceUrl, bookingUrl: outboundRoute.bookingUrl, lastCheckedAt: outboundRoute.lastCheckedAt, note: `${outboundRoute.operator} 동일 왕복 상품으로 선택한 가는 편·오는 편 이용` };
    }
  }
  if (outboundType === returningType) {
    const route = outboundType === "public_transit" && outbound.shuttleRouteId === returning.shuttleRouteId
      ? findShuttleRoute(resort.id, outbound.shuttleRouteId)
      : undefined;
    const sharedStop = route && outbound.shuttleStopId && outbound.shuttleStopId === returning.shuttleStopId
      ? route.stops.find(stop => stop.id === outbound.shuttleStopId)
      : undefined;
    if (route && sharedStop?.roundTripFareAdult !== undefined) {
      const total = sharedStop.roundTripFareAdult * input.peopleCount;
      return { key: "transport", label: "셔틀 왕복 비용", representative: total, min: total, max: total, confidence: "confirmed", sourceName: route.operator, sourceUrl: route.sourceUrl, bookingUrl: route.bookingUrl, lastCheckedAt: route.lastCheckedAt, note: `${sharedStop.name} 왕복 기준` };
    }
    if (outboundType !== "public_transit" || route || (!outbound.shuttleRouteId && !returning.shuttleRouteId)) {
      const hasDifferentPricedStops = Boolean(route && (outbound.shuttleStopId !== returning.shuttleStopId || sharedStop?.oneWayFareAdult !== undefined));
      if (!hasDifferentPricedStops) return estimateTransportCost(resort, { ...input, transportType: outboundType }, route);
    }
  }

  const items = plan.transportLegs.map(leg => estimateTransportLegCost(resort, input, leg));
  const aggregate = aggregatePlanItems("transport", "가는 길·돌아오는 길 교통비", items);
  return { ...aggregate, note: "가는 길과 돌아오는 길에 저장한 이동수단·셔틀 요금을 구간별로 합산했습니다." };
}

function estimateTransportLegCost(resort: SkiResort, input: TripInput, leg: TripSkiPlan["transportLegs"][number]): CostItem {
  const transportType = normalizeTransportType(leg.transportType);
  if (transportType === "public_transit" && leg.shuttleRouteId) {
    const route = findShuttleRoute(resort.id, leg.shuttleRouteId);
    const fare = route?.fare;
    if (route && fare) {
      const stop = route.stops.find(item => item.id === leg.shuttleStopId);
      const oneWay = stop?.oneWayFareAdult ?? fare.oneWayAdult ?? (fare.roundTripAdult !== undefined ? Math.round(fare.roundTripAdult / 2) : fare.type === "free" ? 0 : undefined);
      if (oneWay !== undefined) {
        const total = oneWay * input.peopleCount;
        return { key: `transport:${leg.direction}`, label: `${leg.date} · ${route.name}`, representative: total, min: total, max: total, confidence: stop?.oneWayFareAdult !== undefined || fare.oneWayAdult !== undefined || fare.type === "free" ? "confirmed" : "estimated", sourceName: route.operator, sourceUrl: route.sourceUrl, bookingUrl: route.bookingUrl };
      }
      // 노선은 있지만 요금이 미표기면 합산하지 않고 미확인으로 표시한다.
      return { key: `transport:${leg.direction}`, label: `${leg.date} · ${route.name}`, confidence: "unavailable", sourceName: route.operator, sourceUrl: route.sourceUrl, bookingUrl: route.bookingUrl, note: "요금 미표기 — 확정 요금을 확인한 뒤 정산에 반영해 주세요." };
    }
    if (route) {
      // fare 자체가 없는 노선도 요금 미표기로 취급한다.
      return { key: `transport:${leg.direction}`, label: `${leg.date} · ${route.name}`, confidence: "unavailable", sourceName: route.operator, sourceUrl: route.sourceUrl, bookingUrl: route.bookingUrl, note: "요금 미표기 — 확정 요금을 확인한 뒤 정산에 반영해 주세요." };
    }
  }
  const roundTrip = estimateTransportCost(resort, { ...input, transportType });
  const half = (value?: number) => value === undefined ? undefined : Math.round(value / 2);
  const legLabel = `${leg.date} · ${leg.direction === "outbound" ? "가는 길" : "돌아오는 길"}`;
  if (transportType === "car") {
    // 자차 구간은 0원 확정이다. 왕복 참고 추정치는 구간별로 절반씩 싣는다.
    return { key: `transport:${leg.direction}`, label: legLabel, representative: 0, min: 0, max: 0, confidence: "confirmed", referenceAmount: half(roundTrip.referenceAmount), note: "자차 이동 비용은 정산에 포함하지 않아요." };
  }
  if (roundTrip.confidence === "unavailable") {
    // 대중교통 노선 미선택 등: 추정치로 대체하지 않고 미확인으로 표시한다.
    return { ...roundTrip, key: `transport:${leg.direction}`, label: legLabel };
  }
  return { ...roundTrip, key: `transport:${leg.direction}`, label: legLabel, representative: half(roundTrip.representative), min: half(roundTrip.min), max: half(roundTrip.max), confidence: "estimated" };
}

export function estimateTripCost(
  resort: SkiResort,
  input: TripInput,
  selectedRentalOptionId?: string,
  shuttleRoute?: SkiShuttleRoute,
  selectedLiftTicketOptionId?: string,
  skiPlan?: TripSkiPlan
): CostEstimate {
  const people = Math.max(1, input.peopleCount);
  const items: CostItem[] = [];
  if (skiPlan?.days.length) {
    items.push(...estimateSkiPlanItems(resort, input, skiPlan, people));
  } else {
  const resortRentalRules = rentalRulesByResort.get(resort.id) ?? [];
  const discountedLift = selectedLiftTicketOptionId
    ? resortRentalRules.find(rule =>
        rule.id === selectedLiftTicketOptionId &&
        rule.resortId === resort.id &&
        rule.itemType === "lift_ticket" &&
        optionAppliesToDay(rule, { date: input.visitDate, timeSlot: input.liftTicketTimeSlot })
      )
    : undefined;
  // 26/27 방문일에 26/27 확정 규칙이 아닌 할인 리프트권은 쓸 수 없어 공식 리프트권으로 계산한다.
  const usableDiscountedLift = discountedLift && isPricableForDate(discountedLift, input.visitDate) ? discountedLift : undefined;
  const lift = usableDiscountedLift ? ruleForDate(usableDiscountedLift, input.visitDate) : resolveLiftPrice(resort.id, input.liftTicketTimeSlot, input.visitDate);

  if (lift) {
    const adult = usableDiscountedLift
      ? usableDiscountedLift.representativePrice ?? usableDiscountedLift.priceMin
      : "adultPrice" in lift ? lift.adultPrice ?? lift.priceMin : lift.priceMin;
    items.push({
      key: "lift_ticket",
      label: usableDiscountedLift ? `${lift.sourceName ?? "렌탈샵"} · ${lift.label}` : `${lift.label}`,
      representative: adult ? adult * people : undefined,
      min: lift.priceMin ? lift.priceMin * people : undefined,
      max: lift.priceMax ? lift.priceMax * people : undefined,
      confidence: lift.confidence,
      sourceType: lift.sourceType,
      sourceName: lift.sourceName,
      sourceUrl: lift.sourceUrl,
      bookingUrl: lift.bookingUrl,
      lastCheckedAt: lift.lastCheckedAt,
      verifiedByHuman: lift.verifiedByHuman,
      referenceSeason: lift.referenceSeason,
      note: lift.memo
    });
  } else {
    items.push({ key: "lift_ticket", label: isLiftSlotNotSold(resort.id, input.liftTicketTimeSlot, input.visitDate) ? `리프트권 · ${timeSlotLabels[input.liftTicketTimeSlot]} 미판매` : "리프트권", confidence: "unavailable" });
  }

  const rental = resolveRentalPrice(resort.id, input, selectedRentalOptionId);
  if (rental) {
    items.push({
      key: "rental",
      label: rental.label,
      representative: rental.representativePrice
        ? rental.representativePrice * people
        : undefined,
      min: rental.priceMin ? rental.priceMin * people : undefined,
      max: rental.priceMax ? rental.priceMax * people : undefined,
      confidence: rental.confidence,
      sourceType: rental.sourceType,
      sourceName: rental.sourceName,
      sourceUrl: rental.sourceUrl,
      bookingUrl: rental.bookingUrl,
      lastCheckedAt: rental.lastCheckedAt,
      verifiedByHuman: rental.verifiedByHuman,
      referenceSeason: rental.referenceSeason,
      note: rental.memo
    });
    const missingClothing = selectedRentalOptionId ? undefined : missingClothingItem(input, rental);
    if (missingClothing) items.push(missingClothing);
  } else {
    // 렌탈이 필요한데 공식 가격도, 고른 상품의 확정 가격도 없다. 금액 없이
    // 합계에서 빼고, 총액 옆 "일부 금액 미포함" 한 줄로만 알린다.
    const need = rentalNeedFor(input);
    if (need.equipment || need.clothing) {
      items.push({
        key: "rental",
        label: selectedRentalOptionId ? "선택한 렌탈" : "렌탈",
        confidence: "unavailable"
      });
    }
  }
  }

  if (skiPlan?.lodgingNights.length) {
    const entered = skiPlan.lodgingNights.filter(night => night.cost !== null);
    if (entered.length) {
      const total = entered.reduce((sum, night) => sum + night.cost!, 0);
      const complete = entered.length === skiPlan.lodgingNights.length;
      items.push({
        key: "lodging",
        label: `${skiPlan.lodgingNights.length}박 숙박비`,
        representative: total,
        min: total,
        max: total,
        confidence: complete ? "confirmed" : "unavailable",
        note: complete ? "숙박 밤별 입력 금액을 합산했습니다." : `${entered.length}/${skiPlan.lodgingNights.length}박 금액만 입력되었습니다.`
      });
    }
  } else if (input.lodgingCostInput && input.lodgingCostInput > 0) {
    items.push({
      key: "lodging",
      label: "숙박비 직접 입력",
      representative: input.lodgingCostInput,
      min: input.lodgingCostInput,
      max: input.lodgingCostInput,
      confidence: "confirmed"
    });
  }

  items.push(markShuttleReference(
    skiPlan?.transportLegs.length ? estimateTransportPlanCost(resort, input, skiPlan) : estimateTransportCost(resort, input, shuttleRoute),
    resort.id,
    input,
    shuttleRoute,
    skiPlan
  ));

  const min = items.reduce((sum, item) => sum + (item.min ?? item.representative ?? 0), 0);
  const max = items.reduce((sum, item) => sum + (item.max ?? item.representative ?? 0), 0);
  const representative = items.reduce((sum, item) => sum + (item.representative ?? item.min ?? 0), 0);

  return {
    min,
    max,
    representative,
    confidence: combineConfidence(items),
    items
  };
}

// 26/27 방문일에 25/26 셔틀 노선·요금을 쓰면 확정 요금이 아니라 참고가로 표시한다.
function markShuttleReference(item: CostItem, resortId: string, input: TripInput, shuttleRoute: SkiShuttleRoute | undefined, skiPlan: TripSkiPlan | undefined): CostItem {
  if (item.confidence !== "confirmed") return item;
  const usedRoutes = skiPlan?.transportLegs.length
    ? skiPlan.transportLegs.map(leg => ({ date: leg.date, route: leg.shuttleRouteId ? findShuttleRoute(resortId, leg.shuttleRouteId) : undefined }))
    : [{ date: input.visitDate, route: shuttleRoute }];
  const usesReference = usedRoutes.some(({ date, route }) => route?.season === PREVIOUS_SHUTTLE_SEASON && isUpcomingSeasonDate(date));
  if (!usesReference) return item;
  return {
    ...item,
    confidence: "estimated",
    referenceSeason: CURRENT_SEASON,
    label: `${item.label} · 25/26 참고가`,
    note: `26/27 셔틀 운행 시간표·요금이 아직 공지되지 않아 25/26 요금을 참고로 사용합니다.${item.note ? ` ${item.note}` : ""}`
  };
}

function estimateSkiPlanItems(resort: SkiResort, input: TripInput, plan: TripSkiPlan, people: number) {
  const liftItems: CostItem[] = [];
  const rentalItems: CostItem[] = [];
  let missingClothing: CostItem | undefined;
  const resortRentalRules = rentalRulesByResort.get(resort.id) ?? [];

  for (const day of plan.days) {
    const discountedLift = day.liftTicketOptionId
      ? resortRentalRules.find(rule => rule.id === day.liftTicketOptionId && rule.itemType === "lift_ticket" && optionAppliesToDay(rule, day))
      : undefined;
    // 26/27 방문일에 26/27 확정 규칙이 아닌 선택은 가격을 매길 수 없다.
    // 할인 리프트권이 무효면 공식 리프트권으로, 묶음상품이 무효면 묶음이
    // 없는 것으로 계산한다.
    const usableDiscountedLift = discountedLift && isPricableForDate(discountedLift, day.date) ? discountedLift : undefined;
    const liftPackage = resortRentalRules.find(rule => rule.id === day.packageOptionId && rule.itemType === "lift_equipment_package" && optionAppliesToDay(rule, day));
    const usableLiftPackage = liftPackage && isPricableForDate(liftPackage, day.date) ? liftPackage : undefined;
    const lift = usableDiscountedLift ? ruleForDate(usableDiscountedLift, day.date) : resolveLiftPrice(resort.id, day.timeSlot, day.date);
    if (usableLiftPackage) {
      // 금액은 묶음상품으로 렌탈 쪽에 한 번만 넣는다.
      const included = ruleForDate(usableLiftPackage, day.date);
      liftItems.push({ key: `lift_ticket:${day.date}`, label: `${day.date} · 리프트권은 렌탈 묶음상품에 포함`, representative: 0, min: 0, max: 0, confidence: included.confidence, referenceSeason: included.referenceSeason });
    } else if (lift) {
      const adult = usableDiscountedLift
        ? usableDiscountedLift.representativePrice ?? usableDiscountedLift.priceMin
        : "adultPrice" in lift ? lift.adultPrice ?? lift.priceMin : lift.priceMin;
      liftItems.push({
        key: `lift_ticket:${day.date}`,
        label: `${day.date} · ${lift.label}`,
        representative: adult ? adult * people : undefined,
        min: lift.priceMin ? lift.priceMin * people : undefined,
        max: lift.priceMax ? lift.priceMax * people : undefined,
        confidence: lift.confidence,
        referenceSeason: lift.referenceSeason
      });
    } else {
      liftItems.push({ key: `lift_ticket:${day.date}`, label: isLiftSlotNotSold(resort.id, day.timeSlot, day.date) ? `${day.date} 리프트권 · ${timeSlotLabels[day.timeSlot]} 미판매` : `${day.date} 리프트권`, confidence: "unavailable" });
    }

    const selectedOptionIds = rentalOptionIds(day);
    const selectedOptions = selectedOptionIds
      .map(id => resortRentalRules.find(rule => rule.id === id && rule.itemType !== "lift_ticket"))
      .filter((rule): rule is RentalPriceRule => Boolean(rule && optionAppliesToDay(rule, day) && isPricableForDate(rule, day.date)))
      .map(rule => ruleForDate(rule, day.date));
    if (selectedOptions.length) {
      for (const option of selectedOptions) {
        rentalItems.push({
          key: `rental:${day.date}:${option.id}`,
          label: `${day.date} · ${option.label}`,
          representative: option.representativePrice !== undefined ? option.representativePrice * people : undefined,
          min: option.priceMin !== undefined ? option.priceMin * people : undefined,
          max: option.priceMax !== undefined ? option.priceMax * people : undefined,
          confidence: option.confidence,
          referenceSeason: option.referenceSeason
        });
      }
      // 선택 중 일부만 그 날짜에 맞으면 안 맞는 선택도 합계에서 빠진
      // 라인으로 남긴다. 조용히 빼면 총액이 실제보다 작아 보인다.
      const inapplicable = selectedOptionIds.filter(id => {
        const rule = resortRentalRules.find(rule => rule.id === id && rule.itemType !== "lift_ticket");
        return rule === undefined || !(optionAppliesToDay(rule, day) && isPricableForDate(rule, day.date));
      });
      if (inapplicable.length) {
        rentalItems.push({ key: `rental:${day.date}:unavailable`, label: `${day.date} 선택 렌탈 일부`, confidence: "unavailable" });
      }
    } else if (selectedOptionIds.length) {
      rentalItems.push({ key: `rental:${day.date}`, label: `${day.date} 선택 렌탈`, confidence: "unavailable" });
    } else {
      const fallback = resolveRentalPrice(resort.id, { ...input, visitDate: day.date, liftTicketTimeSlot: day.timeSlot }, undefined, true);
      if (fallback) {
        missingClothing ??= missingClothingItem(input, fallback);
        rentalItems.push({
          key: `rental:${day.date}`,
          label: `${day.date} · ${fallback.label}`,
          representative: fallback.representativePrice !== undefined ? fallback.representativePrice * people : undefined,
          min: fallback.priceMin !== undefined ? fallback.priceMin * people : undefined,
          max: fallback.priceMax !== undefined ? fallback.priceMax * people : undefined,
          confidence: fallback.confidence,
          referenceSeason: fallback.referenceSeason
        });
      } else if (!input.ownsEquipment || !input.ownsClothing || input.priorities.includes("rental")) {
        rentalItems.push({ key: `rental:${day.date}`, label: `${day.date} 렌탈`, confidence: "unavailable" });
      }
    }
  }

  const result: CostItem[] = [];
  result.push(aggregatePlanItems("lift_ticket", `${plan.days.length}일 리프트권`, liftItems));
  if (rentalItems.length) result.push(aggregatePlanItems("rental", `${plan.days.length}일 장비·의류 렌탈`, rentalItems));
  if (missingClothing) result.push(missingClothing);
  return result;
}

function aggregatePlanItems(key: string, label: string, items: CostItem[]): CostItem;
function aggregatePlanItems(key: string, label: string, values: CostItem[]): CostItem {
  const hasRepresentative = values.some(item => item.representative !== undefined);
  const hasMin = values.some(item => item.min !== undefined);
  const hasMax = values.some(item => item.max !== undefined);
  return {
    key,
    label,
    representative: hasRepresentative ? values.reduce((sum, item) => sum + (item.representative ?? item.min ?? 0), 0) : undefined,
    min: hasMin ? values.reduce((sum, item) => sum + (item.min ?? item.representative ?? 0), 0) : undefined,
    max: hasMax ? values.reduce((sum, item) => sum + (item.max ?? item.representative ?? 0), 0) : undefined,
    confidence: combineConfidence(values),
    referenceSeason: values.find(item => item.referenceSeason)?.referenceSeason,
    // 구간별 자차 참고 추정치(합산 제외)를 합쳐서 싣는다.
    referenceAmount: values.some(item => item.referenceAmount !== undefined)
      ? values.reduce((sum, item) => sum + (item.referenceAmount ?? 0), 0)
      : undefined,
    note: values.some(item => item.referenceSeason)
      ? "날짜별 이용 시간과 주중·주말 가격 조건을 합산한 금액입니다. 일부 날짜는 25/26 참고가입니다."
      : "날짜별 이용 시간과 주중·주말 가격 조건을 합산한 금액입니다."
  };
}

export function hasCostAmount(item: CostItem) {
  return item.representative !== undefined || item.min !== undefined || item.max !== undefined;
}

/** 금액을 몰라 합계에서 빠진 항목. 하나라도 있으면 합계는 총액이 아니다. */
export function unpricedCostItems(estimate: CostEstimate) {
  return estimate.items.filter((item) => !hasCostAmount(item));
}

/** 빠진 항목이 있으면 합계를 총액처럼 보이지 않게 쓴다. 의류만 빠지면 의류 별도, 아는 금액이 없으면 ₩0 대신 가격 미공개. */
export function costTotalLabel(estimate: CostEstimate, amount = formatCurrency(estimate.representative)) {
  const missing = unpricedCostItems(estimate);
  if (!missing.length) return amount;
  if (missing.every((item) => item.key === MISSING_CLOTHING_KEY)) return `${amount} · 의류 별도`;
  return estimate.max > 0 ? `확인 항목 ${amount}` : "가격 미공개";
}

export function costRangeLabel({ min, max }: CostEstimate) {
  return min === max ? formatCurrency(min) : `${formatCurrency(min)}~${formatCurrency(max)}`;
}

/** 자차 이동 비용은 합계에 넣지 않으므로 참고 추정치를 따로 알린다. 자차가 아니면 undefined. */
export function ownCarCostNote(estimate: CostEstimate) {
  const amount = estimate.items.find((item) => item.key === "transport")?.referenceAmount;
  return amount === undefined ? undefined : `자차 교통비 별도 (왕복 약 ${formatCurrency(amount)})`;
}

export function getRentalOptionsForResort(resortId: string) {
  const shops = getRentalShopsForResort(resortId);
  return shops.flatMap((shop) => {
    // 확정-전용 트립 choke point: 렌탈 비교·선택에는 26/27 시즌 확정
    // (confirmed/phone_confirmed) 가격 규칙만 들어간다. 25/26·미확인 규칙이
    // 있는 샵은 선택지에서 빠지고, 확정 라인이 하나도 없는 샵은 그룹 자체가 없다.
    const options = (rentalRulesByShop.get(shop.id)?.slice() ?? []).filter(isConfirmedUpcomingRule);
    return options.length ? [{ shop, options }] : [];
  });
}
