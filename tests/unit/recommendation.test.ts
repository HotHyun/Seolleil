import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resorts } from "@/data/resorts";
import { costTotalLabel, estimateTripCost, unpricedCostItems } from "@/lib/pricing";
import { getCategoryRecommendations, getRecommendations } from "@/lib/recommendation";
import { isOpeningTooUncertain, openingLabel } from "@/lib/season-open";
import { tripInput } from "../fixtures/trip-input";

describe("recommendation", () => {
  // 개장일 미정 스키장은 오늘과 방문일의 간격으로 거르므로 오늘을 고정한다.
  beforeEach(() => void vi.useFakeTimers({ now: new Date("2026-12-17T03:00:00Z") }));
  afterEach(() => void vi.useRealTimers());

  it("keeps a resort without a confirmed 26/27 operation notice out of recommendations", () => {
    expect(resorts.find((resort) => resort.id === "edenvalley")?.operationStatus).toBe("unknown");
    expect(getRecommendations(tripInput()).some((item) => item.resort.id === "edenvalley")).toBe(false);
  });

  it("returns open or opening resorts with explanations and cost", () => {
    // 26/27 개장일 이전 날짜는 아직 열지 않은 스키장이 빠지므로 시즌 중 날짜로 확인한다.
    const recommendations = getRecommendations(tripInput({ visitDate: "2027-01-09" }));

    expect(recommendations.length).toBeGreaterThan(3);
    expect(recommendations.every((item) => ["operating", "season_pending"].includes(item.resort.operationStatus))).toBe(true);
    expect(recommendations[0].reasons.length).toBeGreaterThanOrEqual(2);
    expect(recommendations[0].cost.representative).toBeGreaterThan(0);
  });

  it("includes opening-soon resorts by visit date and labels them", () => {
    const ids = (visitDate: string) => getRecommendations(tripInput({ visitDate })).map((item) => item.resort.id);
    const soon = ids("2026-12-19");
    for (const id of ["oakvalley", "konjiam", "jisan"]) expect(soon).not.toContain(id);
    const konjiam = resorts.find((resort) => resort.id === "konjiam")!;
    // 곤지암 개장일(12/26)이 공식 확정돼 미정 제외 대상이 아니다.
    expect(isOpeningTooUncertain(konjiam, "2026-12-30", "2026-12-17")).toBe(false);
    expect(ids("2027-01-16")).toEqual(expect.arrayContaining(["oakvalley", "konjiam", "jisan"]));
    expect(ids("2027-01-16")).toContain("muju"); // 12/22 재개장 확정 (2026-12-21)

    const label = (id: string, today?: string) => openingLabel(resorts.find((resort) => resort.id === id)!, undefined, today);
    // 지산·오크밸리는 12/24 개장 확인으로 operating, 곤지암은 12/26 개장 예정.
    expect(label("oakvalley")).toBeUndefined();
    expect(label("konjiam")).toBe("12/26(토) 개장 예정");
    expect(label("jisan")).toBeUndefined();
    expect(label("vivaldi")).toBeUndefined();
    expect(label("konjiam", "2026-12-26")).toBeUndefined();
  });

  it("does not let missing prices win on price or show as a total", () => {
    const input = tripInput({ priorities: ["cheap", "close", "beginner"], liftTicketTimeSlot: "4h" });
    const recommendations = getRecommendations(input);
    // 비발디는 4시간권을 팔지 않아 5시간권으로 계산하고, 공식 의류 요금만 빠진다.
    const vivaldi = recommendations.find((item) => item.resort.id === "vivaldi")!;
    expect(vivaldi.liftTicketTimeSlot).toBe("5h");
    expect(vivaldi.cost.representative).toBeGreaterThan(0);
    expect(unpricedCostItems(vivaldi.cost).map((item) => item.key)).toEqual(["rental_clothing"]);
    expect(costTotalLabel(vivaldi.cost)).toMatch(/^₩[\d,]+ · 의류 별도$/);
    expect(recommendations[0].resort.id).not.toBe("vivaldi");

    const cheap = getCategoryRecommendations(input).find((category) => category.id === "cheap")!;
    expect(cheap.recommendations.every((item) => unpricedCostItems(item.cost).length === 0)).toBe(true);

    const phoenix = estimateTripCost(resorts.find((resort) => resort.id === "phoenix")!, input);
    expect(costTotalLabel(phoenix)).toMatch(/ · 의류 별도$/);
    expect(phoenix.items.find((item) => item.key === "rental")?.representative).toBeGreaterThan(0);
  });

  it("keeps a night pass as unpriced instead of quoting a daytime pass", () => {
    const yongpyong = getRecommendations(tripInput({ visitDate: "2027-01-09", liftTicketTimeSlot: "night", priorities: ["night", "scale", "facilities"] })).find((item) => item.resort.id === "yongpyong")!;
    expect(yongpyong.liftTicketTimeSlot).toBe("night");
    expect(unpricedCostItems(yongpyong.cost).map((item) => item.label)).toEqual(["리프트권 · 야간권 가격 미확인"]);
  });

  it("still compares lift and rental prices when only the transit fare is unknown", () => {
    const categories = getCategoryRecommendations(tripInput({ transportType: "public_transit" }));
    expect(categories.some((category) => category.id === "cheap")).toBe(true);
  });

  it("filters out resorts without night ski when night is a priority", () => {
    const recommendations = getRecommendations(tripInput({ priorities: ["night", "close", "cheap"] }));

    expect(recommendations.every((item) => item.resort.nightSkiAvailable)).toBe(true);
  });

  it("produces category recommendations", () => {
    const categories = getCategoryRecommendations(tripInput());

    expect(categories.map((category) => category.label)).toEqual(
      expect.arrayContaining(["가까운 곳 TOP 3", "저렴한 곳 TOP 3", "초보 친화 TOP 3", "렌탈 편한 TOP 3"])
    );
    expect(categories.every((category) => category.recommendations.length <= 3)).toBe(true);
    expect(categories.every((category) => category.recommendations.length > 0)).toBe(true);
  });
});
