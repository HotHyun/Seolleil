import { buildShopRentalRules, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule } from "@/lib/types";

// 오크밸리 외부 렌탈샵 26/27 요금.
// 26/27 확인된 6곳(전진스키·강윤정프로 2026-12-14, 넌스키난보드·더 잘타짐·SNB·스키타는야옹이 2026-12-18 HotHyun 제공 노트·스크린샷)을
// 26/27 가격으로 넣었다. 몽스키·마루스키는 2026-12-18 HotHyun 결정으로 렌탈샵 목록에서 제외한다(가격이 25/26에 멈춰 있음 / 강습 위주).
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
    checkedAt: "2026-12-18",
    memo: "바이저헬멧 +15,000원. 1타임은 오전/오후/야간 중 택1, 2타임은 오전+오후/오후+야간 중 택1. 강습권 150,000원. 리프트권은 '최저가 보장'만 명시하고 가격은 미게시 — 리프트권 가격을 넣지 않음(2026-12-18 HotHyun 확인)."
  },
  {
    shopId: "oakvalley-ski1004",
    sourceName: "넌스키난보드 26/27 렌탈 요금",
    sourceUrl: "https://ski1004.com/",
    checkedAt: "2026-12-18",
    verificationNote: "업체 요금 안내 페이지 기준. 2026-12-18 HotHyun 제공 스크린샷으로 26/27 확인(12/10 조사 때는 시즌 표기가 없어 미반영). 모든 렌탈 요금은 1타임 기준. 이용 시간대별 타임 구분은 예약 문의 시 안내. 리프트권 가격은 표기 없음.",
    hours: { short: "1타임", long: "2타임" },
    equipment: { short: 15000 },
    clothing: { short: 15000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "장갑·마스크·모자 등 소모품은 매장에서 구입."
  },
  {
    shopId: "oakvalley-better-ski",
    sourceName: "더 잘타짐 네이버 예약 26/27 렌탈 요금",
    sourceUrl: "https://nol.yanolja.com/recommend/list?display=DOMESTIC_STAY_PDP___LEISURE&itemId=1000103984&itemType=DOMESTIC_STAY",
    checkedAt: "2026-12-18",
    verificationNote: "2026-12-18 HotHyun 제공 노트(네이버 예약 가격 확인) 기준. 1타임은 단일권(오전 09:00~13:00·오후 13:00~17:00·야간 18:30~22:00/주말 23:00 중 택1, 3.5~4.5시간)이라 오크밸리 4h 슬롯에, 2타임은 복합권(주간권 09:00~17:00 또는 오야권 13:00~22:00/주말 23:00 중 택1, 7.5~8.5시간)이라 full_day 슬롯에 매핑했다. 스키·보드 공통, 대인·소인 공통, 이용 당일 정비 완료 보증. 취소선 가격은 예약 페이지 표기 정상가.",
    hours: { short: "1타임", long: "2타임" },
    equipment: { short: [15000, 20000], long: [20000, 35000] },
    clothing: { short: [15000, 20000], long: [20000, 35000] },
    helmet: { short: [5000, 10000] },
    goggles: { short: [5000, 10000] },
    protective: { short: [5000, 10000] },
    liftPackage: [
      {
        key: "full",
        includesClothing: true,
        memo: "장비+의류+리프트 패키지. 1타임 60,000원(정상가 120,000원), 2타임 77,000원(정상가 154,000원).",
        prices: [
          { timeSlot: "4h", weekday: [60000, 120000], weekend: [60000, 120000] },
          { timeSlot: "full_day", weekday: [77000, 154000], weekend: [77000, 154000] }
        ]
      },
      {
        key: "equip",
        includesClothing: false,
        memo: "장비+리프트 패키지. 1타임 45,000원(정상가 90,000원), 2타임 57,000원(정상가 114,000원).",
        prices: [
          { timeSlot: "4h", weekday: [45000, 90000], weekend: [45000, 90000] },
          { timeSlot: "full_day", weekday: [57000, 114000], weekend: [57000, 114000] }
        ]
      }
    ],
    memo: "의류+리프트 패키지(1타임 45,000원·2타임 57,000원)는 리프트+의류만 묶는 모델이 없어 메모에만 둔다. 장비+의류 묶음(1타임 30,000원·2타임 40,000원)은 장비·의류 별도 대여 합계와 같아 합산 규칙으로 보여 준다. 고글·헬멧·보호대는 이용 당일 1타임 기준 5,000원, 한정수량 예약 필수."
  },
  {
    shopId: "oakvalley-snb",
    sourceName: "SNB 스키보드 렌탈샵 26/27 렌탈 요금",
    sourceUrl: "https://nol.yanolja.com/recommend/list?display=DOMESTIC_STAY_PDP___LEISURE&itemId=1000103984&itemType=DOMESTIC_STAY",
    checkedAt: "2026-12-18",
    verificationNote: "2026-12-18 HotHyun 제공 스크린샷 2장으로 26/27 확인. 1타임은 단일권, 2타임은 복합권에 대응해 오크밸리 4h/full_day 슬롯에 매핑했다.",
    hours: { short: "1타임", long: "2타임" },
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    lift: {
      memo: "리프트권 할인금액(현금 기준가). 단일권 30,000원, 복합권 40,000원. 샵 표기 정상가 단일 58,000원·복합 78,000원(51% 할인 표기). 단일권은 오전 09:00~13:00·오후 13:00~17:00(4시간)·야간 18:30~22:00(주중 3.5시간)/23:30(주말 5시간) 중 택1, 복합권은 주간 09:00~17:00(8시간)·오야 13:00~22:00(주중 7.5시간)/23:30(주말 9시간) 중 택1. 공식 정상가는 단일 66,000원·복합 80,000원.",
      prices: [
        { timeSlot: "4h", weekday: [30000, 66000], weekend: [30000, 66000] },
        { timeSlot: "full_day", weekday: [40000, 80000], weekend: [40000, 80000] }
      ]
    },
    memo: "숏스키 20,000원(2타임 25,000원), 스키에이트 25,000원(2타임 30,000원)은 별도 품목이라 메모에만 둔다. 기타(헬멧·고글·엉덩이 보호대)는 1일 기준 5,000원."
  },
  {
    shopId: "oakvalley-cat-ski",
    sourceName: "스키타는야옹이 렌탈가격 정보",
    sourceUrl: "https://pandarank.net/contents/695b442dde98049214e605c0",
    checkedAt: "2026-12-18",
    verificationNote: "2026-12-18 HotHyun 제공 스크린샷(JPEG 요금표)으로 26/27 확인. 1타임은 단일권(오전/오후/야간), 2타임은 복합권(주간/오야)에 대응해 오크밸리 4h/full_day 슬롯에 매핑했다. 리프트권은 요금표에 없어 넣지 않았다.",
    hours: { short: "1타임", long: "2타임" },
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    helmet: { short: 5000, long: 5000 },
    goggles: { short: 5000, long: 5000 },
    protective: { short: 5000, long: 5000 },
    memo: "가격정찰제 매장. 인라인스키(메탈) 20,000원(2타임 25,000원), 인라인스키(크루즈) 25,000원(2타임 30,000원), 스키전용웨어 25,000원(2타임 30,000원), 바이저헬멧 10,000원(2타임 15,000원)은 별도 품목이라 메모에만 둔다. 리프트권은 판매하지 않음."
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
  "oakvalley-kang-pro": verified("26/27 장비·의류·보호구 가격 확인. 리프트권은 '최저가 보장'만 명시하고 가격 미게시(2026-12-18 HotHyun 확인).", { url: "https://smartstore.naver.com/kangproshop", sourceUrl: "https://smartstore.naver.com/kangproshop", clothingRentalAvailable: true, lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "의류"] }),
  "oakvalley-ski1004": verified("26/27 장비·의류·보호구 가격 확인(2026-12-18 HotHyun 제공 스크린샷). 리프트권 가격은 표기 없음.", { url: "https://ski1004.com/", sourceUrl: "https://ski1004.com/", clothingRentalAvailable: true, liftTicketSalesAvailable: false, lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "의류"] }),
  "oakvalley-better-ski": verified("26/27 장비·의류·보호구 가격과 리프트 포함 패키지 가격 확인(2026-12-18 HotHyun 제공 노트, 네이버 예약).", { sourceUrl: "https://nol.yanolja.com/recommend/list?display=DOMESTIC_STAY_PDP___LEISURE&itemId=1000103984&itemType=DOMESTIC_STAY", clothingRentalAvailable: true, liftTicketSalesAvailable: true, lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "의류", "리프트권"] }),
  "oakvalley-snb": verified("26/27 장비·의류·보호구 가격과 리프트권 할인가 확인(2026-12-18 HotHyun 제공 스크린샷 2장).", { sourceUrl: "https://nol.yanolja.com/recommend/list?display=DOMESTIC_STAY_PDP___LEISURE&itemId=1000103984&itemType=DOMESTIC_STAY", clothingRentalAvailable: true, liftTicketSalesAvailable: true, lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "의류", "리프트권"] }),
  "oakvalley-cat-ski": verified("26/27 장비·의류·보호구 가격 확인(2026-12-18 HotHyun 제공 스크린샷). 리프트권은 판매하지 않음.", { sourceUrl: "https://pandarank.net/contents/695b442dde98049214e605c0", clothingRentalAvailable: true, liftTicketSalesAvailable: false, lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "의류"] }),
  "oakvalley-mongski": {
    serviceNote: "26/27 렌탈샵 목록에서 제외(2026-12-18 HotHyun 결정: 가격이 25/26에 멈춰 있고 현재 강습만 진행). 25/26 가격은 조사 문서에만 유지한다.",
    lastCheckedAt: "2026-12-18"
  },
  "oakvalley-maru": {
    serviceNote: "26/27 렌탈샵 목록에서 제외(2026-12-18 HotHyun 결정: 강습 위주). 25/26 정보는 조사 문서에만 유지한다.",
    lastCheckedAt: "2026-12-18"
  }
};
