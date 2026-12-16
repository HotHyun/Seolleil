import { TriangleAlert } from "lucide-react";
import { topicParticle } from "@/lib/korean-particles";
import type { TripCostWarning } from "@/lib/trip-cost-summary";
import { cn } from "@/lib/utils";

export type { TripCostWarning } from "@/lib/trip-cost-summary";

export function costWarningLabel(kind: TripCostWarning["kind"]): string | null {
  if (kind === "unavailable") return "일부 금액 미포함";
  if (kind === "reference") return "참고가 포함";
  if (kind === "estimated") return "예상 금액 포함";
  return null;
}

// 항목명 뒤 조사는 받침으로 고른다. "자차 예상 교통비은(는)"이 아니라
// "자차 예상 교통비는", "리프트권은"이 된다. 여러 항목은 " · "로 묶고
// 마지막 항목명 기준으로 조사를 붙인다.
export function costWarningSentences(warning: TripCostWarning): string[] {
  const sentences: string[] = [];
  if (warning.unavailableLabels.length) {
    sentences.push(`${warning.unavailableLabels.join(" · ")} 가격을 확인하지 못해 합계에서 빠져 있어요. 실제 총액은 더 클 수 있어요.`);
  }
  if (warning.referenceLabels.length) {
    const labels = warning.referenceLabels.join(" · ");
    sentences.push(`${labels}${topicParticle(labels)} 25/26 가격을 참고가로 합산했어요. 공식 가격이 게시되면 이 트립 금액도 자동으로 바뀌어요.`);
  }
  if (warning.estimatedLabels.length) {
    const labels = warning.estimatedLabels.join(" · ");
    sentences.push(`${labels}${topicParticle(labels)} 추정치로 합산했어요. 실제 금액과 다를 수 있으니 예약 전에 다시 확인해 주세요.`);
  }
  return sentences;
}

export function CostWarningBadge({ warning, tone = "light", className }: { warning: TripCostWarning; tone?: "light" | "dark"; className?: string }) {
  const label = costWarningLabel(warning.kind);
  if (!label) return null;
  return (
    <span role="status" className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", tone === "dark" ? "bg-amber-400/25 text-amber-100" : "bg-amber-500/15 text-amber-800 dark:text-amber-200", className)}>
      <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5" />{label}
    </span>
  );
}

export function CostWarningNote({ warning, tone = "light", className }: { warning: TripCostWarning; tone?: "light" | "dark"; className?: string }) {
  const sentences = costWarningSentences(warning);
  if (!sentences.length) return null;
  return (
    <div className={cn("rounded-md px-3 py-2 text-xs font-semibold leading-5", tone === "dark" ? "text-background/80" : "bg-amber-500/10 text-foreground", className)}>
      {sentences.map((sentence, index) => <p key={index}>{sentence}</p>)}
    </div>
  );
}
