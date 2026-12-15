# 환경 분리 (local / development / production)

결정일: 2026-12-15. 원칙: 프로덕션은 건드리지 않는다. 계정 생성과 키 취급은
HotHyun이 직접 하고, 비밀값은 채팅·저장소·문서에 적지 않는다. CI에는 빌드
단계를 넣지 않는다 — GitHub 무료 한도(월 2,000분) 때문이며, 이건 누락이
아니라 의도된 결정이다. 빌드 확인은 로컬 push 전과 main 머지 시점에만 한다.

## 환경 매트릭스

| 항목 | local | development (QA) | production |
| --- | --- | --- | --- |
| 도메인 | http://localhost:3000 | https://dev.seolleil.com | https://seolleil.com |
| Firebase 프로젝트 | korean-ski-dev | korean-ski-dev | korean-ski |
| Cloudflare Worker | (로컬 `next dev`) | korean-ski-dev | korean-ski |
| Wrangler environment | — | `development` | `production` (기본값) |
| Sentry environment | development | development | production |
| Umami | 비움 | 비움 (별도 ID를 만들 때까지) | 프로덕션 ID |
| Resend 초대 메일 | 비움 | 비움 (초대 URL 직접 전달) | 설정됨 |
| Auth action URL | — | https://dev.seolleil.com/auth/action | https://seolleil.com/auth/action |

정적 가격 데이터는 코드에 있으므로 세 환경이 같은 가격을 본다. 트립
데이터는 환경별로 완전히 분리된다. 프로덕션 트립을 dev로 복사하지 않는다
(비공개 데이터 + 공유 토큰 포함).

## 환경 변수 파일

우선순위 (먼저 있는 파일이 이긴다):

- development: `.env.development` → `.env.local` → `.env`
- production: `.env.production` → `.env.local` → `.env`

`.env.development` / `.env.production` / `.env.local` / `.env`는 모두
`.gitignore` 대상이다. 배포된 시크릿은 Cloudflare Worker secret에 두고,
로컬 `.env` 파일에는 두지 않는 것이 원칙이다. 단, `next dev`와
`wrangler dev`는 서버를 로컬에서 돌리므로 dev 비밀 2개
(`FIREBASE_SERVICE_ACCOUNT_JSON`, `FIREBASE_SHARE_TOKEN_KEY`)는 로컬
`.env.development`에 둔다. 프로덕션 비밀은 이 VM과 로컬 `.env`에 두지 않는다.

필수 변수 이름만 확인하는 명령이 있다. 값은 절대 출력하지 않는다:

```bash
pnpm env:check --env development            # 공개 변수만 확인
pnpm env:check --env development --secrets   # 비밀 포함 확인
pnpm env:check --env production
```

검증은 이름뿐 아니라 Firebase 프로젝트 ID가 해당 환경과 맞는지까지
확인한다 (`development` → `korean-ski-dev`, `production` →
`korean-ski`). `.env.local`에 남은 다른 환경 값이 프로덕션 빌드에
섞이는 실수를 막기 위해서다. `.env.local`은 development 전용으로 쓰고,
production 빌드 전에는 `pnpm env:check --env production`을 돌린다.

`wrangler.jsonc`의 development 환경에는 dev Firebase API key와 App ID
자리에 `REPLACE_WITH_DEV_FIREBASE_API_KEY` /
`REPLACE_WITH_DEV_FIREBASE_APP_ID` 플레이스홀더가 있다. 채울 곳:
Firebase Console > korean-ski-dev > Project settings > Your apps (웹 앱).
프로덕션 값을 복사하지 않는다. 플레이스홀더가 남아 있으면
`pnpm env:check --env development`가 실패하므로, dev 배포가 실수로
플레이스홀더 상태로 나갈 수 없다.

## 명령어

```bash
pnpm dev                # localhost, development 환경 (비밀 필요)
pnpm cf:build:dev       # dev 빌드
pnpm cf:build:prod      # prod 빌드
pnpm cf:preview:dev     # dev 빌드 + wrangler dev --env development
pnpm cf:deploy:dev      # dev 배포 (승인 후)
pnpm cf:deploy:prod     # prod 배포 (승인 후)
```

`pnpm cf:build` / `pnpm cf:preview` / `pnpm cf:deploy`는 예전 이름을
유지한 프로덕션 별칭이다. 새 코드에서는 `:dev` / `:prod`를 쓰는 것이
원칙이다. 모호한 명령으로 어디에 배포되는지 모르는 상태가 제일 위험하다.

`wrangler.jsonc`의 top-level vars는 프로덕션 값이다. `--env`를 안 주면
프로덕션에 배포된다. dev 배포에는 항상 `--env development`가 붙는다.

## 시크릿 넣는 방법

dev와 prod는 키를 따로 쓴다.

- dev service account: `korean-ski-worker-dev` (korean-ski-dev 프로젝트,
  `roles/datastore.user`만). JSON key는 Mac / 1Password에만 보관한다.
- dev 공유 토큰 키: `openssl rand -base64 32 | tr '+/' '-_' | tr -d '='`로
  새로 만든다. 프로덕션 키와 다르게 한다.
- dev Worker secret 등록 (Mac에서, 배포 승인을 받은 뒤):
  `wrangler secret put FIREBASE_SERVICE_ACCOUNT_JSON --env development`,
  `wrangler secret put FIREBASE_SHARE_TOKEN_KEY --env development`.
  `--env development`를 빼면 프로덕션에 들어가니 주의한다.
  또는 배포 시 `pnpm cf:deploy:dev --secrets-file <임시 파일>`로 한 번에
  올리고 임시 파일을 바로 삭제한다.
- prod secret은 기존 방식 그대로: `pnpm cf:deploy:prod --secrets-file`
  로 한 번에 올리고 임시 파일을 삭제한다. `wrangler secret put`을
  하나씩 하면 등록할 때마다 현재 코드가 즉시 재배포되므로 쓰지 않는다.

## Cloudflare Zero Trust (dev.seolleil.com만)

dev는 공개 QA가 아니라 HotHyun만 들어가는 환경이다. Cloudflare Zero
Trust Access로 잠근다. 대시보드 작업이며 코드 변경은 필요 없다.

1. Cloudflare Dashboard > Zero Trust > Access > Applications > Add an
   application > Self-hosted.
2. Application domain에 `dev.seolleil.com`을 넣는다.
3. Policy를 만든다. Action은 Allow, Rule은 `Emails`에 HotHyun의 이메일
   하나만 넣는다. (이메일 목록에 없는 사람은 로그인 화면에서 막힌다.)
4. Session duration은 기본값으로 둔다.
5. 저장하고 `https://dev.seolleil.com`에 접속해 HotHyun 이메일로
   일회용 코드 로그인이 되는지 확인한다.

자동화·에이전트 확인용으로는 Service Token을 쓴다:

1. Zero Trust > Access > Service Auth > Create Service Token. 이름은
   예: `seolleil-dev-check`.
2. 위 Application의 Policy에 두 번째 Rule을 추가한다. Action은 Allow,
   Rule은 `Service Token`에 만든 토큰을 지정한다.
3. 자동화 요청에는 `CF-Access-Client-Id`와 `CF-Access-Client-Secret`
   헤더를 붙인다. 이 두 값은 비밀이다. 채팅·저장소에 적지 않는다.

주의:

- Access는 **커스텀 도메인(dev.seolleil.com)에만** 적용된다.
  `*.workers.dev` 주소는 Access 뒤에 있지 않으므로, 그 URL은 공유하지
  않고 비공개로 취급한다. workers.dev 주소가 유출되면 Access 없이
  들어올 수 있다.
- Access가 켜져 있으면 검색엔진 크롤러도 들어오지 못하므로, dev가
  검색에 노출될 걱정은 없다. 별도 noindex 처리는 필요 없다.
- `/api/health`를 외부 모니터링에서 부르려면 Policy에 Bypass 규칙을
  따로 둔다 (Path가 `/api/health`인 요청만 Bypass). 모니터링을 안
  쓴다면 Bypass는 만들지 않는다.

## 배포·검증 체크리스트 (dev)

- [ ] `pnpm env:check --env development --secrets` 통과
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm data:validate` 통과
- [ ] `pnpm cf:deploy:dev` 후 https://dev.seolleil.com 접속 (Zero Trust 로그인)
- [ ] `/api/health` 응답 확인
- [ ] 익명 트립 생성 → dev Firestore에만 저장되는지 Firebase Console
      (korean-ski-dev)에서 확인
- [ ] dev 테스트 계정으로 로그인 / 공유 링크 생성 / 초대 동작 확인
      (테스트 계정은 프로덕션 계정과 따로 만든다)
- [ ] Sentry에 `development`로 찍히는지, Umami 프로덕션 분석에 dev
      트래픽이 섞이지 않는지 확인
- [ ] 프로덕션 https://seolleil.com 무변화, 프로덕션 트립 미생성 확인

## 롤백

- 코드 롤백: 이전 커밋으로 `pnpm cf:deploy:dev` /
  `pnpm cf:deploy:prod`를 다시 실행한다. Cloudflare는 Worker 버전을
  자동으로 남기므로, Dashboard > Workers > 해당 Worker > Deployments
  에서 이전 버전을 골라 Rollback할 수도 있다.
- 데이터 롤백: Firestore에는 되돌리기가 없다. dev에서만 실험하고,
  프로덕션 데이터는 건드리지 않는 것이 롤백 계획이다.
- 시크릿 롤백: 키를 교체했으면 이전 키를 삭제하고, 새 키로 다시
  배포한다. 이전 키가 노출됐으면 즉시 폐기한다.

## 금지 사항

- 프로덕션 service account JSON·공유 토큰 키를 dev에 재사용
- 프로덕션 트립 데이터를 dev로 복사
- `.env.development`, `.env.production`, `.env.local`, `.env`,
  `.dev.vars`, `servicekey.json` 커밋
- `--env` 없는 모호한 배포 명령으로 dev/prod 구분 없이 배포
