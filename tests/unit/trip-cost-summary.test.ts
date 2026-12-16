import { describe, expect, it } from "vitest";
import { getCostWarning, summarizeBudget } from "@/lib/trip-cost-summary";
import type { CostEstimate } from "@/lib/types";

const cost: CostEstimate = {
  min: 150_000, max: 170_000, representative: 160_000, confidence: "estimated",
  items: [
    { key: "lift_ticket", label: "리프트권", representative: 100_000, confidence: "confirmed" },
    { key: "transport", label: "교통비", representative: 60_000, confidence: "estimated" }
  ]
};

describe("trip cost summary", () => {
  it("splits the total into reference and user-confirmed amounts", () => {
    const summary = summarizeBudget(cost, { overrides: { lift_ticket: 90_000 }, extras: [{ id: "meal", category: "meal", title: "저녁", amount: 10_000 }] }, 2);
    expect(summary).toEqual({ total: 160_000, perPerson: 80_000, splitCount: 2, confirmedAmount: 100_000, estimatedAmount: 60_000, referenceAmount: 0, unconfirmedAmount: 60_000, hasUnavailablePrice: false, costWarning: { kind: "estimated", unavailableLabels: [], referenceLabels: [], estimatedLabels: ["교통비"] } });
  });

  it("drops the warning for an item the user confirmed by overriding its amount", () => {
    const summary = summarizeBudget(cost, { overrides: { transport: 55_000 }, extras: [] }, 2);
    expect(summary.costWarning.kind).toBeNull();
    expect(summary.unconfirmedAmount).toBe(0);
  });

  it("treats everything as unconfirmed before the user confirms anything", () => {
    const summary = summarizeBudget(cost, { overrides: {}, extras: [] }, 3);
    expect(summary.estimatedAmount).toBe(160_000);
    expect(summary.confirmedAmount).toBe(0);
    expect(summary.referenceAmount).toBe(0);
    expect(summary.unconfirmedAmount).toBe(60_000);
    expect(summary.hasUnavailablePrice).toBe(false);
    expect(summary.perPerson).toBe(53_334);
  });

  it("counts only real 25/26 reference prices as reference, not every unconfirmed amount", () => {
    const referenceCost: CostEstimate = {
      ...cost,
      items: [
        { key: "lift_ticket", label: "리프트권", representative: 100_000, confidence: "estimated", referenceSeason: "2025-2026" },
        { key: "transport", label: "교통비", representative: 60_000, confidence: "estimated" }
      ]
    };
    const summary = summarizeBudget(referenceCost, { overrides: {}, extras: [] }, 2);
    expect(summary.referenceAmount).toBe(100_000);
    expect(summary.unconfirmedAmount).toBe(160_000);
    expect(summary.hasUnavailablePrice).toBe(false);
  });

  it("flags a missing price even though it adds nothing to the total", () => {
    const missingCost: CostEstimate = {
      ...cost,
      items: [...(cost.items ?? []), { key: "rental", label: "렌탈", confidence: "unavailable" }]
    };
    const summary = summarizeBudget(missingCost, { overrides: {}, extras: [] }, 2);
    expect(summary.hasUnavailablePrice).toBe(true);
    expect(summary.total).toBe(160_000);
  });

  it("warns about missing prices first, reference prices second, estimates third", () => {
    expect(getCostWarning([
      { key: "lift_ticket", label: "리프트권", confidence: "unavailable" },
      { key: "rental", label: "렌탈", confidence: "estimated", referenceSeason: "2025-2026" }
    ]).kind).toBe("unavailable");
    expect(getCostWarning([
      { key: "rental", label: "렌탈", confidence: "estimated", referenceSeason: "2025-2026" }
    ])).toEqual({ kind: "reference", unavailableLabels: [], referenceLabels: ["렌탈"], estimatedLabels: [] });
    expect(getCostWarning([
      { key: "transport", label: "교통비", confidence: "estimated" }
    ])).toEqual({ kind: "estimated", unavailableLabels: [], referenceLabels: [], estimatedLabels: ["교통비"] });
    expect(getCostWarning([
      { key: "rental", label: "렌탈", confidence: "estimated", referenceSeason: "2025-2026" },
      { key: "transport", label: "교통비", confidence: "estimated" }
    ]).kind).toBe("reference");
    expect(getCostWarning([
      { key: "lift_ticket", label: "리프트권", confidence: "confirmed" }
    ]).kind).toBeNull();
  });

  it("updates instantly when a selection changes the cost", () => {
    const withoutRental = summarizeBudget(cost, { overrides: {}, extras: [] }, 2);
    const withRental = summarizeBudget({ ...cost, items: [...(cost.items ?? []), { key: "rental", label: "렌탈", representative: 40_000, confidence: "estimated" }] }, { overrides: {}, extras: [] }, 2);
    expect(withRental.total - withoutRental.total).toBe(40_000);
  });
});
