import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// scripts/check-build-size.mjs (docs/plans/content-plan.md §3.3). It scans dist/ and dist-zh/ next to its own scripts/
// folder, so each test copies the script into a temporary frontend folder and builds the dist folders it needs there.

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../scripts/check-build-size.mjs')

// A temporary frontend folder with the script and `files` ({ 'dist/assets/a.js': size in bytes })
function frontendWith(files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-build-size-'))
  fs.mkdirSync(path.join(dir, 'scripts'))
  fs.copyFileSync(SCRIPT, path.join(dir, 'scripts/check-build-size.mjs'))
  for (const [f, size] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true })
    fs.writeFileSync(path.join(dir, f), Buffer.alloc(size))
  }
  return dir
}

const run = (dir, ...args) => spawnSync(process.execPath, [path.join(dir, 'scripts/check-build-size.mjs'), ...args], { encoding: 'utf8' })

function withFrontend(files, fn) {
  const dir = frontendWith(files)
  try {
    fn(dir)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

const bothBuilt = {
  'dist/index.html': 100, 'dist/assets/chapters.js': 3000, 'dist/assets/b.js': 2000, 'dist/assets/c.css': 1000, 'dist/assets/d.js': 10,
  'dist-zh/index.html': 100, 'dist-zh/assets/a.js': 500,
}

describe('check-build-size', () => {
  it('exits 2 for an unknown argument or a bad --limit-kb', () => {
    withFrontend(bothBuilt, dir => {
      for (const args of [['--limt-kb', '1'], ['--limit-kb'], ['--limit-kb', 'abc'], ['--limit-kb', '0']]) {
        const r = run(dir, ...args)
        expect(r.status, JSON.stringify(args)).toBe(2)
        expect(r.stderr).toContain('usage:')
      }
    })
  })

  it('exits 2 when nothing is built, or only one edition is built without --allow-one', () => {
    withFrontend({}, dir => expect(run(dir).status).toBe(2))
    withFrontend({ 'dist/index.html': 100, 'dist/assets/a.js': 10 }, dir => {
      const r = run(dir)
      expect(r.status).toBe(2)
      expect(r.stderr).toContain('dist-zh/ is not built')
      expect(run(dir, '--allow-one').status).toBe(0)
    })
  })

  it('exits 2 when a dist folder is a file, is empty, or has no index.html (a failed build, not a pass)', () => {
    const cases = [
      [{ 'dist-zh/index.html': 100 }, 'dist', 'dist is not a folder'],
      [{ 'dist-zh/index.html': 100, 'dist/.keep': 0 }, null, 'dist/ has no precached file'],
      [{ 'dist-zh/index.html': 100, 'dist/assets/a.js': 10 }, null, 'dist/index.html is missing'],
    ]
    for (const [files, fileNamedDist, message] of cases) {
      withFrontend(files, dir => {
        if (fileNamedDist) fs.writeFileSync(path.join(dir, fileNamedDist), 'not a folder')
        const r = run(dir)
        expect(r.status, message).toBe(2)
        expect(r.stderr).toContain(message)
      })
    }
  })

  it('exits 2, not 1, when a file error stops the scan', () => {
    withFrontend(bothBuilt, dir => {
      const locked = path.join(dir, 'dist/assets')
      fs.chmodSync(locked, 0o000)
      try {
        const r = run(dir)
        expect(r.status).toBe(2)
        expect(r.stderr).toContain('the check could not run')
      } finally {
        fs.chmodSync(locked, 0o755)
      }
    })
  })

  it('exits 1 when only the second folder (dist-zh) has a file over the limit', () => {
    withFrontend({ ...bothBuilt, 'dist-zh/assets/a.js': 5000 }, dir => {
      const r = run(dir, '--limit-kb', '4')
      expect(r.status).toBe(1)
      expect(r.stdout).toContain('FAIL dist-zh/assets/a.js')
      expect(r.stdout).not.toContain('FAIL dist/')
    })
  })

  it('exits 1 naming the file over the limit, 0 under it, and prints the 3 largest files of each folder', () => {
    withFrontend(bothBuilt, dir => {
      const ok = run(dir)
      expect(ok.status, ok.stderr).toBe(0)
      expect(ok.stdout).toContain('dist/: 5 precached files, largest dist/assets/chapters.js 0.00 MiB, dist/assets/b.js 0.00 MiB, dist/assets/c.css 0.00 MiB\n')
      const over = run(dir, '--limit-kb', '2')
      expect(over.status).toBe(1)
      expect(over.stdout).toContain('FAIL dist/assets/chapters.js')
      expect(over.stdout).not.toContain('FAIL dist/assets/b.js')
    })
  })
})
