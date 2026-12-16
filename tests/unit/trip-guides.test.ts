import { describe, expect, it } from "vitest";
import { resorts } from "@/data/resorts";
import { getBeginnerRows, getDriveTimes, getNearSeoulRows, getResortCompareRows, getTripCostRows, getTripGuideFaq, tripGuides, tripGuideSlugs, tripGuideSlugsForResort } from "@/lib/trip-guides";

describe("trip guides", () => {
  it("adds two lift days and two official rental days, and leaves the total out when rental is unconfirmed", () => {
    const rows = getTripCostRows();
    const konjiam = rows.find((row) => row.resort.id === "konjiam")!;
    expect(konjiam.weekend).toEqual({ lift: 192000, rental: 134000, total: 326000 });
    expect(konjiam.weekday).toEqual({ lift: 162000, rental: 128000, total: 290000 });
    const vivaldi = rows.find((row) => row.resort.id === "vivaldi")!;
    expect(vivaldi.weekend).toEqual({ lift: 182000, rental: undefined, total: undefined });
  });

  it("sorts confirmed totals first, cheapest first", () => {
    const totals = getTripCostRows().map((row) => row.weekend.total ?? Infinity);
    expect(totals).toEqual([...totals].sort((a, b) => a - b));
  });

  it("compares every resort and keeps near-Seoul rows within 110 minutes", () => {
    expect(getResortCompareRows()).toHaveLength(resorts.length);
    expect(getNearSeoulRows().map((row) => row.resort.id)).toEqual(expect.arrayContaining(["konjiam", "jisan", "vivaldi", "elysian"]));
    expect(getNearSeoulRows().every((row) => row.minutes! <= 110)).toBe(true);
    expect(getBeginnerRows()).toHaveLength(6);
    expect(getDriveTimes("konjiam").length).toBeGreaterThan(0);
  });

  it("links a resort only to the guides that list it", () => {
    expect(tripGuideSlugsForResort("konjiam")).toEqual(["cost", "near-seoul", "beginner", "packing-list"]);
    expect(tripGuideSlugsForResort("muju")).toEqual(["cost", "packing-list"]);
  });

  it("has unique metadata and FAQ text without missing values", () => {
    expect(new Set(tripGuideSlugs.map((slug) => tripGuides[slug].title)).size).toBe(tripGuideSlugs.length);
    for (const slug of tripGuideSlugs) {
      const faq = getTripGuideFaq(slug);
      expect(faq.length).toBeGreaterThan(0);
      expect(JSON.stringify(faq)).not.toContain("에덴밸리");
      expect(JSON.stringify(faq)).not.toMatch(/undefined|NaN/);
    }
  });
});
