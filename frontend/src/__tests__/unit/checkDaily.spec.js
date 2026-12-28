import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import {
  chapterDuplicates,
  checkDailyAll,
  checkNewSince,
  formsOf,
  isIsoWeek,
  loadChaptersDir,
  loadChaptersGit,
  loadDailyDir,
  loadDailyGit,
  loadTopics,
  newItemWarnings,
  parseTopics,
  phraseKeys,
  translationeseHits,
  zhPackProblems,
  DAILY_LEVELS,
  DATA_DIR,
  EN_DAILY_FILES,
  TRANSLATIONESE_EXEMPT,
  ZH_DAILY_FILES,
} from '../../../scripts/check-daily.mjs'

const yaml = createRequire(import.meta.url)('js-yaml')

// English daily practice rules (scripts/check-daily.mjs, docs/plans/content-plan.md §2.3)

const topics = loadTopics()

const pattern = (over = {}) => ({
  id: 'like-to',
  pack: 'daily',
  pattern: "I'd like ...",
  meaning: '我想要……',
  when: '點餐時用。',
  examples: [
    { en: "I'd like a coffee.", zh: '請給我一杯咖啡。' },
    { en: "I'd like to sit by the window.", zh: '我想坐窗邊。' },
  ],
  choice: { situation: '點餐', options: ["I'd like a tea.", 'Give tea.', 'Tea me.'], answer: 0, explain: '客氣' },
  task: '點一杯飲料',
  match: ["i'd like"],
  definition: 'a polite way to ask for things',
  ...over,
})

const word = (over = {}) => ({
  id: 'borrow',
  word: 'borrow',
  pos: 'v.',
  topics: ['people'],
  phonetic: '/ˈbɑːroʊ/',
  meaning: '借入',
  definition: 'to take something and give it back later',
  example: { en: 'Can I borrow your pen?', zh: '我可以借你的筆嗎？' },
  ...over,
})

const level = (lvl, patterns = [], words = []) => ({ level: lvl, patterns, words })
// Small made-up data has none of the real data's exempt entries: checked without the list
const errorsOf = levels => checkDailyAll(levels, topics, { exempt: [] }).errors.map(e => [e.id, e.field])
const warningsOf = levels => checkDailyAll(levels, topics, { exempt: [] }).warnings.map(w => [w.id, w.field, w.rule])

describe('check-daily full scan: real data', () => {
  const levels = loadDailyDir()
  const result = checkDailyAll(levels, topics)

  // No fixed counts: new items must not turn this red
  it('passes the English daily files (3 levels, every word with topics, every pack in topics.yml)', () => {
    expect(levels.map(l => l.level)).toStrictEqual(DAILY_LEVELS)
    const words = levels.flatMap(l => l.words.map(w => [`word:${l.level}:${w.id}`, w]))
    const patterns = levels.flatMap(l => l.patterns.map(p => [`pattern:${l.level}:${p.id}`, p]))
    expect(words.length).toBeGreaterThanOrEqual(180)
    expect(patterns.length).toBeGreaterThanOrEqual(70)
    expect(words.filter(([, w]) => !(Array.isArray(w.topics) && w.topics.length > 0)).map(([id]) => id)).toStrictEqual([])
    expect(patterns.filter(([, p]) => !topics.packs.has(p.pack)).map(([id]) => id)).toStrictEqual([])
    expect(result.errors).toStrictEqual([])
  })

  it('reads a topics.yml with no format problems', () => {
    expect(topics.problems).toStrictEqual([])
  })

  it('gives every Taiwan Mandarin daily pattern a pack from topics.yml usable in zh', () => {
    const zh = yaml.load(fs.readFileSync(path.join(DATA_DIR, 'daily/zh/beginner/patterns.yml'), 'utf8'))
    expect(zh.patterns.length).toBeGreaterThan(0)
    expect(zhPackProblems(zh.patterns, topics)).toStrictEqual([])
  })

  // TRANSLATIONESE_EXEMPT: no failing hit outside it, every entry still hits, and the list only gets shorter: every
  // entry must be one of the original 3 (frozen here), so a new entry can't take an old one's place
  const TRANSLATIONESE_EXEMPT_ORIGINAL = [
    'pattern:intermediate:id-say-because meaning T4',
    'pattern:intermediate:id-say-because examples[0].zh T4',
    'pattern:intermediate:id-say-because examples[1].zh T4',
  ]
  it('fails no translationese outside TRANSLATIONESE_EXEMPT, and every exempt entry still hits and is an original one', () => {
    const blocking = translationeseHits(levels).filter(h => h.blocks)
    const same = (a, b) => a.id === b.id && a.field === b.field && a.rule === b.rule
    expect(blocking.filter(h => !TRANSLATIONESE_EXEMPT.some(e => same(e, h)))).toStrictEqual([])
    expect(TRANSLATIONESE_EXEMPT.filter(e => !blocking.some(h => same(e, h))), 'fixed: take it off the list').toStrictEqual([])
    expect(TRANSLATIONESE_EXEMPT.map(e => `${e.id} ${e.field} ${e.rule}`).filter(e => !TRANSLATIONESE_EXEMPT_ORIGINAL.includes(e)),
      'TRANSLATIONESE_EXEMPT can only lose entries').toStrictEqual([])
  })

  // New items with 被 or 的一個 may add warnings: only the 4 known ones are pinned, and a warning never fails
  it('warns about the 4 known translationese candidates without failing them, and leaves "我會說一點日文" alone', () => {
    const known = [
      ['pattern:intermediate:one-downside', 'meaning', 'T6'],
      ['pattern:intermediate:one-downside', 'examples[0].zh', 'T6'],
      ['pattern:intermediate:one-downside', 'examples[1].zh', 'T6'],
      ['pattern:intermediate:put-it-this-way', 'examples[1].zh', 'T5'],
    ]
    const warned = result.warnings.filter(w => /^T\d$/.test(w.rule))
    expect(warned.map(w => [w.id, w.field, w.rule])).toEqual(expect.arrayContaining(known))
    const warningRules = new Set(translationeseHits(levels).filter(h => !h.blocks).map(h => h.rule))
    expect(result.errors.filter(e => warningRules.has(e.rule))).toStrictEqual([])
    expect(translationeseHits(levels).filter(h => h.id === 'word:beginner:speak')).toStrictEqual([])
  })

  // T8 (it after 「，」「：」) only warns; the two lockExample hits in the data stay as they are until phase 2
  it('warns about 「它」 after 「，」 or 「：」 in the two known lockExamples (T8), without failing', () => {
    const t8 = result.warnings.filter(w => w.rule === 'T8').map(w => [w.id, w.field])
    expect(t8).toEqual(expect.arrayContaining([
      ['pattern:intermediate:what-i-mean-is', 'lockExample.zh'],
      ['pattern:intermediate:put-it-this-way', 'lockExample.zh'],
    ]))
  })
})

describe('check-daily full scan: rules', () => {
  it('accepts a valid pattern and word', () => {
    expect(errorsOf([level('beginner', [pattern()], [word()])])).toStrictEqual([])
  })

  it('names the item and field of each failing entry', () => {
    const cases = [
      [pattern({ examples: [{ en: "I'd like a coffee.", zh: '我们要咖啡。' }] }), 'examples[0].zh'],
      [pattern({ pack: 'weather' }), 'pack'],
      [pattern({ pack: 'grammar' }), 'pack'],
      [word({ topics: undefined }), 'topics'],
      [word({ example: { en: 'It works well.', zh: '它很好用。' } }), 'example.zh'],
      [pattern({ examples: [{ en: "I'd say Friday is better.", zh: '我會說週五比較好。' }], match: ["i'd say"] }), 'examples[0].zh'],
      [pattern({ examples: [{ en: 'I want a coffee.', zh: '我要咖啡。' }] }), 'examples[0].en'],
    ]
    for (const [item, field] of cases) {
      const isWord = 'word' in item
      const id = `${isWord ? 'word' : 'pattern'}:intermediate:${item.id}`
      expect(errorsOf([level('intermediate', isWord ? [] : [item], isWord ? [item] : [])]), field).toStrictEqual([[id, field]])
    }
  })

  it('checks topics: 1-2 values from the list, general only on its own, and requires the rest of the structure', () => {
    expect(errorsOf([level('beginner', [], [word({ topics: ['general', 'food'] })])])).toStrictEqual([['word:beginner:borrow', 'topics']])
    expect(errorsOf([level('beginner', [], [word({ topics: ['food', 'travel', 'home'] })])])).toStrictEqual([['word:beginner:borrow', 'topics']])
    expect(errorsOf([level('beginner', [], [word({ topics: ['daily'] })])])).toStrictEqual([['word:beginner:borrow', 'topics']])
    expect(errorsOf([level('beginner', [pattern({ choice: { situation: 's', options: ['a', 'a', 'b'], answer: 0, explain: 'e' } })])]))
      .toStrictEqual([['pattern:beginner:like-to', 'choice']])
    expect(errorsOf([level('beginner', [pattern({ task: '' })])])).toStrictEqual([['pattern:beginner:like-to', 'task']])
    expect(errorsOf([level('beginner', [pattern(), pattern()])])).toStrictEqual([['pattern:beginner:like-to', 'id']])
  })

  // A broken item must be reported by id and field, never crash the run (a TypeError would exit 2 with no id)
  it('reports missing examples, an empty example and an example without English, without crashing', () => {
    const { examples, ...noExamples } = pattern()
    expect(examples).toHaveLength(2)
    expect(errorsOf([level('beginner', [noExamples])])).toStrictEqual([['pattern:beginner:like-to', 'examples']])
    expect(errorsOf([level('beginner', [pattern({ examples: [null, { en: "I'd like tea.", zh: '請給我茶。' }] })])]))
      .toStrictEqual([['pattern:beginner:like-to', 'examples[0].en'], ['pattern:beginner:like-to', 'examples[0].zh']])
    expect(errorsOf([level('beginner', [pattern({ examples: [{ zh: '請給我咖啡。' }, { en: "I'd like tea.", zh: '請給我茶。' }] })])]))
      .toStrictEqual([['pattern:beginner:like-to', 'examples[0].en']])
  })

  it('reports an empty yml entry (null) by its position', () => {
    expect(errorsOf([level('beginner', [pattern(), null], [null])]))
      .toStrictEqual([['pattern:beginner:#1', 'entry'], ['word:beginner:#0', 'entry']])
  })

  it('checks a pattern\'s optional topics: from the topics list, for English, never general or a pack', () => {
    expect(errorsOf([level('beginner', [pattern({ topics: ['food'] })])])).toStrictEqual([])
    for (const t of [['general'], ['meeting'], ['nope'], [], 'food', ['food', 'food']]) {
      expect(errorsOf([level('beginner', [pattern({ topics: t })])]), JSON.stringify(t)).toStrictEqual([['pattern:beginner:like-to', 'topics']])
    }
    const zhOnly = parseTopics({
      packs: [{ id: 'daily', languages: ['en', 'zh'] }],
      topics: [{ id: 'market', languages: ['zh'] }],
    })
    expect(checkDailyAll([level('beginner', [pattern({ topics: ['market'] })])], zhOnly, { exempt: [] }).errors
      .map(e => [e.id, e.field])).toStrictEqual([['pattern:beginner:like-to', 'topics']])
  })

  it('checks `added` in the full scan when it is written (ISO week)', () => {
    expect(errorsOf([level('beginner', [pattern({ added: '2027-W03' })], [word({ added: '2027-W52' })])])).toStrictEqual([])
    expect(errorsOf([level('beginner', [pattern({ added: '2027-01-18' })], [word({ added: 3 })])]))
      .toStrictEqual([['pattern:beginner:like-to', 'added'], ['word:beginner:borrow', 'added']])
  })

  it('fails 「你是否」 (T2) and 「我將」 (T3), but not 「我將來」 or 「我將近」, and only warns about 「我們將」 (T7)', () => {
    const zh = text => word({ example: { en: 'Can I borrow your pen?', zh: text } })
    const failing = [['你是否有帶筆？', 'T2'], ['我將借你的筆。', 'T3']]
    for (const [text, rule] of failing) {
      expect(errorsOf([level('advanced', [], [zh(text)])]), text).toStrictEqual([['word:advanced:borrow', 'example.zh']])
      expect(checkDailyAll([level('advanced', [], [zh(text)])], topics, { exempt: [] }).errors[0].rule).toBe(rule)
    }
    for (const text of ['我將來想借你的筆。', '我將近一年沒借筆了。']) expect(errorsOf([level('advanced', [], [zh(text)])]), text).toStrictEqual([])
    expect(errorsOf([level('advanced', [], [zh('我們將借你的筆。')])])).toStrictEqual([])
    expect(warningsOf([level('advanced', [], [zh('我們將借你的筆。')])])).toStrictEqual([['word:advanced:borrow', 'example.zh', 'T7']])
  })

  it('reports topics.yml format problems by entry instead of crashing', () => {
    const doc = {
      packs: [{ id: 'daily', languages: ['en'] }, { id: 'meeting' }, { id: 'odd', languages: ['en'], wordsOnly: true }],
      topics: [{ id: 'daily', languages: ['en'] }, { id: 'food', languages: [] }],
    }
    const { problems } = parseTopics(doc)
    expect(problems).toStrictEqual([
      'packs[1] (meeting): languages must be a non-empty list (en, zh)',
      'packs[2] (odd): wordsOnly is only for the topics list',
      'topics[0] (daily): id "daily" is also packs[0]',
      'topics[1] (food): languages must be a non-empty list (en, zh)',
    ])
    expect(parseTopics({ packs: [] }).problems).toStrictEqual(['topics: missing or not a list'])
    // A pattern whose pack has no languages is reported, not a TypeError
    expect(() => checkDailyAll([level('beginner', [pattern({ pack: 'meeting' })])], parseTopics(doc), { exempt: [] })).not.toThrow()
  })

  it('checks a Taiwan Mandarin pattern\'s pack: in the packs list and usable in zh', () => {
    const zhPattern = pack => ({ id: 'wo-xiang-yao', pack })
    expect(zhPackProblems([zhPattern('grammar'), zhPattern('daily')], topics)).toStrictEqual([])
    expect(zhPackProblems([zhPattern('food'), zhPattern(undefined), null], topics).map(p => [p.id, p.field]))
      .toStrictEqual([['zh pattern:beginner:wo-xiang-yao', 'pack'], ['zh pattern:beginner:wo-xiang-yao', 'pack']])
    const enOnly = parseTopics({ packs: [{ id: 'daily', languages: ['en'] }], topics: [] })
    expect(zhPackProblems([zhPattern('daily')], enOnly)).toHaveLength(1)
  })

  it('knows the irregular forms (one table, shared with widgetData.spec.js) and the usual inflections', () => {
    for (const [base, form] of [['take', 'took'], ['tell', 'told'], ['pay', 'paid'], ['try', 'tried'], ['plan', 'planned'], ['make', 'making']]) {
      expect(formsOf(base).has(form), `${base} → ${form}`).toBe(true)
    }
  })

  it('does not fail "我會說" for "I speak", and only warns about 被', () => {
    const speak = word({ id: 'speak', word: 'speak', example: { en: 'I speak a little Japanese.', zh: '我會說一點日文。' } })
    const passive = word({ id: 'stuck', example: { en: 'I got stuck in traffic.', zh: '我被塞在路上。' } })
    const levels = [level('advanced', [], [speak, passive])]
    expect(errorsOf(levels)).toStrictEqual([])
    expect(warningsOf(levels)).toStrictEqual([['word:advanced:stuck', 'example.zh', 'T5']])
  })

  it('warns about a long intermediate example without failing, and leaves advanced out of the length checks', () => {
    const en = 'Can I borrow your pen for the meeting today?!'
    expect(en).toHaveLength(45)
    const long = word({ example: { en, zh: '開會時我可以借用你的筆嗎好嗎' } })
    expect(Array.from(long.example.zh)).toHaveLength(14)
    expect(errorsOf([level('intermediate', [], [long])])).toStrictEqual([])
    expect(warningsOf([level('intermediate', [], [long])])).toEqual(expect.arrayContaining([
      ['word:intermediate:borrow', 'example.en', 'length'],
      ['word:intermediate:borrow', 'example.zh', 'length'],
    ]))
    expect(warningsOf([level('advanced', [], [long])])).toStrictEqual([])
  })

  it('fails 「它」 at the start of a later sentence, after an opening quote (T1)', () => {
    const it2 = word({ example: { en: 'Sure. It works well.', zh: '好啊。「它很好用。」' } })
    expect(checkDailyAll([level('beginner', [], [it2])], topics, { exempt: [] }).errors.map(e => [e.id, e.field, e.rule]))
      .toStrictEqual([['word:beginner:borrow', 'example.zh', 'T1']])
  })

  it('scans lockExample.zh for translationese, and warns about 「它」 after 「，」 or 「：」 (T8)', () => {
    const lock = word({ lockExample: { en: 'Can I borrow it?', zh: '它可以借我嗎？' } })
    expect(errorsOf([level('beginner', [], [lock])])).toStrictEqual([['word:beginner:borrow', 'lockExample.zh']])
    for (const zh of ['我的意思是，它太慢了。', '換個方式說：它超小的。']) {
      const after = word({ lockExample: { en: 'Can I borrow it?', zh } })
      expect(errorsOf([level('beginner', [], [after])]), zh).toStrictEqual([])
      expect(warningsOf([level('advanced', [], [after])]), zh).toStrictEqual([['word:advanced:borrow', 'lockExample.zh', 'T8']])
    }
  })

  // Short English, so only the Chinese rule (> 12 characters on its own) applies
  it('warns about an example widget Chinese over 12 characters even with short English', () => {
    const zh13 = word({ example: { en: 'Can I borrow your pen?', zh: '我可以跟你借一下那支筆嗎？' } })
    expect(Array.from(zh13.example.zh)).toHaveLength(13)
    expect(warningsOf([level('beginner', [], [zh13])])).toStrictEqual([['word:beginner:borrow', 'example.zh', 'length']])
  })

  it('warns when a word is not in the first 17 characters of its small widget example, or the example is over 50 characters', () => {
    const late = word({ example: { en: 'Excuse me, could I borrow it?', zh: '我可以借嗎？' } })
    expect(warningsOf([level('beginner', [], [late])])).toStrictEqual([['word:beginner:borrow', 'example.en', 'length']])
    const long = word({ example: { en: 'Can I borrow your pen? Mine ran out of ink this morning.', zh: '我可以借你的筆嗎？' } })
    expect(long.example.en.length).toBeGreaterThan(50)
    expect(warningsOf([level('advanced', [], [long])])).toStrictEqual([])
    expect(warningsOf([level('beginner', [], [long])])).toEqual(expect.arrayContaining([['word:beginner:borrow', 'example.en', 'length']]))
    expect(checkDailyAll([level('beginner', [], [long])], topics, { exempt: [] }).warnings.map(w => w.message))
      .toEqual(expect.arrayContaining([expect.stringContaining('small widget: example 56 characters')]))
  })

  it('warns when over 40% of a level\'s words use general', () => {
    const words = n => Array.from({ length: 5 }, (_, i) => word({ id: `w${i}`, topics: i < n ? ['general'] : ['people'] }))
    expect(warningsOf([level('advanced', [], words(2))])).toStrictEqual([])
    expect(warningsOf([level('advanced', [], words(3))])).toStrictEqual([['word:advanced', 'topics', 'general']])
  })

  it('warns about a meaning over 13 characters and an inline title over 31 characters', () => {
    const meaning = word({ meaning: '向別人暫時借用東西之後再歸還' })
    expect(Array.from(meaning.meaning)).toHaveLength(14)
    expect(warningsOf([level('beginner', [], [meaning])])).toStrictEqual([['word:beginner:borrow', 'meaning', 'length']])
    const title = "I'd like to borrow it for now ..."
    expect(title.length).toBeGreaterThan(31)
    expect(title.length).toBeLessThanOrEqual(36)
    const p = pattern({ pattern: title, match: ["i'd like to borrow"], examples: [{ en: "I'd like to borrow it.", zh: '我想借一下。' }],
      choice: { situation: 's', options: ['a', 'b', 'c'], answer: 0, explain: 'e' } })
    expect(warningsOf([level('beginner', [p])])).toStrictEqual([['pattern:beginner:like-to', 'pattern', 'length']])
  })

  // The boundaries of the warning-only length rules (§2.3 B): each pair is the last value that passes and the first that warns
  const lengthFields = (lvl, item) => checkDailyAll([level(lvl, 'word' in item ? [] : [item], 'word' in item ? [item] : [])], topics, { exempt: [] })
    .warnings.filter(w => w.rule === 'length').map(w => w.field)

  it('warns about the example Chinese over 11 characters only when the English is over 44 too', () => {
    const en44 = 'Can I borrow your pen for the meeting today?'
    const zh12 = '開會時我可以借用你的筆嗎'
    const zh11 = '開會時可以借用你的筆嗎'
    expect([en44.length, Array.from(zh12).length, Array.from(zh11).length]).toStrictEqual([44, 12, 11])
    const ex = (en, zh) => word({ example: { en, zh } })
    expect(lengthFields('beginner', ex(`${en44}!`, zh12))).toStrictEqual(['example.en', 'example.zh'])
    expect(lengthFields('beginner', ex(`${en44}!`, zh11))).toStrictEqual(['example.en'])
    expect(lengthFields('beginner', ex(en44, zh12))).toStrictEqual([])
  })

  it('warns about a left title over 25 characters only with a meaning over 12, over 36 on its own, and an inline title over 31', () => {
    const meaning12 = '暫時向別人借用東西再歸還'
    const meaning13 = '暫時向別人借用東西之後歸還'
    expect([Array.from(meaning12).length, Array.from(meaning13).length]).toStrictEqual([12, 13])
    // the title as a word (example without the word, so the small widget warning is on example.en, not the title)
    const titleWarnings = (len, meaning = '借') => checkDailyAll([level('beginner', [], [word({ word: 'b'.repeat(len), meaning })])], topics, { exempt: [] })
      .warnings.filter(w => w.field === 'word').map(w => w.message.split(':')[0])
    expect(titleWarnings(26, meaning13)).toStrictEqual(['word / pattern widget'])
    expect(titleWarnings(26, meaning12)).toStrictEqual([])
    expect(titleWarnings(25, meaning13)).toStrictEqual([])
    expect(titleWarnings(36)).toStrictEqual(['inline widget'])
    expect(titleWarnings(37)).toStrictEqual(['word / pattern widget', 'inline widget'])
    expect(titleWarnings(31)).toStrictEqual([])
    expect(titleWarnings(32)).toStrictEqual(['inline widget'])
  })

  it('warns about a small widget word example over 50 characters, not at 50', () => {
    const en50 = 'Can I borrow your pen? I left mine at home, sorry.'
    const en51 = 'Could I borrow your pen? I left mine at home today.'
    expect([en50.length, en51.length]).toStrictEqual([50, 51])
    const smallWidget = en => checkDailyAll([level('beginner', [], [word({ example: { en, zh: '我可以借你的筆嗎？' } })])], topics, { exempt: [] })
      .warnings.filter(w => w.message.startsWith('small widget')).map(w => w.message)
    expect(smallWidget(en50)).toStrictEqual([])
    expect(smallWidget(en51)).toStrictEqual(['small widget: example 51 characters (warning > 50)'])
  })

  it('measures the first of two pattern examples with the same English length (the one the widget shows)', () => {
    const long = { en: "I'd like a tea.", zh: '請給我一杯熱熱的紅茶好嗎？' }
    const short = { en: "I'd like a pen.", zh: '請給我一支筆。' }
    expect(long.en).toHaveLength(short.en.length)
    expect(Array.from(long.zh)).toHaveLength(13)
    expect(lengthFields('beginner', pattern({ examples: [long, short] }))).toStrictEqual(['examples[0].zh'])
    expect(lengthFields('beginner', pattern({ examples: [short, long] }))).toStrictEqual([])
  })

  it('fails a word topic that is not for English content', () => {
    const zhOnly = parseTopics({ packs: [{ id: 'daily', languages: ['en', 'zh'] }], topics: [{ id: 'market', languages: ['zh'] }] })
    expect(checkDailyAll([level('beginner', [], [word({ topics: ['market'] })])], zhOnly, { exempt: [] }).errors
      .map(e => [e.id, e.field, e.message])).toStrictEqual([['word:beginner:borrow', 'topics', 'topic "market" is not for English content']])
  })

  it('lets a chapter phrase that only contains a daily word through, and fails the same phrase', () => {
    const levels = [level('intermediate', [], [word({ id: 'take-care-of', word: 'take care of' })])]
    expect(chapterDuplicates(["Who's taking care of ...?", 'take care of it'], levels)).toStrictEqual([])
    expect(chapterDuplicates(['Take care of ...'], levels)).toStrictEqual([{ index: 0, en: 'Take care of ...', id: 'word:intermediate:take-care-of' }])
  })

  it('fails a file whose `level` is not its folder', () => {
    const l = { ...level('beginner', [pattern()], [word()]), fileLevel: { patterns: 'beginner', vocab: 'intermediate' } }
    expect(errorsOf([l])).toStrictEqual([['word:beginner', 'level']])
  })

  it('accepts week 53 only in a year that has one', () => {
    expect(isIsoWeek('2026-W53')).toBe(true)
    expect(isIsoWeek('2027-W53')).toBe(false)
    expect(errorsOf([level('beginner', [], [word({ added: '2027-W53' })])])).toStrictEqual([['word:beginner:borrow', 'added']])
  })
})

describe('check-daily --new-since', () => {
  const baseDaily = [
    level('beginner', [pattern({ id: 'need-to', pattern: 'I have to ... / I must ...', match: ['i have to'], examples: [{ en: 'I have to go.', zh: '我得走了。' }] })],
      [word({ id: 'advice', word: 'advice' })]),
    level('intermediate', [], [word({ id: 'take-care-of', word: 'take care of' }), word({ id: 'deal-with', word: 'deal with' })]),
    level('advanced', [], []),
  ]
  const chapters = [{ file: 'intermediate/10-status-updates.yml', words: ['on track', 'heads-up'] }]
  const baseChapters = [...chapters, { file: 'intermediate/17-explaining-problems.yml', words: ['The issue seems to be...'] }]
  const added = '2027-W03'
  // The base plus `extra` new items at the end of a level (or a whole replacement of that level)
  const withNew = (lvl, { patterns = [], words = [] }) => baseDaily.map(l => (l.level === lvl
    ? { ...l, patterns: [...l.patterns, ...patterns], words: [...l.words, ...words] } : l))
  const run = daily => checkNewSince({ daily, chapters, baseDaily, baseChapters, ref: 'origin/master' })
  const errors = daily => run(daily).errors.map(e => [e.id, e.field])

  it('passes the base itself, and reports the chapters only the ref has', () => {
    expect(run(baseDaily)).toStrictEqual({ errors: [], newItems: [], extraBaseChapters: ['intermediate/17-explaining-problems.yml'] })
  })

  it('passes a new item at the end that only contains an existing phrase', () => {
    const daily = withNew('intermediate', { words: [word({ id: 'take-care-of-it', word: 'take care of it', added })] })
    expect(run(daily).errors).toStrictEqual([])
    expect(run(daily).newItems).toStrictEqual(['word:intermediate:take-care-of-it'])
  })

  it('fails a new word equal to a chapter word in this worktree', () => {
    expect(errors(withNew('intermediate', { words: [word({ id: 'on-track', word: 'On track', added })] })))
      .toStrictEqual([['word:intermediate:on-track', 'word']])
  })

  it('fails a new pattern equal to a chapter word only on the ref, and says so', () => {
    const daily = withNew('intermediate', { patterns: [pattern({ id: 'issue', pattern: 'The issue seems to be ...', added })] })
    const [e] = run(daily).errors
    expect([e.id, e.field]).toStrictEqual(['pattern:intermediate:issue', 'pattern'])
    expect(e.message).toContain('17-explaining-problems.yml (only on origin/master)')
  })

  it('fails a new word equal to a word in another level', () => {
    const [e] = run(withNew('intermediate', { words: [word({ id: 'advice', word: 'advice', added })] })).errors
    expect([e.id, e.field]).toStrictEqual(['word:intermediate:advice', 'word'])
    expect(e.message).toContain('word:beginner:advice')
  })

  it('fails a new pattern equal to one " / " alternative of an old pattern', () => {
    const [e] = run(withNew('beginner', { patterns: [pattern({ id: 'must', pattern: 'I must ...', added })] })).errors
    expect([e.id, e.field]).toStrictEqual(['pattern:beginner:must', 'pattern'])
    expect(e.message).toContain('pattern:beginner:need-to')
  })

  it('fails a new item in the middle of the file', () => {
    const daily = baseDaily.map(l => (l.level === 'intermediate'
      ? { ...l, words: [l.words[0], word({ id: 'cope', word: 'cope', added }), l.words[1]] } : l))
    expect(errors(daily)).toStrictEqual([['word:intermediate:cope', 'id']])
  })

  it('fails an old id that is gone, and a renamed one (gone + new)', () => {
    const removed = baseDaily.map(l => (l.level === 'intermediate' ? { ...l, words: [l.words[0]] } : l))
    expect(errors(removed)).toStrictEqual([['word:intermediate:deal-with', 'id']])
    const renamed = baseDaily.map(l => (l.level === 'intermediate'
      ? { ...l, words: [l.words[0], { ...l.words[1], id: 'handle', added }] } : l))
    expect(errors(renamed)).toStrictEqual([['word:intermediate:deal-with', 'id']])
    expect(run(renamed).newItems).toStrictEqual(['word:intermediate:handle'])
  })

  it('fails old items whose order changed', () => {
    const swapped = baseDaily.map(l => (l.level === 'intermediate' ? { ...l, words: [l.words[1], l.words[0]] } : l))
    expect(errors(swapped)).toStrictEqual([['word:intermediate', 'order']])
  })

  it('fails a new item whose `added` is not an ISO week, or is missing', () => {
    expect(errors(withNew('advanced', { words: [word({ id: 'cope', word: 'cope', added: '2027-03' })] })))
      .toStrictEqual([['word:advanced:cope', 'added']])
    expect(errors(withNew('advanced', { words: [word({ id: 'cope', word: 'cope' })] })))
      .toStrictEqual([['word:advanced:cope', 'added']])
  })

  it('normalizes phrases: case, curly apostrophes, placeholders, punctuation, hyphens, " / " alternatives', () => {
    expect(phraseKeys('I have to ... / I must ...')).toStrictEqual(['i have to', 'i must'])
    expect(phraseKeys('How about + V-ing ...?')).toStrictEqual(['how about'])
    expect(phraseKeys('So what you’re saying is ..., right?')).toStrictEqual(["so what you're saying is right"])
    expect(phraseKeys('Bored / Boring')).toStrictEqual(['bored', 'boring'])
    expect(phraseKeys('heads-up')).toStrictEqual(['heads up'])
    expect(phraseKeys("Don't -- 'quote'")).toStrictEqual(["don't quote"])
  })

  it('treats a hyphenated phrase and the spaced one as the same', () => {
    const daily = withNew('intermediate', { words: [word({ id: 'heads-up', word: 'heads up', added })] })
    expect(errors(daily)).toStrictEqual([['word:intermediate:heads-up', 'word']])
  })

  // A fake git: ls-tree lists `files`; show returns a small yml for a listed file and throws for any other file (as
  // git show does for a path the ref doesn't have), or every call of `fail` ('ls-tree' or 'show') fails
  const fakeGit = (files, fail) => (cmd, ...args) => {
    if (cmd === fail) throw new Error(`fatal: git ${cmd} failed`)
    if (cmd === 'ls-tree') return files.join('\n')
    const file = args[0].split(':')[1]
    if (!files.includes(file)) throw new Error(`fatal: path '${file}' does not exist in the ref`)
    return file.endsWith('vocab.yml') ? 'words:\n  - id: advice\n' : file.includes('/chapters/') ? 'words: []\n' : 'patterns: []\n'
  }
  it('reads a daily file the ref doesn\'t have as empty, and throws on any other git error (never "every item is new")', () => {
    const vocab = 'frontend/src/data/daily/en/beginner/vocab.yml'
    expect(loadDailyGit('abc123', ['beginner'], fakeGit([vocab])))
      .toStrictEqual([{ level: 'beginner', patterns: [], words: [{ id: 'advice' }] }])
    expect(() => loadDailyGit('abc123', ['beginner'], fakeGit([vocab], 'show'))).toThrow('git show failed')
    expect(() => loadDailyGit('abc123', ['beginner'], fakeGit([vocab], 'ls-tree'))).toThrow('git ls-tree failed')
    const chapter = 'frontend/src/data/chapters/en/intermediate/17-explaining-problems.yml'
    expect(loadChaptersGit('abc123', fakeGit([chapter]))).toStrictEqual([{ file: 'intermediate/17-explaining-problems.yml', words: [] }])
    expect(() => loadChaptersGit('abc123', fakeGit([chapter], 'show'))).toThrow('git show failed')
  })

  // A yml on the ref that doesn't parse: the error names `<ref>:<path>`
  it('names <ref>:<path> when a daily file or chapter on the ref does not parse', () => {
    const brokenGit = files => cmd => (cmd === 'ls-tree' ? files.join('\n') : 'words: [\n')
    const vocab = 'frontend/src/data/daily/en/beginner/vocab.yml'
    expect(() => loadDailyGit('abc123', ['beginner'], brokenGit([vocab]))).toThrow(`abc123:${vocab}`)
    const chapter = 'frontend/src/data/chapters/en/intermediate/17-explaining-problems.yml'
    expect(() => loadChaptersGit('abc123', brokenGit([chapter]))).toThrow(`abc123:${chapter}`)
  })

  it('names the chapter file when a chapter in the data dir does not parse', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-daily-chapters-'))
    try {
      const chapter = path.join(dir, 'chapters/en/intermediate/17-broken.yml')
      fs.mkdirSync(path.dirname(chapter), { recursive: true })
      fs.writeFileSync(chapter, 'words: [\n')
      expect(() => loadChaptersDir(dir)).toThrow(chapter)
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })

  it('warns about the new items\' lengths and translationese, and only theirs', () => {
    const long = word({ id: 'cope', word: 'cope', added, example: { en: 'We had to cope with a very long meeting today.', zh: '我們被迫撐過今天很長的會議。' } })
    const daily = withNew('intermediate', { words: [long] })
    const result = run(daily)
    expect(result.errors).toStrictEqual([])
    const warnings = newItemWarnings(daily, result.newItems)
    expect(new Set(warnings.map(w => w.id))).toStrictEqual(new Set(['word:intermediate:cope']))
    expect(warnings.map(w => [w.field, w.rule])).toEqual(expect.arrayContaining([['example.zh', 'T5'], ['example.en', 'length']]))
  })
})

// Each test below starts node on the real daily files up to 4 times (about 0.2 s each when idle); with every other spec file
// running at once, or the machine busy, the slowest one went over vitest's 5 s default and failed once (the tests share
// nothing: every folder is its own mkdtemp), so the whole block gets a limit that load cannot reach
describe('check-daily command line', { timeout: 60_000 }, () => {
  const script = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../scripts/check-daily.mjs')
  const cli = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' })

  // Exit 2 = bad arguments (never a silent full scan, never a value git could read as an option)
  it('refuses --new-since with no value, an empty value, or a value starting with "-"', () => {
    for (const args of [['--new-since'], ['--new-since', ''], ['--new-since', '--output=x'], ['--data-dir']]) {
      const r = cli(...args)
      expect(r.status, JSON.stringify(args)).toBe(2)
      expect(r.stderr).toContain('usage:')
    }
  })

  it('refuses --base-dir without --new-since instead of switching to the new-items mode', () => {
    const r = cli('--base-dir', DATA_DIR)
    expect(r.status).toBe(2)
    expect(r.stderr).toContain('--base-dir only works with --new-since')
    expect(r.stdout).toBe('')
  })

  // A data dir with all 8 daily files: the real ones, apart from `replace` ({ relative path: content }) and `drop`
  const dataDir = ({ replace = {}, drop = [] } = {}) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-daily-'))
    for (const f of [...EN_DAILY_FILES, ...ZH_DAILY_FILES].filter(f => !drop.includes(f))) {
      fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true })
      fs.writeFileSync(path.join(dir, f), replace[f] ?? fs.readFileSync(path.join(DATA_DIR, f)))
    }
    return dir
  }

  // Exit 1 = content errors, with the id and field; a data dir without topics.yml uses src/data/topics.yml
  it('exits 1 with the id and field for a broken item, using the default topics.yml when the data dir has none', () => {
    const dir = dataDir({ replace: { 'daily/en/beginner/patterns.yml': [
      'level: beginner',
      'patterns:',
      '  - id: no-examples',
      '    pack: daily',
      "    pattern: \"I'd like ...\"",
      '    meaning: 我想要',
      '    when: 點餐時用。',
      '    task: 點一杯飲料',
      "    match: [\"i'd like\"]",
      '    choice: { situation: 點餐, options: [a, b, c], answer: 0, explain: e }',
      '  -',
      '',
    ].join('\n') } })
    try {
      const r = cli('--data-dir', dir)
      expect(r.status, r.stderr).toBe(1)
      expect(r.stdout).toContain('ERROR pattern:beginner:no-examples examples:')
      expect(r.stdout).toContain('ERROR pattern:beginner:#1 entry:')
      expect(r.stdout).not.toContain('pack "daily" is not in')
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })

  // An English file without its list, an empty file and a file without `level:` are structure errors, never an empty list
  it('exits 1 naming the file and field for a missing patterns / words key, an empty file, or a missing level', () => {
    const vocab = fs.readFileSync(path.join(DATA_DIR, 'daily/en/intermediate/vocab.yml'), 'utf8')
    const cases = [
      ['daily/en/beginner/vocab.yml', 'level: beginner\n', 'ERROR word:beginner words: daily/en/beginner/vocab.yml: words missing'],
      ['daily/en/beginner/patterns.yml', 'level: beginner\n', 'ERROR pattern:beginner patterns: daily/en/beginner/patterns.yml: patterns missing'],
      ['daily/en/advanced/patterns.yml', '   \n', 'ERROR pattern:advanced file: daily/en/advanced/patterns.yml is empty or not a YAML mapping'],
      ['daily/en/intermediate/vocab.yml', vocab.replace(/^level: intermediate\n/m, ''), 'ERROR word:intermediate level: daily/en/intermediate/vocab.yml: level missing'],
    ]
    expect(cases[3][1]).not.toBe(vocab)
    for (const [f, content, message] of cases) {
      const dir = dataDir({ replace: { [f]: content } })
      try {
        const r = cli('--data-dir', dir)
        expect(r.status, f).toBe(1)
        expect(r.stdout).toContain(message)
      } finally {
        fs.rmSync(dir, { recursive: true, force: true })
      }
    }
  })

  // A daily yml that doesn't parse: exit 2 (the check could not run), naming the file
  it('exits 2 naming the file when a daily yml does not parse (English, or Taiwan Mandarin read by check-zh.mjs)', () => {
    for (const f of ['daily/en/beginner/vocab.yml', 'daily/zh/beginner/vocab.yml']) {
      const dir = dataDir({ replace: { [f]: 'level: beginner\nwords: [\n' } })
      try {
        const r = cli('--data-dir', dir)
        expect(r.status, f).toBe(2)
        expect(r.stderr).toContain(f)
      } finally {
        fs.rmSync(dir, { recursive: true, force: true })
      }
    }
  })

  // Exit 2 = the check could not run: a missing daily file (English or Taiwan Mandarin), or a folder that isn't there
  it('exits 2 when any of the 8 daily files is missing, or --data-dir / --base-dir is not a folder', () => {
    for (const f of ['daily/en/advanced/vocab.yml', 'daily/zh/beginner/patterns.yml']) {
      const dir = dataDir({ drop: [f] })
      try {
        const r = cli('--data-dir', dir)
        expect(r.status, f).toBe(2)
        expect(r.stderr).toContain(f)
      } finally {
        fs.rmSync(dir, { recursive: true, force: true })
      }
    }
    const nowhere = path.join(os.tmpdir(), 'check-daily-no-such-folder')
    expect(fs.existsSync(nowhere)).toBe(false)
    for (const args of [['--data-dir', nowhere], ['--data-dir', DATA_DIR, '--new-since', 'base', '--base-dir', nowhere]]) {
      const r = cli(...args)
      expect(r.status, JSON.stringify(args)).toBe(2)
      expect(r.stderr).toContain('is not a folder')
    }
  })
})

// `definition`: the English explanation the widget shows with its "解釋" setting 英文 (docs/plans/content-plan.md §2.3 B)
describe('check-daily: definition', () => {
  const fieldErrors = levels => checkDailyAll(levels, topics, { exempt: [] }).errors.filter(e => e.field === 'definition')
  const wordDef = (definition, over = {}) => fieldErrors([level('beginner', [], [word({ definition, ...over })])])
  const patternDef = (definition, over = {}) => fieldErrors([level('beginner', [pattern({ definition, ...over })], [])])

  it('accepts the fixtures (a verb starting with "to ", a pattern explaining its use)', () => {
    expect(wordDef('to take something and give it back later')).toStrictEqual([])
    expect(patternDef('a polite way to ask for things')).toStrictEqual([])
  })

  it('needs one in beginner and intermediate, in a word and in a pattern; advanced may leave it out', () => {
    for (const lvl of ['beginner', 'intermediate']) {
      expect(fieldErrors([level(lvl, [pattern({ definition: undefined })], [word({ definition: undefined }), word({ id: 'x', definition: '  ' })])]).map(e => e.id))
        .toStrictEqual([`pattern:${lvl}:like-to`, `word:${lvl}:borrow`, `word:${lvl}:x`])
    }
    expect(fieldErrors([level('advanced', [pattern({ definition: undefined })], [word({ definition: undefined })])])).toStrictEqual([])
    expect(fieldErrors([level('advanced', [], [word({ definition: 'to borrow it' })])]).map(e => e.id)).toStrictEqual(['word:advanced:borrow'])
  })

  it('has no Chinese, Japanese or Korean character, and no full-width punctuation', () => {
    for (const bad of ['to take something 借入', 'to take something，and', 'to take 「something」', 'to take something あ', 'to take something 한']) {
      expect(wordDef(bad).map(e => e.message), bad).toStrictEqual([expect.stringContaining('Chinese, Japanese or Korean')])
    }
  })

  it('has a hard length limit (word 45, pattern 40) and only a warning over the target (word 40, pattern 30)', () => {
    expect(wordDef('to ' + 'x'.repeat(42))).toStrictEqual([])
    expect(wordDef('to ' + 'x'.repeat(43)).map(e => e.message)).toStrictEqual([expect.stringContaining('46 characters')])
    expect(patternDef('x'.repeat(40))).toStrictEqual([])
    expect(patternDef('x'.repeat(41)).map(e => e.message)).toStrictEqual([expect.stringContaining('41 characters')])
    const warn = levels => warningsOf(levels).filter(w => w[1] === 'definition')
    expect(warn([level('beginner', [], [word({ definition: 'to ' + 'x'.repeat(37) })])])).toStrictEqual([])
    expect(warn([level('beginner', [], [word({ definition: 'to ' + 'x'.repeat(38) })])])).toStrictEqual([['word:beginner:borrow', 'definition', 'length']])
    expect(warn([level('beginner', [pattern({ definition: 'x'.repeat(30) })], [])])).toStrictEqual([])
    expect(warn([level('beginner', [pattern({ definition: 'x'.repeat(31) })], [])])).toStrictEqual([['pattern:beginner:like-to', 'definition', 'length']])
    // over the hard limit is an error (and, being over the target too, also warns)
    expect(warn([level('beginner', [], [word({ definition: 'to ' + 'x'.repeat(43) })])])).toStrictEqual([['word:beginner:borrow', 'definition', 'length']])
  })

  it('does not contain the word itself, as a whole word in any case; the same root with an ending is fine', () => {
    expect(wordDef('to borrow money from someone').map(e => e.message)).toStrictEqual([expect.stringContaining('"borrow"')])
    expect(wordDef('to Borrow money')).toHaveLength(1)
    expect(wordDef('to use money (borrow) for a time')).toHaveLength(1)
    expect(wordDef('to take something; borrowing is common')).toStrictEqual([])
    expect(wordDef('to be a borrower of something')).toStrictEqual([])
  })

  it('does not contain a multi-word entry as a whole string, in any spacing, but the words apart are fine', () => {
    const putOn = over => ({ id: 'put-on', word: 'put on', pos: 'phr.', ...over })
    expect(wordDef('to put on clothes', putOn())).toHaveLength(1)
    expect(wordDef('to PUT  ON a hat', putOn())).toHaveLength(1)
    expect(wordDef('to start wearing something', putOn())).toStrictEqual([])
    expect(wordDef('to put a hat on your head', putOn())).toStrictEqual([])
  })

  it('does not contain any of a pattern\'s `match` entries (each one, not the pieces of the title)', () => {
    const two = { match: ['i think', 'because'] }
    expect(patternDef('a way to say I think so', two)).toHaveLength(1)
    expect(patternDef('a way to give a reason because of it', two)).toHaveLength(1)
    expect(patternDef('a way to give your view and a reason', two)).toStrictEqual([])
    expect(patternDef("a way to say I'd like something")).toHaveLength(1)
    expect(patternDef('a way to say I\u2019d like something')).toHaveLength(1)
    // the title's own words are not forbidden, only what `match` lists
    expect(patternDef('a way to ask what you like')).toStrictEqual([])
  })

  it('makes a verb (pos "v.") start with "to "; other parts of speech and phrasal verbs have no such rule', () => {
    expect(wordDef('taking something and giving it back').map(e => e.message)).toStrictEqual([expect.stringContaining('must start with "to "')])
    expect(wordDef('a thing you use', { pos: 'n.' })).toStrictEqual([])
    expect(wordDef('taking something and giving it back', { pos: 'phr.' })).toStrictEqual([])
  })
})
