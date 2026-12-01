# 기능 스펙 목록

원본: `context/inputs/prd.md` v1 (코드 손풀기). 상세는 [spec-plan.md](spec-plan.md).

| 순서 | 스펙 ID | 기능 | 스펙 | 선행 | 상태 |
| --- | --- | --- | --- | --- | --- |
| 0 | 000-project-bootstrap | 화면·서버·DB 기반, 코드 조각 | [000](features/000-project-bootstrap.md) | 없음 | 검토 중(AI 통과, 본인 AC-1 통과) |
| 1 | 001-typing-round | 코드 따라 치기 라운드 | [001](features/001-typing-round-spec.md) | 000 | 검토 중(AI 통과, 본인 한 판 실행) |
| 2 | 002-save-ranking | 기록 저장·언어별 랭킹 | [002](features/002-save-ranking-spec.md) | 001 | 검토 중(AI 통과, 본인 실행 확인) |
| 3 | 003-my-records | 내 기록·자주 틀리는 기호 | [003](features/003-my-records-spec.md) | 002 | 검토 중(AI 통과, 본인 확인 대기) |
| 4 | 004-deploy | 외부 배포 | [004](features/004-deploy-spec.md) | 001~003 | 검토 중(배포 완료, AC-1~5 본인 확인) |
