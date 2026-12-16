"use client";

import { ConfidenceDot } from "@/components/confidence-badge";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Plus, ReceiptText, Trash2, Users } from "lucide-react";
import { updateTripBudgetSafeAction } from "@/app/actions";
import { showActionResult } from "@/components/action-result-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { SelectField } from "@/components/ui/select-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { announceTripCostPreview } from "@/components/trip/trip-cost-events";
import { CostWarningBadge, CostWarningNote } from "@/components/trip/cost-warning";
import { summarizeBudget } from "@/lib/trip-cost-summary";
import { calculateTripBudget, type TripBudgetState, type TripExpenseCategory } from "@/lib/trip-budget";
import type { CostEstimate, CostItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { transportTypeLabel } from "@/lib/transport";
import { rentalOptionIds, type TripSkiPlan } from "@/lib/trip-ski-plan";
import { timeSlotLabels } from "@/lib/constants";

type BudgetTrip = {
  id: string;
  peopleCount: number;
  lodgingName: string | null;
  splitCount: number;
  budgetData: TripBudgetState;
  selectedRecommendation: unknown;
  resortId: string;
  liftTicketTimeSlot: string;
  selectedRentalOptionId: string | null;
  selectedLiftTicketOptionId: string | null;
  transportType: string;
  skiPlan: TripSkiPlan;
};

const categories: Array<{ value: TripExpenseCategory; label: string }> = [
  { value: "meal", label: "식비" }, { value: "fuel", label: "주유" }, { value: "toll", label: "통행료" },
  { value: "parking", label: "주차" }, { value: "transport", label: "추가 교통" }, { value: "other", label: "기타" }
];
const budgetCostKeys = [
  { key: "lift_ticket", label: "리프트권" },
  { key: "rental", label: "렌탈" },
  { key: "transport", label: "교통비" },
  { key: "lodging", label: "숙박비" }
] as const;

function recommendationCost(value: unknown): CostEstimate | null {
  if (!value || typeof value !== "object" || !("cost" in value)) return null;
  return (value as { cost?: CostEstimate }).cost ?? null;
}

// 항목별 금액 라벨. 두 축을 섞지 않는다: 사용자가 직접 입력했으면 "직접확정",
// 아니면 가격 데이터의 출처를 "공식가/추정치/미확인"으로 보여준다.
// 항목이 없으면 아직 고를 수 있는 가격이 없어 "직접 입력"이다.
export function budgetItemPriceLabel(overridden: boolean, confidence?: CostItem["confidence"]): string {
  if (overridden) return "직접확정";
  if (!confidence) return "직접 입력";
  if (confidence === "confirmed") return "공식가";
  if (confidence === "unavailable") return "미확인";
  return "추정치";
}

export function TripBudgetWorkspace({ trip, basePath, editToken, shareToken, canEdit = true, rentalOptions }: {
  trip: BudgetTrip; basePath: string; editToken?: string; shareToken?: string; canEdit?: boolean;
  rentalOptions?: Array<{ value: string; label: string }>;
}) {
  const [budget, setBudget] = useState(trip.budgetData);
  const router = useRouter();
  const [splitCount, setSplitCount] = useState(trip.splitCount || trip.peopleCount);
  const [dirty, setDirty] = useState(false);
  const totals = useMemo(() => calculateTripBudget(recommendationCost(trip.selectedRecommendation), budget, splitCount), [trip.selectedRecommendation, budget, splitCount]);
  useEffect(() => {
    announceTripCostPreview(summarizeBudget(recommendationCost(trip.selectedRecommendation), budget, splitCount));
  }, [trip.selectedRecommendation, budget, splitCount]);
  const summary = useMemo(() => summarizeBudget(recommendationCost(trip.selectedRecommendation), budget, splitCount), [trip.selectedRecommendation, budget, splitCount]);
  const referenceKeys = useMemo(() => new Set((recommendationCost(trip.selectedRecommendation)?.items ?? []).filter(item => item.referenceSeason).map(item => item.key)), [trip.selectedRecommendation]);
  const plannedRentalDays = trip.skiPlan.days.filter(day => rentalOptionIds(day).length > 0).length;
  const rentalLabel = plannedRentalDays ? `${trip.skiPlan.days.length}일 중 ${plannedRentalDays}일 선택됨` : "렌탈하지 않음 / 미정";
  const liftLabel = `${trip.skiPlan.days.length}일 · ${[...new Set(trip.skiPlan.days.map(day => timeSlotLabels[day.timeSlot]))].join(" · ")}`;
  const transportLabel = trip.skiPlan.transportLegs.map(leg => `${leg.direction === "outbound" ? "갈 때" : "올 때"} ${transportTypeLabel(leg.transportType)}`).join(" · ");
  const lodgingNames = [...new Set(trip.skiPlan.lodgingNights.map(night => night.lodgingName).filter((name): name is string => Boolean(name)))];
  const lodgingLabel = trip.skiPlan.lodgingNights.length ? `${trip.skiPlan.lodgingNights.length}박 · ${lodgingNames.join(", ") || "미정"}` : "당일치기 · 숙박 없음";
  const addExpense = () => {
    setBudget(current => ({ ...current, extras: [...current.extras, { id: crypto.randomUUID(), category: "meal", title: "", amount: 0 }] }));
    setDirty(true);
  };
  useEffect(() => {
    if (!dirty) return;
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const warnBeforeNavigation = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!anchor || anchor.target === "_blank") return;
      if (window.confirm("저장하지 않은 비용 변경사항이 있습니다. 이 페이지를 떠날까요?")) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    document.addEventListener("click", warnBeforeNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", warnBeforeUnload);
      document.removeEventListener("click", warnBeforeNavigation, true);
    };
  }, [dirty]);

  async function saveBudget(formData: FormData) {
    formData.set("extras", JSON.stringify(budget.extras));
    const result = await updateTripBudgetSafeAction(formData);
    showActionResult(result);
    if (result.ok) {
      setDirty(false);
      router.refresh();
    }
  }

  return (
    <Card className="overflow-hidden" data-testid="trip-budget-workspace">
      <CardHeader className="border-b">
        <div className="flex items-start justify-between gap-3">
          <div><h1 data-trip-workspace-title tabIndex={-1} className="text-pretty text-xl font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">비용 확정과 1/N 정산</h1><p className="mt-2 text-sm text-muted-foreground">쓴 돈과 쓸 돈을 한눈에 보고, 실제 결제 금액으로 확정하세요.</p></div>
          <ReceiptText aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="space-y-6 p-4 sm:p-6">
        <form action={saveBudget} onChange={() => setDirty(true)} className="space-y-6">
          <input type="hidden" name={editToken ? "editToken" : shareToken ? "shareToken" : "tripId"} value={editToken ?? shareToken ?? trip.id} />
          <input type="hidden" name="extras" value={JSON.stringify(budget.extras)} />

          <BudgetHero totals={totals} summary={summary} splitCount={splitCount} onSplitChange={value => { setSplitCount(value); setDirty(true); }} />

          <section aria-labelledby="budget-choices-title">
            <div className="mb-3"><h2 id="budget-choices-title" className="font-semibold">현재 선택</h2><p className="mt-1 text-xs text-muted-foreground">선택을 바꾸려면 해당 작업공간으로 이동하세요.</p></div>
            <div className="grid gap-2 sm:grid-cols-2">
              <ChoiceSummary label="리프트권" value={liftLabel} href={`${basePath}?view=rental_lift#lift`} />
              <ChoiceSummary label="렌탈샵·상품" value={rentalLabel} href={`${basePath}?view=rental_lift`} />
              <ChoiceSummary label="교통" value={transportLabel} href={`${basePath}?view=transport`} />
              <ChoiceSummary label="숙소" value={lodgingLabel} href={`${basePath}?view=lodging`} />
            </div>
          </section>

          <section>
            <h2 className="mb-3 font-semibold">자동 계산 금액을 실제 금액으로 직접 확정</h2>
            {referenceKeys.size ? <p className="mb-3 rounded-md bg-muted/60 px-3 py-2 text-sm text-muted-foreground">26/27 공식 가격이 아직 없는 항목은 25/26 가격을 참고가로 합산했어요. 공식 가격이 게시되면 이 금액도 자동으로 바뀌어요.</p> : null}
            <div className="grid gap-3 sm:grid-cols-2">
              {budgetCostKeys.map(({ key, label }) => { const item = totals.items.find(candidate => candidate.key === key); return (
                <Field key={key} label={<span className="inline-flex flex-wrap items-center gap-x-2">{label}<span className="inline-flex items-center gap-2 font-normal text-muted-foreground">{budget.overrides[key] !== undefined ? <><ConfidenceDot confidence="confirmed" />직접확정</> : item ? <><ConfidenceDot confidence={item.confidence} />{budgetItemPriceLabel(false, item.confidence)} {formatCurrency(item.amount)}{referenceKeys.has(key) ? " · 25/26 참고가" : ""}{key === "transport" && item.referenceAmount ? ` · 자차 참고 추정치 ${formatCurrency(item.referenceAmount)}` : ""}</> : "직접 입력"}</span></span>}>
                  <Input name={`${key}Override`} type="number" min={0} inputMode="numeric" defaultValue={budget.overrides[key]} placeholder={item ? formatCurrency(item.amount) : "₩0"} onChange={event => setBudget(current => ({ ...current, overrides: { ...current.overrides, [key]: event.target.value === "" ? undefined : Number(event.target.value) } }))} />
                </Field>
              ); })}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between gap-3"><div className="min-w-0"><h2 className="font-semibold">추가 비용</h2><p className="text-xs text-muted-foreground">식비, 기름값, 주차비처럼 여행마다 달라지는 비용을 더하세요.</p></div>{canEdit ? <Button type="button" variant="secondary" className="h-9 shrink-0 whitespace-nowrap px-3 text-xs sm:text-sm" onClick={addExpense}><Plus className="h-4 w-4" /> 추가</Button> : null}</div>
            <div className="space-y-2">
              {budget.extras.map((expense, index) => <div key={expense.id} className="grid grid-cols-[110px_1fr_110px_40px] gap-2 max-sm:grid-cols-[100px_1fr_40px]">
                <SelectField value={expense.category} onValueChange={value => { setBudget(current => ({ ...current, extras: current.extras.map((item, i) => i === index ? { ...item, category: value as TripExpenseCategory } : item) })); setDirty(true); }} options={categories} />
                <Input aria-label="비용 이름" value={expense.title} placeholder="비용 이름" onChange={event => setBudget(current => ({ ...current, extras: current.extras.map((item, i) => i === index ? { ...item, title: event.target.value } : item) }))} />
                <Input className="max-sm:col-span-2" aria-label="금액" type="number" min={0} value={expense.amount} onChange={event => setBudget(current => ({ ...current, extras: current.extras.map((item, i) => i === index ? { ...item, amount: Number(event.target.value) } : item) }))} />
                <Button type="button" className="h-10 w-10 p-0" variant="ghost" aria-label="비용 삭제" onClick={() => { setBudget(current => ({ ...current, extras: current.extras.filter((_, i) => i !== index) })); setDirty(true); }}><Trash2 className="h-4 w-4" /></Button>
              </div>)}
              {!budget.extras.length ? <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">아직 추가 비용이 없어요.</p> : null}
            </div>
          </section>

          {canEdit && dirty ? <div className="sticky bottom-3 z-20 flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-card/95 p-3 shadow-lg backdrop-blur" aria-live="polite"><div className="min-w-0"><p className="text-sm font-semibold">저장하지 않은 변경사항</p><p className="truncate text-xs text-muted-foreground">실제 금액과 정산 정보를 저장하세요.</p></div><SubmitButton className="shrink-0" pendingText="저장 중…">변경사항 저장</SubmitButton></div> : null}
        </form>
      </CardContent>
    </Card>
  );
}

const segmentColors = ["bg-sky-400", "bg-emerald-400", "bg-amber-400", "bg-violet-400", "bg-rose-400", "bg-teal-400"];

export function BudgetHero({ totals, summary, splitCount, onSplitChange }: { totals: ReturnType<typeof calculateTripBudget>; summary: ReturnType<typeof summarizeBudget>; splitCount: number; onSplitChange: (value: number) => void }) {
  const rows = [
    ...totals.items.map(item => ({ key: item.key, label: budgetCostKeys.find(entry => entry.key === item.key)?.label ?? item.label, amount: item.amount, confidence: item.overridden ? "confirmed" as const : item.confidence })),
    ...(totals.extrasTotal > 0 ? [{ key: "extras", label: "추가 비용", amount: totals.extrasTotal, confidence: "confirmed" as const }] : [])
  ];
  const sum = rows.reduce((acc, row) => acc + row.amount, 0);
  // 총액이 공식가만으로 이뤄진 게 아닐 때 배지를 띄운다. 가격이 아예 없는 항목,
  // 25/26 참고가 항목뿐 아니라 추정치 항목도 포함한다. 사용자가 금액을 직접
  // 확정(덮어쓰기)한 항목은 calculateTripBudget에서 confidence가 "confirmed"가
  // 되어 배지 대상에서 빠진다. 즉 이 배지는 가격 데이터의 불확실성(가격 축)을
  // 알리는 것이고, 아래 "직접확정/미확정" 칩(사용자 축)과는 다른 기준이다.
  // summarizeBudget이 같은 기준으로 costWarning을 함께 계산하므로,
  // 개요 화면의 총액 바·대시보드 배너와 같은 경고가 뜬다.
  const costWarning = summary.costWarning;
  return (
    <section aria-label="비용 요약" data-testid="budget-hero" className="rounded-2xl bg-foreground p-5 text-background">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0"><p className="text-xs font-medium opacity-70">이번 여행 총액</p><p className="mt-1 break-words text-4xl font-semibold tabular-nums sm:text-5xl">{formatCurrency(totals.total)}</p></div>
        <div className="min-w-0 text-left sm:text-right"><p className="text-xs font-medium opacity-70">{totals.splitCount}명이 나누면 1인당</p><p className="mt-1 break-words text-2xl font-semibold tabular-nums text-primary">{formatCurrency(totals.perPerson)}</p></div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-background/15 px-2.5 py-1"><ConfidenceDot confidence="confirmed" />직접확정 {formatCurrency(summary.confirmedAmount)}</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-background/15 px-2.5 py-1"><ConfidenceDot confidence="estimated" />미확정 {formatCurrency(summary.estimatedAmount)}</span>
        <CostWarningBadge warning={costWarning} tone="dark" />
      </div>
      <p className="mt-2 text-xs leading-5 opacity-70">직접확정은 내가 입력한 금액, 미확정은 아직 입력하지 않은 자동 계산 금액이에요. 공식가·추정치·참고가는 가격 데이터의 출처예요.</p>
      {costWarning.kind ? <div className="mt-3"><CostWarningNote warning={costWarning} tone="dark" /></div> : null}
      {sum > 0 ? <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-background/15" role="img" aria-label={rows.map(row => `${row.label} ${formatCurrency(row.amount)}`).join(", ")}>
        {rows.filter(row => row.amount > 0).map((row, index) => <span key={row.key} className={segmentColors[index % segmentColors.length]} style={{ width: `${(row.amount / sum) * 100}%` }} />)}
      </div> : null}
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
        {rows.map((row, index) => <li key={row.key} className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-sm ${segmentColors[index % segmentColors.length]}`} />
          <span className="min-w-0"><span className="block truncate text-xs opacity-70">{row.label}</span><span className="flex items-center gap-1.5 font-semibold tabular-nums"><ConfidenceDot confidence={row.confidence} />{formatCurrency(row.amount)}</span></span>
        </li>)}
      </ul>
      <div className="mt-4 flex items-center gap-3 border-t border-background/20 pt-4"><Users aria-hidden="true" className="h-4 w-4" /><label htmlFor="splitCount" className="text-sm font-medium">몇 명이 나눌까요?</label><Input id="splitCount" name="splitCount" type="number" min={1} max={100} value={splitCount} onChange={event => onSplitChange(Number(event.target.value))} className="ml-auto w-20 border-background/30 bg-background/10 text-background" /></div>
    </section>
  );
}

function ChoiceSummary({ label, value, href }: { label: string; value: string; href: string }) {
  return <div className="flex min-w-0 items-center gap-3 rounded-xl border bg-muted/40 p-3"><div className="min-w-0 flex-1"><p className="text-xs font-medium text-muted-foreground">{label}</p><p className="mt-1 truncate text-sm font-semibold">{value}</p></div><Link href={href} aria-label={`${label} 변경`} className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">변경 <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link></div>;
}
