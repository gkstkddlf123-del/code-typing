import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isSymbol, isHangul, keyToChar, tabFill, judge, summarize } from '../src/typing.js'

test('기호 판정: 영문·숫자·공백·줄바꿈 제외', () => {
  for (const c of '(){}[];:,."\'=+-*/%<>!&|#_') assert.ok(isSymbol(c), c)
  for (const c of ['a', 'Z', '0', ' ', '\n', 'ㅁ', '']) assert.equal(isSymbol(c), false, JSON.stringify(c))
})

test('한글 키 판정과 키 변환', () => {
  assert.ok(isHangul('ㅁ')); assert.ok(isHangul('가')); assert.equal(isHangul('a'), false)
  assert.equal(keyToChar('Enter'), '\n'); assert.equal(keyToChar('Tab'), '\t')
  assert.equal(keyToChar('Shift'), null); assert.equal(keyToChar(';'), ';')
})

test('맞게 칠 때까지 멈춤 (AC-3)', () => {
  const code = 'print(1)'
  assert.deepEqual(judge(code, 5, '['), { advance: 0, mistake: true })
  assert.deepEqual(judge(code, 5, '('), { advance: 1, mistake: false })
})

test('Tab: 이어지는 공백 최대 4칸, 공백 아니면 오타 (AC-4)', () => {
  const code = 'if x:\n        y'
  assert.equal(tabFill(code, 6), 4)
  assert.deepEqual(judge(code, 6, '\t'), { advance: 4, mistake: false })
  assert.equal(tabFill(code, 12), 2)
  assert.deepEqual(judge(code, 0, '\t'), { advance: 0, mistake: true })
})

test('결과 계산식 (AC-6)', () => {
  // 120글자, 오타 10, 60초 → 타수 120, 정확도 120/130=92.3, 점수 round(120*92.3/100)=111
  const r = summarize({ chars: 120, mistakes: 10, ms: 60000, symbolMistakes: { ';': 2, '{': 3, a: 5 } })
  assert.equal(r.cpm, 120); assert.equal(r.accuracy, 92.3); assert.equal(r.score, 111); assert.equal(r.seconds, 60)
  assert.deepEqual(r.symbols, [{ symbol: '{', count: 3 }, { symbol: ';', count: 2 }]) // 영문자는 제외 (AC-7)
  assert.equal(summarize({ chars: 100, mistakes: 0, ms: 30000 }).accuracy, 100)
})
