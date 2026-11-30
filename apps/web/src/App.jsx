import { useState } from 'react'
import { api } from './api.js'
import SetupView from './SetupView.jsx'
import TypingView from './TypingView.jsx'
import ResultView from './ResultView.jsx'
import RankingList from './RankingList.jsx'
import RecordsView from './RecordsView.jsx'
import StatusBar from './StatusBar.jsx'

const NICK_KEY = 'code-typing.nickname'
const loadNick = () => { try { return localStorage.getItem(NICK_KEY) || '' } catch { return '' } }
const saveNick = v => { try { localStorage.setItem(NICK_KEY, v) } catch { /* 편의 기능 */ } }

export default function App() {
  const [view, setView] = useState('setup')
  const [nickname, setNickname] = useState(loadNick)
  const [language, setLanguage] = useState('python')
  const [round, setRound] = useState(null)   // { roundId, language, snippets }
  const [result, setResult] = useState(null) // summarize 결과 + 원자료
  const [start, setStart] = useState({ busy: false, error: '' })
  const [save, setSave] = useState({ status: 'idle' }) // idle | saving | saved | error
  const [rankKey, setRankKey] = useState(0)

  // 002: 결과 저장. 실패해도 결과는 화면에 남고 다시 저장할 수 있다 (AC-7)
  async function saveResult(r, roundId) {
    setSave({ status: 'saving' })
    try {
      const data = await api(`/api/rounds/${roundId}/finish`, {
        method: 'POST', body: { durationMs: r.ms, mistakes: r.mistakes, symbolMistakes: r.symbolMistakes },
      })
      setSave({ status: 'saved', rank: data.rank, best: data.best, play: data.play })
      setRankKey(k => k + 1)
    } catch (e) {
      if (e.status === 409) { setSave({ status: 'saved', already: true }); setRankKey(k => k + 1); return }
      setSave({ status: 'error', error: e.message, code: e.status })
    }
  }

  // 001 흐름 2: 서버가 라운드를 만들고 조각 3개를 준다
  async function startRound(nick, lang) {
    setStart({ busy: true, error: '' })
    try {
      const data = await api('/api/rounds', { method: 'POST', body: { nickname: nick, language: lang } })
      saveNick(nick); setNickname(nick); setLanguage(lang)
      setRound(data); setResult(null); setSave({ status: 'idle' }); setStart({ busy: false, error: '' })
      setView('typing')
    } catch (e) {
      setStart({ busy: false, error: `코드를 불러오지 못했어요 — ${e.message}` })
      setView('setup')
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="inner">
          <h1>코드 손풀기</h1>
          <p>괄호·중괄호·세미콜론까지, 실제 코드를 따라 치며 손을 푸는 타자 게임</p>
          {view !== 'typing' && (
            <nav className="tabs" aria-label="화면">
              <button type="button" aria-current={view !== 'records' ? 'page' : undefined} onClick={() => setView(result && view === 'result' ? 'result' : 'setup')}>게임</button>
              <button type="button" aria-current={view === 'records' ? 'page' : undefined} onClick={() => setView('records')}>내 기록</button>
            </nav>
          )}
        </div>
      </header>
      <main className="app">
        {view === 'setup' && (
          <SetupView nickname={nickname} language={language} onStart={startRound} start={start} onLanguage={setLanguage} />
        )}
        {view === 'typing' && round && (
          <TypingView key={round.roundId} round={round}
            onFinish={r => { setResult(r); setView('result'); saveResult(r, round.roundId) }}
            onQuit={() => setView('setup')} />
        )}
        {view === 'result' && result && (
          <ResultView
            result={result} language={round.language}
            onAgain={() => startRound(nickname, round.language)}
            onChange={() => setView('setup')}
            busy={start.busy} error={start.error}
            save={save} onRetrySave={() => saveResult(result, round.roundId)}
            onRecords={() => setView('records')}
          />
        )}
        {view === 'records' && <RecordsView onPlay={() => setView('setup')} />}

        {(view === 'setup' || view === 'result') && (
          <RankingList language={view === 'result' && round ? round.language : language} refreshKey={rankKey} highlight={nickname} />
        )}
      </main>
      <StatusBar />
    </>
  )
}
