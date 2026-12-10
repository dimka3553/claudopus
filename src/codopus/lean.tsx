// Smaller starts and the chat's quicker ways: the mod's own kinds of agent, each with only the tools its work takes, the models they
// run on, the single command the chat runs itself, and the repeated notice left out

type Kind = keyof typeof KINDS
// Registered as the session starts; a failure is logged, and the chat's rules still name `general-purpose` for what needs everything
const registerKinds = async ($: EngineInterface) => {
  for (const [name, kind] of Object.entries(KINDS))
    await $.agent
      .register({ name, description: kind.description, prompt: kind.prompt, tools: kind.tools, autoCompactWindow: KIND_WINDOW })
      .then(r => log($, `agent kind ${(r as { agent?: string }).agent ?? name} registered`))
      .catch(err => log($, `agent kind ${name} not registered: ${String(err)}`))
}
// What the agents of the mod's kinds read of the MCP servers' instructions: only those of servers they have tools of (mcpInstructionsFor).
// Each agent's kind is looked up once; any other agent, and the chat, reads them all
const agentTypes = new Map<string, string>()
const leanAttachment = async ($: EngineInterface, e: { type: string; text: string; agentId?: string }, next: (e: never) => Promise<{ text: string | null }>) => {
  const go = (one: typeof e) => next(one as never)
  if (e.type !== 'mcp_instructions_delta' || e.agentId === undefined) return go(e)
  let type = agentTypes.get(e.agentId)
  if (type === undefined) {
    type = (await $.agent.list().catch(() => [])).find(one => one.id === e.agentId)?.type ?? ''
    if (type) agentTypes.set(e.agentId, type)
  }
  const kind = KIND_OF(type)
  if (!kind) return go(e)
  const text = mcpInstructionsFor(e.text, new Set(KINDS[kind].tools.flatMap(tool => (tool.startsWith('mcp__') ? [tool.split('__')[1]!] : []))))
  return text === null ? { text: null } : go({ ...e, text })
}
// What a start of one of the mod's kinds becomes: a reader on the legwork model (Sonnet as shipped); a check on a model never weaker than
// what built it, nor below Opus; a quick task always on the model for clearly stated jobs, whatever the chat named
const kindStart = (e: { subagentType?: string; model?: string; parentModel?: string; fork: boolean; workflow?: unknown; resume?: unknown }): { subagentType?: string; model?: string } => {
  if (e.fork || e.workflow || e.resume) return {}
  const kind = KIND_OF(e.subagentType ?? '')
  if (!kind) return {}
  const parent = rightModel(String(e.parentModel ?? '')) ?? String(e.parentModel ?? '')
  const asked = (e.model ?? '').trim()
  if (kind === 'reader') return { model: modelsIn(models, lean).legwork }
  if (kind === 'check') {
    const least = rankOf(parent) >= RANK.Opus! ? parent : (newestModel('Opus') ?? 'opus')
    return { model: asked && asked !== 'inherit' && rankOf(rightModel(asked) ?? asked) >= rankOf(least) ? asked : least }
  }
  // never the chat's own model or another it names: a quick task on Fable in a Fable chat costs four times as much (judgment work is a
  // codopus:task, on the model the chat names)
  if (kind === 'quick') return { model: clearModel(models, lean) }
  return {}
}

// ---- The single command the chat runs itself ----

// The longest a command the chat runs may take: it is stopped then
const CHAT_COMMAND_MS = 10 * 60_000
// How many of its last lines come back with its end
const CHAT_TAIL = 3
// A command the chat may run itself: one command, with nothing joined to it or sent into a file
const isOneCommand = (command: string) => {
  const text = command.trim()
  if (!text || /\n/.test(text)) return false
  // anywhere, quoted or not: no command run inside it (a shell runs $( ) and backticks in double quotes too); outside quotes: no
  // joining, piping or sending into a file
  if (/`|\$\(|<\(|>\(/.test(text)) return false
  const bare = text.replace(/'[^']*'|"(?:[^"\\]|\\.)*"/g, '""')
  return shellWords(text).length === 1 && !/[;&|<>]/.test(bare)
}
// The browser pane's preview of a page of a local server, its list, its server's log and its tabs: shown, never a server started
const isPaneShow = (e: { tool: string }) => {
  const m = /^mcp__(?:remote-devices__)?Claude_Browser__(\w+)$/.exec(e.tool)
  if (!m) return false
  if (['preview_list', 'preview_logs', 'tabs_context'].includes(m[1]!)) return true
  const call = e as { url?: unknown; name?: unknown }
  return m[1] === 'preview_start' && call.name === undefined && typeof call.url === 'string' && /^https?:\/\//i.test(call.url) && CURL_LOCAL.test(call.url)
}
// The folders a chat's `git -C` may look into: its own folder and the topics' repos, each with what is below it. Never another
// path: a repo's own settings can make git run a program (core.fsmonitor on status, diff.external, a textconv or gpg.program on log),
// so a look into an unpacked download would run what it holds. A path with .. in it is no place of these
// (on Windows by either separator, C:/x or /c/x alike, in any case)
const isPlaceOf = (path: string, places: string[]) => {
  const said = isWindows ? windowsPath(path).toLowerCase() : path
  return !said.split('/').includes('..') && places.some(place => {
    const one = isWindows ? windowsPath(place).toLowerCase() : place
    return place && (said === one || said.startsWith(`${one.replace(/\/+$/, '')}/`) || (!(isWindows ? isAbsPath(said) : said.startsWith('/')) && place === cwd))
  })
}
const isChatRunnable = (command: string, branch = '', places: string[] = []) => {
  if (!isOneCommand(command) || RUNNER_NAMED.test(command) || /codopus\/p\W?stes|\bpastes\b/.test(command)) return false
  // nothing the shell fills in or spreads out: no variables, braces, globs, escapes, home or history, outside quotes; inside double
  // quotes no variable or escape (single quotes hold anything as written)
  // (a backslash there that the shell keeps as written, as in "%{http_code}\n", is as written; the address [::1] is curl's own)
  // (and an open's path may start at the home folder: ~ or $HOME, alone or before a /)
  const said = shellWords(command)[0] ?? []
  // A look into a topic's repo or a folder in the chat's own (isPlaceOf): git -C and a plain path first, for a look only, never a push or fetch (whose
  // branch is read in the chat's folder). 17 Nov: a chat opened above its repos had every git log refused, and guessed at status
  const isElsewhere = said[0] === 'git' && said[1] === '-C' && /^[^-]/.test(said[2] ?? '') && !['push', 'fetch'].includes(said[3] ?? '')
  if (said[0] === 'git' && said[1] === '-C' && !(isElsewhere && isPlaceOf(said[2] ?? '', places))) return false
  const words = isElsewhere ? ['git', ...said.slice(3)] : said
  const head = words[0] ?? ''
  const isOpen = head === 'open' || (isWindows && WINDOWS_OPENS.includes(head))
  const homed = isOpen ? command.replace(/(^|\s)~(?=\/|\s|$)/g, '$1').replace(/\$HOME(?=[/\s"]|$)/g, '') : command
  if (/[$\\{}*?[\]~!]/.test(homed.replace(/'[^']*'|"(?:[^"$`\\]|\\[^$`"\\\n])*"/g, '""').replace(/\[::1\]/g, ''))) return false
  const rest = words.slice(2)
  if (head === 'open') return isChatOpen(words.slice(1), isWindows)
  if (isOpen) return isChatOpen(windowsOpenArgs(head, words.slice(1)), isWindows)
  if (head === 'curl') return isChatCurl(words.slice(1), isWindows)
  if (head === 'git') {
    // the verb straight after git: no -c, -C or --config-env before it, which set what git runs
    const verb = words[1] ?? ''
    if (!CHAT_GIT.includes(verb) || rest.some(one => /^--(?:output|exec|upload-pack|receive-pack|config-env|push-option|ext-diff|textconv)\b|^-o$/.test(one))) return false
    // git branch only lists; git remote only shows
    if (verb === 'branch' && rest.some(one => !/^(?:-a|-r|-v|-vv|--all|--remotes|--list|--show-current|--merged|--no-merged|--contains)$/.test(one))) return false
    if (verb === 'remote' && !(rest.length === 0 || (rest.length === 1 && rest[0] === '-v') || (['get-url', 'show'].includes(rest[0] ?? '') && rest.length === 2))) return false
    // a push or fetch of plain names only: no refspec, no force, delete, all or mirror, and never from main itself
    if (verb === 'push' || verb === 'fetch') {
      if (rest.some(one => one.includes(':') || /^\+/.test(one) || /^-/.test(one) && !/^(?:-u|--set-upstream|-q|--quiet|--prune|-p|--tags)$/.test(one))) return false
      if (verb === 'push' && (!branch || /^(?:main|master|HEAD)$/.test(branch) || rest.some(one => /^(?:main|master|HEAD|@)$/.test(one) || /^--tags$/.test(one)))) return false
    }
    return true
  }
  if (head === 'gh') return ['pr', 'run', 'issue', 'release', 'repo', 'workflow'].includes(words[1] ?? '') && CHAT_GH.includes(words[2] ?? '') && !words.some(one => /^--(?:web|output)\b|^-w$/.test(one))
  return CHAT_LOOKS.includes(head)
}
const NOT_ONE_COMMAND =
  CHAT_ONE_COMMAND
// The chat's own commands under way, by their background id: when each started and what it was
const chatCommands = new Map<string, { at: number; command: string; description: string }>()
// The background id a command sent to the background answers with, as the engine writes it
const backgroundIdOf = (result: unknown): string => {
  const r = result as { backgroundTaskId?: unknown } | undefined
  if (typeof r?.backgroundTaskId === 'string') return r.backgroundTaskId
  return /\bID:\s*([\w-]+)/.exec(typeof result === 'string' ? result : JSON.stringify(result ?? ''))?.[1] ?? ''
}
// Started by the chat: in the background, stopped by Codopus at its limit
const chatCommandStarted = async ($: EngineInterface, call: { command?: unknown; description?: unknown }, result: unknown) => {
  const id = backgroundIdOf(result)
  if (!id) return
  chatCommands.set(id, { at: await nowOf($), command: String(call.command ?? ''), description: String(call.description ?? '') })
  await log($, `the chat's own command started in the background (${id})`)
  afterLoad($, CHAT_COMMAND_MS, () => {
    if (!chatCommands.has(id)) return
    void $.tool
      .call({ tool: 'TaskStop', task_id: id } as never)
      .then(() => log($, `the chat's own command ${id} stopped at its 10-minute limit`))
      .catch(() => undefined)
  })
}
// What the chat is told as its command ends: how it ended and its last lines, so it reads no output file
const chatCommandEnded = async ($: EngineInterface, text: string): Promise<string[]> => {
  const told: string[] = []
  for (const m of text.matchAll(/<task-notification>([\s\S]*?)<\/task-notification>/g)) {
    const body = m[1] ?? ''
    const id = /<task-id>([^<]+)<\/task-id>/.exec(body)?.[1] ?? ''
    const run = chatCommands.get(id)
    if (!run) continue
    chatCommands.delete(id)
    const file = /<output-file>([^<]+)<\/output-file>/.exec(body)?.[1] ?? ''
    const status = /<status>([^<]+)<\/status>/.exec(body)?.[1] ?? ''
    const summary = /<summary>([^<]+)<\/summary>/.exec(body)?.[1] ?? ''
    // From the end of its output, which may be far over what the engine gives whole
    const raw = file ? (await fileEnd($, file, 64_000)).replace(/\s+$/, '').split('\n').slice(-CHAT_TAIL).join('\n') : ''
    // with every kept key hidden, as in any tool's answer; withheld when that could not be checked
    if (raw) await knowKept($, true)
    const hidden = raw ? await hiddenJson($, JSON.stringify(raw)) : JSON.stringify('')
    const lines = hidden === undefined ? ["(withheld: Codopus couldn't check them for saved keys)"] : [String(JSON.parse(hidden))]
    const isLate = (await nowOf($)) - run.at >= CHAT_COMMAND_MS
    told.push(`Your command "${run.description || cut(oneLine(run.command), 80)}" ${isLate ? 'was stopped at its 10-minute limit' : `ended (${summary || status})`}. Its last lines:\n${lines.join('\n') || '(nothing printed)'}\nTell ${who()} from this; do not read its output file.`)
  }
  return told
}

// ---- The notices with nothing new ----

// What the chat is given of a result: its short result alone where it begins with one (shortOf), else the whole, for the chat to
// tell in a few lines; each file it names given as a copy in the chat's folder, which the person's click opens (opening.tsx); and
// the file the whole result is kept in, once it is saved
const forChat = async ($: EngineInterface, id: string, report: string, isAsking = false) => {
  const short = shortOf(report)
  const given = short?.head ?? report
  const saved = (await ownReports($).catch(() => [] as Report[])).find(r => r.agent === id)
  // The files the rest of it names that the person can open, where its short result names none: the chat sends the one that is
  // the result itself (texts.ts, SHOWN_SHORT)
  const rest = short?.rest && !pathsWritten(given).length ? short.rest : ''
  const pictures = await picturesNamed($, report).catch(() => [] as string[])
  // The documents it names, sent as file cards, whose paths, as the pictures', are left out of what the chat passes on (withoutSent)
  const documents = (await documentsNamed($, given).catch(() => [] as string[])).filter(one => !pictures.includes(one))
  const opened = await withOpenables($, given).catch(() => given)
  const text = withoutSent(opened, await withOriginals($, [...pictures, ...documents]).catch(() => [...pictures, ...documents]))
  const files = [...new Set([...(await openablesOf($, rest).catch(() => new Map<string, string>())).values(), ...pathsWritten(rest).map(one => one.path).filter(path => isWithin(path, cwd))])].filter(one => !pictures.includes(one)).slice(0, 5)
  // (a card that still asks the person something has that said under its result, drawn with its buttons: colours.tsx)
  // (not one the chat showed already, as it was asked: said once, in one place)
  const card = (await read($, todos)).find(one => one.id === id)
  return { text, files, pictures, documents, isShort: Boolean(short), kept: saved ? `${reportPath(saved)}/report.md` : '', isAsking: isAsking && Boolean(card?.ask) && !(card && (await isWaitSaid($, card))) }
}
// The reports Codopus took at a task's hand-back that the chat has not been given, for the tasks a notice names (or all), each
// once: marked given, so a later notice of the same end repeats nothing (quietNotices). `plain`: the chat's reply to them when each
// is a short result with no file or picture to send, which is passed on as it came: Codopus gives it itself, with no model, at once, and the
// line for the question it leaves under it (30 Nov: the question stood on the card well before the chat's model had retold it).
// `isSent`: for Codopus's own line (resultSoon), whose turn marks them given; a line on its way holds its results (resultsOnWay)
const reportsFor = async ($: EngineInterface, ids?: string[], isSent = false): Promise<{ texts: string[]; plain: string; ids: string[] }> => {
  const held = linesHeld()
  const given = (await read($, todos)).filter(one => one.reportForChat !== undefined && (!ids || ids.includes(one.id)) && !held.has(one.id))
  if (!given.length) return { texts: [], plain: '', ids: [] }
  if (!isSent) await resultsTaken($, given.map(one => one.id), ids ? 'with the notice of the end' : 'with the next message')
  // (each kept, so the chat's reply that passes it on is drawn in its task's box: colours.tsx)
  const reports = await Promise.all(given.map(one => forChat($, one.id, one.reportForChat ?? '', true)))
  given.forEach((one, n) => resultGiven(one.id, reports[n]?.text ?? ''))
  const plain = reports.every(one => one.isShort && !one.files.length && !one.pictures.length && !one.documents.length) ? RESULTS_SAID(given.map((one, n) => ({ text: reports[n]?.text ?? '', asks: reports[n]?.isAsking ? titleOf(one) : '' }))) : ''
  return { texts: given.map((one, n) => named(REPORT_FOR_CHAT(titleOf(one), one.id, reports[n]?.text ?? '', reports[n]))), plain, ids: given.map(one => one.id) }
}
const resultsTaken = async ($: EngineInterface, ids: string[], how: string) => {
  const taken = (await read($, todos)).filter(one => one.reportForChat !== undefined && ids.includes(one.id)).map(one => one.id)
  if (!taken.length) return
  await changeTodos($, list => list.map(one => (taken.includes(one.id) ? { ...one, reportForChat: undefined, reportGiven: true } : one)))
  await log($, `gave the chat the report${taken.length === 1 ? '' : 's'} of ${taken.join(', ')} ${how}`)
}
// A result marked given that this chat's transcript shows no turn carried is given again, once a load (resultMarks)
let isUnsaidRead = false
const resultsUnsaid = async ($: EngineInterface) => {
  if (isUnsaidRead || !dir || isOff) return
  isUnsaidRead = true
  const now = await nowOf($)
  const marks = resultMarks((await read($, todos)).filter(one => !one.parentId && !one.chat && !one.chatWas && one.reportGiven && one.answer && one.status === 'done' && now - (one.reportAt ?? 0) < 86_400_000))
  if (!marks.length) return
  const r = await runOn($, ['/usr/bin/grep', '-oF', ...marks.flatMap(one => ['-e', one.handed, ...(one.said ? ['-e', one.said] : [])]), await transcriptOf($, (await read($, me)).id)], { timeoutMs: 20_000 }).catch(() => undefined)
  const unsaid = r && r.exitCode <= 1 ? resultsNotIn(marks, r.stdout) : []
  if (!unsaid.length) return
  await changeTodos($, list => list.map(one => (unsaid.includes(one.id) ? { ...one, reportForChat: one.answer, reportGiven: undefined } : one)))
  await log($, `the chat never said the results of ${unsaid.join(', ')}: given again`)
}
// The parts of their results tasks handed in while at work that the chat has not been given, each once, the oldest first: only
// those a card still holds from before parts stopped going to the chat (tools.tsx, the report tool)
const partsFor = async ($: EngineInterface) => {
  const given = (await read($, todos)).filter(one => one.partsForChat?.length)
  if (!given.length) return []
  await changeTodos($, list => list.map(one => (given.some(g => g.id === one.id) ? { ...one, partsForChat: undefined } : one)))
  await log($, `gave the chat the parts of the results of ${given.map(one => one.id).join(', ')}`)
  const parts = await Promise.all(given.map(one => Promise.all((one.partsForChat ?? []).map(part => forChat($, one.id, part)))))
  given.forEach((one, n) => (parts[n] ?? []).forEach(part => resultGiven(one.id, part.text, true)))
  await changeTodos($, list => list.map(one => { const n = given.findIndex(g => g.id === one.id); return n < 0 ? one : { ...one, partsGiven: [...(one.partsGiven ?? []), ...(parts[n] ?? []).map(part => part.text.slice(0, 20_000))].slice(-3) } }))
  return given.flatMap((one, n) => (parts[n] ?? []).map(part => named(PART_FOR_CHAT(titleOf(one), one.id, part.text, part))))
}
// Such a prompt is let in and its turn answered with no model (workHooks' turn.step): Claude Code shows every prompt a hook drops
// as a warning card, "Prompt dropped by a hook" (2.1.325), and asks the model again after an answer with no visible text ("Your
// previous response had no visible output"). Its own line for a turn with nothing to say ends the turn; it counts that line as no
// answer (the turn's result is empty)
const NO_ANSWER = 'No response requested.'

// A line Codopus writes in a card's log: what became of something the person pressed there. It is Codopus's, never the task's
// own: the card's line beside the dots says only what the task wrote itself (19 Nov: "Your command ended after 20s" stood there
// in place of what the task was doing)
const stepLine = async ($: EngineInterface, id: string, text: string) => {
  const at = await nowOf($)
  await changeTodos($, list => list.map(card => (card.id === id ? { ...card, entries: [...card.entries, { at, kind: 'event' as const, text }].slice(-ENTRIES_KEPT) } : card)))
  redraw($)
}
// A line the task wrote itself, with its note tool: where it stands, or what it decided
const isOwnEntry = (entry: Entry) => entry.kind === 'note' || entry.kind === 'decision'
const ownNote = (one: Pick<Todo, 'entries'>) => [...one.entries].reverse().find(entry => isOwnEntry(entry) && entry.text)
