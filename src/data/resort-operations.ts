// 26/27 시즌 스키장별 운영 현황 스냅샷. 운영표 페이지(/guides/operations)의 데이터 출처.
// - "실시간"이 아니라 마지막 확인 날짜 기준 스냅샷이다. 크롤링하지 않는다.
//   이 파일의 값을 갱신하고 재배포하면 표도 함께 갱신된다.
// - 확정된 값만 넣는다. 확인되지 않은 값은 openSlopes null / nightStatus "pending"으로 두고
//   표에는 "확인 중"으로 표시한다. 숫자를 지어내지 않는다.
// - 오픈 슬로프 수: 2026-12-25 공식 현황판·공지 재확인 기준 (전수 점검).
//   하이원·비발디는 기존 면수가 틀렸음이 확인됐으나 전체 면수를 공식 출처로 확정하지 못해
//   openSlopes를 null(확인 중)로 두고 확인된 슬로프만 비고에 적었다.
//   알펜시아(12/18 확인)·오투(12/14 확인)는 현황판 판독이 안 돼 기존 값을 유지했다.
//   휘닉스는 공식 운영 안내 공지의 계획표 기준이다(당일 현황판 판독 불가).
// - 운영·야간 상태: 2026-12-25 공식 출처 전수 재확인 기준.
//   무주 12/25–27 자정 운영, 엘리시안 12/24–26 심야 연장(02:00까지), 웰리힐리 12/25·26 심야(24:00까지) 반영.
// - 야간 상태는 "당일 야간 운영 여부" 기준이다. resorts.ts의 nightSkiAvailable(시설 유무)과
//   다르다. 휴장·미개장 리조트는 야간도 미운영이다.
// - 운영 상태(operationStatus) 자체는 resorts.ts에서 가져오고, 이 파일은 슬로프 수와
//   야간 운영 여부만 보완한다.

export type NightOperationStatus = "operating" | "daytime_only" | "pending" | "not_operating";

export const nightOperationLabels: Record<NightOperationStatus, string> = {
  operating: "야간 운영",
  daytime_only: "주간만",
  pending: "확인 중",
  not_operating: "미운영"
};

export type ResortOperation = {
  resortId: string;
  /** 현재 오픈한 슬로프 수. 확인되지 않았으면 null(표에 "확인 중"). 미개장·휴장은 0. */
  openSlopes: number | null;
  /** 오픈 슬로프 부가 설명. 예: "발라드 1면" */
  openSlopesNote?: string;
  nightStatus: NightOperationStatus;
  /** 야간 운영 시간대 (operating일 때만). 예: "18:00–22:00" */
  nightHours?: string;
  /** 야간 관련 부가 설명. 예: "12/25부터 심야 23:40까지" */
  nightNote?: string;
  /** 운영 상태 부가 설명. 예: "12/24 개장 목표" */
  note?: string;
  /** 값의 출처. */
  source: string;
};

/** 운영·야간 상태 마지막 확인일. */
export const resortOperationsCheckedAt = "2026-12-25";
/** 오픈 슬로프 수 마지막 확인일. */
export const resortSlopesCheckedAt = "2026-12-25";

export const resortOperations: ResortOperation[] = [
  {
    resortId: "konjiam",
    openSlopes: 0,
    nightStatus: "not_operating",
    note: "12/26(토) 개장 예정 — 익시오·씽큐2 09:00–24:00 (정설 18:00–19:00), 12/27 그램 추가 오픈 예정",
    source: "곤지암리조트 공식 공지(2026-12-22) 26/27 시즌 개장 안내 (2026-12-25 확인)"
  },
  {
    resortId: "jisan",
    openSlopes: 3,
    openSlopesNote: "1번·2번·뉴오렌지 (뉴오렌지는 기상에 따라 변경 가능)",
    nightStatus: "operating",
    nightHours: "18:30–23:00",
    nightNote: "12/24(목) 개장일부터 운영 09:00–23:00 · 정설 17:00–18:30",
    note: "12/24(목) 개장 — 오픈 리프트 레몬·오렌지·뉴오렌지",
    source: "지산 포레스트 리조트 공식 2026/27 시즌 개장 안내 + 12/24 개장 확인"
  },
  {
    resortId: "vivaldi",
    openSlopes: null,
    openSlopesNote: "블루스·발라드·재즈 운영 확인 (12/25 현황판), 전체 면수는 확인 중",
    nightStatus: "operating",
    nightHours: "19:00–23:00",
    nightNote: "심야 23:00–익일 03:00 (12/23부터, 월요일 밤 심야 미운영) · 주간 09:00–17:30",
    source: "비발디파크 공식 슬로프 현황판 (2026-12-25 확인) + 공식 일일 운영표 (2026-12-20 확인)"
  },
  {
    resortId: "elysian",
    openSlopes: 3,
    openSlopesNote: "팬더·래빗·드래곤/래빗",
    nightStatus: "operating",
    nightHours: "18:30–02:00",
    nightNote: "12/24–26 심야 연장으로 00:00–02:00까지 운영 (12/25 현황판 확인)",
    source: "엘리시안 강촌 공식 슬로프 현황판 (2026-12-25 확인, 팬더·래빗·드래곤/래빗 전 시간대 OPEN)"
  },
  {
    resortId: "phoenix",
    openSlopes: 5,
    openSlopesNote: "호크1·스패로우·챔피언·펭귄·환타지 (12/23~ 계획, 기상·현장 상황에 따라 변경 가능)",
    nightStatus: "operating",
    nightHours: "18:00–23:40",
    nightNote: "야간 18:00–22:00 + 심야 12/25·26, 1/1·2, 1/8·9, 1/15·16, 1/22·23, 1/29·30, 2/5·6, 2/12·13, 2/19·20 금·토 23:40까지 (호크1·펭귄, 12/31 목 미운영)",
    source: "휘닉스 스노우파크 공식 26/27 운영 안내 공지 (2026-12-18 확인, 12/25 계획표 재확인)"
  },
  {
    resortId: "yongpyong",
    openSlopes: 7,
    openSlopesNote: "옐로우·뉴옐로우·메가그린·핑크·레드파라다이스·뉴레드·레드",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "12/4부터 야간 운영",
    source: "모나용평 공식 슬로프 오픈 현황판 (2026-12-25 확인)"
  },
  {
    resortId: "high1",
    openSlopes: null,
    openSlopesNote: "제우스 Ⅲ·Ⅲ-1 주간·야간 운영 확인 (12/25), 전체 면수는 확인 중",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "12/12–2/28 야간 운영",
    source: "하이원리조트 공식 슬로프 현황판 (2026-12-25 확인) + 공식 공지 (2026-12-07)"
  },
  {
    resortId: "wellihilli",
    openSlopes: 3,
    openSlopesNote: "B2·D1(델타)·D+",
    nightStatus: "operating",
    nightHours: "18:30–22:00",
    nightNote: "12/25·26은 심야 22:00–24:00 추가 운영",
    source: "웰리힐리파크 공식 오픈 슬로프·운영일정 (2026-12-25 확인)"
  },
  {
    resortId: "oakvalley",
    openSlopes: 1,
    openSlopesNote: "I슬로프만 운영 (축소 운영)",
    nightStatus: "operating",
    nightHours: "18:30–22:00 · 야간 연장 18:30–23:00",
    note: "12/24(목) 개장 — I슬로프만 운영",
    nightNote: "야간 연장은 12/25~2/6 매주 금·토, 추가 운영 12/24·12/31 — 12/25(금)은 23:00까지",
    source: "오크밸리 공식 슬로프/리프트 페이지 + 12/24 개장 확인"
  },
  {
    resortId: "alpensia",
    openSlopes: 1,
    openSlopesNote: "알파",
    nightStatus: "operating",
    nightHours: "18:30–21:30",
    nightNote: "야간 12/19~2/13 운영 · 주간은 3/7까지 전 기간",
    note: "12/12 재개장 후 운영 중. 알파 1면 운영(2026-12-18 확인).",
    source: "알펜시아리조트 공식 안내 + 12/18 운영 확인"
  },
  {
    resortId: "o2",
    openSlopes: 2,
    openSlopesNote: "드림1·글로리2",
    nightStatus: "operating",
    nightHours: "18:00–21:30",
    nightNote: "금·토·공휴일 전날만 야간 운영 (12/18부터)",
    note: "슬로프 2면은 12/14 확인 기준이에요. 야간은 12/18(금)부터 시작.",
    source: "오투리조트 공식 요금표·안내 + 12/18 운영 확인"
  },
  {
    resortId: "muju",
    openSlopes: 2,
    openSlopesNote: "스피츠 하단·커넥션 (이스턴 하단 12/26 18:00, 이스턴 상단 12/27 12:00 추가 오픈 예정)",
    nightStatus: "operating",
    nightHours: "18:00–24:00",
    nightNote: "12/25(금)~12/27(일)은 07:00–24:00 운영(야간 18:00–22:00 + 자정 22:00–24:00). 12/22 재개장일은 12:00 스피츠 하단, 18:00 커넥션 오픈, 22:00 종료.",
    note: "12/22(화) 재개장 (12/6부터 임시 휴장 후)",
    source: "무주덕유산리조트 공식 현장소식 (2026-12-25 확인) · 공식 인스타그램(@mdysresort_official) 재개장·추가 오픈 안내 (2026-12-21·25 확인)"
  },
  {
    resortId: "edenvalley",
    openSlopes: 0,
    nightStatus: "not_operating",
    note: "미개장 — 오픈일 미정 (추후 공지)",
    source: "에덴밸리리조트 공식 홈페이지 공지란 (2026-12-25 확인, 26/27 개장 공지 없음)"
  }
];

/** 날짜가 있는 운영 안내. 크리스마스 이후에는 새 안내로 교체하거나 삭제한다. */
export const christmasOperationsNotice = {
  date: "2026-12-25",
  dateLabel: "2026년 12월 25일(금) 크리스마스",
  checkedAt: "2026-12-25",
  operatingCount: 11,
  closedCount: 2,
  points: [
    "13곳 중 11곳 운영, 2곳 미운영 — 곤지암(12/26 개장 예정)·에덴밸리(미개장)는 크리스마스 당일 문을 닫아요. 무주는 12/22(화) 재개장했고, 지산·오크밸리는 12/24(목) 개장했어요.",
    "운영 11곳 모두 12/25(금) 야간 운영. 22:00를 넘기는 곳: 비발디(심야 익일 03:00까지), 엘리시안(02:00까지), 무주·웰리힐리(24:00까지), 휘닉스(23:40까지), 오크밸리·지산(23:00까지).",
    "오투는 12/25(금) 야간 운영 (18:00–21:30).",
    "오크밸리는 I슬로프만 축소 운영 중이에요. 야간 연장은 금·토 23:00까지예요."
  ]
};
