"use client";

import { ConfidenceBadge, ConfidenceDot, confidenceMeta } from "@/components/confidence-badge";
import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Check, ChevronDown, ExternalLink, Info, MapPinned } from "lucide-react";
import { createTripAction } from "@/app/actions";
import { AnalyticsLink } from "@/components/analytics-link";
import { AnalyticsTrack } from "@/components/analytics-track";
import { LiftPromoNote } from "@/components/lift-promo-note";
import { PriceContextBanner } from "@/components/price-context-banner";
import { StatusBadge } from "@/components/status-badge";
import { CreateTripSubmit } from "@/components/trip/create-trip-submit";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SelectField } from "@/components/ui/select-field";
import { costRangeLabel, costTotalLabel, estimateTripCost, getRentalOptionsForResort, hasCostAmount, ownCarCostNote, resolveLiftPrice, unpricedCostItems } from "@/lib/pricing";
import { getRecommendations } from "@/lib/recommendation";
import { optionAppliesToDay } from "@/lib/trip-ski-plan";
import { departureLocations } from "@/data/departure-locations";
import { resorts } from "@/data/resorts";
import { defaultVisitDate, formatOpenDate, getNotYetOpenResorts, isOpeningTooUncertain, openingLabel } from "@/lib/season-open";
import { normalizeTransportType } from "@/lib/transport";
import { normalizeTimeSlot } from "@/lib/lift-slots";
import { timeSlotLabels } from "@/lib/constants";
import { useFirebaseSession } from "@/components/auth/firebase-session-sync";
import type { CostEstimate, CostItem, Priority, RentalPriceRule, RentalShop, SkiResort, TripDuration, TripInput } from "@/lib/types";
import { formatCurrency, formatMinutes } from "@/lib/utils";

export default function RecommendationsPage() {
  return (
    <Suspense fallback={<RecommendationsFallback />}>
      <RecommendationsContent />
    </Suspense>
  );
}

function RecommendationsContent() {
  const searchParams = useSearchParams();
  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const input = useMemo(() => parseParams(params), [params]);
  const recommendations = useMemo(() => getRecommendations(input), [input]);
  const usingDefaults = searchParams.size === 0;
  const usingDefaultDate = !params.visitDate;
  const notYetOpen = useMemo(() => getNotYetOpenResorts(input.visitDate), [input.visitDate]);
  const openingUndecided = resorts.filter((resort) => isOpeningTooUncertain(resort, input.visitDate));
  const departureLabel = departureLocations.find((location) => location.id === input.departureLocation)?.label ?? "서울 강남";
  const { isAuthenticated } = useFirebaseSession();

  return (
    <main className="page-shell py-8 md:py-12">
      <AnalyticsTrack eventName="recommendation_view" eventData={{ count: recommendations.length }} />
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-balance text-3xl font-semibold md:text-4xl">추천 스키장 3곳</h1>
          <p className="mt-2 text-sm text-muted-foreground">{departureLabel} 출발 · {input.peopleCount}명 · {formatOpenDate(input.visitDate)} 방문</p>
        </div>
        <a href="/plan?mode=recommend" className="shrink-0">
          <Button variant="secondary">조건 바꾸기</Button>
        </a>
      </div>

      <div className="mt-6 grid gap-2">
        {usingDefaults || usingDefaultDate ? (
          <p className="flex items-start gap-2 text-sm text-muted-foreground" role="status">
            <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            {usingDefaults ? "입력한 조건이 없어 기본 조건(서울 강남·2명)으로 계산했어요." : "방문 날짜를 고르지 않아 가장 가까운 토요일로 계산했어요."} 날짜와 인원을 입력하면 다시 계산돼요.
          </p>
        ) : null}
        {notYetOpen.length ? (
          <p className="flex items-start gap-2 text-sm text-muted-foreground" role="note">
            <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            개장 전이라 제외했어요: {notYetOpen.map((item) => `${item.name} ${formatOpenDate(item.openDate)} ${item.status === "official" ? "개장" : "개장 예정"}`).join(", ")}. 개장일은 날씨에 따라 바뀔 수 있어요.
          </p>
        ) : null}
        {openingUndecided.length ? (
          <p className="flex items-start gap-2 text-sm text-muted-foreground" role="note">
            <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            개장일이 정해지지 않아 제외했어요: {openingUndecided.map((resort) => resort.name).join(", ")}
          </p>
        ) : null}
        <PriceContextBanner compact />
      </div>

      {recommendations.length ? <RecommendationComparison recommendations={recommendations.slice(0, 3)} /> : null}

      <section className="mt-8 grid gap-4">
        {recommendations.length === 0 ? (
          <Card>
            <CardContent className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">
              <div>
                <h2 className="text-2xl font-semibold">조건에 맞는 추천이 없어요</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  야간·교통 조건을 낮추거나 출발지를 바꿔 다시 시도해 주세요
                </p>
              </div>
              <a href="/plan?mode=recommend">
                <Button>조건 바꾸기</Button>
              </a>
            </CardContent>
          </Card>
        ) : recommendations.slice(0, 3).map((recommendation, index) => {
          const resortInput = { ...input, liftTicketTimeSlot: recommendation.liftTicketTimeSlot };
          const carNote = ownCarCostNote(recommendation.cost);
          const card = (
            <Card key={recommendation.resort.id} className={index === 0 ? "overflow-hidden" : "overflow-hidden rounded-none border-0 shadow-none"}>
              <div className="grid lg:grid-cols-[1fr_320px]">
                <div className="p-5 md:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={index === 0 ? "text-xs font-medium text-primary" : "text-xs font-medium text-muted-foreground"}>추천 {index + 1}순위</p>
                      <h2 className="mt-1 text-xl font-semibold md:text-2xl">{recommendation.resort.name}</h2>
                      <OpeningBadge resort={recommendation.resort} />
                      <p className="mt-1 text-sm text-muted-foreground">{[recommendation.resort.region, ...recommendation.resort.tags.slice(0, 3)].join(" · ")}</p>
                    </div>
                  </div>
                  <ul className="mt-5 grid gap-2 text-sm">
                    {recommendation.reasons.slice(0, 3).map((reason) => (
                      <li key={reason} className="flex gap-2">
                        <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
                        {reason}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center gap-2">
                    <AnalyticsLink
                      href={recommendation.resort.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      eventName="external_link_click"
                      eventData={{ type: "official", resortId: recommendation.resort.id }}
                    >
                      <Button variant="secondary" type="button">
                        공식 사이트 <ExternalLink aria-hidden="true" className="h-4 w-4" />
                      </Button>
                    </AnalyticsLink>
                    {recommendation.resort.mapLinks.naver ? (
                      <AnalyticsLink
                        href={recommendation.resort.mapLinks.naver}
                        target="_blank"
                        rel="noreferrer"
                        eventName="external_link_click"
                        eventData={{ type: "naver_map", resortId: recommendation.resort.id }}
                      >
                        <Button variant="ghost" type="button">네이버 지도</Button>
                      </AnalyticsLink>
                    ) : null}
                  </div>
                </div>
                <form action={createTripAction} className="flex flex-col gap-4 border-t bg-muted/30 p-5 md:p-6 lg:border-l lg:border-t-0">
                  {Object.entries(inputToHidden(input)).map(([key, value]) => (
                    <input key={key} type="hidden" name={key} value={value} />
                  ))}
                  <input type="hidden" name="resortId" value={recommendation.resort.id} />
                  <input type="hidden" name="selectedRentalOptionId" value="skip" />
                  <div>
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">예상 총액 · {input.peopleCount}명 <span className="inline-flex items-center gap-1 pl-2"><ConfidenceDot confidence={recommendation.cost.confidence} />{confidenceMeta[recommendation.cost.confidence].label}</span></p>
                    <p className="mt-1 text-3xl font-semibold tabular-nums">{costTotalLabel(recommendation.cost)}</p>
                    {unpricedCostItems(recommendation.cost).length ? (
                      <p className="mt-1 text-xs text-muted-foreground">합계에서 빠진 항목: {unpricedCostItems(recommendation.cost).map((item) => item.label).join(", ")}</p>
                    ) : (
                      <p className="mt-1 text-xs text-muted-foreground">{recommendation.cost.min !== recommendation.cost.max ? `범위 ${costRangeLabel(recommendation.cost)} · ` : ""}{carNote ? "리프트·렌탈" : "리프트·렌탈·교통"}</p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {recommendation.liftTicketTimeSlot === input.liftTicketTimeSlot
                        ? `${timeSlotLabels[recommendation.liftTicketTimeSlot]} 기준`
                        : `${timeSlotLabels[input.liftTicketTimeSlot]}을 팔지 않아 ${timeSlotLabels[recommendation.liftTicketTimeSlot]}으로 계산했어요`}
                    </p>
                    {carNote ? <p className="mt-1 text-xs text-muted-foreground">{carNote}</p> : null}
                  </div>
                  <LiftPromoNote resortId={recommendation.resort.id} timeSlot={recommendation.liftTicketTimeSlot} visitDate={input.visitDate} />
                  <CreateTripSubmit isAuthenticated={isAuthenticated} />
                </form>
              </div>
              <div className="border-t p-4 md:p-6">
                <RentalCostComparison resort={recommendation.resort} input={resortInput} baseEstimate={recommendation.cost} expanded={index === 0} />
              </div>
            </Card>
          );
          if (index === 0) return card;
          return (
            <details key={recommendation.resort.id} className="group rounded-xl border bg-card">
              <summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                <span className="w-4 text-sm tabular-nums text-muted-foreground">{index + 1}</span>
                <span className="min-w-0 flex-1 basis-40"><span className="block truncate text-lg font-semibold">{recommendation.resort.name}</span><span className="block text-sm text-muted-foreground">{recommendation.resort.region} · 이동 {formatMinutes(recommendation.travelMinutes)}</span></span>
                <OpeningBadge resort={recommendation.resort} />
                <span className="text-sm font-medium tabular-nums">{costTotalLabel(recommendation.cost, costRangeLabel(recommendation.cost))}</span>
                <ConfidenceBadge confidence={recommendation.cost.confidence} />
                <span className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-primary group-open:hidden">자세히 <ChevronDown aria-hidden="true" className="h-4 w-4" /></span>
                <span className="ml-auto hidden text-sm font-medium text-muted-foreground group-open:inline">접기</span>
              </summary>
              <div className="border-t">{card}</div>
            </details>
          );
        })}
      </section>
    </main>
  );
}

function RecommendationsFallback() {
  return (
    <main className="page-shell py-8 md:py-12" aria-busy="true">
      <h1 className="text-3xl font-semibold md:text-4xl">추천 결과를 준비하고 있어요</h1>
      <div className="mt-8 h-80 rounded-xl border bg-muted/50" />
    </main>
  );
}

type RentalCostScenario = {
  kind: "official" | "external";
  shop: RentalShop;
  rentalOption: RentalPriceRule;
  estimate: CostEstimate;
};

function RentalCostComparison({ resort, input, baseEstimate, expanded }: { resort: SkiResort; input: TripInput; baseEstimate: CostEstimate; expanded: boolean }) {
  const itemType = getNeededRentalItemType(input);
  const scenarios = itemType ? getRentalCostScenarios(resort, input, itemType) : [];
  const official = scenarios.find((scenario) => scenario.kind === "official");
  const external = scenarios.find((scenario) => scenario.kind === "external");
  const officialUrl = resort.rentalUrl ?? resort.officialUrl;
  const savings = official && external && hasCompleteCost(official.estimate) && hasCompleteCost(external.estimate)
    ? official.estimate.representative - external.estimate.representative
    : null;

  return (
    <details open={expanded} className="min-w-0 max-w-full rounded-xl border bg-card">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-3 py-3 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-sm">공식 리조트와 주변 렌탈샵 비교</span>
          <span className="mt-0.5 block text-xs font-semibold text-muted-foreground">
            {itemType === null ? "장비·의류 보유로 렌탈 비교 제외" : <ScenarioTotals official={official} external={external} />}
          </span>
          {savings !== null && savings !== 0 ? <span className="mt-1 block text-xs font-semibold text-primary">대표 예상액 기준 {savings > 0 ? "주변 샵이" : "공식 렌탈이"}{" "}{formatCurrency(Math.abs(savings))} 낮아요</span> : null}
        </span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
      </summary>
      <div className="min-w-0 space-y-3 overflow-x-auto border-t p-3">
        {!itemType ? (
          <>
            <p className="text-xs leading-5 text-muted-foreground">장비와 의류를 모두 보유한다고 입력해 렌탈비 비교는 생략했어요.</p>
            <BaseCostBreakdown estimate={baseEstimate} />
          </>
        ) : scenarios.length ? (
          <>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {official ? <RentalScenarioCard scenario={official} peopleCount={input.peopleCount} /> : (
                <p className="rounded-lg border border-dashed p-3 text-sm leading-6 text-muted-foreground">이 날짜에 적용할 공식 렌탈 가격을 찾지 못했어요. 공식 요금은 원문에서 확인할 수 있습니다.</p>
              )}
              {external ? <RentalScenarioCard scenario={external} peopleCount={input.peopleCount} /> : (
                <p className="rounded-lg border border-dashed p-3 text-sm leading-6 text-muted-foreground">이 날짜에 적용할 주변 샵 가격을 찾지 못했어요. 지도에서 주변 렌탈샵을 확인해 보세요.</p>
              )}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium">
              <AnalyticsLink href={officialUrl} target="_blank" rel="noreferrer" eventName="external_link_click" eventData={{ type: "official_rental", resortId: resort.id }} className="inline-flex min-h-9 items-center gap-1 text-primary">
                공식 렌탈 요금 <ExternalLink className="h-3 w-3" />
              </AnalyticsLink>
              <AnalyticsLink href={`/resorts?resortId=${resort.id}`} eventName="resort_map_open" eventData={{ resortId: resort.id }} className="inline-flex min-h-9 items-center gap-1 text-primary">
                주변 샵 더 보기 <MapPinned className="h-3 w-3" />
              </AnalyticsLink>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">주변 샵은 해당 날짜에 적용 가능한 가격 자료가 있는 후보 중 낮은 대표 예상액으로 계산했어요. 교통·인원·숙박 입력은 두 경우에 동일하게 적용합니다.</p>
          </>
        ) : (
          <div className="space-y-2 text-xs leading-5 text-muted-foreground">
            <p>선택한 날짜에는 비교할 수 있는 렌탈 가격이 아직 없습니다.</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 font-medium">
              <AnalyticsLink href={officialUrl} target="_blank" rel="noreferrer" eventName="external_link_click" eventData={{ type: "official_rental", resortId: resort.id }} className="inline-flex min-h-9 items-center gap-1 text-primary">공식 렌탈 요금 <ExternalLink className="h-3 w-3" /></AnalyticsLink>
              <AnalyticsLink href={`/resorts?resortId=${resort.id}`} eventName="resort_map_open" eventData={{ resortId: resort.id }} className="inline-flex min-h-9 items-center gap-1 text-primary">주변 샵 더 보기 <MapPinned className="h-3 w-3" /></AnalyticsLink>
            </div>
            <BaseCostBreakdown estimate={baseEstimate} />
          </div>
        )}
      </div>
    </details>
  );
}

function RentalScenarioCard({ scenario, peopleCount }: { scenario: RentalCostScenario; peopleCount: number }) {
  const hasUnknownItems = scenario.estimate.items.some((item) => !hasCostAmount(item));
  const sourceUrl = scenario.rentalOption.sourceUrl ?? scenario.shop.sourceUrl ?? scenario.shop.url;
  const label = scenario.kind === "official" ? "리조트 공식" : "주변 렌탈샵";
  const shopDetails = [
    scenario.kind === "external" && scenario.shop.distanceMinutes !== undefined && scenario.shop.distanceMinutes > 0 ? `약 ${scenario.shop.distanceMinutes}분` : null,
    scenario.kind === "external" && scenario.shop.pickupAvailable ? "픽업 가능" : null
  ].filter(Boolean).join(" · ");

  return (
    <section className="min-w-0 rounded-lg border bg-background p-3" aria-label={`${label} ${scenario.shop.name} 예상 비용`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <StatusBadge>{label}</StatusBadge>
          <h4 className="mt-1 truncate text-sm font-semibold">{scenario.shop.name}</h4>
          {shopDetails ? <p className="mt-0.5 text-xs font-semibold text-muted-foreground">{shopDetails}</p> : null}
        </div>
        <ConfidenceBadge confidence={scenario.estimate.confidence} />
      </div>
      <div className="mt-3 divide-y rounded-md border px-3">
        {scenario.estimate.items.map((item) => <ScenarioCostLine key={item.key} item={item} />)}
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{hasUnknownItems ? "확인된 항목 합계" : "일행 전체 예상"}</p>
          <p className="break-words text-lg font-semibold tabular-nums">{formatCurrency(scenario.estimate.representative)}</p>
        </div>
        <p className="text-right text-xs font-semibold text-muted-foreground">1인 약 {formatCurrency(Math.round(scenario.estimate.representative / peopleCount))}</p>
      </div>
      {sourceUrl ? <AnalyticsLink href={sourceUrl} target="_blank" rel="noreferrer" eventName="external_link_click" eventData={{ type: "rental_price_source", resortId: scenario.shop.resortId, shopId: scenario.shop.id }} className="mt-2 inline-flex min-h-9 items-center gap-1 text-xs font-medium text-primary">렌탈 가격 원문 <ExternalLink className="h-3 w-3" /></AnalyticsLink> : null}
    </section>
  );
}

function ScenarioCostLine({ item }: { item: CostItem }) {
  const label = item.key.startsWith("lift_ticket") ? "리프트권" : item.key === "rental" ? "장비·의류" : item.key.startsWith("transport") ? "교통" : item.label;
  const amount = hasCostAmount(item) ? formatCostItem(item) : "가격 확인 필요";
  return (
    <div className="flex items-start justify-between gap-2 py-2 text-xs">
      <div className="min-w-0">
        <p className="font-medium">{label}</p>
        {item.sourceName || item.confidence !== "confirmed" ? <p className="mt-0.5 truncate text-xs font-medium text-muted-foreground">{item.sourceName ?? confidenceMeta[item.confidence].label}</p> : null}
      </div>
      <div className="shrink-0 text-right">
        <p className="flex items-center justify-end gap-2 font-semibold"><ConfidenceDot confidence={item.confidence} />{amount}</p>
        {item.sourceUrl ? <AnalyticsLink href={item.sourceUrl} target="_blank" rel="noreferrer" eventName="external_link_click" eventData={{ type: "price_source", sourceName: item.sourceName ?? item.key }} className="text-xs font-medium text-primary">출처</AnalyticsLink> : null}
      </div>
    </div>
  );
}

function BaseCostBreakdown({ estimate }: { estimate: CostEstimate }) {
  return (
    <div className="space-y-2 rounded-lg border bg-background p-3">
      <p className="text-xs font-semibold text-foreground">기본 예상액 구성</p>
      {estimate.items.map((item) => <BaseCostLine key={item.key} item={item} />)}
    </div>
  );
}

function BaseCostLine({ item }: { item: CostItem }) {
  return (
    <div className="flex items-start justify-between gap-3 text-xs">
      <div className="min-w-0">
        <p className="font-medium text-foreground">{item.label}</p>
        {item.sourceName ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.sourceName}</p> : null}
      </div>
      <div className="shrink-0 text-right">
        <p className="font-semibold text-foreground">{hasCostAmount(item) ? formatCostItem(item) : "가격 확인 필요"}</p>
        {item.sourceUrl ? <AnalyticsLink href={item.sourceUrl} target="_blank" rel="noreferrer" eventName="external_link_click" eventData={{ type: "price_source", sourceName: item.sourceName ?? item.key }} className="text-xs font-medium text-primary">출처</AnalyticsLink> : null}
      </div>
    </div>
  );
}

function getRentalCostScenarios(resort: SkiResort, input: TripInput, itemType: RentalPriceRule["itemType"]): RentalCostScenario[] {
  const matchingDay = { date: input.visitDate, timeSlot: input.liftTicketTimeSlot };
  const officialLift = resolveLiftPrice(resort.id, input.liftTicketTimeSlot, input.visitDate);
  const officialLiftPrice = officialLift?.adultPrice ?? officialLift?.priceMin;
  const optionsByShop = getRentalOptionsForResort(resort.id);
  const candidates = optionsByShop.flatMap(({ shop, options }) => {
    const rentalOption = options
      .filter((option) => option.itemType === itemType)
      .filter((option) => option.representativePrice !== undefined || option.priceMin !== undefined)
      .filter((option) => itemType !== "equipment" || !option.rideType || input.rideType === "both" || option.rideType === input.rideType || option.rideType === "all")
      .filter((option) => optionAppliesToDay(option, matchingDay))
      .sort((left, right) => (left.representativePrice ?? left.priceMin ?? Number.MAX_SAFE_INTEGER) - (right.representativePrice ?? right.priceMin ?? Number.MAX_SAFE_INTEGER))[0];
    if (!rentalOption) return [];

    const kind = shop.id.endsWith("official-rental") ? "official" : "external";
    const liftOption = kind === "external"
      ? options
        .filter((option) => option.itemType === "lift_ticket" && optionAppliesToDay(option, matchingDay))
        .filter((option) => !option.requiresFullRental || itemType === "equipment_clothing_package")
        .filter((option) => option.representativePrice !== undefined || option.priceMin !== undefined)
        .filter((option) => officialLiftPrice === undefined || (option.representativePrice ?? option.priceMin ?? Number.MAX_SAFE_INTEGER) < officialLiftPrice)
        .sort((left, right) => (left.representativePrice ?? left.priceMin ?? Number.MAX_SAFE_INTEGER) - (right.representativePrice ?? right.priceMin ?? Number.MAX_SAFE_INTEGER))[0]
      : undefined;

    return [{
      kind,
      shop,
      rentalOption,
      estimate: estimateTripCost(resort, input, rentalOption.id, undefined, liftOption?.id)
    } satisfies RentalCostScenario];
  });

  const official = candidates.find((scenario) => scenario.kind === "official");
  const external = candidates
    .filter((scenario) => scenario.kind === "external")
    .sort((left, right) => left.estimate.representative - right.estimate.representative)[0];
  return [official, external].filter((scenario): scenario is RentalCostScenario => Boolean(scenario));
}

function getNeededRentalItemType(input: TripInput): RentalPriceRule["itemType"] | null {
  const needsEquipment = !input.ownsEquipment || input.priorities.includes("rental");
  const needsClothing = !input.ownsClothing;
  if (needsEquipment && needsClothing) return "equipment_clothing_package";
  if (needsEquipment) return "equipment";
  if (needsClothing) return "clothing";
  return null;
}

function hasCompleteCost(estimate: CostEstimate) {
  return estimate.items.length > 0 && estimate.items.every(hasCostAmount);
}

function OpeningBadge({ resort }: { resort: SkiResort }) {
  const label = openingLabel(resort);
  return label ? <StatusBadge tone="warn">{label}</StatusBadge> : null;
}

// 공식·주변 시나리오 중 가격을 계산할 수 있는 쪽만 보여준다. 없는 쪽은
// "가격 미확인" 배지 대신 아예 안 띄운다.
function ScenarioTotals({ official, external }: { official?: RentalCostScenario; external?: RentalCostScenario }) {
  const parts = [
    official ? `공식 ${costTotalLabel(official.estimate)}` : null,
    external ? `주변 ${costTotalLabel(external.estimate)}` : null
  ].filter((part): part is string => Boolean(part));
  if (!parts.length) return null;
  return <>{parts.join(" · ")}</>;
}

function formatCostItem(item: CostItem) {
  if (item.referenceAmount !== undefined) return `별도 · 약 ${formatCurrency(item.referenceAmount)}`;
  if (item.min !== undefined && item.max !== undefined && item.min !== item.max) {
    return `${formatCurrency(item.min)}~${formatCurrency(item.max)}`;
  }
  return formatCurrency(item.representative ?? item.min ?? item.max ?? 0);
}

function RecommendationComparison({ recommendations }: { recommendations: ReturnType<typeof getRecommendations> }) {
  return (
    <section className="mt-8 overflow-hidden rounded-xl border bg-card" aria-labelledby="comparison-title">
      <h2 id="comparison-title" className="border-b px-5 py-4 text-base font-semibold">한눈에 비교</h2>
      <div className="relative"><div className="overscroll-x-contain overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="text-xs text-muted-foreground"><tr><th className="sticky left-0 z-10 bg-card px-5 py-3 font-medium">기준</th>{recommendations.map((item, index) => <th key={item.resort.id} className={`px-4 py-3 text-sm font-semibold text-foreground ${index === 0 ? "bg-primary/5" : ""}`}>{item.resort.name}</th>)}</tr></thead>
          <tbody className="divide-y">
            <ComparisonRow label="예상 이동" values={recommendations.map((item) => formatMinutes(item.travelMinutes))} />
            <ComparisonRow label="예상 총액" strong values={recommendations.map((item) => costTotalLabel(item.cost, costRangeLabel(item.cost)))} />
            <ComparisonRow label="리프트권 기준" values={recommendations.map((item) => timeSlotLabels[item.liftTicketTimeSlot])} />
            {recommendations.some((item) => ownCarCostNote(item.cost)) ? <ComparisonRow label="자차 교통비" values={recommendations.map((item) => ownCarCostNote(item.cost)?.replace("자차 교통비 ", "") ?? "확인 필요")} /> : null}
            <ComparisonRow label="가격 신뢰도" values={recommendations.map((item) => <ConfidenceBadge key={item.resort.id} confidence={item.cost.confidence} />)} />
            <ComparisonRow label="렌탈 후보" values={recommendations.map((item) => `${item.rentalShops.length}곳`)} />
            <ComparisonRow label="추천 이유" values={recommendations.map((item) => item.reasons[0] ?? "조건 확인 필요")} />
          </tbody>
        </table>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-card to-transparent md:hidden" /></div>
      <p className="border-t px-5 py-3 text-xs text-muted-foreground">이동 시간과 자차 교통비는 출발지 대표 지점 기준의 추정치이고, 자차 교통비는 예상 총액에 들어가지 않아요</p>
    </section>
  );
}

function ComparisonRow({ label, values, strong = false }: { label: string; values: React.ReactNode[]; strong?: boolean }) {
  return <tr><th className="sticky left-0 z-10 whitespace-nowrap bg-card px-5 py-3 text-sm font-normal text-muted-foreground">{label}</th>{values.map((value, index) => <td key={`${label}-${index}`} className={`px-4 py-3 tabular-nums ${strong ? "font-semibold" : "font-medium"} ${index === 0 ? "bg-primary/5" : ""}`}>{value}</td>)}</tr>;
}

function parseParams(params: Record<string, string | string[] | undefined>): TripInput {
  const value = (key: string, fallback = "") => {
    const raw = params[key];
    return Array.isArray(raw) ? raw[0] ?? fallback : raw ?? fallback;
  };
  return {
    // 날짜를 비워 두면 가격 규칙을 찾을 수 없어 합계가 크게 낮아지므로 가장 가까운 토요일로 계산한다.
    visitDate: value("visitDate") || defaultVisitDate(),
    endDate: value("endDate") || undefined,
    departureLocation: value("departureLocation", "seoul-gangnam"),
    peopleCount: Number(value("peopleCount", "2")),
    tripDuration: value("tripDuration", "same_day") as TripDuration,
    skillLevel: value("skillLevel", "beginner") as TripInput["skillLevel"],
    rideType: value("rideType", "ski") as TripInput["rideType"],
    ownsEquipment: value("ownsEquipment", "false") === "true",
    ownsClothing: value("ownsClothing", "false") === "true",
    transportType: normalizeTransportType(value("transportType", "car")),
    budgetMin: Number(value("budgetMin", "0")) || undefined,
    budgetMax: Number(value("budgetMax", "0")) || undefined,
    priorities: [value("priority1", "beginner"), value("priority2", "close"), value("priority3", "rental")] as Priority[],
    liftTicketTimeSlot: normalizeTimeSlot(value("liftTicketTimeSlot", "4h")),
    lodgingCostInput: Number(value("lodgingCostInput", "0")) || undefined
  };
}

function inputToHidden(input: TripInput) {
  return {
    visitDate: input.visitDate,
    endDate: input.endDate ?? input.visitDate,
    departureLocation: input.departureLocation,
    peopleCount: String(input.peopleCount),
    tripDuration: input.tripDuration,
    skillLevel: input.skillLevel,
    rideType: input.rideType,
    ownsEquipment: String(input.ownsEquipment),
    ownsClothing: String(input.ownsClothing),
    transportType: input.transportType,
    budgetMin: String(input.budgetMin ?? ""),
    budgetMax: String(input.budgetMax ?? ""),
    priority1: input.priorities[0],
    priority2: input.priorities[1],
    priority3: input.priorities[2],
    liftTicketTimeSlot: input.liftTicketTimeSlot,
    lodgingCostInput: String(input.lodgingCostInput ?? "")
  };
}
