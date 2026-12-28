// Checks one weekly intermediate chapter before it ships (see docs/plans/weekly-chapter.md).
// Usage (from frontend/): node scripts/check-chapter.mjs src/data/chapters/en/intermediate/NN-slug.yml
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(path.resolve('package.json'))
const yaml = require('js-yaml')
const file = process.argv[2]
if (!file) { console.error("usage: node scripts/check-chapter.mjs <path/to/NN-slug.yml | path/to/daily/zh/beginner/patterns.yml | vocab.yml>"); process.exit(2) }
// Exit 2 = the check could not run (a wrong path, an empty file, a daily yml or topics.yml it can't read); exit 1 = the
// chapter being checked has content errors (including a YAML error in it)
const stop = message => { console.error(`ERROR (exit 2): ${message}`); process.exit(2) }
if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) stop(`${file}: no such chapter file (check the path)`)
const posix = path.resolve(file).split(path.sep).join('/')
if (/\/chapters\/zh\//.test(posix) || /\/daily\/zh\//.test(posix)) {
  const { checkZhFile } = await import('./check-zh.mjs')
  const { errs, summary } = checkZhFile(file, yaml)
  console.log(errs.length ? 'FAIL\n- ' + errs.join('\n- ') : summary)
  process.exit(errs.length ? 1 : 0)
}
const dir = path.dirname(file)
const errs = []
// A chapter yml that doesn't parse is a content error (exit 1: the chapter is the agent's to fix), reported with the
// file name and js-yaml's message (line and column). check-daily.mjs exits 2 instead: its files aren't the agent's.
const parseFail = (f, e) => `${f}: YAML does not parse: ${e.message}`
const src = fs.readFileSync(file, 'utf8')
let d
try {
  d = yaml.load(src, { filename: file })
} catch (e) {
  console.log(`FAIL\n- ${parseFail(file, e)}`)
  process.exit(1)
}
if (d === null || typeof d !== 'object' || Array.isArray(d) || d.meta === null || typeof d.meta !== 'object') {
  stop(`${file}: the file is empty or has no meta (is this the chapter you wrote?)`)
}
const orders = new Map(), metaIds = new Map()
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.yml'))) {
  let other
  try {
    other = yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'), { filename: f })
  } catch (e) {
    errs.push(parseFail(f, e))
    continue
  }
  // another chapter in the folder that is empty or has no meta: reported like one that doesn't parse, instead of crashing
  if (other === null || typeof other !== 'object' || other.meta === null || typeof other.meta !== 'object') {
    if (f !== path.basename(file)) errs.push(`${f}: the file is empty or has no meta`)
    continue
  }
  if (orders.has(other.meta.order)) errs.push(`duplicate order ${other.meta.order}: ${f} / ${orders.get(other.meta.order)}`)
  orders.set(other.meta.order, f)
  if (metaIds.has(other.meta.id)) errs.push(`duplicate meta.id ${other.meta.id}`)
  metaIds.set(other.meta.id, f)
}
const L = ['en', 'ja', 'zh']
const tri = (o, where) => L.forEach(l => { if (typeof o?.[l] !== 'string' || !o[l].trim()) errs.push(`${where}.${l} missing`) })
const m = d.meta
if (!m?.id || !/^[a-z0-9-]+$/.test(m.id)) errs.push('meta.id missing/invalid')
tri(m.title, 'meta.title'); tri(m.description, 'meta.description')
if (m.level !== 'intermediate') errs.push('meta.level must be intermediate')
if (!Number.isInteger(m.order)) errs.push('meta.order must be an integer')
if (!/^[a-z][a-z0-9_]*$/.test(m.icon || '')) errs.push('meta.icon must be a Material Symbols name')
const nn = path.basename(file).match(/^(\d\d)-[a-z0-9-]+\.yml$/)
if (!nn || Number(nn[1]) !== m.order) errs.push('file name must be NN-slug.yml with NN == meta.order')
const ids = new Set()
for (const [i, w] of (d.words || []).entries()) {
  const at = `words[${i}](${w.id})`
  if (!w.id || ids.has(w.id)) errs.push(`${at} id missing/duplicate`); ids.add(w.id)
  tri(w.word, `${at}.word`); tri(w.description, `${at}.description`); tri(w.sentence, `${at}.sentence`)
  if (!w.reading) errs.push(`${at}.reading missing`)
  if (!/^\/.+\/$/.test(w.phonetic || '')) errs.push(`${at}.phonetic must be /IPA/`)
}
if ((d.words || []).length < 12) errs.push(`only ${(d.words || []).length} words (aim 14-18)`)
const convIds = new Set()
for (const c of d.chat?.conversations || []) {
  if (!c.id || convIds.has(c.id) || ids.has(c.id)) errs.push(`conversation id ${c.id} missing/duplicate`); convIds.add(c.id)
  tri(c.title, `conv ${c.id}.title`)
  c.messages.forEach((msg, j) => { if (!['partner', 'user'].includes(msg.role)) errs.push(`conv ${c.id}[${j}] bad role`); tri(msg.text, `conv ${c.id}[${j}].text`) })
}
if ((d.chat?.conversations || []).length < 3) errs.push('need 3 conversations')
const q = d.quiz
if (!Number.isInteger(q?.questionsPerRound) || !Number.isInteger(q?.xpReward)) errs.push('quiz.questionsPerRound/xpReward missing')
const base = t => String(t || '').replace(/\s*\(.*?\)\s*/g, ' ').trim().toLowerCase()
const wordSet = new Set((d.words || []).map(w => base(w.word.en)))
for (const [i, c] of (q?.cloze || []).entries()) {
  if ((c.sentence.match(/___/g) || []).length !== 1) errs.push(`cloze[${i}] needs exactly one ___`)
  if (!c.options?.includes(c.answer)) errs.push(`cloze[${i}] answer not in options`)
  if (new Set(c.options).size !== c.options?.length || c.options?.length !== 4) errs.push(`cloze[${i}] needs 4 distinct options`)
  if (!wordSet.has(String(c.answer).toLowerCase())) errs.push(`cloze[${i}] answer "${c.answer}" matches no word.en`)
  tri(c.explain, `cloze[${i}].explain`)
}
if ((q?.cloze || []).length < 6) errs.push('need at least 6 cloze questions')
// Common simplified-only characters: zh must be Taiwan Traditional Chinese
const zhText = JSON.stringify(d, (k, v) => v).match(/"zh":"(?:[^"\\]|\\.)*"/g) || []
const simp = zhText.join('').match(/[们这说时对会过还没为发经么样见现点问题开关买卖东车门长让请谢认识应该进头钱觉学习听读写语处据报]/g)
if (simp) errs.push(`simplified Chinese in zh: ${[...new Set(simp)].join(' ')}`)
const emoji = src.match(/\p{Extended_Pictographic}/gu)
if (emoji) errs.push(`emoji found: ${[...new Set(emoji)].join(' ')}`)
// meta.topics from src/data/topics.yml, and no word.en equal to a daily word or pattern (§2.3 D: lowercase, no
// punctuation or placeholders, " / " alternatives one by one; only an exact match counts, containing one is fine).
// This file only: older chapters already overlap with daily practice and are not checked.
const { chapterTopicsProblems, chapterDuplicates, loadTopics, loadDailyDir, missingFiles, EN_DAILY_FILES, DATA_DIR } = await import('./check-daily.mjs')
let topics, daily
try {
  topics = loadTopics()
  daily = loadDailyDir()
} catch (e) {
  stop(`could not read topics.yml or the daily files (not this chapter's problem): ${e.message}`)
}
// A daily file that is missing, empty or in the wrong shape would make the duplicate check silently pass; a topics.yml
// with format problems would blame every chapter topic. Both mean the check could not run (exit 2).
const missing = missingFiles(DATA_DIR, EN_DAILY_FILES)
if (missing.length) stop(`daily files missing (not this chapter's problem): ${missing.join(', ')}`)
const dailyProblems = daily.flatMap(lv => [
  ['patterns', 'patterns'], ['vocab', 'words'],
].flatMap(([kind, key]) => {
  const f = lv.files[kind]
  if (!f.mapping) return [`${f.name}: not a YAML mapping (empty file?)`]
  return Array.isArray(lv[key]) ? [] : [`${f.name}: \`${key}\` missing or not a list`]
}))
if (dailyProblems.length) stop(`could not use the daily files (not this chapter's problem): ${dailyProblems.join('; ')}`)
if (topics.problems.length) stop(`topics.yml has format problems (not this chapter's problem): ${topics.problems.join('; ')}`)
chapterTopicsProblems(m.topics, topics).forEach(p => errs.push(p))
for (const dup of chapterDuplicates((d.words || []).map(w => w?.word?.en), daily)) {
  errs.push(`words[${dup.index}].word.en "${dup.en}" is the same as daily ${dup.id}; daily practice already teaches it, pick another phrase (a longer one that contains it is fine)`)
}
console.log(errs.length ? 'FAIL\n- ' + errs.join('\n- ') : `OK ${m.id}: ${d.words.length} words, ${d.chat.conversations.length} conversations, ${q.cloze.length} cloze`)
process.exit(errs.length ? 1 : 0)
