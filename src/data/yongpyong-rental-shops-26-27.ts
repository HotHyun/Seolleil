import { buildShopRentalRules, verifiedShop, type Price, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, TimeSlot } from "@/lib/types";

// 사용자 제공 요금표와 업체 사이트를 바탕으로 정리(2026-12-12), 2026-12-14 라이브 재확인.
// 2026-12-17 HotHyun 제공 용평 노트(공식 의류·할인표 스크린샷, 화이트스포츠, 스키존 요금표, AVIF 리프트표)로
// 레인보우 올인원 맨몸 패키지와 스키존 올인원 풀패키지를 묶음상품으로 추가했다.
// 사용자 제공 값은 26/27 용평 조사 자료로 확인한 것으로 취급했다. 표에 시즌명이 없는 항목은 그 사실을 verificationNote에 남긴다.
const checkedAt = "2026-12-14";
const seasonFrom = "2026-11-22";
const seasonTo = "2027-03-31";

type TierRow = {
  timeSlot: TimeSlot;
  hours: string;
  equipment?: Price;
  clothing?: Price;
  helmet?: Price;
  goggles?: Price;
  protective?: Price;
};

function tierRows(
  shopId: string,
  sourceName: string,
  sourceUrl: string,
  verificationNote: string,
  rows: TierRow[],
  memo?: string
): ShopRates[] {
  return rows.map(row => ({
    shopId,
    sourceName,
    sourceUrl,
    verificationNote,
    memo,
    slots: { short: [row.timeSlot], long: [] },
    hours: { short: row.hours, long: row.hours },
    ...(row.equipment !== undefined ? { equipment: { short: row.equipment } } : {}),
    ...(row.clothing !== undefined ? { clothing: { short: row.clothing } } : {}),
    ...(row.helmet !== undefined ? { helmet: { short: row.helmet } } : {}),
    ...(row.goggles !== undefined ? { goggles: { short: row.goggles } } : {}),
    ...(row.protective !== undefined ? { protective: { short: row.protective } } : {})
  }));
}

const liftOnly = (
  shopId: string,
  sourceName: string,
  sourceUrl: string,
  verificationNote: string,
  lift: NonNullable<ShopRates["lift"]>
): ShopRates => ({ shopId, sourceName, sourceUrl, verificationNote, slots: { short: [], long: [] }, lift });

const discounted = (sale: number, normal: number): Price => [sale, normal];

const beaverSource = "https://www.beavers.kr/bbs/board.php?bo_table=yb_rental01";
const beaverNote = "사용자가 전달한 비버네 26/27 요금표(2026-12-12). 표의 비수기 날짜는 개장~12/4 및 3/2~폐장으로 해석했다.";
const beaverLiftSource = "https://www.beavers.kr/bbs/board.php?bo_table=yb_lift01";
const beaverLiftRows = (rates: Array<[TimeSlot, number, number, number, number]>) => rates.map(([timeSlot, adultSale, childSale, adultPeak, childPeak]) => ({
  timeSlot,
  weekday: adultSale, weekend: adultSale,
  childWeekday: childSale, childWeekend: childSale,
  peakAdult: adultPeak, peakChild: childPeak
}));
const beaverLift = beaverLiftRows([
  ["4h", 44000, 38000, 53000, 46000],
  ["6h", 49000, 44000, 60000, 53000],
  ["full_day", 55000, 49000, 66000, 60000]
]);

const beaverShopRates = [
  ...tierRows("yongpyong-beaver", "비버네 용평 장비·의류 요금", beaverSource, beaverNote, [
    { timeSlot: "4h", hours: "4시간", equipment: 20000, clothing: 20000, helmet: 5000, goggles: 5000, protective: 5000 },
    { timeSlot: "6h", hours: "6시간", equipment: 25000, clothing: 25000, helmet: 10000, goggles: 10000, protective: 10000 },
    { timeSlot: "full_day", hours: "8시간", equipment: 30000, clothing: 30000, helmet: 10000, goggles: 10000, protective: 10000 }
  ], "표준 스키·보드와 표준 의류 기준. 프리미엄 장비·의류 및 별도 안전장비 가격은 선택 항목으로 추가했다."),
  liftOnly("yongpyong-beaver", "비버네 용평 리프트 요금", beaverLiftSource, beaverNote,
    beaverLift.flatMap(({ timeSlot, weekday, weekend, childWeekday, childWeekend, peakAdult, peakChild }) => [
      {
        period: { key: "off-early", label: "비수기(개장~12/4)", validFrom: seasonFrom, validTo: "2026-12-04" },
        memo: "비수기 특가. 표의 정상요금은 용평 공식 비교가격이며 샵 정상가로 취급하지 않는다.",
        prices: [{ timeSlot, weekday, weekend, childWeekday, childWeekend }]
      },
      {
        period: { key: "off-late", label: "비수기(3/2~폐장)", validFrom: "2027-03-02", validTo: seasonTo },
        memo: "비수기 특가. 표의 정상요금은 용평 공식 비교가격이며 샵 정상가로 취급하지 않는다.",
        prices: [{ timeSlot, weekday, weekend, childWeekday, childWeekend }]
      },
      {
        period: { key: "peak", label: "성수기(12/5~3/1)", validFrom: "2026-12-05", validTo: "2027-03-01" },
        memo: "성수기 특가. 표의 정상요금은 용평 공식 비교가격이며 샵 정상가로 취급하지 않는다.",
        prices: [{ timeSlot, weekday: peakAdult, weekend: peakAdult, childWeekday: peakChild, childWeekend: peakChild }]
      }
    ])
  )
];

const tatataSource = "https://www.tatataski.com/17";
const tatataLiftSource = "https://www.tatataski.com/17#tt-lift";
const tatataNote = "사용자가 전달한 타타타 요금표를 26/27 기준으로 반영(2026-12-12). 2027시즌 신상장비 외 요금표의 시즌 문구는 별도 확인하지 않았다.";
const tatataRates = [
  ...tierRows("yongpyong-tatata", "타타타 용평 장비·의류·악세사리 요금", tatataSource, tatataNote, [
    { timeSlot: "4h", hours: "4시간", equipment: 25000, clothing: 25000, helmet: 5000, goggles: 5000, protective: 5000 },
    { timeSlot: "6h", hours: "6시간", equipment: 30000, clothing: 30000, helmet: 5000, goggles: 5000, protective: 5000 },
    { timeSlot: "full_day", hours: "8시간", equipment: 35000, clothing: 35000, helmet: 5000, goggles: 5000, protective: 5000 }
  ], "기본 신상 장비·의류 및 기본 보호대·헬멧·고글 가격."),
  liftOnly("yongpyong-tatata", "타타타 용평 리프트 할인 요금", tatataLiftSource, tatataNote, {
    period: { key: "season", label: "시즌 상시가", validFrom: seasonFrom, validTo: seasonTo },
    memo: "사용자 제공 타타타 할인가. 표의 정상요금은 용평 공식 26/27 비교가격이며 샵 정상가로 취급하지 않는다. 요일별·렌탈 필수 조건은 표에 없어 설정하지 않았다.",
    prices: [
      { timeSlot: "4h", weekday: 53000, weekend: 53000, childWeekday: 47000, childWeekend: 47000 },
      { timeSlot: "6h", weekday: 60000, weekend: 60000, childWeekday: 53000, childWeekend: 53000 },
      { timeSlot: "full_day", weekday: 67000, weekend: 67000, childWeekday: 60000, childWeekend: 60000 }
    ]
  })
];

const koreaSource = "https://koreals.co.kr/newpage/newpage.php?f_id=sub3_1";
const koreaNote = "사용자가 전달한 코리아레저스쿨 용평 요금표를 26/27 기준으로 반영(2026-12-12). 표 자체에 시즌 표기는 없으며, 사용자의 이번 시즌 확인을 적용했다.";
const koreaLiftPeriodRates = (discountPercent: 40 | 33) => {
  const rows = discountPercent === 40
    ? [["4h", 48000, 42000], ["6h", 54000, 48000], ["full_day", 60000, 54000]] as const
    : [["4h", 53000, 47000], ["6h", 60000, 53000], ["full_day", 67000, 60000]] as const;
  return rows.map(([timeSlot, adultPrice, childPrice]) => ({
    timeSlot,
    weekday: adultPrice, weekend: adultPrice,
    childWeekday: childPrice, childWeekend: childPrice
  }));
};
const koreaLeisureRates = [
  ...tierRows("yongpyong-korea-leisure", "코리아레저스쿨 용평 장비·의류 요금", koreaSource, koreaNote, [
    { timeSlot: "4h", hours: "4시간", equipment: 20000, clothing: 20000 },
    { timeSlot: "6h", hours: "6시간", equipment: 25000, clothing: 25000 },
    { timeSlot: "full_day", hours: "8시간", equipment: 30000, clothing: 30000 }
  ], "표준 장비·의류 가격. 고급 의류는 카브코리아·버튼 상품."),
  liftOnly("yongpyong-korea-leisure", "코리아레저스쿨 용평 리프트 할인표", koreaSource, koreaNote, [
    {
      period: { key: "off-40", label: "40% 할인", validFrom: seasonFrom, validTo: "2026-12-04" },
      memo: "사용자 표의 40% 할인 열. 표의 정상요금은 용평 공식 비교가격이며 샵 정상가로 취급하지 않는다. 표에 계절별 기간은 성수기 33%만 별도 표시되어 그 외 날짜에 적용했다.",
      prices: koreaLiftPeriodRates(40)
    },
    {
      period: { key: "peak-33", label: "성수기 33% 할인", validFrom: "2026-12-05", validTo: "2027-03-01" },
      memo: "사용자 표에 명시된 성수기 33% 할인 열. 정상요금은 용평 공식 비교가격이며 샵 정상가로 취급하지 않는다.",
      prices: koreaLiftPeriodRates(33)
    },
    {
      period: { key: "off-late-40", label: "40% 할인", validFrom: "2027-03-02", validTo: seasonTo },
      memo: "사용자 표의 40% 할인 열을 성수기 종료 후 적용했다. 정상요금은 용평 공식 비교가격이며 샵 정상가로 취급하지 않는다.",
      prices: koreaLiftPeriodRates(40)
    }
  ])
];

const whiteSource = "https://white-sports.co.kr/";
const whiteNote = "사용자가 전달한 화이트스포츠 상품 화면을 26/27 자료로 적용(2026-12-12). 화면의 장비·의류는 1타임 가격으로 4시간에 대응시켰다. 리프트 할인은 사용자 지시에 따라 모나용평 공식가에서 35% 차감했다. 2026-12-17 HotHyun 노트로 35% 할인 추정 방식을 재확인했다(공식 리프트권에서 35% 할인된 가격으로 추정). 업체는 고정가 없이 현장판매·35% 이상 할인으로 안내하므로 추정값은 확정가로 승격하지 않는다.";
const whiteLiftRates = [
  ["4h", 51350, 44850],
  ["6h", 57850, 51350],
  ["full_day", 64350, 57850]
] as const;
const whiteSportsRates: ShopRates[] = [
  ...tierRows("yongpyong-white-sports", "화이트스포츠 용평 상품·렌탈 요금", whiteSource, whiteNote, [
    { timeSlot: "4h", hours: "1타임", equipment: 20000, clothing: 20000 }
  ], "일반 스키·보드와 일반 의류 1타임 가격."),
  {
    ...liftOnly("yongpyong-white-sports", "화이트스포츠 용평 리프트 할인 요금", whiteSource, whiteNote, {
      period: { key: "35-official", label: "공식 리프트가 35% 할인", validFrom: seasonFrom, validTo: seasonTo },
      memo: "사용자 지시에 따라 용평 공식 성인·소인 요금의 65%를 계산해 임시 반영했다. 업체가 직접 게시한 확정 판매가가 아니며 현장 판매·날짜별 변동 안내가 있다. 공식 요금은 샵 listPrice로 저장하지 않았다. 2026-12-14 라이브 확인: 리프트권할인 상품 페이지는 고정가 없이 '현장판매'로만 표기하고 '용평 35% 이상 할인'·사전 문의를 안내한다.",
      prices: whiteLiftRates.map(([timeSlot, adultDeal, childDeal]) => ({
        timeSlot,
        weekday: adultDeal, weekend: adultDeal,
        childWeekday: childDeal, childWeekend: childDeal
      }))
    }),
    confidence: "estimated"
  }
];

type ManualVariant = {
  key: string;
  label: string;
  itemType: RentalPriceRule["itemType"];
  rideType?: RentalPriceRule["rideType"];
  prices: Partial<Record<TimeSlot, Price>>;
  memo?: string;
};

function variantRules(
  shopId: string,
  sourceName: string,
  sourceUrl: string,
  verificationNote: string,
  variants: ManualVariant[],
  sourceType: RentalPriceRule["sourceType"] = "official_site",
  confidence: RentalPriceRule["confidence"] = "confirmed",
  checkedAtOverride?: string
): RentalPriceRule[] {
  return variants.flatMap(variant => Object.entries(variant.prices).map(([slot, price]) => {
    const [representativePrice, listPrice] = typeof price === "number" ? [price, undefined] : price;
    const timeSlot = slot as TimeSlot;
    const hoursLabel = timeSlot === "all" ? "" : timeSlot === "full_day" ? "8시간" : timeSlot.replace("h", "시간");
    return {
      id: `${shopId}-${variant.key}-${timeSlot}-26-27`,
      rentalShopId: shopId,
      resortId: "yongpyong",
      providerType: "external_shop",
      season: "2026-2027",
      itemType: variant.itemType,
      timeSlot,
      rideType: variant.rideType ?? "all",
      ageGroup: "adult",
      label: [variant.label, hoursLabel].filter(Boolean).join(" "),
      validFrom: seasonFrom,
      validTo: seasonTo,
      dayType: "all",
      representativePrice,
      priceMin: representativePrice,
      priceMax: representativePrice,
      listPrice,
      sourceType,
      sourceName,
      sourceUrl,
      bookingUrl: sourceUrl,
      confidence,
      lastCheckedAt: checkedAtOverride ?? checkedAt,
      verifiedByHuman: true,
      verificationNote,
      memo: variant.memo
    } satisfies RentalPriceRule;
  }));
}

const threeSlots = (four: Price, six: Price, eight: Price): Partial<Record<TimeSlot, Price>> => ({
  "4h": four,
  "6h": six,
  full_day: eight
});

const skiZoneSource = "https://skypremium.creatorlink.net/";
const skiZoneNote = "사용자가 업체에 직접 전화해 받은 2026-27 용평 요금표를 2026-12-12 반영. 장비·의류·악세서리표와 리프트 표 모두 26/27로 명시됐다.";
const skiZoneRentalRules = variantRules("yongpyong-ski-zone", "용평스키존 26/27 전화 확인 요금표", skiZoneSource, skiZoneNote, [
  { key: "ski-tong-boots", label: "일반 스키(통부츠)", itemType: "equipment", rideType: "ski", prices: threeSlots(15000, 20000, 25000) },
  { key: "ski-buckle-boots", label: "일반 스키(버클부츠)", itemType: "equipment", rideType: "ski", prices: threeSlots(20000, 25000, 30000) },
  { key: "ski-intermediate", label: "중급 스키", itemType: "equipment", rideType: "ski", prices: threeSlots(20000, 30000, 40000) },
  { key: "ski-inline-blade", label: "인라인숏블레이드", itemType: "equipment", rideType: "ski", prices: threeSlots(20000, 30000, 40000) },
  { key: "skiate", label: "스키에이드", itemType: "equipment", rideType: "ski", prices: threeSlots(20000, 30000, 40000) },
  { key: "ski-premium", label: "고급 스키", itemType: "equipment", rideType: "ski", prices: threeSlots(30000, 40000, 50000) },
  { key: "ski-top-grade", label: "최상급 스키", itemType: "equipment", rideType: "ski", prices: threeSlots(50000, 60000, 70000) },
  { key: "ski-kessler", label: "케슬러 수제 스키", itemType: "equipment", rideType: "ski", prices: threeSlots(70000, 80000, 100000) },
  { key: "board-standard", label: "일반 보드", itemType: "equipment", rideType: "snowboard", prices: threeSlots(20000, 25000, 30000) },
  { key: "board-premium", label: "고급 보드", itemType: "equipment", rideType: "snowboard", prices: threeSlots(25000, 35000, 40000) },
  { key: "board-hammer", label: "해머데크", itemType: "equipment", rideType: "snowboard", prices: threeSlots(25000, 35000, 40000) },
  { key: "board-step-on", label: "스텝온 보드", itemType: "equipment", rideType: "snowboard", prices: threeSlots(30000, 40000, 50000) },
  { key: "clothing-standard", label: "일반 의류", itemType: "clothing", prices: threeSlots(20000, 25000, 30000) },
  { key: "clothing-intermediate", label: "중급 의류", itemType: "clothing", prices: threeSlots(25000, 30000, 35000) },
  { key: "clothing-premium", label: "고급 의류", itemType: "clothing", prices: threeSlots(40000, 45000, 50000) },
  { key: "clothing-top-grade", label: "최고급 신상 브랜드 의류", itemType: "clothing", prices: threeSlots(50000, 60000, 70000) },
  { key: "clothing-jumpsuit", label: "점프슈트", itemType: "clothing", prices: threeSlots(20000, 30000, 40000) },
  { key: "clothing-french-suit", label: "프랑스풍 점프수트", itemType: "clothing", prices: { all: 100000 }, memo: "시간 구분 없이 표에 단일 가격으로 표시." },
  { key: "protective", label: "보호대", itemType: "protective_gear", prices: { all: 5000 } },
  { key: "ski-poles", label: "스키폴", itemType: "equipment", rideType: "ski", prices: { all: 5000 } },
  { key: "goggles", label: "일반 고글", itemType: "goggles", prices: { all: 5000 } },
  { key: "helmet", label: "일반 헬멧", itemType: "helmet", prices: { all: 5000 } },
  { key: "premium-helmet", label: "고급 헬멧", itemType: "helmet", prices: { all: 10000 } },
  { key: "old-visor", label: "구형 바이저 헬멧", itemType: "helmet", prices: { all: 15000 } },
  { key: "new-visor", label: "신형 바이저 헬멧", itemType: "helmet", prices: { all: 20000 } },
  { key: "premium-goggles", label: "고급 고글", itemType: "goggles", prices: { all: 10000 } },
  { key: "ski-buckle-boots-part", label: "스키 버클부츠", itemType: "equipment", rideType: "ski", prices: { all: 15000 } },
  { key: "board-boa-boots", label: "보드 보아부츠", itemType: "equipment", rideType: "snowboard", prices: { all: 15000 } }
], "phone", "phone_confirmed");

const skiZoneLiftRows = [
  { timeSlot: "4h", adult: 53000, child: 47000 },
  { timeSlot: "6h", adult: 60000, child: 53000 },
  { timeSlot: "full_day", adult: 67000, child: 60000 }
] as const;
const skiZoneLiftRules = buildShopRentalRules({
  resortId: "yongpyong",
  checkedAt,
  slots: { short: ["4h"], long: ["6h", "full_day"] },
  shops: [liftOnly("yongpyong-ski-zone", "용평스키존 26/27 전화 확인 리프트 요금표", skiZoneSource, skiZoneNote, {
    period: { key: "highlighted-33", label: "표 강조 33% 할인", validFrom: seasonFrom, validTo: seasonTo },
    memo: "사용자 전달표에서 강조 표시된 33% 할인 열을 반영. 표 하단에 리프트권은 현금가로 안내됨. 정상요금은 용평 공식 비교가격이며 샵 정상가로 취급하지 않는다.",
    prices: skiZoneLiftRows.map(({ timeSlot, adult, child }) => ({
      timeSlot,
      weekday: adult, weekend: adult,
      childWeekday: child, childWeekend: child
    }))
  })]
}).map(rule => ({ ...rule, sourceType: "phone" as const, confidence: "phone_confirmed" as const }));

const pointSource = "https://pointski.org/rental";
const pointNote = "포인트스키 새 공식 홈페이지의 26/27 신상장비 안내와 렌탈 요금표를 2026-12-12 확인.";
const pointRates = variantRules("yongpyong-point-ski", "포인트스키 26/27 렌탈 요금표", pointSource, pointNote, [
  { key: "standard-equipment", label: "일반 장비(스키·보드)", itemType: "equipment", prices: threeSlots(20000, 25000, 30000) },
  { key: "intermediate-equipment", label: "중급 장비", itemType: "equipment", prices: threeSlots(30000, 35000, 40000) },
  { key: "premium-equipment", label: "프리미엄 장비", itemType: "equipment", prices: threeSlots(50000, 60000, 70000) },
  { key: "inline-equipment", label: "인라인스키", itemType: "equipment", prices: threeSlots(30000, 35000, 40000) },
  { key: "step-on-equipment", label: "버튼 스텝온", itemType: "equipment", prices: threeSlots(35000, 40000, 45000) },
  { key: "standard-clothing", label: "일반 의류", itemType: "clothing", prices: threeSlots(20000, 25000, 30000) },
  { key: "premium-clothing", label: "프리미엄 의류", itemType: "clothing", prices: threeSlots(30000, 35000, 40000) }
]);

const ppodeudeokSource = "https://bboski.co.kr/rates/rental/";
const ppodeudeokLiftSource = "https://bboski.co.kr/rates/lift/";
const ppodeudeokNote = "뽀드득 공식 홈페이지의 26/27 용평 렌탈 요금표를 2026-12-12 확인. 렌탈은 예약 할인가와 정상가를 함께 반영.";
const ppodeudeokLiftNote = "뽀드득 공식 홈페이지의 26/27 용평 리프트 요금표를 2026-12-12 확인. 특별할인가는 이용 1일 전까지 예약 조건. 표의 용평 정상요금은 비교가격이며 샵 listPrice로 저장하지 않는다.";
const ppodeudeokLiftRates = (peak: boolean) => {
  const rows = peak
    ? [["4h", 53000, 46000], ["6h", 60000, 53000], ["full_day", 66000, 60000]] as const
    : [["4h", 44000, 38000], ["6h", 49000, 44000], ["full_day", 55000, 49000]] as const;
  return rows.map(([timeSlot, adult, child]) => {
    return {
      timeSlot,
      weekday: adult, weekend: adult,
      childWeekday: child, childWeekend: child
    };
  });
};
const ppodeudeokRates: ShopRates[] = [
  {
    shopId: "yongpyong-kk-2016256650",
    sourceName: "뽀드득 26/27 렌탈·리프트 요금표",
    sourceUrl: ppodeudeokSource,
    verificationNote: ppodeudeokNote,
    slots: { short: ["4h"], long: ["6h", "full_day"] },
    lift: [
      {
        sourceUrl: ppodeudeokLiftSource,
        period: { key: "off-early", label: "비수기(개장~12/4)", validFrom: seasonFrom, validTo: "2026-12-04" },
        memo: `${ppodeudeokLiftNote} 비수기 판매가.`,
        prices: ppodeudeokLiftRates(false)
      },
      {
        sourceUrl: ppodeudeokLiftSource,
        period: { key: "peak", label: "성수기(12/5~3/1)", validFrom: "2026-12-05", validTo: "2027-03-01" },
        memo: `${ppodeudeokLiftNote} 성수기 판매가.`,
        prices: ppodeudeokLiftRates(true)
      },
      {
        sourceUrl: ppodeudeokLiftSource,
        period: { key: "off-late", label: "비수기(3/2~폐장)", validFrom: "2027-03-02", validTo: seasonTo },
        memo: `${ppodeudeokLiftNote} 비수기 판매가.`,
        prices: ppodeudeokLiftRates(false)
      }
    ]
  }
];

const extraShopRules = [
  ...variantRules("yongpyong-beaver", "비버네 용평 장비·의류 요금", beaverSource, beaverNote, [
    { key: "premium-equipment", label: "프리미엄 스키·보드", itemType: "equipment", prices: { "4h": 25000, "6h": 30000, full_day: 35000 } },
    { key: "inline-short", label: "인라인스키·숏스키", itemType: "equipment", prices: { "4h": 25000, "6h": 30000, full_day: 35000 } },
    { key: "hammer-board", label: "해머데크", itemType: "equipment", prices: { "4h": 35000, "6h": 40000, full_day: 45000 } },
    { key: "expert-ski", label: "익스퍼트 스키(월드컵 모델)", itemType: "equipment", prices: { "4h": 40000, "6h": 45000, full_day: 50000 } },
    { key: "premium-clothing", label: "프리미엄 의류(점프슈트·신상)", itemType: "clothing", prices: { "4h": 25000, "6h": 30000, full_day: 35000 } },
    { key: "character-protective", label: "캐릭터 보호대", itemType: "protective_gear", prices: { "4h": 10000, "6h": 15000, full_day: 15000 } },
    { key: "visor-helmet", label: "바이저 헬멧(고글+헬멧)", itemType: "helmet", prices: { "4h": 15000, "6h": 20000, full_day: 20000 } }
  ]),
  ...variantRules("yongpyong-tatata", "타타타 용평 장비·의류·악세사리 요금", tatataSource, tatataNote, [
    { key: "2027-equipment", label: "2027시즌 신상 장비", itemType: "equipment", prices: { "4h": 30000, "6h": 35000, full_day: 40000 } },
    { key: "jumpsuit", label: "신상 점프슈트", itemType: "clothing", prices: { "4h": 30000, "6h": 35000, full_day: 40000 } },
    { key: "short-ski", label: "신상 숏스키", itemType: "equipment", prices: { "4h": 30000, "6h": 35000, full_day: 40000 } },
    { key: "inline-ski", label: "신상 인라인스키", itemType: "equipment", prices: { "4h": 25000, "6h": 30000, full_day: 35000 } },
    { key: "inline-ski-led", label: "신상 인라인스키 LED", itemType: "equipment", prices: { "4h": 30000, "6h": 35000, full_day: 40000 } },
    { key: "hammer-board", label: "신상 해머 데크", itemType: "equipment", prices: { "4h": 35000, "6h": 40000, full_day: 45000 } },
    { key: "visor-helmet", label: "바이저 헬멧", itemType: "helmet", prices: { "4h": 20000, "6h": 20000, full_day: 20000 } },
    { key: "turtle-protective", label: "거북이 보호대 세트", itemType: "protective_gear", prices: { "4h": 10000, "6h": 10000, full_day: 10000 } }
  ]),
  ...variantRules("yongpyong-korea-leisure", "코리아레저스쿨 용평 장비·의류 요금", koreaSource, koreaNote, [
    { key: "expert-equipment", label: "최상급 스키·보드", itemType: "equipment", prices: { "4h": 50000, "6h": 60000, full_day: 70000 } },
    { key: "expert-clothing", label: "최상급 브랜드 의류(카브코리아·버튼)", itemType: "clothing", prices: { "4h": 50000, "6h": 60000, full_day: 70000 } }
  ]),
  ...variantRules("yongpyong-white-sports", "화이트스포츠 용평 상품·렌탈 요금", whiteSource, whiteNote, [
    { key: "premium-ski", label: "고급 스키", itemType: "equipment", prices: { "4h": 25000 } },
    { key: "premium-snowboard", label: "고급 보드", itemType: "equipment", prices: { "4h": 25000 } },
    { key: "skiate", label: "스키에이트", itemType: "equipment", prices: { "4h": discounted(30000, 40000) } },
    { key: "inline-ski", label: "인라인 스키", itemType: "equipment", prices: { "4h": discounted(30000, 35000) } },
    { key: "hammer-board", label: "해머데크", itemType: "equipment", prices: { "4h": discounted(30000, 40000) } },
    { key: "blade", label: "블레이드", itemType: "equipment", prices: { "4h": 25000 } }
  ]),
  ...skiZoneRentalRules,
  ...skiZoneLiftRules,
  // 2026-12-17 HotHyun 제공 스키존 요금표의 4시간 올인원 풀패키지. 포함 구성은
  // 노트에 명시되지 않아 장비+의류 묶음으로 분류했다. 구성 확인이 열려 있다.
  ...variantRules("yongpyong-ski-zone", "용평스키존 26/27 전화 확인 요금표", skiZoneSource, "2026-12-17 HotHyun 제공 스키존 요금표의 4시간 올인원 풀패키지 가격. 포함 구성은 노트에 명시되지 않아 장비+의류 묶음으로 분류했다.", [
    { key: "all-in-one-ski-package", label: "올인원 스키 풀패키지", itemType: "equipment_clothing_package", rideType: "ski", prices: { "4h": 55000 } },
    { key: "all-in-one-board-package", label: "올인원 보드 풀패키지", itemType: "equipment_clothing_package", rideType: "snowboard", prices: { "4h": 60000 } }
  ], "phone", "phone_confirmed", "2026-12-17"),
  ...pointRates,
  ...variantRules("yongpyong-kk-2016256650", "뽀드득 26/27 렌탈 요금표", ppodeudeokSource, ppodeudeokNote, [
    { key: "beginner-equipment", label: "프리미엄 초급자 스키·보드", itemType: "equipment", prices: threeSlots(discounted(20000, 25000), discounted(25000, 30000), discounted(30000, 35000)) },
    { key: "intermediate-equipment", label: "프리미엄 중급자 스키·보드", itemType: "equipment", prices: threeSlots(discounted(25000, 30000), discounted(30000, 35000), discounted(35000, 40000)) },
    { key: "short-inline-blade", label: "프리미엄 숏스키·블레이드·인라인스키", itemType: "equipment", prices: threeSlots(discounted(25000, 30000), discounted(30000, 35000), discounted(35000, 40000)) },
    { key: "step-on-equipment", label: "하이엔드 보드(버튼 스텝온)", itemType: "equipment", rideType: "snowboard", prices: threeSlots(discounted(40000, 50000), discounted(50000, 60000), discounted(60000, 70000)) },
    { key: "advanced-equipment", label: "하이엔드 상급자 스키·보드", itemType: "equipment", prices: threeSlots(discounted(40000, 50000), discounted(50000, 60000), discounted(60000, 70000)) },
    { key: "top-equipment", label: "하이엔드 최상급자 스키·보드", itemType: "equipment", prices: threeSlots(discounted(60000, 70000), discounted(70000, 80000), discounted(80000, 90000)) },
    { key: "premium-clothing", label: "프리미엄 의류", itemType: "clothing", prices: threeSlots(discounted(20000, 30000), discounted(25000, 35000), discounted(30000, 40000)) },
    { key: "high-end-clothing", label: "하이엔드 의류", itemType: "clothing", prices: threeSlots(discounted(30000, 40000), discounted(35000, 45000), discounted(40000, 50000)) },
    { key: "visor-helmet", label: "바이저 헬멧", itemType: "helmet", prices: threeSlots(discounted(15000, 20000), discounted(20000, 25000), discounted(20000, 25000)) },
    { key: "helmet", label: "헬멧 단품", itemType: "helmet", prices: threeSlots(discounted(5000, 10000), discounted(10000, 15000), discounted(10000, 15000)) },
    { key: "goggles", label: "고글 단품", itemType: "goggles", prices: threeSlots(discounted(5000, 10000), discounted(10000, 15000), discounted(10000, 15000)) },
    { key: "protective", label: "보호대 단품", itemType: "protective_gear", prices: threeSlots(discounted(5000, 10000), discounted(10000, 15000), discounted(10000, 15000)) }
  ])
];

const rainbowSource = "https://rainbowskishop.com/prices";
const rainbowNote = "홈페이지의 2026/27 개장·예약 공지와 용평 요금표를 2026-12-10에 확인. 운영자 별도 확인 없음.";
const rainbowRates = tierRows("yongpyong-rainbow", "레인보우 렌탈샵 용평 요금표", rainbowSource, rainbowNote, [
  { timeSlot: "4h", hours: "4시간", equipment: 25000, clothing: 25000, goggles: 5000, protective: 5000 },
  { timeSlot: "6h", hours: "6시간", equipment: 30000, clothing: 30000, goggles: 5000, protective: 5000 },
  { timeSlot: "full_day", hours: "8시간", equipment: 35000, clothing: 35000, goggles: 5000, protective: 5000 }
], "프리미엄 스키·보드와 상하의 세트 기준. 올인원 맨몸 패키지 59,900원(전 시간 동일)은 2026-12-17 HotHyun 제공 자료로 별도 묶음 항목에 반영했다. 리프트권은 티켓 페이지에서 2026-12-14 확인해 별도 항목으로 반영.");

const rainbowBundleNote = "2026-12-17 HotHyun 제공 용평 노트 기준 올인원 맨몸 패키지 59,900원(전 시간 동일). 포함 구성은 노트에 명시되지 않아 장비+의류 묶음으로 분류했다.";
const rainbowBundle: ShopRates = {
  shopId: "yongpyong-rainbow",
  sourceName: "레인보우 렌탈샵 용평 요금표",
  sourceUrl: rainbowSource,
  verificationNote: rainbowBundleNote,
  checkedAt: "2026-12-17",
  bundle: {
    label: "올인원 맨몸 패키지",
    memo: "전 시간 동일 59,900원. 주중·주말 구분은 노트에 없어 동일가로 기록했다. 포함 구성은 노트에 명시되지 않았다.",
    weekday: 59900,
    weekend: 59900
  }
};

const rainbowLiftNote = "레인보우 티켓 페이지의 용평 리프트 판매가를 2026-12-14 확인. 판매 기간 11.22~3.31, 게이트 최초 통과부터 시간 계산, 정설 16:30~18:00 제외.";
const rainbowLift = liftOnly("yongpyong-rainbow", "레인보우 용평 리프트 요금", "https://rainbowskishop.com/tickets", rainbowLiftNote, {
  period: { key: "season", label: "시즌 상시가", validFrom: seasonFrom, validTo: seasonTo },
  memo: "티켓 페이지에서 확인한 리프트 판매가. 표의 용평 정상요금은 비교가격이며 샵 listPrice로 저장하지 않는다.",
  prices: [
    { timeSlot: "4h", weekday: 53000, weekend: 53000, childWeekday: 47000, childWeekend: 47000 },
    { timeSlot: "6h", weekday: 60000, weekend: 60000, childWeekday: 53000, childWeekend: 53000 },
    { timeSlot: "full_day", weekday: 67000, weekend: 67000, childWeekday: 60000, childWeekend: 60000 }
  ]
});

const shopRates: ShopRates[] = [
  ...rainbowRates,
  rainbowLift,
  rainbowBundle,
  ...beaverShopRates,
  ...tatataRates,
  ...koreaLeisureRates,
  ...whiteSportsRates,
  ...ppodeudeokRates
];

const builtRules = buildShopRentalRules({
  resortId: "yongpyong",
  checkedAt,
  slots: { short: ["4h"], long: ["6h", "full_day"] },
  shops: shopRates
});

export const yongpyongShopRentalRules2627: RentalPriceRule[] = [...builtRules, ...extraShopRules];

export const yongpyongShopUpdates2627: Record<string, ShopUpdate> = {
  "yongpyong-official-rental": verifiedShop(checkedAt)("공식 26/27 장비·의류 렌탈 요금 확인(2026-12-14). 일반 장비 4시간 44,000원·6시간 49,000원·8시간 54,000원, 의류 한벌 주간 33,000원·주간+야간 50,000원.", {
    sourceUrl: "https://www.yongpyong.co.kr/kor/skiNboard/utilizationFee/rentCharge.do", liftTicketSalesAvailable: true, recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "yongpyong-rainbow": verifiedShop(checkedAt)("26/27 개장 공지와 용평 장비·의류 요금표 확인. 리프트권 가격은 티켓 페이지에서 2026-12-14 확인했습니다. 올인원 맨몸 패키지 59,900원(전 시간 동일)은 2026-12-17 HotHyun 제공 자료로 추가했습니다.", {
    url: "https://rainbowskishop.com/", sourceUrl: rainbowSource, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "yongpyong-beaver": verifiedShop(checkedAt)("사용자가 제공한 26/27 장비·의류·안전장비 및 성수기별 리프트 요금을 반영했습니다.", {
    url: "https://www.beavers.kr/", sourceUrl: beaverLiftSource, phone: "010-5532-6172", liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "의류"]
  }),
  "yongpyong-tatata": verifiedShop(checkedAt)("사용자가 제공한 26/27 장비·의류·악세사리와 리프트 할인가를 반영했습니다. 시즌 문구가 불명확한 표는 사용자 확인 기준입니다.", {
    url: "https://www.tatataski.com/", sourceUrl: tatataSource, phone: "010-4994-5060", liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "신상장비"]
  }),
  "yongpyong-korea-leisure": verifiedShop(checkedAt)("사용자가 제공한 26/27 장비·의류와 주중·주말 구분 없는 40% 할인 및 성수기 33% 할인 리프트 요금을 반영했습니다.", {
    sourceUrl: koreaSource, phone: "033-335-7787 / 010-3587-3804", liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "최상급장비"]
  }),
  "yongpyong-white-sports": verifiedShop(checkedAt)("사용자가 제공한 장비·의류 상품 가격과 모나용평 공식 리프트 정상가의 35% 할인 계산값을 반영했습니다. 2026-12-17 HotHyun이 35% 할인 추정 방식을 확인했습니다. 업체 안내에는 현장판매·시기별 변동이 적혀 있어 추정값은 확정가로 승격하지 않습니다.", {
    url: "https://white-sports.co.kr/", sourceUrl: whiteSource, liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "의류"]
  }),
  "yongpyong-ski-zone": verifiedShop(checkedAt)("사용자가 업체에 직접 전화해 받은 26/27 장비·의류·악세서리 및 리프트 요금표를 반영했습니다. 리프트는 표에서 강조된 33% 열입니다. 올인원 스키·보드 풀패키지 4시간 55,000·60,000원은 2026-12-17 HotHyun 제공 요금표로 추가했습니다.", {
    url: skiZoneSource, sourceUrl: skiZoneSource, phone: "033-335-5114 / 010-5375-0216", liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "전화확인", "리프트할인", "특수장비"]
  }),
  "yongpyong-point-ski": verifiedShop(checkedAt)("포인트스키 공식 홈페이지에서 26/27 렌탈 요금표를 확인했습니다. 리프트권 할인은 25~50% 범위 안내뿐이며 날짜·권종별 실제 판매가는 전화 안내라 단일 가격은 반영하지 않았습니다.", {
    url: "https://pointski.org/", sourceUrl: pointSource, phone: "033-336-0297 / 010-3389-2184", liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "장비", "의류", "리프트할인"]
  }),
  "yongpyong-skinet": {
    dataStatus: "listed_25_26",
    serviceNote: "26/27 렌탈표의 미예약 일반 할인가는 확인했지만 사전예약가가 더 낮다고만 안내되어 상시 예약가를 특정할 수 없습니다. 패키지도 예약가 여부가 불명확해 비교 가격은 보류했습니다. 확인 가능한 25/26 요금은 없습니다.",
    url: "https://www.ypski.net/service/rental.html", sourceUrl: "https://www.ypski.net/service/rental.html",
    phone: "033-335-6623 / 010-7248-6268", liftTicketSalesAvailable: true,
    lastCheckedAt: "2026-12-12",
    recommendationTags: ["예약가확인필요", "리프트패키지"]
  },
  "yongpyong-kk-2016256650": verifiedShop(checkedAt)("뽀드득 공식 홈페이지의 26/27 렌탈 및 리프트 요금표를 반영했습니다. 리프트 특별가는 이용 1일 전까지 예약 조건입니다.", {
    url: "https://bboski.co.kr/", sourceUrl: ppodeudeokLiftSource, phone: "033-336-9884", liftTicketSalesAvailable: true,
    // 발견 당시(카카오 목록) 의류 대여 여부가 미확인이어서 false였지만,
    // 26/27 요금표에 프리미엄 의류 4시간 20,000원 확정가가 있어 의류 대여함으로 정정한다.
    clothingRentalAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "예약할인", "의류"]
  }),
  "yongpyong-drsnow": {
    dataStatus: "verified_25_26",
    serviceNote: "26/27 요금안내 페이지의 가격 이미지에서 금액을 확인할 수 없어 기존 25/26 장비 35,000원·의류 25,000원·합계 60,000원을 참고가로 유지합니다.",
    url: "https://drsnow.kr/theme/IDEN_TN1/mobile/s02_01.php",
    sourceUrl: "https://drsnow.kr/theme/IDEN_TN1/mobile/s02_01.php",
    phone: "010-3642-5062 / 033-336-4233",
    liftTicketSalesAvailable: true,
    lastCheckedAt: "2026-12-12",
    recommendationTags: ["25/26참고가", "요금확인필요", "픽업"]
  }
};
