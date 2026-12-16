import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { operationStatusLabel } from "@/lib/operation-status";
import type { ResortCompareRow } from "@/lib/trip-guides";
import { formatCurrency, formatMinutes } from "@/lib/utils";

/** 스키장별 이동 시간·리프트권·편의 비교 목록. /resorts와 여행 계획 가이드가 함께 쓴다. */
export function ResortCompareList({ rows }: { rows: ResortCompareRow[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map(({ resort, minutes, km, slotLabel, weekdayLift, weekendLift, shuttleRoutes }) => (
        <li key={resort.id} className="rounded-xl border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-semibold"><Link href={`/resorts/${resort.id}`} className="underline-offset-4 hover:text-primary hover:underline">{resort.name}</Link></h3>
              <p className="mt-1 text-xs text-muted-foreground">{resort.region} · {resort.tags.join(", ")}</p>
            </div>
            <StatusBadge tone={resort.operationStatus === "operating" ? "good" : "warn"}>{operationStatusLabel(resort.operationStatus)}</StatusBadge>
          </div>
          <dl className="mt-3 grid gap-2 text-sm">
            {minutes !== undefined ? <Row label="서울 강남에서">약 {formatMinutes(minutes)} ({km}km)</Row> : null}
            <Row label={slotLabel ? `리프트 ${slotLabel}` : "리프트권"}>{weekdayLift !== undefined && weekendLift !== undefined ? (weekdayLift === weekendLift ? formatCurrency(weekendLift) : `주중 ${formatCurrency(weekdayLift)} · 주말 ${formatCurrency(weekendLift)}`) : "가격 확인 필요"}</Row>
            <Row label="야간 스키">{resort.nightSkiAvailable ? "운영" : "미운영"}</Row>
            <Row label="셔틀">{shuttleRoutes ? `확정 노선 ${shuttleRoutes}개` : "확정 노선 없음"}</Row>
          </dl>
        </li>
      ))}
    </ul>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-baseline justify-between gap-3"><dt className="shrink-0 text-xs text-muted-foreground">{label}</dt><dd className="text-right font-medium tabular-nums">{children}</dd></div>;
}
