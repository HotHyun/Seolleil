import { describe, expect, it } from "vitest";
import { resorts } from "@/data/resorts";
import { buildDiscountCards, buildRentalDiscountCards, buildTripExamples, discountedPrice, getLiftGuideForBoard, getLiftPriceBoard } from "@/lib/lift-price-board";

describe("lift price board", () => {
  it("shows only the 26/27 official table for Konjiam, without 25/26 prices mixed in", () => {
    const board = getLiftPriceBoard("konjiam")!;
    expect(board.isReference).toBe(false);
    expect(board.columns).toEqual(["weekday", "weekend"]);
    expect(board.rows.map((row) => [row.slot, row.cells.weekday?.price, row.cells.weekend?.price])).toEqual([
      ["2h", 69_000, 83_000],
      ["4h", 81_000, 96_000],
      ["6h", 87_000, 105_000]
    ]);
  });

  it("derives card, guest and night prices from the official rates", () => {
    const board = getLiftPriceBoard("konjiam")!;
    const cards = buildDiscountCards(board, getLiftGuideForBoard("konjiam", board)!);
    const byId = Object.fromEntries(cards.map((card) => [card.discount.id, card.periods[0].rows]));
    // 공식 카드 할인가(25%)와 같아야 한다.
    expect(byId.card.map((row) => [row.weekday, row.weekend])).toEqual([[51_750, 62_250], [60_750, 72_000], [65_250, 78_750]]);
    expect(byId.guest[0]).toMatchObject({ weekday: discountedPrice(69_000, 30), weekend: discountedPrice(83_000, 30) });
    expect(byId.night.every((row) => row.weekend === undefined)).toBe(true);
  });

  it("merges discount periods with the same rates and keeps different ones", () => {
    const high1 = getLiftPriceBoard("high1")!;
    expect(buildDiscountCards(high1, getLiftGuideForBoard("high1", high1)!).map((card) => card.periods.length)).toEqual([1]);
    const yongpyong = getLiftPriceBoard("yongpyong")!;
    expect(buildDiscountCards(yongpyong, getLiftGuideForBoard("yongpyong", yongpyong)!)[0].periods).toHaveLength(2);
  });

  it("builds a board for every resort that has lift prices", () => {
    for (const resort of resorts) {
      const board = getLiftPriceBoard(resort.id);
      if (!board) continue;
      expect(board.rows.length).toBeGreaterThan(0);
      expect(board.columns.length).toBeGreaterThan(0);
    }
  });

  it("prices Konjiam rental discounts on the full set only and totals a one-person trip", () => {
    const board = getLiftPriceBoard("konjiam")!;
    const guide = getLiftGuideForBoard("konjiam", board)!;
    const cards = Object.fromEntries(buildRentalDiscountCards(guide).map((card) => [card.discount.id, card.periods[0].rows]));
    expect(cards.card).toHaveLength(1);
    expect(cards.card[0].prices.map((entry) => entry.price)).toEqual([27_000, 29_250]);
    expect(cards.lesson[0].prices.map((entry) => entry.price)).toEqual([18_000, 19_500]);
    const examples = buildTripExamples(board, guide);
    expect(examples[0].weekday).toMatchObject({ lift: 81_000, equipment: 36_000, clothing: 28_000, total: 145_000 });
    expect(examples.find((example) => example.title === "제휴카드")?.weekday?.total).toBe(60_750 + 27_000 + 28_000);
  });

  it("prices Vivaldi from the 26/27 table with 5/6/7 hour tickets and 10 won rounding", () => {
    const board = getLiftPriceBoard("vivaldi")!;
    expect(board.rows.map((row) => [row.slot, row.cells.weekday?.price, row.cells.weekend?.price])).toEqual([
      ["5h", 75_000, 91_000],
      ["6h", 79_000, 95_000],
      ["7h", 83_000, 99_000]
    ]);
    const guide = getLiftGuideForBoard("vivaldi", board)!;
    const card = buildDiscountCards(board, guide).find((item) => item.discount.id === "card")!;
    expect(card.periods[0].rows[0]).toMatchObject({ weekday: 52_500, weekend: 63_700 });
    expect(discountedPrice(36_220 / 0.7, 30, 10)).toBe(36_220);
    const example = buildTripExamples(board, guide);
    expect(example[0].weekday).toMatchObject({ lift: 75_000, equipment: 34_000, total: 109_000 });
    expect(example[0].weekday?.clothing).toBeUndefined();
  });

  it("matches the Jisan official online discount table (100 won floor)", () => {
    const board = getLiftPriceBoard("jisan")!;
    expect(board.rows.map((row) => [row.slot, row.cells.weekday?.price, row.cells.weekend?.price])).toEqual([
      ["2h", 67_000, 84_000],
      ["3h", 71_000, 89_000],
      ["4h", 77_000, 94_000],
      ["6h", 81_000, 99_000]
    ]);
    const guide = getLiftGuideForBoard("jisan", board)!;
    const cards = Object.fromEntries(buildDiscountCards(board, guide).map((card) => [card.discount.id, card.periods[0].rows]));
    // 공식 온라인 할인가 표: 전시간 25%, 주중야간 35% (100원 단위 절사).
    expect(cards.online.map((row) => [row.weekday, row.weekend])).toEqual([
      [50_200, 63_000],
      [53_200, 66_700],
      [57_700, 70_500],
      [60_700, 74_200]
    ]);
    expect(cards["online-weekday-night"].map((row) => row.weekday)).toEqual([43_500, 46_100, 50_000, 52_600]);
    expect(cards["online-weekday-night"].every((row) => row.weekend === undefined)).toBe(true);
    const rentalCards = Object.fromEntries(buildRentalDiscountCards(guide).map((card) => [card.discount.id, card.periods[0].rows]));
    expect(rentalCards.online.map((row) => row.prices[0].price)).toEqual([20_200, 21_700, 24_000, 26_200]);
    expect(rentalCards["online-weekday-night"].map((row) => row.prices[0].price)).toEqual([18_900, 20_300, 22_400, 24_500]);
  });
});
