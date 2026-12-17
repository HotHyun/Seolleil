import { nightOperationLabels, resortOperations, type NightOperationStatus, type ResortOperation } from "@/data/resort-operations";
import { resorts } from "@/data/resorts";
import type { SkiResort } from "@/lib/types";

export type OperationsRow = {
  resort: SkiResort;
  operation: ResortOperation;
};

/** 운영표 행: resorts.ts의 운영 상태와 resort-operations.ts의 슬로프·야간 정보를 합친다. */
export function getOperationsRows(): OperationsRow[] {
  const byId = new Map(resortOperations.map((operation) => [operation.resortId, operation]));
  return resorts
    .map((resort) => ({ resort, operation: byId.get(resort.id) }))
    .filter((row): row is OperationsRow => row.operation !== undefined)
    .sort((a, b) => {
      if (a.resort.operationStatus === b.resort.operationStatus) return a.resort.name.localeCompare(b.resort.name, "ko");
      if (a.resort.operationStatus === "operating") return -1;
      if (b.resort.operationStatus === "operating") return 1;
      return 0;
    });
}

export function nightOperationLabel(status: NightOperationStatus): string {
  return nightOperationLabels[status];
}
