import { buildShopRentalRules, flat, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule } from "@/lib/types";

// 곤지암 외부 렌탈샵 26/27 요금(2026-12-14 재확인, 스키벅스·청춘스키는 2026-11-30 확인 유지). 조사 기록: docs/product/konjiam-26-27-rental-survey.md
// 대표 가격은 상시 예약가다. 상시 예약가가 정상가보다 낮은 업체는 [예약가, 정상가]로 적는다.
// 개장 전까지만 파는 얼리버드·한정 특가는 대표 가격에 넣지 않고 메모로만 남긴다.

const checkedAt = "2026-12-14";
const recheckedAt = "2026-11-30";

const shopRates: ShopRates[] = [
  {
    shopId: "konjiam-brothers",
    sourceName: "곤지암 브라더스 26/27 요금안내",
    sourceUrl: "https://www.brothers-gonjiam.com/bbs/content.php?co_id=rates",
    verificationNote: "업체 26/27 요금표의 홈페이지·전화 예약가와 정상가 기준.",
    hours: { short: "5시간(리프트 4시간)", long: "7시간(리프트 6시간)" },
    equipment: { short: [15000, 50000], long: [20000, 70000] },
    clothing: { short: [20000, 40000], long: [25000, 60000] },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      condition: "부가세 포함",
      memo: "업체 요금표는 부가세 별도라 10%를 더한 금액이다. 렌탈·강습을 이용하는 일행만 살 수 있다. 월~목 심야권(부가세 포함) 48,400원·57,200원·61,600원. 얼리버드(부가세 포함) 주중 52,800원·61,600원·66,000원, 주말 63,800원·73,700원·80,300원.",
      prices: [
        { timeSlot: "2h", weekday: [56100, 69000], weekend: [68200, 83000] },
        { timeSlot: "4h", weekday: [66000, 81000], weekend: [79200, 96000] },
        { timeSlot: "6h", weekday: [71500, 87000], weekend: [85800, 105000] }
      ]
    },
    memo: "홈페이지·전화 예약가. 개장 전날까지 예약하는 장비+의류 얼리버드는 30,000원(5시간)·40,000원(7시간)."
  },
  {
    shopId: "konjiam-skibucks",
    sourceName: "스키벅스 2026/27 렌탈 요금",
    sourceUrl: "https://www.konjiamski.co.kr/15",
    verificationNote: "업체 2026/27 요금표의 '4시간~' 기본 장비·고급 의류 기준. 6시간 단품 요금은 표에 없다. 2026-12-14 재확인 시도했으나 사이트 DNS 오류로 접속이 안 돼 2026-11-30 확인 값을 유지한다.",
    equipment: { short: 20000 },
    clothing: { short: 20000 },
    bundle: { label: "올렌탈 종일권(장비+의류+보호구)", memo: "리프트권은 따로 산다. 보호구는 헬멧·고글·보호대 중 2개.", weekday: 45000, weekend: 55000 },
    helmet: { short: 8000 },
    goggles: { short: 8000 },
    protective: { short: 8000 },
    lift: {
      sourceUrl: "https://www.konjiamski.co.kr/27",
      memo: "업체 할인 대행가. 현금·계좌이체만 가능. 월~목 심야권 45,000원(2시간)·53,000원(4시간)·57,000원(6시간). 리프트 포함 올인원은 99,000~129,000원.",
      prices: [
        { timeSlot: "2h", weekday: 52000, weekend: 63000 },
        { timeSlot: "4h", weekday: 61000, weekend: 72000 },
        { timeSlot: "6h", weekday: 66000, weekend: 79000 }
      ]
    },
    checkedAt: recheckedAt,
    memo: "4시간부터의 요금. 프리미엄 장비 30,000~50,000원, 프리미엄 의류 30,000원."
  },
  {
    shopId: "konjiam-ganjiboarder",
    sourceName: "간지보더 2026–2027 요금표",
    sourceUrl: "https://ganjiboarder.com/",
    verificationNote: "업체 2026–2027 요금표의 고급 장비·고급 의류 기준.",
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 30000 },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      memo: "당일 예매대행가. 월~목 심야권 47,000원·53,000원·57,000원. 리프트+장비 패키지는 현금·계좌이체만 가능.",
      prices: [
        { timeSlot: "2h", weekday: 54000, weekend: 65000 },
        { timeSlot: "4h", weekday: 61000, weekend: 72000 },
        { timeSlot: "6h", weekday: 65000, weekend: 79000 }
      ]
    },
    memo: "프리미엄 장비·의류는 30,000원(2·4시간)·40,000원(6시간)."
  },
  {
    shopId: "konjiam-goodgear",
    sourceName: "장비좋은집 2026/27 렌탈 요금",
    sourceUrl: "https://gonjiam.co.kr/equipments/",
    verificationNote: "업체 2026/27 요금표의 고급 스키·보드와 프리미엄 의류(기본 등급) 기준. 26/27 요금 동결이나 6시간은 25,000원으로 인하됐다(2026-12-14 확인).",
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 25000 },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(5000),
    memo: "상급 장비는 별도 요금. 반납 여유 1시간."
  },
  {
    shopId: "konjiam-coconut",
    sourceName: "코코넛스키 렌탈 요금",
    sourceUrl: "https://coconutski.co.kr/rental-price",
    verificationNote: "업체 요금표의 예약가와 정상가 기준. 표에 '2627 신상 포함' 표기가 있다.",
    equipment: { short: [12900, 15000], long: [17900, 19900] },
    clothing: { short: [14900, 20000], long: [19900, 25000] },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat([5000, 10000]),
    memo: "사전 예약 시 예약가. 일반 의류 기준이며 프리미엄 의류는 예약가 19,900원·24,900원."
  },
  {
    shopId: "konjiam-wski",
    sourceName: "W스키 2026/27 요금안내",
    sourceUrl: "https://w-ski.com/19",
    verificationNote: "업체 2026/27 렌탈 요금표의 일반 장비·프리미엄 의류 기준.",
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      memo: "월~목 심야권 45,000원·53,000원·57,000원.",
      prices: [
        { timeSlot: "2h", weekday: [52000, 69000], weekend: [62000, 83000] },
        { timeSlot: "4h", weekday: [61000, 81000], weekend: [72000, 96000] },
        { timeSlot: "6h", weekday: [65000, 87000], weekend: [79000, 105000] }
      ]
    },
    memo: "반납 여유 2시간. 예약 한정 장비+의류 특가 25,000원·35,000원은 수량이 정해져 있다."
  },
  {
    shopId: "konjiam-vski",
    sourceName: "V스키 요금 안내",
    sourceUrl: "https://xn--699ap5ss7g3teyrgw7l.kr/price-gallery",
    checkedAt: "2026-12-16",
    verificationNote: "업체 요금 안내 이미지의 렌탈 요금표 기준(2026-12-14 재확인). 같은 페이지의 본문 표는 주말 구분이 없고 일부 값이 달라 이미지 표를 따랐다. 보호구는 헬멧/보호대 묶음 표기(4시간 5,000원·6시간 10,000원)라 보호대를 4시간 5,000원·6시간 10,000원으로 둔다. 주말 장비 요금과 '금요일은 주말' 안내는 2026-12-14 본문 표에서 보이지 않아 2026-11-30 이미지 표 값을 유지한다. 2026-12-16 라이브 재확인: 헬멧 6시간 10,000원(4시간 5,000원 유지)으로 수정. 장비·의류·고글·보호대·리프트·얼리버드는 코드 값과 일치. 주말 장비 요금과 '금요일은 주말' 안내는 본문 표에 없어 여전히 확인 불가.",
    equipment: { short: 10000, long: 15000 },
    weekendEquipment: { short: 15000, long: 20000 },
    fridayAsWeekend: true,
    clothing: { short: 15000, long: 20000 },
    helmet: { short: 5000, long: 10000 },
    goggles: flat(10000),
    protective: { short: 5000, long: 10000 },
    lift: {
      reference: true,
      memo: "요금표에 시즌 표기가 없고 2시간 정상가가 25/26 값이라 참고가로 둔다. 월~목 심야권 47,000원·53,000원·57,000원.",
      prices: [
        { timeSlot: "2h", weekday: [54000, 72000], weekend: [65000, 87000] },
        { timeSlot: "4h", weekday: [61000, 81000], weekend: [72000, 96000] },
        { timeSlot: "6h", weekday: [65000, 87000], weekend: [79000, 105000] }
      ]
    },
    memo: "월~목 요금은 예약 필수, 금~일·공휴일은 주말 요금. 반납 여유 1시간. 개장 전 예약하는 장비+프리미엄 의류 얼리버드는 20,000원(4시간)·30,000원(6시간)."
  },
  {
    shopId: "konjiam-youthski",
    sourceName: "청춘스키 요금안내",
    sourceUrl: "https://www.xn--699am62b71bmvgcmk.com/sub/sub_money.html",
    verificationNote: "운영자가 직접 확인한 장비·2526시즌 프리미엄 의류 요금(2026-11-30). 2026-12-14 라이브 페이지(이미지 표)의 26시즌 가격과 달라 코드 값을 유지한다.",
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    accessoryMax: 10000,
    checkedAt: recheckedAt,
    memo: "2627시즌 프리미엄 의류는 20,000원. 보호장구는 품목마다 5,000~10,000원. 개장 전 장비+의류 얼리버드는 25,000원·35,000원."
  },
  {
    shopId: "konjiam-kk-104019337",
    sourceName: "월드스키 스키·보드 렌탈요금",
    sourceUrl: "https://www.world-ski.co.kr/gb5/bbs/content.php?co_id=price1",
    verificationNote: "업체 현재 렌탈 요금표 기준. 렌탈 표에 시즌명은 없고 같은 사이트의 리프트 안내가 26~27시즌이다.",
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 25000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000)
  },
  {
    shopId: "konjiam-kk-1780581840",
    sourceName: "타고놀자 렌탈 요금",
    sourceUrl: "https://tagonolja.com/rental-price/",
    verificationNote: "업체 현재 렌탈 요금표 기준(2026-12-14 재확인). 표에 시즌명은 없다.",
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: {
      sourceUrl: "https://tagonolja.com/product/",
      memo: "월~목 심야권 42,000원(4시간)·56,000원(6시간). 리프트+장비 패키지는 리프트권과 장비를 더한 값에 가깝다. 2026-12-14 확인 시 리프트권 가격은 '상담 문의'로만 표시돼 금액이 보이지 않아 2026-11-30 확인 값을 유지한다.",
      prices: [
        { timeSlot: "4h", weekday: 60000, weekend: 72000 },
        { timeSlot: "6h", weekday: 65000, weekend: 78000 }
      ]
    },
    memo: "프리미엄 의류는 15,000원·20,000원(고급 의류와 동일). 하이엔드 의류 30,000원·40,000원. 바이저 헬멧 15,000원."
  },
  {
    shopId: "konjiam-kk-21962511",
    sourceName: "보스 렌탈 요금",
    sourceUrl: "http://bossrentalshop.com",
    verificationNote: "운영자가 직접 확인한 렌탈 요금(2026-11-30).",
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    lift: {
      memo: "26/27 리프트 요금표(2026-12-08 게시) 기준. 25% 할인가는 예약가, 정상가는 리스트가다. 월~목 심야(20:00~01:00)는 45,000원(2시간)·52,000원(4시간)·56,000원(6시간). 리프트+장비 패키지 주중 66,000원(2시간)·75,000원(4시간)·85,000원(6시간), 리프트+장비+의류 패키지 주중 81,000원(2시간)·90,000원(4시간)·105,000원(6시간)도 있다.",
      prices: [
        { timeSlot: "2h", weekday: [51000, 69000], weekend: [62000, 83000] },
        { timeSlot: "4h", weekday: [60000, 81000], weekend: [72000, 96000] },
        { timeSlot: "6h", weekday: [65000, 87000], weekend: [78000, 105000] }
      ]
    },
    memo: "26년 프리미엄 의류 기준, 27년 의류는 20,000원·25,000원. 27년 신상 스텝온 25,000원·30,000원."
  }
];

export const konjiamShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "konjiam",
  checkedAt,
  slots: { short: ["2h", "4h"], long: ["6h"] },
  shops: shopRates
});

const verified = verifiedShop(checkedAt);

// 렌탈샵 목록(수동·카카오 생성 파일)에 덮어쓰는 26/27 확인 정보. 생성 파일을 직접 고치지 않기 위해 여기에 둔다.
export const konjiamShopUpdates2627: Record<string, ShopUpdate> = {
  "konjiam-official-rental": verified("공식 26/27 렌탈 요금 확인(2026-12-14 재확인). 장비 풀세트 6시간 주중 36,000원·주말 39,000원, 의류 풀세트 4시간 이하 28,000원·초과 36,000원, 헬멧 9,000원·12,000원.", {
    sourceUrl: "https://m.konjiamresort.co.kr/ski/skiInfo.dev", liftTicketSalesAvailable: true, recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "konjiam-brothers": verified("26/27 홈페이지 예약가와 정상가 확인. 리프트권은 부가세 포함 금액이며 렌탈·강습 이용자만 살 수 있습니다.", {
    liftTicketSalesAvailable: true, url: "https://www.brothers-gonjiam.com/", sourceUrl: "https://www.brothers-gonjiam.com/", recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "konjiam-skibucks": verified("26/27 장비·의류·보호구와 리프트권 할인가 확인. 6시간은 올렌탈 종일권 요금입니다.", {
    lastCheckedAt: recheckedAt, recommendationTags: ["26/27확인", "특수장비", "리프트할인"]
  }),
  "konjiam-ganjiboarder": verified("26/27 장비·의류·보호구와 리프트권 할인가 확인. 스키장까지 픽업 안내.", {
    phone: "010-3349-7375 / 031-769-9375", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "리프트할인", "픽업"]
  }),
  "konjiam-goodgear": verified("26/27 장비·의류·보호장구 요금 확인.", {
    phone: "031-762-7375", sourceUrl: "https://gonjiam.co.kr/equipments/", recommendationTags: ["26/27확인", "외부샵"]
  }),
  "konjiam-coconut": verified("예약가와 정상가 확인(2627 신상 포함 표기).", {
    sourceUrl: "https://coconutski.co.kr/rental-price", recommendationTags: ["26/27확인", "자체예약", "보호구"]
  }),
  "konjiam-wski": verified("26/27 장비·의류·보호구와 리프트권 할인가 확인. 곤지암역·리조트 무료 픽업 안내.", {
    phone: "031-763-2990 / 010-3745-7743", pickupAvailable: true, sourceUrl: "https://w-ski.com/19", liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "픽업", "리프트할인"]
  }),
  "konjiam-vski": verified("26/27 장비·의류·보호구 요금 확인. 리프트권은 25/26 참고가. 픽업은 장비 3개 이상 또는 대중교통 2인 이상 렌탈 조건.", {
    url: "https://xn--699ap5ss7g3teyrgw7l.kr/", sourceUrl: "https://xn--699ap5ss7g3teyrgw7l.kr/price-gallery", phone: "031-769-9997", pickupAvailable: true, recommendationTags: ["26/27확인", "조건부픽업", "리프트할인"], lastCheckedAt: "2026-12-16"
  }),
  "konjiam-youthski": verified("2026-11-30 운영자 확인 값 유지 중. 2026-12-14 라이브 이미지 표의 26시즌 가격과 달라 코드 값을 바꾸지 않았고, HotHyun 확인 대기 상태라 26/27 확정가로 보지 않는다.", {
    dataStatus: "verified_25_26", lastCheckedAt: recheckedAt, recommendationTags: ["25/26확인", "리조트인근", "특수장비", "확인대기"]
  }),
  "konjiam-kk-104019337": verified("업체 사이트의 현재 장비·의류·보호장구 요금 확인.", {
    url: "https://www.world-ski.co.kr/", sourceUrl: "https://www.world-ski.co.kr/", phone: "031-769-1237 / 010-9437-6487", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트권"]
  }),
  "konjiam-kk-1780581840": verified("장비·의류·보호구 요금 확인. 리프트권은 2026-12-14 확인 시 '상담 문의'로만 표시돼 2026-11-30 확인 값을 유지한다. 리조트 무료 픽업 안내.", {
    name: "타고놀자", url: "https://www.tagonolja.com/", sourceUrl: "https://tagonolja.com/rental-price/", clothingRentalAvailable: true, pickupAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "픽업", "리프트할인"]
  }),
  "konjiam-kk-21962511": verified("26/27 장비·의류·리프트권 요금 확인. 리프트권은 26/27 확정가(2026-12-08 게시 요금표).", {
    name: "보스", url: "http://bossrentalshop.com", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  })
};
