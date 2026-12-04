#!/usr/bin/env node
// Shows what the tests guard, by breaking code and seeing which tests fail. Each run works in a copy of this checkout in a temporary
// folder, builds it and runs the engine's plugin test there, so this checkout is never changed. Nothing here runs with the tests.
//
//   node src/claudopus/guard.mjs break <file> <text> <replacement> [<file> <text> <replacement> ...]
//       Puts a fault back: each <text> in <file> (relative to the repo) becomes <replacement>, once; prints the tests that fail.
//       A test is worth keeping when some break of the line it guards fails it and no other kept test.
//       One break proves little: a test is dropped only when every distinct input it holds (its own case, its own assertion) fails
//       a kept test under a break of its own, so a kept test that covers the path with other inputs is not enough.
//   node src/claudopus/guard.mjs new [<base>]
//       Every test this branch adds or extends (a name new since <base>, or a body changed; a test only renamed is left out), run
//       against <base>'s code, <base> being where the branch left main when left out: any that still pass guard nothing the
//       branch changed, and are listed. A new or extended test must fail here for the reason it was written.
//       Only the files that hold those tests run.
//
//   node src/claudopus/guard.mjs area <area> [<area> ...]
//       Runs only those areas' tests (cards, asking, stats: the name of a test file, with or without .test.tsx) on the code as it
//       is now: what to run while working; test-all.sh runs every test once before the release.
//   node src/claudopus/guard.mjs all
//       Runs every area's tests the same way: test-all.sh --here.
//
//   node src/claudopus/guard.mjs changed [<base>]
//       Says which tests touch what this checkout changed since <base> (where the branch left main when left out), committed or
//       not: `areas: <area> ...` and `shell: <test> ...`, or `all` when a shared part changed (world.tsx, build.mjs, a part or a
//       module of the mod's with no area of its own, a shipped text), for test-all.sh --changed, the quick run before a release.
//       The welcome's tests, which fail when the mod no longer loads, are always among the areas.
//
// Each runs at most a few test files at once (lanesOf, CLAUDOPUS_TEST_PROCS), so break and all take several minutes; area and new
// run only their files. ENGINE names the engine (the `claude` on the PATH when unset). Run them through the mod's bin/turn, which
// lets one heavy run on the Mac at a time.
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = join(dirname(fileURLToPath(import.meta.url)), '../..')
const engine = process.env.ENGINE || 'claude'
const [verb, ...args] = process.argv.slice(2)

// A copy of the checkout's files as they are now, without git's own folder
const copy = () => {
  const to = join(mkdtempSync(join(tmpdir(), 'claudopus-guard-')), 'repo')
  cpSync(repo, to, { recursive: true, filter: path => !/\/(\.git|node_modules)(\/|$)/.test(path.slice(repo.length)) })
  // A git folder of its own, as the build hashes the mod's files with git for the version page
  execFileSync('git', ['init', '-q'], { cwd: to })
  return to
}
// The test file's area: hooks/tests/cards.test.tsx and src/claudopus/tests/cards.test.tsx are both cards
// (and a piece of a long area, hooks/tests/cards.2.test.tsx, is cards too)
const areaOf = path => path.split('/').pop().replace(/\.test\.tsx$/, '').replace(/\.\d+$/, '')
// How many test files run at once: CLAUDOPUS_TEST_PROCS when set (bin/turn sets it), every one at once on GitHub's machines (CI),
// else three, or two on battery. The engine's plugin test starts a claude for every test file at once: on 4 Dec several tasks' runs
// of a few areas each had this Mac at a load of 102 on 18 cores, and tests failed under that load
const onBattery = () => process.platform === 'darwin' && /'Battery Power'/.test(spawnSync('pmset', ['-g', 'batt'], { encoding: 'utf8' }).stdout ?? '')
const lanesOf = () => Number(process.env.CLAUDOPUS_TEST_PROCS) || (process.env.CI ? Infinity : onBattery() ? 2 : 3)
// One run of the engine's plugin test in `cwd`, saying how many tests have ended at least every 10 seconds; what it printed comes back
const engineRun = (cwd, count) =>
  new Promise((resolve, reject) => {
    const child = spawn(engine, ['plugin', 'test', 'mods/claudopus'], { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
    let text = ''
    const every = setInterval(() => count(text), 10_000)
    child.stdout.on('data', chunk => (text += chunk))
    child.stderr.on('data', chunk => (text += chunk))
    child.on('error', error => (clearInterval(every), reject(error)))
    child.on('close', () => (clearInterval(every), resolve(text)))
  })
const ended = text => (text.match(/^\((pass|fail)\) /gm) ?? []).length
// The engine's plugin test over the copy's test files, at most lanesOf() of them at once: each lane a copy of the mod with no test
// file of its own beside links to the rest of the repo, given one file at a time, the longest first. What each printed comes back
// joined, with one count of the tests that ran
const engineTests = async (dir, areas) => {
  const mod = join(dir, 'mods/claudopus')
  const files = ['hooks', 'hooks/tests'].flatMap(folder => (existsSync(join(mod, folder)) ? readdirSync(join(mod, folder)).filter(name => name.endsWith('.test.tsx')).map(name => `${folder}/${name}`) : []))
  const what = areas ? areas.join(', ') : 'every area'
  const done = []
  const told = (now = '') => console.log(`progress: ${done.reduce((n, text) => n + ended(text), ended(now))} tests ended, of ${what}`)
  const lanes = Math.min(lanesOf(), files.length)
  if (lanes >= files.length) {
    const text = await engineRun(dir, told)
    return (told(text), text)
  }
  let seconds = {}
  try {
    seconds = JSON.parse(readFileSync(join(mod, 'hooks/tests/pieces/seconds.json'), 'utf8'))
  } catch {}
  const queue = files.sort((a, b) => (seconds[b.split('/').pop()] ?? 30) - (seconds[a.split('/').pop()] ?? 30))
  const now = new Map()
  const tick = setInterval(() => told([...now.values()].join('')), 10_000)
  try {
    await Promise.all(
      Array.from({ length: lanes }, async (_, n) => {
        const lane = join(dir, `.lane-${n + 1}`)
        mkdirSync(lane)
        for (const name of readdirSync(dir)) if (name !== 'mods' && !name.startsWith('.lane-')) symlinkSync(join(dir, name), join(lane, name))
        cpSync(mod, join(lane, 'mods/claudopus'), { recursive: true, filter: path => !path.endsWith('.test.tsx') })
        for (let file = queue.shift(); file; file = queue.shift()) {
          cpSync(join(mod, file), join(lane, 'mods/claudopus', file))
          now.set(n, '')
          const text = await engineRun(lane, text => now.set(n, text))
          now.delete(n)
          rmSync(join(lane, 'mods/claudopus', file))
          done.push(text)
        }
      }),
    )
  } finally {
    clearInterval(tick)
  }
  told()
  const ran = done.reduce((n, text) => n + Number(/^Ran (\d+) tests?\b/m.exec(text)?.[1] ?? 0), 0)
  return `${done.map(text => text.replace(/^Ran \d+ tests?\b.*$/gm, '')).join('\n')}\nRan ${ran} tests\n`
}
// Builds the copy and runs its tests, giving back the tests by name, passed or failed: with `areas`, only the joined test files of
// those areas
const run = async (dir, areas) => {
  const built = spawnSync('node', ['src/claudopus/build.mjs'], { cwd: dir, encoding: 'utf8' })
  if (built.status !== 0) throw new Error(`the build failed:\n${built.stdout}${built.stderr}`.trimEnd())
  if (areas) {
    const joined = [join(dir, 'mods/claudopus/hooks'), join(dir, 'mods/claudopus/hooks/tests')].flatMap(folder =>
      existsSync(folder) ? readdirSync(folder).filter(name => name.endsWith('.test.tsx')).map(name => join(folder, name)) : [],
    )
    const unknown = areas.filter(area => !joined.some(path => areaOf(path) === area))
    if (unknown.length) throw new Error(`no test file for ${unknown.join(', ')}`)
    for (const path of joined) if (!areas.includes(areaOf(path))) rmSync(path)
  }
  const text = await engineTests(dir, areas)
  const of = mark => [...text.matchAll(new RegExp(`^\\(${mark}\\) (.*?)(?: \\[[\\d.]+m?s\\])?$`, 'gm'))].map(m => m[1])
  const ran = Number(/^Ran (\d+) tests?\b/m.exec(text)?.[1] ?? 0)
  // A file that broke as it loaded runs fewer tests than it declares, and an error outside a test fails "the file ran to its end"
  const declared = testFiles(dir).filter(path => !areas || areas.includes(areaOf(path))).reduce((n, path) => n + testsIn(readFileSync(path, 'utf8')).length, 0)
  const isWhole = ran >= declared && !of('fail').includes('the file ran to its end')
  if (!isWhole) console.log(`Warning: ${ran} tests ran of ${declared} declared, or a file failed outside its tests: some tests did not run at all.`)
  return { passed: of('pass'), failed: of('fail').filter(name => name !== 'the file ran to its end') }
}
// The tests a file declares, by test('name' ...), each with its body: from its function's arrow to where the next test starts (or
// the file ends), so a one-line test is one, and a time limit given or taken away is no change to what it guards
const testsIn = text => {
  const starts = [...text.matchAll(/^test\(\s*(['"`])((?:\\.|(?!\1).)*)\1/gm)]
  return starts.map((m, i) => {
    const end = i + 1 < starts.length ? starts[i + 1].index : text.length
    const whole = text.slice(m.index, end)
    const arrow = whole.indexOf('=>', m[0].length)
    return { name: m[2].replace(/\\(['"`\\])/g, '$1'), body: whole.slice(arrow < 0 ? m[0].length : arrow).trimEnd() }
  })
}
const testFiles = dir =>
  [join(dir, 'src/claudopus/tests'), join(dir, 'mods/claudopus/hooks')].flatMap(folder =>
    readdirSync(folder).filter(name => name.endsWith('.test.tsx') && name !== 'register.test.tsx').map(name => join(folder, name)),
  )

if (verb === 'break') {
  if (!args.length || args.length % 3) throw new Error('break takes <file> <text> <replacement>, one or more times')
  const dir = copy()
  try {
    for (let i = 0; i < args.length; i += 3) {
      const path = join(dir, args[i])
      const text = readFileSync(path, 'utf8')
      if (!text.includes(args[i + 1])) throw new Error(`${args[i]} has no ${JSON.stringify(args[i + 1].slice(0, 80))}`)
      writeFileSync(path, text.replace(args[i + 1], () => args[i + 2]))
    }
    const { passed, failed } = await run(dir)
    console.log(`${failed.length} of ${passed.length + failed.length} tests fail with the break${failed.length ? ':' : ''}`)
    for (const name of failed) console.log(`  ${name}`)
    process.exitCode = failed.length ? 0 : 1
  } finally {
    rmSync(dirname(dir), { recursive: true, force: true })
  }
} else if (verb === 'new') {
  const base = args[0] || execFileSync('git', ['-C', repo, 'merge-base', 'HEAD', 'origin/main'], { encoding: 'utf8' }).trim()
  const was = execFileSync('git', ['-C', repo, 'ls-tree', '-r', '--name-only', base], { encoding: 'utf8' })
    .split('\n')
    .filter(path => /^(src\/claudopus\/tests|mods\/claudopus\/hooks)\/[^/]+\.test\.tsx$/.test(path))
    .flatMap(path => testsIn(execFileSync('git', ['-C', repo, 'show', `${base}:${path}`], { encoding: 'utf8' })))
  const bodies = new Map(was.map(one => [one.name, one.body]))
  const sameBody = new Set(was.map(one => one.body))
  const dir = copy()
  try {
    // New or extended: a body the base never had, under any name
    const fresh = testFiles(dir).flatMap(path => testsIn(readFileSync(path, 'utf8')).map(one => ({ ...one, area: areaOf(path) }))).filter(one => bodies.get(one.name) !== one.body && !sameBody.has(one.body))
    const added = fresh.map(one => one.name)
    if (!added.length) {
      console.log(`No test is new or changed since ${base.slice(0, 12)}.`)
    } else {
      // The branch's tests and test set-up over the base's code: everything else in the copy goes back to the base
      const changed = execFileSync('git', ['-C', repo, 'diff', '--name-only', base, '--'], { encoding: 'utf8' }).split('\n').filter(Boolean)
      for (const path of changed) {
        if (/^src\/claudopus\/tests\/|\.test\.tsx$/.test(path)) continue
        const shown = spawnSync('git', ['-C', repo, 'show', `${base}:${path}`], { maxBuffer: 1 << 28 })
        if (shown.status === 0) writeFileSync(join(dir, path), shown.stdout)
        else if (existsSync(join(dir, path))) rmSync(join(dir, path))
      }
      // The base's build joins the tests as it did then: given the branch's test parts it did not list, and none of what this
      // checkout's build joined before
      const build = join(dir, 'src/claudopus/build.mjs')
      const listed = /const TEST_PARTS = \[([^\]]*)\]/.exec(readFileSync(build, 'utf8'))
      if (listed) {
        const parts = readdirSync(join(dir, 'src/claudopus/tests')).filter(name => name.endsWith('.test.tsx') && !listed[1].includes(`'${name}'`))
        writeFileSync(build, readFileSync(build, 'utf8').replace(listed[0], `const TEST_PARTS = [${listed[1].trimEnd().replace(/,?$/, ',')} ${parts.map(name => `'${name}'`).join(', ')}]`))
      }
      rmSync(join(dir, 'mods/claudopus/hooks/tests'), { recursive: true, force: true })
      rmSync(join(dir, 'mods/claudopus/hooks/register.test.tsx'), { force: true })
      const { passed } = await run(dir, [...new Set(fresh.map(one => one.area))])
      const useless = added.filter(name => passed.includes(name))
      console.log(`${added.length} new or changed tests; ${useless.length} pass without this branch's code${useless.length ? ', so guard nothing it changed:' : '.'}`)
      for (const name of useless) console.log(`  ${name}`)
      process.exitCode = useless.length ? 1 : 0
    }
  } finally {
    rmSync(dirname(dir), { recursive: true, force: true })
  }
} else if (verb === 'changed') {
  const base = args[0] || execFileSync('git', ['-C', repo, 'merge-base', 'HEAD', 'origin/main'], { encoding: 'utf8' }).trim()
  const git = list => execFileSync('git', ['-C', repo, ...list], { encoding: 'utf8' }).split('\n').filter(Boolean)
  const changed = [...new Set([...git(['diff', '--name-only', base, '--']), ...git(['ls-files', '--others', '--exclude-standard'])])]
  const exists = path => existsSync(join(repo, path))
  const areas = new Set(['welcome'])
  const shell = new Set()
  const bin = 'mods/claudopus/bin'
  const shellTests = readdirSync(join(repo, bin)).filter(name => name.endsWith('.test.sh'))
  let isAll = false
  for (const path of changed) {
    const name = path.split('/').pop()
    const stem = name.replace(/\.(test\.)?(tsx?|sh|ps1)$/, '')
    // What the build makes, the test tools and what only GitHub or the site use: nothing to run here
    if (/^mods\/claudopus\/hooks\/(register\.tsx|tests\/)|^src\/claudopus\/(globals\.d\.ts|tests\/globals\.d\.ts|guard\.mjs|share\.mjs|test-all\.sh|tests\/seconds\.json)$|^mods\/claudopus\/(changes\/|CHANGELOG\.md|README\.md|LICENSE|docs\/|\.claude-plugin\/)/.test(path)) continue
    // The roles a task and the chat are given, which the tests stand in for with words of their own, and the mod's imports, which
    // change with the parts that use them (the welcome's tests, always run, fail when the mod no longer loads)
    if (/^mods\/claudopus\/roles\/|^src\/claudopus\/imports\.tsx$/.test(path)) continue
    if (!/^(src\/claudopus|mods\/claudopus)\//.test(path)) continue
    if (/^src\/claudopus\/tests\/[^/]+\.test\.tsx$/.test(path)) areas.add(stem)
    else if (/^mods\/claudopus\/hooks\/[^/]+\.test\.tsx$/.test(path)) areas.add(stem)
    else if (/^src\/claudopus\/[^/]+\.tsx$/.test(path) && exists(`src/claudopus/tests/${stem}.test.tsx`)) areas.add(stem)
    else if (/^mods\/claudopus\/hooks\/[^/]+\.tsx?$/.test(path) && exists(`mods/claudopus/hooks/${stem}.test.tsx`)) areas.add(stem)
    else if (path.startsWith(`${bin}/`)) {
      // A runner's own test, and every shell test that runs it
      for (const test of shellTests) if (test === `${stem}.test.sh` || new RegExp(`\\b${stem.replace(/[-.]/g, '\\$&')}\\b`).test(readFileSync(join(repo, bin, test), 'utf8'))) shell.add(test.replace(/\.test\.sh$/, ''))
      if (stem === 'install') shell.add('install')
    } else isAll = true
  }
  console.log(isAll ? 'all' : `areas: ${[...areas].join(' ')}\nshell: ${[...shell].join(' ')}`)
} else if (verb === 'area' || verb === 'all') {
  if (verb === 'area' && !args.length) throw new Error('area takes one or more areas, such as cards')
  const areas = verb === 'area' ? args.map(areaOf) : undefined
  const dir = copy()
  try {
    const { passed, failed } = await run(dir, areas)
    console.log(`${passed.length} passed, ${failed.length} failed in ${areas ? areas.join(', ') : 'every area'}${failed.length ? ':' : ''}`)
    for (const name of failed) console.log(`  ${name}`)
    process.exitCode = failed.length ? 1 : 0
  } finally {
    rmSync(dirname(dir), { recursive: true, force: true })
  }
} else {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 23).map(line => line.replace(/^\/\/ ?/, '')).join('\n'))
}
