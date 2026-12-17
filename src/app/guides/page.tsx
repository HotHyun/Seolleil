import type { Metadata } from "next";
import Link from "next/link";
import { GuideTableTip } from "@/components/guides/guide-table-tip";
import { StatusBadge } from "@/components/status-badge";
import { TripGuideLinks } from "@/components/trip-guide-links";
import { getGuideSummaryRows } from "@/lib/guide-summary";
import { operationStatusLabel, operationStatusTone } from "@/lib/operation-status";
import { jsonLd, absoluteUrl, ogImagePath } from "@/lib/seo";
import { formatCurrency } from "@/lib/utils";

const title = "스키 여행 가이드 - 계획·비용·스키장 가격 비교 | 설레일";
const description = "스키 여행 계획과 1박 2일 비용, 초보 스키장 추천부터 국내 스키장별 리프트권 가격, 렌탈샵 비교, 스키버스·셔틀 요금까지 한곳에 정리했습니다.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/guides" },
  openGraph: { type: "website", locale: "ko_KR", siteName: "설레일", url: "/guides", title, description, images: [{ url: ogImagePath, width: 1200, height: 630, alt: "설레일 스키장 가이드" }] },
  twitter: { card: "summary_large_image", title, description, images: [ogImagePath] }
};

export default function GuidesPage() {
  const rows = getGuideSummaryRows();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "설레일", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "스키 여행 가이드", item: absoluteUrl("/guides") }
    ]
  };
  return (
    <main className="page-shell py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <header className="max-w-3xl">
        <h1 className="mt-3 text-3xl font-semibold sm:text-5xl">스키 여행 가이드</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">스키장별 리프트권, 렌탈, 셔틀을 한 표로 비교하고 자세한 가이드로 이동하세요. 가격은 26/27 시즌 참고 데이터이며 예약 전 공식 판매처에서 확인하세요.</p>
      </header>
      <section className="mt-8" aria-labelledby="resort-compare">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="resort-compare" className="text-xl font-semibold">스키장별 가격과 교통</h2>
          <Link href="/guides/operations" className="inline-flex min-h-9 items-center text-sm font-medium text-primary underline-offset-4 hover:underline">운영·슬로프·야간 현황표 보기 →</Link>
        </div>
        <div id="guide-summary" className="overflow-x-auto rounded-xl border bg-card" data-testid="guide-summary-table">
          <table className="w-full break-keep text-sm">
            <caption className="sr-only">스키장별 리프트권 정상가, 렌탈샵 장비 시작가, 셔틀 노선 비교</caption>
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2.5 font-medium sm:px-4">스키장</th>
                <th scope="col" className="px-1.5 py-2.5 font-medium sm:px-4">리프트권 정상가</th>
                <th scope="col" className="px-1.5 py-2.5 font-medium sm:px-4">장비 렌탈</th>
                <th scope="col" className="px-3 py-2.5 font-medium sm:px-4">셔틀</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map(({ resort, topics, lift, rental, shuttleLabel }) => (
                <tr key={resort.id} className="align-top">
                  <th scope="row" className="px-3 py-3 text-left font-normal sm:px-4">
                    <Link href={`/resorts/${resort.id}`} className="font-semibold underline decoration-primary/40 underline-offset-4 hover:text-primary hover:decoration-primary">{resort.name}</Link>
                    <span className="mb-1.5 block text-xs leading-5 text-muted-foreground">{resort.region}</span>
                    <StatusBadge tone={operationStatusTone(resort.operationStatus)}>{operationStatusLabel(resort.operationStatus)}</StatusBadge>
                  </th>
                  <td className="px-1.5 py-3 sm:px-4">
                    {lift ? (
                      <Link href={`/guides/${resort.id}/lift-prices`} className="group block">
                        <span className="sr-only">{resort.name} 리프트권 가격: </span>
                        <span className="block text-xs leading-5 text-muted-foreground">{lift.slotLabel}</span>
                        {lift.prices.map((item) => (
                          <span key={item.label ?? "all"} className="block whitespace-nowrap tabular-nums">{item.label ? <span className="mr-1 text-xs text-muted-foreground">{item.label}</span> : null}<span className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 group-hover:decoration-primary">{formatCurrency(item.price)}</span></span>
                        ))}
                      </Link>
                    ) : <span className="text-muted-foreground">-</span>}
                  </td>
                  <td className="px-1.5 py-3 sm:px-4">
                    {rental ? (
                      <Link href={`/guides/${resort.id}/rental-shops`} className="group block">
                        <span className="block text-xs leading-5 text-muted-foreground"><span className="sr-only">{resort.name} </span>렌탈샵 {rental.shopCount}곳</span>
                        <span className="whitespace-nowrap font-semibold tabular-nums text-primary underline decoration-primary/40 underline-offset-4 group-hover:decoration-primary">{rental.equipmentFrom !== undefined ? `${formatCurrency(rental.equipmentFrom)}~` : "패키지만"}</span>
                      </Link>
                    ) : null}
                    {topics.includes("rental-prices") ? <Link href={`/guides/${resort.id}/rental-prices`} className="inline-flex min-h-9 items-center text-xs font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"><span className="sr-only">{resort.name} </span>공식 요금</Link> : null}
                  </td>
                  <td className="px-3 py-3 sm:px-4">
                    <Link href={`/guides/${resort.id}/shuttle`} className="font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"><span className="sr-only">{resort.name} 스키버스·셔틀: </span>{shuttleLabel}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">리프트권은 대인 4시간권 기준이며, 4시간권이 없는 곳은 가장 짧은 시간권이에요. 렌탈은 렌탈샵 장비 시작가로, 대여 시간과 요일 기준은 샵마다 달라요. 셔틀은 스키장으로 가는 제휴 노선 수예요.</p>
      </section>
      <section className="mt-12" aria-labelledby="trip-guides">
        <h2 id="trip-guides" className="mb-4 text-xl font-semibold">스키 여행 계획 세우기</h2>
        <TripGuideLinks />
      </section>
      <GuideTableTip tableId="guide-summary" />
    </main>
  );
}
