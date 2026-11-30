import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rankSymbols, symbolTrend } from '../rules.js'

test('기호 순위: 등장 10회 이상·오타 1회 이상, 오타율 높은 순, 상위 5 (003 AC-3)', () => {
  const rows = [
    { symbol: ';', total: 20, errors: 4 },  // 20%
    { symbol: '{', total: 9, errors: 9 },   // 10회 미만 → 제외
    { symbol: '(', total: 50, errors: 5 },  // 10%
    { symbol: ':', total: 10, errors: 3 },  // 30%
    { symbol: '"', total: 30, errors: 0 },
    { symbol: ',', total: 40, errors: 4 },  // 10%, 오타 수 같으면 기호순
    { symbol: '=', total: 25, errors: 1 },
  ]
  const r = rankSymbols(rows)
  assert.deepEqual(r.map(x => x.symbol), [':', ';', '(', ',', '='])
  assert.equal(r.find(x => x.symbol === ';').rate, 20)
  assert.ok(!r.some(x => x.symbol === '{'))      // 10회 미만
  assert.ok(!r.some(x => x.symbol === '"'))      // 오타 0회는 '자주 틀리는 기호'가 아님
  assert.deepEqual(rankSymbols([{ symbol: ')', total: 10, errors: 1 }, { symbol: '(', total: 10, errors: 1 }]).map(x => x.symbol), ['(', ')'])
})

test('변화: 3판 미만이면 null, 첫 판 → 최근 3판 평균 (003 AC-5)', () => {
  assert.equal(symbolTrend([{ total: 10, errors: 1 }, { total: 10, errors: 1 }]), null)
  const t = symbolTrend([{ total: 20, errors: 4 }, { total: 10, errors: 2 }, { total: 10, errors: 1 }, { total: 20, errors: 1 }])
  // 첫 판 20%, 최근 3판 (20 + 10 + 5) / 3 = 11.7
  assert.deepEqual(t, { first: 20, recent3: 11.7, plays: 4 })
})
