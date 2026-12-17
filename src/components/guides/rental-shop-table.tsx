import { ChevronDown, ExternalLink } from "lucide-react";
import { AnalyticsLink } from "@/components/analytics-link";
import { ConfidenceBadge, confidenceOrder } from "@/components/confidence-badge";
import { ListPrice } from "@/components/list-price";
import { getRentalGuideRows, lowestLiftPriceToHighlight, lowestPriceToHighlight, shopLiftSlot, shopPriceBasis, type RentalGuideRow, type ShopPriceLine, type ShopPriceLineKind } from "@/lib/guides";
import { getLiftGuideForBoard, getLiftPriceBoard, slotLabelFor } from "@/lib/lift-price-board";
import { cn, formatCurrency } from "@/lib/utils";

const shortKindLabels: Record<ShopPriceLineKind, string> = { equipment: "장비", clothing: "의류", package: "장비+의류", lift_package: "리프트 포함" };
const highlightKinds = ["equipment", "clothing"] as const;

type Lowest = Partial<Record<ShopPriceLineKind, number>>;

function PriceLine({ line, lowest, showKind = false }: { line: ShopPriceLine; lowest: Lowest; showKind?: boolean }) {
  const isLowest = lowest[line.kind] === line.price;
  return (
    <span className="block">
      {showKind ? <span className="block text-xs text-muted-foreground">{shortKindLabels[line.kind]}</span> : null}
      <span className={cn("font-semibold tabular-nums", isLowest && "text-primary")}>{formatCurrency(line.price)}~</span>
      {isLowest ? <span className="ml-1.5 text-xs font-semibold text-primary">최저</span> : null}
      <span className="block text-xs leading-5 text-muted-foreground">{shopPriceBasis(line)}</span>
      <ListPrice amount={line.listPrice} price={line.price} className="block" />
    </span>
  );
}

const liftDays = [["weekday", "주중"], ["weekend", "주말"]] as const;

type LowestLift = Record<"weekday" | "weekend", number | undefined>;

function LiftPrice({ row, lowest }: { row: RentalGuideRow; lowest: LowestLift }) {
  if (!row.lift) return <span className="text-xs leading-5 text-muted-foreground">{row.liftTickets ? "판매 · 할인가 미확인" : "-"}</span>;
  return (
    <span className="block">
      {liftDays.map(([day, label]) => {
        const range = row.lift?.[day];
        if (!range) return null;
        const isLowest = lowest[day] === range.min;
        return (
          <span key={day} className="block whitespace-nowrap">
            <span className="mr-1.5 text-xs text-muted-foreground">{label}</span>
            <span className={cn("font-semibold tabular-nums", isLowest && "text-primary")}>{formatCurrency(range.min)}{range.max > range.min ? `~${range.max.toLocaleString("ko-KR")}` : ""}</span>
            {isLowest ? <span className="ml-1.5 text-xs font-semibold text-primary">최저</span> : null}
          </span>
        );
      })}
      {row.lift.condition ? <span className="block text-xs leading-5 text-muted-foreground">{row.lift.condition}</span> : null}
    </span>
  );
}

function ShopFlags({ row, showLift }: { row: RentalGuideRow; showLift: boolean }) {
  const services = [row.pickup ? "픽업" : undefined, showLift && row.liftTickets ? "리프트권 판매" : undefined].filter(Boolean);
  return <span className="text-xs leading-5 text-muted-foreground">{services.length ? services.join(" · ") : "-"}</span>;
}

function ShopStatus({ row }: { row: RentalGuideRow }) {
  return (
    <>
      {row.confidence && row.confidence !== "confirmed" ? <ConfidenceBadge confidence={row.confidence} /> : null}
      {row.needsRecheck ? <span className="rounded-md border border-dashed px-2 py-0.5 text-xs font-medium">정보 재확인 필요</span> : null}
    </>
  );
}

function ShopLinks({ row, resortId }: { row: RentalGuideRow; resortId: string }) {
  const links = [
    { href: row.url, label: "업체 페이지", type: "guide_rental_site" },
    { href: row.mapUrl, label: "지도", type: "guide_rental_map" }
  ];
  return (
    <span className="flex flex-wrap gap-x-4">
      {links.map(({ href, label, type }) => href ? (
        <AnalyticsLink key={type} href={href} target="_blank" rel="noreferrer" eventName="external_link_click" eventData={{ type, resortId }} className="inline-flex min-h-9 items-center gap-1 whitespace-nowrap text-xs font-medium text-primary underline-offset-4 hover:underline">
          {label}<span className="sr-only"> ({row.name})</span> <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </AnalyticsLink>
      ) : null)}
    </span>
  );
}

export function RentalShopTable({ resortId }: { resortId: string }) {
  const rows = getRentalGuideRows(resortId);
  const lowest: Lowest = Object.fromEntries(highlightKinds.map((kind) => [kind, lowestPriceToHighlight(rows, kind)]));
  const hasPackage = rows.some((row) => row.prices.some((line) => line.kind === "package" || line.kind === "lift_package"));
  const hasLift = rows.some((row) => row.lift);
  const lowestLift: LowestLift = { weekday: lowestLiftPriceToHighlight(rows, "weekday"), weekend: lowestLiftPriceToHighlight(rows, "weekend") };
  const liftVaries = rows.some((row) => liftDays.some(([day]) => row.lift?.[day] && row.lift[day].min !== row.lift[day].max));
  const board = getLiftPriceBoard(resortId);
  const liftLabel = `리프트권 ${board ? slotLabelFor(getLiftGuideForBoard(resortId, board), shopLiftSlot) : "4시간권"}`;
  const listCells = board?.rows.find((row) => row.slot === shopLiftSlot)?.cells;
  const listPrices = ([["all", ""], ["weekday", "주중 "], ["weekend", "주말 "]] as const).flatMap(([day, label]) => listCells?.[day] ? [`${label}${formatCurrency(listCells[day].price)}`] : []);
  const bases = new Set(rows.flatMap((row) => row.prices.filter((line) => line.kind === "equipment").map(shopPriceBasis)));
  const confidences = confidenceOrder.filter((level) => rows.some((row) => row.confidence === level));
  const linesOf = (row: RentalGuideRow, kinds: ShopPriceLineKind[]) => row.prices.filter((line) => kinds.includes(line.kind));

  return (
    <div data-testid="rental-shop-table">
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>{rows[0]?.seasonLabel} 확정가 · 낮은 가격순</span>
        {confidences.map((level) => <ConfidenceBadge key={level} confidence={level} />)}
      </div>
      <p className="mb-3 text-sm leading-6 text-muted-foreground">{bases.size > 1 ? "샵마다 대여 시간과 요일 기준이 달라요. 가격 아래 적힌 기준을 함께 비교하세요. " : ""}26/27 가격이 아직 확인되지 않은 샵은 제외했어요.</p>
      {hasLift ? <p className="mb-3 text-sm leading-6 text-muted-foreground"><strong className="font-semibold text-foreground">{liftLabel}</strong>은 샵에서 파는 1인 할인가예요.{listPrices.length ? ` 정상가는 ${listPrices.join(" · ")}이에요.` : ""}{liftVaries ? " 이용 시기에 따라 요금이 다르면 범위로 적었어요." : ""}</p> : null}

      <div className="hidden overflow-x-auto rounded-xl border bg-card md:block">
        <table className="w-full text-sm">
          <caption className="sr-only">렌탈샵별 시작가 비교</caption>
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-medium">렌탈샵</th>
              <th scope="col" className="px-4 py-2.5 font-medium">장비</th>
              <th scope="col" className="px-4 py-2.5 font-medium">의류</th>
              {hasPackage ? <th scope="col" className="px-4 py-2.5 font-medium">패키지</th> : null}
              {hasLift ? <th scope="col" className="px-4 py-2.5 font-medium">{liftLabel}</th> : null}
              <th scope="col" className="px-4 py-2.5 font-medium">부가 서비스</th>
              <th scope="col" className="px-4 py-2.5 font-medium">링크</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => (
              <tr key={row.id} className="align-top">
                <th scope="row" className="px-4 py-3 text-left font-normal">
                  <span className="flex flex-wrap items-center gap-2"><span className="font-semibold">{row.name}</span><ShopStatus row={row} /></span>
                  {row.address ? <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{row.address}</span> : null}
                </th>
                {([["equipment"], ["clothing"], ...(hasPackage ? [["package", "lift_package"]] : [])] as ShopPriceLineKind[][]).map((kinds) => {
                  const lines = linesOf(row, kinds);
                  return (
                    <td key={kinds[0]} className="space-y-2 px-4 py-3">
                      {lines.length ? lines.map((line) => <PriceLine key={line.kind} line={line} lowest={lowest} showKind={kinds.length > 1} />) : <span className="text-muted-foreground">-</span>}
                    </td>
                  );
                })}
                {hasLift ? <td className="px-4 py-3"><LiftPrice row={row} lowest={lowestLift} /></td> : null}
                <td className="px-4 py-3"><ShopFlags row={row} showLift={!hasLift} /></td>
                <td className="px-4 py-1.5"><ShopLinks row={row} resortId={resortId} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y rounded-xl border bg-card md:hidden">
        {rows.map((row) => (
          <li key={row.id}>
            <details className="group">
              <summary className="cursor-pointer list-none px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                <span className="flex items-start justify-between gap-3">
                  <span className="flex flex-wrap items-center gap-2"><span className="font-semibold">{row.name}</span><ShopStatus row={row} /></span>
                  <ChevronDown aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </span>
                <span className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {row.prices.map((line) => <PriceLine key={line.kind} line={line} lowest={lowest} showKind />)}
                  {row.lift ? <span className="block"><span className="block text-xs text-muted-foreground">{liftLabel}</span><LiftPrice row={row} lowest={lowestLift} /></span> : null}
                </span>
              </summary>
              <div className="px-4 pb-3">
                {row.address ? <p className="text-xs leading-5 text-muted-foreground">{row.address}</p> : null}
                <ShopFlags row={row} showLift={!row.lift} />
                <ShopLinks row={row} resortId={resortId} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
