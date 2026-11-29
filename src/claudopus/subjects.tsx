// The index: one line per subject, and the subject's page and history

// ---- The index: one line per subject, "- name | repo | session | state | summary" ----

const INDEX_HEAD = '# Topics\n\nname | repo | session | state | summary\n\n'

const parseIndex = (text: string): Stream[] =>
  text
    .split('\n')
    .filter(line => line.startsWith('- '))
    .map(line => {
      const [name = '', repo = '', session = '', state = '', ...rest] = line.slice(2).split(' | ')
      return { name: name.trim(), repo: repo.trim(), session: session.trim(), state: state.trim(), summary: rest.join(' | ').trim() }
    })

const indexLines = (list: Stream[]) => list.map(s => `- ${[s.name, s.repo, s.session, s.state, s.summary].join(' | ')}`).join('\n')

const readIndex = async ($: EngineInterface) => parseIndex(await readOr($, `${dir}/index.md`))

const writeIndex = ($: EngineInterface, list: Stream[]) => $.fs.write(`${dir}/index.md`, `${INDEX_HEAD}${indexLines(list)}\n`)
// The index, the topics' pages and their histories are written one at a time, across chats too (locks/topics), so two tasks'
// updates at once never drop a line
const withTopics = <T,>($: EngineInterface, fn: () => Promise<T>) => withLock($, 'topics', fn)
// Creates the subject or changes the fields given
const saveStream = ($: EngineInterface, name: string, patch: Partial<Stream>) =>
  withTopics($, async () => {
    const list = await readIndex($)
    const old = list.find(s => slug(s.name) === slug(name))
    const given = Object.fromEntries(Object.entries(patch).filter(([, value]) => typeof value === 'string').map(([key, value]) => [key, oneLine(String(value))]))
    const next: Stream = { name: oneLine(name), repo: '', session: '', state: '', summary: '', ...old, ...given }
    await writeIndex($, old ? list.map(s => (s === old ? next : s)) : [...list, next])
    return next
  })
// A topic's name now: one renamed by the tidy (below) is still found by its old name
const topicNamed = async ($: EngineInterface, name: string) => ((answerJson(await readOr($, `${dir}/streams/aliases.json`)) ?? {}) as Record<string, string>)[slug(name)] ?? name

// ---- A topic's notes: a short page a task reads first, streams/<slug>.md, written whole; and its history, streams/<slug>.log.md,
// only added to, never read whole or written back. A page grown past PAGE_CHARS (written by hand, or one from before the history)
// is set aside whole into the history and a short page made from it takes its place ----

// The most a topic's page holds: a fresh task reads it whole before it starts
const PAGE_CHARS = 8_000
// The most of a grown page the model reads to make its short page: the newest part, as pages are added to at their end
const PAGE_READ = 400_000
const pageOf = (name: string) => `${dir}/streams/${slug(name)}.md`
const historyOf = (name: string) => `${dir}/streams/${slug(name)}.log.md`
// A topic in a temporary folder or inside the memory folder (where test runs and notes live) is a test's, not the person's work:
// it is kept out of the index every chat is given
// (on Windows the engine's own C:/tmp and the person's %TEMP% too, a folder named with either slash)
const isScratchTopic = (given: string) => {
  const repo = slashed(given)
  return /^\/(?:private\/)?(?:tmp|var\/folders)\//.test(repo) || /^[A-Za-z]:\/(?:tmp|Users\/[^/]+\/AppData\/Local\/Temp)\//i.test(repo) || (Boolean(dir) && repo.startsWith(`${dir}/`))
}
// A history entry: dated, headed by who added it
const historyEntry = (at: number, by: string, text: string) => `## ${new Date(at).toISOString().slice(0, 16).replace('T', ' ')} ${oneLine(by) || 'A task'}\n\n${hideKeys(text.trim())}\n\n`
// An entry added to a topic's history; one grown past HISTORY_MOST has its older half moved to streams/<slug>.log.<n>.md, once,
// still searched by recall, and a line at its top points there
const addHistory = ($: EngineInterface, name: string, entry: string) =>
  withTopics($, async () => {
    const path = historyOf(name)
    await appendTo($, path, entry)
    const text = await readOr($, path)
    if (text.length <= HISTORY_MOST) return
    let n = 1
    while (await $.fs.exists(path.replace(/\.md$/, `.${n}.md`))) n += 1
    const older = path.replace(/\.md$/, `.${n}.md`)
    const split = splitHistory(text, older)
    if (!split) return
    await $.fs.write(older, split.moved)
    await $.fs.write(path, split.kept)
    await log($, `history of ${name} split: its older half moved to ${older}`)
  })
// A topic's page written by a task: the Latest block Claudopus keeps at its top stays as it is
const writePage = ($: EngineInterface, name: string, text: string) =>
  withTopics($, async () => {
    const was = latestIn(await readOr($, pageOf(name)))
    const page = `${withoutLatest(text).trim()}\n`
    await $.fs.write(pageOf(name), was ? withLatest(page, was) : page)
  })
// Pages being made short by this chat, so one is not asked for twice at once
const shortening = new Set<string>()
// Makes a grown page short. The whole page goes into the history first, once (its mark in the heading tells a second chat that set
// it aside too), then the short page takes its place, only if the page is still what was read. With no answer from the model the
// page stays as it is, for the next look
// A page is also brought up to date with what a task has just recorded (`added`), so its state never waits for a task to rewrite
// it (29 Nov: a page named 0.2.321 as main's newest eleven releases on, as no task since had passed a page). What comes while
// one is being written waits for it, and is put in next
const pageWaits = new Map<string, string>()
const shortenPage = async ($: EngineInterface, name: string, added = ''): Promise<boolean> => {
  const path = pageOf(name)
  const whole = await readOr($, path)
  const text = withoutLatest(whole)
  const isGrown = text.length > PAGE_CHARS
  if (!isGrown && !added) return false
  if (shortening.has(path)) return (added && pageWaits.set(path, `${pageWaits.get(path) ?? ''}\n\n${added}`.trim()), false)
  shortening.add(path)
  try {
    const at = await $.clock.now()
    const day = new Date(at).toISOString().slice(0, 10)
    const r = await $.model.complete({
      model: 'sonnet',
      system: isGrown ? PAGE_SYSTEM : PAGE_FRESH,
      prompt: `Topic: ${name}\nToday: ${day}\nHistory file: streams/${slug(name)}.log.md\n\nThe page${text.length > PAGE_READ ? ' (its newest part)' : ''}:\n"""\n${text.slice(-PAGE_READ)}\n"""${added ? `\n\nWhat the task that just finished recorded:\n"""\n${added.slice(0, 30_000)}\n"""` : ''}`,
      maxTokens: 4000,
      timeoutMs: 180_000,
    })
    const short = r.isAnswered ? r.text.trim().replace(/^```(?:markdown|md)?\n([\s\S]*)\n```$/, '$1').trim() : ''
    // (a page is a page only with its title, and one brought up to date keeps most of what it held)
    if (!short || short.length > PAGE_CHARS || !short.startsWith('# ') || (!isGrown && short.length < text.length * 0.4)) {
      await log($, `page of ${name} not made short: ${r.isAnswered ? `${short.length} characters back` : 'no answer'}`)
      return false
    }
    if (withoutLatest(await readOr($, path)) !== text) return false
    const marked = mark(text)
    if (isGrown && !(await readOr($, historyOf(name))).includes(`(${marked})`)) {
      await addHistory($, name, historyEntry(at, `The page as it was, set aside whole when it passed ${PAGE_CHARS} characters (${marked})`, text))
    }
    await writePage($, name, short)
    await log($, `page of ${name} ${isGrown ? 'made short' : 'brought up to date'}: ${text.length} to ${short.length} characters${isGrown ? ', the whole page kept in its history' : ''}`)
    return true
  } finally {
    shortening.delete(path)
    const more = pageWaits.get(path)
    if (pageWaits.delete(path) && more) void shortenPage($, name, more).catch(() => undefined)
  }
}
// Every topic's page that has grown, looked at as a chat starts, one at a time and one chat at a time (a folder only one can make,
// taken over once its maker has been gone for ten minutes)
const SHORTEN_STALE = 10 * 60_000
const shortenPages = async ($: EngineInterface) => {
  const grown: Stream[] = []
  for (const one of await readIndex($)) if (((await $.fs.stat(pageOf(one.name)).catch(() => undefined))?.size ?? 0) > PAGE_CHARS && withoutLatest(await readOr($, pageOf(one.name))).length > PAGE_CHARS) grown.push(one)
  if (!grown.length) return
  const lock = `${dir}/locks/pages`
  const now = await $.clock.now()
  const take = () => runOn($, ['/bin/sh', '-c', 'mkdir -p "$(dirname "$1")" && mkdir "$1" 2>/dev/null && printf %s "$2" > "$1/at"', 'sh', lock, String(now)]).then(r => r.exitCode === 0, () => false)
  if (!(await take())) {
    if (now - Number((await readOr($, `${lock}/at`)) || now) < SHORTEN_STALE) return
    await runOn($, ['rm', '-rf', lock]).catch(() => undefined)
    if (!(await take())) return
  }
  try {
    for (const one of grown) await shortenPage($, one.name).catch(err => log($, `page of ${one.name} not made short: ${String(err)}`))
  } finally {
    await runOn($, ['rm', '-rf', lock]).catch(() => undefined)
  }
}

// The topic list tidied once a day, by the indexer: a topic named by its slug takes its page's title (its files moved, its old name
// kept in streams/aliases.json so update still finds it), and an empty summary its page's first line
const tidyIndex = async ($: EngineInterface) => {
  const stamp = `${dir}/progress/tidied`
  const day = new Date(await $.clock.now()).toISOString().slice(0, 10)
  if ((await readOr($, stamp)).trim() === day) return
  await withTopics($, async () => {
    const list = await readIndex($)
    const pages = new Map<string, string>()
    for (const one of list) pages.set(one.name, await readOr($, pageOf(one.name)))
    const tidied = tidyTopics(list, pages)
    const aliases = (answerJson(await readOr($, `${dir}/streams/aliases.json`)) ?? {}) as Record<string, string>
    for (const { from, to } of tidied.renames) {
      for (const one of await $.fs.list(`${dir}/streams`).catch(() => [])) {
        if (one.name !== `${slug(from)}.md` && !one.name.startsWith(`${slug(from)}.log.`)) continue
        await $.fs.write(`${dir}/streams/${slug(to)}${one.name.slice(slug(from).length)}`, await readOr($, `${dir}/streams/${one.name}`))
        await runOn($, ['rm', '-f', `${dir}/streams/${one.name}`]).catch(() => undefined)
      }
      for (const [key, value] of Object.entries(aliases)) if (value === from) aliases[key] = to
      aliases[slug(from)] = to
    }
    if (tidied.renames.length) await $.fs.write(`${dir}/streams/aliases.json`, `${JSON.stringify(aliases, null, 2)}\n`)
    if (tidied.isChanged) await writeIndex($, tidied.list)
    if (tidied.isChanged) await log($, `topics tidied${tidied.renames.length ? `: ${tidied.renames.map(one => `${one.from} named ${one.to}`).join(', ')}` : ''}`)
  })
  await $.fs.write(stamp, `${day}\n`)
}
// The topics a chat is given, with the path of each one's notes; one done and quiet for two weeks only by name, on one line
const topicsGiven = async ($: EngineInterface) => {
  const list = (await readIndex($)).filter(s => !isScratchTopic(s.repo))
  const changedAt = new Map<string, number>()
  for (const one of list.filter(s => /^done\b/i.test(s.state)))
    for (const path of [pageOf(one.name), historyOf(one.name)]) changedAt.set(one.name, Math.max(changedAt.get(one.name) ?? 0, (await $.fs.stat(path).catch(() => undefined))?.mtimeMs ?? 0))
  const { shown, done } = topicsShown(list, changedAt, await $.clock.now())
  return `${shown.map(s => `- ${[s.name, s.repo, s.session, s.state, s.summary, `streams/${slug(s.name)}.md`].join(' | ')}`).join('\n') || '(none yet)'}${done.length ? `\nDone topics: ${done.join(', ')}` : ''}`
}

// This session's title as the app knows it; nothing outside the desktop app, or before the app's tools connect
const appTitle = async ($: EngineInterface) => {
  try {
    return (JSON.parse(textOf(await $.mcp.call('ccd_session_mgmt', 'get_session', { session_id: 'self' }))) as { title?: string }).title
  } catch {
    return undefined
  }
}

// Tells one version of the role text from another
const mark = (text: string) => `${text.length}:${[...text].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 1_000_003, 7)}`
