# 004 외부 배포

## 식별자와 상태

- 스펙 ID: 004-deploy
- 상태: 검토 중 — 배포 완료, AC-1~6 확인

## 근거 자료

- DOC-001 PRD v1: 4절 '기능' 성공 기준, 5절 제공 방식
- 수업 deploy-lab: Neon·Render·Vercel 구성, 상태 줄 `/health`·`/db-check`

## 구성

```
[로컬] 브라우저 → Vite :5173 → Express :3000 → PostgreSQL(Docker) :5432 ← Adminer :8080
[배포] 브라우저 → Vercel(화면) / 브라우저 → Render(Express) → Neon(PostgreSQL)
```

| 서비스 | 설정 |
|---|---|
| Neon | DB. 접속 문자열은 Render 환경변수와 로컬 `.env.cloud.local`에만 |
| Render | Root `apps/server`, Build `npm ci`, Start `npm run start:cloud`(마이그레이션 후 시작), `DATABASE_URL`, `ALLOWED_ORIGIN` |
| Vercel | Root `apps/web`, Vite, `VITE_API_URL` |

## 수용 기준

- [ ] AC-1: Render `/health`가 `ok:true`·배포 커밋, `/db-check`가 `location:"Neon"`·`schemaReady:true`.
- [ ] AC-2: Vercel 주소를 PC에서 열어 4개 언어 중 하나로 라운드를 끝내면 랭킹에 나오고, Neon `plays`에 행이 생긴다.
- [ ] AC-3: 다른 기기(휴대폰)에서 같은 주소의 랭킹·모두의 기호 통계가 보인다.
- [ ] AC-4: 허용하지 않은 출처의 기록 요청에 CORS 허용 헤더가 없다.
- [ ] AC-5: 15분 이상 쉰 뒤 접속하면 상태 줄에 "서버 깨우는 중"이 보이고 1분 안팎에 정상.
- [ ] AC-6: 빌드 결과에 DB 접속 문자열이 없다.

## 진행 기록

- 2026-11-30 GitHub `gkstkddlf123-del/code-typing`에 첫 push (000~003)
- 2026-12-01 Neon 프로젝트(`long-water-75249717`)에 `neon init` — `neon.ts`, 루트 `package.json`에 `@neon/config`·`@neon/env`, `.gitignore`에 `.neon` 추가. AI 작업 환경은 Neon API에 접속할 수 없어(egress 차단) `neon login`·`neon deploy`는 본인 맥에서 실행해야 함
- 연결 방식 결정 (Neon 안내 기준): 서버는 계속 켜져 있는 Node(Render) → 기존 `pg` 풀 + 풀링 연결 `DATABASE_URL`. 마이그레이션은 직접 연결 `DATABASE_URL_UNPOOLED`를 우선 사용하도록 `migrate.js` 수정
- 추가 명령: `db:migrate:neon`, `db:check:neon`, `start:neon`(3001), `verify-api.js`

- 2026-12-01 Render 배포 `https://code-typing-api.onrender.com` (Root `apps/server`, `npm ci`, `npm run start:cloud`, Singapore, Free, 환경변수 `DATABASE_URL`(Neon 풀링)·`ALLOWED_ORIGIN`(임시 `http://localhost:5173`))
- 2026-12-01 Vercel 배포 `https://code-typing-puce.vercel.app` (Root `apps/web`, Vite, `VITE_API_URL=https://code-typing-api.onrender.com`). Render `ALLOWED_ORIGIN`을 `https://code-typing-puce.vercel.app,http://localhost:5173`으로 변경
- 주의: 설정 화면 캡처에 DB 비밀번호 앞부분이 보였음 → 2026-12-01 Neon `neondb_owner` 비밀번호 재설정, Render `DATABASE_URL` 교체 완료 (본인)

## 결과

| 기준 | 결과 | 근거 |
| --- | --- | --- |
| AC-1 | **통과** (2026-12-01, 본인 브라우저) | `/health` → `ok:true`, `release:"003-my-records"`, `commit:"50ea6b5e…"` / `/db-check` → `location:"Neon"`, `host:"ep-restless-mud-…-pooler….neon.tech"`, `schemaReady:true` |
| AC-2 | **통과** (2026-12-01, 본인) | Vercel `https://code-typing-puce.vercel.app`에서 한 판 진행·저장·랭킹 "잘 된다" |
| AC-3 | **통과** (2026-12-01, 본인 휴대폰) | 같은 주소에서 랭킹이 보임 |
| AC-4 | **통과** (2026-12-01, 본인 맥 curl) | `Origin: https://example.com` → `access-control-allow-origin` 없음 / `Origin: https://code-typing-puce.vercel.app` → `access-control-allow-origin: https://code-typing-puce.vercel.app` |
| AC-5 | **통과** (2026-12-01, 본인) | 15분 넘게 쉰 뒤 접속 → 상태 줄 "서버 깨우는 중" → "응답함 (17.8초)" |
| AC-6 | 통과 (AI 로컬 빌드) | `npm run build` 결과에 DB 접속 문자열 없음. 화면에는 `VITE_API_URL`(서버 주소)만 들어감 |

AI 작업 환경은 `onrender.com` 접속이 막혀(403) 배포 서버를 직접 호출하지 못했다. 본인이 브라우저로 연 응답을 근거로 기록함.
