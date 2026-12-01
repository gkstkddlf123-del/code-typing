# 서버 (Express + pg)

| 경로 | 설명 | 스펙 |
| --- | --- | --- |
| `GET /health` | 실행·배포 커밋 | 000 |
| `GET /db-check` | DB 접속·표 준비 | 000 |
| `POST /api/rounds` | 라운드 시작: 닉네임·언어 → 조각 3개 (`X-Client-Id` 필요) | 001 |
| `POST /api/rounds/:id/finish` | 라운드 완료: 걸린 시간·오타 → 서버가 점수 계산·저장, 순위·최고 기록 | 002 |
| `GET /api/rankings?lang=` | 언어별 랭킹 (닉네임별 최고 점수 상위 20, 공개) | 002 |
| `GET /api/me/plays` | 내 최근 20판·자주 틀리는 기호·첫 판 대비 변화 (`X-Client-Id`) | 003 |
| `GET /api/symbol-stats` | 모두가 자주 틀리는 기호 (공개) | 003 |

- `npm test` — 시험 (코드 조각 규칙 등)
- `npm run db:migrate` / `db:check` / `db:migrate:cloud`(`.env.cloud.local` 사용)

## Neon (배포 DB)

`npx neon@latest deploy`(또는 `neon env pull`)가 루트 `.env.local`에 `DATABASE_URL`(풀링)과 `DATABASE_URL_UNPOOLED`(직접)를 넣는다. 이 파일은 Git에 올라가지 않는다(`.env.*`).

- `npm run db:migrate:neon` — Neon에 마이그레이션 (직접 연결 `DATABASE_URL_UNPOOLED` 사용)
- `npm run db:check:neon` — Neon 표·코드 조각 수 확인
- `npm run start:neon` — 내 컴퓨터에서 Neon을 쓰는 서버를 3001번으로 실행 (로컬 Docker 서버 3000과 겹치지 않게)
- `node verify-api.js <서버 주소>` — 서버→DB 끝까지 확인 (기록 1개를 실제로 추가)

드라이버는 `pg`(node-postgres) 풀을 그대로 쓴다. Render는 계속 켜져 있는 Node 서버라 연결을 재사용하는 풀이 맞다(Neon 안내: 웹 앱은 풀링 연결, 마이그레이션은 직접 연결).
