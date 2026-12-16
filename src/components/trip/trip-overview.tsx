import { ConfidenceBadge, confidenceMeta } from "@/components/confidence-badge";
import { ExternalLink, MapPinned } from "lucide-react";
import { CostWarningBadge, CostWarningNote } from "@/components/trip/cost-warning";
import { AnalyticsLink } from "@/components/analytics-link";
import { PriceContextBanner } from "@/components/price-context-banner";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { rentalPriceRules } from "@/data/prices";
import { getRentalShopsForResort, getResort } from "@/data/resorts";
import { getSkiShuttleRoutes, isConfirmedShuttleRoute } from "@/data/ski-shuttles";
import { computeCurrentTripCost, type CostableTrip } from "@/lib/trip-current-cost";
import { isPricableForDate } from "@/lib/season-fallback";
import { getCostWarning } from "@/lib/trip-cost-summary";
import { optionAppliesToDay, rentalOptionIds } from "@/lib/trip-ski-plan";
import type { CostEstimate, CostItem, RentalPriceRule } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

type TripOverviewData = CostableTrip;

export function TripCostAndBooking({ trip }: { trip: TripOverviewData }) {
  const resort = getResort(trip.resortId);
  const cost = parseCostEstimate(trip.selectedRecommendation);
  const rentalOption = trip.selectedRentalOptionId
    ? rentalPriceRules.find((rule) => rule.id === trip.selectedRentalOptionId)
    : undefined;
  // 저장된 트립이 가리키는 상품이 26/27 확정 가격이 아니면(25/26 규칙,
  // 26/27 estimated) 가격을 보여주지 않고 다시 선택하라고 안내한다.
  // 25/26 방문일에는 그 시즌 규칙이 직접 가격이라 그대로 보여준다.
  const rentalOptionPricable = rentalOption
    ? isPricableForDate(rentalOption, trip.visitDate.toISOString().slice(0, 10))
    : false;
  // 날짜별 렌탈 슬롯 구성이 있으면 개요 카드는 단일 옵션이 아니라 슬롯 구성을
  // 보여준다. 첫 스키 날짜 기준이며, 날짜마다 샵이 다르면 안내한다.
  const firstRentalDay = trip.skiPlan?.days.find((day) => day.rentalShopId);
  const slotShop = firstRentalDay
    ? getRentalShopsForResort(trip.resortId).find((shop) => shop.id === firstRentalDay.rentalShopId)
    : undefined;
  const slotOptionIds = firstRentalDay ? rentalOptionIds(firstRentalDay) : [];
  const slotOptions = slotOptionIds
    .map((id) => rentalPriceRules.find((rule) => rule.id === id))
    .filter((rule): rule is RentalPriceRule => Boolean(rule));
  const slotOptionsPricable = Boolean(firstRentalDay)
    && slotOptions.length === slotOptionIds.length
    && slotOptions.every((rule) => isPricableForDate(rule, firstRentalDay!.date) && optionAppliesToDay(rule, firstRentalDay!));
  const rentalDiffersByDay = Boolean(firstRentalDay)
    && trip.skiPlan.days.some((day) => day.rentalShopId !== firstRentalDay!.rentalShopId);
  const rentalShop = slotShop ?? (rentalOption?.rentalShopId
    ? getRentalShopsForResort(trip.resortId).find((shop) => shop.id === rentalOption.rentalShopId)
    : undefined);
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
                <CostWarningBadge warning={costWarning} />
              </div>
              <div className="mt-1 text-2xl font-semibold">
                {formatCurrency(displayCost.min)} ~ {formatCurrency(displayCost.max)}
              </div>
              <div className="mt-1 text-xs font-semibold text-muted-foreground">
                대표 {formatCurrency(displayCost.representative)} · {confidenceMeta[displayCost.confidence].label}
              </div>
              {costWarning.kind ? <div className="mt-2"><CostWarningNote warning={costWarning} /></div> : null}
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

        {firstRentalDay && slotShop ? (
          <div className="rounded-lg border bg-white/7 p-4">
            <div className="text-xs font-semibold text-muted-foreground">선택한 렌탈</div>
            <div className="mt-1 font-semibold">{slotShop.name}</div>
            {slotOptions.length ? (
              slotOptionsPricable ? (
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {slotOptions.map((rule) => (
                    <li key={rule.id} className="flex justify-between gap-3">
                      <span>{rule.label}</span>
                      <span className="shrink-0 font-semibold text-foreground">{formatCurrency(rule.representativePrice ?? rule.priceMin ?? 0)} · 1인</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <div className="mt-1 text-sm text-muted-foreground">{slotOptions.map((rule) => rule.label).join(" · ") || "선택한 렌탈 상품"}</div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">확정 가격을 확인할 수 없어요. 26/27 확정 가격으로 렌탈 옵션을 다시 선택해주세요.</p>
                </>
              )
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">렌탈샵만 정했어요. 날짜별 확정 현황에서 빌릴 상품을 고르세요.</p>
            )}
            {rentalDiffersByDay ? <p className="mt-2 text-xs text-muted-foreground">날짜마다 샵·상품이 다를 수 있어요. 날짜별 확정 현황에서 확인하세요.</p> : null}
            {slotOptions[0]?.sourceUrl ? (
              <AnalyticsLink
                href={slotOptions[0].sourceUrl}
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
        ) : rentalOption ? (
          <div className="rounded-lg border bg-white/7 p-4">
            <div className="text-xs font-semibold text-muted-foreground">선택한 렌탈 옵션</div>
            <div className="mt-1 font-semibold">{rentalShop?.name ?? rentalOption.sourceName}</div>
            {rentalOptionPricable ? (
              <div className="mt-1 text-sm text-muted-foreground">
                {rentalOption.label} · {formatCurrency(rentalOption.representativePrice)}
              </div>
            ) : (
              <>
                <div className="mt-1 text-sm text-muted-foreground">{rentalOption.label}</div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">확정 가격을 확인할 수 없어요. 26/27 확정 가격으로 렌탈 옵션을 다시 선택해주세요.</p>
              </>
            )}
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
