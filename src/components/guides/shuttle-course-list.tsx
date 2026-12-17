"use client";

import { useState } from "react";
import { ChevronDown, ExternalLink, Search } from "lucide-react";
import { AnalyticsLink } from "@/components/analytics-link";
import { FilterChip } from "@/components/ui/filter-chip";
import type { ShuttleCourse, ShuttleGuideGroup } from "@/lib/guides";

function BookingLink({ group, resortId }: { group: ShuttleGuideGroup; resortId: string }) {
  return (
    <AnalyticsLink href={group.bookingUrl} target="_blank" rel="noreferrer" eventName="external_link_click" eventData={{ type: "guide_shuttle_booking", resortId }} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
      {group.onlineBooking ? "예약하러 가기" : "운행 안내 보기"}<span className="sr-only"> ({group.operator})</span> <ExternalLink className="h-4 w-4" aria-hidden="true" />
    </AnalyticsLink>
  );
}

function CourseItem({ course, query, booking }: { course: ShuttleCourse; query: string; booking: React.ReactNode }) {
  // 검색한 정류장이 있으면 그 정류장의 탑승 시간을 요약에 보여 준다.
  const matched = query ? course.stops.find((stop) => stop.name.includes(query)) : undefined;
  const boarding = matched ?? course.stops[0];
  // 귀가편은 하차 시각이 없어, 모든 편이 같은 곳에 서면 표가 "하차"만 반복한다.
  const showTable = !course.isReturn || course.stops.some((stop) => stop.times.includes(undefined));
  return (
    <li>
      <details className="group">
        <summary className="cursor-pointer list-none px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span className="flex items-start justify-between gap-3">
            <span className="font-semibold">{course.name} <span className="text-xs font-normal text-muted-foreground">{course.region}</span></span>
            <ChevronDown aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
          </span>
          <span className="mt-0.5 block text-sm leading-6 text-muted-foreground">{course.stops.map((stop) => stop.name).join(" → ")}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-medium">{course.isReturn ? "리조트 출발" : boarding?.name}</span>
            {course.departures.map((departure, index) => {
              const time = course.isReturn ? departure.time : boarding?.times[index];
              return time ? <span key={departure.id} className="rounded-md bg-primary/10 px-2 py-1 font-semibold tabular-nums text-primary">{course.isReturn ? time : `${departure.band} ${time}`}</span> : null;
            })}
          </span>
        </summary>
        <div className="space-y-3 px-4 pb-4">
          {showTable ? <div className="overflow-x-auto rounded-lg border">
            <table className="w-full break-keep text-sm">
              <caption className="sr-only">{course.name} {course.isReturn ? "하차 정류장" : "정류장별 탑승 시간"}</caption>
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-2 text-left font-medium">{course.isReturn ? "하차 정류장" : "탑승 정류장"}</th>
                  {course.departures.map((departure) => <th key={departure.id} scope="col" className="whitespace-nowrap px-3 py-2 text-right font-medium">{course.isReturn ? `${departure.time ?? "시간 미확인"} 출발` : departure.band}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y">
                {course.stops.map((stop) => (
                  <tr key={stop.name} className={stop === matched ? "bg-primary/5" : undefined}>
                    <th scope="row" className="px-3 py-2 text-left font-medium">{stop.name}</th>
                    {course.departures.map((departure, index) => <td key={departure.id} className="px-3 py-2 text-right font-semibold tabular-nums">{stop.times[index] ?? <span className="font-normal text-muted-foreground">-</span>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div> : null}
          <dl className="space-y-1.5 text-sm leading-6">
            {course.departures.map((departure) => (
              <div key={departure.id} className="flex gap-3">
                <dt className="w-12 shrink-0 font-semibold tabular-nums">{course.isReturn ? departure.time ?? "-" : departure.band}</dt>
                <dd>{departure.days ?? "운행 요일은 운영사에 확인하세요"}{departure.note ? <span className="block text-xs leading-5 text-muted-foreground">{departure.note}</span> : null}</dd>
              </div>
            ))}
          </dl>
          {course.returnInfo ? <p className="text-xs leading-5 text-muted-foreground"><strong className="font-semibold text-foreground">{course.isReturn ? "타는 곳" : "오는 편"}</strong> {course.returnInfo}</p> : null}
          {booking}
        </div>
      </details>
    </li>
  );
}

export function ShuttleCourseList({ groups, resortId }: { groups: ShuttleGuideGroup[]; resortId: string }) {
  const [isReturn, setIsReturn] = useState(false);
  const [region, setRegion] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const query = input.trim();

  const hasReturn = groups.some((group) => group.isReturn);
  const inDirection = groups.filter((group) => group.isReturn === isReturn);
  const regions = [...new Set(inDirection.flatMap((group) => group.courses.flatMap((course) => course.region.split("·"))))];
  const visible = inDirection
    .map((group) => ({ ...group, courses: group.courses.filter((course) => (!region || course.region.split("·").includes(region)) && (!query || course.name.includes(query) || course.stops.some((stop) => stop.name.includes(query)))) }))
    .filter((group) => group.courses.length > 0);

  return (
    <div className="space-y-5" data-testid="shuttle-course-list">
      <div className="space-y-3">
        {hasReturn ? (
          <div role="group" aria-label="방향" className="flex gap-2">
            <FilterChip active={!isReturn} onClick={() => { setIsReturn(false); setRegion(null); }}>스키장 가는 편</FilterChip>
            <FilterChip active={isReturn} onClick={() => { setIsReturn(true); setRegion(null); }}>돌아오는 편</FilterChip>
          </div>
        ) : null}
        <label className="relative block max-w-md">
          <span className="sr-only">정류장 또는 노선 검색</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input type="search" value={input} onChange={(event) => setInput(event.target.value)} placeholder={isReturn ? "어디서 내리세요? 예: 잠실" : "어디서 타세요? 예: 사당, 신촌"} className="h-12 w-full rounded-xl border bg-card pl-10 pr-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm" />
        </label>
        {regions.length > 1 ? (
          <div role="group" aria-label="지역 필터" className="flex flex-wrap gap-2">
            <FilterChip active={region === null} onClick={() => setRegion(null)}>전체</FilterChip>
            {regions.map((item) => <FilterChip key={item} active={region === item} onClick={() => setRegion(item)}>{item}</FilterChip>)}
          </div>
        ) : null}
        <p className="text-sm text-muted-foreground">노선을 누르면 정류장별 시간과 운행일을 볼 수 있어요.</p>
      </div>
      {visible.map((group) => (
        <section key={group.id} aria-label={`${group.operator} ${group.fare}`} className="overflow-hidden rounded-xl border bg-card">
          <div className="space-y-3 border-b p-4 sm:flex sm:items-start sm:justify-between sm:gap-6 sm:space-y-0">
            <div className="min-w-0">
              <h2 className="font-semibold">{group.operator} <span className="text-sm font-normal text-muted-foreground">{group.courses.length}개 노선</span></h2>
              <p className="mt-0.5 text-sm font-semibold">{group.fare}</p>
              {group.bookingRequirement ? <p className="mt-1 text-sm leading-6">{group.bookingRequirement}</p> : null}
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{group.season} 시즌{group.period ? ` · ${group.period}` : ""}{group.phone ? ` · 문의 ${group.phone}` : ""}</p>
            </div>
            <div className="shrink-0"><BookingLink group={group} resortId={resortId} /></div>
          </div>
          <ul className="divide-y">{group.courses.map((course) => <CourseItem key={course.id} course={course} query={query} booking={<BookingLink group={group} resortId={resortId} />} />)}</ul>
        </section>
      ))}
      {visible.length === 0 ? <p className="rounded-xl border border-dashed p-5 text-center text-sm leading-6 text-muted-foreground">찾는 정류장이 등록된 노선에 없어요. 가까운 역 이름으로 다시 검색해 보세요.</p> : null}
    </div>
  );
}
