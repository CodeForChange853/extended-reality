import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import path from 'node:path'

// Some Windows terminals report the drive letter in lower case. Vitest then loads
// itself twice and every test file fails, so run it from the path as stored on disk.
const root = realpathSync.native(process.cwd())
const vitest = path.join(root, 'node_modules', 'vitest', 'vitest.mjs')
const result = spawnSync(
  process.execPath,
  [vitest, 'run', '--passWithNoTests', ...process.argv.slice(2)],
  { cwd: root, stdio: 'inherit' },
)
process.exit(result.status ?? 1)
