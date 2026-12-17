"use client";

import { useState } from "react";
import { FilterChip } from "@/components/ui/filter-chip";
import type { ShuttleGuideGroup } from "@/lib/guides";

export function ShuttleRouteTable({ groups, regions }: { groups: ShuttleGuideGroup[]; regions: string[] }) {
  const [region, setRegion] = useState<string | null>(null);
  const visible = groups
    .map((group) => ({ ...group, rows: region ? group.rows.filter((row) => row.regions.includes(region)) : group.rows }))
    .filter((group) => group.rows.length > 0);

  return (
    <div className="space-y-6" data-testid="shuttle-route-table">
      {regions.length > 1 ? (
        <div role="group" aria-label="지역 필터" className="flex flex-wrap gap-2">
          <FilterChip active={region === null} onClick={() => setRegion(null)}>전체</FilterChip>
          {regions.map((item) => <FilterChip key={item} active={region === item} onClick={() => setRegion(item)}>{item}</FilterChip>)}
        </div>
      ) : null}
      {visible.map((group) => (
        <section key={group.id} aria-label={`${group.operator} ${group.fare}`} className="overflow-hidden rounded-xl border bg-card">
          <div className="space-y-1 border-b p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="font-semibold">{group.operator} <span className="text-sm font-normal text-muted-foreground">{group.rows.length}개 노선</span></h2>
              <p className="text-sm font-semibold">{group.fare}</p>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">{group.season} 시즌{group.period ? ` · ${group.period}` : ""}{group.phone ? ` · 문의 ${group.phone}` : ""}</p>
          </div>
          <table className="w-full break-keep text-sm">
            <caption className="sr-only">{group.operator} 노선별 출발과 운행일</caption>
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">노선</th>
                <th scope="col" className="px-2 py-2.5 font-medium sm:px-4">출발</th>
                <th scope="col" className="px-4 py-2.5 font-medium">운행일</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {group.rows.map((row) => (
                <tr key={row.id} className="align-top">
                  <th scope="row" className="px-4 py-3 text-left font-normal">
                    <span className="font-semibold">{row.name}</span>
                    <span className="block text-xs leading-5 text-muted-foreground">{row.region}{row.isReturn ? " · 오는 편" : ""}</span>
                  </th>
                  <td className="px-2 py-3 tabular-nums sm:px-4">{row.departure ?? "-"}</td>
                  <td className="px-4 py-3">
                    {row.days ?? "운영사 확인"}
                    {row.note ? <span className="block text-xs leading-5 text-muted-foreground">{row.note}</span> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
