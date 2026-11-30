import { describe, expect, it } from "vitest";
import { groupOverlappingPins } from "@/lib/map-pins";

describe("groupOverlappingPins", () => {
  it("keeps the highest-priority pin as the leader of overlapping pins", () => {
    const groups = groupOverlappingPins([{ id: "cheapest", x: 100, y: 100 }, { id: "second", x: 130, y: 110 }, { id: "third", x: 60, y: 90 }]);
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({ leader: { id: "cheapest" }, ids: ["cheapest", "second", "third"] });
  });

  it("separates pins that do not cover each other", () => {
    const groups = groupOverlappingPins([{ id: "a", x: 0, y: 0 }, { id: "b", x: 120, y: 0 }, { id: "c", x: 0, y: 48 }]);
    expect(groups.map(group => group.ids)).toEqual([["a"], ["b"], ["c"]]);
  });

  it("returns every shop exactly once", () => {
    const pins = Array.from({ length: 11 }, (_, index) => ({ id: String(index), x: index * 20, y: 0 }));
    expect(groupOverlappingPins(pins).flatMap(group => group.ids).sort()).toEqual(pins.map(pin => pin.id).sort());
  });
});
