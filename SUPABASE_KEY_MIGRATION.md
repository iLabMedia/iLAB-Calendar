# I.LAB Calendar · Supabase API 키 전환

공식 가이드: https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys

## 1. 같은 Supabase 프로젝트에서 새 키 확인

Supabase Dashboard → Settings → API Keys → Publishable and secret API keys. 새 키가 없으면 `Create new API keys`를 사용합니다. 기존 키와 DB는 그대로 둡니다.

## 2. Vercel 환경변수에 추가

- `VITE_SUPABASE_PUBLISHABLE_KEY`: Publishable key (`sb_publishable_…`). 브라우저용.
- `SUPABASE_SECRET_KEY`: Secret key (`sb_secret_…`). Vercel 서버 전용. Sensitive 옵션이 있으면 사용합니다. 채팅, GitHub, 클라이언트 코드, `VITE_` 환경변수에 넣지 않습니다.
- 기존 프로젝트 URL(`VITE_SUPABASE_URL`, 서버의 `SUPABASE_URL`이 따로 있다면 해당 값)과 나머지 운영 설정은 유지합니다.
- Slack 경로의 서버 키 사용 전 `SLACK_SIGNING_SECRET`과 `CRON_SECRET`의 설정 여부를 확인합니다. 교체 중 브라우저는 기존 `VITE_SUPABASE_ANON_KEY`, 서버는 기존 `SUPABASE_SERVICE_ROLE_KEY` 또는 `SUPABASE_SERVICE_KEY`를 대체 경로로 지원하지만, 서버가 브라우저의 공개 키에 의존하던 구성은 지원하지 않습니다. 서버 키를 먼저 마련하세요.

## 3. 배포 후 검증

새 소스를 업로드하고 새 환경변수가 적용된 배포를 만듭니다. 로그인, 기존 일정 조회, 승인된 테스트 일정 등록 → 새로고침 → 수정/삭제, Slack 조회 및 변경 알림을 확인합니다. 앞서 추가한 페이지 조회로 최근 일정도 누락되지 않는지 확인합니다.

## 4. 구형 키 정리

다른 앱·연동까지 기존 키를 사용하지 않는 것을 확인한 뒤에만 구형 키를 비활성화합니다. 문제가 있을 때는 기존 키를 켜둔 상태에서 이전 배포로 되돌릴 수 있습니다. DB 초기화나 스키마 변경은 필요 없습니다.
