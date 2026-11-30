import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

// 000 AC-4: 마이그레이션의 코드 조각이 따라 치기 규칙을 지키는지 (DB 없이 파일로 확인)
test('코드 조각: 언어별 10개 이상, ASCII, 탭·줄 끝 공백 없음, 4칸 들여쓰기', async () => {
  const sql = await readFile(new URL('../migrations/001_snippets.sql', import.meta.url), 'utf8')
  const rows = [...sql.matchAll(/\('(\w+)', \$c\$([\s\S]*?)\$c\$\)/g)].map(m => ({ lang: m[1], code: m[2] }))
  const count = {}
  for (const { lang, code } of rows) {
    count[lang] = (count[lang] || 0) + 1
    assert.ok(/^[\x20-\x7e\n]+$/.test(code), `ASCII·줄바꿈만: ${code.slice(0, 20)}`)
    for (const line of code.split('\n')) {
      assert.equal(line, line.trimEnd(), `줄 끝 공백: ${line}`)
      assert.equal((line.length - line.trimStart().length) % 4, 0, `들여쓰기 4칸 단위: ${line}`)
    }
  }
  for (const lang of ['python', 'c', 'java', 'javascript']) assert.ok(count[lang] >= 10, `${lang} ${count[lang]}개`)
})
