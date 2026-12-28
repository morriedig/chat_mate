// Fails when a file the service worker precaches is close to Workbox's size limit (docs/plans/content-plan.md §3.3).
// vite.config.js doesn't set maximumFileSizeToCacheInBytes, so Workbox's default 2 MiB applies: a bigger file only
// gets a build warning and is left out of the offline cache. This check fails at 1.6 MiB, months before that.
// Scans both editions' builds (dist/ and dist-zh/), every file vite.config.js precaches (js, css, html, svg, png,
// woff, woff2). Build both first: npm run build && VITE_EDITION=zh npm run build && npm run check:build-size
// Both must be built: with only one of them it stops (exit 2), because the weekly job builds both.
//   --limit-kb <n>   another limit (to see the check fail on purpose)
//   --allow-one      scan whichever of the two exists (a manual check after building one edition)
// Prints the 3 largest precached files of each folder (to see the chapter chunk grow).
// Exit codes, as check-daily.mjs: 0 = every precached file under the limit, 1 = a file over it,
// 2 = the check could not run: bad arguments, a build missing, a dist folder that is not a folder, has no
// index.html or no precached file (a failed or interrupted build), or any other file error.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const FRONTEND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIRS = ['dist', 'dist-zh']
// The extensions of vite.config.js's workbox.globPatterns ('**/*.{js,css,html,svg,png,woff,woff2}'): keep the two the same
const PRECACHED = /\.(js|css|html|svg|png|woff|woff2)$/
const DEFAULT_LIMIT = Math.round(1.6 * 1024 * 1024)
const STALE_GAP_MS = 60 * 60 * 1000

function filesIn(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const full = path.join(dir, e.name)
    return e.isDirectory() ? filesIn(full) : PRECACHED.test(e.name) ? [full] : []
  })
}

const USAGE = 'usage: node scripts/check-build-size.mjs [--limit-kb <n>] [--allow-one]'
// Stops the run with exit 2 (the check could not run); `usage` adds the usage line
class CannotRun extends Error {
  constructor(message, usage = false) {
    super(usage ? `${message}\n${USAGE}` : message)
  }
}
const usageError = message => {
  throw new CannotRun(message, true)
}

function main() {
  let limit = DEFAULT_LIMIT
  let allowOne = false
  const args = process.argv.slice(2)
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--allow-one') allowOne = true
    else if (args[i] === '--limit-kb') {
      const v = args[++i]
      limit = Number(v) * 1024
      if (v === undefined || v.trim() === '' || !Number.isFinite(limit) || limit <= 0) usageError('--limit-kb needs a positive number')
    } else usageError(`unknown argument ${args[i]}`)
  }

  const built = DIRS.filter(d => fs.existsSync(path.join(FRONTEND, d)))
  if (!built.length) {
    throw new CannotRun('FAIL: neither dist/ nor dist-zh/ exists; run npm run build and VITE_EDITION=zh npm run build first')
  }
  const missing = DIRS.filter(d => !built.includes(d))
  if (missing.length && !allowOne) {
    throw new CannotRun(`FAIL: ${missing.join(', ')}/ is not built; build both editions (npm run build && VITE_EDITION=zh npm run build), ` +
      'or pass --allow-one to scan only the one that exists')
  }
  for (const d of missing) console.log(`note: ${d}/ is not built; only ${built.join(', ')} scanned (--allow-one)`)

  // A dist folder without index.html or without a precached file is a failed or interrupted build, not a pass
  const rebuild = 'rebuild it (npm run build / VITE_EDITION=zh npm run build) and check that the build succeeded'
  for (const d of built) {
    if (!fs.statSync(path.join(FRONTEND, d)).isDirectory()) throw new CannotRun(`FAIL: ${d} is not a folder; ${rebuild}`)
    if (!filesIn(path.join(FRONTEND, d)).length) throw new CannotRun(`FAIL: ${d}/ has no precached file (js, css, html...); ${rebuild}`)
    if (!fs.statSync(path.join(FRONTEND, d, 'index.html'), { throwIfNoEntry: false })?.isFile()) {
      throw new CannotRun(`FAIL: ${d}/index.html is missing; ${rebuild}`)
    }
  }
  const builtAt = built.map(d => {
    const mtime = fs.statSync(path.join(FRONTEND, d, 'index.html')).mtimeMs
    console.log(`${d}/index.html: ${new Date(mtime).toISOString()}`)
    return mtime
  })
  if (builtAt.length === 2 && Math.abs(builtAt[0] - builtAt[1]) > STALE_GAP_MS) {
    console.log('WARN: the two builds are more than an hour apart; one of them may be an old build')
  }

  const mib = n => `${(n / 1024 / 1024).toFixed(2)} MiB`
  let failed = 0
  for (const d of built) {
    const files = filesIn(path.join(FRONTEND, d)).map(f => ({ f, size: fs.statSync(f).size })).sort((a, b) => b.size - a.size)
    const over = files.filter(x => x.size > limit)
    for (const x of over) console.log(`FAIL ${path.relative(FRONTEND, x.f)}: ${mib(x.size)} > ${mib(limit)}`)
    failed += over.length
    const top = files.slice(0, 3).map(x => `${path.relative(FRONTEND, x.f)} ${mib(x.size)}`)
    console.log(`${d}/: ${files.length} precached files, largest ${top.join(', ')}`)
  }
  console.log(failed ? `FAIL: ${failed} files over ${mib(limit)} (Workbox skips files over 2 MiB)` : `OK: every precached file is at most ${mib(limit)}`)
  return failed ? 1 : 0
}

// Any unexpected error (a file that can't be read...) is exit 2 too: the check could not run, nothing was found over the limit
let code
try {
  code = main()
} catch (e) {
  console.error(e instanceof CannotRun ? e.message : `FAIL: the check could not run: ${e.message}`)
  code = 2
}
process.exit(code)
