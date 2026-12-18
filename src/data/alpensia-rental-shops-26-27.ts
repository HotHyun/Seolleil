import { buildShopRentalRules, verifiedShop, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, RentalShop } from "@/lib/types";

// 알펜시아 외부 렌탈샵 26/27 요금(2026-12-14 라이브 재확인 + 2026-12-18 HotHyun 제공 노트·스크린샷 병합).
// 2026-12-18 병합: 비버네·친절한·스키존·화이트스포츠를 26/27 확정으로 승격하고 포인트스키·타타타를 신규 반영했다.
// 스키911·디스커버리·WAUG는 HotHyun 결정으로 26/27 목록에서 제외했다(25/26 데이터는 참고용으로 유지).
// 2026-12-18 후속(HotHyun 답변): 용평스키존은 리프트권 표기가 명확하지 않아 목록에서 제외했고,
// 타타타 패키지 2종을 슬롯 선택 가능한 번들로 만들었으며, 겨울이야기를 제공 사진 3장으로 신규 반영했다.
const checkedAt = "2026-12-14";
const checkedAt18 = "2026-12-18";
const alpensiaSlots = { short: ["4h", "night"], long: ["full_day", "7h"] } as const;
const alpensiaHours = { short: "1타임", long: "2타임" };

const shopRates: ShopRates[] = [
  {
    shopId: "alpensia-beaver",
    sourceName: "비버네렌탈샵 렌탈·리프트 요금",
    sourceUrl: "https://beavers.kr/bbs/board.php?bo_table=yb_package01",
    verificationNote: "업체 공식 요금표 기준(2026-12-14 라이브 재확인, 가격 일치). 요금표에 26/27 표기가 없어 참고가로 분류했으나, 2026-12-18 HotHyun이 26/27 요금인 것으로 판명됐다고 확인해 26/27 확정으로 승격했다. 1·2타임 가격을 알펜시아 공식 판매 시간권에 대응했다.",
    checkedAt: checkedAt18,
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
    verificationNote: "2026-12-18 HotHyun 제공 스크린샷 2장(리프트 요금안내·스키/보드 의류 렌탈 요금안내) 기준. HotHyun이 26/27 시즌 가격이라고 확인해 26/27 확정으로 승격했다. 좋은 등급 장비·의류 1타임 20,000원·2타임 25,000원으로 기존 코드 값과 일치한다. 리프트는 '정상가격 대비 최저가 보장, 전화 문의'만 안내하고 할인 가격을 게시하지 않아 리프트 가격 규칙은 만들지 않았다. 스크린샷 리프트 표의 정상가(오전·오후 54,000원 등)는 구 요금이라 쓰지 않았다.",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 25000 },
    helmet: { short: 5000, long: 10000 },
    goggles: { short: 5000, long: 10000 },
    protective: { short: 5000, long: 10000 },
    memo: "좋은 등급 장비·의류 기준. 최고급 장비는 1타임 30,000원·2타임 35,000원·3타임(종일) 40,000원, 의류는 등급과 무관하게 20,000/25,000/30,000원이다. 바이저헬멧(고글+헬멧 일체형) 1타임 15,000원·2타임 20,000원, 시즌 렌탈권 좋은 200,000원·최고급 300,000원. 리프트 할인은 최저가 보장·전화 문의만 안내해 금액은 입력하지 않았다."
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
    verificationNote: "업체 공식 사이트의 명시적 26/27 장비·의류·리프트 요금표 기준(2026-12-14 라이브 재확인, 2026-12-18 HotHyun 제공 스크린샷 2장으로 전 값 재확인, 변동 없음). 리프트 할인은 이용 하루 전 예약 조건이다.",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: [20000, 25000], long: [30000, 35000] },
    clothing: { short: [20000, 30000], long: [30000, 40000] },
    helmet: { short: 5000, long: 10000 },
    goggles: { short: 5000, long: 10000 },
    protective: { short: 5000, long: 10000 },
    lift: {
      sourceUrl: "https://bboski.co.kr/rates/lift/",
      condition: "이용 1일 전 예약",
      memo: "사이트의 대인·소인 공통 균일 판매가(오전·오후·야간 35,500원, 주간·후야 46,000원). 같은 표의 리조트 비교가격은 샵 정상가가 아니므로 listPrice로 쓰지 않았다. 표의 야간 소인 정상가는 36,000원으로 표기돼 있으나 공식 정상가는 35,000원이다.",
      prices: [
        { timeSlot: "4h", weekday: 35500, weekend: 35500, childWeekday: 35500, childWeekend: 35500 },
        { timeSlot: "night", weekday: 35500, weekend: 35500, childWeekday: 35500, childWeekend: 35500 },
        { timeSlot: "full_day", weekday: 46000, weekend: 46000, childWeekday: 46000, childWeekend: 46000 },
        { timeSlot: "7h", weekday: 46000, weekend: 46000, childWeekday: 46000, childWeekend: 46000 }
      ]
    },
    memo: "프리미엄 초급 장비와 프리미엄 의류 예약 할인가. 프리미엄 중급 장비·숏스키·블레이드·인라인스키는 1타임 25,000원·2타임 35,000원, 하이엔드 장비 40,000/60,000원부터, 하이엔드 의류 30,000/40,000원, 바이저헬멧 15,000/20,000원이다. 리프트+장비 묶음 가격은 확인되지 않아 생성하지 않았다."
  },
  {
    shopId: "alpensia-white-sports",
    sourceName: "화이트스포츠 알펜시아 렌탈 요금",
    sourceUrl: "https://white-sports.co.kr/product/용평-알펜시아-일반스키-렌탈-1타임/87/",
    verificationNote: "업체 사이트의 용평·알펜시아 상품에서 일반 장비·의류 1·2타임 가격을 확인했다(2026-12-14 라이브 재확인, 가격 일치). 2026-12-18 HotHyun이 장비·의류는 용평 조사와 동일하다고 확인해 26/27 확정으로 승격했다. 같은 날 후속 확인: 2타임은 25,000원이며 스키 같은 장비 항목도 2타임이면 모두 1타임보다 5,000원 비싸다는 기준을 확인했다(장비·의류 1타임 20,000원·2타임 25,000원이 이 기준과 일치). 안전장비 가격은 확인된 값이 없어 규칙을 만들지 않았다. 리프트권은 알펜시아 공식 리프트권의 40% 할인으로 안내한다고 해 추정가로만 기록했다(아래 별도 항목).",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 25000 },
    memo: "일반 장비·의류 기준(1타임 20,000원, 2타임은 +5,000원인 25,000원). 리프트 할인권은 현장 판매 안내만 있어 고정 가격을 입력하지 않았다."
  },
  {
    // 리프트 추정가만 따로 둔다. 장비·의류 확정 규칙과 confidence를 섞지 않기 위해서다.
    shopId: "alpensia-white-sports",
    sourceName: "화이트스포츠 알펜시아 리프트 할인 안내",
    sourceUrl: "https://white-sports.co.kr/",
    confidence: "estimated",
    verificationNote: "2026-12-18 HotHyun 노트: 리프트권은 알펜시아 공식 리프트권의 40% 할인으로 해준다고 해 공식가(오전·오후 59,000/48,000원, 야간 46,000/35,000원, 주간·후야 76,000/57,000원)의 60%를 계산한 추정가다. 업체가 게시한 확정 판매가가 아니므로 확정가로 승격하지 않는다.",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    lift: {
      memo: "공식 리프트가 40% 할인 계산값(추정). 현장 판매·날짜별 변동이 있을 수 있다. 공식 요금은 샵 listPrice로 저장하지 않았다.",
      prices: [
        { timeSlot: "4h", weekday: 35400, weekend: 35400, childWeekday: 28800, childWeekend: 28800 },
        { timeSlot: "night", weekday: 27600, weekend: 27600, childWeekday: 21000, childWeekend: 21000 },
        { timeSlot: "full_day", weekday: 45600, weekend: 45600, childWeekday: 34200, childWeekend: 34200 },
        { timeSlot: "7h", weekday: 45600, weekend: 45600, childWeekday: 34200, childWeekend: 34200 }
      ]
    }
  },
  {
    shopId: "alpensia-point-ski",
    sourceName: "포인트스키 알펜시아 렌탈·리프트 요금",
    sourceUrl: "https://pointski.org/rental",
    verificationNote: "2026-12-18 HotHyun 제공 스크린샷 2장(공식 홈페이지 pointski.org의 알펜시아 2026/27 WINTER SEASON 리프트 할인표와 장비·의류 요금 안내) 기준. 장비·의류는 4시간·8시간 값을 1·2타임에 대응했고 6시간 값은 알펜시아 시간권에 없어 메모에만 둔다. 리프트는 25~50% 할인표에서 강조된 40% 열(대인 오전·오후 35,500원·야간 28,000원·주간·후야 46,000원)을 반영했다. 소인 리프트 가격은 표에 없다.",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 30000 },
    lift: {
      memo: "공식 홈페이지 할인표의 강조 40% 열. 다른 열은 25%(주간·후야 57,000원·오전·오후 44,500원·야간 34,500원), 30%(53,500/41,500/32,500원), 35%(49,500/38,500/30,000원), 45%(42,000/32,500/25,500원), 50%(38,000/29,500/23,000원)이다. 정상요금은 알펜시아 공식 비교가격이며 샵 정상가로 취급하지 않는다.",
      prices: [
        { timeSlot: "4h", weekday: 35500, weekend: 35500 },
        { timeSlot: "night", weekday: 28000, weekend: 28000 },
        { timeSlot: "full_day", weekday: 46000, weekend: 46000 },
        { timeSlot: "7h", weekday: 46000, weekend: 46000 }
      ]
    },
    memo: "일반 장비·일반 의류 기준. 중급 장비 4시간 30,000원·8시간 40,000원, 프리미엄 장비 50,000/70,000원, 인라인스키 30,000/40,000원, 버튼 스텝온 35,000/45,000원, 프리미엄 의류 30,000/40,000원이다. 6시간 값은 일반 장비·의류 각 25,000원이다."
  },
  {
    shopId: "alpensia-tatata",
    sourceName: "타타타 알펜시아 렌탈·리프트 요금",
    sourceUrl: "https://www.tatataski.com/17",
    verificationNote: "2026-12-18 HotHyun 제공 스크린샷 3장(리뉴얼 홈페이지 tatataski.com의 렌탈 품목·패키지요금·알펜시아 리프트 할인가) 기준. 장비·의류는 4시간·8시간 값을 1·2타임에 대응했고 6시간 값은 메모에만 둔다. 리프트는 타타타 할인가 표의 대인·소인 값을 그대로 반영했다.",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: 25000, long: 35000 },
    clothing: { short: 25000, long: 35000 },
    helmet: { short: 5000, long: 5000 },
    goggles: { short: 5000, long: 5000 },
    protective: { short: 5000, long: 5000 },
    lift: {
      sourceUrl: "https://www.tatataski.com/17#tt-lift",
      memo: "타타타 할인가 표 기준. 표의 정상요금은 알펜시아 공식 26/27 비교가격이며 샵 정상가로 취급하지 않는다.",
      prices: [
        { timeSlot: "4h", weekday: 35500, weekend: 35500, childWeekday: 36000, childWeekend: 36000 },
        { timeSlot: "night", weekday: 28000, weekend: 28000, childWeekday: 26500, childWeekend: 26500 },
        { timeSlot: "full_day", weekday: 46000, weekend: 46000, childWeekday: 43000, childWeekend: 43000 },
        { timeSlot: "7h", weekday: 46000, weekend: 46000, childWeekday: 43000, childWeekend: 43000 }
      ]
    },
    memo: "신상 장비·신상 의류 기준. 2027시즌 신상장비·신상 점프슈트·신상 숏스키는 4시간 30,000원·8시간 40,000원, 신상 인라인스키 25,000/35,000원, 해머 데크 35,000/45,000원, 바이저 헬멧 20,000원, 거북이 보호대 세트 10,000원이다. 렌탈패키지·타타타패키지는 아래 번들 항목으로 슬롯에서 고를 수 있다. 6시간 값은 신상 장비·의류 각 30,000원이다."
  },
  // 타타타 패키지 2종(2026-12-18 HotHyun 후속 지시로 슬롯 선택 가능하게 반영).
  // 패키지 가격은 타임별로 달라 1·2타임을 나눠 적는다. 픽업서비스와 리프트 할인권은 포함 혜택이며,
  // 리프트 할인권은 리프트권 자체가 아니므로 리프트 가격으로 취급하지 않는다.
  {
    shopId: "alpensia-tatata",
    sourceName: "타타타 알펜시아 패키지 요금",
    sourceUrl: "https://www.tatataski.com/17",
    verificationNote: "2026-12-18 HotHyun 제공 패키지요금 스크린샷 기준. 렌탈패키지(신상 장비+신상 의류+픽업서비스+리프트 할인권) 1타임(4시간) 49,900원. 주말·성수기 추가 요금 없음으로 안내해 주중·주말 동일가로 입력했다.",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    bundle: {
      key: "rental-package",
      label: "렌탈패키지(장비+의류+픽업+리프트 할인권) 1타임",
      memo: "신상 장비+신상 의류+픽업서비스+리프트 할인권 포함. 리프트 할인권은 리프트권 자체가 아니라 할인 혜택이라 리프트권 가격은 따로 낸다. 주말·성수기 추가 요금 없음. 점프슈트 변경 +5,000원, 인라인스키 변경 +10,000원, 해머데크 변경 +15,000원.",
      weekday: 49900,
      weekend: 49900,
      tiers: ["short"]
    }
  },
  {
    shopId: "alpensia-tatata",
    sourceName: "타타타 알펜시아 패키지 요금",
    sourceUrl: "https://www.tatataski.com/17",
    verificationNote: "2026-12-18 HotHyun 제공 패키지요금 스크린샷 기준. 렌탈패키지(신상 장비+신상 의류+픽업서비스+리프트 할인권) 2타임(8시간) 59,900원. 주말·성수기 추가 요금 없음으로 안내해 주중·주말 동일가로 입력했다.",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    bundle: {
      key: "rental-package",
      label: "렌탈패키지(장비+의류+픽업+리프트 할인권) 2타임",
      memo: "신상 장비+신상 의류+픽업서비스+리프트 할인권 포함. 리프트 할인권은 리프트권 자체가 아니라 할인 혜택이라 리프트권 가격은 따로 낸다. 주말·성수기 추가 요금 없음. 점프슈트 변경 +5,000원, 인라인스키 변경 +10,000원, 해머데크 변경 +15,000원.",
      weekday: 59900,
      weekend: 59900,
      tiers: ["long"]
    }
  },
  {
    shopId: "alpensia-tatata",
    sourceName: "타타타 알펜시아 패키지 요금",
    sourceUrl: "https://www.tatataski.com/17",
    verificationNote: "2026-12-18 HotHyun 제공 패키지요금 스크린샷 기준. 타타타패키지(신상 장비+신상 의류+신상보호장구(엉덩이+무릎+헬멧)+픽업서비스+리프트 할인권) 1타임(4시간) 69,900원. 주말·성수기 추가 요금 없음으로 안내해 주중·주말 동일가로 입력했다.",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    bundle: {
      key: "tatata-package",
      label: "타타타패키지(장비+의류+보호장구+픽업+리프트 할인권) 1타임",
      memo: "신상 장비+신상 의류+신상보호장구(엉덩이+무릎+헬멧)+픽업서비스+리프트 할인권 포함. 리프트 할인권은 리프트권 자체가 아니라 할인 혜택이라 리프트권 가격은 따로 낸다. 주말·성수기 추가 요금 없음. 점프슈트 변경 +5,000원, 인라인스키 변경 +10,000원, 해머데크 변경 +15,000원.",
      weekday: 69900,
      weekend: 69900,
      tiers: ["short"]
    }
  },
  {
    shopId: "alpensia-tatata",
    sourceName: "타타타 알펜시아 패키지 요금",
    sourceUrl: "https://www.tatataski.com/17",
    verificationNote: "2026-12-18 HotHyun 제공 패키지요금 스크린샷 기준. 타타타패키지(신상 장비+신상 의류+신상보호장구(엉덩이+무릎+헬멧)+픽업서비스+리프트 할인권) 2타임(8시간) 74,900원. 주말·성수기 추가 요금 없음으로 안내해 주중·주말 동일가로 입력했다.",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    bundle: {
      key: "tatata-package",
      label: "타타타패키지(장비+의류+보호장구+픽업+리프트 할인권) 2타임",
      memo: "신상 장비+신상 의류+신상보호장구(엉덩이+무릎+헬멧)+픽업서비스+리프트 할인권 포함. 리프트 할인권은 리프트권 자체가 아니라 할인 혜택이라 리프트권 가격은 따로 낸다. 주말·성수기 추가 요금 없음. 점프슈트 변경 +5,000원, 인라인스키 변경 +10,000원, 해머데크 변경 +15,000원.",
      weekday: 74900,
      weekend: 74900,
      tiers: ["long"]
    }
  },
  {
    shopId: "alpensia-winter-story",
    sourceName: "겨울이야기 알펜시아 렌탈·리프트 요금",
    sourceType: "provided_photo",
    verificationNote: "2026-12-18 HotHyun 제공 사진 3장(26/27 알펜시아리조트 리프트권 표, 렌탈 요금표, 장비+의류 특가 표)이 최신 가격이라고 확인해 26/27 확정으로 반영했다. 장비·의류는 4시간·8시간 값을 1·2타임에 대응했고 6시간 값은 메모에만 둔다. 렌탈 표의 열 제목은 '정상가격'이며 별도 할인가 표기는 없다. 리프트 표에는 대인·소인 구분이 없고 정상가가 알펜시아 공식 대인 정상가와 일치해 대인 판매가로 반영했다. 소인 리프트 가격은 사진에 없어 미확인이다.",
    checkedAt: checkedAt18,
    slots: alpensiaSlots,
    hours: alpensiaHours,
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 30000 },
    helmet: { short: 5000, long: 5000 },
    goggles: { short: 10000, long: 10000 },
    protective: { short: 5000, long: 5000 },
    lift: {
      memo: "26/27 알펜시아리조트 리프트권 표의 판매가(40% 할인, '리프트권 최대 할인률 적용'). 대인·소인 구분이 없어 대인 가격으로 반영했고 소인 가격은 미확인이다. 표의 정상가는 알펜시아 공식 비교가격이며 샵 정상가로 취급하지 않는다. 정설시간 17:00~18:30.",
      prices: [
        { timeSlot: "4h", weekday: 35500, weekend: 35500 },
        { timeSlot: "night", weekday: 28000, weekend: 28000 },
        { timeSlot: "full_day", weekday: 46000, weekend: 46000 },
        { timeSlot: "7h", weekday: 46000, weekend: 46000 }
      ]
    },
    memo: "(신상) 프리미엄 스키&보드·(신상) 프리미엄 의류 기준. HIGH-END 스키 4시간 30,000원·8시간 40,000원, 데모 스키(엘란 데모급)·플래그십 보드(나이트로 최상급) 50,000/60,000원, 해머데크 35,000/45,000원, 숏스키/인라인 30,000/40,000원, HIGH-END/점프슈트 의류 30,000/40,000원, 스키 팀복/데몬복 40,000/50,000원, 바이저(헬멧+고글 일체형) 15,000원이다. 장비+의류 특가 4시간 40,000원·6시간 50,000원·8시간 60,000원은 개별 합계와 같아 합산 규칙으로 표시된다. 6시간 값은 프리미엄 장비·의류 각 25,000원이다."
  }
];

export const alpensiaShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "alpensia",
  checkedAt,
  slots: alpensiaSlots,
  shops: shopRates
});

const verified = verifiedShop(checkedAt);
const verified18 = verifiedShop(checkedAt18);

export const alpensiaShopUpdates2627: Record<string, ShopUpdate> = {
  "alpensia-official-rental": verified("공식 26/27 장비·의류 렌탈 요금 확인(2026-12-14 재확인). 장비 4시간·야간 32,000원·7시간·주간 40,000원, 의류 set 20,000원·30,000원, 헬멧 5,000원.", {
    sourceUrl: "https://www.alpensia.com/ski/use-cost-rental.do", liftTicketSalesAvailable: true, recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "alpensia-beaver": verified18("비버네렌탈샵 공식 사이트 요금표가 26/27 요금인 것으로 확인됐습니다(2026-12-18 HotHyun 확인, 가격은 2026-12-14 라이브 재확인과 일치). 장비·의류·리프트 및 리프트 묶음 가격을 반영했습니다.", {
    url: "https://beavers.kr/",
    sourceUrl: "https://beavers.kr/bbs/board.php?bo_table=yb_rental01",
    phone: "010-5532-6172",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트패키지", "픽업"]
  }),
  "alpensia-kind-ski": verified18("친절한렌탈샵 26/27 시즌 장비·의류·안전장비 가격을 반영했습니다(2026-12-18 HotHyun 제공 스크린샷). 리프트 할인은 최저가 보장·전화 문의만 안내해 확정 가격은 입력하지 않았습니다.", {
    url: "https://www.kindski.kr/",
    sourceUrl: "https://www.kindski.kr/newpage/newpage.php?f_id=lift_gear",
    phone: "010-7541-4443",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "장비", "의류", "리프트할인"]
  }),
  "alpensia-ski-zone": {
    serviceNote: "26/27 렌탈샵 목록에서 제외(2026-12-18 HotHyun 결정: 스키존 리프트권이 명확하게 나와 있지 않음). 2026-12-18 병합 때 장비·의류는 용평 요금표와 동일(일반 스키 통부츠 15,000/25,000원, 일반 의류 20,000/30,000원)하다고 확인했고 리프트는 제공 요금표의 대인 40% 열(오전·오후 36,000원·야간 28,000원·주간·후야 46,000원)과 소인 25% 열(36,000/27,000/43,000원)을 가정해 반영했으나, 할인 열 선택이 확정되지 않아 26/27 규칙을 내렸다. 25/26 데이터는 참고용으로만 유지한다.",
    lastCheckedAt: checkedAt18
  },
  "alpensia-korea-leisure": verified("코리아레저스쿨 예약 상품의 26/27 유효기간과 알펜시아 장비·의류·바이저 헬멧 가격을 확인했습니다(2026-12-14 라이브 재확인). 불명확한 패키지 구성은 가격 비교에서 제외했습니다.", {
    url: "https://koreals.co.kr/",
    sourceUrl: "https://leisure-web.yanolja.com/leisure/10390363",
    phone: "033-335-7787 / 010-3587-3804",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "장비", "의류", "바이저헬멧"]
  }),
  "alpensia-kk-2016256650": verified18("뽀드득 공식 사이트의 26/27 장비·의류·리프트 가격을 반영했습니다(2026-12-14 라이브 재확인, 2026-12-18 스크린샷 재확인). 리프트 특별가는 이용 하루 전 예약 조건입니다.", {
    url: "https://bboski.co.kr/",
    sourceUrl: "https://bboski.co.kr/rates/rental/",
    phone: "033-336-9884",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "리프트할인", "예약할인", "의류"]
  }),
  "alpensia-white-sports": verified18("화이트스포츠 장비·의류 가격은 용평 조사와 동일해 26/27로 반영했습니다(2026-12-18 HotHyun 확인). 리프트권은 공식가 40% 할인 안내를 계산한 추정가만 기록해 확정가로 승격하지 않습니다.", {
    url: "https://white-sports.co.kr/",
    sourceUrl: "https://white-sports.co.kr/product/용평-알펜시아-일반스키-렌탈-1타임/87/",
    address: "강원특별자치도 평창군 대관령면 올림픽로 32",
    phone: "033-336-1115 / 010-5244-3130 / 010-9971-3130",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "장비", "의류", "리프트할인"]
  }),
  "alpensia-point-ski": verified18("포인트스키 공식 홈페이지의 알펜시아 2026/27 장비·의류 요금과 리프트 할인표(강조 40% 열)를 반영했습니다(2026-12-18 HotHyun 제공 스크린샷).", {
    url: "https://pointski.org/",
    sourceUrl: "https://pointski.org/rental",
    phone: "033-336-0297",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "장비", "의류", "리프트할인"]
  }),
  "alpensia-tatata": verified18("타타타 리뉴얼 홈페이지의 알펜시아 장비·의류·악세사리 요금과 리프트 할인가를 반영했습니다(2026-12-18 HotHyun 제공 스크린샷). 렌탈패키지·타타타패키지는 슬롯에서 고를 수 있는 번들로 반영했고, 픽업서비스·리프트 할인권은 포함 혜택으로 표시합니다(리프트 할인권은 리프트권 자체가 아닙니다).", {
    url: "https://www.tatataski.com/17",
    sourceUrl: "https://www.tatataski.com/17",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "장비", "의류", "리프트할인", "패키지"]
  }),
  "alpensia-winter-story": verified18("겨울이야기 최신 가격 사진 3장(26/27 리프트권·렌탈·장비+의류 특가)을 반영했습니다(2026-12-18 HotHyun 제공). 리프트 표에 대인·소인 구분이 없어 대인 판매가로 반영했고 소인 가격은 미확인입니다.", {
    phone: "010-8143-2334",
    liftTicketSalesAvailable: true,
    recommendationTags: ["26/27확인", "장비", "의류", "리프트할인"]
  }),
  "alpensia-ski911": {
    serviceNote: "26/27 렌탈샵 목록에서 제외(2026-12-18 HotHyun 결정: 알펜시아 운영 여부가 정확히 나와 있지 않음). 25/26 가격은 참고용으로만 유지한다.",
    lastCheckedAt: checkedAt18
  },
  "alpensia-discovery": {
    serviceNote: "26/27 렌탈샵 목록에서 제외(2026-12-18 HotHyun 결정: 사이트가 닫혀 있고 리뷰도 23/24시즌 것뿐이라 문을 닫은 것으로 보임). 25/26 가격은 참고용으로만 유지한다.",
    lastCheckedAt: checkedAt18
  },
  "alpensia-waug-rental": {
    serviceNote: "26/27 렌탈샵 목록에서 제외(2026-12-18 HotHyun 결정: 렌탈샵을 묶어 보여주는 예약처라 고려 대상이 아님).",
    lastCheckedAt: checkedAt18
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
  },
  {
    id: "alpensia-winter-story",
    resortId: "alpensia",
    name: "겨울이야기",
    equipmentRentalAvailable: true,
    clothingRentalAvailable: true,
    pickupAvailable: false,
    deliveryAvailable: false,
    liftTicketSalesAvailable: true,
    phone: "010-8143-2334",
    lastCheckedAt: checkedAt18
  }
];
