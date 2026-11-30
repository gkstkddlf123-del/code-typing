// 입력 규칙. 화면 apps/web/src/rules.js와 같은 값을 유지한다. 최종 판단은 서버.
export const LANGUAGES = Object.freeze(['python', 'c', 'java', 'javascript'])
export const RULES = Object.freeze({ nicknameMin: 2, nicknameMax: 12, snippetsPerRound: 3 })
export const RELEASE = '003-my-records'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
export const isUuid = v => typeof v === 'string' && UUID.test(v)

export function validateNickname(value) {
  if (typeof value !== 'string') return { error: '닉네임은 문자열이어야 합니다' }
  const text = value.trim()
  if (text.length < RULES.nicknameMin || text.length > RULES.nicknameMax) {
    return { error: `닉네임은 ${RULES.nicknameMin}~${RULES.nicknameMax}자로 입력하세요` }
  }
  return { value: text }
}

export function validateLanguage(value) {
  return LANGUAGES.includes(value) ? { value } : { error: '언어는 python·c·java·javascript 중 하나여야 합니다' }
}

// ── 002: 결과 계산과 검증 (화면 apps/web/src/typing.js와 같은 식) ──
export const LIMITS = Object.freeze({ maxCpm: 1000, clockSlackMs: 2000, maxMistakes: 5000 })

// 기호: 영문자·숫자·공백·줄바꿈을 뺀 출력 가능한 글자
export const isSymbol = ch => typeof ch === 'string' && ch.length === 1 && /[\x21-\x7e]/.test(ch) && !/[A-Za-z0-9]/.test(ch)

// 조각 코드에서 기호별 등장 수를 센다 (글자 수·등장 수는 서버가 직접 계산)
export function countSymbols(codes) {
  const totals = {}
  for (const code of codes) for (const ch of code) if (isSymbol(ch)) totals[ch] = (totals[ch] || 0) + 1
  return totals
}

const round1 = x => Math.round(x * 10) / 10
export function computeScore(chars, mistakes, ms) {
  const cpm = Math.round(chars / (ms / 60000))
  const accuracy = round1((chars / (chars + mistakes)) * 100)
  return { cpm, accuracy, score: Math.round((cpm * accuracy) / 100) }
}

// 완료 요청 검증. serverElapsedMs = 라운드 시작부터 지금까지 서버가 잰 시간
export function validateFinish(body, { codes, serverElapsedMs }) {
  const { durationMs, mistakes, symbolMistakes } = body || {}
  if (!Number.isInteger(durationMs) || durationMs <= 0) return { error: '걸린 시간(durationMs)은 양의 정수여야 합니다' }
  if (!Number.isInteger(mistakes) || mistakes < 0 || mistakes > LIMITS.maxMistakes) return { error: '오타 수(mistakes)가 올바르지 않습니다' }
  if (!symbolMistakes || typeof symbolMistakes !== 'object' || Array.isArray(symbolMistakes)) return { error: 'symbolMistakes는 객체여야 합니다' }
  const totals = countSymbols(codes)
  let sum = 0
  for (const [sym, n] of Object.entries(symbolMistakes)) {
    if (!(sym in totals)) return { error: `이번 코드에 없는 기호입니다: ${sym}` }
    if (!Number.isInteger(n) || n < 0) return { error: `기호 오타 수가 올바르지 않습니다: ${sym}` }
    sum += n
  }
  if (sum > mistakes) return { error: '기호별 오타 합이 전체 오타 수보다 큽니다' }
  if (durationMs > serverElapsedMs + LIMITS.clockSlackMs) return { error: '걸린 시간이 서버가 잰 시간보다 깁니다' }
  const chars = codes.reduce((n, c) => n + c.length, 0)
  const s = computeScore(chars, mistakes, durationMs)
  if (s.cpm > LIMITS.maxCpm) return { error: `타수가 ${LIMITS.maxCpm}을 넘는 기록은 저장하지 않습니다` }
  const symbols = Object.entries(totals).map(([symbol, total]) => ({ symbol, total, errors: symbolMistakes[symbol] || 0 }))
  return { chars, mistakes, durationMs, ...s, symbols }
}

// ── 003: 기호 오타율과 변화 ──
export const SYMBOL_STATS = Object.freeze({ minTotal: 10, top: 5, trendMinPlays: 3 })
const pct = (e, t) => (t > 0 ? Math.round((e / t) * 1000) / 10 : null)

// rows: [{symbol,total,errors}] (이미 합산된 값) → 등장 10회 이상·오타 1회 이상, 오타율 높은 순 상위 5
// 같은 오타율·오타 수면 기호 글자 코드 순 (정렬 기준을 환경에 따라 바뀌지 않게)
export function rankSymbols(rows, { minTotal = SYMBOL_STATS.minTotal, top = SYMBOL_STATS.top } = {}) {
  return rows
    .filter(r => r.total >= minTotal && r.errors > 0)
    .map(r => ({ symbol: r.symbol, total: r.total, errors: r.errors, rate: pct(r.errors, r.total) }))
    .sort((a, b) => b.rate - a.rate || b.errors - a.errors || (a.symbol < b.symbol ? -1 : a.symbol > b.symbol ? 1 : 0))
    .slice(0, top)
}

// perPlay: 오래된 순 [{total, errors}] (판별 기호 합계) → 첫 판 기호 오타율, 최근 3판 평균
export function symbolTrend(perPlay) {
  if (perPlay.length < SYMBOL_STATS.trendMinPlays) return null
  const rates = perPlay.map(p => (p.errors / p.total) * 100)
  const recent = rates.slice(-3)
  const r1 = x => Math.round(x * 10) / 10
  return { first: r1(rates[0]), recent3: r1(recent.reduce((a, b) => a + b, 0) / recent.length), plays: perPlay.length }
}
