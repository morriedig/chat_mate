// Checks for the English daily practice (src/data/daily/en/{beginner,intermediate,advanced}), the English
// counterpart of check-zh.mjs's checkDaily. Rules: docs/plans/content-plan.md §2.3.
//
//   npm run check:daily   (node scripts/check-daily.mjs [--data-dir <dir>])
//     Full scan of the daily files only (never reads chapters, so a new chapter can't turn it red).
//     English: structure, pack / topics in src/data/topics.yml (and topics.yml's own format), `added` format when
//     present, no Simplified characters, translationese (T1-T4 fail, T5-T8 warn), lock screen lengths (warn only,
//     beginner and intermediate).
//     `definition` (the English explanation the widget shows when its "解釋" setting is 英文, beginner and
//     intermediate: required; advanced: checked when written): too long (word > 45, pattern > 40 characters), a CJK
//     character, the word / pattern itself (every `match` of a pattern) inside it, and a `pos: "v."` word's not
//     starting with "to " are ERRORS. This is the one exception to "lock screen lengths only warn": the lock screen
//     widget has no shorter version of the explanation to fall back to (docs/plans/content-plan.md §2.3 B). Over the
//     target (word 40, pattern 30) only warns, like the other lengths.
//     All 8 daily files must exist (daily/en/{beginner,intermediate,advanced}/{patterns,vocab}.yml and
//     daily/zh/beginner/{patterns,vocab}.yml): a missing one is exit 2, never a silent pass.
//     Taiwan Mandarin (daily/zh/beginner) goes through check-zh.mjs's checkZhFile as before, plus one check here:
//     every pattern's `pack` is in topics.yml's packs and usable in zh.
//     --data-dir: read daily/ (and topics.yml) under another folder; when <dir>/topics.yml doesn't exist,
//     src/data/topics.yml (TOPICS_PATH) is used.
//   node scripts/check-daily.mjs --new-since <git ref> [--data-dir <dir>] [--base-dir <dir>]
//     Only what is new compared with the ref: new items at the end of their file, no old id gone or moved,
//     `added: "YYYY-Www"`, and no new item equal to an existing daily word / pattern or an English chapter's
//     word.en (this worktree's chapters ∪ the ref's chapters, read with git show). Also prints the new items'
//     length and translationese warnings (WARN lines, never failing).
//     The ref must exist locally (a CI shallow checkout needs `git fetch origin master` first); it is resolved
//     with git rev-parse before use, and a value that is empty or starts with "-" is refused.
//     --data-dir: the data to check (default src/data; reads daily/en/ and chapters/en/ under it; the 6 English
//     daily files must exist).
//     --base-dir: read the base from a folder with the same layout instead of git (tests and drills); a file missing
//     there counts as empty, like a file the ref doesn't have. Only together with --new-since (its value is then
//     just the name printed for the base): --base-dir alone is exit 2, never a silent switch to this mode.
//     A file the ref doesn't have counts as empty; any other git error (git show / ls-tree failing) is exit 2, never
//     "every item is new".
//   A --data-dir or --base-dir folder that doesn't exist is exit 2.
//
// Exit codes: 0 = passed (warnings allowed), 1 = the content has errors, 2 = bad arguments, or a tool / git /
// file error (the check could not run).
//
// The rules are exported pure functions (checkDaily.spec.js and check-chapter.mjs call them); the command line
// part runs only when this file is run directly.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { simplifiedIn } from './check-zh.mjs'
import { usesPattern } from '../src/utils/patternMatch.js'
import { lockMeaning } from './build-widget-data.mjs'

const FRONTEND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const REPO_ROOT = path.resolve(FRONTEND, '..')
const require = createRequire(path.join(FRONTEND, 'package.json'))
const yaml = require('js-yaml')

export const DATA_DIR = path.join(FRONTEND, 'src/data')
export const TOPICS_PATH = path.join(DATA_DIR, 'topics.yml')
export const DAILY_LEVELS = ['beginner', 'intermediate', 'advanced']
export const WIDGET_LEVELS = ['beginner', 'intermediate']
export const CHAPTER_LEVELS = ['beginner', 'intermediate']

// Translationese hits that fail but are already in the data (fixed in phase 2, then this list is emptied).
// The list can only get shorter: checkDaily.spec.js fails when an entry no longer hits or the list grows.
export const TRANSLATIONESE_EXEMPT = [
  { id: 'pattern:intermediate:id-say-because', field: 'meaning', rule: 'T4' },
  { id: 'pattern:intermediate:id-say-because', field: 'examples[0].zh', rule: 'T4' },
  { id: 'pattern:intermediate:id-say-because', field: 'examples[1].zh', rule: 'T4' },
]

const isText = v => typeof v === 'string' && v.trim().length > 0
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)
// The usable entries of a yml list (an empty `- ` entry is null: structure reports it, the other checks skip it)
const entries = list => (Array.isArray(list) ? list : []).filter(isObject)
const zhText = v => String(v).replace(/\.{6}/g, '……')
const chars = v => Array.from(zhText(v)).length

// ---------------------------------------------------------------------------------------------------------------
// `definition`: the widget's English explanation (beginner / intermediate required, advanced checked when written)

// Characters allowed in a definition: target (a longer one only warns) and max (a longer one is an error: the lock screen
// widget has no shorter text to fall back to)
export const DEFINITION_LENGTH = { word: { target: 40, max: 45 }, pattern: { target: 30, max: 40 } }

// The ranges of String.containsCJK in ios/App/ChatMateWidget/WidgetItem.swift (Chinese, Japanese, Korean, CJK and
// full-width punctuation)
export const CJK_ANY = new RegExp('[\\u1100-\\u11FF\\u2E80-\\u2FDF\\u3000-\\u303F\\u3040-\\u30FF\\u3100-\\u312F\\u31A0-\\u31BF' +
  '\\u31C0-\\u31EF\\u3200-\\u33FF\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uA960-\\uA97F\\uAC00-\\uD7FF\\uF900-\\uFAFF\\uFE30-\\uFE4F' +
  '\\uFF00-\\uFFEF\\u{20000}-\\u{2FA1F}]', 'u')

// Whether `phrase` (a headword such as "put on", or one `match` entry) is in `text` as whole words, ignoring case and
// the curly apostrophe (the same word with an ending, such as "borrowing", is another word and is allowed)
export function containsWholePhrase(text, phrase) {
  const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'")
  const words = norm(phrase).trim().split(/\s+/).filter(Boolean)
  if (!words.length) return false
  const body = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')
  return new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, 'u').test(norm(text))
}

// What a definition must not have (empty list: it is fine). `forbidden`: the word, or the pattern's `match` entries.
export function definitionProblems(kind, item, forbidden) {
  const d = item.definition
  if (!isText(d)) return ['definition missing (the widget\'s English explanation)']
  const out = []
  const { max } = DEFINITION_LENGTH[kind]
  if (d.length > max) out.push(`definition is ${d.length} characters (a ${kind}'s may be at most ${max}; the lock screen widget has no shorter text)`)
  if (CJK_ANY.test(d)) out.push('definition has a Chinese, Japanese or Korean character')
  for (const f of forbidden.filter(isText)) {
    if (containsWholePhrase(d, f)) out.push(`definition has "${f}" in it (explain without the word itself)`)
  }
  if (kind === 'word' && item.pos === 'v.' && !d.startsWith('to ')) out.push('definition of a verb (pos "v.") must start with "to "')
  return out
}

// ---------------------------------------------------------------------------------------------------------------
// Topics

export function loadTopics(file = TOPICS_PATH) {
  return parseTopics(yaml.load(fs.readFileSync(file, 'utf8'), { filename: file }))
}

// { packs, topics, problems }: problems = topics.yml's own format errors (topicsFileProblems); checkDailyAll
// reports them as errors
export function parseTopics(doc) {
  const toMap = list => new Map(entries(list).filter(t => isText(t.id)).map(t => [t.id, t]))
  return { packs: toMap(doc?.packs), topics: toMap(doc?.topics), problems: topicsFileProblems(doc) }
}

// topics.yml: both lists present, every entry has an id unique across packs and topics and a non-empty
// `languages` list, and `wordsOnly` appears only in topics
export function topicsFileProblems(doc) {
  const out = []
  const seen = new Map()
  for (const list of ['packs', 'topics']) {
    if (!Array.isArray(doc?.[list])) {
      out.push(`${list}: missing or not a list`)
      continue
    }
    doc[list].forEach((t, i) => {
      const at = `${list}[${i}]${isText(t?.id) ? ` (${t.id})` : ''}`
      if (!isObject(t)) return out.push(`${at}: empty entry`)
      if (!isText(t.id)) out.push(`${at}: id missing`)
      else if (seen.has(t.id)) out.push(`${at}: id "${t.id}" is also ${seen.get(t.id)}`)
      else seen.set(t.id, `${list}[${i}]`)
      if (!Array.isArray(t.languages) || !t.languages.length || t.languages.some(l => !isText(l))) {
        out.push(`${at}: languages must be a non-empty list (en, zh)`)
      }
      if (list === 'packs' && t.wordsOnly !== undefined) out.push(`${at}: wordsOnly is only for the topics list`)
    })
  }
  return out
}

const forLanguage = (entry, lang) => Array.isArray(entry?.languages) && entry.languages.includes(lang)
const languagesOf = entry => (Array.isArray(entry?.languages) ? entry.languages.join(', ') : 'none')

// A chapter's meta.topics: 1-3 values from either list, usable in English, not a words-only value (general)
export function chapterTopicsProblems(value, topics) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 3) return ['meta.topics needs 1-3 values from src/data/topics.yml']
  const out = []
  if (new Set(value).size !== value.length) out.push('meta.topics has a duplicate value')
  for (const v of value) {
    const entry = topics.topics.get(v) ?? topics.packs.get(v)
    if (!entry) out.push(`meta.topics "${v}" is not in src/data/topics.yml`)
    else if (entry.wordsOnly) out.push(`meta.topics "${v}" is for daily words only`)
    else if (!forLanguage(entry, 'en')) out.push(`meta.topics "${v}" is not for English content (languages: ${languagesOf(entry)})`)
  }
  return out
}

// ---------------------------------------------------------------------------------------------------------------
// Data loading: [{ level, patterns: [...], words: [...] }]

// A file that doesn't parse throws with its path in the message (the command line exits 2)
const readYaml = file => (fs.existsSync(file) ? yaml.load(fs.readFileSync(file, 'utf8'), { filename: file }) : null)

// `patterns` / `words` are what the file has (undefined when the key or the whole file is missing: the full scan's
// structure check reports it); `files` says which file was read and whether it is a YAML mapping. A missing file
// (a base file the ref doesn't have) reads as empty: the other checks see no items.
export function loadDailyDir(dataDir = DATA_DIR, levels = DAILY_LEVELS) {
  return levels.map(level => {
    const dir = path.join(dataDir, 'daily/en', level)
    const p = readYaml(path.join(dir, 'patterns.yml'))
    const v = readYaml(path.join(dir, 'vocab.yml'))
    return {
      level, patterns: p?.patterns, words: v?.words, fileLevel: { patterns: p?.level, vocab: v?.level },
      files: { patterns: { name: `daily/en/${level}/patterns.yml`, mapping: isObject(p) }, vocab: { name: `daily/en/${level}/vocab.yml`, mapping: isObject(v) } },
    }
  })
}

// [{ file: 'intermediate/10-status-updates.yml', words: ['on track', ...] }]
export function loadChaptersDir(dataDir = DATA_DIR) {
  return CHAPTER_LEVELS.flatMap(level => {
    const dir = path.join(dataDir, 'chapters/en', level)
    if (!fs.existsSync(dir)) return []
    return fs.readdirSync(dir).filter(f => f.endsWith('.yml')).sort()
      .map(f => {
        const file = path.join(dir, f)
        return chapterPhrases(`${level}/${f}`, yaml.load(fs.readFileSync(file, 'utf8'), { filename: file }))
      })
  })
}

export function chapterPhrases(file, doc) {
  return { file, words: (doc?.words || []).map(w => w?.word?.en).filter(isText) }
}

const git = (...args) => execFileSync('git', ['-C', REPO_ROOT, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })

// Which files the ref has under `dir` (git ls-tree; a folder the ref doesn't have lists nothing). Any git error
// throws: the caller exits 2 instead of reading the base as empty.
const gitFiles = (run, ref, dir) => new Set(run('ls-tree', '-r', '--name-only', ref, '--', dir).split('\n').filter(Boolean))

// `run` is the git runner (tests pass a fake one)
export function loadDailyGit(ref, levels = DAILY_LEVELS, run = git) {
  const have = gitFiles(run, ref, 'frontend/src/data/daily/en/')
  return levels.map(level => {
    const at = kind => {
      const file = `frontend/src/data/daily/en/${level}/${kind}.yml`
      return have.has(file) ? yaml.load(run('show', `${ref}:${file}`), { filename: `${ref}:${file}` }) : null
    }
    const p = at('patterns')
    const v = at('vocab')
    return { level, patterns: p?.patterns ?? [], words: v?.words ?? [] }
  })
}

export function loadChaptersGit(ref, run = git) {
  const dirs = CHAPTER_LEVELS.map(level => `frontend/src/data/chapters/en/${level}/`)
  const files = run('ls-tree', '--name-only', ref, '--', ...dirs).split('\n').filter(f => f.endsWith('.yml'))
  return files.sort().map(f => chapterPhrases(f.replace('frontend/src/data/chapters/en/', ''), yaml.load(run('show', `${ref}:${f}`), { filename: `${ref}:${f}` })))
}

// The daily files the full scan needs (relative to the data dir); --new-since needs the English ones
export const EN_DAILY_FILES = DAILY_LEVELS.flatMap(level => ['patterns', 'vocab'].map(kind => `daily/en/${level}/${kind}.yml`))
export const ZH_DAILY_FILES = ['patterns', 'vocab'].map(kind => `daily/zh/beginner/${kind}.yml`)

export function missingFiles(dataDir, files) {
  return files.filter(f => !fs.existsSync(path.join(dataDir, f)))
}

// ---------------------------------------------------------------------------------------------------------------
// Full scan: structure, topics, Simplified characters

const ID = /^[a-z0-9-]+$/

// Every string in an item with its path ("examples[1].zh", "choice.options[2]")
function stringsIn(value, at = '') {
  if (typeof value === 'string') return [[at, value]]
  if (Array.isArray(value)) return value.flatMap((v, i) => stringsIn(v, `${at}[${i}]`))
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => stringsIn(v, at ? `${at}.${k}` : k))
  return []
}

const ADDED_FORMAT = /^(\d{4})-W(0[1-9]|[1-4]\d|5[0-3])$/
// A year has an ISO week 53 when 1 January is a Thursday, or a Wednesday in a leap year
const hasWeek53 = year => {
  const jan1 = new Date(Date.UTC(year, 0, 1)).getUTCDay()
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
  return jan1 === 4 || (leap && jan1 === 3)
}
export const isIsoWeek = v => {
  const m = ADDED_FORMAT.exec(String(v ?? ''))
  return Boolean(m) && (m[2] !== '53' || hasWeek53(Number(m[1])))
}
const addedMessage = v => `added must be an ISO week like "2027-W03" (got ${v === undefined ? 'nothing' : JSON.stringify(v)})`

function structureProblems(level, topics) {
  const out = []
  const err = (id, field, message) => out.push({ id, field, rule: 'structure', message })
  for (const [kind, items, fileKey, list] of [['pattern', level.patterns, 'patterns', 'patterns'], ['word', level.words, 'vocab', 'words']]) {
    const fileLevel = level.fileLevel?.[fileKey]
    // Read from a file (loadDailyDir): an empty file, or one without `level:` or the list, is an error, not an empty list
    const file = level.files?.[fileKey]
    const where = file ? `${file.name}: ` : ''
    if (file && !file.mapping) {
      err(`${kind}:${level.level}`, 'file', `${file.name} is empty or not a YAML mapping (it needs level: ${level.level} and ${list}:)`)
      continue
    }
    if (file && fileLevel === undefined) err(`${kind}:${level.level}`, 'level', `${where}level missing (write level: ${level.level})`)
    else if (fileLevel !== undefined && fileLevel !== level.level) err(`${kind}:${level.level}`, 'level', `${where}file says level "${fileLevel}", folder is ${level.level}`)
    if (!Array.isArray(items)) {
      err(`${kind}:${level.level}`, list, `${where}${list} ${items === undefined ? 'missing' : 'is not a list'}`)
      continue
    }
    const ids = new Set()
    for (const [i, item] of items.entries()) {
      const id = `${kind}:${level.level}:${isObject(item) && isText(item.id) ? item.id : `#${i}`}`
      if (!isObject(item)) {
        err(id, 'entry', `empty entry (item ${i + 1} of ${list} is ${item === null ? 'null' : typeof item}): fill it in or delete the "-" line`)
        continue
      }
      if (!isText(item.id) || !ID.test(item.id)) err(id, 'id', 'id missing or not lowercase-hyphen')
      else if (ids.has(item.id)) err(id, 'id', 'duplicate id in this level')
      ids.add(item?.id)
      for (const [field, text] of stringsIn(item)) {
        const s = simplifiedIn(text)
        if (s.length) err(id, field, `Simplified Chinese: ${s.join(' ')}`)
      }
      if (item.added !== undefined && !isIsoWeek(item.added)) err(id, 'added', addedMessage(item.added))
      if (kind === 'pattern') patternStructure(item, id, err, topics)
      else wordStructure(item, id, err, topics)
      // beginner / intermediate must have it; advanced is not in the widget, so a missing one is fine there
      if (WIDGET_LEVELS.includes(level.level) || item.definition !== undefined) {
        const forbidden = kind === 'pattern' ? (Array.isArray(item.match) ? item.match : []) : [item.word]
        for (const message of definitionProblems(kind, item, forbidden)) err(id, 'definition', message)
      }
    }
  }
  return out
}

function patternStructure(p, id, err, topics) {
  for (const k of ['pattern', 'meaning', 'when', 'task']) if (!isText(p[k])) err(id, k, `${k} missing`)
  const pack = topics.packs.get(p.pack)
  if (!isText(p.pack)) err(id, 'pack', 'pack missing')
  else if (!pack) err(id, 'pack', `pack "${p.pack}" is not in src/data/topics.yml`)
  else if (!forLanguage(pack, 'en')) err(id, 'pack', `pack "${p.pack}" is not for English content (languages: ${languagesOf(pack)})`)
  if (p.topics !== undefined) patternTopics(p.topics, id, err, topics)
  const examples = Array.isArray(p.examples) ? p.examples : []
  if (examples.length === 0) err(id, 'examples', 'examples missing (a list of { en, zh })')
  examples.forEach((ex, j) => {
    for (const k of ['en', 'zh']) if (!isText(ex?.[k])) err(id, `examples[${j}].${k}`, `examples[${j}].${k} missing`)
  })
  if (!Array.isArray(p.match) || !p.match.length || p.match.some(s => !isText(s))) err(id, 'match', 'match must be a non-empty list of strings')
  else {
    examples.forEach((ex, j) => {
      if (isText(ex?.en) && !usesPattern(ex.en, p.match)) err(id, `examples[${j}].en`, `does not use the pattern's match (${p.match.join(', ')})`)
    })
  }
  const c = p.choice
  if (!c || !isText(c.situation) || !isText(c.explain) || !Array.isArray(c.options) || c.options.length !== 3 ||
    new Set(c.options).size !== 3 || !Number.isInteger(c.answer) || c.answer < 0 || c.answer > 2) {
    err(id, 'choice', 'choice needs situation, 3 distinct options, answer 0-2, explain')
  }
  if (p.mistake !== undefined && (!isText(p.mistake?.wrong) || !isText(p.mistake?.right) || !isText(p.mistake?.why))) {
    err(id, 'mistake', 'mistake needs wrong / right / why')
  }
  if (p.lockExample !== undefined) for (const k of ['en', 'zh']) if (!isText(p.lockExample?.[k])) err(id, `lockExample.${k}`, `lockExample.${k} missing`)
}

// A pattern's optional `topics` (the situation axis, §2.2): when written, values from topics.yml's topics list,
// usable in English, never the words-only `general`
function patternTopics(t, id, err, topics) {
  if (!Array.isArray(t) || t.length < 1) {
    err(id, 'topics', 'topics (optional) must be a non-empty list from src/data/topics.yml (topics list) when written')
    return
  }
  if (new Set(t).size !== t.length) err(id, 'topics', 'topics has a duplicate value')
  for (const v of t) {
    const entry = topics.topics.get(v)
    if (!entry) err(id, 'topics', `topic "${v}" is not in src/data/topics.yml (topics list${topics.packs.has(v) ? `; "${v}" is a pack: use it as pack` : ''})`)
    else if (entry.wordsOnly) err(id, 'topics', `topic "${v}" is for daily words only`)
    else if (!forLanguage(entry, 'en')) err(id, 'topics', `topic "${v}" is not for English content (languages: ${languagesOf(entry)})`)
  }
}

function wordStructure(w, id, err, topics) {
  for (const k of ['word', 'pos', 'phonetic', 'meaning']) if (!isText(w[k])) err(id, k, `${k} missing`)
  for (const k of ['en', 'zh']) if (!isText(w.example?.[k])) err(id, `example.${k}`, `example.${k} missing`)
  if (w.lockExample !== undefined) for (const k of ['en', 'zh']) if (!isText(w.lockExample?.[k])) err(id, `lockExample.${k}`, `lockExample.${k} missing`)
  const t = w.topics
  if (!Array.isArray(t) || t.length < 1 || t.length > 2) {
    err(id, 'topics', 'topics needs 1-2 values from src/data/topics.yml (general for a word that belongs to no situation)')
    return
  }
  if (new Set(t).size !== t.length) err(id, 'topics', 'topics has a duplicate value')
  for (const v of t) {
    const entry = topics.topics.get(v)
    if (!entry) err(id, 'topics', `topic "${v}" is not in src/data/topics.yml (topics list)`)
    else if (!forLanguage(entry, 'en')) err(id, 'topics', `topic "${v}" is not for English content`)
  }
  if (t.length > 1 && t.some(v => topics.topics.get(v)?.wordsOnly)) err(id, 'topics', 'general can only be used on its own')
}

// ---------------------------------------------------------------------------------------------------------------
// Translationese (§2.3 C): only the Chinese for English text: meaning, examples[].zh, example.zh, lockExample.zh

const I_WOULD_SAY = /\bi(?:'d| would) say\b/
const englishLower = s => String(s || '').toLowerCase().replace(/’/g, "'")

export const TRANSLATIONESE_RULES = [
  { rule: 'T1', blocks: true, why: '「它」開頭的句子', test: zh => zh.split(/[。！？；\n]/).some(s => /^它/.test(s.replace(/^[\s「『（(]+/, ''))) },
  { rule: 'T2', blocks: true, why: '「你是否」（口語說「你有沒有」「你會不會」）', test: zh => /你是否/.test(zh) },
  { rule: 'T3', blocks: true, why: '「我將」（口語說「我會」「我要」）', test: zh => /我將(?!來|近)/.test(zh) },
  { rule: 'T4', blocks: true, why: 'I\'d say 翻成「我會說」', test: (zh, en) => /我會說/.test(zh) && I_WOULD_SAY.test(englishLower(en)) },
  { rule: 'T5', blocks: false, why: '「被」：被動句要看是不是翻譯腔', test: zh => /被/.test(zh) },
  { rule: 'T6', blocks: false, why: '「的一個」：多出來的「一個」', test: zh => /的一個/.test(zh) },
  { rule: 'T7', blocks: false, why: '「我們將」（口語多說「我們會」「我們要」）', test: zh => /我們將/.test(zh) },
  { rule: 'T8', blocks: false, why: '「，」「：」之後的「它」（中文多半省略或說出名詞）', test: zh => /[，：]\s*它/.test(zh) },
]

function translationeseFields(kind, item) {
  const out = [['meaning', item.meaning, kind === 'pattern' ? item.pattern : item.word]]
  if (kind === 'pattern') (Array.isArray(item.examples) ? item.examples : []).forEach((ex, j) => out.push([`examples[${j}].zh`, ex?.zh, ex?.en]))
  else out.push(['example.zh', item.example?.zh, item.example?.en])
  if (item.lockExample) out.push(['lockExample.zh', item.lockExample?.zh, item.lockExample?.en])
  return out.filter(([, zh]) => isText(zh))
}

export function translationeseHits(levels) {
  const out = []
  for (const level of levels) {
    for (const [kind, items] of [['pattern', level.patterns], ['word', level.words]]) {
      for (const item of entries(items)) {
        const id = `${kind}:${level.level}:${item.id}`
        for (const [field, zh, en] of translationeseFields(kind, item)) {
          for (const r of TRANSLATIONESE_RULES) {
            if (r.test(zh, en)) out.push({ id, field, rule: r.rule, blocks: r.blocks, message: `translationese ${r.rule}: ${r.why}: "${zh}"` })
          }
        }
      }
    }
  }
  return out
}

const sameEntry = (a, b) => a.id === b.id && a.field === b.field && a.rule === b.rule

// Blocking hits outside the exemption list are errors; an exemption that no longer hits is an error too
// (fixed: take it off the list). Warnings (T5-T8) never fail.
export function translationeseProblems(levels, exempt = TRANSLATIONESE_EXEMPT) {
  const hits = translationeseHits(levels)
  const errors = hits.filter(h => h.blocks && !exempt.some(e => sameEntry(e, h)))
  for (const e of exempt) {
    if (!hits.some(h => h.blocks && sameEntry(e, h))) errors.push({ ...e, message: `TRANSLATIONESE_EXEMPT entry no longer hits ${e.rule}: take it off the list` })
  }
  return { errors, warnings: hits.filter(h => !h.blocks), exempted: hits.filter(h => h.blocks && exempt.some(e => sameEntry(e, h))) }
}

// ---------------------------------------------------------------------------------------------------------------
// Lock screen lengths (§2.3 B warning thresholds, §2.3 C small widget word example): warnings only,
// beginner and intermediate (advanced isn't in the widget)

// The example the widget shows: lockExample, else a word's example, else the pattern's example with the shortest
// English (the first one on a tie, as build-widget-data.mjs picks it)
// (undefined when a pattern has no example with English: structure reports that)
export function widgetExample(kind, item) {
  if (item.lockExample) return item.lockExample
  if (kind === 'word') return item.example
  const withEn = (Array.isArray(item.examples) ? item.examples : []).filter(e => isText(e?.en))
  return withEn.length ? withEn.reduce((best, e) => (e.en.length < best.en.length ? e : best)) : undefined
}

// Irregular forms a word may take in an example (wordWithin here, the lockExample check in widgetData.spec.js).
// A word used in an irregular form that is missing here: add it to this table (the only copy).
export const IRREGULAR = { take: ['took', 'taken'], get: ['got', 'gotten'], come: ['came'], go: ['went', 'gone'], put: ['put'],
  set: ['set'], make: ['made'], run: ['ran'], think: ['thought'], bring: ['brought'], find: ['found'], keep: ['kept'],
  leave: ['left'], spend: ['spent'], cost: ['cost'], hold: ['held'], feel: ['felt'], pay: ['paid'], say: ['said'],
  see: ['saw', 'seen'], tell: ['told'], speak: ['spoke', 'spoken'], wear: ['wore', 'worn'], hear: ['heard'], lose: ['lost'],
  forget: ['forgot', 'forgotten'], lend: ['lent'], buy: ['bought'], deal: ['dealt'] }
// The usual inflections: -s/-es, -ed/-d, -ing, -er/-est, y → ies/ied/ier/iest, a final e dropped before -ing,
// a doubled final consonant before -ed/-ing, and the irregular forms above
export function formsOf(base) {
  const forms = new Set([base, `${base}s`, `${base}es`, `${base}ed`, `${base}d`, `${base}ing`, `${base}er`, `${base}est`, `${base}r`, `${base}st`,
    `${base}${base.at(-1)}ed`, `${base}${base.at(-1)}ing`, ...(IRREGULAR[base] ?? [])])
  if (base.endsWith('e')) forms.add(`${base.slice(0, -1)}ing`)
  if (base.endsWith('y')) for (const end of ['ies', 'ied', 'ier', 'iest']) forms.add(base.slice(0, -1) + end)
  return forms
}
const tokens = text => englishLower(text).match(/[a-z']+/g) ?? []

// The word (each of its words, in a common form) appears within the first `limit` characters of the sentence
export function wordWithin(sentence, headword, limit = 17) {
  const have = tokens(String(sentence).slice(0, limit))
  // a token cut at the limit doesn't count
  const cut = /[A-Za-z']$/.test(String(sentence).slice(0, limit)) && /^[A-Za-z']/.test(String(sentence).slice(limit))
  if (cut) have.pop()
  return tokens(headword).every(part => have.some(w => formsOf(part).has(w)))
}

export function lengthWarnings(levels) {
  const out = []
  const warn = (id, field, message) => out.push({ id, field, rule: 'length', message })
  for (const level of levels.filter(l => WIDGET_LEVELS.includes(l.level))) {
    for (const [kind, items] of [['pattern', level.patterns], ['word', level.words]]) {
      for (const item of entries(items)) {
        const id = `${kind}:${level.level}:${item.id}`
        const ex = widgetExample(kind, item)
        const exField = item.lockExample ? 'lockExample' : kind === 'word' ? 'example' : `examples[${(item.examples || []).indexOf(ex)}]`
        if (isText(ex?.en) && isText(ex?.zh)) {
          const en = ex.en.length
          const zh = chars(ex.zh)
          if (en > 44) warn(id, `${exField}.en`, `example widget: English ${en} characters (target ≤ 40, warning > 44)`)
          if (zh > 12 || (en > 44 && zh > 11)) warn(id, `${exField}.zh`, `example widget: Chinese ${zh} characters (target ≤ 11; warning > 12, or > 11 with English > 44)`)
        }
        // The small home screen widget shows a word's `example`; in the Chinese mode it tries the item's own `lockExample` when the full one does
        // not fit whole (render.swift's Chinese check measures that; this warning is only about the full example)
        if (kind === 'word' && isText(item.example?.en)) {
          const en = item.example.en
          if (en.length > 50) warn(id, 'example.en', `small widget: example ${en.length} characters (warning > 50)`)
          if (!wordWithin(en, item.word)) warn(id, 'example.en', `small widget: "${item.word}" is not within the first 17 characters of the example`)
        }
        const title = kind === 'pattern' ? String(item.pattern || '').split(' / ')[0].trim() : String(item.word || '')
        const meaning = isText(item.meaning) ? chars(lockMeaning(item.meaning)) : 0
        if ((title.length > 25 && meaning > 12) || title.length > 36) warn(id, kind, `word / pattern widget: title ${title.length} characters with a ${meaning}-character meaning (target ≤ 25)`)
        if (meaning > 13) warn(id, 'meaning', `word / pattern widget: meaning ${meaning} characters (target ≤ 11, warning > 13)`)
        if (title.length > 31) warn(id, kind, `inline widget: title ${title.length} characters (> 31 falls back to the short title)`)
        const { target } = DEFINITION_LENGTH[kind]
        if (isText(item.definition) && item.definition.length > target) {
          warn(id, 'definition', `widget English explanation: ${item.definition.length} characters (target ≤ ${target}; render decides what fits)`)
        }
      }
    }
  }
  return out
}

// ---------------------------------------------------------------------------------------------------------------
// Full scan

export function checkDailyAll(levels, topics, { exempt = TRANSLATIONESE_EXEMPT } = {}) {
  const topicsFile = (topics.problems || []).map(message => ({ id: 'topics.yml', field: 'format', rule: 'structure', message }))
  const structure = levels.flatMap(l => structureProblems(l, topics))
  const tr = translationeseProblems(levels, exempt)
  const general = levels.map(l => {
    const words = entries(l.words)
    const n = words.filter(w => Array.isArray(w.topics) && w.topics.length === 1 && topics.topics.get(w.topics[0])?.wordsOnly).length
    return { level: l.level, general: n, words: words.length, share: words.length ? n / words.length : 0 }
  })
  const generalWarnings = general.filter(g => g.share > 0.4)
    .map(g => ({ id: `word:${g.level}`, field: 'topics', rule: 'general', message: `${Math.round(g.share * 100)}% of the words use general (over 40%: are they really situation-free?)` }))
  return {
    errors: [...topicsFile, ...structure, ...tr.errors],
    warnings: [...tr.warnings, ...lengthWarnings(levels), ...generalWarnings],
    exempted: tr.exempted,
    general,
  }
}

// Taiwan Mandarin daily patterns (daily/zh/beginner/patterns.yml): check-zh.mjs checks everything else; this only
// checks that each `pack` is in topics.yml's packs and usable in zh
export function zhPackProblems(patterns, topics, level = 'beginner') {
  const out = []
  for (const [i, p] of (Array.isArray(patterns) ? patterns : []).entries()) {
    if (!isObject(p)) continue // check-zh.mjs reports the entry itself
    const id = `zh pattern:${level}:${isText(p.id) ? p.id : `#${i}`}`
    const pack = topics.packs.get(p.pack)
    if (!isText(p.pack)) out.push({ id, field: 'pack', rule: 'structure', message: 'pack missing' })
    else if (!pack) out.push({ id, field: 'pack', rule: 'structure', message: `pack "${p.pack}" is not in src/data/topics.yml (packs list)` })
    else if (!forLanguage(pack, 'zh')) out.push({ id, field: 'pack', rule: 'structure', message: `pack "${p.pack}" is not for Chinese content (languages: ${languagesOf(pack)})` })
  }
  return out
}

// ---------------------------------------------------------------------------------------------------------------
// Duplicates (§2.3 D): lowercase, ’ → ', no placeholders ("...", "……", everything after " + "), no punctuation,
// a hyphen inside a word becomes a space (follow-up = follow up; apostrophes inside a word stay: don't),
// single spaces; " / " alternatives split first and compared one by one; only an exact match counts.

export function phraseKeys(text) {
  return String(text || '').split(' / ').map(alt => alt
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s\+\s.*$/, '')
    .replace(/\.\.\.|……|…/g, ' ')
    .replace(/[^\p{L}\p{N}'\s]/gu, ' ')
    .replace(/(^|\s)'+|'+(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()).filter(Boolean)
}

// Every daily word and pattern as { key, id }
export function dailyPhraseIndex(levels) {
  return levels.flatMap(l => [
    ...entries(l.words).flatMap(w => phraseKeys(w.word).map(key => ({ key, id: `word:${l.level}:${w.id}` }))),
    ...entries(l.patterns).flatMap(p => phraseKeys(p.pattern).map(key => ({ key, id: `pattern:${l.level}:${p.id}` }))),
  ])
}

// A new chapter's word.en equal to a daily word or pattern (check-chapter.mjs, the new chapter only)
export function chapterDuplicates(words, levels) {
  const index = dailyPhraseIndex(levels)
  const out = []
  for (const [i, en] of words.entries()) {
    for (const key of phraseKeys(en)) {
      for (const hit of index.filter(x => x.key === key)) out.push({ index: i, en, id: hit.id })
    }
  }
  return out
}

/**
 * --new-since rules, on four parsed inputs (no files, no git):
 *   daily, baseDaily: [{ level, patterns, words }]; chapters, baseChapters: [{ file, words: [word.en] }]
 * A new item is an id the base doesn't have in that level and kind.
 */
export function checkNewSince({ daily, chapters, baseDaily, baseChapters, ref = 'the base' }) {
  const errors = []
  const err = (id, field, message) => errors.push({ id, field, rule: 'new-since', message })
  const newItems = []
  for (const level of daily) {
    const base = baseDaily.find(b => b.level === level.level) ?? { patterns: [], words: [] }
    for (const [kind, key] of [['pattern', 'patterns'], ['word', 'words']]) {
      const items = entries(level[key])
      const now = items.map(x => x.id)
      const old = entries(base[key]).map(x => x.id)
      for (const id of old.filter(id => !now.includes(id))) {
        err(`${kind}:${level.level}:${id}`, 'id', `old id is gone (removed or renamed); ids live in users' SRS and the lock screen lists, keep it`)
      }
      const kept = now.filter(id => old.includes(id))
      const oldKept = old.filter(id => now.includes(id))
      if (kept.join('\n') !== oldKept.join('\n')) err(`${kind}:${level.level}`, 'order', `old items changed order compared with ${ref}`)
      const lastOld = Math.max(-1, ...kept.map(id => now.indexOf(id)))
      for (const [i, item] of items.entries()) {
        if (old.includes(item.id)) continue
        const id = `${kind}:${level.level}:${item.id}`
        if (i < lastOld) err(id, 'id', `new item is in the middle of the file (before old item ${kind}:${level.level}:${now[lastOld]}); add new items at the end`)
        if (!isIsoWeek(item.added)) err(id, 'added', addedMessage(item.added))
        newItems.push({ id, text: kind === 'pattern' ? item.pattern : item.word })
      }
    }
  }
  const index = dailyPhraseIndex(daily)
  const localFiles = new Set(chapters.map(c => c.file))
  const localIndex = chapters.flatMap(c => c.words.flatMap(en => phraseKeys(en).map(key => ({ key, file: c.file, where: `chapter ${c.file} (this worktree)` }))))
  // A file both sides have counts both versions' words; a phrase the local version already has is reported once
  const refIndex = baseChapters.flatMap(c => c.words.flatMap(en => phraseKeys(en).map(key => ({
    key, file: c.file, where: localFiles.has(c.file) ? `chapter ${c.file} (on ${ref})` : `chapter ${c.file} (only on ${ref})`,
  })))).filter(r => !localIndex.some(l => l.file === r.file && l.key === r.key))
  const chapterIndex = [...localIndex, ...refIndex]
  for (const item of newItems) {
    const keys = phraseKeys(item.text)
    const same = new Set([
      ...index.filter(x => x.id !== item.id && keys.includes(x.key)).map(x => `daily ${x.id}`),
      ...chapterIndex.filter(x => keys.includes(x.key)).map(x => x.where),
    ])
    for (const where of same) err(item.id, item.id.startsWith('word:') ? 'word' : 'pattern', `"${item.text}" is the same as ${where}`)
  }
  const extra = baseChapters.filter(c => !localFiles.has(c.file)).map(c => c.file)
  return { errors, newItems: newItems.map(x => x.id), extraBaseChapters: extra }
}

// The --new-since run's warnings: the full scan's translationese warnings (T5-T8) and length warnings, for the new
// items only (ids as in checkNewSince's newItems)
export function newItemWarnings(daily, newItems) {
  const ids = new Set(newItems)
  return [...translationeseHits(daily).filter(h => !h.blocks), ...lengthWarnings(daily)].filter(w => ids.has(w.id))
}

// ---------------------------------------------------------------------------------------------------------------
// Command line

const line = p => `${p.id} ${p.field}: ${p.message}`

export const USAGE = 'usage: node scripts/check-daily.mjs [--data-dir <dir>]\n' +
  '       node scripts/check-daily.mjs --new-since <git ref> [--data-dir <dir>] [--base-dir <dir>]'

// A bad command line: exit 2 with the usage
export class UsageError extends Error {}

export function parseArgs(argv) {
  const opts = { dataDir: DATA_DIR }
  const value = (flag, v) => {
    if (v === undefined || v.trim() === '') throw new UsageError(`${flag} needs a value`)
    if (v.startsWith('-')) throw new UsageError(`${flag} value "${v}" starts with "-"`)
    return v
  }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--new-since') opts.ref = value(a, argv[++i])
    else if (a === '--data-dir') opts.dataDir = path.resolve(value(a, argv[++i]))
    else if (a === '--base-dir') opts.baseDir = path.resolve(value(a, argv[++i]))
    else throw new UsageError(`unknown argument ${a}`)
  }
  if (opts.baseDir !== undefined && opts.ref === undefined) throw new UsageError('--base-dir only works with --new-since <name for the base>')
  return opts
}

// The commit a ref names (throws when git doesn't know it: exit 2)
function resolveRef(ref) {
  try {
    return git('rev-parse', '--verify', '--quiet', '--end-of-options', `${ref}^{commit}`).trim()
  } catch {
    throw new Error(`git does not know "${ref}" as a commit (in a shallow CI checkout, git fetch origin master first)`)
  }
}

// A missing folder or file stops the run (exit 2): the check would otherwise pass on nothing
function requireData(opts) {
  for (const [flag, dir] of [['--data-dir', opts.dataDir], ['--base-dir', opts.baseDir]]) {
    if (dir !== undefined && !fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`${flag} ${dir} is not a folder`)
  }
  const missing = missingFiles(opts.dataDir, opts.ref !== undefined ? EN_DAILY_FILES : [...EN_DAILY_FILES, ...ZH_DAILY_FILES])
  if (missing.length) throw new Error(`missing daily files under ${opts.dataDir}: ${missing.join(', ')}`)
}

// check-zh.mjs parses without a file name: a parse error gets the file's path here (the command line exits 2)
export function checkZhFileNamed(checkZhFile, file) {
  try {
    return checkZhFile(file, yaml)
  } catch (e) {
    throw new Error(`${file}: ${e.message}`, { cause: e })
  }
}

async function main(argv) {
  const opts = parseArgs(argv)
  requireData(opts)
  if (opts.ref !== undefined) {
    let base
    if (opts.baseDir) base = { daily: loadDailyDir(opts.baseDir), chapters: loadChaptersDir(opts.baseDir) }
    else {
      const sha = resolveRef(opts.ref)
      base = { daily: loadDailyGit(sha), chapters: loadChaptersGit(sha) }
    }
    const daily = loadDailyDir(opts.dataDir)
    const result = checkNewSince({
      daily, chapters: loadChaptersDir(opts.dataDir),
      baseDaily: base.daily, baseChapters: base.chapters, ref: opts.ref,
    })
    for (const e of result.errors) console.log(`ERROR ${line(e)}`)
    for (const w of newItemWarnings(daily, result.newItems)) console.log(`WARN  ${line(w)}`)
    console.log(`new since ${opts.ref}: ${result.newItems.length} new items${result.newItems.length ? ` (${result.newItems.join(', ')})` : ''}`)
    console.log(`chapters only on ${opts.ref}: ${result.extraBaseChapters.length}${result.extraBaseChapters.length ? ` (${result.extraBaseChapters.join(', ')})` : ''}`)
    console.log(result.errors.length ? `FAIL: ${result.errors.length} errors` : 'OK')
    return result.errors.length ? 1 : 0
  }

  const levels = loadDailyDir(opts.dataDir)
  const ownTopics = path.join(opts.dataDir, 'topics.yml')
  const topics = loadTopics(fs.existsSync(ownTopics) ? ownTopics : TOPICS_PATH)
  const result = checkDailyAll(levels, topics)
  for (const e of result.errors) console.log(`ERROR ${line(e)}`)
  for (const w of result.warnings) console.log(`WARN  ${line(w)}`)
  for (const x of result.exempted) console.log(`EXEMPT ${x.id} ${x.field}: ${x.rule} (TRANSLATIONESE_EXEMPT)`)
  const count = rule => result.warnings.filter(w => w.rule === rule || (rule === 'translationese' && /^T\d$/.test(w.rule))).length
  console.log(`daily en: ${levels.map(l => `${l.level} ${entries(l.patterns).length} patterns / ${entries(l.words).length} words`).join(', ')}`)
  console.log(`general: ${result.general.map(g => `${g.level} ${g.general}/${g.words} (${Math.round(g.share * 100)}%)`).join(', ')}`)
  console.log(`warnings: translationese ${count('translationese')}, length ${count('length')}, general ${count('general')}; exempted ${result.exempted.length}`)
  let failed = result.errors.length > 0
  console.log(failed ? `FAIL daily en: ${result.errors.length} errors` : 'OK daily en')

  const { checkZhFile } = await import('./check-zh.mjs')
  for (const kind of ['patterns', 'vocab']) {
    const file = path.join(opts.dataDir, 'daily/zh/beginner', `${kind}.yml`)
    const { errs, summary } = checkZhFileNamed(checkZhFile, file)
    const packs = kind === 'patterns' ? zhPackProblems(readYaml(file)?.patterns, topics).map(line) : []
    const all = [...errs, ...packs]
    console.log(all.length ? `FAIL daily zh/beginner ${kind}\n- ${all.join('\n- ')}` : summary)
    failed ||= all.length > 0
  }
  return failed ? 1 : 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then(code => process.exit(code), e => {
    console.error(e instanceof UsageError ? `${e.message}\n${USAGE}` : e.message)
    process.exit(2)
  })
}
