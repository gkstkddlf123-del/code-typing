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
