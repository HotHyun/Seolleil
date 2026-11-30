import { describe, expect, it } from "vitest";
import { resorts } from "@/data/resorts";
import { getCategoryRecommendations, getRecommendations } from "@/lib/recommendation";
import { tripInput } from "../fixtures/trip-input";

describe("recommendation", () => {
  it("keeps a resort without a confirmed 26/27 operation notice out of recommendations", () => {
    expect(resorts.find((resort) => resort.id === "edenvalley")?.operationStatus).toBe("unknown");
    expect(getRecommendations(tripInput()).some((item) => item.resort.id === "edenvalley")).toBe(false);
  });

  it("returns operating resorts with explanations and cost", () => {
    // 26/27 개장일 이전 날짜는 아직 열지 않은 스키장이 빠지므로 시즌 중 날짜로 확인한다.
    const recommendations = getRecommendations(tripInput({ visitDate: "2027-01-09" }));

    expect(recommendations.length).toBeGreaterThan(3);
    expect(recommendations.every((item) => item.resort.operationStatus === "operating")).toBe(true);
    expect(recommendations[0].reasons.length).toBeGreaterThanOrEqual(2);
    expect(recommendations[0].cost.representative).toBeGreaterThan(0);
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
