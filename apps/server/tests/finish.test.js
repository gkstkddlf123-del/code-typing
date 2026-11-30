import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countSymbols, computeScore, validateFinish } from '../rules.js'

const codes = ['print(1);', 'x = {a: 2}']   // 9 + 10 = 19글자
const ok = { durationMs: 6000, mistakes: 2, symbolMistakes: { ';': 1, '{': 1 } }

test('기호 등장 수는 서버가 코드에서 센다', () => {
  assert.deepEqual(countSymbols(codes), { '(': 1, ')': 1, ';': 1, '=': 1, '{': 1, ':': 1, '}': 1 })
})

test('점수 계산식 (001과 같음)', () => {
  assert.deepEqual(computeScore(120, 10, 60000), { cpm: 120, accuracy: 92.3, score: 111 })
})

test('정상 완료: 글자 수·기호 행을 서버가 만든다', () => {
  const v = validateFinish(ok, { codes, serverElapsedMs: 7000 })
  assert.equal(v.error, undefined)
  assert.equal(v.chars, 19); assert.equal(v.cpm, 190); assert.equal(v.symbols.length, 7)
  assert.deepEqual(v.symbols.find(s => s.symbol === ';'), { symbol: ';', total: 1, errors: 1 })
})

test('거절: 타수 1000 초과, 서버 시간보다 긴 시간, 없는 기호, 오타 합 불일치, 형식 (002 AC-4)', () => {
  const ctx = { codes, serverElapsedMs: 7000 }
  assert.match(validateFinish({ ...ok, durationMs: 1000 }, ctx).error, /1000/)          // 19글자/1초 = 1140타
  assert.match(validateFinish({ ...ok, durationMs: 9001 }, ctx).error, /서버가 잰 시간/) // 7000 + 2000 초과
  assert.ok(validateFinish({ ...ok, durationMs: 9000 }, ctx).cpm)                      // 경계: 허용
  assert.match(validateFinish({ ...ok, symbolMistakes: { '#': 1 } }, ctx).error, /없는 기호/)
  assert.match(validateFinish({ ...ok, mistakes: 1 }, ctx).error, /합/)
  for (const bad of [{ ...ok, durationMs: 0 }, { ...ok, durationMs: 1.5 }, { ...ok, mistakes: -1 }, { ...ok, symbolMistakes: [] }, null]) {
    assert.ok(validateFinish(bad, ctx).error)
  }
})
