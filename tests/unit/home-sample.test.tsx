import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import { resorts } from "@/data/resorts";
import { openingNote } from "@/lib/season-open";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it("labels the home sample with a real Saturday when built after midnight in Korea", () => {
  vi.stubEnv("TZ", "Asia/Seoul");
  vi.useFakeTimers({ now: new Date("2026-12-18T16:00:00Z"), toFake: ["Date"] });
  expect(renderToStaticMarkup(<HomePage />)).toContain("01/02(토)");
});

it("lists every resort in the hero picker with opening dates for those not open yet", () => {
  const html = renderToStaticMarkup(<HomePage />);
  for (const resort of resorts) expect(html).toContain(`href="/resorts/${resort.id}"`);
  for (const resort of resorts.filter((item) => item.operationStatus !== "operating")) expect(html).toContain(openingNote(resort));
});
