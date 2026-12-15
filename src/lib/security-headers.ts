// 모든 응답에 붙이는 보안 헤더. next.config.ts에서 사용한다.
// CSP는 Next.js 인라인 스크립트 때문에 script-src에 'unsafe-inline'을 두지만, 허용 출처·프레임·폼 전송·base를 제한해 피해 범위를 줄인다.
// 카카오 지도 SDK가 eval을 쓰므로 'unsafe-eval'은 지도를 그리는 경로에만 허용하고, 로그인·약관·관리자 화면 등은 허용하지 않는다.
const kakao = ["https://dapi.kakao.com", "https://*.kakao.com", "https://*.daumcdn.net", "https://*.kakaocdn.net"];
// 로컬(http://localhost)에서는 카카오 SDK가 http 주소로 본 스크립트와 타일을 받는다. 운영은 https라 열지 않는다.
const kakaoDevHttp = process.env.NODE_ENV === "production" ? [] : ["http://dapi.kakao.com", "http://*.kakao.com", "http://*.daumcdn.net", "http://*.kakaocdn.net"];
const umami = "https://umami.hothyun.com";
const cloudflareInsights = ["https://static.cloudflareinsights.com", "https://cloudflareinsights.com"];
const sentryIngest = ["https://*.ingest.us.sentry.io", "https://*.ingest.sentry.io"];
// Firebase Auth domain is environment-driven: prod uses
// korean-ski.firebaseapp.com, dev uses korean-ski-dev.firebaseapp.com.
// This module is evaluated at build time (next.config.ts), so the value must
// be present when the build runs — scripts/with-env.ts guarantees that.
// The *.firebaseapp.com wildcard stays as a second layer; the explicit
// domain is what Firebase Auth actually uses for the popup/redirect flow.
const firebaseAuthDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "korean-ski.firebaseapp.com";
const googleAuth = ["https://apis.google.com", "https://www.gstatic.com", "https://accounts.google.com", "https://www.googleapis.com", "https://*.googleapis.com", `https://${firebaseAuthDomain}`, "https://*.firebaseapp.com"];
const recaptcha = ["https://www.google.com", "https://www.recaptcha.net"];

// 검색엔진 노출 차단 여부. 운영(https://seolleil.com)에서만 색인을 허용하고,
// 개발(dev.seolleil.com)·로컬호스트 등 운영이 아닌 URL은 전부 noindex로 취급한다.
// 판정 신호는 빌드 시점에 with-env가 wrangler.jsonc에서 넣어 주는 두 값이다.
//   - NEXT_PUBLIC_SITE_URL: 개발 https://dev.seolleil.com / 운영 https://seolleil.com
//   - SENTRY_ENVIRONMENT / NEXT_PUBLIC_SENTRY_ENVIRONMENT: 개발 development / 운영 production
// NEXT_PUBLIC_* 값은 빌드 때 번들에 인라인되므로, 배포된 Worker 런타임에서도
// 빌드 시점과 같은 값이 보인다. SENTRY_ENVIRONMENT는 Worker 런타임 변수로도 읽힌다.
// 값이 아예 없을 때(예: 단위 테스트, env 없는 로컬 빌드)는 기존 seo.ts의 폴백
// (siteUrl 기본값 https://seolleil.com)과 같은 방향으로 색인을 허용한다.
// 실제 빌드는 with-env가 NEXT_PUBLIC_SITE_URL을 필수로 검증하므로, 이 폴백이
// 개발 빌드에 적용될 일은 없다. NODE_ENV는 개발·운영 배포 빌드가 모두
// "production"이라 환경 판정에 쓸 수 없다.
const normalizedSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
const sentryEnvironment = process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.SENTRY_ENVIRONMENT;
export const isSearchIndexingDisabled =
  sentryEnvironment === "development" ||
  normalizedSiteUrl === "https://dev.seolleil.com" ||
  (normalizedSiteUrl !== "" && normalizedSiteUrl !== "https://seolleil.com");

// X-Robots-Tag 값. next.config.ts의 비공개 경로용 값과 동일하게 맞춘다.
export const robotsTagValue = "noindex, nofollow, noarchive, nosnippet, noimageindex";

// React 개발 모드는 콜스택 복원에 eval을 쓴다. 운영 빌드에서는 지도 경로(allowEval)에만 허용한다.
const isDev = process.env.NODE_ENV === "development";

export function buildContentSecurityPolicy({ allowEval }: { allowEval: boolean }) {
  const evalSource = allowEval || isDev ? " 'unsafe-eval'" : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${evalSource} ${[...kakao, ...kakaoDevHttp, umami, "https://apis.google.com", "https://www.gstatic.com", ...recaptcha, ...cloudflareInsights].join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: https:${kakaoDevHttp.length ? " http:" : ""}`,
    "font-src 'self' data:",
    `connect-src 'self' ${[...kakao, ...kakaoDevHttp, umami, ...googleAuth, ...recaptcha, ...cloudflareInsights, ...sentryIngest].join(" ")}`,
    `frame-src ${[`https://${firebaseAuthDomain}`, "https://*.firebaseapp.com", "https://accounts.google.com", ...recaptcha].join(" ")}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join("; ");
}

// 카카오 지도를 쓰는 경로(스키장 지도·트립·공유). 나머지는 모두 eval 없이 서비스한다.
export const mapPageSources = ["/resorts/:path*", "/trips/:path*", "/my-trips/:tripId/:path*", "/share/:path*"];
export const strictPageSource = "/:path((?!resorts|trips|share|my-trips/).*)";

export const baseSecurityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  // 개발 환경 전용: 모든 응답에 noindex를 붙여 검색엔진 노출을 막는다.
  // next.config.ts의 headers()가 /:path*에 이 배열을 그대로 붙인다. 운영에서는
  // 이 항목이 없어 비공개 경로에만 X-Robots-Tag가 붙던 기존 동작이 유지된다.
  // 개발에서 비공개 경로는 두 항목이 같은 값을 중복으로 붙이게 되는데,
  // 값 자체가 동일하므로 크롤러가 합쳐서 해석하고 문제는 없다.
  ...(isSearchIndexingDisabled ? [{ key: "X-Robots-Tag", value: robotsTagValue }] : [])
];
