import { useState } from 'react'
import { LANGUAGES, RULES, checkNickname } from './rules.js'

export default function SetupView({ nickname, language, onStart, start, onLanguage }) {
  const [nick, setNick] = useState(nickname)
  const [lang, setLang] = useState(language)
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    if (start.busy) return
    const n = checkNickname(nick)
    if (n.error) { setError(n.error); return }
    setError('')
    onStart(n.value, lang)
  }

  return (
    <section className="card" aria-labelledby="setup-title">
      <h2 id="setup-title">게임 시작</h2>
      <form onSubmit={submit} noValidate>
        <label htmlFor="nickname">닉네임</label>
        <input id="nickname" type="text" value={nick} maxLength={RULES.nicknameMax + 5} autoComplete="off"
          placeholder="랭킹에 보일 이름" onChange={e => setNick(e.target.value)} aria-describedby="nick-hint setup-error" />
        <p className="hint" id="nick-hint">{RULES.nicknameMin}~{RULES.nicknameMax}자 · 실명이나 학번 같은 개인정보는 쓰지 마세요</p>

        <fieldset className="mt16">
          <legend>언어</legend>
          <div className="lang-list">
            {LANGUAGES.map(l => (
              <label key={l.key} className="lang-choice">
                <input type="radio" name="language" value={l.key} checked={lang === l.key} onChange={() => { setLang(l.key); onLanguage?.(l.key) }} />
                <span>{l.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className="error" id="setup-error" role="status" aria-live="polite">{error || start.error}</p>
        <div className="actions">
          <button type="submit" className="primary" disabled={start.busy}>{start.busy ? '불러오는 중…' : start.error ? '다시 시도' : '시작'}</button>
        </div>
        <p className="hint">코드 조각 {RULES.snippetsPerRound}개를 끝까지 치면 한 판이에요. 틀리면 맞게 칠 때까지 다음 글자로 가지 않아요. 들여쓰기 공백도 직접 쳐요(Tab = 공백 최대 4칸). PC 키보드 기준이에요.</p>
      </form>
    </section>
  )
}
