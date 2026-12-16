import type { RentalPriceRule, RideType, TimeSlot } from "@/lib/types";
import { optionAppliesToDay } from "@/lib/trip-ski-plan";

/**
 * 트립 렌탈 슬롯. 한 샵 안에서만 담는다(샵을 섞지 않는다).
 * 장비 슬롯은 풀세트만, 의류·헬멧·고글·보호대는 각 슬롯의 확정 규칙을 쓴다.
 */
export const rentalSlotKinds = ["equipment", "clothing", "helmet", "goggles", "protective_gear"] as const;
export type RentalSlotKind = (typeof rentalSlotKinds)[number];

export const rentalSlotKindLabels: Record<RentalSlotKind, string> = {
  equipment: "장비 풀세트",
  clothing: "의류",
  helmet: "헬멧",
  goggles: "고글",
  protective_gear: "보호대"
};

/** 장비·의류 외에 따로 담는 추가 슬롯. */
export const accessorySlotKinds = ["helmet", "goggles", "protective_gear"] as const;

/**
 * 장비 풀세트 규칙만 남긴다. 단품(스키폴·단품 부츠 등)은 시간권 없이 단일
 * 가격(timeSlot "all")으로 팔리고, 풀세트는 시간권별로 판다. 시간권이 있는
 * 규칙이 있으면 그중에서만 고르고, 없을 때만 "all" 규칙을 쓴다(시간권 구분이
 * 없는 풀세트 요금표를 가진 샵이 있다). 2026-12-16 전수 확인: 시간권 규칙과
 * "all" 규칙을 함께 가진 샵은 용평스키존 1곳뿐이고, 그 "all" 규칙 3개가 단품
 * 전부였다. "all" 규칙만 가진 11곳 샵의 규칙은 전부 풀세트 라벨이다.
 * 가이드 시작가(`src/lib/guides.ts`)와 같은 신호를 쓴다.
 */
export function filterFullSetEquipmentRules(rules: RentalPriceRule[]): RentalPriceRule[] {
  const timed = rules.filter((rule) => rule.timeSlot && rule.timeSlot !== "all");
  return timed.length ? timed : rules;
}

/** 장비 슬롯에 고를 수 있는 규칙인지: 샵의 장비 규칙 중 풀세트 규칙에 속하는지. */
export function isFullSetEquipmentOption(
  shopEquipmentRules: RentalPriceRule[],
  optionId: string,
  rideType: RideType
): boolean {
  const pool = filterFullSetEquipmentRules(
    shopEquipmentRules.filter(
      (rule) => rule.itemType === "equipment" && (rule.rideType === "all" || rideType === "both" || rule.rideType === rideType)
    )
  );
  return pool.some((rule) => rule.id === optionId);
}

export type ShopSlotAvailability = {
  kind: RentalSlotKind;
  label: string;
  /** 해당 슬롯의 확정 규칙 중 가장 싼 1인 가격. 확정 가격이 없으면 null. */
  cheapestPrice: number | null;
  ruleLabel: string | null;
  /** 가장 싼 확정 규칙의 id. 확정 가격이 없으면 null. 샵 확정 때 미리 채울 때 쓴다. */
  ruleId: string | null;
};

/**
 * 샵 하나의 확정 규칙에서 슬롯별 가장 싼 가격. 장비는 풀세트만 본다.
 * 날짜·이용 시간 조건은 여기서 보지 않는다(지도 카드용 샵 단위 정보).
 * 가격 정보가 없는 슬롯은 cheapestPrice null로, "없는 것"으로 표시한다.
 */
export function getShopSlotAvailability(options: RentalPriceRule[]): ShopSlotAvailability[] {
  return rentalSlotKinds.map((kind) => {
    const pool =
      kind === "equipment"
        ? filterFullSetEquipmentRules(options.filter((rule) => rule.itemType === "equipment"))
        : options.filter((rule) => rule.itemType === kind);
    const priced = pool.filter((rule) => (rule.representativePrice ?? rule.priceMin) !== undefined);
    const best = priced.reduce<RentalPriceRule | undefined>(
      (min, rule) =>
        (rule.representativePrice ?? rule.priceMin ?? Infinity) < (min?.representativePrice ?? min?.priceMin ?? Infinity) ? rule : min,
      undefined
    );
    return {
      kind,
      label: rentalSlotKindLabels[kind],
      cheapestPrice: best ? (best.representativePrice ?? best.priceMin ?? null) : null,
      ruleLabel: best?.label ?? null,
      ruleId: best?.id ?? null
    };
  });
}

/** 추가 슬롯 종류. */
export type AccessorySlotKind = (typeof accessorySlotKinds)[number];

const accessoryPriceOf = (rule: RentalPriceRule) => rule.representativePrice ?? rule.priceMin ?? 0;

/**
 * 그 날짜에 쓸 수 있는 가장 싼 추가 슬롯 규칙. 날짜 조건에 맞는 규칙이
 * 없으면 null. 샵 선택 화면의 총액과 샵 확정 때 미리 채울 규칙을 정할 때 쓴다.
 */
export function cheapestAccessoryRuleForDay(
  options: RentalPriceRule[],
  kind: AccessorySlotKind,
  day: { date: string; timeSlot: TimeSlot }
): RentalPriceRule | null {
  return options
    .filter((rule) => rule.itemType === kind && accessoryPriceOf(rule) > 0 && optionAppliesToDay(rule, day))
    .sort((left, right) => accessoryPriceOf(left) - accessoryPriceOf(right))[0] ?? null;
}

/** 고른 추가 슬롯 종류들의 1인 추가 금액을 날짜별로 합산해 종류별로 낸다. */
export function accessoryAddonByKind(
  options: RentalPriceRule[],
  days: Array<{ date: string; timeSlot: TimeSlot }>,
  kinds: AccessorySlotKind[]
): Array<{ kind: AccessorySlotKind; label: string; amount: number }> {
  return kinds
    .map((kind) => ({
      kind,
      label: rentalSlotKindLabels[kind],
      amount: days.reduce((sum, day) => {
        const rule = cheapestAccessoryRuleForDay(options, kind, day);
        return sum + (rule ? accessoryPriceOf(rule) : 0);
      }, 0)
    }))
    .filter((row) => row.amount > 0);
}

/**
 * 샵 확정 때 고른 추가 슬롯 규칙 id들을 날짜에 맞게 옮긴다. 같은 규칙이 그
 * 날짜에 쓸 수 있으면 그대로 쓰고, 아니면 같은 종류 중 그 날짜에 쓸 수 있는
 * 가장 싼 규칙으로 바꾸고, 없으면 그 날짜에서는 뺀다.
 */
export function accessoryIdsForDay(
  options: RentalPriceRule[],
  selectedIds: string[],
  day: { date: string; timeSlot: TimeSlot }
): string[] {
  const byId = new Map(options.map((option) => [option.id, option]));
  const out: string[] = [];
  for (const id of selectedIds) {
    const source = byId.get(id);
    if (!source || !(accessorySlotKinds as readonly string[]).includes(source.itemType)) continue;
    if (optionAppliesToDay(source, day)) {
      out.push(source.id);
      continue;
    }
    const fallback = cheapestAccessoryRuleForDay(options, source.itemType as AccessorySlotKind, day);
    if (fallback) out.push(fallback.id);
  }
  return [...new Set(out)];
}
