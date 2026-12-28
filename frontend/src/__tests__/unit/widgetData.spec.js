import { describe, it, expect, vi, afterEach } from 'vitest'
import fs from 'node:fs'
import {
  buildWidgetData,
  inlineTitle,
  keepClosingPunctuation,
  chooseCut,
  cutPosition,
  keepWordsTogether,
  loadDailyLevels,
  loadLockScreenExcluded,
  loadWidgetSegments,
  noBreakHyphens,
  serializeWidgetData,
  MAX_JOINED_CJK_RUN,
  NO_BREAK_HYPHEN,
  NO_BREAK_SPACE,
  OUTPUT_PATH,
  WORD_JOINER,
} from '../../../scripts/build-widget-data.mjs'
import { usesPattern } from '../../utils/patternMatch.js'
import { CJK_ANY, formsOf } from '../../../scripts/check-daily.mjs'
import { simplifiedIn } from '../../../scripts/check-zh.mjs'

// The widget text with the line-break characters taken out: U+2060 removed, U+00A0 back to a space,
// U+2011 back to a hyphen.
const plain = text => text.replaceAll(WORD_JOINER, '').replaceAll(NO_BREAK_SPACE, ' ').replaceAll(NO_BREAK_HYPHEN, '-')
const plainData = data => JSON.parse(plain(JSON.stringify(data)))
// A pattern's examples: one sentence with a placeholder translation.
const ex = en => [{ en, zh: '例句。' }]

const word = (over = {}) => ({
  id: 'borrow',
  word: 'borrow',
  pos: 'v.',
  phonetic: '/ˈbɑːroʊ/',
  meaning: '借入',
  definition: 'to take something and give it back later',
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
  definition: 'a polite way to ask for things',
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
    const data = plainData(buildWidgetData([level('beginner', [word()], [pattern()])]))
    expect(data).toStrictEqual({
      words: [{
        id: 'word:beginner:borrow',
        word: 'borrow',
        phonetic: '/ˈbɑːroʊ/',
        meaning: '借入',
        definition: 'to take something and give it back later',
        example: { en: 'Can I borrow your umbrella?', zh: '我可以借你的傘嗎？' },
        note: 'borrow 是借入',
      }],
      patterns: [{
        id: 'pattern:beginner:like-to',
        pattern: "I'd like ...",
        meaning: '我想要……',
        definition: 'a polite way to ask for things',
        when: '點餐時用。',
        example: { en: "I'd like a coffee.", zh: '請給我一杯咖啡。' },
        mistake: { wrong: 'I want to a coffee.', right: "I'd like a coffee." },
      }],
    })
  })

  it('glues a closing mark of the ✗ ✓ lines too, as in every other Chinese text, and leaves an English line as it is', () => {
    const data = buildWidgetData([level('beginner', [], [
      pattern({ mistake: { wrong: 'We have to change the plan.（其實只是建議）', right: 'What if we changed the plan?', why: '…' } }),
      pattern({ id: 'plain', mistake: { wrong: 'I want to a coffee.', right: "I'd like a coffee. / I want a coffee.", why: '…' } }),
    ])])
    expect(data.patterns[0].mistake.wrong).toBe(keepClosingPunctuation(keepWordsTogether('We have to change the plan.（其實只是建議）')))
    expect(data.patterns[0].mistake.wrong).toMatch(/議\u2060）$/)
    expect(plain(data.patterns[0].mistake.wrong)).toBe('We have to change the plan.（其實只是建議）')
    expect(data.patterns[1].mistake).toStrictEqual({ wrong: 'I want to a coffee.', right: "I'd like a coffee." })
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

  it('keeps a short Chinese run between punctuation, spaces or slashes and a short English phrase on one line, and leaves the text otherwise unchanged', () => {
    const joined = keepWordsTogether('我認為不……（比 I want 禮貌）')
    expect(joined).toContain('我\u2060認\u2060為\u2060不')
    expect(joined).toContain('I\u00A0want')
    expect(plain(joined)).toBe('我認為不……（比 I want 禮貌）')
    expect(keepWordsTogether('我得……／我必須……')).toBe('我\u2060得……／我\u2060必\u2060須……')
    expect(keepWordsTogether('你的……過得怎麼樣？')).toContain('過\u2060得\u2060怎\u2060麼\u2060樣')
    const long = '動詞 set up 是兩個字（The setup only takes five minutes.）。'
    expect(keepWordsTogether(long)).toContain('The setup only takes five minutes.')
    expect(keepWordsTogether("I'd like a coffee.")).toBe("I'd like a coffee.")
  })

  it('glues a closing mark to the character before it (U+2060), so it never starts a line, and leaves everything else as it is', () => {
    expect(keepClosingPunctuation('我覺得……，因為……')).toBe('我覺得\u2060…\u2060…\u2060，因為\u2060…\u2060…')
    expect(keepClosingPunctuation('你好嗎？謝謝。')).toBe('你好嗎\u2060？謝謝\u2060。')
    expect(keepClosingPunctuation('（比較禮貌）「好」')).toBe('（比較禮貌\u2060）「好\u2060」')
    // already glued, at the start of the text, after a space, and ASCII marks: unchanged
    expect(keepClosingPunctuation('好\u2060，')).toBe('好\u2060，')
    expect(keepClosingPunctuation('，好')).toBe('，好')
    expect(keepClosingPunctuation('好 ，')).toBe('好 ，')
    expect(keepClosingPunctuation('Hello, (world)!')).toBe('Hello, (world)!')
    expect(plain(keepClosingPunctuation('我覺得……，因為……'))).toBe('我覺得……，因為……')
    // after the run joiners: a run of 5 or 6 characters in front of "……，" is cut at a word boundary so that the piece up to the comma is 5 characters at most
    // ("目前我們｜已經……，"), a run of 4 or fewer stays whole
    const words = (...ws) => () => ws.map(segment => ({ segment, isWordLike: true }))
    const zh = (text, ...ws) => keepClosingPunctuation(keepWordsTogether(text), { segment: words(...ws) })
    expect(zh('目前我們已經……，下一步是……', '目前', '我們', '已經')).toBe('目\u2060前\u2060我\u2060們已\u2060經\u2060…\u2060…\u2060，下\u2060一\u2060步\u2060是\u2060…\u2060…')
    expect(zh('我們已經……，好')).toBe('我\u2060們\u2060已\u2060經\u2060…\u2060…\u2060，好')
    expect(zh('我覺得……，因為……')).toBe('我\u2060覺\u2060得\u2060…\u2060…\u2060，因\u2060為\u2060…\u2060…')
    expect(plain(zh('目前我們已經……，下一步是……', '目前', '我們', '已經'))).toBe('目前我們已經……，下一步是……')
    // the ellipsis never starts a line either: glued to the character (or the other ellipsis) before it; a long run in front of "：……" is cut the same way
    expect(keepClosingPunctuation('好……')).toBe('好\u2060…\u2060…')
    expect(keepClosingPunctuation('……好')).toBe('…\u2060…好')
    expect(keepClosingPunctuation('好 ……')).toBe('好 …\u2060…')
    // the cut is at a word boundary of the segmenter, the latest one that leaves the piece up to the ellipsis (what follows the cut, a closing mark before and after the ellipsis, the ellipsis) at 5 characters or fewer (a fixed segmenter stands in for ICU)
    const cutAt = (text, ...ws) => keepClosingPunctuation(keepWordsTogether(text), { segment: words(...ws) })
    expect(cutAt('我換個方式說：……', '我', '換個', '方式', '說')).toBe('我\u2060換\u2060個\u2060方\u2060式說\u2060：\u2060…\u2060…')
    // when no boundary leaves the piece (the characters after the cut, the colon, the ellipsis) at 5 characters, the latest boundary there is is used ("我換個｜方式說：……" is 6 wide)
    expect(cutAt('我換個方式說：……', '我換個', '方式說')).toBe('我\u2060換\u2060個方\u2060式\u2060說\u2060：\u2060…\u2060…')
    expect(cutAt('的一個缺點是……', '的', '一個', '缺點', '是')).toBe('的\u2060一\u2060個\u2060缺\u2060點是\u2060…\u2060…')
    // (a single boundary too far: it is still used) and a run with no boundary at all is cut inside the word, before its last two characters
    expect(cutAt('我換個方式說：……', '我', '換個方式說')).toBe('我換\u2060個\u2060方\u2060式\u2060說\u2060：\u2060…\u2060…')
    expect(cutAt('我的意思是……', '我的意思是')).toBe('我\u2060的\u2060意思\u2060是\u2060…\u2060…')
    // a closing mark after the ellipsis counts too ("已經……，" is 5 wide with two characters): the cut leaves one character
    expect(cutAt('目前我們已經……，好', '目前', '我們', '已經')).toBe('目\u2060前\u2060我\u2060們已\u2060經\u2060…\u2060…\u2060，好')
    expect(chooseCut(Array.from('我換個方式說'), 3, words('我', '換個', '方式', '說'))).toBe(5)
    // "的話" is one word: ICU's 說的 | 話 becomes 說 | 的話, and no cut falls between 的 and 話
    expect(chooseCut(Array.from('要我說的話'), 3, words('要', '我', '說的', '話'))).toBe(3)
    expect(cutAt('要我說的話，……', '要', '我', '說的', '話')).toBe('要\u2060我\u2060說的\u2060話\u2060，\u2060…\u2060…')
    expect(chooseCut(Array.from('我換個方式說'), 3, words('我換個方式說'))).toBeNull()
    // "從來沒有" is one word for ICU, two for us (override): the cut may fall between 從來 and 沒有
    expect(chooseCut(Array.from('我從來沒有'), 2, words('我', '從來沒有'))).toBe(3)
    expect(cutPosition('我\u2060從\u2060來沒\u2060有')).toBe(3)
    expect(cutPosition('我\u2060從\u2060來\u2060沒\u2060有')).toBeNull()
    // the cuts in the saved store, as the words they fall between ("|" is the cut): every one is a word boundary of the segmenter (or an override),
    // and the piece after it ends at most 5 characters before the ellipsis is over
    const expectedCuts = {
      'cut:2:我從來沒有': '我從來|沒有', 'cut:2:我的意思是': '我的意思|是', 'cut:2:的一個缺點是': '的一個缺點|是',
      'cut:3:上次你提到': '上次你|提到', 'cut:3:從現在算起': '從現在|算起', 'cut:3:我換個方式說': '我換個方式|說',
      'cut:3:根據我的經驗': '根據我的|經驗', 'cut:3:目前我們已經': '目前我們|已經', 'cut:3:要我說的話': '要我說|的話',
    }
    const store = loadWidgetSegments()
    expect(Object.keys(store).filter(k => k.startsWith('cut:')).sort()).toStrictEqual(Object.keys(expectedCuts).sort())
    for (const [key, shown] of Object.entries(expectedCuts)) {
      const at = cutPosition(store[key])
      const run = key.replace(/^cut:\d+:/, '')
      expect(Array.from(run).slice(0, at).join('') + '|' + Array.from(run).slice(at).join(''), key).toBe(shown)
      expect(plain(store[key]), key).toBe(run)
      expect(Array.from(run).length - at + Number(key.split(':')[1]), `${key} piece`).toBeLessThanOrEqual(5)
    }
    expect(plain(zh('我換個方式說：……'))).toBe('我換個方式說：……')
  })

  it('uses it in every Chinese text the widget shows: no closing mark in the data is preceded by a character it could break from', () => {
    const data = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'))
    const chinese = []
    for (const item of [...data.words, ...data.patterns]) {
      for (const field of ['meaning', 'lockMeaning', 'note', 'when']) if (item[field]) chinese.push([item.id, field, item[field]])
      for (const example of [item.example, item.lockExample]) if (example) chinese.push([item.id, 'example.zh', example.zh])
      if (item.mistake) for (const field of ['wrong', 'right']) chinese.push([item.id, `mistake.${field}`, item.mistake[field]])
    }
    const bad = chinese.filter(([, , text]) => /(?<=[^\s\u2060])[，。；：？！、）」』”’】》〉〕］｝…]/.test(text))
    expect(bad.map(([id, field]) => `${id} ${field}`)).toStrictEqual([])
    // the ✗ ✓ lines too: the one pattern that explains in Chinese has its closing 「）」 glued
    const whatIfWe = data.patterns.find(p => p.id === 'pattern:intermediate:what-if-we')
    expect(whatIfWe.mistake.wrong).toContain('\u2060）')
    expect(plain(whatIfWe.mistake.wrong)).toBe('We have to change the plan.（其實只是建議）')
    // the seven "……，" patterns the line-start check is about
    const status = data.patterns.find(p => p.id === 'pattern:intermediate:status-update')
    expect(status.meaning).toContain('\u2060…\u2060…\u2060，')
  })

  it('joins only within words in a Chinese run longer than 6 characters', () => {
    // A fixed segmenter instead of ICU (whose dictionary changes with Node): words 點餐 / 請求 / 表達想 / 做的事 / 時用
    const words = ['點餐', '請求', '表達想', '做的事', '時用']
    const segment = () => words.map(w => ({ segment: w, isWordLike: true }))
    const text = words.join('')
    const joined = keepWordsTogether(text, { segment })
    expect(joined).toBe(words.map(w => Array.from(w).join(WORD_JOINER)).join(''))
    expect(joined).not.toBe(Array.from(text).join(WORD_JOINER))
    expect(plain(joined)).toBe(text)
  })

  it('turns a hyphen inside an English word into a non-breaking hyphen in titles and Chinese text, not in English sentences', () => {
    expect(noBreakHyphens('How about + V-ing ...?')).toBe(`How about + V${NO_BREAK_HYPHEN}ing ...?`)
    expect(noBreakHyphens('- 1')).toBe('- 1')
    const data = buildWidgetData([level('beginner', [
      word({ note: '名詞 follow-up 中間有連字號', example: { en: 'A follow-up email.', zh: '後續 follow-up 信。' } }),
    ], [
      pattern({ pattern: 'How about + V-ing ...?', examples: ex('How about grabbing lunch?') }),
    ])])
    expect(data.words[0].note).toContain(`follow${NO_BREAK_HYPHEN}up`)
    expect(data.words[0].example.zh).toContain(`follow${NO_BREAK_HYPHEN}up`)
    expect(data.words[0].example.en).toBe('A follow-up email.')
    expect(data.patterns[0].pattern).toBe(`How about + V${NO_BREAK_HYPHEN}ing ...?`)
  })

  it('offers the inline widget the pattern lead and " ..." only when that is shorter than the lock screen title', () => {
    expect(inlineTitle("I'm not saying ...; what I'm saying is ...")).toBe("I'm not saying ...")
    expect(inlineTitle("Here's what I've been thinking: ...")).toBe("Here's what I've been thinking ...")
    expect(inlineTitle('Me neither. / I don\'t either.')).toBeUndefined()
    expect(inlineTitle("That's a fair point.")).toBeUndefined()
    expect(inlineTitle('... is that ...')).toBeUndefined()
    const data = buildWidgetData([level('beginner', [], [
      pattern({ id: 'long', pattern: "I'm not saying ...; what I'm saying is ..." }),
      pattern({ id: 'whole', pattern: "That's a fair point." }),
    ])])
    expect(data.patterns.map(p => p.inlineTitle)).toStrictEqual(["I'm not saying ...", undefined])
  })

  it('turns six dots in Chinese text into …… and keeps English ...', () => {
    const data = buildWidgetData([level('beginner', [
      word({ meaning: '借......給', note: '說 lend me...... 不說 borrow me...', example: { en: 'Well...', zh: '嗯......' } }),
    ], [
      pattern({ meaning: '我想要......', when: '點餐......時用', examples: [{ en: "I'd like ...", zh: '我想要......' }] }),
    ])])
    const [w] = plainData(data).words
    const [p] = plainData(data).patterns
    expect([w.meaning, w.note, w.example.en, w.example.zh]).toStrictEqual(['借……給', '說 lend me…… 不說 borrow me...', 'Well...', '嗯……'])
    expect([p.pattern, p.meaning, p.when, p.example.en, p.example.zh]).toStrictEqual(["I'd like ...", '我想要……', '點餐……時用', "I'd like ...", '我想要……'])
  })

  it('adds shorter lock screen texts only where they differ: first alternative, no bracket notes, first sense', () => {
    const data = plainData(buildWidgetData([level('beginner', [
      word({ id: 'take', meaning: '帶走；拿去（往別處）；搭乘' }),
      word({ id: 'plain', meaning: '借入' }),
    ], [
      pattern({ id: 'neither', pattern: 'Me neither. / I don\'t either.', meaning: '我也不......（附和否定的說法）' }),
      pattern({ id: 'need', meaning: '我得……／我必須……' }),
      pattern({ id: 'going', meaning: '我要／我打算……' }),
      pattern({ id: 'because', meaning: '我覺得……，因為……' }),
    ])]))
    expect(data.words.map(w => w.lockMeaning)).toStrictEqual(['帶走', undefined])
    expect(data.patterns.map(p => [p.lockTitle, p.lockMeaning])).toStrictEqual([
      ['Me neither.', '我也不……'], [undefined, '我得……'], [undefined, undefined], [undefined, undefined],
    ])
  })

  it('marks the lock screen exclusions from either list, and rejects an exclusion that is not an item', () => {
    const levels = [level('beginner', [word(), word({ id: 'lend' })], [pattern()])]
    const data = buildWidgetData(levels, { left: ['pattern:beginner:like-to'], right: ['word:beginner:lend'] })
    expect([...data.words, ...data.patterns].map(x => x.lockScreen)).toStrictEqual([undefined, false, false])
    expect(() => buildWidgetData(levels, { left: ['pattern:beginner:gone'] })).toThrow(/lock screen exclusion \(left\) pattern:beginner:gone/)
    expect(() => buildWidgetData(levels, { right: ['word:beginner:gone'] })).toThrow(/lock screen exclusion \(right\) word:beginner:gone/)
  })

  it('copies an optional lockExample with the same checks and display text as example, and leaves it out when absent', () => {
    const data = buildWidgetData([level('beginner', [
      word({ lockExample: { en: 'Can I borrow this?', zh: '我可以借這個嗎？' } }),
      word({ id: 'lend' }),
    ], [
      pattern({ lockExample: { en: "I'd like tea.", zh: '我想要......茶。' } }),
    ])])
    expect(plain(data.words[0].lockExample.zh)).toBe('我可以借這個嗎？')
    expect(data.words[0].lockExample.zh).toContain(WORD_JOINER)
    expect(data.words[1]).not.toHaveProperty('lockExample')
    expect(plainData(data).patterns[0].lockExample).toStrictEqual({ en: "I'd like tea.", zh: '我想要……茶。' })
    expect(() => buildWidgetData([level('beginner', [word({ lockExample: { en: 'Hi.' } })], [])]))
      .toThrow('widget data: word:beginner:borrow.lockExample.zh is missing or empty')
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

  it('requires the English explanation (definition) of every word and pattern, and keeps it as written', () => {
    expect(() => buildWidgetData([level('beginner', [word({ definition: undefined })], [])]))
      .toThrow('widget data: word:beginner:borrow.definition is missing or empty')
    expect(() => buildWidgetData([level('beginner', [word({ definition: ' ' })], [])]))
      .toThrow(/word:beginner:borrow\.definition/)
    expect(() => buildWidgetData([level('beginner', [], [pattern({ definition: undefined })])]))
      .toThrow('widget data: pattern:beginner:like-to.definition is missing or empty')
    const data = buildWidgetData([level('intermediate', [word({ definition: 'a follow-up, or one more step' })], [pattern({ definition: 'to say yes (a no-fuss reply)' })])])
    // a hyphen inside an English word of the definition gets the non-breaking hyphen, like the word and pattern titles (an example's English does not)
    expect(data.words[0].definition).toBe(`a follow${NO_BREAK_HYPHEN}up, or one more step`)
    expect(data.patterns[0].definition).toBe(`to say yes (a no${NO_BREAK_HYPHEN}fuss reply)`)
  })

  it('names the pattern and example when an example has no English sentence', () => {
    const examples = [{ en: 'I\'d like a coffee.', zh: '請給我一杯咖啡。' }, { zh: '只有中文。' }]
    expect(() => buildWidgetData([level('beginner', [], [pattern({ examples })])]))
      .toThrow('widget data: pattern:beginner:like-to.examples[1].en is missing or empty')
  })

  describe('real daily data', () => {
    const levels = loadDailyLevels()
    const excluded = loadLockScreenExcluded()
    // Long Chinese runs come from the saved segmentation, as npm run widget:data builds them
    const segments = loadWidgetSegments()
    const data = buildWidgetData(levels, excluded, { segments })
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
        for (const v of [p.id, p.pattern, p.meaning, p.when, p.example.en, p.example.zh]) expect(nonEmpty(v), p.id).toBe(true)
        if (p.mistake) expect(nonEmpty(p.mistake.wrong) && nonEmpty(p.mistake.right), p.id).toBe(true)
      }
    })

    it('changes Chinese display text only by the line-break joiners', () => {
      const zh = text => text.replace(/\.{6}/g, '……')
      const source = new Map(levels.flatMap(l => [
        ...l.vocab.words.map(w => [`word:${l.level}:${w.id}`, w]),
        ...l.patterns.patterns.map(p => [`pattern:${l.level}:${p.id}`, p]),
      ]))
      for (const w of data.words) {
        const s = source.get(w.id)
        expect([w.word, w.meaning, w.example.zh, w.note ?? '', w.lockExample?.zh ?? ''].map(plain), w.id)
          .toStrictEqual([s.word, ...[s.meaning, s.example.zh, s.note ?? '', s.lockExample?.zh ?? ''].map(zh)])
      }
      for (const p of data.patterns) {
        const s = source.get(p.id)
        const example = s.examples.find(e => e.en === p.example.en)
        expect([p.pattern, p.meaning, p.when, p.example.zh, p.lockExample?.zh ?? ''].map(plain), p.id)
          .toStrictEqual([s.pattern, ...[s.meaning, s.when, example.zh, s.lockExample?.zh ?? ''].map(zh)])
        if (p.mistake) {
          expect([p.mistake.wrong, p.mistake.right].map(plain), p.id).toStrictEqual([s.mistake.wrong, s.mistake.right.split(' / ')[0].trim()])
        }
      }
    })

    // lockExample (the example widget's sentence) has to use what it teaches: a pattern's every `match`
    // (usesPattern, as daily practice checks a sentence), a word's every word in a common form (formsOf and its
    // IRREGULAR table, both in scripts/check-daily.mjs: a missing irregular form goes there).
    // Its Chinese is Traditional (check-zh.mjs's Simplified list). Naturalness and level are left to review.
    const words = text => text.toLowerCase().replace(/[’]/g, "'").match(/[a-z']+/g) ?? []
    const usesWord = (sentence, headword) => {
      const have = words(sentence)
      return words(headword).every(part => have.some(w => formsOf(part).has(w)))
    }

    it('writes every lockExample with the word or pattern it teaches, in Traditional Chinese', () => {
      const source = new Map(levels.flatMap(l => [
        ...l.vocab.words.map(w => [`word:${l.level}:${w.id}`, w]),
        ...l.patterns.patterns.map(p => [`pattern:${l.level}:${p.id}`, p]),
      ]))
      for (const item of [...data.words, ...data.patterns].filter(x => x.lockExample)) {
        const s = source.get(item.id)
        const uses = item.id.startsWith('word:') ? usesWord(s.lockExample.en, s.word) : usesPattern(s.lockExample.en, s.match)
        expect(uses, `${item.id}: "${s.lockExample.en}"`).toBe(true)
        expect(simplifiedIn(s.lockExample.zh), item.id).toStrictEqual([])
      }
    })

    // A fixed sentence (a pattern with no "..." or " + " slot) is taught word for word, so its lockExample has to
    // carry the whole sentence (one of its " / " alternatives), ending punctuation and case aside.
    const sentenceText = text => text.toLowerCase().replace(/[’]/g, "'").replace(/[.!?]+$/, '').trim()
    const carriesFixedSentence = (sentence, pattern) =>
      pattern.split(' / ').some(alt => sentenceText(sentence).includes(sentenceText(alt)))

    it('writes the whole fixed sentence into the lockExample of a pattern without a slot', () => {
      const fixed = levels.flatMap(l => l.patterns.patterns)
        .filter(p => p.lockExample && !p.pattern.includes('...') && !p.pattern.includes(' + '))
      expect(fixed.length).toBeGreaterThan(0)
      for (const p of fixed) expect(carriesFixedSentence(p.lockExample.en, p.pattern), `${p.id}: "${p.lockExample.en}"`).toBe(true)
    })

    it('checks a fixed sentence word for word, apart from ending punctuation and case', () => {
      expect(carriesFixedSentence("I'm afraid I don't quite agree with that.", "I'm afraid I don't quite agree.")).toBe(true)
      expect(carriesFixedSentence("I'm afraid I don't agree with that.", "I'm afraid I don't quite agree.")).toBe(false)
      expect(carriesFixedSentence('Hi! What have you been up to lately?', 'What have you been up to lately?')).toBe(true)
      expect(carriesFixedSentence("I don't either, to be honest.", "Me neither. / I don't either.")).toBe(true)
    })

    it('checks lockExample words with their common forms', () => {
      expect(usesWord('She borrowed my pen.', 'borrow')).toBe(true)
      expect(usesWord("We're planning a trip.", 'plan')).toBe(true)
      expect(usesWord('I took care of it.', 'take care of')).toBe(true)
      expect(usesWord('I lent it to her.', 'borrow')).toBe(false)
    })

    it('matches the committed widget-data.json (run `npm run widget:data` after changing daily yml)', () => {
      expect(fs.readFileSync(OUTPUT_PATH, 'utf8')).toBe(serializeWidgetData(data))
    })

    // The small widget shows `when` in 2 lines at most (1 in some layouts) and cuts the rest, so its first sentence,
    // up to the first ，。；？！ (not counted), is at most 16 characters and says on its own when the pattern is used
    // (docs/plans/content-plan.md §2.3 C). These 11 were written before the rule and get rewritten in phase 2;
    // the list can only get shorter.
    const WHEN_LEAD_EXEMPT = [
      'pattern:beginner:what-do-you-think-of', 'pattern:beginner:planning-to', 'pattern:beginner:me-neither',
      'pattern:beginner:how-was-your', 'pattern:intermediate:id-say-because', 'pattern:intermediate:not-saying',
      'pattern:intermediate:building-on', 'pattern:intermediate:what-i-mean-is', 'pattern:intermediate:in-other-words',
      'pattern:intermediate:so-youre-saying', 'pattern:intermediate:status-update',
    ]
    // The original 11 (docs/plans/content-plan.md §2.3 C), frozen: WHEN_LEAD_EXEMPT may only lose entries, never take new ones
    const WHEN_LEAD_EXEMPT_ORIGINAL = [
      'pattern:beginner:what-do-you-think-of', 'pattern:beginner:planning-to', 'pattern:beginner:me-neither',
      'pattern:beginner:how-was-your', 'pattern:intermediate:id-say-because', 'pattern:intermediate:not-saying',
      'pattern:intermediate:building-on', 'pattern:intermediate:what-i-mean-is', 'pattern:intermediate:in-other-words',
      'pattern:intermediate:so-youre-saying', 'pattern:intermediate:status-update',
    ]
    const whenLead = when => Array.from(when.replace(/\.{6}/g, '……').split(/[，。；？！]/)[0])

    it('keeps the first sentence of `when` to 16 characters, apart from WHEN_LEAD_EXEMPT (only original entries, only gets shorter)', () => {
      const over = levels.flatMap(l => l.patterns.patterns.filter(p => whenLead(p.when).length > 16).map(p => `pattern:${l.level}:${p.id}`))
      expect(over.filter(id => !WHEN_LEAD_EXEMPT.includes(id)), 'first sentence of `when` over 16 characters').toStrictEqual([])
      expect(WHEN_LEAD_EXEMPT.filter(id => !over.includes(id)), 'fixed: take it off WHEN_LEAD_EXEMPT').toStrictEqual([])
      expect(WHEN_LEAD_EXEMPT.filter(id => !WHEN_LEAD_EXEMPT_ORIGINAL.includes(id)), 'WHEN_LEAD_EXEMPT can only lose entries').toStrictEqual([])
    })

    it('bundles an English explanation (definition) in every item, with no CJK character, and every item has a yml one to match', () => {
      const bundled = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'))
      const items = [...bundled.words, ...bundled.patterns]
      expect(items.filter(i => typeof i.definition !== 'string' || !i.definition.trim()).map(i => i.id)).toStrictEqual([])
      expect(items.filter(i => CJK_ANY.test(i.definition)).map(i => i.id)).toStrictEqual([])
      const ymlCount = levels.reduce((n, l) => n + l.vocab.words.length + l.patterns.patterns.length, 0)
      expect(items).toHaveLength(ymlCount)
    })

    it('measures the first sentence of `when` up to the first ，。；？！', () => {
      expect(whenLead('點餐時用。之後再說').join('')).toBe('點餐時用')
      expect(whenLead('對方問你意見時；也可以……').join('')).toBe('對方問你意見時')
      expect(whenLead('問對方：週末、假期').join('')).toBe('問對方：週末、假期')
    })

    // scripts/widget-segments.json keeps the word segmentation of every long Chinese run (over 6 characters), so the
    // JSON doesn't change when Node's ICU dictionary does. A fake segmenter (cuts every 2 characters) stands in for ICU:
    // with the store complete it is never used (5b); with a run missing it is, and the JSON differs (5c). Both ways of
    // swapping it: passed in, and Intl.Segmenter stubbed after import (the default is created when a run needs it).
    describe('saved word segmentation', () => {
      afterEach(() => vi.unstubAllGlobals())

      const everyTwo = run => run.match(/[\s\S]{1,2}/gu).map(segment => ({ segment, isWordLike: true }))
      class EveryTwoSegmenter {
        segment(run) { return everyTwo(run) }
      }
      const stubSegmenter = () => vi.stubGlobal('Intl', Object.create(Intl, { Segmenter: { value: EveryTwoSegmenter } }))
      const committed = fs.readFileSync(OUTPUT_PATH, 'utf8')
      const build = options => serializeWidgetData(buildWidgetData(levels, excluded, options))
      const joinedByFake = run => everyTwo(run).map(({ segment }) => Array.from(segment).join(WORD_JOINER)).join('')
      // The store without its first run the fake segmenter joins differently (some come out the same, which would
      // show no difference); no such run fails the test instead of passing quietly
      const storeMissingOne = () => {
        const run = Object.keys(segments).find(r => !r.startsWith('cut:') && segments[r] !== joinedByFake(r))
        expect(run, 'a saved run the fake segmenter joins differently').toBeDefined()
        return Object.fromEntries(Object.entries(segments).filter(([r]) => r !== run))
      }

      it('holds exactly the long Chinese runs the data uses (run `npm run widget:data` after changing daily yml)', () => {
        const used = new Map()
        buildWidgetData(levels, excluded, { segments, used })
        expect(Object.keys(segments).sort()).toStrictEqual([...used.keys()].sort())
        // the long runs, and the cuts of a 5 or 6 character run in front of "……" ("cut:<run>")
        const runs = Object.keys(segments).filter(r => !r.startsWith('cut:'))
        expect(runs.filter(r => Array.from(r).length <= MAX_JOINED_CJK_RUN)).toStrictEqual([])
        for (const run of runs) expect(plain(segments[run]), run).toBe(run)
        for (const key of Object.keys(segments).filter(r => r.startsWith('cut:'))) expect(plain(segments[key]), key).toBe(key.replace(/^cut:\d+:/, ''))
      })

      it('gives the committed JSON with another segmenter passed in, since every long run is saved', () => {
        expect(build({ segments, segment: everyTwo })).toBe(committed)
      })

      it('gives a different JSON with that segmenter passed in once a used run is missing from the store', () => {
        expect(build({ segments: storeMissingOne(), segment: everyTwo })).not.toBe(committed)
      })

      it('gives a different JSON once a cut is missing from the store and the segmenter cuts elsewhere (the saved cuts are what is used)', () => {
        // a cut the one-word segmenter below would put elsewhere (before the first character after the first)
        const cutKey = 'cut:3:我換個方式說'
        expect(segments[cutKey]).toBeDefined()
        const withoutCut = Object.fromEntries(Object.entries(segments).filter(([k]) => k !== cutKey))
        expect(build({ segments: withoutCut, segment: () => [{ segment: 'x', isWordLike: true }] })).not.toBe(committed)
        expect(build({ segments, segment: () => [{ segment: 'x', isWordLike: true }] })).toBe(committed)
      })

      it('gives the committed JSON with Intl.Segmenter stubbed after import, since every long run is saved', () => {
        stubSegmenter()
        expect(build({ segments })).toBe(committed)
      })

      it('gives a different JSON with Intl.Segmenter stubbed once a used run is missing (the segmenter is made at call time)', () => {
        stubSegmenter()
        expect(build({ segments: storeMissingOne() })).not.toBe(committed)
      })
    })
  })
})
