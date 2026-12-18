import { buildShopRentalRules, flat, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";

const checkedAt = "2026-12-14";

const shopRates: ShopRates[] = [
  {
    shopId: "elysian-vision",
    sourceName: "비젼 스키샵 2026/2027 시즌 요금표",
    sourceUrl: "https://gcvision.co.kr/pricing",
    verificationNote: "가격표의 '2026 / 2027 SEASON PRICE LIST'와 하단 '2026 / 2027 WINTER SEASON'을 확인(2026-12-14). 기본 장비 세트와 일반 의류는 각각 3~4시간 10,000원, 6시간 15,000원.",
    hours: { short: "3~4시간", long: "6시간" },
    slots: { short: ["3h", "4h"], long: ["6h"] },
    equipment: { short: 10000, long: 15000 },
    clothing: { short: 10000, long: 15000 },
    helmet: flat(5000),
    protective: flat(5000),
    memo: "3~4시간은 반납 여유 1시간 포함. 헬멧·보호대는 각 시간 구분 없이 5,000원. 기간 한정 리프트 패키지 특가는 대표가에서 제외했다. 별도 부가세 표기는 없다."
  },
  {
    shopId: "elysian-star",
    sourceName: "스타렌탈샵 종일 장비·의류 요금표",
    sourceUrl: "https://www.gcstar.kr/%EB%8B%A8%ED%92%88%EB%A0%8C%ED%83%88%EC%9A%94%EA%B8%88",
    verificationNote: "업체 사이트의 종일 요금표에서 스키·보드 장비 각 10,000원, 의류 10,000원, 고글·보호대·헬멧 각 5,000원을 확인(2026-12-14). 표에 시즌 미표기라 사용자 기준에 따라 26/27로 처리.",
    anyTime: true,
    equipment: { short: 10000 },
    clothing: { short: 10000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    memo: "점프수트는 30,000원. 12/01~12/18 및 12/19~02/28의 리프트 패키지는 시간 한정 특가이고 부가세 별도라 대표가에서 제외했다."
  },
  {
    shopId: "elysian-canada",
    sourceName: "캐나다스키 2026 시즌 렌탈 요금표",
    sourceUrl: "https://xn--910bp7bvxxzsldqc.com/rental",
    verificationNote: "업체 렌탈 안내의 '2026 SEASON' 표와 고급 장비·의류 4시간 10,000원, 6시간 15,000원을 확인(2026-12-14). 사이트에 26/27 표기가 없어 사용자 기준에 따라 26/27로 처리.",
    hours: { short: "4시간", long: "6시간" },
    slots: { short: ["4h"], long: ["6h"] },
    equipment: { short: 10000, long: 15000 },
    clothing: { short: 10000, long: 15000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    memo: "요금표는 고급 장비·고급 의류 기준이며 3시간 가격은 없다. 프리미엄 바이저(헬멧·고글)는 종일 15,000원으로 별도 표기되어 일반 헬멧·고글 가격과 구분했다."
  },
  {
    shopId: "elysian-kk-1381558584",
    sourceName: "엘리시안강촌 렌탈샵 K2 단품렌탈 요금",
    sourceUrl: "https://xn--k2-9t1ih90bn3b14rlkdzpg7mb885brvj.com/default/product/product_3.php",
    verificationNote: "업체 첫 화면의 '26/27 신상 장비·의류'와 단품 표를 확인(2026-12-14). 단품 표는 시즌 미표기라 사용자 기준에 따라 26/27로 처리. 일반 스키·보드 장비 2~4시간 20,000원·5~7시간 25,000원, BASIC 의류 15,000원·20,000원.",
    hours: { short: "2~4시간", long: "5~7시간" },
    slots: { short: ["3h", "4h"], long: ["6h"] },
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 15000, long: 20000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    memo: "일반 헬멧·고글·보호대는 2~4시간·5~7시간 각 5,000원, 24시간은 10,000원이다. 신상/프리미엄 의류와 바이저헬멧은 별도 고가 요금. 업체 페이지의 리프트+장비 상품은 25/26으로 표기되어 있어 과거 요금으로만 문서에 기록하고 현재 대표가에는 넣지 않았다."
  },
  {
    shopId: "elysian-worldski",
    sourceName: "월드스키 리프트권+장비 패키지 계산기",
    sourceUrl: "https://www.gwski.co.kr/package",
    verificationNote: "업체 계산기 가격 마스터(/api/home-pricing, 2026-12-17 생성)와 견적 API(/api/home-quote) 확인(2026-12-18). 대인·학생·소인 3·4·6시간 리프트+장비 패키지와 리프트 단독 가격을 비수기·성수기·주중·주말별로 확인했다. 시즌 달력: 비수기 2026-11-28~12-18, 성수기 2026-12-19~2027-03-07, 비수기(3/8~) 2027-03-08~03-31. 상시 예약 할인 2,000원/인은 견적에서 별도 할인 행으로 확인돼 대표가에 반영하고 정상가를 listPrice로 남겼다(리프트 단독은 예약 할인 미적용 확인). 12월 비수기 오픈 기념 −3,000원 한정 할인은 마스터 가격에 없고 대표가에서 제외한다.",
    checkedAt: "2026-12-18",
    lift: [
      {
        memo: "리프트 단독 판매가(공식 정상가 대비 할인가). 예약 할인은 적용되지 않는다(견적 확인: 예약 할인 0원).",
        period: { key: "offseason", label: "비수기", validFrom: "2026-11-28", validTo: "2026-12-18" },
        prices: [
          { timeSlot: "3h", weekday: [42000, 70000], weekend: [51600, 86000], childWeekday: [34200, 57000], childWeekend: [41400, 69000] },
          { timeSlot: "4h", weekday: [45000, 75000], weekend: [54600, 91000], childWeekday: [36600, 61000], childWeekend: [43800, 73000] },
          { timeSlot: "6h", weekday: [51000, 85000], weekend: [60600, 101000], childWeekday: [41400, 69000], childWeekend: [48600, 81000] }
        ]
      },
      {
        memo: "리프트 단독 판매가(공식 정상가 대비 할인가). 예약 할인은 적용되지 않는다.",
        period: { key: "peak", label: "성수기", validFrom: "2026-12-19", validTo: "2027-03-07" },
        prices: [
          { timeSlot: "3h", weekday: [42000, 70000], weekend: [51000, 86000], childWeekday: [33500, 57000], childWeekend: [41000, 69000] },
          { timeSlot: "4h", weekday: [45000, 75000], weekend: [54000, 91000], childWeekday: [36500, 61000], childWeekend: [44000, 73000] },
          { timeSlot: "6h", weekday: [51000, 85000], weekend: [60000, 101000], childWeekday: [42500, 69000], childWeekend: [50000, 81000] }
        ]
      },
      {
        memo: "리프트 단독 판매가(공식 정상가 대비 할인가). 3/8~ 비수기 가격은 11~12월 비수기와 동일하다(2027-03-09 견적 확인).",
        period: { key: "offseason-late", label: "비수기(3/8~)", validFrom: "2027-03-08", validTo: "2027-03-31" },
        prices: [
          { timeSlot: "3h", weekday: [42000, 70000], weekend: [51600, 86000], childWeekday: [34200, 57000], childWeekend: [41400, 69000] },
          { timeSlot: "4h", weekday: [45000, 75000], weekend: [54600, 91000], childWeekday: [36600, 61000], childWeekend: [43800, 73000] },
          { timeSlot: "6h", weekday: [51000, 85000], weekend: [60600, 101000], childWeekday: [41400, 69000], childWeekend: [48600, 81000] }
        ]
      }
    ],
    liftPackage: [
      {
        key: "offseason",
        includesClothing: false,
        memo: "비수기 평일·주말 요금. 상시 예약가 2,000원 할인은 정상가와 함께 표시하고, 비수기 오픈 기념 한정 3,000원 할인은 대표가에서 제외했다. 학생(중·고·대학생·군인) 가격은 모델에 학생 구분이 없어 메모에만 둔다: 주중 48,300·51,000·61,400원, 주말 56,900·59,600·70,000원(3·4·6시간, 정상가 기준, 예약 시 1인 2,000원 할인).",
        period: { label: "비수기", validFrom: "2026-11-28", validTo: "2026-12-18" },
        prices: [
          { timeSlot: "3h", weekday: [47800, 49800], weekend: [56400, 58400], childWeekday: [41300, 43300], childWeekend: [47900, 49900] },
          { timeSlot: "4h", weekday: [50500, 52500], weekend: [59100, 61100], childWeekday: [43500, 45500], childWeekend: [50100, 52100] },
          { timeSlot: "6h", weekday: [60900, 62900], weekend: [69500, 71500], childWeekday: [52900, 54900], childWeekend: [59500, 61500] }
        ]
      },
      {
        key: "peak",
        includesClothing: false,
        memo: "성수기 평일·주말 상시 예약가 2,000원 할인을 반영했다. 의류는 포함되지 않는다. 학생 가격(메모만): 주중 52,500·55,500·61,500원, 주말 61,500·64,500·70,500원(3·4·6시간, 정상가 기준, 예약 시 1인 2,000원 할인). 야간/심야 패키지는 계산기 마스터에 있으나(야간 4시간 33,000·38,000원, 심야 3시간 30,000원) 페이지 안내상 '야간권 출시 예정'이라 판매 미확인 — 규칙으로 만들지 않고 메모만 남긴다.",
        period: { label: "성수기", validFrom: "2026-12-19", validTo: "2027-03-07" },
        prices: [
          { timeSlot: "3h", weekday: [52000, 54000], weekend: [61000, 63000], childWeekday: [43500, 45500], childWeekend: [51000, 53000] },
          { timeSlot: "4h", weekday: [55000, 57000], weekend: [64000, 66000], childWeekday: [46500, 48500], childWeekend: [54000, 56000] },
          { timeSlot: "6h", weekday: [61000, 63000], weekend: [70000, 72000], childWeekday: [52500, 54500], childWeekend: [60000, 62000] }
        ]
      },
      {
        key: "offseason-late",
        includesClothing: false,
        memo: "비수기(3/8~) 평일·주말 요금. 11~12월 비수기와 동일 가격이다(2027-03-09 견적 확인). 학생 가격(메모만): 비수기와 동일하다.",
        period: { label: "비수기(3/8~)", validFrom: "2027-03-08", validTo: "2027-03-31" },
        prices: [
          { timeSlot: "3h", weekday: [47800, 49800], weekend: [56400, 58400], childWeekday: [41300, 43300], childWeekend: [47900, 49900] },
          { timeSlot: "4h", weekday: [50500, 52500], weekend: [59100, 61100], childWeekday: [43500, 45500], childWeekend: [50100, 52100] },
          { timeSlot: "6h", weekday: [60900, 62900], weekend: [69500, 71500], childWeekday: [52900, 54900], childWeekend: [59500, 61500] }
        ]
      }
    ],
    memo: "패키지는 리프트+장비만 포함한다. 의류는 현장 선택·현장 결제로 예약 금액에 들어가지 않아 규칙으로 만들지 않고 가격만 메모한다: 일반 의류 10,000원·어반그레이 20,000원·점프슈트 30,000원(상의/하의 한 장 일반 7,000원·어반그레이 13,000원, 시간 무관, FAQ 기준). 장비 변경비는 마스터 기준 매장장비 10,000원·숏스키 18,000원·인라인/해머데크 28,000원(메모만). 일부 날짜의 비수기 오픈 할인은 한정 특가라 대표가에 포함하지 않았다."
  }
];

export const elysianShopRentalRules2627 = buildShopRentalRules({
  resortId: "elysian",
  checkedAt,
  slots: { short: ["3h", "4h"], long: ["6h"] },
  shops: shopRates
});

const verified = verifiedShop(checkedAt);

export const elysianShopUpdates2627: Record<string, ShopUpdate> = {
  "elysian-official-rental": verified("공식 26/27 장비·의류·헬멧 렌탈 요금 확인(2026-12-14 재확인). 장비 풀세트 4시간 이하 33,000원·초과 38,000원, 의류 세트 4시간 이하 25,000원·초과 30,000원, 헬멧 5,000원·8,000원.", {
    sourceUrl: "https://www.elysian.co.kr/about-gangchon/ski", liftTicketSalesAvailable: true, recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "elysian-vision": verified("업체 사이트에서 26/27 장비·일반 의류·헬멧·보호대 요금을 확인했습니다. 한정 리프트 패키지 특가는 대표가에 넣지 않았습니다.", {
    url: "https://gcvision.co.kr/",
    sourceUrl: "https://gcvision.co.kr/pricing",
    recommendationTags: ["26/27확인", "의류", "보호장구"]
  }),
  "elysian-star": verified("업체 사이트의 종일 장비·의류 요금표를 확인했습니다. 시즌 표기는 없어 사용자 기준에 따라 26/27로 반영하고, 시간 한정 패키지 특가는 제외했습니다.", {
    url: "https://www.gcstar.kr/",
    sourceUrl: "https://www.gcstar.kr/%EB%8B%A8%ED%92%88%EB%A0%8C%ED%83%88%EC%9A%94%EA%B8%88",
    recommendationTags: ["26/27확인", "종일렌탈", "픽업"]
  }),
  "elysian-canada": verified("업체 사이트에 '2026 SEASON'으로 표시된 고급 장비·의류 요금표를 확인했습니다. 사이트의 시즌 표기가 연도형이라 사용자 기준에 따라 26/27로 처리했습니다.", {
    url: "https://xn--910bp7bvxxzsldqc.com/",
    sourceUrl: "https://xn--910bp7bvxxzsldqc.com/rental",
    recommendationTags: ["26/27확인", "고급장비", "의류"]
  }),
  "elysian-kk-1381558584": verified("K2 업체 사이트에서 26/27 신상 장비·의류 안내와 단품 요금을 확인했습니다. 25/26으로 표시된 과거 패키지는 현재 가격 규칙에 넣지 않았습니다.", {
    url: "https://xn--k2-9t1ih90bn3b14rlkdzpg7mb885brvj.com/default/",
    sourceUrl: "https://xn--k2-9t1ih90bn3b14rlkdzpg7mb885brvj.com/default/product/product_3.php",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트패키지", "장비", "의류"]
  }),
  "elysian-worldski": verified("업체 계산기의 비수기·성수기·비수기(3/8~) 평일·주말 리프트+장비 예약가와 리프트 단독 판매가를 확인했습니다. 대인·소인 가격을 규칙으로 반영했고 학생 가격은 모델에 구분이 없어 메모만 남겼습니다. 시즌 표기가 없어 사용자 기준에 따라 26/27로 처리했고, 비수기 한정 할인은 제외했습니다.", {
    url: "https://www.gwski.co.kr/",
    sourceUrl: "https://www.gwski.co.kr/package",
    phone: "033-263-0075 / 010-2611-8360",
    lastCheckedAt: "2026-12-18",
    recommendationTags: ["26/27확인", "리프트패키지", "픽업"]
  })
};
