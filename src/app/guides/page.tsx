import type { Metadata } from "next";
import Link from "next/link";
import { TripGuideLinks } from "@/components/trip-guide-links";
import { resorts } from "@/data/resorts";
import { guideTopicLabels, guideTopicsForResort } from "@/lib/guides";
import { jsonLd, absoluteUrl, ogImagePath } from "@/lib/seo";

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
  const items = resorts
    .map((resort) => ({ resort, topics: guideTopicsForResort(resort) }))
    .filter((item) => item.topics.length > 0);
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
        <p className="mt-4 text-base leading-7 text-muted-foreground">{description} 시즌 가격은 정적 참고 데이터이며 예약 전 공식 판매처에서 확인하세요.</p>
      </header>
      <section className="mt-10" aria-labelledby="trip-guides">
        <h2 id="trip-guides" className="mb-4 text-xl font-semibold">스키 여행 계획 세우기</h2>
        <TripGuideLinks />
      </section>
      <section className="mt-10" aria-labelledby="operations-table">
        <h2 id="operations-table" className="mb-4 text-xl font-semibold">스키장 운영 현황표</h2>
        <div className="max-w-3xl rounded-2xl border bg-card p-5">
          <p className="text-sm leading-6 text-muted-foreground">13곳의 운영 상태, 오픈 슬로프 수, 야간 운영 여부를 한 표로 확인하세요. 마지막 확인 날짜 기준이며, 출발 전 각 리조트 공식 운영 현황에서 당일 운영 여부를 확인해 주세요.</p>
          <p className="mt-3"><Link href="/guides/operations" className="font-medium text-primary underline-offset-4 hover:underline">운영 현황표 보기 →</Link></p>
        </div>
      </section>
      <h2 className="mt-12 text-xl font-semibold">스키장별 가격과 교통</h2>
      <dl className="mt-4 grid max-w-4xl gap-4 text-sm leading-6 text-muted-foreground sm:grid-cols-3">
        <div><dt className="font-semibold text-foreground">리프트권</dt><dd>시간권과 요일별 정상가, 공식 할인을 비교합니다.</dd></div>
        <div><dt className="font-semibold text-foreground">렌탈</dt><dd>공식 렌탈 요금과 주변 렌탈샵의 장비·의류 시작가를 비교합니다.</dd></div>
        <div><dt className="font-semibold text-foreground">스키버스·셔틀</dt><dd>노선과 요금을 확인하고, 셔틀이 없으면 다른 이동 방법을 봅니다.</dd></div>
      </dl>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {items.map(({ resort, topics }) => (
          <li key={resort.id} className="rounded-2xl border bg-card p-5">
            <h3 className="font-semibold"><Link href={`/resorts/${resort.id}`} className="hover:text-primary">{resort.name}</Link></h3>
            <p className="mt-1 text-xs text-muted-foreground">{resort.region}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {topics.map((topic) => (
                <Link key={topic} href={`/guides/${resort.id}/${topic}`} className="inline-flex min-h-9 items-center rounded-lg border px-3 text-sm font-medium transition-colors hover:bg-muted">{guideTopicLabels[topic]}</Link>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
