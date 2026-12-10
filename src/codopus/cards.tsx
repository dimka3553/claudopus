// The cards: one per piece of background work, its states from start to finish, the panel's open or closed choice, and
// finished work kept and recovered

// ---- The to-dos: one per piece of background work, as the panel lists them ----

const started = (id: string, parentId: string, title: string, words: string, at: number, isFork = false): Todo => ({
  id,
  parentId,
  isFork,
  tokens: 0,
  title: oneLine(title),
  words: words.trim(),
  items: [],
  entries: [],
  answer: '',
  startedAt: at,
  endedAt: 0,
  status: 'working',
})
// Work that ends keeps its ask: what it needs of the person's hands outlives it, and goes only on their answer
// What it kept of its own background work goes with it, but a server a finished task left for the person: its row stays under the
// green card, with its Stop, until it is stopped
// A reply its ask was held with has been acted on once the run it started ends: the ask waits on the person again, every answer back
const ended = (one: Todo, status: Todo['status'], at: number): Todo => {
  const servers = status === 'done' ? (one.bg ?? []).filter(b => isServerRun(b.cmd, b.what)) : []
  return resultAsk({ ...mapAsks(one, ask => (ask.replied?.isWaking ? { ...ask, replied: { text: ask.replied.text, at: ask.replied.at } } : ask)), status, endedAt: at, up: true, why: undefined, stoppedUnasked: undefined, bg: servers.length ? servers : undefined }, at)
}
// What a result still asks of the person is their question on its card, the same as any: amber at the top with what waits, its
// buttons and Answer in words, and Delivered only once nothing is left to answer (20 Nov, the person: "'Delivered' should only mean
// after it's already been deployed or the task has actually completed"; "The answer is 'yes, release,' 'no, don't release,' or
// answer in my own words. Just like all the other release cards"). An answer starts the task again with it, as on any ended card.
// Its buttons are the ones the task gave; a single question that reads as yes or no has Yes and No; else only Answer in words.
// A card that still has a question of its own keeps its result's lines as they were
// A result's question on a card at work again: answered by the message that started it (a card resumed by 0.2.243 kept it, yellow)
const isStaleResultAsk = (one: Todo) => one.status === 'working' && Boolean(one.ask?.isResult) && !one.ask?.replied
const resultAsk = (one: Todo, at: number): Todo => {
  const asked = one.questions ?? []
  if (one.parentId || one.chat || one.status !== 'done' || !one.up || one.closedAt || !asked.length || one.ask) return one
  const [first = ''] = asked
  const choices = resultChoices(asked, one.questionChoices ?? [])
  const text = asked.length === 1 ? cut(first, ASK_TEXT) : `It asks ${asked.length} things`
  // (what they are about, as the task gave it with them, under the question)
  const details = [asked.length === 1 ? (text === first ? '' : first) : asked.map((line, n) => `${n + 1}. ${line}`).join('\n'), one.questionDetails ?? ''].filter(Boolean).join('\n\n')
  const from = saidLast(one.id)
  return { ...one, questions: undefined, questionChoices: undefined, questionDetails: undefined, ask: { text, ...(details ? { details } : {}), ...(from ? { asked: from } : {}), ...(choices.length ? { choices } : {}), from: one.id, at, isResult: true } }
}
// Work that is sent a message goes on under its id: its card is back as it was, and the time it lay ended is not counted as work.
// What its result still asked goes: the message is the person's answer to it, and the card works, never yellow (isStaleResultAsk)
const resumed = (one: Todo, at: number): Todo => ({ ...withAsks(one, asksOf(one).filter(ask => ask.replied?.isWaking || !ask.isResult).map(ask => (ask.replied?.isWaking ? { ...ask, replied: { text: ask.replied.text, at: ask.replied.at } } : ask))), byYou: undefined, stoppedUnasked: undefined, begunAt: one.begunAt ?? one.startedAt, status: 'working', startedAt: one.endedAt ? at - (one.endedAt - one.startedAt) : one.startedAt || at, endedAt: 0, why: undefined, reportAt: undefined, stuckAt: undefined, stuckTold: undefined, closedAt: undefined, place: undefined, questions: undefined, questionDetails: undefined, newAt: at })
// How work that is stopped ends: done when its result was already received, stopped otherwise
const stoppedAs = (one: Todo): Todo['status'] => (hasReport(one) ? 'done' : 'stopped')
// Work that called SubagentHandback in the turn now ending: what it ends that turn with is its report
const handedBack = new Map<string, string>()
// The tasks whose long report, or long part (`<id>:part`), was asked for again with its short result first: once each (rules.tsx, shortOf)
const longAsked = new Set<string>()
// and those asked once for the parts of a result that changed code
const partsAsked = new Set<string>()
// A hand-back whose sites were checked (siteWrong), once a result
const siteChecked = new Set<string>()
const repeatAsked = new Set<string>()
// The sites a short result names that its project knows by another domain of the same name (7 Dec: clipify.so for clipify.app),
// from the project's files in its task's worktree, else its topic's folder, and its topic's page
const siteWrong = async ($: EngineInterface, one: Todo, head: string) => {
  const named = sitesIn(head)
  if (!named.length) return []
  const topic = (await readIndex($)).find(s => one.subject && slug(s.name) === slug(one.subject))
  const folder = [one.worktree, topic?.repo, cwd].find(repo => repo && isAbsPath(repo)) ?? ''
  const page = topic ? await readOr($, `${dir}/streams/${slug(topic.name)}.md`) : ''
  const names = [...new Set(named.map(site => site.name))]
  const found = folder ? await runOn($, ['git', '-C', folder, 'grep', '-h', '-o', '-I', '-i', '-E', `([a-z0-9-]+\\.)*(${names.join('|')})\\.[a-z]{2,}`]).then(r => r.stdout ?? '').catch(() => '') : ''
  return siteUnknown(named, `${page}\n${found}`)
}
// and those told once to do a website's steps on a screen of their own, not send the person there (tools.tsx, sendsToSite)
const siteAsked = new Set<string>()
// Work stopped by the chat or the panel
const stoppedHere = new Set<string>()
// When each task was last asked to say on its card what it does now (NOTE_STALE), for this load
const noteAsked = new Map<string, number>()
// Held stopped by the person: stopped with their own press, and no message of theirs has come since
const isHeld = (one: Todo | undefined) => Boolean(one?.byYou && !one.byYou.isLifted)
// The words a task is named by, to know the same work started afresh under another title
const taskWords = (text: string) => new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(word => word.length > 2 && !['the', 'and', 'for', 'with', 'from', 'that', 'this'].includes(word)))
const isSameTask = (held: Todo, title: string, prompt: string) => {
  const a = taskWords(held.title)
  const b = taskWords(title)
  const shared = [...a].filter(word => b.has(word)).length
  // Only the same few words count: titles that share most words can still be other work
  const isNamed = a.size > 0 && shared === a.size && shared === b.size
  // A brief that carries the message the stopped work was started for is that work again
  const words = held.words.trim()
  const isQuoted = words.length >= 12 && prompt.replace(/\s+/g, ' ').includes(words.replace(/\s+/g, ' ').slice(0, 200))
  return isNamed || isQuoted || prompt.includes(held.id)
}
// A start or a message that would set work the person stopped going again: the stopped work it would wake, or undefined
// `resume` is the agent it resumes or messages; `parent` the work that starts it, '' for the chat
const heldFor = (list: Todo[], parent: string, resume: string, title: string, prompt: string) =>
  resume
    ? // By its id, the start of its id, or its title, as SendMessage takes any of them
      list.find(one => isHeld(one) && (one.id === resume || (resume.length >= 6 && one.id.startsWith(resume)) || oneLine(one.title).toLowerCase() === oneLine(resume).toLowerCase()))
    : list.find(one => isHeld(one) && (one.parentId || '') === parent && isSameTask(one, title, prompt))
// What a task still has to do: its to-dos neither done nor dropped
const openItems = (one: Todo | undefined) => (one?.items ?? []).filter(item => item.state === 'open' || item.state === 'doing')

// Work that has ended, the oldest first, then work under way: what `capped` forgets first comes first
const byEnd = (list: Todo[]) => [...list].sort((a, b) => (a.status === 'working' ? Infinity : a.endedAt) - (b.status === 'working' ? Infinity : b.endedAt) || 0)
// The list is kept short, at KEPT tasks, by forgetting work that has ended, the oldest first; work under way, and work still
// asking, is never forgotten, and an ended card still up, which the person never dismissed, is forgotten only after every other
// Helpers are not counted: each is kept as long as the work it runs under, and goes with it
const staysUp = (one: Todo) => Boolean(one.up) && !one.parentId && !one.chat && one.status !== 'working' && !one.closedAt
const capped = (list: Todo[]) => {
  const over = list.filter(one => !one.parentId).length - KEPT
  const spare = over > 0 ? list.filter(one => !one.parentId && one.status !== 'working' && !one.ask) : []
  const gone = new Set([...spare.filter(one => !staysUp(one)), ...spare.filter(staysUp)].slice(0, Math.max(0, over)))
  const kept = gone.size ? list.filter(one => !gone.has(one)) : list
  const tops = new Set(kept.filter(one => !one.parentId).map(one => one.id))
  const held = kept.some(one => one.parentId && one.status !== 'working' && !tops.has(topOf(kept, one.id))) ? kept.filter(one => !one.parentId || one.status === 'working' || tops.has(topOf(kept, one.id))) : kept
  // Long work that keeps starting helpers keeps only its newest ended ones; one that still has a helper at work under it stays
  const spent = held.filter(one => one.parentId && one.status !== 'working' && !held.some(kid => kid.parentId === one.id && kid.status === 'working')).sort((a, b) => b.endedAt - a.endedAt).slice(HELPERS_KEPT)
  return spent.length ? held.filter(one => !spent.includes(one)) : held
}
const HELPERS_KEPT = 100

// Stands for the work that started a helper when the engine does not say which it was
const HELPER = 'helper'

// The to-do a piece of work belongs to: its own, or the one of the work that started it
const topOf = (list: Todo[], id: string) => {
  let at = id
  for (let hops = 0; hops < 10; hops += 1) {
    const one = list.find(todo => todo.id === at)
    if (!one?.parentId) return at
    at = one.parentId
  }
  return at
}

// ---- The helpers a piece of work started, and theirs, as a tree under it ----

// What one piece of work started itself, the oldest first
const kidsOf = (list: Todo[], id: string) => list.filter(one => one.parentId === id).sort((a, b) => a.startedAt - b.startedAt)
// Every helper under a piece of work, however deep
const underOf = (list: Todo[], id: string, depth = 1): Todo[] => (depth > TREE_DEEP ? [] : kidsOf(list, id).flatMap(one => [one, ...underOf(list, one.id, depth + 1)]))
const TREE_DEEP = 8
// A branch that is a job its helper (`one`) has running carries the job
// (or a command of its that has ended, in Details)
// (`ended`: the row that heads those, saying how many ended and how)
type Branch = { one: Todo; kids: Branch[]; job?: Job; run?: NonNullable<Todo['endedRuns']>[number]; ended?: NonNullable<Todo['endedRuns']> }
// The helpers under a piece of work that `keep` picks, each with its own; one that is not picked stays while one under it is
const branchesOf = (list: Todo[], id: string, keep: (one: Todo) => boolean, depth = 1): Branch[] =>
  depth > TREE_DEEP ? [] : kidsOf(list, id).map(one => ({ one, kids: branchesOf(list, one.id, keep, depth + 1) })).filter(b => keep(b.one) || b.kids.length > 0)
// One row of the tree: how deep it is, which of the levels above it still have a row to come (their line runs on past it),
// whether it is the last under its parent, and whether rows of its own follow
type Twig = { one?: Todo; job?: Job; run?: NonNullable<Todo['endedRuns']>[number]; ended?: NonNullable<Todo['endedRuns']>; depth: number; rails: boolean[]; isLast: boolean; hasKids: boolean }
// The rows in the order they are drawn; `isMore` says a closing row follows the top level's last
const twigsOf = (branches: Branch[], isMore = false, depth = 1, rails: boolean[] = []): Twig[] =>
  branches.flatMap((b, i) => {
    const isLast = i === branches.length - 1 && !isMore
    return [{ one: b.one, ...(b.job ? { job: b.job } : {}), ...(b.run ? { run: b.run } : {}), ...(b.ended ? { ended: b.ended } : {}), depth, rails, isLast, hasKids: b.kids.length > 0 }, ...twigsOf(b.kids, false, depth + 1, [...rails, !isLast])]
  })
// The lines that join a row to the tree, as text. Each level is two letters wide; a row's own helpers hang from the second
// and as text carried down past a row, as wide as its lines and mark, for each line of its own under it
const railText = (t: Twig) => `${t.rails.map(isOn => (isOn ? '│ ' : '  ')).join('')}${t.isLast ? '  ' : '│ '}${t.hasKids ? '│ ' : '  '} `
const twigText = (t: Twig) => `${t.rails.map(isOn => (isOn ? '│ ' : '  ')).join('')}${t.isLast ? '└─' : '├─'}${t.hasKids ? '┬─' : '──'}`
// The same lines drawn thin, for a surface that draws, as tall as one line of text: the last row under a parent turns to it in a
// curve, the line ends in a dot in the colour of how the row stands (a ring for the row of those that ended), and a row's own
// helpers hang from that dot. A row at work has a soft ring that grows out of its dot and fades, slowly, again and again.
// `part`: the whole picture; its lines alone, with its mark only where the mark does not move; or the moving mark alone, in the
// same box, which then depends on nothing but how deep the row is, its colour and its shape, so it is drawn the same as rows come
// and go around it
const TWIG_STEP = 18
const TWIG_ENDED = '#4EBA65'
const TWIG_FAILED = '#E5484D'
const twigWidth = (t: Twig) => t.rails.length * TWIG_STEP + 36
// The small pictures a row's mark is drawn as, about nine pixels across, centred on its place on the line
type TwigShape = 'agent' | 'server' | 'down' | 'up' | 'terminal' | 'cloud' | 'eye' | 'screen'
const twigIcon = (shape: TwigShape, at: number, mid: number, dot: string) => {
  const line = `fill="none" stroke="${dot}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`
  return {
    // a robot's head, with its antenna and two eyes
    agent: `<rect x="${at - 4.25}" y="${mid - 2.25}" width="8.5" height="6.5" rx="1.5" ${line}/><path d="M${at} ${mid - 2.25}V${mid - 4.5}" ${line}/><circle cx="${at - 1.75}" cy="${mid + 1}" r="1" fill="${dot}"/><circle cx="${at + 1.75}" cy="${mid + 1}" r="1" fill="${dot}"/>`,
    // two stacked boxes of a rack, each with its light
    server: `<rect x="${at - 4.5}" y="${mid - 4.5}" width="9" height="4" rx="1" ${line}/><rect x="${at - 4.5}" y="${mid + 0.5}" width="9" height="4" rx="1" ${line}/><circle cx="${at - 2}" cy="${mid - 2.5}" r="0.75" fill="${dot}"/><circle cx="${at - 2}" cy="${mid + 2.5}" r="0.75" fill="${dot}"/>`,
    // an arrow onto a line, and off it
    down: `<path d="M${at} ${mid - 4.5}V${mid + 1.5}M${at - 3} ${mid - 1.25}L${at} ${mid + 1.75}L${at + 3} ${mid - 1.25}M${at - 4.5} ${mid + 4.5}H${at + 4.5}" ${line}/>`,
    up: `<path d="M${at} ${mid + 2}V${mid - 4}M${at - 3} ${mid - 1}L${at} ${mid - 4}L${at + 3} ${mid - 1}M${at - 4.5} ${mid + 4.5}H${at + 4.5}" ${line}/>`,
    // a terminal's window with its prompt
    terminal: `<rect x="${at - 4.75}" y="${mid - 4}" width="9.5" height="8" rx="1.5" ${line}/><path d="M${at - 2.5} ${mid - 1.5}L${at - 0.5} ${mid}L${at - 2.5} ${mid + 1.5}M${at + 0.5} ${mid + 1.75}H${at + 2.5}" ${line}/>`,
    // a cloud: the work runs on another computer
    cloud: `<path d="M${at - 3.5} ${mid + 3}H${at + 3.25}A2.5 2.5 0 0 0 ${at + 3.25} ${mid - 2}A3.25 3.25 0 0 0 ${at - 2.5} ${mid - 1.5}A2.25 2.25 0 0 0 ${at - 3.5} ${mid + 3}Z" ${line}/>`,
    // an eye: it watches for something
    eye: `<path d="M${at - 4.75} ${mid}Q${at} ${mid - 5.5} ${at + 4.75} ${mid}Q${at} ${mid + 5.5} ${at - 4.75} ${mid}Z" ${line}/><circle cx="${at}" cy="${mid}" r="1.5" fill="${dot}"/>`,
    // a screen on its stand: a task's own screen
    screen: `<rect x="${at - 4.75}" y="${mid - 4.25}" width="9.5" height="6.5" rx="1" ${line}/><path d="M${at - 2.5} ${mid + 4.25}H${at + 2.5}" ${line}/>`,
  }[shape]
}
const twigSvg = (t: Twig, line: number, dot: string, isMoving = false, shape: TwigShape = 'agent', part: 'whole' | 'lines' | 'mark' = 'whole') => {
  const mid = line / 2
  const x = (level: number) => level * TWIG_STEP + 9
  const own = x(t.rails.length)
  const at = own + TWIG_STEP
  const paths = [
    ...t.rails.flatMap((isOn, level) => (isOn ? [`M${x(level)} 0V${line}`] : [])),
    t.isLast ? `M${own} 0V${mid - 5}Q${own} ${mid} ${own + 5} ${mid}H${at - 5}` : `M${own} 0V${line}M${own} ${mid}H${at - 5}`,
    ...(t.hasKids ? [`M${at} ${mid + 5}V${line}`] : []),
  ]
  const ring = `<circle cx="${at}" cy="${mid}" r="3.5" fill="${dot}" opacity="0"><animate attributeName="r" values="3.5;8" dur="2.4s" repeatCount="3"/><animate attributeName="opacity" values="0.7;0" dur="2.4s" repeatCount="3"/></circle>`
  // Each row's mark is a small picture of what it is, in the colour of how it stands: a helper a little robot, a command a terminal
  // (10 Dec, the person: "the same way we have for computer usage, an icon in the tree ... A server should be something, other
  // things should be something, and agents should be something")
  const shaped = `<g transform="translate(${at} ${mid}) scale(1.2) translate(${-at} ${-mid})">${twigIcon(shape, at, mid, dot)}</g>`
  const mark = dot
    ? `${isMoving ? ring : ''}${shaped}`
    : `<circle cx="${at}" cy="${mid}" r="3" fill="none" stroke="#808080" stroke-width="1.5"/>`
  const lines = part === 'mark' ? '' : `<path d="${paths.join('')}" fill="none" stroke="#808080" stroke-opacity="0.7" stroke-width="1.5"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${twigWidth(t)}" height="${line}" viewBox="0 0 ${twigWidth(t)} ${line}">${lines}${part === 'lines' && isMoving ? '' : mark}</svg>`
}

// The same tree's lines carried down past a row, for each line of its own under it: the levels above that go on, its own line when
// rows under the same parent follow, and the line from its dot down to its own rows when it has them (17 Nov that one stopped at
// a helper's second line, so its commands hung from nothing)
const railSvg = (t: Twig, line: number) => {
  const x = (level: number) => level * TWIG_STEP + 9
  const paths = [
    ...t.rails.flatMap((isOn, level) => (isOn ? [`M${x(level)} 0V${line}`] : [])),
    ...(t.isLast ? [] : [`M${x(t.rails.length)} 0V${line}`]),
    ...(t.hasKids ? [`M${x(t.rails.length + 1)} 0V${line}`] : []),
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${twigWidth(t)}" height="${line}" viewBox="0 0 ${twigWidth(t)} ${line}"><path d="${paths.join('') || 'M0 0'}" fill="none" stroke="#808080" stroke-opacity="0.7" stroke-width="1.5"/></svg>`
}

// Work the chat's own record was already looked through for
const helpersChecked = new Set<string>()
// The engine's own list is the truth: work it runs is listed, and work that failed or was stopped ends no turn
const sync = async ($: EngineInterface) => {
  const listed = await $.agent.list().catch(() => undefined)
  const live = listed ?? []
  const now = await nowOf($)
  // Work the mod never saw start (it was running when the mod was installed or renamed) that no loop is said to have started:
  // the chat's own Agent calls tell a piece of work from a helper whose start the engine did not record
  // A card taken for a helper that way is looked at again
  const known = new Map((await read($, todos)).map(one => [one.id, one.parentId] as const))
  const isUnseen = live.some(
    one => (!known.has(one.id) || known.get(one.id) === HELPER) && !helpersChecked.has(one.id) && (one.status === 'running' || one.status === 'pending') && !one.parentId && one.type !== 'fork',
  )
  if (isUnseen) during('read the chat for its tasks')
  const rows = isUnseen ? await $.session.messages().catch(() => []) : []
  const ownCalls = new Set(
    (Array.isArray(rows) ? rows : []).flatMap(row => (row.toolUses ?? []).filter(use => use.tool === 'Agent').map(use => String(use.input?.description ?? ''))).filter(Boolean),
  )
  // The chat is read once for each such work, not at every look
  if (isUnseen) for (const one of live) if (!one.parentId) helpersChecked.add(one.id)
  await changeTodos($, list => {
    const cards = new Map(list.map(one => [one.id, one] as const))
    let isChanged = false
    for (const one of live) {
      const card = cards.get(one.id)
      const next: Todo | undefined = !card
        ? one.status === 'running' || one.status === 'pending'
          ? // Work the mod never saw start: a copy of the chat was started for a message of the person's, anything else is some work's helper
            started(one.id, one.parentId ?? (one.type === 'fork' || ownCalls.has(one.description) ? '' : HELPER), one.description, '', now, one.type === 'fork')
          : undefined
        : // Stopped from outside Codopus, as by the app's own stop
          card.status === 'working' && one.status === 'killed'
          ? ended(card, stoppedAs(card), now)
          : card.parentId === HELPER && !one.parentId && ownCalls.has(one.description)
            ? { ...card, parentId: '', title: card.title || oneLine(one.description) }
            : !card.title && one.description
              ? { ...card, title: oneLine(one.description) }
              : undefined
      if (next) cards.set(one.id, next)
      isChanged ||= Boolean(next)
    }
    return isChanged ? capped([...cards.values()]) : list
  })
  // A run Claude Code lists as over, or no longer lists, whose card is still at work
  if (listed) await lookOver($, live, now).catch(err => log($, `runs that are over not looked at: ${String(err)}`))
  // A command run on the person's press that a reload left running is followed again by this load
  await followRuns($).catch(err => log($, `commands run on a press not followed: ${String(err)}`))
  await followRetries($).catch(err => log($, `tries again not followed: ${String(err)}`))
  await lookEnds($)
  await saveKeep($).catch(err => log($, `work at work not kept: ${String(err)}`))
}

// The folder the engine keeps a chat's records in, under its projects folder: named after the chat's folder with every character but
// a letter or a digit as - (C:\Users\sam\repo and C:/Users/sam/repo alike are C--Users-sam-repo), and a name over 200 characters cut
// there with a hash of the engine's own after it, so such a one is found by the chat's records in it
const PROJECT_NAME_MOST = 200
const projectFound = new Map<string, string>()
const projectDirOf = async ($: EngineInterface, folder: string, chat: string) => {
  const root = `${await configDir($)}/projects`
  const name = folder.replace(/[^a-zA-Z0-9]/g, '-')
  if (name.length <= PROJECT_NAME_MOST || !chat) return `${root}/${name}`
  const key = `${root}/${chat}`
  const known = projectFound.get(key)
  if (known) return known
  for (const entry of await $.fs.list(root).catch(() => [])) {
    if (entry.kind !== 'dir' || !entry.name.startsWith(`${name.slice(0, PROJECT_NAME_MOST)}-`)) continue
    const one = `${root}/${entry.name}`
    if ((await $.fs.exists(`${one}/${chat}.jsonl`).catch(() => false)) || (await $.fs.exists(`${one}/${chat}`).catch(() => false))) {
      if (projectFound.size > 50) projectFound.clear()
      projectFound.set(key, one)
      return one
    }
  }
  return `${root}/${name.slice(0, PROJECT_NAME_MOST)}`
}
// The folder the engine keeps this chat's agents' records in
const agentsFolder = async ($: EngineInterface, chat: string) => `${await projectDirOf($, cwd, chat)}/${chat}/subagents`
// An agent's last words from the end of its record: what it handed in, or the text of its last reply, whether Claude Code pressed
// it for a report after them, and when the record was last written
const lastWordsOf = async ($: EngineInterface, folder: string, agent: string, now: number) => {
  const path = `${folder}/agent-${agent}.jsonl`
  const stat = await $.fs.stat(path).catch(() => undefined)
  const at = stat?.mtimeMs || now
  const size = stat?.size ?? 0
  const tail = (size > 0 && size < 2_000_000 ? await readOr($, path) : ((await runOn($, ['tail', '-c', '400000', path]).catch(() => undefined))?.stdout ?? '')).split('\n')
  let answer = ''
  let isHandback = false
  const isPressed = isPressedAtEnd(tail.map(row => parsedOr<unknown>(row, {})))
  for (const row of tail.reverse()) {
    const o = parsedOr<{ type?: string; message?: { content?: unknown } }>(row, {})
    if (o.type !== 'assistant' || !Array.isArray(o.message?.content)) continue
    const blocks = o.message.content as { type?: string; name?: string; text?: string; input?: { message?: unknown } }[]
    isHandback = blocks.some(b => b.type === 'tool_use' && b.name === 'SubagentHandback')
    answer = blocks.map(b => (b.type === 'tool_use' && b.name === 'SubagentHandback' && typeof b.input?.message === 'string' ? b.input.message : b.type === 'text' ? (b.text ?? '') : '')).join('').trim()
    // (the line Claude Code's press was answered with is no words of its own)
    if (answer === PRESS_ANSWER) answer = ''
    if (answer) break
  }
  return { at, answer: answer.slice(0, ANSWER_CHARS), isHandback, isPressed }
}
// ---- A run that is over while its card is still at work ----

// A task pauses by ending its step, and Claude Code starts its next step when a command or a helper of its own ends, or when the
// person's answer or words reach it: its card stays at work meanwhile. A run is over for good only when nothing of its own runs
// and nothing on its card waits for the person, nor a command the person allowed (holdsCard), nor a try again after a passing
// network error (retryLater). Then its card ends: done when its result was received (handed in while Codopus
// was away, or its last words where Claude Code never pressed it for a hand-back, so took them as its result), and failed
// otherwise, saying it ended without its result. A helper's card ends done either way: its words went to its task
// A run only the list shows as over is given OVER_GRACE first, as Claude Code may be about to start its next step (a helper's
// result on its way to it); one not listed at all must have been quiet for UNHEARD_QUIET, its record saying it finished
const OVER_GRACE = 30_000
const UNHEARD_QUIET = 60_000
const overSince = new Map<string, number>()
const lookOver = async ($: EngineInterface, live: { id: string; status: string }[], now: number, heard = '') => {
  const { id: chat } = await read($, me)
  if (!dir || isOff) return
  const list = await read($, todos)
  const statusOf = (one: Todo) => live.find(agent => agent.id === one.id)?.status
  const isOver = (one: Todo) => one.status === 'working' && !one.chat && (one.id === heard || !turnEnding.has(one.id)) && !WORKING.includes(String(statusOf(one))) && statusOf(one) !== 'killed' && !ownsWork(list, one) && !needsPerson(one) && !waiting.some(p => p.agent === one.id) && !holdsCard(one.id) && !one.retry?.at
  // A task no run of this process is behind, that nothing has moved under for STUCK_AFTER, and that can't be reached: its run went
  // with a rewind of the chat, or a message of the person's has waited unread as long. Its card ends so (keep.tsx cutUnreachable)
  const isGone = (one: Todo) =>
    one.status === 'working' && !one.chat && !one.parentId && statusOf(one) === undefined && !runningKids(list, one.id).length && !one.bg?.length && !holdsCard(one.id) && !one.retry?.at && !waiting.some(p => p.agent === one.id) &&
    now - movedAt(list, one) >= STUCK_AFTER && (Boolean(one.chatWas) || one.entries.some(entry => entry.kind === 'steer' && entry.isUnread && now - entry.at >= STUCK_AFTER))
  const gone = new Set(list.filter(isGone).map(one => one.id))
  for (const id of gone) await cutUnreachable($, id)
  for (const id of [...overSince.keys()]) if (!list.some(one => one.id === id && isOver(one))) overSince.delete(id)
  const folder = chat ? await agentsFolder($, chat) : ''
  // The deepest first, so a task whose last helper ends in this look is looked at with it ended
  const depth = (one: Todo) => (one.parentId ? 1 : 0)
  const endedNow: string[] = []
  for (const one of list.filter(one => isOver(one) && !gone.has(one.id)).sort((a, b) => depth(b) - depth(a))) {
    const isListed = statusOf(one) !== undefined
    if (one.id !== heard) {
      const since = overSince.get(one.id) ?? now
      overSince.set(one.id, since)
      if (isListed ? now - since < OVER_GRACE : now - Math.max(one.startedAt, one.newAt ?? 0) < UNHEARD_QUIET) continue
    }
    // One no longer listed is over only when its own record says it finished
    // (one whose turn's end was just heard is over by that)
    const isHeard = one.id === heard
    if (!isListed && !isHeard && parsedOr<{ finished?: boolean }>(folder ? await readOr($, `${folder}/agent-${one.id}.meta.json`) : '', {}).finished !== true) continue
    const words = isListed || isHeard ? { answer: '', isHandback: false, isPressed: !(await isUnpressed($, one.id)), at: now } : await lastWordsOf($, folder, one.id, now)
    const isFailed = statusOf(one) === 'failed'
    const answer = words.answer || one.answer
    // Received: handed in, or its last words where Claude Code pressed for no hand-back
    const isReceived = !isFailed && (words.isHandback || (!words.isPressed && Boolean(answer.trim())))
    await changeTodos($, all =>
      all.map(card => {
        if (card.id !== one.id || card.status !== 'working' || ownsWork(all, card) || needsPerson(card)) return card
        endedNow.push(card.id)
        if (card.parentId) return { ...ended(card, isFailed ? 'failed' : 'done', Math.min(words.at, now)), answer, ...(isFailed ? { why: WHY_ERROR } : {}) }
        return isReceived ? { ...ended(card, 'done', now), answer, reportAt: now } : { ...ended(card, 'failed', now), answer, why: isFailed ? WHY_ERROR : WHY_NO_RESULT }
      }),
    )
    overSince.delete(one.id)
    const card = (await read($, todos)).find(c => c.id === one.id)
    if (card && !card.parentId && card.status === 'done' && card.answer.trim()) $.clock.after(5, () => void saveReport($, card, card.answer).catch(err => log($, `report of ${card.id} not kept: ${String(err)}`)))
  }
  if (!endedNow.length) return
  for (const id of endedNow) if (id !== heard) await replyUnread($, id).catch(err => log($, `reply not passed on: ${String(err)}`))
  await log($, `runs that were over ended on their cards: ${endedNow.join(', ')}`)
  await lookEnds($)
  redraw($)
}

// ---- A step stopped by a passing network error ----

const RETRY_MOST = 3
const RETRY_SPAN = 30 * 60_000
const RETRY_AFTER = [20_000, 60_000, 180_000]
// The error a step stopped on, in a few words, when it is one that passes: from the turn's own last words, else the last line of
// the task's record, where Claude Code writes the error as an answer of its own
const passingError = async ($: EngineInterface, id: string, said: string) => {
  const isPassing = (text: string) => /^API Error\b/.test(text.trim()) && PASSING_ERROR.test(text) && !NOT_PASSING.test(text)
  const short = (text: string) => cut(oneLine(text.trim().replace(/^API Error:?\s*/, '')), 100)
  if (isPassing(said)) return short(said)
  const { id: chat } = await read($, me)
  if (!chat || !dir) return ''
  const rows = (await fileEnd($, `${await agentsFolder($, chat)}/agent-${id}.jsonl`, 64_000).catch(() => '')).trim().split('\n')
  const last = parsedOr<{ type?: string; isApiErrorMessage?: boolean; apiError?: string; message?: { content?: { type?: string; text?: string }[] } }>(rows.at(-1) ?? '', {})
  if (last.type !== 'assistant' || !last.isApiErrorMessage) return ''
  const text = (Array.isArray(last.message?.content) ? last.message.content : []).map(b => (b.type === 'text' ? (b.text ?? '') : '')).join(' ')
  return isPassing(`${text} ${last.apiError ?? ''}`) ? short(text) : ''
}
// Due again: true when a try is set for it, its card kept at work meanwhile
const retryLater = async ($: EngineInterface, id: string, why: string) => {
  const now = await nowOf($)
  let isDue = false
  await changeTodos($, list =>
    ((isDue = false), list).map(one => {
      if (one.id !== id || one.status !== 'working' || isHeld(one)) return one
      const tries = (one.retry?.tries ?? []).filter(at => now - at < RETRY_SPAN)
      if (tries.length >= RETRY_MOST) return one
      isDue = true
      return { ...one, retry: { tries: [...tries, now], at: now + (RETRY_AFTER[tries.length] ?? 180_000), why } }
    }),
  )
  if (!isDue) return false
  await log($, `work ${id} stopped on a passing network error (${why}): tried again by itself`)
  await followRetry($, id)
  return true
}
// Each try due is set once by this load; a reload's load sets those it finds again (followRetries)
const retrySet = new Set<string>()
const followRetry = async ($: EngineInterface, id: string) => {
  const due = (await read($, todos)).find(one => one.id === id)?.retry?.at
  if (due === undefined || retrySet.has(`${id}:${due}`)) return
  retrySet.add(`${id}:${due}`)
  $.clock.after(Math.max(0, due - (await nowOf($))), () => void sendRetry($, id, due).catch(err => log($, `work ${id} not tried again: ${String(err)}`)))
}
const followRetries = async ($: EngineInterface) => {
  for (const one of await read($, todos)) if (one.retry?.at !== undefined && one.status === 'working') await followRetry($, one.id)
}
const sendRetry = async ($: EngineInterface, id: string, due: number) => {
  const isStill = async () => (await read($, todos)).some(one => one.id === id && one.status === 'working' && one.retry?.at === due)
  const why = (await read($, todos)).find(one => one.id === id)?.retry?.why ?? 'a passing error'
  if (!(await isStill())) return
  const r = await sendOwn($, { to: { agentId: id }, text: RETRY_TEXT(why) }, isStill).catch(err => ({ isDelivered: false as const, reason: String(err) }))
  const now = await nowOf($)
  await changeTodos($, list =>
    list.map(one => {
      if (one.id !== id || one.retry?.at !== due) return one
      const kept = { ...one, retry: { tries: one.retry.tries } }
      // (one that could not be started again ends as the error left it)
      return r.isDelivered || one.status !== 'working' ? kept : { ...ended(kept, 'failed', now), why: WHY_ERROR }
    }),
  )
  await log($, r.isDelivered ? `work ${id} started again after a passing network error` : `work ${id} not started again after a passing network error: ${(r as { reason?: string }).reason ?? 'not sent'}`)
  if (!r.isDelivered) await lookEnds($)
  redraw($)
}

// Changes the to-do a piece of work belongs to; work the mod never saw start is looked up first, and a helper of unknown work changes nothing
// (`isOwn`: a helper's own card where it has one, as for its to-dos, which are never the task's above it)
const change = async ($: EngineInterface, agentId: string, fn: (one: Todo, at: number) => Todo, isOwn = false) => {
  const now = await nowOf($)
  if (!(await read($, todos)).some(one => one.id === agentId)) await sync($)
  await changeTodos($, list => {
    const id = isOwn && list.some(one => one.id === agentId) ? agentId : topOf(list, agentId)
    return list.map(one => (one.id === id ? fn(one, now) : one))
  })
  // Work that was running before the panel had ever opened brings it up with its first line
  await openList($)
}

// The person dismisses the card of a task that has ended, whatever it still asks (18 Nov: "Either way, I should have the ability to
// just close it"): it goes under Done and stays there, kept on the card so a reload keeps it too, and comes back up only when
// the task works again (resumed). Its result stays in Results, where its open questions are still answered
const isDismissed = (one: Todo) => one.status !== 'working' && Boolean(one.closedAt)
// The cards pressed Dismiss on whose write has not landed: drawn dismissed from the press itself (asPressed), so a drawing the app
// asks for between the press and the write, which the panel then keeps while the person uses it, never shows it at the top (18 Nov,
// the person: "when I click this, the message should go below the finished")
const dismissedNow = new Map<string, number>()
const dismiss = async ($: EngineInterface, id: string) => {
  // (marked from the press's own time, so the card's green moment is drawn from the press itself, in the place it stood)
  const at = await nowOf($)
  // (a second press on a card already marked, as a double click or a press on a drawing from before, changes nothing)
  // (from the list in memory: the press marks the card before any trip to the engine)
  const card = (cardsKept ?? (await read($, todos))).find(one => one.id === id)
  if (!card || card.status === 'working' || card.closedAt || dismissedNow.has(id)) return
  dismissedNow.set(id, at)
  keepPlace(id, at)
  doneMoments.set(id, { pressedAt: at, shownAt: 0 })
  redraw($)
  // Its moment never drawn, as in a panel closed meanwhile, it is drawn again under Done
  $.clock.after(DONE_UNSEEN + 20, () => void (drawAgain($), update($, tick, n => n + 1)))
  // (dismissed, it is done with: a question of its own on the card goes with it, and it is drawn at once, before it is kept)
  await changeTodos($, list => list.map(one => (one.id === id && one.status !== 'working' && !one.closedAt ? { ...one, closedAt: at, ask: undefined } : one))).finally(() => dismissedNow.delete(id))
  redraw($)
  // What its task built is never lost with it: where its branch is, looked at in the background, pushed when only here (keep.tsx)
  void placeWork($, id).catch(err => log($, `where the work of ${id} is not looked at: ${String(err)}`))
  await saveFinished($).catch(err => log($, `finished work not kept: ${String(err)}`))
}
// The panel's first drawing made that shows a card marked done begins its moment: its two seconds, the happy octopus and the sound
// start together, as the person sees it, and it is drawn again under Done once they are over
const beginDoneMoment = ($: EngineInterface, one: Todo, at: number) => {
  const moment = doneMoments.get(one.id)
  if (!moment || moment.shownAt || !isDoneMoment(one, at)) return
  moment.shownAt = at
  $.clock.after(LINGER + 20, () => void (drawAgain($), update($, tick, n => n + 1)))
  void playDone($)
  // (how long the person waited for it, so a slow panel shows in the log)
  void log($, `marked done: drawn green ${at - moment.pressedAt} ms after the press`)
}
// Writes a line into a piece of work's own chat, which it reads at its next step
const tell = ($: EngineInterface, id: string, text: string) =>
  $.session.append({ message: { type: 'user', content: [{ type: 'text', text }] }, agentId: id }).catch(async err => void (await log($, `work ${id} not told: ${String(err)}`)))

// The cards whose Stop was pressed and whose stop has not landed: their Stop says Stopping from the press itself, in the press's own
// drawing. The stop waited on Claude Code's own stop of the task, its helpers and its commands, one after another, before the
// card moved at all, so a press on Stop showed nothing for seconds under load (6 Dec)
const stoppingCards = new Set<string>()
const stopPressed = ($: EngineInterface, id: string) => {
  if (stoppingCards.has(id)) return
  stoppingCards.add(id)
  presses += 1
  drawAgain($)
  void stop($, id)
    .catch(err => log($, `task ${id} not stopped: ${String(err)}`))
    .finally(() => (stoppingCards.delete(id), drawAgain($)))
}
const stop = async ($: EngineInterface, id: string) => {
  if ((await read($, todos)).some(one => one.id === id && one.status === 'working')) pressed.add(id)
  const r = await $.tool.call({ tool: 'TaskStop', task_id: id }).catch(err => ({ deny: String(err) }))
  if (r.deny) return (pressed.delete(id), log($, `work ${id} not stopped: ${r.deny}`))
  stoppedHere.add(id)
  const before = await read($, todos)
  const card = before.find(one => one.id === id)
  // A press on Stop is the person's own stop, kept on the card so a reload keeps it too: what was already finished stays finished
  const isYours = Boolean(card && card.status === 'working')
  // Its helpers and the commands it, or they, started in the background end with it
  const under = [card, ...underOf(before, id)].filter((one): one is Todo => Boolean(one))
  await stopHelpers($, id)
  if (isYours) for (const b of under.flatMap(one => one.bg ?? [])) await $.tool.call({ tool: 'TaskStop', task_id: b.id }).catch(() => undefined)
  // Answers that were on their way to it before the stop are dropped: none wakes it
  if (isYours) for (let at = wakes.length - 1; at >= 0; at -= 1) if (under.some(one => one.id === wakes[at]?.target)) wakes.splice(at, 1)
  const now = await nowOf($)
  await changeTodos($, list =>
    list.map(one =>
      one.id === id && one.status === 'working'
        ? { ...ended(one, stoppedAs(one), now), ...(isYours ? { byYou: { at: now }, ask: undefined } : {}) }
        : isYours && one.id !== id && under.some(kid => kid.id === one.id) && one.status !== 'done'
          ? // Its helpers, stopped with it, are held with it
            { ...(one.status === 'working' ? ended(one, 'stopped', now) : one), byYou: { at: now } }
          : one,
    ),
  )
  // A helper stopped so: the work above it is told in its own chat; the chat is told as the engine's notice of the stop comes
  if (isYours && card?.parentId && card.parentId !== HELPER) await tell($, card.parentId, named(STOPPED_BY_YOU(titleOf(card), id)))
  await lookEnds($)
  await saveKeep($).catch(err => log($, `work at work not kept: ${String(err)}`))
}

// Start again on a stopped or failed card lifts the hold and messages the task (a helper's: the task above it), nothing in the chat
const startAgain = ($: EngineInterface, id: string) => {
  const run = startAgainNow($, id)
  onWay(run)
  return run
}
const startAgainNow = async ($: EngineInterface, id: string) => {
  const list = cardsKept ?? (await read($, todos))
  const one = list.find(todo => todo.id === id)
  if (!one || !((one.status === 'stopped' && one.byYou) || one.status === 'failed')) return
  pressedLine($, id, 'Start again')
  const above = one.parentId && one.parentId !== HELPER ? list.find(todo => todo.id === one.parentId) : undefined
  const why = againWhy(one.status === 'failed', one.why)
  await changeTodos($, all => all.map(todo => ((todo.id === id || todo.id === above?.id) && todo.byYou ? { ...todo, byYou: { ...todo.byYou, isLifted: true } } : todo)))
  const to = above?.id ?? id
  stoppedHere.delete(to)
  const text = named(START_AGAIN_TOLD(why, above ? { title: titleOf(one), id } : undefined))
  // (to work at work, written in; else sent as an answer is, from the press's own hook: sendWakes)
  if ((await read($, todos)).some(todo => todo.id === to && todo.status === 'working')) return void (await tell($, to, text))
  // (where Claude Code can't start its run again, a fresh task carries it on from what it left, as Carry on does: never the chat)
  wakes.push({ target: to, text, answers: [], orElse: async () => carryFresh($, above ?? one, '', (await read($, me)).id) })
  if (await isInHook($)) await sendWakes($)
}

// Moves running work to another model: its card names it at once, each step it sends from now on goes to it, and the work is
// told in its own chat, where the panel shows the change as a line of its own
const choose = async ($: EngineInterface, id: string, model: string) => {
  await update($, view, v => ({ ...v, picking: '' }))
  const one = (await read($, todos)).find(todo => todo.id === id)
  if (!one || one.status !== 'working' || modelName(one.chosen ?? one.model ?? '') === modelName(model)) return
  await changeTodos($, list => list.map(todo => (todo.id === id ? { ...todo, model, chosen: model } : todo)))
  await tell($, id, movedTo(modelName(model), await nowOf($)))
}

// One panel for every chat on this Mac: each chat in the app runs on its own, so whether the person last opened or closed it is
// kept in panel.json, and every chat follows it within PANEL_EVERY: opened in one chat, it is open in each chat they go to;
// closed by hand in one, it closes in all and stays closed until asked for. Until they first choose, each chat goes on as before
// `chat`: the chat it was made in, so a chat that follows a close can say whose close it followed (log.md)
type PanelChoice = { isOpen: boolean; at: number; chat?: string }
const PANEL_EVERY = 2000
// The choice this chat last followed, as its time and whether it was open; a new load follows it afresh
let panelSeen = ''
const seenOf = (one: PanelChoice) => `${one.at}:${one.isOpen}`
const readPanel = ($: EngineInterface) =>
  readOr($, `${dir}/panel.json`)
    .then(text => (text ? (JSON.parse(text) as PanelChoice) : undefined))
    .then(one => (typeof one?.isOpen === 'boolean' && typeof one.at === 'number' ? one : undefined))
    .catch(() => undefined)
const choosePanel = async ($: EngineInterface, isOpen: boolean) => {
  // Kept later than any choice already there, so every chat sees it as new even when two come within one tick of the clock
  const at = Math.max(await $.clock.now(), ((await readPanel($))?.at ?? 0) + 1)
  panelSeen = seenOf({ isOpen, at })
  const chat = (await read($, me)).id
  await $.fs.write(`${dir}/panel.json`, JSON.stringify({ isOpen, at, ...(chat && { chat }) })).catch(err => log($, `panel choice not kept: ${String(err)}`))
}
// Brings this chat's panel in line with the last choice, once per choice. A pane opened where nothing draws it yet stays open and
// is drawn once a screen that can attaches; an open the engine refused is tried again at the next look
const followPanel = async ($: EngineInterface) => {
  const ranFrom = runFrom()
  try {
  if (!dir) return undefined
  const choice = await readPanel($)
  if (!choice || seenOf(choice) === panelSeen) return choice
  const isOpen = (await $.ui.panes().catch(() => [])).some(pane => pane.id === LIST)
  if (choice.isOpen && !isOpen) {
    const opened = await $.ui.open({ id: LIST, title: LIST_TITLE, rows: PANEL_ROWS }).catch(err => (log($, `panel not opened with the others: ${String(err)}`), undefined))
    if (!opened) return choice
    await update($, me, one => ({ ...one, isListOpened: true }))
    await update($, paneShown, () => true)
    // The bar above the prompt offers Close panel now
    drawAgain($)
  }
  if (!choice.isOpen && isOpen) {
    // Said in the log, as nothing else keeps why a panel went away: the close it follows, where and when that was made
    const here = (await read($, me)).id
    const where = choice.chat === here ? 'in this chat' : choice.chat ? `in chat ${choice.chat}` : 'in another chat'
    await log($, `panel closed in chat ${here || 'unknown'} to follow its close ${where} at ${new Date(choice.at).toISOString()}`)
    await $.ui.close({ id: LIST }).catch(() => undefined)
    drawAgain($)
  }
  panelSeen = seenOf(choice)
  return choice
  } finally {
    runTo('followPanel', ranFrom)
  }
}

// The panel asked for by the person, with /codopus or Open panel above the prompt: where it can be drawn, it is open in every chat from now on
// (opened first, and what it keeps written beside it: two trips to Claude's engine came before the panel opened)
const showPanel = async ($: EngineInterface) => {
  const [opened] = await Promise.all([$.ui.open({ id: LIST, title: LIST_TITLE, rows: PANEL_ROWS }), update($, me, one => ({ ...one, isListOpened: true })), update($, paneShown, () => true)])
  if (opened.isPlaced) await choosePanel($, true)
  // so the bar above the prompt offers Close panel
  drawAgain($)
  return opened
}
// Closed by the person's Close panel above the prompt: as their own close, in every chat until asked for again
const hidePanel = async ($: EngineInterface) => {
  await choosePanel($, false)
  await log($, `panel closed in chat ${(await read($, me)).id || 'unknown'} by the person's Close panel above the prompt (every chat follows it)`)
  await $.ui.close({ id: LIST })
  drawAgain($)
}

// The panel opens by itself with a chat's first piece of work; closed, it stays closed until asked for
const openList = async ($: EngineInterface) => {
  if ((await read($, me)).isListOpened) return
  // Closed by hand in any chat, it stays closed in every chat; opened, it is open in all of them already
  const choice = await readPanel($)
  if (choice && !choice.isOpen) return
  if (!choice) await choosePanel($, true)
  await update($, me, one => ({ ...one, isListOpened: true }))
  await update($, paneShown, () => true)
  await $.ui.open({ id: LIST, title: LIST_TITLE, rows: PANEL_ROWS }).catch(err => log($, `panel not opened: ${String(err)}`))
}

// Keeps the list true while work runs: the engine's list, and the minutes
// Work that has ended, kept on disk for good, one file per chat (finished/<chat id>.json): the Done list survives a
// reload and a restart of the app. Its chat is the engine's own record of the work, read again when it is opened
const finishedPath = (chatId: string) => `${dir}/finished/${chatId}.json`
let finishedSaved = ''
const saveFinished = async ($: EngineInterface) => {
  const { id } = await read($, me)
  // Its helpers are kept with it, so its Details still lists them after a reload
  const all = await read($, todos)
  const ended = all.filter(one => one.status !== 'working' && (!one.parentId || all.some(top => top.id === topOf(all, one.id) && !top.parentId && top.status !== 'working')))
  const sign = ended.map(one => [one.id, one.status, one.endedAt, one.items.length, one.entries.length, one.answer.length, one.tokens, one.title, one.byYou ? `${one.byYou.at}${one.byYou.isLifted ? 'l' : ''}` : '', one.closedAt ?? '', one.place?.at ?? ''].join(':')).join(',')
  if (!id || !dir || !ended.length || sign === finishedSaved) return
  const old = JSON.parse((await readOr($, finishedPath(id))) || '[]') as Todo[]
  const kept = capped([...old.filter(one => !ended.some(card => card.id === one.id)), ...ended].sort((a, b) => a.endedAt - b.endedAt))
  await $.fs.write(`${dir}/finished/${id}.json`, JSON.stringify(kept))
  finishedSaved = sign
}
// Work that ended before the mod kept it (before a rename, or before this list was kept) is read back from the app's own record
// of this chat's agents: its times, model, size, its to-dos and its last line about itself, from its saved transcript. Only work
// the chat's own thread started; what the person's words were for it is not recovered
const isBare = (card: Todo) => card.status !== 'working' && card.endedAt === card.startedAt && !card.model
const recoverEnded = async ($: EngineInterface) => {
  const { id } = await read($, me)
  const list = await read($, todos)
  if (!id) return
  // The engine lists only the work of its own process; the transcripts of the rest are in the chat's folder, one per agent
  const live = await $.agent.list().catch(() => [])
  type Meta = { description?: string; agentType?: string; finished?: boolean; spawnDepth?: number }
  // (and those of the chat this one is a rewind of, whose records stayed in that chat's folder: keep.tsx)
  const metas: { one: string; folder: string; chatWas: string; meta: Meta; at: number }[] = []
  for (const chatWas of chatFrom ? ['', chatFrom] : ['']) {
    const folder = await agentsFolder($, chatWas || id)
    const ids = (await $.fs.list(folder).catch(() => [])).map(entry => /^agent-(\w+)\.meta\.json$/.exec(entry.name)?.[1] ?? '').filter(one => one && !metas.some(m => m.one === one))
    metas.push(
      ...(await Promise.all(
        ids.map(async one => ({
          one,
          folder,
          chatWas,
          meta: JSON.parse((await readOr($, `${folder}/agent-${one}.meta.json`)) || '{}') as Meta,
          at: (await $.fs.stat(`${folder}/agent-${one}.jsonl`).catch(() => undefined))?.mtimeMs ?? 0,
        })),
      )),
    )
  }
  // Only the work this chat's own thread started (its helpers are a level deeper), the newest first
  // The newest few, so a chat with a long past is read once and never again: what is read back is kept with the rest
  const fresh = metas
    .filter(({ meta }) => meta.spawnDepth === 1)
    .sort((a, b) => b.at - a.at)
    .slice(0, KEPT)
    .filter(({ one }) => !list.some(card => card.id === one && !isBare(card)) && !live.some(agent => agent.id === one && WORKING.includes(agent.status)))
  if (!fresh.length) return
  during('read back ended work')
  const found: Todo[] = []
  for (const { one: agentId, meta, folder, chatWas } of fresh) {
    try {
      const mtime = (await $.fs.stat(`${folder}/agent-${agentId}.jsonl`).catch(() => undefined))?.mtimeMs ?? 0
      // A transcript too long to read still gives a card: its name, how it ended and when
      const path = `${folder}/agent-${agentId}.jsonl`
      // One too long to read whole is read from its first line and its last few megabytes: its early to-dos may be missed
      const text =
        (await readOr($, path)) ||
        [
          (await runOn($, ['head', '-n', '1', path]).catch(() => undefined))?.stdout ?? '',
          ((await runOn($, ['tail', '-c', '3000000', path]).catch(() => undefined))?.stdout ?? '').split('\n').slice(1).join('\n'),
        ].join('\n')
      const engine = live.find(agent => agent.id === agentId)
      const one = { id: agentId, description: meta.description ?? '', type: meta.agentType ?? '', status: engine?.status ?? (meta.finished ? 'completed' : 'killed') }
      let first = 0
      let last = 0
      let model = ''
      let tokens = 0
      let items: Item[] = []
      const entries: Entry[] = []
      for (const row of text.split('\n')) {
        await breathe($)
        const o = (() => {
          try {
            return JSON.parse(row) as { timestamp?: string; type?: string; message?: { model?: string; usage?: Record<string, number>; content?: unknown } }
          } catch {
            return undefined
          }
        })()
        const at = o?.timestamp ? Date.parse(o.timestamp) : 0
        if (!o || !at) continue
        first ||= at
        last = at
        if (o.type !== 'assistant') continue
        model = o.message?.model || model
        const u = o.message?.usage
        if (u) tokens = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.output_tokens ?? 0)
        for (const block of Array.isArray(o.message?.content) ? (o.message.content as { type?: string; name?: string; input?: Record<string, string> }[]) : []) {
          if (block.type !== 'tool_use' || !block.name) continue
          const input = block.input ?? {}
          if (isTool(block.name, 'note') && typeof input.text === 'string') entries.push({ at, kind: 'note', text: oneLine(input.text).slice(0, NOTE_CHARS) })
          if (isTool(block.name, 'todo') && typeof input.item === 'string') {
            const text = oneLine(input.item).slice(0, 200)
            const state = (['open', 'doing', 'done', 'dropped'] as const).find(s => s === input.state)
            const old = slug(typeof input.was === 'string' && input.was.trim() ? input.was : text)
            items = items.some(item => slug(item.text) === old) ? items.map(item => (slug(item.text) === old ? { text, state: state ?? item.state } : item)) : [...items, { text, state: state ?? 'open' }]
          }
        }
      }
      const status: Todo['status'] = one.status === 'failed' ? 'failed' : one.status === 'killed' ? 'stopped' : 'done'
      found.push({ ...started(one.id, '', one.description, '', first || mtime, one.type === 'fork'), status, endedAt: last || mtime, model, tokens, items, entries: entries.slice(-ENTRIES_KEPT), ...(chatWas ? { chatWas } : {}) })
    } catch (err) {
      await log($, `ended work ${agentId} not read back: ${String(err)}`)
    }
  }
  // A card read back bare by an earlier version, with no times or model, is replaced
  if (found.length)
    await changeTodos($, now => capped(byEnd([...found.filter(one => !now.some(card => card.id === one.id && !isBare(card))), ...now.filter(card => !(isBare(card) && found.some(one => one.id === card.id)))])))
}

// What was kept comes back into the list when the chat loads, below anything the list already holds
const loadFinished = async ($: EngineInterface) => {
  const { id } = await read($, me)
  if (!id) return
  const kept = JSON.parse((await readOr($, finishedPath(id))) || '[]') as Todo[]
  if (!Array.isArray(kept) || !kept.length) return
  await changeTodos($, list => {
    // A command lasts while the app is open: what a finished card had running did not outlive the load
    const fresh = kept.filter(one => one.id && one.status !== 'working' && !list.some(card => card.id === one.id)).map(one => ({ ...one, stuckAt: undefined, bg: undefined }))
    return fresh.length ? capped(byEnd([...fresh, ...list])) : list
  })
}

const follow = async ($: EngineInterface) => {
  const ranFrom = runFrom()
  try {
  await sync($)
  await lookJobs($).catch(err => log($, `jobs not read: ${String(err)}`))
  await lookStuck($).catch(err => log($, `stuck work not looked for: ${String(err)}`))
  await saveFinished($).catch(err => log($, `finished work not kept: ${String(err)}`))
  const isShown = (await $.ui.panes().catch(() => [])).some(pane => pane.id === LIST)
  if (isShown !== (await read($, paneShown))) await update($, paneShown, () => isShown)
  // Reports another chat kept since are listed here too
  await loadReports($).catch(() => undefined)
  } finally {
    runTo('follow', ranFrom)
  }
}

// A message as the panel quotes it: whole when short, else its first sentences
const quoted = (text: string, most: number) => {
  // The app wraps a pasted message in a tag of its own, which is no part of what the person said
  const flat = oneLine(text.replace(/<\/?pasted_content[^>]*>/g, ' '))
  if (flat.length <= most) return flat
  const head = flat.slice(0, most)
  const end = Math.max(head.lastIndexOf('. '), head.lastIndexOf('? '), head.lastIndexOf('! '))
  return end > most / 3 ? `${head.slice(0, end + 1)} …` : `${head.slice(0, head.lastIndexOf(' '))} …`
}

// A line cut to what a small card has room for, at the end of a word
const cut = (text: string, most: number) => {
  const end = text.lastIndexOf(' ', most)
  return text.length <= most ? text : `${text.slice(0, end > most / 2 ? end : most)} …`
}

// Each web address in a text as a link to press, the rest as it stands: only an address whole in `whole` is linked, so one a
// small card cut short is never a link to half an address
const URL_IN = /https?:\/\/[^\s<>()"'`…]*[^\s<>()"'`….,;:!?]/g
const withLinks = (Link: ElementTable['Link'], text: string, key: string, whole = text) => {
  const full = new Set(whole.match(URL_IN) ?? [])
  const parts: (string | JSX.Element)[] = []
  let at = 0
  for (const m of text.matchAll(URL_IN)) {
    const end = (m.index ?? 0) + m[0].length
    if (!full.has(m[0]) || /[^\s<>()"'`.,;:!?]/.test(text[end] ?? ' ')) continue
    parts.push(text.slice(at, m.index), <Link key={`${key}-${parts.length}`} href={m[0]} />)
    at = end
  }
  parts.push(text.slice(at))
  return parts.filter(part => part !== '')
}

// The values in a text a person pastes somewhere else, each once, in the order written: what is in backticks, web and email
// addresses, file paths, ids mixing letters and digits (at least three digits and two letters, so no word or version is one, an
// ARN, a hash, a ticket), keys' names, account and case numbers. The app lets nobody select a pane's text, so each gets a button
// that copies it (pasteRow). The first kind to find a stretch keeps it, so a number in an address is not offered again. Each text
// is looked at once and remembered (27 Nov: the person could not copy an account number, a case number or an email from a question)
const PASTE_IN = [/`([^`\n]{2,300})`/g, URL_IN, /(?<![\w.%+-])[\w.%+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,}/g, /(?<![\w/:.~-])[~.]{0,2}\/[\w.@%+~-]+(?:\/[\w.@%+~-]*)+|(?<!\w)[A-Za-z]:\\[^\s`'"<>|*]+/g, /(?<![\w./:@~-])[A-Za-z0-9][\w.:/-]{6,}[A-Za-z0-9](?![\w/@-])/g, /(?<![\w-])[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+(?![\w-])/g, /(?<![\w.:/-])\d{6,}(?!\w|[.,]\d|[:/-])/g]
const pasteMemo = new Map<string, string[]>()
const pasteValues = (text: string) => {
  const known = pasteMemo.get(text)
  if (known) return known
  const kept: [number, number, string][] = []
  PASTE_IN.forEach((find, kind) => {
    for (const m of text.matchAll(find)) {
      const from = m.index ?? 0
      const to = from + m[0].length
      const value = (m[1] ?? m[0]).replace(/[.,;:!?)\]]+$/, '')
      if (kind === 4 && !(/(\D*\d){3}/.test(value) && /([^a-z]*[a-z]){2}/i.test(value))) continue
      if (!kept.some(one => from < one[1] && to > one[0])) kept.push([from, to, value])
    }
  })
  const values = [...new Set(kept.sort((a, b) => a[0] - b[0]).map(one => one[2]))]
  if (pasteMemo.size > 400) pasteMemo.clear()
  pasteMemo.set(text, values)
  return values
}
// A row of buttons, one for each value of a text to paste elsewhere (at most `most`), each saying it, shortened in the middle to
// what `room` holds; a press puts it on the clipboard and the button says so for two seconds. `known`: values with a Copy already
const pasteRow = ($: EngineInterface, ui: Ui, key: string, text: string, known = '', room = 80, most = 6) => {
  const values = pasteValues(text).filter(value => value !== known).slice(0, most)
  const half = Math.max(8, Math.min(24, (room >> 1) - 4))
  return values.length ? (
    <ui.Box key={`${key}-paste`} flexDirection="row" flexWrap="wrap" gap={1}>
      {values.map((value, n) => (
        <ui.Button key={`paste-${key}-${n}-${presses}`} label={copiedKey === `${key}:${value}` ? '✓ Copied' : `⧉ ${value.length > half * 2 ? `${value.slice(0, half)}…${value.slice(-half)}` : value}`} plain dimColor onPress={press => copyAsk($, `${key}:${value}`, value, press.surface)} />
      ))}
    </ui.Box>
  ) : null
}
