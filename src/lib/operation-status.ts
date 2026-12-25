import type { OperationStatus } from "@/lib/types";

const statusLabels: Record<string, string> = { operating: "운영", season_pending: "오픈 예정", temporarily_closed: "임시 휴장", closed: "폐장", unknown: "확인 필요" };

export function operationStatusLabel(status: OperationStatus): string {
  return statusLabels[status] ?? status;
}

export function operationStatusTone(status: OperationStatus): "good" | "warn" | "neutral" {
  if (status === "operating") return "good";
  if (status === "unknown") return "neutral";
  return "warn";
}

export function operationNotice(status: OperationStatus, resortId?: string) {
  // 스키장별 안내: 재개·개장일이 미확정인 곳은 날짜를 단정하지 않는다.
  if (resortId === "jisan") return "12월 24일 개장했어요. 운영시간은 09:00–23:00이고, 오픈 슬로프는 1번·2번·뉴오렌지예요(뉴오렌지는 기상에 따라 바뀔 수 있어요).";
  if (resortId === "konjiam") return "12월 26일(토) 09:00 개장 예정이에요. 첫날은 익시오·씽큐2 슬로프를 09:00–24:00 운영해요(기상에 따라 바뀔 수 있어요).";
  if (resortId === "oakvalley") return "12월 24일 개장했어요. 현재 I슬로프만 운영 중이라 공식 사이트에서 슬로프 현황을 확인해 주세요.";
  if (status === "unknown") return "26/27 시즌 운영 공지를 아직 확인하지 못해 추천에서는 제외했어요. 아래 가격은 26/27 공식 요금표 기준이며, 예약 전 공식 사이트에서 운영 여부를 꼭 확인해 주세요.";
  if (status === "season_pending") return "이번 시즌 오픈 전이에요. 오픈 일정과 가격은 공식 사이트에서 확인해 주세요.";
  return "현재 운영하지 않는 스키장이에요. 공식 사이트에서 운영 여부를 확인해 주세요.";
}
