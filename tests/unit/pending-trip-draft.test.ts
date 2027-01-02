import { describe, expect, it } from "vitest";
import { createPendingTripDraft, parsePendingTripDraft, PENDING_TRIP_DRAFT_TTL_MS } from "@/lib/pending-trip-draft";

describe("pending trip draft", () => {
  it("serializes string form values and restores them on the matching route", () => {
    const formData = new FormData();
    formData.set("resortId", "konjiam");
    formData.set("peopleCount", "4");
    const draft = createPendingTripDraft(formData, "/plan?resortId=konjiam", 100);

    expect(parsePendingTripDraft(JSON.stringify(draft), "/plan?resortId=konjiam", 200)?.values).toEqual({ resortId: "konjiam", peopleCount: "4" });
  });

  it("rejects drafts from another route or after the expiry window", () => {
    const draft = createPendingTripDraft(new FormData(), "/plan?resortId=konjiam", 100);

    expect(parsePendingTripDraft(JSON.stringify(draft), "/plan?resortId=other", 200)).toBeNull();
    expect(parsePendingTripDraft(JSON.stringify(draft), draft.returnTo, 100 + PENDING_TRIP_DRAFT_TTL_MS + 1)).toBeNull();
  });

  // Sentry KOREAN-SKI-S/N: 열지 않은 Radix Select의 숨은 native select에는
  // option이 없어 FormData 값이 ""로 저장된다. 그 빈 값이 복원되면 기본값
  // fallback(??)을 통과해 버리므로, 복원 시점에 빈 값/비문자열을 버린다.
  it("drops empty and non-string values so defaults apply on restore", () => {
    const raw = JSON.stringify({
      version: 1,
      savedAt: 100,
      returnTo: "/plan?resortId=muju",
      values: { resortId: "muju", liftTicketTimeSlot: "", skillLevel: "", peopleCount: "4", budgetMin: 100000 }
    });

    expect(parsePendingTripDraft(raw, "/plan?resortId=muju", 200)?.values).toEqual({ resortId: "muju", peopleCount: "4" });
  });
});
