import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isUuid, validateNickname, validateLanguage } from '../rules.js'

test('닉네임: trim 후 2~12자, 문자열만', () => {
  assert.equal(validateNickname(' 상일 ').value, '상일')
  assert.ok(validateNickname('가').error)
  assert.equal(validateNickname('가'.repeat(12)).value.length, 12)
  assert.ok(validateNickname('가'.repeat(13)).error)
  assert.ok(validateNickname('   ').error)
  for (const x of [undefined, null, 12, {}]) assert.ok(validateNickname(x).error)
})

test('언어: 4종만', () => {
  for (const l of ['python', 'c', 'java', 'javascript']) assert.equal(validateLanguage(l).value, l)
  for (const l of ['Python', 'go', '', undefined]) assert.ok(validateLanguage(l).error)
})

test('익명 ID 형식', () => {
  assert.ok(isUuid('0b9f3c1e-2a4d-4c5e-9f00-1234567890ab'))
  for (const x of ['', 'abc', undefined, 42]) assert.equal(isUuid(x), false)
})
