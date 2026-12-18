import { buildShopRentalRules, flat, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule } from "@/lib/types";

// 무주 외부 렌탈샵 26/27 요금(2026-12-14 확인).
const checkedAt = "2026-12-14";
const mujuSlots = { short: ["3h", "4h"], long: ["6h"] } as const;

const shopRates: ShopRates[] = [
  {
    shopId: "muju-snowpark",
    sourceName: "무주 스노우파크 렌탈·리프트 요금",
    sourceUrl: "https://mujusp.com/%EB%A0%8C%ED%83%88%EC%9A%94%EA%B8%88",
    verificationNote: "업체 홈페이지의 2026–2027 WINTER 안내와 26/27 리프트 할인표, 예약 렌탈 요금표 기준(2026-12-14 확인). 렌탈 가격표는 주중·주말 요금만 구분하고 시간별 가격 차이는 표시하지 않아 공식 3·4·6시간권에 같은 가격을 적용했다. 정상가는 예약가와 같은 20,000원대로 내려왔다. 2026-12-18 HotHyun 스크린샷 3장으로 리프트·장비·의류·보호구 금액을 재확인했고 값은 그대로였다.",
    slots: mujuSlots,
    hours: { short: "3·4시간", long: "6시간" },
    equipment: { short: [20000, 20000], long: [20000, 20000] },
    weekendEquipment: { short: [20000, 20000], long: [20000, 20000] },
    clothing: { short: [20000, 20000], long: [20000, 20000] },
    weekendClothing: { short: [25000, 25000], long: [25000, 25000] },
    helmet: flat(10000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      sourceUrl: "https://mujusp.com/%EB%A6%AC%ED%94%84%ED%8A%B8%ED%95%A0%EC%9D%B8",
      condition: "렌탈 또는 강습 예약 시",
      memo: "렌탈·강습 고객용 온라인 할인가이며 리프트 단독 판매 불가. 곤돌라 포함 요금은 시간권 비교와 달라 제외했다.",
      prices: [
        { timeSlot: "3h", weekday: 46000, weekend: 56000, childWeekday: 37000, childWeekend: 45000 },
        { timeSlot: "4h", weekday: 53000, weekend: 64000, childWeekday: 42000, childWeekend: 50000 },
        { timeSlot: "6h", weekday: 61000, weekend: 71000, childWeekday: 48000, childWeekend: 56000 }
      ]
    },
    memo: "장비·의류의 대표가는 온라인 예약가이며 대괄호 안은 업체가 표시한 정상가. 리프트 할인표의 취소선은 리조트 비교가격이므로 listPrice로 저장하지 않았다. 장비는 고급 스키·보드 기준. 스키에이트·숏스키 예약가는 주중 20,000원·주말 25,000원, 해머데크는 주중 25,000원·주말 30,000원, 버튼 스텝온은 30,000원. 신상·프리미엄 의류는 주중 20,000원·주말 25,000원, 보호대는 엉덩이·무릎 세트 기준. 바이저(고글+헬멧 일체형) 15,000원, 바이저+보호대 20,000원, 캐릭터 보호대 10,000원(주중·주말 동일). 곤돌라는 리프트 표에 없어 단독 판매하지 않는 것으로 본다(2026-12-18 확인)."
  },
  {
    shopId: "muju-skilife",
    sourceName: "무주 스키라이프 렌탈 요금",
    sourceUrl: "https://skilife.co.kr/48",
    verificationNote: "2026-11-24 작성된 현행 요금표에서 시즌 표기 없는 장비·특수장비·보호구 금액은 사용자 지침에 따라 26/27로 간주했다. 일반 스키·보드복은 '전시즌' 표기라 25/26 참고가로 분리했고, ELNATH 신상의류는 표에 26/27이 명시되어 있다(2026-12-14 확인).",
    anyTime: true,
    equipment: flat(15000),
    clothing: flat(25000),
    weekendClothing: flat(30000),
    helmet: flat(15000),
    protective: flat(5000),
    memo: "고급 장비 주중·주말 15,000원. 숏스키·인라인은 주중 20,000원/주말 25,000원, 해머데크는 25,000원/30,000원. ELNATH 26/27 신상의류 25,000원/30,000원. 바이저헬멧 15,000원, 보호대 세트 5,000원. 일반 스키·보드복(전시즌) 20,000원/25,000원은 별도 25/26 참고가로 기록. 리프트 판매는 안내하지만 숫자 할인가는 페이지에 없음."
  },
  {
    shopId: "muju-skilife",
    sourceName: "무주 스키라이프 전시즌 렌탈 요금",
    sourceUrl: "https://skilife.co.kr/48",
    verificationNote: "현행 요금표의 일반 스키·보드복 행에 '(전시즌)'이라고 표시되어 있어 25/26 참고가로 구분했다(2026-12-14 확인).",
    anyTime: true,
    clothing: flat(20000),
    weekendClothing: flat(25000),
    referenceOnly: true,
    memo: "업체 표기 '전시즌'의 일반 스키·보드복. 주중 20,000원/주말 25,000원. 이 행은 25/26 참고가이며 26/27 요금이라고 간주하지 않는다."
  },
  {
    shopId: "muju-mentor",
    sourceName: "무주 멘토스키샵 렌탈·리프트 요금",
    sourceUrl: "https://mentorski.com/%EB%A0%8C%ED%83%88%EC%9A%94%EA%B8%88",
    verificationNote: "업체 렌탈 요금 페이지에 '표시된 렌탈요금은 26/27 시즌 기준'이라고 명시. 리프트 페이지의 3·4·6시간 구간에도 26/27 시즌 표기가 있으며 요금표를 2026-12-14 재확인했다. 렌탈 표에는 시간별 차등이 없어 같은 요금을 공식 판매 시간권에 적용했다.",
    anyTime: true,
    equipment: flat([15000, 50000]),
    clothing: flat([15000, 30000]),
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      sourceUrl: "https://mentorski.com/%EB%A6%AC%ED%94%84%ED%8A%B8%ED%95%A0%EC%9D%B8",
      condition: "렌탈 예약 시",
      memo: "렌탈 예약과 함께 이용하는 예약가이며 리프트 단독 판매 불가. 소인 예약가는 3시간 37,000/45,000원, 4시간 42,000/50,000원, 6시간 48,000/56,000원(주중/주말).",
      prices: [
        { timeSlot: "3h", weekday: 46000, weekend: 56000, childWeekday: 37000, childWeekend: 45000 },
        { timeSlot: "4h", weekday: 53000, weekend: 64000, childWeekday: 42000, childWeekend: 50000 },
        { timeSlot: "6h", weekday: 61000, weekend: 71000, childWeekday: 48000, childWeekend: 56000 }
      ]
    },
    memo: "리프트는 렌탈 예약과 함께 이용하는 할인 예약가이며 리프트 단독 판매 불가. 사이트가 병기한 리조트 비교가격은 listPrice로 저장하지 않았다. 일반 고급 장비·일반 의류 기준. 신상 장비 20,000원, 해머데크 25,000원, 프리미엄 의류 20,000원, 신상 의류·점프슈트 25,000원. 바이저 헬멧 15,000원, 부츠 10,000원, 폴 5,000원."
  },
  {
    shopId: "muju-skiworld",
    sourceName: "무주스키월드 렌탈 요금",
    sourceUrl: "https://muju-skiworld.imweb.me/",
    verificationNote: "업체 사이트의 장비·의류 요금표에는 시즌 표기가 없다. 사용자가 정한 기준에 따라 현행 가격표를 26/27로 간주했다(2026-12-14 확인).",
    anyTime: true,
    equipment: flat(15000),
    clothing: flat(10000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    memo: "일반 장비 15,000원, 일반 스키웨어 10,000원, 일반 헬멧·고글 각 5,000원, 보호대 5,000원. 고급 장비·의류 각 20,000원, 브랜드 의류 30,000원, 월드컵 장비 50,000원과 고급 헬멧·고글 각 10,000원은 별도 선택가. 사이트 요금표에 요일·시간별 차등이 없다. 리프트권은 판매 선택이 있으나 공식 시간권과 대응하는 숫자 가격은 확인하지 못했다."
  }
];

export const mujuShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "muju",
  checkedAt,
  slots: { short: ["3h", "4h"], long: ["6h"] },
  shops: shopRates
});

const verified = verifiedShop(checkedAt);

export const mujuShopUpdates2627: Record<string, ShopUpdate> = {
  "muju-official-rental": verified("공식 26/27 장비·의류 렌탈 요금 확인(2026-12-18 재확인). 장비 풀세트 4시간 대인 33,000원·소인 27,000원, 6시간 대인 38,000원·소인 30,000원, 의류 세트 4시간 21,000원·6시간 24,000원, 헬멧 1일 7,000원.", {
    sourceUrl: "https://www.mdysresort.com/ski/charge.asp", liftTicketSalesAvailable: true, recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "muju-snowpark": verified("26/27 장비·의류와 주중·주말 리프트 할인 요금 확인.", {
    url: "https://mujusp.com/",
    sourceUrl: "https://mujusp.com/%EB%A0%8C%ED%83%88%EC%9A%94%EA%B8%88",
    phone: "063-322-2355 / 063-322-0987 / 010-2302-2355",
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "특수장비"]
  }),
  "muju-skilife": verified("현행 가격표의 시즌 미표기 장비·보호구와 26/27 ELNATH 신상의류를 확인. '전시즌' 일반 의류는 25/26 참고가로 구분했으며 리프트 숫자 할인가는 미확인.", {
    sourceUrl: "https://skilife.co.kr/48",
    phone: "063-322-2111 / 063-322-9113 / 010-8820-3140 / 010-4379-0913",
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "장비", "의류"]
  }),
  "muju-mentor": verified("26/27 장비·의류·보호구와 주중·주말 리프트 할인 요금 확인.", {
    url: "https://mentorski.com/",
    sourceUrl: "https://mentorski.com/%EB%A0%8C%ED%83%88%EC%9A%94%EA%B8%88",
    phone: "063-324-7922 / 010-7173-7922",
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "강습"]
  }),
  "muju-skiworld": verified("요금표에 시즌 표기는 없지만 사용자 지침에 따라 장비·의류·보호구 가격을 26/27으로 반영. 리프트권 판매 숫자 요금은 미확인.", {
    url: "https://muju-skiworld.imweb.me/",
    sourceUrl: "https://muju-skiworld.imweb.me/",
    phone: "063-322-2007",
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "장비", "의류", "리프트권"]
  }),
  "muju-kk-1814631623": {
    url: "https://kingski.co.kr/",
    sourceUrl: "https://kingski.co.kr/",
    phone: "063-323-8300",
    lastCheckedAt: checkedAt,
    serviceNote: "Google 상위 3페이지에 확인된 업체 사이트와 리프트 할인 안내가 있으나, 공개 수치 렌탈 요금은 찾지 못해 가격 규칙은 추가하지 않았다.",
    liftTicketSalesAvailable: true,
    recommendationTags: ["업체사이트", "리프트할인", "가격확인필요"]
  }
};
