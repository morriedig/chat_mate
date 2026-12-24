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

function required(value, where) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`widget data: ${where} is missing or empty`)
  return value
}

// Chinese text: six ASCII dots become the Chinese ellipsis "……"; English "..." stays as it is.
function zhText(value) {
  return value.replace(/\.{6}/g, '……')
}

function buildExample(e, where) {
  return { en: required(e?.en, `${where}.en`), zh: zhText(required(e?.zh, `${where}.zh`)) }
}

// The pattern's own words before its first "..." / "……" (e.g. "I'd like" for "I'd like ...").
function patternLead(pattern) {
  return pattern.split(/\.\.\.|……/)[0].trim().replace(/[.?!\s]+$/, '').toLowerCase()
}

// The example starts with the pattern itself (ignoring case), so next to the title it would read like the
// same sentence twice. Then the rectangular lock screen widget's 3rd line shows `when` instead, and small
// leaves the example out.
function exampleRepeatsPattern(pattern, example) {
  const lead = patternLead(pattern)
  return Boolean(lead) && example.en.toLowerCase().startsWith(lead)
}

function buildWord(w, level) {
  const id = `word:${level}:${required(w.id, `${level} word id`)}`
  required(w.pos, `${id}.pos`)
  const item = {
    id,
    word: required(w.word, `${id}.word`),
    phonetic: required(w.phonetic, `${id}.phonetic`),
    meaning: zhText(required(w.meaning, `${id}.meaning`)),
    example: buildExample(w.example, `${id}.example`),
  }
  if (typeof w.note === 'string' && w.note.trim()) item.note = zhText(w.note)
  else {
    const collocations = (w.collocations || []).filter(c => typeof c === 'string' && c.trim()).slice(0, 2)
    if (collocations.length) item.collocations = collocations
  }
  return item
}

function buildPattern(p, level) {
  const id = `pattern:${level}:${required(p.id, `${level} pattern id`)}`
  if (!Array.isArray(p.examples) || p.examples.length === 0) throw new Error(`widget data: ${id}.examples is empty`)
  const example = p.examples
    .map((e, i) => buildExample(e, `${id}.examples[${i}]`))
    .reduce((best, e) => (e.en.length < best.en.length ? e : best))
  const pattern = required(p.pattern, `${id}.pattern`)
  const when = zhText(required(p.when, `${id}.when`))
  const repeats = exampleRepeatsPattern(pattern, example)
  const item = {
    id,
    pattern,
    meaning: zhText(required(p.meaning, `${id}.meaning`)),
    when,
    example,
    exampleRepeatsPattern: repeats,
    rectangularLine: repeats ? when : example.en,
  }
  if (p.mistake) {
    item.mistake = {
      wrong: required(p.mistake.wrong, `${id}.mistake.wrong`),
      right: required(p.mistake.right, `${id}.mistake.right`).split(' / ')[0].trim(),
    }
  }
  return item
}

export function buildWidgetData(levels) {
  const words = levels.flatMap(({ level, vocab }) => vocab.words.map(w => buildWord(w, level)))
  const patterns = levels.flatMap(({ level, patterns: p }) => p.patterns.map(x => buildPattern(x, level)))
  const seen = new Set()
  for (const { id } of [...words, ...patterns]) {
    if (seen.has(id)) throw new Error(`widget data: duplicate id ${id}`)
    seen.add(id)
  }
  return { words, patterns }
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

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const data = buildWidgetData(loadDailyLevels())
  fs.writeFileSync(OUTPUT_PATH, serializeWidgetData(data))
  console.log(`wrote ${path.relative(FRONTEND, OUTPUT_PATH)}: ${data.words.length} words, ${data.patterns.length} patterns`)
}
