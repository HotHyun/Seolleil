// 26/27 시즌 스키장별 운영 현황 스냅샷. 운영표 페이지(/guides/operations)의 데이터 출처.
// - "실시간"이 아니라 마지막 확인 날짜 기준 스냅샷이다. 크롤링하지 않는다.
//   이 파일의 값을 갱신하고 재배포하면 표도 함께 갱신된다.
// - 확정된 값만 넣는다. 확인되지 않은 값은 openSlopes null / nightStatus "pending"으로 두고
//   표에는 "확인 중"으로 표시한다. 숫자를 지어내지 않는다.
// - 오픈 슬로프 수·운영·야간 상태: 2027-01-03 공식 현황 전수 확인 기준. 13곳 전부 운영 중.
//   비발디 8면·알펜시아 4면·에덴밸리 3면은 2027-01-03 공식 현황으로 확정했다.
//   지산·하이원 면수는 기존 공식 목록에 공식 추가 오픈 안내를 더한 누적 기준이고,
//   엘리시안·무주·웰리힐리·오크밸리는 12/30~1/2자 공식 현황판·현장소식이 최신이었다.
// - openSlopes는 오픈 완료 면수(주간 최대치에 가까움)다. 야간·심야에는 일부 슬로프만
//   운영하므로, 야간에 탈 수 있는 면수는 이 값보다 적을 수 있다.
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
export const resortOperationsCheckedAt = "2027-01-03";
/** 오픈 슬로프 수 마지막 확인일. */
export const resortSlopesCheckedAt = "2027-01-03";

export const resortOperations: ResortOperation[] = [
  {
    resortId: "konjiam",
    openSlopes: 5,
    openSlopesNote: "그램·익시오·씽큐1·씽큐2·홈봇1/2",
    nightStatus: "operating",
    nightHours: "08:00–익일 01:00",
    nightNote: "주말·공휴일은 07:00 시작 · 정설 18:00–19:00 전 슬로프 CLOSE",
    note: "12/26(토) 개장",
    source: "곤지암리조트 공식 슬로프 현황판·운영시간 페이지 (2027-01-03 확인)"
  },
  {
    resortId: "jisan",
    openSlopes: 6,
    openSlopesNote: "1-1번·1번·2번·뉴오렌지·5번·7번 (7번은 1/2 18:30 오픈)",
    nightStatus: "operating",
    nightHours: "18:30–익일 02:00",
    nightNote: "야간 18:30–23:00 + 심야 23:00–익일 02:00 (12/30부터 운영 안내) · 정설 17:00–18:30",
    note: "12/24(목) 개장",
    source: "지산 포레스트 리조트 공식 슬로프 운영 안내(12/30) + 공식 인스타그램 7번 오픈 안내 (2027-01-03 확인)"
  },
  {
    resortId: "vivaldi",
    openSlopes: 8,
    openSlopesNote: "블루스·발라드·재즈·클래식·레게·펑키·테크노1·테크노2",
    nightStatus: "operating",
    nightHours: "19:00–익일 03:00",
    nightNote: "야간 19:00–23:00 + 심야 23:00–익일 03:00 (1/3 운영, 월요일 밤 심야 미운영) · 주간 09:00–17:30",
    source: "비발디파크 공식 운영상황 (2027-01-03 공식 현황 확인)"
  },
  {
    resortId: "elysian",
    openSlopes: 5,
    openSlopesNote: "팬더·래빗·제브라 하단·드래곤·디어 (12/30 공식 목록)",
    nightStatus: "operating",
    nightHours: "18:30–24:00",
    nightNote: "심야 02:00까지 연장은 날짜별 공지 확인",
    source: "엘리시안 강촌 공식 인스타그램 디어 오픈 안내 (2026-12-30 게시, 2027-01-03 확인)"
  },
  {
    resortId: "phoenix",
    openSlopes: 8,
    openSlopesNote: "호크1·스패로우·챔피언·펭귄·환타지·파노라마·슬로프스타일·키위 (공식 공지 1/3 행, 기상·현장 상황에 따라 변경 가능)",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "심야 22:00–23:40은 금·토만 — 1/3(일)은 심야 없음 · 정설 16:00–18:00",
    source: "휘닉스 스노우파크 공식 26/27 운영 안내 공지 (2027-01-03 확인)"
  },
  {
    resortId: "yongpyong",
    openSlopes: 10,
    openSlopesNote: "옐로우·뉴옐로우·메가그린·핑크·골드파라다이스·레드파라다이스·레드골드브릿지·골드밸리·뉴레드·레드",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "골드파라다이스는 야간 미운영, 골드밸리는 야간 21:30 마감",
    source: "모나용평 공식 슬로프 오픈 현황판 (2027-01-03 확인)"
  },
  {
    resortId: "high1",
    openSlopes: 7,
    openSlopesNote: "제우스Ⅲ·제우스Ⅲ-1·아테나Ⅲ·아테나Ⅱ·아폴로Ⅵ(주간만)·아폴로Ⅰ·제우스Ⅱ (아폴로Ⅰ 12/30, 제우스Ⅱ 12/31 오픈)",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "12/12부터 야간 운영",
    source: "하이원리조트 공식 슬로프 개장 현황(12/30) + 공식 인스타그램 아폴로1·제우스2 오픈 안내 (2027-01-03 확인)"
  },
  {
    resortId: "wellihilli",
    openSlopes: 5,
    openSlopesNote: "A2·B2·C5·D1·D+ (스노우파크 운영)",
    nightStatus: "operating",
    nightHours: "18:30–22:00",
    nightNote: "C5만 야간 21:00 종료",
    source: "웰리힐리파크 공식 오픈 슬로프 현황판 (2027-01-02 기준, 2027-01-03 확인)"
  },
  {
    resortId: "oakvalley",
    openSlopes: 2,
    openSlopesNote: "I·G 슬로프 운영",
    nightStatus: "operating",
    nightHours: "18:30–22:00",
    nightNote: "주말 야간연장 22:00–23:00",
    note: "12/24(목) 개장",
    source: "오크밸리 공식 슬로프 현황판·요금 안내 (2027-01-02 기준, 2027-01-03 확인)"
  },
  {
    resortId: "alpensia",
    openSlopes: 4,
    openSlopesNote: "알파·브라보·델타·에코",
    nightStatus: "operating",
    nightHours: "18:30–21:30",
    nightNote: "야간 12/19~2/13 운영 · 주간은 3/7까지 전 기간",
    note: "12/12 재개장 후 운영 중",
    source: "알펜시아리조트 공식 현황 (2027-01-03 공식 현황 확인)"
  },
  {
    resortId: "o2",
    openSlopes: 5,
    openSlopesNote: "드림1·드림2·해피·글로리2·패션2 (패션2는 1/1 오픈, 주간만)",
    nightStatus: "daytime_only",
    nightNote: "야간 18:00–21:30은 금·토·공휴일만 — 1/3(일)은 야간 없음",
    source: "오투리조트 공식 슬로프 오픈현황판 + 공식 인스타그램 패션2 오픈 안내 (2027-01-03 확인)"
  },
  {
    resortId: "muju",
    openSlopes: 8,
    openSlopesNote: "레이더스 하단·이스턴 상단·이스턴 하단·루키힐·커넥션·스피츠 하단·서역기행 하단·웨스턴 (스키학교 강습장 별도)",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "자정 22:00–24:00 심야 연장은 날짜별 공지 확인 · 정설 16:00–18:00",
    note: "12/22(화) 재개장 (12/6부터 임시 휴장 후)",
    source: "무주덕유산리조트 공식 현장소식 (2027-01-02 07:00 기준, 2027-01-03 확인)"
  },
  {
    resortId: "edenvalley",
    openSlopes: 3,
    openSlopesNote: "베이직·우라누스·주피터 (눈썰매장 함께 운영)",
    nightStatus: "operating",
    nightHours: "18:00–22:00",
    nightNote: "운영 10:00–22:00, 정설 16:30–18:00",
    note: "12/30(수) 10:00 개장",
    source: "에덴밸리 공식 현황 (2027-01-03 공식 현황 확인)"
  }
];

/** 날짜가 있는 운영 안내. 날짜가 지나면 새 안내로 교체하거나 삭제한다. */
export const currentOperationsNotice = {
  date: "2027-01-03",
  dateLabel: "2027년 1월 3일(일) 운영 안내",
  checkedAt: "2027-01-03",
  operatingCount: 13,
  closedCount: 0,
  points: [
    "스키장 13곳이 전부 운영 중이에요. 열린 슬로프(주간 기준)는 모나 용평 10면이 가장 많고, 비발디·휘닉스·무주가 8면이에요.",
    "연초 추가 오픈: 곤지암 홈봇1/2(5면), 지산 7번(6면), 비발디 클래식·레게·펑키·테크노1·2(8면), 휘닉스 슬로프스타일·키위(8면), 하이원 아폴로Ⅰ·제우스Ⅱ(7면), 알펜시아 델타(4면), 오투 패션2(5면), 오크밸리 G(2면), 무주 서역기행 하단·웨스턴(8면), 에덴밸리 우라누스·주피터(3면).",
    "면수는 주간 기준이고 야간에는 일부 슬로프만 운영해요.",
    "오늘 심야까지 여는 곳은 비발디(익일 03:00), 지산(익일 02:00), 곤지암(익일 01:00)이에요. 오투는 오늘 야간 운영이 없어요.",
    "날씨·제설에 따라 당일 운영이 바뀔 수 있으니 출발 전 공식 현황을 확인해 주세요."
  ]
};
