// Smaller starts and the chat's quicker ways: the mod's own kinds of agent, each with only the tools its work takes, the models they
// run on, the single command the chat runs itself, and the repeated notice left out

// What every kind of the mod's agents is told before its task, in place of the engine's own agent prompt
const AGENT_HEAD =
  'You are an agent of Claude Code, working in the background on a task you are given. Use the tools you have to do it fully: no more than it asks, and not half done. Read files you know you need yourself; send calls that need nothing from each other together. Paths you give are absolute. When you are done, give your report: what was done, what you found, and what is not done or not checked, short, with the file paths that matter. Use no emojis.'
// The panel's tools, which work keeps its card with, and the handback its report goes through
const PANEL_TOOLS = ['mcp__claudopus__todo', 'mcp__claudopus__note', 'mcp__claudopus__report', 'mcp__claudopus__ask', 'mcp__claudopus__update', 'mcp__claudopus__recall']
const READ_TOOLS = ['Read', 'Grep', 'Glob', 'Bash', 'WebFetch', 'WebSearch', 'ToolSearch', 'SubagentHandback']
// ToolSearch loads the ones among these the engine holds back until asked (Monitor, SendMessage, TaskStop and the like)
const WORK_TOOLS = ['Bash', 'Read', 'Edit', 'Write', 'Grep', 'Glob', 'NotebookEdit', 'Agent', 'SendMessage', 'TaskStop', 'Monitor', 'WebFetch', 'WebSearch', 'ToolSearch', 'SubagentHandback', ...PANEL_TOOLS]
// The kinds, by their short name: the engine names each `claudopus:<name>`
const KINDS = {
  task: { description: 'A background task the chat starts: builds, fixes, researches, releases. Starts with only its working tools.', tools: WORK_TOOLS, prompt: AGENT_HEAD },
  quick: {
    description: 'A fresh task for a clearly stated job: a change described exactly, a push and a look at the build, a merge, a look-up. Starts small, on the model for clearly stated jobs.',
    tools: WORK_TOOLS,
    prompt: `${AGENT_HEAD}\nThis is a clearly stated job: do what the instructions say, in as few steps as it takes.`,
  },
  helper: { description: "A task's helper that builds a part beside others, on the task's own model.", tools: WORK_TOOLS.filter(one => one !== 'mcp__claudopus__update' && one !== 'mcp__claudopus__report'), prompt: AGENT_HEAD },
  reader: {
    description: "A task's helper that only searches and reads, and reports what it concluded.",
    tools: READ_TOOLS,
    prompt: `${AGENT_HEAD}\nYou only search and read: you change no file. Run only commands that read (git log, ls, a search). Report what you concluded and where, not the files themselves.`,
  },
  check: {
    description: 'A second agent that did not build the work, and looks for what is wrong with it before the person sees it.',
    tools: [...READ_TOOLS.filter(one => one !== 'SubagentHandback'), 'Agent', 'SendMessage', 'TaskStop', 'Monitor', 'mcp__claudopus__todo', 'mcp__claudopus__note', 'mcp__claudopus__ask', 'SubagentHandback'],
    prompt: `${AGENT_HEAD}\nYou check work someone else built: look for what is wrong with it, from the change itself (the diff) and the pictures you are given, which you look at. You fix nothing. Report each fault you find with where it is and why it is wrong, most serious first, and say plainly what you did not check.`,
  },
} as const
type Kind = keyof typeof KINDS
const KIND_OF = (type: string): Kind | undefined => {
  const name = /^claudopus:(\w+)$/.exec(type)?.[1]
  return name && name in KINDS ? (name as Kind) : undefined
}
// Registered as the session starts; a failure is logged, and the chat's rules still name `general-purpose` for what needs everything
const registerKinds = async ($: EngineInterface) => {
  for (const [name, kind] of Object.entries(KINDS))
    await $.agent
      .register({ name, description: kind.description, prompt: kind.prompt, tools: kind.tools })
      .then(r => log($, `agent kind ${(r as { agent?: string }).agent ?? name} registered`))
      .catch(err => log($, `agent kind ${name} not registered: ${String(err)}`))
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
  // claudopus:task, on the model the chat names)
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
// What the chat's own command may not be: a file read or search, which the chat does with Read, Grep and Glob, one that names a saved
// paste (the agent that needs it reads it), and a runner of the mod's (an admin command, a key, a release), which a task runs
// The shape each of these passes in, told with a refusal of one that does not
const CHAT_SHAPES: Record<string, string> = {
  start: 'On Windows, a `start ""` the chat runs itself shows a page of a local server (http://localhost:3000), a folder, or a file that is only looked at (a picture, a PDF, a page, a text, a video), as `explorer.exe` does a folder or `explorer.exe /select,<file>` a file in Explorer; sent with `run_in_background: true`.',
  open: 'An `open` the chat runs itself shows a page of a local server (http://localhost:3000), a folder, or a file that is only looked at (a picture, a PDF, a page, a text, a video), optionally in a named browser or viewer (`-a Vivaldi`), or shows a file in the Finder with `-R`; sent with `run_in_background: true`.',
  curl: 'A `curl` the chat runs itself starts with -q (so it reads no curlrc) and is a plain GET or HEAD of a local address (localhost, 127.0.0.1, [::1]), its body printed or sent to /dev/null, never to a file: flags -s -S -f -I -i -k -v, -o /dev/null, -w with a format, -m; no -L, -X, -H, -d, -F, -T or -O; sent with `run_in_background: true`.',
  preview_start: "The browser pane's `preview_start` runs in the chat only with a `url` of a local address (http://localhost:3000); one that starts a server by its name is a task's.",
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
  if (!isOneCommand(command) || RUNNER_NAMED.test(command) || /claudopus\/p\W?stes|\bpastes\b/.test(command)) return false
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
  'Not run: the chat runs only a single command with nothing joined to it (no `&&`, `;`, `|`, `>`, `$( )` or backticks), and only one that changes no file: a push, a fetch, a look with git or gh (`git -C <folder> log` for a topic\'s repo or a folder in the chat\'s), an `open` of a file or page, or a `curl` status check of a local server, sent with `run_in_background: true`. Start a task for anything else.'
// The chat's own commands under way, by their background id: when each started and what it was
const chatCommands = new Map<string, { at: number; command: string; description: string }>()
// The background id a command sent to the background answers with, as the engine writes it
const backgroundIdOf = (result: unknown): string => {
  const r = result as { backgroundTaskId?: unknown } | undefined
  if (typeof r?.backgroundTaskId === 'string') return r.backgroundTaskId
  return /\bID:\s*([\w-]+)/.exec(typeof result === 'string' ? result : JSON.stringify(result ?? ''))?.[1] ?? ''
}
// Started by the chat: in the background, stopped by Claudopus at its limit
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
    const lines = hidden === undefined ? ["(withheld: Claudopus couldn't check them for saved keys)"] : [String(JSON.parse(hidden))]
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
// The reports Claudopus took at a task's hand-back that the chat has not been given, for the tasks a notice names (or all), each
// once: marked given, so a later notice of the same end repeats nothing (quietNotices). `plain`: the chat's reply to them when each
// is a short result with no file or picture to send, which is passed on as it came: Claudopus gives it itself, with no model, at once, and the
// line for the question it leaves under it (30 Nov: the question stood on the card well before the chat's model had retold it).
// `isSent`: for Claudopus's own line (resultSoon), whose turn marks them given; a line on its way holds its results (resultsOnWay)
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
// The parts of their results tasks handed in while at work that the chat has not been given, each once, the oldest first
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

// A line Claudopus writes in a card's log: what became of something the person pressed there. It is Claudopus's, never the task's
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
