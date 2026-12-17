import { resorts } from "@/data/resorts";
import { dayTypeLabels, getRentalGuideRows, getShuttleGuideCoverage, getShuttleGuideRows, guideTopicsForResort, type GuideTopic } from "@/lib/guides";
import { getLiftGuideForBoard, getLiftPriceBoard, slotLabelFor } from "@/lib/lift-price-board";
import type { SkiResort } from "@/lib/types";

export type GuideSummaryRow = {
  resort: SkiResort;
  topics: GuideTopic[];
  lift?: { slotLabel: string; prices: { label?: string; price: number }[] };
  rental?: { shopCount: number; equipmentFrom?: number };
  shuttleLabel: string;
};

/** 가이드 허브 비교표. 리프트권은 4시간권, 없으면 가장 짧은 시간권을 쓴다. */
export function getGuideSummaryRows(): GuideSummaryRow[] {
  return resorts.map((resort) => {
    const board = getLiftPriceBoard(resort.id);
    const liftRow = board?.rows.find((row) => row.slot === "4h") ?? board?.rows[0];
    const shops = getRentalGuideRows(resort.id);
    const equipment = shops.flatMap((row) => row.prices.filter((line) => line.kind === "equipment").map((line) => line.price));
    const routeCount = getShuttleGuideRows(resort.id).length;
    return {
      resort,
      topics: guideTopicsForResort(resort),
      lift: board && liftRow ? {
        slotLabel: slotLabelFor(getLiftGuideForBoard(resort.id, board), liftRow.slot),
        prices: board.columns.flatMap((column) => {
          const cell = liftRow.cells[column];
          return cell ? [{ label: column === "all" ? undefined : column === "weekday" ? "주중" : dayTypeLabels[column], price: cell.price }] : [];
        })
      } : undefined,
      rental: shops.length ? { shopCount: shops.length, equipmentFrom: equipment.length ? Math.min(...equipment) : undefined } : undefined,
      shuttleLabel: routeCount ? `${routeCount}개 노선` : getShuttleGuideCoverage(resort.id)?.status === "on_hold" ? "미확인" : "없음"
    };
  }).filter((row) => row.topics.length > 0);
}
