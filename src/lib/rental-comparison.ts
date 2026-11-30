import type { RentalPriceRule, RentalShop } from "@/lib/types";

export type RentalComparisonGroup = { shop: RentalShop; options: RentalPriceRule[] };
export type RentalComparisonSort = "distance" | "price" | "verified";

export function isVerifiedRentalShop(shop: Pick<RentalShop, "dataStatus">) {
  return shop.dataStatus === "verified_26_27" || shop.dataStatus === "verified_25_26";
}

// 묶음상품이 아니라 장비와 의류를 각각 빌릴 때의 합계로 만든 패키지 규칙.
export function isSeparateRentalSum(rule: Pick<RentalPriceRule, "id" | "memo">) {
  return rule.id.includes("-separate-sum-") || Boolean(rule.memo?.includes("공식 묶음상품이 아니다"));
}

export function lowestRentalPrice(options: RentalPriceRule[]) {
  return Math.min(...options.map((item) => item.representativePrice ?? Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER);
}

export function sortRentalComparisonGroups(groups: RentalComparisonGroup[], sort: RentalComparisonSort, selectedShopId?: string | null) {
  return groups.toSorted((a, b) => {
    const savedOrder = Number(b.shop.id === selectedShopId) - Number(a.shop.id === selectedShopId);
    if (savedOrder) return savedOrder;
    if (sort === "distance") return (a.shop.distanceMinutes ?? Number.MAX_SAFE_INTEGER) - (b.shop.distanceMinutes ?? Number.MAX_SAFE_INTEGER);
    if (sort === "price") return lowestRentalPrice(a.options) - lowestRentalPrice(b.options);
    return Number(isVerifiedRentalShop(b.shop)) - Number(isVerifiedRentalShop(a.shop));
  });
}
