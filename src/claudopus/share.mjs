#!/usr/bin/env node
// GitHub's check (.github/workflows/check.yml) runs the mod's tests on several machines of each system at once, each its share of
// the test files: one machine ran them all in 8 to 11 minutes, as about fifty test processes took turns on its few cores.
//
//   node src/claudopus/share.mjs <share> <shares>
//       Leaves in mods/claudopus/hooks only the test files of share <share> (1 to <shares>), removing the others, so the engine's
//       plugin test then runs those alone. For a fresh checkout on GitHub: `node src/claudopus/build.mjs` brings the rest back.
//       The shares are made about as long as each other from how long each file takes (hooks/tests/pieces/seconds.json, which the
//       build makes from src/claudopus/tests/seconds.json); every file goes to exactly one share.
//
//   node src/claudopus/share.mjs seconds <log> [<log> ...]
//       Writes src/claudopus/tests/seconds.json, how long each test that took a second or more ran, from the engine's plugin test
//       output (a check's log on GitHub's Mac, `gh run view <run> --log --job <job>`), the longest where a test is in several. The
//       build gives a long area's tests to its pieces by it: run it when the pieces grow uneven, then build
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const hooks = join(here, '../../mods/claudopus/hooks')
const [verb, ...args] = process.argv.slice(2)

if (verb === 'seconds') {
  if (!args.length) throw new Error('seconds takes the logs to read')
  const seconds = {}
  for (const path of args)
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      const m = /\((?:pass|fail)\) (.*) \[([\d.]+)(m?s)\]\s*$/.exec(line)
      const took = m ? Number(m[2]) / (m[3] === 'ms' ? 1000 : 1) : 0
      if (m && took >= 1) seconds[m[1]] = Math.max(seconds[m[1]] ?? 0, Math.round(took * 10) / 10)
    }
  const sorted = Object.fromEntries(Object.entries(seconds).sort(([a], [b]) => a.localeCompare(b)))
  writeFileSync(join(here, 'tests/seconds.json'), `${JSON.stringify(sorted, null, 1)}\n`)
  console.log(`${Object.keys(sorted).length} tests of a second or more written`)
} else {
  // What starting a test process costs, beside its tests
  const START = 2
  const [share, shares] = [verb, ...args].map(Number)
  if (!(shares >= 1 && share >= 1 && share <= shares)) throw new Error('share.mjs takes <share> <shares>, such as 2 4, or seconds <log>')
  const seconds = JSON.parse(readFileSync(join(hooks, 'tests/pieces/seconds.json'), 'utf8'))
  const files = ['', 'tests'].flatMap(folder => readdirSync(join(hooks, folder)).filter(name => name.endsWith('.test.tsx')).map(name => join(folder, name)))
  const weightOf = path => START + (path.startsWith('tests') ? (seconds[path.slice('tests/'.length)] ?? 5) : 0.5)
  // The longest first, each to the share with the least so far
  const load = Array(shares).fill(0)
  const mine = []
  for (const path of [...files].sort((a, b) => weightOf(b) - weightOf(a) || a.localeCompare(b))) {
    const to = load.indexOf(Math.min(...load))
    load[to] += weightOf(path)
    if (to === share - 1) mine.push(path)
    else rmSync(join(hooks, path))
  }
  console.log(`Share ${share} of ${shares}: ${mine.length} of ${files.length} test files, about ${Math.round(load[share - 1])} of ${Math.round(load.reduce((a, b) => a + b, 0))} seconds on GitHub's Mac`)
}
