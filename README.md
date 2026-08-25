# 축제 섭외 협상 시뮬레이터

학교 축제에 초대할 아티스트를 학생이 직접 골라, AI 매니저 캐릭터와 실시간 채팅으로 섭외 협상을 연습하는
교육용 시뮬레이터입니다. React(Vite) 프론트엔드와 Cloudflare Pages Functions + D1 백엔드로 구성되어 있으며,
협상 상대의 대화는 Claude API가 실시간으로 생성합니다.

## 구성

- **6개 아티스트 팀**: 프로미스파이브, 코르티수, ASDF, 데이포, 소녀시절, 스몰뱅 (`src/data/teams.ts`)
  - 팀마다 협상 항목, 숨은 관심사, 색상 테마, 돌발 상황, 예산(포인트) 구성이 다릅니다.
- **학생 화면**: 학반번호·이름·수업 참여 코드 입력 → 카드형 아티스트 선택 → AI 매니저와 채팅 협상 →
  예산 체크리스트로 최종 제안 제출 → 과정 기반 6항목 루브릭 채점 결과 확인 → 같은/다른 팀 재도전.
- **교사용 화면** (`/admin`): 관리자 코드 입력 후 학생별 1차/2차 섭외 아티스트와 점수 확인.
- **채점 기준**: 최종 계약의 유불리가 아니라, 숨은 관심사 파악·제안 검토·우선순위 유지·조건부 양보·
  창의적 대안·최종 확인의 6가지 "과정" 기준으로 AI가 채점합니다.

## 기술 스택

- Frontend: React 19 + TypeScript + Vite
- Backend: Cloudflare Pages Functions (`functions/`)
- DB: Cloudflare D1 (`migrations/0001_init.sql`)
- AI: Claude API (Anthropic) — 협상 대화 생성 및 과정 기반 채점

## 로컬 개발

```bash
npm install

# 로컬 D1 데이터베이스에 스키마 적용 (최초 1회)
npx wrangler d1 execute DB --local --file=./migrations/0001_init.sql

# 프론트엔드만 미리보기 (API 없이 UI만 확인할 때)
npm run dev

# 풀스택 로컬 실행 (Pages Functions + D1 포함)
npx wrangler pages dev dist \
  --compatibility-date=2026-08-25 \
  --binding ANTHROPIC_API_KEY=sk-ant-... \
  --binding ADMIN_CODE=관리자코드 \
  --binding CLASS_CODE=수업참여코드
```
(`wrangler pages dev`는 `dist`를 서빙하므로 먼저 `npm run build`를 실행해야 최신 상태가 반영됩니다.)

## Cloudflare 배포

1. **Cloudflare 로그인 및 D1 데이터베이스 생성**
   ```bash
   npx wrangler login
   npx wrangler d1 create negotiation-simulator-db
   ```
   출력된 `database_id`를 `wrangler.toml`의 `REPLACE_WITH_YOUR_D1_DATABASE_ID` 자리에 넣습니다.

2. **원격 D1에 스키마 적용**
   ```bash
   npx wrangler d1 execute DB --remote --file=./migrations/0001_init.sql
   ```

3. **Pages 프로젝트 생성 및 시크릿 등록** (최초 1회)
   ```bash
   npx wrangler pages project create negotiation-simulator
   npx wrangler pages secret put ANTHROPIC_API_KEY --project-name negotiation-simulator
   npx wrangler pages secret put ADMIN_CODE --project-name negotiation-simulator
   npx wrangler pages secret put CLASS_CODE --project-name negotiation-simulator
   ```
   Cloudflare 대시보드(Pages → 프로젝트 → Settings → Functions → D1 database bindings)에서
   `DB` 바인딩을 방금 만든 D1 데이터베이스에 연결해주세요.

4. **빌드 및 배포**
   ```bash
   npm run build
   npx wrangler pages deploy dist --project-name negotiation-simulator
   ```
   또는 `npm run pages:deploy` 한 번으로 빌드+배포가 가능합니다.

5. 배포 후 `https://<project>.pages.dev`가 학생용 화면, `https://<project>.pages.dev/admin`이
   교사용 화면입니다.

### GitHub 연동 자동 배포 (선택)

Cloudflare 대시보드 → Workers & Pages → Create → Pages → GitHub 저장소 연결로 설정하면
`main`/지정 브랜치에 푸시할 때마다 자동 빌드·배포됩니다. 이 경우 Build command는
`npm run build`, Build output directory는 `dist`로 지정하고, 위 3단계의 시크릿과
D1 바인딩을 Cloudflare 대시보드의 프로젝트 설정에서 동일하게 등록하면 됩니다.

## 디렉터리 구조

```
src/                 프론트엔드 (React)
  data/teams.ts       6팀 협상 데이터 모델
  pages/              EntryPage / NegotiationPage / ResultPage / AdminPage
  api.ts              백엔드 API 호출 래퍼
functions/            Cloudflare Pages Functions (백엔드 API)
  api/session/start.ts    협상 세션 시작
  api/chat.ts             AI 매니저와의 채팅 (Claude API)
  api/session/complete.ts 최종 제안 제출 및 과정 기반 채점
  api/admin/students.ts   교사용 학생별 결과 조회
  _lib/                   공통 로직 (DB, 프롬프트, Claude 호출)
migrations/            D1 스키마
wrangler.toml          Cloudflare 설정 (D1 바인딩 등)
```
