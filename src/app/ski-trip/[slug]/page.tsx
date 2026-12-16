import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AnalyticsLink } from "@/components/analytics-link";
import { AnalyticsTrack } from "@/components/analytics-track";
import { ResortCompareList } from "@/components/resort-compare-list";
import { TripGuideLinks } from "@/components/trip-guide-links";
import { Button } from "@/components/ui/button";
import { getResortStory } from "@/data/resort-content";
import { hasGuideContent } from "@/lib/guides";
import { operationNotice, operationStatusLabel } from "@/lib/operation-status";
import { absoluteUrl, jsonLd, ogImagePath } from "@/lib/seo";
import { getBeginnerRows, getNearSeoulRows, getTripCostRows, getTripGuideFaq, isTripGuideSlug, tripGuides, tripGuideSlugs, type TripCostRow, type TripGuideSlug } from "@/lib/trip-guides";
import { formatCurrency } from "@/lib/utils";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return tripGuideSlugs.map((slug) => ({ slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isTripGuideSlug(slug)) return { title: "스키 여행 가이드 | 설레일" };
  const { title, description, heading } = tripGuides[slug];
  const path = `/ski-trip/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "article", locale: "ko_KR", siteName: "설레일", url: path, title, description, images: [{ url: ogImagePath, width: 1200, height: 630, alt: `${heading} - 설레일` }] },
    twitter: { card: "summary_large_image", title, description, images: [ogImagePath] }
  };
}

export default async function TripGuidePage({ params }: PageProps) {
  const { slug } = await params;
  if (!isTripGuideSlug(slug)) notFound();
  const guide = tripGuides[slug];
  const faq = getTripGuideFaq(slug);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "설레일", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "스키 여행 가이드", item: absoluteUrl("/guides") },
          { "@type": "ListItem", position: 3, name: guide.label, item: absoluteUrl(`/ski-trip/${slug}`) }
        ]
      },
      { "@type": "FAQPage", mainEntity: faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) }
    ]
  };

  return (
    <main className="page-shell py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <AnalyticsTrack eventName="guide_view" eventData={{ topic: slug }} />
      <nav aria-label="경로" className="text-sm font-semibold text-muted-foreground"><Link href="/guides" className="hover:text-foreground">스키 여행 가이드</Link></nav>
      <header className="mt-4 max-w-3xl">
        <h1 className="text-balance text-3xl font-semibold sm:text-4xl">{guide.heading}</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">{guide.description}</p>
      </header>

      <div className="mt-10"><GuideBody slug={slug} /></div>

      <section className="mt-12 max-w-3xl" aria-labelledby="trip-guide-faq">
        <h2 id="trip-guide-faq" className="text-xl font-semibold">자주 묻는 질문</h2>
        <dl className="mt-4 space-y-3">
          {faq.map((item) => (
            <div key={item.question} className="rounded-2xl border bg-card p-4 sm:p-5">
              <dt className="font-semibold">{item.question}</dt>
              <dd className="mt-2 text-sm leading-6 text-muted-foreground">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12 max-w-3xl rounded-2xl border border-primary/25 bg-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">내 일정으로 스키 여행을 계획해 보세요</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">날짜와 인원을 고르면 리프트권·렌탈 예상 비용과 준비 체크리스트가 만들어져요. 로그인 없이 시작하고 동행자에게 링크로 공유할 수 있어요.</p>
        <AnalyticsLink href="/plan?ref=guide" eventName="guide_cta_click" eventData={{ topic: slug }} className="mt-4 inline-block">
          <Button className="h-12 px-5">스키 여행 계획 시작하기 <ArrowRight className="h-4 w-4" /></Button>
        </AnalyticsLink>
      </section>

      <section className="mt-12" aria-labelledby="trip-guide-more">
        <h2 id="trip-guide-more" className="mb-4 text-xl font-semibold">함께 보면 좋은 가이드</h2>
        <TripGuideLinks slugs={tripGuideSlugs.filter((item) => item !== slug)} />
      </section>
    </main>
  );
}

function GuideBody({ slug }: { slug: TripGuideSlug }) {
  if (slug === "planning") return <PlanningBody />;
  if (slug === "cost") return <CostBody />;
  if (slug === "near-seoul") return <NearSeoulBody />;
  if (slug === "beginner") return <BeginnerBody />;
  return <PackingBody />;
}

const textLink = "font-medium text-primary underline-offset-4 hover:underline";

const planningSteps = [
  { title: "날짜와 인원 정하기", body: "곤지암리조트나 비발디파크처럼 주중 리프트권이 더 저렴한 스키장이 있습니다. 처음 타는 사람이 있는지, 장비와 스키복이 있는지도 함께 확인하세요.", link: { href: "/ski-trip/cost", label: "주중·주말 비용 비교" } },
  { title: "이동 시간에 맞는 스키장 고르기", body: "당일치기라면 이동 시간이 짧은 수도권과 가까운 강원권부터, 1박 이상이면 큰 리조트까지 넓혀 비교하세요. 출발 전에는 개장 여부와 운영 슬로프를 공식 사이트에서 확인하세요.", link: { href: "/resorts", label: "국내 스키장 지도에서 비교" } },
  { title: "교통과 숙소 정하기", body: "셔틀은 노선마다 예약 마감이 다르고 성수기 숙소는 일찍 찹니다. 차로 간다면 눈길 장비와 주차, 셔틀로 간다면 탑승 장소와 돌아오는 시간을 먼저 확인하세요.", link: { href: "/guides", label: "스키장별 셔틀 노선과 요금" } },
  { title: "리프트 시간권 고르기", body: "도착 시간, 장비를 빌리는 시간, 쉬는 시간을 빼고 실제로 탈 시간을 계산하세요. 처음이라면 종일권보다 짧은 시간권이 맞을 수 있습니다.", link: { href: "/ski-trip/beginner", label: "초보자가 가기 좋은 스키장" } },
  { title: "렌탈 예약하기", body: "리조트 공식 렌탈과 주변 렌탈샵을 비교하세요. 장비와 의류 포함 범위, 픽업, 반납 시간, 사이즈 재고를 예약 전에 확인하세요.", link: { href: "/guides", label: "스키장별 렌탈샵 비교" } },
  { title: "준비물 챙기고 역할 나누기", body: "예약 담당과 비용 정산 방법을 정하고, 준비물을 하루 전까지 챙기세요. 출발 당일에는 날씨와 도로 상황을 한 번 더 확인하세요.", link: { href: "/ski-trip/packing-list", label: "스키장 준비물 체크리스트" } }
];

function PlanningBody() {
  return (
    <ol className="max-w-3xl space-y-3">
      {planningSteps.map((step, index) => (
        <li key={step.title} className="rounded-2xl border bg-card p-5">
          <h2 className="font-semibold"><span className="mr-2 tabular-nums text-primary">{index + 1}</span>{step.title}</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.body}</p>
          <Link href={step.link.href} className={`mt-2 inline-flex min-h-9 items-center text-sm ${textLink}`}>{step.link.label}</Link>
        </li>
      ))}
    </ol>
  );
}

function CostBody() {
  return (
    <>
      <section className="max-w-3xl rounded-2xl border bg-card p-5 text-sm leading-6 text-muted-foreground" aria-labelledby="cost-basis">
        <h2 id="cost-basis" className="font-semibold text-foreground">계산 기준</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>성인 1인이 이틀 동안 리프트권을 한 장씩 사고, 공식 장비·의류를 매일 빌리는 경우입니다.</li>
          <li>26/27 시즌 1월 중순의 확정 정상가 기준이며, 할인과 성수기 요금은 반영하지 않았습니다.</li>
          <li>숙박비, 교통비, 식비, 강습비는 들어 있지 않습니다. </li>
          <li>&ldquo;의류 별도&rdquo;는 공식 의류 요금이 확인되지 않아 리프트권과 장비만 더한 금액, &ldquo;렌탈 별도&rdquo;는 리프트권만 더한 금액입니다.</li>
        </ul>
      </section>
      <h2 className="mt-10 text-xl font-semibold">스키장별 1박 2일 1인 비용</h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border bg-card" tabIndex={0} role="region" aria-label="스키장별 1박 2일 비용 표">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b text-left text-xs text-muted-foreground">
            <tr><th scope="col" className="px-4 py-3 font-medium">스키장</th><th scope="col" className="px-4 py-3 font-medium">주말 합계</th><th scope="col" className="px-4 py-3 font-medium">주중 합계</th><th scope="col" className="px-4 py-3 font-medium">리프트권 2회 (주말)</th><th scope="col" className="px-4 py-3 font-medium">공식 렌탈 2일 (주말)</th></tr>
          </thead>
          <tbody className="divide-y tabular-nums">
            {getTripCostRows().map(({ resort, slotLabel, weekday, weekend }) => (
              <tr key={resort.id}>
                <th scope="row" className="px-4 py-3 text-left font-semibold">
                  <Link href={`/resorts/${resort.id}`} className="hover:text-primary">{resort.name}</Link>
                  {resort.operationStatus !== "operating" ? <span className="mt-1 block text-xs font-normal text-muted-foreground">{operationStatusLabel(resort.operationStatus)}</span> : null}
                </th>
                <td className="px-4 py-3 font-semibold"><StayTotal cost={weekend} /></td>
                <td className="px-4 py-3"><StayTotal cost={weekday} /></td>
                <td className="px-4 py-3">{formatCurrency(weekend.lift)}<span className="block text-xs text-muted-foreground">{slotLabel} 기준</span></td>
                <td className="px-4 py-3">{weekend.rental !== undefined ? formatCurrency(weekend.rental) : <RentalFallback resortId={resort.id} equipment={weekend.equipment} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold">여기에 더할 비용</h2>
        <dl className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
          <div><dt className="font-semibold text-foreground">교통비</dt><dd>셔틀은 노선별 요금을, 자차는 기름값·통행료·주차비를 인원수로 나눠 더하세요. <Link href="/guides" className={textLink}>스키장별 셔틀 요금 보기</Link></dd></div>
          <div><dt className="font-semibold text-foreground">숙박비</dt><dd>리조트 안 숙소와 주변 숙소의 차이가 큽니다. 주말과 성수기 요금을 따로 확인하고 인원수로 나누세요.</dd></div>
          <div><dt className="font-semibold text-foreground">식비와 강습비</dt><dd>스키장 안에서 먹을 끼니 수를 먼저 세고, 처음 타는 사람이 있다면 강습비도 예산에 넣으세요.</dd></div>
        </dl>
      </section>
    </>
  );
}

function StayTotal({ cost }: { cost: TripCostRow["weekend"] }) {
  if (cost.total !== undefined) return <>{formatCurrency(cost.total)}</>;
  return <>{formatCurrency(cost.lift + (cost.equipment ?? 0))}<span className="block text-xs font-normal text-muted-foreground">{cost.equipment !== undefined ? "의류 별도" : "렌탈 별도"}</span></>;
}

function RentalFallback({ resortId, equipment }: { resortId: string; equipment?: number }) {
  const topic = (["rental-prices", "rental-shops"] as const).find((item) => hasGuideContent(resortId, item));
  return <>{equipment !== undefined ? <>{formatCurrency(equipment)}<span className="block text-xs text-muted-foreground">장비만 · 의류 미확인</span></> : "26/27 공식 요금 미확인"}{topic ? <Link href={`/guides/${resortId}/${topic}`} className={`block text-xs ${textLink}`}>렌탈 가격 보기</Link> : null}</>;
}

const compareNote = "이동 시간은 실시간 교통을 반영하지 않은 자차 추정치이고, 리프트권은 26/27 시즌 1월 중순 확정 정상가입니다.";

function NearSeoulBody() {
  const rows = getNearSeoulRows();
  const closed = rows.filter((row) => row.resort.operationStatus !== "operating");
  return (
    <>
      {closed.length ? (
        <section className="max-w-3xl rounded-2xl border border-amber-500/40 bg-amber-500/[0.07] p-5" aria-labelledby="near-seoul-status">
          <h2 id="near-seoul-status" className="font-semibold">가기 전에 개장 상태부터 확인하세요</h2>
          <ul className="mt-2 space-y-2 text-sm leading-6">
            {closed.map(({ resort }) => <li key={resort.id}><strong className="font-semibold">{resort.name}</strong>: {operationNotice(resort.operationStatus, resort.id)}</li>)}
          </ul>
        </section>
      ) : null}
      <h2 className="mt-10 text-xl font-semibold">서울 강남에서 가까운 순서</h2>
      <p className="mb-4 mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{compareNote}</p>
      <ResortCompareList rows={rows} />
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold">당일치기 일정 짜는 법</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>왕복 이동 시간과 장비를 빌리고 반납하는 시간을 먼저 빼고 시간권을 고르세요.</li>
          <li>주말 오전 도로가 걱정되면 오후나 야간 시간권을 파는지 확인하세요.</li>
          <li>돌아오는 길에 운전할 사람의 체력을 남겨 두고, 피곤하면 셔틀 노선을 비교하세요.</li>
        </ul>
      </section>
    </>
  );
}

function BeginnerBody() {
  const rows = getBeginnerRows();
  return (
    <>
      <p className="mb-4 max-w-3xl text-sm leading-6 text-muted-foreground">초보 코스와 준비 동선을 기준으로 설레일이 매긴 내부 평가 순서이며 공식 순위는 아닙니다. {compareNote}</p>
      <ResortCompareList rows={rows} />
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold">스키장별로 이런 점을 보세요</h2>
        <dl className="mt-4 space-y-3">
          {rows.map(({ resort }) => {
            const story = getResortStory(resort);
            return <div key={resort.id} className="rounded-2xl border bg-card p-4 sm:p-5"><dt className="font-semibold">{resort.name}</dt><dd className="mt-2 text-sm leading-6 text-muted-foreground">{story.summary} {story.courseNote}</dd></div>;
          })}
        </dl>
      </section>
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold">첫날은 이렇게 준비하세요</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>강습을 받을지 먼저 정하고, 강습 시간에 맞춰 리프트 시간권을 고르세요.</li>
          <li>부츠 착용과 장비 대여에 시간이 걸리니 강습보다 여유 있게 도착하세요.</li>
          <li>넘어지고 멈추는 법을 완만한 초급 코스에서 익힌 뒤 리프트를 타세요.</li>
          <li>헬멧을 쓰고, 피곤하면 무리해서 마지막까지 타지 마세요.</li>
        </ol>
      </section>
    </>
  );
}

const packingGroups = [
  { title: "빌릴 수 있는 것", items: ["스키 또는 보드, 부츠, 폴", "스키복 상의와 하의", "헬멧과 보호대 (대여 여부 확인)"] },
  { title: "직접 챙길 옷", items: ["땀이 잘 마르는 얇은 내의", "플리스나 얇은 패딩 같은 중간 옷", "발목 위로 올라오는 긴 양말과 여벌 양말", "방수 장갑, 넥워머, 비니", "갈아입을 옷과 편한 신발"] },
  { title: "소지품", items: ["고글", "선크림과 립밤", "핫팩과 간단한 간식", "휴대폰 방수팩과 보조 배터리", "신분증, 예약 내역, 할인받을 카드"] },
  { title: "1박 2일이면 추가", items: ["이틀째 입을 내의와 양말", "젖은 옷을 담을 비닐봉투", "세면도구와 상비약", "근육통에 쓸 파스"] },
  { title: "차로 간다면", items: ["스노체인이나 겨울용 타이어", "성에 제거기와 워셔액", "주차장 위치와 우회 경로"] },
  { title: "출발 전날 확인", items: ["스키장 개장 여부와 운영 슬로프", "날씨와 도로 상황", "렌탈샵 영업시간, 픽업, 사이즈", "셔틀 탑승 장소와 시간"] }
];

function PackingBody() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {packingGroups.map((group) => (
        <section key={group.title} className="rounded-2xl border bg-card p-5">
          <h2 className="font-semibold">{group.title}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ))}
    </div>
  );
}
