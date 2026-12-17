import { buildShopRentalRules, flat, verifiedShop, type LiftPackage, type ShopLift, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, TimeSlot } from "@/lib/types";

// 하이원 외부 렌탈샵 26/27 요금(2026-12-09 확인, 2026-12-13 추가 확인, 2026-12-17 추가 확인). 조사 기록: docs/product/high1-26-27-rental-survey.md
// 공식 리프트 판매 시간권은 3·4·7시간과 종일권이다. 샵의 장비 요금은 3~4시간 / 5~7시간 / 종일 세 단계다.

const checkedAt = "2026-12-09";
const checkedAt1217 = "2026-12-17";

// 하이원 시즌 구분. 준성수기는 개장~12/17과 2/22~폐장 두 구간이고 성수기는 12/18~2/21이다.
const peakFrom = "2026-12-18";
const peakTo = "2027-02-21";
const offFirstTo = "2026-12-17";
const offSecondFrom = "2027-02-22";
const seasonEnd = "2027-03-31";

type OffRows = Array<[TimeSlot, number, number]>;
type PeakRows = Array<[TimeSlot, number]>;

const seasonalLiftsRange = (
  offFrom: string,
  off1To: string,
  peakFrom: string,
  peakTo: string,
  off2From: string,
  off: OffRows,
  peak: PeakRows,
  memo: string,
  sourceUrl?: string
): ShopLift[] => {
  const shortDate = (date: string) => date.slice(5).replace("-", "/");
  const offPrices = off.map(([timeSlot, weekday, weekend]) => ({ timeSlot, weekday, weekend }));
  const peakPrices = peak.map(([timeSlot, price]) => ({ timeSlot, weekday: price, weekend: price }));
  return [
    { sourceUrl, memo, period: { key: "off1", label: `준성수기 ${shortDate(offFrom)}~${shortDate(off1To)}`, validFrom: offFrom, validTo: off1To }, prices: offPrices },
    { sourceUrl, memo, period: { key: "peak", label: `성수기 ${shortDate(peakFrom)}~${shortDate(peakTo)}`, validFrom: peakFrom, validTo: peakTo }, prices: peakPrices },
    { sourceUrl, memo, period: { key: "off2", label: `준성수기 ${shortDate(off2From)}~폐장`, validFrom: off2From, validTo: seasonEnd }, prices: offPrices }
  ];
};

const seasonalLifts = (offFrom: string, off: OffRows, peak: PeakRows, memo: string, sourceUrl?: string): ShopLift[] =>
  seasonalLiftsRange(offFrom, offFirstTo, peakFrom, peakTo, offSecondFrom, off, peak, memo, sourceUrl);

const seasonalPackages = (offFrom: string, includesClothing: boolean, off: OffRows, peak: PeakRows, memo: string): LiftPackage[] => {
  const prefix = includesClothing ? "clothing-" : "";
  const offPrices = off.map(([timeSlot, weekday, weekend]) => ({ timeSlot, weekday, weekend }));
  const peakPrices = peak.map(([timeSlot, price]) => ({ timeSlot, weekday: price, weekend: price }));
  return [
    { key: `${prefix}off1`, includesClothing, memo, period: { label: `준성수기 ${offFrom.slice(5).replace("-", "/")}~12/17`, validFrom: offFrom, validTo: offFirstTo }, prices: offPrices },
    { key: `${prefix}peak`, includesClothing, memo, period: { label: "성수기 12/18~2/21", validFrom: peakFrom, validTo: peakTo }, prices: peakPrices },
    { key: `${prefix}off2`, includesClothing, memo, period: { label: "준성수기 2/22~폐장", validFrom: offSecondFrom, validTo: seasonEnd }, prices: offPrices }
  ];
};

// 시즌별 리프트 할인가 공통 값. 다섯 업체가 같은 제휴가를 받는다(우리하이원·레포투유는 일부 시간권이 다르다).
const commonOff: OffRows = [["3h", 33000, 40000], ["4h", 37000, 44000], ["7h", 44000, 53000], ["full_day", 56000, 67000]];
const commonPeak: PeakRows = [["3h", 43000], ["4h", 48000], ["7h", 57000], ["full_day", 72000]];
// 감자스키만 11/27~12/04에 주중·주말 같은 50% 할인가를 쓴다(12/05부터는 공통 준성수기표).
const gamjaEarlyOff: OffRows = [["3h", 33000, 33000], ["4h", 37000, 37000], ["7h", 44000, 44000], ["full_day", 56000, 56000]];

const liftMemo = "장비 렌탈·강습 이용 고객에게 주는 리프트 제휴가(리프트만 살 때는 더 비싸다). 리프트권은 현장에서 현금·계좌이체로 결제한다.";

// 종일권은 장비 요금이 달라 시간 구분이 다른 항목으로 나눈다. 리프트·묶음은 첫 항목에만 적는다.
const fullDaySlots = { short: ["full_day"], long: [] } as const;
const fullDayHours = { short: "종일", long: "" };
const shortLongHours = { short: "3~4시간", long: "7시간" };

const shopRates: ShopRates[] = [
  {
    shopId: "high1-ski-no1",
    sourceName: "하이원스키샵1호점 이용가격",
    sourceUrl: "https://www.hi-one.kr/sub/sub04_02.php",
    verificationNote: "업체 사이트의 26/27 시즌 요금(리프트 할인표에 26.12.18~27.2.21 성수기 날짜, 메인 공지 [26-27]) 기준(2026-12-09 확인).",
    hours: shortLongHours,
    equipment: { short: 15000, long: 20000 },
    clothing: flat(22000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts(
      "2026-11-24",
      commonOff,
      commonPeak,
      "장비 렌탈 이용 시 리프트 가격. 리프트만 사면 성수기 45,000·50,000·60,000·76,000원, 준성수기 주중 40,000·44,000·53,000·67,000원, 주말 43,000·48,000·58,000·73,000원(3·4·7시간·종일).",
      "https://www.hi-one.kr/sub/sub04_04.php"
    ),
    liftPackage: [
      ...seasonalPackages(
        "2026-11-27",
        false,
        [["3h", 48000, 55000], ["4h", 52000, 59000], ["7h", 64000, 73000], ["full_day", 81000, 92000]],
        [["3h", 58000], ["4h", 63000], ["7h", 77000], ["full_day", 97000]],
        "THE 착한패키지(장비+리프트). 의류 미포함이며 예약금 30,000원. 고급 스키·인라인·해머데크는 15,000원 추가. 리프트권은 현장 현금 결제."
      ),
      ...seasonalPackages(
        "2026-11-27",
        true,
        [["3h", 68000, 75000], ["4h", 72000, 79000], ["7h", 84000, 93000], ["full_day", 101000, 112000]],
        [["3h", 78000], ["4h", 83000], ["7h", 97000], ["full_day", 117000]],
        "THE 감동패키지(장비+리프트+고급의류 1벌 또는 점프슈트). 스페셜의류는 10,000원 추가, 예약금 30,000원."
      )
    ],
    memo: "성인 일반의류는 없고 고급의류 22,000원이 가장 낮다(일반의류는 아동용 15,000원). 점프슈트 32,000원, 브랜드의류 42,000원. 고급장비 3~4시간 30,000원·7시간 35,000원·종일 40,000원. 바이저 헬멧 15,000원."
  },
  {
    shopId: "high1-ski-no1",
    sourceName: "하이원스키샵1호점 이용가격",
    sourceUrl: "https://www.hi-one.kr/sub/sub04_02.php",
    verificationNote: "업체 사이트의 26/27 시즌 요금 기준(2026-12-09 확인).",
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 22000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "성인 일반의류는 없고 고급의류 22,000원이 가장 낮다. 고급장비 종일 40,000원."
  },
  {
    shopId: "high1-kk-8619810",
    sourceName: "월드스키 렌탈·리프트 요금",
    sourceUrl: "https://www.high1worldski.co.kr/kwa-1131929",
    verificationNote: "업체 사이트의 26/27 요금(공지 '26/27 신상의류 입고', 리프트 11/27~폐장 기간표) 기준(2026-12-09 확인).",
    hours: { short: "3~4시간", long: "5~7시간" },
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts("2026-11-27", commonOff, commonPeak, "월드스키 요금(소인 동일). 리프트권은 예약 고객에게 제공.", "https://www.high1worldski.co.kr/kwa-liftguide"),
    memo: "일반의류(상·하의 종일) 기준. 고급의류 20,000원, 최고급 30,000원. 고급장비 3~4시간 20,000원·5~7시간 25,000원·종일 30,000원. 손목보호대 3,000원, 바이저 헬멧 15,000원."
  },
  {
    shopId: "high1-kk-8619810",
    sourceName: "월드스키 렌탈·리프트 요금",
    sourceUrl: "https://www.high1worldski.co.kr/kwa-1131929",
    verificationNote: "업체 사이트의 26/27 요금 기준(2026-12-09 확인).",
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "일반의류 기준. 고급장비 종일 30,000원."
  },
  {
    shopId: "high1-seven-ski",
    sourceName: "하이원세븐스키 26/27 이용요금",
    sourceUrl: "https://www.7ski.co.kr/bbs/_a_price.php",
    verificationNote: "업체 요금 페이지의 '26/27 세븐스키 패키지'와 26년 12월 18일~27년 2월 21일 성수기 날짜 기준(2026-12-09 확인).",
    hours: shortLongHours,
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts("2026-11-27", commonOff, commonPeak, "예약 고객에게 제공하는 할인 리프트(성수기 35%, 준성수기 주중 50%·주말 40%). 하이원 사정에 따라 바뀔 수 있다."),
    memo: "의류는 고급의류 기준(3~4시간 15,000원, 7시간·종일 20,000원). 점프슈트·프리미엄의류 30,000원. 바이저 헬멧 15,000원, 헬멧+고글(고급) 15,000원."
  },
  {
    shopId: "high1-seven-ski",
    sourceName: "하이원세븐스키 26/27 이용요금",
    sourceUrl: "https://www.7ski.co.kr/bbs/_a_price.php",
    verificationNote: "업체 요금 페이지의 26/27 요금 기준(2026-12-09 확인).",
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 20000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "고급의류 기준. 점프슈트·프리미엄의류 30,000원."
  },
  {
    shopId: "high1-high-and-high",
    sourceName: "하이앤하이 요금안내",
    sourceUrl: "https://www.highnhigh.com/bbs/board.php?bo_table=rental",
    verificationNote: "업체 리프트 요금 페이지의 2026.11.27~ 시즌 기간표와 렌탈 요금표 기준(2026-12-09 확인). 렌탈 요금표 자체에는 시즌 표기가 없고 같은 사이트의 26/27 안내를 근거로 했다.",
    hours: { short: "3~4시간", long: "5~7시간" },
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts("2026-11-27", commonOff, [["3h", 42000], ["4h", 47000], ["7h", 57000], ["full_day", 72000]], "하이앤하이 제휴가. 하이앤하이 예약 고객에게 제공한다. 종일권은 13시간권으로 표기.", "https://www.highnhigh.com/bbs/board.php?bo_table=lift"),
    memo: "일반의류 하루 기준. 고급의류 20,000원, 프리미엄 30,000원."
  },
  {
    shopId: "high1-high-and-high",
    sourceName: "하이앤하이 요금안내",
    sourceUrl: "https://www.highnhigh.com/bbs/board.php?bo_table=rental",
    verificationNote: "업체 렌탈 요금표 기준(2026-12-09 확인).",
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "일반의류 기준. 종일(13시간)권."
  },
  {
    shopId: "high1-kk-1274154187",
    sourceName: "우리하이원스키샵 장비·리프트·득템패키지",
    sourceUrl: "https://woorihigh1.kr/rental/equipment",
    verificationNote: "업체 사이트의 26/27 요금(리프트 26.11.24~ 기간표, '26/27 SEASON' 공지) 기준(2026-12-09 확인). 의류 가격은 득템패키지 안내문 기준이며 의류 페이지 자체는 이미지라 읽지 못했다.",
    hours: shortLongHours,
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts(
      "2026-11-24",
      [["3h", 34000, 41000], ["4h", 38000, 45000], ["7h", 44000, 53000], ["full_day", 57000, 68000]],
      [["3h", 43000], ["4h", 48000], ["7h", 57000], ["full_day", 73000]],
      "렌탈·강습 이용 고객에게 주는 리프트 제휴가. 사이트가 7시간 정상가를 86,000원으로 적어(공식 88,000원) 7시간 값에 차이가 있을 수 있다.",
      "https://woorihigh1.kr/rental/lift"
    ),
    liftPackage: seasonalPackages(
      "2026-11-24",
      false,
      [["3h", 48000, 55000], ["4h", 52000, 59000], ["7h", 63000, 72000], ["full_day", 81000, 92000]],
      [["3h", 57000], ["4h", 62000], ["7h", 76000], ["full_day", 97000]],
      "득템패키지(장비+리프트). 의류 미포함이며 고급스키·인라인·해머데크는 15,000원 추가."
    ),
    memo: "의류는 베이직라인 성인 15,000원 기준. 시그니처라인 30,000원, 리미티드라인 40,000원. 캐릭터 헬멧(고글 포함)·캐릭터 보호대 15,000원, 바이저 헬멧 15,000원. 고급스키·인라인·해머데크 3~4시간 30,000원·7시간 35,000원·종일 40,000원."
  },
  {
    shopId: "high1-kk-1274154187",
    sourceName: "우리하이원스키샵 장비·리프트·득템패키지",
    sourceUrl: "https://woorihigh1.kr/rental/equipment",
    verificationNote: "업체 사이트의 26/27 요금 기준(2026-12-09 확인).",
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "베이직라인 성인 의류 기준."
  },
  {
    shopId: "high1-repo4u",
    sourceName: "레포투유 렌탈·리프트 요금",
    sourceUrl: "https://www.skicamp.co.kr/main/html.php?htmid=service/skirental.html",
    verificationNote: "업체 사이트의 '2026-27 스키 시즌 하이원스키장 리프트권' 안내와 렌탈 요금 기준(2026-12-09 확인). 렌탈·의류 페이지 자체에는 시즌 표기가 없다.",
    hours: { short: "3~4시간", long: "5~7시간" },
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts(
      "2026-11-24",
      [["3h", 33000, 40000], ["4h", 37000, 44000], ["7h", 43000, 52000], ["full_day", 56000, 67000]],
      [["3h", 42000], ["4h", 47000], ["7h", 56000], ["full_day", 72000]],
      "리프트권 최대 할인가(발권 대행료 포함). 사이트가 7시간 정상가를 86,000원으로 적어(공식 88,000원) 7시간 값에 차이가 있을 수 있다. 정상가 차액이 생길 수 있다고 안내한다.",
      "https://www.skicamp.co.kr/main/html.php?htmid=service/riftrental.html"
    ),
    memo: "일반의류 1일 기준. 고급의류 20,000원, 신상의류 30,000원. 바이저 헬멧 15,000원. 리프트+장비 패키지는 따로 사는 값보다 비싸 넣지 않았다. 사전 예약 시 장비 할인, 단체는 추가 할인."
  },
  {
    shopId: "high1-repo4u",
    sourceName: "레포투유 렌탈·리프트 요금",
    sourceUrl: "https://www.skicamp.co.kr/main/html.php?htmid=service/skirental.html",
    verificationNote: "업체 사이트의 렌탈 요금 기준(2026-12-09 확인).",
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "일반의류 기준."
  },
  {
    shopId: "high1-snowman",
    sourceName: "눈사람스키 요금안내",
    sourceUrl: "https://snowmanski.co.kr/theme/darm_theme_light02/page_html/price_info.html",
    verificationNote: "업체 요금안내 페이지의 기간표(11.27~12.17, 12.18~2.21, 2.22~폐장)와 요금 기준(2026-12-13 라이브 확인). 요금안내 페이지 자체에는 연도 표기가 없고 홈 배너에 '25/26 시즌 프리미엄 신상 의류 입고' 문구가 남아 있어 시즌 표기는 미확정이다.",
    checkedAt: "2026-12-13",
    hours: shortLongHours,
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts("2026-11-27", commonOff, commonPeak, "예약 고객에게 제공하는 리프트 제휴가. 하이원 정상가(66,000/73,000/88,000/111,000원) 기준.", "https://snowmanski.co.kr/theme/darm_theme_light02/page_html/price_info.html"),
    memo: "일반의류 종일 기준. 고급의류 20,000원, 최고급의류 25,000원, 스페셜의류 30,000원, 점프슈트 35,000원. 프리미엄장비 3~4시간 20,000원·7시간 25,000원·종일 30,000원. 바이저 헬멧 20,000원(다른 샵 15,000원보다 비싸다), 고급고글 10,000원."
  },
  {
    shopId: "high1-snowman",
    sourceName: "눈사람스키 요금안내",
    sourceUrl: "https://snowmanski.co.kr/theme/darm_theme_light02/page_html/price_info.html",
    verificationNote: "업체 요금안내 페이지 기준(2026-12-13 라이브 확인).",
    checkedAt: "2026-12-13",
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "일반의류 종일 기준."
  },
  {
    shopId: "high1-gamja",
    sourceName: "감자스키 요금안내",
    sourceUrl: "https://high1top.com/15",
    verificationNote: "업체 요금안내·리프트 페이지의 26/27 기간표 기준(2026-12-13 라이브 확인). 홈 팝업의 리프트 50% 할인 문구와 리프트 탭의 기간이 달라 리프트 할인 시작일은 메모 참조.",
    checkedAt: "2026-12-13",
    hours: shortLongHours,
    equipment: { short: 15000, long: 20000 },
    clothing: flat(20000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: [
      { sourceUrl: "https://high1top.com/16", memo: "홈 팝업은 '리프트권 50% 할인 12월 8일부터 별도공지시까지, 렌탈 품목만 예약'이라고 해 리프트 탭의 11.27~12.04 50% 기간과 시작일이 다르다. 팝업 문구가 맞는지 확인이 필요하다.", period: { key: "off-early", label: "준성수기 11/27~12/04 (50%)", validFrom: "2026-11-27", validTo: "2026-12-04" }, prices: gamjaEarlyOff.map(([timeSlot, weekday, weekend]) => ({ timeSlot, weekday, weekend })) },
      ...seasonalLifts("2026-12-05", commonOff, commonPeak, "홈 팝업의 50% 할인 시작일(12월 8일~)과 리프트 탭의 기간이 달라 팝업 문구가 맞는지 확인이 필요하다.", "https://high1top.com/16")
    ],
    memo: "의류는 등급·시간 구분 없는 단일권 20,000원(종일 기준). 인라인·숏스키 3~4시간 20,000원·7시간 30,000원·종일 40,000원, 해머데크 30,000·40,000·50,000원, 스텝온(이월) 20,000·30,000·40,000원. 캐릭터보호대 10,000원, 바이저 헬멧 15,000원."
  },
  {
    shopId: "high1-gamja",
    sourceName: "감자스키 요금안내",
    sourceUrl: "https://high1top.com/15",
    verificationNote: "업체 요금안내 페이지 기준(2026-12-13 라이브 확인).",
    checkedAt: "2026-12-13",
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 20000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "의류 단일권 20,000원(종일 기준)."
  },
  {
    shopId: "high1-donggang-explorer",
    sourceName: "동강탐험대 하이원스키렌탈샵 26/27 요금",
    sourceUrl: "https://www.hioneski.co.kr/",
    verificationNote: "업체 '2026-27 스키 시즌' 리프트·렌탈 요금표 기준(2026-12-17 확인). 준성수기는 개장일(11/24)~12/17·2/22~폐장, 성수기는 12/18~2/21. 리프트 7시간 정상가는 86,000원으로 적혀 있어 공식 88,000원과 다르다.",
    checkedAt: checkedAt1217,
    hours: { short: "3~4시간", long: "5~7시간" },
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts(
      "2026-11-24",
      [["3h", 33000, 40000], ["4h", 37000, 44000], ["7h", 43000, 52000], ["full_day", 56000, 67000]],
      [["3h", 42000], ["4h", 47000], ["7h", 56000], ["full_day", 72000]],
      "리프트권 최대 할인가(발권 대행료 포함). 사이트가 7시간 정상가를 86,000원으로 적어(공식 88,000원) 7시간 값에 차이가 있을 수 있다. 정상가 차액이 생길 수 있다고 안내한다."
    ),
    memo: "일반의류 1일 기준. 고급의류 20,000원, 신상의류 30,000원. 바이저 헬멧 15,000원. 리프트+장비 패키지는 따로 사는 값보다 비싸 넣지 않았다(준성수기 주중 3시간 51,300원 vs 리프트 33,000원+장비 15,000원). 의류는 현장 도착 후 현장 결제, 고글·헬멧·보호대 렌탈과 장갑은 현장 구매."
  },
  {
    shopId: "high1-donggang-explorer",
    sourceName: "동강탐험대 하이원스키렌탈샵 26/27 요금",
    sourceUrl: "https://www.hioneski.co.kr/",
    verificationNote: "업체 렌탈 요금표 기준(2026-12-17 확인).",
    checkedAt: checkedAt1217,
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "일반의류 1일 기준."
  },
  {
    shopId: "high1-wolnam",
    sourceName: "월남스키 26/27 요금",
    sourceUrl: "https://place.map.kakao.com/12624780",
    verificationNote: "자체 사이트가 없어 HotHyun이 수집한 업체 26/27 요금표 스크린샷(2026-12-17) 기준. 준성수기 11/27~12/17·2/22~폐장, 성수기 12/18~2/21.",
    checkedAt: checkedAt1217,
    hours: { short: "3~4시간", long: "5~7시간" },
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts("2026-11-27", commonOff, commonPeak, "월남스키 예약 고객에게 제공하는 리프트 제휴가."),
    memo: "일반의류 기준. 고급의류 20,000원, 최고급의류 30,000원. 바이저 헬멧 15,000원. 장갑·모자는 대여 품목이 아니다. 당일 패키지 상품은 예약 필수(예약금 30,000원)."
  },
  {
    shopId: "high1-wolnam",
    sourceName: "월남스키 26/27 요금",
    sourceUrl: "https://place.map.kakao.com/12624780",
    verificationNote: "업체 요금표 스크린샷 기준(2026-12-17 확인).",
    checkedAt: checkedAt1217,
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "일반의류 기준."
  },
  {
    shopId: "high1-myski",
    sourceName: "마이스키 전체 대여 요금표",
    sourceUrl: "https://high1myski.com/",
    verificationNote: "업체 '마이스키 전체 대여 요금표'와 '마이스키 하이원 리프트 요금표' 기준(2026-12-17 확인). 성수기 12/18~2/21, 준성수기 11/27~12/17·2/22~폐장. 소인권 폐지.",
    checkedAt: checkedAt1217,
    hours: { short: "3~4시간", long: "5~7시간" },
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts("2026-11-27", commonOff, commonPeak, "마이스키 리프트 제휴가(성수기 35%·준성수기 주중 50%·주말 40% 할인)."),
    memo: "의류는 고급 15,000원 기준. 프리미엄의류 25,000원, 스페셜의류 40,000원. 프리미엄장비(스키·숏스키·인라인) 3~4시간 20,000원·7시간 30,000원·종일 40,000원, 최상급장비(회전스키·해머데크·알파인보드) 30,000·40,000·50,000원. 바이저 헬멧 15,000원(일반 헬멧 가격 미표기), 고글 대여 5,000원."
  },
  {
    shopId: "high1-myski",
    sourceName: "마이스키 전체 대여 요금표",
    sourceUrl: "https://high1myski.com/",
    verificationNote: "업체 대여 요금표 기준(2026-12-17 확인).",
    checkedAt: checkedAt1217,
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "고급의류 기준. 프리미엄장비 종일 40,000원, 최상급장비 종일 50,000원."
  },
  {
    shopId: "high1-kk-1221061846",
    sourceName: "스타스키샵 이용 요금 안내",
    sourceUrl: "https://place.map.kakao.com/1221061846",
    verificationNote: "자체 사이트가 없어 HotHyun이 수집한 업체 이용 요금 안내 스크린샷(2026-12-17) 기준. 성수기 12/19~2/21. 준성수기 시작일은 표에 없어 다른 샵과 같은 11/27로 적었다.",
    checkedAt: checkedAt1217,
    hours: shortLongHours,
    equipment: { short: 15000, long: 20000 },
    clothing: flat(20000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLiftsRange(
      "2026-11-27", "2026-12-18", "2026-12-19", "2027-02-21", "2027-02-22",
      commonOff, commonPeak,
      "스타스키샵 리프트 제휴가. 성수기는 12/19부터다."
    ),
    memo: "의류는 상의 10,000원+하의 10,000원(시간 구분 없음). 해머데크·인라인스키·슬레드독 3~4시간 30,000원·5~7시간 35,000원·13시간 40,000원. 바이저 헬멧 15,000원. 종일은 13시간권."
  },
  {
    shopId: "high1-kk-1221061846",
    sourceName: "스타스키샵 이용 요금 안내",
    sourceUrl: "https://place.map.kakao.com/1221061846",
    verificationNote: "업체 이용 요금 안내 스크린샷 기준(2026-12-17 확인).",
    checkedAt: checkedAt1217,
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 20000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "의류는 상의+하의 20,000원. 종일은 13시간권."
  },
  {
    shopId: "high1-sereno",
    sourceName: "쎄레노 스키샵 장비·리프트 요금",
    sourceUrl: "https://place.map.kakao.com/336790624",
    verificationNote: "자체 사이트가 없어 HotHyun이 수집한 업체 요금표 스크린샷(2026-12-17) 기준. 준성수기 11/27~12/17·2/22~폐장, 성수기 12/18~2/21. 리프트 7시간 정상가는 86,000원으로 적혀 있어 공식 88,000원과 다르다.",
    checkedAt: checkedAt1217,
    hours: { short: "3~4시간", long: "5~7시간" },
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    lift: seasonalLifts("2026-11-27", commonOff, commonPeak, "쎄레노 리프트 제휴가. 사이트가 7시간 정상가를 86,000원으로 적어(공식 88,000원) 7시간 값에 차이가 있을 수 있다."),
    memo: "일반의류 하루 기준. 고급의류 20,000원, 최고급의류 30,000원. 보호장구 가격은 요금표에 없어 반영하지 않았다."
  },
  {
    shopId: "high1-sereno",
    sourceName: "쎄레노 스키샵 장비·리프트 요금",
    sourceUrl: "https://place.map.kakao.com/336790624",
    verificationNote: "업체 요금표 스크린샷 기준(2026-12-17 확인).",
    checkedAt: checkedAt1217,
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    memo: "일반의류 하루 기준."
  },
  {
    shopId: "high1-kk-1240262483",
    sourceName: "베스트스키 리프트·장비·의류 요금",
    sourceUrl: "https://place.map.kakao.com/1240262483",
    verificationNote: "자체 사이트가 없어 HotHyun이 수집한 업체 요금표 스크린샷(2026-12-17) 기준. 성수기 12/20~2/22, 준성수기 11/27~12/17·2/22~폐장 — 샵 표가 성수기 종료일과 준성수기 시작일을 모두 2/22로 적어 2/22는 성수기가로 적용했다.",
    checkedAt: checkedAt1217,
    hours: shortLongHours,
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLiftsRange(
      "2026-11-27", "2026-12-19", "2026-12-20", "2027-02-22", "2027-02-23",
      commonOff, commonPeak,
      "베스트스키 리프트 제휴가. 성수기는 12/20~2/22다."
    ),
    memo: "일반의류 종일 기준. 고급의류 20,000원, 신상·프리미엄의류 30,000원. 고급장비(숏스키·인라인) 3~4시간 20,000원·7시간 30,000원·종일 40,000원. 바이저 헬멧 15,000원."
  },
  {
    shopId: "high1-kk-1240262483",
    sourceName: "베스트스키 리프트·장비·의류 요금",
    sourceUrl: "https://place.map.kakao.com/1240262483",
    verificationNote: "업체 요금표 스크린샷 기준(2026-12-17 확인).",
    checkedAt: checkedAt1217,
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "일반의류 종일 기준. 고급장비 종일 40,000원."
  },
  {
    shopId: "high1-winter-world",
    sourceName: "겨울세상 장비·리프트 요금",
    sourceUrl: "http://www.겨울세상.com/",
    verificationNote: "업체 요금소개 페이지 스크린샷(2026-12-17) 기준. 성수기 12/18~2/21, 준성수기 11/27~12/17·2/22~폐장. 요금표에 의류·보호장구 가격이 없어 넣지 않았다.",
    checkedAt: checkedAt1217,
    hours: { short: "3~4시간", long: "5~7시간" },
    equipment: { short: 15000, long: 20000 },
    lift: seasonalLifts("2026-11-27", commonOff, commonPeak, "겨울세상 예약 고객에게 제공하는 리프트 제휴가."),
    memo: "샵 요금표의 '하이원 요금' 장비 열(대인 26,000/소인 20,000원 등)은 공식가(28,000/38,000/54,000원, 소인 구분 없음)와 달라 공식가로 쓰지 않았다. Step-on 3~4시간 30,000원·5~7시간 40,000원·종일 50,000원. 의류·보호장구 가격은 요금표에 없어 반영하지 않았다."
  },
  {
    shopId: "high1-winter-world",
    sourceName: "겨울세상 장비·리프트 요금",
    sourceUrl: "http://www.겨울세상.com/",
    verificationNote: "업체 요금소개 페이지 스크린샷 기준(2026-12-17 확인).",
    checkedAt: checkedAt1217,
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    memo: "Step-on 종일 50,000원."
  },
  {
    shopId: "high1-noonnara",
    sourceName: "눈의나라 리프트·장비·의류 요금",
    sourceUrl: "https://www.noonnara.com/",
    verificationNote: "업체 요금 이미지(2026-12-17 수집) 기준. 성수기 12/18~2/21, 준성수기 11/27~12/17·2/22~폐장. 대인·소인 동일가. 장갑·바라클라바·넥워머·양말·레깅스는 구매용품이라 넣지 않았다.",
    checkedAt: checkedAt1217,
    hours: shortLongHours,
    equipment: { short: 15000, long: 20000 },
    clothing: flat(20000),
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts("2026-11-27", commonOff, commonPeak, "눈의나라 리프트 제휴가."),
    memo: "의류는 성인 고급복 20,000원 기준(1일). 아동복 15,000원, (이월)최고급복 25,000원, (신상)최고급복 30,000원. 고급장비 3~4시간 19,000원·7시간 28,000원·종일 37,000원, 인라인 일반 20,000·30,000·40,000원·고급 28,000·38,000·48,000원, 숏스키 고급 19,000·28,000·37,000원, 해머 30,000·40,000·50,000원. 보호대는 세트 5,000원·낱개 3,000원. 바이저 헬멧 15,000원."
  },
  {
    shopId: "high1-noonnara",
    sourceName: "눈의나라 리프트·장비·의류 요금",
    sourceUrl: "https://www.noonnara.com/",
    verificationNote: "업체 요금 이미지 기준(2026-12-17 확인).",
    checkedAt: checkedAt1217,
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 20000 },
    helmet: { short: 5000 },
    goggles: { short: 5000 },
    protective: { short: 5000 },
    memo: "성인 고급복 20,000원 기준. 고급장비 종일 37,000원."
  },
  {
    shopId: "high1-seolleim",
    sourceName: "설래임 리프트·장비·의류 요금",
    sourceUrl: "http://www.xn--hj2b14p69e.kr/",
    verificationNote: "업체 요금안내 페이지 스크린샷(2026-12-17) 기준. 성수기 12/18~2/21, 준성수기 개장일(11/24)~12/17·2/22~폐장. 리프트 7시간 정상가는 86,000원으로 적혀 있어 공식 88,000원과 다르다. 모든 할인 요금은 현금가 기준. 사이트는 http만 열리고 https는 응답이 없다(2026-12-17 확인).",
    checkedAt: checkedAt1217,
    hours: shortLongHours,
    equipment: { short: 15000, long: 20000 },
    clothing: flat(15000),
    helmet: flat(5000),
    protective: flat(5000),
    lift: seasonalLifts(
      "2026-11-24",
      commonOff, commonPeak,
      "설래임 리프트 제휴가. 사이트가 7시간 정상가를 86,000원으로 적어(공식 88,000원) 7시간 값에 차이가 있을 수 있다."
    ),
    memo: "일반의류 당일 기준. 고급의류 20,000원, 최고급의류 30,000원. 고급장비 3~4시간 20,000원·7시간 25,000원·종일 30,000원, 인라인스키·해머보드 30,000·35,000·40,000원, 월드컵데모스키 50,000·70,000·90,000원. 모든 할인 요금은 현금가 기준, 단체할인은 별도 문의."
  },
  {
    shopId: "high1-seolleim",
    sourceName: "설래임 리프트·장비·의류 요금",
    sourceUrl: "http://www.xn--hj2b14p69e.kr/",
    verificationNote: "업체 요금안내 페이지 스크린샷 기준(2026-12-17 확인). 사이트는 http만 열린다.",
    checkedAt: checkedAt1217,
    slots: fullDaySlots,
    hours: fullDayHours,
    equipment: { short: 25000 },
    clothing: { short: 15000 },
    helmet: { short: 5000 },
    protective: { short: 5000 },
    memo: "일반의류 당일 기준. 고급장비 종일 30,000원."
  }
];

export const high1ShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "high1",
  checkedAt,
  slots: { short: ["3h", "4h"], long: ["7h"] },
  shops: shopRates
});

const verified = verifiedShop(checkedAt);
const verified1213 = verifiedShop("2026-12-13");
const verified1217 = verifiedShop("2026-12-17");

export const high1ShopUpdates2627: Record<string, ShopUpdate> = {
  "high1-official-rental": verified("공식 26/27 스키·보드 대여 요금 확인(2026-11-26). 4시간 28,000원·7시간 38,000원·종일 54,000원, 헬멧 무료. 의류 렌탈 가격은 공식 페이지에 없어요.", {
    sourceUrl: "https://www.high1.com/ski/contents.do?key=750", lastCheckedAt: "2026-11-26", recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "high1-ski-no1": verified("26/27 장비·의류·보호구와 시즌별 리프트 할인·착한/감동 패키지 가격 확인. 의류는 성인 고급의류 기준입니다.", {
    sourceUrl: "https://www.hi-one.kr/sub/sub04_02.php", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트패키지"]
  }),
  "high1-kk-8619810": verified("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인.", {
    url: "https://www.high1worldski.co.kr/", sourceUrl: "https://www.high1worldski.co.kr/kwa-1131929", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-seven-ski": verified("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인.", {
    url: "https://www.7ski.co.kr/", sourceUrl: "https://www.7ski.co.kr/bbs/_a_price.php", phone: "033-591-6777 / 010-5688-9154", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-high-and-high": verified("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인.", {
    url: "https://www.highnhigh.com/", sourceUrl: "https://www.highnhigh.com/bbs/board.php?bo_table=rental", phone: "033-591-7377 / 010-6295-7477", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-kk-1274154187": verified("26/27 장비·의류·보호구와 시즌별 리프트 할인·득템패키지 가격 확인. 장비 배달 서비스가 있습니다.", {
    url: "https://woorihigh1.kr/", sourceUrl: "https://woorihigh1.kr/rental/equipment", clothingRentalAvailable: true, liftTicketSalesAvailable: true, deliveryAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트패키지", "장비배달"]
  }),
  "high1-repo4u": verified("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인. 스키캠프·강습 센터를 함께 운영합니다.", {
    sourceUrl: "https://www.skicamp.co.kr/main/html.php?htmid=service/skirental.html", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "강습", "리프트할인"]
  }),
  "high1-snowman": verified1213("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인. 요금안내 페이지에 연도 표기가 없어 시즌 표기는 전화·현장 확인이 필요하다. 픽업 여부는 업체 페이지에서 확인되지 않았다.", {
    url: "https://snowmanski.co.kr/", sourceUrl: "https://snowmanski.co.kr/theme/darm_theme_light02/page_html/price_info.html", phone: "010-2114-4090", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-gamja": verified1213("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인. 홈 팝업의 리프트 50% 할인 문구와 리프트 탭 기간이 달라 할인 시작일은 확인이 필요하다. 픽업 여부는 업체 페이지에서 확인되지 않았다.", {
    url: "https://high1top.com/", sourceUrl: "https://high1top.com/15", address: "강원특별자치도 정선군 고한읍 고한로 36", phone: "010-4047-2176 / 033-591-1588", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-donggang-explorer": verified1217("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인. 레포투유와 같은 동강 계열 제휴가(1544-3414 공유)지만 대표·주소·현장 전화가 다른 별도 매장이다.", {
    sourceUrl: "https://www.hioneski.co.kr/", phone: "033-592-7200 / 1544-3414 / 010-9265-8272", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-wolnam": verified1217("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인. 자체 사이트가 없어 요금표 스크린샷으로 확인했다.", {
    sourceUrl: "https://place.map.kakao.com/12624780", phone: "010-3862-9665 / 010-6370-9665", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-myski": verified1217("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인. 25/26 값은 이번 확인으로 대체됐다.", {
    url: "https://high1myski.com/", sourceUrl: "https://high1myski.com/", phone: "033-591-0175", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-kk-1221061846": verified1217("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인. 성수기는 12/19부터다. 카카오 등록 전화(033-590-1111)와 요금표 고객센터(033-591-8844)가 달라 요금표 번호를 썼다.", {
    sourceUrl: "https://place.map.kakao.com/1221061846", phone: "070-8885-8844 / 033-591-8844 / 010-5556-8844", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-sereno": verified1217("26/27 장비·의류와 시즌별 리프트 할인 가격 확인. 보호장구 가격은 요금표에 없어 반영하지 않았다.", {
    sourceUrl: "https://place.map.kakao.com/336790624", phone: "010-5716-1369 / 010-5691-1369", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-kk-1240262483": verified1217("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인. 성수기는 12/20~2/22다.", {
    name: "베스트스키샵", sourceUrl: "https://place.map.kakao.com/1240262483", phone: "033-592-8874", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-winter-world": verified1217("26/27 장비와 시즌별 리프트 할인 가격 확인. 요금표에 의류·보호장구 가격이 없어 반영하지 않았다.", {
    url: "http://www.겨울세상.com/", sourceUrl: "http://www.겨울세상.com/", phone: "033-591-7794 / 010-2371-7464", clothingRentalAvailable: false, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "리프트할인"]
  }),
  "high1-noonnara": verified1217("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인.", {
    url: "https://www.noonnara.com/", sourceUrl: "https://www.noonnara.com/", phone: "033-591-1221 / 010-4926-7100", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "high1-seolleim": verified1217("26/27 장비·의류·보호구와 시즌별 리프트 할인 가격 확인. 주소는 HotHyun 확인(2026-12-17) 및 네이버 장소 기준 고한리 120-4이다. 도로명 주소 고한로 47 경빌딩 1층과 같은 건물이다. 좌표는 네이버 장소(12442892) 기준 37.2071625, 128.844448이다.", {
    url: "http://www.xn--hj2b14p69e.kr/", sourceUrl: "http://www.xn--hj2b14p69e.kr/", phone: "033-591-4609", address: "강원특별자치도 정선군 고한읍 고한리 120-4", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"]
  })
};
