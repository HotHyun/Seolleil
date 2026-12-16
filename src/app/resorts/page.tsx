import type { Metadata } from "next";
import { AnalyticsTrack } from "@/components/analytics-track";
import { ResortCompareList } from "@/components/resort-compare-list";
import { ResortMapExplorer } from "@/components/resort-map-explorer";
import { rentalShops, resorts } from "@/data/resorts";
import { getResortCompareRows } from "@/lib/trip-guides";
import Link from "next/link";

const title = "국내 스키장 추천·비교 - 지도와 목록 | 설레일";
const description = "수도권·강원·남부권 국내 스키장을 지도에서 비교하고, 스키장별 리프트권·렌탈 가격, 주변 렌탈샵과 숙박 후보를 확인해 스키 여행을 계획하세요.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/resorts" },
  openGraph: { type: "website", locale: "ko_KR", siteName: "설레일", url: "/resorts", title, description, images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "설레일 국내 스키장 지도" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] }
};

export default function ResortsPage() {
  const sorted = [...resorts].sort((a, b) => {
    if (a.operationStatus === b.operationStatus) return a.name.localeCompare(b.name, "ko");
    if (a.operationStatus === "operating") return -1;
    return 1;
  });

  return (
    <main>
      <AnalyticsTrack eventName="resort_detail_view" eventData={{ page: "directory" }} />
      <ResortMapExplorer resorts={sorted} rentalShops={rentalShops} />
      <section className="page-shell border-t py-12" aria-labelledby="resort-compare">
        <h2 id="resort-compare" className="text-2xl font-semibold">국내 스키장 {resorts.length}곳 한눈에 비교</h2>
        <p className="mb-6 mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">서울에서의 이동 시간, 리프트권 가격, 야간 스키, 셔틀을 비교하세요. 이동 시간은 실시간 교통을 반영하지 않은 자차 추정치이고, 리프트권은 26/27 시즌 1월 중순 확정 정상가입니다. 조건이 정해졌다면 <Link href="/ski-trip/near-seoul" className="font-medium text-primary underline-offset-4 hover:underline">서울 근교 당일치기 스키장</Link>이나 <Link href="/ski-trip/beginner" className="font-medium text-primary underline-offset-4 hover:underline">초보 스키장 추천</Link>도 확인해 보세요.</p>
        <ResortCompareList rows={getResortCompareRows().sort((a, b) => sorted.indexOf(a.resort) - sorted.indexOf(b.resort))} />
      </section>
    </main>
  );
}
