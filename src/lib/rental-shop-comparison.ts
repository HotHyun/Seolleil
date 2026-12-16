import { resolveLiftPrice } from "@/lib/pricing";
import { isSeparateRentalSum } from "@/lib/rental-comparison";
import { filterFullSetEquipmentRules } from "@/lib/rental-slots";
import { ruleForDate } from "@/lib/season-fallback";
import { optionAppliesToDay, type SkiDayPlan } from "@/lib/trip-ski-plan";
import type { PriceConfidence, RentalPriceRule, RentalShop, RideType } from "@/lib/types";

export type ComparisonGroup = { shop: RentalShop; options: RentalPriceRule[] };
export type ComparisonDay = Pick<SkiDayPlan, "date" | "timeSlot">;
export type OfficialLiftResolver = (timeSlot: SkiDayPlan["timeSlot"], date: string) => { price: number; confidence: PriceConfidence; reference: boolean } | null;

export type ComparisonContext = {
  rideType: RideType;
  needsEquipment: boolean;
  needsClothing: boolean;
  // 공식 리조트 리프트권 1인 가격. 기본값은 요금표(resolveLiftPrice)이고, 테스트에서는 바꿔 끼운다.
  officialLift?: OfficialLiftResolver;
};

export type MissingPart = "lift" | "equipment" | "clothing";

// 한 샵에서 한 날짜를 가장 싸게 채웠을 때의 기본 구성과 1인 금액.
export type ShopDayPick = {
  date: string;
  equipmentOptionId: string | null;
  clothingOptionId: string | null;
  packageOptionId: string | null;
  // 렌탈샵 할인권을 쓸 때만 값이 있고, 공식권이 더 싸거나 같으면 null.
  liftTicketOptionId: string | null;
  lift: number | null;
  liftSource: "shop" | "official" | "package" | null;
  rental: number | null;
  // 렌탈 내역(1인). 쓰지 않은 항목은 0, 가격을 알 수 없으면 rental과 함께 null이다.
  equipment: number;
  clothing: number;
  bundle: number;
  // 리프트권이 포함된 묶음상품 금액. 이때 lift는 0이다.
  liftBundle: number;
  // 고른 묶음상품에 의류가 들어 있는지.
  liftBundleHasClothing: boolean;
  // 같은 항목의 정상가. 정상가가 따로 없으면 대표 가격과 같다.
  listLift: number;
  listEquipment: number;
  listClothing: number;
  listBundle: number;
  listLiftBundle: number;
  missing: MissingPart[];
  confidence: PriceConfidence;
  reference: boolean;
};

export type ShopSavings = {
  perPerson: number;
  total: number;
  // 공식 구성 대비 비율(%). 음수면 공식보다 비싸다.
  rate: number | null;
  basis: "all" | "lift_only" | "rental_only";
};

export type ShopComparison = {
  shopId: string;
  isOfficial: boolean;
  complete: boolean;
  missing: MissingPart[];
  picks: ShopDayPick[];
  lift: number | null;
  rental: number | null;
  // 모든 날짜 합산 렌탈 내역(1인).
  equipment: number;
  clothing: number;
  bundle: number;
  liftBundle: number;
  liftBundleHasClothing: boolean;
  listLift: number;
  listEquipment: number;
  listClothing: number;
  listBundle: number;
  listLiftBundle: number;
  perPerson: number | null;
  total: number | null;
  savings: ShopSavings | null;
  usesShopLift: boolean;
  confidence: PriceConfidence;
  reference: boolean;
};

export type ComparisonBaseline = { lift: number | null; rental: number | null; perPerson: number | null; shopId: string | null };

export function isOfficialRentalShop(shop: Pick<RentalShop, "id">) {
  return shop.id.endsWith("official-rental");
}

const priceOf = (option: RentalPriceRule) => option.representativePrice ?? option.priceMin ?? 0;
const listPriceOf = (option: RentalPriceRule) => option.listPrice ?? priceOf(option);

const confidenceRank: Record<PriceConfidence, number> = { confirmed: 0, phone_confirmed: 1, estimated: 2, unavailable: 3 };
const worst = (values: PriceConfidence[]) => values.reduce<PriceConfidence>((current, value) => confidenceRank[value] > confidenceRank[current] ? value : current, "confirmed");

function defaultOfficialLift(resortId: string): OfficialLiftResolver {
  return (timeSlot, date) => {
    const rule = resolveLiftPrice(resortId, timeSlot, date);
    if (!rule || rule.confidence === "unavailable") return null;
    const price = "adultPrice" in rule ? rule.adultPrice ?? rule.priceMin : rule.priceMin;
    return price ? { price, confidence: rule.confidence, reference: rule.referenceSeason !== undefined } : null;
  };
}

function rideTypeMatches(option: RentalPriceRule, rideType: RideType) {
  return !option.rideType || option.rideType === "all" || rideType === "both" || option.rideType === rideType;
}

const cheapest = (options: RentalPriceRule[]) => options.filter(option => priceOf(option) > 0).sort((left, right) => priceOf(left) - priceOf(right))[0];

// 샵 하나가 한 날짜에 가장 싸게 채우는 기본 구성(장비·의류 또는 패키지, 리프트권)을 고른다.
export function pickShopDay(group: ComparisonGroup, day: ComparisonDay, context: ComparisonContext): ShopDayPick {
  const official = (context.officialLift ?? defaultOfficialLift(group.shop.resortId))(day.timeSlot, day.date);
  const applicable = group.options
    .filter(option => option.ageGroup !== "child" && optionAppliesToDay(option, day))
    .map(option => ruleForDate(option, day.date));
  const missing: MissingPart[] = [];
  let confidences: PriceConfidence[] = [];
  let reference = false;
  const track = (option: RentalPriceRule) => { confidences.push(option.confidence); if (option.referenceSeason !== undefined) reference = true; };

  // 장비 슬롯은 풀세트만: 단품(스키폴·단품 부츠)이 가장 싸다고 골라지지
  // 않게, 날짜 조건을 보기 전에 샵의 장비 규칙에서 풀세트만 남긴다.
  const fullSetEquipment = filterFullSetEquipmentRules(
    group.options.filter((option) => option.itemType === "equipment" && rideTypeMatches(option, context.rideType))
  );
  const equipment = cheapest(
    fullSetEquipment
      .filter((option) => option.ageGroup !== "child" && optionAppliesToDay(option, day))
      .map((option) => ruleForDate(option, day.date))
  );
  const clothing = cheapest(applicable.filter(option => option.itemType === "clothing"));
  const bundle = cheapest(applicable.filter(option => option.itemType === "equipment_clothing_package"));

  let equipmentOptionId: string | null = null;
  let clothingOptionId: string | null = null;
  let packageOptionId: string | null = null;
  let rental: number | null = 0;
  let equipmentPrice = 0;
  let clothingPrice = 0;
  let bundlePrice = 0;
  let listEquipment = 0;
  let listClothing = 0;
  let listBundle = 0;
  if (context.needsEquipment && context.needsClothing) {
    const separate = equipment && clothing ? priceOf(equipment) + priceOf(clothing) : null;
    const bundled = bundle ? priceOf(bundle) : null;
    // 값이 같은 "따로 빌린 합계"는 패키지로 부르지 않고 장비·의류 두 항목으로 보여 준다.
    if (bundled !== null && (separate === null || bundled < separate || (bundled === separate && !isSeparateRentalSum(bundle!)))) {
      packageOptionId = bundle!.id; rental = bundled; bundlePrice = bundled; listBundle = listPriceOf(bundle!); track(bundle!);
    } else if (separate !== null) {
      equipmentOptionId = equipment!.id; clothingOptionId = clothing!.id; rental = separate; equipmentPrice = priceOf(equipment!); clothingPrice = priceOf(clothing!); listEquipment = listPriceOf(equipment!); listClothing = listPriceOf(clothing!); track(equipment!); track(clothing!);
    } else {
      rental = null;
      if (!equipment) missing.push("equipment");
      if (!clothing) missing.push("clothing");
    }
  } else if (context.needsEquipment) {
    if (equipment) { equipmentOptionId = equipment.id; rental = priceOf(equipment); equipmentPrice = rental; listEquipment = listPriceOf(equipment); track(equipment); } else { rental = null; missing.push("equipment"); }
  } else if (context.needsClothing) {
    if (clothing) { clothingOptionId = clothing.id; rental = priceOf(clothing); clothingPrice = rental; listClothing = listPriceOf(clothing); track(clothing); } else { rental = null; missing.push("clothing"); }
  }

  const fullRental = context.needsEquipment && context.needsClothing;
  const discount = cheapest(applicable.filter(option => option.itemType === "lift_ticket" && (!option.requiresFullRental || fullRental)));
  let lift: number | null = null;
  let liftSource: ShopDayPick["liftSource"] = null;
  let liftTicketOptionId: string | null = null;
  let listLift = 0;
  if (discount && (!official || priceOf(discount) < official.price)) {
    lift = priceOf(discount); liftSource = "shop"; liftTicketOptionId = discount.id; listLift = listPriceOf(discount); track(discount);
  } else if (official) {
    lift = official.price; listLift = official.price; liftSource = "official"; confidences.push(official.confidence); if (official.reference) reference = true;
  } else {
    missing.push("lift");
  }

  const separate: ShopDayPick = { date: day.date, equipmentOptionId, clothingOptionId, packageOptionId, liftTicketOptionId, lift, liftSource, rental, equipment: equipmentPrice, clothing: clothingPrice, bundle: bundlePrice, liftBundle: 0, liftBundleHasClothing: false, listLift, listEquipment, listClothing, listBundle, listLiftBundle: 0, missing, confidence: confidences.length ? worst(confidences) : "unavailable", reference };

  // 리프트권+장비 묶음상품(의류가 없으면 따로 빌린 값을 더한다)이 따로 사는 것보다 쌀 때만 고른다.
  if (!context.needsEquipment) return separate;
  const liftPackages = applicable.filter(option => option.itemType === "lift_equipment_package" && priceOf(option) > 0);
  // 업체가 의류까지 넣은 묶음상품을 따로 팔면 그 값을 쓰고, 의류 없는 묶음에 의류를 더해 만들지 않는다.
  const sellsClothingPackage = liftPackages.some(option => option.includesClothing);
  const liftPackage = liftPackages
    .map(option => {
      const extra = context.needsClothing && !option.includesClothing && !sellsClothingPackage ? clothing : undefined;
      const usable = !context.needsClothing || option.includesClothing || Boolean(extra);
      return { option, extra, total: usable ? priceOf(option) + (extra ? priceOf(extra) : 0) : Number.POSITIVE_INFINITY };
    })
    .filter(candidate => Number.isFinite(candidate.total))
    .sort((left, right) => left.total - right.total)[0];
  if (!liftPackage || (lift !== null && rental !== null && lift + rental <= liftPackage.total)) return separate;

  confidences = [];
  reference = false;
  track(liftPackage.option);
  if (liftPackage.extra) track(liftPackage.extra);
  return {
    date: day.date,
    equipmentOptionId: null,
    clothingOptionId: liftPackage.extra?.id ?? null,
    packageOptionId: liftPackage.option.id,
    liftTicketOptionId: null,
    lift: 0,
    liftSource: "package",
    rental: liftPackage.total,
    equipment: 0,
    clothing: liftPackage.extra ? priceOf(liftPackage.extra) : 0,
    bundle: 0,
    liftBundle: priceOf(liftPackage.option),
    liftBundleHasClothing: Boolean(liftPackage.option.includesClothing),
    listLift: 0,
    listEquipment: 0,
    listClothing: liftPackage.extra ? listPriceOf(liftPackage.extra) : 0,
    listBundle: 0,
    listLiftBundle: listPriceOf(liftPackage.option),
    missing: [],
    confidence: worst(confidences),
    reference
  };
}

function sumOrNull(values: Array<number | null>) {
  return values.some(value => value === null) ? null : values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
}

function savingsFor(result: Pick<ShopComparison, "lift" | "rental" | "liftBundle">, baseline: ComparisonBaseline, context: ComparisonContext, people: number): ShopSavings | null {
  const rentalNeeded = context.needsEquipment || context.needsClothing;
  const liftComparable = result.lift !== null && baseline.lift !== null;
  const rentalComparable = rentalNeeded && result.rental !== null && baseline.rental !== null;
  if (!liftComparable && !rentalComparable) return null;
  // 리프트권이 포함된 묶음상품은 공식 리프트권과 렌탈을 모두 알아야 비교할 수 있다.
  if (result.liftBundle > 0 && !(liftComparable && rentalComparable)) return null;
  const saved = (liftComparable ? baseline.lift! - result.lift! : 0) + (rentalComparable ? baseline.rental! - result.rental! : 0);
  const base = (liftComparable ? baseline.lift! : 0) + (rentalComparable ? baseline.rental! : 0);
  return {
    perPerson: saved,
    total: saved * people,
    rate: base > 0 ? Math.round((saved / base) * 100) : null,
    basis: liftComparable ? (rentalComparable ? "all" : "lift_only") : "rental_only"
  };
}

// 모든 스키 날짜를 합산해 샵마다 "리프트권 + 장비·의류" 총액과, 공식 리프트권·공식 렌탈 구성 대비 절약액을 구한다.
export function compareRentalShops(groups: ComparisonGroup[], days: ComparisonDay[], peopleCount: number, context: ComparisonContext) {
  const people = Math.max(1, peopleCount);
  const resortId = groups[0]?.shop.resortId ?? "";
  const resolver = context.officialLift ?? defaultOfficialLift(resortId);
  const ctx: ComparisonContext = { ...context, officialLift: resolver };

  const officialGroup = groups.find(({ shop }) => isOfficialRentalShop(shop));
  const officialRental = officialGroup ? sumOrNull(days.map(day => pickShopDay(officialGroup, day, ctx).rental)) : null;
  const baselineLift = sumOrNull(days.map(day => resolver(day.timeSlot, day.date)?.price ?? null));
  const baselineRental = context.needsEquipment || context.needsClothing ? officialRental : 0;
  const baseline: ComparisonBaseline = {
    lift: baselineLift,
    rental: baselineRental,
    perPerson: baselineLift !== null && baselineRental !== null ? baselineLift + baselineRental : null,
    shopId: officialGroup?.shop.id ?? null
  };

  const results = groups.map((group): ShopComparison => {
    const picks = days.map(day => pickShopDay(group, day, ctx));
    const missing = [...new Set(picks.flatMap(pick => pick.missing))];
    const lift = sumOrNull(picks.map(pick => pick.lift));
    const rental = sumOrNull(picks.map(pick => pick.rental));
    const complete = days.length > 0 && missing.length === 0 && lift !== null && rental !== null;
    const perPerson = complete ? lift! + rental! : null;
    return {
      shopId: group.shop.id,
      isOfficial: isOfficialRentalShop(group.shop),
      complete,
      missing,
      picks,
      lift,
      rental,
      equipment: picks.reduce((sum, pick) => sum + pick.equipment, 0),
      clothing: picks.reduce((sum, pick) => sum + pick.clothing, 0),
      bundle: picks.reduce((sum, pick) => sum + pick.bundle, 0),
      liftBundle: picks.reduce((sum, pick) => sum + pick.liftBundle, 0),
      // 묶음상품을 쓰는 모든 날짜에 의류가 들어 있을 때만 참.
      liftBundleHasClothing: picks.some(pick => pick.liftBundle > 0) && picks.every(pick => pick.liftBundle === 0 || pick.liftBundleHasClothing),
      listLift: picks.reduce((sum, pick) => sum + pick.listLift, 0),
      listEquipment: picks.reduce((sum, pick) => sum + pick.listEquipment, 0),
      listClothing: picks.reduce((sum, pick) => sum + pick.listClothing, 0),
      listBundle: picks.reduce((sum, pick) => sum + pick.listBundle, 0),
      listLiftBundle: picks.reduce((sum, pick) => sum + pick.listLiftBundle, 0),
      perPerson,
      total: perPerson === null ? null : perPerson * people,
      savings: complete ? savingsFor({ lift, rental, liftBundle: picks.reduce((sum, pick) => sum + pick.liftBundle, 0) }, baseline, ctx, people) : null,
      usesShopLift: picks.some(pick => pick.liftSource === "shop"),
      confidence: worst(picks.map(pick => pick.confidence)),
      reference: picks.some(pick => pick.reference)
    };
  });

  results.sort((left, right) => {
    if (left.complete !== right.complete) return Number(right.complete) - Number(left.complete);
    // 절약액은 비교 기준이 샵마다 달라질 수 있어(공식 렌탈 가격이 일부 없는 리조트) 총액으로 정렬한다.
    if (left.complete) return (left.perPerson ?? 0) - (right.perPerson ?? 0);
    return 0;
  });
  return { baseline, results };
}
