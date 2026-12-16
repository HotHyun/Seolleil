import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TripCostAndBooking } from "@/components/trip/trip-overview";
import { withCurrentCost, type CostableTrip } from "@/lib/trip-current-cost";
import { parseTripSkiPlan } from "@/lib/trip-ski-plan";
import type { CostEstimate } from "@/lib/types";

const staleCost: CostEstimate = { min: 1, max: 1, representative: 1, confidence: "confirmed", items: [] };

function trip(resortId: string, visitDate: string, liftTicketTimeSlot: "4h" | "6h"): CostableTrip {
  const date = new Date(`${visitDate}T00:00:00Z`);
  return {
    resortId,
    selectedRecommendation: { score: 1, cost: staleCost },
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
    liftTicketTimeSlot,
    skiPlan: parseTripSkiPlan(null, { visitDate: date, endDate: date, liftTicketTimeSlot, transportType: "car" })
  };
}

function render(resortId: string, visitDate: string, liftTicketTimeSlot: "4h" | "6h", edit?: (value: CostableTrip) => void) {
  const current = trip(resortId, visitDate, liftTicketTimeSlot);
  edit?.(current);
  const live = withCurrentCost(current);
  return renderToStaticMarkup(createElement(TripCostAndBooking, { trip: live }));
}

describe("trip cost warning badge", () => {
  it("shows '참고가 포함' when a cost item is a 25/26 reference price", () => {
    const html = render("edenvalley", "2027-01-16", "4h", (current) => {
      current.skiPlan = {
        ...current.skiPlan,
        days: [{ ...current.skiPlan.days[0], liftTicketOptionId: "edenvalley-kk-176524732-lift-4h-weekend-26-27" }]
      };
    });
    expect(html).toContain("참고가 포함");
    expect(html).not.toContain("일부 가격 미확인");
  });

  it("shows '일부 가격 미확인' when a lift slot is not sold on that date", () => {
    const html = render("vivaldi", "2026-12-20", "4h");
    expect(html).toContain("일부 가격 미확인");
  });

  it("shows no warning when every priced item is a confirmed 26/27 price", () => {
    const html = render("yongpyong", "2026-12-20", "6h");
    expect(html).not.toContain("일부 가격 미확인");
    expect(html).not.toContain("참고가 포함");
  });
});
