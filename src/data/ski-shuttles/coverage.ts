import type { SkiShuttleRoute } from "@/lib/types";
import type { SkiResort } from "@/lib/types";
import { CURRENT_SHUTTLE_SEASON } from "@/lib/constants";
import { isConfirmedShuttleRoute, routeSupportsShuttleDirection } from "./catalog";

export type ShuttleCoverageStatus = "confirmed_schedule" | "needs_recheck" | "no_affiliate_service" | "on_hold";

export type SkiShuttleCoverage = {
  resortId: string;
  season: string;
  status: ShuttleCoverageStatus;
  confirmedRouteCount: number;
  recheckRouteCount: number;
  // 현재 시즌 노선 전체(가는 편 + 귀가편). confirmedRouteCount와
  // recheckRouteCount는 가는 편만 세므로, 배지 숫자가 전체 노선 수와
  // 다르게 보일 수 있다. 전체 수는 안내 문구에서 구분해 보여준다.
  totalRouteCount: number;
  officialTransportUrl?: string;
  lastCheckedAt: string;
};

const noAffiliateServiceLastCheckedAt = new Map([["konjiam", "2026-12-18"]]);

// 26/27 routes not yet confirmed: the resort ran an affiliate shuttle in
// 25/26, so 0 current-season routes is a hold — never a confirmed schedule.
// Checked 2026-12-15: Jisan's booking page was unreachable with no 26/27
// notice; Eden Valley's official timetable was empty with no opening date.
const onHoldLastCheckedAt = new Map([["jisan", "2026-12-18"], ["edenvalley", "2026-12-18"]]);

export function getSkiShuttleCoverage(resort: Pick<SkiResort, "id" | "shuttleUrl" | "lastCheckedAt">, routes: SkiShuttleRoute[]): SkiShuttleCoverage {
  const currentRoutes = routes.filter(route => route.season === CURRENT_SHUTTLE_SEASON);
  const outboundRoutes = currentRoutes.filter(route => routeSupportsShuttleDirection(route, "outbound"));
  const confirmedRouteCount = outboundRoutes.filter(isConfirmedShuttleRoute).length;
  const recheckRouteCount = outboundRoutes.length - confirmedRouteCount;
  const status = noAffiliateServiceLastCheckedAt.has(resort.id) ? "no_affiliate_service" : outboundRoutes.length === 0 ? "on_hold" : recheckRouteCount > 0 ? "needs_recheck" : "confirmed_schedule";
  return { resortId: resort.id, season: CURRENT_SHUTTLE_SEASON, status, confirmedRouteCount, recheckRouteCount, totalRouteCount: currentRoutes.length, officialTransportUrl: resort.shuttleUrl, lastCheckedAt: outboundRoutes[0]?.lastCheckedAt ?? onHoldLastCheckedAt.get(resort.id) ?? noAffiliateServiceLastCheckedAt.get(resort.id) ?? resort.lastCheckedAt };
}
