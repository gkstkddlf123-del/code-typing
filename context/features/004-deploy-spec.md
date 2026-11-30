# 004 외부 배포

## 식별자와 상태

- 스펙 ID: 004-deploy
- 상태: 초안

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

## 결과

미검증
