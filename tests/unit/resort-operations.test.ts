import { describe, expect, it } from "vitest";
import { christmasOperationsNotice, resortOperations, resortOperationsCheckedAt, resortSlopesCheckedAt } from "@/data/resort-operations";
import { resorts } from "@/data/resorts";
import { validateStaticData } from "@/lib/data-validation";
import { getOperationsRows } from "@/lib/resort-operations";

describe("resort operations table", () => {
  it("covers every resort exactly once", () => {
    const rows = getOperationsRows();
    expect(rows).toHaveLength(resorts.length);
    expect(rows.map((row) => row.resort.id).sort()).toEqual(resorts.map((resort) => resort.id).sort());
  });

  it("lists operating resorts first", () => {
    const rows = getOperationsRows();
    const firstNotOperating = rows.findIndex((row) => row.resort.operationStatus !== "operating");
    expect(rows.slice(0, firstNotOperating).every((row) => row.resort.operationStatus === "operating")).toBe(true);
  });

  it("uses confirmed values only: slopes are null or non-negative integers", () => {
    for (const operation of resortOperations) {
      expect(operation.openSlopes === null || (Number.isInteger(operation.openSlopes) && operation.openSlopes >= 0)).toBe(true);
      expect(operation.source.length).toBeGreaterThan(0);
    }
  });

  it("operating resorts have open slopes and night hours", () => {
    for (const row of getOperationsRows()) {
      if (row.resort.operationStatus === "operating") {
        expect(row.operation.openSlopes).not.toBeNull();
        expect(row.operation.openSlopes).toBeGreaterThan(0);
      }
      if (row.operation.nightStatus === "operating") {
        expect(row.operation.nightHours).toBeTruthy();
      }
      if (row.resort.operationStatus !== "operating") {
        expect(row.operation.nightStatus).not.toBe("operating");
      }
    }
  });

  it("shows the christmas notice counts adding up to all resorts", () => {
    expect(christmasOperationsNotice.date).toBe("2026-12-25");
    expect(christmasOperationsNotice.operatingCount + christmasOperationsNotice.closedCount).toBe(resorts.length);
    expect(resortOperationsCheckedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(resortSlopesCheckedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("passes static data validation for operations entries", () => {
    const issues = validateStaticData().filter((issue) => issue.scope === "resort_operation" && issue.severity === "error");
    expect(issues).toEqual([]);
  });
});
