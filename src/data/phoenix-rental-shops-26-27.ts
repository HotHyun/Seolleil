import { buildShopRentalRules, flat, verifiedShop, type Price, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, RentalShop } from "@/lib/types";

// Google 검색 결과 및 업체 웹사이트를 기준으로 확인한 휘닉스 외부 렌탈샵 요금.
const checkedAt = "2026-12-14";
const checkedAtSnowlab = "2026-12-14";

const onsitePrice = (reservationPrice: number): Price => [reservationPrice, reservationPrice + 1000];
const phoenixSlots = { short: ["4h", "night"], long: ["6h"] } as const;

const shopRates: ShopRates[] = [
  {
    shopId: "phoenix-snowlab",
    sourceName: "스노우랩 렌탈·리프트 요금",
    sourceUrl: "https://snowlab.kr/price",
    verificationNote: "업체 공식 요금 페이지의 26/27 렌탈·리프트 가격표 기준(2026-12-14 확인, 운영자 별도 확인 없음). 렌탈 예약가는 이용 전날 22시까지 적용하며 현장 결제는 품목당 1,000원 추가. 공식 판매권종 중 야간도 4시간권이므로 시간대 구분이 없는 4시간 렌탈가를 매핑했다. 리프트 고객가는 렌탈·강습 이용자가 매장에서 함께 결제하는 조건이며, 페이지의 휘닉스 현장 판매가는 리조트 비교가격이라 정상가로 사용하지 않았다.",
    checkedAt: checkedAtSnowlab,
    slots: phoenixSlots,
    hours: { short: "4시간", long: "6시간" },
    equipment: { short: onsitePrice(14900), long: onsitePrice(19900) },
    weekendEquipment: { short: onsitePrice(17900), long: onsitePrice(22900) },
    clothing: { short: onsitePrice(14900), long: onsitePrice(19900) },
    weekendClothing: { short: onsitePrice(17900), long: onsitePrice(22900) },
    helmet: flat(onsitePrice(10000)),
    goggles: flat(onsitePrice(5000)),
    protective: flat(onsitePrice(5000)),
    lift: {
      memo: "스노우랩 렌탈·강습 고객가이며 매장에서 렌탈·강습과 함께 결제한다. 요금표에 주중·주말 구분은 없다.",
      prices: [
        { timeSlot: "4h", weekday: 58000, weekend: 58000 },
        { timeSlot: "6h", weekday: 65000, weekend: 65000 }
      ]
    },
    memo: "대표 장비는 스탠다드. 베스트 프리미엄 장비는 평일 4/6시간 19,900/24,900원, 주말·공휴일 22,900/27,900원이며 퍼포먼스 장비는 24,900/34,900원, 주말·공휴일 27,900/37,900원이다. 의류는 베스트 프리미엄 의류 기준."
  },
  {
    shopId: "phoenix-feelgood",
    sourceName: "필굿 렌탈샵 요금 안내",
    sourceUrl: "https://feelgoodshop.co.kr/22",
    checkedAt: "2026-12-14",
    verificationNote: "업체 공식 요금 페이지의 장비·의류 단품표 기준(2026-12-14 확인, 운영자 별도 확인 없음). 요금표에 시즌 표기가 없어 요청 기준으로 26/27에 분류했다. 2~4시간 요금은 공식 4시간·야간권, 5~8시간 요금은 공식 6시간권에 대응했다.",
    slots: phoenixSlots,
    hours: { short: "2~4시간", long: "5~8시간" },
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 25000, long: 30000 },
    memo: "필굿특가 리프트 패키지 4시간 88,000원·7시간 94,000원 및 올인원 4시간 128,000원·7시간 139,000원은 특가 상품이라 대표가에서 제외했다. 7시간권은 휘닉스 공식 판매권종과 일치하지 않는다."
  },
  {
    shopId: "phoenix-junski",
    sourceName: "준스키보드 공식 렌탈 요금",
    sourceUrl: "https://www.junski-snow.co.kr/#price",
    verificationNote: "업체 공식 사이트가 26/27 시즌 오픈·26/27 신의류를 명시하고 요금표에 4시간·6시간 가격을 게시함(2026-12-14 확인, 운영자 별도 확인 없음). 공식 야간권은 4시간이므로 같은 렌탈가를 적용했다. 리프트는 '최대 35% 할인' 안내만 있고 최종 금액이 없어 가격 규칙에서 제외했다.",
    checkedAt,
    slots: { short: ["4h", "night"], long: [] },
    hours: { short: "4시간", long: "6시간" },
    equipment: { short: 20000 },
    clothing: { short: 20000 },
    bundle: {
      label: "장비+의류 세트",
      memo: "4시간 세트 35,000원. 6시간은 별도 시간 항목으로 등록했다.",
      weekday: 35000,
      weekend: 35000,
      tiers: ["short"]
    },
    memo: "장비+의류 세트 6시간 40,000원은 별도 시간 항목으로 등록. 종일 45,000원은 공식 판매 시간권이 없어 메모에만 기록. 사이트의 리프트 할인은 최대 35% 안내이며 날짜별 실제 가격은 확인되지 않았다."
  },
  {
    shopId: "phoenix-junski",
    sourceName: "준스키보드 공식 렌탈 요금",
    sourceUrl: "https://www.junski-snow.co.kr/#price",
    verificationNote: "업체 공식 사이트의 26/27 요금표 기준(2026-12-14 확인, 운영자 별도 확인 없음). 6시간 세트 가격은 40,000원. 리프트는 최대 할인율만 공개되어 대표 리프트가로 사용하지 않았다.",
    checkedAt,
    slots: { short: [], long: ["6h"] },
    hours: { short: "4시간", long: "6시간" },
    equipment: { short: 25000, long: 25000 },
    clothing: { short: 25000, long: 25000 },
    bundle: {
      label: "장비+의류 세트",
      memo: "6시간 세트 40,000원. 종일 45,000원은 휘닉스 공식 판매 시간권이 없어 가격 규칙에서 제외했다.",
      weekday: 40000,
      weekend: 40000,
      tiers: ["long"]
    }
  },
  {
    shopId: "phoenix-baekya",
    sourceName: "백야 렌탈샵 요금 안내",
    sourceUrl: "https://backyashop.com/17",
    verificationNote: "업체 공식 요금표의 일반 장비·고급 의류 단품 가격 기준(2026-12-14 확인, 운영자 별도 확인 없음). 요금표에 시즌 표기가 없어 요청 기준으로 26/27에 분류했다. 2~4시간은 공식 4시간·야간권, 5~8시간은 공식 6시간권에 대응했다. 홈의 '27/27 시즌 신상' 표기는 오기로 보이나 확인하지 못했다.",
    checkedAt,
    slots: phoenixSlots,
    hours: { short: "2~4시간", long: "5~8시간" },
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 20000, long: 25000 },
    memo: "프리미엄 의류는 2~4시간 40,000원·5~8시간 45,000원. 고급 장비는 20,000원·25,000원. 리프트 결합 4시간·7시간 등 사이트의 '특가' 상품은 대표가에서 제외했다."
  },
  {
    shopId: "phoenix-kk-12601566",
    sourceName: "알파인 렌탈 요금",
    sourceUrl: "https://phoenixalpine.com/렌탈요금",
    verificationNote: "업체 공식 요금 페이지에 26/27 렌탈 가격을 명시(2026-12-14 확인, 운영자 별도 확인 없음). 장비·의류 단품은 '1인/1회'로만 표기되어 시간 구분 없는 가격으로 등록했다. 리프트는 장비·의류 중 하나 이상 또는 강습 예약 시에만 판매한다. 휘닉스 정상가 비교 금액은 업체 정상가가 아니어서 listPrice에 넣지 않았다.",
    checkedAt,
    anyTime: true,
    equipment: flat(15000),
    clothing: flat(20000),
    lift: {
      condition: "장비·의류 중 하나 이상 렌탈 또는 강습 예약 시",
      memo: "피크 시즌 기준 4시간 58,000원·6시간 65,000원. 공식 페이지는 실제 방문일과 성수기에 따라 최종 금액이 달라질 수 있다고 안내한다. 주중·주말 표의 값은 동일하다. 리프트 페이지에 조건 설명 없는 4시간 45,000원(정상가 79,000원) 카드가 추가로 표시된다. 야간권일 가능성이 있으나 조건 미확인.",
      prices: [
        { timeSlot: "4h", weekday: 58000, weekend: 58000 },
        { timeSlot: "6h", weekday: 65000, weekend: 65000 }
      ]
    },
    memo: "대표 렌탈가는 일반 장비 15,000원·일반 의류 20,000원(1인 1회). 고급 장비 20,000원, 고급 의류 30,000원, 프리미엄 의류 40,000원은 선택 등급별 추가 가격. 6시간 새 의류 패키지 '125,000원~' 등 방문일에 따라 달라지는 시작가는 대표가에서 제외했다."
  },
  {
    shopId: "phoenix-kk-14874961",
    sourceName: "스노우밸리 26/27 요금표",
    sourceUrl: "https://skirental.site/price",
    verificationNote: "업체 공식 홈페이지의 26/27 리프트 안내와 요금표 기준(2026-12-14 확인, 운영자 별도 확인 없음). 4시간·6시간 렌탈가를 공식 4시간·6시간권에 대응했고, 야간은 공식 4시간권에 맞춰 렌탈가만 적용했다. 리프트 할인표에는 주중·주말 구분이 없다.",
    checkedAt,
    slots: phoenixSlots,
    hours: { short: "4시간", long: "6시간" },
    equipment: { short: 15000, long: 25000 },
    clothing: { short: 15000, long: 25000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: {
      memo: "홈페이지 26/27 표의 리프트 4시간 58,000원·6시간 65,000원. 정상가에서 35% 할인 안내이며 비교 정상가는 휘닉스 가격이므로 listPrice로 사용하지 않았다.",
      prices: [
        { timeSlot: "4h", weekday: 58000, weekend: 58000 },
        { timeSlot: "6h", weekday: 65000, weekend: 65000 }
      ]
    },
    memo: "고급 장비 4/6시간 20,000/30,000원, 고급 의류 20,000/30,000원, 종일 렌탈은 40,000원. 종일은 휘닉스 공식 판매 시간권에 없어 가격 규칙에서 제외. 바이저 헬멧 4/6시간 10,000/15,000원, 거북이 보호대 10,000원."
  },
  {
    shopId: "phoenix-ace",
    sourceName: "휘닉스파크 렌탈샵 #ACE 요금표",
    sourceUrl: "https://xn--bj1bv3hs1ihwb9x6a2paz0kzqk.com/",
    confidence: "estimated",
    verificationNote: "업체 사이트 요금표를 2026-12-14 확인했으며 시즌 표기가 없어 요청 기준으로 26/27에 분류했다. 사이트에 2021 저작권 표기가 있고 요금 갱신일은 확인되지 않아 가격 신뢰도는 추정으로 둔다. 반일권을 공식 4시간·야간권, 복합권을 6시간권에 대응했으나 업체가 정확한 시간 길이를 밝히지 않아 이 매핑도 추정이다. 운영자 별도 확인 없음.",
    checkedAt,
    slots: phoenixSlots,
    hours: { short: "반일권", long: "복합권" },
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 30000 },
    helmet: flat(10000),
    goggles: flat(10000),
    protective: flat(10000),
    memo: "일반 장비·일반 의류 기준. 복합권은 주간·오야·심철로 안내되어 공식 6시간권에 매핑했다. 고급 장비·의류는 반일 30,000원·복합 50,000원·1일 60,000원이며, 고글·헬멧·보호대는 하루 10,000원."
  }
];

export const phoenixShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "phoenix",
  checkedAt,
  slots: phoenixSlots,
  shops: shopRates
});

// Google 결과의 ACE 공식 사이트와 저장된 장소 후보의 상호·주소·전화가 일치한다.
export const phoenixAddedRentalShops: RentalShop[] = [
  {
    id: "phoenix-ace",
    resortId: "phoenix",
    name: "휘닉스파크 렌탈샵 #ACE",
    url: "https://xn--bj1bv3hs1ihwb9x6a2paz0kzqk.com/",
    sourceUrl: "https://xn--bj1bv3hs1ihwb9x6a2paz0kzqk.com/",
    mapLinks: { kakao: "https://place.map.kakao.com/162968669" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: false,
    address: "강원특별자치도 평창군 봉평면 태기로 349",
    phone: "033-333-0111",
    latitude: 37.5737004959034,
    longitude: 128.341699792103,
    kakaoPlaceId: "162968669",
    locationSource: "place_search",
    locationCheckedAt: "2026-11-19",
    distanceMinutes: 1,
    recommendationTags: ["26/27확인", "업체사이트", "장비", "의류"],
    lastCheckedAt: checkedAt
  }
];

export const phoenixShopUpdates2627: Record<string, ShopUpdate> = {
  "phoenix-official-rental": verifiedShop(checkedAt)("공식 26/27 장비 렌탈 요금 확인(2026-12-14 재확인). 라이트 패스 4시간 38,000원·스마트 패스 6시간 45,000원, 1일권 50,000원, 헬멧 일반 10,000원·고급 15,000원·소인 3,000원. 의류 렌탈은 공식 사이트에 없어요.", {
    sourceUrl: "https://phoenixhnr.co.kr/static/pyeongchang/guide/price/snowpark",
    liftTicketSalesAvailable: true,
    recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "phoenix-snowlab": verifiedShop(checkedAtSnowlab)("26/27 장비·의류 예약가, 추가 품목과 렌탈·강습 고객 리프트 요금을 확인했습니다.", {
    url: "https://snowlab.kr/home",
    sourceUrl: "https://snowlab.kr/price",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "예약가", "리프트할인"]
  }),
  "phoenix-feelgood": verifiedShop(checkedAt)("공식 사이트의 단품 가격을 확인했습니다. 시즌 표기가 없어 요청 기준으로 26/27에 분류했습니다.", {
    url: "https://feelgoodshop.co.kr/22",
    sourceUrl: "https://feelgoodshop.co.kr/22",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27분류", "업체사이트", "리프트특가"]
  }),
  "phoenix-junski": verifiedShop(checkedAt)("공식 사이트의 26/27 시즌 안내 및 4·6시간 장비·의류 가격을 확인했습니다.", {
    url: "https://www.junski-snow.co.kr/",
    sourceUrl: "https://www.junski-snow.co.kr/#price",
    phone: "010-6472-5333",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "업체사이트", "장비의류세트", "리프트할인"]
  }),
  "phoenix-baekya": verifiedShop(checkedAt)("공식 사이트의 장비·의류 가격을 확인했습니다. 요금표는 시즌을 따로 표시하지 않아 요청 기준으로 26/27에 분류했습니다.", {
    url: "https://backyashop.com/",
    sourceUrl: "https://backyashop.com/17",
    phone: "033-332-4407",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27분류", "업체사이트", "리프트특가"]
  }),
  "phoenix-kk-12601566": verifiedShop(checkedAt)("업체 공식 렌탈 페이지에서 26/27 렌탈 및 리프트 요금을 확인했습니다. 리프트 요금은 렌탈 또는 강습 예약 조건입니다.", {
    name: "휘닉스파크 렌탈샵 알파인",
    url: "https://phoenixalpine.com/",
    sourceUrl: "https://phoenixalpine.com/렌탈요금",
    phone: "033-333-8671 / 010-4115-1478",
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "업체사이트", "리프트할인"]
  }),
  "phoenix-kk-14874961": verifiedShop(checkedAt)("공식 사이트에서 26/27 리프트 안내, 장비·의류·보호장비 요금을 확인했습니다.", {
    name: "휘닉스파크 렌탈샵 스노우밸리",
    url: "https://skirental.site/",
    sourceUrl: "https://skirental.site/price",
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "업체사이트", "장비의류", "리프트할인"]
  }),
  "phoenix-ace": verifiedShop(checkedAt)("Google 결과의 업체 공식 사이트와 저장된 장소의 상호·주소·전화가 일치합니다. 요금표의 시즌은 요청 기준으로 26/27에 분류했고 시간 매핑은 추정입니다.", {
    url: "https://xn--bj1bv3hs1ihwb9x6a2paz0kzqk.com/",
    sourceUrl: "https://xn--bj1bv3hs1ihwb9x6a2paz0kzqk.com/",
    liftTicketSalesAvailable: false,
    recommendationTags: ["26/27분류", "업체사이트", "요금매핑추정"]
  })
};
