import { Info } from "lucide-react";

export function PriceContextBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`rounded-lg border bg-muted/50 text-foreground ${compact ? "px-3 py-2" : "p-4"}`}>
      <div className="flex items-start gap-2">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div>
          <div className="text-sm font-medium">렌탈을 고르지 않으면 26/27 공식 가격으로 계산해요</div>
          {!compact ? <p className="mt-1 text-sm leading-6 text-muted-foreground">렌탈 기본값은 가장 싼 샵 가격이 아니라 공식 렌탈 가격이에요. 샵을 직접 고르면 그 샵의 확정 가격으로 바뀌어요. 공식 가격이 아직 없는 항목은 가격 미확인으로 합계에서 빠져요. 예약 전 공식 판매처의 최신 가격을 확인해 주세요.</p> : null}
        </div>
      </div>
    </div>
  );
}
