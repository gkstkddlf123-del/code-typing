# 스펙 주도 개발 작업 지침

이 폴더 안의 프로젝트 작업에 적용한다. 상위 저장소의 교육 자료를 앱 요구사항으로 해석하지 않는다.

작업 전에 다음 문서를 순서대로 읽는다.

1. `context/project-overview.md`
2. `context/coding-standards.md`
3. `context/ai-interaction.md`
4. `context/current-feature.md`

기술 스택은 **React+Vite 화면(`apps/web`) + Express+pg 서버(`apps/server`) + PostgreSQL**이다(PRD 5절, 000 스펙). 로컬 DB는 `docker-compose.yml`(PostgreSQL+Adminer), 배포는 Vercel(화면)·Render(서버)·Neon(DB). DB 구조 변경은 `npm run new-migration -- 이름`으로 새 파일을 만들고 `npm run migrate`로 적용하며 적용한 SQL은 고치지 않는다. ORM·새 프레임워크를 추가하지 않는다. 비밀값은 `.env`·`.env.cloud.local`에만 둔다. 실행 절차는 `README.md`.

이 폴더는 프로젝트 루트이며 AI 도구의 실행 위치다. 개발 소스는 `apps/web/`(화면)과 `apps/server/`(서버) 아래에 작성한다. 루트 `package.json`은 실행 명령 모음이다. 구조와 시작 순서는 `사용가이드.md`를 따른다.

PRD·유저 플로우·정책 등 여러 문서나 자료 폴더를 기능 스펙으로 나누는 요청에는 `.claude/skills/prd-to-specs/SKILL.md`를 따른다. 지정한 폴더의 하위 자료를 함께 읽고 자료 목록·읽기 상태·충돌을 기록한다. PRD는 필수가 아니다. Figma 링크가 있으면 MCP로 화면을 분석해 분해 근거로 사용한다. 분해 계획은 `context/spec-plan.md`, 개별 스펙은 `context/features/`에 기록하며 구현은 `feature` 흐름으로 이어간다.

서비스는 '코드 손풀기'(코드 기호 타자 연습 게임)다. 기준 PRD는 `context/inputs/prd.md`. 다른 서비스(월별 지출, 중고거래 체크리스트)의 기능·모델·완료 이력을 가져오지 않는다.

스펙은 `context/features/`, 조사 요청은 `context/research/`, 조사 결과는 `docs/`, 수정 기록은 `context/fixes/`에 둔다. 현재 작업과 누적 이력은 `context/current-feature.md`에서 관리한다.

검증은 `docs/local-development.md`를 따른다(서버 `npm test`, 직접 API 요청, 브라우저 화면, DB 행 확인). 실행하지 못한 검증은 미검증으로 보고한다.

답변·스펙·스킬 안내는 한국어로 작성한다. Git 작업은 `context/ai-interaction.md`를 따른다.
