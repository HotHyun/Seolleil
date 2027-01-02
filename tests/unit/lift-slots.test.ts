import { isTimeSlot, normalizeTimeSlot, sellableLiftSlot } from "@/lib/lift-slots";
import { tripInputSchema } from "@/lib/trip-input";
import { describe, expect, it } from "vitest";
import { liftSlotOptions } from "@/lib/lift-slots";

describe("lift slot options", () => {
  it("offers only the slots the resort sells on that date", () => {
    expect(liftSlotOptions("konjiam", "2026-12-26").map(option => option.value)).toEqual(["2h", "4h", "6h"]);
    expect(liftSlotOptions("yongpyong", "2026-12-20").map(option => option.label)).toEqual(["4시간권", "6시간권", "종일권"]);
  });

  it("keeps an already saved slot visible and marks it as not sold", () => {
    const options = liftSlotOptions("konjiam", "2026-12-26", "3h");
    expect(options.map(option => option.value)).toEqual(["2h", "4h", "6h", "3h"]);
    expect(options.at(-1)?.label).toBe("3시간권 (미판매)");
  });

  it("falls back to every slot when the resort or date has no price data", () => {
    expect(liftSlotOptions(undefined, "2026-12-26").length).toBeGreaterThan(5);
    expect(liftSlotOptions("konjiam", "2030-01-01").map(option => option.value)).toContain("night");
  });
});

describe("sellableLiftSlot", () => {
  it("keeps a slot the resort sells and moves an unsold one to the closest longer slot", () => {
    expect(sellableLiftSlot("konjiam", "2027-01-13", "4h")).toBe("4h");
    expect(sellableLiftSlot("vivaldi", "2027-01-13", "4h")).toBe("5h");
    expect(sellableLiftSlot("vivaldi", "2027-01-13", "night")).toBe("7h");
    expect(sellableLiftSlot("vivaldi", "2027-01-13", "7h")).toBe("7h");
  });

  it("keeps the chosen slot when the sellable slots are unknown", () => {
    expect(sellableLiftSlot(undefined, "2027-01-13", "4h")).toBe("4h");
    expect(sellableLiftSlot("vivaldi", "", "4h")).toBe("4h");
  });
});

describe("normalizeTimeSlot", () => {
  it("keeps a valid slot as-is", () => {
    for (const slot of ["2h", "3h", "4h", "5h", "6h", "7h", "night", "full_day", "all"]) {
      expect(isTimeSlot(slot)).toBe(true);
      expect(normalizeTimeSlot(slot)).toBe(slot);
    }
  });

  // Sentry KOREAN-SKI-S/N: draft 복원·URL 등에서 온 빈 값/알 수 없는 값이
  // 검증 없이 TimeSlot으로 캐스팅돼 라벨 조회가 undefined가 됐다.
  it("falls back to 4h for empty or unknown values (Sentry trim regression)", () => {
    for (const value of ["", "foo", "4시간", "toString", undefined, null, 4, {}]) {
      expect(isTimeSlot(value)).toBe(false);
      expect(normalizeTimeSlot(value)).toBe("4h");
    }
    expect(normalizeTimeSlot("", "6h")).toBe("6h");
  });
});

describe("trip input lift slots", () => {
  it("accepts every slot the trip form offers", () => {
    for (const slot of ["2h", "3h", "4h", "5h", "6h", "7h", "night", "full_day"]) {
      expect(tripInputSchema.shape.liftTicketTimeSlot.safeParse(slot).success).toBe(true);
    }
  });
});
