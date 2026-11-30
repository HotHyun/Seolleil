import { ExternalLink } from "lucide-react";
import { AnalyticsLink } from "@/components/analytics-link";
import { Card } from "@/components/ui/card";
import { getResort } from "@/data/resorts";
import { toDateOnly } from "@/lib/trip-ski-plan";
import { getTripCountdown } from "@/lib/trip-workspace";

type Props = {
  resortId: string;
  resortName: string;
  startDate: Date;
  endDate: Date;
  peopleCount: number;
  badges: React.ReactNode;
  title: React.ReactNode;
  actions?: React.ReactNode;
  companions?: React.ReactNode;
};

const dayFormatter = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", weekday: "short", timeZone: "UTC" });

export function TripSummaryHeader({ resortId, resortName, startDate, endDate, peopleCount, badges, title, actions, companions }: Props) {
  const resort = getResort(resortId);
  const start = toDateOnly(startDate);
  const end = toDateOnly(endDate);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
  const nights = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000);
  const links = [
    { type: "official", label: "공식 사이트", href: resort?.officialUrl },
    { type: "slope_status", label: "운영현황 확인", href: resort?.slopeStatusUrl }
  ];

  return (
    <Card data-testid="trip-summary-header">
      <div className="p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">{badges}</div>
          {actions ? <div className="flex flex-wrap justify-end gap-2">{actions}</div> : null}
        </div>
        <div className="mt-3 min-w-0">{title}</div>
        <p className="mt-1 text-sm text-muted-foreground">{resortName}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t px-4 py-4 sm:px-6">
        <p className="text-3xl font-semibold tabular-nums text-primary sm:text-4xl">{getTripCountdown(start, end, today)}</p>
        <div className="min-w-0">
          <p className="break-keep text-base font-semibold tabular-nums">
            {dayFormatter.format(startDate)}{nights > 0 ? ` ~ ${dayFormatter.format(endDate)}` : ""}
          </p>
          <p className="text-sm text-muted-foreground">{nights > 0 ? `${nights}박 ${nights + 1}일` : "당일치기"}, {peopleCount}명</p>
        </div>
        <div className="flex flex-wrap gap-x-4 sm:ml-auto">
          {links.map(link => link.href ? (
            <AnalyticsLink
              key={link.type}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              eventName="external_link_click"
              eventData={{ type: link.type, resortId }}
              className="inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {link.label} <ExternalLink aria-hidden="true" className="h-4 w-4" />
            </AnalyticsLink>
          ) : null)}
        </div>
      </div>
      {companions}
    </Card>
  );
}
