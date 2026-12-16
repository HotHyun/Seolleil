import { Ban, BusFront, CircleCheck, Clock, ExternalLink, RotateCcw } from "lucide-react";
import { ShuttleRouteExplorer } from "@/components/shuttle-route-explorer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SkiShuttleCoverage } from "@/data/ski-shuttles";
import type { SkiShuttleRoute } from "@/lib/types";

export function ResortShuttleCoverage({ resortName, routes, coverage }: { resortName: string; routes: SkiShuttleRoute[]; coverage: SkiShuttleCoverage }) {
  // 배지의 "확정 시간표 N"은 가는 편 노선만 센 수다. 귀가 전용 노선까지
  // 합치면 전체 노선 수가 달라지므로(예: 알펜시아 가는 편 21개, 전체 33개),
  // 안내 문구에서 가는 편 수와 귀가편 수를 구분해 적는다. 시즌은 하드코딩하지
  // 않고 coverage.season을 쓴다.
  const outboundTotal = coverage.confirmedRouteCount + coverage.recheckRouteCount;
  const returnTotal = coverage.totalRouteCount - outboundTotal;
  const coverageNote = coverage.status === "confirmed_schedule"
    ? `아래는 ${coverage.season} 확정 시간표예요. 가는 편 ${outboundTotal}개 노선을 보여줘요.${returnTotal > 0 ? ` 귀가편 노선 ${returnTotal}개는 트립 만들기의 교통 단계에서 고를 수 있어요.` : ""}`
    : coverage.status === "needs_recheck"
      ? `아래는 ${coverage.season} 기준이에요. 가는 편 ${outboundTotal}개 노선 중 시간·요금 재확인 중인 노선이 있어요. 운영사가 공지하면 반영할게요.`
      : undefined;
  return <Card data-testid="shuttle-coverage">
    <CardHeader><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold text-primary">SKI SHUTTLE · {coverage.season}</p><CardTitle className="mt-2">차 없이 {resortName} 가는 법</CardTitle><CoverageLegend coverage={coverage} />{routes.length > 0 && coverageNote ? <p className="mt-3 text-xs leading-5 text-muted-foreground">{coverageNote}</p> : null}</div><BusFront className="h-6 w-6 shrink-0 text-primary" /></div></CardHeader>
    <CardContent>{routes.length > 0 ? <ShuttleRouteExplorer routes={routes} destinationName={resortName} /> : <NoAffiliateShuttleNotice coverage={coverage} />}</CardContent>
  </Card>;
}

export function CoverageLegend({ coverage }: { coverage: SkiShuttleCoverage }) {
  // 배지 숫자는 가는 편 노선만 센다. 귀가 전용 노선까지 합친 전체 노선 수와
  // 달라 보일 수 있어(알펜시아 가는 편 21개, 전체 33개) "가는 편"을 밝힌다.
  return <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
    {coverage.confirmedRouteCount > 0 ? <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-800 dark:text-emerald-200"><CircleCheck className="h-4 w-4" />가는 편 확정 시간표 {coverage.confirmedRouteCount}개 노선</span> : null}
    {coverage.recheckRouteCount > 0 ? <span className="inline-flex items-center gap-2 rounded-full bg-muted/60 px-3 py-1 text-foreground"><RotateCcw className="h-4 w-4" />가는 편 시간 재확인 {coverage.recheckRouteCount}개 노선</span> : null}
    {coverage.status === "on_hold" ? <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-amber-800 dark:text-amber-200"><Clock className="h-4 w-4" />{coverage.season} 운행 확인 중</span> : null}
    {coverage.status === "no_affiliate_service" ? <span className="inline-flex items-center gap-2 rounded-full bg-slate-500/15 px-3 py-1 text-slate-700 dark:text-slate-200"><Ban className="h-4 w-4" />운행 없음</span> : null}
  </div>;
}

export function NoAffiliateShuttleNotice({ coverage, compact = false }: { coverage: SkiShuttleCoverage; compact?: boolean }) {
  // 지난 시즌에는 제휴 셔틀이 있었지만 이번 시즌 운행이 아직 확인되지 않은
  // 경우(지산·에덴밸리)는 "없음"이 아니라 "확인 중"으로 보여준다.
  if (coverage.status === "on_hold") {
    return <div className={`rounded-2xl border border-dashed border-amber-500/50 bg-amber-500/[0.06] ${compact ? "p-4" : "p-5 sm:p-6"}`} data-testid="shuttle-on-hold">
      <div className="flex items-start gap-3"><span className="rounded-xl bg-amber-500/15 p-3 text-amber-700 dark:text-amber-300"><Clock className="h-5 w-5" /></span><div className="min-w-0"><p className="font-semibold">{coverage.season} 셔틀 운행 확인 중</p><p className="mt-1 text-sm leading-6 text-muted-foreground">지난 시즌에는 제휴 셔틀이 있었지만, 이번 시즌 운행 시간표와 요금이 아직 확인되지 않았어요. 공식 교통 안내에 공지가 나오면 반영할게요.</p></div></div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted-foreground">마지막 확인 {coverage.lastCheckedAt}</p>{coverage.officialTransportUrl ? <a href={coverage.officialTransportUrl} target="_blank" rel="noreferrer"><Button type="button" variant="secondary" className="h-9 px-3 text-xs">공식 교통 안내 <ExternalLink className="h-4 w-4" /></Button></a> : null}</div>
    </div>;
  }
  return <div className={`rounded-2xl border border-dashed border-slate-400/50 bg-slate-500/[0.06] ${compact ? "p-4" : "p-5 sm:p-6"}`} data-testid="shuttle-no-service">
    <div className="flex items-start gap-3"><span className="rounded-xl bg-slate-500/15 p-3 text-slate-600 dark:text-slate-300"><Ban className="h-5 w-5" /></span><div className="min-w-0"><p className="font-semibold">확인된 {coverage.season} 제휴 셔틀 없음</p><p className="mt-1 text-sm leading-6 text-muted-foreground">시외·고속버스와 행사·강습 전용 차량을 제외한 일반 고객용 제휴 노선을 찾지 못했습니다. 다음 시즌 공지는 공식 교통 안내에서 다시 확인하세요.</p></div></div>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted-foreground">마지막 확인 {coverage.lastCheckedAt}</p>{coverage.officialTransportUrl ? <a href={coverage.officialTransportUrl} target="_blank" rel="noreferrer"><Button type="button" variant="secondary" className="h-9 px-3 text-xs">공식 교통 안내 <ExternalLink className="h-4 w-4" /></Button></a> : null}</div>
  </div>;
}
