import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { christmasOperationsNotice, resortOperationsCheckedAt, resortSlopesCheckedAt } from "@/data/resort-operations";
import { operationStatusLabel, operationStatusTone } from "@/lib/operation-status";
import { getOperationsRows, nightOperationLabel } from "@/lib/resort-operations";
import { absoluteUrl, jsonLd, ogImagePath } from "@/lib/seo";

const title = "스키장 운영 현황표 - 13곳 개장·슬로프·야간 운영 | 설레일";
const description = "국내 스키장 13곳의 운영 상태, 오픈 슬로프 수, 야간 운영 여부를 한 표로 확인하세요. 마지막 확인 날짜 기준이며, 출발 전 각 리조트 공식 운영 현황에서 당일 운영 여부를 확인해 주세요.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/guides/operations" },
  openGraph: { type: "website", locale: "ko_KR", siteName: "설레일", url: "/guides/operations", title, description, images: [{ url: ogImagePath, width: 1200, height: 630, alt: "설레일 스키장 운영 현황표" }] },
  twitter: { card: "summary_large_image", title, description, images: [ogImagePath] }
};

function nightTone(status: string): "good" | "warn" | "neutral" {
  if (status === "operating") return "good";
  if (status === "pending") return "warn";
  return "neutral";
}

export default function OperationsPage() {
  const rows = getOperationsRows();
  const operatingCount = rows.filter((row) => row.resort.operationStatus === "operating").length;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "설레일", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "스키 여행 가이드", item: absoluteUrl("/guides") },
      { "@type": "ListItem", position: 3, name: "스키장 운영 현황표", item: absoluteUrl("/guides/operations") }
    ]
  };
  return (
    <main className="page-shell py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-primary"><Link href="/guides" className="hover:underline">스키 여행 가이드</Link></p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-5xl">스키장 운영 현황표</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">{description}</p>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          현재 {operatingCount}곳 운영 중 · {rows.length - operatingCount}곳 미운영.
          운영·야간 상태 마지막 확인 {resortOperationsCheckedAt} · 오픈 슬로프 수 마지막 확인 {resortSlopesCheckedAt}.
          이 표는 실시간 크롤링이 아니라 설레일이 확인한 날짜 기준이며, 데이터가 갱신되면 표도 함께 갱신됩니다.
        </p>
      </header>

      <section className="mt-8 max-w-3xl rounded-2xl border bg-card p-5" aria-labelledby="christmas-operations">
        <h2 id="christmas-operations" className="text-lg font-semibold">{christmasOperationsNotice.dateLabel} 운영 안내</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {christmasOperationsNotice.operatingCount}곳 운영 · {christmasOperationsNotice.closedCount}곳 미운영 ({christmasOperationsNotice.checkedAt} 확인 기준)
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6">
          {christmasOperationsNotice.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="operations-table">
        <h2 id="operations-table" className="sr-only">13곳 운영 현황</h2>
        <p className="mb-2 text-xs text-muted-foreground sm:hidden">표를 옆으로 밀면 야간 운영과 공식 현황을 볼 수 있어요.</p>
        <div role="region" aria-labelledby="operations-table" tabIndex={0} className="overflow-x-auto rounded-2xl border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <table className="w-full min-w-[640px] border-separate border-spacing-0 break-keep text-sm">
            <thead>
              <tr className="bg-muted text-left [&>th]:border-b">
                <th scope="col" className="sticky left-0 z-10 border-r bg-muted px-4 py-3 font-semibold sm:border-r-0">스키장</th>
                <th scope="col" className="px-4 py-3 font-semibold">운영 상태</th>
                <th scope="col" className="px-4 py-3 font-semibold">오픈 슬로프</th>
                <th scope="col" className="px-4 py-3 font-semibold">야간 운영</th>
                <th scope="col" className="px-4 py-3 font-semibold">공식 현황</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ resort, operation }) => (
                <tr key={resort.id} className="[&:not(:last-child)>*]:border-b">
                  <th scope="row" className="sticky left-0 z-10 w-32 border-r bg-background px-4 py-3 text-left font-normal sm:w-auto sm:border-r-0">
                    <Link href={`/resorts/${resort.id}`} className="font-semibold hover:text-primary hover:underline">{resort.name}</Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">{resort.region}</p>
                  </th>
                  <td className="px-4 py-3">
                    <StatusBadge tone={operationStatusTone(resort.operationStatus)}>{operationStatusLabel(resort.operationStatus)}</StatusBadge>
                    {operation.note ? <p className="mt-1 text-xs leading-5 text-muted-foreground">{operation.note}</p> : null}
                  </td>
                  <td className="px-4 py-3">
                    {operation.openSlopes === null ? (
                      <span className="text-muted-foreground">확인 중</span>
                    ) : (
                      <span className="font-medium tabular-nums">{operation.openSlopes}면</span>
                    )}
                    {operation.openSlopesNote ? <p className="mt-0.5 text-xs text-muted-foreground">{operation.openSlopesNote}</p> : null}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge tone={nightTone(operation.nightStatus)}>{nightOperationLabel(operation.nightStatus)}</StatusBadge>
                    {operation.nightHours ? <p className="mt-1 text-xs tabular-nums">{operation.nightHours}</p> : null}
                    {operation.nightNote ? <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{operation.nightNote}</p> : null}
                  </td>
                  <td className="px-4 py-3">
                    <a href={resort.slopeStatusUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                      공식 현황 <ExternalLink aria-hidden="true" className="h-3 w-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">
          야간 운영은 “당일 야간 운영 여부” 기준입니다. 야간 스키 시설이 있어도 당일 야간을 운영하지 않는 곳은 “주간만”으로 표시합니다.
          날씨·제설에 따라 당일 운영이 바뀔 수 있으니, 출발 전 각 리조트 공식 운영 현황에서 다시 확인해 주세요.
        </p>
      </section>
    </main>
  );
}
