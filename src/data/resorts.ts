import { high1ShopUpdates2627 } from "@/data/high1-rental-shops-26-27";
import { yongpyongShopUpdates2627 } from "@/data/yongpyong-rental-shops-26-27";
import { phoenixAddedRentalShops, phoenixShopUpdates2627 } from "@/data/phoenix-rental-shops-26-27";
import { wellihilliShopUpdates2627 } from "@/data/wellihilli-rental-shops-26-27";
import { jisanAddedRentalShops, jisanShopUpdates2627 } from "@/data/jisan-rental-shops-26-27";
import { vivaldiAddedRentalShops, vivaldiShopUpdates2627 } from "@/data/vivaldi-rental-shops-26-27";
import { konjiamShopUpdates2627 } from "@/data/konjiam-rental-shops-26-27";
import { elysianShopUpdates2627 } from "@/data/elysian-rental-shops-26-27";
import { mujuShopUpdates2627 } from "@/data/muju-rental-shops-26-27";
import { o2AddedRentalShops, o2ShopUpdates2627 } from "@/data/o2-rental-shops-26-27";
import { edenvalleyAddedRentalShops, edenvalleyShopUpdates2627 } from "@/data/edenvalley-rental-shops-26-27";
import { alpensiaAddedRentalShops, alpensiaShopUpdates2627 } from "@/data/alpensia-rental-shops-26-27";
import { oakvalleyShopUpdates2627 } from "@/data/oakvalley-rental-shops-26-27";
import type { RentalShop, SkiResort } from "@/lib/types";
import { rentalLocationRecords, type RentalLocationRecord } from "@/data/rental-locations";
import { verifiedRentalShops2526 } from "@/data/verified-rental-shops-25-26";
import { discoveredRentalShops } from "@/data/discovered-rental-shops";

const checkedAt = "2026-05-13";

export const resorts: SkiResort[] = [
  {
    id: "konjiam",
    name: "곤지암리조트",
    region: "경기 광주",
    address: "경기도 광주시 도척면 도척윗로 278",
    officialUrl: "https://www.konjiamresort.co.kr/",
    slopeStatusUrl: "https://m.konjiamresort.co.kr/ski/skiLift.dev",
    liftTicketUrl: "https://m.konjiamresort.co.kr/ski/skiInfo.dev",
    rentalUrl: "https://m.konjiamresort.co.kr/ski/skiInfo.dev",
    shuttleUrl: "https://www.konjiamresort.co.kr/",
    lodgingUrl: "https://reservation.konjiamresort.co.kr/",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EA%B3%A4%EC%A7%80%EC%95%94%EB%A6%AC%EC%A1%B0%ED%8A%B8",
      kakao: "https://map.kakao.com/link/search/%EA%B3%A4%EC%A7%80%EC%95%94%EB%A6%AC%EC%A1%B0%ED%8A%B8"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 88,
    familyScore: 82,
    accessScore: 98,
    priceLevel: 4,
    resortScaleScore: 70,
    transportScore: 70,
    rentalConvenienceScore: 86,
    tags: ["수도권", "당일치기", "초보"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "jisan",
    name: "지산 포레스트 리조트",
    region: "경기 이천",
    address: "경기도 이천시 마장면 지산로 267",
    officialUrl: "https://www.jisanresort.co.kr/",
    slopeStatusUrl: "https://jisanresort.co.kr/w/ski/slopes/info.asp",
    liftTicketUrl: "https://www.jisanresort.co.kr/",
    rentalUrl: "https://www.jisanresort.co.kr/m/ski/use/rental.asp",
    shuttleUrl: "https://jisan.allthatlimo.net/",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%A7%80%EC%82%B0%ED%8F%AC%EB%A0%88%EC%8A%A4%ED%8A%B8%EB%A6%AC%EC%A1%B0%ED%8A%B8",
      kakao: "https://map.kakao.com/link/search/%EC%A7%80%EC%82%B0%ED%8F%AC%EB%A0%88%EC%8A%A4%ED%8A%B8%EB%A6%AC%EC%A1%B0%ED%8A%B8"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 86,
    familyScore: 76,
    accessScore: 92,
    priceLevel: 2,
    resortScaleScore: 58,
    transportScore: 64,
    rentalConvenienceScore: 88,
    tags: ["수도권", "저예산", "초보"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "vivaldi",
    name: "비발디파크 스키월드",
    region: "강원 홍천",
    address: "강원도 홍천군 서면 한치골길 262",
    officialUrl: "https://www.sonohotelsresorts.com/complex_vp",
    slopeStatusUrl: "https://www.sonohotelsresorts.com/skiboard/status",
    liftTicketUrl: "https://www.sonohotelsresorts.com/skiboard/discount",
    rentalUrl: "https://www.sonohotelsresorts.com/skiboard/discount",
    shuttleUrl: "https://vivabus.net/",
    lodgingUrl: "https://www.sonohotelsresorts.com/main/reservationinfo",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EB%B9%84%EB%B0%9C%EB%94%94%ED%8C%8C%ED%81%AC",
      kakao: "https://map.kakao.com/link/search/%EB%B9%84%EB%B0%9C%EB%94%94%ED%8C%8C%ED%81%AC"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 90,
    familyScore: 90,
    accessScore: 78,
    priceLevel: 3,
    resortScaleScore: 84,
    transportScore: 90,
    rentalConvenienceScore: 92,
    tags: ["셔틀", "가족", "초보", "야간"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "elysian",
    name: "엘리시안 강촌",
    region: "강원 춘천",
    address: "강원도 춘천시 남산면 북한강변길 688",
    officialUrl: "https://www.elysian.co.kr/",
    slopeStatusUrl: "https://elysian.co.kr/about-gangchon/ski",
    liftTicketUrl: "https://www.elysian.co.kr/",
    rentalUrl: "https://www.elysian.co.kr/about-gangchon/ski",
    shuttleUrl: "https://www.elysian.co.kr/shuttle-bus-reservation",
    lodgingUrl: "https://www.elysian.co.kr/",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%97%98%EB%A6%AC%EC%8B%9C%EC%95%88%EA%B0%95%EC%B4%8C",
      kakao: "https://map.kakao.com/link/search/%EC%97%98%EB%A6%AC%EC%8B%9C%EC%95%88%EA%B0%95%EC%B4%8C"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 92,
    familyScore: 82,
    accessScore: 84,
    priceLevel: 3,
    resortScaleScore: 68,
    transportScore: 96,
    rentalConvenienceScore: 84,
    tags: ["전철", "셔틀", "초보"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "phoenix",
    name: "휘닉스 스노우파크",
    region: "강원 평창",
    address: "강원도 평창군 봉평면 태기로 174",
    officialUrl: "https://phoenixhnr.co.kr/",
    slopeStatusUrl: "https://www.phoenixhnr.co.kr/static/pyeongchang/snowpark/slope-lift",
    liftTicketUrl: "https://phoenixhnr.co.kr/",
    rentalUrl: "https://phoenixhnr.co.kr/",
    lodgingUrl: "https://phoenixhnr.co.kr/page/reservation/pyeongchang/room?step=1",
    galleryUrl: "https://phoenixhnr.co.kr/page/pyeongchang/guide/operation/sketch",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%ED%9C%98%EB%8B%89%EC%8A%A4%ED%8F%89%EC%B0%BD",
      kakao: "https://map.kakao.com/link/search/%ED%9C%98%EB%8B%89%EC%8A%A4%ED%8F%89%EC%B0%BD"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 78,
    familyScore: 82,
    accessScore: 62,
    priceLevel: 4,
    resortScaleScore: 92,
    transportScore: 72,
    rentalConvenienceScore: 78,
    tags: ["대형", "1박", "보드"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "yongpyong",
    name: "모나 용평",
    region: "강원 평창",
    address: "강원도 평창군 대관령면 올림픽로 715",
    officialUrl: "https://www.yongpyong.co.kr/",
    slopeStatusUrl: "https://cafe.yongpyong.co.kr/kor/skiNboard/slope/openStatusBoard.do",
    liftTicketUrl: "https://www.yongpyong.co.kr/",
    rentalUrl: "https://yongpyong.co.kr/mobile/kor/skiNboard/charge/equipment.do",
    shuttleUrl: "https://skibus.purplebus.co.kr/",
    lodgingUrl: "https://www.yongpyong.co.kr/kor/guide/package/list.do",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EB%AA%A8%EB%82%98%EC%9A%A9%ED%8F%89",
      kakao: "https://map.kakao.com/link/search/%EB%AA%A8%EB%82%98%EC%9A%A9%ED%8F%89"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 76,
    familyScore: 84,
    accessScore: 56,
    priceLevel: 4,
    resortScaleScore: 98,
    transportScore: 70,
    rentalConvenienceScore: 76,
    tags: ["대형", "1박", "설질"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "high1",
    name: "하이원리조트",
    region: "강원 정선",
    address: "강원도 정선군 고한읍 하이원길 424",
    officialUrl: "https://www.high1.com/",
    slopeStatusUrl: "https://www.high1.com/ski/slopeView.do?key=748&mode=p",
    liftTicketUrl: "https://www.high1.com/",
    rentalUrl: "https://www.high1.com/",
    lodgingUrl: "https://reserve.high1.com/res/hb/HBIR100003.do",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%ED%95%98%EC%9D%B4%EC%9B%90%EB%A6%AC%EC%A1%B0%ED%8A%B8",
      kakao: "https://map.kakao.com/link/search/%ED%95%98%EC%9D%B4%EC%9B%90%EB%A6%AC%EC%A1%B0%ED%8A%B8"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 80,
    familyScore: 86,
    accessScore: 42,
    priceLevel: 4,
    resortScaleScore: 96,
    transportScore: 62,
    rentalConvenienceScore: 74,
    tags: ["대형", "1박", "설질"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "wellihilli",
    name: "웰리힐리파크",
    region: "강원 횡성",
    address: "강원도 횡성군 둔내면 고원로 451",
    officialUrl: "https://www.wellihillipark.com/",
    slopeStatusUrl: "https://mapi.wellihillipark.com/webpage/ski/ski.asp",
    liftTicketUrl: "https://www.wellihillipark.com/",
    rentalUrl: "https://www.wellihillipark.com/",
    lodgingUrl: "https://www.wellihillipark.com/?seq=67",
    shuttleUrl: "https://skibus.purplebus.co.kr/",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%9B%B0%EB%A6%AC%ED%9E%90%EB%A6%AC%ED%8C%8C%ED%81%AC",
      kakao: "https://map.kakao.com/link/search/%EC%9B%B0%EB%A6%AC%ED%9E%90%EB%A6%AC%ED%8C%8C%ED%81%AC"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 80,
    familyScore: 78,
    accessScore: 66,
    priceLevel: 3,
    resortScaleScore: 82,
    transportScore: 66,
    rentalConvenienceScore: 78,
    tags: ["중대형", "보드", "1박"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "oakvalley",
    name: "오크밸리",
    region: "강원 원주",
    address: "강원도 원주시 지정면 오크밸리1길 66",
    officialUrl: "https://www.oakvalley.co.kr/",
    slopeStatusUrl: "https://oakvalley.co.kr/ski/introduction/slope",
    liftTicketUrl: "https://www.oakvalley.co.kr/",
    rentalUrl: "https://www.oakvalley.co.kr/",
    lodgingUrl: "https://app.oakvalley.co.kr/mobileapp/index.do",
    shuttleUrl: "https://www.oakvalley.co.kr/",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%98%A4%ED%81%AC%EB%B0%B8%EB%A6%AC",
      kakao: "https://map.kakao.com/link/search/%EC%98%A4%ED%81%AC%EB%B0%B8%EB%A6%AC"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 82,
    familyScore: 82,
    accessScore: 74,
    priceLevel: 3,
    resortScaleScore: 62,
    transportScore: 66,
    rentalConvenienceScore: 74,
    tags: ["가족", "원주", "초보"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "alpensia",
    name: "알펜시아 리조트",
    region: "강원 평창",
    address: "강원도 평창군 대관령면 솔봉로 325",
    officialUrl: "https://www.alpensia.com/",
    slopeStatusUrl: "https://www.alpensia.com/ski/slope-now.do?lang=ko",
    liftTicketUrl: "https://www.alpensia.com/",
    rentalUrl: "https://www.alpensia.com/",
    shuttleUrl: "https://skibus.purplebus.co.kr/",
    lodgingUrl: "https://www.alpensia.com/reservation/index.do",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%95%8C%ED%8E%9C%EC%8B%9C%EC%95%84%EB%A6%AC%EC%A1%B0%ED%8A%B8",
      kakao: "https://map.kakao.com/link/search/%EC%95%8C%ED%8E%9C%EC%8B%9C%EC%95%84%EB%A6%AC%EC%A1%B0%ED%8A%B8"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 84,
    familyScore: 88,
    accessScore: 54,
    priceLevel: 3,
    resortScaleScore: 64,
    transportScore: 60,
    rentalConvenienceScore: 70,
    tags: ["가족", "초보", "1박"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "o2",
    name: "오투리조트",
    region: "강원 태백",
    address: "강원도 태백시 서학로 861",
    officialUrl: "https://www.o2resort.com/",
    slopeStatusUrl: "https://o2resort.com/mobile/slope/open.jsp",
    liftTicketUrl: "https://www.o2resort.com/",
    rentalUrl: "https://www.o2resort.com/",
    lodgingUrl: "https://o2resort.com/LDG/totalfeeGuide_condo.jsp",
    shuttleUrl: "https://www.o2resort.com/mobile/traffic",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%98%A4%ED%88%AC%EB%A6%AC%EC%A1%B0%ED%8A%B8",
      kakao: "https://map.kakao.com/link/search/%EC%98%A4%ED%88%AC%EB%A6%AC%EC%A1%B0%ED%8A%B8"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 74,
    familyScore: 72,
    accessScore: 34,
    priceLevel: 2,
    resortScaleScore: 78,
    transportScore: 44,
    rentalConvenienceScore: 62,
    tags: ["설질", "태백", "저예산"],
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "muju",
    name: "무주 덕유산 리조트",
    region: "전북 무주",
    address: "전북 무주군 설천면 만선로 185",
    officialUrl: "https://www.mdysresort.com/",
    slopeStatusUrl: "https://www.mdysresort.com/ski/slope.asp",
    liftTicketUrl: "https://www.mdysresort.com/",
    rentalUrl: "https://www.mdysresort.com/",
    shuttleUrl: "https://www.mdysresort.com/guide/way_search.asp",
    lodgingUrl: "https://www.mdysresort.com/accom/hotel_reserve.asp",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EB%AC%B4%EC%A3%BC%EB%8D%95%EC%9C%A0%EC%82%B0%EB%A6%AC%EC%A1%B0%ED%8A%B8",
      kakao: "https://map.kakao.com/link/search/%EB%AC%B4%EC%A3%BC%EB%8D%95%EC%9C%A0%EC%82%B0%EB%A6%AC%EC%A1%B0%ED%8A%B8"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 76,
    familyScore: 80,
    accessScore: 32,
    priceLevel: 3,
    resortScaleScore: 92,
    transportScore: 50,
    rentalConvenienceScore: 78,
    tags: ["남부권", "대형", "1박"],
    // 2026-12-21 공식 안내: 12/22(화) 12:00 재개장 확정.
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  },
  {
    id: "edenvalley",
    name: "에덴밸리 리조트",
    region: "경남 양산",
    address: "경상남도 양산시 원동면 어실로 1206",
    officialUrl: "https://www.edenvalley.co.kr/",
    slopeStatusUrl: "https://www.edenvalley.co.kr/ski/View.asp?location=01",
    liftTicketUrl: "https://golf.edenvalley.co.kr/Club/view.asp?location=06",
    rentalUrl: "https://golf.edenvalley.co.kr/Club/view.asp?location=06",
    shuttleUrl: "https://edenvalley.co.kr/CS/View.asp?location=06",
    lodgingUrl: "https://www.edenvalley.co.kr/Reservation/Reser_Reservation.asp",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%97%90%EB%8D%B4%EB%B0%B8%EB%A6%AC%EB%A6%AC%EC%A1%B0%ED%8A%B8",
      kakao: "https://map.kakao.com/link/search/%EC%97%90%EB%8D%B4%EB%B0%B8%EB%A6%AC%EB%A6%AC%EC%A1%B0%ED%8A%B8"
    },
    bookingLinks: [],
    nightSkiAvailable: true,
    beginnerScore: 78,
    familyScore: 78,
    accessScore: 20,
    priceLevel: 3,
    resortScaleScore: 58,
    transportScore: 46,
    rentalConvenienceScore: 70,
    tags: ["남부권", "부산근교"],
    // 2026-12-30 개장: 직영 스키학교 공식 안내(12/27 "12/30 10시 개장 확정", 베이직 1면).
    operationStatus: "operating",
    lastCheckedAt: checkedAt
  }
];

export const rentalShops: RentalShop[] = [
  ...verifiedRentalShops2526,
  ...discoveredRentalShops,
  ...phoenixAddedRentalShops,
  ...vivaldiAddedRentalShops,
  ...o2AddedRentalShops,
  ...edenvalleyAddedRentalShops,
  ...alpensiaAddedRentalShops,
  ...jisanAddedRentalShops,
  {
    id: "yongpyong-drsnow",
    resortId: "yongpyong",
    name: "닥터스노우",
    url: "https://drsnow.kr/theme/IDEN_TN1/mobile/s02_01.php",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%9A%A9%ED%8F%89%20%EB%8B%A5%ED%84%B0%EC%8A%A4%EB%85%B8%EC%9A%B0"
    },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: true,
    deliveryAvailable: false,
    distanceMinutes: 7,
    recommendationTags: ["외부샵", "가격표확인", "픽업"],
    sourceUrl: "https://drsnow.kr/theme/IDEN_TN1/mobile/s02_01.php",
    lastCheckedAt: checkedAt
  },
  {
    id: "high1-ski-no1",
    resortId: "high1",
    name: "하이원스키샵1호점",
    url: "https://www.hi-one.kr/sub/sub04_03.php",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%ED%95%98%EC%9D%B4%EC%9B%90%EC%8A%A4%ED%82%A4%EC%83%B51%ED%98%B8%EC%A0%90"
    },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "강원특별자치도 정선군 고한읍 고한리 138-14",
    phone: "033-592-3334 / 033-591-8896",
    dataStatus: "verified_25_26",
    serviceNote: "25/26 장비·의류·보호구와 리프트 할인 가격표 확인. 픽업은 공개 페이지에서 확인되지 않아 미지원으로 기록.",
    distanceMinutes: 10,
    recommendationTags: ["외부샵", "가격표확인", "픽업"],
    sourceUrl: "https://www.hi-one.kr/",
    lastCheckedAt: "2026-07-15"
  },
  {
    id: "high1-myski",
    resortId: "high1",
    name: "하이원 마이스키",
    url: "https://high1myski.com/",
    mapLinks: { naver: "https://map.naver.com/p/search/%ED%95%98%EC%9D%B4%EC%9B%90%20%EB%A7%88%EC%9D%B4%EC%8A%A4%ED%82%A4" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: true,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "강원특별자치도 정선군 고한읍 고한리 124-16",
    phone: "033-591-0175",
    dataStatus: "verified_25_26",
    serviceNote: "요청 시 즉시 픽업, 장비·의류·보호구 및 25/26 리프트 할인표 확인.",
    distanceMinutes: 10,
    recommendationTags: ["25/26확인", "픽업", "리프트할인"],
    sourceUrl: "https://high1myski.com/",
    lastCheckedAt: "2026-07-15"
  },
  {
    id: "high1-noonnara",
    resortId: "high1",
    name: "눈의나라",
    url: "https://noonnara.tistory.com/",
    mapLinks: { naver: "https://map.naver.com/p/search/%ED%95%98%EC%9D%B4%EC%9B%90%20%EB%88%88%EC%9D%98%EB%82%98%EB%9D%BC" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: true,
    deliveryAvailable: true,
    liftTicketSalesAvailable: true,
    phone: "033-591-1221 / 010-4926-7100",
    dataStatus: "historical_needs_recheck",
    serviceNote: "터미널·리조트·콘도 무료 픽업과 장비 배달 안내는 확인했으나 25/26 가격표는 공개 확인되지 않음.",
    distanceMinutes: 5,
    recommendationTags: ["픽업", "장비배달", "가격재확인"],
    sourceUrl: "https://noonnara.tistory.com/",
    lastCheckedAt: "2026-07-15"
  },
  {
    id: "high1-repo4u",
    resortId: "high1",
    name: "레포투유 스키캠프&강습센터",
    url: "https://www.skicamp.co.kr/",
    mapLinks: { naver: "https://map.naver.com/p/search/%ED%95%98%EC%9D%B4%EC%9B%90%20%EB%A0%88%ED%8F%AC%ED%88%AC%EC%9C%A0" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "강원특별자치도 정선군 고한읍 하이원길 500 (밸리콘도)",
    phone: "033-592-7900 / 010-9999-5019",
    dataStatus: "listed_25_26",
    serviceNote: "25/26 공지와 장비·의류·리프트·패키지 판매 항목 확인. 현재 노출된 옵션별 가격은 재확인 필요.",
    distanceMinutes: 0,
    recommendationTags: ["25/26확인", "밸리콘도", "리프트패키지"],
    sourceUrl: "https://www.skicamp.co.kr/",
    lastCheckedAt: "2026-07-15"
  },
  {
    id: "high1-four-season",
    resortId: "high1",
    name: "포시즌 렌탈샵",
    url: "https://leisure-web.yanolja.com/leisure/10289978",
    mapLinks: { naver: "https://map.naver.com/p/search/%ED%95%98%EC%9D%B4%EC%9B%90%20%ED%8F%AC%EC%8B%9C%EC%A6%8C%20%EB%A0%8C%ED%83%88%EC%83%B5" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: false,
    address: "강원특별자치도 정선군 사북읍 하이원길 36",
    phone: "010-2928-7711",
    dataStatus: "verified_25_26",
    serviceNote: "25/26 NOL 판매 페이지에서 장비·의류·보호대·고글 가격과 주소·연락처 확인.",
    recommendationTags: ["25/26확인", "가격표확인", "사북"],
    sourceUrl: "https://leisure-web.yanolja.com/leisure/10289978",
    lastCheckedAt: "2026-07-15"
  },
  {
    id: "high1-donggang-explorer",
    resortId: "high1",
    name: "동강탐험대 하이원스키렌탈샵",
    url: "https://www.hioneski.co.kr/",
    mapLinks: { naver: "https://map.naver.com/p/search/%EB%8F%99%EA%B0%95%ED%83%90%ED%97%98%EB%8C%80%20%ED%95%98%EC%9D%B4%EC%9B%90%EC%8A%A4%ED%82%A4%EB%A0%8C%ED%83%88%EC%83%B5" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "강원특별자치도 정선군 고한읍 강원남로 6071",
    phone: "033-592-7200 / 1544-3414",
    dataStatus: "historical_needs_recheck",
    serviceNote: "업체 사이트와 주소·연락처는 확인했으나 사이트 응답 불안정으로 25/26 세부 가격 재확인 필요.",
    recommendationTags: ["자체사이트", "가격재확인", "고한"],
    sourceUrl: "https://www.hioneski.co.kr/",
    lastCheckedAt: "2026-07-15"
  },
  {
    id: "high1-winter-world",
    resortId: "high1",
    name: "겨울세상",
    url: "http://www.겨울세상.com/",
    mapLinks: { naver: "https://map.naver.com/p/search/%ED%95%98%EC%9D%B4%EC%9B%90%20%EA%B2%A8%EC%9A%B8%EC%84%B8%EC%83%81" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "강원특별자치도 정선군 고한읍 고한로 81",
    phone: "033-591-7794",
    dataStatus: "historical_needs_recheck",
    serviceNote: "2025-11 갱신 관광정보에서 장비·의류·리프트 원스톱 운영 확인. 25/26 가격은 전화 확인 필요.",
    recommendationTags: ["관광정보확인", "가격재확인", "고한"],
    sourceUrl: "https://www.ktriptips.com/kor/leisure/512074",
    lastCheckedAt: "2026-07-15"
  },
  {
    id: "high1-snowman",
    resortId: "high1",
    name: "눈사람스키",
    url: "https://snowmanski.co.kr/",
    mapLinks: { naver: "https://map.naver.com/p/search/%EB%88%88%EC%82%AC%EB%9E%8C%EC%8A%A4%ED%82%A4" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    phone: "010-2114-4090",
    dataStatus: "historical_needs_recheck",
    serviceNote: "2026-12-13 라이브 확인으로 26/27 요금을 high1-rental-shops-26-27.ts에 반영했다. 요금안내 페이지에 연도 표기가 없어 시즌 표기는 재확인 필요.",
    recommendationTags: ["26/27확인", "가격표확인"],
    sourceUrl: "https://snowmanski.co.kr/theme/darm_theme_light02/page_html/price_info.html",
    lastCheckedAt: "2026-12-13"
  },
  {
    id: "high1-gamja",
    resortId: "high1",
    name: "감자스키",
    url: "https://high1top.com/",
    mapLinks: { naver: "https://map.naver.com/p/search/%EA%B0%90%EC%9E%90%EC%8A%A4%ED%82%A4" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "강원특별자치도 정선군 고한읍 고한로 36",
    phone: "010-4047-2176 / 033-591-1588",
    dataStatus: "historical_needs_recheck",
    serviceNote: "2026-12-13 라이브 확인으로 26/27 요금을 high1-rental-shops-26-27.ts에 반영했다. 홈 팝업과 리프트 탭의 50% 할인 기간이 달라 시작일은 재확인 필요.",
    recommendationTags: ["26/27확인", "가격표확인"],
    sourceUrl: "https://high1top.com/15",
    lastCheckedAt: "2026-12-13"
  },
  ...[
    ["high1-high-and-high", "하이앤하이", "https://place.map.kakao.com/11824386", "12,000원~"],
    ["high1-seolleim", "설래임 렌탈샵", "http://www.xn--hj2b14p69e.kr/", "12,000원~"],
    ["high1-wolnam", "월남스키", "https://place.map.kakao.com/12624780", "12,000원~"],
    ["high1-sereno", "쎄레노", "https://place.map.kakao.com/336790624", "12,000원~"],
    ["high1-seven-ski", "세븐스키", "https://www.tripinfo.co.kr/info.html?content_id=506800&content_type_id=28", "가격 미확인"]
  ].map(([id, name, sourceUrl, priceNote]) => ({
    id,
    resortId: "high1",
    name,
    url: sourceUrl || undefined,
    mapLinks: { naver: `https://map.naver.com/p/search/${encodeURIComponent(`하이원 ${name}`)}` },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: name === "세븐스키",
    dataStatus: (sourceUrl ? "listed_25_26" : "historical_needs_recheck") as RentalShop["dataStatus"],
    serviceNote: `25/26 예약/관광 플랫폼 등록 후보. 노출 시작가 ${priceNote}; 세부 품목·픽업·최종가는 업체 확인 필요.`,
    recommendationTags: ["25/26판매목록", "가격재확인"],
    sourceUrl: sourceUrl || undefined,
    lastCheckedAt: "2026-07-15"
  })),
  {
    id: "alpensia-waug-rental",
    resortId: "alpensia",
    name: "알펜시아 예약처 렌탈 패키지",
    url: "https://www.waug.com/ko/themes/506/",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%95%8C%ED%8E%9C%EC%8B%9C%EC%95%84%20%EB%A0%8C%ED%83%88%EC%83%B5"
    },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: false,
    pickupAvailable: false,
    deliveryAvailable: false,
    distanceMinutes: 0,
    recommendationTags: ["예약처", "장비렌탈", "리조트"],
    sourceUrl: "https://www.waug.com/ko/themes/506/",
    lastCheckedAt: checkedAt
  },
  {
    id: "o2-resort-package",
    resortId: "o2",
    name: "오투리조트 리프트·렌탈 패키지",
    url: "https://www.youthdaily.co.kr/mobile/article.html?no=204986",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%98%A4%ED%88%AC%EB%A6%AC%EC%A1%B0%ED%8A%B8%20%EB%A0%8C%ED%83%88"
    },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    distanceMinutes: 0,
    recommendationTags: ["리조트", "패키지", "보도자료"],
    sourceUrl: "https://www.youthdaily.co.kr/mobile/article.html?no=204986",
    lastCheckedAt: checkedAt
  },
  {
    id: "muju-baegam",
    resortId: "muju",
    name: "백암스키샵",
    url: "https://www.100am.co.kr/",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EB%AC%B4%EC%A3%BC%20%EB%B0%B1%EC%95%94%EC%8A%A4%ED%82%A4%EC%83%B5"
    },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: true,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    dataStatus: "verified_25_26",
    serviceNote: "25/26 고급 장비·의류 15,000원부터, 바이저헬멧과 평일 학생 픽업 확인.",
    distanceMinutes: 8,
    recommendationTags: ["외부샵", "가격표확인", "픽업"],
    sourceUrl: "https://www.100am.co.kr/",
    lastCheckedAt: "2026-07-15"
  },
  {
    id: "konjiam-official-rental",
    resortId: "konjiam",
    name: "곤지암리조트 공식 렌탈",
    url: "https://www.konjiamresort.co.kr/",
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    distanceMinutes: 0,
    recommendationTags: ["공식", "리조트내"],
    sourceUrl: "https://www.konjiamresort.co.kr/",
    lastCheckedAt: checkedAt
  },
  {
    id: "high1-official-rental",
    resortId: "high1",
    name: "하이원리조트 공식 렌탈",
    url: "https://www.high1.com/",
    mapLinks: { naver: "https://map.naver.com/p/search/%ED%95%98%EC%9D%B4%EC%9B%90%EB%A6%AC%EC%A1%B0%ED%8A%B8%20%EB%A0%8C%ED%83%88%ED%95%98%EC%9A%B0%EC%8A%A4" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    dataStatus: "verified_25_26",
    serviceNote: "리조트 내 공식 렌탈. 정상 장비요금은 25/26 외부샵 가격표의 '스키장 내 정상요금'과 교차 확인했으며 공식 원문 재확인 필요.",
    distanceMinutes: 0,
    recommendationTags: ["공식", "리조트내", "25/26"],
    sourceUrl: "https://www.high1.com/",
    lastCheckedAt: "2026-07-15"
  },
  {
    id: "konjiam-goodgear",
    resortId: "konjiam",
    name: "장비좋은집",
    url: "https://gonjiam.co.kr/",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EA%B3%A4%EC%A7%80%EC%95%94%20%EC%9E%A5%EB%B9%84%EC%A2%8B%EC%9D%80%EC%A7%91"
    },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: true,
    deliveryAvailable: false,
    distanceMinutes: 6,
    recommendationTags: ["외부샵", "가격표확인"],
    sourceUrl: "https://gonjiam.co.kr/",
    lastCheckedAt: checkedAt
  },
  ...resorts
    .filter((resort) => !["konjiam", "high1"].includes(resort.id))
    .map((resort) => ({
      id: `${resort.id}-official-rental`,
      resortId: resort.id,
      name: `${resort.name} 공식 렌탈`,
      url: resort.rentalUrl,
      mapLinks: resort.mapLinks,
      equipmentRentalAvailable: true,
      clothingRentalAvailable: true,
      pickupAvailable: false,
      deliveryAvailable: false,
      liftTicketSalesAvailable: true,
      dataStatus: (["jisan", "yongpyong"].includes(resort.id) ? "verified_25_26" : "listed_25_26") as RentalShop["dataStatus"],
      serviceNote: ["jisan", "yongpyong"].includes(resort.id)
        ? "공식 25/26 장비·의류 렌탈 요금 페이지 확인."
        : "공식 리조트 내 렌탈 운영 확인. 공개 25/26 세부 요금은 추가 확인 필요.",
      distanceMinutes: 0,
      recommendationTags: ["공식", "리조트내"],
      sourceUrl: resort.rentalUrl,
      lastCheckedAt: "2026-07-15"
    })),
  {
    id: "elysian-worldski",
    resortId: "elysian",
    name: "월드스키",
    url: "https://www.gwski.co.kr/theme/basic/page.php?gr_id=01&num=03",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%97%98%EB%A6%AC%EC%8B%9C%EC%95%88%20%EC%9B%94%EB%93%9C%EC%8A%A4%ED%82%A4"
    },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: true,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    distanceMinutes: 8,
    address: "강원특별자치도 춘천시 남산면 서천리 34-3",
    recommendationTags: ["외부샵", "가격표확인", "픽업"],
    serviceNote: "장비·의류·리프트권과 픽업 안내 확인. 게시 가격의 25/26 시즌 적용 여부는 방문 전 재확인 필요.",
    sourceUrl: "https://www.gwski.co.kr/theme/basic/page.php?gr_id=01&num=03",
    lastCheckedAt: checkedAt
  },
  {
    id: "wellihilli-daegwallyeong-sports",
    resortId: "wellihilli",
    name: "대관령스포츠",
    url: "https://wellski.co.kr/m/payment.php?xch=payment",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%9B%B0%EB%A6%AC%ED%9E%90%EB%A6%AC%20%EB%8C%80%EA%B4%80%EB%A0%B9%EC%8A%A4%ED%8F%AC%EC%B8%A0"
    },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: true,
    deliveryAvailable: true,
    liftTicketSalesAvailable: true,
    distanceMinutes: 10,
    address: "강원특별자치도 횡성군 둔내면 고원로 222",
    phone: "033-344-2120 / 033-344-2121",
    dataStatus: "listed_25_26",
    serviceNote: "25/26 시즌 예약 접수, 장비·의류·리프트 할인과 스키장 배달·수거를 확인. 공개 가격표의 시즌 표기가 오래되어 최신 가격은 견적 확인 필요.",
    recommendationTags: ["25/26예약확인", "리프트할인", "배송"],
    sourceUrl: "https://wellski.co.kr/m/payment.php?xch=payment",
    lastCheckedAt: checkedAt
  },
  {
    id: "oakvalley-firstclub",
    resortId: "oakvalley",
    name: "오크밸리 스키&보드 강습센터",
    url: "https://oak.thefirstclub.co.kr/dnb/user/userpage.php?lpage=page_7",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%98%A4%ED%81%AC%EB%B0%B8%EB%A6%AC%20%EB%A0%8C%ED%83%88%EC%83%B5"
    },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: true,
    deliveryAvailable: false,
    distanceMinutes: 8,
    recommendationTags: ["외부샵", "가격표확인"],
    sourceUrl: "https://oak.thefirstclub.co.kr/dnb/user/userpage.php?lpage=page_7",
    lastCheckedAt: checkedAt
  },
  {
    id: "edenvalley-modooski",
    resortId: "edenvalley",
    name: "모두스키",
    url: "https://modooski.imweb.me/15",
    mapLinks: {
      naver: "https://map.naver.com/p/search/%EC%97%90%EB%8D%B4%EB%B0%B8%EB%A6%AC%20%EB%AA%A8%EB%91%90%EC%8A%A4%ED%82%A4"
    },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: true,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "경상남도 양산시 어실로 440",
    phone: "010-2142-2385",
    distanceMinutes: 8,
    recommendationTags: ["25/26확인", "리프트패키지", "무료보호구"],
    serviceNote: "25/26 장비·의류 가격과 리프트 패키지, 2026 시즌 고글·보호대 무료 쿠폰 확인.",
    sourceUrl: "https://modooski.imweb.me/15",
    lastCheckedAt: checkedAt
  }
];

const verifiedLegacyRentalShopIds = new Set([
  "yongpyong-drsnow",
  "konjiam-goodgear",
  "edenvalley-modooski"
]);

for (const shop of rentalShops) {
  Object.assign(shop, konjiamShopUpdates2627[shop.id], jisanShopUpdates2627[shop.id], vivaldiShopUpdates2627[shop.id], high1ShopUpdates2627[shop.id], yongpyongShopUpdates2627[shop.id], wellihilliShopUpdates2627[shop.id], phoenixShopUpdates2627[shop.id], elysianShopUpdates2627[shop.id], mujuShopUpdates2627[shop.id], o2ShopUpdates2627[shop.id], edenvalleyShopUpdates2627[shop.id], alpensiaShopUpdates2627[shop.id], oakvalleyShopUpdates2627[shop.id]);
  const location: RentalLocationRecord | undefined = rentalLocationRecords[shop.id as keyof typeof rentalLocationRecords];
  if (location) {
    shop.latitude = location.latitude;
    shop.longitude = location.longitude;
    shop.kakaoPlaceId = location.kakaoPlaceId;
    shop.naverPlaceId = location.naverPlaceId;
    shop.locationSource = location.locationSource;
    shop.locationCheckedAt = location.locationCheckedAt;
    shop.address = location.address;
    shop.mapLinks = {
      ...shop.mapLinks,
      ...(location.kakaoMapUrl ? { kakao: location.kakaoMapUrl } : {}),
      ...(location.naverMapUrl ? { naver: location.naverMapUrl } : {}),
    };
  }
  if (!shop.dataStatus) {
    shop.dataStatus = verifiedLegacyRentalShopIds.has(shop.id) ? "verified_25_26" : "listed_25_26";
    shop.serviceNote ??= verifiedLegacyRentalShopIds.has(shop.id)
      ? "25/26 업체 또는 예약 페이지에서 공개 가격을 확인한 렌탈샵."
      : "업체·예약 경로는 확인했으나 25/26 최종 가격은 추가 확인 필요.";
  }
}

export { departureLocations } from "@/data/departure-locations";

export function getResort(id: string) {
  return resorts.find((resort) => resort.id === id);
}

export function getRentalShopsForResort(resortId: string) {
  return rentalShops.filter((shop) => shop.resortId === resortId);
}
