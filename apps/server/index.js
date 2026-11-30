import express from 'express'
import { makePool, dbInfo, dbError } from './db.js'
import { RELEASE, RULES, LIMITS, isUuid, validateNickname, validateLanguage, validateFinish, rankSymbols, symbolTrend } from './rules.js'
const app = express()
const pool = makePool()
const info = dbInfo()
const PORT = Number(process.env.PORT || 3000)
const origins = (process.env.ALLOWED_ORIGIN || 'http://localhost:5173').split(',').map(x => x.trim().replace(/\/+$/, ''))
const startedAt = new Date().toISOString()

app.disable('x-powered-by')

// CORS: 공개 확인 경로는 *, 나머지 API는 허용한 화면 주소만. CORS는 인증이 아니다.
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (['/health', '/db-check', '/api/rankings', '/api/symbol-stats'].includes(req.path)) res.set('Access-Control-Allow-Origin', '*')
  else if (origins.includes(req.get('Origin'))) {
    res.set('Access-Control-Allow-Origin', req.get('Origin'))
    res.set('Vary', 'Origin')
    res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.set('Access-Control-Allow-Headers', 'Content-Type, X-Client-Id')
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})
app.use(express.json({ limit: '8kb' }))

app.get('/health', (req, res) => res.json({
  ok: true, release: RELEASE, rules: { ...RULES, ...LIMITS }, commit: process.env.RENDER_GIT_COMMIT || process.env.LAB_COMMIT || null, startedAt
}))

app.get('/db-check', async (req, res) => {
  try {
    if (!pool) throw Error('설정 없음')
    await pool.query('SELECT 1')
    const schema = await pool.query("SELECT to_regclass('public.snippets') IS NOT NULL AND to_regclass('public.rounds') IS NOT NULL AND to_regclass('public.plays') IS NOT NULL AS ready")
    res.json({ ok: true, location: info.location, host: info.host, schemaReady: schema.rows[0].ready })
  } catch (e) { res.status(503).json({ ok: false, location: info.location, reason: dbError(e) }) }
})

// 브라우저 익명 ID. 인증이 아니라 "내 기록" 구분용이다.
function clientId(req, res) {
  const id = req.get('X-Client-Id')
  if (!isUuid(id)) { res.status(400).json({ error: '익명 ID(X-Client-Id)가 없거나 형식이 틀렸습니다' }); return null }
  return id.toLowerCase()
}

// 001: 라운드 시작 — 언어에서 서로 다른 조각 3개를 무작위로 골라 라운드를 기록한다
app.post('/api/rounds', async (req, res) => {
  const cid = clientId(req, res); if (!cid) return
  const nick = validateNickname(req.body?.nickname)
  if (nick.error) return res.status(400).json({ error: nick.error })
  const lang = validateLanguage(req.body?.language)
  if (lang.error) return res.status(400).json({ error: lang.error })
  try {
    if (!pool) throw Error('설정 없음')
    const s = await pool.query('SELECT id, code FROM snippets WHERE language=$1 ORDER BY random() LIMIT $2', [lang.value, RULES.snippetsPerRound])
    if (s.rowCount < RULES.snippetsPerRound) return res.status(503).json({ error: '코드 조각이 부족합니다. 마이그레이션을 확인하세요' })
    const r = await pool.query(
      'INSERT INTO rounds(client_id, nickname, language, snippet_ids) VALUES($1,$2,$3,$4) RETURNING id',
      [cid, nick.value, lang.value, s.rows.map(x => x.id)])
    res.status(201).json({ roundId: r.rows[0].id, language: lang.value, snippets: s.rows })
  } catch (e) { res.status(503).json({ error: dbError(e) }) }
})

// 002: 라운드 완료 — 서버가 글자 수·기호 등장 수·점수를 직접 계산해 저장한다
app.post('/api/rounds/:id/finish', async (req, res) => {
  const cid = clientId(req, res); if (!cid) return
  if (!isUuid(req.params.id)) return res.status(404).json({ error: '라운드를 찾을 수 없습니다' })
  let client
  try {
    if (!pool) throw Error('설정 없음')
    client = await pool.connect()
    await client.query('BEGIN')
    const r = await client.query(
      `SELECT nickname, language, snippet_ids, finished_at, (extract(epoch FROM now() - started_at) * 1000)::bigint AS elapsed
       FROM rounds WHERE id=$1 AND client_id=$2 FOR UPDATE`, [req.params.id, cid])
    if (!r.rowCount) { await client.query('ROLLBACK'); return res.status(404).json({ error: '라운드를 찾을 수 없습니다' }) }
    const round = r.rows[0]
    if (round.finished_at) { await client.query('ROLLBACK'); return res.status(409).json({ error: '이미 저장한 라운드입니다' }) }
    const sn = await client.query('SELECT id, code FROM snippets WHERE id = ANY($1)', [round.snippet_ids])
    const v = validateFinish(req.body, { codes: sn.rows.map(x => x.code), serverElapsedMs: Number(round.elapsed) })
    if (v.error) { await client.query('ROLLBACK'); return res.status(400).json({ error: v.error }) }
    const prev = await client.query('SELECT max(score) AS best FROM plays WHERE client_id=$1 AND language=$2', [cid, round.language])
    const p = await client.query(
      `INSERT INTO plays(round_id, client_id, nickname, language, chars, mistakes, duration_ms, cpm, accuracy, score)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
      [req.params.id, cid, round.nickname, round.language, v.chars, v.mistakes, v.durationMs, v.cpm, v.accuracy, v.score])
    for (const s of v.symbols) {
      await client.query('INSERT INTO play_symbols(play_id, symbol, total, errors) VALUES($1,$2,$3,$4)', [p.rows[0].id, s.symbol, s.total, s.errors])
    }
    await client.query('UPDATE rounds SET finished_at = now() WHERE id=$1', [req.params.id])
    // 이번 점수의 순위: 다른 닉네임 최고 점수 중 이보다 높은 것의 수 + 1
    const rank = await client.query(
      `SELECT count(*)::int + 1 AS rank FROM (
         SELECT nickname, max(score) AS best FROM plays WHERE language=$1 AND nickname <> $2 GROUP BY nickname
       ) t WHERE best > $3`, [round.language, round.nickname, v.score])
    await client.query('COMMIT')
    const previous = prev.rows[0].best === null ? null : Number(prev.rows[0].best)
    res.json({
      play: { chars: v.chars, mistakes: v.mistakes, durationMs: v.durationMs, cpm: v.cpm, accuracy: v.accuracy, score: v.score },
      rank: rank.rows[0].rank,
      best: { previous, isNew: previous === null || v.score > previous },
    })
  } catch (e) {
    if (client) await client.query('ROLLBACK').catch(() => {})
    res.status(503).json({ error: dbError(e) })
  } finally { client?.release() }
})

// 002: 언어별 랭킹 — 닉네임별 최고 점수 상위 20 (공개)
app.get('/api/rankings', async (req, res) => {
  const lang = validateLanguage(req.query.lang)
  if (lang.error) return res.status(400).json({ error: lang.error })
  try {
    if (!pool) throw Error('설정 없음')
    const r = await pool.query(
      `SELECT nickname, score, cpm, accuracy::float AS accuracy, created_at AS "playedAt" FROM (
         SELECT DISTINCT ON (nickname) nickname, score, cpm, accuracy, created_at
         FROM plays WHERE language=$1 ORDER BY nickname, score DESC, created_at ASC
       ) t ORDER BY score DESC, "playedAt" ASC LIMIT 20`, [lang.value])
    res.json({ language: lang.value, rankings: r.rows.map((x, i) => ({ rank: i + 1, ...x })) })
  } catch (e) { res.status(503).json({ error: dbError(e) }) }
})

// 003: 내 기록 — 이 브라우저(익명 ID)의 최근 20판, 자주 틀리는 기호, 첫 판 대비 변화
app.get('/api/me/plays', async (req, res) => {
  const cid = clientId(req, res); if (!cid) return
  try {
    if (!pool) throw Error('설정 없음')
    const [plays, syms, per] = await Promise.all([
      pool.query(`SELECT id::text, nickname, language, cpm, accuracy::float AS accuracy, score, mistakes,
                         duration_ms AS "durationMs", created_at AS "playedAt"
                  FROM plays WHERE client_id=$1 ORDER BY created_at DESC LIMIT 20`, [cid]),
      pool.query(`SELECT s.symbol, sum(s.total)::int AS total, sum(s.errors)::int AS errors
                  FROM play_symbols s JOIN plays p ON p.id = s.play_id
                  WHERE p.client_id=$1 GROUP BY s.symbol`, [cid]),
      pool.query(`SELECT sum(s.total)::int AS total, sum(s.errors)::int AS errors
                  FROM plays p JOIN play_symbols s ON s.play_id = p.id
                  WHERE p.client_id=$1 GROUP BY p.id, p.created_at ORDER BY p.created_at`, [cid]),
    ])
    res.json({ plays: plays.rows, symbols: rankSymbols(syms.rows), trend: symbolTrend(per.rows) })
  } catch (e) { res.status(503).json({ error: dbError(e) }) }
})

// 003: 모두가 자주 틀리는 기호 (공개, 닉네임·익명 ID 없음)
app.get('/api/symbol-stats', async (req, res) => {
  try {
    if (!pool) throw Error('설정 없음')
    const r = await pool.query(`SELECT symbol, sum(total)::int AS total, sum(errors)::int AS errors FROM play_symbols GROUP BY symbol`)
    const p = await pool.query('SELECT count(*)::int AS plays, count(DISTINCT client_id)::int AS players FROM plays')
    res.json({ symbols: rankSymbols(r.rows), plays: p.rows[0].plays, players: p.rows[0].players })
  } catch (e) { res.status(503).json({ error: dbError(e) }) }
})

app.use((req, res) => res.status(404).json({ error: '없는 경로', available: ['/health', '/db-check', '/api/rounds', '/api/rounds/:id/finish', '/api/rankings', '/api/me/plays', '/api/symbol-stats'] }))
app.use((e, req, res, next) => res.status(e.status === 413 ? 413 : 400).json({ error: 'JSON 형식 또는 요청 크기를 확인하세요' }))

const server = app.listen(PORT, '0.0.0.0', () => console.log(`[서버] ${PORT} / DB: ${info.location} / 스키마는 db:migrate로 적용`))
// 종료(Ctrl+C): 브라우저가 열어 둔 keep-alive 연결 때문에 close가 끝나지 않을 수 있어
// 연결을 정리하고, 3초 안에 안 끝나면 강제 종료한다. 두 번째 Ctrl+C는 바로 종료한다.
let stopping = false
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => {
  if (stopping) process.exit(0)
  stopping = true
  server.close(async () => { await pool?.end().catch(() => {}); process.exit(0) })
  server.closeIdleConnections()
  setTimeout(() => { server.closeAllConnections(); process.exit(0) }, 3000).unref()
})
