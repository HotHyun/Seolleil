# 성과 측정/분석 정책

## 기본 방향

MVP에서는 Umami와 Firestore 제품 이벤트를 함께 사용한다.

- Umami: 페이지뷰, 유입 경로, 기기, 브라우저, 기본 클릭 이벤트 확인.
- Umami custom events: 트립 폼 전환, 트립 생성, 체크리스트 사용, 외부 링크 클릭 등 퍼널과 사용률 확인.
- Firestore `analytics_events`: 트립 단위 상태 변화와 비민감 서버 제품 이벤트 확인.
- 서버 오류는 Cloudflare Workers Logs에서 진단한다. 별도 `/admin` 집계 대시보드는 운영하지 않는다.

## 도구

### Umami

- self-host로 운영한다.
- 앱과 독립된 self-hosted 서비스로 운영한다.
- 설레일 앱에는 Umami tracking script를 삽입한다.
- Umami 저장소와 Firestore 제품 데이터는 운영·백업 경계를 분리한다.

### 전송 보장과 환경 분리

- 모든 커스텀 이벤트는 `src/lib/umami-track.ts`의 `trackUmami`로 보낸다. Umami 스크립트는 `afterInteractive`+`defer`로 늦게 로드되므로, 스크립트가 아직 없으면 최대 10초까지 기다렸다가 한 번만 전송하고 같은 이벤트를 중복으로 쌓지 않는다. 직접 진입(공유 링크·검색 유입)의 페이지뷰 이벤트가 버려지지 않게 한다.
- 스크립트에는 `data-domains="seolleil.com"`을 둔다. prod 웹사이트 ID가 dev 빌드에 섞여 들어간 경우에도 dev/localhost/workers.dev 호스트에서는 전송 자체를 막는다.
- `before-send`는 `/share/<토큰>`, `/trips/<토큰>`, `/my-trips/<ID>`를 `[REDACTED]`로 마스킹하고, `/verify-email`·`/reset-password`·`/invite/accept`·`/auth/action`은 쿼리를 지운다. 마스킹 동작은 `tests/unit/umami-masking.test.ts`가 layout의 실제 정의에서 검증한다.
- `scripts/env.ts`는 development에서 `NEXT_PUBLIC_UMAMI_WEBSITE_ID`가 비어 있지 않으면 검증·빌드를 실패시킨다. wrangler.jsonc development vars는 빈 값이지만 `.env.local`의 prod ID가 먼저 로드되면 dev 트래픽이 prod로 섞이기 때문이다.

### Firestore 이벤트

제품 핵심 이벤트는 앱 DB에 저장한다. 트립·체크리스트 상태 변화를 Umami 이벤트만으로 복원하기 어려워 내부 리포트 기반을 별도로 보관한다.

### 운영 화면

- 퍼널과 사용률은 Umami에서 확인한다.
- 트립 단위 이벤트는 Firebase Console에서 확인한다.
- 서버 오류는 Cloudflare Workers Logs에서 확인한다. Sentry는 선택형 예외 수집기로만 추가한다.

## 추적할 Umami 이벤트

- `home_primary_cta_click`, `home_final_cta_click`, `home_closing_cta_click`, `home_resorts_click`(`resortId`): 홈 CTA. `home_resorts_click`은 홈 추천 결과 예시 카드의 스키장별 링크(`/resorts/<id>`) 클릭이다.
- `trip_form_start`: 조건 입력 화면 진입. `/plan?ref=share`로 들어오면 `ref=share`가 붙어 공유 페이지 유입을 구분한다(`ref`는 소문자·밑줄 20자 이내만 허용).
- `trip_create_submit`, `trip_create_login_continue`: 트립 생성 시도·로그인 이어가기.
- `recommendation_view`, `resort_detail_view`, `resort_map_open`.
- `share_link_copy`: 소유자가 공유 링크를 복사.
- `share_page_view`(`permission=view|edit`): 공유 링크로 들어온 방문. 공유 경로의 토큰은 Umami `before-send`에서 마스킹한다.
- `share_cta_click`(`permission`): 공유 페이지의 "나도 스키 트립 만들기" 클릭.- `checklist_*`: 체크리스트 상태·항목 변경.
- `guide_view`(`resortId`, `topic`), `guide_cta_click`: 가이드 페이지 조회와 트립 만들기 클릭. `/plan?ref=guide`로 이어져 `trip_form_start(ref=guide)`로 구분한다.
- `external_link_click`: `type`, `resortId`와 제휴 속성(`provider`, `category`, `affiliate`).

바이럴 퍼널: `share_link_copy` → `share_page_view` → `share_cta_click` → `trip_form_start(ref=share)` → `trip_create_submit`.

## 저장할 자체 DB 이벤트

- `trip_created`
- `trip_details_updated`
- `trip_status_changed`
- `trip_attached_to_account`
- `share_link_created`
- `share_link_revoked`
- `trip_member_invited`
- `task_status_changed`
- `trip_deleted`
- `external_link_click`
- `share_page_viewed`

## 이벤트 데이터 모델

```ts
type AnalyticsEvent = {
  id: string;
  tripId?: string;
  eventName: string;
  properties?: Json;
  createdAt: string;
};
```

## 개인정보/보안 원칙

- 이벤트에는 개인정보를 저장하지 않는다.
- editToken/shareToken/invitation token 원문을 이벤트에 저장하지 않는다.
- 출발지는 상세 주소가 아니라 분석 가능한 범위의 지역 값으로만 저장한다.
- 공유 링크와 편집 링크 페이지는 검색엔진 색인을 차단한다.

## MVP 핵심 지표

가장 중요한 지표는 트립을 만든 사용자가 체크리스트 상태를 실제로 업데이트하는지다. `trip_created` 이후 같은 `tripId`에서 `task_status_changed`가 발생했는지로 확인한다.

보조 지표는 트립 생성 완료율, 추천 결과에서 스키장 선택률, 체크리스트 항목 완료율, 외부 예약 링크 클릭률, 공유 링크 복사율, 공유 페이지 조회율과 재방문율이다.

## 제휴 클릭 속성

- `external_link_click` 이벤트(Umami·Firestore)에 `provider`(여기어때 `yeogi`, NOL `nol` 등), `category`(`lodging|lift|gear` 등), `affiliate`(제휴 파라미터 적용 여부)가 추가된다. 저장 href는 기존대로 출처와 경로만 남기므로 제휴 ID는 기록되지 않는다.
- 제휴사 리포트의 클릭·전환 수와 이 이벤트를 `provider`별로 비교해 전환율을 본다.
