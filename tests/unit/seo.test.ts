import { describe, expect, it, vi, afterEach } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { jsonLd, privatePathPrefixes } from "@/lib/seo";
import { resorts } from "@/data/resorts";
import { getGuidePaths } from "@/lib/guides";
import { getTripGuidePaths } from "@/lib/trip-guides";

describe("seo", () => {
  it("sitemap lists only public pages and every resort", () => {
    const urls = sitemap().map((entry) => new URL(entry.url).pathname);
    expect(urls).toEqual(expect.arrayContaining(["/", "/resorts", "/privacy", "/terms", ...resorts.map((resort) => `/resorts/${resort.id}`)]));
    for (const url of urls) expect(privatePathPrefixes.some((prefix) => url === prefix || url.startsWith(`${prefix}/`))).toBe(false);
  });

  it("sitemap lists the guide hub and every guide that has data", () => {
    const urls = sitemap().map((entry) => new URL(entry.url).pathname);
    expect(urls).toContain("/guides");
    expect(getGuidePaths().length).toBeGreaterThan(0);
    expect(urls).toEqual(expect.arrayContaining(getGuidePaths()));
  });

  it("sitemap lists every trip-planning guide", () => {
    const urls = sitemap().map((entry) => new URL(entry.url).pathname);
    expect(urls).toEqual(expect.arrayContaining(getTripGuidePaths()));
  });

  it("robots allows the site, blocks private paths and points to the sitemap", () => {
    const result = robots();
    const rule = Array.isArray(result.rules) ? result.rules[0] : result.rules;
    expect(rule.allow).toBe("/");
    expect(rule.disallow).toEqual(expect.arrayContaining(["/trips", "/share", "/invite", "/admin", "/api"]));
    expect(result.sitemap).toBe("https://seolleil.com/sitemap.xml");
  });

  it("jsonLd escapes script terminators", () => {
    expect(jsonLd({ a: "</script><b>" })).not.toContain("<");
  });

  // 개발 환경(dev.seolleil.com)은 검색엔진에 노출하지 않는다. noindex 판정은
  // 모듈 로딩 시점에 환경변수를 읽어 고정되므로, 개발용 값을 세팅한 뒤
  // 모듈을 새로 불러와 확인하고 환경변수는 원래대로 되돌린다.
  describe("dev environment", () => {
    const savedEnv = {
      NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
      NEXT_PUBLIC_SENTRY_ENVIRONMENT: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT,
      SENTRY_ENVIRONMENT: process.env.SENTRY_ENVIRONMENT
    };

    afterEach(() => {
      for (const [name, value] of Object.entries(savedEnv)) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
      vi.resetModules();
    });

    it("blocks indexing on dev.seolleil.com", async () => {
      process.env.NEXT_PUBLIC_SITE_URL = "https://dev.seolleil.com";
      process.env.SENTRY_ENVIRONMENT = "development";
      delete process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT;
      vi.resetModules();

      const { isSearchIndexingDisabled, baseSecurityHeaders, robotsTagValue } = await import("@/lib/security-headers");
      const { default: devRobots } = await import("@/app/robots");
      const { default: devSitemap } = await import("@/app/sitemap");

      expect(isSearchIndexingDisabled).toBe(true);
      expect(devRobots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
      expect(devSitemap()).toEqual([]);
      expect(baseSecurityHeaders).toContainEqual({ key: "X-Robots-Tag", value: robotsTagValue });
    });
  });
});
