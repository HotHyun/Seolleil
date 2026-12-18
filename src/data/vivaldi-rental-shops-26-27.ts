import { buildShopRentalRules, flat, verifiedShop, type Price, type ShopRates, type ShopUpdate } from "@/data/rental-shop-rates";
import type { RentalPriceRule, RentalShop, TimeSlot } from "@/lib/types";

// 비발디파크 외부 렌탈샵 26/27 요금(2026-12-14 재확인; 비전은 2026-12-17 HotHyun 제공 스크린샷 기준, 리더스스키는 25/26 값 유지). 조사 기록: docs/product/vivaldi-26-27-rental-survey.md
// referenceOnly 업체는 지난 시즌(25/26) 요금이라 26/27 방문일에 참고가로 보여 준다.

const checkedAt = "2026-12-14";

type Rows = Array<[TimeSlot, Price, Price]>;
const rows = (values: Rows) => values.map(([timeSlot, weekday, weekend]) => ({ timeSlot, weekday, weekend }));

// 스마일 패키지 요금표는 부가세 별도라 10%를 더한 금액을 쓴다.
const withVat = (values: Array<[TimeSlot, number, number]>) => rows(values.map(([timeSlot, weekday, weekend]) => [timeSlot, Math.round(weekday * 1.1), Math.round(weekend * 1.1)]));
const smilePackageUrlMemo = "부가세 별도 요금표에 10%를 더한 현금 결제 기준. 3시간은 지정 시간(10:30~13:30, 14:30~17:30, 19:00~22:00). 새벽·밤샘권은 넣지 않았다.";

const operatorNote = "운영자 직접 확인(2026-11-30).";

// [시간권, 주중, 주말] 목록으로 의류 미포함·포함 묶음상품을 만든다.
const packages = (memo: string, equipmentOnly: Array<[TimeSlot, number, number]>, withClothing: Array<[TimeSlot, number, number]>) => [
  { includesClothing: false, memo, prices: rows(equipmentOnly) },
  { key: "clothing", includesClothing: true, memo, prices: rows(withClothing) }
];

const shopRates: ShopRates[] = [
  {
    shopId: "vivaldi-vision",
    sourceName: "비전렌탈샵 리프트 패키지 요금",
    sourceUrl: "https://vivaldivision.co.kr/lift01/lift02/",
    checkedAt: "2026-12-17",
    // 2026-12-17 HotHyun 제공 스크린샷 3장 기준(가격표는 2026-12-04자 카카오톡 전달 이미지, 사이트는 인증서 오류로 접속 불가라 라이브 재확인 불가, 요금표에 시즌 표기 없음).
    // 슬롯 가격은 타임권(09:00~03:00, 자유 시작, 정설시간 17:30~19:00 미차감) 기준. 3시간은 타임권이 없어 지정시간권(10:30~13:30, 14:30~17:30, 19:00~22:00, 뉴야간 20:00~22:50) 기준.
    // 4시간 타임권 리프트+장비+의류 70,000원(주말 75,000원)은 2026-12-17 HotHyun 제공 깨끗한 사진으로 확인했다.
    // 결제·입금처 정보는 코드에 기록하지 않는다.
    verificationNote: `업체 요금표의 고급 장비·의류와 패키지 가격. 요금표에 시즌 표기는 없다. ${operatorNote} 2026-12-14 라이브 재확인 시도했으나 사이트 인증서 오류로 접속 불가. 2026-12-17 HotHyun 제공 스크린샷(가격표는 2026-12-04자 카카오톡 전달 이미지)으로 재확인: 타임권 기준 리프트 4시간 40,000·5시간 41,000·6시간 45,000·7시간 50,000원, 장비+의류 포함 5시간 81,000·6시간 85,000·7시간 86,000원. 3시간은 지정시간권 기준 35,000원. 4시간 타임권 장비+의류 포함 70,000원(주말 75,000원)은 같은 날 받은 깨끗한 사진으로 확인했다.`,
    hours: { short: "4시간 이하", long: "5~8시간" },
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 15000, long: 20000 },
    // 의류·보호대 안내표 기준 4시간 5,000원·8시간 10,000원(가격표 약식 표기는 5,000원).
    helmet: { short: 5000, long: 10000 },
    goggles: { short: 5000, long: 10000 },
    protective: { short: 5000, long: 10000 },
    // 리프트권만 살 때는 요금표 가격에 5,000원, 주말·공휴일은 리프트 가격에 5,000원을 더한다.
    lift: {
      memo: "리프트권만 구매하는 가격(요금표 +5,000원). 하루 전까지 입금해야 한다. 3시간은 지정시간권, 4~7시간은 타임권 기준.",
      prices: rows([
        ["3h", 40000, 45000],
        ["4h", 45000, 50000],
        ["5h", 46000, 51000],
        ["6h", 50000, 55000],
        ["7h", 55000, 60000]
      ])
    },
    liftPackage: packages(
      "주말·공휴일은 리프트 가격에서 5,000원 추가. 하루 전까지 입금해야 한다. 새벽권(23:00~03:00) 4시간·밤샘권(20:00~03:00) 7시간은 별도 시간권이라 슬롯에 넣지 않았다. 성수기 리프트권은 예약해도 당일 가격 변동·취소가 있을 수 있다.",
      [["3h", 50000, 55000], ["4h", 55000, 60000], ["5h", 61000, 66000], ["6h", 65000, 70000], ["7h", 66000, 71000]],
      [["3h", 65000, 70000], ["4h", 70000, 75000], ["5h", 81000, 86000], ["6h", 85000, 90000], ["7h", 86000, 91000]]
    ),
    memo: "고급 장비·의류 기준. 최고급으로 택1 변경 시 10,000원. 최고급 장비 4시간 25,000원·8시간 30,000원, 최고급 의류 4시간 25,000원·6시간 30,000원. 하이엔드 숏스키·스케이트 25,000~35,000원, 인라인스키·해머보드 35,000~45,000원."
  },
  {
    shopId: "vivaldi-jamesboard",
    sourceName: "제임스보드 요금 안내",
    sourceUrl: "https://jamesboard.co.kr/",
    verificationNote: "업체 홈페이지의 렌탈·리프트·패키지 요금. 의류 단품 가격은 없다. 2026-12-14 재확인: 구 주소 jamesboardski.co.kr은 DNS 실패, 현 주소는 jamesboard.co.kr ('2026/27 제임스보드 요금표'). 리프트 정상가는 11/30 운영자 확인 값 유지(라이브 표는 단독권 한 열만 표시). 오전·오후·야간권 주중 40,000·주말 50,000원도 있음.",
    slots: { short: ["2h", "3h", "4h"], long: ["5h", "6h", "7h"] },
    equipment: { short: 15000, long: 20000 },
    helmet: { short: 10000, long: 15000 },
    lift: {
      memo: "리프트권 단독 할인가.",
      prices: rows([
        ["4h", [43000, 71000], [53000, 87000]],
        ["5h", [45000, 75000], [55000, 91000]],
        ["6h", [47000, 79000], [57000, 95000]],
        ["7h", 49000, 59000]
      ])
    },
    liftPackage: packages(
      "카카오톡 문의 예약. 바이저 헬멧까지 넣은 올킬 패키지는 10,000원 추가.",
      [["4h", 58000, 68000], ["5h", 65000, 75000], ["6h", 67000, 77000], ["7h", 69000, 79000]],
      [["4h", 73000, 83000], ["5h", 85000, 95000], ["6h", 87000, 97000], ["7h", 89000, 99000]]
    ),
    memo: "프리미엄 장비. 헬멧은 바이저 헬멧 가격이다. 1타임 2~4시간, 2타임 5~8시간."
  },
  {
    shopId: "vivaldi-boardyoon",
    sourceName: "보드윤 렌탈·패키지 요금",
    sourceUrl: "https://boardyoon.com/theme/home/sub/package_01.php",
    checkedAt: "2026-12-16",
    verificationNote: "업체 요금 페이지. 요금표에 시즌 표기는 없다. 2026-12-14 재확인: 프리미엄 장비 4시간 35,000·5시간 이상 45,000원, 프리미엄 의류 4시간 20,000·5시간 이상 30,000원, 리프트 VAT 별도 4시간 38,000·5시간 40,000·6시간 42,000·7시간 44,000원(주중), 주말 48,000·50,000·52,000·54,000원. 헬멧·고글·보호대 가격은 라이브에서 찾지 못해 11/30 값을 유지한다. 2026-12-16 라이브 재확인(보드윤 패키지 페이지): 리프트+장비 또는 의류 주중 4시간 58,000·5시간 65,000·6시간 67,000·7시간 69,000원, 주말 68,000·75,000·77,000·79,000원; 리프트+장비+의류 주중 4시간 73,000·5시간 85,000·6시간 87,000·7시간 89,000원, 주말 83,000·95,000·97,000·99,000원. 3시간권은 라이브 표에 없어 11/30 값을 유지한다. 종일권 VAT 별도 주중 55,000·주말 65,000원도 있음.",
    hours: { short: "3~4시간", long: "5~8시간" },
    equipment: { short: 35000, long: 45000 },
    clothing: { short: 20000, long: 30000 },
    helmet: flat(5000),
    goggles: flat(5000),
    protective: flat(5000),
    // 리프트권만 살 때는 부가세 별도라 10%를 더한 금액을 쓴다. 정상가는 요금표에 있는 시간권만 적는다.
    lift: {
      sourceUrl: "https://boardyoon.com/theme/home/sub/lift.php",
      condition: "부가세 포함",
      memo: "리프트권 단독 구매가(부가세 별도 요금표에 10% 가산). 3시간은 오전·오후·야간 지정권.",
      prices: rows([
        ["3h", 35200, 46200],
        ["4h", 41800, 52800],
        ["5h", 44000, 55000],
        ["6h", 46200, 57200],
        ["7h", 48400, 59400]
      ])
    },
    liftPackage: packages(
      "리프트+장비 또는 의류, 리프트+장비+의류 예약가. 이용 전날 23:30까지 입금.",
      [["3h", 51000, 60000], ["4h", 58000, 68000], ["5h", 65000, 75000], ["6h", 67000, 77000], ["7h", 69000, 79000]],
      [["3h", 66000, 75000], ["4h", 73000, 83000], ["5h", 85000, 95000], ["6h", 87000, 97000], ["7h", 89000, 99000]]
    ),
    memo: "프리미엄 장비·프리미엄 의류 기준. 일반 장비 4시간 25,000원·5시간 이상 35,000원, 일반 의류 4시간 15,000원·5시간 이상 20,000원. 바이저 헬멧 15,000원."
  },
  {
    shopId: "vivaldi-jjijjippong",
    sourceName: "찌찌뽕 2026–27 렌탈 요금표",
    sourceUrl: "https://zzbbong.kr/#price",
    verificationNote: "업체의 2026–27 렌탈 요금표 기준(2026-12-14 재확인). 4시간·6시간 두 가지다.",
    slots: { short: ["2h", "3h", "4h"], long: ["5h", "6h"] },
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 30000 },
    helmet: flat(15000),
    goggles: { short: 5000, long: 10000 },
    protective: { short: 5000, long: 10000 },
    lift: {
      memo: "타임패스(게이트 입장 후).",
      prices: rows([
        ["4h", 42000, 52000],
        ["6h", 47000, 57000]
      ])
    },
    memo: "프리미엄 장비·의류. 헬멧은 바이저 일체형. 상급자 장비·카브 팀복은 4시간 30,000원(6시간 40,000원). 2026-12-24까지 예약하는 얼리버드(크리스마스 이브까지 연장) 장비+의류 30,000원(6시간 40,000원)."
  },
  {
    shopId: "vivaldi-kk-15185675",
    sourceName: "리더스스키 25/26 요금 안내",
    sourceUrl: "https://place.map.kakao.com/15185675",
    checkedAt: "2026-11-30",
    verificationNote: `업체가 25/26 시즌으로 안내한 요금 이미지. 해상도가 낮은 이미지에서 옮겼고 5·6시간 값은 운영자가 바로잡았다. ${operatorNote} 2026-12-17 HotHyun 결정: 25/26 값만 있어 현재(26/27) 렌탈샵 목록(가이드·트립 선택)에서 제외한다. 데이터는 지난 시즌 참고용으로만 유지한다(확정-전용 정책상 가이드·트립 선택지에는 이미 뜨지 않음을 2026-12-17 실행 확인).`,
    referenceOnly: true,
    lift: {
      memo: "리프트권 단독 이용권. 3시간은 오전·오후·야간 지정권.",
      prices: rows([
        ["3h", 35000, 43000],
        ["4h", 42000, 50000],
        ["5h", 45000, 53000],
        ["6h", 50000, 58000],
        ["7h", 55000, 63000]
      ])
    },
    liftPackage: packages(
      "예약 전 전화 문의 시 추가 할인. 새벽·밤샘권은 넣지 않았다.",
      [["3h", 50000, 58000], ["4h", 52000, 60000], ["5h", 58000, 66000], ["6h", 62000, 80000], ["7h", 65000, 73000]],
      [["3h", 63000, 71000], ["4h", 65000, 73000], ["5h", 75000, 83000], ["6h", 80000, 88000], ["7h", 82000, 90000]]
    )
  },
  {
    shopId: "vivaldi-boss",
    sourceName: "비발디파크 렌탈샵 보스 요금",
    sourceUrl: "https://vivaldiboss.com/price.html",
    verificationNote: "업체의 26/27 요금 페이지 기준(2026-12-14 재확인). 페이지에 '26/27 시즌 리뉴얼' 표기가 있다.",
    hours: { short: "2~4시간", long: "5~7시간" },
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 30000 },
    helmet: flat(10000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      memo: "타임패스 4·6시간. 5·7시간은 전날 16시까지 예약 문의.",
      prices: rows([
        ["4h", 45000, 45000],
        ["6h", 49000, 59000]
      ])
    },
    memo: "프리미엄 장비·의류. 상급자 장비·점프슈트는 30,000원(5시간 이상 40,000원), 바이저 헬멧 15,000원. 리프트 포함 상품은 5종세트(의류+장비+헬멧+리프트 4시간+고글) 55,000원, 6종세트(+장갑) 60,000원, 주니어 5종 50,000원·6종 55,000원. 주니어 단품 장비 15,000원·의류 20,000원·헬멧 10,000원. 기존 리프트+장비·의류 패키지 모델에 맞지 않아 코드 패키지 규칙은 제외했다."
  },
  {
    shopId: "vivaldi-snowview",
    sourceName: "스노우뷰 렌탈·패키지 요금",
    sourceUrl: "https://snowview.kr/price",
    verificationNote: "업체의 26/27 요금 페이지 기준(2026-12-14 재확인). 2026-12-17 HotHyun 제공 공식 요금표 + 패키지 스크린샷으로 갱신: 리프트 주말 4h 55,000·5h 58,000·6h 60,000·7h 65,000원(12/14 확인값보다 5,000원 높음), 5시간 주중 48,000원(12/14 47,000원보다 1,000원 높음), 장비·의류 3~4h 15,000·5h 20,000·6~7h 25,000원(12/14 확인값보다 5,000원 낮음), 패키지 리프트+장비 4h 58,000/68,000·5h 65,000/75,000·6h 68,000/78,000·7h 70,000/80,000원, 리프트+장비+의류 4h 73,000/83,000·5h 85,000/95,000·6h 88,000/98,000·7h 90,000/100,000원. 렌탈샵협의회 결정에 따라 바뀔 수 있다고 안내한다.",
    slots: { short: ["2h", "3h", "4h"], long: ["6h", "7h"] },
    hours: { short: "3~4시간", long: "6~7시간" },
    equipment: { short: 15000, long: 25000 },
    clothing: { short: 15000, long: 25000 },
    helmet: flat(10000),
    goggles: flat(5000),
    protective: flat(5000),
    lift: {
      memo: "렌탈과 함께 예약할 때의 리프트권 할인가.",
      prices: rows([
        ["4h", 45000, 55000],
        ["5h", 48000, 58000],
        ["6h", 50000, 60000],
        ["7h", 55000, 65000]
      ])
    },
    liftPackage: packages(
      "리프트권을 뺀 이용 금액이 50,000원 이상이면 무료 픽업.",
      [["4h", 58000, 68000], ["5h", 65000, 75000], ["6h", 68000, 78000], ["7h", 70000, 80000]],
      [["4h", 73000, 83000], ["5h", 85000, 95000], ["6h", 88000, 98000], ["7h", 90000, 100000]]
    ),
    memo: "바이저 헬멧 15,000원. 숏스키·인라인스키·해머데크도 스키·보드와 같은 요금(추가 요금 없음), 패키지도 같은 금액. 의류 상의 또는 하의 단품 3~4h 10,000·5h 이상 15,000원, 점프슈트는 세트와 같은 요금. 단품: 스키 플레이트·보드 데크·부츠 3~4h 10,000·5h 이상 15,000원, 스키 폴 5,000원. 반납은 이용 시간 후 2시간까지 여유."
  },
  // 스노우뷰는 5시간 장비·의류 값이 따로 있다.
  {
    shopId: "vivaldi-snowview",
    sourceName: "스노우뷰 렌탈·패키지 요금",
    sourceUrl: "https://snowview.kr/price",
    verificationNote: "업체의 26/27 요금 페이지 기준(2026-12-14 재확인). 2026-12-17 HotHyun 제공 공식 요금표 기준 5시간 장비·의류 20,000원.",
    slots: { short: ["5h"], long: [] },
    hours: { short: "5시간", long: "" },
    equipment: { short: 20000 },
    clothing: { short: 20000 },
    helmet: flat(10000),
    goggles: flat(5000),
    protective: flat(5000),
    memo: "바이저 헬멧 15,000원. 반납은 이용 시간 후 2시간까지 여유."
  },
  {
    shopId: "vivaldi-teamkorea",
    sourceName: "비발디파크 렌탈샵 국가대표 요금",
    sourceUrl: "https://gbteamkorea.com/price_info",
    verificationNote: "업체의 26/27 요금 페이지 기준(2026-12-14 재확인).",
    slots: { short: ["3h", "4h"], long: ["6h", "7h"] },
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 30000 },
    helmet: flat(10000),
    goggles: flat(10000),
    protective: flat(5000),
    lift: {
      memo: "업체 리프트권 요금.",
      prices: rows([
        ["4h", 45000, 50000],
        ["5h", 47000, 53000],
        ["6h", 50000, 55000],
        ["7h", 55000, 60000]
      ])
    },
    liftPackage: packages(
      "해머데크는 패키지에서 제외.",
      [["4h", 63000, 70000], ["5h", 70000, 75000], ["6h", 75000, 80000], ["7h", 80000, 85000]],
      [["4h", 80000, 85000], ["5h", 90000, 100000], ["6h", 100000, 110000], ["7h", 105000, 115000]]
    ),
    memo: "바이저 헬멧 15,000원, 스텝온 보드 25,000원부터."
  },
  // 국가대표는 5시간 장비·의류 값이 따로 있다.
  {
    shopId: "vivaldi-teamkorea",
    sourceName: "비발디파크 렌탈샵 국가대표 요금",
    sourceUrl: "https://gbteamkorea.com/price_info",
    verificationNote: "업체의 26/27 요금 페이지 기준(2026-12-14 재확인).",
    slots: { short: ["5h"], long: [] },
    hours: { short: "5시간", long: "" },
    equipment: { short: 25000 },
    clothing: { short: 25000 },
    helmet: flat(10000),
    goggles: flat(10000),
    protective: flat(5000),
    memo: "바이저 헬멧 15,000원, 스텝온 보드 30,000원."
  },
  {
    shopId: "vivaldi-tomato",
    sourceName: "토마토 렌탈샵 26/27 이용요금표",
    sourceUrl: "https://www.v-tomato.com/38",
    verificationNote: "업체의 '26/27시즌 이용요금표' 이미지 기준(2026-11-30 확인). 대여는 4시간·6시간 두 가지라 7시간권에는 렌탈 가격이 없다.",
    slots: { short: ["2h", "3h", "4h"], long: ["5h", "6h"] },
    equipment: { short: 20000, long: 30000 },
    clothing: { short: 20000, long: 30000 },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(10000),
    lift: {
      memo: "업체 리프트권 요금.",
      prices: rows([
        ["3h", 40000, 49000],
        ["4h", 42000, 52000],
        ["6h", 47000, 57000]
      ])
    },
    memo: "일반 의류 기준. 고급 의류 30,000원(6시간 40,000원), 점프슈트 40,000원(50,000원), 인라인·톱숏 30,000원(40,000원), 바이저 헬멧 20,000원."
  },
  {
    shopId: "vivaldi-smile",
    sourceName: "비발디파크 렌탈샵 스마일 요금 안내",
    sourceUrl: "https://www.smileski.kr/price",
    verificationNote: "업체 장비·패키지 요금 페이지 기준(2026-12-14 재확인). 요금표에 시즌 표기는 없고, 같은 사이트가 '비발디파크 스키장 12-15(화) 정상 오픈'을 안내한다. 5시간 리프트권·패키지는 미운영 중이라 제외했다.",
    slots: { short: ["2h", "3h", "4h"], long: ["5h"] },
    hours: { short: "4시간 이하", long: "5시간" },
    equipment: { short: 15000, long: 20000 },
    clothing: { short: 20000, long: 20000 },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(10000),
    lift: {
      sourceUrl: "https://www.smileski.kr/PackageInformation",
      condition: "부가세 포함",
      memo: smilePackageUrlMemo,
      prices: withVat([
        ["3h", 35000, 43000],
        ["4h", 43000, 51000],
        ["6h", 47000, 55000],
        ["7h", 50000, 58000]
      ])
    },
    liftPackage: [
      {
        includesClothing: false,
        memo: smilePackageUrlMemo,
        prices: withVat([
          ["3h", 50000, 58000],
          ["4h", 54000, 62000],
          ["6h", 62000, 70000],
          ["7h", 66000, 74000]
        ])
      },
      {
        key: "clothing",
        includesClothing: true,
        memo: smilePackageUrlMemo,
        prices: withVat([
          ["3h", 70000, 78000],
          ["4h", 74000, 82000],
          ["6h", 92000, 100000],
          ["7h", 96000, 104000]
        ])
      }
    ],
    memo: "고급 장비·신상 고급 의류 기준. 월드컵 모델 장비 30,000원부터, 바이저 헬멧 20,000원부터."
  },
  // 스마일은 6·7시간 장비 값이 따로 있다.
  {
    shopId: "vivaldi-smile",
    sourceName: "비발디파크 렌탈샵 스마일 요금 안내",
    sourceUrl: "https://www.smileski.kr/price",
    verificationNote: "업체 장비·패키지 요금 페이지 기준(2026-12-14 재확인).",
    slots: { short: ["6h", "7h"], long: [] },
    hours: { short: "6~7시간", long: "" },
    equipment: { short: 25000 },
    clothing: { short: 30000 },
    helmet: flat(5000),
    goggles: flat(10000),
    protective: flat(10000),
    memo: "고급 장비·신상 고급 의류 기준. 월드컵 모델 장비 30,000원부터, 바이저 헬멧 20,000원부터."
  }
];

export const vivaldiShopRentalRules2627: RentalPriceRule[] = buildShopRentalRules({
  resortId: "vivaldi",
  checkedAt,
  slots: { short: ["2h", "3h", "4h"], long: ["5h", "6h", "7h"] },
  shops: shopRates
});

const verified = verifiedShop(checkedAt);

type NewShop = Pick<RentalShop, "id" | "name" | "url" | "address" | "phone" | "latitude" | "longitude" | "kakaoPlaceId"> & Pick<RentalShop, "pickupAvailable">;

// 카카오 장소 검색(2026-11-30)의 좌표와 Place ID를 쓴다.
const newShop = (shop: NewShop): RentalShop => ({
  ...shop,
  resortId: "vivaldi",
  mapLinks: { kakao: `https://place.map.kakao.com/${shop.kakaoPlaceId}` },
  equipmentRentalAvailable: true,
  clothingRentalAvailable: true,
  liftTicketSalesAvailable: true,
  deliveryAvailable: false,
  locationSource: "place_search",
  locationCheckedAt: checkedAt,
  sourceUrl: shop.url,
  lastCheckedAt: checkedAt
});

export const vivaldiAddedRentalShops: RentalShop[] = [
  newShop({ id: "vivaldi-boss", name: "비발디파크 렌탈샵 보스", url: "https://vivaldiboss.com/", address: "강원특별자치도 홍천군 서면 한서로 2207", phone: "010-7527-7900", latitude: 37.61221686186221, longitude: 127.6773229842962, kakaoPlaceId: "1088761611", pickupAvailable: true }),
  newShop({ id: "vivaldi-snowview", name: "스노우뷰 렌탈샵", url: "https://snowview.kr/", address: "강원특별자치도 홍천군 서면 한서로 2217", phone: "010-8829-3418", latitude: 37.61179372688829, longitude: 127.67789449033738, kakaoPlaceId: "15227057", pickupAvailable: true }),
  newShop({ id: "vivaldi-teamkorea", name: "국가대표 렌탈샵", url: "https://gbteamkorea.com/", address: "강원특별자치도 홍천군 서면 한서로 2107", phone: "010-7469-1701", latitude: 37.61868263566985, longitude: 127.66935892698042, kakaoPlaceId: "12736332", pickupAvailable: true })
];

export const vivaldiShopUpdates2627: Record<string, ShopUpdate> = {
  "vivaldi-official-rental": verified("공식 26/27 장비 렌탈 요금 확인(2026-12-14 재확인). 6시간 34,000원·7시간 36,000원·8시간 38,000원(주중, 주말 +9,000원), 헬멧 5,000원·6,000원·7,000원. 의류 렌탈 가격은 공식 표에 없어요.", {
    sourceUrl: "https://www.sonohotelsresorts.com/skiboard/discount", liftTicketSalesAvailable: true, recommendationTags: ["공식", "26/27확인", "리조트내"]
  }),
  "vivaldi-vision": verified("장비·의류·보호구와 리프트권·묶음상품 가격 확인. 2026-12-17 HotHyun 제공 스크린샷 기준(사이트 접속 불가).", { url: "https://vivaldivision.co.kr/", sourceUrl: "https://vivaldivision.co.kr/lift01/lift02/", phone: "033-434-1948", liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트패키지"], lastCheckedAt: "2026-12-17" }),
  "vivaldi-jamesboard": verified("장비·리프트권·묶음상품 가격 확인. 의류는 묶음상품으로만 가격이 있습니다.", { liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "리프트패키지"] }),
  "vivaldi-boardyoon": verified("장비·의류·보호구와 리프트권·묶음상품 가격 확인. 리프트권 단독 구매가는 부가세를 더한 금액입니다.", { url: "https://boardyoon.com/", sourceUrl: "https://boardyoon.com/theme/home/sub/package_01.php", phone: "010-4644-6443", liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트패키지"], lastCheckedAt: "2026-12-16" }),
  "vivaldi-jjijjippong": verified("26/27 장비·의류·보호구와 리프트권 가격 확인.", { url: "https://zzbbong.kr/", sourceUrl: "https://zzbbong.kr/#price", phone: "010-4158-6415", liftTicketSalesAvailable: true, recommendationTags: ["26/27확인", "의류", "리프트할인"] }),
  "vivaldi-kk-15185675": { dataStatus: "verified_25_26", serviceNote: "25/26 리프트권·묶음상품 가격 확인. 2026-12-17 결정: 26/27 목록에서 제외, 지난 시즌 참고용으로만 유지.", lastCheckedAt: "2026-11-30", liftTicketSalesAvailable: true, clothingRentalAvailable: true, pickupAvailable: true, recommendationTags: ["25/26확인", "리프트패키지", "픽업"] },
  "vivaldi-boss": verified("26/27 장비·의류·보호구와 리프트권·묶음상품 가격 확인.", { recommendationTags: ["26/27확인", "픽업", "리프트패키지"] }),
  "vivaldi-snowview": verified("26/27 장비·의류·보호구와 리프트권·묶음상품 가격 확인.", { recommendationTags: ["26/27확인", "픽업", "리프트패키지"] }),
  "vivaldi-teamkorea": verified("26/27 장비·의류·보호구와 리프트권·묶음상품 가격 확인.", { recommendationTags: ["26/27확인", "픽업", "리프트패키지"] }),
  "vivaldi-tomato": verified("26/27 장비·의류·보호구와 리프트권 가격 확인.", {
    sourceUrl: "https://www.v-tomato.com/38", recommendationTags: ["26/27확인", "의류", "리프트할인"]
  }),
  "vivaldi-smile": verified("장비·의류·보호구와 리프트권·묶음상품 가격 확인. 리프트 포함 상품은 부가세를 더한 금액입니다.", {
    url: "https://www.smileski.kr/", sourceUrl: "https://www.smileski.kr/price", phone: "010-2922-8253", recommendationTags: ["26/27확인", "의류", "리프트패키지"]
  })
};
