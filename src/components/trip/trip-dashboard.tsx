import Link from "next/link";
import { BedDouble, BusFront, CheckCircle2, Clock3, ExternalLink, Shirt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRentalShopsForResort } from "@/data/resorts";
import { getSkiShuttleRoutes } from "@/data/ski-shuttles";
import { getRentalOptionsForResort } from "@/lib/pricing";
import { isTaskComplete } from "@/lib/checklist";
import { getTripDashboardNextAction } from "@/lib/trip-workspace";
import type { TripTaskRecord } from "@/lib/trip-store";
import { lodgingPlanIsComplete, rentalOptionIds, transportPlanIsComplete, type TripSkiPlan } from "@/lib/trip-ski-plan";
import { timeSlotLabels } from "@/lib/constants";
import { transportTypeLabel } from "@/lib/transport";

type Trip = { resortId: string; skiPlan: TripSkiPlan; selectedRentalOptionId: string | null; selectedLiftTicketOptionId: string | null; selectedRentalShopId: string | null; liftTicketTimeSlot: string; transportType: string; shuttleRouteId: string | null; shuttleStopId: string | null; lodgingName: string | null; lodgingUrl: string | null; tasks: TripTaskRecord[] };

export function TripDashboard({ trip, basePath, canEdit = true }: { trip: Trip; basePath: string; canEdit?: boolean }) {
  const shops = getRentalShopsForResort(trip.resortId);
  const plannedRentalDays = trip.skiPlan.days.filter(day => day.rentalShopId && rentalOptionIds(day).length > 0);
  const plannedShopNames = [...new Set(plannedRentalDays.map(day => shops.find(item => item.id === day.rentalShopId)?.name).filter((name): name is string => Boolean(name)))];
  const rentalReady = trip.skiPlan.days.every(day => day.rentalShopId && rentalOptionIds(day).length > 0);
  const liftSummary = [...new Set(trip.skiPlan.days.map(day => timeSlotLabels[day.timeSlot]))].join(" · ");
  const discountedLiftDays = trip.skiPlan.days.filter(day => day.liftTicketOptionId).length;
  const liftPackageIds = new Set(getRentalOptionsForResort(trip.resortId).flatMap(group => group.options.filter(option => option.itemType === "lift_equipment_package").map(option => option.id)));
  const packagedLiftDays = trip.skiPlan.days.filter(day => day.packageOptionId && liftPackageIds.has(day.packageOptionId)).length;
  const shuttleRoutes = getSkiShuttleRoutes(trip.resortId);
  const transportSummary = trip.skiPlan.transportLegs.map(leg => {
    const route = shuttleRoutes.find(item => item.id === leg.shuttleRouteId);
    return `${leg.direction === "outbound" ? "갈 때" : "올 때"} ${route?.name ?? transportTypeLabel(leg.transportType)}`;
  }).join(" · ");
  const firstShuttleRoute = shuttleRoutes.find(route => trip.skiPlan.transportLegs.some(leg => leg.shuttleRouteId === route.id));
  const lodgingNames = [...new Set(trip.skiPlan.lodgingNights.map(night => night.lodgingName).filter((name): name is string => Boolean(name)))];
  const lodgingReady = lodgingPlanIsComplete(trip.skiPlan);
  const transportReady = transportPlanIsComplete(trip.skiPlan);
  const relevantTasks = trip.tasks.filter(task => task.status !== "not_needed");
  const rentalRelevant = relevantTasks.some(task => task.category === "equipment_rental" || task.category === "clothing_rental");
  const lodgingRelevant = relevantTasks.some(task => task.category === "lodging");
  const liftTask = relevantTasks.find(task => task.category === "lift_ticket");
  const nextAction = getTripDashboardNextAction({
    rentalReady: !rentalRelevant || rentalReady,
    liftReady: !liftTask || isTaskComplete(liftTask.category, liftTask.status),
    lodgingReady: !lodgingRelevant || lodgingReady,
    transportReady,
    checklistReady: relevantTasks.every(task => isTaskComplete(task.category, task.status))
  });
  return <div className="space-y-4">
    <Card className="overflow-hidden"><CardHeader className="border-b"><div className="flex flex-wrap items-end justify-between gap-3"><div><CardTitle>이번 여행, 지금 정해진 것</CardTitle></div><Link href={`${basePath}?view=${nextAction.view}`} className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{canEdit ? nextAction.label : "결정 내용 보기"}</Link></div></CardHeader><CardContent className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
      <DashboardItem icon={<Shirt aria-hidden="true" />} label="렌탈" value={plannedShopNames.length ? `${trip.skiPlan.days.length}일 · ${plannedShopNames.join(", ")}` : "날짜별 렌탈을 정해 주세요"} detail={rentalReady ? "모든 스키 날짜의 장비·의류 선택됨" : plannedRentalDays.length ? `${plannedRentalDays.length}/${trip.skiPlan.days.length}일 선택됨` : undefined} href={`${basePath}?view=rental_lift#rental`} ready={rentalReady} canEdit={canEdit} />
      <DashboardItem icon={<Clock3 aria-hidden="true" />} label="리프트권" value={`${trip.skiPlan.days.length}일 · ${liftSummary}`} detail={[discountedLiftDays ? `${discountedLiftDays}일 할인권` : packagedLiftDays ? undefined : "공식권 기준", packagedLiftDays ? `${packagedLiftDays}일 묶음상품 포함` : undefined, taskState(trip.tasks, "lift_ticket")].filter(Boolean).join(" · ")} href={`${basePath}?view=rental_lift#lift`} ready canEdit={canEdit} />
      <DashboardItem icon={<BusFront aria-hidden="true" />} label="교통" value={transportSummary} detail={taskState(trip.tasks, "transport")} href={`${basePath}?view=transport`} externalHref={firstShuttleRoute?.bookingUrl} ready={transportReady} canEdit={canEdit} />
      <DashboardItem icon={<BedDouble aria-hidden="true" />} label="숙소" value={trip.skiPlan.lodgingNights.length ? (lodgingNames.length ? `${trip.skiPlan.lodgingNights.length}박 · ${lodgingNames.join(", ")}` : `${trip.skiPlan.lodgingNights.length}박 숙소를 정해 주세요`) : "당일치기 · 숙박 없음"} detail={trip.skiPlan.lodgingNights.length ? `${trip.skiPlan.lodgingNights.filter(night => night.lodgingName).length}/${trip.skiPlan.lodgingNights.length}박 선택됨` : undefined} href={`${basePath}?view=lodging`} externalHref={trip.skiPlan.lodgingNights.find(night => night.lodgingUrl)?.lodgingUrl ?? undefined} ready={lodgingReady} canEdit={canEdit} />
    </CardContent></Card>
  </div>;
}

function DashboardItem({ icon, label, value, detail, href, externalHref, ready, canEdit }: { icon: React.ReactNode; label: string; value: string; detail?: string; href: string; externalHref?: string; ready: boolean; canEdit: boolean }) { return <div className="group rounded-xl border bg-background p-4 transition-colors hover:border-primary/40"><div className="flex items-start gap-3"><span className="rounded-xl bg-muted p-2 text-primary [&>svg]:h-4 [&>svg]:w-4">{icon}</span><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="text-xs font-medium text-muted-foreground">{label}</p>{ready ? <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> : null}</div><p className="mt-1 font-semibold leading-5">{value}</p>{detail ? <p className="mt-1 text-xs text-muted-foreground">{detail}</p> : null}<div className="mt-3 flex gap-3"><Link href={href} className="text-xs font-medium text-primary">{canEdit ? (ready ? "선택 변경" : "둘러보기") : "상세 보기"}</Link>{externalHref ? <a href={externalHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">예약 링크 <ExternalLink aria-hidden="true" className="h-3 w-3" /></a> : null}</div></div></div></div>; }

function taskState(tasks: TripTaskRecord[], category: string) { const task = tasks.find(item => item.category === category && item.status !== "not_needed"); return task ? (isTaskComplete(task.category, task.status) ? "예약·준비 완료" : task.status === "planned" ? "선택됨 · 예약 확인 필요" : "예약 상태 확인 필요") : undefined; }
