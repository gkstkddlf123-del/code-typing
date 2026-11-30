# 애플리케이션 구조

```
[로컬] 브라우저 → Vite :5173 (apps/web) → Express :3000 (apps/server) → PostgreSQL(Docker) :5432
[배포] 브라우저 → Vercel (화면 파일) / 브라우저 → Render (Express) → Neon (PostgreSQL)
```

- 화면과 서버는 다른 출처다. 서버는 `ALLOWED_ORIGIN`의 화면 주소만 API 응답을 읽게 허용한다(CORS, 인증 아님).
- DB 구조는 `apps/server/migrations/`의 번호 순 SQL로만 바꾼다. 적용한 파일은 고치지 않는다.
- DB 접속 문자열은 서버 환경변수에만 있다. 화면에는 서버 주소(`VITE_API_URL`)만 들어간다.
- 점수·글자 수 같은 최종 계산과 입력 검증은 서버가 한다(002).
