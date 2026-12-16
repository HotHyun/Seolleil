import { buildShopRentalRules, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, RentalShop } from "@/lib/types";

// 알펜시아 외부 렌탈샵 26/27 요금(2026-12-14 라이브 재확인; 비버네·친절한·스키존·화이트스포츠는 26/27 표기가 없어 참고가로 분류).
// referenceOnly 업체는 지난 시즌(25/26) 요금이라 26/27 방문일에 참고가로 보여 준다.
const checkedAt = "2026-12-14";
const alpensiaSlots = { short: ["4h", "night"], long: ["full_day", "7h"] } as const;
const alpensiaHours = { short: "1타임", long: "2타임" };

const shopRates: ShopRates[] = [
  {
    shopId: "alpensia-beaver",
    sourceName: "비버네렌탈샵 렌탈·리프트 요금",
    sourceUrl: "https://beavers.kr/bbs/board.php?bo_table=yb_package01",
    verificationNote: "업체 공식 요금표 기준(2026-12-14 라이브 재확인, 가격 일치, 운영자 별도 확인 없음). 요금표에 26/27 표기가 없어 참고가로 분류했다. 1·2타임 가격을 알펜시아 공식 판매 시간권에 대응했다.",
    referenceOnly: true,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 25000 },
    lift: {
      sourceUrl: "https://beavers.kr/bbs/board.php?bo_table=yb_lift01",
      memo: "업체 게시 1타임·2타임 리프트 할인가. 주중·주말 구분 없이 게시되어 같은 가격으로 입력했다. 표에 병기된 리조트 정상가는 샵 정상가가 아니므로 listPrice로 쓰지 않았다.",
      prices: [
        { timeSlot: "4h", weekday: 35500, weekend: 35500 },
        { timeSlot: "night", weekday: 35500, weekend: 35500 },
        { timeSlot: "full_day", weekday: 46000, weekend: 46000 },
        { timeSlot: "7h", weekday: 46000, weekend: 46000 }
      ]
    },
    liftPackage: [
      {
        includesClothing: false,
        memo: "리프트+장비 1타임 55,500원·2타임 71,000원.",
        prices: [
          { timeSlot: "4h", weekday: 55500, weekend: 55500 },
          { timeSlot: "night", weekday: 55500, weekend: 55500 },
          { timeSlot: "full_day", weekday: 71000, weekend: 71000 },
          { timeSlot: "7h", weekday: 71000, weekend: 71000 }
        ]
      },
      {
        key: "clothing",
        includesClothing: true,
        memo: "리프트+장비+의류 1타임 75,500원·2타임 96,000원.",
        prices: [
          { timeSlot: "4h", weekday: 75500, weekend: 75500 },
          { timeSlot: "night", weekday: 75500, weekend: 75500 },
          { timeSlot: "full_day", weekday: 96000, weekend: 96000 },
          { timeSlot: "7h", weekday: 96000, weekend: 96000 }
        ]
      }
    ],
    memo: "일반 장비·의류 기준. 프리미엄 옵션과 안전용품은 별도 요금이며, 안전용품은 1타임 5,000원·2타임 10,000원으로 안내한다."
  },
  {
    shopId: "alpensia-kind-ski",
    sourceName: "친절한렌탈샵 장비·의류 요금",
    sourceUrl: "https://www.kindski.kr/newpage/newpage.php?f_id=lift_gear",
    verificationNote: "업체 요금 페이지 및 26/27 최저가 행사 공지를 확인했다(2026-12-14 라이브 재확인, 가격 일치). 요금표 자체에는 시즌 표기가 없어 참고가로 분류했다. 리프트 할인은 별도 문의로 정확한 금액을 확인하지 못했다.",
    referenceOnly: true,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 25000 },
    memo: "일반 장비·의류 기준. 최고급 장비는 1타임 30,000원·2타임 35,000원. 리프트 할인은 판매 안내만 있어 금액은 입력하지 않았다."
  },
  {
    shopId: "alpensia-ski-zone",
    sourceName: "용평스키존 알펜시아 예약 페이지",
    sourceUrl: "https://www.millim.in/goods/view/GWFJH-1091",
    verificationNote: "업체의 예약 페이지에서 2026-12-13 예약 가능 일정과 상품별 가격을 확인했다(2026-12-12). 2026-12-14 재확인에서는 1타임 가격만 확인되고 예약 달력이 비어 2타임·프리미엄은 재확인하지 못했다. 가격표에 시즌 표기가 없어 참고가로 분류했다. 본문에 있는 24/25 신상 재고 문구는 현재 요금 시즌 근거로 보지 않았다.",
    referenceOnly: true,
    checkedAt: "2026-12-12",
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    memo: "일반 스키·일반 의류 기준. 중급 장비는 1타임 20,000원·2타임 30,000원, 프리미엄은 30,000원·40,000원이다. 리프트 할인은 현장 현금 결제 안내만 있고 고정 가격은 확인되지 않았다."
  },
  {
    shopId: "alpensia-korea-leisure",
    sourceName: "코리아레저스쿨 알펜시아 렌탈 상품",
    sourceUrl: "https://leisure-web.yanolja.com/leisure/10390363",
    verificationNote: "예약 상품 유효기간이 2026-11-27~2027-03-31로 표시되어 26/27 시즌임을 확인했다(2026-12-14 라이브 재확인). 고급 장비·프리미엄 의류의 상품 가격을 반영했다. 리프트 단품 가격은 확인되지 않았다.",
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 30000 },
    helmet: { short: 15000, long: 20000 },
    memo: "바이저 헬멧 1타임 15,000원·2타임 20,000원. '안전장비'는 구성 품목이 특정되지 않아 별도 가격 규칙에 넣지 않았다. 페이지의 '알몸 PKG' 75,000원·110,000원은 구성과 기준 시간이 명확하지 않아 대표가에서 제외했다."
  },
  {
    shopId: "alpensia-kk-2016256650",
    sourceName: "뽀드득 알펜시아 렌탈·리프트 요금",
    sourceUrl: "https://bboski.co.kr/rates/rental/",
    verificationNote: "업체 공식 사이트의 명시적 26/27 장비·의류·리프트 요금표 기준(2026-12-14 라이브 재확인). 리프트 할인은 이용 하루 전 예약 조건이다.",
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: [20000, 25000], long: [30000, 35000] },
    clothing: { short: [20000, 30000], long: [30000, 40000] },
    lift: {
      sourceUrl: "https://bboski.co.kr/rates/lift/",
      condition: "이용 1일 전 예약",
      memo: "사이트의 대인·소인 공통 판매가. 같은 표의 리조트 비교가격은 샵 정상가가 아니므로 listPrice로 쓰지 않았다.",
      prices: [
        { timeSlot: "4h", weekday: 35500, weekend: 35500, childWeekday: 35500, childWeekend: 35500 },
        { timeSlot: "night", weekday: 35500, weekend: 35500, childWeekday: 35500, childWeekend: 35500 },
        { timeSlot: "full_day", weekday: 46000, weekend: 46000, childWeekday: 46000, childWeekend: 46000 },
        { timeSlot: "7h", weekday: 46000, weekend: 46000, childWeekday: 46000, childWeekend: 46000 }
      ]
    },
    memo: "프리미엄 초급 장비와 프리미엄 의류 가격. 리프트+장비 묶음 가격은 확인되지 않아 생성하지 않았다."
  },
  {
    shopId: "alpensia-white-sports",
    sourceName: "화이트스포츠 알펜시아 렌탈 요금",
    sourceUrl: "https://white-sports.co.kr/product/용평-알펜시아-일반스키-렌탈-1타임/87/",
    verificationNote: "업체 사이트의 용평·알펜시아 상품에서 일반 장비·의류 1·2타임 가격을 확인했다(2026-12-14 라이브 재확인, 가격 일치). 가격표에 시즌 표기가 없어 참고가로 분류했다. 리프트 할인은 현장 판매만 표시되어 정확한 금액은 확인하지 못했다.",
    referenceOnly: true,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 25000 },
    memo: "일반 장비·의류 기준. 리프트 할인권은 현장 판매 안내만 있어 고정 가격을 입력하지 않았다."
  }
];

export const alpensiaShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "alpensia",
  checkedAt,
  slots: alpensiaSlots,
  shops: shopRates
});

const verified = verifiedShop(checkedAt);

export const alpensiaShopUpdates2627: Record<string, ShopUpdate> = {
  "alpensia-official-rental": verified("공식 26/27 장비·의류 렌탈 요금 확인(2026-12-14 재확인). 장비 4시간·야간 32,000원·7시간·주간 40,000원, 의류 set 20,000원·30,000원, 헬멧 5,000원.", {
    sourceUrl: "https://www.alpensia.com/ski/use-cost-rental.do", liftTicketSalesAvailable: true, recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "alpensia-beaver": {
    dataStatus: "verified_25_26",
    serviceNote: "비버네렌탈샵 공식 사이트 요금표 기준(2026-12-14 라이브 재확인, 가격 일치). 26/27 표기가 없어 참고가로 분류했습니다. 장비·의류·리프트 및 리프트 묶음 가격을 확인했습니다.",
    lastCheckedAt: "2026-12-14",
    url: "https://beavers.kr/",
    sourceUrl: "https://beavers.kr/bbs/board.php?bo_table=yb_rental01",
    phone: "010-5532-6172",
    liftTicketSalesAvailable: true,
    recommendationTags: ["25/26확인", "리프트패키지", "픽업"]
  },
  "alpensia-kind-ski": {
    dataStatus: "verified_25_26",
    serviceNote: "친절한렌탈샵의 26/27 행사 공지와 일반 장비·의류 요금을 확인했습니다(2026-12-14 라이브 재확인, 가격 일치). 요금표에 시즌 표기가 없어 참고가로 분류했습니다. 리프트 할인은 안내되어 있으나 확정 가격은 문의가 필요합니다.",
    lastCheckedAt: "2026-12-14",
    url: "https://www.kindski.kr/",
    sourceUrl: "https://www.kindski.kr/newpage/newpage.php?f_id=lift_gear",
    phone: "010-7541-4443",
    liftTicketSalesAvailable: true,
    recommendationTags: ["25/26확인", "장비", "의류", "리프트할인"]
  },
  "alpensia-ski-zone": {
    dataStatus: "verified_25_26",
    serviceNote: "용평스키존 예약 페이지에서 알펜시아 26/27 방문 가능일 및 장비·의류 가격을 확인했습니다(2026-12-12). 2026-12-14 재확인에서는 1타임만 확인되고 2타임·프리미엄은 확인하지 못해 참고가로 분류했습니다. 리프트는 할인율만 보여 실제 판매가를 확인하지 못했습니다.",
    lastCheckedAt: "2026-12-12",
    url: "https://www.yp-skizone.com/",
    sourceUrl: "https://www.millim.in/goods/view/GWFJH-1091",
    phone: "033-335-5114 / 010-5375-0216",
    liftTicketSalesAvailable: true,
    recommendationTags: ["25/26확인", "장비", "의류", "리프트할인"]
  },
  "alpensia-korea-leisure": verified("코리아레저스쿨 예약 상품의 26/27 유효기간과 알펜시아 장비·의류·바이저 헬멧 가격을 확인했습니다(2026-12-14 라이브 재확인). 불명확한 패키지 구성은 가격 비교에서 제외했습니다.", {
    url: "https://koreals.co.kr/",
    sourceUrl: "https://leisure-web.yanolja.com/leisure/10390363",
    phone: "033-335-7787 / 010-3587-3804",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "장비", "의류", "바이저헬멧"]
  }),
  "alpensia-kk-2016256650": verified("뽀드득 공식 사이트의 26/27 장비·의류·리프트 가격을 반영했습니다(2026-12-14 라이브 재확인). 리프트 특별가는 이용 하루 전 예약 조건입니다.", {
    url: "https://bboski.co.kr/",
    sourceUrl: "https://bboski.co.kr/rates/rental/",
    phone: "033-336-9884",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "예약할인", "의류"]
  }),
  "alpensia-white-sports": {
    dataStatus: "verified_25_26",
    serviceNote: "화이트스포츠 공식 알펜시아 상품의 장비·의류 가격을 확인했습니다(2026-12-14 라이브 재확인, 가격 일치). 요금표에 시즌 표기가 없어 참고가로 분류했습니다. 리프트권은 현장 판매만 안내되어 가격 규칙은 등록하지 않았습니다.",
    lastCheckedAt: "2026-12-14",
    url: "https://white-sports.co.kr/",
    sourceUrl: "https://white-sports.co.kr/product/용평-알펜시아-일반스키-렌탈-1타임/87/",
    address: "강원특별자치도 평창군 대관령면 올림픽로 32",
    phone: "033-336-1115 / 010-5244-3130 / 010-9971-3130",
    liftTicketSalesAvailable: true,
    recommendationTags: ["25/26확인", "장비", "의류", "리프트할인"]
  }
};

export const alpensiaAddedRentalShops: RentalShop[] = [
  {
    id: "alpensia-kk-2016256650",
    resortId: "alpensia",
    name: "뽀드득 렌탈샵",
    url: "https://bboski.co.kr/",
    mapLinks: { kakao: "https://place.map.kakao.com/2016256650" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "강원특별자치도 평창군 대관령면 올림픽로 238",
    phone: "033-336-9884",
    latitude: 37.6651048328716,
    longitude: 128.704783798128,
    kakaoPlaceId: "2016256650",
    locationSource: "place_search",
    locationCheckedAt: "2026-11-19",
    distanceMinutes: 5,
    sourceUrl: "https://bboski.co.kr/",
    lastCheckedAt: checkedAt
  },
  {
    id: "alpensia-white-sports",
    resortId: "alpensia",
    name: "화이트스포츠",
    url: "https://white-sports.co.kr/",
    mapLinks: { kakao: "https://place.map.kakao.com/907138481" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    address: "강원특별자치도 평창군 대관령면 올림픽로 32",
    phone: "033-336-1115 / 010-5244-3130 / 010-9971-3130",
    latitude: 37.675878125,
    longitude: 128.70000546875,
    kakaoPlaceId: "907138481",
    locationSource: "address_geocoding",
    locationCheckedAt: checkedAt,
    distanceMinutes: 5,
    sourceUrl: "https://white-sports.co.kr/",
    lastCheckedAt: checkedAt
  }
];
