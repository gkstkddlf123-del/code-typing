# 현재 기능: 004 외부 배포

## 상태

검토 중 — 000~004 구현·배포 완료. 남은 확인: 004 AC-3~5(휴대폰·CORS·깨우기), 003 본인 확인, 제출 문서 `[본인 작성]` 칸

## 스펙

`context/features/004-deploy-spec.md` (선행: 001~003)

## 목표

외부 URL(https://code-typing-puce.vercel.app)에서 게임·저장·랭킹·내 기록이 동작한다.

## 작업 기준점

새 저장소(`git init`, 커밋 없음). 템플릿은 sdd-dev 커밋 `5a8c52c`에서 복사.

## 검증 결과

000~003 스펙 '결과' 표 참고. 003: AC-1~6 AI 로컬 통과, 본인 미검증. 002: AI 통과, 본인 실행 확인.
- 001: AC-1~9 AI 로컬 통과, 본인 직접 한 판 실행(문제 보고 없음).
- 001 확인 중 막힌 점: `localhost:5173` ERR_CONNECTION_REFUSED — 화면 터미널이 꺼져 있었음, `npm run web` 재실행으로 해결.
- 000: AC-1~5 AI 로컬 통과. 본인 PC: AC-1 통과(상태 줄 정상), AC-2~5 미검증.
- 막힌 점: 처음 `docker compose up`에서 `failed to connect to the docker API ... docker.sock` — Docker Desktop이 꺼져 있었음. 켜고 Running 확인 후 재실행해 해결.

- 004: 배포 URL https://code-typing-puce.vercel.app — AC-1(서버·Neon), AC-2(배포에서 한 판·저장) 본인 확인 통과

## 막힌 점 기록

- 2026-11-30 서버 터미널에서 Ctrl+C를 눌러도 `^C^C`만 찍히고 서버가 꺼지지 않음 (맥, `npm run server` = `node --watch`). 작업 공간(리눅스)에서는 같은 상황을 재현하지 못해 원인은 확정하지 못함. 서버 종료 처리가 연결이 닫히기를 기다리며 끝나지 않는 경우를 의심.
  - 조치: 종료 처리를 고침 — 남은 연결을 정리하고 3초 안에 안 끝나면 강제 종료, 두 번째 Ctrl+C는 즉시 종료 (`apps/server/index.js`)
  - 당장 해결: 멈춘 터미널을 휴지통 아이콘으로 닫고 새 터미널에서 다시 실행
  - 재확인: 하지 않음 (남은 확인)

## 다음 행동

제출 문서 `docs/final/`의 `[본인 작성]` 칸 채우기 → 영상 녹화 때 004 AC-3·5 확인 → 문서 커밋·push

## 완료 이력

아직 완료한 기능이 없다.
