import { buildShopRentalRules, flat, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, RentalShop } from "@/lib/types";

// 에덴밸리 외부 렌탈샵 26/27 요금(2026-12-14 라이브 재확인 + 2026-12-18 HotHyun 제공 노트·스크린샷 병합).
// 2026-12-18 병합: 모두스키·간지택은 제공 사진으로 전 항목 재확인했고, 펀박스는 홈페이지가 갱신되지 않아
// 네이버 예약 실제 판매 상품 기준(HotHyun 조사)으로 반영했다. 펀박스 리프트 단품은 판매 근거가 없어
// 기존 25/26 참고가 규칙(패키지와 같은 금액)을 삭제했고, 간지택 5시간 패키지는 현재 요금표에 없어 삭제했다.
const checkedAt = "2026-12-18";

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
      memo: "4시간권은 오전·오후1·오후2·야간, 6시간30분권은 주간·오후저녁 상품이다. 6시간30분권은 앱의 종일 비교 슬롯(full_day)에 대응시켰다. 소인은 초등학생까지다.",
      prices: [
        { timeSlot: "4h", weekday: 36000, weekend: 41000, childWeekday: 29000, childWeekend: 33000 },
        { timeSlot: "full_day", weekday: 50000, weekend: 58000, childWeekday: 40000, childWeekend: 47000 }
      ]
    },
    liftPackage: {
      includesClothing: false,
      memo: "리프트+장비 상품이며 의류·헬멧은 별도다. 소인 가격: 4시간 평일 39,000원·주말 46,000원, 6시간30분 평일 54,000원·주말 64,000원. 6시간30분 상품은 종일 비교 슬롯(full_day)에 대응시켰다.",
      prices: [
        { timeSlot: "4h", weekday: 46000, weekend: 54000, childWeekday: 39000, childWeekend: 46000 },
        { timeSlot: "full_day", weekday: 64000, weekend: 75000, childWeekday: 54000, childWeekend: 64000 }
      ]
    },
    verificationNote: "2026-12-18 HotHyun 제공 사진 3장(리프트+장비 패키지·리프트 단품·렌탈장비 개별 요금표)으로 전 항목 재확인, 기존 값과 일치했다. 페이지에 26/27 표기가 없어 리조트 26/27 1타임·2타임 체계 변경에 맞춰 26/27로 분류했다(사용자 승인). 개별표의 인라인스키는 20,000원만 있어 기존 메모의 '기본 10,000원' 표기는 삭제했다. 숏스키 15,000원, 고급 의류 20,000원·신상의류 30,000원, 바이저 헬멧 15,000원은 MVP 기본 등급 필드 대신 메모에 보존했다.",
    memo: "개별 요금표: 스키·보드 장비(부츠 포함) 평일 10,000원·주말 15,000원, 숏스키 15,000원, 인라인스키 20,000원. 의류 일반 10,000원·고급 20,000원·신상 30,000원. 일반 헬멧 5,000원·바이저 헬멧 15,000원, 엉덩이 보호대 5,000원, 고글 5,000원. 앱 대표값은 일반 스키/보드 장비와 일반 의류다."
  },
  {
    shopId: "edenvalley-kk-176524732",
    sourceName: "펀박스 네이버 예약 판매 상품",
    // 네이버 예약 상품 URL이 확인되지 않아 HotHyun 제공 자료로 둔다(가격 근거는 아래 verificationNote).
    sourceType: "provided_photo",
    checkedAt,
    anyTime: true,
    equipment: flat(10000),
    weekendEquipment: flat(15000),
    clothing: flat(10000),
    protective: flat(5000),
    liftPackage: {
      includesClothing: false,
      memo: "네이버 예약에서 실제로 판매하는 리프트+장비 패키지다. 1타임은 4시간, 2타임은 펀박스 표기 7시간이며 종일 비교 슬롯(full_day)에 대응시켰다. 소인 가격: 1타임 주중 33,000원·주말 39,000원, 2타임 주중 48,000원·주말 58,000원. 의류는 별도(일반 10,000원·고급 20,000원·신상 프리미엄 30,000원).",
      prices: [
        { timeSlot: "4h", weekday: 40000, weekend: 48000, childWeekday: 33000, childWeekend: 39000 },
        { timeSlot: "full_day", weekday: 57000, weekend: 68000, childWeekday: 48000, childWeekend: 58000 }
      ]
    },
    verificationNote: "2026-12-18 HotHyun 조사 기준. 홈페이지는 갱신되지 않아 네이버 예약 실제 판매 상품으로 반영했다. 패키지 금액은 기존 값과 일치했고, 장비 주말 15,000원을 새로 분리했다. 리프트 단품 상품은 판매 근거가 없어 기존 25/26 참고가 규칙(패키지와 같은 금액이라 리프트 단품가로 오인될 수 있음)을 삭제했다. 헬멧·고글 가격은 확인되지 않아 기존 5,000원 규칙을 삭제하고 보호대 5,000원만 남겼다.",
    memo: "장비(스키/보드) 주중 10,000원·주말 15,000원, 일반 의류 10,000원·고급 20,000원·신상 프리미엄 30,000원, 보호대 5,000원. 헬멧·고글 가격은 확인되지 않았다. 앱 대표값은 일반 장비와 일반 의류다."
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
      memo: "1타임(오전·오후1·오후2·야간)은 주중 35%·주말 25% 할인 가격이고, 2타임(주간·오후저녁)도 같은 할인율이다. 토·일에는 주말 요금이 적용된다. 2타임은 종일 비교 슬롯(full_day)에 대응시켰다.",
      prices: [
        { timeSlot: "4h", weekday: 36000, weekend: 41000, childWeekday: 29000, childWeekend: 33000 },
        { timeSlot: "full_day", weekday: 50000, weekend: 58000, childWeekday: 40000, childWeekend: 47000 }
      ]
    },
    liftPackage: {
      includesClothing: false,
      memo: "리프트권+스키/스노보드 장비 패키지, 의류 별도. 소인 가격: 반일권(4시간) 주중 39,000원·주말 43,000원, 2타임권(6시간 30분) 주중 50,000원·주말 57,000원. 2타임권은 종일 비교 슬롯(full_day)에 대응시켰다.",
      prices: [
        { timeSlot: "4h", weekday: 46000, weekend: 51000, childWeekday: 39000, childWeekend: 43000 },
        { timeSlot: "full_day", weekday: 60000, weekend: 68000, childWeekday: 50000, childWeekend: 57000 }
      ]
    },
    verificationNote: "2026-12-18 HotHyun 제공 사진 2장(리프트권 요금·렌탈 요금)으로 전 항목 재확인, 기존 값과 일치했다. '26/27 시즌 이용 안내'가 있어 26/27로 분류했다. 기존 5시간 패키지(주중 53,000원·주말 60,000원)는 현재 요금표에 없어 삭제했다(최신 요금표 우선). 기존 메모의 '금요일 야간 주말 요금'은 사진의 '토·일 주말 요금' 안내와 달라 삭제했다. 장비·의류·보호구는 주중·주말 동일가다. 리프트 1회권 25,000원·슬로프 입장권 18,000원은 공식 가격과 같다.",
    memo: "일반 스키·보드 장비 10,000원, 일반 의류 10,000원·고급 20,000원·프리미엄 30,000원. 보호대·고글·헬멧 각 5,000원. 앱 대표값은 일반 장비와 일반 의류다."
  }
];

const fullDayLabel: Record<string, string> = {
  "edenvalley-modooski": "6시간30분권",
  "edenvalley-kk-176524732": "2타임 (7시간)",
  "edenvalley-ganzitag": "2타임권 (6시간 30분)"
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
    locationCheckedAt: "2026-12-14",
    dataStatus: "verified_26_27",
    serviceNote: "공식 사이트의 렌탈·리프트 요금표를 확인했습니다. 장비·의류·보호구와 할인 리프트권, 리프트+장비 패키지를 판매합니다.",
    recommendationTags: ["26/27확인", "리프트할인", "리프트패키지"],
    sourceUrl: "https://ganzitag.com/services",
    lastCheckedAt: checkedAt
  }
];

export const edenvalleyShopUpdates2627: Record<string, ShopUpdate> = {
  "edenvalley-official-rental": verifiedShop(checkedAt)("공식 26/27 1타임·2타임 요금표의 장비·의류 렌탈가를 확인했다. 장비 1타임 22,000원·2타임 31,000원, 의류 1타임 17,000원·2타임 24,000원, 헬멧 3,000원.", {
    sourceUrl: "https://golf.edenvalley.co.kr/Club/view.asp?location=06",
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["공식", "26/27확인", "리프트", "렌탈"]
  }),
  "edenvalley-modooski": verifiedShop(checkedAt)("2026-12-18 제공 사진으로 리프트·패키지·개별 렌탈 요금을 재확인했다. 페이지에 시즌 표기는 없어 리조트 26/27 1타임·2타임 체계에 맞춰 26/27로 분류했습니다.", {
    sourceUrl: "https://modooski.imweb.me/15",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트패키지", "픽업"]
  }),
  "edenvalley-kk-176524732": verifiedShop(checkedAt)("홈페이지가 갱신되지 않아 네이버 예약 실제 판매 상품(리프트+장비 패키지·장비·의류·보호대) 기준으로 반영했습니다. 리프트 단품은 판매 근거가 없어 표시하지 않습니다.", {
    url: "https://funboxsnow.co.kr/",
    sourceUrl: "https://funboxsnow.co.kr/",
    phone: "010-6665-5830",
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트패키지", "픽업"]
  }),
  "edenvalley-ganzitag": verifiedShop(checkedAt)("공식 사이트의 '26/27 시즌 이용 안내'와 렌탈·리프트·리프트+장비 가격을 2026-12-18 제공 사진으로 재확인해 반영했습니다.", {
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "리프트패키지"]
  })
};
