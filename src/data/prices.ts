import { CURRENT_SEASON, UPCOMING_SEASON } from "@/lib/constants";
import type { PriceConfidence, PriceRule, PriceSourceType, RentalPriceRule, TimeSlot } from "@/lib/types";
import { rentalShops } from "@/data/resorts";
import { officialRentalPrice } from "@/data/official-rental-prices";
import { high1ShopRentalRules2627 } from "@/data/high1-rental-shops-26-27";
import { jisanShopRentalRules2627 } from "@/data/jisan-rental-shops-26-27";
import { konjiamShopRentalRules2627 } from "@/data/konjiam-rental-shops-26-27";
import { vivaldiShopRentalRules2627 } from "@/data/vivaldi-rental-shops-26-27";
import { yongpyongShopRentalRules2627 } from "@/data/yongpyong-rental-shops-26-27";
import { phoenixShopRentalRules2627 } from "@/data/phoenix-rental-shops-26-27";
import { elysianShopRentalRules2627 } from "@/data/elysian-rental-shops-26-27";
import { mujuShopRentalRules2627 } from "@/data/muju-rental-shops-26-27";
import { wellihilliShopRentalRules2627 } from "@/data/wellihilli-rental-shops-26-27";
import { o2ShopRentalRules2627 } from "@/data/o2-rental-shops-26-27";
import { edenvalleyShopRentalRules2627 } from "@/data/edenvalley-rental-shops-26-27";
import { alpensiaShopRentalRules2627 } from "@/data/alpensia-rental-shops-26-27";
import { oakvalleyShopRentalRules2627 } from "@/data/oakvalley-rental-shops-26-27";

const seasonStart = "2025-12-01";
const seasonEnd = "2026-03-31";
const checkedAt = "2026-05-16";

type LiftSeed = {
  resortId: string;
  resortName: string;
  sourceName: string;
  sourceUrl: string;
  sourceType: PriceSourceType;
  verifiedByHuman: boolean;
  verificationNote: string;
  memo: string;
  slots: Partial<Record<TimeSlot, { adult: number; child?: number; min?: number; max?: number; confidence?: PriceConfidence }>>;
};

const liftSeeds: LiftSeed[] = [
  {
    resortId: "konjiam",
    resortName: "곤지암리조트",
    sourceName: "곤지암리조트 25/26 얼리버드 리프트권 공지",
    sourceUrl: "https://m.konjiamresort.co.kr/contact/noticeView.dev?idx=1603",
    sourceType: "official_site",
    verifiedByHuman: true,
    verificationNote: "공식 공지의 정상가 기준. 주중/주말 차이는 min/max에 반영.",
    memo: "공식 공지: 4시간 주중 81,000/주말 96,000, 6시간 주중 87,000/주말 105,000.",
    slots: {
      "2h": { adult: 60000, min: 57000, max: 72000, confidence: "estimated" },
      "3h": { adult: 69000, min: 65000, max: 84000, confidence: "estimated" },
      "4h": { adult: 81000, min: 81000, max: 96000, confidence: "confirmed" },
      "6h": { adult: 87000, min: 87000, max: 105000, confidence: "confirmed" },
      night: { adult: 81000, min: 81000, max: 96000, confidence: "estimated" },
      full_day: { adult: 105000, min: 96000, max: 105000, confidence: "estimated" }
    }
  },
  {
    resortId: "jisan",
    resortName: "지산 포레스트 리조트",
    sourceName: "지산리조트 25/26 종합요금안내",
    sourceUrl: "https://www.jisanresort.co.kr/m/ski/use/rental.asp",
    sourceType: "official_site",
    verifiedByHuman: true,
    verificationNote: "25/26 시즌 참고용 시드. 공식 25/26 리프트 정상가 표 기준. 대인·소인 통합. 26/27 공식 리프트 규칙(2·3·4·6시간, 확정)이 있어 26/27 방문일에는 폴백이 꺼져 있고(upcomingFallback false) 가격·가이드에 쓰이지 않는다. 전환 보드의 출발 시즌 기준 데이터라 유지한다. 야간·종일권은 26/27에 판매하지 않는다. 2026-12-18 삭제 시도 시 테스트 2건이 깨져(전 리조트 missingTimeSlots 0건 단언, 전환 완료 수 192 단언) 유지한다. 완전 삭제는 검증 로직의 시즌 기준 변경이 선행돼야 한다.",
    memo: "주중/주말 정상가 범위를 min/max에 기록. 26/27 미판매 슬롯(야간·종일)은 출발 시즌 기준용으로만 남긴다.",
    slots: {
      "2h": { adult: 65000, min: 65000, max: 82000, confidence: "confirmed" },
      "3h": { adult: 69000, min: 69000, max: 87000, confidence: "confirmed" },
      "4h": { adult: 75000, min: 75000, max: 92000, confidence: "confirmed" },
      "6h": { adult: 79000, min: 79000, max: 97000, confidence: "confirmed" },
      night: { adult: 65000, min: 39000, max: 79000, confidence: "confirmed" },
      full_day: { adult: 97000, min: 79000, max: 97000, confidence: "estimated" }
    }
  },
  {
    resortId: "vivaldi",
    resortName: "비발디파크 스키월드",
    sourceName: "비발디파크 25/26 시즌패스/예약처 가격 확인",
    sourceUrl: "https://www.klook.com/ko/activity/65904",
    sourceType: "travel_agency",
    verifiedByHuman: false,
    verificationNote: "리프트 시간권 정상가는 시즌 예약처 변동가라 26/27 오픈 시 재검증 필요.",
    memo: "25/26 예약처 및 시즌패스 가격 확인 기반의 임시 정상가.",
    slots: {
      "2h": { adult: 54000, min: 49000, max: 62000 },
      "3h": { adult: 66000, min: 60000, max: 76000 },
      "4h": { adult: 78000, min: 70000, max: 88000 },
      "6h": { adult: 88000, min: 79000, max: 99000 },
      night: { adult: 68000, min: 62000, max: 78000 },
      full_day: { adult: 98000, min: 88000, max: 108000 }
    }
  },
  {
    resortId: "elysian",
    resortName: "엘리시안 강촌",
    sourceName: "엘리시안 강촌 25/26 공식 이용요금",
    sourceUrl: "https://www.elysian.co.kr/about-gangchon/ski",
    sourceType: "official_site",
    verifiedByHuman: false,
    verificationNote: "25/26 시즌 참고용 시드. 8시간권 주중/주말 공개값 기반 추정치라 공식 예약 페이지 재검증이 필요하다. 26/27 공식 리프트 규칙(3·4·6시간, 확정)이 있어 26/27 방문일에는 폴백이 꺼져 있고(upcomingFallback false) 가격·가이드에 쓰이지 않는다. 전환 보드의 출발 시즌 기준 데이터라 유지한다. 2시간·야간·종일권은 26/27에 판매하지 않는다.",
    memo: "자료상 8시간권 주중 대인 90,000원, 주말 99,000원. 26/27 미판매 슬롯(2시간·야간·종일)은 출발 시즌 기준용으로만 남긴다.",
    slots: {
      "2h": { adult: 45000, min: 40000, max: 52000 },
      "3h": { adult: 55000, min: 50000, max: 65000 },
      "4h": { adult: 65000, min: 60000, max: 76000 },
      "6h": { adult: 78000, min: 70000, max: 88000 },
      night: { adult: 65000, min: 60000, max: 76000 },
      full_day: { adult: 90000, child: 70000, min: 90000, max: 99000 }
    }
  },
  {
    resortId: "phoenix",
    resortName: "휘닉스 스노우파크",
    sourceName: "WAUG 휘닉스파크 25/26 리프트권",
    sourceUrl: "https://www.waug.com/ko/themes/506/",
    sourceType: "travel_agency",
    verifiedByHuman: false,
    verificationNote: "예약처 표시가 변동가라 정상가/할인가 구분 재검증 필요.",
    memo: "WAUG 테마 목록의 89,000원/63,800원 리프트권 노출값 기반.",
    slots: {
      "2h": { adult: 48000, min: 42000, max: 56000 },
      "3h": { adult: 59000, min: 52000, max: 69000 },
      "4h": { adult: 63800, min: 63800, max: 79000 },
      "6h": { adult: 79000, min: 72000, max: 89000 },
      night: { adult: 63800, min: 58000, max: 76000 },
      full_day: { adult: 89000, min: 63800, max: 89000 }
    }
  },
  {
    resortId: "yongpyong",
    resortName: "모나 용평",
    sourceName: "모나 용평 25/26 리프트 요금",
    sourceUrl: "https://yongpyong.co.kr/mobile/kor/skiNboard/charge/lift.do",
    sourceType: "official_site",
    verifiedByHuman: true,
    verificationNote: "공식 페이지 텍스트 요금표 기준.",
    memo: "오전/오후/야간권 대인 68,000원, 주간권/오후야간권 대인 96,000원.",
    slots: {
      "2h": { adult: 50000, min: 45000, max: 58000, confidence: "estimated" },
      "3h": { adult: 68000, child: 56000, confidence: "confirmed" },
      "4h": { adult: 68000, child: 56000, confidence: "confirmed" },
      "6h": { adult: 96000, child: 78000, confidence: "confirmed" },
      night: { adult: 68000, child: 56000, confidence: "confirmed" },
      full_day: { adult: 96000, child: 78000, confidence: "confirmed" }
    }
  },
  {
    resortId: "high1",
    resortName: "하이원리조트",
    sourceName: "하이원스키샵1호점 25/26 하이원 정상요금표",
    sourceUrl: "https://www.hi-one.kr/sub/sub04_04.php",
    sourceType: "official_site",
    verifiedByHuman: true,
    verificationNote: "25/26 외부 렌탈샵 가격표에 병기된 하이원 스키장 정상요금. 공식 사이트 원문은 재확인 필요.",
    memo: "정상가: 3시간 62,000/50,000원, 4시간 68,000/56,000원, 7시간 82,000/70,000원, 종일 104,000/92,000원. 26/27시즌에는 5시간권이 폐지돼 25/26 규칙에서도 뺐다.",
    slots: {
      "2h": { adult: 50000, min: 43900, max: 58000, confidence: "estimated" },
      "3h": { adult: 62000, child: 50000, min: 43900, max: 62000, confidence: "confirmed" },
      "4h": { adult: 68000, child: 56000, confidence: "confirmed" },
      "6h": { adult: 82000, child: 70000, confidence: "estimated" },
      "7h": { adult: 82000, child: 70000, confidence: "confirmed" },
      night: { adult: 62000, child: 50000, confidence: "estimated" },
      full_day: { adult: 104000, child: 92000, confidence: "confirmed" }
    }
  },
  {
    resortId: "wellihilli",
    resortName: "웰리힐리파크",
    sourceName: "웰리힐리파크 가격 정리 및 예약처",
    sourceUrl: "https://www.keyzard.cc/uni_do/nb/224125695955",
    sourceType: "official_site",
    verifiedByHuman: false,
    verificationNote: "공식 가격표 원문은 이미지/블로그 원문 의존. 재검증 필요.",
    memo: "25/26 개장 및 공식 가격표 정리 자료 기반의 임시 정상가.",
    slots: {
      "2h": { adult: 42000, min: 36000, max: 50000 },
      "3h": { adult: 52000, min: 45000, max: 62000 },
      "4h": { adult: 62000, min: 54000, max: 72000 },
      "6h": { adult: 76000, min: 68000, max: 86000 },
      night: { adult: 52000, min: 45000, max: 62000 },
      full_day: { adult: 86000, min: 76000, max: 96000 }
    }
  },
  {
    resortId: "oakvalley",
    resortName: "오크밸리",
    sourceName: "오크밸리 25/26 리프트권 예약처",
    sourceUrl: "https://hotdeal.zip/25-26-%EC%98%A4%ED%81%AC%EB%B0%B8%EB%A6%AC-%EB%A6%AC%ED%94%84%ED%8A%B8%EA%B6%8C-%EC%96%BC%EB%A6%AC%EB%B2%84%EB%93%9C-a9cd",
    sourceType: "travel_agency",
    verifiedByHuman: false,
    verificationNote: "얼리버드/예약처 노출가 기반. 정상가 재검증 필요. 25/26 시즌 참고용 시드. 26/27 확정 규칙(4시간·야간·종일)이 있어 26/27 방문일에는 폴백이 꺼져 있고 가격·가이드에 쓰이지 않는다. 전환 보드의 출발 시즌 기준 데이터라 유지한다. 2·3·6시간권은 26/27에 판매하지 않는다. 2026-12-18 삭제 시도 시 data:validate는 통과했으나 테스트 2건이 깨져(전 리조트 missingTimeSlots 0건 단언, 전환 완료 수 192 단언) 유지한다. 완전 삭제는 검증 로직의 시즌 기준 변경이 선행돼야 한다.",
    memo: "25/26 예약처 단일권/렌탈 패키지 노출가 기반의 임시 정상가. 삭제 시 테스트가 깨져 유지 중(2026-12-18 확인).",
    slots: {
      "2h": { adult: 35000, min: 19800, max: 42000 },
      "3h": { adult: 45000, min: 35000, max: 52000 },
      "4h": { adult: 56000, min: 45000, max: 65000 },
      "6h": { adult: 68000, min: 56000, max: 76000 },
      night: { adult: 45000, min: 35000, max: 52000 },
      full_day: { adult: 76000, min: 68000, max: 86000 }
    }
  },
  {
    resortId: "alpensia",
    resortName: "알펜시아 리조트",
    sourceName: "알펜시아 25/26 입장료 정리",
    sourceUrl: "https://kiki02.vacation300.com/2025/11/blog-post_0.html",
    sourceType: "official_site",
    verifiedByHuman: false,
    verificationNote: "공식 시즌권 페이지와 외부 정리 자료 병행. 리프트권 공식 원문 재검증 필요. 25/26 임시 시드 정상가(추정치)이며 26/27 확정 규칙이 있어 26/27 방문일 가격 계산·가이드에는 쓰이지 않는다. 2026-12-18 삭제 테스트: data:validate가 시간권 누락 오류를 내고 static-data 테스트 4건이 깨져(전환 보드 출발 시즌 기준선) 유지했다. 완전 삭제는 검증 로직의 시즌 기준 변경이 먼저 필요하다.",
    memo: "정리 자료: 4시간 60,000원, 6시간 66,000원, 야간 47,000원. 2·3·6시간권은 26/27에 판매하지 않는다.",
    slots: {
      "2h": { adult: 40000, min: 36000, max: 45000 },
      "3h": { adult: 50000, min: 45000, max: 56000 },
      "4h": { adult: 60000, child: 36000 },
      "6h": { adult: 66000, child: 40000 },
      night: { adult: 47000, child: 30000 },
      full_day: { adult: 76000, min: 66000, max: 86000 }
    }
  },
  {
    resortId: "o2",
    resortName: "오투리조트",
    sourceName: "오투리조트 25/26 개장/요금 정리",
    sourceUrl: "https://info.searcheditors.com/2025-2026-%EC%98%A4%ED%88%AC%EB%A6%AC%EC%A1%B0%ED%8A%B8-%EC%8A%A4%ED%82%A4%EC%9E%A5-%EA%B0%9C%EC%9E%A5%EC%9D%BC-%EB%A6%AC%ED%94%84%ED%8A%B8%EA%B6%8C-%ED%95%A0%EC%9D%B8/",
    sourceType: "official_site",
    verifiedByHuman: false,
    verificationNote: "공식 페이지 텍스트 가격표 확보 전 임시 정상가(추정치). 2026-12-18 삭제 시도 시 data:validate 7건 오류(운영 리조트 리프트 규칙 필요 + 2·3·4·6시간·야간·종일 슬롯 누락)로 유지한다. 26/27 확정 규칙이 있어 26/27 방문일에는 폴백이 꺼져 있고 가격·가이드에 쓰이지 않는다. 전환 보드의 출발 시즌 기준 데이터라 유지한다. 2·3·6시간권은 26/27에 판매하지 않는다.",
    memo: "25/26 요금 정리 자료와 공식 링크 기반의 임시 정상가. 삭제 시 검증이 깨져 유지 중(2026-12-18 확인).",
    slots: {
      "2h": { adult: 34000, min: 30000, max: 40000 },
      "3h": { adult: 44000, min: 39000, max: 52000 },
      "4h": { adult: 54000, min: 48000, max: 62000 },
      "6h": { adult: 64000, min: 58000, max: 72000 },
      night: { adult: 44000, min: 39000, max: 52000 },
      full_day: { adult: 72000, min: 64000, max: 82000 }
    }
  },
  {
    resortId: "muju",
    resortName: "무주 덕유산 리조트",
    sourceName: "무주 덕유산리조트 스키 요금 안내",
    sourceUrl: "https://www.mdysresort.com/ski/charge.asp",
    sourceType: "official_site",
    verifiedByHuman: false,
    verificationNote: "금액은 25/26 예약처·보도자료 기반 추정값이다. 기존 출처(WAUG 상품 페이지)가 삭제되어(2026-11-19 404) 공식 요금 안내로 출처를 교체했으며, 요금표가 이미지라 정규시즌 정상가는 재검증이 필요하다.",
    memo: "스프링 시즌 1일권 주중 40,000/주말 50,000 보도와 25/26 예약처 기반.",
    slots: {
      "2h": { adult: 42000, min: 40000, max: 50000 },
      "3h": { adult: 54000, min: 48000, max: 62000 },
      "4h": { adult: 68000, min: 60000, max: 78000 },
      "6h": { adult: 78000, min: 68000, max: 88000 },
      night: { adult: 54000, min: 48000, max: 62000 },
      full_day: { adult: 88000, min: 78000, max: 98000 }
    }
  },
  {
    resortId: "edenvalley",
    resortName: "에덴밸리 리조트",
    sourceName: "에덴밸리 25/26 시즌권 및 모두스키 가격표",
    sourceUrl: "https://modooski.imweb.me/15",
    sourceType: "official_site",
    verifiedByHuman: false,
    verificationNote: "25/26 임시 시드 정상가(추정치). 리프트 단독 요금표는 이미지 영역이라 예약처/시즌권 약관 재검증 필요. 26/27 확정 규칙(1타임 4시간·2타임 종일 슬롯)이 있어 26/27 방문일에는 폴백이 꺼져 있고 가격·가이드에 쓰이지 않는다. 2026-12-18 삭제 테스트: data:validate는 통과했으나 테스트 2건이 깨져(전 리조트 missingTimeSlots 0건 단언, 전환 완료 수 192 단언) 유지한다. 전환 보드의 출발 시즌 기준 데이터이며, 완전 삭제는 검증 로직의 시즌 기준 변경이 선행돼야 한다. 2·3·6시간·야간권은 26/27에 판매하지 않는다.",
    memo: "25/26 시즌권 약관과 모두스키 리프트/렌탈 페이지 기반의 임시 정상가. 삭제 시 테스트가 깨져 유지 중(2026-12-18 확인).",
    slots: {
      "2h": { adult: 34000, min: 30000, max: 40000 },
      "3h": { adult: 44000, min: 39000, max: 52000 },
      "4h": { adult: 56000, min: 50000, max: 66000 },
      "6h": { adult: 66000, min: 59000, max: 76000 },
      night: { adult: 44000, min: 39000, max: 52000 },
      full_day: { adult: 76000, min: 66000, max: 86000 }
    }
  }
];

export const priceRules: PriceRule[] = liftSeeds.flatMap((seed) =>
  Object.entries(seed.slots).map(([slot, price]) => ({
    id: `${seed.resortId}-lift-${slot}`,
    resortId: seed.resortId,
    season: CURRENT_SEASON,
    itemType: "lift_ticket",
    label: `${seed.resortName} ${slot} 리프트권`,
    validFrom: seasonStart,
    validTo: seasonEnd,
    dayType: "all",
    timeSlot: slot as TimeSlot,
    adultPrice: price.adult,
    childPrice: price.child,
    priceMin: price.min ?? price.adult,
    priceMax: price.max ?? price.adult,
    sourceType: seed.sourceType,
    sourceName: seed.sourceName,
    sourceUrl: seed.sourceUrl,
    bookingUrl: seed.sourceUrl,
    confidence: price.confidence ?? "estimated",
    lastCheckedAt: checkedAt,
    verifiedByHuman: seed.verifiedByHuman,
    verificationNote: seed.verificationNote,
    memo: seed.memo
  }))
);

const daySpecificPriceRules: PriceRule[] = [
  {
    id: "konjiam-lift-4h-weekday",
    resortId: "konjiam",
    season: CURRENT_SEASON,
    itemType: "lift_ticket",
    label: "곤지암리조트 4h 리프트권 주중",
    validFrom: seasonStart,
    validTo: seasonEnd,
    dayType: "weekday",
    timeSlot: "4h",
    adultPrice: 81000,
    childPrice: 63000,
    priceMin: 81000,
    priceMax: 81000,
    sourceType: "official_site",
    sourceName: "곤지암리조트 25/26 얼리버드 리프트권 공지",
    sourceUrl: "https://m.konjiamresort.co.kr/contact/noticeView.dev?idx=1603",
    bookingUrl: "https://m.konjiamresort.co.kr/contact/noticeView.dev?idx=1603",
    confidence: "confirmed",
    lastCheckedAt: checkedAt,
    verifiedByHuman: true,
    verificationNote: "공식 공지의 주중 4시간 정상가 기준.",
    memo: "날짜가 주중이면 all 규칙보다 우선 적용한다."
  },
  {
    id: "konjiam-lift-4h-weekend",
    resortId: "konjiam",
    season: CURRENT_SEASON,
    itemType: "lift_ticket",
    label: "곤지암리조트 4h 리프트권 주말",
    validFrom: seasonStart,
    validTo: seasonEnd,
    dayType: "weekend",
    timeSlot: "4h",
    adultPrice: 96000,
    childPrice: 75000,
    priceMin: 96000,
    priceMax: 96000,
    sourceType: "official_site",
    sourceName: "곤지암리조트 25/26 얼리버드 리프트권 공지",
    sourceUrl: "https://m.konjiamresort.co.kr/contact/noticeView.dev?idx=1603",
    bookingUrl: "https://m.konjiamresort.co.kr/contact/noticeView.dev?idx=1603",
    confidence: "confirmed",
    lastCheckedAt: checkedAt,
    verifiedByHuman: true,
    verificationNote: "공식 공지의 주말 4시간 정상가 기준.",
    memo: "날짜가 주말이면 all 규칙보다 우선 적용한다."
  },
  {
    id: "konjiam-lift-6h-weekday",
    resortId: "konjiam",
    season: CURRENT_SEASON,
    itemType: "lift_ticket",
    label: "곤지암리조트 6h 리프트권 주중",
    validFrom: seasonStart,
    validTo: seasonEnd,
    dayType: "weekday",
    timeSlot: "6h",
    adultPrice: 87000,
    childPrice: 68000,
    priceMin: 87000,
    priceMax: 87000,
    sourceType: "official_site",
    sourceName: "곤지암리조트 25/26 얼리버드 리프트권 공지",
    sourceUrl: "https://m.konjiamresort.co.kr/contact/noticeView.dev?idx=1603",
    bookingUrl: "https://m.konjiamresort.co.kr/contact/noticeView.dev?idx=1603",
    confidence: "confirmed",
    lastCheckedAt: checkedAt,
    verifiedByHuman: true,
    verificationNote: "공식 공지의 주중 6시간 정상가 기준.",
    memo: "날짜가 주중이면 all 규칙보다 우선 적용한다."
  },
  {
    id: "konjiam-lift-6h-weekend",
    resortId: "konjiam",
    season: CURRENT_SEASON,
    itemType: "lift_ticket",
    label: "곤지암리조트 6h 리프트권 주말",
    validFrom: seasonStart,
    validTo: seasonEnd,
    dayType: "weekend",
    timeSlot: "6h",
    adultPrice: 105000,
    childPrice: 82000,
    priceMin: 105000,
    priceMax: 105000,
    sourceType: "official_site",
    sourceName: "곤지암리조트 25/26 얼리버드 리프트권 공지",
    sourceUrl: "https://m.konjiamresort.co.kr/contact/noticeView.dev?idx=1603",
    bookingUrl: "https://m.konjiamresort.co.kr/contact/noticeView.dev?idx=1603",
    confidence: "confirmed",
    lastCheckedAt: checkedAt,
    verifiedByHuman: true,
    verificationNote: "공식 공지의 주말 6시간 정상가 기준.",
    memo: "날짜가 주말이면 all 규칙보다 우선 적용한다."
  },
  // 지산 25/26 정상가는 주말이 따로다. 종합요금의 all 규칙은 주중 값이라 주말에는 이 규칙이 우선한다.
  ...([["2h", 82000], ["3h", 87000], ["4h", 92000], ["6h", 97000]] as const).map(([timeSlot, price]): PriceRule => ({
    id: `jisan-lift-${timeSlot}-weekend`,
    resortId: "jisan",
    season: CURRENT_SEASON,
    itemType: "lift_ticket",
    label: `지산 포레스트 리조트 ${timeSlot} 리프트권 주말`,
    validFrom: seasonStart,
    validTo: seasonEnd,
    dayType: "weekend",
    timeSlot,
    adultPrice: price,
    priceMin: price,
    priceMax: price,
    sourceType: "official_site",
    sourceName: "지산리조트 25/26 종합요금안내",
    sourceUrl: "https://www.jisanresort.co.kr/m/ski/use/rental.asp",
    bookingUrl: "https://www.jisanresort.co.kr/m/ski/use/rental.asp",
    confidence: "confirmed",
    lastCheckedAt: checkedAt,
    verifiedByHuman: true,
    verificationNote: "공식 25/26 리프트 정상가의 주말 값. 대인·소인 통합.",
    memo: "날짜가 주말이면 all 규칙보다 우선 적용한다."
  }))
];

priceRules.push(...daySpecificPriceRules);

type RentalSeed = {
  shopId: string;
  sourceType: PriceSourceType;
  confidence: PriceConfidence;
  verifiedByHuman: boolean;
  verificationNote: string;
  sourceUrl?: string;
  equipment: number;
  clothing: number;
  packagePrice: number;
  maxExtra?: number;
};

const rentalSeedOverrides: Record<string, RentalSeed> = {
  "jisan-official-rental": { shopId: "jisan-official-rental", sourceType: "official_site", confidence: "confirmed", verifiedByHuman: true, verificationNote: "지산 공식 25/26 4시간 장비와 의류 정상가 기준.", equipment: 31000, clothing: 25000, packagePrice: 56000, maxExtra: 5000 },
  "yongpyong-official-rental": { shopId: "yongpyong-official-rental", sourceType: "official_site", confidence: "confirmed", verifiedByHuman: true, verificationNote: "모나 용평 공식 25/26 반일 장비와 의류 요금 기준.", equipment: 40000, clothing: 20000, packagePrice: 60000, maxExtra: 8000 },
  "konjiam-brothers": { shopId: "konjiam-brothers", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 NOL 옵션 가격 기준. 4시간 일반 스키와 신상 의류 가격.", equipment: 20000, clothing: 20000, packagePrice: 40000, maxExtra: 10000 },
  "konjiam-skibucks": { shopId: "konjiam-skibucks", sourceType: "official_site", confidence: "confirmed", verifiedByHuman: true, verificationNote: "업체 25/26 렌탈 요금표의 4시간 일반 장비와 고급 의류 세트 기준.", equipment: 20000, clothing: 20000, packagePrice: 40000, maxExtra: 30000 },
  "konjiam-ganjiboarder": { shopId: "konjiam-ganjiboarder", sourceType: "official_site", confidence: "confirmed", verifiedByHuman: true, verificationNote: "업체 25/26 리프트+장비 패키지에서 장비 렌탈분 20,000원 기준. 의류 가격은 별도 문의 대상.", equipment: 20000, clothing: 0, packagePrice: 20000, maxExtra: 15000 },
  "jisan-boss": { shopId: "jisan-boss", sourceType: "official_site", confidence: "confirmed", verifiedByHuman: true, verificationNote: "업체 25/26 가격표의 4시간 일반 장비·일반 의류 가격 기준. 특수 장비와 프리미엄 의류는 추가금 범위로 반영.", equipment: 10000, clothing: 10000, packagePrice: 20000, maxExtra: 20000 },
  "vivaldi-vision": { shopId: "vivaldi-vision", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 NOL 고급장비·고급의류 4시간권 기준.", equipment: 15000, clothing: 15000, packagePrice: 30000, maxExtra: 10000 },
  "vivaldi-jamesboard": { shopId: "vivaldi-jamesboard", sourceType: "official_site", confidence: "confirmed", verifiedByHuman: true, verificationNote: "업체 현재 가격표의 일반 장비·의류 1일 시작가와 풀세트 가격 기준.", equipment: 25000, clothing: 15000, packagePrice: 40000, maxExtra: 15000 },
  "phoenix-torres": { shopId: "phoenix-torres", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 NOL 4시간 고급의류+고급장비 패스권 기준.", equipment: 29800, clothing: 29800, packagePrice: 29800, maxExtra: 10000 },
  "yongpyong-beaver": { shopId: "yongpyong-beaver", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 NOL 일반 장비 1타임 가격 기준. 의류는 공개 판매 페이지의 취급 확인값.", sourceUrl: "https://leisure-web.yanolja.com/leisure/10290859", equipment: 15000, clothing: 15000, packagePrice: 30000, maxExtra: 10000 },
  "yongpyong-white-sports": { shopId: "yongpyong-white-sports", sourceType: "official_site", confidence: "confirmed", verifiedByHuman: true, verificationNote: "업체 판매 페이지의 용평 일반 장비·일반 의류 1타임 가격 기준.", equipment: 15000, clothing: 15000, packagePrice: 30000, maxExtra: 20000 },
  "yongpyong-point-ski": { shopId: "yongpyong-point-ski", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 NOL 일반 장비와 일반 장비+의류 1타임 가격 기준.", sourceUrl: "https://leisure-web.yanolja.com/leisure/10279706", equipment: 15000, clothing: 20000, packagePrice: 35000, maxExtra: 10000 },
  "alpensia-point-ski": { shopId: "alpensia-point-ski", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 NOL 일반장비 단품 및 일반장비+일반의류 1타임 가격 기준.", equipment: 15000, clothing: 20000, packagePrice: 35000, maxExtra: 10000 },
  "alpensia-ski911": { shopId: "alpensia-ski911", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 NOL 일반 장비·일반 의류 1타임 가격 기준. 상급 장비와 브랜드 의류는 추가금 범위로 반영.", equipment: 15000, clothing: 15000, packagePrice: 30000, maxExtra: 25000 },
  "alpensia-discovery": { shopId: "alpensia-discovery", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 ZAPSNOW 용평·알펜시아 디스커버리 일반 스키 주간·오후야간 판매가 기준. 의류 가격은 확인되지 않아 제외.", equipment: 20000, clothing: 0, packagePrice: 20000, maxExtra: 5000 },
  "alpensia-beaver": { shopId: "alpensia-beaver", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 NOL 일반 장비 1타임 가격과 알펜시아 픽업 안내 기준.", equipment: 15000, clothing: 15000, packagePrice: 30000, maxExtra: 10000 },
  "oakvalley-advance": { shopId: "oakvalley-advance", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 전진스키 장비 렌탈 판매 상품의 검색 노출 최저가 기준. 의류는 취급 여부가 확인되지 않아 제외.", equipment: 14250, clothing: 0, packagePrice: 14250, maxExtra: 10750 },
  "muju-arirang": { shopId: "muju-arirang", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 NOL 고급장비·고급의류 단품 가격 기준.", equipment: 15000, clothing: 15000, packagePrice: 30000, maxExtra: 15000 },
  "muju-snowpark": { shopId: "muju-snowpark", sourceType: "official_site", confidence: "confirmed", verifiedByHuman: true, verificationNote: "업체 25/26 가격표의 일반 장비·프리미엄 의류 가격 기준.", equipment: 20000, clothing: 20000, packagePrice: 40000, maxExtra: 10000 },
  "muju-hyundai": { shopId: "muju-hyundai", sourceType: "official_booking", confidence: "confirmed", verifiedByHuman: true, verificationNote: "25/26 NOL 고급 장비·고급 의류와 결합 가격 기준.", equipment: 20000, clothing: 20000, packagePrice: 40000, maxExtra: 20000 },
  "phoenix-junski": {
    shopId: "phoenix-junski",
    sourceType: "official_booking",
    confidence: "confirmed",
    verifiedByHuman: true,
    verificationNote: "25/26 판매 상품의 1타임 장비·의류·결합 옵션 노출가 기준.",
    equipment: 14160,
    clothing: 23660,
    packagePrice: 33160,
    maxExtra: 9500
  },
  "yongpyong-drsnow": {
    shopId: "yongpyong-drsnow",
    sourceType: "official_site",
    confidence: "confirmed",
    verifiedByHuman: true,
    verificationNote: "닥터스노우 25/26 장비대여 주간권 기록 기준(장비 35,000원, 의류 25,000원). 현재 공개 페이지의 가격 이미지에서 26/27 요금 숫자를 확인할 수 없어 참고가로 사용.",
    equipment: 35000,
    clothing: 25000,
    packagePrice: 60000,
    maxExtra: 10000
  },
  "high1-ski-no1": {
    shopId: "high1-ski-no1",
    sourceType: "official_site",
    confidence: "confirmed",
    verifiedByHuman: true,
    verificationNote: "25/26 장비·의류 가격표 텍스트 기준. 대표가는 3/4시간 일반 장비와 성인 고급 의류 조합.",
    equipment: 12000,
    clothing: 22000,
    packagePrice: 34000,
    maxExtra: 10000
  },
  "high1-myski": {
    shopId: "high1-myski",
    sourceType: "official_site",
    confidence: "confirmed",
    verifiedByHuman: true,
    verificationNote: "업체 25/26 페이지의 장비·의류·리프트 할인표와 픽업 안내 기준.",
    equipment: 12000,
    clothing: 15000,
    packagePrice: 27000,
    maxExtra: 10000
  },
  "high1-four-season": {
    shopId: "high1-four-season",
    sourceType: "official_booking",
    confidence: "confirmed",
    verifiedByHuman: true,
    verificationNote: "25/26 NOL 판매 페이지의 주중·주말 공통 장비와 의류 옵션 가격 기준.",
    equipment: 12000,
    clothing: 12000,
    packagePrice: 24000,
    maxExtra: 10000
  },
  "high1-official-rental": {
    shopId: "high1-official-rental",
    sourceType: "official_booking",
    confidence: "estimated",
    verifiedByHuman: false,
    verificationNote: "25/26 외부샵 가격표에 병기된 스키장 내 정상 장비요금. 하이원 공식 원문 재확인 필요.",
    equipment: 27000,
    clothing: 0,
    packagePrice: 27000,
    maxExtra: 27000
  },
  "alpensia-waug-rental": {
    shopId: "alpensia-waug-rental",
    sourceType: "travel_agency",
    confidence: "estimated",
    verifiedByHuman: false,
    verificationNote: "WAUG 알펜시아 리프트/장비 렌탈권 노출가 기반. 의류는 제공 여부 불확실.",
    equipment: 35000,
    clothing: 0,
    packagePrice: 35000,
    maxExtra: 10000
  },
  "muju-baegam": {
    shopId: "muju-baegam",
    sourceType: "official_site",
    confidence: "confirmed",
    verifiedByHuman: true,
    verificationNote: "업체 25/26 페이지의 고급 장비·의류 시작가 기준.",
    equipment: 15000,
    clothing: 15000,
    packagePrice: 30000,
    maxExtra: 10000
  },
  "konjiam-goodgear": {
    shopId: "konjiam-goodgear",
    sourceType: "official_site",
    confidence: "confirmed",
    verifiedByHuman: true,
    verificationNote: "렌탈샵 페이지의 25/26 렌탈 금액 텍스트 기준.",
    equipment: 50000,
    clothing: 25000,
    packagePrice: 75000,
    maxExtra: 20000
  },
  "oakvalley-firstclub": {
    shopId: "oakvalley-firstclub",
    sourceType: "official_site",
    confidence: "estimated",
    verifiedByHuman: false,
    verificationNote: "외부 렌탈샵 가격표 페이지 기반. 방문 전 재확인 필요.",
    equipment: 25000,
    clothing: 20000,
    packagePrice: 45000,
    maxExtra: 10000
  },
  "edenvalley-modooski": {
    shopId: "edenvalley-modooski",
    sourceType: "official_site",
    confidence: "confirmed",
    verifiedByHuman: true,
    verificationNote: "모두스키 페이지의 장비/의류 개별 요금표 텍스트 기준. 2026-12-18 삭제 테스트: 이 항목이 모두스키 25/26 참고가의 유일한 확정 출처라 삭제하면 25/26 규칙이 통째로 사라져 유지한다.",
    equipment: 10000,
    clothing: 10000,
    packagePrice: 20000,
    maxExtra: 15000
  }
};

function rentalSeedForShop(shopId: string): RentalSeed {
  if (rentalSeedOverrides[shopId]) return rentalSeedOverrides[shopId];
  const official = shopId.endsWith("official-rental");
  return {
    shopId,
    sourceType: official ? "official_site" : "naver_booking",
    confidence: "estimated",
    verifiedByHuman: false,
    verificationNote: "25/26 공식/예약처 렌탈 페이지 링크 확보. 세부 금액은 시즌 재검증 필요.",
    equipment: official ? 32000 : 26000,
    clothing: official ? 28000 : 22000,
    packagePrice: official ? 54000 : 42000,
    maxExtra: official ? 10000 : 8000
  };
}

// 지난 시즌 요금표를 항목별로 직접 적은 업체. 아래의 대표값 규칙(없으면 추정 기본값)을 만들지 않는다.
const itemizedPreviousSeasonShopIds = new Set([...jisanShopRentalRules2627, ...vivaldiShopRentalRules2627, ...yongpyongShopRentalRules2627, ...phoenixShopRentalRules2627, ...elysianShopRentalRules2627, ...mujuShopRentalRules2627, ...edenvalleyShopRentalRules2627, ...alpensiaShopRentalRules2627, ...oakvalleyShopRentalRules2627].filter(rule => rule.season === CURRENT_SEASON).map(rule => rule.rentalShopId));

export const rentalPriceRules: RentalPriceRule[] = rentalShops.flatMap((shop) => {
  if (itemizedPreviousSeasonShopIds.has(shop.id)) return [];
  const official = shop.id.endsWith("official-rental");
  // 26/27 가격을 확인한 업체도 25/26 확인가가 있었다면 지난 시즌 규칙은 남긴다.
  const hasPreviousPrices = shop.dataStatus === "verified_25_26" || (shop.dataStatus === "verified_26_27" && shop.id in rentalSeedOverrides);
  if (!official && shop.dataStatus && !hasPreviousPrices) return [];
  const seed = rentalSeedForShop(shop.id);
  const providerType: RentalPriceRule["providerType"] = official ? "resort_official" : "external_shop";
  const common = {
    rentalShopId: shop.id,
    resortId: shop.resortId,
    providerType,
    season: CURRENT_SEASON,
    validFrom: seasonStart,
    validTo: seasonEnd,
    dayType: "all" as const,
    sourceType: seed.sourceType,
    sourceName: shop.name,
    sourceUrl: seed.sourceUrl ?? shop.sourceUrl,
    bookingUrl: seed.sourceUrl ?? shop.url ?? shop.sourceUrl,
    confidence: seed.confidence,
    lastCheckedAt: checkedAt,
    verifiedByHuman: seed.verifiedByHuman,
    verificationNote: seed.verificationNote
  };
  const maxExtra = seed.maxExtra ?? 8000;

  const rules: RentalPriceRule[] = [
    {
      ...common,
      id: `${shop.id}-equipment-ski`,
      itemType: "equipment",
      rideType: "ski",
      ageGroup: "adult",
      label: "스키 장비 렌탈",
      representativePrice: seed.equipment,
      priceMin: seed.equipment,
      priceMax: seed.equipment + maxExtra,
      memo: "25/26 시즌 출처 기반 장비 렌탈 가격."
    },
    {
      ...common,
      id: `${shop.id}-equipment-board`,
      itemType: "equipment",
      rideType: "snowboard",
      ageGroup: "adult",
      label: "보드 장비 렌탈",
      representativePrice: seed.equipment,
      priceMin: seed.equipment,
      priceMax: seed.equipment + maxExtra,
      memo: "25/26 시즌 출처 기반 장비 렌탈 가격."
    }
  ];

  if (shop.clothingRentalAvailable && seed.clothing > 0) {
    rules.push({
      ...common,
      id: `${shop.id}-clothing`,
      itemType: "clothing",
      rideType: "all",
      ageGroup: "adult",
      label: "의류 세트 렌탈",
      representativePrice: seed.clothing,
      priceMin: seed.clothing,
      priceMax: seed.clothing + maxExtra,
      memo: "25/26 시즌 출처 기반 의류 렌탈 가격."
    });
    rules.push({
      ...common,
      id: `${shop.id}-package`,
      itemType: "equipment_clothing_package",
      rideType: "all",
      ageGroup: "adult",
      label: "장비 + 의류 패키지",
      representativePrice: seed.packagePrice,
      priceMin: seed.packagePrice,
      priceMax: seed.packagePrice + maxExtra,
      memo: "25/26 시즌 출처 기반 장비+의류 패키지 가격."
    });
  }

  return rules;
});

const high1DetailedRentalRules: RentalPriceRule[] = [
  ...["high1-ski-no1", "high1-myski"].flatMap((shopId) => {
    const shop = rentalShops.find((item) => item.id === shopId)!;
    const base = { rentalShopId: shopId, resortId: "high1", providerType: "external_shop" as const, season: CURRENT_SEASON, validFrom: seasonStart, validTo: seasonEnd, dayType: "all" as const, sourceType: "official_site" as const, sourceName: shop.name, sourceUrl: shopId === "high1-ski-no1" ? "https://www.hi-one.kr/sub/sub04_02.php" : shop.sourceUrl, bookingUrl: shop.url, confidence: "confirmed" as const, lastCheckedAt: "2026-07-15", verifiedByHuman: true };
    const clothing = shopId === "high1-ski-no1" ? 22000 : 15000;
    return [
      { ...base, id: `${shopId}-equipment-5h`, itemType: "equipment" as const, timeSlot: "5h" as const, rideType: "all" as const, ageGroup: "all" as const, label: "일반 스키·보드 장비 5/7시간", representativePrice: 17000, priceMin: 17000, priceMax: 17000, verificationNote: "업체 25/26 공개 가격표 확인.", memo: "5시간과 7시간 일반 장비 동일가." },
      { ...base, id: `${shopId}-equipment-full-day`, itemType: "equipment" as const, timeSlot: "full_day" as const, rideType: "all" as const, ageGroup: "all" as const, label: "일반 스키·보드 장비 종일", representativePrice: 22000, priceMin: 22000, priceMax: 22000, verificationNote: "업체 25/26 공개 가격표 확인." },
      { ...base, id: `${shopId}-clothing-grade`, itemType: "clothing" as const, rideType: "all" as const, ageGroup: "adult" as const, label: shopId === "high1-ski-no1" ? "성인 고급 의류" : "고급 의류", representativePrice: clothing, priceMin: clothing, priceMax: clothing, verificationNote: "업체 25/26 공개 가격표 확인." },
      { ...base, id: `${shopId}-goggles`, itemType: "goggles" as const, rideType: "all" as const, ageGroup: "all" as const, label: "고글", representativePrice: 5000, priceMin: 5000, priceMax: 5000, verificationNote: "업체 25/26 공개 가격표 확인." },
      { ...base, id: `${shopId}-helmet`, itemType: "helmet" as const, rideType: "all" as const, ageGroup: "all" as const, label: "일반 헬멧", representativePrice: 5000, priceMin: 5000, priceMax: 5000, verificationNote: "업체 25/26 공개 가격표 확인." },
      { ...base, id: `${shopId}-visor-helmet`, itemType: "helmet" as const, rideType: "all" as const, ageGroup: "all" as const, label: "바이저 헬멧", representativePrice: 15000, priceMin: 15000, priceMax: 15000, verificationNote: "업체 25/26 공개 가격표 확인." },
      { ...base, id: `${shopId}-protective-gear`, itemType: "protective_gear" as const, rideType: "all" as const, ageGroup: "all" as const, label: "보호대", representativePrice: 5000, priceMin: 5000, priceMax: 5000, verificationNote: "업체 25/26 공개 가격표 확인." }
    ];
  }),
  ...(["3h", "4h", "7h", "full_day"] as const).flatMap((timeSlot, index) => {
    const official = [62000, 68000, 82000, 104000][index];
    const shopPrices = { "high1-ski-no1": [44000, 48000, 58000, 73000], "high1-myski": [40000, 44000, 53000, 68000] } as const;
    return Object.entries(shopPrices).map(([shopId, prices]) => ({ rentalShopId: shopId, resortId: "high1", providerType: "external_shop" as const, season: CURRENT_SEASON, itemType: "lift_ticket" as const, timeSlot, rideType: "all" as const, ageGroup: "adult" as const, label: `성수기 리프트 ${timeSlot} 성인`, validFrom: "2025-12-20", validTo: "2026-02-22", dayType: "peak" as const, representativePrice: prices[index], priceMin: prices[index], priceMax: official, sourceType: "official_site" as const, sourceName: rentalShops.find((item) => item.id === shopId)?.name, sourceUrl: shopId === "high1-ski-no1" ? "https://www.hi-one.kr/sub/sub04_04.php" : "https://high1myski.com/", bookingUrl: rentalShops.find((item) => item.id === shopId)?.url, confidence: "confirmed" as const, lastCheckedAt: "2026-07-15", verifiedByHuman: true, verificationNote: "업체 25/26 성수기 공개 할인표의 성인 리프트 단독 구매가.", memo: `하이원 정상가 ${official.toLocaleString()}원 대비 업체 공개 할인 판매가.`, id: `${shopId}-lift-peak-${timeSlot}` }));
  })
];

rentalPriceRules.push(...high1DetailedRentalRules);

// 26/27 시즌: 공식 페이지에 26/27 가격이 게시된 리조트만 등록한다. 게시된 요금표에 없는 시간권은 판매하지 않는 것으로 보고 규칙을 만들지 않는다(25/26 값을 이어 쓰지 않는다). 25/26 규칙과 같은 라벨·구분을 써서 전환 보드가 대체 관계를 인식한다.
const upcomingCheckedAt = "2026-11-19";

type UpcomingLiftSeed = {
  resortId: string;
  resortName: string;
  sourceName: string;
  sourceUrl: string;
  validFrom: string;
  validTo: string;
  lastCheckedAt?: string;
  verificationNote: string;
  slots: Array<{
    slot: TimeSlot;
    adult: number;
    /** 공지에 소인 가격이 없으면 생략한다. */
    child?: number;
    /** 주중/주말 구분이 있는 가격만 지정한다. 기본은 all. */
    dayType?: "weekday" | "weekend";
    /** 25/26 규칙과 구분이 달라지는 항목이 대체 관계를 잃지 않게 25/26 키를 직접 지정한다. */
    replacementKey?: string;
    memo: string;
  }>;
};

type UpcomingOfficialRentalSeed = {
  resortId: string;
  sourceName: string;
  sourceUrl: string;
  validFrom: string;
  validTo: string;
  verificationNote: string;
  lastCheckedAt?: string;
  /** 25/26 공식 렌탈 규칙(시간권 구분 없는 대표값)을 대체하는 키. 첫 슬롯 규칙에만 붙인다. */
  replaces?: Partial<Record<"ski" | "snowboard" | "clothing" | "package", string>>;
  /** 시간권별 공식 렌탈가. 시간권 구분이 없으면 6시간·종일 일정도 4시간 값으로 계산돼 버리므로 반드시 슬롯별로 나눈다. */
  slots: Array<{
    timeSlot: TimeSlot;
    label: string;
    equipment: number;
    equipmentMemo: string;
    clothing: number;
    clothingMemo: string;
  }>;
};

const upcomingDayTypeSuffix = { weekday: " 주중", weekend: " 주말" } as const;

function upcomingLiftRules(seed: UpcomingLiftSeed): PriceRule[] {
  return seed.slots.map(({ slot, adult, child, dayType, replacementKey, memo }) => ({
    id: `${seed.resortId}-lift-${slot}${dayType ? `-${dayType}` : ""}-26-27`,
    replacementKey,
    resortId: seed.resortId,
    season: UPCOMING_SEASON,
    itemType: "lift_ticket" as const,
    label: `${seed.resortName} ${slot} 리프트권${dayType ? upcomingDayTypeSuffix[dayType] : ""}`,
    validFrom: seed.validFrom,
    validTo: seed.validTo,
    dayType: dayType ?? ("all" as const),
    timeSlot: slot,
    adultPrice: adult,
    childPrice: child,
    priceMin: adult,
    priceMax: adult,
    sourceType: "official_site" as const,
    sourceName: seed.sourceName,
    sourceUrl: seed.sourceUrl,
    bookingUrl: seed.sourceUrl,
    confidence: "confirmed" as const,
    lastCheckedAt: seed.lastCheckedAt ?? upcomingCheckedAt,
    verifiedByHuman: true,
    verificationNote: seed.verificationNote,
    memo
  }));
}

function upcomingOfficialRentalRules(seed: UpcomingOfficialRentalSeed): RentalPriceRule[] {
  const shopId = `${seed.resortId}-official-rental`;
  const common = {
    rentalShopId: shopId,
    resortId: seed.resortId,
    providerType: "resort_official" as const,
    season: UPCOMING_SEASON,
    validFrom: seed.validFrom,
    validTo: seed.validTo,
    dayType: "all" as const,
    ageGroup: "adult" as const,
    sourceType: "official_site" as const,
    sourceName: seed.sourceName,
    sourceUrl: seed.sourceUrl,
    bookingUrl: seed.sourceUrl,
    confidence: "confirmed" as const,
    lastCheckedAt: seed.lastCheckedAt ?? upcomingCheckedAt,
    verifiedByHuman: true,
    verificationNote: seed.verificationNote
  };
  return seed.slots.flatMap((slot, index) => [
    ...(["ski", "snowboard"] as const).map(rideType => ({
      ...common,
      replacementKey: index === 0 ? seed.replaces?.[rideType] : undefined,
      id: `${shopId}-equipment-${rideType}-${slot.timeSlot}-26-27`,
      itemType: "equipment" as const,
      rideType,
      timeSlot: slot.timeSlot,
      label: `${rideType === "ski" ? "스키" : "보드"} 장비 렌탈 ${slot.label}`,
      representativePrice: slot.equipment,
      priceMin: slot.equipment,
      priceMax: slot.equipment,
      memo: slot.equipmentMemo
    })),
    {
      ...common,
      replacementKey: index === 0 ? seed.replaces?.clothing : undefined,
      id: `${shopId}-clothing-${slot.timeSlot}-26-27`,
      itemType: "clothing" as const,
      rideType: "all" as const,
      timeSlot: slot.timeSlot,
      label: `의류 한벌 렌탈 ${slot.label}`,
      representativePrice: slot.clothing,
      priceMin: slot.clothing,
      priceMax: slot.clothing,
      memo: slot.clothingMemo
    },
    {
      ...common,
      replacementKey: index === 0 ? seed.replaces?.package : undefined,
      id: `${shopId}-separate-sum-${slot.timeSlot}-26-27`,
      itemType: "equipment_clothing_package" as const,
      rideType: "all" as const,
      timeSlot: slot.timeSlot,
      label: `장비·의류 별도 대여 합산 ${slot.label}`,
      representativePrice: slot.equipment + slot.clothing,
      priceMin: slot.equipment + slot.clothing,
      priceMax: slot.equipment + slot.clothing,
      memo: `공식 묶음상품이 아니다. 장비 ${slot.equipment.toLocaleString()}원과 의류 한벌 ${slot.clothing.toLocaleString()}원을 각각 대여할 때의 합계 ${(slot.equipment + slot.clothing).toLocaleString()}원.`
    }
  ]);
}

const upcomingLiftSeeds: UpcomingLiftSeed[] = [
  {
    resortId: "vivaldi",
    resortName: "비발디파크 스키월드",
    sourceName: "비발디파크 스키월드 공식 요금&할인 안내",
    sourceUrl: "https://www.sonohotelsresorts.com/skiboard/discount",
    validFrom: "2026-11-27",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-17",
    verificationNote: "공식 요금&할인 페이지의 현재 리프트 요금을 반영했다(2026-12-17 재확인, 가격 변동 없음). 페이지 자체에는 26/27 시즌 표기가 없어 현행 26/27 시즌의 공식 가격으로 등록한다. 26/27 시즌은 2026-11-27 개장(발라드·재즈·테크노 3면) 후 기온 상승·강우로 2026-12-08~12-14 임시 휴장, 2026-12-15(화) 발라드 1개면으로 재개장했다. 2026-12-17 공식 오늘의 운영상황 기준 발라드 초급 1개면만 운영 중(주간 09:00~17:30, 야간·심야 미운영), 스노위랜드는 2026-12-18부터 운영 예정. 공지(2026.12.01) '슬로프 1면' 특별요금(리프트 일반 주중 5H 30,000·6H 32,000·7H 35,000원, 주말 35,000·37,000·40,000원; 회원 25,000·27,000·30,000원 주중, 30,000·32,000·35,000원 주말; 대·소인 균일, 추가 할인 불가)은 정상가와 별도 요금이라 슬롯 가격에는 반영하지 않는다 — 2026-12-17 HotHyun 결정(특별요금 종료 시점을 트래킹할 수 없어 반영하지 않음). 시즌 운영 종료일도 미공지라 2027-03-31을 앱 시즌 경계로 사용한다. 공식 주말가는 공휴일도 포함하지만 앱은 평일 공휴일을 주말로 자동 분류하지 않는다.",
    slots: [
      { slot: "5h", dayType: "weekday", adult: 75000, child: 68000, memo: "주중(월~금) 대인 75,000원·소인 68,000원. 소인은 2014~2023년 출생자 기준. 장비 대여는 약관상 리프트권보다 1시간 더 부여된다." },
      { slot: "5h", dayType: "weekend", adult: 91000, child: 82000, memo: "주말·공휴일 대인 91,000원·소인 82,000원. 소인은 2014~2023년 출생자 기준. 장비 대여는 약관상 리프트권보다 1시간 더 부여된다." },
      { slot: "6h", dayType: "weekday", adult: 79000, child: 71000, memo: "주중(월~금) 대인 79,000원·소인 71,000원. 소인은 2014~2023년 출생자 기준. 장비 대여는 약관상 리프트권보다 1시간 더 부여된다.", replacementKey: "vivaldi|lift_ticket|6h|all|비발디파크 스키월드 6h 리프트권" },
      { slot: "6h", dayType: "weekend", adult: 95000, child: 86000, memo: "주말·공휴일 대인 95,000원·소인 86,000원. 소인은 2014~2023년 출생자 기준. 장비 대여는 약관상 리프트권보다 1시간 더 부여된다.", replacementKey: "vivaldi|lift_ticket|6h|all|비발디파크 스키월드 6h 리프트권" },
      { slot: "7h", dayType: "weekday", adult: 83000, child: 75000, memo: "주중(월~금) 대인 83,000원·소인 75,000원. 소인은 2014~2023년 출생자 기준. 장비 대여는 약관상 리프트권보다 1시간 더 부여된다." },
      { slot: "7h", dayType: "weekend", adult: 99000, child: 89000, memo: "주말·공휴일 대인 99,000원·소인 89,000원. 소인은 2014~2023년 출생자 기준. 장비 대여는 약관상 리프트권보다 1시간 더 부여된다." }
    ]
  },
  {
    resortId: "high1",
    resortName: "하이원리조트",
    sourceName: "하이원 스키 이용요금(26/27 시즌)",
    sourceUrl: "https://www.high1.com/ski/contents.do?key=750",
    validFrom: "2026-11-24",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-11-20",
    verificationNote: "공식 스키 이용요금 페이지의 리프트권(시간권) 표 기준(2026-11-20 확인). 표에 없는 2시간·5시간·6시간·야간권은 판매하지 않는 것으로 본다. 주중·주말 구분과 소인 가격은 표시되지 않는다.",
    slots: [
      { slot: "3h", adult: 66000, memo: "공식 3시간권. 게이트 최초 통과 시점부터 적용, 정설시간(16~18시) 이용 불가." },
      { slot: "4h", adult: 73000, memo: "공식 4시간권." },
      { slot: "7h", adult: 88000, memo: "공식 7시간권." },
      { slot: "full_day", adult: 111000, memo: "공식 종일권." }
    ]
  },
  {
    resortId: "wellihilli",
    resortName: "웰리힐리파크",
    sourceName: "웰리힐리파크 스노우파크 운영시간·이용요금",
    sourceUrl: "https://www.wellihillipark.com/home/guide/pay/snowpark",
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-14",
    verificationNote: "공식 이용요금 페이지의 리프트·장비 표(2026-12-14 재확인). 26/27 시즌으로 확인됐다(2026-12-17 HotHyun 확인; 공지 939번이 26/27 WINTER SEASON을 안내). 12/13 개장, D1(델타) 1개면만 운영 중이며 주간 09:00~16:30이다. 대인·소인 같은 요금이며 표에 없는 2·3·6시간·종일권은 판매하지 않는 것으로 본다. 야간심야권(5.5시간) 66,000원과 1회권 20,000원은 시간권 슬롯에 맞지 않아 슬롯 가격에는 넣지 않고 할인 안내 extras로 안내한다. 공지 939번(2026.12.12) '3면 오픈 전까지' 이벤트 특가(4시간권 일반 20,000원·회원 15,000원, 7시간권 일반 30,000원·회원 25,000원, 장비렌탈 10,000원)는 정상가가 아니어서 슬롯 가격에는 반영하지 않았고, 3면 이상이 되는 시점을 트래킹할 수 없어 2026-12-17에 lift-discounts.ts extras 표시도 제외했다. 할인안내는 lift-discounts.ts 기준(2026-12-17 할인 페이지 스크린샷 기준)이다.",
    slots: [
      { slot: "4h", adult: 76000, child: 76000, memo: "공식 4시간권(대·소인 동일). 리프트권 보증금 1,000원 별도.", replacementKey: "wellihilli|lift_ticket|4h|all|웰리힐리파크 4h 리프트권" },
      { slot: "7h", adult: 91000, child: 91000, memo: "공식 7시간권(대·소인 동일)." },
      { slot: "night", adult: 56000, child: 56000, memo: "공식 야간권(3.5시간, 대·소인 동일).", replacementKey: "wellihilli|lift_ticket|night|all|웰리힐리파크 night 리프트권" }
    ]
  },
  {
    resortId: "oakvalley",
    resortName: "오크밸리",
    sourceName: "오크밸리 스키 요금안내(26/27시즌)",
    sourceUrl: "https://oakvalley.co.kr/ski/introduction/charge-info",
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-18",
    verificationNote: "공식 요금안내 페이지의 '26/27시즌' 리프트 정상요금 표(2026-12-14 재확인). 개장일이 '오픈일'로만 표기되어 가격 규칙은 시즌 초부터 둔다. 소인 가격은 표에 없다. 표에 없는 2·3·6시간권은 판매하지 않는 것으로 본다. 단일(오전·오후·야간) 66,000원, 복합(주간 8시간·오야) 80,000원이며 오야 복합권(13:00~22:00 주중/23:00 주말)은 시간권 슬롯에 맞지 않아 넣지 않았다. 2026-12-14 기준 미개장(슬로프 5면 전부 CLOSE), 오픈 목표일 2026-12-24(목, I·G·F 3면부터), 폐장일 2027.2.20. 야간 운영은 12/24부터(2026-12-18 HotHyun 확인; 요금 페이지 표기와 일치 — 당일 공지 기준 12/25 표기와의 충돌 해소됨).",
    slots: [
      { slot: "4h", adult: 66000, replacementKey: "oakvalley|lift_ticket|4h|all|오크밸리 4h 리프트권", memo: "공식 단일 오전권(09:00~13:00)·오후권(13:00~17:00) 4시간, 가격 동일." },
      { slot: "night", adult: 66000, replacementKey: "oakvalley|lift_ticket|night|all|오크밸리 night 리프트권", memo: "공식 단일 야간권(주중 18:30~22:00 3.5시간, 주말 18:30~23:00 4.5시간). 야간 운영은 2026-12-24~폐장일(2/15~2/18, 2/21 제외)." },
      { slot: "full_day", adult: 80000, replacementKey: "oakvalley|lift_ticket|full_day|all|오크밸리 full_day 리프트권", memo: "공식 복합 주간권(09:00~17:00, 8시간)." }
    ]
  },
  {
    resortId: "konjiam",
    resortName: "곤지암리조트",
    sourceName: "곤지암리조트 공식 요금 안내(리프트권 요금)",
    sourceUrl: "https://m.konjiamresort.co.kr/ski/skiInfo.dev",
    // 개장일은 미정이다(2026-12-09 공지: 가뭄·고온으로 개장 연기). 개장일이 확정되기 전 날짜도 가격이 비지 않도록 시즌 초부터 둔다.
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-14",
    verificationNote: "공식 요금 안내 페이지의 26/27 리프트권 정상가(주중·주말 2·4·6시간) 기준(2026-12-14 확인). 표에 없는 3시간·야간·종일권은 판매하지 않는 것으로 본다. 소인 가격은 표에 없다. 카드 할인가는 정상가의 75%(신한·하나카드, 2026-12-14 재확인)이며 총액에는 반영하지 않고 할인 안내로 따로 보여 준다. 2026-12-14 기준 미개장이다(12/9 공지: 가뭄·고온으로 개장 연기, 개장일 미정).",
    slots: [
      { slot: "2h", dayType: "weekday", adult: 69000, replacementKey: "konjiam|lift_ticket|2h|all|곤지암리조트 2h 리프트권", memo: "공식 요금표 주중 2시간 정상가. 카드 할인·얼리버드(NOL 한정)는 정상가에 반영하지 않고 할인 안내로 따로 보여 준다." },
      { slot: "2h", dayType: "weekend", adult: 83000, replacementKey: "konjiam|lift_ticket|2h|all|곤지암리조트 2h 리프트권", memo: "공식 요금표 주말 2시간 정상가." },
      { slot: "4h", dayType: "weekday", adult: 81000, memo: "공식 요금표 주중 4시간 정상가(25/26과 동일)." },
      { slot: "4h", dayType: "weekend", adult: 96000, memo: "공식 요금표 주말 4시간 정상가(25/26과 동일)." },
      { slot: "6h", dayType: "weekday", adult: 87000, memo: "공식 요금표 주중 6시간 정상가(25/26과 동일)." },
      { slot: "6h", dayType: "weekend", adult: 105000, memo: "공식 요금표 주말 6시간 정상가(25/26과 동일)." }
    ]
  },
  {
    resortId: "yongpyong",
    resortName: "모나 용평",
    sourceName: "모나용평 26/27시즌 리프트 요금",
    sourceUrl: "https://www.yongpyong.co.kr/kor/skiNboard/utilizationFee/rentCharge.do",
    validFrom: "2026-11-22",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-14",
    verificationNote: "공식 페이지의 '26/27시즌 리프트 요금' 표(대인·소인) 기준. 8시간권은 종일(full_day)로 매핑.",
    slots: [
      { slot: "4h", adult: 79000, child: 69000, memo: "공식 4시간권. 개장 특가(11/22 하루 10,000원)와 슬로프 1면 운영 시 특가(4시간 30,000원)는 정상가가 아니어서 반영하지 않았다." },
      { slot: "6h", adult: 89000, child: 79000, memo: "공식 6시간권. 슬로프 1면 운영 시 특가(6시간 35,000원)는 반영하지 않았다." },
      { slot: "full_day", adult: 99000, child: 89000, memo: "공식 8시간권. 슬로프 1면 운영 시 특가(8시간 40,000원)는 반영하지 않았다." }
    ]
  },
  {
    resortId: "alpensia",
    resortName: "알펜시아 리조트",
    sourceName: "알펜시아 스키700 26/27 시즌 리프트 요금",
    sourceUrl: "https://www.alpensia.com/ski/use-cost-lift.do",
    validFrom: "2026-12-01",
    validTo: "2027-03-07",
    lastCheckedAt: "2026-12-18",
    verificationNote: "공식 페이지의 '26/27 시즌' 리프트 요금 표(대인·소인) 기준(2026-12-14 라이브 재확인, 2026-12-18 HotHyun 제공 공식 요금 스크린샷으로 전 값 재확인, 변동 없음). 스키장은 11월 28일 개장 후 12월 8~11일 임시 휴장, 12월 12일 재개장해 운영 중이다. 운영 기간 해석(2026-12-18 HotHyun 확인): 주간은 오픈일~2027-03-07 전 기간 운영하고, 2026-12-19~2027-02-13에는 야간도 운영한다. 공식 표의 '주간 운영 오픈일~12-18, 2027-02-14~03-07'은 주간만 운영하는 기간 표기다. 슬로프 수는 알파 1면이다(2026-12-18 HotHyun 확인). 개장일은 '오픈일'로만 표기되어 시작일은 12월 1일로 두었다.",
    slots: [
      { slot: "4h", adult: 59000, child: 48000, memo: "오전권(09:00~13:00)·오후권(13:00~17:00) 4시간, 가격 동일. 정설시간 17:00~18:30." },
      { slot: "night", adult: 46000, child: 35000, memo: "야간권 18:30~21:30(3시간). 야간 운영은 2026-12-19~2027-02-13." },
      { slot: "full_day", adult: 76000, child: 57000, memo: "주간권 09:00~17:00(8시간). 주간은 오픈일~2027-03-07 전 기간 운영한다." },
      { slot: "7h", adult: 76000, child: 57000, memo: "후야권 13:00~21:30(7시간). 야간 운영 기간(2026-12-19~2027-02-13)에 해당한다." }
    ]
  },
  {
    resortId: "elysian",
    resortName: "엘리시안 강촌",
    sourceName: "엘리시안 강촌 스키 이용요금(26/27 동계)",
    sourceUrl: "https://www.elysian.co.kr/about-gangchon/ski",
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-14",
    verificationNote: "공식 스키 이용요금 페이지의 리프트 정상가 표(대인·소인, 주중·주말) 기준(2026-12-14 재확인). 페이지에 '26/27' 문자 표기는 없지만 운영 기간 2026-11-28~2027-03 폐장일로 26/27 시즌 표다. 표에 없는 2시간·야간·종일권은 판매하지 않는 것으로 본다. 2026-11-28 개장, 2026-12-14 기준 슬로프 1/10면(래빗만) 오픈, 1면 특가는 없다.",
    slots: [
      { slot: "3h", dayType: "weekday", adult: 70000, child: 57000, replacementKey: "elysian|lift_ticket|3h|all|엘리시안 강촌 3h 리프트권", memo: "공식 주중(월~금) 3시간 대인 70,000원·소인 57,000원. 정상가이며 할인 전 가격이다." },
      { slot: "3h", dayType: "weekend", adult: 86000, child: 69000, replacementKey: "elysian|lift_ticket|3h|all|엘리시안 강촌 3h 리프트권", memo: "공식 주말·공휴일 3시간 대인 86,000원·소인 69,000원." },
      { slot: "4h", dayType: "weekday", adult: 75000, child: 61000, replacementKey: "elysian|lift_ticket|4h|all|엘리시안 강촌 4h 리프트권", memo: "공식 주중 4시간 대인 75,000원·소인 61,000원." },
      { slot: "4h", dayType: "weekend", adult: 91000, child: 73000, replacementKey: "elysian|lift_ticket|4h|all|엘리시안 강촌 4h 리프트권", memo: "공식 주말·공휴일 4시간 대인 91,000원·소인 73,000원." },
      { slot: "6h", dayType: "weekday", adult: 85000, child: 69000, replacementKey: "elysian|lift_ticket|6h|all|엘리시안 강촌 6h 리프트권", memo: "공식 주중 6시간 대인 85,000원·소인 69,000원." },
      { slot: "6h", dayType: "weekend", adult: 101000, child: 81000, replacementKey: "elysian|lift_ticket|6h|all|엘리시안 강촌 6h 리프트권", memo: "공식 주말·공휴일 6시간 대인 101,000원·소인 81,000원." }
    ]
  },
  {
    resortId: "phoenix",
    resortName: "휘닉스 스노우파크",
    sourceName: "휘닉스 평창 스노우파크 이용요금",
    sourceUrl: "https://phoenixhnr.co.kr/static/pyeongchang/guide/price/snowpark",
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-18",
    verificationNote: "공식 스노우파크 이용요금 페이지의 일반 리프트 요금(2026-12-14 재확인). 표에 시즌 표기가 없어, 개장 후 게시 중인 현행 요금을 26/27 요금으로 본 판단이 포함된다. 주중·주말 구분과 소인 가격은 표시되지 않는다. 표에 없는 2·3시간·종일권은 판매하지 않는 것으로 본다(준스키 FAQ도 종일권 판매 중단을 확인). 야간 스마트 패스(18:00~23:40, 심야 운영 시) 89,000원은 야간권이 두 종류라 슬롯에는 넣지 않고 할인 안내 extras에 기록했다. 2026-12-18 HotHyun 확인: 스마트 패스 가격 89,000원 맞고, 심야 일정은 12/25·26, 1/1·2, 1/8·9, 1/15·16, 1/22·23, 1/29·30, 2/5·6, 2/12·13, 2/19·20 금·토요일(12/31 목요일 제외, 공식 운영 안내 공지와 일치)이다. 날짜별 선택은 현재 모델에 없어 슬롯으로 만들지 않았다(TimeSlot에 late_night이 없고, validFrom/validTo는 연속 구간이라 특정 날짜만 지정할 수 없다). 12/1 개장, 12/14 기준 슬로프 4/18면 개방. 오픈 특가(2026-11-23~12-31, 주간 라이트 69,000원·야간 라이트 59,000원·야간 스마트 69,000원)는 이벤트 특가라 정상가에 반영하지 않았다. 카드 할인(하나·BC·농협·우리·삼성 30%), 회원 35%, 투숙·강원 도민 20%는 lift-discounts.ts 기준이다.",
    slots: [
      { slot: "4h", adult: 89000, memo: "공식 라이트 패스 4시간 정상가." },
      { slot: "6h", adult: 99000, memo: "공식 스마트 패스 6시간 정상가." },
      { slot: "night", adult: 79000, memo: "공식 야간 라이트 패스(18:00~22:00) 정상가." }
    ]
  },
  {
    resortId: "muju",
    resortName: "무주 덕유산 리조트",
    sourceName: "무주 덕유산리조트 스키 요금 안내",
    sourceUrl: "https://www.mdysresort.com/ski/charge.asp",
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-18",
    verificationNote: "공식 요금 안내 페이지의 리프트권(곤돌라 미포함) 대인·소인, 주중·주말 표(2026-12-18 HotHyun 스크린샷 + 공식 페이지 라이브 재확인). 표에 시즌 표기가 없고 11/19에는 26/27 준비 안내였던 페이지라, 현재 게시 요금을 26/27 요금으로 본 판단이 포함된다. 다만 공지 '26/27 동계시즌 개장안내'(2026-11-25)로 시즌은 확인된다. 소인은 2014-01-01 이후 출생자 기준. 곤돌라 포함권은 3시간 주중 73,000원·주말 87,000원, 4시간 주중 85,000원·주말 99,000원, 6시간 주중 98,000원·주말 112,000원(소인 각 58,000/69,000, 68,000/79,000, 78,000/89,000원). 1회권은 리프트 ONLY 대인 23,000원·소인 19,000원, 곤돌라 포함 28,000원·23,000원. 표에 없는 2시간·야간·종일권은 판매하지 않는 것으로 본다. 12/6부터 임시 휴장했다가 공식 인스타그램 안내(2026-12-21 확인)로 12/22(화) 12:00 재개장이 확정됐다(스피츠 하단, 18:00 커넥션 추가, 22:00 종료). 개장 특가(리프트 35,000원·렌탈 15,000원, 슬로프 2면 운영시까지)는 종료 시점을 트래킹할 수 없어 슬롯 가격에 반영하지 않는다.",
    slots: [
      { slot: "3h", dayType: "weekday", adult: 63000, child: 50000, replacementKey: "muju|lift_ticket|3h|all|무주 덕유산 리조트 3h 리프트권", memo: "공식 주중 3시간 리프트권(곤돌라 미포함) 대인 63,000원·소인 50,000원." },
      { slot: "3h", dayType: "weekend", adult: 77000, child: 61000, replacementKey: "muju|lift_ticket|3h|all|무주 덕유산 리조트 3h 리프트권", memo: "공식 주말 3시간 리프트권(곤돌라 미포함) 대인 77,000원·소인 61,000원." },
      { slot: "4h", dayType: "weekday", adult: 73000, child: 58000, replacementKey: "muju|lift_ticket|4h|all|무주 덕유산 리조트 4h 리프트권", memo: "공식 주중 4시간 리프트권(곤돌라 미포함) 대인 73,000원·소인 58,000원. 곤돌라 포함은 85,000원." },
      { slot: "4h", dayType: "weekend", adult: 87000, child: 69000, replacementKey: "muju|lift_ticket|4h|all|무주 덕유산 리조트 4h 리프트권", memo: "공식 주말 4시간 리프트권(곤돌라 미포함) 대인 87,000원·소인 69,000원. 곤돌라 포함은 99,000원." },
      { slot: "6h", dayType: "weekday", adult: 83000, child: 66000, replacementKey: "muju|lift_ticket|6h|all|무주 덕유산 리조트 6h 리프트권", memo: "공식 주중 6시간 리프트권(곤돌라 미포함) 대인 83,000원·소인 66,000원." },
      { slot: "6h", dayType: "weekend", adult: 97000, child: 77000, replacementKey: "muju|lift_ticket|6h|all|무주 덕유산 리조트 6h 리프트권", memo: "공식 주말 6시간 리프트권(곤돌라 미포함) 대인 97,000원·소인 77,000원." }
    ]
  },
  {
    resortId: "o2",
    resortName: "오투리조트",
    sourceName: "오투리조트 스키 리프트 요금",
    sourceUrl: "https://www.o2resort.com/new_m/totalPrice_skiLift.jsp",
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-18",
    verificationNote: "공식 리프트 요금표의 반일권·주간권 대인·소인, 주중·주말 가격(2026-12-14 재확인, 2026-12-18 공식 페이지 라이브 재확인 + HotHyun 제공 스크린샷 2장으로 전 값 재확인, 변동 없음). 표에 시즌 표기가 없어 사용자 기준에 따라 현재 게시 요금을 26/27 요금으로 분류했다. 소인은 2014년 이후 출생자 기준. 반일권은 09:00~13:00·12:30~16:30·18:00~21:30 세 시간대가 같은 가격이라 4시간·야간 슬롯에 함께 등록했다. 주간권은 오전+오후 09:00~16:30·오후+야간 12:30~21:30, 정설시간 16:30~18:00. 표에 없는 2·3·6시간권은 판매하지 않는 것으로 본다. 5시간권은 요금표에 없어 신규 없음(별도 렌탈 페이지의 5시간 구간은 메모에만 둔다). 2026-12-12(토) 개장, 2026-12-14 기준 주간 12면 중 2면(드림1·글로리2)만 오픈. 12/18 기준 면 수는 공식 요금표에 없어 직접 확인하지 못했고 12/14 2면을 유지한다. 야간은 2026-12-18(금)부터 금·토·공휴일 전일에만 운영. 할인가 금액이 표에 있어 리프트 40%·장비 30%·눈썰매·곤도라 20%로 역산했다 (할인율 % 표기는 없음).",
    slots: [
      { slot: "4h", dayType: "weekday", adult: 55000, child: 37000, replacementKey: "o2|lift_ticket|4h|all|오투리조트 4h 리프트권", memo: "공식 주중 반일권(09:00~13:00 또는 12:30~16:30) 대인 55,000원·소인 37,000원." },
      { slot: "4h", dayType: "weekend", adult: 65000, child: 47000, replacementKey: "o2|lift_ticket|4h|all|오투리조트 4h 리프트권", memo: "공식 주말 반일권(09:00~13:00 또는 12:30~16:30) 대인 65,000원·소인 47,000원." },
      { slot: "night", dayType: "weekday", adult: 55000, child: 37000, replacementKey: "o2|lift_ticket|night|all|오투리조트 night 리프트권", memo: "공식 주중 반일권 야간 시간대(18:00~21:30) 대인 55,000원·소인 37,000원." },
      { slot: "night", dayType: "weekend", adult: 65000, child: 47000, replacementKey: "o2|lift_ticket|night|all|오투리조트 night 리프트권", memo: "공식 주말 반일권 야간 시간대(18:00~21:30) 대인 65,000원·소인 47,000원." },
      { slot: "full_day", dayType: "weekday", adult: 72000, child: 50000, replacementKey: "o2|lift_ticket|full_day|all|오투리조트 full_day 리프트권", memo: "공식 주중 주간권 대인 72,000원·소인 50,000원." },
      { slot: "full_day", dayType: "weekend", adult: 82000, child: 60000, replacementKey: "o2|lift_ticket|full_day|all|오투리조트 full_day 리프트권", memo: "공식 주말 주간권 대인 82,000원·소인 60,000원." }
    ]
  },
  {
    resortId: "jisan",
    resortName: "지산 포레스트 리조트",
    sourceName: "지산리조트 공식 요금표",
    sourceUrl: "https://www.jisanresort.co.kr/m/ski/use/rental.asp",
    // 개장일 2026-12-24(목) 공식 개장 안내 확정 (2026-12-21 확인). 가격 유효기간은 시즌 기준이고
    // 개장 전 날짜 제한은 season-openings가 담당한다.
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-21",
    verificationNote: "공식 요금표 사진(2026-12-21 HotHyun 제공)으로 전 값 재확인 — 기존 롯데온 얼리버드·렌탈샵 대조값과 4개 시간권 모두 일치해 가격 변동은 없고 출처만 공식 요금표로 교체했다(25/26 대비 각 +2,000원). 대·소인 통합, 주중(월–금)/주말(토·일) 구분, 주중 공휴일은 주중 요금 적용(앱은 평일 공휴일을 자동 분류하지 않는다). 리프트 보증금은 폐지됐다. 정설시간 17:00–18:30, 정설과 겹치면 그만큼 연장되고 시간권은 게이트 최초 통과부터 적용된다. 야간·심야 별도 시간권은 표에 없어 26/27 규칙에 포함하지 않았다(주중 야간·심야 온라인 할인은 할인 가이드에 둔다). 시즌 오픈 이벤트(12/24~추후 공지까지 리프트·장비렌탈 50%, 중복 불가)는 종료 시점을 트래킹할 수 없어 가격에 반영하지 않고 노트로만 남긴다. 얼리버드 판매가는 정가 대비 40% 할인으로 총액에 반영하지 않고 lift-promotions로 따로 보여 준다.",
    slots: [
      { slot: "2h", dayType: "weekday", adult: 67000, replacementKey: "jisan|lift_ticket|2h|all|지산 포레스트 리조트 2h 리프트권", memo: "26/27 주중 2시간 정상가(25/26 65,000원에서 +2,000원)." },
      { slot: "2h", dayType: "weekend", adult: 84000, replacementKey: "jisan|lift_ticket|2h|all|지산 포레스트 리조트 2h 리프트권", memo: "26/27 주말 2시간 정상가(25/26 82,000원에서 +2,000원)." },
      { slot: "3h", dayType: "weekday", adult: 71000, replacementKey: "jisan|lift_ticket|3h|all|지산 포레스트 리조트 3h 리프트권", memo: "26/27 주중 3시간 정상가(25/26 69,000원에서 +2,000원)." },
      { slot: "3h", dayType: "weekend", adult: 89000, replacementKey: "jisan|lift_ticket|3h|all|지산 포레스트 리조트 3h 리프트권", memo: "26/27 주말 3시간 정상가(25/26 87,000원에서 +2,000원)." },
      { slot: "4h", dayType: "weekday", adult: 77000, replacementKey: "jisan|lift_ticket|4h|all|지산 포레스트 리조트 4h 리프트권", memo: "26/27 주중 4시간 정상가(25/26 75,000원에서 +2,000원)." },
      { slot: "4h", dayType: "weekend", adult: 94000, replacementKey: "jisan|lift_ticket|4h|all|지산 포레스트 리조트 4h 리프트권", memo: "26/27 주말 4시간 정상가(25/26 92,000원에서 +2,000원)." },
      { slot: "6h", dayType: "weekday", adult: 81000, replacementKey: "jisan|lift_ticket|6h|all|지산 포레스트 리조트 6h 리프트권", memo: "26/27 주중 6시간 정상가(25/26 79,000원에서 +2,000원)." },
      { slot: "6h", dayType: "weekend", adult: 99000, replacementKey: "jisan|lift_ticket|6h|all|지산 포레스트 리조트 6h 리프트권", memo: "26/27 주말 6시간 정상가(25/26 97,000원에서 +2,000원)." }
    ]
  },
  {
    resortId: "edenvalley",
    resortName: "에덴밸리 리조트",
    sourceName: "에덴밸리 26/27시즌 권종 및 요금",
    sourceUrl: "https://golf.edenvalley.co.kr/Club/view.asp?location=06",
    // 26/27시즌은 시간권이 아니라 1타임·2타임 체계다. 1타임은 4시간 창(오전·오후1·오후2·야간), 2타임은 주간 6.5시간·오후저녁 8시간이다.
    // 개장일은 미정이다(2026-12-18 기준 미개장, 공식 페이지 '오픈일 미정 추후 공지'). 폐장일도 미공지라 앱 시즌 경계를 쓴다.
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-18",
    verificationNote: "공식 요금 페이지의 '26/27시즌 권종 및 요금' 표 기준(2026-12-18 HotHyun 제공 사진으로 재확인, 기존 값과 일치). 26/27시즌은 1타임·2타임 체계라 1타임은 4시간 슬롯에, 2타임은 종일 슬롯에 대응시켰다. 소인은 초등학생 이하. 주중/주말 정상가 동일. 패키지A(리프트+장비) 1타임 대인 73,000원·소인 59,000원, 2타임 103,000원·83,000원, 패키지B(리프트+장비+의류) 1타임 85,000원·68,000원, 2타임 119,000원·95,000원은 슬롯 번들로 만들지 않고 할인 가이드 extras에 둔다. 리프트 1회권(입장 후 2시간 이내 1회) 25,000원·슬로프 입장권(2시간) 18,000원·보증금 1,000원 별도도 메모에만 둔다. 운영시간 10:00~22:00, 정설 16:30~18:00. 2026-12-18 기준 미개장(오픈일 미정, 추후 공지).",
    slots: [
      { slot: "4h", adult: 55000, child: 44000, memo: "26/27 1타임(오전 10:00~14:00 / 오후1 11:00~15:00 / 오후2 12:30~16:30 / 야간 18:00~22:00, 전부 4시간). 대인 55,000원·소인 44,000원." },
      { slot: "full_day", adult: 77000, child: 62000, memo: "26/27 2타임(주간 10:00~16:30 6.5시간 / 오후저녁 12:30~20:30, 정설 16:30~18:00 제외). 대인 77,000원·소인 62,000원." }
    ]
  }
];

priceRules.push(...upcomingLiftSeeds.flatMap(upcomingLiftRules));

const vivaldiUpcomingRentalCommon = {
  rentalShopId: "vivaldi-official-rental",
  resortId: "vivaldi",
  providerType: "resort_official" as const,
  season: UPCOMING_SEASON,
  validFrom: "2026-11-27",
  validTo: "2027-03-31",
  sourceType: "official_site" as const,
  sourceName: "비발디파크 스키월드 공식 요금&할인 안내",
  sourceUrl: "https://www.sonohotelsresorts.com/skiboard/discount",
  bookingUrl: "https://www.sonohotelsresorts.com/skiboard/discount",
  confidence: "confirmed" as const,
  lastCheckedAt: "2026-12-17",
  verifiedByHuman: true,
  verificationNote: "공식 현재 요금표 기준(2026-12-17 재확인, 가격 변동 없음). 페이지에는 26/27 표기가 없고, 공식 이용약관은 장비 대여 시간이 리프트권보다 1시간 길다고 명시한다. 의류 렌탈 가격은 표에 없다. 공지(2026.12.01) '슬로프 1면' 특별요금의 장비렌탈(일반 6H 17,000·7H 18,000·8H 20,000원; 회원 12,000·13,000·15,000원)은 정상가와 별도로 적용 중이라 반영하지 않는다 — 2026-12-17 HotHyun 결정(특별요금 종료 시점을 트래킹할 수 없어 반영하지 않음). 26/27 시즌은 2026-11-27 개장, 2026-12-08~12-14 임시 휴장 후 2026-12-15 재개장. 공식 주말가는 공휴일도 포함하지만 앱은 평일 공휴일을 주말로 자동 분류하지 않는다."
};

const vivaldiRentalSlots = [
  { liftSlot: "5h" as const, rentalHours: 6 },
  { liftSlot: "6h" as const, rentalHours: 7 },
  { liftSlot: "7h" as const, rentalHours: 8 }
];
const vivaldiUpcomingRentalRules: RentalPriceRule[] = [
  ...vivaldiRentalSlots.flatMap(slot => (["weekday", "weekend"] as const).flatMap(dayType => (["ski", "snowboard"] as const).map(rideType => {
    const dayLabel = dayType === "weekday" ? "주중" : "주말";
    const price = officialRentalPrice("vivaldi", `eq-${slot.rentalHours}h-adult`, dayLabel);
    const childPrice = officialRentalPrice("vivaldi", `eq-${slot.rentalHours}h-child`, dayLabel);
    return {
      ...vivaldiUpcomingRentalCommon,
      id: `vivaldi-official-rental-equipment-${rideType}-${slot.liftSlot}-${dayType}-26-27`,
      itemType: "equipment" as const,
      rideType,
      ageGroup: "adult" as const,
      timeSlot: slot.liftSlot,
      dayType,
      label: `${rideType === "ski" ? "스키" : "보드"} 장비 렌탈 ${slot.rentalHours}시간`,
      representativePrice: price,
      priceMin: price,
      priceMax: price,
      memo: `리프트 ${slot.liftSlot} 이용에 대응하는 ${slot.rentalHours}시간 대여. 대인 ${price.toLocaleString()}원, 소인 ${childPrice.toLocaleString()}원. 헬멧은 별도.`
    };
  }))),
  ...vivaldiRentalSlots.map(slot => {
    const price = officialRentalPrice("vivaldi", `helmet-${slot.rentalHours}h`, "요금");
    return {
      ...vivaldiUpcomingRentalCommon,
      id: `vivaldi-official-rental-helmet-${slot.liftSlot}-26-27`,
      itemType: "helmet" as const,
      rideType: "all" as const,
      ageGroup: "all" as const,
      timeSlot: slot.liftSlot,
      dayType: "all" as const,
      label: `안전헬멧 렌탈 ${slot.rentalHours}시간`,
      representativePrice: price,
      priceMin: price,
      priceMax: price,
      memo: `리프트 ${slot.liftSlot} 이용에 대응하는 ${slot.rentalHours}시간 헬멧 대여. 대·소인 균일가.`
    };
  })
];

const konjiamUpcomingRentalCommon = {
  rentalShopId: "konjiam-official-rental",
  resortId: "konjiam",
  providerType: "resort_official" as const,
  season: UPCOMING_SEASON,
  validFrom: "2026-11-01",
  validTo: "2027-03-31",
  sourceType: "official_site" as const,
  sourceName: "곤지암리조트 공식 요금 안내",
  sourceUrl: "https://m.konjiamresort.co.kr/ski/skiInfo.dev",
  bookingUrl: "https://m.konjiamresort.co.kr/ski/skiInfo.dev",
  confidence: "confirmed" as const,
  lastCheckedAt: "2026-12-14",
  verifiedByHuman: true,
  verificationNote: "공식 최신 요금 안내 페이지 기준(2026-12-14 재확인). 리프트 표에는 26/27 카드 할인 안내가 있지만 렌탈 표 자체에는 시즌명이 없어 26/27 현재 요금으로 반영했다. 부분 장비 렌탈은 풀세트 가격과 구분했다. 의류는 풀세트 4시간 이하 28,000원·4시간 초과 36,000원, 부분 22,000원·27,000원이다."
};
const konjiamUpcomingRentalRates = [
  { dayType: "weekday" as const, price: officialRentalPrice("konjiam", "equip-full", "주중") },
  { dayType: "weekend" as const, price: officialRentalPrice("konjiam", "equip-full", "주말") }
];
const konjiamUpcomingRentalRules: RentalPriceRule[] = [
  ...konjiamUpcomingRentalRates.flatMap(rate => (["ski", "snowboard"] as const).map(rideType => ({
    ...konjiamUpcomingRentalCommon,
    id: `konjiam-official-rental-equipment-${rideType}-${rate.dayType}-26-27`,
    itemType: "equipment" as const,
    rideType,
    ageGroup: "adult" as const,
    timeSlot: "all" as const,
    dayType: rate.dayType,
    label: `${rideType === "ski" ? "스키" : "보드"} 장비 풀세트 렌탈 (6시간)`,
    representativePrice: rate.price,
    priceMin: rate.price,
    priceMax: rate.price,
    memo: `6시간 풀세트 대여 대인 요금. 주중 ${officialRentalPrice("konjiam", "equip-full", "주중").toLocaleString()}원·주말 ${officialRentalPrice("konjiam", "equip-full", "주말").toLocaleString()}원. 부분 렌탈은 플레이트/데크 주중 ${officialRentalPrice("konjiam", "equip-plate", "주중").toLocaleString()}원·주말 ${officialRentalPrice("konjiam", "equip-plate", "주말").toLocaleString()}원, 부츠 주중 ${officialRentalPrice("konjiam", "equip-boots", "주중").toLocaleString()}원·주말 ${officialRentalPrice("konjiam", "equip-boots", "주말").toLocaleString()}원으로 별도 판매.`
  }))),
  ...([
    { timeSlot: "2h", price: officialRentalPrice("konjiam", "cloth-full", "4시간 이하"), hoursLabel: "4시간 이하" },
    { timeSlot: "4h", price: officialRentalPrice("konjiam", "cloth-full", "4시간 이하"), hoursLabel: "4시간 이하" },
    { timeSlot: "6h", price: officialRentalPrice("konjiam", "cloth-full", "4시간 초과"), hoursLabel: "4시간 초과" }
  ] as const).map(({ timeSlot, price, hoursLabel }) => ({
    ...konjiamUpcomingRentalCommon,
    id: `konjiam-official-rental-clothing-${timeSlot}-26-27`,
    itemType: "clothing" as const,
    rideType: "all" as const,
    ageGroup: "adult" as const,
    timeSlot,
    dayType: "all" as const,
    label: `의류 풀세트 렌탈 (${hoursLabel})`,
    representativePrice: price,
    priceMin: price,
    priceMax: price,
    memo: `공식 의류 풀세트 대인 요금 ${price.toLocaleString()}원. 현장 접수만 가능.`
  })),
  ...konjiamUpcomingRentalRates.flatMap(rate => ([
    { timeSlot: "2h", clothingPrice: officialRentalPrice("konjiam", "cloth-full", "4시간 이하") },
    { timeSlot: "4h", clothingPrice: officialRentalPrice("konjiam", "cloth-full", "4시간 이하") },
    { timeSlot: "6h", clothingPrice: officialRentalPrice("konjiam", "cloth-full", "4시간 초과") }
  ] as const).map(({ timeSlot, clothingPrice }) => {
    const price = rate.price + clothingPrice;
    return {
      ...konjiamUpcomingRentalCommon,
      id: `konjiam-official-rental-separate-sum-${timeSlot}-${rate.dayType}-26-27`,
      itemType: "equipment_clothing_package" as const,
      rideType: "all" as const,
      ageGroup: "adult" as const,
      timeSlot,
      dayType: rate.dayType,
      label: `장비·의류 별도 대여 합산 (${timeSlot})`,
      representativePrice: price,
      priceMin: price,
      priceMax: price,
      memo: `공식 묶음상품이 아니다. 6시간 장비 풀세트 ${rate.price.toLocaleString()}원과 ${timeSlot === "6h" ? "4시간 초과" : "4시간 이하"} 의류 ${clothingPrice.toLocaleString()}원을 각각 대여할 때의 합계 ${price.toLocaleString()}원.`
    };
  })),
  ...([
    { timeSlot: "2h", price: officialRentalPrice("konjiam", "helmet", "4시간 이하"), hoursLabel: "4시간 이하" },
    { timeSlot: "4h", price: officialRentalPrice("konjiam", "helmet", "4시간 이하"), hoursLabel: "4시간 이하" },
    { timeSlot: "6h", price: officialRentalPrice("konjiam", "helmet", "4시간 초과"), hoursLabel: "4시간 초과" }
  ] as const).map(({ timeSlot, price, hoursLabel }) => ({
    ...konjiamUpcomingRentalCommon,
    id: `konjiam-official-rental-helmet-${timeSlot}-26-27`,
    itemType: "helmet" as const,
    rideType: "all" as const,
    ageGroup: "all" as const,
    timeSlot,
    dayType: "all" as const,
    label: `헬멧 렌탈 (${hoursLabel})`,
    representativePrice: price,
    priceMin: price,
    priceMax: price,
    memo: `공식 보호장구 요금표 기준. 보호대 렌탈은 ${officialRentalPrice("konjiam", "pad", "1회").toLocaleString()}원.`
  })),
  {
    ...konjiamUpcomingRentalCommon,
    id: "konjiam-official-rental-protective-gear-26-27",
    itemType: "protective_gear" as const,
    rideType: "all" as const,
    ageGroup: "all" as const,
    timeSlot: "all" as const,
    dayType: "all" as const,
    label: "보호대 렌탈",
    representativePrice: officialRentalPrice("konjiam", "pad", "1회"),
    priceMin: officialRentalPrice("konjiam", "pad", "1회"),
    priceMax: officialRentalPrice("konjiam", "pad", "1회"),
    memo: "공식 보호장구 요금표 기준."
  }
];

const phoenixUpcomingRentalCommon = {
  rentalShopId: "phoenix-official-rental",
  resortId: "phoenix",
  providerType: "resort_official" as const,
  season: UPCOMING_SEASON,
  validFrom: "2026-11-01",
  validTo: "2027-03-31",
  sourceType: "official_site" as const,
  sourceName: "휘닉스 스노우파크 이용 요금/할인 안내",
  sourceUrl: "https://phoenixhnr.co.kr/static/pyeongchang/guide/price/snowpark",
  bookingUrl: "https://phoenixhnr.co.kr/static/pyeongchang/guide/price/snowpark",
  confidence: "confirmed" as const,
  lastCheckedAt: "2026-12-18",
  verifiedByHuman: true,
  verificationNote: "공식 이용 요금/할인 안내 페이지 기준(2026-12-14 재확인). 요금표에 시즌 표기가 없어 현재 게시된 공식 요금을 26/27 요금으로 반영했다. 장비 렌탈은 라이트 패스 4시간 38,000원·스마트 패스 6시간 45,000원이다. 의류 렌탈은 공식 사이트에 없다. 2026-12-18 HotHyun 제공 공식 장비 렌탈 표 스크린샷으로 재확인 — 라이트 4시간 38,000원·스마트 6시간 45,000원·시간 추가 1시간 10,000원·1일권 50,000원·2일권 60,000원·3일권 70,000원, 부분품 플레이트·부츠 20,000원·스키 폴 10,000원·고급 헬멧 15,000원·일반 헬멧 10,000원·소인 헬멧 3,000원·숏 스키 50,000원 모두 코드와 일치해 값 변경 없음."
};
const phoenixUpcomingRentalRules: RentalPriceRule[] = [
  ...([
    { timeSlot: "4h", price: officialRentalPrice("phoenix", "equip-4h", "요금"), hoursLabel: "라이트 패스 4시간" },
    { timeSlot: "6h", price: officialRentalPrice("phoenix", "equip-6h", "요금"), hoursLabel: "스마트 패스 6시간" }
  ] as const).flatMap(({ timeSlot, price, hoursLabel }) => (["ski", "snowboard"] as const).map(rideType => ({
    ...phoenixUpcomingRentalCommon,
    id: `phoenix-official-rental-equipment-${rideType}-${timeSlot}-26-27`,
    itemType: "equipment" as const,
    rideType,
    ageGroup: "adult" as const,
    timeSlot,
    dayType: "all" as const,
    label: `${rideType === "ski" ? "스키" : "보드"} 장비 풀세트 렌탈 (${hoursLabel})`,
    representativePrice: price,
    priceMin: price,
    priceMax: price,
    memo: `공식 장비 풀세트 대인 요금 ${price.toLocaleString()}원. 시간 추가 1시간 10,000원, 1일권(당일 종료) 50,000원, 2일권 60,000원, 3일권 70,000원. 부분 렌탈은 플레이트 20,000원·부츠 20,000원·스키 풀 10,000원·숏 스키 50,000원으로 별도 판매.`
  }))),
  {
    ...phoenixUpcomingRentalCommon,
    id: "phoenix-official-rental-helmet-26-27",
    itemType: "helmet" as const,
    rideType: "all" as const,
    ageGroup: "all" as const,
    timeSlot: "all" as const,
    dayType: "all" as const,
    label: "헬멧 렌탈",
    representativePrice: officialRentalPrice("phoenix", "helmet", "일반"),
    priceMin: officialRentalPrice("phoenix", "helmet", "일반"),
    priceMax: officialRentalPrice("phoenix", "helmet", "일반"),
    memo: `공식 보호장구 요금표 기준. 일반 헬멧 ${officialRentalPrice("phoenix", "helmet", "일반").toLocaleString()}원, 고급 헬멧 ${officialRentalPrice("phoenix", "helmet", "고급").toLocaleString()}원, 소인 헬멧 ${officialRentalPrice("phoenix", "helmet", "소인").toLocaleString()}원.`
  }
];

const elysianUpcomingRentalCommon = {
  rentalShopId: "elysian-official-rental",
  resortId: "elysian",
  providerType: "resort_official" as const,
  season: UPCOMING_SEASON,
  validFrom: "2026-11-01",
  validTo: "2027-03-31",
  sourceType: "official_site" as const,
  sourceName: "엘리시안 강촌 스키 이용요금",
  sourceUrl: "https://www.elysian.co.kr/about-gangchon/ski",
  bookingUrl: "https://www.elysian.co.kr/about-gangchon/ski",
  confidence: "confirmed" as const,
  lastCheckedAt: "2026-12-18",
  verifiedByHuman: true,
  verificationNote: "공식 스키 이용요금 페이지의 렌탈(장비 및 의류)·렌탈(헬멧) 표 기준(2026-12-14 재확인, 2026-12-18 HotHyun 제공 스크린샷으로 전 값 재확인, 변동 없음). 페이지에 '26/27' 문자 표기는 없지만 운영 기간 2026-11-28~2027-03 폐장일로 26/27 시즌 표다. 장비·의류 요금은 4시간 이하와 4시간 초과 두 구간으로 나뉜다. 부분 렌탈과 헬멧 대여는 할인에서 제외된다. 고글은 대여되지 않는다."
};
// 공식 렌탈은 4시간 이하·4시간 초과 두 구간이다. 3시간권·4시간권에는 4시간 이하 요금, 6시간권에는 4시간 초과 요금을 묶는다.
const elysianUpcomingRentalRules: RentalPriceRule[] = [
  ...([
    { timeSlot: "3h", price: officialRentalPrice("elysian", "eq-set-4h", "대인"), premiumPrice: officialRentalPrice("elysian", "eq-premium-4h", "대인"), hoursLabel: "4시간 이하" },
    { timeSlot: "4h", price: officialRentalPrice("elysian", "eq-set-4h", "대인"), premiumPrice: officialRentalPrice("elysian", "eq-premium-4h", "대인"), hoursLabel: "4시간 이하" },
    { timeSlot: "6h", price: officialRentalPrice("elysian", "eq-set-6h", "대인"), premiumPrice: officialRentalPrice("elysian", "eq-premium-6h", "대인"), hoursLabel: "4시간 초과" }
  ] as const).flatMap(({ timeSlot, price, premiumPrice, hoursLabel }) => (["ski", "snowboard"] as const).map(rideType => ({
    ...elysianUpcomingRentalCommon,
    id: `elysian-official-rental-equipment-${rideType}-${timeSlot}-26-27`,
    itemType: "equipment" as const,
    rideType,
    ageGroup: "adult" as const,
    timeSlot,
    dayType: "all" as const,
    label: `${rideType === "ski" ? "스키" : "보드"} 장비 풀세트 렌탈 (${hoursLabel})`,
    representativePrice: price,
    priceMin: price,
    priceMax: price,
    memo: `공식 장비 풀세트(플레이트·부츠·폴 포함) 일반 대인 요금 ${price.toLocaleString()}원. 소인 ${officialRentalPrice("elysian", `eq-set-${timeSlot === "6h" ? "6h" : "4h"}`, "소인").toLocaleString()}원. 프리미엄은 대인 ${premiumPrice.toLocaleString()}원·소인 ${officialRentalPrice("elysian", `eq-premium-${timeSlot === "6h" ? "6h" : "4h"}`, "소인").toLocaleString()}원. 부분 렌탈은 플레이트&데크 ${officialRentalPrice("elysian", `part-plate-${timeSlot === "6h" ? "6h" : "4h"}`, "대인·소인").toLocaleString()}원·부츠 ${officialRentalPrice("elysian", `part-boots-${timeSlot === "6h" ? "6h" : "4h"}`, "대인·소인").toLocaleString()}원으로 별도 판매(프리미엄 부분 렌탈 없음).`
  }))),
  ...([
    { timeSlot: "3h", price: officialRentalPrice("elysian", "cloth-set-4h", "대인·소인"), premiumPrice: officialRentalPrice("elysian", "cloth-premium-4h", "대인·소인"), hoursLabel: "4시간 이하" },
    { timeSlot: "4h", price: officialRentalPrice("elysian", "cloth-set-4h", "대인·소인"), premiumPrice: officialRentalPrice("elysian", "cloth-premium-4h", "대인·소인"), hoursLabel: "4시간 이하" },
    { timeSlot: "6h", price: officialRentalPrice("elysian", "cloth-set-6h", "대인·소인"), premiumPrice: officialRentalPrice("elysian", "cloth-premium-6h", "대인·소인"), hoursLabel: "4시간 초과" }
  ] as const).map(({ timeSlot, price, premiumPrice, hoursLabel }) => ({
    ...elysianUpcomingRentalCommon,
    id: `elysian-official-rental-clothing-${timeSlot}-26-27`,
    itemType: "clothing" as const,
    rideType: "all" as const,
    ageGroup: "adult" as const,
    timeSlot,
    dayType: "all" as const,
    label: `의류 풀세트 렌탈 (${hoursLabel})`,
    representativePrice: price,
    priceMin: price,
    priceMax: price,
    memo: `공식 의류 상·하의 세트 일반 요금 ${price.toLocaleString()}원(대·소인 구분 없음). 프리미엄은 ${premiumPrice.toLocaleString()}원. 부분 의류 렌탈은 일반 ${officialRentalPrice("elysian", `cloth-part-${timeSlot === "6h" ? "6h" : "4h"}`, "대인·소인").toLocaleString()}원으로 별도 판매(프리미엄 부분 렌탈 없음).`
  })),
  ...([
    { timeSlot: "3h", equipmentPrice: officialRentalPrice("elysian", "eq-set-4h", "대인"), clothingPrice: officialRentalPrice("elysian", "cloth-set-4h", "대인·소인") },
    { timeSlot: "4h", equipmentPrice: officialRentalPrice("elysian", "eq-set-4h", "대인"), clothingPrice: officialRentalPrice("elysian", "cloth-set-4h", "대인·소인") },
    { timeSlot: "6h", equipmentPrice: officialRentalPrice("elysian", "eq-set-6h", "대인"), clothingPrice: officialRentalPrice("elysian", "cloth-set-6h", "대인·소인") }
  ] as const).map(({ timeSlot, equipmentPrice, clothingPrice }) => {
    const price = equipmentPrice + clothingPrice;
    return {
      ...elysianUpcomingRentalCommon,
      id: `elysian-official-rental-separate-sum-${timeSlot}-26-27`,
      itemType: "equipment_clothing_package" as const,
      rideType: "all" as const,
      ageGroup: "adult" as const,
      timeSlot,
      dayType: "all" as const,
      label: `장비·의류 별도 대여 합산 (${timeSlot})`,
      representativePrice: price,
      priceMin: price,
      priceMax: price,
      memo: `공식 묶음상품이 아니다. 일반 장비 풀세트 ${equipmentPrice.toLocaleString()}원과 일반 의류 세트 ${clothingPrice.toLocaleString()}원을 각각 대여할 때의 합계 ${price.toLocaleString()}원.`
    };
  }),
  ...([
    { timeSlot: "3h", price: officialRentalPrice("elysian", "helmet-4h", "대인"), childPrice: officialRentalPrice("elysian", "helmet-4h", "소인"), hoursLabel: "4시간 이하" },
    { timeSlot: "4h", price: officialRentalPrice("elysian", "helmet-4h", "대인"), childPrice: officialRentalPrice("elysian", "helmet-4h", "소인"), hoursLabel: "4시간 이하" },
    { timeSlot: "6h", price: officialRentalPrice("elysian", "helmet-6h", "대인"), childPrice: officialRentalPrice("elysian", "helmet-6h", "소인"), hoursLabel: "4시간 초과" }
  ] as const).map(({ timeSlot, price, childPrice, hoursLabel }) => ({
    ...elysianUpcomingRentalCommon,
    id: `elysian-official-rental-helmet-${timeSlot}-26-27`,
    itemType: "helmet" as const,
    rideType: "all" as const,
    ageGroup: "all" as const,
    timeSlot,
    dayType: "all" as const,
    label: `헬멧 렌탈 (${hoursLabel})`,
    representativePrice: price,
    priceMin: price,
    priceMax: price,
    memo: `공식 헬멧 대인 요금 ${price.toLocaleString()}원, 소인 ${childPrice.toLocaleString()}원. 고글은 대여되지 않는다. 헬멧 대여는 할인에서 제외된다.`
  }))
];

const mujuUpcomingRentalCommon = {
  rentalShopId: "muju-official-rental",
  resortId: "muju",
  providerType: "resort_official" as const,
  season: UPCOMING_SEASON,
  validFrom: "2026-11-01",
  validTo: "2027-03-31",
  sourceType: "official_site" as const,
  sourceName: "무주 덕유산리조트 스키 요금 안내",
  sourceUrl: "https://www.mdysresort.com/ski/charge.asp",
  bookingUrl: "https://www.mdysresort.com/ski/charge.asp",
  confidence: "confirmed" as const,
  lastCheckedAt: "2026-12-18",
  verifiedByHuman: true,
  verificationNote: "공식 요금 안내 페이지의 렌탈요금 표 기준. 2026-12-18 HotHyun 스크린샷 + 공식 페이지 라이브 재확인으로 장비 풀세트 값을 정정했다(12/14 기록 4시간 소인 29,000원·6시간 37,000/33,000원·2일권 55,000/49,000원·3일권 70,000/63,000원 → 4시간 소인 27,000원·6시간 38,000/30,000원·2일권 60,000/45,000원·3일권 87,000/65,000원; 최신 공식 표를 기준으로 적용). 풀세트·단품·의류는 4시간·6시간·2일·3일 네 구간이고, 3시간권·4시간권에는 4시간 요금, 6시간권에는 6시간 요금을 묶는다. 2일·3일 요금은 메모에만 둔다. 헬멧은 1일 1회 7,000원. 고글 가격은 렌탈 표에서 확인되지 않는다. 회원 렌탈 할인 50%는 할인 안내에 둔다."
};
// 공식 렌탈은 4시간·6시간·2일·3일 네 구간이다. 3시간권·4시간권에는 4시간 요금, 6시간권에는 6시간 요금을 묶는다.
const mujuUpcomingRentalRules: RentalPriceRule[] = [
  ...([
    { timeSlot: "3h", price: officialRentalPrice("muju", "eq-set-4h", "대인"), childPrice: officialRentalPrice("muju", "eq-set-4h", "소인"), hoursLabel: "4시간" },
    { timeSlot: "4h", price: officialRentalPrice("muju", "eq-set-4h", "대인"), childPrice: officialRentalPrice("muju", "eq-set-4h", "소인"), hoursLabel: "4시간" },
    { timeSlot: "6h", price: officialRentalPrice("muju", "eq-set-6h", "대인"), childPrice: officialRentalPrice("muju", "eq-set-6h", "소인"), hoursLabel: "6시간" }
  ] as const).flatMap(({ timeSlot, price, childPrice, hoursLabel }) => (["ski", "snowboard"] as const).map(rideType => ({
    ...mujuUpcomingRentalCommon,
    id: `muju-official-rental-equipment-${rideType}-${timeSlot}-26-27`,
    itemType: "equipment" as const,
    rideType,
    ageGroup: "adult" as const,
    timeSlot,
    dayType: "all" as const,
    label: `${rideType === "ski" ? "스키" : "보드"} 장비 풀세트 렌탈 (${hoursLabel})`,
    representativePrice: price,
    priceMin: price,
    priceMax: price,
    memo: `공식 장비 풀세트 대인 요금 ${price.toLocaleString()}원, 소인 ${childPrice.toLocaleString()}원. 2일권 대인 60,000원·소인 45,000원, 3일권 대인 87,000원·소인 65,000원. 2·3일 단품은 부츠 대인 23,000/26,000원·소인 18,000/23,000원, 폴 대인 15,000/18,000원·소인 12,000/15,000원, 카빙덱 대인 45,000/54,000원·소인 36,000/44,000원. 단품은 스키 ${officialRentalPrice("muju", `ski-single-${timeSlot === "6h" ? "6h" : "4h"}`, "대인").toLocaleString()}원, 보드 ${officialRentalPrice("muju", `board-single-${timeSlot === "6h" ? "6h" : "4h"}`, "대인").toLocaleString()}원, 부츠 ${officialRentalPrice("muju", `boots-${timeSlot === "6h" ? "6h" : "4h"}`, "대인").toLocaleString()}원, 폴 ${officialRentalPrice("muju", `pole-${timeSlot === "6h" ? "6h" : "4h"}`, "대인").toLocaleString()}원, 카빙플레이트 보드 데크 ${officialRentalPrice("muju", `deck-${timeSlot === "6h" ? "6h" : "4h"}`, "대인").toLocaleString()}원으로 별도 판매.`
  }))),
  ...([
    { timeSlot: "3h", price: officialRentalPrice("muju", "cloth-set-4h", "대인·소인"), hoursLabel: "4시간" },
    { timeSlot: "4h", price: officialRentalPrice("muju", "cloth-set-4h", "대인·소인"), hoursLabel: "4시간" },
    { timeSlot: "6h", price: officialRentalPrice("muju", "cloth-set-6h", "대인·소인"), hoursLabel: "6시간" }
  ] as const).map(({ timeSlot, price, hoursLabel }) => ({
    ...mujuUpcomingRentalCommon,
    id: `muju-official-rental-clothing-${timeSlot}-26-27`,
    itemType: "clothing" as const,
    rideType: "all" as const,
    ageGroup: "adult" as const,
    timeSlot,
    dayType: "all" as const,
    label: `의류 풀세트 렌탈 (${hoursLabel})`,
    representativePrice: price,
    priceMin: price,
    priceMax: price,
    memo: `공식 의류 상·하의 세트 요금 ${price.toLocaleString()}원(대·소인 구분 없음). 2일권 35,000원, 3일권 45,000원. 상의 또는 하의 단품은 ${officialRentalPrice("muju", `cloth-part-${timeSlot === "6h" ? "6h" : "4h"}`, "대인·소인").toLocaleString()}원, 2일권 단품 20,000원으로 별도 판매.`
  })),
  ...([
    { timeSlot: "3h", equipmentPrice: officialRentalPrice("muju", "eq-set-4h", "대인"), clothingPrice: officialRentalPrice("muju", "cloth-set-4h", "대인·소인") },
    { timeSlot: "4h", equipmentPrice: officialRentalPrice("muju", "eq-set-4h", "대인"), clothingPrice: officialRentalPrice("muju", "cloth-set-4h", "대인·소인") },
    { timeSlot: "6h", equipmentPrice: officialRentalPrice("muju", "eq-set-6h", "대인"), clothingPrice: officialRentalPrice("muju", "cloth-set-6h", "대인·소인") }
  ] as const).map(({ timeSlot, equipmentPrice, clothingPrice }) => {
    const price = equipmentPrice + clothingPrice;
    return {
      ...mujuUpcomingRentalCommon,
      id: `muju-official-rental-separate-sum-${timeSlot}-26-27`,
      itemType: "equipment_clothing_package" as const,
      rideType: "all" as const,
      ageGroup: "adult" as const,
      timeSlot,
      dayType: "all" as const,
      label: `장비·의류 별도 대여 합산 (${timeSlot})`,
      representativePrice: price,
      priceMin: price,
      priceMax: price,
      memo: `공식 묶음상품이 아니다. 장비 풀세트 ${equipmentPrice.toLocaleString()}원과 의류 세트 ${clothingPrice.toLocaleString()}원을 각각 대여할 때의 합계 ${price.toLocaleString()}원.`
    };
  }),
  ...([
    { timeSlot: "3h", price: officialRentalPrice("muju", "helmet", "대인·소인") },
    { timeSlot: "4h", price: officialRentalPrice("muju", "helmet", "대인·소인") },
    { timeSlot: "6h", price: officialRentalPrice("muju", "helmet", "대인·소인") }
  ] as const).map(({ timeSlot, price }) => ({
    ...mujuUpcomingRentalCommon,
    id: `muju-official-rental-helmet-${timeSlot}-26-27`,
    itemType: "helmet" as const,
    rideType: "all" as const,
    ageGroup: "all" as const,
    timeSlot,
    dayType: "all" as const,
    label: "헬멧 렌탈 (1일 1회)",
    representativePrice: price,
    priceMin: price,
    priceMax: price,
    memo: `공식 헬멧 1일 1회 ${price.toLocaleString()}원(대·소인 구분 없음). 고글 가격은 렌탈 표에서 확인되지 않는다.`
  }))
];

const high1UpcomingRentalCommon = {
  rentalShopId: "high1-official-rental",
  resortId: "high1",
  providerType: "resort_official" as const,
  season: UPCOMING_SEASON,
  validFrom: "2026-11-24",
  validTo: "2027-03-31",
  dayType: "all" as const,
  ageGroup: "adult" as const,
  sourceType: "official_site" as const,
  sourceName: "하이원리조트 스키 이용요금",
  sourceUrl: "https://www.high1.com/ski/contents.do?key=750",
  bookingUrl: "https://www.high1.com/ski/contents.do?key=750",
  confidence: "confirmed" as const,
  lastCheckedAt: "2026-11-26",
  verifiedByHuman: true,
  verificationNote: "공식 스키 이용요금 페이지의 스키&보드 대여 표 기준(2026-11-26 확인). 표 자체에 시즌 표기는 없지만 같은 페이지가 26/27 시즌 눈썰매장 미운영을 안내해 현재 게시 요금을 26/27로 반영했다. 의류 렌탈 가격은 페이지에 없고, 헬멧은 무료이며 부분품 대여는 할인 대상이 아니다."
};
// 공식 대여 시간은 4시간·7시간·종일이다. 리프트 3시간권은 4시간 대여로 묶는다.
const high1UpcomingRentalRules: RentalPriceRule[] = ([
  { timeSlot: "3h", price: officialRentalPrice("high1", "eq-4h", "요금"), hours: "4시간" },
  { timeSlot: "4h", price: officialRentalPrice("high1", "eq-4h", "요금"), hours: "4시간" },
  { timeSlot: "7h", price: officialRentalPrice("high1", "eq-7h", "요금"), hours: "7시간" },
  { timeSlot: "full_day", price: officialRentalPrice("high1", "eq-day", "요금"), hours: "종일" }
] as const).flatMap(({ timeSlot, price, hours }) => (["ski", "snowboard"] as const).map(rideType => ({
  ...high1UpcomingRentalCommon,
  id: `high1-official-rental-equipment-${rideType}-${timeSlot}-26-27`,
  itemType: "equipment" as const,
  rideType,
  timeSlot,
  label: `${rideType === "ski" ? "스키" : "보드"} 장비 렌탈 ${hours}`,
  representativePrice: price,
  priceMin: price,
  priceMax: price,
  memo: `공식 스키·보드 대여 ${hours} ${price.toLocaleString()}원(스키·보드 같은 요금). 부분품 대여는 별도이며 할인되지 않는다. 헬멧은 무료.`
})));

const wellihilliUpcomingRentalCommon = {
  rentalShopId: "wellihilli-official-rental",
  resortId: "wellihilli",
  providerType: "resort_official" as const,
  season: UPCOMING_SEASON,
  validFrom: "2026-11-01",
  validTo: "2027-03-31",
  dayType: "all" as const,
  ageGroup: "adult" as const,
  sourceType: "official_site" as const,
  sourceName: "웰리힐리파크 스노우파크 운영시간·이용요금",
  sourceUrl: "https://www.wellihillipark.com/home/guide/pay/snowpark",
  bookingUrl: "https://www.wellihillipark.com/home/guide/pay/snowpark",
  confidence: "confirmed" as const,
  lastCheckedAt: "2026-12-14",
  verifiedByHuman: true,
  verificationNote: "공식 이용요금 페이지의 장비 풀세트·의류 세트(일반) 표 기준(2026-12-14 재확인). 26/27 시즌으로 확인됐다(2026-12-17 HotHyun 확인). 부분품 렌탈은 확인되지 않아 포함하지 않았다(2026-12-17). 헬멧은 일반 반일 7,000원·주간 10,000원, 프리미엄 반일 10,000원·주간 13,000원이다."
};
const wellihilliRentalSlots = [
  { timeSlot: "4h" as const, equipment: officialRentalPrice("wellihilli", "eq-4h", "요금"), clothing: officialRentalPrice("wellihilli", "cloth-4h", "일반"), hours: "4시간" },
  { timeSlot: "7h" as const, equipment: officialRentalPrice("wellihilli", "eq-7h", "요금"), clothing: officialRentalPrice("wellihilli", "cloth-7h", "일반"), hours: "7시간" },
  { timeSlot: "night" as const, equipment: officialRentalPrice("wellihilli", "eq-night", "요금"), clothing: undefined, hours: "야간(3.5시간)" }
];
const wellihilliUpcomingRentalRules: RentalPriceRule[] = wellihilliRentalSlots.flatMap(({ timeSlot, equipment, clothing, hours }) => [
  ...(["ski", "snowboard"] as const).map(rideType => ({
    ...wellihilliUpcomingRentalCommon,
    id: `wellihilli-official-rental-equipment-${rideType}-${timeSlot}-26-27`,
    itemType: "equipment" as const,
    rideType,
    timeSlot,
    label: `${rideType === "ski" ? "스키" : "보드"} 장비 풀세트 ${hours}`,
    representativePrice: equipment,
    priceMin: equipment,
    priceMax: equipment,
    memo: `공식 장비 풀세트 ${hours} ${equipment.toLocaleString()}원.`
  })),
  ...(clothing === undefined ? [] : [{
    ...wellihilliUpcomingRentalCommon,
    id: `wellihilli-official-rental-clothing-${timeSlot}-26-27`,
    itemType: "clothing" as const,
    rideType: "all" as const,
    timeSlot,
    label: `의류 세트 ${hours}`,
    representativePrice: clothing,
    priceMin: clothing,
    priceMax: clothing,
    memo: `공식 의류 세트(일반) ${hours} ${clothing.toLocaleString()}원. 회원 요금은 ${officialRentalPrice("wellihilli", `cloth-${timeSlot}`, "회원").toLocaleString()}원.`
  }])
]);

// 알펜시아·오크밸리 공식 렌탈: 리프트 시간권과 같은 구분의 요금을 슬롯별로 등록한다.
function slotRentalRules(config: {
  shopId: string;
  resortId: string;
  sourceName: string;
  sourceUrl: string;
  validFrom: string;
  verificationNote: string;
  lastCheckedAt?: string;
  /** 25/26 공식 렌탈 규칙(시간권 구분 없는 대표값)을 대체하는 키. 첫 슬롯 규칙에만 붙인다. */
  replaces?: Partial<Record<"ski" | "snowboard" | "clothing" | "package", string>>;
  slots: Array<{ timeSlot: TimeSlot; label: string; equipment: number; clothing?: number; childEquipment?: number }>;
}): RentalPriceRule[] {
  const common = {
    rentalShopId: config.shopId,
    resortId: config.resortId,
    providerType: "resort_official" as const,
    season: UPCOMING_SEASON,
    validFrom: config.validFrom,
    validTo: "2027-03-31",
    dayType: "all" as const,
    ageGroup: "adult" as const,
    sourceType: "official_site" as const,
    sourceName: config.sourceName,
    sourceUrl: config.sourceUrl,
    bookingUrl: config.sourceUrl,
    confidence: "confirmed" as const,
    lastCheckedAt: config.lastCheckedAt ?? "2026-11-26",
    verifiedByHuman: true,
    verificationNote: config.verificationNote
  };
  return config.slots.flatMap(({ timeSlot, label, equipment, clothing, childEquipment }, index) => [
    ...(["ski", "snowboard"] as const).map(rideType => ({
      ...common,
      replacementKey: index === 0 ? config.replaces?.[rideType] : undefined,
      id: `${config.shopId}-equipment-${rideType}-${timeSlot}-26-27`,
      itemType: "equipment" as const,
      rideType,
      timeSlot,
      label: `${rideType === "ski" ? "스키" : "보드"} 장비 렌탈 ${label}`,
      representativePrice: equipment,
      priceMin: equipment,
      priceMax: equipment,
      memo: `공식 ${label} 장비 렌탈 대인 ${equipment.toLocaleString()}원${childEquipment ? `, 소인 ${childEquipment.toLocaleString()}원` : ""}. 부분 렌탈·헬멧은 별도 요금이며 할인 대상이 아니다.`
    })),
    ...(clothing === undefined ? [] : [{
      ...common,
      replacementKey: index === 0 ? config.replaces?.clothing : undefined,
      id: `${config.shopId}-clothing-${timeSlot}-26-27`,
      itemType: "clothing" as const,
      rideType: "all" as const,
      timeSlot,
      label: `의류 set 렌탈 ${label}`,
      representativePrice: clothing,
      priceMin: clothing,
      priceMax: clothing,
      memo: `공식 의류 set(상+하) ${label} ${clothing.toLocaleString()}원. 대·소인 같은 요금이며 할인 적용 불가.`
    }, {
      ...common,
      replacementKey: index === 0 ? config.replaces?.package : undefined,
      id: `${config.shopId}-package-${timeSlot}-26-27`,
      itemType: "equipment_clothing_package" as const,
      rideType: "all" as const,
      timeSlot,
      label: `장비 + 의류 합산 ${label}`,
      representativePrice: equipment + clothing,
      priceMin: equipment + clothing,
      priceMax: equipment + clothing,
      memo: `공식 묶음상품이 아니다. 장비 ${equipment.toLocaleString()}원과 의류 set ${clothing.toLocaleString()}원을 각각 대여할 때의 합계.`
    }])
  ]);
}

const alpensiaUpcomingRentalRules = slotRentalRules({
  shopId: "alpensia-official-rental",
  resortId: "alpensia",
  sourceName: "알펜시아 스키700 렌탈 & 시설 이용 요금",
  sourceUrl: "https://www.alpensia.com/ski/use-cost-rental.do",
  validFrom: "2026-12-01",
  lastCheckedAt: "2026-12-14",
  replaces: {
    ski: "alpensia|alpensia-official-rental|equipment|all|all|ski|adult|스키 장비 렌탈",
    snowboard: "alpensia|alpensia-official-rental|equipment|all|all|snowboard|adult|보드 장비 렌탈",
    clothing: "alpensia|alpensia-official-rental|clothing|all|all|all|adult|의류 세트 렌탈",
    package: "alpensia|alpensia-official-rental|equipment_clothing_package|all|all|all|adult|장비 + 의류 패키지"
  },
  verificationNote: "공식 렌탈 표(2026-12-14 재확인)에 시즌 표기는 없지만 같은 페이지의 운영 일정이 26/27(2027-03-07 폐장)이다. 당일권(11시간) 장비 50,000원·의류 35,000원은 리프트 시간권 슬롯에 맞지 않아 넣지 않았다.",
  slots: [
    { timeSlot: "4h", label: "오전·오후권(4시간)", equipment: officialRentalPrice("alpensia", "eq-half", "대인"), childEquipment: officialRentalPrice("alpensia", "eq-half", "소인"), clothing: officialRentalPrice("alpensia", "cloth-set", "반일") },
    { timeSlot: "night", label: "야간권(3시간)", equipment: officialRentalPrice("alpensia", "eq-half", "대인"), childEquipment: officialRentalPrice("alpensia", "eq-half", "소인"), clothing: officialRentalPrice("alpensia", "cloth-set", "반일") },
    { timeSlot: "7h", label: "후야권(7시간)", equipment: officialRentalPrice("alpensia", "eq-day", "대인"), childEquipment: officialRentalPrice("alpensia", "eq-day", "소인"), clothing: officialRentalPrice("alpensia", "cloth-set", "주간·후야") },
    { timeSlot: "full_day", label: "주간권(8시간)", equipment: officialRentalPrice("alpensia", "eq-day", "대인"), childEquipment: officialRentalPrice("alpensia", "eq-day", "소인"), clothing: officialRentalPrice("alpensia", "cloth-set", "주간·후야") }
  ]
});

const oakvalleyUpcomingRentalRules = slotRentalRules({
  shopId: "oakvalley-official-rental",
  resortId: "oakvalley",
  sourceName: "오크밸리 스키 요금안내(26/27시즌)",
  sourceUrl: "https://oakvalley.co.kr/ski/introduction/charge-info",
  validFrom: "2026-11-01",
  lastCheckedAt: "2026-12-14",
  replaces: {
    ski: "oakvalley|oakvalley-official-rental|equipment|all|all|ski|adult|스키 장비 렌탈",
    snowboard: "oakvalley|oakvalley-official-rental|equipment|all|all|snowboard|adult|보드 장비 렌탈"
  },
  verificationNote: "공식 요금안내 페이지의 '26/27시즌' 장비렌탈 정상요금 표(2026-12-14 재확인). 의류 렌탈 가격은 페이지에 없다. 오야 복합(13:00~22:00 주중/23:00 주말) 35,000원은 시간권 슬롯에 맞지 않아 넣지 않았다. 렌탈 오후는 13:30 시작(리프트 오후 13:00 시작과 다름).",
  slots: [
    { timeSlot: "4h", label: "단일 오전·오후(4시간)", equipment: officialRentalPrice("oakvalley", "eq-4h", "요금") },
    { timeSlot: "night", label: "단일 야간", equipment: officialRentalPrice("oakvalley", "eq-night", "요금") },
    { timeSlot: "full_day", label: "복합 주간(8시간)", equipment: officialRentalPrice("oakvalley", "eq-day", "요금") }
  ]
});

const o2OfficialRentalSlots: Array<{
  timeSlot: TimeSlot;
  label: string;
  weekdayEquipment: number;
  weekendEquipment: number;
  weekdayChildEquipment: number;
  weekendChildEquipment: number;
  clothing: number;
}> = [
  { timeSlot: "4h", label: "반일권", weekdayEquipment: officialRentalPrice("o2", "eq-4h", "주중 대인"), weekendEquipment: officialRentalPrice("o2", "eq-4h", "주말 대인"), weekdayChildEquipment: officialRentalPrice("o2", "eq-4h", "주중 소인"), weekendChildEquipment: officialRentalPrice("o2", "eq-4h", "주말 소인"), clothing: officialRentalPrice("o2", "cloth-4h", "일반") },
  { timeSlot: "night", label: "야간 반일권", weekdayEquipment: officialRentalPrice("o2", "eq-4h", "주중 대인"), weekendEquipment: officialRentalPrice("o2", "eq-4h", "주말 대인"), weekdayChildEquipment: officialRentalPrice("o2", "eq-4h", "주중 소인"), weekendChildEquipment: officialRentalPrice("o2", "eq-4h", "주말 소인"), clothing: officialRentalPrice("o2", "cloth-4h", "일반") },
  { timeSlot: "full_day", label: "주간권", weekdayEquipment: officialRentalPrice("o2", "eq-full_day", "주중 대인"), weekendEquipment: officialRentalPrice("o2", "eq-full_day", "주말 대인"), weekdayChildEquipment: officialRentalPrice("o2", "eq-full_day", "주중 소인"), weekendChildEquipment: officialRentalPrice("o2", "eq-full_day", "주말 소인"), clothing: officialRentalPrice("o2", "cloth-full_day", "일반") }
];

const o2OfficialRentalCommon = {
  rentalShopId: "o2-official-rental",
  resortId: "o2",
  providerType: "resort_official" as const,
  season: UPCOMING_SEASON,
  validFrom: "2026-11-26",
  validTo: "2027-03-31",
  ageGroup: "adult" as const,
  sourceType: "official_site" as const,
  sourceName: "오투리조트 공식 스키 이용요금(26/27 적용)",
  sourceUrl: "https://www.o2resort.com/new_m/totalPrice_skiLift.jsp",
  bookingUrl: "https://www.o2resort.com/new_m/totalPrice_skiLift.jsp",
  confidence: "confirmed" as const,
  lastCheckedAt: "2026-12-18",
  verifiedByHuman: true,
  verificationNote: "공식 스키 이용요금의 렌탈표는 시즌을 따로 표기하지 않는다. 사용자가 정한 기준에 따라 26/27로 분류했다(2026-12-14 확인, 2026-12-18 공식 페이지 라이브 재확인 + HotHyun 제공 스크린샷 2장으로 전 값 재확인, 변동 없음). 일반가를 사용했으며 투숙객·지역주민·단체 등 조건부 할인가는 반영하지 않았다. 렌탈 요금표는 3·5·7시간 구간이다. 5시간권은 장비 주중 28,000/소인 23,000·주말 30,000/25,000, 부분품 15,000/13,000·16,000/14,000, 스키폴 6,000, 의류 24,000원이나 5시간 슬롯이 없어 메모에만 기록했다. 2026-12-18 HotHyun 제공 요금표 사진에는 5시간권이 없어 신규 5시간권은 없다. 부분 렌탈은 플레이트/데크+부츠 반일권 주중 대인 13,000/소인 11,000·주말 14,000/12,000, 주간권 16,000/14,000·17,000/15,000원, 스키폴 반일권 4,000·주간권 7,000원. 헬멧·고글·보호장구 렌탈 가격은 페이지에 없다. 의류는 리프트 요금표 주간권 26,000원과 렌탈 요금표 7시간 27,000원이 달라 리프트 요금표의 26,000원을 적용했다. 보관소 시즌락카 싱글 120,000·커플 220,000·패밀리 360,000, 코인보관함 1회 1,000원. 스키용품 구매 안내는 장갑 15,000원 선·고글 50,000~70,000원 선·워머 20,000원 선(메모에만 둔다)."
};

const o2OfficialRentalRules2627: RentalPriceRule[] = o2OfficialRentalSlots.flatMap(slot => {
  const days = [
    { dayType: "weekday" as const, equipment: slot.weekdayEquipment, child: slot.weekdayChildEquipment },
    { dayType: "weekend" as const, equipment: slot.weekendEquipment, child: slot.weekendChildEquipment }
  ];
  const equipmentRules = (["ski", "snowboard"] as const).flatMap(rideType => days.map(({ dayType, equipment, child }) => ({
    ...o2OfficialRentalCommon,
    replacementKey: slot.timeSlot === "4h" && dayType === "weekday"
      ? `o2|o2-official-rental|equipment|all|all|${rideType}|adult|${rideType === "ski" ? "스키 장비 렌탈" : "보드 장비 렌탈"}`
      : undefined,
    id: `o2-official-rental-equipment-${rideType}-${slot.timeSlot}-${dayType}-26-27`,
    itemType: "equipment" as const,
    rideType,
    timeSlot: slot.timeSlot,
    dayType,
    label: `${rideType === "ski" ? "스키" : "보드"} 장비 렌탈 ${slot.label} ${dayType === "weekday" ? "주중" : "주말"}`,
    representativePrice: equipment,
    priceMin: equipment,
    priceMax: equipment,
    memo: `공식 일반가 대인 ${equipment.toLocaleString()}원·소인 ${child.toLocaleString()}원. 조건부 할인가를 제외했다.`
  })));
  const clothingRule: RentalPriceRule = {
    ...o2OfficialRentalCommon,
    replacementKey: slot.timeSlot === "4h" ? "o2|o2-official-rental|clothing|all|all|all|adult|의류 세트 렌탈" : undefined,
    id: `o2-official-rental-clothing-${slot.timeSlot}-26-27`,
    itemType: "clothing",
    rideType: "all",
    timeSlot: slot.timeSlot,
    dayType: "all",
    label: `의류 세트 렌탈 ${slot.label}`,
    representativePrice: slot.clothing,
    priceMin: slot.clothing,
    priceMax: slot.clothing,
    memo: `공식 렌탈/리프트 요금표 일반가 ${slot.clothing.toLocaleString()}원. 별도 의류 요금표에는 7시간 27,000원으로 표기돼 있다.`
  };
  const separateSums = days.map(({ dayType, equipment }) => ({
    ...o2OfficialRentalCommon,
    replacementKey: slot.timeSlot === "4h" && dayType === "weekday"
      ? "o2|o2-official-rental|equipment_clothing_package|all|all|all|adult|장비 + 의류 패키지"
      : undefined,
    id: `o2-official-rental-separate-sum-${slot.timeSlot}-${dayType}-26-27`,
    itemType: "equipment_clothing_package" as const,
    rideType: "all" as const,
    timeSlot: slot.timeSlot,
    dayType,
    label: `장비·의류 별도 대여 합산 ${slot.label} ${dayType === "weekday" ? "주중" : "주말"}`,
    representativePrice: equipment + slot.clothing,
    priceMin: equipment + slot.clothing,
    priceMax: equipment + slot.clothing,
    memo: "공식 묶음상품이 아니다. 장비와 의류를 각각 빌리는 가격의 합계다."
  }));
  return [...equipmentRules, clothingRule, ...separateSums];
});

rentalPriceRules.push(
  ...vivaldiUpcomingRentalRules,
  ...alpensiaUpcomingRentalRules,
  ...oakvalleyUpcomingRentalRules,
  ...wellihilliUpcomingRentalRules,
  ...high1UpcomingRentalRules,
  ...konjiamUpcomingRentalRules,
  ...phoenixUpcomingRentalRules,
  ...elysianUpcomingRentalRules,
  ...mujuUpcomingRentalRules,
  ...konjiamShopRentalRules2627,
  ...jisanShopRentalRules2627,
  ...vivaldiShopRentalRules2627,
  ...yongpyongShopRentalRules2627,
  ...high1ShopRentalRules2627,
  ...phoenixShopRentalRules2627,
  ...elysianShopRentalRules2627,
  ...mujuShopRentalRules2627,
  ...wellihilliShopRentalRules2627,
  ...o2ShopRentalRules2627,
  ...edenvalleyShopRentalRules2627,
  ...o2OfficialRentalRules2627,
  ...alpensiaShopRentalRules2627,
  ...oakvalleyShopRentalRules2627,
  ...upcomingOfficialRentalRules({
    resortId: "yongpyong",
    sourceName: "모나용평 26/27시즌 장비·의류 렌탈 요금",
    sourceUrl: "https://www.yongpyong.co.kr/kor/skiNboard/utilizationFee/rentCharge.do",
    validFrom: "2026-11-22",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-14",
    verificationNote: "공식 페이지의 '26/27시즌 장비(세트) 렌탈 요금'과 의류 렌탈 표 기준(2026-12-14 확인). 대표값은 일반 장비 4시간 대인과 의류 한벌 한 타임(오전·오후·야간). 6시간·8시간은 의류 한벌 주간.",
    replaces: {
      ski: "yongpyong|yongpyong-official-rental|equipment|all|all|ski|adult|스키 장비 렌탈",
      snowboard: "yongpyong|yongpyong-official-rental|equipment|all|all|snowboard|adult|보드 장비 렌탈",
      clothing: "yongpyong|yongpyong-official-rental|clothing|all|all|all|adult|의류 세트 렌탈",
      package: "yongpyong|yongpyong-official-rental|equipment_clothing_package|all|all|all|adult|장비 + 의류 패키지"
    },
    slots: [
      { timeSlot: "4h", label: "4시간", equipment: officialRentalPrice("yongpyong", "eq-set-4h", "대인"), equipmentMemo: `일반 장비 대인 4시간 ${officialRentalPrice("yongpyong", "eq-set-4h", "대인").toLocaleString()}원·소인 ${officialRentalPrice("yongpyong", "eq-set-4h", "소인").toLocaleString()}원.`, clothing: officialRentalPrice("yongpyong", "cloth-half", "한벌"), clothingMemo: `의류 한벌 오전·오후·야간 중 한 타임 ${officialRentalPrice("yongpyong", "cloth-half", "한벌").toLocaleString()}원.` },
      { timeSlot: "6h", label: "6시간", equipment: officialRentalPrice("yongpyong", "eq-set-6h", "대인"), equipmentMemo: `일반 장비 대인 6시간 ${officialRentalPrice("yongpyong", "eq-set-6h", "대인").toLocaleString()}원·소인 ${officialRentalPrice("yongpyong", "eq-set-6h", "소인").toLocaleString()}원.`, clothing: officialRentalPrice("yongpyong", "cloth-day", "한벌"), clothingMemo: `의류 한벌 주간(08:30~16:30) ${officialRentalPrice("yongpyong", "cloth-day", "한벌").toLocaleString()}원.` },
      { timeSlot: "full_day", label: "8시간", equipment: officialRentalPrice("yongpyong", "eq-set-8h", "대인"), equipmentMemo: `일반 장비 대인 8시간 ${officialRentalPrice("yongpyong", "eq-set-8h", "대인").toLocaleString()}원·소인 ${officialRentalPrice("yongpyong", "eq-set-8h", "소인").toLocaleString()}원.`, clothing: officialRentalPrice("yongpyong", "cloth-day", "한벌"), clothingMemo: `의류 한벌 주간(08:30~16:30) ${officialRentalPrice("yongpyong", "cloth-day", "한벌").toLocaleString()}원. 주간+야간(08:30~22:00) 한벌은 ${officialRentalPrice("yongpyong", "cloth-day-night", "한벌").toLocaleString()}원.` }
    ]
  }),
  ...upcomingOfficialRentalRules({
    resortId: "edenvalley",
    sourceName: "에덴밸리 26/27시즌 권종 및 요금",
    sourceUrl: "https://golf.edenvalley.co.kr/Club/view.asp?location=06",
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-18",
    verificationNote: "공식 요금 페이지의 패키지·리프트·렌탈 표 기준(2026-12-18 HotHyun 제공 사진으로 재확인, 기존 값과 일치). 대표값은 1타임 대인, 상한은 2타임 대인. 헬멧 3,000원은 슬롯이 없어 할인 가이드에만 둔다. 패키지A(리프트+장비)·패키지B(리프트+장비+의류) 가격은 할인 가이드 extras에 둔다.",
    replaces: {
      ski: "edenvalley|edenvalley-official-rental|equipment|all|all|ski|adult|스키 장비 렌탈",
      snowboard: "edenvalley|edenvalley-official-rental|equipment|all|all|snowboard|adult|보드 장비 렌탈",
      clothing: "edenvalley|edenvalley-official-rental|clothing|all|all|all|adult|의류 세트 렌탈",
      package: "edenvalley|edenvalley-official-rental|equipment_clothing_package|all|all|all|adult|장비 + 의류 패키지"
    },
    slots: [
      { timeSlot: "4h", label: "1타임(4시간)", equipment: officialRentalPrice("edenvalley", "eq-1", "대인"), equipmentMemo: `장비 1타임 대인 ${officialRentalPrice("edenvalley", "eq-1", "대인").toLocaleString()}원·소인 ${officialRentalPrice("edenvalley", "eq-1", "소인").toLocaleString()}원.`, clothing: officialRentalPrice("edenvalley", "cloth-1", "대인"), clothingMemo: `의류 1타임 대인 ${officialRentalPrice("edenvalley", "cloth-1", "대인").toLocaleString()}원·소인 ${officialRentalPrice("edenvalley", "cloth-1", "소인").toLocaleString()}원.` },
      { timeSlot: "full_day", label: "2타임", equipment: officialRentalPrice("edenvalley", "eq-2", "대인"), equipmentMemo: `장비 2타임 대인 ${officialRentalPrice("edenvalley", "eq-2", "대인").toLocaleString()}원·소인 ${officialRentalPrice("edenvalley", "eq-2", "소인").toLocaleString()}원.`, clothing: officialRentalPrice("edenvalley", "cloth-2", "대인"), clothingMemo: `의류 2타임 대인 ${officialRentalPrice("edenvalley", "cloth-2", "대인").toLocaleString()}원·소인 ${officialRentalPrice("edenvalley", "cloth-2", "소인").toLocaleString()}원.` }
    ]
  }),
  ...upcomingOfficialRentalRules({
    resortId: "jisan",
    sourceName: "지산리조트 공식 요금표",
    sourceUrl: "https://www.jisanresort.co.kr/m/ski/use/rental.asp",
    validFrom: "2026-11-01",
    validTo: "2027-03-31",
    lastCheckedAt: "2026-12-21",
    verificationNote: "공식 요금표 사진(2026-12-21 HotHyun 제공) 기준. 장비·의류 모두 대인·소인 통합 요금이다. 의류 렌탈은 2·4·6시간만 있고 3시간이 없어, 3시간 일정은 4시간 스키복 set 요금으로 계산한다. 부분렌탈 18,000원·부분렌탈(폴) 5,000원, 보호대·고글·헬멧 2시간 5,000원·4시간 7,000원·6시간 10,000원은 슬롯이 없어 할인 가이드에만 둔다. 시즌 오픈 이벤트(12/24~추후 공지까지 장비렌탈 50%)는 종료 시점을 트래킹할 수 없어 반영하지 않는다.",
    replaces: {
      ski: "jisan|jisan-official-rental|equipment|all|all|ski|adult|스키 장비 렌탈",
      snowboard: "jisan|jisan-official-rental|equipment|all|all|snowboard|adult|보드 장비 렌탈",
      clothing: "jisan|jisan-official-rental|clothing|all|all|all|adult|의류 세트 렌탈",
      package: "jisan|jisan-official-rental|equipment_clothing_package|all|all|all|adult|장비 + 의류 패키지"
    },
    slots: [
      { timeSlot: "2h", label: "2시간", equipment: officialRentalPrice("jisan", "eq-2h", "요금"), equipmentMemo: "공식 장비 렌탈 2시간 27,000원(대인·소인 통합).", clothing: officialRentalPrice("jisan", "cloth-set-2h", "요금"), clothingMemo: "스키복 set 2시간 20,000원." },
      { timeSlot: "3h", label: "3시간", equipment: officialRentalPrice("jisan", "eq-3h", "요금"), equipmentMemo: "공식 장비 렌탈 3시간 29,000원(대인·소인 통합).", clothing: officialRentalPrice("jisan", "cloth-set-4h", "요금"), clothingMemo: "의류 렌탈 3시간은 없어 스키복 set 4시간 25,000원으로 계산한다." },
      { timeSlot: "4h", label: "4시간", equipment: officialRentalPrice("jisan", "eq-4h", "요금"), equipmentMemo: "공식 장비 렌탈 4시간 32,000원(대인·소인 통합).", clothing: officialRentalPrice("jisan", "cloth-set-4h", "요금"), clothingMemo: "스키복 set 4시간 25,000원." },
      { timeSlot: "6h", label: "6시간", equipment: officialRentalPrice("jisan", "eq-6h", "요금"), equipmentMemo: "공식 장비 렌탈 6시간 35,000원(대인·소인 통합).", clothing: officialRentalPrice("jisan", "cloth-set-6h", "요금"), clothingMemo: "스키복 set 6시간 30,000원." }
    ]
  })
);

// 26/27 규칙이 아직 없는 리조트·렌탈샵의 25/26 규칙은 26/27 방문일에 참고가로 쓸 수 있다고 표시한다.
// 26/27 규칙이 등록되면 위 목록이 바뀌어 해당 항목의 폴백이 자동으로 꺼진다. (src/lib/season-fallback.ts)
const upcomingLiftResortIds = new Set(priceRules.filter(rule => rule.season === UPCOMING_SEASON && rule.itemType === "lift_ticket").map(rule => rule.resortId));
const upcomingRentalShopIds = new Set(rentalPriceRules.filter(rule => rule.season === UPCOMING_SEASON && rule.rentalShopId).map(rule => rule.rentalShopId));
const upcomingRentalResortIdsWithoutShop = new Set(rentalPriceRules.filter(rule => rule.season === UPCOMING_SEASON && !rule.rentalShopId).map(rule => rule.resortId));

for (const rule of priceRules) {
  if (rule.season === CURRENT_SEASON && rule.itemType === "lift_ticket") rule.upcomingFallback = !upcomingLiftResortIds.has(rule.resortId);
}
for (const rule of rentalPriceRules) {
  if (rule.season !== CURRENT_SEASON) continue;
  rule.upcomingFallback = rule.rentalShopId ? !upcomingRentalShopIds.has(rule.rentalShopId) : !upcomingRentalResortIdsWithoutShop.has(rule.resortId);
}
