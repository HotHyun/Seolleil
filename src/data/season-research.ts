import { UPCOMING_SEASON } from "@/lib/constants";
import type { SeasonResearchRecord } from "@/lib/types";

const checkedAt = "2026-10-11";
const nextCheckAfter = "2026-12-15";

export const seasonResearchRecords: SeasonResearchRecord[] = [
  {
    resortId: "high1",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [
      { name: "하이원리조트 스키 이용요금", url: "https://www.high1.com/ski/contents.do?key=750" },
      { name: "하이원리조트 요금/할인안내(스키&보드)", url: "https://www.high1.com/www/contents.do?key=1806" },
      { name: "하이원리조트 할인(기본·카드별)", url: "https://www.high1.com/www/contents.do?key=1808" },
      { name: "NOL 26/27 X6+ 시즌패스 보도자료", url: "https://nol-universe.com/ko/newsroom/pressRelease/detail?prNo=2544" }
    ],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "공식 이용요금 페이지의 리프트권(시간권) 3시간 66,000원·4시간 73,000원·7시간 88,000원·종일 111,000원을 반영했습니다(주중·주말 구분과 소인 가격 없음). 같은 페이지가 26/27 시즌 눈썰매장 미운영을 안내해 현행 요금을 26/27로 봤습니다. 할인은 제휴카드(신한·NH·하나·BC) 30%, 지역주민, 국가유공자·장애인·경로, 군경·문화누리카드를 가이드에 정리했습니다.",
    announcedFacts: [
      { label: "26/27 시즌패스", value: "X6+ 통합권 참여 리조트" },
      { label: "스키패스(시즌권) 정상가", value: "대인 600,000원 · 소인 500,000원" },
      { label: "1차 판매", value: "2026-09-09 ~ 09-27" }
    ]
  },
  {
    resortId: "high1",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "published",
    sources: [{ name: "하이원리조트 스키 이용요금", url: "https://www.high1.com/ski/contents.do?key=750" }],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "공식 스키&보드 대여 4시간 28,000원·7시간 38,000원·종일 54,000원(스키·보드 같은 요금)을 공식 렌탈 요금으로 등록했습니다. 부분품 대여는 별도 요금이고 할인되지 않으며 헬멧은 무료입니다. 의류 렌탈 가격은 공식 페이지에 없고, 표에 시즌 표기가 없는 점은 같은 페이지의 26/27 눈썰매장 미운영 안내로 판단했습니다."
  },
  {
    resortId: "high1",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "published",
    sources: [{ name: "대원관광 KD 교통시즌권", url: "https://skibus.purplebus.co.kr/" }],
    lastCheckedAt: "2026-12-15",
    nextCheckAfter,
    note: "(2026-12-15 확인) 26/27 퍼플버스 9개 노선 + 오전차 4개 + 가람 3개 코스(총 16개 노선)를 코드에 반영했습니다. 교통시즌권 315,000원. 청량리·수원·일산·인천선 폐지, 위례선 신설. 은성·오성·대원여행사 호남 노선은 미반영(확인 필요 목록)."
  },
  {
    resortId: "vivaldi",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [{ name: "비발디파크 스키월드 요금&할인 안내", url: "https://www.sonohotelsresorts.com/skiboard/discount" }],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "공식 요금표에 현재 5·6·7시간권 대인·소인과 주중·주말 가격이 게시되어 반영했습니다. 요금표 자체에 시즌명이 없어 현행 26/27 가격이라는 시즌 연결에는 판단이 포함됩니다. 가격 페이지의 소인 출생연도는 2014~2023년입니다. 할인혜택 탭의 우대율(제휴카드 30%, 객실투숙객 20% 등)은 가이드 페이지에 정리했습니다."
  },
  {
    resortId: "vivaldi",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "published",
    sources: [
      { name: "비발디파크 스키월드 요금&할인 안내", url: "https://www.sonohotelsresorts.com/skiboard/discount" },
      { name: "비발디파크 스키&보드 이용약관", url: "https://www.sonohotelsresorts.com/skiboard/terms" }
    ],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "공식 장비 렌탈은 6시간 대인 주중/주말 34,000/43,000원, 7시간 36,000/45,000원, 8시간 38,000/47,000원이며 소인 가격도 게시되어 있습니다. 이용약관은 장비 대여가 리프트권보다 1시간 길다고 명시합니다. 헬멧은 5,000/6,000/7,000원. 의류 가격은 공식 표에 없습니다. 요금표 자체의 시즌 표기가 없어 현행 26/27 가격으로 반영한 점은 확인 필요합니다."
  },
  {
    resortId: "vivaldi",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "published",
    sources: [
      { name: "비발디파크 국내 셔틀", url: "https://vivaldipark.rideus.net/vivaldipark/page/1" },
      { name: "비발디파크 외국인 셔틀", url: "https://vivabus.net/en/vivabus/page/vivaldi-timetable" }
    ],
    lastCheckedAt: "2026-12-15",
    nextCheckAfter,
    note: "(2026-12-15 확인) 26/27 국내 라이드어스 31개 노선(출발 16·귀가 15) + 외국인 전용 대명투어 9개 노선(총 40개 노선)을 코드에 반영했습니다. 국내 노선은 26/27 라벨 없이 25/26과 동일 시간표, 외국인 노선은 '2026/27 Season' 명시. 외국인 요금 성인 편도 10,000/왕복 20,000원·소인 8,000/16,000원. 국내 요금은 예약 화면에서만 확인."
  },
  {
    resortId: "yongpyong",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [
      { name: "모나용평 리프트&렌탈요금", url: "https://www.yongpyong.co.kr/kor/skiNboard/utilizationFee/rentCharge.do" },
      { name: "NOL 26/27 X6+ 시즌패스 보도자료", url: "https://nol-universe.com/ko/newsroom/pressRelease/detail?prNo=2544" }
    ],
    lastCheckedAt: "2026-11-21",
    nextCheckAfter: "2026-12-15",
    note: "공식 페이지가 '26/27시즌 리프트 요금'(4·6·8시간, 대인·소인)을 게시해 4h·6h·full_day(8시간)를 등록했습니다. 2h·3h·야간권은 26/27 표에 없어 미등록입니다. 11월 22일 개장 당일 리프트 10,000원·8시간 장비 렌탈 10,000원 특가는 별도 프로모션으로 기록했습니다. 슬로프 1면 운영 특가는 정상가와 별도로 유지합니다.",
    announcedFacts: [
      { label: "26/27 시즌패스", value: "X6+ 통합권 참여 리조트" },
      { label: "개장 특가", value: "11/22(일) 하루 리프트권 10,000원 · 장비 8시간 10,000원" },
      { label: "1면 운영 시 특가", value: "4시간 30,000원 · 6시간 35,000원 · 8시간 40,000원 (11/23부터 2면 오픈 시 정상가)" }
    ]
  },
  {
    resortId: "yongpyong",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "published",
    sources: [{ name: "모나용평 리프트&렌탈요금", url: "https://www.yongpyong.co.kr/kor/skiNboard/utilizationFee/rentCharge.do" }],
    lastCheckedAt: "2026-11-19",
    nextCheckAfter: "2026-12-15",
    note: "공식 페이지가 '26/27시즌 장비(세트)·의류 렌탈 요금'을 게시해 일반 장비(4시간 44,000원~8시간 54,000원)와 의류 한벌(주간 33,000원~주간+야간 50,000원)로 등록했습니다. 고급 장비·부분 렌탈·연일권은 대표값에 넣지 않았습니다."
  },
  {
    resortId: "yongpyong",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "published",
    sources: [{ name: "대원관광 KD 교통시즌권", url: "https://skibus.purplebus.co.kr/" }],
    lastCheckedAt: "2026-12-15",
    nextCheckAfter,
    note: "(2026-12-15 확인) 26/27 퍼플버스 29개 노선(출발 19·귀가 10)을 코드에 반영했습니다. 교통시즌권 305,000원, 단건 편도 20,000/왕복 36,000원. 청량리·수원선 폐지, 위례·동탄·인천공항선 신설. 강릉·횡계 셔틀은 미반영(확인 필요 목록)."
  },
  {
    resortId: "phoenix",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [
      { name: "휘닉스 스노우파크 이용요금", url: "https://phoenixhnr.co.kr/static/pyeongchang/guide/price/snowpark" },
      { name: "휘닉스 26/27 시즌패스 판매 안내", url: "https://phoenixhnr.co.kr/page/board/event/190000047134" },
      { name: "휘닉스 개장 기념 리프트·장비 대여 특가", url: "https://phoenixhnr.co.kr/page/pyeongchang/board/event/150000047550" }
    ],
    lastCheckedAt: "2026-12-02",
    nextCheckAfter,
    note: "(2026-12-02 확인) 공식 이용요금 페이지의 일반 리프트 요금 라이트 4시간 89,000원·스마트 6시간 99,000원·야간 라이트(18:00~22:00) 79,000원을 등록했습니다. 표에 시즌 표기가 없어 현행 요금을 26/27로 본 판단이 포함되며, 주중·주말 구분과 소인 가격은 없습니다. 야간 스마트(18:00~23:40) 89,000원은 슬롯에 맞지 않아 안내로만 기록했습니다. 개장 행사·액티비티 특가는 기간 한정 프로모션이라 정상가로 변환하지 않았습니다. 상시 할인은 제휴카드(하나·BC·농협·우리·삼성) 30%, 회원 35%, 투숙·강원 도민 20%입니다.",
    announcedFacts: [
      { label: "개장 특가(11/22~27)", value: "리프트 7시간 30,000원 · 장비 대여 7시간 15,000원" },
      { label: "액티비티 특가(11/23~12/31 판매)", value: "라이트 패스 4H 63,300원 · 스마트 패스 6H 70,300원 · 6H+장비 렌탈 83,300원" },
      { label: "야간 스마트 패스", value: "18:00~23:40 89,000원" },
      { label: "BASIC PASS", value: "1차 549,000원 · 2차 599,000원" },
      { label: "운영 기간", value: "개장일 ~ 2027-03-14 예정" }
    ]
  },
  {
    resortId: "phoenix",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "preliminary",
    sources: [
      { name: "휘닉스 26/27 시즌패스 슈퍼 얼리버드", url: "https://phoenixhnr.co.kr/page/pyeongchang/board/event/150000047000" },
      { name: "휘닉스 개장 기념 리프트·장비 대여 특가", url: "https://phoenixhnr.co.kr/page/pyeongchang/board/event/150000047550" }
    ],
    lastCheckedAt: "2026-11-21",
    nextCheckAfter,
    note: "일반 고객용 정상 장비·의류 일일 렌탈 가격은 미공개입니다. 다만 개장 행사 기간에만 장비 7시간 대여 15,000원이 공지되어 리프트와 함께 기간 한정 프로모션으로 기록했습니다.",
    announcedFacts: [
      { label: "자녀 시즌패스 등록", value: "1인 50,000원 · 최대 2인" },
      { label: "자녀 혜택", value: "장비 대여 포함" }
    ]
  },
  {
    resortId: "phoenix",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "published",
    sources: [{ name: "대원관광 KD 교통시즌권", url: "https://skibus.purplebus.co.kr/" }],
    lastCheckedAt: "2026-12-15",
    nextCheckAfter,
    note: "(2026-12-15 확인) 26/27 퍼플버스 28개 노선(출발 18·귀가 10)을 코드에 반영했습니다. 교통시즌권 290,000원, 단건 편도 19,000/왕복 34,000원. 청량리·수원선 폐지, 위례·동탄·오전차 신설. 17:00 홍대 귀가행·21:30 잠실선은 미반영(확인 필요 목록)."
  },
  {
    resortId: "konjiam",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [
      { name: "곤지암리조트 스키 요금 안내", url: "https://m.konjiamresort.co.kr/ski/skiInfo.dev" },
      { name: "곤지암리조트 공지사항", url: "https://reservation.konjiamresort.co.kr/view/customerNotice.do" },
      { name: "NOL 26/27 곤지암 시간권 판매", url: "https://leisure-web.yanolja.com/leisure/10365890" }
    ],
    lastCheckedAt: "2026-11-21",
    nextCheckAfter,
    note: "공식 요금 안내의 26/27 카드 할인 안내와 현재 정상가 표를 확인해 2·4·6시간권을 주중/주말별로 등록했습니다. 리프트 정상가는 2시간 69,000/83,000원, 4시간 81,000/96,000원, 6시간 87,000/105,000원입니다(주중/주말). 4·6시간은 25/26과 같고 2시간권이 새로 확인됐습니다.",
    announcedFacts: [
      { label: "26/27 시즌패스", value: "선착순 한정 판매" },
      { label: "누적 시간권", value: "20시간 330,000원 · 30시간 430,000원 · 40시간 490,000원" },
      { label: "이용 기준", value: "구매 총 시간에서 2·4·6시간 단위 차감" }
    ]
  },
  {
    resortId: "konjiam",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "published",
    sources: [{ name: "곤지암리조트 공식 요금 안내", url: "https://m.konjiamresort.co.kr/ski/skiInfo.dev" }],
    lastCheckedAt: "2026-11-21",
    nextCheckAfter,
    note: "현재 공식 요금 안내에 풀세트 6시간 36,000/39,000원(주중/주말), 부분 플레이트·데크 21,000/26,000원, 부츠 19,000/23,000원, 의류 풀세트 27,000원(4시간 이하)·35,000원(초과), 헬멧 9,000/12,000원, 보호대 10,000원이 게시되어 있습니다. 렌탈 표 자체에 시즌 표기는 없어 현재 요금을 26/27 규칙으로 반영했으며, 별도 판매되는 장비와 의류의 합산을 공식 패키지로 표시하지 않았습니다."
  },
  {
    resortId: "konjiam",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "checked_unpublished",
    sources: [{ name: "곤지암리조트 공식 대중교통 안내", url: "https://m.konjiamresort.co.kr/contact/Directions3.dev" }],
    lastCheckedAt: checkedAt,
    nextCheckAfter,
    note: "공식 교통 화면은 전철·광역버스·마을버스만 안내하고 기존 무료 셔틀 페이지는 삭제된 상태라 26/27 제휴 셔틀은 확인되지 않았습니다."
  },
  {
    resortId: "jisan",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "preliminary",
    sources: [
      { name: "지산리조트 리프트·렌탈 종합요금", url: "https://www.jisanresort.co.kr/w/ski/use/rental.asp" },
      { name: "NOL 26/27 X6+ 시즌패스 보도자료", url: "https://nol-universe.com/ko/newsroom/pressRelease/detail?prNo=2544" }
    ],
    lastCheckedAt: checkedAt,
    nextCheckAfter,
    note: "공식 요금표는 25/26으로 표시됩니다. 26/27 X6+ 통합 시즌패스 판매는 확인했지만 일일 리프트 요금은 아직 없습니다. 2026-11-19 운영자 확인: 가격 페이지가 무한 로딩이 아니라 26/27 요금 '준비 중' 안내(alert)를 띄우는 상태입니다. 공지 후 재확인합니다.",
    announcedFacts: [
      { label: "26/27 시즌패스", value: "X6+ 통합권 참여 리조트" },
      { label: "1차 판매", value: "2026-09-09 ~ 09-27" }
    ]
  },
  {
    resortId: "jisan",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "checked_unpublished",
    sources: [{ name: "지산리조트 리프트·렌탈 종합요금", url: "https://www.jisanresort.co.kr/w/ski/use/rental.asp" }],
    lastCheckedAt: checkedAt,
    nextCheckAfter,
    note: "공식 장비 렌탈 표가 25/26 시즌으로 표시되어 26/27 장비·의류 가격 규칙은 생성하지 않았습니다. 2026-11-19 운영자 확인: 가격 페이지가 무한 로딩이 아니라 26/27 요금 '준비 중' 안내(alert)를 띄우는 상태입니다. 공지 후 재확인합니다."
  },
  {
    resortId: "jisan",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "checked_unpublished",
    sources: [
      { name: "지산리조트 스키 FAQ", url: "https://www.jisanresort.co.kr/m/member/customer.asp?schCate=ski" },
      { name: "지산 셔틀 예약처", url: "https://jisan.allthatlimo.net/" }
    ],
    lastCheckedAt: checkedAt,
    nextCheckAfter,
    note: "공식 FAQ와 예약처는 25/26 시청역·종합운동장역 유료 셔틀만 안내하며 26/27 운행 기간·요금·시간표는 없습니다."
  },
  {
    resortId: "elysian",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [
      { name: "엘리시안 강촌 스키 이용안내", url: "https://www.elysian.co.kr/about-gangchon/ski" },
      { name: "NOL 26/27 X6+ 시즌패스 보도자료", url: "https://nol-universe.com/ko/newsroom/pressRelease/detail?prNo=2544" }
    ],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "2026-11-26 Chrome 확인: 이용요금 표의 소인 기준이 '2027년 초등학교 졸업예정자까지'로 바뀌어 26/27 표로 판단했습니다. 3·4·6시간권 대인·소인을 주중/주말별로 등록했고, 표에 없는 2시간·야간·종일권은 판매하지 않는 것으로 봅니다. 렌탈 가격은 공식 페이지에 없습니다.",
    announcedFacts: [
      { label: "26/27 시즌패스", value: "X6+ 통합권 참여 리조트" },
      { label: "1차 판매", value: "2026-09-09 ~ 09-27" }
    ]
  },
  {
    resortId: "elysian",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "checked_unpublished",
    sources: [{ name: "엘리시안 강촌 스키 이용안내", url: "https://www.elysian.co.kr/about-gangchon/ski" }],
    lastCheckedAt: checkedAt,
    nextCheckAfter,
    note: "공식 이용약관은 장비·의류 렌탈권 운영만 확인해 주며 26/27 일반 렌탈 가격표는 게시되지 않았습니다."
  },
  {
    resortId: "elysian",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "published",
    sources: [{ name: "엘리시안 강촌 공식 셔틀 예약", url: "https://www.elysian.co.kr/shuttle-bus-reservation" }],
    lastCheckedAt: "2026-12-15",
    nextCheckAfter,
    note: "(2026-12-15 확인) 26/27 수도권 9개 노선(출발·귀가 18개 편) + 백양리역 순환선 2개, 총 20개 노선을 코드에 반영했습니다. 수도권은 무료 리조트 운영에서 (유)하늘교육여행사 유료 예약제로 전환(편도 19,000/왕복 37,000원, 최소 6명). 백양리 순환선은 무료 유지. 춘천시내 셔틀은 운영기간 미정으로 미반영."
  },
  {
    resortId: "wellihilli",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [
      { name: "웰리힐리파크 스노우파크 운영시간·이용요금", url: "https://www.wellihillipark.com/home/guide/pay/snowpark" },
      { name: "웰리힐리파크 할인안내", url: "https://www.wellihillipark.com/home/guide/discount/discount" },
      { name: "웰리힐리파크 제휴카드 할인", url: "https://www.wellihillipark.com/home/guide/discount/card" },
      { name: "웰리힐리파크 할인쿠폰", url: "https://www.wellihillipark.com/home/guide/discount/coupon" },
      { name: "웰리힐리파크 공지사항", url: "https://www.wellihillipark.com/" },
      { name: "NOL 26/27 X6+ 시즌패스 보도자료", url: "https://nol-universe.com/ko/newsroom/pressRelease/detail?prNo=2544" }
    ],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "26/27 X6+ 시즌패스와 회원용 시즌권 판매는 공지됐습니다. 2026-11-26 Chrome 확인: 공식 이용요금 페이지에 리프트 4시간 76,000원·7시간 91,000원·야간 56,000원·야간심야 66,000원·1회권 20,000원(대·소인 동일)이 게시되어 있지만 같은 페이지에 '26/27 겨울시즌 준비중' 표기가 있고 표에 시즌 표기가 없어 시즌 연결에 판단이 포함되지만 개장 전 게시 요금을 26/27 가격으로 등록했습니다(개장 때 달라지면 갱신). 할인안내 페이지의 우대율(온라인 예약 45~35%, 제휴카드 40~30%, 투숙객 40~30% 등)은 가이드에 정리했고, 개장 당일 특가(4시간·야간 10,000원, 7시간 20,000원)는 개장일 미확정이라 정액 안내로만 기록했습니다.",
    announcedFacts: [
      { label: "26/27 시즌패스", value: "X6+ 통합권 참여 리조트" },
      { label: "1차 판매", value: "2026-09-09 ~ 09-27" },
      { label: "리조트 단독 시즌권", value: "회원 대상 판매 공지 확인" }
    ]
  },
  {
    resortId: "wellihilli",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "published",
    sources: [
      { name: "웰리힐리파크 스노우파크 운영시간·이용요금", url: "https://www.wellihillipark.com/home/guide/pay/snowpark" },
      { name: "웰리힐리파크 스노우파크 예약", url: "https://www.wellihillipark.com/home/reservation/snowpark/season" }
    ],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "공식 이용요금 페이지에 장비 풀세트 4시간 35,000원·7시간 40,000원·야간 30,000원·2일권 67,000원, 의류 세트 4시간 일반 25,000원(회원 22,000원)·7시간 30,000원, 부분 렌탈과 용품(헬멧·장갑·보호대) 요금이 게시되어 있습니다. 같은 페이지에 '26/27 겨울시즌 준비중' 표기가 있고 표에 시즌 표기가 없어 시즌 연결에 판단이 포함되지만 개장 전 게시 요금을 26/27 가격으로 등록했습니다(개장 때 달라지면 갱신)."
  },
  {
    resortId: "wellihilli",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "published",
    sources: [
      { name: "웰리힐리파크 수도권 스키셔틀", url: "https://www.wellihillipark.com/home/guide/map/shuttle" },
      { name: "대원관광 KD 교통시즌권", url: "https://skibus.purplebus.co.kr/" }
    ],
    lastCheckedAt: "2026-12-15",
    nextCheckAfter,
    note: "(2026-12-15 확인) 26/27 퍼플버스 20개 노선(출발 16·귀가 4)을 코드에 반영했습니다. 교통시즌권 265,000원, 단건 편도 18,000/왕복 32,000원. 위례선 신설, 안양선 산본 제외·판교 추가."
  },
  {
    resortId: "alpensia",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [
      { name: "알펜시아 스키700 리프트 요금", url: "https://www.alpensia.com/ski/use-cost-lift.do" },
      { name: "알펜시아 공식 시즌권 안내", url: "https://m.alpensia.com/ski/use-season.do" },
      { name: "NOL 26/27 X6+ 시즌패스 보도자료", url: "https://nol-universe.com/ko/newsroom/pressRelease/detail?prNo=2544" }
    ],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter: "2026-12-15",
    note: "(2026-11-26 재확인·할인 정리) 공식 할인안내: 신한·우리카드(비수기 주중 40%·주말 30%, 성수기 30%, 본인 포함 4인), 투숙객 30%, 경로·국가유공자·장애인 40%, 강원도민 계열 20~40%, 신한카드 여성 주중 야간 50%를 가이드에 정리했습니다. 공식 리프트 요금표가 '26/27 시즌'으로 게시되어 오전·오후권(4h), 야간권(night), 주간권(full_day), 후야권(7h)을 등록했습니다. 2h·3h·6h는 26/27 표에 없어 미등록입니다. 개장일은 '오픈일'로만 표기되어 시작일은 12월 1일로 두었습니다.",
    announcedFacts: [
      { label: "26/27 시즌패스", value: "X6+ 통합권 참여 리조트" },
      { label: "운영 일정", value: "오픈일 ~ 2027-03-07 · 야간 2026-12-19 ~ 2027-02-13" }
    ]
  },
  {
    resortId: "alpensia",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "published",
    sources: [{ name: "알펜시아 스키700 렌탈 & 시설 이용 요금", url: "https://www.alpensia.com/ski/use-cost-rental.do" }],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter: "2026-12-15",
    note: "(2026-11-26 재확인) 리프트 슬롯별(4h·야간·7h·종일) 장비·의류 규칙으로 세분했고 소인·당일권·부분 렌탈은 가이드에 정리했습니다. 공식 렌탈 표에 시즌 표기는 없지만 같은 페이지의 운영 일정이 26/27(2027-03-07 폐장)입니다. 스키·보드(반일 32,000원~당일 50,000원)와 의류 세트(반일 20,000원~당일 35,000원)로 등록했고 부분 렌탈·헬멧은 대표값에 넣지 않았습니다."
  },
  {
    resortId: "alpensia",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "published",
    sources: [
      { name: "알펜시아 공식 대중교통 안내", url: "https://www.alpensia.com/guide/directions-public.do" },
      { name: "대원관광 KD 교통시즌권", url: "https://skibus.purplebus.co.kr/" }
    ],
    lastCheckedAt: "2026-12-15",
    nextCheckAfter,
    note: "(2026-12-15 확인) 26/27 퍼플버스 29개 노선 + 진부역 무료 셔틀 4개(총 33개 노선)를 코드에 반영했습니다. 단건 편도 20,000/왕복 36,000원, 시즌권 305,000원. 인천공항선 신설, 명동선 오전차 08:45로 변경. 진부역 무료 셔틀은 26/27 라벨 미표기이나 시간·무료 25/26과 동일해 포함."
  },
  {
    resortId: "oakvalley",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [
      { name: "오크밸리 스키 요금안내", url: "https://oakvalley.co.kr/ski/introduction/charge-info" },
      { name: "오크밸리 공지사항", url: "https://oakvalley.co.kr/customer-service/notice" }
    ],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "공식 요금안내가 '26/27시즌'으로 게시되어 단일 오전·오후·야간권 66,000원(4시간·야간 슬롯)과 복합 주간권 80,000원(8시간, 종일 슬롯)을 등록했습니다. 소인 가격과 2·3·6시간권은 표에 없습니다. 오야 복합권(80,000원)은 시간권 슬롯에 맞지 않아 안내로만 기록했습니다. 할인(NH농협·신한·토스 40~60%, 투숙객 50%/40%, 지역주민·우대 40%/30%, 회원 A·B)은 가이드에 정리했고 적용 기간은 2026-12-11부터입니다.",
    announcedFacts: [
      { label: "시즌권", value: "26/27 1차 판매 공지 · 2026-09-09" },
      { label: "야간 운영", value: "2026-12-11 ~ 폐장일(2/15~2/18, 2/21 제외)" }
    ]
  },
  {
    resortId: "oakvalley",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "published",
    sources: [{ name: "오크밸리 스키 요금안내", url: "https://oakvalley.co.kr/ski/introduction/charge-info" }],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "공식 요금안내의 '26/27시즌' 장비렌탈 정상요금(단일 오전·오후·야간 28,000원, 복합 주간 35,000원)을 공식 렌탈 요금으로 등록했습니다. 의류·헬멧 가격은 페이지에 없습니다. 장비 렌탈 할인율은 리프트와 같게 안내됩니다."
  },
  {
    resortId: "oakvalley",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "published",
    sources: [
      { name: "오크밸리 공식 25/26 고객 셔틀 공지", url: "https://oakvalley.co.kr/customer-service/notice/1432674" },
      { name: "오크밸리 교통 안내", url: "https://oakvalley.co.kr/overview/location" }
    ],
    lastCheckedAt: "2026-12-15",
    nextCheckAfter,
    note: "(2026-12-15 확인) 26/27 만종역 셔틀 4개 노선 + 구내 순환선 6개 노선(총 10개 노선)을 코드에 반영했습니다. 요금은 페이지 미표기라 unknown 처리. 25/26 원주 셔틀은 26/27 공지가 없어 미반영. 만종역 1호/2호 운행일·순환선 2~5회 귀가편은 확인 필요 목록."
  },
  {
    resortId: "o2",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [
      { name: "오투리조트 스키 리프트 요금", url: "https://www.o2resort.com/new_m/totalPrice_skiLift.jsp" },
      { name: "무주 덕유산리조트 26/27 시즌권 안내", url: "https://www.mdysresort.com/ski/buy_season_pass04.asp" }
    ],
    lastCheckedAt: "2026-12-12",
    nextCheckAfter,
    note: "(2026-12-12 재확인) 공식 리프트 요금표의 반일권(주중 55,000원·주말 65,000원)을 4시간·야간 슬롯에, 주간권(주중 72,000원·주말 82,000원)을 종일 슬롯에 등록했습니다. 소인은 주중 37,000/50,000원·주말 47,000/60,000원입니다. 표에 시즌 표기가 없어 사용자 기준에 따라 현행 요금을 26/27로 분류했습니다. 무주·오투 통합 시즌권은 일일권 가격으로 보지 않았습니다.",
    announcedFacts: [
      { label: "26/27 시즌패스", value: "무주·오투 통합권 I·II 판매" },
      { label: "이용 기간", value: "2026년 개장일 ~ 2027년 폐장일" }
    ]
  },
  {
    resortId: "o2",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "published",
    sources: [
      { name: "오투리조트 스키 렌탈/리프트 요금", url: "https://www.o2resort.com/new_m/totalPrice_skiLift.jsp" },
      { name: "오투리조트 스키 렌탈 요금", url: "https://www.o2resort.com/GDE/totalPrice_skiRental.jsp" }
    ],
    lastCheckedAt: "2026-12-12",
    nextCheckAfter,
    note: "(2026-12-12 확인) 공식 렌탈/리프트 가격표는 시즌 표기가 없어 사용자가 정한 기준으로 26/27에 적용했습니다. 반일권 장비 대인 24,000원(주말 26,000원), 주간권 31,000원(주말 33,000원), 의류 반일 21,000원·주간 26,000원입니다. 별도 의류 요금표는 7시간 27,000원으로 달라, 리프트 표와 직접 연결된 현재 요금표의 26,000원을 반영했습니다."
  },
  {
    resortId: "o2",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "published",
    sources: [{ name: "오투리조트 공식 교통·셔틀 안내", url: "https://o2resort.com/mobile/traffic/" }],
    lastCheckedAt: "2026-12-15",
    nextCheckAfter,
    note: "(2026-12-15 확인) 26/27 태백역 연계선 4개 노선(출발 2·귀가 2)을 코드에 반영했습니다. 26/27 라벨·시즌 날짜·요금 표기 없이 시간만 25/26과 동일. 무료 여부가 페이지에 없어 요금은 unknown 처리. 구내 순환선은 미반영(확인 필요 목록)."
  },
  {
    resortId: "muju",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "published",
    sources: [
      { name: "무주 덕유산리조트 스키 요금안내", url: "https://www.mdysresort.com/ski/charge.asp" },
      { name: "무주 덕유산리조트 시즌권", url: "https://www.mdysresort.com/ski/buy_season_pass04.asp" }
    ],
    lastCheckedAt: "2026-12-02",
    nextCheckAfter,
    note: "(2026-12-02 확인) 공식 요금 안내의 리프트권(곤돌라 미포함) 3·4·6시간 주중·주말 대인·소인 가격을 등록했습니다(4시간 주중 73,000원·주말 87,000원). 11/19에는 26/27 준비 안내 이미지였고, 현재 표에는 시즌 표기가 없어 현행 요금을 26/27로 본 판단이 포함됩니다. 곤돌라 포함권(4시간 85,000/99,000원 등)과 1회권은 슬롯에 맞지 않아 안내로만 기록했습니다.",
    announcedFacts: [
      { label: "시즌패스", value: "무주 통합권 I·II 및 무주·오투 통합권 I·II" },
      { label: "곤돌라 포함권", value: "3시간 73,000/87,000원 · 4시간 85,000/99,000원 · 6시간 98,000/112,000원(주중/주말)" },
      { label: "이용 기간", value: "2026년 개장일 ~ 2027년 폐장일" }
    ]
  },
  {
    resortId: "muju",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "checked_unpublished",
    sources: [{ name: "무주 덕유산리조트 스키 요금안내", url: "https://www.mdysresort.com/ski/charge.asp" }],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "(2026-11-26 확인) 26/27 가격은 아직 준비 중이며 게시되면 등록합니다. 공식 요금 화면에서 26/27 장비·의류 렌탈 가격과 유효 기간을 확인할 수 없습니다. 2026-11-19 Chrome 확인: 같은 요금 안내 이미지가 26/27 준비 안내입니다."
  },
  {
    resortId: "muju",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "published",
    sources: [
      { name: "무주 덕유산리조트 공식 셔틀", url: "https://www.mdysresort.com/guide/shuttle_bus.asp" },
      { name: "무주레져투어 스키버스", url: "http://www.mujuro.co.kr/costbus/03_costbus_05.php" }
    ],
    lastCheckedAt: "2026-12-15",
    nextCheckAfter,
    note: "(2026-12-15 확인) 26/27 무주레져투어 4개 노선(출발 2·귀가 2)을 코드에 반영했습니다. 26/27 명시, 시간·요금 25/26과 동일, 소인 요금 신규 확인."
  },
  {
    resortId: "edenvalley",
    targetSeason: UPCOMING_SEASON,
    category: "lift",
    status: "checked_unpublished",
    sources: [
      { name: "에덴밸리 스키장 공식 공지", url: "https://www.edenvalley.co.kr/Inc_board/inc_list.asp?ConfigPID=1&Find=&GotoPage=25&Search=" },
      { name: "에덴밸리 25/26 시즌권 약관", url: "https://edenvalley.co.kr/images/Ski/2526season/2526%EC%8B%9C%EC%A6%8C%EA%B6%8C%EC%95%BD%EA%B4%80%28%EC%9D%BC%EB%B0%98%29.pdf" }
    ],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "(2026-11-26 확인) 26/27 가격은 아직 준비 중이며 게시되면 등록합니다. 공식 공지는 25/26 시즌이 2026년 3월 1일 종료됐음을 안내하고 약관도 25/26 기준이어서 26/27 리프트 가격은 미발표입니다. 2026-11-19 Chrome 확인: 공지 게시판의 최신 글이 2026-02-23 폐장 안내이며 26/27 공지가 없습니다. 2025-09에 사전회생계획안 신청 안내 공지가 있어 운영 여부도 함께 확인이 필요합니다."
  },
  {
    resortId: "edenvalley",
    targetSeason: UPCOMING_SEASON,
    category: "rental",
    status: "checked_unpublished",
    sources: [{ name: "에덴밸리 스키장 공식 공지", url: "https://www.edenvalley.co.kr/Inc_board/inc_list.asp?ConfigPID=1&Find=&GotoPage=25&Search=" }],
    lastCheckedAt: "2026-11-26",
    nextCheckAfter,
    note: "(2026-11-26 확인) 26/27 가격은 아직 준비 중이며 게시되면 등록합니다. 공식 목록에는 25/26 리프트·렌탈 패키지만 남아 있고 26/27 장비·의류 일반 렌탈 가격표는 없습니다. 2026-11-19 Chrome 확인: 공지 게시판의 최신 글이 2026-02-23 폐장 안내이며 26/27 공지가 없습니다."
  },
  {
    resortId: "edenvalley",
    targetSeason: UPCOMING_SEASON,
    category: "shuttle",
    status: "checked_unpublished",
    sources: [{ name: "에덴밸리 공식 교통 안내", url: "https://www.edenvalley.co.kr/CS/View.asp?location=06" }],
    lastCheckedAt: "2026-11-19",
    nextCheckAfter,
    note: "공식 교통 화면에서 26/27 부산·양산 또는 대구 출발 스키 셔틀의 운행 기간·시간표·요금이 게시되지 않았습니다. 2026-11-19 Chrome 확인: 공지 게시판의 최신 글이 2026-02-23 폐장 안내이며 26/27 공지가 없습니다."
  }
];
