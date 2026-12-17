import { describe, expect, it } from "vitest";
import { resorts } from "@/data/resorts";
import {
  countShopsWithPriceLineKind,
  countShuttleCourses,
  getGuideParams,
  getLiftGuideRows,
  getRentalGuideRows,
  getShopPriceLines,
  getShopStartingPrice,
  getShuttleGuideGroups,
  getShuttleGuideRows,
  guideTopics,
  hasGuideContent,
  isGuideTopic,
  lowestLiftPriceToHighlight,
  lowestPriceToHighlight,
  resortHasPriceLineKind,
  seasonLabel,
  shopPriceBasis,
  shuttleCourseName,
  shuttleFareLabel
} from "@/lib/guides";
import { getGuideSummaryRows } from "@/lib/guide-summary";

describe("guides", () => {
  it("generates a page only for resort/topic pairs that have data", () => {
    const params = getGuideParams();
    expect(params.length).toBeGreaterThan(0);
    for (const { resortId, topic } of params) {
      expect(resorts.some((resort) => resort.id === resortId)).toBe(true);
      expect(hasGuideContent(resortId, topic)).toBe(true);
    }
    const all = resorts.length * guideTopics.length;
    const empty = resorts.flatMap((resort) => guideTopics.filter((topic) => !hasGuideContent(resort.id, topic)));
    expect(params.length + empty.length).toBe(all);
  });

  it("shows only confirmed 26/27 lift prices and keeps price sources", () => {
    for (const resort of resorts) {
      const rows = getLiftGuideRows(resort.id);
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        expect(row.season).toBe("2026-2027");
        expect(["confirmed", "phone_confirmed"]).toContain(row.confidence);
        expect(row.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it("lists only shops with confirmed 26/27 prices, with a per-item price breakdown", () => {
    const expectedCounts: Record<string, number> = {
      konjiam: 12, jisan: 6, vivaldi: 10, elysian: 6, phoenix: 7, yongpyong: 9,
      high1: 18, wellihilli: 5, oakvalley: 3, alpensia: 3, o2: 2, muju: 5, edenvalley: 4
    };
    let total = 0;
    for (const resort of resorts) {
      const rows = getRentalGuideRows(resort.id);
      expect(rows.length).toBe(expectedCounts[resort.id]);
      total += rows.length;
      const prices = rows.map((row) => row.fromPrice ?? Infinity);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
      for (const row of rows) {
        expect(row.fromPrice).toBeDefined();
        expect(row.prices.length).toBeGreaterThan(0);
        expect(row.season).toBe("2026-2027");
        expect(row.confidence).toBeDefined();
        for (const line of row.prices) {
          expect(line.price).toBeGreaterThan(0);
          expect(["confirmed", "phone_confirmed"]).toContain(line.confidence);
        }
      }
    }
    expect(total).toBe(90);
  });

  it("uses full-set prices for equipment starting prices, not single items", () => {
    // 용평스키존: 스키폴(단품, 5,000원)이 아니라 풀세트 일반 스키 4시간이 시작가다.
    const skiZone = getRentalGuideRows("yongpyong").find((row) => row.id === "yongpyong-ski-zone");
    const equipment = skiZone?.prices.find((line) => line.kind === "equipment");
    expect(equipment?.price).toBe(15000);
    expect(equipment?.label).toBe("일반 스키(통부츠) 4시간");
    expect(skiZone?.fromPrice).toBe(15000);
    // 시간권 구분이 없는 풀세트 요금표 샵은 그대로 둔다.
    expect(getShopStartingPrice("jisan-boss")?.price).toBe(10000);
    expect(getShopStartingPrice("muju-skilife")?.price).toBe(15000);
    expect(getShopStartingPrice("edenvalley-modooski")?.price).toBe(10000);
    expect(getShopStartingPrice("elysian-star")?.price).toBe(10000);
  });

  it("counts shops by price line kind for copy and FAQ", () => {
    expect(resortHasPriceLineKind("yongpyong", ["lift_package"])).toBe(false);
    expect(resortHasPriceLineKind("vivaldi", ["lift_package"])).toBe(true);
    expect(resortHasPriceLineKind("high1", ["lift_package"])).toBe(true);
    expect(resortHasPriceLineKind("konjiam", ["package"])).toBe(true);
    expect(resortHasPriceLineKind("konjiam", ["lift_package"])).toBe(false);
    // FAQ 의류 개수는 가격 행 기준이다: 용평 9곳, 하이원 16곳(공식 렌탈은 의류 확정가 없음).
    expect(countShopsWithPriceLineKind("yongpyong", "clothing")).toBe(9);
    expect(countShopsWithPriceLineKind("high1", "clothing")).toBe(16);
    expect(getShopPriceLines("yongpyong-ski-zone").map((line) => line.kind)).toEqual(["equipment", "clothing"]);
    // 용평 뽀드득: 발견 당시 의류 플래그가 false였지만 26/27 의류 확정가가
    // 있어 플래그를 정정했다. 플래그와 가격 행이 일치한다.
    const ppodeudeok = getRentalGuideRows("yongpyong").find((row) => row.id === "yongpyong-kk-2016256650");
    expect(ppodeudeok?.clothing).toBe(true);
    expect(ppodeudeok?.prices.some((line) => line.kind === "clothing")).toBe(true);
  });

  it("keeps a lift-package-only shop with its package line and no 25/26 fallback", () => {
    const rows = getRentalGuideRows("elysian");
    const worldski = rows.find((row) => row.id === "elysian-worldski");
    expect(worldski).toBeDefined();
    expect(worldski?.prices.map((line) => line.kind)).toEqual(["lift_package"]);
    expect(worldski?.fromPrice).toBe(47800);
    // 25/26만 있는 샵은 시작가가 없다.
    expect(getShopStartingPrice("jisan-yg-leports")).toBeUndefined();
    expect(getRentalGuideRows("jisan").some((row) => row.id === "jisan-yg-leports")).toBe(false);
  });

  it("shows the shuttle hold/no-service status as guide content without routes", () => {
    for (const resortId of ["jisan", "edenvalley", "konjiam"]) {
      expect(getShuttleGuideRows(resortId)).toHaveLength(0);
      expect(hasGuideContent(resortId, "shuttle")).toBe(true);
      expect(getGuideParams().some((param) => param.resortId === resortId && param.topic === "shuttle")).toBe(true);
    }
    for (const resort of resorts) {
      for (const row of getShuttleGuideRows(resort.id)) expect(row.season).toBe("26/27");
    }
  });

  it("flags the on-hold Konjiam Youth Ski shop for recheck", () => {
    const rows = getRentalGuideRows("konjiam");
    const youthSki = rows.find((row) => row.id === "konjiam-youthski");
    expect(youthSki?.needsRecheck).toBe(true);
    // 25/26만 있는 샵은 가이드 목록에서 아예 제외되므로, 보류 표시는
    // 확정가가 있으면서 확인 대기 중인 샵에만 붙는다.
    expect(rows.filter((row) => row.id !== "konjiam-youthski" && row.needsRecheck)).toHaveLength(0);
  });

  it("describes shuttle fares and falls back when missing", () => {
    for (const resort of resorts) for (const row of getShuttleGuideRows(resort.id)) expect(row.fare.length).toBeGreaterThan(0);
    expect(shuttleFareLabel({ fare: undefined } as never)).toBe("요금 확인 필요");
  });

  it("shows the price basis and highlights a lowest price only when it stands out", () => {
    expect(shopPriceBasis({ label: "스키 장비 렌탈 4시간 월~목" })).toBe("4시간 월~목");
    expect(shopPriceBasis({ label: "스키 장비 렌탈" })).toBe("시간 미표기");
    expect(shopPriceBasis({ label: "일반 스키(통부츠) 4시간" })).toBe("일반 스키(통부츠) 4시간");
    const shops = (...prices: number[]) => prices.map((price) => ({ prices: [{ kind: "equipment", price }] })) as never;
    expect(lowestPriceToHighlight(shops(10000, 15000, 20000), "equipment")).toBe(10000);
    expect(lowestPriceToHighlight(shops(15000, 15000, 15000, 28000), "equipment")).toBeUndefined();
    expect(lowestPriceToHighlight(shops(15000), "equipment")).toBeUndefined();
  });

  it("compares shop lift tickets on the same 4-hour ticket", () => {
    const lift = (resortId: string, name: string) => getRentalGuideRows(resortId).find((row) => row.name === name)!.lift;
    expect(lift("konjiam", "보스")).toEqual({ weekday: { min: 60000, max: 60000 }, weekend: { min: 72000, max: 72000 }, condition: undefined });
    // 기간별 요금은 범위로, 참고가(estimated)만 있는 샵은 가격 없이 둔다.
    expect(lift("yongpyong", "비버네렌탈샵")?.weekday).toEqual({ min: 44000, max: 53000 });
    expect(lift("konjiam", "V스키")).toBeUndefined();
    expect(getRentalGuideRows("muju").some((row) => row.lift?.condition === "렌탈 예약 시")).toBe(true);
    expect(lowestLiftPriceToHighlight(getRentalGuideRows("yongpyong"), "weekday")).toBeUndefined();
    expect(lowestLiftPriceToHighlight(getRentalGuideRows("konjiam"), "weekday")).toBe(60000);
  });

  it("merges time-of-day departures into one shuttle course", () => {
    expect(["오전 신촌·건대선", "신촌선 새벽차", "사당·강남선(오전)", "17시 30분 신촌행", "17:30 강남선(비수기 주말) 귀가편", "전주 오전선", "순환 2회 힐스빌리지 → 빌리지센터"].map(shuttleCourseName))
      .toEqual(["신촌·건대선", "신촌선", "사당·강남선", "신촌행", "강남선(비수기 주말) 귀가편", "전주선", "순환 힐스빌리지 → 빌리지센터"]);
    const course = getShuttleGuideGroups("vivaldi").flatMap((group) => group.courses).find((item) => item.name === "신촌·건대선")!;
    expect(course.departures.map((departure) => [departure.band, departure.time])).toEqual([["새벽", "06:10"], ["오전", "08:00"]]);
    // 왕십리역은 새벽 편만 선다.
    expect(course.stops.map((stop) => [stop.name, ...stop.times])).toEqual([
      ["신촌역", "06:10", "08:00"], ["광화문", "06:30", "08:30"], ["동대문역사문화공원역", "06:40", "08:50"], ["왕십리역", "06:50", undefined], ["건대입구역", "07:05", "09:20"]
    ]);
  });

  it("keeps every shuttle route, stop and booking link after grouping", () => {
    for (const resort of resorts) {
      const rows = getShuttleGuideRows(resort.id);
      const groups = getShuttleGuideGroups(resort.id);
      const departures = groups.flatMap((group) => group.courses.flatMap((course) => course.departures.map((departure, index) => ({ id: departure.id, group, course, index }))));
      expect(departures.map((item) => item.id).sort()).toEqual(rows.map((row) => row.id).sort());
      for (const { id, group, course, index } of departures) {
        const row = rows.find((item) => item.id === id)!;
        expect([row.operator, row.fare, row.bookingUrl, row.isReturn]).toEqual([group.operator, group.fare, group.bookingUrl, group.isReturn]);
        for (const stop of row.stops) {
          const time = course.stops.find((item) => item.name === stop.name)?.times[index];
          expect(time).toBe(row.isReturn ? "하차" : stop.time ?? "시간 미확인");
        }
      }
    }
  });

  it("does not show season change logs in shuttle notes", () => {
    for (const resort of resorts) for (const row of getShuttleGuideRows(resort.id)) expect(row.note).not.toMatch(/삭제|새로 확인|앞당|신규 노선|대체|25\/26/);
  });

  it("summarizes every resort for the guide hub", () => {
    const rows = getGuideSummaryRows();
    expect(rows).toHaveLength(resorts.length);
    const byId = Object.fromEntries(rows.map((row) => [row.resort.id, row]));
    expect(byId.konjiam.lift?.prices).toEqual([{ label: "주중", price: 81000 }, { label: "주말", price: 96000 }]);
    expect(byId.high1.lift?.prices).toEqual([{ label: undefined, price: 73000 }]);
    expect(byId.high1.rental?.shopCount).toBe(getRentalGuideRows("high1").length);
    expect(byId.vivaldi.shuttleLabel).toBe(`${countShuttleCourses("vivaldi")}개 노선`);
  });

  it("formats season labels and validates topics", () => {
    expect(seasonLabel("2026-2027")).toBe("26/27 시즌");
    expect(isGuideTopic("lift-prices")).toBe(true);
    expect(isGuideTopic("unknown")).toBe(false);
  });
});
