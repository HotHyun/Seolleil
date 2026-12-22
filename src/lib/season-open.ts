import { seasonOpenings, type SeasonOpening } from "@/data/season-openings";
import { getResort } from "@/data/resorts";
import type { SkiResort } from "@/lib/types";

const weekdayNames = ["일", "월", "화", "수", "목", "금", "토"];

export { todayKst } from "@/lib/kst-date";
import { todayKst } from "@/lib/kst-date";

export function getSeasonOpening(resortId: string | undefined, openings: SeasonOpening[] = seasonOpenings) {
  return resortId ? openings.find((item) => item.resortId === resortId) : undefined;
}

/** 스키장을 고른 상태면 오늘과 개장일 중 늦은 날, 아니면 오늘. */
export function earliestSelectableDate(resortId?: string, today: string = todayKst(), openings: SeasonOpening[] = seasonOpenings) {
  const open = getSeasonOpening(resortId, openings)?.openDate;
  return open && open > today ? open : today;
}

/** 방문 날짜가 개장일보다 이른 스키장인지. 개장일을 모르면 false. */
export function isBeforeOpening(resortId: string, visitDate: string, openings: SeasonOpening[] = seasonOpenings) {
  const open = getSeasonOpening(resortId, openings)?.openDate;
  return Boolean(open && visitDate && visitDate < open);
}

/** minDate 이상인 가장 가까운 토요일(minDate가 토요일이면 그날). */
export function nextSaturdayOnOrAfter(minDate: string) {
  const date = new Date(`${minDate}T00:00:00Z`);
  const add = (6 - date.getUTCDay() + 7) % 7;
  date.setUTCDate(date.getUTCDate() + add);
  return date.toISOString().slice(0, 10);
}

/** 날짜를 비워 둔 채 추천을 볼 때 계산에 쓰는 기본 방문 날짜. */
export function defaultVisitDate(today: string = todayKst()) {
  return nextSaturdayOnOrAfter(today);
}

export function formatOpenDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`);
  return `${parsed.getUTCMonth() + 1}/${parsed.getUTCDate()}(${weekdayNames[parsed.getUTCDay()]})`;
}

/** 선택 날짜 기준으로 아직 열지 않은 스키장 이름과 개장일. */
export function getNotYetOpenResorts(visitDate: string, openings: SeasonOpening[] = seasonOpenings) {
  if (!visitDate) return [];
  return openings
    .filter((item) => visitDate < item.openDate)
    .flatMap((item) => {
      const resort = getResort(item.resortId);
      return resort ? [{ resortId: item.resortId, name: resort.name, openDate: item.openDate, status: item.status }] : [];
    });
}

const undecidedOpeningLeadDays = 14;

/** 개장일이 미정인데 방문일이 2주 안이라 그때 열려 있을지 알 수 없는 스키장인지. */
export function isOpeningTooUncertain(resort: SkiResort, visitDate: string, today: string = todayKst()) {
  if (resort.operationStatus !== "season_pending" || getSeasonOpening(resort.id)) return false;
  const earliest = new Date(`${today}T00:00:00Z`);
  earliest.setUTCDate(earliest.getUTCDate() + undecidedOpeningLeadDays);
  return visitDate < earliest.toISOString().slice(0, 10);
}

/**
 * 운영 중이 아닌 스키장 옆에 붙이는 짧은 안내. 정적 페이지에 그대로 남으므로
 * 개장일이 지난 뒤에도 틀리지 않게 "예정" 대신 날짜만 쓴다. 운영 중이면 undefined.
 */
export function openingNote(resort: SkiResort, openings: SeasonOpening[] = seasonOpenings) {
  if (resort.operationStatus === "operating") return undefined;
  if (resort.operationStatus !== "season_pending") return "운영 확인 필요";
  const opening = getSeasonOpening(resort.id, openings);
  if (!opening) return "개장일 미정";
  return `${formatOpenDate(opening.openDate)} ${opening.status === "official" ? "개장" : "개장 목표"}`;
}

/** 아직 열지 않은 스키장에 붙이는 개장 안내. 운영 중이거나 공식 개장일이 됐으면 undefined. */
export function openingLabel(resort: SkiResort, openings: SeasonOpening[] = seasonOpenings, today: string = todayKst()) {
  if (resort.operationStatus !== "season_pending") return undefined;
  const opening = getSeasonOpening(resort.id, openings);
  if (!opening) return "개장일 미정";
  if (opening.openDate > today) return `${formatOpenDate(opening.openDate)} 개장 예정`;
  // 목표일은 날씨로 밀릴 수 있어 날짜가 지나도 열었다고 단정하지 않는다.
  return opening.status === "official" ? undefined : `${formatOpenDate(opening.openDate)} 개장 목표 · 공식 확인 필요`;
}
