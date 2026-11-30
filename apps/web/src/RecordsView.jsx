import { useEffect, useState } from 'react'
import { api } from './api.js'
import { languageLabel } from './rules.js'

const fmtTime = iso => {
  const d = new Date(iso); const p = n => String(n).padStart(2, '0')
  return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

function SymbolTable({ rows, label }) {
  if (!rows.length) return <p className="empty">아직 순위에 오를 기호가 없어요. (10번 이상 나오고 1번 이상 틀린 기호만 보여요)</p>
  const max = Math.max(...rows.map(r => r.rate), 1)
  return (
    <ol className="sym-rank" aria-label={label}>
      {rows.map(r => (
        <li key={r.symbol} data-symbol={r.symbol}>
          <code>{r.symbol}</code>
          <span className="sym-bar" aria-hidden="true"><span style={{ width: `${(r.rate / max) * 100}%` }} /></span>
          <b className="sym-rate">{r.rate}%</b>
          <small>{r.errors} / {r.total}회</small>
        </li>
      ))}
    </ol>
  )
}

export default function RecordsView({ onPlay }) {
  const [me, setMe] = useState({ status: 'loading' })
  const [all, setAll] = useState({ status: 'loading' })

  useEffect(() => {
    api('/api/me/plays').then(d => setMe({ status: 'ok', ...d })).catch(e => setMe({ status: 'error', error: e.message }))
    api('/api/symbol-stats', { withId: false }).then(d => setAll({ status: 'ok', ...d })).catch(e => setAll({ status: 'error', error: e.message }))
  }, [])

  const plays = me.plays || []
  const maxScore = Math.max(...plays.map(p => p.score), 1)
  const t = me.trend
  const diff = t ? Math.round((t.recent3 - t.first) * 10) / 10 : null

  return (
    <>
      <section className="card" aria-labelledby="me-title">
        <h2 id="me-title">내 기록</h2>
        {me.status === 'loading' && <p className="empty">불러오는 중…</p>}
        {me.status === 'error' && <p className="error" role="alert">기록을 불러오지 못했어요: {me.error}</p>}
        {me.status === 'ok' && plays.length === 0 && (
          <>
            <p className="empty">아직 기록이 없어요.</p>
            <div className="actions"><button type="button" className="primary" onClick={onPlay}>한 판 하러 가기</button></div>
          </>
        )}
        {plays.length > 0 && (
          <>
            <div className="trend" data-trend={t ? 'ok' : 'none'}>
              {t ? (
                <p>
                  기호 오타율 <b data-trend-first>{t.first}%</b> (첫 판) → <b data-trend-recent>{t.recent3}%</b> (최근 3판 평균)
                  <span className={`delta ${diff <= 0 ? 'down' : 'up'}`}>{diff <= 0 ? `▼ ${Math.abs(diff)}%p 줄었어요` : `▲ ${diff}%p 늘었어요`}</span>
                </p>
              ) : (
                <p>3판 이상 하면 첫 판과 비교한 기호 오타율 변화가 보여요. (지금 {plays.length}판)</p>
              )}
            </div>

            <h3 className="mt16">내가 자주 틀리는 기호</h3>
            <SymbolTable rows={me.symbols} label="내가 자주 틀리는 기호" />

            <h3 className="mt16">최근 기록 <small className="muted">(최근 20판, 이 브라우저)</small></h3>
            <table className="ranking plays">
              <thead><tr><th scope="col">시각</th><th scope="col">언어</th><th scope="col">점수</th><th scope="col">타수</th><th scope="col">정확도</th></tr></thead>
              <tbody>
                {plays.map(p => (
                  <tr key={p.id}>
                    <td>{fmtTime(p.playedAt)}</td>
                    <td>{languageLabel(p.language)}</td>
                    <td><span className="score-cell"><span className="score-bar" style={{ width: `${(p.score / maxScore) * 100}%` }} /><span className="score-num">{p.score}</span></span></td>
                    <td>{p.cpm}</td>
                    <td>{p.accuracy}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        <p className="hint">로그인이 없어서 이 브라우저에서 한 기록만 보여요. 다른 기기에서는 이어지지 않아요.</p>
      </section>

      <section className="card" aria-labelledby="all-title">
        <h2 id="all-title">모두가 자주 틀리는 기호</h2>
        {all.status === 'loading' && <p className="empty">불러오는 중…</p>}
        {all.status === 'error' && <p className="error" role="alert">통계를 불러오지 못했어요: {all.error}</p>}
        {all.status === 'ok' && (
          <>
            <p className="hint m0">전체 {all.players}명(브라우저 기준) · {all.plays}판</p>
            <SymbolTable rows={all.symbols} label="모두가 자주 틀리는 기호" />
          </>
        )}
      </section>
    </>
  )
}
