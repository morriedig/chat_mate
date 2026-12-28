// Writes ios/App/ChatMateWidget/widget-data.json for the English app's lock screen widget
// (docs/plans/lockscreen-widget.md). Reads only src/data/daily/en/beginner and src/data/daily/en/intermediate
// (vocab.yml, patterns.yml). Run: npm run widget:data
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const FRONTEND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(path.join(FRONTEND, 'package.json'))
const yaml = require('js-yaml')

const WIDGET_LEVELS = ['beginner', 'intermediate']
const DAILY_DIR = path.join(FRONTEND, 'src/data/daily/en')
export const OUTPUT_PATH = path.join(FRONTEND, 'ios/App/ChatMateWidget/widget-data.json')
// Items left out of the lock screen widgets, in two lists: `left` (cut in the word / pattern widget even in their
// short versions) and `right` (the example widget fits none of its layouts). Both widgets draw from the same pool,
// so an id in either list is `lockScreen: false`. Measured and written by WidgetSnapshots/render.swift
// (--write-lock-screen-excluded); render fails when the committed lists go stale.
const LOCK_SCREEN_EXCLUDED_PATH = path.join(FRONTEND, 'ios/App/WidgetSnapshots/lock-screen-excluded.json')
// Saved word segmentation of the long Chinese runs (more than 6 characters) the data uses: { run: joined run }.
// Rewritten by `npm run widget:data` only; see keepWordsTogether.
export const SEGMENTS_PATH = path.join(FRONTEND, 'scripts/widget-segments.json')

function required(value, where) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`widget data: ${where} is missing or empty`)
  return value
}

// Chinese text: six ASCII dots become the Chinese ellipsis "……"; English "..." stays as it is.
function zhText(value) {
  return value.replace(/\.{6}/g, '……')
}

// Line breaks in Chinese text shown on the widget. A short Chinese run between punctuation, spaces or slashes
// (6 characters or fewer: "我必須", "過得怎麼樣", "我認為不") gets U+2060 WORD JOINER between all its characters, so
// it never breaks inside ("我｜必須"); a longer run is cut into words and only each word is joined.
// A short English phrase inside Chinese ("比 I want 禮貌") is kept together with U+00A0. Longer English runs keep their
// spaces: a joined sentence wider than the small widget would get broken in the middle of a word instead.
// Display only.
//
// Long runs and the word segmenter (`options`, all optional):
//   segments: { run: joined run } saved results (scripts/widget-segments.json); a run found here is used as saved,
//     so a Node upgrade (a new ICU word dictionary) doesn't change the JSON or the line breaks render measured.
//   segment: run => [{ segment, isWordLike }] for a run that isn't saved; by default a zh-Hant Intl.Segmenter,
//     created only when a run actually needs it (never at import, so tests can pass or stub another one).
//   used: a Map that collects every long run with the result used (the command line writes it back as the store).
export const WORD_JOINER = '\u2060'
export const NO_BREAK_SPACE = '\u00A0'
export const NO_BREAK_HYPHEN = '\u2011'
const CJK = /[\u3400-\u9FFF\uF900-\uFAFF]/
const CJK_RUN = /[\u3400-\u9FFF\uF900-\uFAFF]+/g
const ENGLISH_RUN = /[A-Za-z0-9][A-Za-z0-9'’-]*(?: [A-Za-z0-9][A-Za-z0-9'’-]*)+/g
const MAX_JOINED_WORDS = 3
const MAX_JOINED_CHARS = 15
export const MAX_JOINED_CJK_RUN = 6

const joinCharacters = text => Array.from(text).join(WORD_JOINER)

const icuSegment = run => [...new Intl.Segmenter('zh-Hant', { granularity: 'word' }).segment(run)]

function joinLongRun(run, { segments, segment = icuSegment, used } = {}) {
  const saved = segments && Object.hasOwn(segments, run) ? segments[run] : undefined
  const joined = saved ?? segment(run).map(({ segment: s, isWordLike }) => (isWordLike ? joinCharacters(s) : s)).join('')
  used?.set(run, joined)
  return joined
}

export function keepWordsTogether(text, options = {}) {
  if (!CJK.test(text)) return text
  const phrases = text.replace(ENGLISH_RUN, run =>
    run.split(' ').length <= MAX_JOINED_WORDS && run.length <= MAX_JOINED_CHARS ? run.replaceAll(' ', NO_BREAK_SPACE) : run)
  return phrases.replace(CJK_RUN, run => (Array.from(run).length <= MAX_JOINED_CJK_RUN ? joinCharacters(run) : joinLongRun(run, options)))
}

// A hyphen inside an English word ("V-ing", "follow-up") becomes U+2011 NON-BREAKING HYPHEN, so the word never
// breaks at it. Display only (titles and Chinese text), like the joiners above.
export function noBreakHyphens(text) {
  return text.replace(/(?<=[A-Za-z])-(?=[A-Za-z])/g, NO_BREAK_HYPHEN)
}

// A closing mark (，。；：？！、 and the full-width closing brackets and quotes) and the ellipsis "…" never start a line: U+2060 in front of each
// glues it to the character before it, so a line break cannot fall between them. The joiners above only cover the Chinese runs, not the "……" in front of a
// "，" ("我覺得……，因為……" broke after the ellipsis and the comma started the next line). Display only.
//
// A run of 5 or 6 characters in front of "……" (with or without a closing mark between: "我換個方式說：……", or after it: "目前我們已經……，") would
// become one unbreakable piece wider than the small widget on an iPhone SE (8 or 9 characters at 15pt in 116pt): SwiftUI then lets the ellipsis
// hang and breaks before it anyway. So the run is cut once, so that the piece that ends at the ellipsis (the characters after the cut, a closing mark
// before the ellipsis, the ellipsis, a closing mark after it) is at most CUT_PIECE_MAX (5) characters: always at a word boundary of the zh-Hant word
// segmenter, the latest one that fits ("我換個方式｜說：……"). When no boundary fits, the latest boundary there is is used (a longer piece), and only a run
// with no boundary at all is cut inside a word; the command line prints a NOTE for both, with the item (for a cut inside a word only
// when the cut is first made; once saved in the store it is reused silently). The text before the cut stays one piece. A run of
// 4 or fewer stays whole. The cut is saved in the segment store under "cut:<after>:<run>" like the long runs, so a Node upgrade doesn't move it.
const CJK_CHAR = '[\\u3400-\\u9FFF\\uF900-\\uFAFF]'
const CLOSING_MARKS = '，。；：？！、）」』”’】》〉〕］｝'
const CUT_PIECE_MAX = 5
const CUT_KEY = 'cut:'
const CLOSING_PUNCTUATION = new RegExp(`(?<=[^\\s\\u2060])(?=[${CLOSING_MARKS}…])`, 'g')
const LONG_RUN_BEFORE_CLOSING = new RegExp(`((?:${CJK_CHAR}\\u2060){4,}${CJK_CHAR})(?=(?:\\u2060[${CLOSING_MARKS}])?\\u2060…)`, 'g')
// what follows the run up to the end of the ellipsis piece: a closing mark, the ellipsis, a closing mark
const AFTER_RUN = new RegExp(`^(?:\\u2060[${CLOSING_MARKS}])?(?:\\u2060…)+(?:\\u2060[${CLOSING_MARKS}])?`)

// Word boundary overrides, for where the zh-Hant word segmenter (ICU) joins too much or splits too much for a cut in front of "……". Each entry is
// one reading of ours, not a rule; every other cut is the segmenter's.
//   join:  ICU splits a word, so the cut never falls inside it and falls before and after it. "的話" ("if"): ICU gives 說的 | 話 for "要我說的話", and
//          "的｜話" would leave "話，……" at the start of a line on the widget.
//   split: ICU joins two words, so a cut may fall between them ("|" marks it). "從來|沒有": ICU gives 從來沒有 as one word, which leaves "我｜從來沒有……"
//          (a piece of 6 characters, one layout smaller on an iPhone SE at xxxLarge) instead of "我從來｜沒有……".
const BOUNDARY_OVERRIDES = { join: ['的話'], split: ['從來|沒有'] }

// Where a run (an array of characters) is cut, `after` being how many characters follow it in its piece: always at a word boundary of `segment`, the
// latest one that leaves at most CUT_PIECE_MAX - after characters after it. With no boundary that fits, the latest boundary there is (a longer piece);
// null only when the run has no boundary at all (one word: the cut then falls inside it).
export function chooseCut(chars, after = 2, segment = icuSegment) {
  const plain = chars.join('')
  const boundaries = new Set()
  let at = 0
  for (const { segment: word } of segment(plain)) {
    at += Array.from(word).length
    boundaries.add(at)
  }
  const startOf = i => Array.from(plain.slice(0, i)).length
  for (const word of BOUNDARY_OVERRIDES.join) {
    const length = Array.from(word).length
    for (let i = plain.indexOf(word); i >= 0; i = plain.indexOf(word, i + 1)) {
      for (let k = startOf(i) + 1; k < startOf(i) + length; k++) boundaries.delete(k)
      boundaries.add(startOf(i))
      boundaries.add(startOf(i) + length)
    }
  }
  for (const pair of BOUNDARY_OVERRIDES.split) {
    const [front, back] = pair.split('|')
    for (let i = plain.indexOf(front + back); i >= 0; i = plain.indexOf(front + back, i + 1)) boundaries.add(startOf(i) + Array.from(front).length)
  }
  const inside = [...boundaries].filter(b => b >= 1 && b < chars.length).sort((a, b) => a - b)
  return [...inside].reverse().find(b => chars.length - b + after <= CUT_PIECE_MAX) ?? inside.at(-1) ?? null
}

// Where a saved cut falls: the number of characters before the one place of the run with no joiner in front of it (null if there is none)
export function cutPosition(joined) {
  let index = 0, joinerBefore = false
  for (const c of joined) {
    if (c === WORD_JOINER) { joinerBefore = true; continue }
    if (index >= 1 && !joinerBefore) return index
    index++
    joinerBefore = false
  }
  return null
}

function cutLongRun(chain, following, { segments, segment, used, notes } = {}) {
  const plain = chain.replaceAll(WORD_JOINER, '')
  const after = Array.from((AFTER_RUN.exec(following) ?? [''])[0].replaceAll(WORD_JOINER, '')).length
  const key = `${CUT_KEY}${after}:${plain}`
  const saved = segments && Object.hasOwn(segments, key) ? segments[key] : undefined
  let joined = saved
  if (joined === undefined) {
    const chars = Array.from(plain)
    const chosen = chooseCut(chars, after, segment)
    if (chosen === null) notes?.push(`no word boundary in "${plain}": cut inside the word, before its last two characters`)
    const at = chosen ?? Math.max(1, chars.length - 2)
    joined = chars.map((c, i) => (i === 0 || i === at ? c : WORD_JOINER + c)).join('')
  }
  used?.set(key, joined)
  return joined
}

export function keepClosingPunctuation(text, options = {}) {
  return text.replace(CLOSING_PUNCTUATION, WORD_JOINER).replace(LONG_RUN_BEFORE_CLOSING, (chain, _run, offset, whole) => cutLongRun(chain, whole.slice(offset + chain.length), options))
}

// Chinese text as shown: the Chinese ellipsis, then words kept together, then closing marks kept with what is before them.
function zhDisplay(value, options) {
  return noBreakHyphens(keepClosingPunctuation(keepWordsTogether(zhText(value), options), options))
}

// The English explanation (`definition`, shown when the widget's "解釋" setting is 英文): the text as written, with
// non-breaking hyphens, like the word and pattern titles (an example's English has none)
function englishDisplay(value) {
  return noBreakHyphens(value)
}

function buildExample(e, where, options) {
  return { en: required(e?.en, `${where}.en`), zh: zhDisplay(required(e?.zh, `${where}.zh`), options) }
}

// The pattern's own words before its first placeholder: "..." / "……", or " + " as in "How about + V-ing"
// (e.g. "I'd like" for "I'd like ...", "How about" for "How about + V-ing ...?").
function patternLeadText(pattern) {
  return pattern.split(/\.\.\.|……|\s\+\s/)[0].trim().replace(/[.?!\s]+$/, '')
}

// "Me neither. / I don't either." → "Me neither."; also the first answer of mistake.right.
function firstAlternative(text) {
  return text.split(' / ')[0].trim()
}

// Lock screen versions (shown only when the full text does not fit there): a pattern's first alternative
// ("Me neither. / I don't either." → "Me neither."), and a meaning without notes in brackets and cut to its
// first sense at "；" (or at "／" between two whole senses: "我得……／我必須……" → "我得……")
// ("（向別人）借入" → "借入", "帶走；拿去（往別處）；搭乘" → "帶走"). Commas stay:
// in a pattern's meaning they are part of it ("我覺得……，因為……").
function lockTitle(pattern) {
  return firstAlternative(pattern)
}

// Inline lock screen widget: the pattern's lead and " ..." ("I'm not saying ...; what I'm saying is ..." →
// "I'm not saying ..."), only when that is shorter than the lock screen title. The widget measures and uses it
// only when the title is too wide for the line (WidgetInline.title).
export function inlineTitle(pattern) {
  const short = lockTitle(pattern)
  const lead = patternLeadText(short).replace(/[,;:]+$/, '')
  const candidate = lead ? `${lead} ...` : ''
  return candidate && candidate.length < short.length ? candidate : undefined
}

export function lockMeaning(meaning) {
  const first = zhText(meaning).replace(/（[^（）]*）|\([^()]*\)/g, '').split(/[；;]/)[0].trim()
  // "我得……／我必須……" are two whole senses; "我要／我打算……" shares its ending, so it stays
  const [alternative] = first.split('／')
  const short = alternative.endsWith('……') ? alternative : first
  return short || zhText(meaning)
}

function addLockScreenTexts(item, { title, meaning }, options) {
  if (title !== undefined && lockTitle(title) !== title) item.lockTitle = noBreakHyphens(lockTitle(title))
  if (title !== undefined && inlineTitle(title)) item.inlineTitle = noBreakHyphens(inlineTitle(title))
  if (lockMeaning(meaning) !== zhText(meaning)) item.lockMeaning = zhDisplay(lockMeaning(meaning), options)
}

// The example widget's sentence: the yml's optional `lockExample: { en, zh }` (a short sentence written for the
// lock screen, or a copy of a pattern's other example), else the widget uses `example`.
function addLockExample(item, source, id, options) {
  if (source.lockExample !== undefined) item.lockExample = buildExample(source.lockExample, `${id}.lockExample`, options)
}

function buildWord(w, level, options) {
  const id = `word:${level}:${required(w.id, `${level} word id`)}`
  required(w.pos, `${id}.pos`)
  const item = {
    id,
    word: noBreakHyphens(required(w.word, `${id}.word`)),
    phonetic: required(w.phonetic, `${id}.phonetic`),
    meaning: zhDisplay(required(w.meaning, `${id}.meaning`), options),
    definition: englishDisplay(required(w.definition, `${id}.definition`)),
    example: buildExample(w.example, `${id}.example`, options),
  }
  addLockExample(item, w, id, options)
  if (typeof w.note === 'string' && w.note.trim()) item.note = zhDisplay(w.note, options)
  else {
    const collocations = (w.collocations || []).filter(c => typeof c === 'string' && c.trim()).slice(0, 2)
    if (collocations.length) item.collocations = collocations
  }
  addLockScreenTexts(item, { meaning: w.meaning }, options)
  return item
}

function buildPattern(p, level, options) {
  const id = `pattern:${level}:${required(p.id, `${level} pattern id`)}`
  if (!Array.isArray(p.examples) || p.examples.length === 0) throw new Error(`widget data: ${id}.examples is empty`)
  const example = p.examples
    .map((e, i) => buildExample(e, `${id}.examples[${i}]`, options))
    .reduce((best, e) => (e.en.length < best.en.length ? e : best))
  const pattern = required(p.pattern, `${id}.pattern`)
  const when = zhDisplay(required(p.when, `${id}.when`), options)
  const item = {
    id,
    pattern: noBreakHyphens(pattern),
    meaning: zhDisplay(required(p.meaning, `${id}.meaning`), options),
    definition: englishDisplay(required(p.definition, `${id}.definition`)),
    when,
    example,
  }
  addLockExample(item, p, id, options)
  if (p.mistake) {
    item.mistake = {
      wrong: keepClosingPunctuation(keepWordsTogether(required(p.mistake.wrong, `${id}.mistake.wrong`), options), options),
      right: keepClosingPunctuation(keepWordsTogether(firstAlternative(required(p.mistake.right, `${id}.mistake.right`)), options), options),
    }
  }
  addLockScreenTexts(item, { title: pattern, meaning: p.meaning }, options)
  return item
}

// `lockScreenExcluded`: { left, right } id lists the lock screen widgets leave out (`lockScreen: false`).
// `options`: { segments, segment, used } for long Chinese runs (see keepWordsTogether).
export function buildWidgetData(levels, { left = [], right = [] } = {}, options = {}) {
  const words = levels.flatMap(({ level, vocab }) => vocab.words.map(w => buildWord(w, level, options)))
  const patterns = levels.flatMap(({ level, patterns: p }) => p.patterns.map(x => buildPattern(x, level, options)))
  const seen = new Set()
  for (const { id } of [...words, ...patterns]) {
    if (seen.has(id)) throw new Error(`widget data: duplicate id ${id}`)
    seen.add(id)
  }
  for (const [side, ids] of [['left', left], ['right', right]]) {
    for (const id of ids) {
      if (!seen.has(id)) throw new Error(`widget data: lock screen exclusion (${side}) ${id} is not an item`)
    }
  }
  const excluded = new Set([...left, ...right])
  for (const item of [...words, ...patterns]) {
    if (excluded.has(item.id)) item.lockScreen = false
  }
  return { words, patterns }
}

export function loadLockScreenExcluded(file = LOCK_SCREEN_EXCLUDED_PATH) {
  if (!fs.existsSync(file)) return { left: [], right: [] }
  const { left = [], right = [] } = JSON.parse(fs.readFileSync(file, 'utf8'))
  return { left, right }
}

export function loadDailyLevels(dir = DAILY_DIR, levels = WIDGET_LEVELS) {
  return levels.map(level => ({
    level,
    vocab: yaml.load(fs.readFileSync(path.join(dir, level, 'vocab.yml'), 'utf8')),
    patterns: yaml.load(fs.readFileSync(path.join(dir, level, 'patterns.yml'), 'utf8')),
  }))
}

export function serializeWidgetData(data) {
  return JSON.stringify(data, null, 2) + '\n'
}

export function loadWidgetSegments(file = SEGMENTS_PATH) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
}

// The store as written: exactly the long runs the data uses now (sorted), so runs no longer used drop out
export function serializeWidgetSegments(used) {
  return JSON.stringify(Object.fromEntries([...used].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))), null, 2) + '\n'
}

// Only the command line writes files (the JSON and the segment store); tests call the functions above and write nothing.
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const used = new Map(), notes = []
  const data = buildWidgetData(loadDailyLevels(), loadLockScreenExcluded(), { segments: loadWidgetSegments(), used, notes })
  fs.writeFileSync(OUTPUT_PATH, serializeWidgetData(data))
  fs.writeFileSync(SEGMENTS_PATH, serializeWidgetSegments(used))
  console.log(`wrote ${path.relative(FRONTEND, OUTPUT_PATH)}: ${data.words.length} words, ${data.patterns.length} patterns`)
  console.log(`wrote ${path.relative(FRONTEND, SEGMENTS_PATH)}: ${used.size} entries (${[...used.keys()].filter(k => k.startsWith(CUT_KEY)).length} cuts, the rest long Chinese runs)`)
  const ids = run => data.patterns.concat(data.words).filter(i => JSON.stringify(i).replaceAll(WORD_JOINER, '').includes(run)).map(i => i.id).join(', ')
  // NOTEs from the cuts in use (the saved store and what was just computed), not from a new segmentation: a piece over CUT_PIECE_MAX characters
  for (const [key, joined] of used) {
    if (!key.startsWith(CUT_KEY)) continue
    const [, after, run] = /^cut:(\d+):(.*)$/su.exec(key)
    const at = cutPosition(joined)
    const piece = Array.from(run).length - at + Number(after)
    if (at !== null && piece > CUT_PIECE_MAX) console.log(`NOTE: the piece after the cut is ${piece} characters (more than ${CUT_PIECE_MAX}) in "${run}" cut at ${at} (${ids(run)})`)
  }
  for (const note of notes) console.log(`NOTE: ${note}`)
}
