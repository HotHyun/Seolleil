// 리조트 공식 렌탈 요금의 유일한 원본. 가이드(lift-discounts.ts)와 트립 가격 규칙(prices.ts)이 모두 이 표를 읽는다.
// 공식 요금이 바뀌면 여기만 고친다. 품목 id나 요금 라벨을 바꾸면 prices.ts의 officialRentalPrice 호출도 맞춘다.

export type RentalGuideItem = {
  id: string;
  label: string;
  detail?: string;
  prices: { label: string; price: number }[];
  /** 우대 할인을 받을 수 있는 품목인지. 공식 우대표에 없는 품목은 false로 둔다. */
  discountable: boolean;
  /** 할인 가능 여부 문구를 바꾸고 싶을 때. 예: "할인 적용 여부는 공식 안내에 없어요" */
  discountLabel?: string;
};

export type OfficialRentalItems = { equipment: RentalGuideItem[]; clothing: RentalGuideItem[]; protective: RentalGuideItem[] };

export const officialRentalItems = {
  konjiam: {
    equipment: [
      { id: "equip-full", label: "풀세트", detail: "스키 플레이트 + 스키 부츠 / 보드 데크 + 보드 부츠", prices: [{ label: "주중", price: 36_000 }, { label: "주말", price: 39_000 }], discountable: true },
      { id: "equip-plate", label: "스키 플레이트 · 보드 데크", detail: "단품(부분 렌탈)", prices: [{ label: "주중", price: 21_000 }, { label: "주말", price: 26_000 }], discountable: false },
      { id: "equip-boots", label: "스키 부츠 · 보드 부츠", detail: "단품(부분 렌탈)", prices: [{ label: "주중", price: 19_000 }, { label: "주말", price: 23_000 }], discountable: false }
    ],
    clothing: [
      { id: "cloth-full", label: "풀세트", detail: "상의 + 하의", prices: [{ label: "4시간 이하", price: 28_000 }, { label: "4시간 초과", price: 36_000 }], discountable: false },
      { id: "cloth-part", label: "부분(상의 또는 하의)", prices: [{ label: "4시간 이하", price: 22_000 }, { label: "4시간 초과", price: 27_000 }], discountable: false }
    ],
    protective: [
      { id: "helmet", label: "헬멧", prices: [{ label: "4시간 이하", price: 9_000 }, { label: "4시간 초과", price: 12_000 }], discountable: false },
      { id: "pad", label: "보호대", prices: [{ label: "1회", price: 10_000 }], discountable: false }
    ]
  },
  phoenix: {
    equipment: [
      { id: "equip-4h", label: "4시간 · 라이트 패스", detail: "풀세트", prices: [{ label: "요금", price: 38_000 }], discountable: true },
      { id: "equip-6h", label: "6시간 · 스마트 패스", detail: "풀세트", prices: [{ label: "요금", price: 45_000 }], discountable: true }
    ],
    clothing: [],
    protective: [
      { id: "helmet", label: "헬멧", detail: "일반 10,000원 · 고급 15,000원 · 소인 3,000원", prices: [{ label: "일반", price: 10_000 }, { label: "고급", price: 15_000 }, { label: "소인", price: 3_000 }], discountable: false }
    ]
  },
  vivaldi: {
    equipment: [
      { id: "eq-6h-adult", label: "6시간 · 대인", detail: "리프트 5시간권에 맞는 대여 시간", prices: [{ label: "주중", price: 34_000 }, { label: "주말", price: 43_000 }], discountable: true },
      { id: "eq-7h-adult", label: "7시간 · 대인", detail: "리프트 6시간권에 맞는 대여 시간", prices: [{ label: "주중", price: 36_000 }, { label: "주말", price: 45_000 }], discountable: true },
      { id: "eq-8h-adult", label: "8시간 · 대인", detail: "리프트 7시간권에 맞는 대여 시간", prices: [{ label: "주중", price: 38_000 }, { label: "주말", price: 47_000 }], discountable: true },
      { id: "eq-6h-child", label: "6시간 · 소인", detail: "4세~13세(초등학생)", prices: [{ label: "주중", price: 31_000 }, { label: "주말", price: 39_000 }], discountable: true },
      { id: "eq-7h-child", label: "7시간 · 소인", detail: "4세~13세(초등학생)", prices: [{ label: "주중", price: 32_000 }, { label: "주말", price: 40_000 }], discountable: true },
      { id: "eq-8h-child", label: "8시간 · 소인", detail: "4세~13세(초등학생)", prices: [{ label: "주중", price: 34_000 }, { label: "주말", price: 42_000 }], discountable: true }
    ],
    clothing: [],
    protective: [
      { id: "helmet-6h", label: "안전헬멧 6시간", detail: "대·소인 균일가, 주중·주말·휴일 동일", prices: [{ label: "요금", price: 5_000 }], discountable: false },
      { id: "helmet-7h", label: "안전헬멧 7시간", detail: "대·소인 균일가, 주중·주말·휴일 동일", prices: [{ label: "요금", price: 6_000 }], discountable: false },
      { id: "helmet-8h", label: "안전헬멧 8시간", detail: "대·소인 균일가, 주중·주말·휴일 동일", prices: [{ label: "요금", price: 7_000 }], discountable: false }
    ]
  },
  elysian: {
    equipment: [
      { id: "eq-set-4h", label: "일반 장비 풀세트 4시간 이하", detail: "플레이트·부츠·폴 포함", prices: [{ label: "대인", price: 33_000 }, { label: "소인", price: 30_000 }], discountable: true },
      { id: "eq-set-6h", label: "일반 장비 풀세트 4시간 초과", detail: "플레이트·부츠·폴 포함", prices: [{ label: "대인", price: 38_000 }, { label: "소인", price: 35_000 }], discountable: true },
      { id: "eq-premium-4h", label: "프리미엄 장비 풀세트 4시간 이하", detail: "플레이트·부츠·폴 포함", prices: [{ label: "대인", price: 43_000 }, { label: "소인", price: 35_000 }], discountable: true },
      { id: "eq-premium-6h", label: "프리미엄 장비 풀세트 4시간 초과", detail: "플레이트·부츠·폴 포함", prices: [{ label: "대인", price: 48_000 }, { label: "소인", price: 45_000 }], discountable: true },
      { id: "part-plate-4h", label: "플레이트·데크 부분 렌탈 4시간 이하", detail: "부분 렌탈", prices: [{ label: "대인·소인", price: 20_000 }], discountable: false, discountLabel: "할인 적용 제외" },
      { id: "part-plate-6h", label: "플레이트·데크 부분 렌탈 4시간 초과", detail: "부분 렌탈", prices: [{ label: "대인·소인", price: 25_000 }], discountable: false, discountLabel: "할인 적용 제외" },
      { id: "part-boots-4h", label: "부츠 부분 렌탈 4시간 이하", detail: "부분 렌탈", prices: [{ label: "대인·소인", price: 15_000 }], discountable: false, discountLabel: "할인 적용 제외" },
      { id: "part-boots-6h", label: "부츠 부분 렌탈 4시간 초과", detail: "부분 렌탈", prices: [{ label: "대인·소인", price: 20_000 }], discountable: false, discountLabel: "할인 적용 제외" }
    ],
    clothing: [
      { id: "cloth-set-4h", label: "일반 의류 세트 4시간 이하", detail: "상·하의 세트", prices: [{ label: "대인·소인", price: 25_000 }], discountable: true },
      { id: "cloth-set-6h", label: "일반 의류 세트 4시간 초과", detail: "상·하의 세트", prices: [{ label: "대인·소인", price: 30_000 }], discountable: true },
      { id: "cloth-premium-4h", label: "프리미엄 의류 세트 4시간 이하", detail: "상·하의 세트", prices: [{ label: "대인·소인", price: 35_000 }], discountable: true },
      { id: "cloth-premium-6h", label: "프리미엄 의류 세트 4시간 초과", detail: "상·하의 세트", prices: [{ label: "대인·소인", price: 40_000 }], discountable: true },
      { id: "cloth-part-4h", label: "의류 부분 렌탈 4시간 이하", detail: "부분 렌탈", prices: [{ label: "대인·소인", price: 20_000 }], discountable: false, discountLabel: "할인 적용 제외" },
      { id: "cloth-part-6h", label: "의류 부분 렌탈 4시간 초과", detail: "부분 렌탈", prices: [{ label: "대인·소인", price: 25_000 }], discountable: false, discountLabel: "할인 적용 제외" }
    ],
    protective: [
      { id: "helmet-4h", label: "헬멧 4시간 이하", prices: [{ label: "대인", price: 5_000 }, { label: "소인", price: 3_000 }], discountable: false, discountLabel: "할인 적용 제외" },
      { id: "helmet-6h", label: "헬멧 4시간 초과", prices: [{ label: "대인", price: 8_000 }, { label: "소인", price: 5_000 }], discountable: false, discountLabel: "할인 적용 제외" }
    ]
  },
  muju: {
    equipment: [
      { id: "eq-set-4h", label: "장비 풀세트 4시간", detail: "스키·보드 풀세트", prices: [{ label: "대인", price: 33_000 }, { label: "소인", price: 27_000 }], discountable: true },
      { id: "eq-set-6h", label: "장비 풀세트 6시간", detail: "스키·보드 풀세트", prices: [{ label: "대인", price: 38_000 }, { label: "소인", price: 30_000 }], discountable: true },
      { id: "ski-single-4h", label: "스키 단품 4시간", detail: "단품 렌탈", prices: [{ label: "대인", price: 21_000 }, { label: "소인", price: 18_000 }], discountable: true },
      { id: "ski-single-6h", label: "스키 단품 6시간", detail: "단품 렌탈", prices: [{ label: "대인", price: 25_000 }, { label: "소인", price: 22_000 }], discountable: true },
      { id: "board-single-4h", label: "보드 단품 4시간", detail: "단품 렌탈", prices: [{ label: "대인", price: 24_000 }, { label: "소인", price: 21_000 }], discountable: true },
      { id: "board-single-6h", label: "보드 단품 6시간", detail: "단품 렌탈", prices: [{ label: "대인", price: 28_000 }, { label: "소인", price: 25_000 }], discountable: true },
      { id: "boots-4h", label: "부츠 4시간", detail: "단품 렌탈", prices: [{ label: "대인", price: 12_000 }, { label: "소인", price: 10_000 }], discountable: true },
      { id: "boots-6h", label: "부츠 6시간", detail: "단품 렌탈", prices: [{ label: "대인", price: 14_000 }, { label: "소인", price: 12_000 }], discountable: true },
      { id: "pole-4h", label: "폴 4시간", detail: "단품 렌탈", prices: [{ label: "대인", price: 8_000 }, { label: "소인", price: 6_000 }], discountable: true },
      { id: "pole-6h", label: "폴 6시간", detail: "단품 렌탈", prices: [{ label: "대인", price: 10_000 }, { label: "소인", price: 8_000 }], discountable: true },
      { id: "deck-4h", label: "카빙플레이트 보드 데크 4시간", detail: "단품 렌탈", prices: [{ label: "대인", price: 22_000 }, { label: "소인", price: 18_000 }], discountable: true },
      { id: "deck-6h", label: "카빙플레이트 보드 데크 6시간", detail: "단품 렌탈", prices: [{ label: "대인", price: 25_000 }, { label: "소인", price: 20_000 }], discountable: true }
    ],
    clothing: [
      { id: "cloth-set-4h", label: "의류 세트 4시간", detail: "상·하의 세트", prices: [{ label: "대인·소인", price: 21_000 }], discountable: true },
      { id: "cloth-set-6h", label: "의류 세트 6시간", detail: "상·하의 세트", prices: [{ label: "대인·소인", price: 24_000 }], discountable: true },
      { id: "cloth-part-4h", label: "의류 단품 4시간", detail: "상의 또는 하의", prices: [{ label: "대인·소인", price: 10_000 }], discountable: true },
      { id: "cloth-part-6h", label: "의류 단품 6시간", detail: "상의 또는 하의", prices: [{ label: "대인·소인", price: 15_000 }], discountable: true }
    ],
    protective: [
      { id: "helmet", label: "헬멧 1일 1회", prices: [{ label: "대인·소인", price: 7_000 }], discountable: false, discountLabel: "할인 적용 제외" }
    ]
  },
  o2: {
    equipment: [
      {
        id: "eq-4h",
        label: "장비 렌탈 반일권",
        prices: [
          { label: "주중 대인", price: 24000 },
          { label: "주중 소인", price: 20000 },
          { label: "주말 대인", price: 26000 },
          { label: "주말 소인", price: 22000 }
        ],
        discountable: true
      },
      {
        id: "eq-full_day",
        label: "장비 렌탈 주간권",
        prices: [
          { label: "주중 대인", price: 31000 },
          { label: "주중 소인", price: 25000 },
          { label: "주말 대인", price: 33000 },
          { label: "주말 소인", price: 27000 }
        ],
        discountable: true
      },
      {
        id: "part-4h",
        label: "부분 렌탈 반일권 (플레이트/데크+부츠)",
        prices: [
          { label: "주중 대인", price: 13000 },
          { label: "주중 소인", price: 11000 },
          { label: "주말 대인", price: 14000 },
          { label: "주말 소인", price: 12000 }
        ],
        discountable: true,
        detail: "부분 렌탈이에요. 할인은 없어요."
      },
      {
        id: "part-full_day",
        label: "부분 렌탈 주간권 (플레이트/데크+부츠)",
        prices: [
          { label: "주중 대인", price: 16000 },
          { label: "주중 소인", price: 14000 },
          { label: "주말 대인", price: 17000 },
          { label: "주말 소인", price: 15000 }
        ],
        discountable: true,
        detail: "부분 렌탈이에요. 할인은 없어요."
      },
      {
        id: "pole-4h",
        label: "스키폴 반일권",
        prices: [{ label: "요금", price: 4000 }],
        discountable: true
      },
      {
        id: "pole-full_day",
        label: "스키폴 주간권",
        prices: [{ label: "요금", price: 7000 }],
        discountable: true
      }
    ],
    clothing: [
      {
        id: "cloth-4h",
        label: "의류 세트 반일권",
        prices: [
          { label: "일반", price: 21000 },
          { label: "할인가", price: 15000 }
        ],
        discountable: true
      },
      {
        id: "cloth-full_day",
        label: "의류 세트 주간권",
        prices: [
          { label: "일반", price: 26000 },
          { label: "할인가", price: 19000 }
        ],
        discountable: true
      }
    ],
    protective: []
  },
  yongpyong: {
    equipment: [
      { id: "eq-set-4h", label: "일반 스키·보드 세트 4시간", detail: "스키 플레이트+부츠 / 보드 데크+부츠", prices: [{ label: "대인", price: 44_000 }, { label: "소인", price: 39_000 }], discountable: true },
      { id: "eq-set-6h", label: "일반 스키·보드 세트 6시간", prices: [{ label: "대인", price: 49_000 }, { label: "소인", price: 44_000 }], discountable: true },
      { id: "eq-set-8h", label: "일반 스키·보드 세트 8시간", prices: [{ label: "대인", price: 54_000 }, { label: "소인", price: 49_000 }], discountable: true },
      { id: "eq-set-20h", label: "일반 스키·보드 세트 연일권(2일)", prices: [{ label: "대인", price: 108_000 }, { label: "소인", price: 98_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "eq-pro-4h", label: "고급 스키 세트 4시간", prices: [{ label: "대인", price: 67_000 }, { label: "소인", price: 60_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "eq-pro-6h", label: "고급 스키 세트 6시간", prices: [{ label: "대인", price: 70_000 }, { label: "소인", price: 63_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "eq-pro-8h", label: "고급 스키 세트 8시간", prices: [{ label: "대인", price: 73_000 }, { label: "소인", price: 66_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "eq-pro-20h", label: "고급 스키 세트 연일권(2일)", prices: [{ label: "대인", price: 146_000 }, { label: "소인", price: 132_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "part-plate", label: "스키 플레이트 · 보드 데크 8시간", detail: "부분 렌탈", prices: [{ label: "대인", price: 34_000 }, { label: "소인", price: 31_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "part-boots", label: "스키·보드 부츠 8시간", detail: "부분 렌탈", prices: [{ label: "대인", price: 29_000 }, { label: "소인", price: 26_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "part-poles", label: "폴 8시간", detail: "부분 렌탈", prices: [{ label: "대인", price: 16_000 }, { label: "소인", price: 14_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "part-pro-plate", label: "고급 스키 플레이트 8시간", detail: "고급 부분 렌탈", prices: [{ label: "대인", price: 43_000 }, { label: "소인", price: 40_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "part-pro-boots", label: "고급 스키 부츠 8시간", detail: "고급 부분 렌탈", prices: [{ label: "대인", price: 31_000 }, { label: "소인", price: 28_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "part-pro-poles", label: "고급 스키 폴 8시간", detail: "고급 부분 렌탈", prices: [{ label: "대인", price: 21_000 }, { label: "소인", price: 18_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" }
    ],
    clothing: [
      { id: "cloth-day", label: "주간 08:30~16:30", prices: [{ label: "한벌", price: 33_000 }, { label: "반벌", price: 22_000 }], discountable: false, discountLabel: "한벌은 자켓+바지, 반벌은 자켓 또는 바지예요" },
      { id: "cloth-day-night", label: "주간+야간 08:30~22:00", prices: [{ label: "한벌", price: 50_000 }, { label: "반벌", price: 38_000 }], discountable: false },
      { id: "cloth-half", label: "오전·오후·야간", detail: "오전 08:30~12:30 · 오후 12:30~16:30 · 야간 18:00~22:00", prices: [{ label: "한벌", price: 22_000 }, { label: "반벌", price: 17_000 }], discountable: false },
      { id: "cloth-afternoon-night", label: "오후+야간 12:30~22:00", prices: [{ label: "한벌", price: 33_000 }, { label: "반벌", price: 22_000 }], discountable: false },
      { id: "cloth-2d", label: "2일권", prices: [{ label: "한벌", price: 77_000 }, { label: "반벌", price: 50_000 }], discountable: false },
      { id: "cloth-3d", label: "3일권", prices: [{ label: "한벌", price: 83_000 }, { label: "반벌", price: 55_000 }], discountable: false },
      { id: "cloth-4d", label: "4일권", prices: [{ label: "한벌", price: 99_000 }, { label: "반벌", price: 65_000 }], discountable: false }
    ],
    protective: []
  },
  high1: {
    equipment: [
      { id: "eq-4h", label: "스키·보드 4시간", prices: [{ label: "요금", price: 28_000 }], discountable: true },
      { id: "eq-7h", label: "스키·보드 7시간", prices: [{ label: "요금", price: 38_000 }], discountable: true },
      { id: "eq-day", label: "스키·보드 종일권", prices: [{ label: "요금", price: 54_000 }], discountable: true },
      { id: "part-plate", label: "스키 플레이트", detail: "부분품 대여", prices: [{ label: "종일", price: 30_000 }, { label: "7시간", price: 20_000 }, { label: "4시간", price: 18_000 }], discountable: false },
      { id: "part-boots", label: "스키 부츠", detail: "부분품 대여", prices: [{ label: "종일", price: 24_000 }, { label: "7시간", price: 16_000 }, { label: "4시간", price: 14_000 }], discountable: false },
      { id: "part-poles", label: "폴", detail: "부분품 대여", prices: [{ label: "종일", price: 7_000 }, { label: "7시간", price: 5_000 }, { label: "4시간", price: 4_000 }], discountable: false },
      { id: "part-deck", label: "보드 데크", detail: "부분품 대여", prices: [{ label: "종일", price: 30_000 }, { label: "7시간", price: 20_000 }, { label: "4시간", price: 18_000 }], discountable: false },
      { id: "part-bboots", label: "보드 부츠", detail: "부분품 대여", prices: [{ label: "종일", price: 24_000 }, { label: "7시간", price: 16_000 }, { label: "4시간", price: 14_000 }], discountable: false }
    ],
    clothing: [],
    protective: []
  },
  wellihilli: {
    equipment: [
      { id: "eq-4h", label: "장비 풀세트 4시간", detail: "스키 또는 보드, 4H", prices: [{ label: "요금", price: 35_000 }], discountable: true },
      { id: "eq-7h", label: "장비 풀세트 7시간", detail: "7H", prices: [{ label: "요금", price: 40_000 }], discountable: true },
      { id: "eq-night", label: "장비 풀세트 야간권", detail: "3.5H", prices: [{ label: "요금", price: 30_000 }], discountable: true },
      { id: "eq-night-late", label: "장비 풀세트 야간심야권", detail: "5.5H", prices: [{ label: "요금", price: 30_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "eq-2d", label: "장비 풀세트 2일권", detail: "09:00~익일 주간", prices: [{ label: "요금", price: 67_000 }], discountable: false, discountLabel: "이미 할인된 요금이라 할인 대상에서 제외돼요" }
    ],
    clothing: [
      { id: "cloth-4h", label: "의류 세트 4시간", detail: "상의+하의", prices: [{ label: "회원", price: 22_000 }, { label: "일반", price: 25_000 }], discountable: false },
      { id: "cloth-7h", label: "의류 세트 7시간", detail: "상의+하의", prices: [{ label: "회원", price: 25_000 }, { label: "일반", price: 30_000 }], discountable: false },
      { id: "cloth-2d", label: "의류 세트 2일권", detail: "09:00~익일 주간", prices: [{ label: "회원", price: 38_000 }, { label: "일반", price: 45_000 }], discountable: false }
    ],
    protective: [
      { id: "helmet", label: "헬멧 일반", detail: "의류렌탈(직영)", prices: [{ label: "반일", price: 7_000 }, { label: "주간", price: 10_000 }], discountable: false },
      { id: "helmet-premium", label: "헬멧 프리미엄", detail: "UPDOWN(용품샵)", prices: [{ label: "반일", price: 10_000 }, { label: "주간", price: 13_000 }], discountable: false },
      { id: "shield", label: "헬멧 쉴드", prices: [{ label: "반일", price: 15_000 }, { label: "주간", price: 20_000 }], discountable: false },
      { id: "gloves", label: "장갑·고글", detail: "UPDOWN(용품샵)", prices: [{ label: "반일", price: 10_000 }, { label: "주간", price: 13_000 }], discountable: false },
      { id: "pads", label: "보호대(엉덩이+무릎 세트)", detail: "UPDOWN(용품샵)", prices: [{ label: "반일", price: 10_000 }, { label: "주간", price: 13_000 }], discountable: false }
    ]
  },
  oakvalley: {
    equipment: [
      { id: "eq-4h", label: "단일 오전·오후 4시간", detail: "오전 09:00~13:00 · 오후 13:30~17:00", prices: [{ label: "요금", price: 28_000 }], discountable: true },
      { id: "eq-night", label: "단일 야간", detail: "주중 18:30~22:00(3.5시간) · 주말 18:30~23:00(4.5시간)", prices: [{ label: "요금", price: 28_000 }], discountable: true },
      { id: "eq-day", label: "복합 주간 8시간", detail: "09:00~17:00", prices: [{ label: "요금", price: 35_000 }], discountable: true },
      { id: "eq-late", label: "복합 오야", detail: "주중 13:00~22:00(7.5시간) · 주말 13:00~23:00(9시간)", prices: [{ label: "요금", price: 35_000 }], discountable: true }
    ],
    clothing: [],
    protective: []
  },
  alpensia: {
    equipment: [
      { id: "eq-half", label: "오전·오후·야간권", detail: "오전 09:00~13:00 · 오후 13:00~17:00 · 야간 18:30~21:30", prices: [{ label: "대인", price: 32_000 }, { label: "소인", price: 26_000 }], discountable: true },
      { id: "eq-day", label: "주간권·후야권", detail: "주간 09:00~17:00(8시간) · 후야 13:00~17:00, 18:30~21:30(7시간)", prices: [{ label: "대인", price: 40_000 }, { label: "소인", price: 31_000 }], discountable: true },
      { id: "eq-full", label: "당일권", detail: "09:00~17:00, 18:30~21:30(11시간)", prices: [{ label: "대인", price: 50_000 }, { label: "소인", price: 40_000 }], discountable: true },
      { id: "part-half", label: "장비 부분품 반일권", detail: "대·소인 같은 요금", prices: [{ label: "요금", price: 12_000 }], discountable: false },
      { id: "part-day", label: "장비 부분품 주간권·후야권", prices: [{ label: "요금", price: 15_000 }], discountable: false },
      { id: "part-full", label: "장비 부분품 당일권", prices: [{ label: "요금", price: 22_000 }], discountable: false }
    ],
    clothing: [
      { id: "cloth-set", label: "의류 set(상+하)", detail: "대·소인 같은 요금", prices: [{ label: "반일", price: 20_000 }, { label: "주간·후야", price: 30_000 }, { label: "당일", price: 35_000 }], discountable: false },
      { id: "cloth-part", label: "의류 부분(상 또는 하)", prices: [{ label: "반일", price: 15_000 }, { label: "주간·후야", price: 20_000 }, { label: "당일", price: 25_000 }], discountable: false }
    ],
    protective: [
      { id: "helmet", label: "헬멧", detail: "당일권 · 대·소인 구분 없음", prices: [{ label: "요금", price: 5_000 }], discountable: false }
    ]
  },
  edenvalley: {
    equipment: [
      {
        id: "eq-1",
        label: "장비 렌탈 1타임",
        prices: [
          { label: "대인", price: 22000 },
          { label: "소인", price: 18000 }
        ],
        discountable: true
      },
      {
        id: "eq-2",
        label: "장비 렌탈 2타임",
        prices: [
          { label: "대인", price: 31000 },
          { label: "소인", price: 25000 }
        ],
        discountable: true
      }
    ],
    clothing: [
      {
        id: "cloth-1",
        label: "의류 세트 1타임",
        prices: [
          { label: "대인", price: 17000 },
          { label: "소인", price: 14000 }
        ],
        discountable: true
      },
      {
        id: "cloth-2",
        label: "의류 세트 2타임",
        prices: [
          { label: "대인", price: 24000 },
          { label: "소인", price: 19000 }
        ],
        discountable: true
      }
    ],
    protective: [
      { id: "helmet", label: "헬멧", prices: [{ label: "요금", price: 3000 }], discountable: true }
    ]
  },
  // 지산 공식 요금표 사진 기준 (2026-12-21 확인). 대인·소인 통합 요금.
  jisan: {
    equipment: [
      { id: "eq-2h", label: "장비 렌탈 2시간", prices: [{ label: "요금", price: 27_000 }], discountable: true },
      { id: "eq-3h", label: "장비 렌탈 3시간", prices: [{ label: "요금", price: 29_000 }], discountable: true },
      { id: "eq-4h", label: "장비 렌탈 4시간", prices: [{ label: "요금", price: 32_000 }], discountable: true },
      { id: "eq-6h", label: "장비 렌탈 6시간", prices: [{ label: "요금", price: 35_000 }], discountable: true },
      { id: "eq-part", label: "부분렌탈", prices: [{ label: "요금", price: 18_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" },
      { id: "eq-part-pole", label: "부분렌탈(폴)", prices: [{ label: "요금", price: 5_000 }], discountable: false, discountLabel: "할인 적용 여부는 공식 안내에 없어요" }
    ],
    clothing: [
      { id: "cloth-set-2h", label: "스키복 set 2시간", prices: [{ label: "요금", price: 20_000 }], discountable: false },
      { id: "cloth-set-4h", label: "스키복 set 4시간", detail: "3시간 의류 렌탈은 없어요", prices: [{ label: "요금", price: 25_000 }], discountable: false },
      { id: "cloth-set-6h", label: "스키복 set 6시간", prices: [{ label: "요금", price: 30_000 }], discountable: false },
      { id: "cloth-part-2h", label: "의류 부분 2시간", prices: [{ label: "요금", price: 15_000 }], discountable: false },
      { id: "cloth-part-4h", label: "의류 부분 4시간", prices: [{ label: "요금", price: 20_000 }], discountable: false },
      { id: "cloth-part-6h", label: "의류 부분 6시간", prices: [{ label: "요금", price: 25_000 }], discountable: false }
    ],
    protective: [
      { id: "protective-2h", label: "보호대·고글·헬멧 2시간", prices: [{ label: "요금", price: 5_000 }], discountable: false },
      { id: "protective-4h", label: "보호대·고글·헬멧 4시간", prices: [{ label: "요금", price: 7_000 }], discountable: false },
      { id: "protective-6h", label: "보호대·고글·헬멧 6시간", prices: [{ label: "요금", price: 10_000 }], discountable: false }
    ]
  }
} satisfies Record<string, OfficialRentalItems>;

/** 공식 요금표 한 칸의 금액. 없는 품목·라벨이면 잘못된 가격 대신 빌드·테스트에서 바로 실패한다. */
export function officialRentalPrice(resortId: keyof typeof officialRentalItems, itemId: string, priceLabel: string): number {
  const { equipment, clothing, protective }: OfficialRentalItems = officialRentalItems[resortId];
  const price = [...equipment, ...clothing, ...protective].find((item) => item.id === itemId)?.prices.find((entry) => entry.label === priceLabel)?.price;
  if (price === undefined) throw new Error(`공식 렌탈 요금이 없습니다: ${resortId} ${itemId} ${priceLabel}`);
  return price;
}
