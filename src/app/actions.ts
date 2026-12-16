"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { buildDefaultTasks, externalUrlForTask } from "@/lib/checklist";
import { CURRENT_SEASON } from "@/lib/constants";
import { tripSeasonFor } from "@/lib/season-fallback";
import { departureLocations, getRentalShopsForResort, getResort } from "@/data/resorts";
import { getShuttleStopsForDirection, getSkiShuttleRoutes, routeSupportsShuttleDirection } from "@/data/ski-shuttles";
import { estimateTripCost, getRentalOptionsForResort } from "@/lib/pricing";
import { pickShopDay } from "@/lib/rental-shop-comparison";
import { accessoryIdsForDay, filterFullSetEquipmentRules, isFullSetEquipmentOption } from "@/lib/rental-slots";
import { isLegacyTransportType, normalizeTransportType } from "@/lib/transport";
import { buildRequiredTasks, getRecommendations } from "@/lib/recommendation";
import { sellableLiftSlot } from "@/lib/lift-slots";
import { createToken, hashToken } from "@/lib/tokens";
import { canEditOwnedTrip, canManageTripSharing, canMutateWithSharePermission, createdTripDestination, resolveShareLinkPermission } from "@/lib/trip-access";
import { parseTripInput } from "@/lib/trip-input";
import {
  createTask,
  createTrip,
  createTripShareLink,
  deleteTask,
  deleteTrip,
  getTripByEditTokenHash,
  getTripById,
  getTripDisplayName,
  getShareLinkByTokenHash,
  revokeTripShareLink,
  recordAnalyticsEvent,
  updateDefaultTasksForTrip,
  updateTask,
  updateTrip
} from "@/lib/trip-store";
import { getSession } from "@/lib/session";
import { createTripTeam, getTripTeamPermission, inviteTripMember, removeTripMembership, updateTripMembership } from "@/lib/trip-collaboration";
import { actionFailure, actionSuccess, AppError, reportAppError } from "@/lib/app-error";
import type { TripInput } from "@/lib/types";
import { parseTripBudget, type TripExpenseCategory } from "@/lib/trip-budget";
import {
  addDays,
  createLegacySkiPlan,
  enumerateTripDates,
  lodgingPlanIsComplete,
  optionAppliesToDay,
  rebuildSkiSchedule,
  skiDaysForExtendedEndDate,
  toDateOnly,
  transportPlanIsComplete,
  type TripSkiPlan
} from "@/lib/trip-ski-plan";
import type { TimeSlot } from "@/lib/types";

const taskStatuses = new Set(["not_needed", "needs_check", "planned", "reserved", "paid", "prepared"]);
const taskTitleMaxLength = 120;
const taskMemoMaxLength = 2000;
const maxTasksPerTrip = 200;
const expenseCategories = new Set<TripExpenseCategory>(["meal", "fuel", "toll", "parking", "transport", "lodging", "other"]);

function resolveTripRange(input: Pick<TripInput, "visitDate" | "endDate" | "tripDuration">) {
  const startDate = input.visitDate;
  const endDate = input.tripDuration === "same_day" ? startDate : input.endDate || addDays(startDate, 1);
  const dates = enumerateTripDates(startDate, endDate);
  if (!dates.length || dates.at(-1) !== endDate) {
    throw new AppError("INVALID_INPUT", "여행 기간은 도착일부터 최대 14일까지 선택할 수 있습니다.");
  }
  return {
    visitDate: new Date(`${startDate}T00:00:00Z`),
    endDate: new Date(`${endDate}T00:00:00Z`)
  };
}

// 리프트권을 따로 고르면 리프트권이 포함된 묶음상품 선택은 해제한다(리프트 금액 중복·누락 방지).
function withoutLiftPackage<T extends { packageOptionId: string | null }>(resortId: string, day: T): T {
  const isLiftPackage = getRentalOptionsForResort(resortId).some(group => group.options.some(option => option.id === day.packageOptionId && option.itemType === "lift_equipment_package"));
  return isLiftPackage ? { ...day, packageOptionId: null } : day;
}

async function findEditableTrip(formData: FormData) {
  const editToken = String(formData.get("editToken") ?? "");
  const shareToken = String(formData.get("shareToken") ?? "");
  const tripId = String(formData.get("tripId") ?? "");

  if (editToken) {
    return getTripByEditTokenHash(hashToken(editToken));
  }

  if (shareToken) {
    const link = await getShareLinkByTokenHash(hashToken(shareToken));
    return link && canMutateWithSharePermission(link.permission) ? getTripById(link.tripId) : null;
  }

  if (tripId) {
    const session = await getSession();
    if (!session?.user?.id) return null;
    const trip = await getTripById(tripId);
    if (!trip) return null;
    if (canEditOwnedTrip(session.user.id, trip.userId)) return trip;
    if (trip.teamId && await getTripTeamPermission(trip.teamId, session.user.id) === "edit") return trip;
    return null;
  }

  return null;
}

function revalidateTripAccess(formData: FormData) {
  const editToken = String(formData.get("editToken") ?? "");
  const tripId = String(formData.get("tripId") ?? "");
  const shareToken = String(formData.get("shareToken") ?? "");
  if (editToken) revalidatePath(`/trips/${editToken}`);
  if (tripId) revalidatePath(`/my-trips/${tripId}`);
  if (shareToken) revalidatePath(`/share/${shareToken}`);
}

function redirectToTripWithNotice(formData: FormData, notice: string) {
  const editToken = String(formData.get("editToken") ?? "");
  const tripId = String(formData.get("tripId") ?? "");
  const shareToken = String(formData.get("shareToken") ?? "");
  const path = editToken ? `/trips/${editToken}` : shareToken ? `/share/${shareToken}` : `/my-trips/${tripId}`;
  revalidateTripAccess(formData);
  redirect(`${path}?notice=${encodeURIComponent(notice)}`);
}

function finishTripMutation(formData: FormData, notice: string) {
  if (String(formData.get("background") ?? "") === "1") return { ok: true as const, message: notice };
  redirectToTripWithNotice(formData, notice);
}

export async function createTripAction(formData: FormData) {
  const session = await getSession();
  const input = parseTripInput(formData);
  const resortId = String(formData.get("resortId") ?? "");
  const selectedRentalOptionValue = String(formData.get("selectedRentalOptionId") ?? "");
  const selectedRentalOptionId = selectedRentalOptionValue && selectedRentalOptionValue !== "skip" ? selectedRentalOptionValue : undefined;
  const recommendation = getRecommendations(input).find((item) => item.resort.id === resortId);

  if (!recommendation) {
    throw new Error("선택한 스키장 추천 결과를 찾을 수 없습니다.");
  }

  // 추천 화면에서 고른 시간권을 이 스키장이 팔지 않으면 판매하는 시간권으로 저장한다.
  input.liftTicketTimeSlot = sellableLiftSlot(resortId, input.visitDate, input.liftTicketTimeSlot);
  const editToken = createToken();
  const shareToken = createToken();
  const { visitDate, endDate } = resolveTripRange(input);
  const expiresAt = new Date(visitDate);
  expiresAt.setMonth(4, 30);
  expiresAt.setFullYear(visitDate.getFullYear() + (visitDate.getMonth() >= 4 ? 1 : 0));

  const selectedRental = selectedRentalOptionId
    ? getRentalOptionsForResort(resortId).flatMap(group => group.options.map(item => ({ item, shop: group.shop }))).find(entry => entry.item.id === selectedRentalOptionId)
    : undefined;
  const skiPlan = createLegacySkiPlan({
    visitDate,
    endDate,
    liftTicketTimeSlot: input.liftTicketTimeSlot,
    selectedRentalShopId: selectedRental?.shop.id,
    selectedRentalOptionId,
    rentalOptions: getRentalOptionsForResort(resortId).flatMap(group => group.options),
    transportType: input.transportType,
    lodgingCostInput: input.lodgingCostInput,
    createDaysForRange: true
  });
  const trip = await createTrip({
      userId: session?.user?.id ?? null,
      teamId: null,
      tripName: `${recommendation.resort.name} 트립`,
      tripMemo: null,
      editTokenHash: hashToken(editToken),
      shareTokenHash: hashToken(shareToken),
      resortId,
      resortNameSnapshot: recommendation.resort.name,
      selectedRecommendation: {
        score: recommendation.score,
        reasons: recommendation.reasons,
        travelMinutes: recommendation.travelMinutes,
        travelKm: recommendation.travelKm,
        cost: recommendation.cost
      },
      season: tripSeasonFor(visitDate, CURRENT_SEASON),
      visitDate,
      endDate,
      departureLocation: input.departureLocation,
      peopleCount: input.peopleCount,
      skillLevel: input.skillLevel,
      rideType: input.rideType,
      transportType: normalizeTransportType(input.transportType),
      tripDuration: input.tripDuration,
      ownsEquipment: input.ownsEquipment,
      ownsClothing: input.ownsClothing,
      needRental: !input.ownsEquipment,
      needClothing: !input.ownsClothing,
      budgetMin: input.budgetMin ?? null,
      budgetMax: input.budgetMax ?? null,
      lodgingCostInput: input.lodgingCostInput ?? null,
      lodgingName: null,
      lodgingUrl: null,
      splitCount: input.peopleCount,
      budgetData: { overrides: input.lodgingCostInput ? { lodging: input.lodgingCostInput } : {}, extras: [] },
      liftTicketTimeSlot: input.liftTicketTimeSlot,
      selectedLiftTicketOptionId: null,
      selectedRentalOptionId: selectedRentalOptionId ?? null,
      selectedRentalShopId: selectedRental?.shop.id ?? null,
      skiPlan,
      status: "planning",
      archivedAt: null,
      expiresAt,
      tasks: buildDefaultTasks(input).map((task) => ({
          category: task.category,
          title: task.title,
          status: task.status,
          memo: null,
          isDefault: true,
          sortOrder: task.sortOrder,
          externalUrl: externalUrlForTask({
            resortId,
            selectedRentalOptionId,
            category: task.category,
            title: task.title
          }) ?? null,
          dueDate: null
        }))
  });
  await recordAnalyticsEvent({
    tripId: trip.id,
    eventName: "trip_created",
    properties: {
      resortId,
      peopleCount: input.peopleCount,
      transportType: input.transportType
    }
  });

  redirect(createdTripDestination({ tripId: trip.id, editToken, userId: session?.user?.id }));
}

export async function createDirectTripAction(formData: FormData) {
  const session = await getSession();
  const input = parseTripInput(formData);
  const resortId = String(formData.get("resortId") ?? "");
  const resort = getResort(resortId);

  if (!resort) {
    throw new Error("선택한 스키장을 찾을 수 없습니다.");
  }

  input.liftTicketTimeSlot = sellableLiftSlot(resort.id, input.visitDate, input.liftTicketTimeSlot);
  const departure = departureLocations.find((location) => location.id === input.departureLocation);
  const distance = departure?.distances[resort.id];
  const cost = estimateTripCost(resort, input);
  const editToken = createToken();
  const shareToken = createToken();
  const { visitDate, endDate } = resolveTripRange(input);
  const expiresAt = new Date(visitDate);
  expiresAt.setMonth(4, 30);
  expiresAt.setFullYear(visitDate.getFullYear() + (visitDate.getMonth() >= 4 ? 1 : 0));

  const trip = await createTrip({
      userId: session?.user?.id ?? null,
      teamId: null,
      tripName: `${resort.name} 트립`,
      tripMemo: null,
      editTokenHash: hashToken(editToken),
      shareTokenHash: hashToken(shareToken),
      resortId,
      resortNameSnapshot: resort.name,
      selectedRecommendation: {
        score: 0,
        reasons: [
          "사용자가 직접 선택한 스키장입니다.",
          distance ? `${departure?.label ?? "출발지"} 기준 약 ${distance.minutes}분 이동입니다.` : "출발지 기준 이동 정보는 공식 지도에서 확인하세요.",
          `${resort.tags.slice(0, 2).join(", ")} 조건을 가진 스키장입니다.`
        ],
        travelMinutes: distance?.minutes,
        travelKm: distance?.km,
        cost
      },
      season: tripSeasonFor(visitDate, CURRENT_SEASON),
      visitDate,
      endDate,
      departureLocation: input.departureLocation,
      peopleCount: input.peopleCount,
      skillLevel: input.skillLevel,
      rideType: input.rideType,
      transportType: normalizeTransportType(input.transportType),
      tripDuration: input.tripDuration,
      ownsEquipment: input.ownsEquipment,
      ownsClothing: input.ownsClothing,
      needRental: !input.ownsEquipment,
      needClothing: !input.ownsClothing,
      budgetMin: input.budgetMin ?? null,
      budgetMax: input.budgetMax ?? null,
      lodgingCostInput: input.lodgingCostInput ?? null,
      lodgingName: null,
      lodgingUrl: null,
      splitCount: input.peopleCount,
      budgetData: { overrides: input.lodgingCostInput ? { lodging: input.lodgingCostInput } : {}, extras: [] },
      liftTicketTimeSlot: input.liftTicketTimeSlot,
      selectedLiftTicketOptionId: null,
      selectedRentalOptionId: null,
      selectedRentalShopId: null,
      skiPlan: createLegacySkiPlan({ visitDate, endDate, liftTicketTimeSlot: input.liftTicketTimeSlot, transportType: input.transportType, lodgingCostInput: input.lodgingCostInput, createDaysForRange: true }),
      status: "planning",
      archivedAt: null,
      expiresAt,
      tasks: buildDefaultTasks(input).map((task) => ({
          category: task.category,
          title: task.title,
          status: task.status,
          memo: null,
          isDefault: true,
          sortOrder: task.sortOrder,
          externalUrl: externalUrlForTask({
            resortId,
            category: task.category,
            title: task.title
          }) ?? null,
          dueDate: null
        }))
  });
  await recordAnalyticsEvent({
    tripId: trip.id,
    eventName: "trip_created_from_resort",
    properties: {
      resortId,
      peopleCount: input.peopleCount,
      transportType: normalizeTransportType(input.transportType),
      requiredTasks: buildRequiredTasks(input),
      rentalShopCount: getRentalShopsForResort(resortId).length
    }
  });

  redirect(createdTripDestination({ tripId: trip.id, editToken, userId: session?.user?.id }));
}

export async function updateTripDetailsAction(formData: FormData) {
  const accessTrip = await findEditableTrip(formData);
  if (!accessTrip || accessTrip.status === "archived" || accessTrip.status === "deleted") {
    throw new Error("수정할 수 없는 트립입니다.");
  }

  const current = await getTripById(accessTrip.id);
  if (!current) throw new Error("트립을 찾을 수 없습니다.");
  const tripName = String(formData.get("tripName") ?? current.tripName ?? `${current.resortNameSnapshot} 트립`).trim();
  if (!tripName || tripName.length > 80) throw new AppError("INVALID_INPUT", "트립 이름은 1~80자로 입력해 주세요.");

  const input: TripInput = {
    visitDate: String(formData.get("visitDate") ?? current.visitDate.toISOString().slice(0, 10)),
    departureLocation: current.departureLocation,
    peopleCount: Number(formData.get("peopleCount") ?? current.peopleCount),
    tripDuration: current.tripDuration,
    skillLevel: current.skillLevel,
    rideType: current.rideType,
    ownsEquipment: current.ownsEquipment,
    ownsClothing: current.ownsClothing,
    transportType: String(formData.get("transportType") ?? current.transportType) as TripInput["transportType"],
    budgetMin: current.budgetMin ?? undefined,
    budgetMax: current.budgetMax ?? undefined,
    priorities: ["beginner", "close", "rental"],
    liftTicketTimeSlot: String(formData.get("liftTicketTimeSlot") ?? current.liftTicketTimeSlot) as TripInput["liftTicketTimeSlot"],
    lodgingCostInput: Number(formData.get("lodgingCostInput") ?? current.lodgingCostInput ?? 0) || undefined
  };
  const selectedRentalOptionValue = String(formData.get("selectedRentalOptionId") ?? current.selectedRentalOptionId ?? "");
  const selectedRentalOptionId =
    selectedRentalOptionValue && selectedRentalOptionValue !== "skip"
      ? selectedRentalOptionValue
      : undefined;
  const recommendation = getRecommendations(input).find((item) => item.resort.id === current.resortId);
  if (!recommendation) throw new Error("선택한 스키장의 추천/가격을 다시 계산할 수 없습니다.");
  const startDate = input.visitDate;
  const endDateOnly = String(formData.get("endDate") ?? toDateOnly(current.endDate));
  const dates = enumerateTripDates(startDate, endDateOnly);
  if (!dates.length || dates.at(-1) !== endDateOnly) throw new AppError("INVALID_INPUT", "여행 기간은 최대 14일까지 선택할 수 있습니다.");
  const visitDate = new Date(`${startDate}T00:00:00Z`);
  const endDate = new Date(`${endDateOnly}T00:00:00Z`);
  const selectedDays = skiDaysForExtendedEndDate(current.skiPlan, toDateOnly(current.endDate), dates, input.liftTicketTimeSlot);
  const skiPlan = rebuildSkiSchedule(current.skiPlan, selectedDays.length ? selectedDays : [{ date: startDate, timeSlot: input.liftTicketTimeSlot }], startDate, endDateOnly);
  const resort = getResort(current.resortId);
  const shuttleRoute = current.shuttleRouteId ? getSkiShuttleRoutes(current.resortId).find(route => route.id === current.shuttleRouteId) : undefined;
  const cost = resort ? estimateTripCost(resort, { ...input, endDate: endDateOnly }, selectedRentalOptionId, shuttleRoute, current.selectedLiftTicketOptionId ?? undefined, skiPlan) : recommendation.cost;

  await updateTrip(current.id, {
      tripName,
      selectedRecommendation: {
        score: recommendation.score,
        reasons: recommendation.reasons,
        travelMinutes: recommendation.travelMinutes,
        travelKm: recommendation.travelKm,
        cost
      },
      visitDate,
      endDate,
      tripDuration: startDate === endDateOnly ? "same_day" : "overnight",
      skiPlan,
      peopleCount: input.peopleCount,
      transportType: normalizeTransportType(input.transportType),
      lodgingCostInput: input.lodgingCostInput,
      liftTicketTimeSlot: input.liftTicketTimeSlot,
      selectedRentalOptionId: selectedRentalOptionId ?? null
  });
  await recordAnalyticsEvent({
    tripId: current.id,
    eventName: "trip_details_updated",
    properties: {
      peopleCount: input.peopleCount,
      transportType: input.transportType,
      liftTicketTimeSlot: input.liftTicketTimeSlot
    }
  });

  const defaultTasks = buildDefaultTasks(input);
  await updateDefaultTasksForTrip(
    current.id,
    defaultTasks.map((task) => ({
      category: task.category,
      title: task.title,
      externalUrl: externalUrlForTask({
        resortId: current.resortId,
        selectedRentalOptionId,
        category: task.category,
        title: task.title
      })
    }))
  );

  return finishTripMutation(formData, "트립 정보를 저장했어요.");
}

export async function updateTripDetailsSafeAction(formData: FormData) {
  try {
    formData.set("background", "1");
    const result = await updateTripDetailsAction(formData);
    return actionSuccess(result?.message ?? "트립 정보를 저장했어요.");
  } catch (error) { return actionFailure(error, { action: "updateTripDetails" }); }
}

export async function updateTripBudgetSafeAction(formData: FormData) {
  try {
    const trip = await findEditableTrip(formData);
    if (!trip || trip.status === "archived" || trip.status === "deleted") {
      throw new AppError("FORBIDDEN", "이 트립의 비용을 수정할 수 없습니다.");
    }
    const splitCount = Math.max(1, Math.min(100, Number(formData.get("splitCount") ?? trip.peopleCount) || 1));
    const rawExtras = JSON.parse(String(formData.get("extras") ?? "[]")) as Array<Record<string, unknown>>;
    const extras = rawExtras.slice(0, 30).map((item, index) => {
      const title = String(item.title ?? "").trim().slice(0, 60);
      const amount = Math.round(Number(item.amount));
      const category = String(item.category ?? "other") as TripExpenseCategory;
      if (!title || !Number.isFinite(amount) || amount < 0 || amount > 100_000_000 || !expenseCategories.has(category)) {
        throw new AppError("INVALID_INPUT", `${index + 1}번째 추가 비용을 확인해 주세요.`);
      }
      return { id: String(item.id || crypto.randomUUID()), title, amount, category, memo: String(item.memo ?? "").trim().slice(0, 200) };
    });
    const overrideKeys = ["lift_ticket", "rental", "transport", "lodging"] as const;
    const overrides = Object.fromEntries(overrideKeys.flatMap(key => {
      const raw = String(formData.get(`${key}Override`) ?? "").trim();
      if (!raw) return [];
      const amount = Math.round(Number(raw));
      if (!Number.isFinite(amount) || amount < 0 || amount > 100_000_000) throw new AppError("INVALID_INPUT", "확정 비용을 확인해 주세요.");
      return [[key, amount]];
    }));
    const budgetData = parseTripBudget({ overrides, extras });
    const resort = getResort(trip.resortId);
    const input: TripInput = { visitDate: trip.visitDate.toISOString().slice(0, 10), departureLocation: trip.departureLocation, peopleCount: trip.peopleCount, tripDuration: trip.tripDuration, skillLevel: trip.skillLevel, rideType: trip.rideType, ownsEquipment: trip.ownsEquipment, ownsClothing: trip.ownsClothing, transportType: trip.transportType as TripInput["transportType"], priorities: ["rental"], liftTicketTimeSlot: trip.liftTicketTimeSlot as TripInput["liftTicketTimeSlot"], lodgingCostInput: budgetData.overrides.lodging };
    const shuttleRoute = trip.shuttleRouteId ? getSkiShuttleRoutes(trip.resortId).find(route => route.id === trip.shuttleRouteId) : undefined;
    const cost = resort ? estimateTripCost(resort, input, trip.selectedRentalOptionId ?? undefined, shuttleRoute, trip.selectedLiftTicketOptionId ?? undefined, trip.skiPlan) : null;
    await updateTrip(trip.id, {
      lodgingCostInput: budgetData.overrides.lodging ?? null,
      splitCount,
      budgetData,
      selectedRecommendation: cost && trip.selectedRecommendation && typeof trip.selectedRecommendation === "object" ? { ...trip.selectedRecommendation, cost } : trip.selectedRecommendation
    });
    const lodgingTask = trip.tasks.find(task => task.category === "lodging" && task.isDefault);
    if (lodgingTask && (trip.lodgingName || budgetData.overrides.lodging !== undefined) && lodgingTask.status === "needs_check") {
      await updateTask(lodgingTask.id, { status: "planned" });
    }
    await recordAnalyticsEvent({ tripId: trip.id, eventName: "trip_budget_updated", properties: { splitCount, extraCount: extras.length, hasLodging: Boolean(trip.lodgingName) } });
    revalidateTripAccess(formData);
    return actionSuccess("비용과 정산 정보를 저장했어요.");
  } catch (error) {
    return actionFailure(error, { action: "updateTripBudget" });
  }
}

export async function updateTripSkiScheduleSafeAction(formData: FormData) {
  try {
    const trip = await findEditableTrip(formData);
    if (!trip || trip.status === "archived" || trip.status === "deleted") {
      throw new AppError("FORBIDDEN", "이 트립의 스키 일정을 수정할 수 없습니다.");
    }
    const startDate = String(formData.get("startDate") ?? "");
    const endDate = String(formData.get("endDate") ?? "");
    const range = enumerateTripDates(startDate, endDate);
    if (!range.length || range.at(-1) !== endDate) {
      throw new AppError("INVALID_INPUT", "여행 기간은 도착일부터 최대 14일까지 선택해 주세요.");
    }
    const allowedSlots = new Set<TimeSlot>(["2h", "3h", "4h", "5h", "6h", "7h", "night", "full_day"]);
    const rawDays = JSON.parse(String(formData.get("skiDays") ?? "[]")) as Array<Record<string, unknown>>;
    const selectedDays = rawDays.slice(0, 14).map((item) => {
      const date = String(item.date ?? "");
      const timeSlot = String(item.timeSlot ?? "") as TimeSlot;
      if (!range.includes(date) || !allowedSlots.has(timeSlot)) {
        throw new AppError("INVALID_INPUT", "날짜별 스키 이용 시간을 다시 확인해 주세요.");
      }
      return { date, timeSlot };
    });
    if (!selectedDays.length) throw new AppError("INVALID_INPUT", "스키를 탈 날짜를 하나 이상 선택해 주세요.");
    const skiPlan = rebuildSkiSchedule(trip.skiPlan, selectedDays, startDate, endDate);
    const firstDay = skiPlan.days[0];
    const resort = getResort(trip.resortId);
    const input: TripInput = {
      visitDate: startDate,
      endDate,
      departureLocation: trip.departureLocation,
      peopleCount: trip.peopleCount,
      tripDuration: startDate === endDate ? "same_day" : "overnight",
      skillLevel: trip.skillLevel,
      rideType: trip.rideType,
      ownsEquipment: trip.ownsEquipment,
      ownsClothing: trip.ownsClothing,
      transportType: trip.transportType,
      priorities: ["rental"],
      liftTicketTimeSlot: firstDay.timeSlot,
      lodgingCostInput: trip.budgetData.overrides.lodging
    };
    const shuttleRoute = trip.shuttleRouteId ? getSkiShuttleRoutes(trip.resortId).find(route => route.id === trip.shuttleRouteId) : undefined;
    const cost = resort ? estimateTripCost(resort, input, undefined, shuttleRoute, undefined, skiPlan) : null;
    await updateTrip(trip.id, {
      visitDate: new Date(`${startDate}T00:00:00Z`),
      endDate: new Date(`${endDate}T00:00:00Z`),
      tripDuration: startDate === endDate ? "same_day" : "overnight",
      skiPlan,
      liftTicketTimeSlot: firstDay.timeSlot,
      selectedRentalShopId: firstDay.rentalShopId,
      selectedRentalOptionId: firstDay.packageOptionId ?? firstDay.equipmentOptionId ?? firstDay.clothingOptionId,
      selectedLiftTicketOptionId: firstDay.liftTicketOptionId,
      selectedRecommendation: cost && trip.selectedRecommendation && typeof trip.selectedRecommendation === "object"
        ? { ...trip.selectedRecommendation, cost }
        : trip.selectedRecommendation
    });
    await recordAnalyticsEvent({ tripId: trip.id, eventName: "trip_ski_schedule_updated", properties: { tripDays: range.length, skiDays: skiPlan.days.length } });
    revalidateTripAccess(formData);
    return actionSuccess("날짜별 스키 일정을 저장했어요.");
  } catch (error) {
    return actionFailure(error, { action: "updateTripSkiSchedule" });
  }
}

export async function updateTripDecisionSafeAction(formData: FormData) {
  try {
    const trip = await findEditableTrip(formData);
    if (!trip || trip.status === "archived" || trip.status === "deleted") throw new AppError("FORBIDDEN", "이 트립의 선택을 수정할 수 없습니다.");
    const decision = String(formData.get("decision") ?? "");
    const patch: Parameters<typeof updateTrip>[1] = {};
    let taskCategory = "";
    const extraTaskCategories: string[] = [];
    if (decision === "rental_day") {
      const skiDate = String(formData.get("skiDate") ?? "");
      const day = trip.skiPlan.days.find(item => item.date === skiDate);
      if (!day) throw new AppError("INVALID_INPUT", "렌탈을 적용할 스키 날짜를 다시 선택해 주세요.");
      const shopId = String(formData.get("selectedRentalShopId") ?? "");
      const group = getRentalOptionsForResort(trip.resortId).find(item => item.shop.id === shopId);
      if (!group) throw new AppError("INVALID_INPUT", "선택한 렌탈샵을 찾을 수 없습니다.");
      const optionFor = (field: string, itemTypes: string[]) => {
        const id = String(formData.get(field) ?? "");
        if (!id || id === "none") return null;
        const option = group.options.find(item => item.id === id && itemTypes.includes(item.itemType));
        if (!option || !optionAppliesToDay(option, day)) throw new AppError("INVALID_INPUT", `${skiDate}에 이용할 수 없는 렌탈 상품입니다.`);
        if (option.itemType === "equipment" && option.rideType !== "all" && trip.rideType !== "both" && option.rideType !== trip.rideType) {
          throw new AppError("INVALID_INPUT", "스키·보드 종목에 맞는 장비를 선택해 주세요.");
        }
        // 장비 슬롯은 풀세트만: 단품(스키폴·단품 부츠)은 화면 선택지에
        // 뜨지 않지만, 직접 요청으로도 저장되지 않게 서버에서 한 번 더 막는다.
        if (option.itemType === "equipment" && !isFullSetEquipmentOption(group.options, option.id, trip.rideType)) {
          throw new AppError("INVALID_INPUT", "장비 슬롯에는 풀세트 장비만 고를 수 있어요.");
        }
        return option.id;
      };
      const packageOptionId = optionFor("packageOptionId", ["equipment_clothing_package", "lift_equipment_package"]);
      const chosenPackage = group.options.find(item => item.id === packageOptionId);
      const includesLift = chosenPackage?.itemType === "lift_equipment_package";
      const equipmentOptionId = packageOptionId ? null : optionFor("equipmentOptionId", ["equipment"]);
      // 의류가 빠진 리프트+장비 묶음상품은 의류를 따로 더할 수 있다.
      const clothingOptionId = packageOptionId && !(includesLift && !chosenPackage?.includesClothing) ? null : optionFor("clothingOptionId", ["clothing"]);
      const rawAccessories = JSON.parse(String(formData.get("accessoryOptionIds") ?? "[]")) as unknown[];
      const accessoryOptionIds = rawAccessories.slice(0, 8).map(String).filter(id => {
        const option = group.options.find(item => item.id === id);
        return option && ["helmet", "goggles", "protective_gear"].includes(option.itemType) && optionAppliesToDay(option, day);
      });
      const sourceSelection = { rentalShopId: group.shop.id, equipmentOptionId, clothingOptionId, packageOptionId, accessoryOptionIds };
      const applyAll = String(formData.get("applyToAllDays") ?? "") === "true";
      const optionById = new Map(group.options.map(option => [option.id, option]));
      const equivalentFor = (sourceId: string | null, target: typeof day) => {
        if (!sourceId) return null;
        const source = optionById.get(sourceId);
        if (!source) return null;
        if (optionAppliesToDay(source, target)) return source.id;
        const candidates = group.options.filter(candidate =>
          candidate.itemType === source.itemType
          && candidate.rideType === source.rideType
          && candidate.ageGroup === source.ageGroup
        );
        // 장비는 다른 날짜로 옮길 때도 풀세트만 고른다. 단품은 시간권
        // 없이 "all"이라 날짜 조건에 맞아도 장비 슬롯에 들어가지 않게 한다.
        const pool = source.itemType === "equipment" ? filterFullSetEquipmentRules(candidates) : candidates;
        return pool.find(candidate => optionAppliesToDay(candidate, target))?.id ?? null;
      };
      const skiPlan: TripSkiPlan = {
        ...trip.skiPlan,
        days: trip.skiPlan.days.map(target => {
          if (target.date !== skiDate && !applyAll) return target;
          if (target.date === skiDate) return { ...target, ...sourceSelection, ...(includesLift ? { liftTicketOptionId: null } : {}) };
          const targetPackageId = equivalentFor(packageOptionId, target);
          return {
            ...target,
            ...(includesLift && targetPackageId ? { liftTicketOptionId: null } : {}),
            rentalShopId: group.shop.id,
            equipmentOptionId: equivalentFor(equipmentOptionId, target),
            clothingOptionId: equivalentFor(clothingOptionId, target),
            packageOptionId: targetPackageId,
            accessoryOptionIds: accessoryOptionIds.map(id => equivalentFor(id, target)).filter((id): id is string => Boolean(id))
          };
        })
      };
      patch.skiPlan = skiPlan;
      const first = skiPlan.days[0];
      patch.selectedRentalShopId = first.rentalShopId;
      patch.selectedRentalOptionId = first.packageOptionId ?? first.equipmentOptionId ?? first.clothingOptionId;
      taskCategory = equipmentOptionId || packageOptionId ? "equipment_rental" : "";
      if (clothingOptionId || packageOptionId) extraTaskCategories.push("clothing_rental");
    } else if (decision === "rental_shop_plan") {
      // 샵 비교 화면에서 샵을 고르면 모든 스키 날짜에 그 샵의 가장 싼 기본 구성(장비·의류·할인 리프트권)을 한 번에 채운다.
      const shopId = String(formData.get("selectedRentalShopId") ?? "");
      const group = getRentalOptionsForResort(trip.resortId).find(item => item.shop.id === shopId);
      if (!group) throw new AppError("INVALID_INPUT", "선택한 렌탈샵을 찾을 수 없습니다.");
      if (!trip.skiPlan.days.length) throw new AppError("INVALID_INPUT", "먼저 스키를 탈 날짜를 저장해 주세요.");
      const needsEquipment = !trip.ownsEquipment;
      const needsClothing = !trip.ownsClothing;
      const picks = new Map(trip.skiPlan.days.map(day => [day.date, pickShopDay(group, day, { rideType: trip.rideType, needsEquipment, needsClothing })]));
      // 샵 카드·확인 시트에서 고른 추가 슬롯을 날짜별로 미리 채운다. 직접 요청으로
      // 들어온 id는 이 샵의 헬멧·고글·보호대 확정 규칙인지 확인하고, 날짜 조건에
      // 안 맞으면 같은 종류의 다른 확정 규칙으로 바꾼다.
      const rawAccessories = JSON.parse(String(formData.get("accessoryOptionIds") ?? "[]")) as unknown[];
      const pickedAccessoryIds = rawAccessories.slice(0, 8).map(String).filter(id => {
        const option = group.options.find(item => item.id === id);
        return option && ["helmet", "goggles", "protective_gear"].includes(option.itemType);
      });
      const skiPlan: TripSkiPlan = {
        ...trip.skiPlan,
        days: trip.skiPlan.days.map(day => {
          const pick = picks.get(day.date)!;
          return {
            ...day,
            rentalShopId: group.shop.id,
            equipmentOptionId: pick.equipmentOptionId,
            clothingOptionId: pick.clothingOptionId,
            packageOptionId: pick.packageOptionId,
            accessoryOptionIds: accessoryIdsForDay(group.options, pickedAccessoryIds, day),
            liftTicketOptionId: pick.liftTicketOptionId
          };
        })
      };
      patch.skiPlan = skiPlan;
      const first = skiPlan.days[0];
      patch.selectedRentalShopId = first.rentalShopId;
      patch.selectedRentalOptionId = first.packageOptionId ?? first.equipmentOptionId ?? first.clothingOptionId;
      patch.selectedLiftTicketOptionId = first.liftTicketOptionId;
      taskCategory = skiPlan.days.some(day => day.equipmentOptionId || day.packageOptionId) ? "equipment_rental" : "";
      if (skiPlan.days.some(day => day.clothingOptionId || day.packageOptionId)) extraTaskCategories.push("clothing_rental");
    } else if (decision === "rental") {
      const optionId = String(formData.get("selectedRentalOptionId") ?? "");
      const option = optionId ? getRentalOptionsForResort(trip.resortId).flatMap(group => group.options.map(item => ({ item, shop: group.shop }))).find(entry => entry.item.id === optionId) : null;
      if (!option) throw new AppError("INVALID_INPUT", "선택한 렌탈 상품을 찾을 수 없습니다.");
      patch.selectedRentalOptionId = option.item.id;
      patch.selectedRentalShopId = option.shop.id;
      taskCategory = "equipment_rental";
    } else if (decision === "rental_shop") {
      const shopId = String(formData.get("selectedRentalShopId") ?? "");
      const shop = getRentalShopsForResort(trip.resortId).find(item => item.id === shopId);
      if (!shop) throw new AppError("INVALID_INPUT", "선택한 렌탈샵을 찾을 수 없습니다.");
      patch.selectedRentalShopId = shop.id;
      patch.selectedRentalOptionId = null;
      taskCategory = "equipment_rental";
    } else if (decision === "lift_day") {
      const skiDate = String(formData.get("skiDate") ?? "");
      const value = String(formData.get("liftTicketTimeSlot") ?? "") as TimeSlot;
      if (!["2h", "3h", "4h", "5h", "6h", "7h", "night", "full_day"].includes(value)) throw new AppError("INVALID_INPUT", "리프트권을 다시 선택해 주세요.");
      const skiPlan: TripSkiPlan = { ...trip.skiPlan, days: trip.skiPlan.days.map(day => day.date === skiDate ? { ...withoutLiftPackage(trip.resortId, day), timeSlot: value, liftTicketOptionId: null } : day) };
      if (!skiPlan.days.some(day => day.date === skiDate)) throw new AppError("INVALID_INPUT", "리프트권을 적용할 스키 날짜를 다시 선택해 주세요.");
      patch.skiPlan = skiPlan;
      patch.liftTicketTimeSlot = skiPlan.days[0].timeSlot;
      patch.selectedLiftTicketOptionId = skiPlan.days[0].liftTicketOptionId;
      taskCategory = "lift_ticket";
    } else if (decision === "discounted_lift_day") {
      const skiDate = String(formData.get("skiDate") ?? "");
      const day = trip.skiPlan.days.find(item => item.date === skiDate);
      const optionId = String(formData.get("selectedLiftTicketOptionId") ?? "");
      const option = getRentalOptionsForResort(trip.resortId).flatMap(group => group.options).find(item => item.id === optionId && item.itemType === "lift_ticket");
      if (!day || !option || !option.timeSlot || !optionAppliesToDay(option, day)) throw new AppError("INVALID_INPUT", "선택한 날짜에 이용할 수 없는 할인 리프트권입니다.");
      const skiPlan: TripSkiPlan = { ...trip.skiPlan, days: trip.skiPlan.days.map(item => item.date === skiDate ? { ...withoutLiftPackage(trip.resortId, item), timeSlot: option.timeSlot!, liftTicketOptionId: option.id } : item) };
      patch.skiPlan = skiPlan;
      patch.liftTicketTimeSlot = skiPlan.days[0].timeSlot;
      patch.selectedLiftTicketOptionId = skiPlan.days[0].liftTicketOptionId;
      taskCategory = "lift_ticket";
    } else if (decision === "lift") {
      const value = String(formData.get("liftTicketTimeSlot") ?? "");
      if (!["2h", "3h", "4h", "5h", "6h", "7h", "night", "full_day"].includes(value)) throw new AppError("INVALID_INPUT", "리프트권을 다시 선택해 주세요.");
      patch.liftTicketTimeSlot = value;
      patch.selectedLiftTicketOptionId = null;
      taskCategory = "lift_ticket";
    } else if (decision === "discounted_lift") {
      const optionId = String(formData.get("selectedLiftTicketOptionId") ?? "");
      const option = getRentalOptionsForResort(trip.resortId)
        .flatMap(group => group.options.map(item => ({ item, shop: group.shop })))
        .find(entry => entry.item.id === optionId && entry.item.itemType === "lift_ticket");
      if (!option || !option.item.timeSlot) throw new AppError("INVALID_INPUT", "선택한 할인 리프트권을 찾을 수 없습니다.");
      patch.selectedLiftTicketOptionId = option.item.id;
      patch.liftTicketTimeSlot = option.item.timeSlot;
      taskCategory = "lift_ticket";
    } else if (decision === "transport_leg") {
      const direction = String(formData.get("transportLegDirection") ?? "");
      const value = String(formData.get("transportType") ?? "");
      if (!["outbound", "return"].includes(direction) || !isLegacyTransportType(value)) throw new AppError("INVALID_INPUT", "이동 구간과 교통수단을 다시 선택해 주세요.");
      const transportType = normalizeTransportType(value);
      const applyAll = String(formData.get("applyToAllLegs") ?? "") === "true";
      const transportLegs = trip.skiPlan.transportLegs.map(leg => {
        if (leg.direction !== direction && !applyAll) return leg;
        return { ...leg, transportType, shuttleRouteId: transportType === "public_transit" ? leg.shuttleRouteId : null, shuttleStopId: transportType === "public_transit" ? leg.shuttleStopId : null };
      });
      const skiPlan: TripSkiPlan = { ...trip.skiPlan, transportLegs };
      const outbound = transportLegs.find(leg => leg.direction === "outbound")!;
      patch.skiPlan = skiPlan;
      patch.transportType = normalizeTransportType(outbound.transportType);
      patch.shuttleRouteId = outbound.shuttleRouteId;
      patch.shuttleStopId = outbound.shuttleStopId;
      if (transportPlanIsComplete(skiPlan)) taskCategory = "transport";
    } else if (decision === "shuttle_leg") {
      const direction = String(formData.get("transportLegDirection") ?? "");
      const routeId = String(formData.get("shuttleRouteId") ?? "");
      const stopId = String(formData.get("shuttleStopId") ?? "");
      const route = getSkiShuttleRoutes(trip.resortId).find(item => item.id === routeId);
      const stop = route && (direction === "outbound" || direction === "return") && routeSupportsShuttleDirection(route, direction) ? getShuttleStopsForDirection(route, direction).find(item => item.id === stopId) : undefined;
      if (!route || !stop) throw new AppError("INVALID_INPUT", "선택한 이동 구간과 셔틀 정류장을 다시 확인해 주세요.");
      const transportLegs = trip.skiPlan.transportLegs.map(leg => leg.direction === direction ? { ...leg, transportType: "public_transit" as const, shuttleRouteId: route.id, shuttleStopId: stop.id } : leg);
      const skiPlan: TripSkiPlan = { ...trip.skiPlan, transportLegs };
      const outbound = transportLegs.find(leg => leg.direction === "outbound")!;
      patch.skiPlan = skiPlan;
      patch.transportType = normalizeTransportType(outbound.transportType);
      patch.shuttleRouteId = outbound.shuttleRouteId;
      patch.shuttleStopId = outbound.shuttleStopId;
      if (transportPlanIsComplete(skiPlan)) taskCategory = "transport";
    } else if (decision === "transport") {
      const value = String(formData.get("transportType") ?? "");
      if (!isLegacyTransportType(value)) throw new AppError("INVALID_INPUT", "교통수단을 다시 선택해 주세요.");
      const transportType = normalizeTransportType(value);
      const transportLegs = trip.skiPlan.transportLegs.map(leg => ({
        ...leg,
        transportType,
        shuttleRouteId: transportType === "public_transit" ? leg.shuttleRouteId : null,
        shuttleStopId: transportType === "public_transit" ? leg.shuttleStopId : null
      }));
      const skiPlan: TripSkiPlan = { ...trip.skiPlan, transportLegs };
      patch.skiPlan = skiPlan;
      const outbound = transportLegs.find(leg => leg.direction === "outbound")!;
      patch.transportType = transportType;
      patch.shuttleRouteId = outbound.shuttleRouteId;
      patch.shuttleStopId = outbound.shuttleStopId;
      if (transportPlanIsComplete(skiPlan)) taskCategory = "transport";
    } else if (decision === "shuttle") {
      const routeId = String(formData.get("shuttleRouteId") ?? "");
      const stopId = String(formData.get("shuttleStopId") ?? "");
      const route = getSkiShuttleRoutes(trip.resortId).find(item => item.id === routeId);
      const stop = route?.stops.find(item => item.id === stopId);
      if (!route || !stop) throw new AppError("INVALID_INPUT", "선택한 셔틀 노선과 정류장을 다시 확인해 주세요.");
      patch.transportType = "public_transit";
      patch.shuttleRouteId = route.id;
      patch.shuttleStopId = stop.id;
      taskCategory = "transport";
    } else if (decision === "lodging_night") {
      const stayDate = String(formData.get("stayDate") ?? "");
      if (!trip.skiPlan.lodgingNights.some(night => night.date === stayDate)) throw new AppError("INVALID_INPUT", "숙박할 날짜를 다시 선택해 주세요.");
      const lodgingName = String(formData.get("lodgingName") ?? "").trim().slice(0, 120);
      const lodgingUrl = String(formData.get("lodgingUrl") ?? "").trim();
      if (!lodgingName) throw new AppError("INVALID_INPUT", "예약하거나 검토 중인 숙소 이름을 입력해 주세요.");
      if (lodgingUrl && !/^https:\/\//i.test(lodgingUrl)) throw new AppError("INVALID_INPUT", "숙소 링크는 https://로 시작해야 합니다.");
      const lodgingCostValue = String(formData.get("lodgingCostInput") ?? "").trim();
      const lodgingCost = lodgingCostValue ? Math.round(Number(lodgingCostValue)) : null;
      if (lodgingCost !== null && (!Number.isFinite(lodgingCost) || lodgingCost < 0 || lodgingCost > 100_000_000)) throw new AppError("INVALID_INPUT", "1박 숙박비를 다시 확인해 주세요.");
      const applyAll = String(formData.get("applyToAllNights") ?? "") === "true";
      const lodgingNights = trip.skiPlan.lodgingNights.map(night => night.date === stayDate || applyAll ? { ...night, lodgingName, lodgingUrl: lodgingUrl || null, cost: lodgingCost } : night);
      const skiPlan: TripSkiPlan = { ...trip.skiPlan, lodgingNights };
      const total = lodgingNights.reduce((sum, night) => sum + (night.cost ?? 0), 0);
      const allCostsEntered = lodgingNights.length > 0 && lodgingNights.every(night => night.cost !== null);
      const budget = parseTripBudget(trip.budgetData);
      const overrides = { ...budget.overrides };
      if (allCostsEntered) overrides.lodging = total;
      else delete overrides.lodging;
      patch.skiPlan = skiPlan;
      patch.lodgingName = lodgingNights[0]?.lodgingName ?? null;
      patch.lodgingUrl = lodgingNights[0]?.lodgingUrl ?? null;
      patch.lodgingCostInput = allCostsEntered ? total : null;
      patch.budgetData = { ...budget, overrides };
      if (lodgingPlanIsComplete(skiPlan)) taskCategory = "lodging";
    } else if (decision === "lodging") {
      const lodgingName = String(formData.get("lodgingName") ?? "").trim().slice(0, 120);
      const lodgingUrl = String(formData.get("lodgingUrl") ?? "").trim();
      if (!lodgingName) throw new AppError("INVALID_INPUT", "예약하거나 검토 중인 숙소 이름을 입력해 주세요.");
      if (lodgingUrl && !/^https:\/\//i.test(lodgingUrl)) throw new AppError("INVALID_INPUT", "숙소 링크는 https://로 시작해야 합니다.");
      const lodgingCostValue = String(formData.get("lodgingCostInput") ?? "").trim();
      const lodgingCost = lodgingCostValue ? Math.round(Number(lodgingCostValue)) : null;
      if (lodgingCost !== null && (!Number.isFinite(lodgingCost) || lodgingCost < 0 || lodgingCost > 100_000_000)) throw new AppError("INVALID_INPUT", "숙박비를 다시 확인해 주세요.");
      const budget = parseTripBudget(trip.budgetData);
      const overrides = { ...budget.overrides };
      if (lodgingCost === null) delete overrides.lodging;
      else overrides.lodging = lodgingCost;
      patch.lodgingName = lodgingName;
      patch.lodgingUrl = lodgingUrl || null;
      patch.lodgingCostInput = lodgingCost;
      patch.budgetData = { ...budget, overrides };
      taskCategory = "lodging";
    } else {
      throw new AppError("INVALID_INPUT", "저장할 선택 항목을 확인해 주세요.");
    }
    if (decision !== "rental_shop") {
      const resort = getResort(trip.resortId);
      const selectedRentalOptionId = patch.selectedRentalOptionId === undefined ? trip.selectedRentalOptionId : patch.selectedRentalOptionId;
      const selectedLiftTicketOptionId = patch.selectedLiftTicketOptionId === undefined ? trip.selectedLiftTicketOptionId : patch.selectedLiftTicketOptionId;
      const input: TripInput = {
        visitDate: trip.visitDate.toISOString().slice(0, 10), departureLocation: trip.departureLocation, peopleCount: trip.peopleCount,
        tripDuration: trip.tripDuration, skillLevel: trip.skillLevel, rideType: trip.rideType, ownsEquipment: trip.ownsEquipment,
        ownsClothing: trip.ownsClothing, transportType: patch.transportType ?? trip.transportType, priorities: ["rental"],
        liftTicketTimeSlot: (patch.liftTicketTimeSlot ?? trip.liftTicketTimeSlot) as TripInput["liftTicketTimeSlot"],
        lodgingCostInput: (patch.budgetData ?? trip.budgetData).overrides.lodging
      };
      const shuttleRouteId = patch.shuttleRouteId === undefined ? trip.shuttleRouteId : patch.shuttleRouteId;
      const shuttleRoute = shuttleRouteId ? getSkiShuttleRoutes(trip.resortId).find(route => route.id === shuttleRouteId) : undefined;
      const cost = resort ? estimateTripCost(resort, input, selectedRentalOptionId ?? undefined, shuttleRoute, selectedLiftTicketOptionId ?? undefined, patch.skiPlan ?? trip.skiPlan) : null;
      if (cost && trip.selectedRecommendation && typeof trip.selectedRecommendation === "object") patch.selectedRecommendation = { ...trip.selectedRecommendation, cost };
    }
    await updateTrip(trip.id, patch);
    const categories = [taskCategory, ...extraTaskCategories].filter(Boolean);
    await Promise.all(categories.map(async category => {
      const task = trip.tasks.find(item => item.isDefault && item.category === category && item.status === "needs_check");
      if (task) await updateTask(task.id, { status: "planned" });
    }));
    await recordAnalyticsEvent({ tripId: trip.id, eventName: "trip_decision_updated", properties: { decision } });
    revalidateTripAccess(formData);
    return actionSuccess("선택을 트립에 저장했어요.");
  } catch (error) { return actionFailure(error, { action: "updateTripDecision" }); }
}

export async function updateTripStatusAction(formData: FormData) {
  const status = String(formData.get("status") ?? "");
  if (!(["planning", "ready", "completed"] as const).includes(status as never)) throw new AppError("INVALID_INPUT", "변경할 수 없는 트립 상태입니다.");
  const trip = await findEditableTrip(formData);
  if (!trip || trip.status === "archived" || trip.status === "deleted") {
    throw new Error("수정할 수 없는 트립입니다.");
  }
  await updateTrip(trip.id, { status: status as never });
  await recordAnalyticsEvent({ tripId: trip.id, eventName: "trip_status_changed", properties: { status } });
  return finishTripMutation(formData, "트립 상태를 변경했어요.");
}

export async function updateTripStatusSafeAction(formData: FormData) {
  try {
    formData.set("background", "1");
    const result = await updateTripStatusAction(formData);
    return actionSuccess(result?.message ?? "트립 상태를 변경했어요.");
  } catch (error) { return actionFailure(error, { action: "updateTripStatus" }); }
}

export async function attachTripToAccountAction(formData: FormData) {
  const session = await getSession();
  const editToken = String(formData.get("editToken") ?? "");

  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/trips/${editToken}`);
  }

  const trip = await getTripByEditTokenHash(hashToken(editToken));
  if (!trip || trip.status === "archived" || trip.status === "deleted") {
    throw new Error("계정에 저장할 수 없는 트립입니다.");
  }
  if (trip.userId && trip.userId !== session.user.id) {
    throw new Error("이미 다른 계정에 저장된 트립입니다.");
  }
  if (!trip.userId) {
    await updateTrip(trip.id, { userId: session.user.id });
    await recordAnalyticsEvent({ tripId: trip.id, eventName: "trip_attached_to_account" });
  }

  revalidatePath(`/trips/${editToken}`);
  revalidatePath("/my-trips");
  redirect(`/trips/${editToken}?notice=${encodeURIComponent("내 트립에 저장했어요.")}`);
}

export async function updateTaskStatusAction(formData: FormData) {
  const editToken = String(formData.get("editToken") ?? "");
  const taskId = String(formData.get("taskId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!taskStatuses.has(status)) throw new AppError("INVALID_INPUT", "변경할 수 없는 체크 상태입니다.");

  const trip = await findEditableTrip(formData);

  if (!trip || trip.status === "archived" || trip.status === "deleted") {
    throw new Error("수정할 수 없는 트립입니다.");
  }

  const task = trip.tasks.find((item) => item.id === taskId);
  if (!task) throw new Error("체크리스트 항목을 찾을 수 없습니다.");
  await updateTask(taskId, { status: status as never });
  await recordAnalyticsEvent({ tripId: trip.id, eventName: "task_status_changed", properties: { taskId, status } });

  return finishTripMutation(formData, "체크 상태를 변경했어요.");
}

export async function updateTaskStatusSafeAction(formData: FormData) {
  try {
    const result = await updateTaskStatusAction(formData);
    return actionSuccess(result?.message ?? "체크 상태를 변경했어요.");
  } catch (error) { return actionFailure(error, { action: "updateTaskStatus", taskId: String(formData.get("taskId") ?? "") }); }
}

export async function updateTaskMemoAction(formData: FormData) {
  const editToken = String(formData.get("editToken") ?? "");
  const taskId = String(formData.get("taskId") ?? "");
  const memo = String(formData.get("memo") ?? "").slice(0, taskMemoMaxLength);

  const trip = await findEditableTrip(formData);
  if (!trip || trip.status === "archived" || trip.status === "deleted") {
    throw new Error("수정할 수 없는 트립입니다.");
  }
  const task = trip.tasks.find((item) => item.id === taskId);
  if (!task) throw new Error("체크리스트 항목을 찾을 수 없습니다.");
  await updateTask(taskId, { memo });
  redirectToTripWithNotice(formData, "메모를 저장했어요.");
}

export async function updateTaskDetailsAction(formData: FormData) {
  const taskId = String(formData.get("taskId") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, taskTitleMaxLength);
  const memo = String(formData.get("memo") ?? "").trim().slice(0, taskMemoMaxLength);
  const trip = await findEditableTrip(formData);
  if (!trip || trip.status === "archived" || trip.status === "deleted") {
    throw new Error("수정할 수 없는 트립입니다.");
  }
  const task = trip.tasks.find((item) => item.id === taskId);
  if (!task) throw new Error("체크리스트 항목을 찾을 수 없습니다.");
  if (!task.isDefault && !title) throw new Error("체크 항목 이름을 입력해 주세요.");
  await updateTask(task.id, {
    title: task.isDefault ? task.title : title,
    memo
  });
  await recordAnalyticsEvent({ tripId: trip.id, eventName: "task_details_updated", properties: { custom: !task.isDefault } });
  return finishTripMutation(formData, "체크 항목을 저장했어요.");
}

export async function updateTaskDetailsSafeAction(formData: FormData) {
  try {
    const result = await updateTaskDetailsAction(formData);
    return actionSuccess(result?.message ?? "체크 항목을 저장했어요.");
  } catch (error) { return actionFailure(error, { action: "updateTaskDetails", taskId: String(formData.get("taskId") ?? "") }); }
}

export async function addTaskAction(formData: FormData) {
  const editToken = String(formData.get("editToken") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, taskTitleMaxLength);
  if (!title) return;

  const accessTrip = await findEditableTrip(formData);
  const trip = accessTrip ? await getTripById(accessTrip.id) : null;
  if (!trip || trip.status === "archived" || trip.status === "deleted") {
    throw new Error("수정할 수 없는 트립입니다.");
  }
  if (trip.tasks.length >= maxTasksPerTrip) throw new AppError("INVALID_INPUT", "체크 항목은 트립마다 최대 200개까지 만들 수 있습니다.");

  const maxSortOrder = Math.max(...trip.tasks.map((task) => task.sortOrder), 999);
  await createTask({
      tripId: trip.id,
      title,
      category: "custom",
      isDefault: false,
      status: "needs_check",
      sortOrder: maxSortOrder + 10,
      dueDate: null
  });
  await recordAnalyticsEvent({ tripId: trip.id, eventName: "task_added" });
  return finishTripMutation(formData, "체크 항목을 추가했어요.");
}

export async function addTaskSafeAction(formData: FormData) {
  try {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) throw new AppError("INVALID_INPUT", "추가할 체크 항목 이름을 입력해 주세요.");
    formData.set("background", "1");
    const result = await addTaskAction(formData);
    return actionSuccess(result?.message ?? "체크 항목을 추가했어요.");
  } catch (error) { return actionFailure(error, { action: "addTask" }); }
}

export async function deleteTaskAction(formData: FormData) {
  const editToken = String(formData.get("editToken") ?? "");
  const taskId = String(formData.get("taskId") ?? "");
  const trip = await findEditableTrip(formData);
  if (!trip || trip.status === "archived" || trip.status === "deleted") {
    throw new Error("수정할 수 없는 트립입니다.");
  }
  const task = trip.tasks.find((item) => item.id === taskId && !item.isDefault);
  if (task) {
    await deleteTask(task.id);
    await recordAnalyticsEvent({ tripId: trip.id, eventName: "task_deleted" });
  }
  return finishTripMutation(formData, "체크 항목을 삭제했어요.");
}

export async function deleteTaskSafeAction(formData: FormData) {
  try {
    formData.set("background", "1");
    const result = await deleteTaskAction(formData);
    return actionSuccess(result?.message ?? "체크 항목을 삭제했어요.");
  } catch (error) { return actionFailure(error, { action: "deleteTask", taskId: String(formData.get("taskId") ?? "") }); }
}

export async function duplicateTripAction(formData: FormData) {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login?callbackUrl=/my-trips");
  const source = await findEditableTrip(formData);
  if (!source) throw new Error("복제할 수 없는 트립입니다.");

  const editToken = createToken();
  const shareToken = createToken();
  const duplicate = await createTrip({
    userId: session.user.id,
    teamId: null,
    tripName: `${source.tripName?.trim() || `${source.resortNameSnapshot} 트립`} 복사본`,
    tripMemo: null,
    editTokenHash: hashToken(editToken),
    shareTokenHash: hashToken(shareToken),
    resortId: source.resortId,
    resortNameSnapshot: source.resortNameSnapshot,
    selectedRecommendation: source.selectedRecommendation,
    season: source.season,
    visitDate: source.visitDate,
    endDate: source.endDate,
    departureLocation: source.departureLocation,
    peopleCount: source.peopleCount,
    skillLevel: source.skillLevel,
    rideType: source.rideType,
    transportType: source.transportType,
    tripDuration: source.tripDuration,
    ownsEquipment: source.ownsEquipment,
    ownsClothing: source.ownsClothing,
    needRental: source.needRental,
    needClothing: source.needClothing,
    budgetMin: source.budgetMin,
    budgetMax: source.budgetMax,
    lodgingCostInput: source.lodgingCostInput,
    lodgingName: source.lodgingName,
    lodgingUrl: source.lodgingUrl,
    splitCount: source.splitCount,
    budgetData: source.budgetData,
    liftTicketTimeSlot: source.liftTicketTimeSlot,
    selectedLiftTicketOptionId: source.selectedLiftTicketOptionId,
    selectedRentalShopId: source.selectedRentalShopId,
    selectedRentalOptionId: source.selectedRentalOptionId,
    skiPlan: source.skiPlan,
    status: "planning",
    archivedAt: null,
    expiresAt: source.expiresAt,
    tasks: source.tasks.map((task) => ({
      category: task.category,
      title: task.title,
      status: task.status === "not_needed" ? "not_needed" : "needs_check",
      memo: task.memo,
      isDefault: task.isDefault,
      sortOrder: task.sortOrder,
      dueDate: null,
      externalUrl: task.externalUrl
    }))
  });
  await recordAnalyticsEvent({ tripId: duplicate.id, eventName: "trip_duplicated", properties: { sourceTripId: source.id } });
  redirect(`/my-trips/${duplicate.id}?notice=${encodeURIComponent("비공개 트립으로 복제했어요.")}`);
}

export async function deleteTripAction(formData: FormData) {
  const editToken = String(formData.get("editToken") ?? "");
  const trip = editToken
    ? await getTripByEditTokenHash(hashToken(editToken))
    : await findEditableTrip(formData);
  if (!trip) throw new Error("트립을 찾을 수 없습니다.");
  if (!editToken) {
    // 편집 권한 공유 링크나 편집자 권한으로는 트립을 삭제할 수 없고, 로그인한 소유자만 삭제할 수 있다.
    const session = await getSession();
    if (!canEditOwnedTrip(session?.user?.id, trip.userId)) throw new AppError("FORBIDDEN", "트립 소유자만 트립을 삭제할 수 있습니다.");
  }
  await recordAnalyticsEvent({ tripId: trip.id, eventName: "trip_deleted" });
  await deleteTrip(trip.id);
  redirect(`${editToken ? "/" : "/my-trips"}?notice=${encodeURIComponent("트립을 삭제했어요.")}`);
}

export async function createShareLinkSafeAction(formData: FormData) {
  try {
    const found = await findShareManageableTrip(formData);
    const trip = found?.trip;
    if (!trip || trip.status === "archived" || trip.status === "deleted") throw new AppError("NOT_FOUND", "공유할 트립을 찾을 수 없습니다. 화면을 새로고침해 주세요.");
    const permission = resolveShareLinkPermission(String(formData.get("permission") ?? "read"), found.viaEditToken);
    const shareToken = createToken();
    const session = await getSession();
    await createTripShareLink({ tripId: trip.id, tokenHash: hashToken(shareToken), tokenValue: shareToken, permission, createdBy: session?.user?.id ?? null });
    await recordAnalyticsEvent({ tripId: trip.id, eventName: "share_link_created", properties: { permission } });
    return actionSuccess("공유 링크를 만들었어요. 기존 링크도 계속 유효합니다.", { sharePath: `/share/${shareToken}`, permission });
  } catch (error) { return actionFailure(error, { action: "createShareLink" }); }
}

export async function inviteTripMemberSafeAction(formData: FormData) {
  try {
    const trip = await findEditableTrip(formData);
    const session = await getSession();
    if (!trip || !session?.user?.id || trip.userId !== session.user.id) throw new AppError("FORBIDDEN", "트립 소유자만 사용자를 초대할 수 있습니다.");
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const permission = String(formData.get("permission") ?? "read") === "edit" ? "edit" : "read";
    if (email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) throw new AppError("INVALID_INPUT", "올바른 이메일을 입력해 주세요.");
    let teamId = trip.teamId;
    if (!teamId) {
      const team = await createTripTeam(getTripDisplayName(trip), trip.id, session.user.id);
      teamId = team.$id;
      await updateTrip(trip.id, { teamId });
    }
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const invitation = await inviteTripMember({ teamId, tripId: trip.id, email, permission, acceptUrl: `${origin}/invite/accept` });
    try {
      await recordAnalyticsEvent({ tripId: trip.id, eventName: "trip_member_invited", properties: { permission } });
    } catch (error) {
      reportAppError(error, { action: "recordInviteEvent" });
    }
    return actionSuccess(invitation.emailSent ? "초대 메일을 보냈어요." : "초대 링크를 만들었어요. 링크를 복사해 동행자에게 보내 주세요.", { inviteUrl: invitation.inviteUrl, emailSent: invitation.emailSent });
  } catch (error) { return actionFailure(error, { action: "inviteTripMember" }); }
}

async function findOwnedManagementTrip(formData: FormData) {
  const session = await getSession();
  const tripId = String(formData.get("tripId") ?? "");
  if (!session?.user?.id) throw new AppError("AUTH_REQUIRED");
  const trip = await getTripById(tripId);
  if (!trip) throw new AppError("NOT_FOUND");
  if (!canManageTripSharing(session.user.id, trip.userId)) throw new AppError("FORBIDDEN");
  return trip;
}

async function findShareManageableTrip(formData: FormData) {
  // Anonymous owners prove ownership with the edit link, not a session:
  // the edit token already grants full trip editing (including trip deletion),
  // so letting its holder create/revoke read-only share links adds no new
  // power. Edit-permission share links stay owner-only (see
  // resolveShareLinkPermission). Account invites are unchanged: owner-only.
  const editToken = String(formData.get("editToken") ?? "");
  if (editToken) {
    const trip = await getTripByEditTokenHash(hashToken(editToken));
    return trip ? { trip, viaEditToken: true } : null;
  }
  return { trip: await findOwnedManagementTrip(formData), viaEditToken: false };
}

export async function revokeShareLinkAction(formData: FormData) {
  try {
    const found = await findShareManageableTrip(formData);
    const trip = found?.trip;
    if (!trip) throw new AppError("NOT_FOUND");
    const linkId = String(formData.get("linkId") ?? "");
    if (!linkId) throw new AppError("INVALID_INPUT");
    await revokeTripShareLink(linkId, trip.id);
    await recordAnalyticsEvent({ tripId: trip.id, eventName: "share_link_revoked" });
    return actionSuccess("공유 링크를 비활성화했어요.");
  } catch (error) { return actionFailure(error, { action: "revokeShareLink" }); }
}

export async function updateTripMemberAction(formData: FormData) {
  try {
    const trip = await findOwnedManagementTrip(formData);
    const membershipId = String(formData.get("membershipId") ?? "");
    const permission = String(formData.get("permission") ?? "read") === "edit" ? "edit" : "read";
    if (!trip.teamId || !membershipId) throw new AppError("INVALID_INPUT");
    await updateTripMembership(trip.teamId, membershipId, permission);
    return actionSuccess("사용자 권한을 변경했어요.");
  } catch (error) { return actionFailure(error, { action: "updateTripMember" }); }
}

export async function removeTripMemberAction(formData: FormData) {
  try {
    const trip = await findOwnedManagementTrip(formData);
    const membershipId = String(formData.get("membershipId") ?? "");
    if (!trip.teamId || !membershipId) throw new AppError("INVALID_INPUT");
    await removeTripMembership(trip.teamId, membershipId);
    return actionSuccess("공유 사용자를 내보냈어요.");
  } catch (error) { return actionFailure(error, { action: "removeTripMember" }); }
}

// 로그인 없이 호출할 수 있는 분석 기록이라 허용 이벤트·길이·형식을 제한해 DB 오염과 쓰기 남용을 막는다.
const externalLinkEventNames = new Set(["external_link_click"]);
const tripIdPattern = /^[A-Za-z0-9_-]{6,64}$/;

function sanitizeLinkEventText(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max);
}

function sanitizeExternalHref(value: FormDataEntryValue | null) {
  try {
    const url = new URL(String(value ?? ""));
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    // 주소에 토큰이나 개인 정보가 섞일 수 있어 출처와 경로만 남긴다.
    return `${url.origin}${url.pathname}`.slice(0, 300);
  } catch {
    return "";
  }
}

export async function recordExternalLinkClickAction(formData: FormData) {
  const tripIdValue = sanitizeLinkEventText(formData.get("tripId"), 64);
  const tripId = tripIdPattern.test(tripIdValue) ? tripIdValue : undefined;
  const requestedEvent = sanitizeLinkEventText(formData.get("eventName"), 48) || "external_link_click";
  if (!externalLinkEventNames.has(requestedEvent)) return;
  const resortIdValue = sanitizeLinkEventText(formData.get("resortId"), 40);
  const resortId = getResort(resortIdValue) ? resortIdValue : "";

  await recordAnalyticsEvent({
    tripId,
    eventName: requestedEvent,
    properties: {
      href: sanitizeExternalHref(formData.get("href")),
      type: sanitizeLinkEventText(formData.get("type"), 40),
      resortId,
      sourceName: sanitizeLinkEventText(formData.get("sourceName"), 80),
      provider: sanitizeLinkEventText(formData.get("provider"), 24).replace(/[^a-z0-9_-]/gi, ""),
      category: sanitizeLinkEventText(formData.get("category"), 16).replace(/[^a-z_]/gi, ""),
      affiliate: formData.get("affiliate") === "true"
    }
  });
}
