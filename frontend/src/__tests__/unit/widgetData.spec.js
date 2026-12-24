import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import {
  buildWidgetData,
  loadDailyLevels,
  serializeWidgetData,
  OUTPUT_PATH,
} from '../../../scripts/build-widget-data.mjs'

const word = (over = {}) => ({
  id: 'borrow',
  word: 'borrow',
  pos: 'v.',
  phonetic: '/ˈbɑːroʊ/',
  meaning: '借入',
  example: { en: 'Can I borrow your umbrella?', zh: '我可以借你的傘嗎？' },
  collocations: ['borrow money', 'borrow a book', 'borrow time'],
  note: 'borrow 是借入',
  ...over,
})

const pattern = (over = {}) => ({
  id: 'like-to',
  pack: 'daily',
  pattern: "I'd like ...",
  meaning: '我想要……',
  when: '點餐時用。',
  examples: [
    { en: "I'd like to talk about the project schedule.", zh: '我想談一下專案的時程。' },
    { en: "I'd like a coffee.", zh: '請給我一杯咖啡。' },
  ],
  match: ["i'd like"],
  mistake: { wrong: 'I want to a coffee.', right: "I'd like a coffee. / I want a coffee.", why: '…' },
  ...over,
})

const level = (lvl, words, patterns) => ({ level: lvl, vocab: { words }, patterns: { patterns } })

describe('build-widget-data', () => {
  it('keeps only the widget fields, prefixes ids with kind and level, and picks the shortest example', () => {
    const data = buildWidgetData([level('beginner', [word()], [pattern()])])
    expect(data).toStrictEqual({
      words: [{
        id: 'word:beginner:borrow',
        word: 'borrow',
        phonetic: '/ˈbɑːroʊ/',
        meaning: '借入',
        example: { en: 'Can I borrow your umbrella?', zh: '我可以借你的傘嗎？' },
        note: 'borrow 是借入',
      }],
      patterns: [{
        id: 'pattern:beginner:like-to',
        pattern: "I'd like ...",
        meaning: '我想要……',
        when: '點餐時用。',
        example: { en: "I'd like a coffee.", zh: '請給我一杯咖啡。' },
        exampleRepeatsPattern: true,
        rectangularLine: '點餐時用。',
        mistake: { wrong: 'I want to a coffee.', right: "I'd like a coffee." },
      }],
    })
  })

  it('uses the first 2 collocations when a word has no note, and leaves both out when it has neither', () => {
    const data = buildWidgetData([level('beginner', [
      word({ id: 'a', note: undefined }),
      word({ id: 'b', note: undefined, collocations: undefined }),
    ], [])])
    expect(data.words[0].note).toBeUndefined()
    expect(data.words[0].collocations).toStrictEqual(['borrow money', 'borrow a book'])
    expect(data.words[1]).not.toHaveProperty('note')
    expect(data.words[1]).not.toHaveProperty('collocations')
  })

  it('flags an example that starts with the pattern before its first ellipsis, and shows `when` on the rectangular 3rd line only then', () => {
    const ex = en => [{ en, zh: '例句。' }]
    const data = buildWidgetData([level('beginner', [], [
      pattern({ id: 'starts', pattern: 'Can I ...?', examples: ex('can I sit here?') }),
      pattern({ id: 'zh-ellipsis', pattern: 'I think…… because ……', examples: ex('I think so because it is late.') }),
      pattern({ id: 'whole', pattern: "That's a fair point.", examples: ex("That's a fair point. Let's do it.") }),
      pattern({ id: 'other', pattern: 'In other words, ...', examples: ex('The drive takes an hour.') }),
      pattern({ id: 'leading-ellipsis', pattern: '... is that ...', examples: ex('The problem is that it is slow.') }),
    ])])
    expect(data.patterns.map(p => p.rectangularLine)).toStrictEqual([
      '點餐時用。', '點餐時用。', '點餐時用。', 'The drive takes an hour.', 'The problem is that it is slow.',
    ])
    expect(data.patterns.map(p => p.exampleRepeatsPattern)).toStrictEqual([true, true, true, false, false])
  })

  it('ignores the pattern\'s ending punctuation when the example carries on past it', () => {
    const ex = en => [{ en, zh: '例句。' }]
    const data = buildWidgetData([level('intermediate', [], [
      pattern({ id: 'period', pattern: "I'm not sure that's the best option.", examples: ex("I'm not sure that's the best option for a small team like ours.") }),
    ])])
    expect(data.patterns.map(p => [p.exampleRepeatsPattern, p.rectangularLine])).toStrictEqual([[true, '點餐時用。']])
  })

  it('turns six dots in Chinese text into …… and keeps English ...', () => {
    const data = buildWidgetData([level('beginner', [
      word({ meaning: '借......給', note: '說 lend me...... 不說 borrow me...', example: { en: 'Well...', zh: '嗯......' } }),
    ], [
      pattern({ meaning: '我想要......', when: '點餐......時用', examples: [{ en: "I'd like ...", zh: '我想要......' }] }),
    ])])
    const [w] = data.words
    const [p] = data.patterns
    expect([w.meaning, w.note, w.example.en, w.example.zh]).toStrictEqual(['借……給', '說 lend me…… 不說 borrow me...', 'Well...', '嗯……'])
    expect([p.pattern, p.meaning, p.when, p.example.en, p.example.zh]).toStrictEqual(["I'd like ...", '我想要……', '點餐……時用', "I'd like ...", '我想要……'])
  })

  it('leaves mistake out when a pattern has none', () => {
    const data = buildWidgetData([level('beginner', [], [pattern({ mistake: undefined })])])
    expect(data.patterns[0]).not.toHaveProperty('mistake')
  })

  it('keeps the same id in two levels apart, and rejects a duplicate within one level', () => {
    const data = buildWidgetData([
      level('beginner', [word({ id: 'advice' })], []),
      level('intermediate', [word({ id: 'advice' })], []),
    ])
    expect(data.words.map(w => w.id)).toStrictEqual(['word:beginner:advice', 'word:intermediate:advice'])
    expect(() => buildWidgetData([level('beginner', [word(), word()], [])]))
      .toThrow(/duplicate id word:beginner:borrow/)
  })

  it('rejects a missing required field instead of writing an item the widget cannot decode', () => {
    expect(() => buildWidgetData([level('beginner', [word({ meaning: ' ' })], [])]))
      .toThrow(/word:beginner:borrow\.meaning/)
    expect(() => buildWidgetData([level('beginner', [word({ pos: undefined })], [])]))
      .toThrow(/word:beginner:borrow\.pos/)
  })

  it('names the pattern and example when an example has no English sentence', () => {
    const examples = [{ en: 'I\'d like a coffee.', zh: '請給我一杯咖啡。' }, { zh: '只有中文。' }]
    expect(() => buildWidgetData([level('beginner', [], [pattern({ examples })])]))
      .toThrow('widget data: pattern:beginner:like-to.examples[1].en is missing or empty')
  })

  describe('real daily data', () => {
    const levels = loadDailyLevels()
    const data = buildWidgetData(levels)
    const nonEmpty = v => typeof v === 'string' && v.trim().length > 0

    it('has beginner + intermediate words and patterns with unique ids', () => {
      expect(levels.map(l => l.level)).toStrictEqual(['beginner', 'intermediate'])
      expect(data.words).toHaveLength(levels.reduce((n, l) => n + l.vocab.words.length, 0))
      expect(data.patterns).toHaveLength(levels.reduce((n, l) => n + l.patterns.patterns.length, 0))
      expect(data.words.length * data.patterns.length).toBeGreaterThan(0)
      const ids = [...data.words, ...data.patterns].map(x => x.id)
      expect(new Set(ids).size).toBe(ids.length)
    })

    it('fills every required field', () => {
      for (const w of data.words) {
        for (const v of [w.id, w.word, w.phonetic, w.meaning, w.example.en, w.example.zh]) expect(nonEmpty(v), w.id).toBe(true)
      }
      for (const p of data.patterns) {
        for (const v of [p.id, p.pattern, p.meaning, p.when, p.example.en, p.example.zh, p.rectangularLine]) expect(nonEmpty(v), p.id).toBe(true)
        if (p.mistake) expect(nonEmpty(p.mistake.wrong) && nonEmpty(p.mistake.right), p.id).toBe(true)
      }
    })

    it('matches the committed widget-data.json (run `npm run widget:data` after changing daily yml)', () => {
      expect(fs.readFileSync(OUTPUT_PATH, 'utf8')).toBe(serializeWidgetData(data))
    })
  })
})
