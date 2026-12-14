import type { SkiShuttleRoute } from "@/lib/types";

// 26/27 High1 shuttle routes — confirmed 2026-12-15 (live operator checks).
// Confirmed-only scope (HotHyun's choice): 대원관광 Purple Bus 9 routes + 4 morning
// buses and 가람관광여행사 3 courses, all with an explicit 26/27 label.
// Left out: 부산은성관광 (Dec 2026 products shown, no explicit 26/27 label),
// 오성고속관광 (site blocked, unverifiable), 대원여행사 Honam (product gone).
// Removed Purple Bus routes (청량리·수원·일산·인천선) stay in the 25/26 catalog
// as reference data only; they are not 26/27 routes.
// Keeping the season in a separate catalog prevents an incomplete transition
// from replacing still-useful 25/26 reference data.

const checkedAt = "2026-12-15";

type StopInput = [city: string, name: string, departureTime: string];

function toStops(id: string, stops: StopInput[], idPrefix = "") {
  return stops.map(([city, name, departureTime], index) => ({
    id: `${id}-${idPrefix}${index + 1}`,
    city,
    name,
    departureTime
  }));
}

// 대원관광 Purple Bus — https://skibus.purplebus.co.kr/Hi/
// Season pass 315,000 KRW (was 300,000 in 25/26); single-ride fares not published.
const kdUrl = "https://skibus.purplebus.co.kr/Hi/";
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
  stops: StopInput[]
): SkiShuttleRoute {
  return {
    id,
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
    priceLabel: "하이원 교통시즌권 315,000원",
    fare: { type: "season_pass", seasonPassAdult: 315000, note: "KD통합 교통시즌권 370,000원 · 단건 요금 미표기" },
    service: { period: kdPeriod, days, bookingRequirement: "대원관광 홈페이지 사전 예약 · 전화 예약 불가" },
    bookingUrl: kdUrl,
    sourceUrl: kdUrl,
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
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
  kdRoute("kd-anyang-26-27", "경기", "산본·안양선", "산본역 삭제 · 판교 추가 · 성수기·비수기 토·일 · 서현 합류", "성수기·비수기 토·일", [
    ["안양", "범계역", "05:40"],
    ["안양", "평촌역", "05:50"],
    ["안양", "인덕원역", "06:00"],
    ["성남", "판교", "06:10"],
    ["성남", "서현역", "06:40"]
  ]),
  kdRoute("kd-wirye-26-27", "경기", "위례선", "신규 노선 · 성수기 토·일만 · 종합운동장 합류", "성수기 토·일만", [
    ["하남", "감일", "05:40"],
    ["성남", "위례", "05:50"],
    ["서울", "종합운동장", "06:20"]
  ]),
  kdRoute("kd-sadang-am-26-27", "서울", "사당·강남선(오전)", "오전차 · 일자별 시간표 기준 운행", "시간표 기준 운행", [
    ["서울", "사당역", "09:00"],
    ["서울", "양재역", "09:20"],
    ["서울", "도곡역", "09:25"],
    ["서울", "대치역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  kdRoute("kd-myeongdong-am-26-27", "서울", "명동·강남선(오전)", "오전차 · 일자별 시간표 기준 운행", "시간표 기준 운행", [
    ["서울", "명동역", "08:45"],
    ["서울", "동대문", "08:55"],
    ["서울", "강남역", "09:25"],
    ["서울", "종합운동장", "10:00"]
  ]),
  kdRoute("kd-sinchon-am-26-27", "서울", "홍대·신촌선(오전)", "오전차 · 일자별 시간표 기준 운행", "시간표 기준 운행", [
    ["서울", "홍대입구", "08:50"],
    ["서울", "신촌역", "08:55"],
    ["서울", "광흥창역", "09:00"],
    ["서울", "마포역", "09:10"],
    ["서울", "종합운동장", "10:00"]
  ]),
  kdRoute("kd-nowon-am-26-27", "서울", "노원·광나루선(오전)", "오전차 · 일자별 시간표 기준 운행", "시간표 기준 운행", [
    ["서울", "노원역", "08:55"],
    ["서울", "석계역", "09:05"],
    ["서울", "군자역", "09:25"],
    ["서울", "광나루역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ])
];

// 가람관광여행사 — https://www.garamtour.kr/garam/high1/passticket/
// Single-ride fares not published; season pass only (1st round sales ended 2026-11-30).
const garamUrl = "https://www.garamtour.kr/garam/high1/passticket/";

function garamRoute(
  id: string,
  region: string,
  name: string,
  operationNote: string,
  stops: StopInput[],
  returnStops: StopInput[]
): SkiShuttleRoute {
  return {
    id,
    resortId: "high1",
    season: "26/27",
    operator: "가람관광여행사",
    operatorPhone: "054-262-3803",
    region,
    name,
    operationNote,
    arrivalName: "벨리스키하우스",
    returnTime: "16:30",
    returnService: {
      departureName: "하이원 하늘주차장",
      departureTime: "16:30",
      stopOrder: "listed",
      stops: toStops(id, returnStops, "return-"),
      note: "귀가편은 정류장별 출발 시간 확인 · 가는 편 역순 하차"
    },
    fare: { type: "unknown", note: "단건 요금 미표기 · 교통패스권 1차 포항/경주 330,000원·울산 400,000원 (판매 종료)" },
    service: { period: "2026-12-01 ~ 2027-02-28", bookingRequirement: "교통패스권 사전 구매 · 1차 판매 2026-09-07 ~ 11-30 종료" },
    bookingUrl: garamUrl,
    sourceUrl: garamUrl,
    stops: toStops(id, stops),
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  };
}

const high1GaramRoutes2627: SkiShuttleRoute[] = [
  garamRoute("garam-pohang-1-26-27", "경북", "포항·영덕·울진 1코스", "26/27 노선 변경 · 기존 출발지 다수 삭제 · 운행 요일 미표기", [
    ["포항", "문덕 농협사거리", "04:20"],
    ["포항", "종합운동장 경비실 앞", "04:45"],
    ["포항", "양학육교", "04:54"],
    ["포항", "포항사격장 앞", "04:57"],
    ["포항", "우현사거리 하이마트", "05:00"],
    ["포항", "창포사거리", "05:03"],
    ["포항", "아이파크아파트", "05:04"],
    ["포항", "부산프라자 건너편", "05:05"],
    ["포항", "포항온천 앞", "05:13"],
    ["포항", "LH아파트 101동 앞", "05:14"],
    ["포항", "흥해초등학교", "05:20"]
  ], [
    ["포항", "흥해초등학교", "19:10"],
    ["포항", "LH아파트 101동 건너", "19:11"],
    ["포항", "포항온천 앞 건너편", "19:12"],
    ["포항", "부산프라자 앞", "19:14"],
    ["포항", "아이파크 건너", "19:15"],
    ["포항", "창포사거리", "19:16"],
    ["포항", "우현사거리 하이마트 건너편", "19:17"],
    ["포항", "쌍용아파트 건너 사격장 앞", "19:18"],
    ["포항", "양학육교", "19:19"],
    ["포항", "종합운동장 경비실 앞", "19:21"],
    ["포항", "문덕 농협사거리", "19:28"]
  ]),
  garamRoute("garam-gyeongju-2-26-27", "경북", "경주·포항 2코스", "26/27 노선 변경 · 탑승지 부릉부릉닷컴으로 변경 · 운행 요일 미표기", [
    ["경주", "황성공원 시계탑", "04:30"],
    ["경주", "강동지하도", "04:50"],
    ["포항", "지곡인재개발원", "05:00"],
    ["포항", "롯데마트건너편", "05:05"],
    ["포항", "부릉부릉닷컴", "05:10"],
    ["포항", "흥해초등학교", "05:20"]
  ], [
    ["포항", "흥해초등학교", "19:10"],
    ["포항", "부릉부릉닷컴", "19:11"],
    ["포항", "롯데마트", "19:12"],
    ["포항", "지곡 건너", "19:13"],
    ["경주", "강동", "19:14"],
    ["경주", "황성공원", "19:16"]
  ]),
  garamRoute("garam-ulsan-3-26-27", "울산", "울산 3코스", "26/27 시즌버스 · 운행 요일 미표기", [
    ["울산", "동천체육관", "04:00"],
    ["울산", "태화로타리", "04:10"],
    ["울산", "신복로타리", "04:20"],
    ["포항", "흥해초등학교", "05:20"]
  ], [
    ["포항", "흥해초등학교", "19:10"],
    ["울산", "신복로타리", "19:11"],
    ["울산", "태화로타리", "19:12"],
    ["울산", "동천 건너편", "19:13"]
  ])
];

export const skiShuttleRoutes2627: SkiShuttleRoute[] = [
  ...high1KdRoutes2627,
  ...high1GaramRoutes2627
];
