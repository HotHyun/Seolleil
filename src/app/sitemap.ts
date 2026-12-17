import type { MetadataRoute } from "next";
import { getGuidePaths } from "@/lib/guides";
import { isSearchIndexingDisabled } from "@/lib/security-headers";
import { absoluteUrl, getIndexableResortPaths } from "@/lib/seo";
import { getTripGuidePaths } from "@/lib/trip-guides";
import { seasonResearchRecords } from "@/data/season-research";

const latestCheckedAt = seasonResearchRecords.reduce((latest, record) => (record.lastCheckedAt > latest ? record.lastCheckedAt : latest), "");

export default function sitemap(): MetadataRoute.Sitemap {
  // 개발 환경은 빈 sitemap을 낸다: 실제 URL을 노출하지 않는다.
  // 운영은 기존의 실제 URL 목록을 그대로 낸다.
  if (isSearchIndexingDisabled) return [];
  const lastModified = latestCheckedAt ? new Date(latestCheckedAt) : undefined;
  return [
    { url: absoluteUrl("/"), lastModified, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/resorts"), lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/guides"), lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/guides/operations"), lastModified, changeFrequency: "weekly", priority: 0.8 },
    ...getTripGuidePaths().map((path) => ({ url: absoluteUrl(path), lastModified, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...getIndexableResortPaths().map((path) => ({ url: absoluteUrl(path), lastModified, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...getGuidePaths().map((path) => ({ url: absoluteUrl(path), lastModified, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.2 }
  ];
}
