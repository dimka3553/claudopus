#!/usr/bin/env node
// GitHub's check (.github/workflows/check.yml) runs the mod's tests on several machines of each system at once, each its share of
// the test files: one machine ran them all in 8 to 11 minutes, as about fifty test processes took turns on its few cores.
//
//   node src/claudopus/share.mjs <share> <shares>
//       Leaves in mods/claudopus/hooks only the test files of share <share> (1 to <shares>), removing the others, so the engine's
//       plugin test then runs those alone. For a fresh checkout on GitHub: `node src/claudopus/build.mjs` brings the rest back.
//
// The shares are made about as long as each other from how long each area's tests took on GitHub's Mac (4 Dec), a piece of a long
// area (build.mjs's PIECES) its part of that; an area missing below counts as a few seconds. Every file goes to exactly one share
import { readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SECONDS = { cards: 178, asking: 131, finish: 105, gate: 43, chat: 40, tabs: 38, updating: 36, stuck: 28, usage: 27, security: 24, macs: 24, prompts: 19, keep: 19, steps: 16, sharing: 15, reports: 15, commands: 14 }
// What starting a test process costs, beside its tests
const START = 2
const hooks = join(dirname(fileURLToPath(import.meta.url)), '../../mods/claudopus/hooks')
const [share, shares] = process.argv.slice(2).map(Number)
if (!(shares >= 1 && share >= 1 && share <= shares)) throw new Error('share.mjs takes <share> <shares>, such as 2 4')
const files = ['', 'tests'].flatMap(folder => readdirSync(join(hooks, folder)).filter(name => name.endsWith('.test.tsx')).map(name => join(folder, name)))
const areaOf = path => path.split('/').pop().replace(/\.test\.tsx$/, '').replace(/\.\d+$/, '')
const piecesOf = area => files.filter(path => path.startsWith('tests') && areaOf(path) === area).length
const weightOf = path => START + (path.startsWith('tests') ? (SECONDS[areaOf(path)] ?? 5) / piecesOf(areaOf(path)) : 0.5)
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
