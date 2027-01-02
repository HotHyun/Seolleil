import { buildShopRentalRules, flat, verifiedShop, type Price, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, TimeSlot } from "@/lib/types";

// 곤지암 외부 렌탈샵 26/27 요금(2026-12-14 재확인; 2026-12-18 HotHyun 제공 노트·스크린샷 기준 병합; 브라더스는 2026-12-29, V스키는 2027-01-01 업체 정정 메일·요금 페이지 대조로 수정). 조사 기록: docs/product/konjiam-26-27-rental-survey.md
// 대표 가격은 상시 예약가다. 상시 예약가가 정상가보다 낮은 업체는 [예약가, 정상가]로 적는다.
// 개장 전까지만 파는 얼리버드·한정 특가는 대표 가격에 넣지 않고 메모로만 남긴다.

const checkedAt = "2026-12-14";
const recheckedAt = "2026-11-30";

type Rows = Array<[TimeSlot, Price, Price]>;
const rows = (values: Rows) => values.map(([timeSlot, weekday, weekend]) => ({ timeSlot, weekday, weekend }));

const shopRates: ShopRates[] = [
  {
    shopId: "konjiam-brothers",
    sourceName: "곤지암 브라더스 26/27 요금안내",
    sourceUrl: "https://www.brothers-gonjiam.com/bbs/content.php?co_id=rates",
    verificationNote: "2026-12-29 업체 제보 메일과 업체 요금 페이지('2026/27 패키지 할인 이벤트', '26/27 예약가') 대조. 기존 표시 리프트가는 옛 요금이라 현재 예약가로 교체했고, 장비+의류 패키지를 추가했다. 장비·의류·보호구 단품은 기존 값과 일치. 메일의 무료 픽업·현금 기준 주장은 요금 페이지에서 확인되지 않아 반영하지 않았다.",
    checkedAt: "2026-12-29",
    hours: { short: "5시간(리프트 4시간)", long: "7시간(리프트 6시간)" },
    equipment: { short: [15000, 50000], long: [20000, 70000] },
    clothing: { short: [20000, 40000], long: [25000, 60000] },
    bundle: [
      { key: "short", label: "장비+의류 패키지 5시간", memo: "렌탈 5시간(리프트 4시간 기준) 장비+의류 패키지. 헬멧·리프트권은 별도.", tiers: ["short"], weekday: 25000, weekend: 25000 },
      { key: "long", label: "장비+의류 패키지 7시간", memo: "렌탈 7시간 장비+의류 패키지. 헬멧·리프트권은 별도.", tiers: ["long"], weekday: 35000, weekend: 35000 }
    ],
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      condition: "부가세 포함",
      memo: "업체 요금표는 부가세 별도라 10%를 더한 금액이다. 전날까지 예약(홈페이지·네이버 예약·네이버 쇼핑)하면 4·6시간 30% 할인(수량 소진 시 25%), 당일·무예약 방문은 25% 할인으로 주중 57,200원·67,100원·71,500원, 주말 68,200원·79,200원·86,900원이다. 렌탈·강습을 이용하는 일행만 살 수 있다. 월~목 심야(19시 이후) 35% 할인권은 부가세 포함 49,500원·58,300원·62,700원.",
      prices: [
        { timeSlot: "2h", weekday: [57200, 69000], weekend: [68200, 83000] },
        { timeSlot: "4h", weekday: [62700, 81000], weekend: [73700, 96000] },
        { timeSlot: "6h", weekday: [67100, 87000], weekend: [81400, 105000] }
      ]
    },
    memo: "홈페이지·전화 예약가. 장비+의류 패키지 25,000원(5시간)·35,000원(7시간)."
  },
  {
    shopId: "konjiam-skibucks",
    sourceName: "스키벅스 2026/27 렌탈 요금",
    sourceUrl: "https://www.konjiamski.co.kr/15",
    referenceOnly: true,
    verificationNote: "업체 2026/27 요금표의 '4시간~' 기본 장비·고급 의류 기준. 6시간 단품 요금은 표에 없다. 2026-12-14 재확인 시도했으나 사이트 DNS 오류로 접속이 안 돼 2026-11-30 확인 값을 유지한다. 2026-12-18: 26/27 렌탈샵 목록(가이드·트립 선택)에서 제외한다. 사이트가 닫혀 있고 곤지암 미개장으로 이용 후기가 없어 25/26 값만 참고용으로 유지한다(네이버 스마트스토어 가격은 있으나 이용 근거 없음).",
    equipment: { short: 20000 },
    clothing: { short: 20000 },
    bundle: { label: "올렌탈 종일권(장비+의류+보호구)", memo: "리프트권은 따로 산다. 보호구는 헬멧·고글·보호대 중 2개.", weekday: 45000, weekend: 55000 },
    helmet: { short: 8000 },
    goggles: { short: 8000 },
    protective: { short: 8000 },
    lift: {
      sourceUrl: "https://www.konjiamski.co.kr/27",
      memo: "업체 할인 대행가. 현금·계좌이체만 가능. 월~목 심야권 45,000원(2시간)·53,000원(4시간)·57,000원(6시간). 리프트 포함 올인원은 99,000~129,000원.",
      prices: [
        { timeSlot: "2h", weekday: 52000, weekend: 63000 },
        { timeSlot: "4h", weekday: 61000, weekend: 72000 },
        { timeSlot: "6h", weekday: 66000, weekend: 79000 }
      ]
    },
    checkedAt: recheckedAt,
    memo: "4시간부터의 요금. 프리미엄 장비 30,000~50,000원, 프리미엄 의류 30,000원."
  },
  {
    shopId: "konjiam-ganjiboarder",
    sourceName: "간지보더 2026–2027 요금표",
    sourceUrl: "https://ganjiboarder.com/",
    verificationNote: "업체 2026–2027 요금표의 고급 장비·고급 의류 기준.",
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 30000 },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      memo: "당일 예매대행가. 월~목 심야권 47,000원·53,000원·57,000원. 리프트+장비 패키지는 현금·계좌이체만 가능.",
      prices: [
        { timeSlot: "2h", weekday: 54000, weekend: 65000 },
        { timeSlot: "4h", weekday: 61000, weekend: 72000 },
        { timeSlot: "6h", weekday: 65000, weekend: 79000 }
      ]
    },
    memo: "프리미엄 장비·의류는 30,000원(2·4시간)·40,000원(6시간)."
  },
  {
    shopId: "konjiam-goodgear",
    sourceName: "장비좋은집 2026/27 렌탈 요금",
    sourceUrl: "https://gonjiam.co.kr/equipments/",
    verificationNote: "업체 2026/27 요금표의 고급 스키·보드와 프리미엄 의류(기본 등급) 기준. 26/27 요금 동결이나 6시간은 25,000원으로 인하됐다. 2026-12-18 스크린샷 4장 재확인: 장비·의류·보호구 값은 코드와 일치, 반납 여유는 2시간으로 수정, 리프트권(주중·주말 25%, 주중 심야 35%)과 리프트+장비·리프트+장비+의류 합산가를 새로 반영했다.",
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 25000 },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      memo: "장비 렌탈·강습과 함께 구매. 주중 심야 35%는 월~목 19시·20시 시작권(금·주말·공휴일과 그 전날 제외): 45,000원(2시간)·53,000원(4시간)·57,000원(6시간). 회색 취소선은 곤지암리조트 26/27 정상가.",
      prices: [
        { timeSlot: "2h", weekday: [52000, 69000], weekend: [62000, 83000] },
        { timeSlot: "4h", weekday: [61000, 81000], weekend: [72000, 96000] },
        { timeSlot: "6h", weekday: [65000, 87000], weekend: [79000, 105000] }
      ]
    },
    liftPackage: [
      {
        includesClothing: false,
        memo: "리프트권+장비(고급 스키 또는 보드) 1인 기준. 주중 심야 65,000·73,000·82,000원은 슬롯이 없어 메모만.",
        prices: rows([["2h", 72000, 82000], ["4h", 81000, 92000], ["6h", 90000, 104000]])
      },
      {
        key: "clothing",
        includesClothing: true,
        memo: "리프트권+장비+의류(고급 스키/보드·프리미엄 의류) 1인 기준, 헬멧 5,000원 별도. 주중 심야 85,000·93,000·107,000원은 슬롯이 없어 메모만.",
        prices: rows([["2h", 92000, 102000], ["4h", 101000, 112000], ["6h", 115000, 129000]])
      }
    ],
    checkedAt: "2026-12-18",
    memo: "상급 장비는 별도 요금(프리미엄 스키 30,000·40,000원, 프리미엄 보드 40,000·50,000원, 해머데크 40,000·50,000원, 브랜드 해머데크 50,000·60,000원, 상급자 스키 40,000·50,000원, 엘란 테스트 스키 50,000·70,000원, 알파인보드 50,000·60,000원, 숏스키·인라인·슬래드독 30,000·40,000원; 신상 스페셜 의류 30,000·40,000원, 고급형 바이저 헬멧 20,000원). 반납 2시간 여유."
  },
  {
    shopId: "konjiam-coconut",
    sourceName: "코코넛스키 렌탈 요금",
    sourceUrl: "https://coconutski.co.kr/rental-price",
    verificationNote: "업체 요금표의 예약가와 정상가 기준. 표에 '2627 신상 포함' 표기가 있다.",
    equipment: { short: [12900, 15000], long: [17900, 19900] },
    clothing: { short: [14900, 20000], long: [19900, 25000] },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat([5000, 10000]),
    memo: "사전 예약 시 예약가. 일반 의류 기준이며 프리미엄 의류는 예약가 19,900원·24,900원."
  },
  {
    shopId: "konjiam-wski",
    sourceName: "W스키 2026/27 요금안내",
    sourceUrl: "https://w-ski.com/19",
    verificationNote: "업체 2026/27 렌탈 요금표의 일반 장비·프리미엄 의류 기준.",
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      memo: "월~목 심야권 45,000원·53,000원·57,000원.",
      prices: [
        { timeSlot: "2h", weekday: [52000, 69000], weekend: [62000, 83000] },
        { timeSlot: "4h", weekday: [61000, 81000], weekend: [72000, 96000] },
        { timeSlot: "6h", weekday: [65000, 87000], weekend: [79000, 105000] }
      ]
    },
    memo: "반납 여유 2시간. 예약 한정 장비+의류 특가 25,000원·35,000원은 수량이 정해져 있다."
  },
  {
    shopId: "konjiam-vski",
    sourceName: "V스키 26/27 렌탈 요금표",
    sourceUrl: "https://xn--699ap5ss7g3teyrgw7l.kr/price-gallery",
    checkedAt: "2027-01-01",
    verificationNote: "2027-01-01 업체 대표 정정 메일과 업체 요금 페이지('26/27 렌탈 요금표') 대조. 장비 단품은 요일 구분 없이 15,000원(4시간)·20,000원(6시간)이라 기존 월~목 10,000원·금~일 주말 요금 구분을 없앴고, 장비+프리미엄 의류 실속세트 25,000원·35,000원을 추가했다. 리프트권 정상가가 26/27 값(주중 69,000·81,000·87,000원, 주말 83,000·96,000·105,000원)이라 25/26 참고가에서 26/27 확정으로 올리고 리프트 결합 패키지도 규칙으로 반영했다. 의류·보호구 값은 기존과 일치.",
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    bundle: [
      { key: "short", label: "장비+프리미엄 의류 실속세트 4시간", memo: "장비와 프리미엄 의류 세트. 헬멧·리프트권은 별도. 반납 여유 1시간 이상.", tiers: ["short"], weekday: 25000, weekend: 25000 },
      { key: "long", label: "장비+프리미엄 의류 실속세트 6시간", memo: "장비와 프리미엄 의류 세트. 헬멧·리프트권은 별도. 반납 여유 1시간 이상.", tiers: ["long"], weekday: 35000, weekend: 35000 }
    ],
    helmet: { short: 5000, long: 10000 },
    goggles: flat(10000),
    protective: { short: 5000, long: 5000 },
    lift: {
      memo: "주중은 월~금, 주말·공휴일 25% 할인. 월~목 심야(19시 이후, 공휴일·공휴일 전일 제외) 35%는 45,000원·53,000원·57,000원. 정설 18~19시와 겹치면 리프트권 1시간 자동 연장.",
      prices: [
        { timeSlot: "2h", weekday: [52000, 69000], weekend: [63000, 83000] },
        { timeSlot: "4h", weekday: [60000, 81000], weekend: [72000, 96000] },
        { timeSlot: "6h", weekday: [65000, 87000], weekend: [79000, 105000] }
      ]
    },
    liftPackage: [
      {
        includesClothing: false,
        memo: "리프트권+장비. 사전 예약 필수, 현금·계좌이체 기준. 월~목 심야 60,000·68,000·77,000원은 슬롯이 없어 메모만.",
        prices: rows([["2h", 67000, 78000], ["4h", 75000, 87000], ["6h", 85000, 99000]])
      },
      {
        key: "clothing",
        includesClothing: true,
        memo: "리프트권+장비+프리미엄 의류. 사전 예약 필수, 현금·계좌이체 기준. 월~목 심야 70,000·78,000·92,000원은 슬롯이 없어 메모만.",
        prices: rows([["2h", 77000, 88000], ["4h", 85000, 97000], ["6h", 100000, 114000]])
      }
    ],
    memo: "반납 여유 1시간 이상. 프리미엄+ 의류는 1인 10,000원 추가(4·6시간). 중급자 스키·스텝온보드 30,000·40,000원, 해머데크 30,000·40,000원, 상급자 스키 50,000·60,000원, 숏스키·인라인스키 25,000·30,000원, 바이저 헬멧 15,000·20,000원, 고글·동물보호대 10,000원. 베이직세트(장비+프리미엄 의류+일반 헬멧) 30,000·40,000·70,000원(4·6·12시간), 한방세트(장비+프리미엄 의류+바이저 헬멧+증정품) 50,000·60,000·90,000원. 이벤트 참여 시 스타벅스 5,000원 쿠폰 증정 안내가 있다."
  },
  {
    shopId: "konjiam-youthski",
    sourceName: "청춘스키 요금안내",
    sourceUrl: "https://www.xn--699am62b71bmvgcmk.com/sub/sub_money.html",
    verificationNote: "업체 자체 사이트(곤지암스키.com, https://xn--699am62b71bmvgcmk.com/) 요금표 기준. 2026-12-18 스크린샷 2장('26/27 시즌, 작년 대비 30% 인하' 표기)의 26/27 요금표를 최신 근거로 적용해 26/27 확정으로 승격한다. 2026-11-30 운영자 확인 값은 12/14 라이브 이미지 표와 달라 유지했으나, 12/14 라이브 표의 26시즌 새장비 20,000/25,000원·프리미엄 의류 30,000/35,000원과 12/18 사진(장비 15,000/20,000원·26시즌 프리미엄 의류 15,000/20,000원)이 달라 사진 기준을 따른다(사이트가 30% 인하 요금표로 바뀐 것으로 보인다).",
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    helmet: { short: 5000, long: 10000 },
    goggles: flat(10000),
    protective: { short: 5000, long: 10000 },
    accessoryMax: 10000,
    lift: {
      memo: "렌탈·강습 고객 한정 할인가(주중·주말 25%). 주중 심야 35%는 월~목 44,000원(2시간)·52,000원(4시간)·56,000원(6시간), 공휴일·공휴일 전일 제외.",
      prices: [
        { timeSlot: "2h", weekday: [51000, 69000], weekend: [62000, 83000] },
        { timeSlot: "4h", weekday: [60000, 81000], weekend: [72000, 96000] },
        { timeSlot: "6h", weekday: [65000, 87000], weekend: [78000, 105000] }
      ]
    },
    liftPackage: [
      {
        includesClothing: false,
        memo: "리프트권+고급 장비. 의류 미포함. 주중 심야 59,000·67,000·76,000원(월~목)은 슬롯이 없어 메모만.",
        prices: rows([["2h", 66000, 77000], ["4h", 75000, 87000], ["6h", 85000, 98000]])
      },
      {
        key: "clothing",
        includesClothing: true,
        memo: "리프트권+고급 장비+프리미엄 의류(26시즌 기준, 27시즌 변경 시 +5,000원). 주중 심야 74,000·82,000·96,000원(월~목)은 슬롯이 없어 메모만. 곤지암 헬멧 착용 의무, 헬멧은 현장에서 추가.",
        prices: rows([["2h", 81000, 92000], ["4h", 90000, 102000], ["6h", 105000, 118000]])
      }
    ],
    checkedAt: "2026-12-18",
    memo: "26시즌 프리미엄 의류 15,000·20,000원, 27시즌 프리미엄 의류 20,000·25,000원, 점프슈트 20,000·25,000원. 버튼 스텝온 보드 15,000·20,000원, 슈퍼 프리미엄 장비 25,000·30,000원, 해머데크 30,000·35,000원, 인라인스키·숏스키·슬래드독 25,000·30,000원, 월드컵/데모 스키 50,000·60,000원. 바이저 헬멧 20,000원. 개장 전 장비+의류 얼리버드는 25,000원·35,000원."
  },
  {
    shopId: "konjiam-kk-104019337",
    sourceName: "월드스키 스키·보드 렌탈요금",
    sourceUrl: "https://www.world-ski.co.kr/gb5/bbs/content.php?co_id=price1",
    verificationNote: "업체 현재 렌탈 요금표 기준. 렌탈 표에 시즌명은 없고 같은 사이트의 리프트 안내가 26~27시즌이다.",
    equipment: { short: 20000, long: 25000 },
    clothing: { short: 20000, long: 25000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000)
  },
  {
    shopId: "konjiam-kk-1780581840",
    sourceName: "타고놀자 렌탈 요금",
    sourceUrl: "https://tagonolja.com/rental-price/",
    verificationNote: "업체 현재 렌탈 요금표 기준(2026-12-18 스크린샷 2장 재확인: 장비·의류·보호구 값은 코드와 일치). 표에 시즌명은 없다. 리프트권은 '상담 문의'로만 표시돼 금액이 없어 2026-11-30 확인 값(4시간 60,000·72,000원, 6시간 65,000·78,000원; 심야권 4시간 42,000원·6시간 56,000원)을 26/27 규칙에서 제외했다.",
    checkedAt: "2026-12-18",
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    memo: "프리미엄 의류는 15,000원·20,000원(고급 의류와 동일). 하이엔드 의류 30,000원·40,000원. 바이저 헬멧 15,000원. 리프트권은 '상담 문의'만 표시돼 26/27 규칙에서 제외했다."
  },
  {
    shopId: "konjiam-kk-21962511",
    sourceName: "보스 렌탈 요금",
    sourceUrl: "http://bossrentalshop.com",
    verificationNote: "업체 26/27 요금표 사진 기준(2026-12-18 3장: 리프트 요금·리프트+장비 패키지·리프트+장비+의류 패키지). 리프트권은 26/27 확정가(2026-12-08 게시 요금표, 사진 재확인). 2026-11-30 운영자 확인 장비 15,000/20,000원·의류 15,000/20,000원이 있었으나 사진 3장에는 단품 요금표가 없어 패키지만 26/27 규칙으로 반영한다(장비 단품 판매 미확인).",
    lift: {
      memo: "26/27 리프트 요금표(2026-12-08 게시) 기준. 25% 할인가는 예약가, 정상가는 리스트가다. 월~목 심야(20:00~01:00)는 45,000원(2시간)·52,000원(4시간)·56,000원(6시간).",
      prices: [
        { timeSlot: "2h", weekday: [51000, 69000], weekend: [62000, 83000] },
        { timeSlot: "4h", weekday: [60000, 81000], weekend: [72000, 96000] },
        { timeSlot: "6h", weekday: [65000, 87000], weekend: [78000, 105000] }
      ]
    },
    liftPackage: [
      {
        includesClothing: false,
        memo: "리프트권+장비 패키지. 월~목 심야 60,000·67,000·76,000원은 슬롯이 없어 메모만.",
        prices: rows([["2h", 66000, 77000], ["4h", 75000, 87000], ["6h", 85000, 98000]])
      },
      {
        key: "clothing",
        includesClothing: true,
        memo: "리프트권+장비+의류 패키지(26시즌 프리미엄 의류 기준). 월~목 심야 75,000·82,000·96,000원은 슬롯이 없어 메모만.",
        prices: rows([["2h", 81000, 92000], ["4h", 90000, 102000], ["6h", 105000, 118000]])
      }
    ],
    checkedAt: "2026-12-18",
    memo: "패키지 판매만 확인된다(단품 요금표 없음). 26년 프리미엄 의류 기준, 27년 의류는 20,000원·25,000원(2026-11-30 운영자 확인). 27년 신상 스텝온 25,000원·30,000원."
  }
];

export const konjiamShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "konjiam",
  checkedAt,
  slots: { short: ["2h", "4h"], long: ["6h"] },
  shops: shopRates
});

const verified = verifiedShop(checkedAt);

// 렌탈샵 목록(수동·카카오 생성 파일)에 덮어쓰는 26/27 확인 정보. 생성 파일을 직접 고치지 않기 위해 여기에 둔다.
export const konjiamShopUpdates2627: Record<string, ShopUpdate> = {
  "konjiam-official-rental": verified("공식 26/27 렌탈 요금 확인(2026-12-14 재확인). 장비 풀세트 6시간 주중 36,000원·주말 39,000원, 의류 풀세트 4시간 이하 28,000원·초과 36,000원, 헬멧 9,000원·12,000원.", {
    sourceUrl: "https://m.konjiamresort.co.kr/ski/skiInfo.dev", liftTicketSalesAvailable: true, recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "konjiam-brothers": verified("26/27 예약가와 장비+의류 패키지 확인(2026-12-29 업체 제보·요금 페이지 대조). 리프트권은 부가세 포함 금액이며 렌탈·강습 이용자만 살 수 있습니다.", {
    liftTicketSalesAvailable: true, url: "https://www.brothers-gonjiam.com/", sourceUrl: "https://www.brothers-gonjiam.com/", lastCheckedAt: "2026-12-29", recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "konjiam-skibucks": verified("26/27 목록에서 제외(2026-12-18: 사이트 폐쇄, 곤지암 미개장으로 이용 후기 없음). 25/26 장비·의류·보호구와 리프트권 할인가를 참고용으로만 유지한다. 6시간은 올렌탈 종일권 요금입니다.", {
    dataStatus: "verified_25_26", lastCheckedAt: recheckedAt, recommendationTags: ["25/26확인", "특수장비", "리프트할인"]
  }),
  "konjiam-ganjiboarder": verified("26/27 장비·의류·보호구와 리프트권 할인가 확인. 스키장까지 픽업 안내.", {
    phone: "010-3349-7375 / 031-769-9375", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "리프트할인", "픽업"]
  }),
  "konjiam-goodgear": verified("26/27 장비·의류·보호장구·리프트권·합산가 요금 확인(2026-12-18 스크린샷).", {
    phone: "031-762-7375", sourceUrl: "https://gonjiam.co.kr/equipments/", liftTicketSalesAvailable: true, lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "외부샵", "리프트할인"]
  }),
  "konjiam-coconut": verified("예약가와 정상가 확인(2627 신상 포함 표기).", {
    sourceUrl: "https://coconutski.co.kr/rental-price", recommendationTags: ["26/27확인", "자체예약", "보호구"]
  }),
  "konjiam-wski": verified("26/27 장비·의류·보호구와 리프트권 할인가 확인. 곤지암역·리조트 무료 픽업 안내.", {
    phone: "031-763-2990 / 010-3745-7743", pickupAvailable: true, sourceUrl: "https://w-ski.com/19", liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "픽업", "리프트할인"]
  }),
  "konjiam-vski": verified("26/27 장비·의류·실속세트·리프트권·패키지 요금 확인(2027-01-01 업체 정정 메일·요금 페이지 대조). 장비는 요일 구분 없이 4시간 15,000원·6시간 20,000원, 장비+프리미엄 의류 실속세트 25,000원·35,000원. 픽업은 장비 3개 이상 또는 대중교통 2인 이상 렌탈 조건.", {
    url: "https://xn--699ap5ss7g3teyrgw7l.kr/", sourceUrl: "https://xn--699ap5ss7g3teyrgw7l.kr/price-gallery", phone: "031-769-9997", pickupAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "조건부픽업", "리프트할인"], lastCheckedAt: "2027-01-01"
  }),
  "konjiam-youthski": verified("26/27 렌탈 요금표 확인(2026-12-18 스크린샷 2장). 장비·의류·보호장구·리프트권 할인가·패키지 확인.", {
    lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "리조트인근", "특수장비", "리프트할인"]
  }),
  "konjiam-kk-104019337": verified("업체 사이트의 현재 장비·의류·보호장구 요금 확인.", {
    url: "https://www.world-ski.co.kr/", sourceUrl: "https://www.world-ski.co.kr/", phone: "031-769-1237 / 010-9437-6487", clothingRentalAvailable: true, liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트권"]
  }),
  "konjiam-kk-1780581840": verified("장비·의류·보호구 요금 확인(2026-12-18 스크린샷). 리프트권은 '상담 문의'만 표시돼 26/27 규칙에서 제외했다. 리조트 무료 픽업 안내.", {
    name: "타고놀자", url: "https://www.tagonolja.com/", sourceUrl: "https://tagonolja.com/rental-price/", clothingRentalAvailable: true, pickupAvailable: true, lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "픽업"]
  }),
  "konjiam-kk-21962511": verified("26/27 리프트권·패키지 요금 확인(2026-12-18 사진). 리프트권은 26/27 확정가(2026-12-08 게시 요금표). 장비 단품 판매는 미확인이라 패키지만 반영.", {
    name: "보스", url: "http://bossrentalshop.com", clothingRentalAvailable: true, liftTicketSalesAvailable: true, lastCheckedAt: "2026-12-18", recommendationTags: ["26/27확인", "의류", "리프트할인"]
  })
};
