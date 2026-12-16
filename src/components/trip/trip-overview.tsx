import { ConfidenceBadge, confidenceMeta } from "@/components/confidence-badge";
import { ExternalLink, MapPinned, TriangleAlert } from "lucide-react";
import { AnalyticsLink } from "@/components/analytics-link";
import { PriceContextBanner } from "@/components/price-context-banner";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { rentalPriceRules } from "@/data/prices";
import { getRentalShopsForResort, getResort } from "@/data/resorts";
import { getSkiShuttleRoutes, isConfirmedShuttleRoute } from "@/data/ski-shuttles";
import { computeCurrentTripCost, type CostableTrip } from "@/lib/trip-current-cost";
import { getCostWarning } from "@/lib/trip-cost-summary";
import type { CostEstimate, CostItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

type TripOverviewData = CostableTrip;

export function TripCostAndBooking({ trip }: { trip: TripOverviewData }) {
  const resort = getResort(trip.resortId);
  const cost = parseCostEstimate(trip.selectedRecommendation);
  const rentalOption = trip.selectedRentalOptionId
    ? rentalPriceRules.find((rule) => rule.id === trip.selectedRentalOptionId)
    : undefined;
  const shuttleRoute = trip.shuttleRouteId ? getSkiShuttleRoutes(trip.resortId).find(route => route.id === trip.shuttleRouteId) : undefined;
  const shuttleStop = shuttleRoute?.stops.find(stop => stop.id === trip.shuttleStopId);
  const currentCost = computeCurrentTripCost(trip);
  // 저장 당시 스냅샷이 아니라 현재 가격 데이터로 다시 계산한 값을 보여준다. 26/27 공식 가격이 게시되면 이 트립도 바로 바뀐다.
  const displayCost = currentCost ?? cost;
  const priceChanged =
    cost && currentCost && Math.abs(currentCost.representative - cost.representative) >= 1000;
  // 총액이 확정가가 아닐 때 총액 옆에 알린다. 가격이 아예 없어 합계에서 빠진
  // 항목만 보던 기존 조건은 25/26 참고가로 합산한 항목을 세지 않았다.
  const costWarning = getCostWarning(displayCost?.items ?? []);
  const rentalShop = rentalOption?.rentalShopId
    ? getRentalShopsForResort(trip.resortId).find((shop) => shop.id === rentalOption.rentalShopId)
    : undefined;

  return (
    <Card>
      <CardHeader>
        <CardTitle>비용·예약 링크</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <PriceContextBanner compact />
        {displayCost ? (
          <>
            <div className="rounded-lg border bg-white/7 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="text-xs font-semibold text-muted-foreground">예상 총액</div>
                {costWarning.kind ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200" role="status">
                    <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5" /> {costWarning.kind === "unavailable" ? "일부 가격 미확인" : costWarning.kind === "reference" ? "참고가 포함" : "예상 금액 포함"}
                  </span>
                ) : null}
              </div>
              <div className="mt-1 text-2xl font-semibold">
                {formatCurrency(displayCost.min)} ~ {formatCurrency(displayCost.max)}
              </div>
              <div className="mt-1 text-xs font-semibold text-muted-foreground">
                대표 {formatCurrency(displayCost.representative)} · {confidenceMeta[displayCost.confidence].label}
              </div>
              {costWarning.kind ? (
                <div className="mt-2 rounded-md bg-amber-500/10 px-3 py-2 text-xs font-semibold leading-5 text-foreground">
                  {costWarning.unavailableLabels.length ? <p>{costWarning.unavailableLabels.join(" · ")} 가격을 확인하지 못해 합계에서 빠져 있어요. 실제 총액은 더 클 수 있어요.</p> : null}
                  {costWarning.referenceLabels.length ? <p>{costWarning.referenceLabels.join(" · ")}은(는) 25/26 가격을 참고가로 합산했어요. 공식 가격이 게시되면 이 트립 금액도 자동으로 바뀌어요.</p> : null}
                  {costWarning.estimatedLabels.length ? <p>{costWarning.estimatedLabels.join(" · ")}은(는) 추정치로 합산했어요. 실제 금액과 다를 수 있으니 예약 전에 다시 확인해 주세요.</p> : null}
                </div>
              ) : null}
              {priceChanged && cost && currentCost ? (
                <div className="mt-2 rounded-md bg-muted/60 px-3 py-2 text-xs font-semibold text-foreground">
                  가격이 업데이트됐어요. 저장 당시 대표 {formatCurrency(cost.representative)} → 지금 대표 {formatCurrency(currentCost.representative)}
                </div>
              ) : null}
            </div>
            <div className="space-y-2">
              {displayCost.items.map((item) => (
                <CostItemLine key={item.key} item={item} />
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">생성 당시 비용 스냅샷이 없습니다.</p>
        )}

        {rentalOption ? (
          <div className="rounded-lg border bg-white/7 p-4">
            <div className="text-xs font-semibold text-muted-foreground">선택한 렌탈 옵션</div>
            <div className="mt-1 font-semibold">{rentalShop?.name ?? rentalOption.sourceName}</div>
            <div className="mt-1 text-sm text-muted-foreground">
              {rentalOption.label} · {formatCurrency(rentalOption.representativePrice)}
            </div>
            {rentalOption.sourceUrl ? (
              <AnalyticsLink
                href={rentalOption.sourceUrl}
                target="_blank"
                rel="noreferrer"
                eventName="external_link_click"
                eventData={{ type: "selected_rental", resortId: trip.resortId }}
                className="mt-3 inline-flex text-sm font-semibold text-primary"
              >
                렌탈샵 출처 보기 <ExternalLink className="ml-1 h-4 w-4" />
              </AnalyticsLink>
            ) : null}
          </div>
        ) : null}

        {shuttleRoute ? <div className="rounded-lg border bg-white/7 p-4" data-testid="selected-shuttle-summary"><div className="flex flex-wrap items-start justify-between gap-2"><div><div className="text-xs font-semibold text-muted-foreground">선택한 셔틀 · {shuttleRoute.season}</div><div className="mt-1 font-semibold">{shuttleRoute.name}</div></div><StatusBadge tone={isConfirmedShuttleRoute(shuttleRoute) ? "good" : "warn"}>{isConfirmedShuttleRoute(shuttleRoute) ? "확정 시간표" : "시간 재확인"}</StatusBadge></div><p className="mt-2 text-sm text-muted-foreground">{shuttleStop?.name ?? "탑승지 재선택"}{shuttleStop?.departureTime ? ` · ${shuttleStop.departureTime} 출발` : ""}{shuttleRoute.returnTime ? ` · 귀가 ${shuttleRoute.returnTime}` : ""}</p><p className="mt-2 text-xs text-muted-foreground">{shuttleRoute.service?.bookingRequirement ?? "운영사 예약 조건을 확인하세요."}</p><AnalyticsLink href={shuttleRoute.bookingUrl} target="_blank" rel="noreferrer" eventName="external_link_click" eventData={{ type: "selected_shuttle", resortId: trip.resortId }} className="mt-3 inline-flex text-sm font-semibold text-primary">셔틀 예약 원문 <ExternalLink className="ml-1 h-4 w-4" /></AnalyticsLink></div> : null}

        <div className="grid gap-2">
          {resort?.liftTicketUrl ? (
            <BookingButton href={resort.liftTicketUrl} label="리프트권 공식 확인" type="lift_ticket" resortId={trip.resortId} />
          ) : null}
          {rentalOption?.bookingUrl || rentalShop?.url ? (
            <BookingButton
              href={rentalOption?.bookingUrl ?? rentalShop?.url}
              label="렌탈샵 예약/확인"
              type="rental"
              resortId={trip.resortId}
            />
          ) : resort?.rentalUrl ? (
            <BookingButton href={resort.rentalUrl} label="공식 렌탈 확인" type="rental" resortId={trip.resortId} />
          ) : null}
          {resort?.mapLinks.naver ? (
            <BookingButton href={resort.mapLinks.naver} label="네이버 지도" type="naver_map" resortId={trip.resortId} icon={<MapPinned className="h-4 w-4" />} />
          ) : null}
          {resort?.slopeStatusUrl ? (
            <BookingButton href={resort.slopeStatusUrl} label="운영현황 확인" type="slope_status" resortId={trip.resortId} />
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

function CostItemLine({ item }: { item: CostItem }) {
  return (
    <div className="rounded-md border bg-white/7 px-3 py-2 text-sm">
      <div className="flex justify-between gap-3">
        <span className="text-muted-foreground">{item.label}{item.referenceSeason && !item.label.includes("25/26 참고가") ? " · 25/26 참고가" : ""}</span>
        <span className="font-semibold">{formatCurrency(item.representative ?? item.min)}</span>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
        <ConfidenceBadge confidence={item.confidence} />
        {item.sourceName ? <span>{item.sourceName}</span> : null}
        {item.sourceUrl ? (
          <AnalyticsLink
            href={item.sourceUrl}
            target="_blank"
            rel="noreferrer"
            eventName="external_link_click"
            eventData={{ type: "trip_price_source", sourceName: item.sourceName ?? item.key }}
            className="inline-flex items-center gap-1 text-primary"
          >
            출처 <ExternalLink className="h-3 w-3" />
          </AnalyticsLink>
        ) : null}
      </div>
    </div>
  );
}

function BookingButton({
  href,
  label,
  type,
  resortId,
  icon
}: {
  href?: string;
  label: string;
  type: string;
  resortId: string;
  icon?: React.ReactNode;
}) {
  if (!href) return null;
  return (
    <AnalyticsLink
      href={href}
      target="_blank"
      rel="noreferrer"
      eventName="external_link_click"
      eventData={{ type, resortId }}
    >
      <Button variant="secondary" className="w-full justify-between" type="button">
        <span className="inline-flex items-center gap-2">
          {icon}
          {label}
        </span>
        <ExternalLink className="h-4 w-4" />
      </Button>
    </AnalyticsLink>
  );
}

function parseCostEstimate(value: unknown): CostEstimate | null {
  if (!value || typeof value !== "object" || !("cost" in value)) return null;
  const cost = (value as { cost?: CostEstimate }).cost;
  if (!cost || !Array.isArray(cost.items)) return null;
  return cost;
}
