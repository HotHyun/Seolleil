import { departureLocations, resorts } from "@/data/resorts";
import { MISSING_CLOTHING_KEY, timeSlotLabels } from "@/lib/constants";
import { getShuttleGuideRows } from "@/lib/guides";
import { estimateOwnCarReferenceForDeparture, estimateTripCost, getSellableLiftSlots, resolveLiftPrice } from "@/lib/pricing";
import { isConfirmedUpcomingRule } from "@/lib/season-fallback";
import type { SkiResort, TimeSlot, TripInput } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export const tripGuideSlugs = ["planning", "cost", "near-seoul", "beginner", "packing-list"] as const;
export type TripGuideSlug = (typeof tripGuideSlugs)[number];

// 요금 구분이 확실한 1월 중순의 평범한 주말·주중을 기준일로 쓴다. 시즌이 바뀌면 함께 고친다.
const weekendDates = ["2027-01-16", "2027-01-17"];
const weekdayDates = ["2027-01-19", "2027-01-20"];
const departureId = "seoul-gangnam";

export const tripGuides: Record<TripGuideSlug, { label: string; title: string; description: string; heading: string }> = {
  planning: {
    label: "스키 여행 계획 짜는 법",
    title: "스키 여행 계획 짜는 법 - 일정·예산·예약 순서 | 설레일",
    description: "국내 스키 여행 계획을 세우는 순서를 정리했습니다. 날짜와 스키장 고르기, 교통·숙소, 리프트권·렌탈 예약, 1인 예산, 출발 전 체크리스트까지 차례로 확인하세요.",
    heading: "스키 여행 계획, 이 순서로 짜면 돼요"
  },
  cost: {
    label: "1박 2일 스키 여행 비용",
    title: "1박 2일 스키 여행 비용 - 스키장별 1인 리프트·렌탈 비교 | 설레일",
    description: "국내 스키장별 1박 2일 스키 여행 비용을 26/27 시즌 확정 리프트권·공식 렌탈 요금으로 비교했습니다. 주중·주말 1인 금액과 빠진 항목을 함께 확인하세요.",
    heading: "1박 2일 스키 여행 비용"
  },
  "near-seoul": {
    label: "서울 근교 당일치기 스키장",
    title: "서울 근교 당일치기 스키장 비교 - 이동 시간·리프트권 | 설레일",
    description: "서울에서 당일치기로 다녀올 만한 근교 스키장을 이동 시간, 26/27 리프트권 가격, 야간 운영, 셔틀 노선으로 비교하고 현재 개장 상태까지 확인하세요.",
    heading: "서울 근교 당일치기 스키장"
  },
  beginner: {
    label: "초보 스키장 추천",
    title: "초보 스키장 추천 - 처음 가기 좋은 국내 스키장 비교 | 설레일",
    description: "스키가 처음인 초보자가 가기 좋은 국내 스키장을 코스, 렌탈 편의, 이동 시간, 리프트권 가격으로 비교했습니다. 첫날 시간권 고르는 법도 함께 확인하세요.",
    heading: "초보자가 가기 좋은 스키장"
  },
  "packing-list": {
    label: "스키장 준비물 체크리스트",
    title: "스키장 준비물 체크리스트 - 초보·당일치기·1박 2일 | 설레일",
    description: "스키장 준비물을 빌릴 것과 챙길 것으로 나눠 정리했습니다. 초보자 복장, 당일치기와 1박 2일 짐, 예약 전 확인할 것까지 한 번에 체크하세요.",
    heading: "스키장 준비물 체크리스트"
  }
};

export function isTripGuideSlug(value: string): value is TripGuideSlug {
  return (tripGuideSlugs as readonly string[]).includes(value);
}

export function getTripGuidePaths() {
  return tripGuideSlugs.map((slug) => `/ski-trip/${slug}`);
}

/** 기준일의 26/27 확정 리프트권. 4시간권이 없으면 그보다 긴 것 중 가장 짧은 시간권(예: 비발디 5시간권). */
function confirmedLift(resortId: string, date: string): { slot: TimeSlot; label: string; price: number } | undefined {
  const sellable = getSellableLiftSlots(resortId, date);
  const slot = (["4h", "5h", "6h", "7h", "full_day"] as const).find((item) => sellable.includes(item));
  if (!slot) return undefined;
  const rule = resolveLiftPrice(resortId, slot, date);
  const price = rule?.adultPrice ?? rule?.priceMin;
  if (!rule || price === undefined || !isConfirmedUpcomingRule(rule)) return undefined;
  return { slot, label: timeSlotLabels[slot], price };
}

/** 기준일의 공식 렌탈 1인 요금(장비+의류, 또는 장비만). 트립 예상 비용과 같은 계산을 쓴다. */
function officialRental(resort: SkiResort, date: string, slot: TimeSlot, equipmentOnly = false): number | undefined {
  const input: TripInput = {
    visitDate: date,
    departureLocation: departureId,
    peopleCount: 1,
    tripDuration: "same_day",
    skillLevel: "beginner",
    rideType: "ski",
    ownsEquipment: false,
    ownsClothing: equipmentOnly,
    transportType: "car",
    priorities: ["beginner"],
    liftTicketTimeSlot: slot
  };
  const { items } = estimateTripCost(resort, input);
  // 공식 의류 요금이 없으면 장비 금액만 있으므로 장비+의류 요금으로 쓰지 않는다.
  if (items.some((item) => item.key === MISSING_CLOTHING_KEY)) return undefined;
  const rental = items.find((item) => item.key === "rental");
  return rental && (rental.confidence === "confirmed" || rental.confidence === "phone_confirmed") ? rental.representative : undefined;
}

/** `equipment`는 공식 의류 요금이 확인되지 않아 장비만 더할 수 있을 때만 있다. */
type StayCost = { lift: number; rental?: number; total?: number; equipment?: number };

function stayCost(resort: SkiResort, dates: string[]): StayCost | undefined {
  let lift = 0;
  let rental: number | undefined = 0;
  let equipment: number | undefined = 0;
  for (const date of dates) {
    const ticket = confirmedLift(resort.id, date);
    if (!ticket) return undefined;
    lift += ticket.price;
    const day = officialRental(resort, date, ticket.slot);
    rental = rental === undefined || day === undefined ? undefined : rental + day;
    const gear = officialRental(resort, date, ticket.slot, true);
    equipment = equipment === undefined || gear === undefined ? undefined : equipment + gear;
  }
  return rental === undefined ? { lift, equipment } : { lift, rental, total: lift + rental };
}

export type TripCostRow = { resort: SkiResort; slotLabel: string; weekday: StayCost; weekend: StayCost };

/** 1박 2일 1인 리프트 2회 + 공식 렌탈 2일. 합계가 완성된 곳, 장비만 확인된 곳, 리프트만 확인된 곳 순이며 각각 싼 순이다. */
export function getTripCostRows(): TripCostRow[] {
  const tier = ({ total, equipment }: StayCost) => (total !== undefined ? 0 : equipment !== undefined ? 1 : 2);
  const amount = ({ lift, total, equipment = 0 }: StayCost) => total ?? lift + equipment;
  return resorts
    .flatMap((resort) => {
      const ticket = confirmedLift(resort.id, weekendDates[0]);
      const weekday = stayCost(resort, weekdayDates);
      const weekend = stayCost(resort, weekendDates);
      return ticket && weekday && weekend ? [{ resort, slotLabel: ticket.label, weekday, weekend }] : [];
    })
    .sort((a, b) => tier(a.weekend) - tier(b.weekend) || amount(a.weekend) - amount(b.weekend));
}

export type ResortCompareRow = {
  resort: SkiResort;
  minutes?: number;
  km?: number;
  carCost?: number;
  slotLabel?: string;
  weekdayLift?: number;
  weekendLift?: number;
  shuttleRoutes: number;
};

/** 스키장 비교 공통 행. 이동 시간은 서울 강남 출발 자차 추정치다. */
export function getResortCompareRows(): ResortCompareRow[] {
  const departure = departureLocations.find((location) => location.id === departureId);
  return resorts.map((resort) => {
    const weekend = confirmedLift(resort.id, weekendDates[0]);
    return {
      resort,
      minutes: departure?.distances[resort.id]?.minutes,
      km: departure?.distances[resort.id]?.km,
      carCost: estimateOwnCarReferenceForDeparture(resort, departureId)?.amount,
      slotLabel: weekend?.label,
      weekdayLift: confirmedLift(resort.id, weekdayDates[0])?.price,
      weekendLift: weekend?.price,
      shuttleRoutes: getShuttleGuideRows(resort.id).length
    };
  });
}

export function getNearSeoulRows() {
  return getResortCompareRows()
    .filter((row) => row.minutes !== undefined && row.minutes <= 110)
    .sort((a, b) => (a.minutes ?? Infinity) - (b.minutes ?? Infinity));
}

/** 스키장 페이지 하단 링크. 당일치기·초보 가이드는 그 목록에 실제로 나오는 스키장에만 건다. */
export function tripGuideSlugsForResort(resortId: string): TripGuideSlug[] {
  const includes = (rows: ResortCompareRow[]) => rows.some((row) => row.resort.id === resortId);
  return [
    "cost",
    ...(includes(getNearSeoulRows()) ? ["near-seoul" as const] : []),
    ...(includes(getBeginnerRows()) ? ["beginner" as const] : []),
    "packing-list"
  ];
}

export function getBeginnerRows() {
  return getResortCompareRows()
    .sort((a, b) => b.resort.beginnerScore - a.resort.beginnerScore)
    .slice(0, 6);
}

/** 셔틀이 없는 스키장용: 출발지별 자차 이동 추정. 가까운 순. */
export function getDriveTimes(resortId: string) {
  return departureLocations
    .flatMap((location) => {
      const distance = location.distances[resortId];
      return distance ? [{ id: location.id, label: location.label, minutes: distance.minutes, km: distance.km }] : [];
    })
    .sort((a, b) => a.minutes - b.minutes)
    .slice(0, 4);
}

export type TripGuideFaq = { question: string; answer: string };

export function getTripGuideFaq(slug: TripGuideSlug): TripGuideFaq[] {
  // 답변만 따로 검색 결과에 나올 수 있어, 지금 운영하는 스키장만으로 범위를 말한다.
  const costRows = getTripCostRows().filter((row) => row.weekend.total !== undefined && row.resort.operationStatus === "operating");
  const cheapest = costRows[0];
  const priciest = costRows[costRows.length - 1];
  const range = cheapest && priciest
    ? `26/27 시즌 주말 기준 리프트권 2회와 공식 장비·의류 렌탈 2일을 더하면 1인 ${formatCurrency(cheapest.weekend.total!)}(${cheapest.resort.name})부터 ${formatCurrency(priciest.weekend.total!)}(${priciest.resort.name})까지입니다(운영 중이고 렌탈 요금이 확인된 스키장 기준). 숙박·교통·식비는 따로 더해야 합니다.`
    : "리프트권, 장비·의류 렌탈, 숙박, 교통, 식비를 나눠 계산하세요.";

  if (slug === "planning") return [
    { question: "스키 여행 계획은 무엇부터 정하나요?", answer: "날짜와 인원을 먼저 정하고, 이동 시간에 맞는 스키장을 고르세요. 그다음 숙소와 교통을 정하고 리프트권과 렌탈을 예약하면 일정이 꼬이지 않습니다." },
    { question: "1박 2일 스키 여행 예산은 얼마나 잡나요?", answer: range }
  ];
  if (slug === "cost") return [
    { question: "1박 2일 스키 여행 비용은 1인당 얼마인가요?", answer: range },
    { question: "스키 여행 비용을 줄이려면 어떻게 하나요?", answer: "주중에 가거나 짧은 시간권을 고르고, 공식 렌탈과 주변 렌탈샵 가격을 비교하세요. 장비나 의류가 있으면 렌탈비가 줄어듭니다." }
  ];
  if (slug === "near-seoul") {
    const nearest = getNearSeoulRows();
    return [
      { question: "서울에서 가장 가까운 스키장은 어디인가요?", answer: `설레일에 등록된 스키장 중에서는 ${nearest.slice(0, 2).map((row) => `${row.resort.name}(약 ${row.minutes}분)`).join(", ")} 순으로 가깝습니다. 서울 강남에서 자차로 이동할 때의 추정 시간이며 실시간 교통은 반영하지 않으며, 아직 개장하지 않은 곳이 있을 수 있으니 출발 전에 개장 여부를 확인하세요.` },
      { question: "차 없이 갈 수 있는 서울 근교 스키장이 있나요?", answer: `26/27 시즌 확정 셔틀 노선이 등록된 곳은 ${nearest.filter((row) => row.shuttleRoutes > 0).map((row) => row.resort.name).join(", ")}입니다. 탑승 장소와 요금은 스키장별 셔틀 안내에서 확인하세요.` }
    ];
  }
  if (slug === "beginner") return [
    { question: "스키 초보는 몇 시간권이 적당한가요?", answer: "처음이라면 장비를 빌리고 착용하는 시간과 강습, 쉬는 시간이 필요합니다. 종일권보다 4시간 안팎의 시간권부터 비교해 보세요." },
    { question: "초보 스키장은 어떤 기준으로 골랐나요?", answer: "설레일이 초보 코스와 준비 동선을 기준으로 매긴 내부 평가 순서입니다. 공식 순위가 아니며, 이동 시간과 리프트권 가격을 함께 비교해 고르세요." }
  ];
  return [
    { question: "스키장에 처음 갈 때 꼭 챙길 것은 무엇인가요?", answer: "방수 장갑, 고글, 두꺼운 긴 양말, 넥워머, 갈아입을 옷을 챙기세요. 스키·부츠·폴과 스키복은 빌릴 수 있지만 장갑과 고글은 대여 품목에 없는 곳이 있어 미리 확인하는 것이 좋습니다." },
    { question: "스키복이 없어도 되나요?", answer: "의류를 빌려주는 렌탈샵이 많습니다. 사이즈와 재고, 장갑·고글·헬멧 포함 여부를 예약 전에 확인하세요." }
  ];
}
