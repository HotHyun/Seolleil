import { Check } from "lucide-react";
import { ConfidenceDot } from "@/components/confidence-badge";
import { ListPrice } from "@/components/list-price";
import type { MissingPart, ShopComparison } from "@/lib/rental-shop-comparison";
import { getShopSlotAvailability, type AccessorySlotKind } from "@/lib/rental-slots";
import type { RentalPriceRule } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";

const missingLabels: Record<MissingPart, string> = { lift: "리프트권", equipment: "장비", clothing: "의류" };

export function missingText(missing: MissingPart[]) {
  return missing.map(part => missingLabels[part]).join(" · ");
}

export function savingsHeadline(result: ShopComparison) {
  const { savings } = result;
  if (result.isOfficial) return { tone: "neutral" as const, text: "공식 기준가" };
  if (!savings) return { tone: "muted" as const, text: "공식 가격이 없어 비교할 수 없어요" };
  if (savings.perPerson > 0) return { tone: "good" as const, text: `공식 대비 1인 ${formatCurrency(savings.perPerson)} 저렴${savings.rate ? ` (-${savings.rate}%)` : ""}` };
  if (savings.perPerson === 0) return { tone: "neutral" as const, text: "공식과 같은 가격" };
  return { tone: "warn" as const, text: `공식보다 1인 ${formatCurrency(-savings.perPerson)} 비싸요` };
}

const basisText = { all: "", lift_only: "리프트권 기준으로 비교했어요", rental_only: "장비·의류 기준으로 비교했어요" } as const;

type Row = { key: string; label: string; amount: number | null; listAmount?: number };

function breakdownRows(result: ShopComparison, needs: { equipment: boolean; clothing: boolean }): Row[] {
  const liftMissing = result.missing.includes("lift");
  const rows: Row[] = [];
  if (result.liftBundle > 0) rows.push({ key: "lift-bundle", label: result.liftBundleHasClothing ? "리프트권+장비+의류 묶음" : "리프트권+장비 묶음", amount: result.liftBundle, listAmount: result.listLiftBundle });
  // 모든 날짜가 묶음상품이면 리프트권 줄은 보여 주지 않는다.
  if (result.liftBundle === 0 || liftMissing || (result.lift ?? 0) > 0) rows.push({ key: "lift", label: result.usesShopLift ? "리프트권 (샵 할인권)" : "리프트권 (공식권)", amount: liftMissing ? null : result.lift, listAmount: result.listLift });
  const noBundle = result.bundle === 0 && result.liftBundle === 0;
  if (result.bundle > 0) rows.push({ key: "bundle", label: "장비+의류 패키지", amount: result.bundle, listAmount: result.listBundle });
  if (needs.equipment && (result.equipment > 0 || noBundle)) rows.push({ key: "equipment", label: "장비 렌탈", amount: result.missing.includes("equipment") ? null : result.equipment, listAmount: result.listEquipment });
  if (needs.clothing && (result.clothing > 0 || noBundle)) rows.push({ key: "clothing", label: "의류 렌탈", amount: result.missing.includes("clothing") ? null : result.clothing, listAmount: result.listClothing });
  return rows;
}

// 샵 하나의 리프트권·장비·의류 가격과 예상 총액, 공식 대비 절약액을 보여 준다. 지도 카드와 확인 시트가 함께 쓴다.
// accessoryRows가 있으면 고른 추가 슬롯(헬멧·고글·보호대) 금액을 1인 기준으로
// 행에 더하고 예상 총액에도 반영한다. 절약액은 리프트권·장비·의류 기본 구성
// 기준이라 그대로 둔다(공식 구성에는 추가 슬롯이 없다).
export type AccessoryBreakdownRow = { key: string; label: string; amount: number };

export function ShopPriceBreakdown({ result, people, needs, accessoryRows }: { result: ShopComparison; people: number; needs: { equipment: boolean; clothing: boolean }; accessoryRows?: AccessoryBreakdownRow[] }) {
  const rows: Row[] = [...breakdownRows(result, needs), ...(accessoryRows ?? []).map((row) => ({ key: row.key, label: row.label, amount: row.amount as number | null, listAmount: undefined }))];
  const headline = savingsHeadline(result);
  const accessoryPerPerson = (accessoryRows ?? []).reduce((sum, row) => sum + row.amount, 0);
  const accessoryTotal = accessoryPerPerson * people;
  return <div>
    <ul className="divide-y rounded-xl border text-sm">
      {rows.map(row => <li key={row.key} className="flex items-center justify-between gap-3 px-3 py-2">
        <span className="text-muted-foreground">{row.label}</span>
        <span className="flex flex-wrap items-baseline justify-end gap-x-2">
          <ListPrice amount={row.listAmount} price={row.amount} />
          <span className={cn("font-semibold tabular-nums", row.amount === null && "text-xs font-medium text-muted-foreground")}>{row.amount === null ? "가격 미확인" : formatCurrency(row.amount)}</span>
        </span>
      </li>)}
    </ul>
    <p className="mt-1 text-right text-xs text-muted-foreground">1인 기준{result.reference ? " · 25/26 참고가 포함" : ""}</p>
    {result.complete ? <div className="mt-1 rounded-xl bg-muted/60 p-3">
      <p className="flex items-baseline justify-between gap-3"><span className="text-sm font-semibold">예상 총액</span><span className="flex items-center gap-1.5 text-xl font-semibold tabular-nums"><ConfidenceDot confidence={result.confidence} />{formatCurrency(result.total! + accessoryTotal)}</span></p>
      <p className="mt-0.5 text-right text-xs text-muted-foreground">{people}명 · 1인 {formatCurrency(result.perPerson! + accessoryPerPerson)}{accessoryTotal > 0 ? " · 추가 슬롯 포함" : ""}</p>
      <p className={cn("mt-2 text-sm font-semibold", headline.tone === "good" && "text-emerald-700 dark:text-emerald-300", headline.tone === "warn" && "text-amber-700 dark:text-amber-300", headline.tone === "muted" && "text-muted-foreground")}>
        {headline.text}
        {result.savings && result.savings.perPerson > 0 && people > 1 ? <span className="font-normal text-muted-foreground"> · {people}명 {formatCurrency(result.savings.total)} 절약</span> : null}
      </p>
      {result.savings && basisText[result.savings.basis] && !result.isOfficial ? <p className="text-xs text-muted-foreground">{basisText[result.savings.basis]}</p> : null}
    </div> : <p className="mt-1 rounded-xl bg-muted/60 p-3 text-xs leading-5 text-muted-foreground">{missingText(result.missing)} 가격을 확인하지 못해 총액과 절약액은 계산하지 않았어요. 업체에 확인한 뒤 확정 현황에서 직접 고를 수 있어요.</p>}
  </div>;
}

// 샵의 추가 슬롯(헬멧·고글·보호대)을 그 자리에서 고르는 토글. 확정 가격이 있는
// 슬롯만 토글로 보여주고, 없는 슬롯은 "가격 미확인"으로 표시한다. 장비·의류
// 선택은 날짜별 대화상자에 그대로 둔다.
export function AccessorySlotPicker({ options, selected, onToggle }: { options: RentalPriceRule[]; selected: AccessorySlotKind[]; onToggle: (kind: AccessorySlotKind) => void }) {
  const slots = getShopSlotAvailability(options).filter((slot) => slot.kind !== "equipment" && slot.kind !== "clothing");
  if (slots.every((slot) => slot.cheapestPrice === null)) {
    return <p className="text-xs leading-5 text-muted-foreground">이 샵은 헬멧·고글·보호대 확정 가격이 없어요.</p>;
  }
  return <div>
    <p className="mb-1.5 text-xs font-semibold text-muted-foreground">추가로 빌릴 것</p>
    <div className="flex flex-wrap gap-1.5">
      {slots.map((slot) => {
        if (slot.cheapestPrice === null) {
          return <span key={slot.kind} className="rounded-md border border-dashed px-2 py-1 text-xs font-medium text-muted-foreground">{slot.label} 가격 미확인</span>;
        }
        const kind = slot.kind as AccessorySlotKind;
        const checked = selected.includes(kind);
        return <button key={slot.kind} type="button" aria-pressed={checked} onClick={() => onToggle(kind)} className={cn("inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", checked ? "border-foreground/20 bg-muted/60 text-primary" : "bg-card hover:bg-muted")}>
          {checked ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : null}{slot.label} {formatCurrency(slot.cheapestPrice)}~
        </button>;
      })}
    </div>
  </div>;
}
