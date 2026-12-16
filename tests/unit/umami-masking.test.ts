import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// layout.tsx에 실제로 들어 있는 before-send 정의를 그대로 실행해 검증한다.
// 복사본이 아니라 배포되는 문자열을 테스트하므로 정규식 변경이 바로 걸러진다.
function loadBeforeSend(): (
  type: string,
  payload: { url?: string; referrer?: string }
) => { url?: string; referrer?: string } {
  const src = readFileSync(new URL("../../src/app/layout.tsx", import.meta.url), "utf8");
  const match = src.match(/"window\.umamiBeforeSend=[\s\S]*?;"/);
  expect(match).not.toBeNull();
  const snippet = JSON.parse(match![0]) as string;
  const win: Record<string, unknown> = {};
  // 테스트에서 실제 배포 정의를 실행하는 것이 목적이다.
  new Function("window", snippet)(win);
  expect(typeof win.umamiBeforeSend).toBe("function");
  return win.umamiBeforeSend as (
    type: string,
    payload: { url?: string; referrer?: string }
  ) => { url?: string; referrer?: string };
}

describe("Umami before-send masking (layout.tsx)", () => {
  it("masks share/trips/my-trips tokens in url and referrer", () => {
    const beforeSend = loadBeforeSend();
    const out = beforeSend("pageview", {
      url: "https://seolleil.com/my-trips/0123456789abcdef0123456789abcdef",
      referrer: "https://seolleil.com/share/abc123"
    });
    expect(out.url).toBe("https://seolleil.com/my-trips/[REDACTED]");
    expect(out.referrer).toBe("https://seolleil.com/share/[REDACTED]");

    expect(
      beforeSend("pageview", { url: "https://seolleil.com/trips/xyz789" }).url
    ).toBe("https://seolleil.com/trips/[REDACTED]");
  });

  it("leaves ordinary pages untouched and strips query/hash", () => {
    const beforeSend = loadBeforeSend();
    expect(beforeSend("pageview", { url: "https://seolleil.com/resorts/vivaldi" }).url).toBe(
      "https://seolleil.com/resorts/vivaldi"
    );
    expect(beforeSend("pageview", { url: "https://seolleil.com/my-trips" }).url).toBe(
      "https://seolleil.com/my-trips"
    );
    expect(
      beforeSend("pageview", { url: "https://seolleil.com/verify-email?token=abc" }).url
    ).toBe("https://seolleil.com/verify-email");
    expect(
      beforeSend("pageview", { url: "https://seolleil.com/share/abc?x=1#frag" }).url
    ).toBe("https://seolleil.com/share/[REDACTED]");
  });

  it("restricts sending to seolleil.com when the script renders", () => {
    const src = readFileSync(new URL("../../src/app/layout.tsx", import.meta.url), "utf8");
    expect(src).toContain('data-domains="seolleil.com"');
    // 스크립트 자체는 prod 웹사이트 ID가 있을 때만 렌더링된다.
    expect(src).toContain("{umamiId && umamiScript ? (");
  });
});
