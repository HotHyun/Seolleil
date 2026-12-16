import type { TripInput } from "@/lib/types";

export function tripInput(overrides: Partial<TripInput> = {}): TripInput {
  return {
    // 26/27 시즌 중 토요일. 이전 기본값 2026-01-10은 25/26 시즌 날짜라
    // 26/27 개장일 이전이 되어 추천 하드필터에서 운영 스키장이 남지 않았다.
    visitDate: "2027-01-09",
    departureLocation: "seoul-gangnam",
    peopleCount: 2,
    tripDuration: "same_day",
    skillLevel: "beginner",
    rideType: "ski",
    ownsEquipment: false,
    ownsClothing: false,
    transportType: "car",
    budgetMin: 100000,
    budgetMax: 260000,
    priorities: ["beginner", "close", "rental"],
    liftTicketTimeSlot: "4h",
    ...overrides
  };
}
