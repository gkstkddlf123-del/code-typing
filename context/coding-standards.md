# 코딩 규칙

경로는 프로젝트 루트 기준. 화면 `apps/web`(React+Vite), 서버 `apps/server`(Express+pg), DB PostgreSQL. ORM·새 프레임워크·UI 라이브러리를 추가하지 않는다.

## 화면 (apps/web)

- 의미에 맞는 요소(`<main>`, `<section>`, `<form>`, `<button>`)를 쓰고 입력에는 `<label>`을 연결한다. 결과·오류 안내 영역에는 `role="status"` 또는 `aria-live`.
- 서버 주소는 `src/api.js`에서만 정한다. `VITE_` 값에는 비밀값을 두지 않는다.
- 사용자 입력(닉네임 등)은 JSX 텍스트로만 넣는다. `dangerouslySetInnerHTML`을 쓰지 않는다.
- 계산 규칙은 `src/` 안 순수 함수로 분리해 화면 컴포넌트에서 다시 구현하지 않는다. 최종 계산·검증은 서버가 한다.
- 브라우저 저장소(localStorage)는 익명 ID 같은 편의 값에만 쓴다. 기록 저장을 대신하지 않는다.
- 색·여백은 `src/index.css`의 `:root` 변수로 정한다. 375px 폭에서 가로 스크롤이 없어야 한다.
- 하단 상태 줄(`StatusBar.jsx`)은 지우지 않는다.

## 서버 (apps/server)

- 모든 입력을 서버에서 다시 검증하고 SQL은 매개변수(`$1`)만 쓴다.
- `/health`·`/db-check`는 비밀값을 돌려주지 않는다. CORS는 인증이 아니다.
- 오류 응답은 `{ error: "사용자에게 보일 문장" }`. 검증 실패 400, 없음 404, 중복 409, DB 실패 503.
- 여러 표를 함께 바꾸는 작업은 트랜잭션으로 묶는다.

## DB

- 구조 변경은 `npm run new-migration -- 이름` → SQL 작성 → `npm run migrate`. 적용한 파일은 고치지 않는다.
- 값 규칙은 서버 검증과 함께 `CHECK` 제약으로도 둔다.

## 검증

서버 `npm test`, 직접 API 요청, 브라우저 화면 흐름, DB 행 확인을 수용 기준별로 기록한다. 실행하지 못한 확인은 미검증으로 쓴다.
