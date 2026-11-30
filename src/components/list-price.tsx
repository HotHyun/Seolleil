import { cn, formatCurrency } from "@/lib/utils";

// 상시 예약가보다 높은 정상가를 취소선으로 함께 보여 준다. 할인 폭이 없으면 아무것도 그리지 않는다.
export function ListPrice({ amount, price, className }: { amount?: number | null; price?: number | null; className?: string }) {
  if (!amount || !price || amount <= price) return null;
  return <span className={cn("text-xs font-normal text-muted-foreground tabular-nums", className)}>정상가 <s>{formatCurrency(amount)}</s></span>;
}
