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

// 26/27 Yongpyong shuttle routes — confirmed 2026-12-15 (live operator checks).
// Confirmed-only scope (HotHyun's choice): 대원관광 Purple Bus 수도권 routes with an
// explicit 26/27 label, plus the Incheon Airport route on the same 26/27 page.
// Left out: 강릉 셔틀 (dated 26/27 periods but no explicit 26/27 label, no per-stop
// times, fare not published), 횡계 셔틀 (no timetable on the official page — phone
// check needed, 모나용평 033-335-5757 / 발왕산관광 033-330-8378).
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
  ypRoute("yongpyong-kd-anyang-26-27", "경기", "안양선", "산본역 삭제 · 판교 추가 · 성수기 매일 · 비수기 토·일 · 서현 합류", "성수기 매일 · 비수기 토·일", [
    ["안양", "범계역", "05:40"],
    ["안양", "평촌역", "05:50"],
    ["안양", "인덕원역", "06:00"],
    ["성남", "판교", "06:10"],
    ["성남", "서현역", "06:40"]
  ], { replacementKey: "yongpyong|대원관광|산본·안양선" }),
  ypRoute("yongpyong-kd-ilsan-26-27", "경기", "일산선", "첫 4개 정류장 5분 앞당김 · 성수기 매일 · 비수기 토·일 · 송내 합류", "성수기 매일 · 비수기 토·일", [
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
  ypRoute("yongpyong-kd-wirye-26-27", "경기", "위례선", "신규 노선 · 성수기 토·일만 · 종합운동장 합류", "성수기 토·일 · 비수기 없음", [
    ["하남", "감일", "05:40"],
    ["성남", "위례", "05:50"],
    ["서울", "종합운동장", "06:20"]
  ]),
  ypRoute("yongpyong-kd-dongtan-26-27", "경기", "동탄선", "신규 노선 · 수원·영통선 대체 · 성수기·비수기 토·일", "성수기·비수기 토·일", [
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
  ypRoute("yongpyong-airport-26-27", "인천", "인천공항선", "신규 노선 · 시즌 전체 일정표에는 없고 당일 시간표·인천공항 탭에만 있음 · 시즌권 무료탑승 불가", "시간표 기준 운행", [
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
  ppRoute("phoenix-kd-anyang-26-27", "경기", "안양선", "산본역 삭제 · 판교 추가 · 성수기 매일 · 비수기 토·일 · 서현 합류", "성수기 매일 · 비수기 토·일", [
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
  ppRoute("phoenix-kd-wirye-26-27", "경기", "위례선", "신규 노선 · 성수기 토·일만 · 종합운동장 합류", "성수기 토·일 · 비수기 없음", [
    ["하남", "감일", "06:00"],
    ["성남", "위례", "06:10"],
    ["서울", "종합운동장", "06:40"]
  ]),
  ppRoute("phoenix-kd-dongtan-26-27", "경기", "동탄선", "신규 노선 · 수원·영통선 대체 · 성수기·비수기 토·일", "성수기·비수기 토·일", [
    ["화성", "동탄역", "06:00"],
    ["화성", "동탄라마다", "06:10"],
    ["수원", "영통역", "06:40"]
  ]),
  ppRoute("phoenix-kd-sadang-am-26-27", "서울", "오전 사당·강남선", "오전차 · 26/27에 새로 확인됨", "성수기·비수기 매일 · 3/2부터 매일", [
    ["서울", "사당역", "09:00"],
    ["서울", "양재역", "09:20"],
    ["서울", "도곡역", "09:25"],
    ["서울", "대치역", "09:30"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ppRoute("phoenix-kd-sinchon-am-26-27", "서울", "오전 홍대·신촌선", "오전차 · 26/27에 새로 확인됨", "성수기·비수기 매일", [
    ["서울", "홍대입구", "08:50"],
    ["서울", "신촌역", "08:55"],
    ["서울", "광흥창역", "09:00"],
    ["서울", "마포역", "09:10"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ppRoute("phoenix-kd-myeongdong-am-26-27", "서울", "오전 명동·강남선", "오전차 · 26/27에 새로 확인됨", "성수기·비수기 매일", [
    ["서울", "명동역", "08:45"],
    ["서울", "동대문", "08:55"],
    ["서울", "강남역", "09:25"],
    ["서울", "종합운동장", "10:00"]
  ]),
  ppRoute("phoenix-kd-nowon-am-26-27", "서울", "오전 노원·광나루선", "오전차 · 26/27에 새로 확인됨 · 성수기 토·일만", "성수기 토·일", [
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
  ppReturnRoute("phoenix-return-1700-west-gyeonggi-26-27", "경기", "17시 서현·범계·송내선", "범계 추가 · 성수기 매일 · 비수기 토·일 · 백석 경유 · 귀가편", "성수기 매일 · 비수기 토·일", "17:00", [
    ["성남", "서현역"],
    ["안양", "범계역"],
    ["부천", "송내역"],
    ["고양", "백석역"]
  ]),
  ppReturnRoute("phoenix-return-1700-dongtan-26-27", "경기", "17시 영통·동탄선", "범계는 서현선으로 이동 · 동탄 추가 · 성수기·비수기 토·일 · 귀가편", "성수기·비수기 토·일", "17:00", [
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
// child (under 13) 8,000/16,000 newly confirmed. Incheon Airport season is
// listed (2026-12-18 ~ 2027-02-28) but has no timetable on the page — check item.
// Local buses (양덕원 1,400원 · 홍천 1,700원) are public transit, not affiliate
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
    service: { period: vdDomesticPeriod, days, bookingRequirement: "이용 전일 16:30까지 예약 · 새벽·밤샘노선 당일예약 불가 · 취소는 이용일 전일 16:30까지" },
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
    service: { period: vdDomesticPeriod, days, bookingRequirement: "이용 전일 16:30까지 예약 · 서울행 당일예약 16:30까지 가능" },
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

// 26/27 Welli Hilli shuttle routes — confirmed 2026-12-15 (live operator check).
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
  note: "단건 대인 편도 18,000원·왕복 32,000원·현장 편도 20,000원 · 소인 편도 18,000원·왕복 26,000원·현장 20,000원 · 왕복은 5일 이내만 · KD통합 교통시즌권 370,000원 · 버스+리프트 PKG 준비 중"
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
    lastCheckedAt: checkedAt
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
    lastCheckedAt: checkedAt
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
  whRoute("wellihilli-kd-wirye-26-27", "서울", "위례선", "신규 노선 · 성수기 토·일만 운행", "성수기 토·일 · 비수기·3/2부터 운행 없음", [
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
  whRoute("wellihilli-kd-anyang-26-27", "경기", "안양선", "산본 제거·판교 추가 · 범계부터 10분씩 앞당겨짐", "성수기·비수기 토·일 · 3/2부터 운행 없음", [
    ["안양", "범계역", "05:40"],
    ["안양", "평촌역", "05:50"],
    ["안양", "인덕원역", "06:00"],
    ["성남", "판교", "06:10"],
    ["성남", "서현역", "06:40"]
  ], { replacementKey: "wellihilli|대원관광|산본·안양선" }),
  whRoute("wellihilli-kd-ilsan-26-27", "경기", "일산선", "첫 4개 정류장 5분씩 앞당겨짐", "성수기·비수기 토·일 · 3/2부터 운행 없음", [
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
  whReturnRoute("wellihilli-return-1100-jamsil-26-27", "서울", "11시 잠실선", "용평발 웰리힐리경유 · 12-15 당일 조회 미표시로 재확인 필요", "성수기 매일 · 비수기·3/2부터 운행 없음", "11:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"]
  ]),
  whReturnRoute("wellihilli-return-1300-central-26-27", "서울", "13시 도심선", "홍대 경유 추가 · 귀가편", "성수기·비수기 매일 · 3/2부터 매일", "13:00", [
    ["서울", "잠실역"],
    ["서울", "종합운동장역"],
    ["서울", "명동역"],
    ["서울", "신촌역"],
    ["서울", "홍대입구"]
  ]),
  whReturnRoute("wellihilli-return-1700-central-26-27", "서울", "17시 도심선", "홍대 경유 추가 · 비수기 매일로 확대 · 귀가편", "성수기·비수기 매일 · 3/2부터 운행 없음", "17:00", [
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
  apRoute("alpensia-kd-myeongdong-dawn-26-27", "서울", "명동선 새벽차", "신규 새벽차 · 3/2부터 매일 운행", "성수기·비수기 매일 · 3/2부터 매일", [
    ["서울", "명동역", "05:25"],
    ["서울", "동대문", "05:35"],
    ["서울", "강남역", "05:47"],
    ["서울", "종합운동장", "06:20"]
  ]),
  apRoute("alpensia-kd-myeongdong-morning-26-27", "서울", "명동선 오전차", "25/26 명동 09:30 → 08:45 앞당겨짐 · 동대문·강남 경유 추가 · 종합운동장 7번 → 6번 출구", "성수기·비수기 매일 · 3/2부터 매일", [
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
  apRoute("alpensia-kd-sadang-afternoon-26-27", "서울", "사당선 오후차", "휘닉스 경유 · 12-26 토요일 일자별 조회 미표시 (시즌표 월~토와 불일치, 확인 필요)", "성수기 월~토 · 비수기·3/2부터 운행 없음", [
    ["서울", "종합운동장", "14:30"]
  ]),
  apRoute("alpensia-kd-night-26-27", "서울", "잠실선 저녁차", "웰리힐리 또는 휘닉스 경유 · 성수기 금요일만 운행", "성수기 금요일 · 비수기·3/2부터 운행 없음", [
    ["서울", "종합운동장", "20:00"]
  ]),
  apRoute("alpensia-kd-airport-26-27", "인천", "인천공항선", "시즌 이미지 미표기 · 일자별 조회·공항 탭 기준 · 용평·라마다 경유", "운행 기간 12/7 ~ 2/12 · 요일 구분 미표기", [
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
    operationNote: "진부(오대산)역 11:00 출발 · 26/27 라벨 미표기 (2026-12-15 확인) · 시간·무료 25/26과 동일",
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
    operationNote: "진부(오대산)역 14:10 출발 · 26/27 라벨 미표기 (2026-12-15 확인) · 시간·무료 25/26과 동일",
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

// 26/27 O2 shuttle routes — confirmed 2026-12-15 (live operator check).
// 오투리조트 직영 태백역 연계선 — https://www.o2resort.com/mobile/traffic/
// Times are identical to 25/26 (09:00 / 12:55 outbound, 12:45 / 21:50 return),
// but the page carries NO 26/27 label, no season dates and no fare/free wording
// — included by HotHyun's decision as the Vivaldi Rideus / Alpensia Jinbu
// exception, with the caveat recorded here. Fare is modeled as "unknown":
// the page never says free (25/26 was free), so no 0-won fare is shown or
// charged. Night operation is confirmed by the resort notice
// ("2627시즌 야간개장 안내": from 2026-12-18, every Fri/Sat/eve of holidays,
// 18:00–21:30). The intra-resort circulator (콘도 ↔ 스키장) on the same table
// was NOT included (no 25/26 baseline; HotHyun chose the station link only) —
// parked as a check item. The "시즌버스안내" image on the page is a 2019-2020
// poster (Seoul/Daegu/Pohang lines, old fares) and must not be used.
const o2Url = "https://www.o2resort.com/mobile/traffic/";
const o2Period = "동계 운영일 · 26/27 라벨 미표기 (2026-12-15 확인)";

const o2Routes2627: SkiShuttleRoute[] = [
  {
    id: "o2-taebaek-station-26-27",
    resortId: "o2",
    season: "26/27",
    operator: "오투리조트",
    operatorPhone: "033-580-7000",
    region: "강원 태백",
    name: "09시 태백역 연계선",
    operationNote: "태백역 09:00 출발 · 26/27 라벨 미표기 (2026-12-15 확인) · 시간 25/26과 동일 · 교통·기상에 따라 약 5분 변동 가능 · 출발 5분 전 대기",
    arrivalName: "오투리조트 스키하우스",
    directions: ["outbound"],
    priceLabel: "요금 미표기(구내셔틀)",
    fare: { type: "unknown", note: "요금 미표기 (2026-12-15 확인) · 25/26 무료 구내셔틀" },
    service: { period: o2Period, days: "동계 운영일", bookingRequirement: "교통·기상에 따라 약 5분 변동 가능 · 출발 5분 전 대기" },
    bookingUrl: o2Url,
    sourceUrl: o2Url,
    stops: [{ id: "o2-taebaek-station-26-27-1", city: "태백", name: "태백역 앞 시티투어 버스정류장", departureTime: "09:00" }],
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  },
  {
    id: "o2-taebaek-station-1255-26-27",
    resortId: "o2",
    season: "26/27",
    operator: "오투리조트",
    operatorPhone: "033-580-7000",
    region: "강원 태백",
    name: "12시 55분 태백역 연계선",
    operationNote: "태백역 12:55 출발 · 26/27 라벨 미표기 (2026-12-15 확인) · 시간 25/26과 동일 · 교통·기상에 따라 약 5분 변동 가능 · 출발 5분 전 대기",
    arrivalName: "오투리조트 스키하우스",
    directions: ["outbound"],
    priceLabel: "요금 미표기(구내셔틀)",
    fare: { type: "unknown", note: "요금 미표기 (2026-12-15 확인) · 25/26 무료 구내셔틀" },
    service: { period: o2Period, days: "동계 운영일", bookingRequirement: "교통·기상에 따라 약 5분 변동 가능 · 출발 5분 전 대기" },
    bookingUrl: o2Url,
    sourceUrl: o2Url,
    stops: [{ id: "o2-taebaek-station-1255-26-27-1", city: "태백", name: "태백역 앞 시티투어 버스정류장", departureTime: "12:55" }],
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  },
  {
    id: "o2-return-taebaek-1245-26-27",
    resortId: "o2",
    season: "26/27",
    operator: "오투리조트",
    operatorPhone: "033-580-7000",
    region: "강원 태백",
    name: "12시 45분 태백역 귀가편",
    operationNote: "스키하우스 12:45 출발 · 26/27 라벨 미표기 (2026-12-15 확인) · 시간 25/26과 동일",
    arrivalName: "오투리조트 스키하우스",
    directions: ["return"],
    returnTime: "12:45",
    returnService: { departureName: "오투리조트 스키하우스 정문앞 도로변", departureTime: "12:45", stopOrder: "same_stops", note: "동계 운영일 · 교통·기상에 따라 약 5분 변동 가능" },
    priceLabel: "요금 미표기(구내셔틀)",
    fare: { type: "unknown", note: "요금 미표기 (2026-12-15 확인) · 25/26 무료 구내셔틀" },
    service: { period: o2Period, days: "동계 운영일", bookingRequirement: "교통·기상에 따라 약 5분 변동 가능 · 출발 5분 전 대기" },
    bookingUrl: o2Url,
    sourceUrl: o2Url,
    stops: [{ id: "o2-return-taebaek-1245-26-27-1", city: "태백", name: "태백역 앞 시티투어 버스정류장" }],
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  },
  {
    id: "o2-return-taebaek-2150-26-27",
    resortId: "o2",
    season: "26/27",
    operator: "오투리조트",
    operatorPhone: "033-580-7000",
    region: "강원 태백",
    name: "21시 50분 태백역 귀가편",
    operationNote: "스키하우스 21:50 출발 · 야간 운영 12/18부터 매주 금·토·공휴일 하루 전 18:00~21:30 · 26/27 라벨 미표기 (2026-12-15 확인)",
    arrivalName: "오투리조트 스키하우스",
    directions: ["return"],
    returnTime: "21:50",
    returnService: { departureName: "오투리조트 스키하우스 정문앞 도로변", departureTime: "21:50", stopOrder: "same_stops", note: "야간 스키 운영일만 · 교통·기상에 따라 약 5분 변동 가능" },
    priceLabel: "요금 미표기(구내셔틀)",
    fare: { type: "unknown", note: "요금 미표기 (2026-12-15 확인) · 25/26 무료 구내셔틀" },
    service: { period: o2Period, days: "야간 스키 운영일만", bookingRequirement: "출발 5분 전 대기 · 당일 야간 스키 운영 여부 확인" },
    bookingUrl: o2Url,
    sourceUrl: o2Url,
    stops: [{ id: "o2-return-taebaek-2150-26-27-1", city: "태백", name: "태백역 앞 시티투어 버스정류장" }],
    dataStatus: "confirmed",
    lastCheckedAt: checkedAt
  }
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
const ovCirculatorFare = { type: "unknown", note: "요금 미표기 (2026-12-15 확인) · 예약제" } as const;
const ovManjongPeriod1 = "스키장 개장일 ~ 2027-02-21";
const ovManjongPeriod2 = "2026-12-19 ~ 2027-02-21 (이후 토·일 상시 운행)";
const ovCirculatorPeriod = "시즌 날짜 미표기 · 2026-12-15 현재 시간표 기준";
const ovCirculatorNote = "월송리CC·뮤지엄 산·성문안CC·오크밸리CC·빌라N 경유 · 예약제 · 컨시어지 통해 당일 예약 (콘도프론트 033-330-5000, 빌리지센터 프론트 033-330-5070)";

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
  {
    ...ovCommon,
    id: "oakvalley-circulator-1-outbound-26-27",
    name: "순환 1회 힐스빌리지 → 빌리지센터",
    operationNote: `힐스빌리지 08:10 출발 · 빌리지센터 08:55 도착 · ${ovCirculatorNote} · 요금 미표기`,
    arrivalName: "오크밸리 빌리지센터",
    directions: ["outbound"],
    priceLabel: "요금 미표기",
    fare: ovCirculatorFare,
    service: { period: ovCirculatorPeriod, days: "미표기", bookingRequirement: "예약제 · 컨시어지 통해 당일 예약" },
    stops: [
      { id: "oakvalley-circulator-1-outbound-26-27-1", city: "원주", name: "힐스빌리지", departureTime: "08:10" },
      { id: "oakvalley-circulator-1-outbound-26-27-2", city: "원주", name: "빌리지센터", departureTime: "08:55" }
    ]
  },
  {
    ...ovCommon,
    id: "oakvalley-circulator-1-return-26-27",
    name: "순환 1회 빌리지센터 → 힐스빌리지",
    operationNote: `빌리지센터 09:00 출발 · 힐스빌리지 09:40 도착 · ${ovCirculatorNote} · 요금 미표기 · 2~5회 귀가편 시각 미표기`,
    arrivalName: "오크밸리 힐스빌리지",
    directions: ["return"],
    returnTime: "09:00",
    returnService: { departureName: "오크밸리 빌리지센터", departureTime: "09:00", stopOrder: "same_stops", note: "예약제 · 2~5회 귀가편 시각 미표기" },
    priceLabel: "요금 미표기",
    fare: ovCirculatorFare,
    service: { period: ovCirculatorPeriod, days: "미표기", bookingRequirement: "예약제 · 컨시어지 통해 당일 예약" },
    stops: [
      { id: "oakvalley-circulator-1-return-26-27-1", city: "원주", name: "힐스빌리지" }
    ]
  },
  {
    ...ovCommon,
    id: "oakvalley-circulator-2-outbound-26-27",
    name: "순환 2회 힐스빌리지 → 빌리지센터",
    operationNote: `힐스빌리지 11:00 출발 · 빌리지센터 11:45 도착 · ${ovCirculatorNote} · 요금 미표기 · 귀가편 시각 미표기`,
    arrivalName: "오크밸리 빌리지센터",
    directions: ["outbound"],
    priceLabel: "요금 미표기",
    fare: ovCirculatorFare,
    service: { period: ovCirculatorPeriod, days: "미표기", bookingRequirement: "예약제 · 컨시어지 통해 당일 예약" },
    stops: [
      { id: "oakvalley-circulator-2-outbound-26-27-1", city: "원주", name: "힐스빌리지", departureTime: "11:00" },
      { id: "oakvalley-circulator-2-outbound-26-27-2", city: "원주", name: "빌리지센터", departureTime: "11:45" }
    ]
  },
  {
    ...ovCommon,
    id: "oakvalley-circulator-3-outbound-26-27",
    name: "순환 3회 힐스빌리지 → 빌리지센터",
    operationNote: `힐스빌리지 14:00 출발 · 빌리지센터 14:45 도착 · ${ovCirculatorNote} · 요금 미표기 · 귀가편 시각 미표기`,
    arrivalName: "오크밸리 빌리지센터",
    directions: ["outbound"],
    priceLabel: "요금 미표기",
    fare: ovCirculatorFare,
    service: { period: ovCirculatorPeriod, days: "미표기", bookingRequirement: "예약제 · 컨시어지 통해 당일 예약" },
    stops: [
      { id: "oakvalley-circulator-3-outbound-26-27-1", city: "원주", name: "힐스빌리지", departureTime: "14:00" },
      { id: "oakvalley-circulator-3-outbound-26-27-2", city: "원주", name: "빌리지센터", departureTime: "14:45" }
    ]
  },
  {
    ...ovCommon,
    id: "oakvalley-circulator-4-outbound-26-27",
    name: "순환 4회 힐스빌리지 → 빌리지센터",
    operationNote: `힐스빌리지 17:00 출발 · 빌리지센터 17:45 도착 · ${ovCirculatorNote} · 요금 미표기 · 귀가편 시각 미표기`,
    arrivalName: "오크밸리 빌리지센터",
    directions: ["outbound"],
    priceLabel: "요금 미표기",
    fare: ovCirculatorFare,
    service: { period: ovCirculatorPeriod, days: "미표기", bookingRequirement: "예약제 · 컨시어지 통해 당일 예약" },
    stops: [
      { id: "oakvalley-circulator-4-outbound-26-27-1", city: "원주", name: "힐스빌리지", departureTime: "17:00" },
      { id: "oakvalley-circulator-4-outbound-26-27-2", city: "원주", name: "빌리지센터", departureTime: "17:45" }
    ]
  },
  {
    ...ovCommon,
    id: "oakvalley-circulator-5-outbound-26-27",
    name: "순환 5회 힐스빌리지 → 빌리지센터",
    operationNote: `힐스빌리지 19:50 출발 · 빌리지센터 20:35 도착 · ${ovCirculatorNote} · 요금 미표기 · 귀가편 시각 미표기 · 5회 시간의 "(빌리지센터 기준)" 표기 의미 모호 (확인 필요 목록 참고)`,
    arrivalName: "오크밸리 빌리지센터",
    directions: ["outbound"],
    priceLabel: "요금 미표기",
    fare: ovCirculatorFare,
    service: { period: ovCirculatorPeriod, days: "미표기", bookingRequirement: "예약제 · 컨시어지 통해 당일 예약" },
    stops: [
      { id: "oakvalley-circulator-5-outbound-26-27-1", city: "원주", name: "힐스빌리지", departureTime: "19:50" },
      { id: "oakvalley-circulator-5-outbound-26-27-2", city: "원주", name: "빌리지센터", departureTime: "20:35" }
    ]
  }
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
  ["gangbuk-offpeak", "서울·경기", "강북선(비수기 주말)", elShortPeriod, "주말·공휴일", "elysian|엘리시안 강촌|비수기 새벽 강북선", [["서울", "신촌역 8번 출구 다이소 앞", "06:40"], ["서울", "서울역 8번 출구 서울로타워 앞", "06:50"], ["서울", "동대문역사공원역 9번 출구", "07:00"], ["서울", "청량리역 4번 출구 환승센터 1번 승강장", "07:15"], ["서울", "상봉역 4번 출구 앞", "07:35"], ["경기", "별내역 6번 출구 맞은편", "07:50"]], "신촌역 20:00"],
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
  ...yongpyongKdRoutes2627,
  ...yongpyongReturnRoutes2627,
  ...phoenixKdRoutes2627,
  ...phoenixReturnRoutes2627,
  ...vivaldiDomesticRoutes2627,
  ...vivaldiDomesticReturnRoutes2627,
  ...vivaldiForeignRoutes2627,
  ...vivaldiForeignReturnRoutes2627,
  ...wellihilliKdRoutes2627,
  ...wellihilliReturnRoutes2627,
  ...alpensiaKdRoutes2627,
  ...alpensiaKdReturnRoutes2627,
  ...alpensiaJinbuRoutes2627,
  ...o2Routes2627,
  ...oakvalleyRoutes2627,
  ...mujuRoutes2627,
  ...elysianRoutes2627
];
