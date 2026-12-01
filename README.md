# 코드 손풀기 — 코드 기호 타자 연습 게임

괄호·중괄호·세미콜론을 자주 틀려 실습 시간에 코드를 다 못 치는 대학생을 위해, 실제 수업 수준의 코드(Python·C·Java·JavaScript)를 따라 치며 연습하고, 자주 틀리는 기호를 숫자로 보여 주는 게임.

- 기획: [PRD](context/inputs/prd.md) · 스펙: [context/features/](context/features/) · 목록: [new-feature-list](context/new-feature-list.md)
- 배포 URL: **https://code-typing-puce.vercel.app** (서버 https://code-typing-api.onrender.com, DB Neon)

## 구조

```
브라우저 ──API 요청──▶ Node 서버 ──SQL──▶ PostgreSQL ◀── Adminer
apps/web :5173         apps/server :3000   Docker :5432     Docker :8080   (내 컴퓨터)
Vercel                 Render              Neon                            (배포)
```

```
code-typing/
├── apps/web/        화면 (React + Vite)
├── apps/server/     API 서버 (Express + pg), migrations/
├── context/         PRD·스펙·현재 작업 (스펙 주도 개발 기록)
├── docker-compose.yml, DOCKER.md   로컬 DB·Adminer (수업 deploy-lab 기반)
└── CLAUDE.md / AGENTS.md           AI 작업 지침
```

## 로컬 실행

Node 22.12 이상, Docker Desktop 실행. 모든 명령은 이 폴더에서.

```bash
npm install --prefix apps/server && npm install --prefix apps/web
docker compose up -d --wait
cp -n apps/server/.env.example apps/server/.env
npm run migrate
npm run server     # 새 터미널
npm run web        # 새 터미널 → http://localhost:5173
```

Adminer `http://localhost:8080`: PostgreSQL / 서버 `db` / `lab` / `lab-local-only` / DB `codetyping`

| 명령 | 하는 일 |
|---|---|
| `npm run web` / `npm run server` | 화면 5173 / 서버 3000 |
| `npm run migrate` | 아직 적용 안 된 마이그레이션 적용 |
| `npm run new-migration -- 이름` | 새 마이그레이션 SQL 만들기 |
| `npm test --prefix apps/server` | 서버 시험 |

다른 프로젝트(sdd-dev, deploy-lab)의 DB 컨테이너가 켜져 있으면 5432·8080 포트가 겹친다. 그 폴더에서 `docker compose stop` 후 실행한다.

비밀값은 `.env`·`.env.cloud.local`에만 두고 Git에 올리지 않는다. 이 프로젝트는 수업용 SDD 템플릿(sdd-dev)과 실습 키트(deploy-lab)를 바탕으로 했다.
