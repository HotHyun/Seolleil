import type { SkiShuttleRoute } from "@/lib/types";

// 26/27 High1 shuttle routes — first confirmed 2026-12-15, rechecked 2026-12-18
// against every operator in High1's official 2026/27 notice (2026-12-15):
// 대원관광 (서울/경기), 신동아관광·오성고속관광·뉴평화관광여행사 (대구/구미),
// 가람관광여행사 (포항/경주/울산), 부산은성관광·새부산관광 (부산/경남).
// Left out as unconfirmed: 대원관광 인천공항선 (page says 준비 중),
// 대원여행사 Honam (product gone, not in the official operator list).
// Removed Purple Bus routes (청량리·수원·일산·인천선) stay in the 25/26 catalog
// as reference data only; they are not 26/27 routes.
// Keeping the season in a separate catalog prevents an incomplete transition
// from replacing still-useful 25/26 reference data.

const checkedAt = "2026-12-15";
const high1CheckedAt = "2026-12-18";

type StopInput = [city: string, name: string, departureTime: string];

function toStops(id: string, stops: StopInput[], idPrefix = "") {
  return stops.map(([city, name, departureTime], index) => ({
    id: `${id}-${idPrefix}${index + 1}`,
    city,
    name,
    departureTime
  }));
}

// 대원관광 Purple Bus — https://skibus.purplebus.co.kr/Hi/k2627/
// Season pass 315,000 KRW (KD통합 370,000원, 3rd round on sale to 2026-12-30);
// single fares adult one-way 22,000 / round-trip 38,000 KRW (round trip within
// 5 days), child 18,000 / 32,000 KRW, on-site one-way 25,000 KRW.
const kdUrl = "https://skibus.purplebus.co.kr/Hi/k2627/";
const kdPeriod = "2026-12-05 ~ 2027-03-01 · 성수기 2026-12-26 ~ 2027-02-14 · 구정연휴 2027-02-05 ~ 02-09 단축운행";
const kdReturnService: NonNullable<SkiShuttleRoute["returnService"]> = {
  departureName: "하이원 밸리콘도 아래 주차장",
  departureTime: "17:00",
  stopOrder: "same_stops",
  note: "귀가편 13:30·17:00 출발 · 13:30은 3/2부터 미운행 · 서현·범계는 17:00에만 토·일 운행 · 인원이 적을 시 환승 가능"
};

function kdRoute(
  id: string,
  region: string,
  name: string,
  operationNote: string,
  days: string,
  stops: StopInput[],
  replacementKey?: string
): SkiShuttleRoute {
  return {
    id,
    ...(replacementKey ? { replacementKey } : {}),
    resortId: "high1",
    season: "26/27",
    operator: "대원관광",
    operatorPhone: "02-2201-7710",
    region,
    name,
    operationNote,
    arrivalName: "하이원 밸리하우스",
    returnTime: "17:00",
    returnService: kdReturnService,
    priceLabel: "편도 22,000원 · 왕복 38,000원",
    fare: { type: "season_pass", seasonPassAdult: 315000, oneWayAdult: 22000, roundTripAdult: 38000, note: "단건 대인 편도 22,000원·왕복 38,000원·현장 편도 25,000원 · 소인 편도 18,000원·왕복 32,000원·현장 20,000원 · 왕복은 5일 이내만 · 현장결제는 당일 좌석 있을 때만 · 하이원 교통시즌권 315,000원 · KD통합 370,000원" },
    service: { period: kdPeriod, days, bookingRequirement: "대원관광 홈페이지 사전 예약 · 전화 예약 불가" },
    bookingUrl: kdUrl,
    sourceUrl: kdUrl,
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: high1CheckedAt
  };
}

const high1KdRoutes2627: SkiShuttleRoute[] = [
  kdRoute("kd-sadang-26-27", "서울", "사당·강남선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일", [
    ["서울", "사당역", "05:35"],
    ["서울", "양재역", "05:50"],
    ["서울", "도곡역", "05:52"],
    ["서울", "대치역", "05:55"],
    ["서울", "종합운동장", "06:20"]
  ]),
  kdRoute("kd-myeongdong-26-27", "서울", "명동·강남선", "매일 운행 중심 · 종합운동장 합류", "매일", [
    ["서울", "명동역", "05:25"],
    ["서울", "동대문", "05:35"],
    ["서울", "강남역", "05:47"],
    ["서울", "종합운동장", "06:20"]
  ]),
  kdRoute("kd-sinchon-26-27", "서울", "홍대·신촌선", "성수기 매일 · 비수기 매일 · 3/2부터 토·일", "성수기 매일 · 비수기 매일 · 3/2부터 토·일", [
    ["서울", "홍대입구", "05:25"],
    ["서울", "신촌역", "05:30"],
    ["서울", "광흥창역", "05:35"],
    ["서울", "마포역", "05:40"],
    ["서울", "종합운동장", "06:20"]
  ]),
  kdRoute("kd-nowon-26-27", "서울", "노원·광나루선", "성수기·비수기 토·일", "성수기 토·일 · 비수기 토·일", [
    ["서울", "노원역", "05:15"],
    ["서울", "석계역", "05:25"],
    ["서울", "군자역", "05:40"],
    ["서울", "광나루역", "05:45"],
    ["서울", "종합운동장", "06:20"]
  ]),
  kdRoute("kd-mokdong-26-27", "서울", "강서·목동선", "성수기 매일 · 비수기 토·일", "성수기 매일 · 비수기 토·일", [
    ["서울", "강서", "05:15"],
    ["서울", "목동역", "05:25"],
    ["서울", "여의도", "05:40"],
    ["서울", "종합운동장", "06:20"]
  ]),
  kdRoute("kd-sillim-26-27", "서울", "구디·신림선", "성수기 토·일 · 종합운동장 합류", "성수기 토·일", [
    ["서울", "구로디지털단지역", "05:25"],
    ["서울", "신림역", "05:35"],
    ["서울", "서울대입구역", "05:40"],
    ["서울", "이수역", "05:50"],
    ["서울", "종합운동장", "06:20"]
  ]),
  kdRoute("kd-bundang-26-27", "경기", "수지·분당선", "성수기·비수기 토·일 · 서현 합류", "성수기·비수기 토·일", [
    ["용인", "수지", "06:05"],
    ["용인", "죽전", "06:10"],
    ["성남", "미금역", "06:15"],
    ["성남", "정자역", "06:20"],
    ["성남", "서현역", "06:40"]
  ]),
  kdRoute("kd-anyang-26-27", "경기", "안양선", "성수기·비수기 토·일 · 서현 합류", "성수기·비수기 토·일", [
    ["안양", "범계역", "05:40"],
    ["안양", "평촌역", "05:50"],
    ["안양", "인덕원역", "06:00"],
    ["성남", "판교", "06:10"],
    ["성남", "서현역", "06:40"]
  ], "high1|대원관광|산본·안양선"),
  kdRoute("kd-wirye-26-27", "경기", "위례선", "성수기 토·일만 · 종합운동장 합류", "성수기 토·일만", [
    ["하남", "감일", "05:40"],
    ["성남", "위례", "05:50"],
    ["서울", "종합운동장", "06:20"]
  ]),
  kdRoute("kd-sadang-am-26-27", "서울", "사당·강남선(오전)", "오전차 · 매일 운행", "성수기·비수기 매일", [
    ["서울", "사당역", "09:00"],
    ["서울", "양재역", "09:20"],
    ["서울", "도곡역", "09:25"],
    ["서울", "대치역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  kdRoute("kd-myeongdong-am-26-27", "서울", "명동·강남선(오전)", "오전차 · 매일 운행", "성수기·비수기 매일", [
    ["서울", "명동역", "08:45"],
    ["서울", "동대문", "08:55"],
    ["서울", "강남역", "09:25"],
    ["서울", "종합운동장", "10:00"]
  ]),
  kdRoute("kd-sinchon-am-26-27", "서울", "홍대·신촌선(오전)", "오전차 · 매일 운행", "성수기·비수기 매일", [
    ["서울", "홍대입구", "08:50"],
    ["서울", "신촌역", "08:55"],
    ["서울", "광흥창역", "09:00"],
    ["서울", "마포역", "09:10"],
    ["서울", "종합운동장", "10:00"]
  ]),
  kdRoute("kd-nowon-am-26-27", "서울", "노원·광나루선(오전)", "오전차 · 성수기 토·일만 운행", "성수기 토·일", [
    ["서울", "노원역", "08:55"],
    ["서울", "석계역", "09:05"],
    ["서울", "군자역", "09:25"],
    ["서울", "광나루역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ])
];

// 가람관광여행사 — https://www.garamtour.kr/garam/high1/ski/ (노선 팝업, 2026-12-18 재확인)
// Single fares: 포항·경주 round-trip 60,000 / one-way 51,000 KRW, 울산 70,000 /
// 61,000 KRW (child same on 의무운행일, discounted on 비의무운행일; pass holders
// free). Traffic pass rounds 330,000/400,000 → 350,000/430,000 → 370,000/460,000
// KRW (포항·경주/울산), sales ended 2026-11-30. Minimum 10 passengers except on
// 의무운행일; booking closes 13:00 the day before; no service on 2027-02-07.
const garamUrl = "https://www.garamtour.kr/garam/high1/ski/";

function garamRoute(
  id: string,
  region: string,
  name: string,
  fare: NonNullable<SkiShuttleRoute["fare"]>,
  priceLabel: string,
  stops: StopInput[]
): SkiShuttleRoute {
  return {
    id,
    resortId: "high1",
    season: "26/27",
    operator: "가람관광여행사",
    operatorPhone: "054-262-3803",
    region,
    name,
    operationNote: "의무운행일 무조건 운행 · 그 외 최소 10명 · 2027-02-07 설날 미운행",
    arrivalName: "벨리스키하우스",
    returnTime: "16:30",
    returnService: {
      departureName: "하이원 하늘주차장",
      departureTime: "16:30",
      stopOrder: "reverse",
      note: "귀가편은 가는 편 역순 하차"
    },
    priceLabel,
    fare,
    service: { period: "2026-12-01 ~ 2027-03-01", days: "의무운행일 운행 · 그 외 최소 10명", reservationDeadline: "이용일 전일 13:00", minimumPassengers: 10, bookingRequirement: "홈페이지 사전 예약 · 마감 후 유선 신청" },
    bookingUrl: garamUrl,
    sourceUrl: garamUrl,
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: high1CheckedAt
  };
}

const garamPohangGyeongjuFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "single_ride",
  oneWayAdult: 51000,
  roundTripAdult: 60000,
  note: "의무운행일 대인·소인 동일 왕복 60,000원·편도 51,000원 · 비의무운행일 소인 왕복 51,000원·편도 43,000원 · 교통패스권자 무료 · 패스권 1차 330,000원부터 판매 종료"
};
const garamUlsanFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "single_ride",
  oneWayAdult: 61000,
  roundTripAdult: 70000,
  note: "의무운행일 대인·소인 동일 왕복 70,000원·편도 61,000원 · 비의무운행일 소인 왕복 61,000원·편도 53,000원 · 교통패스권자 무료 · 패스권 1차 400,000원부터 판매 종료"
};

const high1GaramRoutes2627: SkiShuttleRoute[] = [
  garamRoute("garam-pohang-1-26-27", "경북", "포항·영덕·울진 1코스", garamPohangGyeongjuFare, "왕복 60,000원 · 편도 51,000원", [
    ["포항", "문덕 농협사거리", "04:20"],
    ["포항", "오천읍사무소", "04:30"],
    ["포항", "해도동행정복지센터", "04:40"],
    ["포항", "죽도시장", "04:50"],
    ["포항", "포항시외버스터미널", "05:00"],
    ["포항", "양학육교", "05:05"],
    ["포항", "장성동", "05:10"],
    ["포항", "흥해초등학교 (환승)", "05:20"]
  ]),
  garamRoute("garam-gyeongju-2-26-27", "경북", "경주·포항 2코스", garamPohangGyeongjuFare, "왕복 60,000원 · 편도 51,000원", [
    ["경주", "황성공원", "04:30"],
    ["경주", "경주시외버스터미널", "04:40"],
    ["경주", "충효동", "04:50"],
    ["경주", "동국대학교경주캠퍼스", "05:00"],
    ["포항", "장성동", "05:10"],
    ["포항", "흥해초등학교 (환승)", "05:20"]
  ]),
  garamRoute("garam-ulsan-3-26-27", "울산", "울산 3코스", garamUlsanFare, "왕복 70,000원 · 편도 61,000원", [
    ["울산", "동천체육관 큰대로변", "04:00"],
    ["울산", "태화로타리 다리밑 버스정류장", "04:10"],
    ["울산", "신복로타리 고속도로 입구", "04:20"],
    ["포항", "흥해초등학교 (환승)", "05:20"]
  ])
];

// 부산은성관광·새부산관광 (부산/경남) — same route, stops and fares on both
// operators' 26/27 products (2026-12-18 recheck); joint-operation wording was
// not found, so the route is listed once with both sellers named.
// https://www.es365.co.kr/good/tour_detail.html?b_uid_s=111&m_uid_s=258&s_uid_s=248&g_uid=540
// https://www.saepusan.co.kr/product_view.html?idx=1644&page=1&catecode=14
const busanFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "single_ride",
  oneWayAdult: 45000,
  roundTripAdult: 60000,
  note: "일반 45인승 당일왕복 60,000원·편도 45,000원 · 우등리무진 당일왕복 80,000원·편도 65,000원 · 버스패스권자 45인승 무료, 우등 당일왕복 45,000원·편도 30,000원 · 부산은성관광·새부산관광 동일 요금"
};
const busanService: NonNullable<SkiShuttleRoute["service"]> = {
  period: "2026-12-05 ~ 2027-02-28",
  days: "의무운행일 12/12·13·19·20, 12/24~01/03, 01/09~02/09 (02/07 설날 제외), 02/13·14·20·21·27·28",
  reservationDeadline: "출발 1일 전 13:00",
  minimumPassengers: 10,
  bookingRequirement: "사전 예약 · 의무운행기간은 최소 인원 무관 운행 · 예약 변경 출발 3일 전까지"
};

function busanRoute(id: string, region: string, name: string, operationNote: string, replacementKey: string, stops: StopInput[]): SkiShuttleRoute {
  return {
    id,
    replacementKey,
    resortId: "high1",
    season: "26/27",
    operator: "부산은성관광·새부산관광",
    operatorPhone: "051-809-8888",
    region,
    name,
    operationNote,
    arrivalName: "하이원 밸리콘도",
    returnTime: "16:30",
    returnService: {
      departureName: "하이원 밸리콘도 대형버스 주차장",
      departureTime: "16:30",
      stopOrder: "reverse",
      note: "귀가편은 가는 편 역순 하차"
    },
    priceLabel: "왕복 60,000원 · 편도 45,000원",
    fare: busanFare,
    service: busanService,
    bookingUrl: "https://www.es365.co.kr/good/tour_detail.html?b_uid_s=111&m_uid_s=258&s_uid_s=248&g_uid=540",
    sourceUrl: "https://www.es365.co.kr/good/tour_detail.html?b_uid_s=111&m_uid_s=258&s_uid_s=248&g_uid=540",
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: high1CheckedAt
  };
}

const high1BusanRoutes2627: SkiShuttleRoute[] = [
  busanRoute("busan-dongnae-26-27", "부산·경남", "부산·서마산선", "동래 출발 · 토·일·특정 공휴일은 서마산IC 경유", "high1|부산은성관광|부산·서마산선", [
    ["부산", "동래역 3번 출구 공영주차장 앞", "04:00"],
    ["창원", "서마산IC GS칼텍스 앞 북성초 정류장", "04:40"]
  ]),
  busanRoute("gyeongnam-seomasan-26-27", "경남", "경남 서마산선", "서마산IC 단독 출발", "high1|부산은성관광|마산·창원·김해 노선", [
    ["창원", "서마산IC GS칼텍스 앞 북성초 정류장", "04:40"]
  ])
];

// 신동아관광 (대구) — https://www.sdatour.co.kr/htm/sub03_4.htm (2026-12-18 재확인)
// Round-trip fares only; the one-way column is blank on the fare table.
const high1ShindongaRoutes2627: SkiShuttleRoute[] = [
  {
    id: "shindonga-daegu-26-27",
    resortId: "high1",
    season: "26/27",
    operator: "신동아관광",
    region: "대구·경북",
    name: "대구 통합코스",
    operationNote: "주중·주말 동일 시간표 · 칠곡IC 셔틀환승",
    arrivalName: "하이원 밸리 대형주차장",
    returnTime: "16:30",
    returnService: {
      departureName: "하이원 밸리 대형주차장",
      departureTime: "16:30",
      stopOrder: "reverse",
      note: "귀가편은 대구 도착 역순 하차"
    },
    priceLabel: "일반 왕복 50,000원 · 리무진 왕복 60,000원",
    fare: { type: "single_ride", roundTripAdult: 50000, note: "일반버스 왕복 50,000원 · 리무진버스 왕복 60,000원 (요금표에 이용권 별도 표기) · 편도 요금 미표기 · 교통시즌권 1차 270,000원·2차 290,000원 판매 종료" },
    service: { period: "2026/27 시즌 · 의무운행일 12/12·13·19·20·24~02/06, 02/08·09·13·14·20·21·27·28, 03/01 (설날 제외)", days: "주중·주말 운행", reservationDeadline: "출발 전날 16:00", bookingRequirement: "사전 예약 · 모객 미달 시 타 코스 재편성 가능" },
    bookingUrl: "https://www.sdatour.co.kr/htm/sub03_1.htm",
    sourceUrl: "https://www.sdatour.co.kr/htm/sub03_4.htm",
    stops: toStops("shindonga-daegu-26-27", [
      ["대구", "우방강촌 대백마트 앞", "04:00"],
      ["대구", "율하역 4번 출구", "04:05"],
      ["대구", "반야월역 2번 출구", "04:10"],
      ["경산", "임당역 1번 출구", "04:20"],
      ["경산", "정평역 1번 출구", "04:25"],
      ["대구", "신매역 1번 출구", "04:30"],
      ["대구", "만촌역 1번 출구", "04:35"],
      ["대구", "하나은행 옆 복개천 공영주차장", "04:40"],
      ["대구", "대구은행본점역 1번 출구", "04:40"],
      ["대구", "동아쇼핑 17번 출구", "04:45"],
      ["대구", "내당역 1번 출구", "04:50"],
      ["대구", "광장코아", "04:55"],
      ["대구", "성서홈플러스", "05:00"],
      ["대구", "칠곡IC 신전뮤지엄 (셔틀환승)", "05:10"]
    ]),
    dataStatus: "confirmed",
    lastCheckedAt: high1CheckedAt
  }
];

// 오성고속관광 (대구) — https://hi.starmobis.co.kr/usage-guide (2026-2027 운행표,
// 2026-12-18 재확인). Single fares are only shown after login, so they stay
// unlisted here; the traffic pass rounds (270,000/290,000/310,000원) ended 11/30.
function osungRoute(id: string, name: string, days: string, replacementKey: string, stops: StopInput[]): SkiShuttleRoute {
  return {
    id,
    replacementKey,
    resortId: "high1",
    season: "26/27",
    operator: "오성고속관광",
    region: "대구·경북",
    name,
    operationNote: days,
    arrivalName: "하이원 밸리스키하우스",
    returnTime: "16:30",
    returnService: {
      departureName: "하이원 밸리 대형주차장",
      departureTime: "16:30",
      stopOrder: "reverse",
      note: "귀가편은 대구 도착 역순 하차"
    },
    fare: { type: "unknown", note: "단건 요금은 예약 화면 로그인 후 표시 · 버스패스권 1차 270,000원·2차 290,000원·3차 310,000원 판매 종료" },
    service: { period: "2026-2027 시즌 운행표", days, bookingRequirement: "사전 예약" },
    bookingUrl: "https://hi.starmobis.co.kr/",
    sourceUrl: "https://hi.starmobis.co.kr/usage-guide",
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: high1CheckedAt
  };
}

const high1OsungRoutes2627: SkiShuttleRoute[] = [
  osungRoute("osung-daegu-1-26-27", "대구 1코스", "운행표 기준 운행", "high1|오성고속관광|경산·대구 1코스", [
    ["경산", "임당역", "04:25"],
    ["경산", "정평역", "04:30"],
    ["대구", "신매역", "04:35"],
    ["대구", "만촌역", "04:40"],
    ["대구", "범어역", "04:45"],
    ["대구", "대구은행본점", "04:50"],
    ["대구", "반월당역", "04:55"],
    ["대구", "동아쇼핑", "05:00"],
    ["대구", "내당역", "05:05"],
    ["대구", "광장코아", "05:10"],
    ["대구", "성서홈플러스", "05:20"],
    ["대구", "칠곡IC", "05:30"]
  ]),
  osungRoute("osung-daegu-2-26-27", "대구 2코스", "토·일 운행", "high1|오성고속관광|대구 동부 2코스", [
    ["대구", "범물동아백화점", "04:20"],
    ["대구", "황금네거리", "04:25"],
    ["대구", "중동교", "04:30"],
    ["대구", "남구청네거리", "04:40"],
    ["대구", "영대병원", "04:45"],
    ["대구", "반월당역", "04:50"],
    ["대구", "대구역", "04:55"],
    ["대구", "동대구역", "05:00"],
    ["대구", "만촌역", "05:05"],
    ["대구", "담티역", "05:10"],
    ["대구", "대공원역", "05:15"],
    ["대구", "신매역", "05:20"],
    ["경산", "사월역", "05:25"],
    ["경산", "정평역", "05:30"],
    ["경산", "임당역", "05:35"],
    ["경산", "영남대역", "05:40"]
  ]),
  osungRoute("osung-daegu-3-26-27", "대구 3코스", "토·일 운행", "high1|오성고속관광|대구 남부 3코스", [
    ["대구", "성서산단", "04:10"],
    ["대구", "계명대", "04:15"],
    ["대구", "대실역", "04:20"],
    ["대구", "화원", "04:30"],
    ["대구", "월배시장", "04:35"],
    ["대구", "상인롯데백화점", "04:40"],
    ["대구", "송현역", "04:40"],
    ["대구", "서부정류장", "04:45"],
    ["대구", "내당역", "04:50"],
    ["대구", "광장코아", "04:55"],
    ["대구", "성서홈플러스", "05:00"],
    ["대구", "칠곡IC", "05:10"]
  ])
];

// 뉴평화관광여행사 (대구/구미) is confirmed running 26/27 (당일왕복 50,000원 ·
// 편도 43,000원 · 최소 성인 10명) but its stop tables sit in product images
// that could not be transcribed on recheck, so its routes stay out of the
// confirmed catalog until the stops are verified (see the shuttle Space).

// 26/27 Yongpyong shuttle routes — confirmed 2026-12-15, rechecked 2026-12-18
// (Purple Bus values unchanged; free 강릉 shuttle stops/times now published
// and added below).
// Confirmed-only scope (HotHyun's choice): 대원관광 Purple Bus 수도권 routes with an
// explicit 26/27 label, plus the Incheon Airport route on the same 26/27 page.
// Left out: 횡계 셔틀 (still no timetable — phone check needed, 모나용평
// 033-335-5757 / 발왕산관광 033-330-8378), KTX 진부역 셔틀 (no year or fare on
// the official page), 구내 셔틀 (26/27 table not published yet).
// Removed 25/26 routes (성신여대·청량리선, 수원·영통선, 17시 신림선) stay in the
// 25/26 catalog as reference data only; they are not 26/27 routes.
// Return trips are separate routes (same as the 25/26 Yongpyong model), because
// they have their own schedules and destination stop lists.

const ypUrl = "https://skibus.purplebus.co.kr/Yp/";
const ypPeriod = "2026-12-05 ~ 2027-03-01 · 성수기 2026-12-26 ~ 2027-02-14 · 구정연휴 2027-02-05 ~ 02-09 단축운행";
const ypFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "season_pass",
  seasonPassAdult: 305000,
  oneWayAdult: 20000,
  roundTripAdult: 36000,
  note: "단건 대인 편도 20,000원·왕복 36,000원·현장 편도 22,000원 · 소인 편도 16,000원·왕복 28,000원·현장 18,000원 · 할인쿠폰 회원 대인 편도 18,000원·왕복 32,000원 · 왕복은 5일 이내만 · 현장결제는 당일 좌석 있을 때만 · KD통합 교통시즌권 370,000원"
};
const ypAirportFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "unknown",
  note: "시즌권 무료탑승 불가 · 단건 요금 미표기"
};

function ypRoute(
  id: string,
  region: string,
  name: string,
  operationNote: string,
  days: string,
  stops: StopInput[],
  opts: { replacementKey?: string; fare?: NonNullable<SkiShuttleRoute["fare"]> } = {}
): SkiShuttleRoute {
  return {
    ...(opts.replacementKey ? { replacementKey: opts.replacementKey } : {}),
    id,
    resortId: "yongpyong",
    season: "26/27",
    operator: "대원관광",
    operatorPhone: "02-2201-7710",
    region,
    name,
    operationNote,
    arrivalName: "용평 블리스힐스테이 1층 버스전용주차장",
    directions: ["outbound"],
    priceLabel: "편도 20,000원 · 교통시즌권 305,000원",
    fare: opts.fare ?? ypFare,
    service: { period: ypPeriod, days, bookingRequirement: "대원관광 홈페이지 사전 예약 · 전화 예약 불가 · 일반 예약 4주 전부터 가능" },
    bookingUrl: ypUrl,
    sourceUrl: ypUrl,
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

type ReturnStopInput = [city: string, name: string];

function ypReturnRoute(
  id: string,
  region: string,
  name: string,
  operationNote: string,
  days: string,
  departureTime: string,
  stops: ReturnStopInput[],
  fare: NonNullable<SkiShuttleRoute["fare"]> = ypFare
): SkiShuttleRoute {
  const stopObjects = stops.map(([city, name], index) => ({ id: `${id}-${index + 1}`, city, name }));
  return {
    id,
    resortId: "yongpyong",
    season: "26/27",
    operator: "대원관광",
    operatorPhone: "02-2201-7710",
    region,
    name,
    operationNote,
    arrivalName: "용평 블리스힐스테이 1층 버스전용주차장",
    directions: ["return"],
    returnTime: departureTime,
    returnService: {
      departureName: "용평 블리스힐스테이 1층 버스전용주차장",
      departureTime,
      stopOrder: "listed",
      stops: stopObjects,
      note: `${days} · 구정연휴 2027-02-05 ~ 02-09 단축운행`
    },
    priceLabel: "편도 20,000원 · 교통시즌권 305,000원",
    fare,
    service: { period: ypPeriod, days, bookingRequirement: "대원관광 홈페이지 사전 예약 · 전화 예약 불가 · 일반 예약 4주 전부터 가능" },
    bookingUrl: ypUrl,
    sourceUrl: ypUrl,
    stops: stopObjects,
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

const yongpyongKdRoutes2627: SkiShuttleRoute[] = [
  ypRoute("yongpyong-kd-sadang-26-27", "서울", "사당·강남선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 없음", [
    ["서울", "사당역", "05:35"],
    ["서울", "양재역", "05:50"],
    ["서울", "도곡역", "05:52"],
    ["서울", "대치역", "05:55"],
    ["서울", "종합운동장", "06:20"]
  ]),
  ypRoute("yongpyong-kd-myeongdong-26-27", "서울", "명동·강남선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2 이후도 매일", [
    ["서울", "명동역", "05:25"],
    ["서울", "동대문", "05:35"],
    ["서울", "강남역", "05:47"],
    ["서울", "종합운동장", "06:20"]
  ]),
  ypRoute("yongpyong-kd-sinchon-26-27", "서울", "홍대·신촌선", "성수기 매일 · 비수기 매일 · 3/2부터 토·일", "성수기·비수기 매일 · 3/2부터 토·일", [
    ["서울", "홍대입구", "05:25"],
    ["서울", "신촌역", "05:30"],
    ["서울", "광흥창역", "05:35"],
    ["서울", "마포역", "05:40"],
    ["서울", "종합운동장", "06:20"]
  ]),
  ypRoute("yongpyong-kd-nowon-26-27", "서울", "노원·광나루선", "성수기·비수기 토·일", "성수기·비수기 토·일", [
    ["서울", "노원역", "05:15"],
    ["서울", "석계역", "05:25"],
    ["서울", "군자역", "05:40"],
    ["서울", "광나루역", "05:45"],
    ["서울", "종합운동장", "06:20"]
  ]),
  ypRoute("yongpyong-kd-mokdong-26-27", "서울", "강서·목동선", "성수기 매일 · 비수기 토·일", "성수기 매일 · 비수기 토·일", [
    ["서울", "강서", "05:15"],
    ["서울", "목동역", "05:25"],
    ["서울", "여의도", "05:40"],
    ["서울", "종합운동장", "06:20"]
  ]),
  ypRoute("yongpyong-kd-sillim-26-27", "서울", "구디·신림선", "성수기·비수기 토·일 · 종합운동장 합류", "성수기·비수기 토·일", [
    ["서울", "구로디지털단지역", "05:25"],
    ["서울", "신림역", "05:35"],
    ["서울", "서울대입구역", "05:40"],
    ["서울", "이수역", "05:50"],
    ["서울", "종합운동장", "06:20"]
  ]),
  ypRoute("yongpyong-kd-bundang-26-27", "경기", "수지·분당선", "성수기 매일 · 비수기 토·일 · 서현 합류", "성수기 매일 · 비수기 토·일", [
    ["용인", "수지", "06:05"],
    ["용인", "죽전", "06:10"],
    ["성남", "미금역", "06:15"],
    ["성남", "정자역", "06:20"],
    ["성남", "서현역", "06:40"]
  ]),
  ypRoute("yongpyong-kd-anyang-26-27", "경기", "안양선", "성수기 매일 · 비수기 토·일 · 서현 합류", "성수기 매일 · 비수기 토·일", [
    ["안양", "범계역", "05:40"],
    ["안양", "평촌역", "05:50"],
    ["안양", "인덕원역", "06:00"],
    ["성남", "판교", "06:10"],
    ["성남", "서현역", "06:40"]
  ], { replacementKey: "yongpyong|대원관광|산본·안양선" }),
  ypRoute("yongpyong-kd-ilsan-26-27", "경기", "일산선", "성수기 매일 · 비수기 토·일 · 송내 합류", "성수기 매일 · 비수기 토·일", [
    ["고양", "대화역", "05:15"],
    ["고양", "주엽역", "05:20"],
    ["고양", "정발산역", "05:25"],
    ["고양", "백석역", "05:30"],
    ["부천", "송내역", "06:10"]
  ]),
  ypRoute("yongpyong-kd-incheon-26-27", "인천", "인천·부평선", "성수기 매일 · 비수기 토·일 · 송내 합류", "성수기 매일 · 비수기 토·일", [
    ["인천", "인천터미널", "05:15"],
    ["인천", "간석오거리", "05:25"],
    ["인천", "부평역", "05:40"],
    ["부천", "송내역", "06:10"]
  ]),
  ypRoute("yongpyong-kd-wirye-26-27", "경기", "위례선", "성수기 토·일만 · 종합운동장 합류", "성수기 토·일 · 비수기 없음", [
    ["하남", "감일", "05:40"],
    ["성남", "위례", "05:50"],
    ["서울", "종합운동장", "06:20"]
  ]),
  ypRoute("yongpyong-kd-dongtan-26-27", "경기", "동탄선", "성수기·비수기 토·일", "성수기·비수기 토·일", [
    ["화성", "동탄역", "06:00"],
    ["화성", "동탄라마다", "06:10"],
    ["수원", "영통역", "06:40"]
  ]),
  ypRoute("yongpyong-kd-sadang-am-26-27", "서울", "오전 사당·강남선", "오전차 · 일자별 시간표 기준 운행", "성수기·비수기 매일 · 3/2부터 없음", [
    ["서울", "사당역", "09:00"],
    ["서울", "양재역", "09:20"],
    ["서울", "도곡역", "09:25"],
    ["서울", "대치역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ypRoute("yongpyong-kd-sinchon-am-26-27", "서울", "오전 홍대·신촌선", "오전차 · 일자별 시간표 기준 운행", "성수기·비수기 매일 · 3/2부터 없음", [
    ["서울", "홍대입구", "08:50"],
    ["서울", "신촌역", "08:55"],
    ["서울", "광흥창역", "09:00"],
    ["서울", "마포역", "09:10"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ypRoute("yongpyong-kd-myeongdong-am-26-27", "서울", "오전 명동·강남선", "오전차 · 일자별 시간표 기준 운행", "성수기·비수기 매일 · 3/2 이후도 매일", [
    ["서울", "명동역", "08:45"],
    ["서울", "동대문", "08:55"],
    ["서울", "강남역", "09:25"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ypRoute("yongpyong-kd-nowon-am-26-27", "서울", "오전 노원·광나루선", "오전차 · 성수기 토·일 · 비수기 없음", "성수기 토·일 · 비수기 없음", [
    ["서울", "노원역", "08:55"],
    ["서울", "석계역", "09:05"],
    ["서울", "군자역", "09:25"],
    ["서울", "광나루역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ypRoute("yongpyong-kd-afternoon-26-27", "서울", "오후 종합운동장선", "성수기 월~토 · 휘닉스 경유", "성수기 월~토 · 휘닉스 경유", [
    ["서울", "종합운동장", "14:30"]
  ]),
  ypRoute("yongpyong-kd-night-26-27", "서울", "야간 종합운동장선", "성수기 금요일 · 웰리힐리 또는 휘닉스 경유", "성수기 금요일 · 웰리힐리 또는 휘닉스 경유", [
    ["서울", "종합운동장", "20:00"]
  ]),
  ypRoute("yongpyong-airport-26-27", "인천", "인천공항선", "예약 페이지의 인천공항 메뉴에서 운행일 확인 · 시즌권 무료탑승 불가", "시간표 기준 운행", [
    ["인천", "인천공항 1청사", "09:00"],
    ["인천", "인천공항 2청사", "09:30"]
  ], { fare: ypAirportFare })
];

const yongpyongReturnRoutes2627: SkiShuttleRoute[] = [
  ypReturnRoute("yongpyong-return-1000-jamsil-26-27", "서울", "10시 잠실선", "성수기 매일 · 비수기 없음 · 웰리힐리 또는 휘닉스 경유 · 귀가편", "성수기 매일 · 비수기 없음 · 웰리힐리 또는 휘닉스 경유", "10:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"]
  ]),
  ypReturnRoute("yongpyong-return-1300-central-26-27", "서울", "13시 도심선", "성수기·비수기 매일 · 3/2 이후도 매일 · 귀가편", "성수기·비수기 매일 · 3/2 이후도 매일", "13:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "명동역"],
    ["서울", "신촌역"],
    ["서울", "홍대"]
  ]),
  ypReturnRoute("yongpyong-return-1300-sadang-26-27", "서울", "13시 사당선", "성수기·비수기 토·일 · 귀가편", "성수기·비수기 토·일", "13:00", [
    ["서울", "잠실역"],
    ["서울", "사당역"]
  ]),
  ypReturnRoute("yongpyong-return-1420-jamsil-26-27", "서울", "14시 20분 잠실선", "성수기 토·일 · 웰리힐리 또는 휘닉스 경유 · 귀가편", "성수기 토·일 · 웰리힐리 또는 휘닉스 경유", "14:20", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"]
  ]),
  ypReturnRoute("yongpyong-return-1700-central-26-27", "서울", "17시 도심선", "성수기·비수기 매일 · 3/2 이후도 매일 · 귀가편", "성수기·비수기 매일 · 3/2 이후도 매일", "17:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "명동역"],
    ["서울", "신촌역"],
    ["서울", "홍대"]
  ]),
  ypReturnRoute("yongpyong-return-1700-nowon-26-27", "서울", "17시 노원선", "성수기·비수기 토·일 · 귀가편", "성수기·비수기 토·일", "17:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "노원역"]
  ]),
  ypReturnRoute("yongpyong-return-1700-mokdong-26-27", "서울", "17시 사당·목동선", "성수기 매일 · 비수기 토·일 · 신림 경유 · 귀가편", "성수기 매일 · 비수기 토·일", "17:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "사당역"],
    ["서울", "신림역"],
    ["서울", "목동역"]
  ]),
  ypReturnRoute("yongpyong-return-1700-west-gyeonggi-26-27", "경기", "17시 서현·범계·송내선", "성수기 매일 · 비수기 토·일 · 백석 경유 · 귀가편", "성수기 매일 · 비수기 토·일", "17:00", [
    ["성남", "서현역"],
    ["안양", "범계역"],
    ["부천", "송내역"],
    ["고양", "백석역"]
  ]),
  ypReturnRoute("yongpyong-return-1700-dongtan-26-27", "경기", "17시 영통·동탄선", "성수기·비수기 토·일 · 귀가편", "성수기·비수기 토·일", "17:00", [
    ["수원", "영통"],
    ["화성", "동탄라마다"],
    ["화성", "동탄역"]
  ]),
  ypReturnRoute("yongpyong-airport-return-26-27", "인천", "인천공항선(귀가)", "귀가편 10:00 블리스힐스테이 출발 · 시즌권 무료탑승 불가", "시간표 기준 운행", "10:00", [
    ["인천", "인천공항 2청사"],
    ["인천", "인천공항 1청사"]
  ], ypAirportFare)
];

// 모나용평 free 강릉 shuttle — official page, rechecked 2026-12-18.
// https://www.yongpyong.co.kr/kor/customer/location/bus02.do — the table is
// captioned 무료셔틀 and now lists stops and departure times (per-stop pass
// times, weekdays and reservation rules are still not stated). The 신한전 II
// rows carry explicit periods (2026.12.12~2027.03.02, then from 2027.03.03);
// the four morning rows have no period on the table. 횡계 shuttle still has
// no timetable, the KTX 진부역 shuttle page gives no year or fare, and the
// in-resort circulator 26/27 table is not published yet — all parked as
// check items, not coded.
function ypGangneungRoute(
  id: string,
  name: string,
  direction: "outbound" | "return",
  departureTime: string,
  stops: Array<[city: string, name: string, time?: string]>,
  period: string
): SkiShuttleRoute {
  const stopObjects = stops.map(([city, stopName, time], index) => ({ id: `${id}-${index + 1}`, city, name: stopName, ...(time ? { departureTime: time } : {}) }));
  const sourceUrl = "https://www.yongpyong.co.kr/kor/customer/location/bus02.do";
  return {
    id,
    resortId: "yongpyong",
    season: "26/27",
    operator: "모나용평",
    operatorPhone: "033-330-7441",
    region: "강원 강릉",
    name,
    operationNote: "강릉 무료 셔틀 · 공식 시간표 기준",
    arrivalName: "블리스힐스테이",
    directions: [direction],
    ...(direction === "return" ? { returnTime: departureTime, returnService: { departureName: "블리스힐스테이", departureTime, stopOrder: "listed" as const, stops: stopObjects, note: "강릉행 무료 셔틀" } } : {}),
    priceLabel: "무료 셔틀",
    fare: { type: "free", note: "무료 셔틀 (공식 표 캡션 기준)" },
    service: { period, days: "공식 시간표 기준 (요일 표기 없음)", bookingRequirement: "예약 안내 없음" },
    bookingUrl: sourceUrl,
    sourceUrl,
    stops: stopObjects,
    dataStatus: "confirmed",
    lastCheckedAt: "2026-12-18"
  };
}

const yongpyongGangneungRoutes2627: SkiShuttleRoute[] = [
  ypGangneungRoute("yongpyong-gangneung-hansin-0730-26-27", "07:30 강릉 한신APT선", "outbound", "07:30", [
      ["강릉", "한신APT", "07:30"],
      ["강릉", "송정노인회관 앞 버스정류장"],
      ["강릉", "롯데주류 건너편"],
      ["강릉", "산호전기조명 앞"],
      ["강릉", "우일빌딩 맞은편 (동부시장입구)"],
      ["강릉", "문선빌딩 (구 한전)"],
      ["강릉", "강릉의료원 정문 가기 전 (평화인쇄 앞)"],
      ["강릉", "홍제동 주민센터 앞"]
  ], "공식 시간표 기준 (기간 표기 없음)"),
  ypGangneungRoute("yongpyong-gangneung-ipam-0730-26-27", "07:30 강릉 입암1주공선", "outbound", "07:30", [
      ["강릉", "입암1주공 건너편", "07:30"],
      ["강릉", "남대천다리 다리입구 (양우내안애 앞)"],
      ["강릉", "노암 신화APT 신화할인마트 건너편"],
      ["강릉", "노암한라3차APT 제이모터스"],
      ["강릉", "일송정 건너편 현대오일뱅크 앞"],
      ["강릉", "강릉보건소 앞"],
      ["강릉", "내곡다리 입구 (장수면 앞)"]
  ], "공식 시간표 기준 (기간 표기 없음)"),
  ypGangneungRoute("yongpyong-gangneung-sinhanjeon1-0730-26-27", "07:30 강릉 신한전 I선", "outbound", "07:30", [
      ["강릉", "신 한전 I", "07:30"],
      ["강릉", "르노코리아 대리점 건너편 (포남동)"],
      ["강릉", "강릉축산농협 건너편 (동호엔지니어링)"],
      ["강릉", "모던카센타 앞"],
      ["강릉", "강릉축산농협 교동지점 앞 (교동짬뽕 옆)"],
      ["강릉", "이종화외과 앞 (강릉고용센터 건너편)"],
      ["강릉", "타이어프로 교동점 (터미널 부근)"]
  ], "공식 시간표 기준 (기간 표기 없음)"),
  ypGangneungRoute("yongpyong-gangneung-wonmart-0725-26-27", "07:25 강릉 원마트선", "outbound", "07:25", [
      ["강릉", "원마트", "07:25"],
      ["강릉", "입암2주공APT"],
      ["강릉", "강릉MBC 앞"],
      ["강릉", "마당정육 건너편 (E편한세상)"],
      ["강릉", "교동2주공APT 앞"],
      ["강릉", "율곡초등학교 앞 (육교 앞 주공1차)"],
      ["강릉", "현대APT 건너편 (센스안경 앞)"],
      ["강릉", "부영APT 건너편"],
      ["강릉", "강릉시외버스 터미널 앞"]
  ], "공식 시간표 기준 (기간 표기 없음)"),
  ypGangneungRoute("yongpyong-gangneung-sinhanjeon2-1120-26-27", "11:20 강릉 신한전 II선", "outbound", "11:20", [
      ["강릉", "신 한전 II", "11:20"],
      ["강릉", "르노코리아 대리점 앞 공터 (포남동)"],
      ["강릉", "강릉경찰서 버스정류장 (포남동)"],
      ["강릉", "문선빌딩 (구 한전)"],
      ["강릉", "세연약국"],
      ["강릉", "이종화외과 앞 (강릉교육센터 건너편)"],
      ["강릉", "현대APT 건너편 (센스안경 앞)"],
      ["강릉", "시외버스터미널 앞"],
      ["강릉", "강릉시청"]
  ], "2026-12-12 ~ 2027-03-02"),
  ypGangneungRoute("yongpyong-gangneung-sinhanjeon2-1520-26-27", "15:20 강릉 신한전 II선", "outbound", "15:20", [
      ["강릉", "신 한전 II", "15:20"],
      ["강릉", "르노코리아 대리점 앞 공터 (포남동)"],
      ["강릉", "강릉경찰서 버스정류장 (포남동)"],
      ["강릉", "문선빌딩 (구 한전)"],
      ["강릉", "세연약국"],
      ["강릉", "이종화외과 앞 (강릉교육센터 건너편)"],
      ["강릉", "현대APT 건너편 (센스안경 앞)"],
      ["강릉", "시외버스터미널 앞"],
      ["강릉", "강릉시청"]
  ], "2026-12-12 ~ 2027-03-02"),
  ypGangneungRoute("yongpyong-gangneung-sinhanjeon2-1900-26-27", "19:00 강릉 신한전 II선", "outbound", "19:00", [
      ["강릉", "신 한전 II", "19:00"],
      ["강릉", "르노코리아 대리점 앞 공터 (포남동)"],
      ["강릉", "강릉경찰서 버스정류장 (포남동)"],
      ["강릉", "문선빌딩 (구 한전)"],
      ["강릉", "세연약국"],
      ["강릉", "이종화외과 앞 (강릉교육센터 건너편)"],
      ["강릉", "현대APT 건너편 (센스안경 앞)"],
      ["강릉", "시외버스터미널 앞"],
      ["강릉", "강릉시청"]
  ], "2026-12-12 ~ 2027-03-02"),
  ypGangneungRoute("yongpyong-gangneung-sinhanjeon2-2310-26-27", "23:10 강릉 신한전 II선", "outbound", "23:10", [
      ["강릉", "신 한전 II", "23:10"],
      ["강릉", "르노코리아 대리점 앞 공터 (포남동)"],
      ["강릉", "강릉경찰서 버스정류장 (포남동)"],
      ["강릉", "문선빌딩 (구 한전)"],
      ["강릉", "세연약국"],
      ["강릉", "이종화외과 앞 (강릉교육센터 건너편)"],
      ["강릉", "현대APT 건너편 (센스안경 앞)"],
      ["강릉", "시외버스터미널 앞"],
      ["강릉", "강릉시청"]
  ], "2026-12-12 ~ 2027-03-02"),
  ypGangneungRoute("yongpyong-gangneung-sinhanjeon2-1540-0303-26-27", "15:40 강릉 신한전 II선 (3/3부터)", "outbound", "15:40", [
      ["강릉", "신 한전 II", "15:40"],
      ["강릉", "일송APT 정문"],
      ["강릉", "유니클로 건너편"],
      ["강릉", "산호전기조명 앞"],
      ["강릉", "문선빌딩"],
      ["강릉", "강릉의료원 정문 가기 전 (평화인쇄 앞)"]
  ], "2027-03-03부터"),
  ypGangneungRoute("yongpyong-gangneung-sinhanjeon2-2310-0303-26-27", "23:10 강릉 신한전 II선 (3/3부터)", "outbound", "23:10", [
      ["강릉", "신 한전 II", "23:10"],
      ["강릉", "일송APT 정문"],
      ["강릉", "유니클로 건너편"],
      ["강릉", "산호전기조명 앞"],
      ["강릉", "문선빌딩"],
      ["강릉", "강릉의료원 정문 가기 전 (평화인쇄 앞)"]
  ], "2027-03-03부터"),
  ypGangneungRoute("yongpyong-return-gangneung-0910-26-27", "09:10 강릉 귀가선", "return", "09:10", [
      ["강릉", "강릉 시내"]
  ], "2027-03-02까지"),
  ypGangneungRoute("yongpyong-return-gangneung-1300-26-27", "13:00 강릉 귀가선", "return", "13:00", [
      ["강릉", "강릉 시내"]
  ], "2027-03-02까지"),
  ypGangneungRoute("yongpyong-return-gangneung-1710-26-27", "17:10 강릉 귀가선", "return", "17:10", [
      ["강릉", "강릉 시내"]
  ], "2027-03-02까지"),
  ypGangneungRoute("yongpyong-return-gangneung-2240-26-27", "22:40 강릉 귀가선", "return", "22:40", [
      ["강릉", "강릉 시내"]
  ], "2027-03-02까지"),
  ypGangneungRoute("yongpyong-return-gangneung-0030-26-27", "00:30 강릉 귀가선", "return", "00:30", [
      ["강릉", "강릉 시내"]
  ], "2027-03-02까지"),
  ypGangneungRoute("yongpyong-return-gangneung-0910-0303-26-27", "09:10 강릉 귀가선 (3/3부터)", "return", "09:10", [
      ["강릉", "강릉 시내"]
  ], "2027-03-03부터"),
  ypGangneungRoute("yongpyong-return-gangneung-1710-0303-26-27", "17:10 강릉 귀가선 (3/3부터)", "return", "17:10", [
      ["강릉", "강릉 시내"]
  ], "2027-03-03부터"),
  ypGangneungRoute("yongpyong-return-gangneung-0030-0303-26-27", "00:30 강릉 귀가선 (3/3부터)", "return", "00:30", [
      ["강릉", "강릉 시내"]
  ], "2027-03-03부터")
];

// 26/27 Phoenix Park shuttle routes — confirmed 2026-12-15 (live operator checks).
// Confirmed-only scope (HotHyun's choice): 대원관광 Purple Bus 수도권 routes with an
// explicit 26/27 label. Page URL is /Pp/ (not /Px/ — that 404s).
// Left out: 17시 홍대입구 귀가행 (appears in daily timetables but not the season
// table — days unknown), 21:30 잠실선 (mentioned in cancellation policy only, not
// in the season table or daily timetables), 오후차 12-26 미표시 (season table says
// 월~토 but the 2026-12-26 daily lookup shows no 14:30 bus — check item).
// Removed 25/26 routes (성신여대·청량리선, 수원·영통선) stay in the 25/26 catalog
// as reference data only; they are not 26/27 routes.
// Return trips are separate routes (same as the 25/26 Phoenix model).

const ppUrl = "https://skibus.purplebus.co.kr/Pp/";
const ppPeriod = "2026-12-05 ~ 2027-03-01 · 성수기 2026-12-26 ~ 2027-02-14 · 구정연휴 2027-02-05 ~ 02-09 단축운행";
const ppFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "season_pass",
  seasonPassAdult: 290000,
  oneWayAdult: 19000,
  roundTripAdult: 34000,
  note: "단건 대인 편도 19,000원·왕복 34,000원·현장 편도 20,000원 · 소인 편도 19,000원·왕복 26,000원·현장 20,000원 · 왕복은 5일 이내만 · KD통합 교통시즌권 370,000원 · 버스+리프트 PKG 별도 (왕복+스마트 6h 97,300원)"
};

function ppRoute(
  id: string,
  region: string,
  name: string,
  operationNote: string,
  days: string,
  stops: StopInput[],
  opts: { replacementKey?: string } = {}
): SkiShuttleRoute {
  return {
    ...(opts.replacementKey ? { replacementKey: opts.replacementKey } : {}),
    id,
    resortId: "phoenix",
    season: "26/27",
    operator: "대원관광",
    operatorPhone: "02-2201-7710",
    region,
    name,
    operationNote,
    arrivalName: "스키하우스 앞 대형버스 주차장",
    directions: ["outbound"],
    priceLabel: "편도 19,000원 · 교통시즌권 290,000원",
    fare: ppFare,
    service: { period: ppPeriod, days, bookingRequirement: "대원관광 홈페이지 사전 예약 · 전화 예약 불가 · 예약 3주 전부터 가능" },
    bookingUrl: ppUrl,
    sourceUrl: ppUrl,
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

function ppReturnRoute(
  id: string,
  region: string,
  name: string,
  operationNote: string,
  days: string,
  departureTime: string,
  stops: ReturnStopInput[]
): SkiShuttleRoute {
  const stopObjects = stops.map(([city, name], index) => ({ id: `${id}-${index + 1}`, city, name }));
  return {
    id,
    resortId: "phoenix",
    season: "26/27",
    operator: "대원관광",
    operatorPhone: "02-2201-7710",
    region,
    name,
    operationNote,
    arrivalName: "스키하우스 앞 대형버스 주차장",
    directions: ["return"],
    returnTime: departureTime,
    returnService: {
      departureName: "리조트 버스주차장",
      departureTime,
      stopOrder: "listed",
      stops: stopObjects,
      note: `${days} · 구정연휴 2027-02-05 ~ 02-09 단축운행`
    },
    priceLabel: "편도 19,000원 · 교통시즌권 290,000원",
    fare: ppFare,
    service: { period: ppPeriod, days, bookingRequirement: "대원관광 홈페이지 사전 예약 · 전화 예약 불가 · 예약 3주 전부터 가능" },
    bookingUrl: ppUrl,
    sourceUrl: ppUrl,
    stops: stopObjects,
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

const phoenixKdRoutes2627: SkiShuttleRoute[] = [
  ppRoute("phoenix-kd-sadang-26-27", "서울", "사당·강남선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 매일", [
    ["서울", "사당역", "05:55"],
    ["서울", "양재역", "06:10"],
    ["서울", "도곡역", "06:12"],
    ["서울", "대치역", "06:15"],
    ["서울", "종합운동장", "06:40"]
  ]),
  ppRoute("phoenix-kd-myeongdong-26-27", "서울", "명동·강남선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 운행 없음", [
    ["서울", "명동역", "05:45"],
    ["서울", "동대문", "05:55"],
    ["서울", "강남역", "06:07"],
    ["서울", "종합운동장", "06:40"]
  ]),
  ppRoute("phoenix-kd-sinchon-26-27", "서울", "홍대·신촌선", "성수기 매일 · 비수기 매일 · 3/2부터 토·일", "성수기·비수기 매일 · 3/2부터 토·일", [
    ["서울", "홍대입구", "05:40"],
    ["서울", "신촌역", "05:45"],
    ["서울", "광흥창역", "05:50"],
    ["서울", "마포역", "05:55"],
    ["서울", "종합운동장", "06:40"]
  ]),
  ppRoute("phoenix-kd-nowon-26-27", "서울", "노원·광나루선", "성수기 평일 중단 · 성수기 토·일 · 비수기 토·일", "성수기 토·일 · 비수기 토·일", [
    ["서울", "노원역", "05:35"],
    ["서울", "석계역", "05:45"],
    ["서울", "군자역", "06:00"],
    ["서울", "광나루역", "06:05"],
    ["서울", "종합운동장", "06:40"]
  ]),
  ppRoute("phoenix-kd-mokdong-26-27", "서울", "강서·목동선", "성수기 매일 · 비수기 토·일", "성수기 매일 · 비수기 토·일", [
    ["서울", "강서", "05:35"],
    ["서울", "목동역", "05:45"],
    ["서울", "여의도", "06:00"],
    ["서울", "종합운동장", "06:40"]
  ]),
  ppRoute("phoenix-kd-sillim-26-27", "서울", "구디·신림선", "성수기 토·일 · 종합운동장 합류", "성수기 토·일", [
    ["서울", "구로디지털단지역", "05:45"],
    ["서울", "신림역", "05:55"],
    ["서울", "서울대입구역", "06:00"],
    ["서울", "이수역", "06:10"],
    ["서울", "종합운동장", "06:40"]
  ]),
  ppRoute("phoenix-kd-bundang-26-27", "경기", "수지·분당선", "성수기 매일 · 비수기 토·일 · 서현 합류", "성수기 매일 · 비수기 토·일", [
    ["용인", "수지", "06:05"],
    ["용인", "죽전", "06:10"],
    ["성남", "미금역", "06:15"],
    ["성남", "정자역", "06:20"],
    ["성남", "서현역", "06:40"]
  ]),
  ppRoute("phoenix-kd-anyang-26-27", "경기", "안양선", "성수기 매일 · 비수기 토·일 · 서현 합류", "성수기 매일 · 비수기 토·일", [
    ["안양", "범계역", "05:40"],
    ["안양", "평촌역", "05:50"],
    ["안양", "인덕원역", "06:00"],
    ["성남", "판교", "06:10"],
    ["성남", "서현역", "06:40"]
  ], { replacementKey: "phoenix|대원관광|산본·안양선" }),
  ppRoute("phoenix-kd-ilsan-26-27", "경기", "일산선", "성수기 매일 · 비수기 토·일 · 송내 합류", "성수기 매일 · 비수기 토·일", [
    ["고양", "대화역", "05:15"],
    ["고양", "주엽역", "05:20"],
    ["고양", "정발산역", "05:25"],
    ["고양", "백석역", "05:30"],
    ["부천", "송내역", "06:10"]
  ]),
  ppRoute("phoenix-kd-incheon-26-27", "인천", "인천·부평선", "성수기 매일 · 비수기 토·일 · 송내 합류", "성수기 매일 · 비수기 토·일", [
    ["인천", "인천터미널", "05:15"],
    ["인천", "간석오거리", "05:25"],
    ["인천", "부평역", "05:40"],
    ["부천", "송내역", "06:10"]
  ]),
  ppRoute("phoenix-kd-wirye-26-27", "경기", "위례선", "성수기 토·일만 · 종합운동장 합류", "성수기 토·일 · 비수기 없음", [
    ["하남", "감일", "06:00"],
    ["성남", "위례", "06:10"],
    ["서울", "종합운동장", "06:40"]
  ]),
  ppRoute("phoenix-kd-dongtan-26-27", "경기", "동탄선", "성수기·비수기 토·일", "성수기·비수기 토·일", [
    ["화성", "동탄역", "06:00"],
    ["화성", "동탄라마다", "06:10"],
    ["수원", "영통역", "06:40"]
  ]),
  ppRoute("phoenix-kd-sadang-am-26-27", "서울", "오전 사당·강남선", "오전차", "성수기·비수기 매일 · 3/2부터 매일", [
    ["서울", "사당역", "09:00"],
    ["서울", "양재역", "09:20"],
    ["서울", "도곡역", "09:25"],
    ["서울", "대치역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ppRoute("phoenix-kd-sinchon-am-26-27", "서울", "오전 홍대·신촌선", "오전차", "성수기·비수기 매일", [
    ["서울", "홍대입구", "08:50"],
    ["서울", "신촌역", "08:55"],
    ["서울", "광흥창역", "09:00"],
    ["서울", "마포역", "09:10"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ppRoute("phoenix-kd-myeongdong-am-26-27", "서울", "오전 명동·강남선", "오전차", "성수기·비수기 매일", [
    ["서울", "명동역", "08:45"],
    ["서울", "동대문", "08:55"],
    ["서울", "강남역", "09:25"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ppRoute("phoenix-kd-nowon-am-26-27", "서울", "오전 노원·광나루선", "오전차 · 성수기 토·일만", "성수기 토·일", [
    ["서울", "노원역", "08:55"],
    ["서울", "석계역", "09:05"],
    ["서울", "군자역", "09:25"],
    ["서울", "광나루역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ppRoute("phoenix-kd-afternoon-26-27", "서울", "오후 종합운동장선", "성수기 월~토 · 비수기 없음", "성수기 월~토 · 비수기 없음", [
    ["서울", "종합운동장", "14:30"]
  ]),
  ppRoute("phoenix-kd-night-26-27", "서울", "야간 종합운동장선", "성수기 금요일 · 비수기 없음", "성수기 금요일 · 비수기 없음", [
    ["서울", "종합운동장", "20:00"]
  ])
];

const phoenixReturnRoutes2627: SkiShuttleRoute[] = [
  ppReturnRoute("phoenix-return-1000-jamsil-26-27", "서울", "10시 잠실선", "성수기 매일 · 비수기 없음 · 귀가편", "성수기 매일 · 비수기 없음", "10:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"]
  ]),
  ppReturnRoute("phoenix-return-1300-central-26-27", "서울", "13시 도심선", "성수기·비수기 매일 · 3/2 이후도 매일 · 귀가편", "성수기·비수기 매일 · 3/2 이후도 매일", "13:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "강남역"],
    ["서울", "명동역"],
    ["서울", "신촌역"]
  ]),
  ppReturnRoute("phoenix-return-1300-sadang-26-27", "서울", "13시 사당선", "성수기 일요일 · 귀가편", "성수기 일요일", "13:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "사당역"]
  ]),
  ppReturnRoute("phoenix-return-1500-jamsil-26-27", "서울", "15시 잠실선", "성수기 토·일 · 귀가편", "성수기 토·일", "15:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"]
  ]),
  ppReturnRoute("phoenix-return-1700-central-26-27", "서울", "17시 도심선", "성수기·비수기 매일 · 귀가편", "성수기·비수기 매일", "17:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "강남역"],
    ["서울", "신촌역"]
  ]),
  ppReturnRoute("phoenix-return-1700-nowon-26-27", "서울", "17시 노원선", "성수기 매일 · 비수기 토·일 · 귀가편", "성수기 매일 · 비수기 토·일", "17:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "석계역"],
    ["서울", "노원역"]
  ]),
  ppReturnRoute("phoenix-return-1700-mokdong-26-27", "서울", "17시 사당·목동선", "성수기 매일 · 비수기 토·일 · 귀가편", "성수기 매일 · 비수기 토·일", "17:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "사당역"],
    ["서울", "목동역"]
  ]),
  ppReturnRoute("phoenix-return-1700-guro-26-27", "서울", "17시 신림·구디선", "성수기 토·일 · 비수기 중단 · 귀가편", "성수기 토·일", "17:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "신림역"],
    ["서울", "구로디지털단지역"]
  ]),
  ppReturnRoute("phoenix-return-1700-west-gyeonggi-26-27", "경기", "17시 서현·범계·송내선", "성수기 매일 · 비수기 토·일 · 백석 경유 · 귀가편", "성수기 매일 · 비수기 토·일", "17:00", [
    ["성남", "서현역"],
    ["안양", "범계역"],
    ["부천", "송내역"],
    ["고양", "백석역"]
  ]),
  ppReturnRoute("phoenix-return-1700-dongtan-26-27", "경기", "17시 영통·동탄선", "성수기·비수기 토·일 · 귀가편", "성수기·비수기 토·일", "17:00", [
    ["수원", "영통"],
    ["화성", "동탄라마다"],
    ["화성", "동탄역"]
  ])
];

// 26/27 Vivaldi Park shuttle routes — confirmed 2026-12-15 (live operator checks).
// Two operators, NOT Purple Bus. HotHyun chose to include the domestic Rideus
// routes too, even though their pages carry no explicit 26/27 label (see note
// in vdDomesticFare); the foreigner-only Daemyung Tour page is explicitly
// 2026/27 ("2026/27 Season Ski Shuttle", Seoul 2026-11-27 ~ 2027-03-01).
// Domestic: 라이더스(그레이스트래블) — booking https://www.busline.co.kr/page/vivaldipark,
// timetable https://vivaldipark.rideus.net/vivaldipark/page/1. All 16 outbound
// + 15 return routes match 25/26; night/overnight stop lists are fuller on the
// live page than the 25/26 records (extra stops added, e.g. 동대문·건대 on the
// night Sinchon line, 여의도 21:10 → 21:15 on the overnight Mokdong line).
// One new morning route: 외국인 전용 홍대 07:30 → 명동 롯데호텔 08:00 → CALT 08:30.
// Fares confirmed 2026-12-16 on the operator booking site
// https://vivabus.co.kr/sono/ ("요금안내", one-way basis): Seoul + 성남·하남·
// 구리·의정부 adult 10,000 / child 8,000; other Gyeonggi/Incheon adult 11,000 /
// child 9,000; on-site payment +1,000. All 32 domestic routes board in Seoul
// except the Nowon·Guri line (구리 is in the 10,000 band), so every route here
// is adult 10,000 / round-trip 20,000 — round-trip verified in the booking flow
// (2026-12-19 Hongdae 06:30 one-way 10,000 to checkout, no login; round-trip
// search showed adult 20,000, no round-trip discount). busline (16:30) and
// rideus (17:00) disagree on the booking deadline and on max passengers —
// left as a check item, not in code.
// Foreign: 대명투어 — https://vivabus.net/, timetable
// https://vivabus.net/en/vivabus/page/vivaldi-timetable. Times match 25/26;
// two late-morning routes run 2026-12-05 ~ 2027-02-21 only, the 13:00 Hongdae
// return 2026-12-25 ~ 2027-02-06 only. Fares unchanged (adult 10,000/20,000);
// child (under 13) 8,000/16,000 newly confirmed. Incheon Airport route:
// listed with a season on 2026-12-15, gone from the timetable and booking
// origins on 2026-12-18 recheck — treated as not operating, check item.
// Local buses (양덕원 1,700원 · 홍천 2,000원 · 춘천 7,400원, 2026-12-18) are public transit, not affiliate
// shuttles, and are not in code (Konjiam precedent).
const vdDomesticBookingUrl = "https://www.busline.co.kr/page/vivaldipark";
const vdDomesticSourceUrl = "https://vivaldipark.rideus.net/vivaldipark/page/1";
const vdDomesticPeriod = "시즌 날짜 미표기 · 2026-12-15 현재 시간표 기준";
const vdDomesticFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "single_ride",
  oneWayAdult: 10000,
  roundTripAdult: 20000,
  note: "대인 편도 10,000원·왕복 20,000원 · 소인 편도 8,000원 · 현장결제 +1,000원 · 26/27 라벨 미표기 (2026-12-16 vivabus.co.kr/sono 요금안내·예약 화면 확인)"
};
const vdForeignBookingUrl = "https://vivabus.net/";
const vdForeignSourceUrl = "https://vivabus.net/en/vivabus/page/vivaldi-timetable";
const vdForeignFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "single_ride",
  oneWayAdult: 10000,
  roundTripAdult: 20000,
  note: "외국인 전용 · 소인(13세 미만) 편도 8,000원·왕복 16,000원 · 취소·변경 출발 2일 전까지 무료, 이후 100% 위약금 · 노쇼 환불 불가"
};

function vdDomesticRoute(
  id: string,
  name: string,
  operationNote: string,
  days: string,
  stops: StopInput[]
): SkiShuttleRoute {
  return {
    id,
    resortId: "vivaldi",
    season: "26/27",
    operator: "라이더스(그레이스트래블)",
    operatorPhone: "033-439-7695",
    region: "서울",
    name,
    operationNote,
    arrivalName: "비발디파크",
    directions: ["outbound"],
    fare: vdDomesticFare,
    service: { period: vdDomesticPeriod, days, bookingRequirement: "이용 전일 16:00까지 예약 (2026-12-18 재확인: 예약 페이지·소노 FAQ 모두 전날 16:00)" },
    bookingUrl: vdDomesticBookingUrl,
    sourceUrl: vdDomesticSourceUrl,
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

function vdDomesticReturnRoute(
  id: string,
  name: string,
  operationNote: string,
  days: string,
  departureTime: string,
  stops: ReturnStopInput[]
): SkiShuttleRoute {
  const stopObjects = stops.map(([city, name], index) => ({ id: `${id}-${index + 1}`, city, name }));
  return {
    id,
    resortId: "vivaldi",
    season: "26/27",
    operator: "라이더스(그레이스트래블)",
    operatorPhone: "033-439-7695",
    region: "서울",
    name,
    operationNote,
    arrivalName: "비발디파크",
    directions: ["return"],
    returnTime: departureTime,
    returnService: {
      departureName: "비발디파크 버스주차장",
      departureTime,
      stopOrder: "listed",
      stops: stopObjects,
      note: `${days} · 하차 노선은 예약 화면에서 재확인`
    },
    fare: vdDomesticFare,
    service: { period: vdDomesticPeriod, days, bookingRequirement: "이용 전일 16:00까지 예약 (2026-12-18 재확인)" },
    bookingUrl: vdDomesticBookingUrl,
    sourceUrl: vdDomesticSourceUrl,
    stops: stopObjects,
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

function vdForeignRoute(
  id: string,
  name: string,
  operationNote: string,
  period: string,
  stops: StopInput[]
): SkiShuttleRoute {
  return {
    id,
    resortId: "vivaldi",
    season: "26/27",
    operator: "대명투어",
    operatorPhone: "031-765-7965",
    region: "서울",
    name,
    operationNote,
    arrivalName: "비발디파크",
    directions: ["outbound"],
    priceLabel: "외국인 전용 편도 10,000원 · 왕복 20,000원",
    fare: vdForeignFare,
    service: { period, days: period, bookingRequirement: "대명투어 홈페이지 사전 예약 · 출발 15분 전 탑승 권장" },
    bookingUrl: vdForeignBookingUrl,
    sourceUrl: vdForeignSourceUrl,
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

function vdForeignReturnRoute(
  id: string,
  name: string,
  operationNote: string,
  period: string,
  departureTime: string,
  stops: ReturnStopInput[]
): SkiShuttleRoute {
  const stopObjects = stops.map(([city, name], index) => ({ id: `${id}-${index + 1}`, city, name }));
  return {
    id,
    resortId: "vivaldi",
    season: "26/27",
    operator: "대명투어",
    operatorPhone: "031-765-7965",
    region: "서울",
    name,
    operationNote,
    arrivalName: "비발디파크",
    directions: ["return"],
    returnTime: departureTime,
    returnService: {
      departureName: "비발디파크 스키하우스 1층",
      departureTime,
      stopOrder: "listed",
      stops: stopObjects,
      note: `${period} · 하차 위치는 교통 상황에 따라 변경 가능`
    },
    priceLabel: "외국인 전용 편도 10,000원 · 왕복 20,000원",
    fare: vdForeignFare,
    service: { period, days: period, bookingRequirement: "대명투어 홈페이지 사전 예약 · 출발 15분 전 탑승 권장" },
    bookingUrl: vdForeignBookingUrl,
    sourceUrl: vdForeignSourceUrl,
    stops: stopObjects,
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

const vivaldiDomesticRoutes2627: SkiShuttleRoute[] = [
  vdDomesticRoute("vivaldi-domestic-sinchon-early-26-27", "새벽 신촌·건대선", "새벽 노선 · 예약 인원이 없으면 미운행", "요일 구분 없음", [
    ["서울", "신촌역", "06:10"],
    ["서울", "광화문", "06:30"],
    ["서울", "동대문역사문화공원역", "06:40"],
    ["서울", "왕십리역", "06:50"],
    ["서울", "건대입구역", "07:05"]
  ]),
  vdDomesticRoute("vivaldi-domestic-mokdong-early-26-27", "새벽 목동·여의도선", "새벽 노선 · 예약 인원이 없으면 미운행", "요일 구분 없음", [
    ["서울", "목동역", "06:10"],
    ["서울", "대림역", "06:25"],
    ["서울", "영등포역", "06:35"],
    ["서울", "여의도역", "06:45"]
  ]),
  vdDomesticRoute("vivaldi-domestic-sadang-early-26-27", "새벽 서울대·압구정선", "새벽 노선 · 예약 인원이 없으면 미운행", "요일 구분 없음", [
    ["서울", "서울대입구역", "06:10"],
    ["서울", "사당역", "06:30"],
    ["서울", "반포", "06:45"],
    ["서울", "압구정", "06:55"]
  ]),
  vdDomesticRoute("vivaldi-domestic-sinchon-morning-26-27", "오전 신촌·건대선", "오전 노선 · 예약 인원이 없으면 미운행", "요일 구분 없음", [
    ["서울", "신촌역", "08:00"],
    ["서울", "광화문", "08:30"],
    ["서울", "동대문역사문화공원역", "08:50"],
    ["서울", "건대입구역", "09:20"]
  ]),
  vdDomesticRoute("vivaldi-domestic-foreign-hongdae-morning-26-27", "오전 외국인 전용 홍대선", "오전 노선 · 외국인 전용 · 예약 인원이 없으면 미운행", "요일 구분 없음", [
    ["서울", "홍대입구역", "07:30"],
    ["서울", "명동 롯데호텔", "08:00"],
    ["서울", "CALT", "08:30"]
  ]),
  vdDomesticRoute("vivaldi-domestic-sinchon-late-morning-26-27", "오전 신촌·광나루선", "오전 노선 · 예약 인원이 없으면 미운행", "요일 구분 없음", [
    ["서울", "신촌역", "09:20"],
    ["서울", "광화문", "09:40"],
    ["서울", "군자역", "10:10"],
    ["서울", "광나루역", "10:20"]
  ]),
  vdDomesticRoute("vivaldi-domestic-nowon-morning-26-27", "오전 노원·구리선", "오전 노선 · 예약 인원이 없으면 미운행", "요일 구분 없음", [
    ["서울", "노원역", "07:50"],
    ["서울", "태릉입구역", "08:20"],
    ["구리", "구리", "08:50"]
  ]),
  vdDomesticRoute("vivaldi-domestic-jamsil-afternoon-26-27", "오후 종합운동장선", "야간 스키 운영일 오후 노선 · 예약 인원이 없으면 미운행", "야간 스키 운영일", [
    ["서울", "종합운동장역", "15:00"]
  ]),
  vdDomesticRoute("vivaldi-domestic-sinchon-afternoon-26-27", "오후 신촌선", "야간 스키 운영일 오후 노선 · 예약 인원이 없으면 미운행", "야간 스키 운영일", [
    ["서울", "신촌역", "16:30"]
  ]),
  vdDomesticRoute("vivaldi-domestic-sadang-afternoon-26-27", "오후 사당선", "야간 스키 운영일 오후 노선 · 예약 인원이 없으면 미운행", "야간 스키 운영일", [
    ["서울", "사당역", "15:30"]
  ]),
  vdDomesticRoute("vivaldi-domestic-nowon-afternoon-26-27", "오후 노원선", "야간 스키 운영일 오후 노선 · 예약 인원이 없으면 미운행", "야간 스키 운영일", [
    ["서울", "노원역", "15:30"]
  ]),
  vdDomesticRoute("vivaldi-domestic-sinchon-night-26-27", "야간 신촌·광화문선", "야간 스키 운영일 · 예약 인원이 없으면 미운행", "야간 스키 운영일", [
    ["서울", "신촌역", "19:00"],
    ["서울", "광화문", "19:30"],
    ["서울", "동대문역사문화공원역", "19:50"],
    ["서울", "건대입구역", "20:20"]
  ]),
  vdDomesticRoute("vivaldi-domestic-mokdong-night-26-27", "야간 목동선", "야간 스키 운영일 · 예약 인원이 없으면 미운행", "야간 스키 운영일", [
    ["서울", "목동역", "19:30"],
    ["서울", "대림역", "19:45"],
    ["서울", "영등포역", "19:55"],
    ["서울", "여의도역", "20:05"]
  ]),
  vdDomesticRoute("vivaldi-domestic-nowon-night-26-27", "야간 노원선", "야간 스키 운영일 · 예약 인원이 없으면 미운행", "야간 스키 운영일", [
    ["서울", "노원역", "19:30"],
    ["서울", "태릉입구역", "20:00"],
    ["구리", "구리", "20:30"]
  ]),
  vdDomesticRoute("vivaldi-domestic-sinchon-overnight-26-27", "밤샘 신촌·광화문선", "밤샘 스키 운영일 · 예약 인원이 없으면 미운행", "밤샘 스키 운영일", [
    ["서울", "신촌역", "21:00"],
    ["서울", "광화문", "21:30"],
    ["서울", "동대문역사문화공원역", "21:50"],
    ["서울", "건대입구역", "22:20"]
  ]),
  vdDomesticRoute("vivaldi-domestic-dongdaemun-overnight-26-27", "밤샘 동대문·건대선", "밤샘 스키 운영일 · 예약 인원이 없으면 미운행", "밤샘 스키 운영일", [
    ["서울", "동대문역사문화공원역", "21:00"],
    ["서울", "광화문", "21:30"],
    ["서울", "건대입구역", "22:20"]
  ]),
  vdDomesticRoute("vivaldi-domestic-mokdong-overnight-26-27", "밤샘 목동·여의도선", "밤샘 스키 운영일 · 예약 인원이 없으면 미운행", "밤샘 스키 운영일", [
    ["서울", "목동역", "20:40"],
    ["서울", "대림역", "20:55"],
    ["서울", "영등포역", "21:05"],
    ["서울", "여의도역", "21:15"]
  ])
];

const vivaldiDomesticReturnRoutes2627: SkiShuttleRoute[] = [
  vdDomesticReturnRoute("vivaldi-domestic-return-0830-jamsil-26-27", "08시 30분 종합운동장행", "오전 귀가편 · 예약 인원이 없으면 미운행", "매일", "08:30", [
    ["서울", "종합운동장역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-1300-jamsil-26-27", "13시 종합운동장행", "오후 귀가편 · 예약 인원이 없으면 미운행", "매일", "13:00", [
    ["서울", "종합운동장역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-1300-sinchon-26-27", "13시 신촌행", "오후 귀가편 · 예약 인원이 없으면 미운행", "매일", "13:00", [
    ["서울", "신촌역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-1300-sadang-26-27", "13시 사당행", "오후 귀가편 · 예약 인원이 없으면 미운행", "매일", "13:00", [
    ["서울", "사당역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-1300-nowon-26-27", "13시 노원행", "오후 귀가편 · 예약 인원이 없으면 미운행", "매일", "13:00", [
    ["서울", "노원역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-1730-jamsil-26-27", "17시 30분 종합운동장행", "저녁 귀가편 · 예약 인원이 없으면 미운행", "매일", "17:30", [
    ["서울", "종합운동장역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-1730-sinchon-26-27", "17시 30분 신촌행", "저녁 귀가편 · 예약 인원이 없으면 미운행", "매일", "17:30", [
    ["서울", "신촌역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-1730-sadang-26-27", "17시 30분 사당행", "저녁 귀가편 · 예약 인원이 없으면 미운행", "매일", "17:30", [
    ["서울", "사당역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-1730-nowon-26-27", "17시 30분 노원행", "저녁 귀가편 · 예약 인원이 없으면 미운행", "매일", "17:30", [
    ["서울", "노원역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-2230-sinchon-26-27", "22시 30분 신촌행", "야간 스키 운영일 · 예약 인원이 없으면 미운행", "야간 스키 운영일", "22:30", [
    ["서울", "신촌역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-2230-jamsil-26-27", "22시 30분 잠실행", "야간 스키 운영일 · 예약 인원이 없으면 미운행", "야간 스키 운영일", "22:30", [
    ["서울", "잠실역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-0530-sinchon-26-27", "05시 30분 신촌행", "밤샘 스키 운영일 · 예약 인원이 없으면 미운행", "밤샘 스키 운영일", "05:30", [
    ["서울", "신촌역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-0530-jamsil-26-27", "05시 30분 잠실행", "밤샘 스키 운영일 · 예약 인원이 없으면 미운행", "밤샘 스키 운영일", "05:30", [
    ["서울", "잠실역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-0100-26-27", "01시 잠실행", "심야 스키 운영일 · 예약 인원이 없으면 미운행", "심야 스키 운영일", "01:00", [
    ["서울", "잠실역"]
  ]),
  vdDomesticReturnRoute("vivaldi-domestic-return-0300-26-27", "03시 잠실행", "심야 스키 운영일 · 예약 인원이 없으면 미운행", "심야 스키 운영일", "03:00", [
    ["서울", "잠실역"]
  ])
];

const vivaldiForeignRoutes2627: SkiShuttleRoute[] = [
  vdForeignRoute("vivaldi-foreign-hongdae-0630-26-27", "외국인 전용 06시 30분 홍대선", "Open ~ 3/1 · 외국인 전용 유료 셔틀", "2026-11-27 ~ 2027-03-01", [
    ["서울", "홍대입구역", "06:30"],
    ["서울", "동대문역사문화공원역", "07:00"],
    ["서울", "건대입구역", "07:20"]
  ]),
  vdForeignRoute("vivaldi-foreign-hongdae-0900-26-27", "외국인 전용 09시 홍대선", "2026-12-05 ~ 2027-02-21 · 외국인 전용 유료 셔틀", "2026-12-05 ~ 2027-02-21", [
    ["서울", "홍대입구역", "09:00"],
    ["서울", "건대입구역", "10:00"]
  ]),
  vdForeignRoute("vivaldi-foreign-jamsil-0720-26-27", "외국인 전용 07시 20분 종합운동장선", "Open ~ 3/1 · 외국인 전용 유료 셔틀", "2026-11-27 ~ 2027-03-01", [
    ["서울", "종합운동장역", "07:20"]
  ]),
  vdForeignRoute("vivaldi-foreign-jamsil-1030-26-27", "외국인 전용 10시 30분 종합운동장선", "2026-12-05 ~ 2027-02-21 · 외국인 전용 유료 셔틀", "2026-12-05 ~ 2027-02-21", [
    ["서울", "종합운동장역", "10:30"]
  ])
];

const vivaldiForeignReturnRoutes2627: SkiShuttleRoute[] = [
  vdForeignReturnRoute("vivaldi-foreign-return-1300-jamsil-26-27", "외국인 전용 13시 종합운동장행", "Open ~ 3/1 · 외국인 전용 유료 셔틀", "2026-11-27 ~ 2027-03-01", "13:00", [
    ["서울", "종합운동장역"]
  ]),
  vdForeignReturnRoute("vivaldi-foreign-return-1300-hongdae-26-27", "외국인 전용 13시 홍대행", "2026-12-25 ~ 2027-02-06 · 외국인 전용 유료 셔틀", "2026-12-25 ~ 2027-02-06", "13:00", [
    ["서울", "홍대입구역"]
  ]),
  vdForeignReturnRoute("vivaldi-foreign-return-1700-jamsil-26-27", "외국인 전용 17시 종합운동장행", "Open ~ 3/1 · 외국인 전용 유료 셔틀", "2026-11-27 ~ 2027-03-01", "17:00", [
    ["서울", "종합운동장역"]
  ]),
  vdForeignReturnRoute("vivaldi-foreign-return-1700-hongdae-26-27", "외국인 전용 17시 홍대행", "Open ~ 3/1 · 외국인 전용 유료 셔틀", "2026-11-27 ~ 2027-03-01", "17:00", [
    ["서울", "건대입구역"],
    ["서울", "동대문역사문화공원역"],
    ["서울", "홍대입구역"]
  ])
];

// 26/27 Welli Hilli shuttle routes — confirmed 2026-12-15, rechecked 2026-12-18
// (Purple Bus values unchanged; free 원주/둔내역 local shuttles added, which
// were missing from the first pass. The resort homepage season-pass table
// disagrees with the Purple Bus shop — parked as a check item.)
// 대원관광 Purple Bus — https://skibus.purplebus.co.kr/Wh/
// ("웰리힐리파크 26/27 동계 셔틀버스(수도권)"). Season pass 265,000 KRW
// (was 250,000 in 25/26; confirmed on the KD season-pass page, matching the
// Yongpyong page). Single-ride adult one-way 18,000 / round-trip 32,000 /
// field 20,000; child (age 4–elementary) one-way 18,000 / round-trip 26,000 /
// field 20,000. Round-trip only within 5 days. Bus+lift PKG "준비 중"
// (no prices) — check item. Arrival "서관 앞 주차장" (page wording, shorter
// than the 25/26 "웰리힐리파크 서관 앞 버스주차장").
// Changes vs 25/26: 위례선 new (감일 06:00, 위례 06:10, 종합운동장 06:40);
// 안양선 산본 removed / 판교 added, first stops 10 minutes earlier, renamed
// "안양선" with replacementKey; 일산선 first four stops 5 minutes earlier
// (same as Yongpyong); 노원선 peak weekdays dropped; 13:00/17:00 도심선 add
// 홍대 as a drop-off; 17:00 도심선 now runs off-peak daily too. Removed:
// 성신여대·청량리선 (absent from the season table and daily lookups).
// 11:00 잠실선 is a Yongpyong-origin bus via Welli Hilli; the season table
// says 매일 but the 2026-12-15 daily lookup did not show it — included per
// the season table, discrepancy parked as a check item.
const whUrl = "https://skibus.purplebus.co.kr/Wh/";
const whPeriod = "2026-12-05 ~ 2027-03-01 · 성수기 2026-12-26 ~ 2027-02-14 · 구정연휴 2027-02-05 ~ 02-09 단축운행";
const whFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "season_pass",
  seasonPassAdult: 265000,
  oneWayAdult: 18000,
  roundTripAdult: 32000,
  note: "단건 대인 편도 18,000원·왕복 32,000원·현장 편도 20,000원 · 소인 편도 18,000원·왕복 26,000원·현장 20,000원 · 왕복은 5일 이내만 · KD통합 교통시즌권 370,000원 · X6-Mini통합 325,000원 · 버스+리프트 PKG 준비 중"
};

function whRoute(
  id: string,
  region: string,
  name: string,
  operationNote: string,
  days: string,
  stops: StopInput[],
  opts: { replacementKey?: string } = {}
): SkiShuttleRoute {
  return {
    ...(opts.replacementKey ? { replacementKey: opts.replacementKey } : {}),
    id,
    resortId: "wellihilli",
    season: "26/27",
    operator: "대원관광",
    operatorPhone: "02-2201-7710",
    region,
    name,
    operationNote,
    arrivalName: "서관 앞 주차장",
    directions: ["outbound"],
    priceLabel: "편도 18,000원 · 교통시즌권 265,000원",
    fare: whFare,
    service: { period: whPeriod, days, bookingRequirement: "대원관광 홈페이지 사전 예약 · 전화 예약 불가 · 예약 3주 전부터 가능" },
    bookingUrl: whUrl,
    sourceUrl: whUrl,
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: "2026-12-18"
  };
}

function whReturnRoute(
  id: string,
  region: string,
  name: string,
  operationNote: string,
  days: string,
  departureTime: string,
  stops: ReturnStopInput[]
): SkiShuttleRoute {
  const stopObjects = stops.map(([city, name], index) => ({ id: `${id}-${index + 1}`, city, name }));
  return {
    id,
    resortId: "wellihilli",
    season: "26/27",
    operator: "대원관광",
    operatorPhone: "02-2201-7710",
    region,
    name,
    operationNote,
    arrivalName: "서관 앞 주차장",
    directions: ["return"],
    returnTime: departureTime,
    returnService: {
      departureName: "서관 앞 주차장",
      departureTime,
      stopOrder: "listed",
      stops: stopObjects,
      note: `${days} · 구정연휴 2027-02-05 ~ 02-09 단축운행`
    },
    priceLabel: "편도 18,000원 · 교통시즌권 265,000원",
    fare: whFare,
    service: { period: whPeriod, days, bookingRequirement: "대원관광 홈페이지 사전 예약 · 전화 예약 불가 · 예약 3주 전부터 가능" },
    bookingUrl: whUrl,
    sourceUrl: whUrl,
    stops: stopObjects,
    dataStatus: "confirmed",
    lastCheckedAt: "2026-12-18"
  };
}

const wellihilliKdRoutes2627: SkiShuttleRoute[] = [
  whRoute("wellihilli-kd-sadang-26-27", "서울", "사당·강남선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 매일", [
    ["서울", "사당역", "05:55"],
    ["서울", "양재역", "06:10"],
    ["서울", "도곡역", "06:12"],
    ["서울", "대치역", "06:15"],
    ["서울", "종합운동장", "06:40"]
  ]),
  whRoute("wellihilli-kd-sinchon-26-27", "서울", "홍대·신촌선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 토·일", [
    ["서울", "홍대입구", "05:40"],
    ["서울", "신촌역", "05:45"],
    ["서울", "광흥창역", "05:50"],
    ["서울", "마포역", "05:55"],
    ["서울", "종합운동장", "06:40"]
  ]),
  whRoute("wellihilli-kd-myeongdong-26-27", "서울", "명동·강남선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 운행 없음", [
    ["서울", "명동역", "05:45"],
    ["서울", "동대문", "05:55"],
    ["서울", "강남역", "06:07"],
    ["서울", "종합운동장", "06:40"]
  ]),
  whRoute("wellihilli-kd-nowon-26-27", "서울", "노원·광나루선", "성수기 평일 축소 · 토·일 운행", "성수기 토·일 · 비수기 토·일 · 3/2부터 운행 없음", [
    ["서울", "노원역", "05:35"],
    ["서울", "석계역", "05:45"],
    ["서울", "군자역", "06:00"],
    ["서울", "광나루역", "06:05"],
    ["서울", "종합운동장", "06:40"]
  ]),
  whRoute("wellihilli-kd-mokdong-26-27", "서울", "강서·목동선", "성수기 매일 · 비수기 토·일", "성수기 매일 · 비수기 토·일 · 3/2부터 운행 없음", [
    ["서울", "강서", "05:35"],
    ["서울", "목동역", "05:45"],
    ["서울", "여의도", "06:00"],
    ["서울", "종합운동장", "06:40"]
  ]),
  whRoute("wellihilli-kd-sillim-26-27", "서울", "구디·신림선", "성수기 토·일만 운행", "성수기 토·일 · 비수기·3/2부터 운행 없음", [
    ["서울", "구로디지털단지역", "05:45"],
    ["서울", "신림역", "05:55"],
    ["서울", "서울대입구역", "06:00"],
    ["서울", "이수역", "06:10"],
    ["서울", "종합운동장", "06:40"]
  ]),
  whRoute("wellihilli-kd-wirye-26-27", "서울", "위례선", "성수기 토·일만 운행", "성수기 토·일 · 비수기·3/2부터 운행 없음", [
    ["서울", "감일", "06:00"],
    ["서울", "위례", "06:10"],
    ["서울", "종합운동장", "06:40"]
  ]),
  whRoute("wellihilli-kd-bundang-26-27", "경기", "수지·분당선", "성수기·비수기 토·일", "성수기·비수기 토·일 · 3/2부터 운행 없음", [
    ["용인", "수지", "06:05"],
    ["용인", "죽전", "06:10"],
    ["성남", "미금역", "06:15"],
    ["성남", "정자역", "06:20"],
    ["성남", "서현역", "06:40"]
  ]),
  whRoute("wellihilli-kd-anyang-26-27", "경기", "안양선", "성수기·비수기 토·일", "성수기·비수기 토·일 · 3/2부터 운행 없음", [
    ["안양", "범계역", "05:40"],
    ["안양", "평촌역", "05:50"],
    ["안양", "인덕원역", "06:00"],
    ["성남", "판교", "06:10"],
    ["성남", "서현역", "06:40"]
  ], { replacementKey: "wellihilli|대원관광|산본·안양선" }),
  whRoute("wellihilli-kd-ilsan-26-27", "경기", "일산선", "성수기·비수기 토·일", "성수기·비수기 토·일 · 3/2부터 운행 없음", [
    ["고양", "대화역", "05:15"],
    ["고양", "주엽역", "05:20"],
    ["고양", "정발산역", "05:25"],
    ["고양", "백석역", "05:30"],
    ["부천", "송내역", "06:10"]
  ]),
  whRoute("wellihilli-kd-incheon-26-27", "인천", "인천·부평선", "성수기·비수기 토·일", "성수기·비수기 토·일 · 3/2부터 운행 없음", [
    ["인천", "인천터미널", "05:15"],
    ["인천", "간석오거리", "05:25"],
    ["인천", "부평역", "05:40"],
    ["부천", "송내역", "06:10"]
  ]),
  whRoute("wellihilli-kd-sadang-morning-26-27", "서울", "오전 사당·강남선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 매일", [
    ["서울", "사당역", "09:00"],
    ["서울", "양재역", "09:20"],
    ["서울", "도곡역", "09:25"],
    ["서울", "대치역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  whRoute("wellihilli-kd-sinchon-morning-26-27", "서울", "오전 홍대·신촌선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 운행 없음", [
    ["서울", "홍대입구", "08:50"],
    ["서울", "신촌역", "08:55"],
    ["서울", "광흥창역", "09:00"],
    ["서울", "마포역", "09:10"],
    ["서울", "종합운동장", "10:00"]
  ]),
  whRoute("wellihilli-kd-myeongdong-morning-26-27", "서울", "오전 명동·강남선", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 운행 없음", [
    ["서울", "명동역", "08:45"],
    ["서울", "동대문", "08:55"],
    ["서울", "강남역", "09:25"],
    ["서울", "종합운동장", "10:00"]
  ]),
  whRoute("wellihilli-kd-nowon-morning-26-27", "서울", "오전 노원·광나루선", "성수기 토·일만 운행", "성수기 토·일 · 비수기·3/2부터 운행 없음", [
    ["서울", "노원역", "08:55"],
    ["서울", "석계역", "09:05"],
    ["서울", "군자역", "09:25"],
    ["서울", "광나루역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  whRoute("wellihilli-kd-night-26-27", "서울", "야간 종합운동장선", "성수기 금요일만 운행", "성수기 금요일", [
    ["서울", "종합운동장", "20:00"]
  ])
];

const wellihilliReturnRoutes2627: SkiShuttleRoute[] = [
  whReturnRoute("wellihilli-return-1100-jamsil-26-27", "서울", "11시 잠실선", "용평발 웰리힐리경유 · 성수기 매일 (시즌 시간표 기준)", "성수기 매일 · 비수기·3/2부터 운행 없음", "11:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"]
  ]),
  whReturnRoute("wellihilli-return-1300-central-26-27", "서울", "13시 도심선", "홍대 경유 · 귀가편", "성수기·비수기 매일 · 3/2부터 매일", "13:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "명동역"],
    ["서울", "신촌역"],
    ["서울", "홍대입구"]
  ]),
  whReturnRoute("wellihilli-return-1700-central-26-27", "서울", "17시 도심선", "홍대 경유 · 귀가편", "성수기·비수기 매일 · 3/2부터 운행 없음", "17:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "명동역"],
    ["서울", "신촌역"],
    ["서울", "홍대입구"]
  ]),
  whReturnRoute("wellihilli-return-1700-gyeonggi-26-27", "경기", "17시 경기선", "귀가편", "성수기·비수기 토·일 · 3/2부터 운행 없음", "17:00", [
    ["성남", "서현역"],
    ["부천", "송내역"]
  ])
];

// 웰리힐리파크 free local shuttles — official pages, rechecked 2026-12-18.
// 원주 스키셔틀 https://www.wellihillipark.com/home/guide/map/wp-shuttle and
// 둔내 스키셔틀 https://www.wellihillipark.com/home/guide/map/ktx, both
// labelled 2026.12.11~2027.02.28 and free. Neither page states operating
// weekdays or a reservation rule. Both are circular tables; each row is
// modelled once per direction (원주/둔내역 → resort outbound, resort →
// 원주/둔내역 return). The resort stop is 서관앞 대형버스 주차장.
const whLocalPeriod = "2026-12-11 ~ 2027-02-28";
const whLocalFare: NonNullable<SkiShuttleRoute["fare"]> = { type: "free", note: "무료 셔틀 · 정원 초과 시 다음 셔틀 이용 · 정류장에서 손을 들어 탑승 의사 표시" };

function whLocalRoute(
  id: string,
  name: string,
  direction: "outbound" | "return",
  departureTime: string,
  stops: Array<[city: string, name: string, time?: string]>,
  note: string,
  sourceUrl: string
): SkiShuttleRoute {
  const stopObjects = stops.map(([city, stopName, time], index) => ({ id: `${id}-${index + 1}`, city, name: stopName, ...(time ? { departureTime: time } : {}) }));
  return {
    id,
    resortId: "wellihilli",
    season: "26/27",
    operator: "웰리힐리파크",
    region: "강원",
    name,
    operationNote: note || "무료 셔틀 · 공식 시간표 기준",
    arrivalName: "서관앞 대형버스 주차장",
    directions: [direction],
    ...(direction === "return" ? { returnTime: departureTime, returnService: { departureName: "서관앞 대형버스 주차장", departureTime, stopOrder: "listed" as const, stops: stopObjects, note: note || "무료 셔틀 · 공식 시간표 기준" } } : {}),
    priceLabel: "무료 셔틀",
    fare: whLocalFare,
    service: { period: whLocalPeriod, days: "공식 시간표 기준 (요일 표기 없음)", bookingRequirement: "예약 안내 없음 · 정류장 출발 5분 전 도착" },
    bookingUrl: sourceUrl,
    sourceUrl,
    stops: stopObjects,
    dataStatus: "confirmed",
    lastCheckedAt: "2026-12-18"
  };
}

const wellihilliLocalRoutes2627: SkiShuttleRoute[] = [
  whLocalRoute("wellihilli-wonju-0725-26-27", "07:25 원주선", "outbound", "07:25", [
      ["원주", "원일로 지하상가 정류장", "07:25"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)", "07:26"],
      ["원주", "KBS 방송국 정류장", "07:27"],
      ["원주", "원주 고등학교 정류장", "07:28"],
      ["원주", "원주 시니어 클럽 정류장", "07:34"],
      ["원주", "KT 남원주 지사 정류장", "07:35"],
      ["원주", "한신1차 아파트 정류장", "07:36"],
      ["원주", "치악 체육관 정류장", "07:38"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)", "07:39"],
      ["원주", "금불 사거리 정류장", "07:40"],
      ["원주", "롯데 아파트 정류장", "07:41"],
      ["원주", "단계 사거리 정류장 (플러스마트 앞)", "07:45"],
      ["원주", "현대 자동차 건너편 정류장", "07:48"],
      ["원주", "태장 삼거리 정류장", "07:49"],
      ["원주", "태장2동 북원신협 앞", "07:50"],
      ["횡성", "횡성 휴게소 하행 환승 정류장", "08:07"]
  ], "원주 출발 무료 셔틀 · 리조트 08:20 도착", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-wonju-0940-26-27", "09:40 원주선", "outbound", "09:40", [
      ["원주", "원일로 지하상가 정류장", "09:40"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)", "09:41"],
      ["원주", "KBS 방송국 정류장", "09:42"],
      ["원주", "원주 고등학교 정류장", "09:43"],
      ["원주", "원주 시니어 클럽 정류장", "09:49"],
      ["원주", "KT 남원주 지사 정류장", "09:50"],
      ["원주", "한신1차 아파트 정류장", "09:51"],
      ["원주", "치악 체육관 정류장", "09:53"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)", "09:54"],
      ["원주", "금불 사거리 정류장", "09:55"],
      ["원주", "롯데 아파트 정류장", "09:56"],
      ["원주", "단계 사거리 정류장 (플러스마트 앞)", "10:00"],
      ["원주", "현대 자동차 건너편 정류장", "10:03"],
      ["원주", "태장 삼거리 정류장", "10:04"],
      ["원주", "태장2동 북원신협 앞", "10:05"],
      ["횡성", "횡성 휴게소 하행 환승 정류장", "10:22"]
  ], "원주 출발 무료 셔틀 · 리조트 10:35 도착", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-wonju-1340-26-27", "13:40 원주선", "outbound", "13:40", [
      ["원주", "원일로 지하상가 정류장", "13:40"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)", "13:41"],
      ["원주", "KBS 방송국 정류장", "13:42"],
      ["원주", "원주 고등학교 정류장", "13:43"],
      ["원주", "원주 시니어 클럽 정류장", "13:49"],
      ["원주", "KT 남원주 지사 정류장", "13:50"],
      ["원주", "한신1차 아파트 정류장", "13:51"],
      ["원주", "치악 체육관 정류장", "13:53"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)", "13:54"],
      ["원주", "금불 사거리 정류장", "13:55"],
      ["원주", "롯데 아파트 정류장", "13:56"],
      ["원주", "단계 사거리 정류장 (플러스마트 앞)", "14:00"],
      ["원주", "현대 자동차 건너편 정류장", "14:03"],
      ["원주", "태장 삼거리 정류장", "14:04"],
      ["원주", "태장2동 북원신협 앞", "14:05"],
      ["횡성", "횡성 휴게소 하행 환승 정류장", "14:22"]
  ], "원주 출발 무료 셔틀 · 리조트 14:35 도착", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-wonju-1540-26-27", "15:40 원주선", "outbound", "15:40", [
      ["원주", "원일로 지하상가 정류장", "15:40"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)", "15:41"],
      ["원주", "KBS 방송국 정류장", "15:42"],
      ["원주", "원주 고등학교 정류장", "15:43"],
      ["원주", "원주 시니어 클럽 정류장", "15:49"],
      ["원주", "KT 남원주 지사 정류장", "15:50"],
      ["원주", "한신1차 아파트 정류장", "15:51"],
      ["원주", "치악 체육관 정류장", "15:53"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)", "15:54"],
      ["원주", "금불 사거리 정류장", "15:55"],
      ["원주", "롯데 아파트 정류장", "15:56"],
      ["원주", "단계 사거리 정류장 (플러스마트 앞)", "16:00"],
      ["원주", "현대 자동차 건너편 정류장", "16:03"],
      ["원주", "태장 삼거리 정류장", "16:04"],
      ["원주", "태장2동 북원신협 앞", "16:05"],
      ["횡성", "횡성 휴게소 하행 환승 정류장", "16:22"]
  ], "원주 출발 무료 셔틀 · 리조트 16:35 도착", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-wonju-1710-26-27", "17:10 원주선", "outbound", "17:10", [
      ["원주", "원일로 지하상가 정류장", "17:10"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)", "17:11"],
      ["원주", "KBS 방송국 정류장", "17:12"],
      ["원주", "원주 고등학교 정류장", "17:13"],
      ["원주", "원주 시니어 클럽 정류장", "17:19"],
      ["원주", "KT 남원주 지사 정류장", "17:20"],
      ["원주", "한신1차 아파트 정류장", "17:21"],
      ["원주", "치악 체육관 정류장", "17:23"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)", "17:24"],
      ["원주", "금불 사거리 정류장", "17:25"],
      ["원주", "롯데 아파트 정류장", "17:26"],
      ["원주", "단계 사거리 정류장 (플러스마트 앞)", "17:30"],
      ["원주", "현대 자동차 건너편 정류장", "17:33"],
      ["원주", "태장 삼거리 정류장", "17:34"],
      ["원주", "태장2동 북원신협 앞", "17:35"],
      ["횡성", "횡성 휴게소 하행 환승 정류장", "17:52"]
  ], "야간운영 시에만 운행 · 리조트 18:05 도착", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-wonju-1930-26-27", "19:30 원주선", "outbound", "19:30", [
      ["원주", "원일로 지하상가 정류장", "19:30"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)", "19:31"],
      ["원주", "KBS 방송국 정류장", "19:32"],
      ["원주", "원주 고등학교 정류장", "19:33"],
      ["원주", "원주 시니어 클럽 정류장", "19:39"],
      ["원주", "KT 남원주 지사 정류장", "19:40"],
      ["원주", "한신1차 아파트 정류장", "19:41"],
      ["원주", "치악 체육관 정류장", "19:43"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)", "19:44"],
      ["원주", "금불 사거리 정류장", "19:45"],
      ["원주", "롯데 아파트 정류장", "19:46"],
      ["원주", "단계 사거리 정류장 (플러스마트 앞)", "19:50"],
      ["원주", "현대 자동차 건너편 정류장", "19:53"],
      ["원주", "태장 삼거리 정류장", "19:54"],
      ["원주", "태장2동 북원신협 앞", "19:55"],
      ["횡성", "횡성 휴게소 하행 환승 정류장", "20:12"]
  ], "원주 출발 무료 셔틀 · 리조트 20:25 도착", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-return-wonju-0900-26-27", "09:00 원주 귀가선", "return", "09:00", [
      ["원주", "원일로 지하상가 정류장"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)"],
      ["원주", "KBS 방송국 정류장"],
      ["원주", "원주 고등학교 정류장"],
      ["원주", "원주 시니어 클럽 정류장"],
      ["원주", "KT 남원주 지사 정류장"],
      ["원주", "한신1차 아파트 정류장"],
      ["원주", "치악 체육관 정류장"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)"],
      ["원주", "금불 사거리 정류장"],
      ["원주", "롯데 아파트 정류장"],
      ["원주", "단계 사거리 정류장 (플러스마트 앞)"],
      ["원주", "현대 자동차 건너편 정류장"],
      ["원주", "태장 삼거리 정류장"],
      ["원주", "태장2동 북원신협 앞"],
      ["횡성", "횡성 휴게소 하행 환승 정류장"]
  ], "리조트 출발 원주행 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-return-wonju-1300-26-27", "13:00 원주 귀가선", "return", "13:00", [
      ["원주", "원일로 지하상가 정류장"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)"],
      ["원주", "KBS 방송국 정류장"],
      ["원주", "원주 고등학교 정류장"],
      ["원주", "원주 시니어 클럽 정류장"],
      ["원주", "KT 남원주 지사 정류장"],
      ["원주", "한신1차 아파트 정류장"],
      ["원주", "치악 체육관 정류장"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)"],
      ["원주", "금불 사거리 정류장"],
      ["원주", "롯데 아파트 정류장"],
      ["원주", "단계 사거리 정류장 (플러스마트 앞)"],
      ["원주", "현대 자동차 건너편 정류장"],
      ["원주", "태장 삼거리 정류장"],
      ["원주", "태장2동 북원신협 앞"],
      ["횡성", "횡성 휴게소 하행 환승 정류장"]
  ], "리조트 출발 원주행 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-return-wonju-1500-26-27", "15:00 원주 귀가선", "return", "15:00", [
      ["원주", "원일로 지하상가 정류장"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)"],
      ["원주", "KBS 방송국 정류장"],
      ["원주", "원주 고등학교 정류장"],
      ["원주", "원주 시니어 클럽 정류장"],
      ["원주", "KT 남원주 지사 정류장"],
      ["원주", "한신1차 아파트 정류장"],
      ["원주", "치악 체육관 정류장"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)"],
      ["원주", "금불 사거리 정류장"],
      ["원주", "롯데 아파트 정류장"],
      ["원주", "단계 사거리 정류장 (플러스마트 앞)"],
      ["원주", "현대 자동차 건너편 정류장"],
      ["원주", "태장 삼거리 정류장"],
      ["원주", "태장2동 북원신협 앞"],
      ["횡성", "횡성 휴게소 하행 환승 정류장"]
  ], "리조트 출발 원주행 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-return-wonju-1630-26-27", "16:30 원주 귀가선", "return", "16:30", [
      ["원주", "원일로 지하상가 정류장"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)"],
      ["원주", "KBS 방송국 정류장"],
      ["원주", "원주 고등학교 정류장"],
      ["원주", "원주 시니어 클럽 정류장"],
      ["원주", "KT 남원주 지사 정류장"],
      ["원주", "한신1차 아파트 정류장"],
      ["원주", "치악 체육관 정류장"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)"]
  ], "주간운영 시 SK텔레콤 원주지점 종점 · 야간운영 시 이후 구간도 운행", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-return-wonju-2100-26-27", "21:00 원주 귀가선", "return", "21:00", [
      ["원주", "원일로 지하상가 정류장"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)"],
      ["원주", "KBS 방송국 정류장"],
      ["원주", "원주 고등학교 정류장"],
      ["원주", "원주 시니어 클럽 정류장"],
      ["원주", "KT 남원주 지사 정류장"],
      ["원주", "한신1차 아파트 정류장"],
      ["원주", "치악 체육관 정류장"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)"]
  ], "SK텔레콤 원주지점 종점", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-return-wonju-2230-26-27", "22:30 원주 귀가선", "return", "22:30", [
      ["원주", "원일로 지하상가 정류장"],
      ["원주", "중앙시장 정류장 (12/20까지) · 강원감영 정류장 (12/21부터)"],
      ["원주", "KBS 방송국 정류장"],
      ["원주", "원주 고등학교 정류장"],
      ["원주", "원주 시니어 클럽 정류장"],
      ["원주", "KT 남원주 지사 정류장"],
      ["원주", "한신1차 아파트 정류장"],
      ["원주", "치악 체육관 정류장"],
      ["원주", "SK 텔레콤 원주지점 정류장 (AK 건너편)"]
  ], "야간운영 시에만 운행 · SK텔레콤 원주지점 종점", "https://www.wellihillipark.com/home/guide/map/wp-shuttle"),
  whLocalRoute("wellihilli-dunnae-0720-26-27", "07:20 둔내역선", "outbound", "07:20", [
      ["횡성", "KTX 둔내역", "07:20"]
  ], "KTX 둔내역 출발 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-dunnae-0940-26-27", "09:40 둔내역선", "outbound", "09:40", [
      ["횡성", "KTX 둔내역", "09:40"]
  ], "KTX 둔내역 출발 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-dunnae-1135-26-27", "11:35 둔내역선", "outbound", "11:35", [
      ["횡성", "KTX 둔내역", "11:35"]
  ], "KTX 둔내역 출발 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-dunnae-1315-26-27", "13:15 둔내역선", "outbound", "13:15", [
      ["횡성", "KTX 둔내역", "13:15"]
  ], "KTX 둔내역 출발 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-dunnae-1600-26-27", "16:00 둔내역선", "outbound", "16:00", [
      ["횡성", "KTX 둔내역", "16:00"]
  ], "KTX 둔내역 출발 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-dunnae-1755-26-27", "17:55 둔내역선", "outbound", "17:55", [
      ["횡성", "KTX 둔내역", "17:55"]
  ], "KTX 둔내역 출발 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-dunnae-2000-26-27", "20:00 둔내역선", "outbound", "20:00", [
      ["횡성", "KTX 둔내역", "20:00"]
  ], "KTX 둔내역 출발 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-dunnae-2210-26-27", "22:10 둔내역선", "outbound", "22:10", [
      ["횡성", "KTX 둔내역", "22:10"]
  ], "KTX 둔내역 출발 무료 셔틀", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-return-dunnae-0705-26-27", "07:05 둔내역 귀가선", "return", "07:05", [
      ["횡성", "농협 앞 (둔내)"],
      ["횡성", "GS25 백두 2호점 앞"],
      ["횡성", "신둔내터미널"],
      ["횡성", "경림아파트 앞"],
      ["횡성", "KTX 둔내역"]
  ], "리조트 출발 둔내역행 무료 셔틀 · 둔내 시내 정류장 경유", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-return-dunnae-0925-26-27", "09:25 둔내역 귀가선", "return", "09:25", [
      ["횡성", "농협 앞 (둔내)"],
      ["횡성", "GS25 백두 2호점 앞"],
      ["횡성", "신둔내터미널"],
      ["횡성", "경림아파트 앞"],
      ["횡성", "KTX 둔내역"]
  ], "리조트 출발 둔내역행 무료 셔틀 · 둔내 시내 정류장 경유", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-return-dunnae-1120-26-27", "11:20 둔내역 귀가선", "return", "11:20", [
      ["횡성", "농협 앞 (둔내)"],
      ["횡성", "GS25 백두 2호점 앞"],
      ["횡성", "신둔내터미널"],
      ["횡성", "경림아파트 앞"],
      ["횡성", "KTX 둔내역"]
  ], "리조트 출발 둔내역행 무료 셔틀 · 둔내 시내 정류장 경유", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-return-dunnae-1300-26-27", "13:00 둔내역 귀가선", "return", "13:00", [
      ["횡성", "농협 앞 (둔내)"],
      ["횡성", "GS25 백두 2호점 앞"],
      ["횡성", "신둔내터미널"],
      ["횡성", "경림아파트 앞"],
      ["횡성", "KTX 둔내역"]
  ], "리조트 출발 둔내역행 무료 셔틀 · 둔내 시내 정류장 경유", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-return-dunnae-1545-26-27", "15:45 둔내역 귀가선", "return", "15:45", [
      ["횡성", "농협 앞 (둔내)"],
      ["횡성", "GS25 백두 2호점 앞"],
      ["횡성", "신둔내터미널"],
      ["횡성", "경림아파트 앞"],
      ["횡성", "KTX 둔내역"]
  ], "리조트 출발 둔내역행 무료 셔틀 · 둔내 시내 정류장 경유", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-return-dunnae-1740-26-27", "17:40 둔내역 귀가선", "return", "17:40", [
      ["횡성", "농협 앞 (둔내)"],
      ["횡성", "GS25 백두 2호점 앞"],
      ["횡성", "신둔내터미널"],
      ["횡성", "경림아파트 앞"],
      ["횡성", "KTX 둔내역"]
  ], "리조트 출발 둔내역행 무료 셔틀 · 둔내 시내 정류장 경유", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-return-dunnae-1945-26-27", "19:45 둔내역 귀가선", "return", "19:45", [
      ["횡성", "농협 앞 (둔내)"],
      ["횡성", "GS25 백두 2호점 앞"],
      ["횡성", "신둔내터미널"],
      ["횡성", "경림아파트 앞"],
      ["횡성", "KTX 둔내역"]
  ], "리조트 출발 둔내역행 무료 셔틀 · 둔내 시내 정류장 경유", "https://www.wellihillipark.com/home/guide/map/ktx"),
  whLocalRoute("wellihilli-return-dunnae-2155-26-27", "21:55 둔내역 귀가선", "return", "21:55", [
      ["횡성", "농협 앞 (둔내)"],
      ["횡성", "GS25 백두 2호점 앞"],
      ["횡성", "신둔내터미널"],
      ["횡성", "경림아파트 앞"],
      ["횡성", "KTX 둔내역"]
  ], "리조트 출발 둔내역행 무료 셔틀 · 둔내 시내 정류장 경유", "https://www.wellihillipark.com/home/guide/map/ktx")
];

// 26/27 Alpensia shuttle routes — confirmed 2026-12-15 (live operator checks).
// Two operators. (1) 경기대원고속관광 Purple Bus — https://skibus.purplebus.co.kr/Ap/
// ("26/27 동계 셔틀버스 안내", 운행 2026-11-27 ~ 2027-03-01). The 25/26
// single 명동선 became a full 수도권 network like Yongpyong/Phoenix/Welli Hilli:
// 18 outbound rows + Incheon Airport line. Single-ride adult one-way 20,000 /
// round-trip 36,000 / field 22,000; child 16,000 / 28,000 / 18,000. Round-trip
// only within 5 days. Season pass 용평/알펜시아 305,000 KRW (KD page, matching
// the Yongpyong page). Reservation from 4 weeks ahead; no-show bus does not run.
// Arrival wording differs by page: daily timetable "리조트 버스주차장", main
// guidance "알펜시아 웰컴센터 앞" — code keeps the latter (also the 25/26 name).
// The 25/26 13:10 return is gone; returns are now 10:10 / 12:30 / 14:30 / 16:30.
// Afternoon bus 14:30: season table says Mon–Sat peak, but the 2026-12-26 (Sat)
// daily lookup showed none (same pattern as Phoenix) — parked as a check item.
// (2) 알펜시아 리조트 free KTX 진부역 shuttle — official directions page
// (https://www.alpensia.com/guide/directions-public.do). Times and free fare are
// identical to 25/26, but the page carries NO 26/27 label ("스키시즌 운행기간은
// 별도 안내일까지" only) — included by HotHyun's decision as the Vivaldi Rideus
// exception, with the caveat recorded here. The official page still shows the
// 25/26 direct-line info (09:30, 34,000원, 편도 불가), which conflicts with the
// live Purple Bus page — the operator page governs.
// Stop names follow the codebase convention ("사당역" etc.); the season-table
// image omits "역" on some stops.
const apUrl = "https://skibus.purplebus.co.kr/Ap/";
const apPeriod = "2026-11-27 ~ 2027-03-01 · 성수기 2026-12-26 ~ 2027-02-14 · 구정연휴 2027-02-05 ~ 02-09 단축운행";
const apFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "season_pass",
  seasonPassAdult: 305000,
  oneWayAdult: 20000,
  roundTripAdult: 36000,
  note: "단건 대인 편도 20,000원·왕복 36,000원·현장 편도 22,000원 · 소인 편도 16,000원·왕복 28,000원·현장 18,000원 · 왕복은 5일 이내만 · KD통합 교통시즌권 370,000원"
};
const apAirportFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "single_ride",
  oneWayAdult: 40000,
  roundTripAdult: 80000,
  note: "소인 편도 35,000원·왕복 70,000원 · 현장결제 불가 · 시즌권 무료탑승 불가 · 운행 기간 2026-12-07 ~ 2027-02-12 · 용평·알펜시아·라마다 경유"
};

function apRoute(
  id: string,
  region: string,
  name: string,
  operationNote: string,
  days: string,
  stops: StopInput[],
  opts: { replacementKey?: string; fare?: NonNullable<SkiShuttleRoute["fare"]>; priceLabel?: string; period?: string } = {}
): SkiShuttleRoute {
  return {
    ...(opts.replacementKey ? { replacementKey: opts.replacementKey } : {}),
    id,
    resortId: "alpensia",
    season: "26/27",
    operator: "경기대원고속관광",
    operatorPhone: "02-2201-7710",
    region,
    name,
    operationNote,
    arrivalName: "알펜시아 웰컴센터 앞",
    directions: ["outbound"],
    priceLabel: opts.priceLabel ?? "편도 20,000원 · 교통시즌권 305,000원",
    fare: opts.fare ?? apFare,
    service: { period: opts.period ?? apPeriod, days, bookingRequirement: "대원관광 홈페이지 사전 예약 · 전화 예약 불가 · 예약 4주 전부터 가능" },
    bookingUrl: apUrl,
    sourceUrl: apUrl,
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

function apReturnRoute(
  id: string,
  region: string,
  name: string,
  operationNote: string,
  days: string,
  departureTime: string,
  stops: ReturnStopInput[],
  opts: { fare?: NonNullable<SkiShuttleRoute["fare"]>; priceLabel?: string; period?: string } = {}
): SkiShuttleRoute {
  const stopObjects = stops.map(([city, name], index) => ({ id: `${id}-${index + 1}`, city, name }));
  return {
    id,
    resortId: "alpensia",
    season: "26/27",
    operator: "경기대원고속관광",
    operatorPhone: "02-2201-7710",
    region,
    name,
    operationNote,
    arrivalName: "알펜시아 웰컴센터 앞",
    directions: ["return"],
    returnTime: departureTime,
    returnService: {
      departureName: "알펜시아 웰컴센터 앞",
      departureTime,
      stopOrder: "listed",
      stops: stopObjects,
      note: `${days} · 구정연휴 2027-02-05 ~ 02-09 단축운행`
    },
    priceLabel: opts.priceLabel ?? "편도 20,000원 · 교통시즌권 305,000원",
    fare: opts.fare ?? apFare,
    service: { period: opts.period ?? apPeriod, days, bookingRequirement: "대원관광 홈페이지 사전 예약 · 전화 예약 불가 · 예약 4주 전부터 가능" },
    bookingUrl: apUrl,
    sourceUrl: apUrl,
    stops: stopObjects,
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

const alpensiaKdRoutes2627: SkiShuttleRoute[] = [
  apRoute("alpensia-kd-sadang-dawn-26-27", "서울", "사당선 새벽차", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 운행 없음", [
    ["서울", "사당역", "05:35"],
    ["서울", "양재역", "05:50"],
    ["서울", "도곡역", "05:52"],
    ["서울", "대치역", "05:55"],
    ["서울", "종합운동장", "06:20"]
  ]),
  apRoute("alpensia-kd-sadang-morning-26-27", "서울", "사당선 오전차", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 운행 없음", [
    ["서울", "사당역", "09:00"],
    ["서울", "양재역", "09:20"],
    ["서울", "도곡역", "09:25"],
    ["서울", "대치역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  apRoute("alpensia-kd-sinchon-dawn-26-27", "서울", "신촌선 새벽차", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 토·일", [
    ["서울", "홍대입구", "05:25"],
    ["서울", "신촌역", "05:30"],
    ["서울", "광흥창역", "05:35"],
    ["서울", "마포역", "05:40"],
    ["서울", "종합운동장", "06:20"]
  ]),
  apRoute("alpensia-kd-sinchon-morning-26-27", "서울", "신촌선 오전차", "매일 운행 중심 · 종합운동장 합류", "성수기·비수기 매일 · 3/2부터 운행 없음", [
    ["서울", "홍대입구", "08:50"],
    ["서울", "신촌역", "08:55"],
    ["서울", "광흥창역", "09:00"],
    ["서울", "마포역", "09:10"],
    ["서울", "종합운동장", "10:00"]
  ]),
  apRoute("alpensia-kd-myeongdong-dawn-26-27", "서울", "명동선 새벽차", "3/2부터 매일 운행", "성수기·비수기 매일 · 3/2부터 매일", [
    ["서울", "명동역", "05:25"],
    ["서울", "동대문", "05:35"],
    ["서울", "강남역", "05:47"],
    ["서울", "종합운동장", "06:20"]
  ]),
  apRoute("alpensia-kd-myeongdong-morning-26-27", "서울", "명동선 오전차", "동대문·강남 경유 · 종합운동장 6번 출구", "성수기·비수기 매일 · 3/2부터 매일", [
    ["서울", "명동역", "08:45"],
    ["서울", "동대문", "08:55"],
    ["서울", "강남역", "09:25"],
    ["서울", "종합운동장", "10:00"]
  ], { replacementKey: "alpensia|경기대원고속관광|명동·종합운동장 정기노선" }),
  apRoute("alpensia-kd-nowon-dawn-26-27", "서울", "노원선 새벽차", "성수기·비수기 토·일", "성수기 토·일 · 비수기 토·일 · 3/2부터 운행 없음", [
    ["서울", "노원역", "05:15"],
    ["서울", "석계역", "05:25"],
    ["서울", "군자역", "05:40"],
    ["서울", "광나루역", "05:45"],
    ["서울", "종합운동장", "06:20"]
  ]),
  apRoute("alpensia-kd-nowon-morning-26-27", "서울", "노원선 오전차", "성수기 토·일만 운행", "성수기 토·일 · 비수기·3/2부터 운행 없음", [
    ["서울", "노원역", "08:55"],
    ["서울", "석계역", "09:05"],
    ["서울", "군자역", "09:25"],
    ["서울", "광나루역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  apRoute("alpensia-kd-mokdong-dawn-26-27", "서울", "목동선 새벽차", "성수기 매일 · 비수기 토·일", "성수기 매일 · 비수기 토·일 · 3/2부터 운행 없음", [
    ["서울", "강서", "05:15"],
    ["서울", "목동역", "05:25"],
    ["서울", "여의도", "05:40"],
    ["서울", "종합운동장", "06:20"]
  ]),
  apRoute("alpensia-kd-sillim-dawn-26-27", "서울", "신림선 새벽차", "성수기 토·일만 운행", "성수기 토·일 · 비수기·3/2부터 운행 없음", [
    ["서울", "구로디지털단지역", "05:25"],
    ["서울", "신림역", "05:35"],
    ["서울", "서울대입구역", "05:40"],
    ["서울", "이수역", "05:50"],
    ["서울", "종합운동장", "06:20"]
  ]),
  apRoute("alpensia-kd-wirye-dawn-26-27", "서울", "위례선 새벽차", "성수기 토·일만 운행", "성수기 토·일 · 비수기·3/2부터 운행 없음", [
    ["서울", "감일", "05:40"],
    ["서울", "위례", "05:50"],
    ["서울", "종합운동장", "06:20"]
  ]),
  apRoute("alpensia-kd-bundang-dawn-26-27", "경기", "분당선 새벽차", "성수기 매일 · 비수기 토·일", "성수기 매일 · 비수기 토·일 · 3/2부터 운행 없음", [
    ["용인", "수지", "06:05"],
    ["용인", "죽전", "06:10"],
    ["성남", "미금역", "06:15"],
    ["성남", "정자역", "06:20"],
    ["성남", "서현역", "06:40"]
  ]),
  apRoute("alpensia-kd-anyang-dawn-26-27", "경기", "안양선 새벽차", "성수기 매일 · 비수기 토·일", "성수기 매일 · 비수기 토·일 · 3/2부터 운행 없음", [
    ["안양", "범계역", "05:40"],
    ["안양", "평촌역", "05:50"],
    ["안양", "인덕원역", "06:00"],
    ["성남", "판교", "06:10"],
    ["성남", "서현역", "06:40"]
  ]),
  apRoute("alpensia-kd-ilsan-dawn-26-27", "경기", "일산선 새벽차", "성수기 매일 · 비수기 토·일", "성수기 매일 · 비수기 토·일 · 3/2부터 운행 없음", [
    ["고양", "대화역", "05:15"],
    ["고양", "주엽역", "05:20"],
    ["고양", "정발산역", "05:25"],
    ["고양", "백석역", "05:30"],
    ["부천", "송내역", "06:10"]
  ]),
  apRoute("alpensia-kd-incheon-dawn-26-27", "인천", "인천선 새벽차", "성수기 매일 · 비수기 토·일", "성수기 매일 · 비수기 토·일 · 3/2부터 운행 없음", [
    ["인천", "인천터미널", "05:15"],
    ["인천", "간석오거리", "05:25"],
    ["인천", "부평역", "05:40"],
    ["부천", "송내역", "06:10"]
  ]),
  apRoute("alpensia-kd-dongtan-dawn-26-27", "경기", "동탄선 새벽차", "성수기·비수기 토·일", "성수기 토·일 · 비수기 토·일 · 3/2부터 운행 없음", [
    ["화성", "동탄역", "06:00"],
    ["화성", "동탄라마다", "06:10"],
    ["수원", "영통역", "06:40"]
  ]),
  apRoute("alpensia-kd-sadang-afternoon-26-27", "서울", "사당선 오후차", "휘닉스 경유 · 12/26(토) 운행 여부는 예약 페이지에서 확인", "성수기 월~토 · 비수기·3/2부터 운행 없음", [
    ["서울", "종합운동장", "14:30"]
  ]),
  apRoute("alpensia-kd-night-26-27", "서울", "잠실선 저녁차", "웰리힐리 또는 휘닉스 경유 · 성수기 금요일만 운행", "성수기 금요일 · 비수기·3/2부터 운행 없음", [
    ["서울", "종합운동장", "20:00"]
  ]),
  apRoute("alpensia-kd-airport-26-27", "인천", "인천공항선", "예약 페이지의 인천공항 메뉴에서 운행일 확인 · 용평·라마다 경유", "운행 기간 12/7 ~ 2/12 · 요일 구분 미표기", [
    ["인천", "인천공항 2청사", "09:00"],
    ["인천", "인천공항 1청사", "09:30"]
  ], { fare: apAirportFare, priceLabel: "인천공항 편도 40,000원 · 왕복 80,000원", period: "2026-12-07 ~ 2027-02-12" })
];

const alpensiaKdReturnRoutes2627: SkiShuttleRoute[] = [
  apReturnRoute("alpensia-return-1010-jamsil-26-27", "서울", "10시 10분 잠실선", "웰리힐리 또는 휘닉스 경유 · 귀가편", "성수기 매일 · 비수기·3/2부터 운행 없음", "10:10", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"]
  ]),
  apReturnRoute("alpensia-return-1230-central-26-27", "서울", "12시 30분 도심선", "귀가편", "성수기·비수기 매일 · 3/2부터 매일", "12:30", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "명동역"],
    ["서울", "신촌역"],
    ["서울", "홍대입구"]
  ]),
  apReturnRoute("alpensia-return-1230-sadang-26-27", "서울", "12시 30분 사당선", "귀가편", "성수기·비수기 토·일 · 3/2부터 운행 없음", "12:30", [
    ["서울", "잠실역"],
    ["서울", "사당역"]
  ]),
  apReturnRoute("alpensia-return-1430-jamsil-26-27", "서울", "14시 30분 잠실선", "웰리힐리 또는 휘닉스 경유 · 귀가편", "성수기 토·일 · 비수기·3/2부터 운행 없음", "14:30", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"]
  ]),
  apReturnRoute("alpensia-return-1630-central-26-27", "서울", "16시 30분 도심선", "귀가편", "성수기·비수기 매일 · 3/2부터 매일", "16:30", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "명동역"],
    ["서울", "신촌역"],
    ["서울", "홍대입구"]
  ]),
  apReturnRoute("alpensia-return-1630-sadang-26-27", "서울", "16시 30분 사당·신림·목동선", "귀가편", "성수기 매일 · 비수기 토·일 · 3/2부터 운행 없음", "16:30", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "사당역"],
    ["서울", "신림역"],
    ["서울", "목동역"]
  ]),
  apReturnRoute("alpensia-return-1630-nowon-26-27", "서울", "16시 30분 노원선", "귀가편", "성수기 토·일 · 비수기·3/2부터 운행 없음", "16:30", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "노원역"]
  ]),
  apReturnRoute("alpensia-return-1630-gyeonggi-26-27", "경기", "16시 30분 경기선", "귀가편", "성수기 매일 · 비수기 토·일 · 3/2부터 운행 없음", "16:30", [
    ["성남", "서현역"],
    ["안양", "범계역"],
    ["부천", "송내역"],
    ["고양", "백석역"]
  ]),
  apReturnRoute("alpensia-return-1630-dongtan-26-27", "경기", "16시 30분 동탄선", "귀가편", "성수기 토·일 · 비수기 토·일 · 3/2부터 운행 없음", "16:30", [
    ["수원", "영통역"],
    ["화성", "동탄라마다"],
    ["화성", "동탄역"]
  ]),
  apReturnRoute("alpensia-return-1010-airport-26-27", "인천", "10시 10분 인천공항선", "귀가편 · 용평·라마다 경유", "운행 기간 12/7 ~ 2/12 · 요일 구분 미표기", "10:10", [
    ["인천", "인천공항 2청사"],
    ["인천", "인천공항 1청사"]
  ], { fare: apAirportFare, priceLabel: "인천공항 편도 40,000원 · 왕복 80,000원", period: "2026-12-07 ~ 2027-02-12" })
];

const alpensiaJinbuRoutes2627: SkiShuttleRoute[] = [
  {
    id: "alpensia-jinbu-1100-26-27",
    resortId: "alpensia",
    season: "26/27",
    operator: "알펜시아 리조트",
    operatorPhone: "033-339-0000",
    region: "강원 평창",
    name: "11시 진부역선",
    operationNote: "진부(오대산)역 11:00 출발 · 26/27 라벨 미표기 (2026-12-15 확인)",
    arrivalName: "알펜시아 웰컴센터 앞",
    directions: ["outbound"],
    priceLabel: "KTX 진부역 무료 셔틀",
    fare: { type: "free", roundTripAdult: 0, note: "무료 · 알펜시아 이용객 전용 · 예약 문자 확인 · 단체 이용 불가 · 선착순 좌석" },
    service: { period: "스키시즌 운행기간은 별도 안내일까지 · 26/27 라벨 미표기 (2026-12-15 확인)", days: "공식 운행일", bookingRequirement: "알펜시아 이용객 전용 · 예약 문자 확인 · 단체 이용 불가 · 선착순 좌석" },
    bookingUrl: "https://www.alpensia.com/guide/directions-public.do",
    sourceUrl: "https://www.alpensia.com/guide/directions-public.do",
    stops: [{ id: "alpensia-jinbu-1100-26-27-1", city: "평창", name: "KTX 진부(오대산)역", departureTime: "11:00" }],
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  },
  {
    id: "alpensia-jinbu-1410-26-27",
    resortId: "alpensia",
    season: "26/27",
    operator: "알펜시아 리조트",
    operatorPhone: "033-339-0000",
    region: "강원 평창",
    name: "14시 10분 진부역선",
    operationNote: "진부(오대산)역 14:10 출발 · 26/27 라벨 미표기 (2026-12-15 확인)",
    arrivalName: "알펜시아 웰컴센터 앞",
    directions: ["outbound"],
    priceLabel: "KTX 진부역 무료 셔틀",
    fare: { type: "free", roundTripAdult: 0, note: "무료 · 알펜시아 이용객 전용 · 예약 문자 확인 · 단체 이용 불가 · 선착순 좌석" },
    service: { period: "스키시즌 운행기간은 별도 안내일까지 · 26/27 라벨 미표기 (2026-12-15 확인)", days: "공식 운행일", bookingRequirement: "알펜시아 이용객 전용 · 예약 문자 확인 · 단체 이용 불가 · 선착순 좌석" },
    bookingUrl: "https://www.alpensia.com/guide/directions-public.do",
    sourceUrl: "https://www.alpensia.com/guide/directions-public.do",
    stops: [{ id: "alpensia-jinbu-1410-26-27-1", city: "평창", name: "KTX 진부(오대산)역", departureTime: "14:10" }],
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  },
  {
    id: "alpensia-return-jinbu-1030-26-27",
    resortId: "alpensia",
    season: "26/27",
    operator: "알펜시아 리조트",
    operatorPhone: "033-339-0000",
    region: "강원 평창",
    name: "10시 30분 진부역 귀가선",
    operationNote: "알펜시아 웰컴센터 10:30 출발 · 26/27 라벨 미표기 (2026-12-15 확인)",
    arrivalName: "알펜시아 웰컴센터 앞",
    directions: ["return"],
    returnTime: "10:30",
    returnService: { departureName: "알펜시아 웰컴센터 앞", departureTime: "10:30", stopOrder: "same_stops", note: "KTX 진부(오대산)역행 무료 셔틀 · 도로·열차 상황에 따라 변경 가능" },
    priceLabel: "KTX 진부역 무료 셔틀",
    fare: { type: "free", roundTripAdult: 0, note: "무료 · 알펜시아 이용객 전용 · 예약 문자 확인 · 단체 이용 불가 · 선착순 좌석" },
    service: { period: "스키시즌 운행기간은 별도 안내일까지 · 26/27 라벨 미표기 (2026-12-15 확인)", days: "공식 운행일", bookingRequirement: "알펜시아 이용객 전용 · 예약 문자 확인 · 단체 이용 불가 · 선착순 좌석" },
    bookingUrl: "https://www.alpensia.com/guide/directions-public.do",
    sourceUrl: "https://www.alpensia.com/guide/directions-public.do",
    stops: [{ id: "alpensia-return-jinbu-1030-26-27-1", city: "평창", name: "KTX 진부(오대산)역" }],
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  },
  {
    id: "alpensia-return-jinbu-1340-26-27",
    resortId: "alpensia",
    season: "26/27",
    operator: "알펜시아 리조트",
    operatorPhone: "033-339-0000",
    region: "강원 평창",
    name: "13시 40분 진부역 귀가선",
    operationNote: "알펜시아 웰컴센터 13:40 출발 · 26/27 라벨 미표기 (2026-12-15 확인)",
    arrivalName: "알펜시아 웰컴센터 앞",
    directions: ["return"],
    returnTime: "13:40",
    returnService: { departureName: "알펜시아 웰컴센터 앞", departureTime: "13:40", stopOrder: "same_stops", note: "KTX 진부(오대산)역행 무료 셔틀 · 도로·열차 상황에 따라 변경 가능" },
    priceLabel: "KTX 진부역 무료 셔틀",
    fare: { type: "free", roundTripAdult: 0, note: "무료 · 알펜시아 이용객 전용 · 예약 문자 확인 · 단체 이용 불가 · 선착순 좌석" },
    service: { period: "스키시즌 운행기간은 별도 안내일까지 · 26/27 라벨 미표기 (2026-12-15 확인)", days: "공식 운행일", bookingRequirement: "알펜시아 이용객 전용 · 예약 문자 확인 · 단체 이용 불가 · 선착순 좌석" },
    bookingUrl: "https://www.alpensia.com/guide/directions-public.do",
    sourceUrl: "https://www.alpensia.com/guide/directions-public.do",
    stops: [{ id: "alpensia-return-jinbu-1340-26-27-1", city: "평창", name: "KTX 진부(오대산)역" }],
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  }
];

// 26/27 O2 shuttle routes — rechecked 2026-12-18 against the resort's new
// notice "26/27 오투리조트 셔틀운행안내" (posted 2026-12-18):
// https://www.o2resort.com/news/show.xhtml?seq=6325
// The Taebaek Station link was completely retimed: from 2026-12-24, daily,
// 콘도↔스키장↔태백역, 4 round trips (태백역 출발 11:30·13:30·16:05·17:10,
// 스키장 출발 10:50·13:10·15:45·16:45). The old 09:00/12:55 outbound and
// 12:45/21:50 returns from the mobile traffic page are superseded — that
// page still shows the old table and a stale 2019-2020 season-bus poster,
// neither of which is current. Fare is still not stated (no "무료" wording),
// so fare stays "unknown". The 콘도↔스키장 circulator is now in the same
// 26/27 notice (daily, 7+7, night 17:40/21:30 on Fri/Sat/holiday eves) but
// stays out of code per HotHyun's earlier station-link-only choice — parked
// as a check item for his call. No 26/27 long-distance season bus is
// announced anywhere official.
const o2Url = "https://www.o2resort.com/news/show.xhtml?seq=6325";
const o2Period = "2026-12-24부터 매일 (종료일 미표기)";

function o2Route(
  id: string,
  name: string,
  direction: "outbound" | "return",
  departureTime: string,
  replacementKey?: string
): SkiShuttleRoute {
  const stop = { id: `${id}-1`, city: "태백", name: "태백역 광장", ...(direction === "outbound" ? { departureTime } : {}) };
  return {
    id,
    resortId: "o2",
    season: "26/27",
    operator: "오투리조트",
    operatorPhone: "033-580-7000",
    region: "강원 태백",
    name,
    operationNote: direction === "outbound"
      ? `태백역 ${departureTime} 출발 · 스키장 경유 콘도행 · 2026-12-24부터 매일`
      : `스키하우스 앞 ${departureTime} 출발 · 태백역행 · 2026-12-24부터 매일`,
    arrivalName: "오투리조트 스키하우스",
    directions: [direction],
    ...(direction === "return" ? { returnTime: departureTime, returnService: { departureName: "오투리조트 스키하우스 앞 도로", departureTime, stopOrder: "listed" as const, stops: [stop], note: "2026-12-24부터 매일" } } : {}),
    ...(replacementKey ? { replacementKey } : {}),
    priceLabel: "요금 미표기",
    fare: { type: "unknown", note: "요금 미표기 (2026-12-18 공지 확인) · 무료 표기 없음" },
    service: { period: o2Period, days: "매일", bookingRequirement: "예약 안내 없음" },
    bookingUrl: o2Url,
    sourceUrl: o2Url,
    stops: [stop],
    dataStatus: "confirmed",
    lastCheckedAt: "2026-12-18"
  };
}

const o2Routes2627: SkiShuttleRoute[] = [
  o2Route("o2-taebaek-station-1130-26-27", "11시 30분 태백역 연계선", "outbound", "11:30", "o2|오투리조트|09시 태백역 연계선"),
  o2Route("o2-taebaek-station-1330-26-27", "13시 30분 태백역 연계선", "outbound", "13:30", "o2|오투리조트|12시 55분 태백역 연계선"),
  o2Route("o2-taebaek-station-1605-26-27", "16시 05분 태백역 연계선", "outbound", "16:05"),
  o2Route("o2-taebaek-station-1710-26-27", "17시 10분 태백역 연계선", "outbound", "17:10"),
  o2Route("o2-return-taebaek-1050-26-27", "10시 50분 태백역 귀가편", "return", "10:50"),
  o2Route("o2-return-taebaek-1310-26-27", "13시 10분 태백역 귀가편", "return", "13:10"),
  o2Route("o2-return-taebaek-1545-26-27", "15시 45분 태백역 귀가편", "return", "15:45"),
  o2Route("o2-return-taebaek-1645-26-27", "16시 45분 태백역 귀가편", "return", "16:45")
];

// 26/27 Oak Valley shuttle routes — confirmed 2026-12-15 (live operator check).
// 오크밸리 직영 — https://oakvalley.co.kr/overview/location
// The 25/26 Wonju weekend shuttle (원주역·버스터미널 경유) has NO 26/27 notice
// and is NOT replaced here: the 26/27 service is a DIFFERENT one — the KTX
// Manjong Station shuttle (서원주역 경유, 힐스빌리지/빌리지센터행). Whether the
// Wonju shuttle returns under a separate notice is unknown (check item).
// Manjong fares are NOT stated on the page (no "무료" wording), so fare is
// "unknown" — unlike the 25/26 free shuttle. 1호/2호 operating days are also
// unstated. The circulator's 2–5회 빌리지센터→힐스빌리지 legs are unstated
// (only 1회 09:00→09:40 is shown); the 5회 pair 19:50/20:35 is listed as
// 힐스빌리지→빌리지센터 (45분, 1–4회와 같은 패턴) with the page's
// "(빌리지센터 기준)" note flagged as ambiguous in a check item.
// Operator phone uses the live site's 1588-7676 (the 25/26 code had
// 033-763-1005; discrepancy parked as a check item).
const ovUrl = "https://oakvalley.co.kr/overview/location";
const ovCommon = {
  resortId: "oakvalley",
  season: "26/27",
  operator: "오크밸리",
  operatorPhone: "1588-7676",
  region: "강원 원주",
  bookingUrl: ovUrl,
  sourceUrl: ovUrl,
  dataStatus: "confirmed",
  lastCheckedAt: checkedAt
} as const;
const ovManjongFare = { type: "unknown", note: "요금 미표기 (2026-12-15 확인) · 25/26 무료 셔틀과 별개 노선" } as const;
const ovCirculatorFare = { type: "unknown", note: "요금 미표기 (2026-12-18 확인)" } as const;
const ovManjongPeriod1 = "스키장 개장일 ~ 2027-02-21";
const ovManjongPeriod2 = "2026-12-19 ~ 2027-02-21 (이후 토·일 상시 운행)";
const ovCirculatorPeriod = "시즌 날짜 미표기 · 2026-12-18 현재 시간표 기준";
// Circulator retimed completely on recheck 2026-12-18: A/B routes, 5 each
// way, all stops and times now published, no reservation wording.
function ovCirculatorRoutes(): SkiShuttleRoute[] {
  const aStops = ["힐스빌리지", "월송리CC/뮤지엄 산", "성문안CC", "오크밸리CC", "빌라N", "빌리지센터"];
  const aTimes = [
    ["10:27", "10:32", "10:40", "10:50", "10:52", "10:55"],
    ["12:27", "12:32", "12:40", "12:50", "12:52", "12:55"],
    ["14:27", "14:32", "14:40", "14:50", "14:52", "14:55"],
    ["17:27", "17:32", "17:40", "17:50", "17:52", "17:55"],
    ["20:27", "20:32", "20:40", "20:50", "20:52", "20:55"]
  ];
  const bStops = [...aStops].reverse();
  const bTimes = [
    ["10:55", "10:58", "11:00", "11:10", "11:20", "11:25"],
    ["13:15", "13:18", "13:20", "13:28", "13:37", "13:43"],
    ["15:15", "15:18", "15:20", "15:28", "15:37", "15:43"],
    ["18:15", "18:18", "18:20", "18:28", "18:37", "18:43"],
    ["21:15", "21:18", "21:20", "21:28", "21:37", "21:43"]
  ];
  const make = (label: string, stops: string[], times: string[][], direction: "outbound" | "return"): SkiShuttleRoute[] =>
    times.map((row, i) => {
      const id = `oakvalley-circulator-${label.toLowerCase()}-${i + 1}-26-27`;
      const stopList = stops.map((name, j) => ({ id: `${id}-${j + 1}`, city: "원주", name, departureTime: row[j] }));
      return {
        ...ovCommon,
        id,
        name: `순환 ${label}노선 ${i + 1}회 ${stops[0]} → ${stops[stops.length - 1]}`,
        operationNote: `${stops[0]} ${row[0]} 출발 · ${stops[stops.length - 1]} ${row[row.length - 1]} 도착 · 요금·기간·요일 미표기`,
        arrivalName: `오크밸리 ${stops[stops.length - 1]}`,
        directions: [direction],
        ...(direction === "return" ? { returnTime: row[0], returnService: { departureName: `오크밸리 ${stops[0]}`, departureTime: row[0], stopOrder: "listed" as const, stops: stopList, note: "기간·요일 미표기" } } : {}),
        priceLabel: "요금 미표기",
        fare: ovCirculatorFare,
        service: { period: ovCirculatorPeriod, days: "미표기", bookingRequirement: "예약 안내 없음" },
        stops: stopList,
        lastCheckedAt: "2026-12-18"
      } as SkiShuttleRoute;
    });
  return [...make("A", aStops, aTimes, "outbound"), ...make("B", bStops, bTimes, "return")];
}

const oakvalleyRoutes2627: SkiShuttleRoute[] = [
  {
    ...ovCommon,
    id: "oakvalley-manjong-1-outbound-26-27",
    name: "1호 KTX만종역 → 힐스빌리지",
    operationNote: "KTX만종역 07:40 출발 · 운행 요일 미표기 · 요금 미표기",
    arrivalName: "오크밸리 힐스빌리지",
    directions: ["outbound"],
    priceLabel: "요금 미표기",
    fare: ovManjongFare,
    service: { period: ovManjongPeriod1, days: "미표기", bookingRequirement: "운행 요일·요금 미표기 · 탑승 전 공식 페이지 재확인" },
    stops: [
      { id: "oakvalley-manjong-1-outbound-26-27-1", city: "원주", name: "KTX만종역", departureTime: "07:40" },
      { id: "oakvalley-manjong-1-outbound-26-27-2", city: "원주", name: "서원주역", departureTime: "07:55" },
      { id: "oakvalley-manjong-1-outbound-26-27-3", city: "원주", name: "힐스빌리지", departureTime: "08:15" }
    ]
  },
  {
    ...ovCommon,
    id: "oakvalley-manjong-1-return-26-27",
    name: "1호 힐스빌리지 → KTX만종역",
    operationNote: "힐스빌리지 18:45 출발 · 서원주역 19:05 · KTX만종역 19:20 도착 · 운행 요일 미표기 · 요금 미표기",
    arrivalName: "오크밸리 힐스빌리지",
    directions: ["return"],
    returnTime: "18:45",
    returnService: { departureName: "오크밸리 힐스빌리지", departureTime: "18:45", stopOrder: "reverse", note: "스키장 개장일 ~ 2027-02-21 · 운행 요일 미표기" },
    priceLabel: "요금 미표기",
    fare: ovManjongFare,
    service: { period: ovManjongPeriod1, days: "미표기", bookingRequirement: "운행 요일·요금 미표기 · 탑승 전 공식 페이지 재확인" },
    stops: [
      { id: "oakvalley-manjong-1-return-26-27-1", city: "원주", name: "서원주역" },
      { id: "oakvalley-manjong-1-return-26-27-2", city: "원주", name: "KTX만종역" }
    ]
  },
  {
    ...ovCommon,
    id: "oakvalley-manjong-2-return-26-27",
    name: "2호 빌리지센터 → KTX만종역",
    operationNote: "빌리지센터 11:10 출발 · 힐스빌리지 11:20 · 서원주역 11:40 · KTX만종역 11:55 도착 · 운행 요일 미표기 · 요금 미표기",
    arrivalName: "오크밸리 빌리지센터",
    directions: ["return"],
    returnTime: "11:10",
    returnService: { departureName: "오크밸리 빌리지센터", departureTime: "11:10", stopOrder: "reverse", note: "2026-12-19 ~ 2027-02-21 (이후 토·일 상시 운행) · 운행 요일 미표기" },
    priceLabel: "요금 미표기",
    fare: ovManjongFare,
    service: { period: ovManjongPeriod2, days: "미표기", bookingRequirement: "운행 요일·요금 미표기 · 탑승 전 공식 페이지 재확인" },
    stops: [
      { id: "oakvalley-manjong-2-return-26-27-1", city: "원주", name: "힐스빌리지" },
      { id: "oakvalley-manjong-2-return-26-27-2", city: "원주", name: "서원주역" },
      { id: "oakvalley-manjong-2-return-26-27-3", city: "원주", name: "KTX만종역" }
    ]
  },
  {
    ...ovCommon,
    id: "oakvalley-manjong-2-outbound-26-27",
    name: "2호 KTX만종역 → 빌리지센터",
    operationNote: "KTX만종역 14:10 출발 · 운행 요일 미표기 · 요금 미표기",
    arrivalName: "오크밸리 빌리지센터",
    directions: ["outbound"],
    priceLabel: "요금 미표기",
    fare: ovManjongFare,
    service: { period: ovManjongPeriod2, days: "미표기", bookingRequirement: "운행 요일·요금 미표기 · 탑승 전 공식 페이지 재확인" },
    stops: [
      { id: "oakvalley-manjong-2-outbound-26-27-1", city: "원주", name: "KTX만종역", departureTime: "14:10" },
      { id: "oakvalley-manjong-2-outbound-26-27-2", city: "원주", name: "서원주역", departureTime: "14:25" },
      { id: "oakvalley-manjong-2-outbound-26-27-3", city: "원주", name: "힐스빌리지", departureTime: "14:45" },
      { id: "oakvalley-manjong-2-outbound-26-27-4", city: "원주", name: "빌리지센터", departureTime: "14:55" }
    ]
  },
  ...ovCirculatorRoutes()

];

// 26/27 Muju shuttle routes — confirmed 2026-12-15 (live operator check).
// 무주레져투어 — http://www.mujuro.co.kr/costbus/03_costbus_05.php
// Page header explicitly says "26/27 동계시즌 탑승지역 입니다.(PKG 8인이상
// 예약제로 운영합니다.)". Times and fares are identical to 25/26; child fares
// are newly confirmed (전주 18,000/36,000 · 익산 24,000/48,000 · 군산
// 30,000/60,000원). Season dates / operating days are not stated on the page.
// Package-combined fares (P-1/P-2, 6h only, weekday/weekend) exist on the fare
// page — 전주 대인 P-1 124,000/134,000 · P-2 143,000/152,000, 소인 P-1
// 104,000/112,000 · P-2 124,000/130,000; 익산 대인 P-1 136,000/146,000 · P-2
// 155,000/164,000, 소인 P-1 116,000/124,000 · P-2 136,000/142,000; 군산 대인
// P-1 148,000/158,000 · P-2 167,000/176,000, 소인 P-1 128,000/136,000 · P-2
// 148,000/154,000 — but P-1/P-2 definitions are not on the page, so they are
// recorded here as text only, not modeled. The 26/27 page does not state the
// drop-off order ('역순 하차' wording from 25/26 is absent); the return stop
// list keeps the 25/26 order. Operator mobile 010-3657-8809 is also listed.
// KD Tour (대원관광) runs a separate 수도권 Muju line, but its calendar page
// shows no times or fares on any checked date (2026-12-19/20/26/27/28,
// 2027-01-02) — times/fares only appear after selection and never appeared —
// so it is NOT included here; parked as a check item. The resort's own
// 15-passenger Solati shuttle (resumed 2026-09-01) has no routes/times either.
// Resort reopening date (2026-12-26 rumored) is NOT confirmed on the resort
// notice ("12월 6일 ~ 별도공지시까지" 휴장).
const mjUrl = "http://www.mujuro.co.kr/costbus/03_costbus_05.php";
const mjPeriod = "26/27 동계시즌 · 시즌 날짜 미표기 (2026-12-15 확인)";
const mjFareNote = "성인 기준 · 소인 전주 18,000/36,000원 · 익산 24,000/48,000원 · 군산 30,000/60,000원 · P-1/P-2 패키지 결합가(6시간) 요금표에 있음, 구성 미정의";
const mjFareByCity: Record<string, [oneWay: number, roundTrip: number]> = {
  전주: [20000, 40000],
  익산: [26000, 52000],
  군산: [32000, 64000]
};
type MjStopInput = [city: string, name: string, departureTime?: string];
const mjStops = (id: string, stops: MjStopInput[]) => stops.map(([city, name, departureTime], index) => {
  const [oneWayFareAdult, roundTripFareAdult] = mjFareByCity[city];
  return { id: `${id}-${index + 1}`, city, name, departureTime, oneWayFareAdult, roundTripFareAdult };
});

const mujuRoutes2627: SkiShuttleRoute[] = [
  {
    id: "muju-mujuro-early-26-27",
    resortId: "muju",
    season: "26/27",
    operator: "무주레져투어",
    operatorPhone: "063-231-8801 · 063-231-8777",
    region: "전북",
    name: "군산·익산·전주 새벽선",
    operationNote: "군산 06:00 · 익산 06:30 · 전주 07:20부터 · PKG 8명 이상 예약 운행",
    arrivalName: "무주 덕유산리조트 설천하우스",
    directions: ["outbound"],
    priceLabel: "성인 전주 왕복 4만원 · 익산 5.2만원 · 군산 6.4만원",
    fare: { type: "single_ride", note: mjFareNote },
    service: { period: mjPeriod, days: "PKG 8명 이상 예약 운행", bookingRequirement: "사전 예약 필수 · 당일 운행 여부 전화 확인" },
    bookingUrl: mjUrl,
    sourceUrl: mjUrl,
    stops: mjStops("muju-mujuro-early-26-27", [
      ["군산", "수송동 롯데마트 건너편 동양생명 앞", "06:00"],
      ["익산", "원광대 체육관 건너편 맥도널드 앞", "06:30"],
      ["전주", "스타벅스 앞·덕진광장 앞", "07:20"],
      ["전주", "전북일보사 건너편 기아자동차 앞", "07:22"],
      ["전주", "안골사거리 국민은행 인후동지점 앞", "07:30"],
      ["전주", "고려병원 건너편 버스정류장 앞", "07:35"]
    ]),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  },
  {
    id: "muju-mujuro-morning-26-27",
    resortId: "muju",
    season: "26/27",
    operator: "무주레져투어",
    operatorPhone: "063-231-8801 · 063-231-8777",
    region: "전북",
    name: "전주 오전선",
    operationNote: "전주 덕진광장 09:45부터 · 8명 이상 예약 운행",
    arrivalName: "무주 덕유산리조트 설천하우스",
    directions: ["outbound"],
    priceLabel: "성인 전주 왕복 4만원 · 익산 5.2만원 · 군산 6.4만원",
    fare: { type: "single_ride", note: mjFareNote },
    service: { period: mjPeriod, days: "PKG 8명 이상 예약 운행", bookingRequirement: "사전 예약 필수 · 당일 운행 여부 전화 확인" },
    bookingUrl: mjUrl,
    sourceUrl: mjUrl,
    stops: mjStops("muju-mujuro-morning-26-27", [
      ["전주", "스타벅스 앞·덕진광장 앞", "09:45"],
      ["전주", "전북일보사 건너편 기아자동차 앞", "09:50"],
      ["전주", "안골사거리 국민은행 인후동지점 앞", "09:57"],
      ["전주", "고려병원 건너편 버스정류장 앞", "10:00"]
    ]),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  },
  {
    id: "muju-mujuro-return-1300-26-27",
    resortId: "muju",
    season: "26/27",
    operator: "무주레져투어",
    operatorPhone: "063-231-8801 · 063-231-8777",
    region: "전북",
    name: "13시 귀가편",
    operationNote: "설천하우스 13:00 출발 · 8명 이상 예약 시 운행",
    arrivalName: "무주 덕유산리조트 설천하우스",
    directions: ["return"],
    returnTime: "13:00",
    returnService: { departureName: "무주 덕유산리조트 설천하우스", departureTime: "13:00", stopOrder: "same_stops", note: "8명 이상 예약 시 운행 · 운영 여부 당일 전화 확인 · 하차 순서는 26/27 페이지 미표기 (25/26 기록 순서 유지)" },
    priceLabel: "성인 전주 왕복 4만원 · 익산 5.2만원 · 군산 6.4만원",
    fare: { type: "single_ride", note: mjFareNote },
    service: { period: mjPeriod, days: "PKG 8명 이상 예약 운행", bookingRequirement: "8명 이상 예약 시 운행 · 당일 운행 여부 전화 확인" },
    bookingUrl: mjUrl,
    sourceUrl: mjUrl,
    stops: mjStops("muju-mujuro-return-1300-26-27", [
      ["전주", "고려병원 건너편 버스정류장 인근"],
      ["전주", "안골사거리 국민은행 인후동지점 인근"],
      ["전주", "전북일보사·기아자동차 인근"],
      ["전주", "덕진광장·스타벅스 인근"],
      ["익산", "원광대 체육관·맥도널드 인근"],
      ["군산", "수송동 롯데마트·동양생명 인근"]
    ]),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  },
  {
    id: "muju-mujuro-return-1630-26-27",
    resortId: "muju",
    season: "26/27",
    operator: "무주레져투어",
    operatorPhone: "063-231-8801 · 063-231-8777",
    region: "전북",
    name: "16시 30분 귀가편",
    operationNote: "설천하우스 16:30 출발 · 예약 시 운행",
    arrivalName: "무주 덕유산리조트 설천하우스",
    directions: ["return"],
    returnTime: "16:30",
    returnService: { departureName: "무주 덕유산리조트 설천하우스", departureTime: "16:30", stopOrder: "same_stops", note: "예약 시 운행 · 운영 여부 당일 전화 확인 · 하차 순서는 26/27 페이지 미표기 (25/26 기록 순서 유지)" },
    priceLabel: "성인 전주 왕복 4만원 · 익산 5.2만원 · 군산 6.4만원",
    fare: { type: "single_ride", note: mjFareNote },
    service: { period: mjPeriod, days: "PKG 8명 이상 예약 운행", bookingRequirement: "예약 시 운행 · 당일 운행 여부 전화 확인" },
    bookingUrl: mjUrl,
    sourceUrl: mjUrl,
    stops: mjStops("muju-mujuro-return-1630-26-27", [
      ["전주", "고려병원 건너편 버스정류장 인근"],
      ["전주", "안골사거리 국민은행 인후동지점 인근"],
      ["전주", "전북일보사·기아자동차 인근"],
      ["전주", "덕진광장·스타벅스 인근"],
      ["익산", "원광대 체육관·맥도널드 인근"],
      ["군산", "수송동 롯데마트·동양생명 인근"]
    ]),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  }
];

// 무주덕유산리조트 free 무주·구천동 shuttle — official page, rechecked
// 2026-12-18. https://www.mdysresort.com/guide/shuttle_bus.asp — dated
// "2026.9.1 ~" with no end date and no weekday statement, free 15-seat
// 쏠라티. Resort-bound buses do not drop off en route and resort-departing
// buses do not pick up en route. The 단지내 circulator (no fare or dates)
// and the 제휴버스 operator list (names/phones only) stay check items.
function mjLocalRoute(
  id: string,
  name: string,
  direction: "outbound" | "return",
  departureTime: string,
  stops: Array<[city: string, name: string, time: string]>
): SkiShuttleRoute {
  const stopObjects = stops.map(([city, stopName, time], index) => ({ id: `${id}-${index + 1}`, city, name: stopName, departureTime: time }));
  const sourceUrl = "https://www.mdysresort.com/guide/shuttle_bus.asp";
  return {
    id,
    resortId: "muju",
    season: "26/27",
    operator: "무주덕유산리조트",
    operatorPhone: "063-320-7113",
    region: "전북 무주",
    name,
    operationNote: "무주·구천동 무료 셔틀 (15인승 쏠라티)",
    arrivalName: "무주덕유산리조트",
    directions: [direction],
    ...(direction === "return" ? { returnTime: departureTime, returnService: { departureName: "무주덕유산리조트", departureTime, stopOrder: "listed" as const, stops: stopObjects, note: "무주읍행 무료 셔틀" } } : {}),
    priceLabel: "무료 셔틀",
    fare: { type: "free", note: "무료 셔틀" },
    service: { period: "2026-09-01부터 (종료일 미표기)", days: "공식 시간표 기준 (요일 표기 없음)", bookingRequirement: "예약 안내 없음" },
    bookingUrl: sourceUrl,
    sourceUrl,
    stops: stopObjects,
    dataStatus: "confirmed",
    lastCheckedAt: "2026-12-18"
  };
}

const mujuLocalRoutes2627: SkiShuttleRoute[] = [
  mjLocalRoute("muju-local-0500-26-27", "05:00 무주읍·구천동선", "outbound", "05:00", [
      ["무주", "무주관광안내소 위 P1주차장", "05:00"],
      ["무주", "산림조합", "05:02"],
      ["무주", "설천면사무소", "05:20"],
      ["무주", "구천동 터미널 앞 하단주차장", "05:40"]
  ]),
  mjLocalRoute("muju-local-0720-26-27", "07:20 무주읍·구천동선", "outbound", "07:20", [
      ["무주", "무주관광안내소 위 P1주차장", "07:20"],
      ["무주", "산림조합", "07:22"],
      ["무주", "설천면사무소", "07:45"],
      ["무주", "구천동 터미널 앞 하단주차장", "08:05"]
  ]),
  mjLocalRoute("muju-local-1030-26-27", "10:30 무주읍·구천동선", "outbound", "10:30", [
      ["무주", "무주관광안내소 위 P1주차장", "10:30"],
      ["무주", "산림조합", "10:32"],
      ["무주", "설천면사무소", "10:50"],
      ["무주", "구천동 터미널 앞 하단주차장", "11:10"]
  ]),
  mjLocalRoute("muju-local-1630-26-27", "16:30 무주읍·구천동선", "outbound", "16:30", [
      ["무주", "무주관광안내소 위 P1주차장", "16:30"]
  ]),
  mjLocalRoute("muju-local-return-0930-26-27", "09:30 무주읍 귀가선", "return", "09:30", [
      ["무주", "구천동 터미널 앞 하단주차장", "09:45"],
      ["무주", "무주관광안내소 P1주차장", "10:15"]
  ]),
  mjLocalRoute("muju-local-return-1530-26-27", "15:30 무주읍 귀가선", "return", "15:30", [
      ["무주", "구천동 터미널 앞 하단주차장", "15:45"],
      ["무주", "설천면사무소", "16:05"],
      ["무주", "산림조합", "16:22"],
      ["무주", "무주관광안내소 P1주차장", "16:25"]
  ]),
  mjLocalRoute("muju-local-return-1830-26-27", "18:30 무주읍 귀가선", "return", "18:30", [
      ["무주", "구천동 터미널 앞 하단주차장", "18:45"],
      ["무주", "설천면사무소", "19:05"],
      ["무주", "산림조합", "19:22"],
      ["무주", "무주관광안내소 P1주차장", "19:25"]
  ]),
  mjLocalRoute("muju-local-return-2110-26-27", "21:10 무주읍 귀가선", "return", "21:10", [
      ["무주", "구천동 터미널 앞 하단주차장", "21:25"],
      ["무주", "설천면사무소", "21:45"],
      ["무주", "산림조합", "22:05"],
      ["무주", "무주관광안내소 P1주차장", "22:07"]
  ])
];

// 26/27 Elysian shuttle routes — confirmed 2026-12-15 (live official check).
// 수도권 스키버스는 26/27에 전면 변경됐다: 운영사가 엘리시안 강촌 직영
// 무료·비예약제에서 (유)하늘교육여행사(https://shuttlebus.skytour114.com/,
// 고객센터 070-5099-7613) 유료 예약제로 바뀌었다. 편도 19,000원 · 왕복
// 37,000원, 예약 필수(운행일 30일 전부터, 1회 최대 6명, 차량 44석, QR
// 승차권), 최소 6명 이상 예약 시 운행, 전일 18시까지 예약자 5명 이하 시
// 미운행. 취소: 출발 4일 전 100% 환불 / 3~2일 전 30% 위약금 / 1일 전 40% /
// 전일 18시 이후·당일 환불 불가. 공식 페이지 첫 문장: "26/27 동계시즌
// 엘리시안 스키버스 운영정보를 안내드립니다." 공지 No.727 (2026.12.04).
// 노선은 25/26 11개 체계에서 9개로 재편됐다: 오전 강남선·오전 강북선
// (13:30 귀가 포함)은 사라졌고, 나머지 노선명·정류장·시각이 바뀌었다.
// 가는 편은 1회차만, 전 노선 리조트 도착 08:45 동일. 귀가편은 17:30 한
// 번만, 중간 하차 시각은 미공개(최종 도착만 표기), "스키하우스 뒤편
// 안내센터 앞" 출발 장소 문구와 "가는 편 탑승객 없으면 귀가편 미운행"
// 문구는 26/27에 없다.
// replacementKey mapping (25/26 operator was 엘리시안 강촌):
// 강남선→비수기 새벽 강남선, 강북선→비수기 새벽 강북선,
// 고촌-화정선→성수기 새벽 부천·김포·일산선,
// 노원-신내선·덕계-마석선→성수기 새벽 의정부선 (분리된 두 노선이 같은 키),
// 송정-여의도선→성수기 새벽 발산역선, 신림-천호선→성수기 새벽 강남1선,
// 신촌-청량리선→성수기 새벽 신촌선, 합정-삼송선→성수기 새벽 합정역선.
// 미대체: 성수기 새벽 강남2선, 성수기 오전 강남선, 성수기 오전 강북선.
// 백양리역 순환선은 이름이 25/26과 동일해 키 없이 대체된다 (무료 유지,
// 단 백양리역↔콘도 순환만, 스키/챌린지하우스 미운영, 시간대별 분 단위 운행).
// 춘천시내 셔틀(무료, 1~6회)은 운영기간 "추후 공지될 예정입니다"라 미확정 —
// 코드에 넣지 않고 확인 필요 목록에 남겼다.
const elSkyUrl = "https://shuttlebus.skytour114.com/";
const elOfficialUrl = "https://www.elysian.co.kr/shuttle-bus-reservation";
const elShortPeriod = "26/27 단축운영 12/12(토)~12/31(목) · 02/22(월)~03/01(월) · 주말·공휴일만 운행";
const elPeakPeriod = "26/27 확장운영 01/01(금)~02/21(일) · 매일 운행";
const elFare: NonNullable<SkiShuttleRoute["fare"]> = {
  type: "single_ride",
  oneWayAdult: 19000,
  roundTripAdult: 37000,
  note: "편도 19,000원 · 왕복 37,000원 · 최소 6명 이상 예약 시 운행 · 전일 18시까지 예약자 5명 이하 시 미운행 · 취소: 출발 4일 전 100% 환불, 3~2일 전 30% 위약금, 1일 전 40%, 전일 18시 이후·당일 환불 불가"
};
const elBookingRequirement = "예약 필수 · 운행일 30일 전부터 예약 · 1회 최대 6명 · 최소 6명 이상 예약 시 운행 · 전일 18시까지 예약자 5명 이하 시 미운행";

type ElMetroSpec = [suffix: string, region: string, name: string, period: string, days: string, replacementKey: string, stops: StopInput[], finalArrival: string];
const elMetroSpecs: ElMetroSpec[] = [
  ["gangnam-offpeak", "서울", "강남선(비수기 주말)", elShortPeriod, "주말·공휴일", "elysian|엘리시안 강촌|비수기 새벽 강남선", [["서울", "영등포역 7번 출구", "06:05"], ["서울", "신림역 4번 출구", "06:23"], ["서울", "사당역 11번 출구", "06:45"], ["서울", "강남역 10번 출구", "07:02"], ["서울", "잠실역 11번 출구", "07:20"]], "영등포역 20:00"],
  ["gangbuk-offpeak", "서울·경기", "강북선(비수기 주말)", elShortPeriod, "주말·공휴일", "elysian|엘리시안 강촌|비수기 새벽 강북선", [["서울", "신촌역 8번 출구 다이소 앞", "06:20"], ["서울", "서울역 8번 출구 서울로타워 앞", "06:36"], ["서울", "동대문역사공원역 9번 출구", "06:47"], ["서울", "청량리역 4번 출구 환승센터 1번 승강장", "07:00"], ["서울", "상봉역 4번 출구 앞", "07:10"], ["경기", "별내역 6번 출구 맞은편", "07:30"]], "신촌역 20:00"],
  ["gochon-hwajeong", "경기", "고촌-화정선", elPeakPeriod, "매일", "elysian|엘리시안 강촌|성수기 새벽 부천·김포·일산선", [["경기", "고촌역 2번 출구", "06:25"], ["경기", "마두역 4번 출구 스타벅스 앞", "06:48"], ["경기", "화정역 1번 출구", "07:03"]], "고촌역 1번 출구 19:50"],
  ["nowon-sinnae", "서울·경기", "노원-신내선", elPeakPeriod, "매일", "elysian|엘리시안 강촌|성수기 새벽 의정부선", [["서울", "노원역 7번 출구", "06:15"], ["서울", "미아사거리역 6번 출구", "06:36"], ["서울", "태릉입구역 8번 출구", "07:05"], ["서울", "신내역 3번 출구", "07:16"]], "노원역 7번 출구 20:00"],
  ["deokgye-maseok", "경기", "덕계-마석선", elPeakPeriod, "매일", "elysian|엘리시안 강촌|성수기 새벽 의정부선", [["경기", "덕계역 2번 출구", "06:25"], ["경기", "의정부역 4번 출구", "06:45"], ["경기", "회룡역 5번 출구", "06:50"], ["경기", "별내역 6번 출구 맞은편", "07:20"], ["경기", "평내호평역 2번 출구", "07:40"], ["경기", "마석역 1번 출구 건너편", "07:55"]], "덕계역 2번 출구 맞은편 19:50"],
  ["songjeong-yeouido", "서울", "송정-여의도선", elPeakPeriod, "매일", "elysian|엘리시안 강촌|성수기 새벽 발산역선", [["서울", "송정역 4번 출구", "06:05"], ["서울", "발산역 8번 출구(중앙차로)", "06:12"], ["서울", "신도림역 5번 출구(중앙차로)", "06:42"], ["서울", "영등포역 6번 출구(중앙차로)", "06:50"], ["서울", "여의도역 6번 출구", "07:00"]], "송정역 2번 출구 20:10"],
  ["sinlim-cheonho", "서울", "신림-천호선", elPeakPeriod, "매일", "elysian|엘리시안 강촌|성수기 새벽 강남1선", [["서울", "신림역 4번 출구", "06:20"], ["서울", "고속터미널역 8번 출구 호남선", "06:47"], ["서울", "논현역 1번 출구", "06:55"], ["서울", "청담역 4번 출구", "07:03"], ["서울", "잠실역 11번 출구", "07:15"], ["서울", "천호역 1번 출구", "07:30"]], "신림역 8번 출구 19:55"],
  ["sinchon-cheongnyangni", "서울", "신촌-청량리선", elPeakPeriod, "매일", "elysian|엘리시안 강촌|성수기 새벽 신촌선", [["서울", "신촌역 8번 출구 다이소 앞", "06:10"], ["서울", "공덕역 7번 출구", "06:22"], ["서울", "서울역 8번 출구 서울로타워 앞", "06:35"], ["서울", "동대문역사공원역 9번 출구", "06:47"], ["서울", "청량리역 4번 출구 환승센터 1번 승강장", "07:00"]], "신촌역 1번 출구 메가커피 앞 20:00"],
  ["hapjeong-samsong", "서울·경기", "합정-삼송선", elPeakPeriod, "매일", "elysian|엘리시안 강촌|성수기 새벽 합정역선", [["서울", "합정역 4번 출구 버스정류장", "06:25"], ["서울", "홍대입구역 사거리 라이즈오토그래프컬렉션 호텔 앞 버스정류장", "06:30"], ["서울", "디지털미디어시티역 상암사거리 버스정류장", "06:40"], ["서울", "연신내역 1번·2번 출구 사이 버스정류장", "06:55"], ["서울", "구파발역(중앙차로 버스정류장)", "07:00"], ["경기", "삼송역 현대 헤리엇아파트 버스정류장", "07:05"]], "합정역 2번 출구 19:50"]
];
// 복귀 하차 정류장 (가는 편 역순). 강남선·강북선은 복귀 출구가 페이지에
// 명시됐고, 성수기 7개 노선은 최종 도착만 표기돼 중간 하차 출구는 미표기다.
const elReturnStops: Record<string, [city: string, name: string][]> = {
  "gangnam-offpeak": [["서울", "잠실역 9번 출구"], ["서울", "강남역 10번 출구 맞은편"], ["서울", "사당역 6번 출구"], ["서울", "신림역 8번 출구"], ["서울", "영등포역 5번 출구 맞은편"]],
  "gangbuk-offpeak": [["경기", "별내역 6번 출구"], ["서울", "상봉역 4번 출구 맞은편"], ["서울", "청량리역 2번 출구"], ["서울", "동대문역사공원역 8번 출구"], ["서울", "서울역 1번 출구"], ["서울", "신촌역 1번 출구 메가커피 앞"]],
  "gochon-hwajeong": [["경기", "화정역 1번 출구"], ["경기", "마두역 4번 출구"], ["경기", "고촌역 1번 출구"]],
  "nowon-sinnae": [["서울", "신내역 3번 출구"], ["서울", "태릉입구역 8번 출구"], ["서울", "미아사거리역 6번 출구"], ["서울", "노원역 7번 출구"]],
  "deokgye-maseok": [["경기", "마석역 1번 출구"], ["경기", "평내호평역 2번 출구"], ["경기", "별내역 6번 출구"], ["경기", "회룡역 5번 출구"], ["경기", "의정부역 4번 출구"], ["경기", "덕계역 2번 출구"]],
  "songjeong-yeouido": [["서울", "여의도역 6번 출구"], ["서울", "영등포역 6번 출구"], ["서울", "신도림역 5번 출구"], ["서울", "발산역 8번 출구"], ["서울", "송정역 2번 출구"]],
  "sinlim-cheonho": [["서울", "천호역 1번 출구"], ["서울", "잠실역 11번 출구"], ["서울", "청담역 4번 출구"], ["서울", "논현역 1번 출구"], ["서울", "고속터미널역 8번 출구"], ["서울", "신림역 8번 출구"]],
  "sinchon-cheongnyangni": [["서울", "청량리역 4번 출구"], ["서울", "동대문역사공원역 9번 출구"], ["서울", "서울역 8번 출구"], ["서울", "공덕역 7번 출구"], ["서울", "신촌역 1번 출구"]],
  "hapjeong-samsong": [["경기", "삼송역"], ["서울", "구파발역"], ["서울", "연신내역"], ["서울", "디지털미디어시티역"], ["서울", "홍대입구역"], ["서울", "합정역 2번 출구"]]
};

const elysianRoutes2627: SkiShuttleRoute[] = [
  ...elMetroSpecs.flatMap(([suffix, region, name, period, days, replacementKey, stops, finalArrival]): SkiShuttleRoute[] => {
    const outboundId = `elysian-metro-${suffix}-26-27`;
    const returnId = `elysian-return-${suffix}-26-27`;
    const service = { period, days, bookingRequirement: elBookingRequirement };
    const returnStops = elReturnStops[suffix];
    return [
      {
        replacementKey,
        id: outboundId,
        resortId: "elysian",
        season: "26/27",
        operator: "(유)하늘교육여행사",
        operatorPhone: "070-5099-7613",
        region,
        name,
        operationNote: `${period.split(" · ")[0]} · 전 노선 리조트 도착 08:45`,
        arrivalName: "엘리시안 강촌",
        directions: ["outbound"],
        priceLabel: "편도 19,000원 · 왕복 37,000원",
        fare: elFare,
        service,
        bookingUrl: elSkyUrl,
        sourceUrl: elOfficialUrl,
        stops: toStops(outboundId, stops),
        dataStatus: "confirmed",
        lastCheckedAt: checkedAt
      },
      {
        id: returnId,
        resortId: "elysian",
        season: "26/27",
        operator: "(유)하늘교육여행사",
        operatorPhone: "070-5099-7613",
        region,
        name: `17:30 ${name} 귀가편`,
        operationNote: `엘리시안 강촌 17:30 출발 · 최종 도착 ${finalArrival}`,
        arrivalName: "엘리시안 강촌",
        directions: ["return"],
        returnTime: "17:30",
        returnService: { departureName: "엘리시안 강촌", departureTime: "17:30", stopOrder: "reverse", note: `중간 하차 시각 미공개 · 최종 도착 ${finalArrival} · 최소 6명 이상 예약 시 운행` },
        priceLabel: "편도 19,000원 · 왕복 37,000원",
        fare: elFare,
        service,
        bookingUrl: elSkyUrl,
        sourceUrl: elOfficialUrl,
        stops: returnStops.map(([city, stopName], index) => ({ id: `${returnId}-${index + 1}`, city, name: stopName })),
        dataStatus: "confirmed",
        lastCheckedAt: checkedAt
      }
    ];
  }),
  {
    id: "elysian-baegyangri-26-27",
    resortId: "elysian",
    season: "26/27",
    operator: "엘리시안 강촌",
    operatorPhone: "033-260-2345",
    region: "강원 춘천",
    name: "백양리역 무료 순환선",
    operationNote: "백양리역 ↔ 콘도 순환 · 스키/챌린지하우스 미운영 · 시간대별 분 단위 운행 (막차 월~목·일 19:00, 금·토 20:00) · 리조트 상황에 따라 변동 가능",
    arrivalName: "엘리시안 강촌 스키하우스",
    directions: ["outbound"],
    priceLabel: "무료 순환",
    fare: { type: "free", roundTripAdult: 0 },
    service: { period: "상시 운행 · 시즌 날짜 미표기 (2026-12-15 확인)", days: "상시 운행", bookingRequirement: "비예약제 · 백양리역·콘도 순환" },
    bookingUrl: elOfficialUrl,
    sourceUrl: elOfficialUrl,
    stops: [{ id: "elysian-baegyangri-26-27-1", city: "춘천", name: "백양리역 앞 셔틀 승강장", departureTime: "07:40 첫차" }],
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  },
  {
    id: "elysian-return-baegyangri-26-27",
    resortId: "elysian",
    season: "26/27",
    operator: "엘리시안 강촌",
    operatorPhone: "033-260-2345",
    region: "강원 춘천",
    name: "백양리역 무료 귀가 순환선",
    operationNote: "콘도에서 백양리역 순환 · 스키/챌린지하우스 미운영 · 시간대별 분 단위 운행 (막차 월~목·일 19:00, 금·토 20:00)",
    arrivalName: "엘리시안 강촌 스키하우스",
    directions: ["return"],
    returnTime: "07:40 첫차",
    returnService: { departureName: "콘도 앞 셔틀 승강장", departureTime: "07:40 첫차", stopOrder: "same_stops", note: "백양리역행 · 시간대별 분 단위 운행 (막차 월~목·일 19:00, 금·토 20:00) · 리조트 상황에 따라 변동 가능" },
    priceLabel: "무료 순환",
    fare: { type: "free", roundTripAdult: 0 },
    service: { period: "상시 운행 · 시즌 날짜 미표기 (2026-12-15 확인)", days: "상시 운행", bookingRequirement: "비예약제 · 백양리역·콘도 순환" },
    bookingUrl: elOfficialUrl,
    sourceUrl: elOfficialUrl,
    stops: [{ id: "elysian-return-baegyangri-26-27-1", city: "춘천", name: "백양리역 앞 셔틀 승강장" }],
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  }
];

export const skiShuttleRoutes2627: SkiShuttleRoute[] = [
  ...high1KdRoutes2627,
  ...high1GaramRoutes2627,
  ...high1BusanRoutes2627,
  ...high1ShindongaRoutes2627,
  ...high1OsungRoutes2627,
  ...yongpyongKdRoutes2627,
  ...yongpyongReturnRoutes2627,
  ...yongpyongGangneungRoutes2627,
  ...phoenixKdRoutes2627,
  ...phoenixReturnRoutes2627,
  ...vivaldiDomesticRoutes2627,
  ...vivaldiDomesticReturnRoutes2627,
  ...vivaldiForeignRoutes2627,
  ...vivaldiForeignReturnRoutes2627,
  ...wellihilliKdRoutes2627,
  ...wellihilliReturnRoutes2627,
  ...wellihilliLocalRoutes2627,
  ...alpensiaKdRoutes2627,
  ...alpensiaKdReturnRoutes2627,
  ...alpensiaJinbuRoutes2627,
  ...o2Routes2627,
  ...oakvalleyRoutes2627,
  ...mujuRoutes2627,
  ...mujuLocalRoutes2627,
  ...elysianRoutes2627
];
