"use client";

import { useState } from "react";
import { ArrowLeftRight, BusFront, Car, Route } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { NoAffiliateShuttleNotice } from "@/components/shuttle-coverage";
import { ShuttleRouteExplorer } from "@/components/shuttle-route-explorer";
import { SelectField } from "@/components/ui/select-field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { SkiShuttleCoverage } from "@/data/ski-shuttles";
import type { SkiShuttleRoute } from "@/lib/types";
import type { TransportLegPlan, TripSkiPlan } from "@/lib/trip-ski-plan";
import { transportTypeLabel } from "@/lib/transport";

type Props = {
  plan: TripSkiPlan;
  routes: SkiShuttleRoute[];
  coverage: SkiShuttleCoverage;
  access: { name: string; value: string };
  save: (data: FormData) => Promise<void>;
  canEdit: boolean;
  // 자차 왕복 이동 비용 참고 추정치(정산 제외). 없으면 거리 정보가 없는 경우다.
  carReference?: { amount: number; note: string } | null;
};

const transportOptions = [{ value: "car", label: "자차" }, { value: "public_transit", label: "대중교통" }];

export function TripTransportPlan({ plan, routes, coverage, access, save, canEdit, carReference }: Props) {
  const [direction, setDirection] = useState<TransportLegPlan["direction"]>("outbound");
  const activeLeg = plan.transportLegs.find(leg => leg.direction === direction) ?? plan.transportLegs[0];
  const [transportType, setTransportType] = useState<string>(activeLeg?.transportType ?? "car");

  function chooseLeg(next: TransportLegPlan["direction"]) {
    const leg = plan.transportLegs.find(item => item.direction === next);
    setDirection(next);
    setTransportType(leg?.transportType ?? "car");
  }

  if (!activeLeg) return null;

  return <div className="space-y-4">
    <div className="grid gap-2 sm:grid-cols-2" role="tablist" aria-label="왕복 교통 계획">
      {plan.transportLegs.map(leg => {
        const selected = activeLeg.direction === leg.direction;
        const route = routes.find(item => item.id === leg.shuttleRouteId);
        const title = leg.direction === "outbound" ? "가는 길" : "돌아오는 길";
        return <button key={leg.direction} type="button" role="tab" aria-selected={selected} onClick={() => chooseLeg(leg.direction)} className={`min-h-16 cursor-pointer rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selected ? "border-foreground/30 bg-muted text-foreground" : "bg-card hover:bg-muted"}`}><span className="flex items-center gap-2 text-sm font-semibold">{leg.transportType === "car" ? <Car className="h-4 w-4" /> : <BusFront className="h-4 w-4" />}{title} · {formatLegDate(leg.date)}</span><span className={`mt-1 block text-xs ${selected ? "text-muted-foreground" : "text-muted-foreground"}`}>{route ? route.name : transportTypeLabel(leg.transportType)}</span></button>;
      })}
    </div>
    <form action={save} className="rounded-2xl border bg-muted/20 p-4">
      <input type="hidden" name={access.name} value={access.value} />
      <input type="hidden" name="decision" value="transport_leg" />
      <input type="hidden" name="transportLegDirection" value={activeLeg.direction} />
      <div className="flex items-start gap-3"><span className="text-muted-foreground"><Route className="h-5 w-5" /></span><div className="min-w-0 flex-1"><p className="font-semibold">{activeLeg.direction === "outbound" ? "가는 길" : "돌아오는 길"} 이동수단</p><p className="mt-1 text-xs text-muted-foreground">{formatLegDate(activeLeg.date)} 이동 조건만 설정합니다.</p><div className="mt-3"><SelectField name="transportType" ariaLabel={`${activeLeg.direction === "outbound" ? "가는 길" : "돌아오는 길"} 교통수단`} value={transportType} onValueChange={setTransportType} options={transportOptions} /></div><label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium"><input type="checkbox" name="applyToAllLegs" value="true" className="h-4 w-4 accent-primary" /><ArrowLeftRight className="h-4 w-4 text-primary" />가는 길과 돌아오는 길에 같이 적용</label>{canEdit ? <SubmitButton className="mt-3" pendingText="교통 저장 중…">이동수단 저장</SubmitButton> : null}</div></div>
    </form>
    {transportType === "public_transit" ? <div className="space-y-3 border-t pt-4"><p className="text-sm leading-6 text-muted-foreground">대중교통은 버스·기차·제휴 셔틀을 포함해요. 아래에서는 별도 예약이 필요한 스키장 제휴 셔틀 노선을 선택할 수 있습니다.</p>{routes.length ? <ShuttleRouteExplorer routes={routes} direction={activeLeg.direction} compact selectedRouteId={activeLeg.shuttleRouteId} selectedStopId={activeLeg.shuttleStopId} access={access} saveAction={save} canEdit={canEdit} decision="shuttle_leg" extraFields={{ transportLegDirection: activeLeg.direction }} /> : <NoAffiliateShuttleNotice coverage={coverage} compact />}</div> : <div className="rounded-xl border border-dashed p-4 text-sm leading-6 text-muted-foreground"><p className="font-semibold text-foreground">자차 이동 비용은 정산에 포함하지 않아요.</p>{carReference ? <p className="mt-1">참고로 왕복 기준 자차 예상 비용은 {formatCurrency(carReference.amount)} 정도예요. <span className="text-xs">{carReference.note}</span></p> : <p className="mt-1">출발지 기준 거리 정보가 없어 예상 비용을 안내할 수 없어요.</p>}<p className="mt-1 text-xs">기름값·통행료·주차비는 정산 화면의 추가 비용으로 직접 입력할 수 있어요.</p></div>}
  </div>;
}

function formatLegDate(date: string) {
  return new Intl.DateTimeFormat("ko-KR", { month: "numeric", day: "numeric", weekday: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
