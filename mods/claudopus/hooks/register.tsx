// Claudopus is now Codopus. This small add-on is what a copy of Claudopus updates to: as it loads it installs Codopus from the
// same place Claudopus came from, takes itself away, and says to type /reload-plugins. Codopus, as it first loads, moves the memory
// folder (~/.claude/claudopus to ~/.claude/codopus, with a link by the old name), so memory, plans, results, settings and the
// leaderboard name all carry over. One chat on the computer does the move; the others only say what to type

import type { EngineInterface, Register } from 'claude-code'

type Known = Record<string, { source?: { source?: string; repo?: string; url?: string; path?: string }; installLocation?: string }>
type Installed = { plugins?: Record<string, { scope?: string; installPath?: string }[]> }

const SAY_DONE = 'Claudopus is now called Codopus, and Codopus is installed in its place: type /reload-plugins to use it.'
const SAY_BY_HAND =
  'Claudopus is now called Codopus. Install it with `claude plugin marketplace add dimka3553/codopus`, then `claude plugin install codopus@codopus`, then type /reload-plugins.'
// The repo Claudopus was published from, renamed codopus on GitHub
const OLD_REPO = /^dimka3553\/claudopus$/i
const OLD_URL = /^(https:\/\/github\.com\/dimka3553\/)claudopus(\.git)?\/?$/i
// A move that failed is tried again by a later load, at most this often
const AGAIN_AFTER = 60 * 60_000

const slashed = (path: string) => path.replace(/\\/g, '/').replace(/\/+$/, '')
const parsed = <T,>(text: string, or: T): T => {
  try {
    return (JSON.parse(text) as T) ?? or
  } catch {
    return or
  }
}

let said = ''
let isMoving = false
const say = ($: EngineInterface, text: string) => {
  said = text
  $.ui.toast(text, { timeoutMs: 60_000 })
}

const moveOver = async ($: EngineInterface, cwd: string) => {
  if (isMoving) return
  isMoving = true
  const value = (said: string | undefined) => (said ?? '').trim()
  const isWindows = value(await $.env.get('OS').catch(() => undefined)) === 'Windows_NT'
  const home = slashed(isWindows ? value(await $.env.get('USERPROFILE').catch(() => undefined)) : value(await $.env.get('HOME').catch(() => undefined)))
  const config = slashed(value(await $.env.get('CLAUDE_CONFIG_DIR').catch(() => undefined)) || `${home}/.claude`)
  const plugins = `${config}/plugins`
  const root = slashed($.plugin.root)
  const read = (path: string) => $.fs.read(path).catch(() => '')
  const known = parsed<Known>(await read(`${plugins}/known_marketplaces.json`), {})
  const installed = parsed<Installed>(await read(`${plugins}/installed_plugins.json`), {}).plugins ?? {}
  // The marketplace this copy came from: its folder in Claude Code's cache, else the marketplace folder it runs from
  const market =
    /\/plugins\/cache\/([^/]+)\/claudopus\//.exec(`${root}/`)?.[1] ??
    Object.entries(known).find(([, one]) => {
      const at = slashed(one.installLocation ?? '')
      return at && (root === at || root.startsWith(`${at}/`))
    })?.[0]
  const from = market ? known[market] : undefined
  if (!market || !/^[\w.-]+$/.test(market) || !from) return say($, SAY_BY_HAND)
  // One chat moves: the first to leave its mark and still find it there a moment later
  const lock = `${plugins}/.claudopus-to-codopus`
  const now = Date.now()
  const mark = parsed<{ at?: number; by?: string }>(await read(lock), {})
  if (typeof mark.at === 'number' && now - mark.at < AGAIN_AFTER) return say($, SAY_DONE)
  const me = `${now}-${Math.random().toString(36).slice(2)}`
  await $.fs.write(lock, JSON.stringify({ at: now, by: me }))
  await new Promise<void>(done => void $.clock.after(1500, done))
  if (parsed<{ by?: string }>(await read(lock), {}).by !== me) return say($, SAY_DONE)

  const engine = value(await $.env.get('CLAUDE_CODE_EXECPATH').catch(() => undefined)) || 'claude'
  const scopes = (installed[`claudopus@${market}`] ?? []).map(one => one.scope ?? 'user')
  const scope = scopes.includes('user') ? 'user' : (scopes.find(one => /^(?:project|local)$/.test(one)) ?? 'user')
  const run = async (...args: string[]) => {
    const r = await $.process.run([engine, 'plugin', ...args], { cwd, timeoutMs: 600_000 }).catch((err: unknown) => ({ exitCode: -1, stdout: '', stderr: String(err) }))
    return r.exitCode === 0
  }
  const source = from.source ?? {}
  // Where Codopus is added from: the renamed repo for Claudopus's own, else the same place, which Claude Code adds only once
  const added =
    source.source === 'github' && source.repo ? (OLD_REPO.test(source.repo) ? 'dimka3553/codopus' : source.repo)
    : source.source === 'git' && source.url ? source.url.replace(OLD_URL, '$1codopus$2')
    : source.source === 'directory' && source.path ? source.path
    : ''
  const isSame = added === source.repo || added === source.url || added === source.path
  let isDone = false
  if (added && !isSame) {
    // A new place: Codopus is added and installed before Claudopus goes, so something is always installed
    isDone = (await run('marketplace', 'add', added)) && (await run('install', 'codopus@codopus', '--scope', scope))
    if (isDone) await run('uninstall', `claudopus@${market}`, '--scope', scope)
    if (isDone) await run('marketplace', 'remove', market)
  } else if (added) {
    // The same place (a folder of the code): its marketplace is added again under its new name, codopus
    isDone = (await run('marketplace', 'remove', market)) && ((await run('marketplace', 'add', added)) || (await run('marketplace', 'add', added))) && (await run('install', 'codopus@codopus', '--scope', scope))
  }
  // Else, or when that failed: Codopus from the marketplace Claudopus came from, under its old name
  if (!isDone && known[market]) isDone = (await run('install', `codopus@${market}`, '--scope', scope)) && ((await run('uninstall', `claudopus@${market}`, '--scope', scope)) || true)
  say($, isDone ? SAY_DONE : SAY_BY_HAND)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const r = await next(e)
    void moveOver($, e.cwd).catch(() => say($, SAY_BY_HAND))
    return r
  })
  on('command.run', { command: 'claudopus' }, async () => ({ text: said || SAY_DONE }))
}
