// 001 따라 치기 규칙 — 화면 컴포넌트와 분리한 순수 함수. 같은 식을 서버(002)도 쓴다.

// 기호: 영문자·숫자·공백·줄바꿈을 뺀 출력 가능한 글자
export function isSymbol(ch) {
  return typeof ch === 'string' && ch.length === 1 && /[\x21-\x7e]/.test(ch) && !/[A-Za-z0-9]/.test(ch)
}

// 한글(자모·음절) 입력인지 — 한/영 상태 안내용
export function isHangul(key) {
  return typeof key === 'string' && /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/.test(key)
}

// 키보드 이벤트의 key → 입력한 글자. 글자가 아닌 키(Shift 등)는 null
export function keyToChar(key) {
  if (key === 'Enter') return '\n'
  if (key === 'Tab') return '\t'
  return typeof key === 'string' && key.length === 1 ? key : null
}

// Tab: 현재 위치부터 이어지는 공백을 최대 4칸 채운다. 공백이 아닌 위치면 0 (오타)
export function tabFill(code, pos) {
  let n = 0
  while (n < 4 && code[pos + n] === ' ') n++
  return n
}

// 한 번의 입력 판정 → { advance: 앞으로 갈 칸 수, mistake: 오타 여부 }
// 맞게 칠 때까지 멈춤: 틀리면 advance 0
export function judge(code, pos, ch) {
  if (pos >= code.length) return { advance: 0, mistake: false }
  if (ch === '\t') {
    const n = tabFill(code, pos)
    return n ? { advance: n, mistake: false } : { advance: 0, mistake: true }
  }
  return ch === code[pos] ? { advance: 1, mistake: false } : { advance: 0, mistake: true }
}

const round1 = x => Math.round(x * 10) / 10

// 결과 계산: chars=전체 글자 수, mistakes=오타 수, ms=걸린 시간, symbolMistakes={기호: 횟수}
export function summarize({ chars, mistakes, ms, symbolMistakes = {} }) {
  const minutes = Math.max(ms, 1) / 60000
  const cpm = Math.round(chars / minutes)
  const accuracy = chars + mistakes > 0 ? round1((chars / (chars + mistakes)) * 100) : 100
  const score = Math.round((cpm * accuracy) / 100)
  const symbols = Object.entries(symbolMistakes)
    .filter(([s, n]) => isSymbol(s) && n > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([symbol, count]) => ({ symbol, count }))
  return { cpm, accuracy, score, seconds: round1(ms / 1000), symbols }
}
