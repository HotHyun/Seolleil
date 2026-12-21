# SEO 설정

## 색인 범위

- 색인: `/`, `/resorts`, `/resorts/[id]`, `/guides`, `/guides/[resortId]/[topic]`, `/ski-trip/[slug]`, `/privacy`, `/terms`.
- 비색인: `/trips`, `/share`, `/invite`, `/my-trips`, `/login`, `/forgot-password`, `/verify-email`, `/auth`, `/admin`, `/api`, `/plan`, `/recommendations`.
- 경로 목록의 단일 출처는 `src/lib/seo-paths.ts`(`privatePathPrefixes`)이며 `robots.txt`(Disallow)와 `next.config.ts`의 `X-Robots-Tag: noindex`가 함께 사용한다. 공유·편집·초대 토큰 URL이 검색에 노출되지 않게 하는 것이 목적이다.

## 구성

- `src/app/robots.ts`, `src/app/sitemap.ts`(스키장 상세는 `resorts` 데이터에서 자동 생성, lastmod는 시즌 조사 최신 확인일).
- 루트 `layout.tsx`: 기본 title/description, Open Graph, Twitter, canonical. 페이지별로 title/description/canonical/OG를 덮어쓴다(`/resorts`, `/resorts/[id]`, 약관·방침).
- JSON-LD: 홈 `WebSite`+`Organization`, 스키장 상세 `SkiResort`+`BreadcrumbList`(`jsonLd()`가 `<`를 이스케이프).
- 공유 이미지(1200x630 정적 PNG): 기본 `public/og-image.png`, 공유 `public/og/share.png`, 리조트 `public/og/resorts/{id}.png`, 가이드 `public/og/guides/{id}-{topic}.png`. `pnpm og:generate`(Playwright)로 생성하며 리조트·가이드·디자인이 바뀌면 다시 실행해 함께 커밋한다. 아이콘: `src/app/icon.svg`, `src/app/apple-icon.png`.

## 사람이 해야 하는 것

- Google Search Console, 네이버 서치어드바이저에 `seolleil.com` 등록과 `https://seolleil.com/sitemap.xml` 제출.
- 예전 주소 `ski.hothyun.com`이 Search Console에 등록돼 있으면 "주소 변경"으로 `seolleil.com` 이전을 알린다.
- 카카오톡 공유 미리보기는 카카오 공유 디버거로 캐시를 갱신한다.

## 스키장 가이드 (롱테일 랜딩)

- `/guides`(허브)와 `/guides/[resortId]/{lift-prices|rental-shops|shuttle}`는 정적 데이터에서 자동 생성한다. 로직은 `src/lib/guides.ts`.
- **데이터가 있는 조합만** 만든다(`generateStaticParams` + `dynamicParams=false`). 내용이 빈 페이지는 만들지 않고 sitemap에도 넣지 않는다. 단, 셔틀은 확정 노선이 없어도 보류·없음 상태를 보여 주는 페이지를 만든다.
- 가격은 26/27 확정 가격만 보여주며 시즌·확인 상태(`ConfidenceBadge`)·출처·확인일을 함께 표시한다. 25/26·미확인 가격은 표시하지 않는다. 확정되지 않은 가격을 확정처럼 쓰지 않는다.
- 각 페이지는 title/description/canonical/OG, `BreadcrumbList`+`FAQPage` JSON-LD를 갖는다. FAQ 답변은 데이터에서 생성하므로 가격이 바뀌면 같이 바뀐다.
- 내부 링크: 스키장 상세 페이지 하단, 푸터, 허브, 가이드 간 교차 링크. CTA는 `/plan?resortId=…&ref=guide`.
- 화면은 비교표가 기본이다. 허브는 스키장별 리프트권·장비 렌탈·셔틀 표(`src/lib/guide-summary.ts`), 렌탈샵은 샵별 시작가 표(모바일은 펼치는 목록), 셔틀은 시간대만 다른 편을 한 노선으로 합쳐 정류장별 탑승 시간을 펼쳐 보는 목록로 보여 준다. 렌탈 가격 아래에는 대여 시간·요일 기준을 반드시 함께 적고, 최저가 강조는 절반 넘는 샵이 같은 가격이면 하지 않는다.
- 렌탈샵 비교의 리프트권은 샵이 파는 4시간권 26/27 확정 할인가로 맞춰 비교하고, 기간별 요금이 다르면 범위로 적는다. 참고가(`estimated`)는 싣지 않는다.
- 셔틀 노선 수는 스키장으로 가는 노선 기준이다(새벽·오전 등 시간대는 한 노선). 운영사·요금·예약 방법·기간·방향이 같은 노선을 묶고 묶음마다 예약(또는 운행 안내) 링크를 둔다. `operationNote`에는 탑승에 필요한 내용만 쓰고 지난 시즌 대비 변경 기록은 적지 않는다.
- 허브 첫 방문자에게는 표의 칸을 누를 수 있다는 안내를 한 번 띄운다(`korean-ski-guide-tip-seen`).
- 리프트권은 정상가와 할인가를 한 표에 둔다. 기간별 할인율이 같으면 한 열로 합친다.
- 스키장 안 주제 이동은 제목 아래 탭으로 한다.
- 새 스키장·주제를 추가하면 `guideTopics`와 `guideCopy`/`buildFaq`를 함께 고친다.

## 여행 계획 가이드 (중간 검색어 랜딩)

- "스키 여행 계획", "1박 2일 스키 여행 비용"처럼 스키장을 정하기 전 검색어는 `/ski-trip/{planning|cost|near-seoul|beginner|packing-list}`가 받는다. `/plan`은 입력 폼이라 계속 비색인으로 두고, 이 페이지들이 `/plan`으로 연결한다.
- 문구·데이터·FAQ는 `src/lib/trip-guides.ts`, 화면은 `src/app/ski-trip/[slug]/page.tsx`에 있다. 금액은 26/27 확정 리프트권과 공식 렌탈만 쓰고, 확인되지 않은 렌탈은 합계를 만들지 않는다. 공식 의류 요금만 없으면 리프트+장비 금액에 "의류 별도", 장비도 없으면 리프트 금액에 "렌탈 별도"를 붙여 완성된 합계와 구분한다.
- 비용 기준일(`weekendDates`, `weekdayDates`)은 1월 중순으로 고정한다. 시즌이 바뀌면 함께 고친다.
- 초보 추천 순서는 내부 평가(`beginnerScore`)이며 공식 순위가 아니라고 화면에 밝힌다.
- 내부 링크: 상단 메뉴 "가이드"(`/guides`), 홈, `/guides`, `/resorts`, 푸터, 스키장 상세와 가격 가이드 하단, 가이드 간 교차 링크. 스키장 페이지에서는 그 스키장이 실제로 나오는 가이드만 건다(`tripGuideSlugsForResort`).
- 스키장 상세 H1은 "{스키장} 스키 여행"이고 기존 감성 문구는 부제로 쓴다. `/resorts` 하단 비교 목록은 모든 스키장 상세로 연결한다.
