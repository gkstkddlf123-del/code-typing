# 로컬 개발

실행 순서는 [README](../README.md#로컬-실행), Docker 설명·문제 해결은 [DOCKER.md](../DOCKER.md)를 따른다.

## 검증

1. 서버 시험: `npm test --prefix apps/server`
2. 직접 API 요청: `curl` 또는 브라우저 주소창으로 응답 상태·본문 확인
3. 화면: 수용 기준의 사용자 흐름을 브라우저에서 직접 수행, 하단 상태 줄 확인, 개발자 도구 콘솔 오류 확인
4. DB: Adminer 또는 `npm run db:check --prefix apps/server`로 행 확인

실행하지 못한 확인은 미검증으로 기록한다. 로컬 결과와 배포 결과를 구분한다.
