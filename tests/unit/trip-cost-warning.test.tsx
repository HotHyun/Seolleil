import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CostWarningBadge, CostWarningNote, costWarningSentences } from "@/components/trip/cost-warning";
import { BudgetHero } from "@/components/trip/trip-budget-workspace";
import { TripDashboard } from "@/components/trip/trip-dashboard";
import { TripWorkspaceNav } from "@/components/trip/trip-workspace-nav";
import { withCurrentCost, type CostableTrip } from "@/lib/trip-current-cost";
import { calculateTripBudget } from "@/lib/trip-budget";
import { getCostWarning, summarizeBudget, summarizeTripCost } from "@/lib/trip-cost-summary";
import { parseTripSkiPlan } from "@/lib/trip-ski-plan";
import type { CostEstimate } from "@/lib/types";

// 라이브 케이스: 용평 2026-12-19, 2명, 당일치기, 자차, 4시간권.
function liveTrip(): CostableTrip {
  const date = new Date("2026-12-19T00:00:00Z");
  return {
    resortId: "yongpyong",
    selectedRecommendation: { score: 1, cost: { min: 1, max: 1, representative: 1, confidence: "confirmed", items: [] } satisfies CostEstimate },
    selectedRentalOptionId: null,
    selectedLiftTicketOptionId: null,
    visitDate: date,
    departureLocation: "seoul-gangnam",
    peopleCount: 2,
    transportType: "car",
    shuttleRouteId: null,
    shuttleStopId: null,
    tripDuration: "same_day",
    skillLevel: "beginner",
    rideType: "ski",
    ownsEquipment: false,
    ownsClothing: false,
    budgetMin: null,
    budgetMax: null,
    lodgingCostInput: null,
    liftTicketTimeSlot: "4h",
    skiPlan: parseTripSkiPlan(null, { visitDate: date, endDate: date, liftTicketTimeSlot: "4h", transportType: "car" })
  };
}

function liveCost(): CostEstimate {
  const live = withCurrentCost(liveTrip());
  return (live.selectedRecommendation as { cost: CostEstimate }).cost;
}

describe("cost warning wording", () => {
  it("uses the right topic particle instead of 은(는)", () => {
    const sentences = costWarningSentences(getCostWarning([
      { key: "transport", label: "자차 예상 교통비", confidence: "estimated" },
      { key: "lift_ticket", label: "리프트권", confidence: "estimated", referenceSeason: "2025-2026" }
    ]));
    expect(sentences).toContain("자차 예상 교통비는 추정치로 합산했어요. 실제 금액과 다를 수 있으니 예약 전에 다시 확인해 주세요.");
    expect(sentences).toContain("리프트권은 25/26 가격을 참고가로 합산했어요. 공식 가격이 게시되면 이 트립 금액도 자동으로 바뀌어요.");
    expect(sentences.join(" ")).not.toContain("은(는)");
  });

  it("renders the badge and note with correct particles", () => {
    const warning = getCostWarning([{ key: "transport", label: "자차 예상 교통비", confidence: "estimated" }]);
    const html = renderToStaticMarkup(createElement("div", null,
      createElement(CostWarningBadge, { warning }),
      createElement(CostWarningNote, { warning })
    ));
    expect(html).toContain("추정치 포함");
    expect(html).toContain("자차 예상 교통비는 추정치로 합산했어요");
    expect(html).not.toContain("은(는)");
  });
});

describe("cost warning on the overview screen", () => {
  it("shows no warning in the trip cost bar for a car trip now that transport is excluded", () => {
    const summary = summarizeBudget(liveCost(), { overrides: {}, extras: [] }, 2);
    expect(summary.costWarning.kind).toBeNull();
    expect(summary.total).toBe(290_000);
    const html = renderToStaticMarkup(
      <TripWorkspaceNav basePath="/trips/abc" activeView="overview" tasks={[]} costSummary={summary}>{null}</TripWorkspaceNav>
    );
    expect(html).toContain("지금까지 계산된 총액");
    expect(html).toContain("₩290,000");
    expect(html).toContain("공식가 기준");
    expect(html).not.toContain("추정치 포함");
  });

  it("shows '공식가 기준' in the cost bar when every price is confirmed but the user confirmed nothing", () => {
    const summary = summarizeBudget(
      { min: 100_000, max: 100_000, representative: 100_000, confidence: "confirmed", items: [{ key: "lift_ticket", label: "리프트권", representative: 100_000, confidence: "confirmed" }] },
      { overrides: {}, extras: [] },
      2
    );
    expect(summary.costWarning.kind).toBeNull();
    const html = renderToStaticMarkup(
      <TripWorkspaceNav basePath="/trips/abc" activeView="overview" tasks={[]} costSummary={summary}>{null}</TripWorkspaceNav>
    );
    expect(html).toContain("공식가 기준");
    expect(html).not.toContain("추정치 포함");
  });

  it("shows the badge and explanation in the dashboard on the overview screen", () => {
    // 대중교통인데 셔틀 노선을 고르지 않은 트립: 교통비가 합계에 못 들어가서 총액 옆에 한 줄이 뜬다.
    const date = new Date("2026-12-19T00:00:00Z");
    const transit = { ...liveTrip(), transportType: "public_transit" as const, skiPlan: parseTripSkiPlan(null, { visitDate: date, endDate: date, liftTicketTimeSlot: "4h", transportType: "public_transit" }) };
    const transitCost = (withCurrentCost(transit).selectedRecommendation as { cost: CostEstimate }).cost;
    const warning = getCostWarning(transitCost.items ?? []);
    expect(warning.kind).toBe("unavailable");
    const html = renderToStaticMarkup(createElement(TripDashboard, {
      trip: {
        resortId: transit.resortId,
        skiPlan: transit.skiPlan,
        selectedRentalOptionId: null,
        selectedLiftTicketOptionId: null,
        selectedRentalShopId: null,
        liftTicketTimeSlot: "4h",
        transportType: "public_transit",
        shuttleRouteId: null,
        shuttleStopId: null,
        lodgingName: null,
        lodgingUrl: null,
        tasks: []
      },
      basePath: "/trips/abc",
      costWarning: warning
    }));
    expect(html).toContain("일부 금액 미포함");
    expect(html).toContain("대중교통 교통비");
  });

  it("shows no warning in the dashboard for the live car trip", () => {
    const trip = liveTrip();
    const warning = getCostWarning(liveCost().items ?? []);
    expect(warning.kind).toBeNull();
    const html = renderToStaticMarkup(createElement(TripDashboard, {
      trip: {
        resortId: trip.resortId,
        skiPlan: trip.skiPlan,
        selectedRentalOptionId: null,
        selectedLiftTicketOptionId: null,
        selectedRentalShopId: null,
        liftTicketTimeSlot: "4h",
        transportType: "car",
        shuttleRouteId: null,
        shuttleStopId: null,
        lodgingName: null,
        lodgingUrl: null,
        tasks: []
      },
      basePath: "/trips/abc",
      costWarning: warning
    }));
    expect(html).not.toContain("추정치 포함");
    expect(html).not.toContain("예상 금액 포함");
    expect(html).not.toContain("일부 금액 미포함");
    expect(html).not.toContain("일부 가격 미확인");
  });

  it("carries the zero transport cost through summarizeTripCost, the source of the nav bar", () => {
    const summary = summarizeTripCost({ ...liveTrip(), budgetData: { overrides: {}, extras: [] }, splitCount: 2 });
    expect(summary?.costWarning.kind).toBeNull();
    expect(summary?.total).toBe(290_000);
  });
});

describe("trip cost wording: two axes", () => {
  it("shows a fresh trip as 직접확정 ₩0 and 미확정 ₩290,000 in the budget hero", () => {
    const cost = liveCost();
    const budget = { overrides: {}, extras: [] };
    const html = renderToStaticMarkup(createElement(BudgetHero, {
      totals: calculateTripBudget(cost, budget, 2),
      summary: summarizeBudget(cost, budget, 2),
      splitCount: 2,
      onSplitChange: () => {}
    }));
    expect(html).toContain("직접확정 ₩0");
    expect(html).toContain("미확정 ₩290,000");
    expect(html).toContain("직접확정은 내가 입력한 금액");
    expect(html).not.toContain("예상");
  });

  it("grows the 직접확정 chip when the user overrides an amount", () => {
    const cost = liveCost();
    const budget = { overrides: { lift_ticket: 158_000 }, extras: [] };
    const html = renderToStaticMarkup(createElement(BudgetHero, {
      totals: calculateTripBudget(cost, budget, 2),
      summary: summarizeBudget(cost, budget, 2),
      splitCount: 2,
      onSplitChange: () => {}
    }));
    expect(html).toContain("직접확정 ₩158,000");
    expect(html).toContain("미확정 ₩132,000");
  });

  it("shows '모두 직접확정' in the cost bar only when the user confirmed every amount", () => {
    const summary = summarizeBudget(
      { min: 100_000, max: 100_000, representative: 100_000, confidence: "confirmed", items: [{ key: "lift_ticket", label: "리프트권", representative: 100_000, confidence: "confirmed" }] },
      { overrides: { lift_ticket: 100_000 }, extras: [] },
      2
    );
    expect(summary.confirmedAmount).toBe(summary.total);
    const html = renderToStaticMarkup(
      <TripWorkspaceNav basePath="/trips/abc" activeView="overview" tasks={[]} costSummary={summary}>{null}</TripWorkspaceNav>
    );
    expect(html).toContain("모두 직접확정");
    expect(html).not.toContain("공식가 기준");
  });

  it("shows no fallback label in the cost bar for a ₩0 total", () => {
    const summary = summarizeBudget(
      { min: 0, max: 0, representative: 0, confidence: "confirmed", items: [] },
      { overrides: {}, extras: [] },
      2
    );
    expect(summary.total).toBe(0);
    const html = renderToStaticMarkup(
      <TripWorkspaceNav basePath="/trips/abc" activeView="overview" tasks={[]} costSummary={summary}>{null}</TripWorkspaceNav>
    );
    expect(html).toContain("₩0");
    expect(html).not.toContain("모두 직접확정");
    expect(html).not.toContain("공식가 기준");
  });
});

describe("cost allocation is the same on both screens", () => {
  it("overview (current cost) and budget (calculateTripBudget) split the same trip the same way", () => {
    const cost = liveCost();
    const budget = calculateTripBudget(cost, { overrides: {}, extras: [] }, 2);
    const byKey = new Map(budget.items.map(item => [item.key, item.amount]));
    expect(byKey.get("lift_ticket")).toBe(158_000);
    expect(byKey.get("rental")).toBe(132_000);
    // 자차 교통비는 0원 확정으로 합산된다. 참고 추정치는 합계에 안 들어간다.
    expect(byKey.get("transport")).toBe(0);
    expect(budget.total).toBe(290_000);
    // 두 화면 모두 같은 현재 가격 계산 결과를 쓰므로 배분이 갈릴 수 없다.
    // 스냅샷이 아닌 현재 가격으로 다시 계산한 항목과 정산 항목이 일치한다.
    expect(cost.items?.map(item => [item.key, item.representative ?? item.min ?? 0])).toEqual([
      ["lift_ticket", 158_000],
      ["rental", 132_000],
      ["transport", 0]
    ]);
    expect(cost.items?.find(item => item.key === "transport")?.referenceAmount).toBe(75_182);
  });
});
