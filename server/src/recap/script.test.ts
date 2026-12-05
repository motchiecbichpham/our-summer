// The drafted scripts in docs/ai-recaps (docs/specs/ai-lesson-recap.md, AC-10 before voicing): one per seeded lesson,
// in EN, FR and VI, with stop 1 then stop 2 and an estimated 45–90 s.
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { sqlRoot } from '../db/runSqlFiles.js'
import { loadScript, scriptSlugs } from './files.js'
import { parseScript, reviewProblems } from './script.js'

async function seededLessons(): Promise<{ slug: string; recall: unknown[] }[]> {
  const sql = await readFile(path.join(sqlRoot, 'seeds', '042_ai-basics.sql'), 'utf8')
  const json = /\$json\$([\s\S]*)\$json\$/.exec(sql)?.[1] ?? '[]'
  return (JSON.parse(json) as { slug: string; learning: { recall: unknown[] } }[]).map((l) => ({
    slug: l.slug,
    recall: l.learning.recall,
  }))
}

describe('recap scripts', () => {
  it('there is one script for each seeded lesson', async () => {
    const lessons = await seededLessons()
    expect(await scriptSlugs()).toEqual(lessons.map((l) => l.slug).sort())
  })

  it('every script passes its checks, with one stop per recall question', async () => {
    const lessons = await seededLessons()
    for (const lesson of lessons) {
      const parsed = await loadScript(lesson.slug)
      expect(parsed.ok ? [] : parsed.problems, lesson.slug).toEqual([])
      expect(lesson.recall).toHaveLength(2)
    }
  })

  it('rejects a script with a missing stop, placeholder text or another lesson', () => {
    const lang = {
      lines: [{ pose: 'talk', text: 'TODO' }, { stop: 1 }, { pose: 'talk', text: 'Bye.' }],
      review: { script: null, voice: null },
    }
    const parsed = parseScript({ lesson: 'other', langs: { en: lang, fr: lang, vi: lang } }, 'is-it-ai')
    expect(parsed.ok).toBe(false)
    if (parsed.ok) return
    expect(parsed.problems).toContain('lesson: must be "is-it-ai"')
    expect(parsed.problems).toContain('langs.en.lines[0].text: looks like placeholder text')
  })

  it('a language needs both reviews before it is seeded', () => {
    expect(reviewProblems({ lines: [], review: { script: 'A, 2026-12-10', voice: null } })).toEqual([
      'the voice is not reviewed yet',
    ])
  })
})
