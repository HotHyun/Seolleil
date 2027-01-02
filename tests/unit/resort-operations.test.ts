import { describe, expect, it } from "vitest";
import { currentOperationsNotice, resortOperations, resortOperationsCheckedAt, resortSlopesCheckedAt } from "@/data/resort-operations";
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

  it("operating resorts have open slopes or an unconfirmed-count note, and night hours", () => {
    for (const row of getOperationsRows()) {
      if (row.resort.operationStatus === "operating") {
        // 전체 면수를 공식 출처로 확정하지 못한 곳(하이원·비발디)은 null + 확인된 슬로프 비고로 둔다.
        if (row.operation.openSlopes === null) {
          expect(row.operation.openSlopesNote).toBeTruthy();
        } else {
          expect(row.operation.openSlopes).toBeGreaterThan(0);
        }
      }
      if (row.operation.nightStatus === "operating") {
        expect(row.operation.nightHours).toBeTruthy();
      }
      // 개장일이 확정된 오픈 예정 리조트(지산 12/24)는 개장일부터의 야간 운영을 미리 보여 준다.
      // 휴장·확인 필요 상태에서는 야간 운영으로 표시하지 않는다.
      if (row.resort.operationStatus !== "operating" && row.resort.operationStatus !== "season_pending") {
        expect(row.operation.nightStatus).not.toBe("operating");
      }
    }
  });

  it("shows the current notice counts adding up to all resorts", () => {
    expect(currentOperationsNotice.date).toBe("2027-01-03");
    expect(currentOperationsNotice.operatingCount + currentOperationsNotice.closedCount).toBe(resorts.length);
    // 에덴밸리 12/30 개장으로 13곳 전부 운영.
    expect(currentOperationsNotice.operatingCount).toBe(13);
    expect(currentOperationsNotice.closedCount).toBe(0);
    expect(resortOperationsCheckedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(resortSlopesCheckedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("passes static data validation for operations entries", () => {
    const issues = validateStaticData().filter((issue) => issue.scope === "resort_operation" && issue.severity === "error");
    expect(issues).toEqual([]);
  });
});
