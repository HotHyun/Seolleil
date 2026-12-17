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
  if (resortId === "muju") return "12월 6일부터 기상 사정으로 임시 휴장 중이에요. 12월 26일 재개 예정이라는 안내가 있지만 확정되지 않았어요. 출발 전 공식 사이트에서 운영 여부를 꼭 확인해 주세요.";
  if (resortId === "konjiam") return "가뭄과 고온으로 개장이 연기됐어요. 개장일이 아직 정해지지 않았고 제설 작업 중이에요. 공식 사이트에서 개장 공지를 확인해 주세요.";
  if (resortId === "oakvalley") return "12월 24일 개장 예정이에요. 공식 사이트에서 개장 공지를 확인해 주세요.";
  if (status === "unknown") return "26/27 시즌 운영 공지를 아직 확인하지 못해 추천에서는 제외했어요. 아래 가격은 26/27 공식 요금표 기준이며, 예약 전 공식 사이트에서 운영 여부를 꼭 확인해 주세요.";
  if (status === "season_pending") return "이번 시즌 오픈 전이에요. 오픈 일정과 가격은 공식 사이트에서 확인해 주세요.";
  return "현재 운영하지 않는 스키장이에요. 공식 사이트에서 운영 여부를 확인해 주세요.";
}
