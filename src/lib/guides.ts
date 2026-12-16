import { priceRules, rentalPriceRules } from "@/data/prices";
import { getResortLiftGuide } from "@/data/lift-discounts";
import { getRentalShopsForResort, getResort, resorts } from "@/data/resorts";
import { getSkiShuttleRoutes } from "@/data/ski-shuttles";
import { CURRENT_SEASON, UPCOMING_SEASON, timeSlotLabels } from "@/lib/constants";
import type { DayType, PriceConfidence, SkiResort, SkiShuttleRoute } from "@/lib/types";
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
  return priceRules
    .filter((rule) => rule.resortId === resortId && rule.itemType === "lift_ticket")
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
    .sort((a, b) => {
      const seasonOrder = (season: string) => (season === UPCOMING_SEASON ? 0 : season === CURRENT_SEASON ? 1 : 2);
      return seasonOrder(a.season) - seasonOrder(b.season) || (a.price ?? Infinity) - (b.price ?? Infinity);
    });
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
  /** 시작가가 속한 시즌. 26/27 규칙이 없어 25/26 규칙에서 가져온 경우 "2025-2026"이다. */
  season?: string;
  seasonLabel?: string;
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

/** 샵의 장비·패키지 시작가. 26/27 규칙이 있으면 지난 시즌 가격은 섞지 않는다.
 * 26/27 규칙이 없어 25/26 규칙에서 가져온 경우 season이 "2025-2026"이라
 * 지난 시즌 참고가라는 것을 표시할 수 있다. */
export function getShopStartingPrice(shopId: string) {
  const shopRules = rentalPriceRules.filter((rule) => rule.rentalShopId === shopId && (rule.representativePrice ?? rule.priceMin) !== undefined);
  const rentalOnly = shopRules.filter((rule) => rule.itemType === "equipment" || rule.itemType === "equipment_clothing_package");
  // 단품 없이 리프트 포함 묶음상품만 파는 업체는 묶음상품 시작가를 보여 준다(상품명으로 구분된다).
  const priced = rentalOnly.length ? rentalOnly : shopRules.filter((rule) => rule.itemType === "lift_equipment_package");
  const upcoming = priced.filter((rule) => rule.season === UPCOMING_SEASON);
  const rules = upcoming.length ? upcoming : priced;
  if (!rules.length) return undefined;
  const best = rules.reduce((min, rule) => ((rule.representativePrice ?? rule.priceMin ?? Infinity) < (min.representativePrice ?? min.priceMin ?? Infinity) ? rule : min));
  const confidence = rules.reduce<PriceConfidence>((worst, rule) => (confidenceRank[rule.confidence] > confidenceRank[worst] ? rule.confidence : worst), "confirmed");
  const season = rules[0]?.season ?? CURRENT_SEASON;
  return { price: best.representativePrice ?? best.priceMin, listPrice: best.listPrice, label: best.label, confidence, season, seasonLabel: seasonLabel(season) };
}

export function getRentalGuideRows(resortId: string): RentalGuideRow[] {
  return getRentalShopsForResort(resortId)
    .map((shop) => {
      const price = getShopStartingPrice(shop.id);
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
        needsRecheck: shop.dataStatus === "historical_needs_recheck" || isRentalShopOnHold(shop),
        url: shop.url,
        mapUrl: shop.mapLinks?.kakao ?? shop.mapLinks?.naver
      };
    })
    .sort((a, b) => Number(a.fromPrice === undefined) - Number(b.fromPrice === undefined) || Number(a.needsRecheck) - Number(b.needsRecheck) || a.name.localeCompare(b.name, "ko"));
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
  return getSkiShuttleRoutes(resortId).map((route) => ({
    id: route.id,
    name: route.name,
    operator: route.operator,
    region: route.region,
    season: route.season,
    fare: shuttleFareLabel(route),
    note: route.operationNote,
    phone: route.operatorPhone
  }));
}

export function hasGuideContent(resortId: string, topic: GuideTopic) {
  if (topic === "lift-prices") return getLiftGuideRows(resortId).length > 0;
  if (topic === "rental-prices") return Boolean(getResortLiftGuide(resortId)?.rental);
  if (topic === "rental-shops") return getRentalGuideRows(resortId).length > 0;
  return getShuttleGuideRows(resortId).length > 0;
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
