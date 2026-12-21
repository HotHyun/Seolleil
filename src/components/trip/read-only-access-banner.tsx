import { ArrowRight, Eye, LockKeyhole } from "lucide-react";
import { AnalyticsLink } from "@/components/analytics-link";

// showCta는 공유 링크로 들어온 방문자에게만 켠다. 로그인한 멤버의 보기 전용 화면에는 필요 없다.
export function ReadOnlyAccessBanner({ compact = false, showCta = false }: { compact?: boolean; showCta?: boolean }) {
  return <aside className={`border border-border bg-sky-500/[0.08] ${compact ? "rounded-xl p-3" : "rounded-2xl p-4"}`} aria-label="보기 전용 권한">
    <div className="flex items-start gap-3">
      <span className="text-muted-foreground"><LockKeyhole aria-hidden="true" className="h-5 w-5" /></span>
      <div className="min-w-0"><p className="flex items-center gap-2 font-semibold"><Eye aria-hidden="true" className="h-4 w-4" />보기 전용 트립</p><p className="mt-1 text-sm leading-6 text-muted-foreground">소유자가 결정한 일정과 준비 상태를 보고 있습니다. 이 권한으로는 날짜, 렌탈, 숙박, 교통, 체크리스트와 비용을 변경할 수 없습니다.</p></div>
    </div>
    {showCta ? <div className="mt-3 border-t border-border pt-3">
      <AnalyticsLink
        href="/plan?ref=share"
        eventName="share_cta_click"
        eventData={{ permission: "view", placement: "banner" }}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        나도 스키 트립 만들기 <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </AnalyticsLink>
    </div> : null}
  </aside>;
}
