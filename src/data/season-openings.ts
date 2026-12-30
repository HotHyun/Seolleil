// 26/27 시즌 스키장별 개장일. 날짜 선택 하한과 추천 제외 기준으로 쓴다.
// - official: 리조트 공식 공지·시즌권 안내에 적힌 개장일.
// - target: 개장 목표·예정일. 날씨에 따라 바뀔 수 있어 공식 공지 확인 후 갱신한다.
// 개장일이 확인되지 않았거나 출처마다 다른 스키장은 넣지 않는다(날짜를 제한하지 않는다).
// 갱신하면 docs/product/season-openings.md의 표와 checkedAt도 함께 고친다.
export type SeasonOpening = {
  resortId: string;
  openDate: string;
  status: "official" | "target";
  source: string;
  checkedAt: string;
};

export const seasonOpenings: SeasonOpening[] = [
  { resortId: "yongpyong", openDate: "2026-11-22", status: "official", source: "모나용평 공식 26/27 리프트 요금 안내(개장 특가 11/22)", checkedAt: "2026-11-19" },
  { resortId: "high1", openDate: "2026-11-24", status: "official", source: "하이원리조트 공식 공지 '2026/27 동계시즌 하이원 스키장 개장 안내'(2026-11-18, 11/24 12:00~16:00 제우스 3-1·주피터)", checkedAt: "2026-11-20" },
  { resortId: "phoenix", openDate: "2026-11-22", status: "official", source: "휘닉스파크 공식 '26/27 개장 기념 리프트·장비 대여 특가'(11/22 개장일부터)", checkedAt: "2026-11-21" },
  { resortId: "o2", openDate: "2026-11-26", status: "official", source: "오투리조트 공식 홈페이지 개장 안내(11/26 09:00, 드림1)", checkedAt: "2026-11-29" },
  { resortId: "vivaldi", openDate: "2026-11-27", status: "official", source: "비발디파크 공식 공지 '26/27 비발디파크 스키장/스노위랜드 오픈 안내'(2026-11-24)", checkedAt: "2026-11-29" },
  { resortId: "muju", openDate: "2026-11-27", status: "official", source: "무주덕유산리조트 공식 공지 '26/27 동계시즌 개장안내'(2026-11-25, 11/27 09:00)", checkedAt: "2026-11-29" },
  { resortId: "alpensia", openDate: "2026-11-28", status: "official", source: "알펜시아 공식 공지 '26/27 동계시즌 스키장 운영 일정 안내'(2026-11-27)", checkedAt: "2026-11-29" },
  { resortId: "elysian", openDate: "2026-11-28", status: "official", source: "엘리시안 강촌 공식 공지 '26/27 동계시즌 스키장 오픈 안내'(2026-11-25)", checkedAt: "2026-11-29" },
  { resortId: "wellihilli", openDate: "2026-12-04", status: "official", source: "웰리힐리파크 공식 공지 '26/27 웰리힐리 스노우파크 오픈 안내'(2026-11-26, 12/4 09:00)", checkedAt: "2026-11-29" },
  { resortId: "oakvalley", openDate: "2026-12-24", status: "official", source: "오크밸리 공식 공지(2026-12-14) 12/24 개장 목표 — 12/24 개장 확인(I슬로프 운영)", checkedAt: "2026-12-24" },
  { resortId: "jisan", openDate: "2026-12-24", status: "official", source: "지산 포레스트 리조트 공식 2026/27 시즌 개장 안내(12/24 09:00–23:00, 슬로프 1·2·뉴오렌지)", checkedAt: "2026-12-21" },
  { resortId: "konjiam", openDate: "2026-12-26", status: "official", source: "곤지암리조트 공식 공지(2026-12-22) 26/27 시즌 개장 안내: 12/26 09:00, 익시오·씽큐2 09:00–24:00", checkedAt: "2026-12-25" },
  { resortId: "edenvalley", openDate: "2026-12-30", status: "official", source: "에덴밸리 직영 스키학교 공식 안내(2026-12-27): 12/30 10:00 베이직 슬로프·눈썰매장 개장 확정 (리조트 홈페이지 공지는 없음)", checkedAt: "2026-12-30" }
];
