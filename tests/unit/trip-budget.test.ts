import { describe, expect, it } from "vitest";
import { calculateTripBudget, parseTripBudget } from "@/lib/trip-budget";
import type { CostEstimate } from "@/lib/types";

const cost: CostEstimate = {
  min: 150_000, max: 170_000, representative: 160_000, confidence: "estimated",
  items: [
    { key: "lift_ticket", label: "리프트권", representative: 100_000, confidence: "confirmed" },
    { key: "transport", label: "교통비", representative: 60_000, confidence: "estimated" }
  ]
};

describe("trip budget", () => {
  it("uses confirmed overrides, extras and rounds an equal split upward", () => {
    const result = calculateTripBudget(cost, { overrides: { lift_ticket: 90_000 }, extras: [{ id: "meal", category: "meal", title: "저녁", amount: 31_001 }] }, 3);
    expect(result.total).toBe(181_001);
    expect(result.perPerson).toBe(60_334);
    expect(result.items[0].overridden).toBe(true);
  });

  it("drops malformed persisted entries", () => {
    expect(parseTripBudget({ overrides: { rental: -1 }, extras: [{ id: "", title: "", amount: -1 }] })).toEqual({ overrides: {}, extras: [] });
  });

  it("includes a confirmed cost even when the estimate has no matching item", () => {
    const result = calculateTripBudget(cost, { overrides: { lodging: 240_000 }, extras: [] }, 3);
    expect(result.items.find(item => item.key === "lodging")).toMatchObject({ amount: 240_000, overridden: true });
    expect(result.total).toBe(400_000);
  });

  it("keeps the reference season on items so totals can tell reference prices apart", () => {
    const result = calculateTripBudget({ ...cost, items: [...(cost.items ?? []), { key: "rental", label: "렌탈", representative: 40_000, confidence: "estimated", referenceSeason: "2025-2026" }] }, { overrides: {}, extras: [] }, 2);
    expect(result.items.find(item => item.key === "rental")).toMatchObject({ referenceSeason: "2025-2026" });
    expect(result.items.find(item => item.key === "lift_ticket")).toMatchObject({ referenceSeason: undefined });
  });
});
