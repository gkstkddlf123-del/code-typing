// 입력 규칙. 서버 apps/server/rules.js와 같은 값을 유지한다. 최종 판단은 서버.
export const RULES = Object.freeze({ nicknameMin: 2, nicknameMax: 12, snippetsPerRound: 3 })
export const LANGUAGES = Object.freeze([
  { key: 'python', label: 'Python' },
  { key: 'c', label: 'C' },
  { key: 'java', label: 'Java' },
  { key: 'javascript', label: 'JavaScript' },
])
export const languageLabel = key => LANGUAGES.find(l => l.key === key)?.label || key

export function checkNickname(value) {
  const text = String(value || '').trim()
  if (text.length < RULES.nicknameMin || text.length > RULES.nicknameMax) {
    return { error: `닉네임은 ${RULES.nicknameMin}~${RULES.nicknameMax}자로 입력하세요` }
  }
  return { value: text }
}
