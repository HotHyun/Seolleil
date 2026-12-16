import { describe, expect, it } from "vitest";
import { resorts } from "@/data/resorts";
import {
  getGuideParams,
  getLiftGuideRows,
  getRentalGuideRows,
  getShopStartingPrice,
  getShuttleGuideRows,
  guideTopics,
  hasGuideContent,
  isGuideTopic,
  seasonLabel,
  shuttleFareLabel
} from "@/lib/guides";

describe("guides", () => {
  it("generates a page only for resort/topic pairs that have data", () => {
    const params = getGuideParams();
    expect(params.length).toBeGreaterThan(0);
    for (const { resortId, topic } of params) {
      expect(resorts.some((resort) => resort.id === resortId)).toBe(true);
      expect(hasGuideContent(resortId, topic)).toBe(true);
    }
    const all = resorts.length * guideTopics.length;
    const empty = resorts.flatMap((resort) => guideTopics.filter((topic) => !hasGuideContent(resort.id, topic)));
    expect(params.length + empty.length).toBe(all);
  });

  it("shows only confirmed 26/27 lift prices and keeps price sources", () => {
    for (const resort of resorts) {
      const rows = getLiftGuideRows(resort.id);
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        expect(row.season).toBe("2026-2027");
        expect(["confirmed", "phone_confirmed"]).toContain(row.confidence);
        expect(row.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it("lists only shops with confirmed 26/27 prices, with a per-item price breakdown", () => {
    const expectedCounts: Record<string, number> = {
      konjiam: 12, jisan: 6, vivaldi: 10, elysian: 6, phoenix: 7, yongpyong: 9,
      high1: 9, wellihilli: 5, oakvalley: 3, alpensia: 3, o2: 2, muju: 5, edenvalley: 4
    };
    let total = 0;
    for (const resort of resorts) {
      const rows = getRentalGuideRows(resort.id);
      expect(rows.length).toBe(expectedCounts[resort.id]);
      total += rows.length;
      const prices = rows.map((row) => row.fromPrice ?? Infinity);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
      for (const row of rows) {
        expect(row.fromPrice).toBeDefined();
        expect(row.prices.length).toBeGreaterThan(0);
        expect(row.season).toBe("2026-2027");
        expect(row.confidence).toBeDefined();
        for (const line of row.prices) {
          expect(line.price).toBeGreaterThan(0);
          expect(["confirmed", "phone_confirmed"]).toContain(line.confidence);
        }
      }
    }
    expect(total).toBe(81);
  });

  it("keeps a lift-package-only shop with its package line and no 25/26 fallback", () => {
    const rows = getRentalGuideRows("elysian");
    const worldski = rows.find((row) => row.id === "elysian-worldski");
    expect(worldski).toBeDefined();
    expect(worldski?.prices.map((line) => line.kind)).toEqual(["lift_package"]);
    expect(worldski?.fromPrice).toBe(47800);
    // 25/26만 있는 샵은 시작가가 없다.
    expect(getShopStartingPrice("jisan-yg-leports")).toBeUndefined();
    expect(getRentalGuideRows("jisan").some((row) => row.id === "jisan-yg-leports")).toBe(false);
  });

  it("shows the shuttle hold/no-service status as guide content without routes", () => {
    for (const resortId of ["jisan", "edenvalley", "konjiam"]) {
      expect(getShuttleGuideRows(resortId)).toHaveLength(0);
      expect(hasGuideContent(resortId, "shuttle")).toBe(true);
      expect(getGuideParams().some((param) => param.resortId === resortId && param.topic === "shuttle")).toBe(true);
    }
    for (const resort of resorts) {
      for (const row of getShuttleGuideRows(resort.id)) expect(row.season).toBe("26/27");
    }
  });

  it("flags the on-hold Konjiam Youth Ski shop for recheck", () => {
    const rows = getRentalGuideRows("konjiam");
    const youthSki = rows.find((row) => row.id === "konjiam-youthski");
    expect(youthSki?.needsRecheck).toBe(true);
    // 25/26만 있는 샵은 가이드 목록에서 아예 제외되므로, 보류 표시는
    // 확정가가 있으면서 확인 대기 중인 샵에만 붙는다.
    expect(rows.filter((row) => row.id !== "konjiam-youthski" && row.needsRecheck)).toHaveLength(0);
  });

  it("describes shuttle fares and falls back when missing", () => {
    for (const resort of resorts) for (const row of getShuttleGuideRows(resort.id)) expect(row.fare.length).toBeGreaterThan(0);
    expect(shuttleFareLabel({ fare: undefined } as never)).toBe("요금 확인 필요");
  });

  it("formats season labels and validates topics", () => {
    expect(seasonLabel("2026-2027")).toBe("26/27 시즌");
    expect(isGuideTopic("lift-prices")).toBe(true);
    expect(isGuideTopic("unknown")).toBe(false);
  });
});
