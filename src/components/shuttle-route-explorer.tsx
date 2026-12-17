"use client";

import { useMemo, useState } from "react";
import { ArrowRight, BusFront, CalendarDays, ChevronDown, Clock3, ExternalLink, MapPin, Search, ShieldCheck, TicketCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { FilterChip } from "@/components/ui/filter-chip";
import { SubmitButton } from "@/components/ui/submit-button";
import { getShuttleRegions, getShuttleStopsForDirection, isConfirmedShuttleRoute, routeSupportsShuttleDirection, searchShuttleRoutes } from "@/data/ski-shuttles";
import type { SkiShuttleRoute } from "@/lib/types";

type ExplorerProps = { routes: SkiShuttleRoute[]; destinationName?: string; direction?: "outbound" | "return"; compact?: boolean; selectedRouteId?: string | null; selectedStopId?: string | null; access?: { name: string; value: string }; saveAction?: (data: FormData) => void | Promise<void>; canEdit?: boolean; decision?: string; extraFields?: Record<string, string> };

export function ShuttleRouteExplorer({ routes, destinationName, direction = "outbound", compact = false, selectedRouteId, selectedStopId, access, saveAction, canEdit = false, decision = "shuttle", extraFields }: ExplorerProps) {
  const regions = useMemo(() => getShuttleRegions(routes.filter(route => routeSupportsShuttleDirection(route, direction))), [direction, routes]);
  const [region, setRegion] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(selectedRouteId ?? null);
  const [routePickerOpen, setRoutePickerOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const filtered = useMemo(() => searchShuttleRoutes(routes, query, region, direction), [direction, query, region, routes]);
  const selected = filtered.find(route => route.id === selectedId) ?? (filtered.length === 1 ? filtered[0] : null);
  const groupedRoutes = useMemo(() => {
    const groups = new Map<string, SkiShuttleRoute[]>();
    for (const route of filtered) groups.set(route.region, [...(groups.get(route.region) ?? []), route]);
    return [...groups.entries()];
  }, [filtered]);

  const selectRoute = (id: string) => {
    setSelectedId(id);
    // 넓은 화면은 목록 옆에 상세가 보인다. 한 줄 배치에서는 상세가 긴 목록 아래로 밀려 Drawer로 띄운다.
    if (!window.matchMedia("(min-width: 1024px)").matches) setDetailOpen(true);
  };
  const detail = selected ? <RouteDetail key={`${selected.id}-${direction}`} route={selected} direction={direction} selectedStopId={selected.id === selectedRouteId ? selectedStopId : null} access={access} saveAction={saveAction} canEdit={canEdit} decision={decision} extraFields={extraFields} /> : null;

  return <div className="min-w-0 max-w-full space-y-4" data-testid="shuttle-route-explorer">
    <div className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-[linear-gradient(135deg,hsl(var(--card)),hsl(var(--primary)/.08))] p-4 sm:p-5">
      <div className="flex items-start gap-3"><span className="rounded-xl bg-muted/60 p-3 text-foreground"><BusFront className="h-5 w-5" /></span><div><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{direction === "outbound" ? `내 출발지에서 ${destinationName ?? routes[0]?.arrivalName ?? "스키장"}까지` : `${destinationName ?? routes[0]?.arrivalName ?? "스키장"}에서 돌아오는 길`}</p><span className="rounded-full bg-muted/60 px-2 py-1 text-xs font-semibold text-foreground">시즌별 운행 정보</span></div><p className="mt-1 text-sm leading-6 text-muted-foreground">{direction === "outbound" ? "도시나 역 이름을 찾으면 새벽 탑승지와 시간을 볼 수 있어요." : "돌아올 하차지를 먼저 고르세요. 귀가 출발 시간과 탑승 위치는 가는 편과 별도로 표시됩니다."} 노선의 시즌과 운영사 원문을 함께 확인하세요.</p></div></div>
      {compact ? <div className="mt-4 space-y-3">
        <Button type="button" variant="secondary" className="h-auto min-h-14 w-full justify-between gap-3 py-3 text-left hover:translate-y-0" onClick={() => setRoutePickerOpen(true)}>
          <span className="min-w-0"><span className="block text-xs font-medium text-muted-foreground">{selected ? `${selected.region} · ${selected.operator}` : `${filtered.length}개 노선`}</span><span className="mt-0.5 block truncate font-semibold">{selected?.name ?? "노선 선택하기"}</span></span>
          <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Button>
        <Dialog open={routePickerOpen} onOpenChange={setRoutePickerOpen}>
          <DialogContent className="grid-rows-[auto_minmax(0,1fr)] max-h-[90svh] max-w-3xl overflow-hidden p-0">
            <DialogHeader className="border-b px-5 pb-4 pt-5 pr-12">
              <DialogTitle>노선 선택하기</DialogTitle>
              <DialogDescription>지역별 노선을 살펴보고 이용할 노선을 선택하세요.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 overflow-y-auto px-5 pb-5">
              <label className="relative block"><span className="sr-only">{direction === "outbound" ? "출발 도시 또는 탑승지 검색" : "귀가 도시 또는 하차지 검색"}</span><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={event => { setQuery(event.target.value); setSelectedId(null); }} placeholder={direction === "outbound" ? "예: 수원, 동래역, 전주" : "예: 대구, 광주, 사당역"} className="h-12 w-full rounded-xl border bg-background pl-10 pr-3 text-sm font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>
              <div className="flex max-w-full gap-2 overflow-x-auto pb-1" aria-label="셔틀 권역 필터"><FilterChip active={region === "all"} onClick={() => { setRegion("all"); setSelectedId(null); }}>전국</FilterChip>{regions.map(item => <FilterChip key={item} active={region === item} onClick={() => { setRegion(item); setSelectedId(null); }}>{item}</FilterChip>)}</div>
              {groupedRoutes.length ? <div className="space-y-5">{groupedRoutes.map(([groupRegion, regionRoutes]) => <section key={groupRegion}><h3 className="mb-2 text-sm font-semibold">{groupRegion} 출발</h3><div className="grid gap-2 sm:grid-cols-2">{regionRoutes.map(route => <RouteChoice key={route.id} route={route} direction={direction} selected={selectedId === route.id} onSelect={() => { setSelectedId(route.id); setRoutePickerOpen(false); }} />)}</div></section>)}</div> : <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">등록된 시즌 노선에서 찾지 못했어요. 다른 도시명이나 가까운 광역시를 검색해 보세요.</p>}
            </div>
          </DialogContent>
        </Dialog>
      </div> : <>
        <label className="relative mt-4 block"><span className="sr-only">{direction === "outbound" ? "출발 도시 또는 탑승지 검색" : "귀가 도시 또는 하차지 검색"}</span><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={event => { setQuery(event.target.value); setSelectedId(null); }} placeholder={direction === "outbound" ? "예: 수원, 동래역, 전주" : "예: 대구, 광주, 사당역"} className="h-12 w-full rounded-xl border bg-background pl-10 pr-3 text-sm font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20" /></label>
        <div className="mt-3 flex max-w-full gap-2 overflow-x-auto pb-1" aria-label="셔틀 권역 필터"><FilterChip active={region === "all"} onClick={() => { setRegion("all"); setSelectedId(null); }}>전국</FilterChip>{regions.map(item => <FilterChip key={item} active={region === item} onClick={() => { setRegion(item); setSelectedId(null); }}>{item}</FilterChip>)}</div>
      </>}
    </div>

    <div className={compact ? "min-w-0" : "grid min-w-0 gap-3 lg:grid-cols-[minmax(250px,.72fr)_minmax(0,1.28fr)]"}>
      {!compact ? <div className="min-w-0 space-y-2 lg:max-h-[520px] lg:overflow-y-auto lg:pr-1" aria-label="검색된 셔틀 노선">
        {filtered.map(route => <RouteChoice key={route.id} route={route} direction={direction} selected={selected?.id === route.id} onSelect={() => selectRoute(route.id)} />)}
        {filtered.length === 0 ? <div className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">등록된 시즌 노선에서 찾지 못했어요.<br />다른 도시명이나 가까운 광역시를 검색해 보세요.</div> : null}
      </div> : null}

      {detail ? <div className={compact ? "min-w-0" : "hidden min-w-0 lg:block"}>{detail}</div> : <div className="hidden min-h-64 place-items-center rounded-2xl border border-dashed bg-muted/20 p-6 text-center lg:grid"><div><MapPin className="mx-auto h-6 w-6 text-primary" /><p className="mt-3 font-semibold">노선을 하나 선택하세요</p><p className="mt-1 text-sm text-muted-foreground">{direction === "outbound" ? "탑승 순서와 운행 조건" : "귀가 출발 정보와 하차지"}가 여기에 표시됩니다.</p></div></div>}
    </div>
    {!compact ? <Drawer open={detailOpen && Boolean(selected)} onOpenChange={setDetailOpen}>
      <DrawerContent aria-describedby={undefined} className="px-4 pb-0">
        <DrawerTitle className="sr-only">{selected?.name} 노선 상세</DrawerTitle>
        {detail}
        <div className="sticky bottom-0 -mx-4 mt-4 border-t bg-card px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3"><DrawerClose asChild><Button type="button" variant="secondary" className="h-11 w-full">닫고 다른 노선 보기</Button></DrawerClose></div>
      </DrawerContent>
    </Drawer> : null}
  </div>;
}

function RouteChoice({ route, direction, selected, onSelect }: { route: SkiShuttleRoute; direction: "outbound" | "return"; selected: boolean; onSelect: () => void }) {
  const stops = getShuttleStopsForDirection(route, direction);
  return <button type="button" onClick={onSelect} aria-pressed={selected} className={`w-full rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${selected ? "border-primary bg-primary/5 shadow-sm" : "bg-card hover:border-primary/40 hover:bg-muted/40"}`}><span className="flex items-start justify-between gap-3"><span className="min-w-0"><span className="block text-xs font-semibold text-primary">{route.season} · {route.region}</span><span className="mt-1 block font-semibold">{route.name}</span><span className="mt-1 block text-xs text-muted-foreground">{route.operator} · {direction === "outbound" ? "탑승지" : "하차지"} {stops.length ? `${stops.length}곳` : "운영사 재확인"}</span></span><ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" /></span></button>;
}

function RouteDetail({ route, direction, selectedStopId, access, saveAction, canEdit, decision, extraFields }: { route: SkiShuttleRoute; direction: "outbound" | "return"; selectedStopId?: string | null; access?: { name: string; value: string }; saveAction?: (data: FormData) => void | Promise<void>; canEdit: boolean; decision: string; extraFields?: Record<string, string> }) {
  const stops = getShuttleStopsForDirection(route, direction);
  const initialStopId = selectedStopId && stops.some(stop => stop.id === selectedStopId) ? selectedStopId : stops[0]?.id ?? "";
  const [stopId, setStopId] = useState(initialStopId);
  const selectedStop = stops.find(stop => stop.id === stopId);
  const returnService = route.returnService;
  const scheduleConfirmed = direction === "outbound" ? isConfirmedShuttleRoute(route) : Boolean(returnService?.departureTime);
  const directionNote = direction === "outbound" ? route.operationNote : returnService?.note ?? "25/26 귀가편의 승차 위치·시간을 운영사에 다시 확인하세요.";
  return <article className="overflow-hidden rounded-2xl border bg-card" aria-live="polite">
    <div className="border-b bg-muted/35 p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold text-primary">{route.operator}</p><h3 className="mt-1 text-xl font-semibold">{route.name}</h3></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${scheduleConfirmed ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200" : "bg-muted/60 text-foreground"}`}>{scheduleConfirmed ? (direction === "outbound" ? "확정 시간표" : "귀가 시간 확인") : "시간 재확인"}</span></div><div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"><span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4" />{directionNote}</span>{route.priceLabel ? <span className="font-medium text-foreground">{route.priceLabel}</span> : null}</div></div>
    <div className="p-4 sm:p-5">
      {direction === "return" ? <div className="mb-4 rounded-xl border border-border bg-muted/60 p-3"><p className="text-xs font-semibold text-foreground">리조트 출발</p><p className="mt-1 font-semibold">{returnService?.departureName ?? "운영사 지정 승차지"}{returnService?.departureTime ? ` · ${returnService.departureTime}` : " · 시간 재확인"}</p></div> : null}
      {stops.length ? <ol className="relative space-y-0 before:absolute before:bottom-4 before:left-[21px] before:top-4 before:w-px before:bg-border">{stops.map((stop, index) => <li key={stop.id} className="relative flex min-h-14 items-start gap-3 pb-3 last:pb-0"><button type="button" onClick={() => setStopId(stop.id)} aria-label={`${stop.name} ${direction === "outbound" ? "탑승지" : "하차지"} 선택`} className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition ${stopId === stop.id ? "border-primary bg-primary text-primary-foreground" : "bg-background text-primary"}`}>{index + 1}</button><span className="min-w-0 pt-1"><span className="block font-semibold">{stop.name}</span><span className="mt-0.5 block text-xs text-muted-foreground">{stop.city}{direction === "outbound" ? (stop.departureTime ? ` · ${stop.departureTime} 출발` : " · 출발 시간 재확인") : (stop.arrivalTime ? ` · ${stop.arrivalTime} 도착 예정` : " · 귀가 하차지")}{stop.oneWayFareAdult ? ` · 편도 ${stop.oneWayFareAdult.toLocaleString("ko-KR")}원` : ""}</span></span></li>)}</ol> : <div className="rounded-xl border border-dashed p-4 text-sm leading-6 text-muted-foreground">운영사가 25/26 귀가 하차지와 시간을 공개하지 않았어요. 원문에서 귀가편을 확인한 뒤 예약하세요.</div>}
      <RouteTerms route={route} direction={direction} selectedStop={selectedStop} />
      {saveAction && access && stops.length ? <form action={saveAction} className="mt-4 space-y-3"><input type="hidden" name={access.name} value={access.value} /><input type="hidden" name="decision" value={decision} />{Object.entries(extraFields ?? {}).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}<input type="hidden" name="shuttleRouteId" value={route.id} /><input type="hidden" name="shuttleStopId" value={stopId} />{canEdit ? <SubmitButton className="w-full" pendingText="셔틀 계획 저장 중…">{direction === "outbound" ? "이 노선·탑승지 저장" : "이 귀가 노선·하차지 저장"}</SubmitButton> : null}</form> : null}
      <div className="mt-4 flex items-center gap-3 rounded-xl bg-muted/60 p-3"><ShieldCheck className="h-5 w-5 shrink-0 text-foreground" /><p className="text-xs leading-5"><strong>{direction === "outbound" ? route.arrivalName : returnService?.departureName ?? "귀가편 운영사 확인"}</strong>{direction === "outbound" && route.returnTime ? ` · 귀가차 ${route.returnTime}` : ""}<br /><span className="text-muted-foreground">가는 편과 오는 편은 날짜·노선·정류장을 각각 저장하세요.</span></p></div><a href={route.bookingUrl} target="_blank" rel="noreferrer" className="mt-4 block"><Button type="button" variant={saveAction ? "secondary" : "primary"} className="w-full justify-between">운영사 예약·원문 확인 <ExternalLink className="h-4 w-4" /></Button></a>{route.operatorPhone ? <p className="mt-2 text-center text-xs text-muted-foreground">전화 문의 {route.operatorPhone}</p> : null}
    </div>
  </article>;
}
function RouteTerms({ route, direction, selectedStop }: { route: SkiShuttleRoute; direction: "outbound" | "return"; selectedStop?: SkiShuttleRoute["stops"][number] }) {
  const fare = route.fare;
  const fareText = direction === "return" && selectedStop?.oneWayFareAdult !== undefined ? `편도 ${selectedStop.oneWayFareAdult.toLocaleString("ko-KR")}원` : selectedStop?.roundTripFareAdult !== undefined ? `왕복 ${selectedStop.roundTripFareAdult.toLocaleString("ko-KR")}원` : fare?.roundTripAdult !== undefined ? `왕복 ${fare.roundTripAdult.toLocaleString("ko-KR")}원` : fare?.oneWayAdult !== undefined ? `편도 ${fare.oneWayAdult.toLocaleString("ko-KR")}원` : fare?.seasonPassAdult !== undefined ? `시즌권 ${fare.seasonPassAdult.toLocaleString("ko-KR")}원` : fare?.type === "free" ? "무료" : route.priceLabel ?? "예약 원문 확인";
  return <div className="mt-4 grid gap-2 rounded-xl border bg-muted/25 p-3 text-xs sm:grid-cols-2"><Term icon={<TicketCheck />} label="요금" value={fareText} /><Term icon={<CalendarDays />} label="운행" value={[route.service?.period, route.service?.days].filter(Boolean).join(" · ") || route.operationNote} />{route.service?.reservationDeadline ? <Term icon={<Clock3 />} label="예약 마감" value={route.service.reservationDeadline} /> : null}{route.service?.minimumPassengers ? <Term icon={<Users />} label="최소 인원" value={`${route.service.minimumPassengers}명`} /> : null}{route.service?.bookingRequirement ? <div className="sm:col-span-2"><Term icon={<ShieldCheck />} label="예약 조건" value={route.service.bookingRequirement} /></div> : null}</div>;
}
function Term({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) { return <div className="flex items-start gap-2"><span className="mt-0.5 text-primary [&>svg]:h-4 [&>svg]:w-4">{icon}</span><p><span className="font-semibold">{label}</span><span className="ml-2 text-muted-foreground">{value}</span></p></div>; }
