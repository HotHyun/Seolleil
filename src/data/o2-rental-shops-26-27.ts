import { buildShopRentalRules, flat, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, RentalShop } from "@/lib/types";

// 오투리조트 고객도 이용 가능한 외부 렌탈샵 요금(2026-12-12 확인).
// 오투 공식 판매권은 4시간·야간·주간권이다. 요금표에 없는 7시간은 별도 매핑하지 않는다.

const checkedAt = "2026-12-14";

const shopRates: ShopRates[] = [
  {
    shopId: "o2-woorihigh1",
    sourceName: "우리하이원스키샵 오투리조트 렌탈",
    sourceUrl: "https://woorihigh1.kr/rental/equipment",
    verificationNote: "26/27 오투 이용 공지와 장비 요금표를 확인했다(2026-12-14). 요금표에 시즌 표시는 없어 사용자가 지정한 기준에 따라 26/27로 분류했다. 오투까지 운송·현장 전달은 사전 협의가 필요하다.",
    slots: { short: ["4h", "night"], long: ["full_day"] },
    hours: { short: "3~4시간", long: "종일" },
    equipment: { short: 15000, long: 25000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    memo: "일반 장비 기준. 요금표는 3·4시간 15,000원, 7시간 20,000원, 종일 25,000원이다. 하이원 정상요금 비교 열은 샵 정상가가 아니므로 정가로 저장하지 않았다. 보호장구 1일 기준: 헬멧·고글·보호대 각 5,000원, 캐릭터헬멧·캐릭터보호대·바이저헬멧 각 15,000원. 오투 운송·현장 전달은 사전 협의 필요."
  },
  {
    shopId: "o2-woorihigh1",
    sourceName: "우리하이원스키샵 오투리조트 의류 렌탈",
    sourceUrl: "https://woorihigh1.kr/rental/suit",
    verificationNote: "업체의 26/27 시즌 의류 라인업과 1일 의류 요금표를 확인했다(2026-12-14). 기본라인 성인·아동 15,000원을 반영했다. 오투까지 운송·현장 전달은 사전 협의가 필요하다.",
    anyTime: true,
    clothing: flat(15000),
    memo: "1일 기본라인 기준(성인·아동 15,000원). 시그니처라인은 성인 30,000원·아동 20,000원, 리미티드라인은 성인 40,000원·아동 30,000원이다."
  }
];

export const o2ShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "o2",
  checkedAt,
  slots: { short: ["4h", "night"], long: ["full_day"] },
  shops: shopRates
});

const verified = verifiedShop(checkedAt);

export const o2ShopUpdates2627: Record<string, ShopUpdate> = {
  "o2-official-rental": verified("공식 렌탈/리프트 요금표의 일반 렌탈가를 확인했다. 페이지에 시즌 표시는 없지만 사용자 기준에 따라 26/27로 분류했으며, 별도 의류 요금표와 주간 요금이 달라 리프트 요금표의 26,000원을 적용했다.", {
    sourceUrl: "https://www.o2resort.com/new_m/totalPrice_skiLift.jsp",
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    liftTicketSalesAvailable: true,
    recommendationTags: ["공식", "26/27확인", "리프트", "렌탈"]
  }),
  "o2-woorihigh1": verified("26/27 오투리조트 이용 안내와 장비·의류 가격표를 확인했다. 오투까지 장비 운송·현장 전달은 별도 사전 협의가 필요하며, 오투용 리프트권 가격은 확인되지 않았다.", {
    url: "https://woorihigh1.kr/",
    sourceUrl: "https://woorihigh1.kr/guide/notice_view?idx=33",
    phone: "033-591-5330 / 010-2504-5335",
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: true,
    liftTicketSalesAvailable: false,
    recommendationTags: ["26/27확인", "장비", "의류", "오투사전협의"]
  })
};

export const o2AddedRentalShops: RentalShop[] = [
  {
    id: "o2-woorihigh1",
    resortId: "o2",
    name: "우리하이원스키샵",
    url: "https://woorihigh1.kr/",
    mapLinks: { kakao: "https://place.map.kakao.com/1274154187" },
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: true,
    liftTicketSalesAvailable: false,
    address: "강원특별자치도 정선군 고한읍 물한리길 16-5",
    phone: "033-591-5330 / 010-2504-5335",
    // High1에 이미 등록된 동일 업체의 카카오 장소·좌표를 재사용한다. 오투까지 전달은 별도 협의 조건이다.
    latitude: 37.210823507829,
    longitude: 128.836779642143,
    kakaoPlaceId: "1274154187",
    locationSource: "place_search",
    locationCheckedAt: "2026-11-19",
    sourceUrl: "https://woorihigh1.kr/guide/notice_view?idx=33",
    lastCheckedAt: checkedAt
  }
];
