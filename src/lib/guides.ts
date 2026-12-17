import { priceRules, rentalPriceRules } from "@/data/prices";
import { getResortLiftGuide } from "@/data/lift-discounts";
import { getRentalShopsForResort, getResort, resorts } from "@/data/resorts";
import { getSkiShuttleCoverage, getSkiShuttleRoutes, isConfirmedShuttleRoute, type SkiShuttleCoverage } from "@/data/ski-shuttles";
import { UPCOMING_SEASON, timeSlotLabels } from "@/lib/constants";
import { isConfirmedUpcomingRule } from "@/lib/season-fallback";
import { isSeparateRentalSum } from "@/lib/rental-comparison";
import { filterFullSetEquipmentRules } from "@/lib/rental-slots";
import type { DayType, PriceConfidence, RentalPriceRule, SkiResort, SkiShuttleRoute } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export const guideTopics = ["lift-prices", "rental-prices", "rental-shops", "shuttle"] as const;
export type GuideTopic = (typeof guideTopics)[number];

export const guideTopicLabels: Record<GuideTopic, string> = {
  "lift-prices": "리프트권 가격",
  "rental-prices": "렌탈 요금·할인",
  "rental-shops": "렌탈샵 비교",
  shuttle: "스키버스·셔틀"
};

export const dayTypeLabels: Record<DayType, string> = {
  weekday: "평일",
  friday: "금요일",
  weekend: "주말",
  holiday: "공휴일",
  peak: "성수기",
  all: "전체"
};

export function seasonLabel(season: string) {
  const [start, end] = season.split("-");
  return start && end ? `${start.slice(2)}/${end.slice(2)} 시즌` : season;
}

export function isGuideTopic(value: string): value is GuideTopic {
  return (guideTopics as readonly string[]).includes(value);
}

const confidenceRank: Record<PriceConfidence, number> = { confirmed: 0, phone_confirmed: 1, estimated: 2, unavailable: 3 };

export type LiftGuideRow = {
  id: string;
  season: string;
  seasonLabel: string;
  label: string;
  dayTypeLabel: string;
  timeSlotLabel: string;
  price?: number;
  confidence: PriceConfidence;
  period: string;
  sourceUrl?: string;
  checkedAt: string;
};

export function getLiftGuideRows(resortId: string): LiftGuideRow[] {
  // 확정-전용: 26/27 시즌에 확인된 리프트권만 보여 준다. 25/26 행과
  // estimated/unavailable 26/27 라인은 데이터에 남기되 화면에서 제외한다.
  return priceRules
    .filter((rule) => rule.resortId === resortId && rule.itemType === "lift_ticket" && isConfirmedUpcomingRule(rule))
    .map((rule) => ({
      id: rule.id,
      season: rule.season,
      seasonLabel: seasonLabel(rule.season),
      label: rule.label,
      dayTypeLabel: dayTypeLabels[rule.dayType] ?? rule.dayType,
      timeSlotLabel: rule.timeSlot ? timeSlotLabels[rule.timeSlot] : "시간권",
      price: rule.adultPrice ?? rule.priceMin,
      confidence: rule.confidence,
      period: `${rule.validFrom} ~ ${rule.validTo}`,
      sourceUrl: rule.sourceUrl ?? rule.bookingUrl,
      checkedAt: rule.lastCheckedAt
    }))
    .sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
}

export type ShopPriceLineKind = "equipment" | "clothing" | "package" | "lift_package";

/** 샵별 가격 내역 한 줄. 26/27 시즌 확정(confirmed/phone_confirmed) 규칙만 쓴다. */
export type ShopPriceLine = {
  kind: ShopPriceLineKind;
  /** 화면 표시명: 장비 시작가 / 의류 시작가 / 장비+의류 패키지 / 리프트 포함 패키지 */
  kindLabel: string;
  label: string;
  price: number;
  listPrice?: number;
  confidence: PriceConfidence;
};

export const shopPriceLineKindLabels: Record<ShopPriceLineKind, string> = {
  equipment: "장비 시작가",
  clothing: "의류 시작가",
  package: "장비+의류 패키지",
  lift_package: "리프트 포함 패키지"
};

const priceLineKindByItemType: Record<string, ShopPriceLineKind> = {
  equipment: "equipment",
  clothing: "clothing",
  equipment_clothing_package: "package",
  lift_equipment_package: "lift_package"
};

function cheapestPricedRule(rules: RentalPriceRule[]) {
  const priced = rules.filter((rule) => (rule.representativePrice ?? rule.priceMin) !== undefined);
  if (!priced.length) return undefined;
  return priced.reduce((min, rule) => ((rule.representativePrice ?? rule.priceMin ?? Infinity) < (min.representativePrice ?? min.priceMin ?? Infinity) ? rule : min));
}

/**
 * 장비·의류 시작가는 풀세트 기준이다. 단품 판별 신호는
 * `filterFullSetEquipmentRules`(`src/lib/rental-slots.ts`)와 같다.
 */
function cheapestFullSetRule(rules: RentalPriceRule[]) {
  return cheapestPricedRule(filterFullSetEquipmentRules(rules));
}

/** 샵의 26/27 확정 가격 내역. 장비·의류·(실제)장비+의류 패키지·리프트 포함 패키지 순. */
export function getShopPriceLines(shopId: string): ShopPriceLine[] {
  const confirmed = rentalPriceRules.filter((rule) => rule.rentalShopId === shopId && isConfirmedUpcomingRule(rule));
  const lines: ShopPriceLine[] = [];
  for (const itemType of ["equipment", "clothing", "equipment_clothing_package", "lift_equipment_package"] as const) {
    // 장비+의류 패키지는 실제 묶음상품만: "별도 대여 합산" 규칙은 장비·의류
    // 따로 빌린 합계라 패키지 상품이 아니므로 내역에 넣지 않는다.
    const candidates = itemType === "equipment_clothing_package"
      ? confirmed.filter((rule) => rule.itemType === itemType && !isSeparateRentalSum(rule))
      : confirmed.filter((rule) => rule.itemType === itemType);
    // 장비·의류는 풀세트 시작가만 쓴다. 단품 규칙이 최솟값으로 잡히면
    // "장비 5,000원~"처럼 풀세트 가격을 잘못 보여주게 된다.
    const best = itemType === "equipment" || itemType === "clothing"
      ? cheapestFullSetRule(candidates)
      : cheapestPricedRule(candidates);
    if (!best) continue;
    const kind = priceLineKindByItemType[itemType];
    lines.push({ kind, kindLabel: shopPriceLineKindLabels[kind], label: best.label, price: best.representativePrice ?? best.priceMin!, listPrice: best.listPrice, confidence: best.confidence });
  }
  return lines;
}

/** 가격 옆에 붙이는 기준(시간·요일). 열 제목과 겹치는 상품명은 빼고, 남는 기준이 없으면 미표기로 알린다. */
export function shopPriceBasis(line: Pick<ShopPriceLine, "label">): string {
  return line.label.replace(/^(스키 장비 렌탈|의류 세트 렌탈)\s*/, "") || "시간 미표기";
}

/** 렌탈샵 리프트권 비교 기준. 리프트권을 파는 샵이 모두 다루는 시간권이다. */
export const shopLiftSlot = "4h" as const;

export type ShopLiftPrice = {
  /** 기간마다 요금이 다르면 min과 max가 다르다. */
  weekday?: { min: number; max: number };
  weekend?: { min: number; max: number };
  /** "렌탈 예약 시"처럼 할인가를 받는 조건 */
  condition?: string;
};

/** 샵이 파는 4시간 리프트권의 26/27 확정 할인가. */
export function getShopLiftPrice(shopId: string): ShopLiftPrice | undefined {
  const rules = rentalPriceRules.filter((rule) => rule.rentalShopId === shopId && rule.itemType === "lift_ticket" && rule.timeSlot === shopLiftSlot && rule.representativePrice !== undefined && isConfirmedUpcomingRule(rule));
  // 조건 없이 살 수 있는 가격이 있으면 그 가격으로 비교한다.
  const open = rules.filter((rule) => !rule.requiresFullRental);
  const compared = open.length ? open : rules;
  if (!compared.length) return undefined;
  const range = (dayType: "weekday" | "weekend") => {
    const prices = compared.filter((rule) => rule.dayType === dayType).map((rule) => rule.representativePrice!);
    return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : undefined;
  };
  return { weekday: range("weekday"), weekend: range("weekend"), condition: compared[0].label.match(/\(([^()]* 시)\)/)?.[1] };
}

/** 리프트권 최저가. 기간별 요금이 섞이면 같은 조건의 비교가 아니므로 강조하지 않는다. */
export function lowestLiftPriceToHighlight(rows: RentalGuideRow[], day: "weekday" | "weekend"): number | undefined {
  const ranges = rows.flatMap((row) => row.lift?.[day] ?? []);
  return ranges.some((range) => range.min !== range.max) ? undefined : lowestUnlessCommon(ranges.map((range) => range.min));
}

/** 강조할 최저가. 절반 넘는 샵이 같은 값이면 구분이 되지 않으므로 강조하지 않는다. */
export function lowestPriceToHighlight(rows: RentalGuideRow[], kind: ShopPriceLineKind): number | undefined {
  const prices = rows.flatMap((row) => row.prices.filter((line) => line.kind === kind).map((line) => line.price));
  return lowestUnlessCommon(prices);
}

function lowestUnlessCommon(prices: number[]): number | undefined {
  if (prices.length < 2) return undefined;
  const min = Math.min(...prices);
  return prices.filter((price) => price === min).length * 2 <= prices.length ? min : undefined;
}

/** 해당 리조트 가이드 행 중 지정한 가격 내역 종류가 하나라도 있는지. */
export function resortHasPriceLineKind(resortId: string, kinds: ShopPriceLineKind[]): boolean {
  return getRentalGuideRows(resortId).some((row) => row.prices.some((line) => kinds.includes(line.kind)));
}

/** 해당 리조트에서 지정한 가격 내역이 있는 샵 수. FAQ 개수 기준이다. */
export function countShopsWithPriceLineKind(resortId: string, kind: ShopPriceLineKind): number {
  return getRentalGuideRows(resortId).filter((row) => row.prices.some((line) => line.kind === kind)).length;
}

export type RentalGuideRow = {
  id: string;
  name: string;
  address?: string;
  equipment: boolean;
  clothing: boolean;
  pickup: boolean;
  liftTickets: boolean;
  fromPrice?: number;
  priceLabel?: string;
  listPrice?: number;
  confidence?: PriceConfidence;
  /** 시작가가 속한 시즌. 확정-전용 정책 이후 항상 "2026-2027"이다. */
  season?: string;
  seasonLabel?: string;
  /** 26/27 확정 가격 내역. 비어 있으면 가이드 목록에서 제외된다. */
  prices: ShopPriceLine[];
  lift?: ShopLiftPrice;
  distanceMinutes?: number;
  recommendationTags?: string[];
  needsRecheck: boolean;
  url?: string;
  mapUrl?: string;
};

/** 지산처럼 공식 가격이 아직 공개되지 않은 경우, 가이드 주제별 안내 문구. */
export function getGuideTopicNote(resortId: string, topic: GuideTopic): string | undefined {
  if (resortId === "jisan" && topic === "rental-prices") {
    return "지산 공식 렌탈 요금은 아직 공개되지 않았어요. 공식 종합요금안내 페이지가 2026-12-14 확인 시 열리지 않아 26/27 공식 렌탈 가격을 확인하지 못했어요. 우대 할인 안내도 공식 할인 페이지가 열리지 않아 등록하지 않았어요. 공식 가격이 게시되면 안내할게요.";
  }
  if (resortId === "jisan" && topic === "rental-shops") {
    return "지산 공식 렌탈 요금은 아직 공개되지 않았어요. 아래 가격은 외부 렌탈샵에서 확인한 값이에요.";
  }
  return undefined;
}

// 라이브 가격표와 값이 달라 HotHyun 확인 대기 중인 샵. "확인대기" 태그가 보류의
// 표시다. 태그가 4번째 이후라 카드에서 잘릴 수 있으니, 보류 여부는 태그 목록이
// 아니라 이 함수로 따로 확인한다.
export function isRentalShopOnHold(shop: { recommendationTags?: string[] }): boolean {
  return shop.recommendationTags?.includes("확인대기") ?? false;
}

/** 샵의 장비·패키지 시작가. 26/27 시즌 확정(confirmed/phone_confirmed) 규칙만 본다.
 * 확정 가격 라인이 하나도 없으면 undefined — 25/26 가격으로 폴백하지 않는다.
 * 단품 없이 리프트 포함 묶음상품만 파는 업체는 묶음상품 시작가를 보여 준다(상품명으로 구분된다). */
export function getShopStartingPrice(shopId: string) {
  const lines = getShopPriceLines(shopId);
  if (!lines.length) return undefined;
  const best = lines.reduce((min, line) => (line.price < min.price ? line : min));
  const confidence = lines.reduce<PriceConfidence>((worst, line) => (confidenceRank[line.confidence] > confidenceRank[worst] ? line.confidence : worst), "confirmed");
  return { price: best.price, listPrice: best.listPrice, label: best.label, confidence, season: UPCOMING_SEASON, seasonLabel: seasonLabel(UPCOMING_SEASON) };
}

export function getRentalGuideRows(resortId: string): RentalGuideRow[] {
  return getRentalShopsForResort(resortId)
    .map((shop) => {
      const prices = getShopPriceLines(shop.id);
      const price = prices.length ? getShopStartingPrice(shop.id) : undefined;
      return {
        id: shop.id,
        name: shop.name,
        address: shop.address,
        equipment: shop.equipmentRentalAvailable,
        clothing: shop.clothingRentalAvailable,
        pickup: Boolean(shop.pickupAvailable),
        liftTickets: Boolean(shop.liftTicketSalesAvailable),
        fromPrice: price?.price,
        priceLabel: price?.label,
        listPrice: price?.listPrice,
        confidence: price?.confidence,
        season: price?.season,
        seasonLabel: price?.seasonLabel,
        prices,
        lift: getShopLiftPrice(shop.id),
        distanceMinutes: shop.distanceMinutes,
        recommendationTags: shop.recommendationTags,
        needsRecheck: shop.dataStatus === "historical_needs_recheck" || isRentalShopOnHold(shop),
        url: shop.url,
        mapUrl: shop.mapLinks?.kakao ?? shop.mapLinks?.naver
      };
    })
    // 26/27 확정 가격 라인이 하나도 없는 샵은 가이드 목록에서 제외한다.
    // (25/26만 있거나 가격이 없거나 estimated만 있는 샵. 데이터는 유지된다.)
    .filter((row) => row.prices.length > 0)
    .sort((a, b) => (a.fromPrice ?? Infinity) - (b.fromPrice ?? Infinity) || Number(a.needsRecheck) - Number(b.needsRecheck) || a.name.localeCompare(b.name, "ko"));
}

export type ShuttleGuideRow = {
  id: string;
  name: string;
  operator: string;
  region: string;
  season: string;
  fare: string;
  note: string;
  phone?: string;
  isReturn: boolean;
  stops: { name: string; time?: string }[];
  /** 오는 편의 리조트 출발 시각 */
  returnTime?: string;
  returnInfo?: string;
  days?: string;
  period?: string;
  bookingUrl: string;
  bookingRequirement?: string;
};

export type ShuttleCourse = {
  id: string;
  /** 시간대 표현을 뺀 노선 이름. 새벽·오전 편이 한 노선으로 묶인다. */
  name: string;
  region: string;
  isReturn: boolean;
  departures: { id: string; band: string; time?: string; days?: string; note: string }[];
  /** times는 departures와 같은 순서다. 서지 않는 편은 undefined. */
  stops: { name: string; times: (string | undefined)[] }[];
  returnInfo?: string;
};

export type ShuttleGuideGroup = Pick<ShuttleGuideRow, "id" | "operator" | "season" | "fare" | "phone" | "period" | "isReturn" | "bookingUrl" | "bookingRequirement"> & {
  /** 링크가 온라인 예약 페이지인지. 아니면 운행 안내 페이지다. */
  onlineBooking: boolean;
  courses: ShuttleCourse[];
};

export function shuttleFareLabel(route: SkiShuttleRoute) {
  if (route.priceLabel) return route.priceLabel;
  const fare = route.fare;
  if (!fare) return "요금 확인 필요";
  if (fare.type === "free") return "무료";
  const parts = [
    fare.oneWayAdult !== undefined ? `편도 ${formatCurrency(fare.oneWayAdult)}` : undefined,
    fare.roundTripAdult !== undefined ? `왕복 ${formatCurrency(fare.roundTripAdult)}` : undefined,
    fare.seasonPassAdult !== undefined ? `시즌권 ${formatCurrency(fare.seasonPassAdult)}` : undefined
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "요금 확인 필요";
}

export function getShuttleGuideRows(resortId: string): ShuttleGuideRow[] {
  // 확정-전용: 26/27 시즌 확정 노선만 보여 준다. getSkiShuttleRoutes가 이미
  // 26/27 시즌으로 좁히고, 여기서 확정 상태가 아닌 노선을 한 번 더 거른다.
  return getSkiShuttleRoutes(resortId)
    .filter(isConfirmedShuttleRoute)
    .map((route) => {
      const isReturn = Boolean(route.directions?.includes("return") && !route.directions.includes("outbound"));
      const service = route.returnService;
      return {
        id: route.id,
        name: route.name,
        operator: route.operator,
        region: route.region,
        season: route.season,
        fare: shuttleFareLabel(route),
        note: route.operationNote,
        phone: route.operatorPhone,
        isReturn,
        stops: route.stops.map((stop) => ({ name: stop.name, time: stop.departureTime })),
        returnTime: service?.departureTime,
        returnInfo: !service ? undefined : isReturn ? service.departureName : [service.departureName, service.note ?? (service.departureTime ? `${service.departureTime} 출발` : undefined)].filter(Boolean).join(" · "),
        days: route.service?.days,
        period: route.service?.period,
        bookingUrl: route.bookingUrl,
        bookingRequirement: route.service?.bookingRequirement
      };
    });
}

const timeBandPattern = /새벽|오전|오후|저녁|야간|밤샘|심야/;

/** "오전 신촌·건대선", "신촌선 새벽차", "13시 신촌행"에서 시간대 표현을 뺀 노선 이름. */
export function shuttleCourseName(name: string): string {
  return name
    .replace(/\((오전|오후)\)/, "")
    .replace(/\d{1,2}(:\d{2}|시( \d{1,2}분)?|회) /, "")
    .replace(/(새벽|오전|오후|저녁|야간|밤샘|심야)차?/, "")
    .replace(/\s+/g, " ")
    .replace(/ 선$/, "선")
    .trim();
}

function shuttleTimeBand(name: string, time?: string): string {
  const named = name.match(timeBandPattern)?.[0];
  if (named) return named;
  if (!time) return "시간 미확인";
  const hour = Number(time.slice(0, 2));
  return hour < 7 ? "새벽" : hour < 12 ? "오전" : hour < 18 ? "오후" : "야간";
}

function buildShuttleCourse(name: string, rows: ShuttleGuideRow[]): ShuttleCourse {
  // 정류장이 가장 많은 편의 순서를 기준으로, 다른 편에만 있는 정류장을 앞 정류장 뒤에 끼운다.
  const names: string[] = [];
  for (const row of [...rows].sort((a, b) => b.stops.length - a.stops.length)) {
    let at = -1;
    for (const stop of row.stops) {
      const found = names.indexOf(stop.name);
      if (found >= 0) at = found;
      else names.splice(++at, 0, stop.name);
    }
  }
  return {
    id: rows[0].id,
    name,
    region: rows[0].region,
    isReturn: rows[0].isReturn,
    departures: rows.map((row) => ({
      id: row.id,
      band: shuttleTimeBand(row.name, row.isReturn ? row.returnTime : row.stops[0]?.time),
      time: row.isReturn ? row.returnTime : row.stops[0]?.time,
      days: row.days,
      // 기간·운행일에 이미 적힌 문구는 메모에서 뺀다.
      note: row.note.split(" · ").filter((part) => !row.period?.includes(part) && !row.days?.includes(part)).join(" · ")
    })),
    stops: names.map((stopName) => ({
      name: stopName,
      times: rows.map((row) => {
        const stop = row.stops.find((item) => item.name === stopName);
        return stop ? (row.isReturn ? "하차" : stop.time ?? "시간 미확인") : undefined;
      })
    })),
    returnInfo: rows[0].returnInfo
  };
}

/** 운영사·요금·예약 방법·운행 기간·방향이 같은 노선을 묶고, 그 안에서 시간대만 다른 편을 한 노선으로 합친다. */
export function getShuttleGuideGroups(resortId: string): ShuttleGuideGroup[] {
  const groups = new Map<string, ShuttleGuideRow[]>();
  for (const row of getShuttleGuideRows(resortId)) {
    const key = JSON.stringify([row.isReturn, row.operator, row.season, row.fare, row.phone, row.period, row.bookingUrl, row.bookingRequirement]);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups.values()].map((rows) => {
    const { id, operator, season, fare, phone, period, isReturn, bookingUrl, bookingRequirement } = rows[0];
    const courses = new Map<string, ShuttleGuideRow[]>();
    for (const row of rows) {
      const name = shuttleCourseName(row.name);
      courses.set(name, [...(courses.get(name) ?? []), row]);
    }
    return {
      id, operator, season, fare, phone, period, isReturn, bookingUrl, bookingRequirement,
      onlineBooking: /홈페이지 사전 예약|까지 예약|일 전부터 예약|사전 구매/.test(bookingRequirement ?? ""),
      courses: [...courses].map(([name, courseRows]) => buildShuttleCourse(name, courseRows))
    };
  });
}

/** 스키장으로 가는 노선 수. 시간대만 다른 편은 한 노선으로 센다. */
export function countShuttleCourses(resortId: string): number {
  return new Set(getShuttleGuideGroups(resortId).filter((group) => !group.isReturn).flatMap((group) => group.courses.map((course) => course.name))).size;
}

/** 셔틀 가이드 상태(보류/없음 표시용). 노선이 없어도 페이지가 있도록 쓴다. */
export function getShuttleGuideCoverage(resortId: string): SkiShuttleCoverage | undefined {
  const resort = getResort(resortId);
  if (!resort) return undefined;
  return getSkiShuttleCoverage(resort, getSkiShuttleRoutes(resortId));
}

export function hasGuideContent(resortId: string, topic: GuideTopic) {
  if (topic === "lift-prices") return getLiftGuideRows(resortId).length > 0;
  if (topic === "rental-prices") return Boolean(getResortLiftGuide(resortId)?.rental);
  if (topic === "rental-shops") return getRentalGuideRows(resortId).length > 0;
  // 셔틀은 노선이 없어도 보류/없음 상태를 보여 주는 페이지가 있다.
  if (getShuttleGuideRows(resortId).length > 0) return true;
  const coverage = getShuttleGuideCoverage(resortId);
  return coverage?.status === "on_hold" || coverage?.status === "no_affiliate_service";
}

export function getGuideParams() {
  return resorts.flatMap((resort) => guideTopics.filter((topic) => hasGuideContent(resort.id, topic)).map((topic) => ({ resortId: resort.id, topic })));
}

export function getGuidePaths() {
  return getGuideParams().map((item) => `/guides/${item.resortId}/${item.topic}`);
}

export function guideTopicsForResort(resort: SkiResort) {
  return guideTopics.filter((topic) => hasGuideContent(resort.id, topic));
}

export function getGuideResort(id: string) {
  return getResort(id);
}
