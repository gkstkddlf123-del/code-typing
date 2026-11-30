# 화면 (React + Vite)

`npm run dev`(루트에서 `npm run web`) → http://localhost:5173. 서버 주소는 `.env.development`(로컬) / Vercel 환경변수 `VITE_API_URL`(배포).

| 파일 | 역할 |
| --- | --- |
| `src/App.jsx` | 화면 전환(시작·타이핑·결과)과 서버 요청 |
| `src/SetupView.jsx` · `TypingView.jsx` · `ResultView.jsx` | 시작 · 따라 치기 · 결과 화면 |
| `src/typing.js` | 따라 치기 규칙·결과 계산(순수 함수, `npm test`) |
| `src/rules.js` | 닉네임·언어 규칙 (서버 `rules.js`와 같게) |
| `src/RankingList.jsx` | 언어별 랭킹 |
| `src/RecordsView.jsx` | 내 기록·자주 틀리는 기호(나/모두) |
| `src/StatusBar.jsx` | 하단 연결 상태 줄 (deploy-lab 제공, 지우지 않음) |
| `src/api.js` | 서버 주소와 요청 함수 |
