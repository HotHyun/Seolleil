import { buildShopRentalRules, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";

const checkedAt = "2026-12-14";
const verify = verifiedShop(checkedAt);
const verify1217 = verifiedShop("2026-12-17");

export const wellihilliShopUpdates2627: Record<string, ShopUpdate> = {
  "wellihilli-official-rental": verify(
    "공식 26/27 장비·의류 렌탈 요금 확인(2026-12-14 재확인). 장비 풀세트 4시간 35,000원·7시간 40,000원·야간 30,000원, 의류 세트 4시간 25,000원·7시간 30,000원, 헬멧 일반 7,000원·10,000원·프리미엄 10,000원·13,000원.",
    {
      sourceUrl: "https://www.wellihillipark.com/home/guide/pay/snowpark",
      liftTicketSalesAvailable: true,
      recommendationTags: ["공식", "26/27확인", "리조트내"],
      lastCheckedAt: checkedAt
    }
  ),
  "wellihilli-ski911": verify(
    "2026-12-14 라이브 확인: 장비·의류 렌탈 가격표(이미지 형태)를 확인했다. 시즌 표기는 없으나 홈페이지 팝업이 '26/27 WINTER SEASON OPEN 2026.12.4'를 안내해 26/27 가격으로 반영했고 가격 규칙을 만들었다. 리프트 요금표는 '24/25 시즌'으로 구시즌이라 고정 리프트가는 만들지 않았다.",
    {
      url: "https://www.ski-911.com/",
      sourceUrl: "https://www.ski-911.com/",
      phone: "033-344-9119 / 010-7157-0595",
      liftTicketSalesAvailable: true,
      recommendationTags: ["26/27시즌", "리프트할인", "가격문의"],
      lastCheckedAt: checkedAt
    }
  ),
  "wellihilli-rocky": verify(
    "공식 사이트에서 26/27 시즌 장비·의류 안내를 확인했다. 시즌이 적히지 않은 요금표는 사용자 지침에 따라 26/27로 반영했으며, 사이트는 예약 전 시즌별 요금 변동을 확인하라고 안내한다.",
    {
      url: "https://rockyski.com/",
      sourceUrl: "https://rockyski.com/rental-ski-snowboard/",
      phone: "033-342-8768",
      liftTicketSalesAvailable: true,
      recommendationTags: ["26/27요금", "장비의류", "리프트할인"],
      lastCheckedAt: checkedAt
    }
  ),
  "wellihilli-daegwallyeong-sports": verify1217(
    "2026-12-17 HotHyun 전화 확인: 4시간권·7시간권만 판매한다. 4시간권은 의류·장비 각 20,000원, 리프트권 38,000원. 7시간권은 의류·장비 각 30,000원, 리프트권 49,500원. 이전 요금표의 8시간·1일권·프리미엄·보호장비 가격은 26/27로 확인되지 않아 26/27 표시·규칙에서 제외했다. Google 검색에서 연결된 대관령 사이트와 기존 대관령스포츠는 대표자·사업자등록번호·전화가 일치한다.",
    {
      url: "https://www.xn--sm2bt3aa575evwhklppsa38lhvm.com/",
      sourceUrl: "https://www.xn--sm2bt3aa575evwhklppsa38lhvm.com/rentalshop",
      phone: "033-344-2120 / 033-344-2121 / 010-2979-2716",
      liftTicketSalesAvailable: true,
      recommendationTags: ["26/27요금", "장비의류", "픽업배송"],
      lastCheckedAt: "2026-12-17"
    }
  ),
  "wellihilli-kk-15177973": verify(
    "용성레포츠 렌탈표는 시즌을 표시하지 않아 사용자 지침에 따라 26/27로 반영했다. 성인 장비·의류는 4시간 20,000원, 7시간 30,000원, 야간 20,000원이고 소인은 각각 18,000원, 27,000원, 18,000원이다. 부가세 포함 표기이며 리프트 할인은 날짜별 탄력 적용이라 고정 요금은 없다.",
    {
      url: "https://ysleports.co.kr/",
      sourceUrl: "https://ysleports.co.kr/rental/rental.php",
      phone: "033-342-4235 / 010-8866-2006",
      equipmentRentalAvailable: true,
      clothingRentalAvailable: true,
      liftTicketSalesAvailable: true,
      recommendationTags: ["26/27요금", "리프트판매", "부가세포함"],
      lastCheckedAt: checkedAt
    }
  )
};

const shortAndNight = { short: ["4h", "night"], long: ["7h"] } as const;

const wellihilliShopRates: ShopRates[] = [
  {
    shopId: "wellihilli-rocky",
    sourceName: "록키스키 장비 렌탈",
    sourceUrl: "https://rockyski.com/rental-ski-snowboard/",
    verificationNote: "요금표에 시즌 표기가 없어 사용자 지침에 따라 26/27로 반영했다. 기본 장비인 카빙스키·일반 보드의 4시간·7시간 요금을 사용했다. 야간 3.5시간은 4시간 대여가 적용되는 것으로 매핑했다.",
    equipment: { short: 20000, long: 25000 },
    slots: shortAndNight,
    hours: { short: "4시간", long: "7시간" },
    memo: "고급스키는 4시간 30,000원·7시간 50,000원, 인라인·숏스키는 20,000원·30,000원. 보드는 일반 20,000원·25,000원, 고급·알파인·해머는 30,000원·40,000원. 요금표는 예약 전 시즌별 변동과 재고 확인을 권한다."
  },
  {
    shopId: "wellihilli-rocky",
    sourceName: "록키스키 의류 렌탈",
    sourceUrl: "https://rockyski.com/rental-ski-wear/",
    verificationNote: "고급의류 4시간·7시간 가격을 대표 의류가로 반영했다. 요금표는 기존 제공 자료 기준이며 2026~2027 적용 가격을 예약 전 확인하라고 명시한다. 사용자 지침에 따라 26/27 가격으로 간주한다.",
    clothing: { short: 20000, long: 30000 },
    slots: shortAndNight,
    hours: { short: "4시간", long: "7시간" },
    memo: "고급의류 기준. 단품은 4시간 10,000원·7시간 15,000원, 고급스키복은 4시간 30,000~40,000원·7시간 40,000~50,000원, 소인의류는 4시간 10,000~15,000원·7시간 15,000원. 야간은 4시간 요금으로 매핑했다."
  },
  {
    shopId: "wellihilli-daegwallyeong-sports",
    sourceName: "대관령 장비·의류·리프트 렌탈",
    sourceUrl: "https://www.xn--sm2bt3aa575evwhklppsa38lhvm.com/rentalshop",
    checkedAt: "2026-12-17",
    verificationNote: "2026-12-17 HotHyun 전화 확인: 4시간권·7시간권만 판매한다. 장비·의류는 4시간 각 20,000원, 7시간 각 30,000원이고 리프트권은 4시간 38,000원, 7시간 49,500원이다. 이전 요금표의 8시간·1일권·프리미엄·보호장비 가격은 26/27로 확인되지 않아 26/27 규칙에서 제외했다(이전 표의 비고에는 23/24 리뉴얼 문구가 있었다). 야간권은 판매하지 않아 야간 규칙을 만들지 않았다.",
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 30000 },
    slots: { short: ["4h"], long: ["7h"] },
    hours: { short: "4시간", long: "7시간" },
    lift: {
      memo: "2026-12-17 HotHyun 전화 확인. 4시간권·7시간권만 판매한다.",
      prices: [
        { timeSlot: "4h", weekday: 38000, weekend: 38000 },
        { timeSlot: "7h", weekday: 49500, weekend: 49500 }
      ]
    },
    memo: "전화 확인 가격만 반영했다. 4시간권 장비·의류 각 20,000원, 리프트 38,000원. 7시간권 장비·의류 각 30,000원, 리프트 49,500원."
  },
  {
    shopId: "wellihilli-kk-15177973",
    sourceName: "용성레포츠 장비·의류 렌탈",
    sourceUrl: "https://ysleports.co.kr/rental/rental.php",
    verificationNote: "렌탈 요금표에 시즌 표기가 없어 사용자 지침에 따라 26/27로 반영했다. 표에 부가세 포함가로 표시되어 있어 가산하지 않았다. 장비·의류 모두 성인 4시간 20,000원·7시간 30,000원·야간 20,000원이며 소인은 각각 18,000원·27,000원·18,000원이다.",
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 30000 },
    slots: { short: ["4h"], long: ["7h"] },
    hours: { short: "4시간", long: "7시간" },
    memo: "성인 기준 대표가. 소인 가격은 성인보다 낮으며 세부 값은 verificationNote에 적었다. 사이트는 리프트 판매도 안내하지만 할인율은 날짜별 탄력 적용이라 고정가를 만들지 않았다."
  },
  {
    shopId: "wellihilli-kk-15177973",
    sourceName: "용성레포츠 야간 장비·의류 렌탈",
    sourceUrl: "https://ysleports.co.kr/rental/rental.php",
    verificationNote: "렌탈 요금표의 야간 권종은 3.5시간이며 성인 장비·의류 20,000원, 소인 18,000원이다. 시즌 미표기 가격은 사용자 지침에 따라 26/27로 반영했고 부가세 포함가라 가산하지 않았다.",
    equipment: { short: 20000 },
    clothing: { short: 20000 },
    slots: { short: ["night"], long: [] },
    hours: { short: "야간 3.5시간", long: "" }
  },
  {
    shopId: "wellihilli-ski911",
    sourceName: "스키911 장비·의류 렌탈",
    sourceUrl: "https://www.ski-911.com/",
    verificationNote: "2026-12-14 라이브 확인: 렌탈 가격표는 이미지 형태이며 시즌 표기는 없으나 홈페이지 팝업이 '26/27 WINTER SEASON OPEN 2026.12.4'를 안내해 26/27 가격으로 반영했다. 장비 세트 대인 4시간 20,000원·7시간 30,000원, 소인 17,000원·25,000원(5~12세)이다. 의류 세트 대인 4시간 20,000원·7시간 20,000원, 소인 17,000원·17,000원이다. 리프트 요금표는 '24/25 시즌'으로 구시즌(4시간 73,000원·62,000원)이라 고정 리프트가는 만들지 않았다.",
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 20000 },
    hours: { short: "4시간", long: "7시간" },
    memo: "장비·의류 세트 기준. 단품은 대인 4시간 12,000원·7시간 18,000원. 2일·3일·4일 세트(장비 40,000·50,000·60,000원, 의류 동일)는 시간권 슬롯에 맞지 않아 넣지 않았다. 프리미엄 표도 있으나 4일 플레이트 40,000원이 3일 90,000원과 맞지 않아(오타로 보임) 반영하지 않았다. 리프트 할인 40~60% 문구만 있고 확정 금액은 없다."
  }
];

export const wellihilliShopRentalRules2627 = buildShopRentalRules({
  resortId: "wellihilli",
  checkedAt,
  slots: { short: ["4h"], long: ["7h"] },
  shops: wellihilliShopRates
});
