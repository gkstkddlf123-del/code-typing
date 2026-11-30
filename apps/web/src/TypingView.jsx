import { useEffect, useRef, useState } from 'react'
import { languageLabel } from './rules.js'
import { isHangul, isSymbol, judge, keyToChar, summarize } from './typing.js'

export default function TypingView({ round, onFinish, onQuit }) {
  const snippets = round.snippets
  const total = snippets.reduce((n, s) => n + s.code.length, 0)
  const [idx, setIdx] = useState(0)      // 몇 번째 조각
  const [pos, setPos] = useState(0)      // 조각 안 현재 위치
  const [done, setDone] = useState(0)    // 앞 조각까지 친 글자 수
  const [mistakes, setMistakes] = useState(0)
  const [flash, setFlash] = useState(false)
  const [imeWarn, setImeWarn] = useState(false)
  const [now, setNow] = useState(Date.now())
  const st = useRef({ idx: 0, pos: 0, done: 0, mistakes: 0, startAt: null, symbolMistakes: {}, finished: false })
  const boxRef = useRef(null)

  useEffect(() => { boxRef.current?.focus() }, [])
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t) }, [])

  function onKeyDown(e) {
    const s = st.current
    if (s.finished || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.isComposing || e.key === 'Process' || isHangul(e.key)) {
      e.preventDefault(); setImeWarn(true); return // 한글 입력은 오타로 세지 않는다 (AC-5)
    }
    const ch = keyToChar(e.key)
    if (ch === null) return
    e.preventDefault() // 공백 스크롤·Tab 포커스 이동 막기
    setImeWarn(false)
    if (s.startAt === null) s.startAt = Date.now() // 타이머: 첫 키 입력부터
    const code = snippets[s.idx].code
    const r = judge(code, s.pos, ch)
    if (r.mistake) {
      s.mistakes += 1
      const expected = code[s.pos]
      if (isSymbol(expected)) s.symbolMistakes[expected] = (s.symbolMistakes[expected] || 0) + 1
      setMistakes(s.mistakes); setFlash(true); setTimeout(() => setFlash(false), 180)
      return
    }
    s.pos += r.advance
    if (s.pos >= code.length) {
      s.done += code.length
      if (s.idx + 1 >= snippets.length) {
        s.finished = true
        const ms = Date.now() - s.startAt
        onFinish({ ...summarize({ chars: total, mistakes: s.mistakes, ms, symbolMistakes: s.symbolMistakes }),
          chars: total, mistakes: s.mistakes, ms, symbolMistakes: { ...s.symbolMistakes } })
        return
      }
      s.idx += 1; s.pos = 0
    }
    setIdx(s.idx); setPos(s.pos); setDone(s.done)
  }

  const code = snippets[idx].code
  const typed = done + pos
  const elapsed = st.current.startAt ? now - st.current.startAt : 0
  const live = elapsed > 0 ? summarize({ chars: typed, mistakes, ms: elapsed }) : null

  return (
    <section className="card" aria-labelledby="typing-title">
      <div className="typing-head">
        <h2 id="typing-title">{languageLabel(round.language)} · {idx + 1} / {snippets.length}</h2>
        <div className="live" aria-live="off">
          <span>타수 <b data-live="cpm">{live ? live.cpm : 0}</b></span>
          <span>정확도 <b data-live="accuracy">{live ? live.accuracy : 100}</b>%</span>
          <span>오타 <b data-live="mistakes">{mistakes}</b></span>
        </div>
      </div>
      <div className="bar" aria-hidden="true"><span style={{ width: `${(typed / total) * 100}%` }} /></div>

      <div ref={boxRef} className={`code-box${flash ? ' flash' : ''}`} tabIndex={0} onKeyDown={onKeyDown}
        role="textbox" aria-label="여기를 누르고 아래 코드를 그대로 입력하세요" aria-readonly="true">
        <pre className="code">
          {[...code].map((c, i) => {
            const cls = i < pos ? 'done' : i === pos ? 'cur' : 'todo'
            if (c === '\n') return <span key={i} className={cls}>{i === pos ? '↵' : ''}{'\n'}</span>
            return <span key={i} className={cls}>{c}</span>
          })}
        </pre>
        <p className="focus-hint">코드 상자를 눌러야 입력돼요</p>
      </div>

      <p className="ime-warn" role="status" aria-live="polite">{imeWarn ? '한글이 입력되고 있어요. 한/영 키를 눌러 영문으로 바꿔 주세요.' : ''}</p>
      <div className="actions">
        <button type="button" onClick={onQuit}>그만하기</button>
      </div>
    </section>
  )
}
