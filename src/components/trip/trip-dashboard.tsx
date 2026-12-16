import Link from "next/link";
import { BedDouble, BusFront, Check, ChevronRight, ExternalLink, Shirt, Ticket } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { CostWarningBadge, CostWarningNote, type TripCostWarning } from "@/components/trip/cost-warning";
import { getRentalShopsForResort } from "@/data/resorts";
import { getSkiShuttleRoutes } from "@/data/ski-shuttles";
import { getRentalOptionsForResort } from "@/lib/pricing";
import { isTaskComplete } from "@/lib/checklist";
import { getTripDashboardNextAction } from "@/lib/trip-workspace";
import { cn } from "@/lib/utils";
import type { TripTaskRecord } from "@/lib/trip-store";
import { lodgingPlanIsComplete, rentalOptionIds, transportPlanIsComplete, type TripSkiPlan } from "@/lib/trip-ski-plan";
import { timeSlotLabels } from "@/lib/constants";
import { transportTypeLabel } from "@/lib/transport";

type Trip = { resortId: string; skiPlan: TripSkiPlan; selectedRentalOptionId: string | null; selectedLiftTicketOptionId: string | null; selectedRentalShopId: string | null; liftTicketTimeSlot: string; transportType: string; shuttleRouteId: string | null; shuttleStopId: string | null; lodgingName: string | null; lodgingUrl: string | null; tasks: TripTaskRecord[] };

export function TripDashboard({ trip, basePath, canEdit = true, costWarning }: { trip: Trip; basePath: string; canEdit?: boolean; costWarning?: TripCostWarning | null }) {
  const shops = getRentalShopsForResort(trip.resortId);
  const plannedRentalDays = trip.skiPlan.days.filter(day => day.rentalShopId && rentalOptionIds(day).length > 0);
  const plannedShopNames = [...new Set(plannedRentalDays.map(day => shops.find(item => item.id === day.rentalShopId)?.name).filter((name): name is string => Boolean(name)))];
  const rentalReady = trip.skiPlan.days.every(day => day.rentalShopId && rentalOptionIds(day).length > 0);
  const liftSummary = [...new Set(trip.skiPlan.days.map(day => timeSlotLabels[day.timeSlot]))].join(", ");
  const discountedLiftDays = trip.skiPlan.days.filter(day => day.liftTicketOptionId).length;
  const liftPackageIds = new Set(getRentalOptionsForResort(trip.resortId).flatMap(group => group.options.filter(option => option.itemType === "lift_equipment_package").map(option => option.id)));
  const packagedLiftDays = trip.skiPlan.days.filter(day => day.packageOptionId && liftPackageIds.has(day.packageOptionId)).length;
  const shuttleRoutes = getSkiShuttleRoutes(trip.resortId);
  const legNames = trip.skiPlan.transportLegs.map(leg => ({ direction: leg.direction, name: shuttleRoutes.find(item => item.id === leg.shuttleRouteId)?.name ?? transportTypeLabel(leg.transportType) }));
  const transportSummary = legNames.length === 2 && legNames[0].name === legNames[1].name
    ? `왕복 ${legNames[0].name}`
    : legNames.map(leg => `${leg.direction === "outbound" ? "갈 때" : "올 때"} ${leg.name}`).join(", ");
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
  const nights = trip.skiPlan.lodgingNights;
  const bookedNights = nights.filter(night => night.lodgingName).length;
  const rentalTasks = relevantTasks.filter(task => task.category === "equipment_rental" || task.category === "clothing_rental");
  const rows: DashboardRowProps[] = [
    {
      icon: <Shirt aria-hidden="true" />,
      label: "렌탈",
      value: plannedShopNames.length ? plannedShopNames.join(", ") : rentalRelevant ? "날짜별 렌탈을 정해 주세요" : "렌탈 없이 가요",
      detail: plannedRentalDays.length ? (rentalReady ? "모든 날짜 선택" : `${trip.skiPlan.days.length}일 중 ${plannedRentalDays.length}일 선택`) : undefined,
      state: !rentalRelevant ? "skip" : !rentalReady ? "todo" : bookingState(rentalTasks),
      href: `${basePath}?view=rental_lift#rental`
    },
    {
      icon: <Ticket aria-hidden="true" />,
      label: "리프트권",
      value: `${trip.skiPlan.days.length}일, ${liftSummary}`,
      detail: [discountedLiftDays ? `${discountedLiftDays}일 할인권` : packagedLiftDays ? undefined : "공식권 기준", packagedLiftDays ? `${packagedLiftDays}일 묶음상품 포함` : undefined].filter(Boolean).join(", "),
      state: liftTask ? bookingState([liftTask]) : "skip",
      href: `${basePath}?view=rental_lift#lift`
    },
    {
      icon: <BedDouble aria-hidden="true" />,
      label: "숙박",
      value: !nights.length ? "당일치기라 숙박이 없어요" : lodgingNames.length ? lodgingNames.join(", ") : `${nights.length}박 숙소를 정해 주세요`,
      detail: bookedNights ? `${nights.length}박 중 ${bookedNights}박 선택` : undefined,
      state: !nights.length || !lodgingRelevant ? "skip" : !lodgingReady ? "todo" : bookingState(relevantTasks.filter(task => task.category === "lodging")),
      href: `${basePath}?view=lodging`,
      externalHref: nights.find(night => night.lodgingUrl)?.lodgingUrl ?? undefined
    },
    {
      icon: <BusFront aria-hidden="true" />,
      label: "교통",
      value: transportSummary || "이동수단을 정해 주세요",
      state: !transportReady ? "todo" : bookingState(relevantTasks.filter(task => task.category === "transport")),
      href: `${basePath}?view=transport`,
      externalHref: firstShuttleRoute?.bookingUrl
    }
  ];

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4 sm:px-6">
        <CardTitle>이번 여행, 지금 정해진 것</CardTitle>
        <Link href={`${basePath}?view=${nextAction.view}`} className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto">{canEdit ? nextAction.label : "결정 내용 보기"}</Link>
      </div>
      {costWarning?.kind ? (
        <div className="space-y-2 border-b p-4 sm:px-6">
          <CostWarningBadge warning={costWarning} />
          <CostWarningNote warning={costWarning} />
        </div>
      ) : null}
      <ul className="divide-y">
        {rows.map(row => <DashboardRow key={row.label} {...row} />)}
      </ul>
    </Card>
  );
}

type RowState = "todo" | "unbooked" | "done" | "chosen" | "skip";

const rowStates: Record<RowState, { label: string; className: string }> = {
  todo: { label: "정해야 해요", className: "bg-primary text-primary-foreground" },
  unbooked: { label: "예약 전", className: "bg-amber-500/15 text-amber-800 dark:text-amber-200" },
  done: { label: "준비 완료", className: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200" },
  chosen: { label: "선택됨", className: "bg-muted text-foreground" },
  skip: { label: "필요 없음", className: "bg-muted text-muted-foreground" }
};

// 체크리스트 항목이 없으면 예약 상태를 알 수 없으므로 "선택됨"까지만 말한다.
function bookingState(tasks: TripTaskRecord[]): RowState {
  if (!tasks.length) return "chosen";
  return tasks.every(task => isTaskComplete(task.category, task.status)) ? "done" : "unbooked";
}

type DashboardRowProps = { icon: React.ReactNode; label: string; value: string; detail?: string; state: RowState; href: string; externalHref?: string };

// 행 전체가 해당 화면으로 가는 링크이고, 예약 링크만 그 위에 따로 눌린다.
function DashboardRow({ icon, label, value, detail, state, href, externalHref }: DashboardRowProps) {
  const status = rowStates[state];
  return (
    <li className="relative flex items-start gap-3 p-4 transition-colors hover:bg-muted/50 sm:items-center sm:px-6">
      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted [&>svg]:h-5 [&>svg]:w-5", state === "skip" ? "text-muted-foreground" : "text-primary")}>{icon}</span>
      <div className="min-w-0 flex-1">
        <Link href={href} className="text-sm text-muted-foreground outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring">{label}</Link>
        <p className={cn("break-keep text-base font-semibold leading-6", state === "skip" && "text-muted-foreground")}>{value}</p>
        {detail ? <p className="text-xs text-muted-foreground">{detail}</p> : null}
        {externalHref ? <a href={externalHref} target="_blank" rel="noreferrer" className="relative z-10 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">예약 링크 <ExternalLink aria-hidden="true" className="h-4 w-4" /></a> : null}
      </div>
      <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold", status.className)}>
        {state === "done" ? <Check aria-hidden="true" className="h-3 w-3" /> : null}
        {status.label}
      </span>
      <ChevronRight aria-hidden="true" className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
    </li>
  );
}
