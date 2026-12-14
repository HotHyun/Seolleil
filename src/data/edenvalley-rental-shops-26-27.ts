import { buildShopRentalRules, flat, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, RentalShop } from "@/lib/types";

const checkedAt = "2026-12-14";

const shopRates: ShopRates[] = [
  {
    shopId: "edenvalley-modooski",
    sourceName: "모두스키 26/27 렌탈·리프트 요금",
    sourceUrl: "https://modooski.imweb.me/15",
    checkedAt,
    anyTime: true,
    equipment: flat(10000),
    weekendEquipment: flat(15000),
    clothing: flat(10000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: {
      memo: "4시간권은 오전·오후1·오후2·저녁, 6시간30분권은 주간·오후저녁 상품이다. 6시간30분권은 앱의 종일 비교 슬롯(full_day)에 대응시켰다.",
      prices: [
        { timeSlot: "4h", weekday: 36000, weekend: 41000, childWeekday: 29000, childWeekend: 33000 },
        { timeSlot: "full_day", weekday: 50000, weekend: 58000, childWeekday: 40000, childWeekend: 47000 }
      ]
    },
    liftPackage: {
      includesClothing: false,
      memo: "리프트+장비 상품이며 의류는 별도다. 소인 가격: 4시간 주중 39,000원·주말 46,000원, 6시간30분 주중 54,000원·주말 64,000원. 6시간30분 상품은 종일 비교 슬롯(full_day)에 대응시켰다.",
      prices: [
        { timeSlot: "4h", weekday: 46000, weekend: 54000, childWeekday: 39000, childWeekend: 46000 },
        { timeSlot: "full_day", weekday: 64000, weekend: 75000, childWeekday: 54000, childWeekend: 64000 }
      ]
    },
    verificationNote: "2026-12-14 라이브 재확인. 리프트·패키지 인상(4시간 30,000→36,000원 등), 장비 주말 15,000원 분리, 7시간권→6시간30분권. 페이지에 26/27 표기가 없어 리조트 26/27 회권 체계 변경에 맞춰 26/27로 분류했다(사용자 승인). 별도 부가세 표기는 없어 가산하지 않았다. 개별표의 숏스키 15,000원, 인라인스키 기본 10,000원·상급 20,000원(라이브 페이지에 20,000원 확인), 고급 의류 20,000원·신상의류 30,000원, 바이저 헬멧 15,000원은 MVP 기본 등급 필드 대신 메모에 보존했다.",
    memo: "개별 요금표: 스키·보드 장비(부츠 포함) 평일 10,000원·주말 15,000원, 숏스키 15,000원, 인라인스키 기본 10,000원·상급 20,000원. 의류 일반 10,000원·고급 20,000원·신상 30,000원. 일반 헬멧 5,000원·바이저 헬멧 15,000원, 엉덩이 보호대 5,000원, 고글 5,000원. 앱 대표값은 일반 스키/보드 장비와 일반 의류다."
  },
  {
    shopId: "edenvalley-kk-176524732",
    sourceName: "펀박스 렌탈·리프트 요금",
    sourceUrl: "https://funboxsnow.co.kr/29",
    checkedAt,
    anyTime: true,
    equipment: flat(10000),
    clothing: flat(10000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: {
      sourceUrl: "https://funboxsnow.co.kr/28",
      reference: true,
      memo: "별도 리프트 요금 페이지 제목에 25/26 시즌이라고 명시되어 있어 25/26 참고가로 표시한다. 표의 정상가는 리조트 비교가격으로 취급하지 않는다.",
      prices: [
        { timeSlot: "4h", weekday: 40000, weekend: 48000, childWeekday: 33000, childWeekend: 39000 },
        { timeSlot: "full_day", weekday: 57000, weekend: 68000, childWeekday: 48000, childWeekend: 58000 }
      ]
    },
    liftPackage: {
      includesClothing: false,
      memo: "홈페이지의 26/27 운영 안내와 함께 게시된 렌탈 패키지 표다. 표 자체에는 시즌이 없어 사용자 지시에 따라 26/27로 분류했다. 1타임은 4시간, 2타임은 6시간 30분이며 리프트+장비 상품이다. 소인 가격: 4시간 주중 33,000원·주말 39,000원, 2타임 주중 48,000원·주말 58,000원. 의류는 별도(일반 10,000원·고급 20,000원·프리미엄 30,000원).",
      prices: [
        { timeSlot: "4h", weekday: 40000, weekend: 48000, childWeekday: 33000, childWeekend: 39000 },
        { timeSlot: "full_day", weekday: 57000, weekend: 68000, childWeekday: 48000, childWeekend: 58000 }
      ]
    },
    verificationNote: "펀박스 공식 홈페이지의 렌탈 패키지 표를 2026-12-14 재확인했다(금액 일치). 리프트 페이지는 여전히 25/26 시즌 표기여서 리프트 단품만 25/26 참고가로 유지했다. 패키지 표는 시즌 미표기여서 사용자 지시에 따라 26/27로 분류했다. 장비·의류·보호구 단품은 /28·/29 페이지에 표시되지 않아 이 페이지들로는 검증하지 못했다. /29 하단에 의류 등급 가격(일반 10,000원·고급 20,000원·프리미엄 30,000원)을 새로 확인했다.",
    memo: "장비(스키/보드) 10,000원, 일반 의류 10,000원·고급 20,000원·프리미엄 30,000원, 헬멧·고글·보호대 각 5,000원. 앱 대표값은 일반 장비와 일반 의류다."
  },
  {
    shopId: "edenvalley-ganzitag",
    sourceName: "간지택 스키 렌탈·리프트 요금",
    sourceUrl: "https://ganzitag.com/services",
    checkedAt,
    anyTime: true,
    equipment: flat(10000),
    clothing: flat(10000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: {
      memo: "4시간권은 오전·오후1·오후2·저녁 상품이 동일가이고, 6시간30분권은 주간·오후저녁 상품이 동일가다. 금요일 야간은 주말 요금으로 표시되어 있다. 6시간30분권은 종일 비교 슬롯(full_day)에 대응시켰다.",
      prices: [
        { timeSlot: "4h", weekday: 36000, weekend: 41000, childWeekday: 29000, childWeekend: 33000 },
        { timeSlot: "full_day", weekday: 50000, weekend: 58000, childWeekday: 40000, childWeekend: 47000 }
      ]
    },
    liftPackage: {
      includesClothing: false,
      memo: "리프트+장비 패키지, 의류 별도. 표에는 주중·주말 대인·소인 가격이 있다. 소인 가격: 반일권 주중 39,000원·주말 43,000원, 5시간권 주중 44,000원·주말 51,000원, 종일권 주중 50,000원·주말 57,000원. 종일권은 6시간 30분이다(리조트 26/27 2회권 주간 6.5시간과 같은 체계).",
      prices: [
        { timeSlot: "4h", weekday: 46000, weekend: 51000, childWeekday: 39000, childWeekend: 43000 },
        { timeSlot: "5h", weekday: 53000, weekend: 60000, childWeekday: 44000, childWeekend: 51000 },
        { timeSlot: "full_day", weekday: 60000, weekend: 68000, childWeekday: 50000, childWeekend: 57000 }
      ]
    },
    verificationNote: "간지택 스키 공식 요금 페이지를 2026-12-14 재확인했다. '26/27 시즌 이용 안내' 섹션이 있어 26/27로 분류했다. 장비·의류·보호구는 주중·주말 동일가다. 6시간30분 상품은 앱의 종일 비교 슬롯(full_day)에 대응시켰다. 리프트 1회권 25,000원·슬로프 입장권 18,000원도 새로 확인했다.",
    memo: "일반 스키·보드 장비 10,000원, 일반 의류 10,000원·고급 20,000원·프리미엄 30,000원. 보호대·고글·헬멧 각 5,000원. 앱 대표값은 일반 장비와 일반 의류다."
  }
];

const fullDayLabel: Record<string, string> = {
  "edenvalley-modooski": "6시간30분권",
  "edenvalley-kk-176524732": "2타임 (6시간 30분)",
  "edenvalley-ganzitag": "종일권 (6시간 30분)"
};

export const edenvalleyShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "edenvalley",
  checkedAt,
  slots: { short: ["4h"], long: ["full_day"] },
  shops: shopRates
}).map(rule => {
  const longLabel = rule.rentalShopId ? fullDayLabel[rule.rentalShopId] : undefined;
  return rule.timeSlot === "full_day" && longLabel
    ? { ...rule, label: rule.label.replace("full_day", longLabel) }
    : rule;
});

export const edenvalleyAddedRentalShops: RentalShop[] = [
  {
    id: "edenvalley-ganzitag",
    resortId: "edenvalley",
    name: "간지택 스키",
    url: "https://ganzitag.com/services",
    mapLinks: { kakao: "https://place.map.kakao.com/11505146" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "경남 양산시 어실로 505",
    phone: "055-363-0670 / 010-5232-2624",
    latitude: 35.3975725,
    longitude: 129.00256640625,
    kakaoPlaceId: "11505146",
    locationSource: "verified_coordinates",
    locationCheckedAt: checkedAt,
    dataStatus: "verified_26_27",
    serviceNote: "공식 사이트의 렌탈·리프트 요금표를 확인했습니다. 장비·의류·보호구와 할인 리프트권, 리프트+장비 패키지를 판매합니다.",
    recommendationTags: ["26/27확인", "리프트할인", "리프트패키지"],
    sourceUrl: "https://ganzitag.com/services",
    lastCheckedAt: checkedAt
  }
];

export const edenvalleyShopUpdates2627: Record<string, ShopUpdate> = {
  "edenvalley-official-rental": verifiedShop(checkedAt)("공식 26/27 회권 요금표의 장비·의류 렌탈가를 확인했다. 장비 1회권 22,000원·2회권 31,000원, 의류 1회권 17,000원·2회권 24,000원, 헬멧 3,000원.", {
    sourceUrl: "https://golf.edenvalley.co.kr/Club/view.asp?location=06",
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["공식", "26/27확인", "리프트", "렌탈"]
  }),
  "edenvalley-modooski": verifiedShop(checkedAt)("2026-12-14 라이브 재확인: 리프트·패키지 인상, 장비 주말 15,000원 분리, 7시간권→6시간30분권. 페이지에 시즌 표기는 없어 리조트 26/27 체계 변경에 맞춰 26/27로 분류했습니다.", {
    sourceUrl: "https://modooski.imweb.me/15",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트패키지", "픽업"]
  }),
  "edenvalley-kk-176524732": verifiedShop(checkedAt)("공식 홈페이지의 렌탈 패키지 요금은 26/27로 분류했고, 별도 리프트 요금표는 25/26 참고가로 표시했습니다.", {
    url: "https://funboxsnow.co.kr/",
    sourceUrl: "https://funboxsnow.co.kr/29",
    phone: "010-6665-5830",
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트패키지", "픽업"]
  }),
  "edenvalley-ganzitag": verifiedShop(checkedAt)("공식 사이트의 '26/27 시즌 이용 안내'와 렌탈·리프트·리프트+장비 가격을 2026-12-14 재확인해 반영했습니다.", {
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "리프트패키지"]
  })
};
