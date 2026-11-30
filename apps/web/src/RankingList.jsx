import { useEffect, useState } from 'react'
import { api } from './api.js'
import { languageLabel } from './rules.js'

// 002: 언어별 랭킹 (닉네임별 최고 점수 상위 20). refreshKey가 바뀌면 다시 불러온다.
export default function RankingList({ language, refreshKey = 0, highlight }) {
  const [state, setState] = useState({ status: 'loading', rows: [] })

  useEffect(() => {
    let alive = true
    setState(s => ({ ...s, status: 'loading' }))
    api(`/api/rankings?lang=${language}`, { withId: false })
      .then(d => alive && setState({ status: 'ok', rows: d.rankings }))
      .catch(e => alive && setState(s => ({ status: 'error', error: e.message, rows: s.rows })))
    return () => { alive = false }
  }, [language, refreshKey])

  return (
    <section className="card" aria-labelledby="ranking-title">
      <h2 id="ranking-title">{languageLabel(language)} 랭킹</h2>
      {state.status === 'error' && <p className="error" role="alert">랭킹을 불러오지 못했어요: {state.error}</p>}
      {state.status === 'loading' && !state.rows.length && <p className="empty">불러오는 중…</p>}
      {state.status === 'ok' && !state.rows.length && <p className="empty">아직 기록이 없어요. 첫 기록의 주인공이 되어 보세요.</p>}
      {state.rows.length > 0 && (
        <table className="ranking">
          <thead><tr><th scope="col">순위</th><th scope="col">닉네임</th><th scope="col">점수</th><th scope="col">타수</th><th scope="col">정확도</th></tr></thead>
          <tbody>
            {state.rows.map(r => (
              <tr key={r.nickname} className={r.nickname === highlight ? 'me' : ''}>
                <td>{r.rank}</td><td>{r.nickname}</td><td>{r.score}</td><td>{r.cpm}</td><td>{r.accuracy}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="hint">닉네임별 최고 점수 · 점수 = 타수 × 정확도</p>
    </section>
  )
}
