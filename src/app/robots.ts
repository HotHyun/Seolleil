import type { MetadataRoute } from "next";
import { isSearchIndexingDisabled } from "@/lib/security-headers";
import { absoluteUrl, privatePathPrefixes } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  // 개발 환경은 검색엔진에 노출하지 않는다: 모든 경로를 차단하고 sitemap도
  // 가리키지 않는다. 운영은 기존 동작(공개 경로 허용·비공개 경로 차단·sitemap 참조)을 유지한다.
  if (isSearchIndexingDisabled) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: [...privatePathPrefixes] },
    sitemap: absoluteUrl("/sitemap.xml")
  };
}
