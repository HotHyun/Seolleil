"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFirebaseSession } from "@/components/auth/firebase-session-sync";
import { CreateTripSubmit } from "@/components/trip/create-trip-submit";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { earliestSelectableDate, formatOpenDate, getSeasonOpening, openingNote } from "@/lib/season-open";
import { Field, Input } from "@/components/ui/field";
import { SelectField } from "@/components/ui/select-field";
import { departureLocations, resorts } from "@/data/resorts";
import { priorityLabels, timeSlotLabels } from "@/lib/constants";
import { isTimeSlot, liftSlotOptions, normalizeTimeSlot, sellableLiftSlot } from "@/lib/lift-slots";
import { resolveLiftPrice } from "@/lib/pricing";
import type { TimeSlot } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";
import { instrumentalParticle, objectParticle, withTopicParticle } from "@/lib/korean-particles";
import { normalizeTransportType } from "@/lib/transport";
import { currentPathWithSearch, readPendingTripDraft } from "@/lib/pending-trip-draft";

export const recommendChoice = "recommend";

// 운영 중인 스키장을 먼저, 운영 확인이 필요한 곳은 뒤에 둔다. 마지막은 추천 흐름으로 가는 선택지다.
const resortChoiceOptions = [
  ...[...resorts]
    .sort((a, b) => Number(b.operationStatus === "operating") - Number(a.operationStatus === "operating") || a.name.localeCompare(b.name, "ko"))
    .map(resort => ({ value: resort.id, label: [resort.name, resort.region, openingNote(resort)].filter(Boolean).join(" · ") })),
  { value: recommendChoice, label: "스키장 추천받을래요" }
];

const steps = [
  {
    icon: CalendarDays,
    title: "여행 정보",
    eyebrow: "Step 1",
    description: "스키장과 날짜, 이동 기준 지역만 정하면 시작할 수 있어요."
  },
  {
    icon: MapPin,
    title: "스키 준비",
    eyebrow: "Step 2",
    description: "잘 모르겠다면 기본 선택 그대로 추천을 받아도 괜찮아요."
  }
];

export function TripBuilderForm({
  directAction,
  initialChoice = ""
}: {
  // 스키장을 고른 경우 트립을 바로 만드는 서버 액션. 추천을 고르면 /recommendations로 GET 이동한다.
  directAction?: (formData: FormData) => void | Promise<void>;
  initialChoice?: string;
}) {
  const [choice, setChoice] = React.useState(initialChoice);
  const selectedResort = resorts.find(resort => resort.id === choice);
  const isRecommend = choice === recommendChoice;
  const action = selectedResort && directAction ? directAction : "/recommendations";
  const { isAuthenticated } = useFirebaseSession();
  const [step, setStep] = React.useState(0);
  const [maxStepReached, setMaxStepReached] = React.useState(0);
  const [error, setError] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [draftValues, setDraftValues] = React.useState<Record<string, string>>({});
  const [tripDuration, setTripDuration] = React.useState("same_day");
  const [visitDate, setVisitDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  // 사용자가 직접 고른 시간권. 스키장이나 날짜가 바뀌면 판매하는 시간권 안에서 다시 맞춘다.
  const [pickedLiftSlot, setPickedLiftSlot] = React.useState<TimeSlot>();
  const [draftRevision, setDraftRevision] = React.useState(0);
  const formRef = React.useRef<HTMLFormElement>(null);
  const progress = ((step + 1) / steps.length) * 100;
  const activeStep = steps[step];
  const ActiveIcon = activeStep.icon;

  React.useEffect(() => {
    if (!isAuthenticated) return;
    const draft = readPendingTripDraft(currentPathWithSearch());
    if (!draft || !draft.values.resortId || !resorts.some(resort => resort.id === draft.values.resortId)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restores a client-only pending draft after mount
    setChoice(draft.values.resortId);
    setDraftValues(draft.values);
    setTripDuration(draft.values.tripDuration ?? "same_day");
    setVisitDate(draft.values.visitDate ?? "");
    setEndDate(draft.values.endDate ?? "");
    setStep(steps.length - 1);
    setMaxStepReached(steps.length - 1);
    setDraftRevision(1);
  }, [isAuthenticated]);

  const draftValue = (name: string, fallback?: string) => draftValues[name] ?? fallback;
  const slotDate = visitDate || draftValue("visitDate", "")!;
  const slotResortId = slotDate ? selectedResort?.id : undefined;
  // 기본 4시간권이 그 날짜에 팔리지 않으면 더 긴 시간권으로 바꾼다. 바뀐 경우 사용자에게 알린다.
  // draft 복원값은 타입 밖에서 오므로 검증 없이 캐스팅하지 않는다. 빈 값/알 수 없는
  // 값이면 라벨이 undefined가 돼 안내 문구에서 터졌다(Sentry KOREAN-SKI-S/N).
  const preferredLiftSlot = normalizeTimeSlot(pickedLiftSlot ?? draftValue("liftTicketTimeSlot", "4h"));
  const liftSlot = sellableLiftSlot(slotResortId, slotDate, preferredLiftSlot);
  const liftSlotReplaced = Boolean(slotResortId && slotDate && preferredLiftSlot !== "all" && liftSlot !== preferredLiftSlot);
  const liftPreview = slotResortId && slotDate ? resolveLiftPrice(slotResortId, liftSlot, slotDate) : undefined;
  const liftPreviewPrice = liftPreview ? (liftPreview.adultPrice ?? liftPreview.priceMin) : undefined;

  function goToNextStep() {
    const form = formRef.current;
    if (!form) return;

    if (step === 0) {
      if (!choice) {
        setError("스키장을 고르거나 ‘스키장 추천받을래요’를 선택해 주세요.");
        return;
      }
      const data = new FormData(form);
      const visitDate = String(data.get("visitDate") ?? "");
      if (!visitDate) {
        setError("방문 날짜를 먼저 선택해 주세요.");
        return;
      }
      const endDate = String(data.get("endDate") ?? "");
      if (tripDuration === "overnight" && (!endDate || endDate <= visitDate)) {
        setError("귀가 날짜는 방문 날짜보다 뒤로 선택해 주세요.");
        return;
      }
    }

    setError("");
    setStep((current) => {
      const nextStep = Math.min(current + 1, steps.length - 1);
      setMaxStepReached((maxStep) => Math.max(maxStep, nextStep));
      return nextStep;
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (isSubmitting) {
      event.preventDefault();
      return;
    }

    if (step < steps.length - 1) {
      event.preventDefault();
      goToNextStep();
      return;
    }

    const visitDate = new FormData(event.currentTarget).get("visitDate");
    if (!visitDate) {
      event.preventDefault();
      setError("방문 날짜를 먼저 선택해 주세요.");
      setStep(0);
      return;
    }

    setIsSubmitting(true);
  }

  return (
    <form
      ref={formRef}
      action={step === steps.length - 1 ? action : undefined}
      onSubmit={handleSubmit}
      className="grid gap-5 pb-32 sm:pb-0"
    >
      {selectedResort ? <input type="hidden" name="resortId" value={selectedResort.id} /> : null}
      <React.Fragment key={draftRevision}>
      <Card className="overflow-hidden">
        <div className="h-1 bg-muted">
          <div className="h-full bg-primary transition-colors duration-500 ease-out" style={{ width: `${progress}%` }} />
        </div>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-2xl font-semibold">
                <span className="text-primary [&_svg]:h-5 [&_svg]:w-5">
                  <ActiveIcon />
                </span>
                {activeStep.title}
              </CardTitle>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{activeStep.description}</p>
            </div>
            <div className="shrink-0 text-sm tabular-nums text-muted-foreground">
              {step + 1}/{steps.length}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-5 grid grid-cols-2 gap-2">
            {steps.map((item, index) => {
              const Icon = item.icon;
              const state = index === step ? "active" : index < step ? "done" : "upcoming";
              const isDisabled = index > maxStepReached;
              return (
                <button
                  key={item.title}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    if (isDisabled) return;
                    setError("");
                    setStep(index);
                  }}
                  className={cn(
                    "rounded-lg border p-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    state === "active" && "border-foreground/30 bg-muted",
                    state === "done" && "bg-card",
                    state === "upcoming" && "bg-card",
                    isDisabled && "cursor-not-allowed opacity-50"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className={cn("flex h-7 w-7 items-center justify-center rounded-md", state === "active" ? "bg-primary text-primary-foreground" : state === "done" ? "bg-muted text-primary" : "bg-muted text-muted-foreground")}>
                      {state === "done" ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                    </span>
                    <span className="text-xs font-semibold">{item.title}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {error ? <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive">{error}</div> : null}

          <div className="relative min-h-[460px]">
            <StepPanel active={step === 0}>
              <div className="md:col-span-2">
                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-foreground">스키장</span>
                    {!isRecommend ? (
                      <button type="button" onClick={() => { setChoice(recommendChoice); setError(""); }} className="inline-flex min-h-11 items-center rounded-md px-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        스키장을 추천받고 싶나요?
                      </button>
                    ) : null}
                  </div>
                  <SelectField value={choice} onValueChange={value => { setChoice(value); setError(""); }} ariaLabel="스키장" placeholder="스키장을 선택해 주세요" options={resortChoiceOptions} />
                  {isRecommend ? <p className="text-sm leading-6 text-muted-foreground">조건을 입력하면 이동 시간과 예상 총액으로 스키장 3곳을 추천해 드려요.</p> : null}
                </div>
              </div>
              <Field label="방문 날짜">
                <DatePicker name="visitDate" required min={earliestSelectableDate(selectedResort?.id)} value={visitDate || draftValue("visitDate", "")} onValueChange={value => { setVisitDate(value); if (endDate && endDate <= value) setEndDate(""); }} ariaLabel="여행 방문 날짜" />
              </Field>
              {selectedResort && getSeasonOpening(selectedResort.id) ? <p className="-mt-2 text-xs leading-5 text-muted-foreground" data-testid="open-date-hint">{withTopicParticle(selectedResort.name)} {formatOpenDate(getSeasonOpening(selectedResort.id)!.openDate)}부터 {getSeasonOpening(selectedResort.id)!.status === "official" ? "운영해요" : "운영할 예정이에요(변경될 수 있어요)"}. 이전 날짜는 고를 수 없습니다.</p> : null}
              <Field label="이동 계산 기준 지역">
                <div className="grid gap-2">
                  <SelectField
                    name="departureLocation"
                    defaultValue={draftValue("departureLocation", "seoul-gangnam")}
                    options={departureLocations.map((location) => ({ value: location.id, label: location.label }))}
                  />
                  <p className="text-sm leading-6 text-muted-foreground">
                    선택한 대표 지역에서의 대략적인 이동 추정치예요. 실시간 교통 상황은 반영하지 않습니다.
                  </p>
                </div>
              </Field>
              <Field label="인원">
                <Input name="peopleCount" type="number" min={1} max={20} defaultValue={draftValue("peopleCount", "2")} />
              </Field>
              <Field label="일정">
                <SelectField
                  name="tripDuration"
                  value={tripDuration}
                  onValueChange={setTripDuration}
                  options={[
                    { value: "same_day", label: "당일치기" },
                    { value: "overnight", label: "1박 이상" }
                  ]}
                />
              </Field>
              {tripDuration === "overnight" ? <Field label="귀가 날짜">
                <div><DatePicker name="endDate" required min={visitDate || draftValue("visitDate", "")} value={endDate || draftValue("endDate", "")} onValueChange={setEndDate} ariaLabel="여행 귀가 날짜" /><p className="mt-1 text-sm leading-6 text-muted-foreground">스키를 마치고 집으로 돌아오는 날이에요. 실제 스키 이용 날짜는 트립을 만든 뒤 따로 정할 수 있어요.</p></div>
              </Field> : <input type="hidden" name="endDate" value={visitDate || draftValue("visitDate", "")} />}
              <Field label="교통수단">
                <div>
                  <SelectField
                    name="transportType"
                    defaultValue={normalizeTransportType(draftValue("transportType", "car"))}
                    options={[
                      { value: "car", label: "자차" },
                      { value: "public_transit", label: "대중교통" }
                    ]}
                  />
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">버스·기차와 스키장 제휴 셔틀을 포함해요.</p>
                </div>
              </Field>
            </StepPanel>

            <StepPanel active={step === 1}>
              <div className="rounded-xl border bg-muted/40 p-3 text-sm leading-6 text-muted-foreground md:col-span-2">
                처음 가는 경우에는 ‘처음’을, 몇 번 타 봤지만 쉬운 코스가 편하다면 ‘초보’를 선택하세요. 장비나 의류가 없으면 렌탈 비용도 함께 계산해요.
              </div>
              <Field label="실력">
                <SelectField
                  name="skillLevel"
                  defaultValue={draftValue("skillLevel", "beginner")}
                  options={[
                    { value: "first_time", label: "처음" },
                    { value: "beginner", label: "초보" },
                    { value: "intermediate", label: "중급" },
                    { value: "advanced", label: "상급" }
                  ]}
                />
              </Field>
              <Field label="종목">
                <SelectField
                  name="rideType"
                  defaultValue={draftValue("rideType", "ski")}
                  options={[
                    { value: "ski", label: "스키" },
                    { value: "snowboard", label: "보드" },
                    { value: "both", label: "스키 & 보드 모두" }
                  ]}
                />
              </Field>
              <Field label="장비 보유">
                <SelectField
                  name="ownsEquipment"
                  defaultValue={draftValue("ownsEquipment", "false")}
                  options={[
                    { value: "false", label: "렌탈 필요" },
                    { value: "true", label: "보유" }
                  ]}
                />
              </Field>
              <Field label="의류 보유">
                <SelectField
                  name="ownsClothing"
                  defaultValue={draftValue("ownsClothing", "false")}
                  options={[
                    { value: "false", label: "렌탈 필요" },
                    { value: "true", label: "보유" }
                  ]}
                />
              </Field>
              <Field label="리프트 이용 시간">
                <>
                  <SelectField
                    name="liftTicketTimeSlot"
                    value={liftSlot}
                    onValueChange={value => { if (isTimeSlot(value)) setPickedLiftSlot(value); }}
                    options={liftSlotOptions(slotResortId, slotDate)}
                  />
                  {liftSlotReplaced ? (
                    <p className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm font-medium leading-6 text-foreground" role="status" data-testid="lift-slot-replaced-notice">
                      선택한 날짜에는 {timeSlotLabels[preferredLiftSlot]}{objectParticle(timeSlotLabels[preferredLiftSlot])} 판매하지 않아 {timeSlotLabels[liftSlot]}{instrumentalParticle(timeSlotLabels[liftSlot])} 바꿨어요. 아래에서 다른 시간권을 고를 수 있어요.
                    </p>
                  ) : null}
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {slotResortId && slotDate
                      ? liftPreviewPrice !== undefined
                        ? `리프트권 ${timeSlotLabels[liftSlot]} 1인 ${formatCurrency(liftPreviewPrice)}${liftPreview?.referenceSeason ? " · 25/26 참고가" : ""}부터`
                        : "이 날짜의 리프트권 가격을 아직 확인하지 못했어요."
                      : "스키장과 날짜를 고르면 리프트권 가격을 미리 보여 줘요."}
                  </p>
                </>
              </Field>
              <details className="rounded-xl border bg-card p-4 md:col-span-2">
                <summary className="min-h-8 cursor-pointer font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  예산과 추천 우선순위 설정 <span className="ml-1 text-xs font-medium text-muted-foreground">선택 사항</span>
                </summary>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <Field label="예산 최소">
                    <Input name="budgetMin" type="number" min={0} step={10000} defaultValue={draftValue("budgetMin")} placeholder="예: 100000" />
                  </Field>
                  <Field label="예산 최대">
                    <Input name="budgetMax" type="number" min={0} step={10000} defaultValue={draftValue("budgetMax")} placeholder="예: 250000" />
                  </Field>
                  <Field label="1순위">
                    <SelectField name="priority1" defaultValue={draftValue("priority1", "beginner")} options={Object.entries(priorityLabels).map(([value, label]) => ({ value, label }))} />
                  </Field>
                  <Field label="2순위">
                    <SelectField name="priority2" defaultValue={draftValue("priority2", "close")} options={Object.entries(priorityLabels).map(([value, label]) => ({ value, label }))} />
                  </Field>
                  <Field label="3순위">
                    <SelectField name="priority3" defaultValue={draftValue("priority3", "rental")} options={Object.entries(priorityLabels).map(([value, label]) => ({ value, label }))} />
                  </Field>
                  <Field label="숙박비 직접 입력">
                    <Input name="lodgingCostInput" type="number" min={0} step={10000} defaultValue={draftValue("lodgingCostInput")} placeholder="1박이면 선택 입력" />
                  </Field>
                </div>
              </details>
            </StepPanel>
          </div>
        </CardContent>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-12px_32px_rgba(15,23,42,0.1)] backdrop-blur sm:sticky sm:inset-x-auto sm:bottom-4 sm:z-10 sm:rounded-xl sm:border sm:p-3 sm:shadow-lg">
        <div className="page-shell mx-auto flex gap-2 sm:w-full">
          <Button
            type="button"
            variant="secondary"
            className={cn("w-12 px-0", step === 0 && "invisible")}
            onClick={() => {
              setError("");
              setStep((current) => Math.max(current - 1, 0));
            }}
            aria-label="이전 단계"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          {step < steps.length - 1 ? (
            <Button
              type="button"
              className="flex-1"
              onClick={(event) => {
                event.preventDefault();
                goToNextStep();
              }}
            >
              다음 단계 <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            selectedResort && directAction ? (
              <CreateTripSubmit
                isAuthenticated={isAuthenticated}
                label={`${selectedResort.name} 트립 만들기`}
                className="w-full"
                wrapperClassName="flex-1"
                isLoading={isSubmitting}
              />
            ) : (
              <Button type="submit" className="flex-1" isLoading={isSubmitting} loadingText="추천 장소 찾는 중…">
                추천 결과 보기
              </Button>
            )
          )}
        </div>
      </div>
      </React.Fragment>
    </form>
  );
}

function StepPanel({ active, children }: { active: boolean; children: React.ReactNode }) {
  return (
    <div
      data-step-active={active}
      className={cn(
        "grid gap-4 transition duration-300 md:grid-cols-2",
        active ? "animate-enter-up opacity-100" : "pointer-events-none absolute inset-0 hidden opacity-0"
      )}
      aria-hidden={!active}
    >
      {children}
    </div>
  );
}
