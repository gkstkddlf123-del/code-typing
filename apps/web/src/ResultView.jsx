import { languageLabel } from './rules.js'

export default function ResultView({ result, language, onAgain, onChange, busy, error, save, onRetrySave, onRecords }) {
  return (
    <section className="card" aria-labelledby="result-title">
      <h2 id="result-title">{languageLabel(language)} 결과</h2>
      <div className="stat-grid">
        <div className="stat"><b data-result="score">{result.score}</b>점수</div>
        <div className="stat"><b data-result="cpm">{result.cpm}</b>타수(분당 글자)</div>
        <div className="stat"><b data-result="accuracy">{result.accuracy}%</b>정확도</div>
        <div className="stat"><b data-result="seconds">{result.seconds}초</b>걸린 시간 · 오타 {result.mistakes}</div>
      </div>
      <h3 className="mt16">이번에 틀린 기호</h3>
      {result.symbols.length === 0 ? (
        <p className="empty">틀린 기호가 없어요.</p>
      ) : (
        <ul className="symbol-list">
          {result.symbols.map(s => (
            <li key={s.symbol}><code>{s.symbol}</code><span>{s.count}회</span></li>
          ))}
        </ul>
      )}
      <div className="save-state" role="status" aria-live="polite">
        {save.status === 'saving' && <p className="hint">기록을 저장하는 중…</p>}
        {save.status === 'saved' && !save.already && (
          <p className="saved">
            저장했어요 · {languageLabel(language)} 랭킹 <b data-result="rank">{save.rank}위</b>
            {save.best.isNew && <span className="badge">최고 기록 갱신{save.best.previous !== null ? ` (이전 ${save.best.previous}점)` : ''}</span>}
          </p>
        )}
        {save.status === 'saved' && save.already && <p className="saved">이미 저장된 기록이에요.</p>}
        {save.status === 'error' && (
          <div className="save-error">
            <p className="error">기록을 저장하지 못했어요 — {save.error}</p>
            {save.code !== 400 && <button type="button" onClick={onRetrySave}>다시 저장</button>}
          </div>
        )}
      </div>
      <p className="hint">점수 = 타수 × 정확도</p>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button type="button" className="primary" onClick={onAgain} disabled={busy}>{busy ? '불러오는 중…' : '다시 하기'}</button>
        <button type="button" onClick={onChange}>언어 바꾸기</button>
        <button type="button" onClick={onRecords}>내 기록 보기</button>
      </div>
    </section>
  )
}
