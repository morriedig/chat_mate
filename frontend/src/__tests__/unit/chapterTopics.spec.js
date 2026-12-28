import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { chapterTopicsProblems, loadTopics, CHAPTER_LEVELS, DATA_DIR } from '../../../scripts/check-daily.mjs'

// Every English chapter has meta.topics: 1-3 values from src/data/topics.yml (a function or a situation), never the
// words-only `general` or the zh-only `grammar` / `reasons` (docs/plans/content-plan.md §2.2). check-chapter.mjs
// checks a new chapter the same way; this covers the beginner chapters and the older intermediate ones.

const yaml = createRequire(import.meta.url)('js-yaml')
const topics = loadTopics()
const chapters = CHAPTER_LEVELS.flatMap(level => {
  const dir = path.join(DATA_DIR, 'chapters/en', level)
  return fs.readdirSync(dir).filter(f => f.endsWith('.yml')).sort()
    .map(f => ({ file: `${level}/${f}`, meta: yaml.load(fs.readFileSync(path.join(dir, f), 'utf8')).meta }))
})

describe('English chapter topics', () => {
  it('reads the beginner and intermediate chapters', () => {
    expect(chapters.filter(c => c.file.startsWith('beginner/')).length).toBeGreaterThanOrEqual(10)
    expect(chapters.filter(c => c.file.startsWith('intermediate/')).length).toBeGreaterThanOrEqual(16)
  })

  it('gives every chapter 1-3 topics from topics.yml', () => {
    const problems = chapters.flatMap(c => chapterTopicsProblems(c.meta.topics, topics).map(p => `${c.file}: ${p}`))
    expect(problems).toStrictEqual([])
  })

  it('rejects missing topics, a value not in the list, general, a zh-only pack and more than 3', () => {
    expect(chapterTopicsProblems(undefined, topics)).toHaveLength(1)
    expect(chapterTopicsProblems([], topics)).toHaveLength(1)
    expect(chapterTopicsProblems(['work-report', 'status', 'meeting', 'feedback'], topics)).toHaveLength(1)
    expect(chapterTopicsProblems(['weather'], topics)).toStrictEqual(['meta.topics "weather" is not in src/data/topics.yml'])
    expect(chapterTopicsProblems(['general'], topics)).toStrictEqual(['meta.topics "general" is for daily words only'])
    expect(chapterTopicsProblems(['grammar'], topics)).toStrictEqual(['meta.topics "grammar" is not for English content (languages: zh)'])
    expect(chapterTopicsProblems(['reasons', 'travel'], topics)).toHaveLength(1)
    expect(chapterTopicsProblems(['status', 'work-report'], topics)).toStrictEqual([])
  })
})

// check-chapter.mjs on a chapter yml that doesn't parse: exit 1 (a content error, the chapter is the agent's to fix),
// naming the file; check-daily.mjs exits 2 for its own files (checkDaily.spec.js)
describe('check-chapter.mjs: a yml that does not parse', () => {
  const FRONTEND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
  const checkChapter = file => spawnSync(process.execPath, ['scripts/check-chapter.mjs', file], { cwd: FRONTEND, encoding: 'utf8' })
  const withChapters = (files, fn) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-chapter-'))
    try {
      for (const [f, content] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), content)
      fn(dir)
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }
  const good = fs.readFileSync(path.join(DATA_DIR, 'chapters/en/intermediate/10-status-updates.yml'), 'utf8')

  it('exits 1 naming the new chapter and the parse error', () => {
    withChapters({ '18-broken.yml': 'meta:\n  id: [oops\n' }, dir => {
      const r = checkChapter(path.join(dir, '18-broken.yml'))
      expect(r.status, r.stderr).toBe(1)
      expect(r.stdout).toContain('18-broken.yml: YAML does not parse:')
    })
  })

  it('exits 1 for a content error in the chapter being checked', () => {
    withChapters({ '10-status-updates.yml': good.replace(/^  level: intermediate$/m, '  level: beginner') }, dir => {
      const r = checkChapter(path.join(dir, '10-status-updates.yml'))
      expect(r.status, r.stderr).toBe(1)
      expect(r.stdout).toContain('- meta.level must be intermediate')
    })
  })

  // Exit 2 = the check could not run: never mistaken for a content error to fix in this week's chapter
  it('exits 2 naming the file when the chapter file does not exist', () => {
    withChapters({}, dir => {
      const r = checkChapter(path.join(dir, '18-missing.yml'))
      expect(r.status).toBe(2)
      expect(r.stderr).toContain('18-missing.yml: no such chapter file')
    })
  })

  it('exits 2 naming the file when the chapter is empty or has no meta', () => {
    for (const content of ['', '   \n', 'words: []\n']) {
      withChapters({ '18-empty.yml': content }, dir => {
        const r = checkChapter(path.join(dir, '18-empty.yml'))
        expect(r.status, JSON.stringify(content)).toBe(2)
        expect(r.stderr).toContain('18-empty.yml: the file is empty or has no meta')
      })
    }
  })

  // A copy of the scripts with their own src/data (check-daily.mjs reads the data next to the scripts), with one file replaced
  const withFrontendCopy = (replace, fn) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-chapter-frontend-'))
    try {
      fs.cpSync(path.join(FRONTEND, 'scripts'), path.join(dir, 'scripts'), { recursive: true })
      fs.cpSync(path.join(FRONTEND, 'src/utils/patternMatch.js'), path.join(dir, 'src/utils/patternMatch.js'))
      fs.cpSync(path.join(DATA_DIR, 'topics.yml'), path.join(dir, 'src/data/topics.yml'))
      fs.cpSync(path.join(DATA_DIR, 'daily/en'), path.join(dir, 'src/data/daily/en'), { recursive: true })
      fs.cpSync(path.join(FRONTEND, 'package.json'), path.join(dir, 'package.json'))
      fs.symlinkSync(path.join(FRONTEND, 'node_modules'), path.join(dir, 'node_modules'))
      fs.mkdirSync(path.join(dir, 'chapters'))
      fs.writeFileSync(path.join(dir, 'chapters/10-status-updates.yml'), good)
      // a null value removes that file from the copy
      for (const [f, content] of Object.entries(replace)) {
        if (content === null) fs.rmSync(path.join(dir, 'src/data', f))
        else fs.writeFileSync(path.join(dir, 'src/data', f), content)
      }
      fn(file => spawnSync(process.execPath, ['scripts/check-chapter.mjs', file], { cwd: dir, encoding: 'utf8' }), path.join(dir, 'chapters/10-status-updates.yml'))
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }

  it('passes a good chapter in the copy (so the cases below fail only on the replaced file)', () => {
    withFrontendCopy({}, (run, chapter) => {
      const r = run(chapter)
      expect(r.status, r.stderr).toBe(0)
      expect(r.stdout).toContain('OK status-updates')
    })
  })

  it('exits 2 naming the file when a daily yml or topics.yml does not parse', () => {
    for (const f of ['daily/en/beginner/vocab.yml', 'topics.yml']) {
      withFrontendCopy({ [f]: 'words: [\n' }, (run, chapter) => {
        const r = run(chapter)
        expect(r.status, f).toBe(2)
        expect(r.stderr).toContain(f)
        expect(r.stderr).toContain('not this chapter\'s problem')
      })
    }
  })

  it('exits 2 naming the file when a daily file is missing', () => {
    withFrontendCopy({ 'daily/en/intermediate/vocab.yml': null }, (run, chapter) => {
      const r = run(chapter)
      expect(r.status, r.stdout).toBe(2)
      expect(r.stderr).toContain('daily/en/intermediate/vocab.yml')
    })
  })

  it('exits 2 when a daily file is empty, not a mapping, or lacks its list', () => {
    const f = 'daily/en/intermediate/vocab.yml'
    for (const [content, expected] of [['', 'not a YAML mapping'], ['- a\n', 'not a YAML mapping'], ['level: intermediate\n', '`words` missing']]) {
      withFrontendCopy({ [f]: content }, (run, chapter) => {
        const r = run(chapter)
        expect(r.status, JSON.stringify(content)).toBe(2)
        expect(r.stderr).toContain(f)
        expect(r.stderr).toContain(expected)
      })
    }
  })

  it('exits 2, not 1, when topics.yml is empty or lacks the topics list', () => {
    for (const content of ['', 'packs: []\n']) {
      withFrontendCopy({ 'topics.yml': content }, (run, chapter) => {
        const r = run(chapter)
        expect(r.status, JSON.stringify(content)).toBe(2)
        expect(r.stderr).toContain('topics.yml has format problems')
        expect(r.stdout).toBe('')
      })
    }
  })

  it('exits 1 when a word.en is a daily phrase (the duplicate check really runs)', () => {
    withFrontendCopy({}, (run, chapter) => {
      expect(good).toContain('en: "Done → Next → Blocker"')
      fs.writeFileSync(chapter, good.replace('en: "Done → Next → Blocker"', 'en: "figure out"'))
      const r = run(chapter)
      expect(r.status, r.stderr).toBe(1)
      expect(r.stdout).toContain('is the same as daily')
    })
  })

  it('exits 1 when meta.topics is removed (the topics check really runs)', () => {
    withFrontendCopy({}, (run, chapter) => {
      fs.writeFileSync(chapter, good.replace(/^  topics:.*\n/m, ''))
      const r = run(chapter)
      expect(r.status, r.stderr).toBe(1)
      expect(r.stdout).toContain('meta.topics')
    })
  })

  it('exits 1 naming another chapter in the folder that does not parse, instead of crashing', () => {
    withChapters({ '10-status-updates.yml': good, '09-old.yml': 'meta: [\n' }, dir => {
      const r = checkChapter(path.join(dir, '10-status-updates.yml'))
      expect(r.status, r.stderr).toBe(1)
      expect(r.stdout).toContain('- 09-old.yml: YAML does not parse:')
      expect(r.stderr).toBe('')
    })
  })

  it('exits 1 naming another chapter in the folder that is empty or has no meta, instead of crashing', () => {
    withChapters({ '10-status-updates.yml': good, '18-empty.yml': '' }, dir => {
      const r = checkChapter(path.join(dir, '10-status-updates.yml'))
      expect(r.status, r.stderr).toBe(1)
      expect(r.stdout).toContain('- 18-empty.yml: the file is empty or has no meta')
      expect(r.stderr).toBe('')
    })
  })
})
