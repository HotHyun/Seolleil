import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import HomePage from "@/app/page";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it("labels the home sample with a real Saturday when built after midnight in Korea", () => {
  vi.stubEnv("TZ", "Asia/Seoul");
  vi.useFakeTimers({ now: new Date("2026-12-18T16:00:00Z"), toFake: ["Date"] });
  expect(renderToStaticMarkup(<HomePage />)).toContain("01/02(토)");
});
