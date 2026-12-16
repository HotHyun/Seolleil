import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResortShuttleCoverage } from "@/components/shuttle-coverage";
import { getResort } from "@/data/resorts";
import { getSkiShuttleCoverage, getSkiShuttleRoutes } from "@/data/ski-shuttles";

function render(resortId: string) {
  const resort = getResort(resortId)!;
  const routes = getSkiShuttleRoutes(resortId);
  return renderToStaticMarkup(createElement(ResortShuttleCoverage, { resortName: resort.name, routes, coverage: getSkiShuttleCoverage(resort, routes) }));
}

describe("shuttle coverage card", () => {
  it("labels the confirmed badge as going-trip routes and explains the return routes", () => {
    const html = render("alpensia");
    expect(html).toContain("가는 편 확정 시간표 21개 노선");
    expect(html).toContain("아래는 26/27 확정 시간표예요. 가는 편 21개 노선을 보여줘요. 귀가편 노선 12개는 트립 만들기의 교통 단계에서 고를 수 있어요.");
    expect(html).not.toContain("공지하면 반영합니다");
    expect(html).not.toContain("참고가로 합산됩니다");
  });

  it("shows the on-hold state for resorts without 26/27 routes", () => {
    const html = render("jisan");
    expect(html).toContain("26/27 운행 확인 중");
    expect(html).not.toContain("확정 시간표");
  });
});
