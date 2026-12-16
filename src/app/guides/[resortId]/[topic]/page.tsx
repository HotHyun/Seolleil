import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { AnalyticsLink } from "@/components/analytics-link";
import { AnalyticsTrack } from "@/components/analytics-track";
import { AffiliateNotice } from "@/components/affiliate-notice";
import { LiftPriceBoard } from "@/components/lift-price-board";
import { RentalPriceBoard } from "@/components/rental-price-board";
import { ConfidenceBadge } from "@/components/confidence-badge";
import { ListPrice } from "@/components/list-price";
import { NoAffiliateShuttleNotice } from "@/components/shuttle-coverage";
import { StatusBadge } from "@/components/status-badge";
import { TripGuideLinks } from "@/components/trip-guide-links";
import { Button } from "@/components/ui/button";
import { getResort } from "@/data/resorts";
import {
  countShopsWithPriceLineKind,
  getGuideParams,
  dayTypeLabels,
  getGuideTopicNote,
  getLiftGuideRows,
  getRentalGuideRows,
  getShuttleGuideCoverage,
  getShuttleGuideRows,
  guideTopicLabels,
  guideTopicsForResort,
  hasGuideContent,
  isGuideTopic,
  resortHasPriceLineKind,
  type GuideTopic
} from "@/lib/guides";
import { instrumentalParticle, topicParticle } from "@/lib/korean-particles";
import { absoluteUrl, jsonLd, ogImagePath } from "@/lib/seo";
import { getResortLiftGuide } from "@/data/lift-discounts";
import { getLiftGuideForBoard, getLiftPriceBoard } from "@/lib/lift-price-board";
import { timeSlotLabels } from "@/lib/constants";
import type { DayType, TimeSlot } from "@/lib/types";
import { getDriveTimes, tripGuideSlugsForResort } from "@/lib/trip-guides";
import { formatCurrency, formatMinutes } from "@/lib/utils";

type PageProps = { params: Promise<{ resortId: string; topic: string }> };

// 데이터가 있는 조합만 만든다. 내용이 빈 페이지는 색인 품질을 떨어뜨리므로 404로 둔다.
export function generateStaticParams() {
  return getGuideParams();
}
export const dynamicParams = false;

function guideCopy(resortName: string, topic: GuideTopic, count: number, resortId: string) {
  if (topic === "lift-prices") {
    return {
      title: `${resortName} 리프트권 가격 정리 - 시간권·요일별 비교 | 설레일`,
      description: `${resortName} 리프트권 시간권별 정상가와 할인·우대 안내를 가격 출처와 함께 한눈에 확인하세요.`,
      heading: `${resortName} 리프트권 가격`
    };
  }
  if (topic === "rental-prices") {
    const rentalLabel = getResortLiftGuide(resortId)?.rental?.label ?? "장비 렌탈";
    return {
      title: `${resortName} ${rentalLabel} 가격과 할인 정리 | 설레일`,
      description: `${resortName} 스키·보드 ${rentalLabel} 요금과 우대 할인가, 리프트권까지 합친 1인 비용을 한눈에 확인하세요.`,
      heading: `${resortName} ${rentalLabel} 가격`
    };
  }
  if (topic === "rental-shops") {
    // 리프트 포함 패키지 가격 행이 있는 리조트에만 패키지 비교를 약속한다.
    // 없는 리조트(용평 등)는 장비·의류 시작가 비교로만 적는다.
    const hasLiftPackage = resortHasPriceLineKind(resortId, ["lift_package"]);
    return {
      title: `${resortName} 주변 렌탈샵 ${count}곳 비교 - 장비·의류${hasLiftPackage ? "·패키지" : ""} 26/27 확정가 | 설레일`,
      description: `${resortName} 주변 스키·보드 렌탈샵 ${count}곳의 26/27 시즌 확정 가격을 장비·의류${hasLiftPackage ? "·리프트 포함 패키지" : ""} 시작가로 비교하세요.`,
      heading: `${resortName} 주변 렌탈샵 비교`
    };
  }
  if (count === 0) {
    return {
      title: `${resortName} 스키버스·셔틀 운행 현황 | 설레일`,
      description: `${resortName} 26/27 시즌 스키버스·셔틀 운행 현황을 확인하세요. 확정된 노선이 있으면 요금과 함께 안내합니다.`,
      heading: `${resortName} 스키버스·셔틀`
    };
  }
  return {
    title: `${resortName} 스키버스·셔틀 노선과 요금 | 설레일`,
    description: `${resortName}${instrumentalParticle(resortName)} 가는 스키버스·셔틀 ${count}개 노선의 운영사, 요금, 운행 조건을 한눈에 확인하세요.`,
    heading: `${resortName} 스키버스·셔틀`
  };
}

function topicCount(resortId: string, topic: GuideTopic) {
  if (topic === "lift-prices") return getLiftGuideRows(resortId).length;
  if (topic === "rental-prices") return 1;
  if (topic === "rental-shops") return getRentalGuideRows(resortId).length;
  return getShuttleGuideRows(resortId).length;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { resortId, topic } = await params;
  const resort = getResort(resortId);
  if (!resort || !isGuideTopic(topic) || !hasGuideContent(resortId, topic)) return { title: "가이드 | 설레일" };
  const copy = guideCopy(resort.name, topic, topicCount(resortId, topic), resortId);
  const path = `/guides/${resortId}/${topic}`;
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: path },
    openGraph: { type: "article", locale: "ko_KR", siteName: "설레일", url: path, title: copy.title, description: copy.description, images: [{ url: ogImagePath, width: 1200, height: 630, alt: `${copy.heading} - 설레일` }] },
    twitter: { card: "summary_large_image", title: copy.title, description: copy.description, images: [ogImagePath] }
  };
}

type Faq = { question: string; answer: string };

function buildFaq(resortId: string, resortName: string, topic: GuideTopic): Faq[] {
  if (topic === "lift-prices") {
    const board = getLiftPriceBoard(resortId);
    const guide = board ? getLiftGuideForBoard(resortId, board) : undefined;
    const faq: Faq[] = [];
    const cheapest = board?.rows
      .flatMap((row) => Object.entries(row.cells).map(([dayType, cell]) => ({ slot: row.slot, dayType: dayType as DayType, price: cell.price })))
      .reduce<{ slot: TimeSlot; dayType: DayType; price: number } | undefined>((min, item) => (!min || item.price < min.price ? item : min), undefined);
    if (board && cheapest) faq.push({ question: `${resortName}에서 가장 저렴한 리프트 시간권은 얼마인가요?`, answer: `${board.seasonLabel} 기준 ${timeSlotLabels[cheapest.slot]}(${dayTypeLabels[cheapest.dayType]})이 ${formatCurrency(cheapest.price)}으로 가장 낮게 등록되어 있습니다. 가격은 판매처 사정에 따라 바뀔 수 있어 예약 전 공식 판매처에서 다시 확인하세요.` });
    if (board && board.columns.length > 1) faq.push({ question: `${resortName} 리프트권 가격은 요일마다 다른가요?`, answer: `등록된 가격은 ${board.columns.map((column) => dayTypeLabels[column]).join(", ")} 구분으로 나뉩니다. 방문 날짜에 맞는 구분의 가격을 확인하세요.` });
    if (guide) {
      const cards = guide.discounts.filter((discount) => discount.highlight && discount.rates.lift);
      if (cards.length) faq.push({ question: `${resortName} 리프트권 할인은 어떤 게 있나요?`, answer: `${cards.map((discount) => `${discount.title} ${discount.rates.lift}%`).join(", ")} 할인이 공식 요금 안내에 있습니다. 대상과 적용 조건은 페이지의 할인 안내를 확인하세요.` });
    }
    faq.push({ question: "표시된 가격은 확정 가격인가요?", answer: "이 페이지의 가격은 26/27 시즌 공식 판매처에서 확인한 확정 가격만 보여줍니다. 전화로 확인한 가격도 함께 표시합니다. 26/27 시즌에 확인되지 않은 가격은 표시하지 않습니다. 할인가는 공식 할인율로 계산한 값이며, 예약 전 공식 판매처에서 다시 확인하세요." });
    return faq;
  }
  if (topic === "rental-prices") {
    const guide = getResortLiftGuide(resortId);
    const rental = guide?.rental;
    const full = rental?.equipment.find((item) => item.discountable);
    const clothing = rental?.clothing[0];
    const faq: Faq[] = [];
    if (rental && full) faq.push({ question: `${resortName} 스키·보드 장비 렌탈은 얼마인가요?`, answer: `${full.label} 기준 ${full.prices.map((entry) => `${entry.label} ${formatCurrency(entry.price)}`).join(", ")}입니다(${rental.equipmentBasis}). 시간과 연령 구분별 요금은 페이지의 렌탈 요금표를 확인하세요.` });
    if (clothing) faq.push({ question: `${resortName} 의류 렌탈 요금과 예약 방법은요?`, answer: `${clothing.label} ${clothing.prices.map((entry) => `${entry.label} ${formatCurrency(entry.price)}`).join(", ")}입니다.${rental?.notices.some((notice) => notice.includes("현장 접수")) ? " 의류 렌탈은 현장 접수만 가능합니다." : ""}` });
    const rates = guide?.discounts.filter((discount) => discount.group === "anyone" && discount.rates.rental) ?? [];
    if (rates.length) faq.push({ question: "렌탈 할인은 어떻게 받나요?", answer: `${rates.map((discount) => `${discount.title} ${discount.rates.rental}%`).join(", ")} 등 대상별 우대율이 있습니다. ${rental?.discountNote ?? ""} 할인가는 공식 할인율로 계산한 참고값입니다.`.replace(/\s+/g, " ") });
    return faq;
  }
  if (topic === "rental-shops") {
    const rows = getRentalGuideRows(resortId);
    // 의류 개수는 "의류 가능" 플래그가 아니라 확정 의류 가격 행이 있는 샵 수다.
    // 플래그와 가격 행이 어긋나는 샵이 있다(용평 뽀드득은 플래그가 false인데
    // 의류 확정가가 있고, 하이원 공식 렌탈은 플래그가 true인데 의류 확정가가 없다).
    const clothing = countShopsWithPriceLineKind(resortId, "clothing");
    const equipmentLines = rows.flatMap((row) => row.prices.filter((line) => line.kind === "equipment").map((line) => ({ shop: row.name, ...line })));
    const cheapestEquipment = equipmentLines.reduce<typeof equipmentLines[number] | undefined>((min, line) => (!min || line.price < min.price ? line : min), undefined);
    const hasLiftPackage = resortHasPriceLineKind(resortId, ["lift_package"]);
    const faq: Faq[] = [{ question: `${resortName} 주변에 렌탈샵은 몇 곳인가요?`, answer: `설레일에 등록된 렌탈샵 중 26/27 시즌 확정 가격이 확인된 곳은 ${rows.length}곳입니다. 각 샵의 장비·의류${hasLiftPackage ? "·리프트 포함 패키지" : ""} 시작가를 표로 비교할 수 있어요.` }];
    if (cheapestEquipment) faq.push({ question: `${resortName} 장비 렌탈 시작 가격은 얼마인가요?`, answer: `장비 렌탈 시작가는 ${cheapestEquipment.shop}의 ${cheapestEquipment.label} ${formatCurrency(cheapestEquipment.price)}부터입니다. 시즌과 요일에 따라 달라질 수 있습니다.` });
    faq.push({ question: "의류 렌탈도 가능한가요?", answer: `의류 렌탈이 가능한 곳은 ${clothing}곳으로 표시되어 있습니다. 각 업체의 재고와 사이즈는 예약 전에 확인하세요.` });
    faq.push({ question: "목록에 없는 렌탈샵이 있나요?", answer: "26/27 시즌 가격이 아직 확인되지 않은 곳은 목록에서 제외했어요. 확인되는 대로 추가할게요." });
    return faq;
  }
  const rows = getShuttleGuideRows(resortId);
  if (!rows.length) {
    const coverage = getShuttleGuideCoverage(resortId);
    return [
      { question: `${resortName}${instrumentalParticle(resortName)} 가는 스키버스는 운행하나요?`, answer: coverage?.status === "on_hold" ? `${resortName}${topicParticle(resortName)} 26/27 시즌 스키버스 운행 시간표와 요금이 아직 확인되지 않았어요. 지난 시즌에는 제휴 셔틀이 있었지만, 이번 시즌 공지가 나오면 반영할게요.` : `${resortName}${topicParticle(resortName)} 26/27 시즌에 확인된 제휴 스키버스·셔틀이 없어요. 시외·고속버스 등 다른 교통편을 확인해 주세요.` },
      { question: "셔틀 요금과 운행 시간은 어디서 확인하나요?", answer: "확정된 노선이 있으면 요금을 노선별로 표시하고 있어요. 운행 일정과 예약 마감은 운영사에 따라 바뀌므로 예약 전 운영사 안내에서 확인하세요." }
    ];
  }
  return [
    { question: `${resortName}${instrumentalParticle(resortName)} 가는 스키버스는 몇 개 노선인가요?`, answer: `설레일에는 26/27 시즌 확정 노선 ${rows.length}개가 등록되어 있습니다. 운영사와 지역에 따라 탑승 장소와 운행 조건이 다릅니다.` },
    { question: "셔틀 요금과 운행 시간은 어디서 확인하나요?", answer: "요금은 노선별로 표시하고 있으며, 운행 일정과 예약 마감은 운영사에 따라 바뀌므로 예약 전 운영사 안내에서 확인하세요." }
  ];
}

export default async function GuidePage({ params }: PageProps) {
  const { resortId, topic } = await params;
  const resort = getResort(resortId);
  if (!resort || !isGuideTopic(topic) || !hasGuideContent(resortId, topic)) notFound();

  const count = topicCount(resortId, topic);
  const copy = guideCopy(resort.name, topic, count, resortId);
  const faq = buildFaq(resortId, resort.name, topic);
  const topicNote = getGuideTopicNote(resortId, topic);
  const otherTopics = guideTopicsForResort(resort).filter((item) => item !== topic);
  const path = `/guides/${resortId}/${topic}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "설레일", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "스키장 가이드", item: absoluteUrl("/guides") },
          { "@type": "ListItem", position: 3, name: resort.name, item: absoluteUrl(`/resorts/${resortId}`) },
          { "@type": "ListItem", position: 4, name: guideTopicLabels[topic], item: absoluteUrl(path) }
        ]
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } }))
      }
    ]
  };

  return (
    <main className="page-shell py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <AnalyticsTrack eventName="guide_view" eventData={{ resortId, topic }} />
      <nav aria-label="경로" className="text-sm font-semibold text-muted-foreground">
        <Link href="/guides" className="hover:text-foreground">스키장 가이드</Link> / <Link href={`/resorts/${resortId}`} className="hover:text-foreground">{resort.name}</Link>
      </nav>
      <header className="mt-4 max-w-3xl">
        <div className="flex flex-wrap gap-2">
          <StatusBadge tone={resort.operationStatus === "operating" ? "good" : "warn"}>{resort.operationStatus === "operating" ? "운영" : "운영 여부 확인 필요"}</StatusBadge>
          <StatusBadge>{resort.region}</StatusBadge>
        </div>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{copy.heading}</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">{copy.description}</p>
      </header>

      <div className="mt-6 max-w-3xl space-y-4">
        {topicNote ? <p className="rounded-2xl border border-amber-500/40 bg-amber-500/[0.07] p-4 text-sm leading-6 text-amber-900 dark:text-amber-100" data-testid="guide-topic-note">{topicNote}</p> : null}
        {topic === "rental-shops" ? <p className="rounded-2xl border bg-card p-4 text-sm leading-6 text-muted-foreground">아래 가격은 26/27 시즌에 확인된 확정 가격만 보여줘요. 26/27 가격이 아직 확인되지 않은 샵은 목록에서 제외했어요.</p> : null}
        <AffiliateNotice />
      </div>

      <section className="mt-8 max-w-4xl" aria-label={guideTopicLabels[topic]}>
        {topic === "lift-prices" ? <LiftPriceBoard resortId={resortId} /> : null}
        {topic === "rental-prices" ? <RentalPriceBoard resortId={resortId} /> : null}
        {topic === "rental-shops" ? <RentalList resortId={resortId} /> : null}
        {topic === "shuttle" ? <ShuttleSection resortId={resortId} /> : null}
      </section>

      <section className="mt-12 max-w-3xl" aria-labelledby="guide-faq-title">
        <h2 id="guide-faq-title" className="text-xl font-semibold">자주 묻는 질문</h2>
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
        <h2 className="text-lg font-semibold">{resort.name} 스키 여행을 계획해 볼까요?</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">날짜와 인원만 정하면 리프트권·렌탈·교통 예상 비용과 준비 체크리스트를 한 번에 만들 수 있어요. 로그인은 필요 없습니다.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <AnalyticsLink href={`/plan?resortId=${resortId}&ref=guide`} eventName="guide_cta_click" eventData={{ resortId, topic }}>
            <Button className="h-12 px-5">{resort.name}{instrumentalParticle(resort.name)} 스키 여행 계획하기 <ArrowRight className="h-4 w-4" /></Button>
          </AnalyticsLink>
          <Link href={`/resorts/${resortId}`}><Button variant="secondary" className="h-12 px-5">스키장 상세 보기</Button></Link>
        </div>
        {otherTopics.length ? (
          <p className="mt-5 text-sm font-semibold text-muted-foreground">
            함께 보면 좋아요: {otherTopics.map((item, index) => (
              <span key={item}>{index ? " · " : ""}<Link href={`/guides/${resortId}/${item}`} className="text-primary underline-offset-4 hover:underline">{guideTopicLabels[item]}</Link></span>
            ))}
          </p>
        ) : null}
      </section>

      <section className="mt-12" aria-labelledby="guide-trip-guides">
        <h2 id="guide-trip-guides" className="mb-4 text-xl font-semibold">스키 여행 준비 가이드</h2>
        <TripGuideLinks slugs={tripGuideSlugsForResort(resortId)} />
      </section>
    </main>
  );
}

function ExternalLinkText({ href, label, resortId, type }: { href: string; label: string; resortId: string; type: string }) {
  return (
    <AnalyticsLink href={href} target="_blank" rel="noreferrer" eventName="external_link_click" eventData={{ type, resortId }} className="inline-flex min-h-9 items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline">
      {label} <ExternalLink className="h-4 w-4" aria-hidden="true" />
    </AnalyticsLink>
  );
}

function RentalList({ resortId }: { resortId: string }) {
  const rows = getRentalGuideRows(resortId);
  return (
    <ul className="grid gap-3">
      {rows.map((row) => (
        <li key={row.id} className="rounded-xl border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-semibold">{row.name}</h2>
              {row.address ? <p className="mt-1 text-xs text-muted-foreground">{row.address}</p> : null}
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
              {row.confidence ? <ConfidenceBadge confidence={row.confidence} /> : null}
              {row.seasonLabel ? <span className="text-xs text-muted-foreground">{row.seasonLabel} 기준</span> : null}
            </div>
          </div>
          <dl className="mt-3 divide-y rounded-lg border bg-muted/30">
            {row.prices.map((line) => (
              <div key={line.kind} className="flex items-baseline justify-between gap-3 px-3 py-2">
                <dt className="min-w-0 text-sm"><span className="font-semibold">{line.kindLabel}</span> <span className="text-xs text-muted-foreground">{line.label}</span></dt>
                <dd className="shrink-0 text-right text-sm"><span className="font-semibold tabular-nums">{formatCurrency(line.price)}~</span> <ListPrice amount={line.listPrice} price={line.price} className="block text-xs" /></dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">
            {row.pickup ? <span className="rounded-md bg-muted px-2 py-1">픽업</span> : null}
            {row.liftTickets ? <span className="rounded-md bg-muted px-2 py-1">리프트권 판매</span> : null}
            {row.needsRecheck ? <span className="rounded-md border border-dashed px-2 py-1">정보 재확인 필요</span> : null}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4">
            {row.url ? <ExternalLinkText href={row.url} label="업체 페이지" resortId={resortId} type="guide_rental_site" /> : null}
            {row.mapUrl ? <ExternalLinkText href={row.mapUrl} label="지도" resortId={resortId} type="guide_rental_map" /> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function ShuttleSection({ resortId }: { resortId: string }) {
  const rows = getShuttleGuideRows(resortId);
  if (!rows.length) {
    const coverage = getShuttleGuideCoverage(resortId);
    return (
      <>
        {coverage ? <NoAffiliateShuttleNotice coverage={coverage} /> : null}
        <ShuttleAlternatives resortId={resortId} />
      </>
    );
  }
  return <ShuttleList resortId={resortId} />;
}

function ShuttleAlternatives({ resortId }: { resortId: string }) {
  const driveTimes = getDriveTimes(resortId);
  return (
    <section className="mt-8" aria-labelledby="shuttle-alternatives">
      <h2 id="shuttle-alternatives" className="text-xl font-semibold">셔틀 대신 가는 방법</h2>
      {resortId === "konjiam" ? <p className="mt-3 text-sm leading-6 text-muted-foreground">대중교통으로 간다면 경강선 곤지암역까지 전철로 이동한 뒤 택시나 버스로 갈아타세요. 장비를 들고 돌아오는 막차 시간을 먼저 확인하세요.</p> : null}
      <h3 className="mt-4 font-semibold">자차 이동 시간</h3>
      <dl className="mt-2 divide-y rounded-xl border bg-card px-4 text-sm">
        {driveTimes.map((item) => <div key={item.id} className="flex items-baseline justify-between gap-3 py-3"><dt>{item.label}에서</dt><dd className="font-medium tabular-nums">약 {formatMinutes(item.minutes)} ({item.km}km)</dd></div>)}
      </dl>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">실시간 교통을 반영하지 않은 추정치예요. 출발 전 지도 앱에서 다시 확인하세요.</p>
    </section>
  );
}

function ShuttleList({ resortId }: { resortId: string }) {
  const rows = getShuttleGuideRows(resortId);
  return (
    <ul className="grid gap-3">
      {rows.map((row) => (
        <li key={row.id} className="rounded-xl border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-semibold">{row.name}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{row.operator} · {row.region} · {row.season} 시즌</p>
            </div>
            <span className="shrink-0 text-right text-sm font-semibold">{row.fare}</span>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{row.note}</p>
          {row.phone ? <p className="mt-1 text-xs text-muted-foreground">문의 {row.phone}</p> : null}
        </li>
      ))}
    </ul>
  );
}
