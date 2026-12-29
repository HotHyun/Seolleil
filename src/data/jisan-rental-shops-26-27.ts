import { buildShopRentalRules, flat, verifiedShop, type Price, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, RentalShop, TimeSlot } from "@/lib/types";

// 지산 외부 렌탈샵 26/27 요금(2026-12-14 재확인, 이지레포츠·눈사람은 2026-12-18 HotHyun 제공 스크린샷으로 재확인, 룰렛은 2026-12-20 업체 제보 메일·요금 페이지로 추가, 브라더스는 2026-12-29 업체 제보 메일·요금 페이지로 추가, 25/26 참고가 업체는 2026-11-30 확인 유지). 조사 기록: docs/product/jisan-26-27-rental-survey.md
// referenceOnly 업체는 지난 시즌(25/26) 요금이라 26/27 방문일에 참고가로 보여 준다.

const checkedAt = "2026-12-14";
const recheckedAt = "2026-11-30";

type LiftPrices = Array<[TimeSlot, Price, Price]>;
const liftPrices = (rows: LiftPrices) => rows.map(([timeSlot, weekday, weekend]) => ({ timeSlot, weekday, weekend }));

const operatorNote = "운영자 직접 확인(2026-11-30).";

// 스키뱅크와 이스키는 같은 양식의 요금표를 쓴다(25/26). 보호대 요금만 다르다.
const sharedRates = (protective: number): Pick<ShopRates, "referenceOnly" | "equipment" | "clothing" | "helmet" | "goggles" | "protective" | "lift" | "memo"> => ({
  referenceOnly: true,
  equipment: { short: 20000, long: 25000 },
  clothing: { short: 30000, long: 35000 },
  helmet: flat(10000),
  goggles: flat(10000),
  protective: flat(protective),
  lift: [
    {
      memo: "온라인 예매 25% 할인가. 장비+의류를 함께 빌리면 35% 할인.",
      prices: liftPrices([
        ["2h", [48700, 65000], [61500, 82000]],
        ["3h", [51700, 69000], [65200, 87000]],
        ["4h", [56200, 75000], [69000, 92000]],
        ["6h", [59200, 79000], [72700, 97000]]
      ])
    },
    {
      condition: "장비+의류 렌탈 시", requiresFullRental: true,
      memo: "장비와 의류를 함께 빌릴 때의 매장 패키지 35% 할인가.",
      prices: liftPrices([
        ["2h", [42300, 65000], [53300, 82000]],
        ["3h", [44900, 69000], [56600, 87000]],
        ["4h", [48800, 75000], [59800, 92000]],
        ["6h", [51400, 79000], [63100, 97000]]
      ])
    }
  ],
  memo: "의류는 프리미엄 등급만 있다. 프리미엄 장비·인라인·숏스키 30,000원(6시간 35,000원), 점프수트 35,000원(40,000원), 바이저 헬멧 15,000원(20,000원)."
});

const shopRates: ShopRates[] = [
  {
    shopId: "jisan-boss",
    sourceName: "지산 보스렌탈샵 26/27 렌탈요금",
    sourceUrl: "https://bossrental.shop/%EB%A0%8C%ED%83%88%EC%9A%94%EA%B8%88",
    verificationNote: "업체 요금 페이지의 주중·주말 예약가(고급장비·베이직 의류) 기준. 이용 시간 구분이 없다.",
    anyTime: true,
    equipment: { short: 10000 },
    weekendEquipment: { short: 15000 },
    clothing: { short: 10000 },
    weekendClothing: { short: 15000 },
    helmet: flat(7000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: [
      {
        sourceUrl: "https://bossrental.shop/%EB%A6%AC%ED%94%84%ED%8A%B8%ED%95%A0%EC%9D%B8",
        period: { key: "low", label: "비수기", validFrom: "2026-12-01", validTo: "2026-12-10" },
        memo: "렌탈 또는 강습과 함께 예약할 때만 살 수 있다. 비수기 적용일은 슬로프 개장 일정에 따라 바뀔 수 있다.",
        prices: [
          { timeSlot: "2h", weekday: [33500, 67000], weekend: [42000, 84000] },
          { timeSlot: "3h", weekday: [35500, 71000], weekend: [44500, 89000] },
          { timeSlot: "4h", weekday: [38500, 77000], weekend: [47000, 94000] },
          { timeSlot: "6h", weekday: [40500, 81000], weekend: [49500, 99000] }
        ]
      },
      {
        sourceUrl: "https://bossrental.shop/%EB%A6%AC%ED%94%84%ED%8A%B8%ED%95%A0%EC%9D%B8",
        period: { key: "high", label: "성수기", validFrom: "2026-12-11", validTo: "2027-02-28" },
        memo: "렌탈 또는 강습과 함께 예약할 때만 살 수 있다. 성수기 적용일은 슬로프 개장 일정에 따라 바뀔 수 있다.",
        prices: [
          { timeSlot: "2h", weekday: [50000, 67000], weekend: [63000, 84000] },
          { timeSlot: "3h", weekday: [53000, 71000], weekend: [66500, 89000] },
          { timeSlot: "4h", weekday: [57500, 77000], weekend: [70500, 94000] },
          { timeSlot: "6h", weekday: [60500, 81000], weekend: [74000, 99000] }
        ]
      }
    ],
    memo: "온라인 예약가. 신상 의류 25,000원(주중)·30,000원(주말), 상급 스키 25,000원·30,000원, 바이저 헬멧 10,000원."
  },
  {
    shopId: "jisan-rshop",
    sourceName: "샵알 지산점 요금안내",
    sourceUrl: "https://www.r-jisan.com/price-info",
    verificationNote: "업체 요금표 이미지의 홈페이지·유선 예약 할인가와 정상가 기준. 같은 페이지의 리프트 정상가가 26/27 값이다.",
    equipment: { short: [10000, 50000], long: [15000, 70000] },
    clothing: { short: [20000, 30000], long: [30000, 45000] },
    helmet: { short: [5000, 10000], long: [10000, 20000] },
    goggles: { short: [5000, 10000], long: [10000, 20000] },
    protective: { short: [5000, 10000], long: [10000, 20000] },
    lift: {
      memo: "렌탈 고객 25% 할인가. 강습 고객·주중 야간은 40% 할인.",
      prices: [
        { timeSlot: "2h", weekday: [50000, 67000], weekend: [63000, 84000] },
        { timeSlot: "3h", weekday: [53000, 71000], weekend: [66500, 89000] },
        { timeSlot: "4h", weekday: [57500, 77000], weekend: [70500, 94000] },
        { timeSlot: "6h", weekday: [60500, 81000], weekend: [74000, 99000] }
      ]
    },
    memo: "홈페이지·유선 예약가. 상의·하의 단품은 각 10,000원·15,000원, 스텝온·인라인·해머보드는 20,000원·30,000원."
  },
  {
    shopId: "jisan-kk-15988543",
    sourceName: "이지레포츠 렌탈요금",
    sourceUrl: "https://easyleports.creatorlink.net/%EB%A0%8C%ED%83%88-%EC%9A%94%EA%B8%88",
    verificationNote: "업체 렌탈 요금 페이지의 일반 장비·일반 의류 할인가. 2026-12-18 스크린샷 3장으로 재확인: 일반 장비 6시간 정상가는 사진에 15,000원으로 취소선이 그어져 있어 코드의 20,000원을 삭제했다(2026-11-30 운영자 확인의 '정상가 +5,000원'과 충돌 — 최신 사진 우선). 신상 장비·패키지 가격은 메모에만 둔다.",
    checkedAt: "2026-12-18",
    equipment: { short: [10000, 15000], long: 15000 },
    clothing: { short: [10000, 15000], long: [15000, 20000] },
    helmet: flat([5000, 10000]),
    protective: flat([5000, 10000]),
    lift: {
      sourceUrl: "https://easyleports.creatorlink.net/%EB%A6%AC%ED%94%84%ED%8A%B8",
      memo: "26/27 리프트권 할인가(2026-12-14 확인, 2026-12-18 스크린샷으로 재확인). 정상가는 이 페이지에 표시되지 않아 공식 공지 연결 롯데온 상품·보스·샵알의 26/27 정가(2시간 67,000/84,000원 등)로 추론했다. 판매기간 2026-11-05~한정 수량 소진 시, 유효기간 개장 이벤트 종료 후~2027-02-28.",
      prices: liftPrices([
        ["2h", [39000, 67000], [48890, 84000]],
        ["3h", [41330, 71000], [51800, 89000]],
        ["4h", [44820, 77000], [54710, 94000]],
        ["6h", [47150, 81000], [57620, 99000]]
      ])
    },
    memo: "프리미엄 의류 15,000원(6시간 20,000원), 바이저 헬멧 10,000원. 신상 장비 15,000원(6시간 20,000원, 정상가 25,000/35,000원). 장비+프리미엄 의류+바이저헬멧 패키지: 일반 30,000원(6시간 40,000원), 신상 35,000원(6시간 45,000원), 해머보드 40,000원(6시간 45,000원). 해머보드 장비 20,000원(6시간 25,000원)은 코드 상한을 초과해 메모에만 기록한다."
  },
  {
    shopId: "jisan-youthski",
    sourceName: "청춘스키 지산 렌탈요금",
    sourceUrl: "https://youthski.co.kr/pages/information02",
    verificationNote: `업체 렌탈 요금 페이지의 기본 장비·프리미엄 의류 할인가. ${operatorNote}`,
    equipment: { short: [15000, 20000], long: [20000, 30000] },
    clothing: { short: [20000, 25000], long: [25000, 35000] },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: {
      sourceUrl: "https://youthski.co.kr/pages/information01", reference: true,
      memo: "25/26 요금표의 온라인 25% 할인가(구매대행). 주중 야간은 30~40% 할인.",
      prices: liftPrices([
        ["2h", [48700, 65000], [61500, 82000]],
        ["3h", [51700, 69000], [65200, 87000]],
        ["4h", [56200, 75000], [69000, 92000]],
        ["6h", [59200, 79000], [72700, 97000]]
      ])
    },
    memo: "숏스키 25,000원(6시간 35,000원), 바이저 헬멧 15,000원(20,000원). 유선 예약 시 추가 할인."
  },
  {
    shopId: "jisan-snowland",
    sourceName: "스노우랜드 렌탈비용안내",
    sourceUrl: "https://snowland.co.kr/bbs/_b.price.php",
    verificationNote: `업체 요금표의 일반 등급 예약가. 기본 가격(예약시 아님)은 일반 15,000원·고급 20,000원·프리미엄 25,000원. 이용 시간 구분이 없다. ${operatorNote}`,
    anyTime: true,
    equipment: { short: [10000, 15000] },
    clothing: { short: [10000, 15000] },
    helmet: flat(5000),
    protective: flat(5000),
    memo: "예약가(선예약이 없으면 정상가). 고급 장비·의류 각 15,000원(예약시). 리프트권은 묶음상품으로만 판다."
  },
  {
    shopId: "jisan-snowman",
    sourceName: "눈사람 렌탈샵 요금안내",
    sourceUrl: "https://www.instagram.com/snowman_jisan_/",
    verificationNote: "운영자가 제공한 업체 요금표. 2026-12-18 스크린샷 2장(리프트 이용시간 및 요금 표, 렌탈·의류 요금안내)으로 일일 요금·리프트권·의류 등급가를 재확인했다. 1타임은 2~4시간, 2타임은 6시간에 적용했다.",
    checkedAt: "2026-12-18",
    hours: { short: "1타임", long: "2타임" },
    equipment: { short: 10000, long: 15000 },
    clothing: flat(10000),
    lift: {
      memo: "대인 가격. 소인은 주중 40,000~52,000원, 주말 50,000~62,000원.",
      prices: liftPrices([
        ["2h", 55000, 65000],
        ["3h", 60000, 72000],
        ["4h", 65000, 77000],
        ["6h", 72000, 82000]
      ])
    },
    memo: "고급 의류 20,000원, 프리미엄 의류 30,000원. 26/27 시즌렌탈(새 데크+바인딩+부츠) 250,000원(작년과 동일, 한정수량), 엣징/왁싱 각 20,000원·엣징+왁싱 30,000원(인스타그램 2026-12-10·11-18 확인). 눈사람 페이지에 안내된 지산리조트 렌탈가격은 스키·보드 대인 30,000원·소인 27,000원(시즌 표기 없음, 26/27 미확인 — 공식 렌탈 섹션이 없어 규칙으로 넣지 않음)."
  },
  {
    shopId: "jisan-roulette",
    sourceName: "룰렛 렌탈샵 26/27 대여 요금",
    sourceUrl: "https://rouletteski.kr/guides/rental",
    verificationNote: "2026-12-20 업체 제보 메일과 업체 요금 페이지(26/27 시즌 품목별 할인 전 금액)로 확인. 제보 메일은 스키 부츠·폴, 보드 부츠·바인딩 포함이라 했으나 업체 페이지는 부츠·폴 포함 여부를 매장에 확인하라고 안내한다. 리프트+장비 패키지는 업체 특별 할인가 표(평일 야간·주말) 기준이다.",
    checkedAt: "2026-12-20",
    equipment: { short: 10000, long: 15000 },
    clothing: { short: 20000, long: 30000 },
    helmet: { short: 10000, long: 15000 },
    protective: flat(5000),
    liftPackage: {
      includesClothing: false,
      memo: "리프트권+새 스키 또는 새 보드 1세트. 의류는 별도. 평일 가격은 평일 야간 기준이며, 희망 날짜의 이용 가능 여부는 매장에 확인해야 한다.",
      prices: liftPrices([
        ["2h", [49000, 77000], [59000, 94000]],
        ["3h", [52000, 81000], [63000, 99000]],
        ["4h", [55000, 87000], [65000, 104000]]
      ])
    },
    memo: "신형 스키·보드와 신상 상하의 세트 기준. 숏스키 15,000원(6시간 20,000원), 신형 해머보드·인라인스키 20,000원(30,000원), 신상 점프슈트 30,000원(40,000원). 헬멧은 고글 일체형이며 보호대는 시간 제한 없이 5,000원. 매장 앞 주차 무료."
  },
  {
    // 리프트 추정가만 따로 둔다. 장비·의류·패키지 확정 규칙과 confidence를 섞지 않기 위해서다.
    shopId: "jisan-roulette",
    sourceName: "룰렛 렌탈샵 리프트권 할인 안내",
    sourceUrl: "https://rouletteski.kr/guides/rental",
    confidence: "estimated",
    verificationNote: "업체 안내상 리프트권은 공식 리프트가의 40%가량 할인이나 날짜에 따라 변동될 수 있어, 2026-12-20 기준으로 26/27 공식 정상가(주중 2·3·4·6시간 67,000·71,000·77,000·81,000원, 주말 84,000·89,000·94,000·99,000원)의 60%를 계산한 추정가다. 업체가 게시한 확정 판매가가 아니므로 확정가로 승격하지 않는다.",
    checkedAt: "2026-12-20",
    lift: {
      memo: "공식 리프트가 40% 할인 계산값(추정). 날짜별 변동이 있을 수 있어 매장 확인이 필요하다. 공식 요금은 샵 listPrice로 저장하지 않았다.",
      prices: liftPrices([
        ["2h", 40200, 50400],
        ["3h", 42600, 53400],
        ["4h", 46200, 56400],
        ["6h", 48600, 59400]
      ])
    }
  },
  {
    shopId: "jisan-brothers",
    sourceName: "지산 브라더스 26/27 요금안내",
    sourceUrl: "https://www.brothers-jisan.com/bbs/content.php?co_id=rates",
    verificationNote: "2026-12-29 업체 제보 메일과 업체 요금 페이지('2026/27 예약 할인') 대조. 장비+신상 의류 패키지 30,000원(5시간)은 단품 합과 같아 bundle 규칙을 따로 만들지 않았다. 공휴일 구분(표는 주말=토·일만)과 부가세 포함 여부는 페이지에 표기가 없어 메모에만 남긴다. 픽업 안내는 확인되지 않았다.",
    checkedAt: "2026-12-29",
    hours: { short: "5시간", long: "7시간" },
    equipment: { short: 10000, long: 15000 },
    clothing: { short: 20000, long: 30000 },
    helmet: { short: 5000, long: 10000 },
    goggles: { short: 10000, long: 15000 },
    protective: { short: 5000, long: 10000 },
    lift: {
      memo: "렌탈 고객 40% 할인가. 현금·송금만 가능. 공휴일 적용 구분은 요금표에 없어 매장 확인이 필요하다.",
      prices: liftPrices([
        ["2h", 40000, 50000],
        ["3h", 42500, 53000],
        ["4h", 46000, 56000],
        ["6h", 48500, 59000]
      ])
    },
    memo: "스키·스텝온 보드 장비와 프리미엄 의류 기준. 장비+신상 의류 패키지는 30,000원(5시간)으로 단품 합과 같다."
  },
  {
    shopId: "jisan-yg-leports",
    sourceName: "YG레포츠 25/26 리프트+장비 패키지",
    sourceUrl: "https://ygleports.co.kr/",
    verificationNote: `25/26 리프트+장비 패키지 요금. 단품은 팔지 않는다. ${operatorNote}`,
    referenceOnly: true,
    checkedAt: recheckedAt,
    liftPackage: {
      includesClothing: false,
      memo: "주중 야간 2·3·4·6시간 46,000·48,000·52,000·59,200원. 의류 포함 여부와 가격은 업체 확인.",
      prices: liftPrices([
        ["2h", 55000, 68000],
        ["3h", 58000, 72000],
        ["4h", 63000, 76000],
        ["6h", 71000, 84000]
      ])
    }
  },
  {
    shopId: "jisan-kk-21692268",
    sourceName: "투맨레포츠 렌탈요금·25/26 특가패키지",
    sourceUrl: "https://www.tmleports.com/bbs/content.php?co_id=fee_rental",
    verificationNote: "업체 렌탈 요금 페이지(시즌 표기 없음)와 25/26 특가패키지 공지. 지난 시즌 요금으로 기재한다.",
    referenceOnly: true,
    checkedAt: recheckedAt,
    equipment: { short: 10000, long: 15000 },
    clothing: flat(10000),
    liftPackage: {
      includesClothing: true,
      memo: "25/26 특가패키지. 정상가는 업체가 함께 적은 리조트 가격. 주중 야간(18:30 이후)은 54,000~62,400원.",
      prices: liftPrices([
        ["2h", [60500, 91000], [72400, 108000]],
        ["3h", [63300, 97000], [75900, 115000]],
        ["4h", [67500, 106000], [79400, 123000]],
        ["6h", [70300, 113000], [82900, 131000]]
      ])
    }
  },
  {
    shopId: "jisan-boardbox",
    sourceName: "보드박스 25/26 패키지",
    sourceUrl: "https://www.boardbox.co.kr/shop/item.php?it_id=1512569150",
    verificationNote: "업체 예약 상품(25/26 베스트 패키지, 미친 패키지)의 판매가. 지난 시즌 요금으로 기재한다.",
    referenceOnly: true,
    checkedAt: recheckedAt,
    bundle: { label: "장비·의류·보호대·장갑 패키지", memo: "4시간 기준 모든 렌탈 패키지.", tiers: ["short"], weekday: [40000, 80000], weekend: [40000, 80000] },
    liftPackage: {
      includesClothing: true,
      memo: "고급 의류·보호대 포함 예약가. 전화 예약 필수. 주중 야간 4·6시간 65,000·67,400원.",
      prices: liftPrices([
        ["4h", 76250, 89000],
        ["6h", 79250, 92750]
      ])
    }
  },
  { shopId: "jisan-kk-10542380", sourceName: "스키뱅크 25/26 요금표", sourceUrl: "https://place.map.kakao.com/10542380", verificationNote: `25/26 요금표. ${operatorNote}`, checkedAt: recheckedAt, ...sharedRates(10000) },
  { shopId: "jisan-kk-26787561", sourceName: "이스키 25/26 요금표", sourceUrl: "https://place.map.kakao.com/26787561", verificationNote: `25/26 요금표. ${operatorNote}`, checkedAt: recheckedAt, ...sharedRates(5000) },
  {
    shopId: "jisan-kk-391261606",
    sourceName: "산타마을 2월 예약 특가",
    sourceUrl: "https://place.map.kakao.com/391261606",
    verificationNote: `업체의 2월 예약 특가 이미지. 시즌 표기가 없고 정상가가 25/26 값이라 25/26 참고가로 둔다. ${operatorNote}`,
    referenceOnly: true,
    checkedAt: recheckedAt,
    liftPackage: {
      includesClothing: false,
      period: { label: "2월 특가", validFrom: "2026-02-01", validTo: "2026-02-28" },
      memo: "선착순 예약 특가. 주말 가격은 상담이 필요하다.",
      prices: [
        { timeSlot: "2h", weekday: [54000, 91000] },
        { timeSlot: "3h", weekday: [56500, 97000] },
        { timeSlot: "4h", weekday: [60000, 106000] },
        { timeSlot: "6h", weekday: [67500, 113000] }
      ]
    }
  }
];

export const jisanShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "jisan",
  checkedAt,
  slots: { short: ["2h", "3h", "4h"], long: ["6h"] },
  shops: shopRates
});

const verified = verifiedShop(checkedAt);

const referenced = (serviceNote: string, update: ShopUpdate = {}): ShopUpdate => ({
  dataStatus: "verified_25_26",
  serviceNote,
  lastCheckedAt: checkedAt,
  ...update
});

export const jisanShopUpdates2627: Record<string, ShopUpdate> = {
  "jisan-kk-15988543": verified("26/27 장비·의류·보호구 가격과 리프트권 할인가 확인. 리프트 정상가는 페이지에 없어 롯데온·보스·샵알의 26/27 정가로 추론했다. 2026-12-18 스크린샷 3장으로 재확인(일반 장비 6시간 정상가 15,000원으로 정정, 신상 장비·패키지 메모 추가).", { url: "https://easyleports.creatorlink.net/", clothingRentalAvailable: true, liftTicketSalesAvailable: true, lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "의류", "리프트할인"] }),
  "jisan-youthski": verified("26/27 장비·의류·보호구 가격 확인. 리프트권 할인가는 25/26 참고가입니다.", { sourceUrl: "https://youthski.co.kr/pages/information02", address: "경기도 이천시 마장면 지산로 142", phone: "010-8189-1034", recommendationTags: ["26/27확인", "의류", "리프트할인"] }),
  "jisan-snowland": verified("26/27 장비·의류·보호구 예약가 확인. 리프트권은 묶음상품으로만 팝니다.", { sourceUrl: "https://snowland.co.kr/bbs/_b.price.php", recommendationTags: ["26/27확인", "예약할인"] }),
  "jisan-snowman": verified("일일 요금·리프트권·의류 등급가를 2026-12-18 스크린샷 2장으로 재확인. 26/27 시즌렌탈 250,000원과 엣징/왁싱 가격은 인스타그램에서 확인.", { liftTicketSalesAvailable: true, lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "무료픽업", "리프트할인"] }),
  "jisan-yg-leports": referenced("리프트+장비 묶음상품만 판매합니다. 25/26 가격입니다.", { lastCheckedAt: recheckedAt, recommendationTags: ["25/26확인", "리프트패키지", "자체사이트"] }),
  "jisan-kk-21692268": referenced("지난 시즌 장비·의류 가격과 25/26 리프트+장비+의류 패키지 확인.", { url: "https://www.tmleports.com/", clothingRentalAvailable: true, liftTicketSalesAvailable: true, lastCheckedAt: recheckedAt, recommendationTags: ["25/26확인", "리프트패키지"] }),
  "jisan-boardbox": referenced("25/26 장비·의류 패키지와 리프트 포함 패키지 확인.", { lastCheckedAt: recheckedAt }),
  "jisan-kk-10542380": referenced("25/26 장비·의류·보호구와 리프트권 할인가 확인.", { clothingRentalAvailable: true, liftTicketSalesAvailable: true, lastCheckedAt: recheckedAt, recommendationTags: ["25/26확인", "의류", "리프트할인"] }),
  "jisan-kk-26787561": referenced("25/26 장비·의류·보호구와 리프트권 할인가 확인.", { clothingRentalAvailable: true, liftTicketSalesAvailable: true, lastCheckedAt: recheckedAt, recommendationTags: ["25/26확인", "의류", "리프트할인"] }),
  "jisan-kk-391261606": referenced("25/26 2월 주중 리프트+장비 예약 특가만 확인.", { liftTicketSalesAvailable: true, lastCheckedAt: recheckedAt, recommendationTags: ["25/26확인", "리프트패키지"] }),
  "jisan-boss": verified("26/27 장비·의류·보호장구 예약가와 리프트권 할인가 확인. 리프트권은 렌탈·강습 예약자만 살 수 있습니다.", {
    url: "https://bossrental.shop/", sourceUrl: "https://bossrental.shop/%EB%A0%8C%ED%83%88%EC%9A%94%EA%B8%88", liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "jisan-rshop": verified("26/27 장비·의류·보호장구 예약가와 리프트권 할인가 확인. 픽업 안내.", {
    sourceUrl: "https://www.r-jisan.com/price-info", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "픽업", "리프트할인"]
  })
};

// 업체 제보로 새로 추가한 업체들. 룰렛은 YG레포츠와 같은 건물(지산로 210) C동이고 지도 장소 ID가 확인되지 않아 좌표는 넣지 않는다.
// 브라더스는 카카오 장소 수집 기록(ID 62157016, 지산로 226)의 좌표를 쓴다.
export const jisanAddedRentalShops: RentalShop[] = [
  {
    id: "jisan-roulette",
    resortId: "jisan",
    name: "룰렛 렌탈샵",
    url: "https://rouletteski.kr/guides/rental",
    mapLinks: { naver: "https://m.site.naver.com/2mV5N" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "경기도 이천시 마장면 지산로 210 C동",
    phone: "0507-1362-6509",
    dataStatus: "verified_26_27",
    serviceNote: "26/27 장비·의류·고글 일체형 헬멧·보호대 가격과 리프트+장비 패키지 확인. 리프트권 단품은 공식가 40% 할인 추정가입니다. 매장 앞 주차 무료.",
    recommendationTags: ["26/27확인", "리프트패키지", "무료주차"],
    sourceUrl: "https://rouletteski.kr/guides/rental",
    lastCheckedAt: "2026-12-20"
  },
  {
    id: "jisan-brothers",
    resortId: "jisan",
    name: "지산 브라더스",
    url: "https://www.brothers-jisan.com/",
    mapLinks: { kakao: "https://place.map.kakao.com/62157016" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "경기도 이천시 마장면 지산로 226",
    phone: "010-8982-3982",
    latitude: 37.215753386554,
    longitude: 127.351875934626,
    kakaoPlaceId: "62157016",
    locationSource: "place_search",
    locationCheckedAt: "2026-12-29",
    dataStatus: "verified_26_27",
    serviceNote: "26/27 장비·프리미엄 의류·보호장구 가격과 렌탈 고객 리프트권 40% 할인가 확인(2026-12-29 업체 제보·요금 페이지 대조). 리프트권은 현금·송금만 가능합니다.",
    recommendationTags: ["26/27확인", "의류", "리프트할인"],
    sourceUrl: "https://www.brothers-jisan.com/bbs/content.php?co_id=rates",
    lastCheckedAt: "2026-12-29"
  }
];
