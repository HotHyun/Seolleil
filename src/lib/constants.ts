import type { Priority, TimeSlot } from "@/lib/types";

export const CURRENT_SEASON = "2025-2026";
export const UPCOMING_SEASON = "2026-2027";
export const UPCOMING_SEASON_START = "2026-04-01";
export const UPCOMING_SEASON_END = "2027-03-31";
export const REFERENCE_PRICE_SEASON = "25/26 시즌";
export const CURRENT_SHUTTLE_SEASON = "26/27";
export const PREVIOUS_SHUTTLE_SEASON = "25/26";
export const UPCOMING_SHUTTLE_SEASON = "26/27";
export const SUPPORTED_PRICE_SEASONS = [CURRENT_SEASON, UPCOMING_SEASON] as const;

export const seasonRefreshPriority = [
  ["high1", "vivaldi", "yongpyong", "phoenix"],
  ["konjiam", "jisan", "elysian", "wellihilli", "alpensia"],
  ["oakvalley", "o2", "muju", "edenvalley"]
] as const;

export const priorityLabels: Record<Priority, string> = {
  close: "가까움",
  cheap: "저렴함",
  beginner: "초보 친화",
  night: "야간 가능",
  transport: "대중교통 편리",
  facilities: "시설 좋음",
  scale: "규모/코스",
  rental: "렌탈 편의"
};

export const timeSlotLabels: Record<TimeSlot, string> = {
  "2h": "2시간권",
  "3h": "3시간권",
  "4h": "4시간권",
  "5h": "5시간권",
  "6h": "6시간권",
  "7h": "7시간권",
  night: "야간권",
  full_day: "종일권",
  all: "전체"
};

/** 공식 의류 요금이 없어 합계에서 빠진 의류 렌탈 항목의 key. */
export const MISSING_CLOTHING_KEY = "rental_clothing";
