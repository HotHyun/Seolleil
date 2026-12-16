import { buildShopRentalRules, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule } from "@/lib/types";

// 오크밸리 외부 렌탈샵 26/27 요금(2026-12-14 재확인).
// 26/27 표기가 확인된 전진스키·강윤정프로 2곳만 26/27 가격으로 넣었다.
// 나머지 6곳(넌스키난보드·몽스키·더 잘타짐·SNB·마루스키·스키타는야옹이)은 26/27 표기가 없어 목록만 유지한다(조사 필요).
// 1타임은 오전·오후·야간 중 1개 시간권(4시간), 2타임은 2개 시간권(복합 8시간)에 대응한다.

const checkedAt = "2026-12-14";

const shopRates: ShopRates[] = [
  {
    shopId: "oakvalley-advance",
    sourceName: "전진스키 26/27 렌탈요금",
    sourceUrl: "https://smartstore.naver.com/junjinski",
    verificationNote: "네이버 스마트스토어 상품명·가격 기준. '26/27 오크밸리 렌탈샵 전진스키 올인원 강습 패키지 1:1 이용권' 상품(유효 2026.12.17~2027.02.21) 확인.",
    equipment: { short: 15000 },
    clothing: { short: 25000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    lift: [
      {
        memo: "샵 판매 1타임 리프트권 40,000원. 공식 정가 66,000원 대비 제휴가로 보이며, 단독 구매 조건은 페이지에 명시 없음.",
        prices: [
          { timeSlot: "4h", weekday: [40000, 66000], weekend: [40000, 66000] }
        ]
      }
    ],
    memo: "헬멧·고글·보호대는 중 택1 5,000원. 새 의류 단일권 25,000원, 의류+장비 모두새것 1타임 묶음 30,000원. 1타임리프트 패키지(리프트+새의류+스키or보드) 60,000원, 복합리프트권 패키지 92,000원, 강습 1:2 PKG 340,000원·1:3 PKG 210,000원."
  },
  {
    shopId: "oakvalley-kang-pro",
    sourceName: "강윤정프로 렌탈샵 26/27 렌탈요금",
    sourceUrl: "https://smartstore.naver.com/kangproshop",
    verificationNote: "네이버 스마트스토어 상품 설명에 '26/27 인스테이 신상 의류 120벌 신상 교체', '26/27 아동스키 살로몬 신상스키로 전량 교체' 명시. 11st 상품(3186826025)은 판매 종료라 가격 없음.",
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "바이저헬멧 +15,000원. 1타임은 오전/오후/야간 중 택1, 2타임은 오전+오후/오후+야간 중 택1. 강습권 150,000원. 리프트권은 '매장에서 당일 구매 가능(최저가)'이라고만 적혀 있어 가격 미게시."
  }
];

export const oakvalleyShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "oakvalley",
  checkedAt,
  slots: { short: ["4h", "night"], long: ["full_day"] },
  shops: shopRates
});

const verified = verifiedShop(checkedAt);

export const oakvalleyShopUpdates2627: Record<string, ShopUpdate> = {
  "oakvalley-official-rental": verified("공식 26/27 장비 렌탈 요금 확인(2026-12-14 재확인). 단일 4시간 28,000원·복합 주간 8시간 35,000원. 의류 렌탈 가격은 공식 페이지에 없어요.", {
    sourceUrl: "https://oakvalley.co.kr/ski/introduction/charge-info", liftTicketSalesAvailable: true, recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "oakvalley-advance": verified("26/27 장비·의류·보호구 가격과 1타임 리프트권 가격 확인.", { url: "https://smartstore.naver.com/junjinski", sourceUrl: "https://smartstore.naver.com/junjinski", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트권"] }),
  "oakvalley-kang-pro": verified("26/27 장비·의류·보호구 가격 확인.", { url: "https://smartstore.naver.com/kangproshop", sourceUrl: "https://smartstore.naver.com/kangproshop", clothingRentalAvailable: true, recommendationTags: ["26/27확인", "의류"] })
};
