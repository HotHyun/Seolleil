import { calculateTripBudget, type TripBudgetState } from "@/lib/trip-budget";
import { computeCurrentTripCost, type CostableTrip } from "@/lib/trip-current-cost";
import type { CostItem } from "@/lib/types";

export type TripCostSummary = {
  total: number;
  perPerson: number;
  splitCount: number;
  // 사용자가 직접 확정한 금액(덮어쓰기 + 추가 비용)과 아직 참고가인 금액.
  confirmedAmount: number;
  estimatedAmount: number;
  // 25/26 가격을 참고가로 합산한 금액(사용자가 확정하지 않은 항목만).
  referenceAmount: number;
  // 26/27 확정가가 아닌 금액(참고가 + 추정치. 가격 미확인 항목은 0원이라 합계에 안 잡힌다).
  unconfirmedAmount: number;
  // 합계에서 빠진 가격 미확인 항목이 있는지.
  hasUnavailablePrice: boolean;
};

// 총액 옆 경고 배지의 판단. "일부 가격 미확인"은 가격이 아예 없어 합계에서
// 빠진 항목이 있을 때, "참고가 포함"은 25/26 참고가로 합산한 항목이 있을 때 뜬다.
// 참고가 항목은 confidence가 "estimated"라 미확인 항목과 구분되지 않으므로,
// referenceSeason으로 따로 구분한다.
export type TripCostWarning = {
  kind: "unavailable" | "reference" | null;
  unavailableLabels: string[];
  referenceLabels: string[];
};

export function getCostWarning(items: CostItem[]): TripCostWarning {
  const unavailableLabels = items.filter(item => item.confidence === "unavailable").map(item => item.label);
  const referenceLabels = items.filter(item => item.confidence !== "unavailable" && item.referenceSeason).map(item => item.label);
  return {
    kind: unavailableLabels.length ? "unavailable" : referenceLabels.length ? "reference" : null,
    unavailableLabels,
    referenceLabels
  };
}

type SummaryTrip = CostableTrip & { budgetData: TripBudgetState; splitCount: number };

export function summarizeBudget(cost: Parameters<typeof calculateTripBudget>[0], budget: TripBudgetState, splitCount: number): TripCostSummary {
  const totals = calculateTripBudget(cost, budget, splitCount);
  const estimatedAmount = totals.items.filter(item => !item.overridden).reduce((sum, item) => sum + item.amount, 0);
  const referenceAmount = totals.items.filter(item => !item.overridden && item.referenceSeason).reduce((sum, item) => sum + item.amount, 0);
  const unconfirmedAmount = totals.items.filter(item => !item.overridden && (item.confidence === "estimated" || item.confidence === "unavailable")).reduce((sum, item) => sum + item.amount, 0);
  const hasUnavailablePrice = totals.items.some(item => !item.overridden && item.confidence === "unavailable");
  return { total: totals.total, perPerson: totals.perPerson, splitCount: totals.splitCount, confirmedAmount: totals.total - estimatedAmount, estimatedAmount, referenceAmount, unconfirmedAmount, hasUnavailablePrice };
}

// 트립 전역 비용 바에 쓰는 현재 예상 총액. 현재 가격 데이터와 저장된 확정 금액을 합산한다.
export function summarizeTripCost(trip: SummaryTrip): TripCostSummary | null {
  const cost = computeCurrentTripCost(trip);
  if (!cost) return null;
  return summarizeBudget(cost, trip.budgetData, trip.splitCount || trip.peopleCount);
}
