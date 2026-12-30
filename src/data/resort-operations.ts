// 26/27 시즌 스키장별 운영 현황 스냅샷. 운영표 페이지(/guides/operations)의 데이터 출처.
// - "실시간"이 아니라 마지막 확인 날짜 기준 스냅샷이다. 크롤링하지 않는다.
//   이 파일의 값을 갱신하고 재배포하면 표도 함께 갱신된다.
// - 확정된 값만 넣는다. 확인되지 않은 값은 openSlopes null / nightStatus "pending"으로 두고
//   표에는 "확인 중"으로 표시한다. 숫자를 지어내지 않는다.
// - 오픈 슬로프 수·운영·야간 상태: 2026-12-30 공식 출처 전수 재확인 기준.
//   13곳 전부 운영 중. 에덴밸리는 리조트 홈페이지 개장 공지가 없어 직영 스키학교
//   공식 안내(12/27 "12/30 10시 개장 확정", 베이직 1면)를 근거로 operating 전환했다.
//   비발디는 전체 면수를 공식 출처로 확정하지 못해 openSlopes를 null(확인 중)로 뒀다.
//   휘닉스·하이원·알펜시아·웰리힐리 면수는 공식 개장 안내·계획표 기준이다(당일 현황판 전수 대조 불가).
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
export const resortOperationsCheckedAt = "2026-12-30";
/** 오픈 슬로프 수 마지막 확인일. */
export const resortSlopesCheckedAt = "2026-12-30";

export const resortOperations: ResortOperation[] = [
  {
    resortId: "konjiam",
    openSlopes: 4,
    openSlopesNote: "익시오·씽큐2·그램·씽큐1 (씽큐1은 12/30 19:00부터)",
    nightStatus: "operating",
    nightHours: "08:00–익일 01:00",
    nightNote: "주말·공휴일은 07:00 시작 · 정설 18:00–19:00 전 슬로프 CLOSE",
    note: "12/26(토) 개장",
    source: "곤지암리조트 공식 운영시간 페이지 + 씽큐1 조기 오픈 공지 (2026-12-30 확인)"
  },
  {
    resortId: "jisan",
    openSlopes: 5,
    openSlopesNote: "1-1번·1번·2번·뉴오렌지·5번",
    nightStatus: "operating",
    nightHours: "18:30–익일 02:00",
    nightNote: "12/30 심야 23:00–02:00 운영 · 운영 09:00–익일 02:00, 정설 17:00–18:30",
    note: "12/24(목) 개장",
    source: "지산 포레스트 리조트 공식 슬로프 운영 안내(12/30) + 시즌 영업 일정 (2026-12-30 확인)"
  },
  {
    resortId: "vivaldi",
    openSlopes: null,
    openSlopesNote: "블루스·발라드·재즈 운영 확인 (12/25 현황판), 전체 면수는 확인 중",
    nightStatus: "operating",
    nightHours: "19:00–익일 03:00",
    nightNote: "야간 19:00–23:00 + 심야 23:00–익일 03:00 (12/29–31 운영, 월요일 밤 심야 미운영) · 주간 09:00–17:30",
    source: "비발디파크 공식 안내 (2026-12-30 확인) + 공식 슬로프 현황판 (2026-12-25 확인)"
  },
  {
    resortId: "elysian",
    openSlopes: 5,
    openSlopesNote: "팬더·래빗·제브라 하단·드래곤·디어 (디어 12/30 오픈)",
    nightStatus: "operating",
    nightHours: "18:30–24:00",
    nightNote: "심야 02:00까지는 12/24–26·12/31–1/2, 12/27–30은 24:00 종료",
    source: "엘리시안 강촌 공식 인스타그램 디어 오픈·12월 운영 안내 (2026-12-30 확인)"
  },
  {
    resortId: "phoenix",
    openSlopes: 6,
    openSlopesNote: "호크1·스패로우·챔피언·펭귄·환타지·파노라마 (12/26~ 계획, 기상·현장 상황에 따라 변경 가능)",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "심야 22:00–23:40은 금·토만 (호크1·펭귄, 12/31 목 미운영) · 정설 16:00–18:00",
    source: "휘닉스 스노우파크 공식 26/27 운영 안내 공지 (2026-12-30 확인)"
  },
  {
    resortId: "yongpyong",
    openSlopes: 10,
    openSlopesNote: "옐로우·뉴옐로우·메가그린·핑크·골드파라다이스·레드파라다이스·레드골드브릿지·골드밸리·뉴레드·레드",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "골드파라다이스·골드밸리는 야간 21:30 마감",
    source: "모나용평 공식 슬로프 오픈 현황판 (2026-12-30 확인)"
  },
  {
    resortId: "high1",
    openSlopes: 5,
    openSlopesNote: "제우스Ⅲ·제우스Ⅲ-1·아테나Ⅲ·아테나Ⅱ·아폴로Ⅵ (아폴로Ⅵ는 주간만)",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "12/12부터 야간 운영",
    source: "하이원리조트 공식 슬로프 개장 현황 안내 (2026-12-30 확인)"
  },
  {
    resortId: "wellihilli",
    openSlopes: 5,
    openSlopesNote: "B2·D1(델타)·D+·C5·A2 (A2는 12/30 09:00 오픈 안내, 스노우파크 운영)",
    nightStatus: "operating",
    nightHours: "18:30–22:00",
    nightNote: "심야 22:00–24:00은 12/25·26만 · 12/31은 연말행사 관계로 23:30까지",
    source: "웰리힐리파크 공식 추가 슬로프 오픈 안내·운영일정 (2026-12-30 확인)"
  },
  {
    resortId: "oakvalley",
    openSlopes: 1,
    openSlopesNote: "I슬로프만 운영 (축소 운영)",
    nightStatus: "operating",
    nightHours: "18:30–22:00",
    note: "12/24(목) 개장 — I슬로프만 운영",
    nightNote: "야간 연장 22:00–23:00은 12/25~2/6 매주 금·토와 12/24·12/31",
    source: "오크밸리 공식 슬로프 현황판 (2026-12-30 확인)"
  },
  {
    resortId: "alpensia",
    openSlopes: 3,
    openSlopesNote: "알파·브라보·에코 (브라보 12/24, 에코 12/29 오픈 안내 · 델타는 12/31 오픈 예정)",
    nightStatus: "operating",
    nightHours: "18:30–21:30",
    nightNote: "야간 12/19~2/13 운영 · 주간은 3/7까지 전 기간",
    note: "12/12 재개장 후 운영 중",
    source: "알펜시아리조트 공식 인스타그램 슬로프 오픈 안내 (2026-12-30 확인)"
  },
  {
    resortId: "o2",
    openSlopes: 4,
    openSlopesNote: "드림1·드림2·해피·글로리2 (해피 12/23, 드림2 12/29 오픈)",
    nightStatus: "daytime_only",
    nightNote: "야간 18:00–21:30은 금·토·공휴일 전날만 — 12/30(수)은 야간 없음",
    source: "오투리조트 공식 슬로프 오픈현황판·요금 안내 (2026-12-30 확인)"
  },
  {
    resortId: "muju",
    openSlopes: 6,
    openSlopesNote: "레이더스 하단·이스턴 상단·이스턴 하단·루키힐·커넥션·스피츠 하단 (레이더스 하단 12/30 오픈, 스키학교 강습장 별도)",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "12/30 운영 09:00–22:00, 정설 16:00–18:00 (자정 운영은 12/25–27만)",
    note: "12/22(화) 재개장 (12/6부터 임시 휴장 후)",
    source: "무주덕유산리조트 공식 현장소식 (2026-12-30 09:00 기준 확인)"
  },
  {
    resortId: "edenvalley",
    openSlopes: 1,
    openSlopesNote: "베이직 (눈썰매장 함께 오픈 · 우라누스 1/1, 주피터 1/8 오픈 예정)",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "운영 10:00–22:00, 정설 16:30–18:00",
    note: "12/30(수) 10:00 개장",
    source: "에덴밸리 직영 스키학교 공식 개장 확정 안내 (2026-12-27 게시, 2026-12-30 확인 · 리조트 홈페이지 공지는 없음)"
  }
];

/** 날짜가 있는 운영 안내. 날짜가 지나면 새 안내로 교체하거나 삭제한다. */
export const currentOperationsNotice = {
  date: "2026-12-30",
  dateLabel: "2026년 12월 30일(수) 운영 안내",
  checkedAt: "2026-12-30",
  operatingCount: 13,
  closedCount: 0,
  points: [
    "스키장 13곳이 전부 운영 중이에요. 에덴밸리는 12/30 10:00 베이직 슬로프와 눈썰매장으로 개장했고, 우라누스는 1/1, 주피터는 1/8 오픈 예정이에요.",
    "오늘 추가 오픈: 곤지암 씽큐1(19:00부터 4면), 엘리시안 디어(5면), 웰리힐리 A2(5면), 무주 레이더스 하단(6면). 모나 용평은 10면이에요.",
    "오늘 심야까지 여는 곳: 비발디(익일 03:00), 지산(익일 02:00), 곤지암(익일 01:00). 오투는 오늘 야간 운영이 없어요.",
    "날씨·제설에 따라 당일 운영이 바뀔 수 있으니 출발 전 공식 현황을 확인해 주세요."
  ]
};
