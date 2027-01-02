import { timeSlotLabels } from "@/lib/constants";
import { getSellableLiftSlots } from "@/lib/pricing";
import type { TimeSlot } from "@/lib/types";

/**
 * draft 복원·URL 파라미터처럼 타입 밖에서 온 시간권 값인지 확인한다.
 * 검증 없이 TimeSlot으로 캐스팅하면 빈 값/알 수 없는 값이 라벨 조회에서
 * undefined가 돼 조사 처리 등에서 터진다(Sentry KOREAN-SKI-S/N).
 */
export function isTimeSlot(value: unknown): value is TimeSlot {
  return typeof value === "string" && Object.hasOwn(timeSlotLabels, value);
}

export function normalizeTimeSlot(value: unknown, fallback: TimeSlot = "4h"): TimeSlot {
  return isTimeSlot(value) ? value : fallback;
}

/**
 * 리프트 시간권 선택지. 스키장이 그 날짜에 판매하는 시간권만 보여 준다.
 * 판매 시간권을 알 수 없으면(요금 자료 없음) 전체를 보여 주고, 이미 저장된 시간권이 판매 목록에 없으면 미판매로 표시해 남겨 둔다.
 */
export function liftSlotOptions(resortId: string | undefined, visitDate: string, current?: TimeSlot) {
  const all = (Object.keys(timeSlotLabels) as TimeSlot[]).filter(slot => slot !== "all");
  const sellable = resortId ? getSellableLiftSlots(resortId, visitDate) : [];
  const slots = sellable.length ? sellable : all;
  const options = slots.map(slot => ({ value: slot, label: timeSlotLabels[slot] }));
  if (current && current !== "all" && !slots.includes(current)) options.push({ value: current, label: `${timeSlotLabels[current]} (미판매)` });
  return options;
}

/**
 * 고른 시간권을 그 날짜에 팔지 않으면 대신 쓸 시간권. 더 긴 시간권 중 가장 가까운 것을 고르고, 없으면 판매하는 마지막 것을 쓴다.
 * 판매 시간권을 알 수 없으면 고른 값을 그대로 둔다.
 */
export function sellableLiftSlot(resortId: string | undefined, visitDate: string, preferred: TimeSlot): TimeSlot {
  const sellable = resortId ? getSellableLiftSlots(resortId, visitDate) : [];
  if (preferred === "all" || !sellable.length || sellable.includes(preferred)) return preferred;
  const order = Object.keys(timeSlotLabels) as TimeSlot[];
  return sellable.find(slot => order.indexOf(slot) > order.indexOf(preferred)) ?? sellable[sellable.length - 1];
}
