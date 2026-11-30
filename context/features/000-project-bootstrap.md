# 000 화면·서버·DB 기반

## 상태

검토 중 — 구현·AI 로컬 검증 완료, 본인 PC 확인 대기. 템플릿 기본값(HTML 단일 파일)을 PRD 5절 구성으로 바꿨다(구현 전이라 기존 결정을 대체).

## 목표

수업 deploy-lab 구조로 화면(React+Vite)·서버(Express+pg)·DB(PostgreSQL)를 연결하고, 언어별 코드 조각을 DB에 넣는다.

## 범위

- `apps/web`: 첫 화면 뼈대와 하단 연결 상태 줄(`/health`, `/db-check`)
- `apps/server`: `/health`, `/db-check`, 마이그레이션 도구(`npm run migrate`, `new-migration`)
- `docker-compose.yml`: PostgreSQL 17 + Adminer (DB 이름 `codetyping`)
- 마이그레이션 `001_snippets.sql`: `snippets(id, language, code)` 표와 언어별 코드 조각 **각 10개 이상** (직접 작성한 짧은 수업 수준 코드, 3~8줄, 공백 4칸 들여쓰기, 탭 문자 없음, 줄 끝 공백 없음)

## 수용 기준

- [ ] AC-1: `docker compose up -d --wait` → `npm run migrate` → `npm run server` → `npm run web` 후 `http://localhost:5173` 상태 줄이 서버·DB 정상.
- [ ] AC-2: `npm run migrate` 두 번째 실행은 "이미 적용".
- [ ] AC-3: Adminer에서 `snippets`에 언어 4종 각각 10행 이상.
- [ ] AC-4: 모든 조각에 탭 문자·줄 끝 공백이 없고, ASCII 글자만 쓰며, 들여쓰기는 4칸 단위다 (DB 제약 + 서버 시험 `tests/snippets.test.js`).
- [ ] AC-5: `npm run build --prefix apps/web` 성공.

## 결과

2026-11-30 AI 로컬 검증 — 작업 공간(Node 22, PostgreSQL 16), Playwright. 본인 PC(Docker Desktop, PostgreSQL 17)는 AC-1 확인, 나머지는 미검증.

| 기준 | 로컬(AI) | 근거 | 본인 PC |
| --- | --- | --- | --- |
| AC-1 | 통과 | migrate → server → web, 상태 줄 '응답함'·'연결됨', 콘솔 오류 0 | **통과** (2026-11-30, 본인 맥 Docker Desktop: 상태 줄 서버 응답함·DB 연결됨) |
| AC-2 | 통과 | 두 번째 실행 '이미 적용: 001_snippets.sql' | 미검증 |
| AC-3 | 통과 | `db:check`: c 10, java 10, javascript 10, python 11 | 미검증 |
| AC-4 | 통과 | `npm test` 1/1, SQL로 탭·줄 끝 공백 0행 | 미검증 |
| AC-5 | 통과 | `npm run build` 성공, dist에 DB 문자열 없음, 375px 가로 스크롤 없음 | 미검증 |

코드 조각은 AI가 작성한 짧은 예제다. 수업 수준에 맞는지 본인이 읽어 보고 고칠 조각을 표시한다.
