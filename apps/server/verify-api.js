// 서버를 거쳐 DB까지 끝까지 동작하는지 확인하는 스크립트 (화면을 거치지 않는 직접 API 요청).
// 사용: node verify-api.js http://localhost:3001        (로컬 서버 → Neon)
//       node verify-api.js https://○○.onrender.com      (배포 서버)
// 주의: 실제 DB에 라운드 1개와 기록 1개(닉네임 '배포검증')를 추가한다. 랭킹에 보인다.
import { randomUUID } from 'node:crypto'
const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/+$/, '')
const CID = randomUUID()
const isSymbol = ch => /[\x21-\x7e]/.test(ch) && !/[A-Za-z0-9]/.test(ch)
const out = []
const check = (name, ok, note = '') => { out.push(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${note}`); return ok }

async function call(path, body, { id = true } = {}) {
  const res = await fetch(BASE + path, {
    method: body ? 'POST' : 'GET',
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(id ? { 'X-Client-Id': CID } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(90000),
  })
  return { status: res.status, body: await res.json().catch(() => null) }
}

const h = await call('/health', null, { id: false })
check('서버 /health', h.body?.ok === true, `release=${h.body?.release} commit=${h.body?.commit}`)
const d = await call('/db-check', null, { id: false })
check('DB /db-check', d.body?.ok === true && d.body?.schemaReady === true, `location=${d.body?.location} host=${d.body?.host} schemaReady=${d.body?.schemaReady}`)

const r = await call('/api/rounds', { nickname: '배포검증', language: 'python' })
if (check('라운드 시작 (DB에서 코드 조각 3개)', r.status === 201 && r.body?.snippets?.length === 3, `status=${r.status}`)) {
  const text = r.body.snippets.map(s => s.code).join('')
  const sym = [...text].find(isSymbol)
  const durationMs = Math.ceil((text.length * 60000) / 500) // 분당 500타로 친 것처럼 (1000 상한 아래)
  console.log(`  ${text.length}글자, 서버 시간 검사를 통과하려고 ${Math.round(durationMs / 1000)}초 기다립니다…`)
  await new Promise(res => setTimeout(res, durationMs))
  const f = await call(`/api/rounds/${r.body.roundId}/finish`, { durationMs, mistakes: 1, symbolMistakes: { [sym]: 1 } })
  check('라운드 완료 → 기록 저장', f.status === 200 && f.body?.play?.chars === text.length, `status=${f.status} score=${f.body?.play?.score} rank=${f.body?.rank} ${f.body?.error || ''}`)
  const again = await call(`/api/rounds/${r.body.roundId}/finish`, { durationMs, mistakes: 1, symbolMistakes: { [sym]: 1 } })
  check('같은 라운드 두 번째 저장 거절 (409)', again.status === 409, `status=${again.status}`)
  const rk = await call('/api/rankings?lang=python', null, { id: false })
  check('랭킹 조회에 반영', rk.status === 200 && rk.body.rankings.some(x => x.nickname === '배포검증'), `rows=${rk.body?.rankings?.length}`)
  const me = await call('/api/me/plays')
  check('내 기록 조회 (같은 익명 ID)', me.status === 200 && me.body.plays.length === 1, `plays=${me.body?.plays?.length}`)
  const st = await call('/api/symbol-stats', null, { id: false })
  check('모두의 기호 통계 조회', st.status === 200 && st.body.plays >= 1, `plays=${st.body?.plays} players=${st.body?.players}`)
}
const bad = await call('/api/rounds', { nickname: 'x', language: 'python' })
check('잘못된 닉네임 거절 (400)', bad.status === 400, `status=${bad.status}`)

console.log(out.join('\n'))
console.log(`\n시험용 익명 ID: ${CID} (닉네임 '배포검증')`)
process.exitCode = out.some(l => l.startsWith('FAIL')) ? 1 : 0
