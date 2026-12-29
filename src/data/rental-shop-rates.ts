import { CURRENT_SEASON, UPCOMING_SEASON } from "@/lib/constants";
import type { DayType, PriceConfidence, PriceSourceType, RentalPriceRule, RentalShop, TimeSlot } from "@/lib/types";

// 리조트별 외부 렌탈샵 26/27 요금표를 가격 규칙으로 바꾸는 공통 부분.
// 대표 가격은 상시 예약가다. 상시 예약가가 정상가보다 낮은 업체는 [예약가, 정상가]로 적는다.
// 개장 전까지만 파는 얼리버드·한정 특가는 대표 가격에 넣지 않고 메모로만 남긴다.

export type Price = number | readonly [price: number, listPrice: number];
// short: 짧은 리프트 시간권에 대응하는 대여, long: 긴 시간권에 대응하는 대여. 대응 시간권은 리조트마다 정한다.
export type Tier = { short: Price; long?: Price };
type TierKey = keyof Tier;

export type ShopRates = {
  shopId: string;
  sourceName: string;
  /** 출처 페이지가 확인되지 않은 경우(제공 사진 등) 비워 둔다. */
  sourceUrl?: string;
  /** 기본값 official_site. 제공 사진 기준이면 provided_photo. */
  sourceType?: PriceSourceType;
  confidence?: PriceConfidence;
  verificationNote: string;
  hours?: { short: string; long: string };
  /** 이용 시간과 관계없이 한 가격인 업체. short 가격을 모든 시간권에 쓴다. */
  anyTime?: boolean;
  equipment?: Tier;
  clothing?: Tier;
  /** 주말 요금이 따로 있는 업체. 이때 equipment·clothing은 주중 요금이다. */
  weekendEquipment?: Tier;
  weekendClothing?: Tier;
  /** 지난 시즌(25/26) 요금표만 확인한 업체. 26/27 방문일에는 참고가로 보여 준다. */
  referenceOnly?: boolean;
  /** 리프트권과 장비를 묶어서 파는 상품. 의류 포함 여부별로 여러 개면 배열로 적는다. */
  liftPackage?: LiftPackage | LiftPackage[];
  /** 업체의 대여 시간 구분이 리조트 기본값과 다른 경우. */
  slots?: Record<TierKey, readonly TimeSlot[]>;
  /** 금요일도 주말 요금을 받는 업체. */
  fridayAsWeekend?: boolean;
  /** 업체가 파는 장비+의류 묶음상품. 장비·의류를 따로 빌리는 합계와 함께 보여 준다. 시간 구분마다 가격이 다르면 배열로 나눠 적는다. */
  bundle?: ShopBundle | ShopBundle[];
  helmet?: Tier;
  goggles?: Tier;
  protective?: Tier;
  /** 보호장구 요금이 범위로 안내된 경우의 상한. */
  accessoryMax?: number;
  /** 방문 기간에 따라 리프트권 가격이 다르면 기간별로 나눠 적는다. */
  lift?: ShopLift | ShopLift[];
  checkedAt?: string;
  memo?: string;
};

// 렌탈샵이 파는 리프트권 할인가(주중=월~금). 심야권은 트립에서 고를 수 없어 메모로만 남긴다.
export type ShopLift = {
  sourceUrl?: string;
  /** 25/26 요금표만 확인해 26/27에는 참고가로 보여 주는 경우. */
  reference?: boolean;
  /** 가격 조건이 붙는 경우 상품명에 함께 보여 줄 말. */
  condition?: string;
  /** 장비와 의류를 모두 빌려야 받는 가격. */
  requiresFullRental?: boolean;
  period?: { key: string; label: string; validFrom: string; validTo: string };
  memo: string;
  prices: Array<{ timeSlot: TimeSlot; weekday: Price; weekend: Price; childWeekday?: Price; childWeekend?: Price }>;
};

export type ShopBundle = {
  /** 한 업체에 묶음상품이 여러 개일 때 규칙 id를 나누는 말. */
  key?: string;
  label: string;
  memo: string;
  weekday: Price;
  weekend: Price;
  /** 일부 시간권에만 파는 경우. */
  tiers?: TierKey[];
};

export type LiftPackage = {
  /** 한 업체에 묶음상품이 여러 개일 때 규칙 id를 나누는 말. */
  key?: string;
  includesClothing: boolean;
  memo: string;
  period?: { label: string; validFrom: string; validTo: string };
  prices: Array<{ timeSlot: TimeSlot; weekday?: Price; weekend?: Price; childWeekday?: Price; childWeekend?: Price }>;
};

export const flat = (price: Price): Tier => ({ short: price, long: price });

function priceFields(price: Price) {
  const [representativePrice, listPrice] = typeof price === "number" ? [price, undefined] : price;
  return { representativePrice, priceMin: representativePrice, priceMax: representativePrice, listPrice };
}

function sumPrices(left: Price, right: Price): Price {
  const a = priceFields(left);
  const b = priceFields(right);
  const total = a.representativePrice + b.representativePrice;
  if (a.listPrice === undefined && b.listPrice === undefined) return total;
  return [total, (a.listPrice ?? a.representativePrice) + (b.listPrice ?? b.representativePrice)];
}

type DayVariant = { dayType: DayType; excludesFriday?: boolean; weekend: boolean; label: string };

// 요금이 요일과 무관하면 하나, 주말 요금이 따로 있으면 주중·주말(금요일 주말인 업체는 금요일까지)로 나눈다.
function dayVariants(shop: ShopRates): DayVariant[] {
  if (!shop.weekendEquipment && !shop.weekendClothing) return [{ dayType: "all", weekend: false, label: "" }];
  if (shop.fridayAsWeekend) return [
    { dayType: "weekday", excludesFriday: true, weekend: false, label: "월~목" },
    { dayType: "friday", weekend: true, label: "금요일" },
    { dayType: "weekend", weekend: true, label: "주말" }
  ];
  return [
    { dayType: "weekday", weekend: false, label: "주중" },
    { dayType: "weekend", weekend: true, label: "주말" }
  ];
}

type Config = {
  resortId: string;
  checkedAt: string;
  slots: Record<TierKey, readonly TimeSlot[]>;
  shops: ShopRates[];
};

function rulesForShop(shop: ShopRates, config: Config): RentalPriceRule[] {
  const seasonKey = shop.referenceOnly ? "25-26" : "26-27";
  const common = {
    rentalShopId: shop.shopId,
    resortId: config.resortId,
    providerType: "external_shop" as const,
    season: shop.referenceOnly ? CURRENT_SEASON : UPCOMING_SEASON,
    validFrom: shop.referenceOnly ? "2025-12-01" : "2026-11-01",
    validTo: shop.referenceOnly ? "2026-03-31" : "2027-03-31",
    dayType: "all" as DayType,
    ageGroup: "adult" as const,
    sourceType: shop.sourceType ?? ("official_site" as const),
    sourceName: shop.sourceName,
    sourceUrl: shop.sourceUrl,
    bookingUrl: shop.sourceUrl,
    confidence: shop.confidence ?? ("confirmed" as const),
    lastCheckedAt: shop.checkedAt ?? config.checkedAt,
    verifiedByHuman: shop.confidence !== "estimated",
    verificationNote: shop.verificationNote
  };
  const slots: Array<[TierKey, TimeSlot]> = shop.anyTime
    ? [["short", "all"]]
    : (["short", "long"] as const).flatMap(tier => (shop.slots ?? config.slots)[tier].map((timeSlot): [TierKey, TimeSlot] => [tier, timeSlot]));

  const rentalRules = slots.flatMap(([tier, timeSlot]) => {
    const hours = shop.anyTime ? "" : shop.hours?.[tier] ?? (tier === "short" ? "4시간" : "6시간");
    const named = (...parts: string[]) => parts.filter(Boolean).join(" ");
    const rule = (key: string, itemType: RentalPriceRule["itemType"], label: string, price: Price, extra: Partial<RentalPriceRule> = {}): RentalPriceRule => ({
      ...common,
      ...priceFields(price),
      id: `${shop.shopId}-${key}-${timeSlot}-${seasonKey}`,
      itemType,
      rideType: "all",
      timeSlot,
      label: named(label, hours),
      memo: shop.memo,
      ...extra
    });
    const dayRentalRules = dayVariants(shop).flatMap(({ dayType, excludesFriday, weekend, label: day }) => {
      const equipment = ((weekend ? shop.weekendEquipment : undefined) ?? shop.equipment)?.[tier];
      const clothing = ((weekend ? shop.weekendClothing : undefined) ?? shop.clothing)?.[tier];
      const suffix = dayType === "all" ? "" : `-${dayType}`;
      const dayRule = (key: string, itemType: RentalPriceRule["itemType"], label: string, price: Price, extra: Partial<RentalPriceRule> = {}) =>
        rule(`${key}${suffix}`, itemType, label, price, { dayType, excludesFriday, label: named(label, hours, day), ...extra });
      return [
        ...(equipment === undefined ? [] : [
          dayRule("equipment-ski", "equipment", "스키 장비 렌탈", equipment, { rideType: "ski" }),
          dayRule("equipment-snowboard", "equipment", "보드 장비 렌탈", equipment, { rideType: "snowboard" })
        ]),
        // 의류 요금이 요일과 무관하면 아래에서 한 번만 만든다.
        ...(clothing === undefined || !shop.weekendClothing ? [] : [dayRule("clothing", "clothing", "의류 세트 렌탈", clothing)]),
        ...(equipment === undefined || clothing === undefined ? [] : [
          dayRule("separate-sum", "equipment_clothing_package", "장비·의류 별도 대여 합산", sumPrices(equipment, clothing), { memo: `묶음상품이 아니라 장비와 의류를 각각 빌릴 때의 합계.${shop.memo ? ` ${shop.memo}` : ""}` })
        ])
      ];
    });
    const clothing = shop.weekendClothing ? undefined : shop.clothing?.[tier];
    const bundles = shop.bundle === undefined ? [] : Array.isArray(shop.bundle) ? shop.bundle : [shop.bundle];
    const bundleRules = bundles
      .filter(bundle => !bundle.tiers || bundle.tiers.includes(tier))
      .flatMap(bundle => (["weekday", "weekend"] as const).map(dayType =>
        rule(`package${bundle.key ? `-${bundle.key}` : ""}-${dayType}`, "equipment_clothing_package", bundle.label, bundle[dayType], { dayType, label: `${bundle.label}${dayType === "weekend" ? " 주말" : " 주중"}`, memo: bundle.memo })
      ));
    const accessories = ([["helmet", "helmet", "헬멧 렌탈"], ["goggles", "goggles", "고글 렌탈"], ["protective", "protective_gear", "보호대 렌탈"]] as const)
      .flatMap(([field, itemType, label]) => {
        const price = shop[field]?.[tier];
        if (price === undefined) return [];
        return [rule(field, itemType, label, price, shop.accessoryMax ? { priceMax: shop.accessoryMax } : {})];
      });

    return [
      ...dayRentalRules,
      ...(clothing === undefined ? [] : [rule("clothing", "clothing", "의류 세트 렌탈", clothing)]),
      ...bundleRules,
      ...accessories
    ];
  });

  const lifts = shop.lift === undefined ? [] : Array.isArray(shop.lift) ? shop.lift : [shop.lift];
  const liftRules = lifts.flatMap(lift => lift.prices.flatMap(({ timeSlot, ...prices }) => (["weekday", "weekend"] as const).map((dayType): RentalPriceRule => {
    const childPrice = dayType === "weekday" ? prices.childWeekday : prices.childWeekend;
    const childFields = childPrice === undefined ? {} : {
      childPrice: priceFields(childPrice).representativePrice,
      childListPrice: priceFields(childPrice).listPrice
    };
    return {
      ...common,
      ...priceFields(prices[dayType]),
      ...childFields,
      id: `${shop.shopId}-lift-${timeSlot}-${dayType}${lift.period ? `-${lift.period.key}` : ""}${lift.requiresFullRental ? "-full" : ""}-${seasonKey}`,
      requiresFullRental: lift.requiresFullRental,
      itemType: "lift_ticket",
      rideType: "all",
      ageGroup: "all",
      timeSlot,
      dayType,
      validFrom: lift.period?.validFrom ?? common.validFrom,
      validTo: lift.period?.validTo ?? common.validTo,
      label: `리프트권 ${timeSlot.replace("h", "시간")} ${dayType === "weekday" ? "주중" : "주말"}${lift.period ? ` ${lift.period.label}` : ""}${lift.condition ? ` (${lift.condition})` : ""}${lift.reference ? " · 25/26 참고가" : ""}`,
      sourceUrl: lift.sourceUrl ?? shop.sourceUrl,
      bookingUrl: lift.sourceUrl ?? shop.sourceUrl,
      confidence: lift.reference ? "estimated" : common.confidence,
      verifiedByHuman: lift.reference ? false : common.verifiedByHuman,
      referenceSeason: lift.reference ? CURRENT_SEASON : undefined,
      memo: lift.memo
    };
  })));

  const packs = shop.liftPackage === undefined ? [] : Array.isArray(shop.liftPackage) ? shop.liftPackage : [shop.liftPackage];
  const packageRules = packs.flatMap(pack => pack.prices.flatMap(({ timeSlot, ...prices }) => (["weekday", "weekend"] as const).flatMap((dayType): RentalPriceRule[] => {
    const price = prices[dayType];
    if (price === undefined) return [];
    const childPrice = dayType === "weekday" ? prices.childWeekday : prices.childWeekend;
    const childFields = childPrice === undefined ? {} : {
      childPrice: priceFields(childPrice).representativePrice,
      childListPrice: priceFields(childPrice).listPrice
    };
    const parts = pack.includesClothing ? "리프트권+장비+의류" : "리프트권+장비";
    return [{
      ...common,
      ...priceFields(price),
      ...childFields,
      id: `${shop.shopId}-lift-package-${timeSlot}-${dayType}${pack.key ? `-${pack.key}` : ""}-${seasonKey}`,
      itemType: "lift_equipment_package",
      includesClothing: pack.includesClothing,
      rideType: "all",
      timeSlot,
      dayType,
      validFrom: pack.period?.validFrom ?? common.validFrom,
      validTo: pack.period?.validTo ?? common.validTo,
      label: `${parts} 묶음 ${timeSlot.replace("h", "시간")} ${dayType === "weekday" ? "주중" : "주말"}${pack.period ? ` ${pack.period.label}` : ""}`,
      memo: pack.memo
    }];
  })));

  return [...rentalRules, ...liftRules, ...packageRules];
}

export function buildShopRentalRules(config: Config) {
  return config.shops.flatMap(shop => rulesForShop(shop, config));
}

export type ShopUpdate = Partial<Omit<RentalShop, "id" | "resortId">>;

/** 26/27 가격을 확인한 업체의 목록 정보. */
export const verifiedShop = (checkedAt: string) => (serviceNote: string, update: ShopUpdate = {}): ShopUpdate => ({
  dataStatus: "verified_26_27",
  serviceNote,
  lastCheckedAt: checkedAt,
  ...update
});
