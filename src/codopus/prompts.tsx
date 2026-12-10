// The app's own prompts: a chat stopped on "Allow Claude to run this command?" shows amber in every panel

// ---- The app's own prompts: a chat stopped on "Allow Claude to run this command?" shows amber in every panel ----
// The engine raises PermissionRequest as it puts a prompt to the person, and says nothing of the answer but a refusal: an allowed
// call just runs and ends. So a prompt goes when its call ends (refused, interrupted or run), when the terminal draws its running
// pill, or, for a command, as soon as a process running it is seen on this Mac. A prompt to allow a call is also answered by a press
// on its card: the engine runs its PermissionRequest hooks beside its own box, and the first answer, the box's or the hook's, stands
type Waiting = Prompt & { tool: string; agent: string; snippet: string; seen?: number; isTold?: boolean; input?: Record<string, string> }
let waiting: Waiting[] = []
// The tool calls whose permission check asked, newest last, so the prompt that follows is known by its call's id: the one of the same
// loop, tool and input, else the newest of the same loop and tool
type AskedCall = { agent: string; tool: string; input: string; id: string }
let asked: AskedCall[] = []
const inputKey = (input: unknown) => JSON.stringify(input ?? null).slice(0, 2000)
const askedFor = (agent: string | undefined, tool: string, input: unknown) => {
  const same = asked.filter(one => one.agent === (agent ?? '') && one.tool === tool)
  const one = same.find(other => other.input === inputKey(input)) ?? same.at(-1)
  if (one) asked = asked.filter(other => other !== one)
  return one?.id
}
// What the prompt asks, in plain words and never a tool's own name: one line that asks it, what it is for in the task's own words,
// and exactly what (the command, the message, the page), shown whole. A message names the task it goes to, by its card
type Asks = Pick<Prompt, 'text' | 'kind' | 'about' | 'detail'>
const promptOf = (tool: string, input: unknown, list: Todo[]): Asks =>
  promptWords(tool, input, id => {
    if (!id) return 'another task'
    if (id === 'main' || id === 'parent') return 'its chat'
    const card = list.find(one => one.id === id) ?? list.find(one => id.startsWith(one.id))
    return card ? `the task “${titleOf(card)}”` : 'another task'
  })
// The start of a command up to its first quote, `$` or line break, as a running shell shows it whatever the quoting
const snippetOf = (tool: string, input: unknown) => {
  if (tool !== 'Bash') return ''
  const head = (String((input as { command?: unknown } | undefined)?.command ?? '').split(/['"\\\n$`]/)[0] ?? '').trimEnd()
  return head.trim().length >= 4 ? head.slice(0, 80) : ''
}
// How many of Claude's shells on this Mac run a command that starts so (the Bash tool runs it as `eval '<command>'`): counted as its
// prompt opens, so only one more than then is this call's
// (not on Windows, where Git's ps never shows a command line: there a prompt goes as its call ends)
const running = async ($: EngineInterface) => {
  if (isWindows) return undefined
  const r = await runOn($, ['ps', '-ww', '-x', '-o', 'args='], { timeoutMs: 5000 })
  return r.exitCode === 0 ? r.stdout.split('\n') : undefined
}
const countOf = (lines: string[], snippet: string) => lines.filter(line => line.includes(`eval '${snippet}`)).length
const opened = async ($: EngineInterface, agent: string | undefined, tool: string, input: unknown) => {
  const at = await nowOf($)
  const id = askedFor(agent, tool, input) ?? `pr-${at}-${Math.random().toString(36).slice(2, 8)}`
  const list = await read($, todos)
  const card = agent !== undefined ? list.find(one => one.id === topOf(list, agent)) : undefined
  const strings = Object.fromEntries(Object.entries(input && typeof input === 'object' ? input : {}).filter(([, value]) => typeof value === 'string')) as Record<string, string>
  const one: Waiting = { id, ...promptOf(tool, input, list), ...(card ? { title: titleOf(card), card: card.id } : {}), at, tool, agent: agent ?? '', snippet: snippetOf(tool, input), input: strings }
  waiting = [...waiting.filter(other => other.id !== id), one]
  redraw($)
  void shareMine($).catch(() => undefined)
  // The count to start from is taken beside the prompt, never in its way
  if (one.snippet)
    void running($)
      .then(lines => void (lines && (waiting = waiting.map(other => (other.id === id ? { ...other, seen: countOf(lines, one.snippet) } : other)))))
      .catch(() => undefined)
  return id
}
// The app says a prompt is still waiting (its own "needs your permission", a few seconds on): it is told aloud once, as an ask is.
// A prompt answered before that is never told
const tellWaiting = async ($: EngineInterface) => {
  const due = waiting.filter(one => !one.isTold)
  if (!due.length) return
  waiting = waiting.map(one => ({ ...one, isTold: true }))
  const { title } = await read($, me)
  const chat = title.trim() || cwd.split('/').filter(Boolean).pop() || 'A chat'
  for (const one of due) await aloud($, 'prompt', `${one.title ?? chat} has a question for you`, one.text, `prompt-${one.id}`).catch(err => log($, `prompt not told: ${String(err)}`))
}
// The prompt of a call goes as its call ends or is seen running: by its id, else the oldest one of the same loop and tool whose id
// was not known. A wait for its press ends with it (promptWaits)
const settle = ($: EngineInterface, id: string, agent?: string, tool?: string, args?: Record<string, unknown>) => {
  const byTool = (one: Waiting) => one.id.startsWith('pr-') && one.tool === tool && one.agent === (agent ?? '')
  // The same call as the prompt asked about: every word it asked with is the call's own
  const isSameCall = (one: Waiting) => Boolean(args) && Object.keys(one.input ?? {}).length > 0 && Object.entries(one.input ?? {}).every(([key, value]) => args?.[key] === value)
  const gone = waiting.find(one => one.id === id) ?? (tool ? (waiting.find(one => byTool(one) && isSameCall(one)) ?? waiting.find(byTool)) : undefined)
  if (!gone) return
  waiting = waiting.filter(one => one !== gone)
  promptWaits.get(gone.id)?.(undefined)
  redraw($)
  void shareMine($).catch(() => undefined)
}
// The mod's own message to a task. It goes out only from inside one of the mod's hooks: Claude Code marks whatever a mod's code
// starts with that code's place, and from a timer or a button's own handler, with no hook around it, every hook of the mod is left
// out for the whole run the message starts, so a task started so runs unseen (18 Nov). A press's answer is sent from the press's own
// hook (tabs.tsx). One sent from anywhere else waits here for the next hook that may send it (sendHeld), and never goes from a timer
type SendResult = Awaited<ReturnType<EngineInterface['session']['send']>>
type OwnMessage = { to: { agentId: string }; text: string }
const IN_HOOK = 'CODOPUS_IN_HOOK'
// Asked of the engine itself: the mod's own hook answers this name (promptHooks), and the engine leaves that hook out exactly
// where it would leave the mod's hooks out of a task started from here
const isInHook = async ($: EngineInterface) => (await $.env.get('CODOPUS_IN_HOOK').catch(() => undefined)) === 'hook'
type HeldSend = { message: OwnMessage; isStill?: () => Promise<boolean>; resolve: (r: SendResult) => void; reject: (err: unknown) => void; result?: Promise<SendResult> }
const heldSends: HeldSend[] = []
const sendOwnNow = async ($: EngineInterface, message: OwnMessage) => {
  const since = await nowOf($)
  try {
    return await $.session.send(message)
  } finally {
    ownSent($, since)
  }
}
// `isLater`: asked from a hook the task it starts must keep (a tool call's), it waits for the next hook that may send it, as one
// asked from no hook does
const sendOwn = async ($: EngineInterface, message: OwnMessage, isStill?: () => Promise<boolean>, isLater = false): Promise<SendResult> => {
  if (!isLater && (await isInHook($))) return sendOwnNow($, message)
  // (the same words for the same task wait once: a look that comes round again while they wait joins them)
  const same = heldSends.find(one => one.message.to.agentId === message.to.agentId && one.message.text === message.text)
  if (same?.result) return same.result
  const one: HeldSend = { message, isStill, resolve: () => undefined, reject: () => undefined }
  one.result = new Promise<SendResult>((resolve, reject) => ((one.resolve = resolve), (one.reject = reject)))
  heldSends.push(one)
  redraw($)
  void log($, `a message for ${message.to.agentId} waits for a hook of the mod: sent from here, the task would run unseen by Codopus`)
  return one.result
}
// (never to a task the person stopped while it waited, nor one no longer wanted)
const sendOne = async ($: EngineInterface, { message, isStill, resolve, reject }: HeldSend, text = message.text) => {
  const id = message.to.agentId
  if (stoppedHere.has(id) || isHeld((await read($, todos)).find(card => card.id === id))) return resolve({ isDelivered: false, reason: 'the person stopped it meanwhile' } as SendResult)
  if (isStill && !(await isStill().catch(() => false))) return resolve({ isDelivered: false, reason: 'no longer wanted by the time it could be sent' } as SendResult)
  await sendOwnNow($, { ...message, text }).then(resolve, reject)
}
// Sends what waits, from inside the hook that calls it: a drawing of the bar or the panel, a press, a reply, a change in how full
// the chat is, and a hook kept only for this before each tool call (promptHooks). Never from a tool call's hook, nor from the hooks that hear a turn end or a message come:
// the engine leaves the hook a message is sent from out of the run it starts, and a task must keep those
let isSendingHeld = false
const sendHeld = async ($: EngineInterface) => {
  if (!heldSends.length || isSendingHeld) return
  isSendingHeld = true
  try {
    if (!(await isInHook($)) || (await isReplaced($))) return
    // (a sender told how its message went may send its next, as a row of tasks started again one after another: that goes from
    // this hook too, so the hook stays a moment for it)
    for (let idle = 0; idle < 4; idle += 1) {
      for (let one = heldSends.shift(); one; one = heldSends.shift()) {
        idle = 0
        await sendOne($, one)
        await log($, `the message that waited for ${one.message.to.agentId} went from a hook: its task runs where Codopus sees it`)
      }
      await $.clock.now().catch(() => undefined)
    }
  } finally {
    isSendingHeld = false
  }
}
const ownSent = ($: EngineInterface, since: number) => {
  const own = waiting.filter(one => one.id.startsWith('toolu_plugin_') && OWN_CALLS.includes(one.tool) && one.at >= since)
  if (!own.length) return
  waiting = waiting.filter(one => !own.includes(one))
  redraw($)
  void shareMine($).catch(() => undefined)
}
// A command allowed starts at once: a process on this Mac running it ends its prompt before the command itself ends
let isLooking = false
const lookForStarted = async ($: EngineInterface) => {
  const ranFrom = runFrom()
  try {
  const sought = waiting.filter(one => one.snippet && one.seen !== undefined)
  if (!sought.length || isLooking) return
  isLooking = true
  try {
    const lines = await running($)
    if (!lines) return
    for (const one of sought) if (countOf(lines, one.snippet) > (one.seen ?? 0)) settle($, one.id)
  } finally {
    isLooking = false
  }
  } finally {
    runTo('lookForStarted', ranFrom)
  }
}

// What each held prompt's wait ends with: Allow or Don't allow pressed on its block, or nothing as its call ended first
const promptWaits = new Map<string, (said: 'yes' | 'no' | undefined) => void>()
const promptHeld = new Set<string>()
// The longest a prompt waits for a press: past it the hook hands the prompt back to whatever else answers it
const HOLD_LONGEST = 10 * 60_000
const markHeld = ($: EngineInterface, id: string, isHeld: boolean) => {
  waiting = waiting.map(one => (one.id !== id ? one : isHeld ? { ...one, isHeld: true } : (({ isHeld: _held, ...rest }) => rest)(one)))
  redraw($)
  void shareMine($).catch(() => undefined)
}
// Holds the prompt until a press on its block, its call ends (Claude Code's own box was answered), the engine gives up on the hook,
// or this copy of the mod is replaced. The wait is a promise the press resolves, as the admin gate's is (heldStep keeps the hook's
// own clock stopped meanwhile). Its buttons show only while it is held
const holdPrompt = async ($: EngineInterface, next: { signal?: AbortSignal; budget?: { remainingMs: number } }, id: string): Promise<'yes' | 'no' | undefined> => {
  promptHeld.add(id)
  markHeld($, id, true)
  let isOver = false
  let said: 'yes' | 'no' | undefined
  let end: (said: 'yes' | 'no' | undefined) => void = () => undefined
  const pressed = new Promise<'yes' | 'no' | undefined>(resolve => (end = one => ((isOver = true), (said = one), resolve(one))))
  promptWaits.set(id, end)
  const stop = () => end(undefined)
  next.signal?.addEventListener('abort', stop, { once: true })
  whenLeft.add(stop)
  $.clock.after(HOLD_LONGEST, stop)
  try {
    while (!isOver) {
      if (!waiting.some(one => one.id === id) || next.signal?.aborted || (next.budget?.remainingMs ?? Infinity) < 1500 || (await isReplaced($))) break
      await Promise.race([pressed, heldStep($)])
    }
  } finally {
    whenLeft.delete(stop)
    promptHeld.delete(id)
    if (promptWaits.get(id) === end) promptWaits.delete(id)
    if (waiting.some(one => one.id === id)) markHeld($, id, false)
  }
  return said
}
// A press on Allow or Don't allow on its block in this chat's own panel, the only answer the mod gives: the block goes in the
// press's own drawing, one grey line says what was pressed, and the wait for it ends at once. Only the first press counts
const answerPrompt = ($: EngineInterface, id: string, said: 'yes' | 'no') => {
  presses += 1
  const end = promptWaits.get(id)
  const one = waiting.find(other => other.id === id)
  if (!promptHeld.has(id) || !end || !one) return false
  promptWaits.delete(id)
  waiting = waiting.filter(other => other !== one)
  pressedLine($, one.card ?? '', said === 'yes' ? ALLOW : DONT_ALLOW)
  end(said)
  redraw($)
  void shareMine($).catch(() => undefined)
  return true
}

// Work an allowed Agent call started: its prompt was answered, so it leaves the amber and its buttons go
const agentStarted = ($: EngineInterface, toolUseId: string | undefined) => {
  if (toolUseId && waiting.some(one => one.id === toolUseId)) settle($, toolUseId)
}

// ---- A command Claude Code blocked a background task from running, with no prompt for the person ----
// A background task or helper has no box of the app's own: Claude Code's auto mode, its safety checks, or a call that needs a person
// in a run nobody can be asked in refuse the call outright, and no PermissionRequest is raised for it (16 Nov: 47 refusals that
// way, none put to the person). A command so blocked is asked on its task's card as any permission is: Allow runs that very
// command once, as the person's own (runit.tsx), and Don't allow leaves it. Codopus never lets the refused call itself through.
// A blocked call that is no command the person could run leaves nothing to decide, so nothing waits for them: the task was told
// by Claude Code and carries on without it. Only a file change in a folder outside the chat's asks, as a line typed in the chat
// lets it through (refusedOutside)
// (refusalOf: plain.ts)
const refusedByClaudeCode = async ($: EngineInterface, agent: string, tool: string, call: Record<string, unknown>, r: Parameters<typeof refusalOf>[0]) => {
  const refusal = refusalOf(r)
  if (!refusal || !dir || isOff) return
  const list = await read($, todos)
  const top = list.find(one => one.id === topOf(list, agent))
  const own = list.find(one => one.id === agent)
  if (!top || top.chat) return
  // Only a command, short enough to read, shown whole: what the person's press would run (runit.tsx)
  const runnable = runnableOf(tool, call)
  // Aimed at a folder outside the chat's: that is why it was blocked, and the card says so
  const outside = await outsideFolder($, tool, call)
  if (outside) await log($, `refusal of ${tool} for ${agent} in ${outside}, outside the chat's folders (${cwd})`)
  if (!runnable && connectorRuleOf(tool)) return void (await refusedConnector($, agent, top.id, own, tool, call, refusal.reason))
  if (!runnable && outside && CHANGE_TOOLS.includes(tool)) return void (await refusedOutside($, agent, top.id, own, String(call.file_path ?? call.notebook_path ?? ''), outside))
  if (!runnable) return void (await log($, `refusal of ${tool} for ${agent}: nothing the person could run, so nothing is asked`))
  // One the person has just confirmed on its card is run at once on that press, with no second card (gateConfirm)
  const confirmed = confirmedCalls.get(String(call.tool_use_id ?? ''))
  if (confirmed) return void (await runConfirmed($, top, agent, runnable, confirmed))
  const isRelease = releaseCalls(runnable.command, pluginRoot($), runnable.cwd).length > 0
  // What it does in plain words, then where and why, the command itself folded under them (8 Dec: an Allow that showed only a command)
  const at = await nowOf($)
  // The question is the act in the task's own words where it gave plain ones: "May I approve 78 cash-outs in Clipify's admin, $1,796.84
  // in total?" (10 Dec, the person: "It should say, "May I do this?" and then I should see exactly what it wants")
  const act = isRelease ? '' : plainAct(runnable.description)
  // Presses on its own screen are named as the screen reads them, the last with a picture of it marked (10 Dec: "should I click the
  // button to accept the terms? ... Maybe also show an image of the thing that needs to be clicked"); a command of other verbs too
  // is no press alone, and is asked by its words
  const onScreen = isRelease ? [] : screenCalls(runnable.command)
  const presses = onScreen.length && onScreen.length <= 4 && onScreen.every(one => one.verb === 'click') ? onScreen : []
  const aims: Aim[] = []
  for (const press of presses) {
    const aimed = await runOn($, [`${pluginRoot($)}/bin/screen`, press.name, 'aim', 'click', ...press.args], { timeoutMs: 20_000 }).catch(() => undefined)
    const aim = aimed?.exitCode === 0 ? aimOf(aimed.stdout) : undefined
    if (aim?.button) aims.push(aim)
  }
  const pictured = presses.at(-1)
  const last = aims.at(-1)
  const picture = pictured && last?.box ? await screenPicture($, pictured.name, `${agent}-${at}`, last.box) : ''
  const pressed = blockedPress(aims, Boolean(picture), act)
  const step = ((own ?? top).items ?? []).find(item => item.state === 'doing')?.text ?? ''
  const told = pressed || act ? undefined : await $.model.complete({ model: NAMING_MODEL, system: PLAIN_SYSTEM, prompt: plainPrompt(runnable.command, runnable.description, refusal.reason, step), maxTokens: 300, effort: 'low', timeoutMs: 20_000 }).catch(() => undefined)
  const plain = pressed ?? (act ? { ask: mayAsk(act), lines: [] } : undefined) ?? (told?.isAnswered ? plainLines(told.text) : undefined) ?? plainFallback(runnable.description)
  const details = [...plain.lines, isRelease ? RELEASE_SECOND_PRESS : BLOCKED_WHY, own?.parentId ? `A helper of this task wanted it: “${titleOf(own)}”.` : '', outside ? OUTSIDE_COMMAND(shortPath(cwd, 80), shortPath(outside, 80), outside) : ''].filter(Boolean).join('\n\n')
  const asked = isRelease ? BLOCKED_RELEASE_ASK : plain.ask
  // Beside any question waiting on the person, which it never replaces; only the same command already waiting for its Allow is not
  // put up twice
  let isPut = false
  await change($, agent, one => ((isPut = !asksOf(one).some(ask => ask.refused && ask.copy === runnable.command && !ask.replied)), isPut ? withAsks(one, [...asksOf(one), { text: asked, details, copy: runnable.command, isCommand: true, cwd: runnable.cwd, from: agent, at, refused: true, ...(picture ? { pictures: [picture] } : {}) }]) : one))
  if (!isPut) return void (await log($, `refusal of ${tool} for ${agent} not put on its card: the same command waits on it already`))
  await offerRun($, top.id, agent, at, runnable)
  await log($, `refusal of ${tool} for ${agent} put to the person on its card`)
  const card = (await read($, todos)).find(one => one.id === top.id)
  if (card) await askAloud($, card, asked).catch(err => log($, `ask not told: ${String(err)}`))
  if (card) await askInChat($, card).catch(err => log($, `ask not shown in the chat: ${String(err)}`))
}
// Whether a refused call of a task's is one its card asks the person for (refusedByClaudeCode), told to the task with Claude Code's
// own refusal so it waits for the answer (BLOCKED_ON_CARD): Claude Code's words are kept whole, the line added after them
const blockedTold = async ($: EngineInterface, agent: string, tool: string, call: Record<string, unknown>, r: ToolCallResult | undefined): Promise<ToolCallResult | undefined> => {
  if (!r || !dir || isOff || !refusalOf(r as never) || !runnableOf(tool, call) || confirmedCalls.has(String(call.tool_use_id ?? ''))) return r
  const list = await read($, todos)
  const top = list.find(one => one.id === topOf(list, agent))
  if (!top || top.chat) return r
  const told = named(BLOCKED_ON_CARD)
  if (typeof r.deny === 'string') return { deny: `${r.deny}\n\n${told}` } as ToolCallResult
  return r.isError ? ({ ...r, context: [...(r.context ?? []), told] } as ToolCallResult) : r
}
const TRY_AGAIN = 'Try again'
const connectorRuleOf = (tool: string) => (/^mcp__[A-Za-z0-9_-]+__[A-Za-z0-9_-]+$/.test(tool) && !tool.startsWith('mcp__codopus__') ? tool : '')
const refusedConnector = async ($: EngineInterface, agent: string, top: string, own: Todo | undefined, tool: string, call: Record<string, unknown>, reason: string) => {
  const rule = connectorRuleOf(tool)
  const name = rule.split('__').slice(2).join('__').replace(/_/g, ' ')
  const input = connectorInput(call)
  const home = dir.replace(/\/\.claude\/c(?:laud|od)opus$/, '')
  // (on Windows a command for Git Bash, which the person copies, as no Terminal opens there)
  const command = `${isWindows ? 'bash ' : ''}${zshQuoted(`${pluginRoot($)}/bin/allow-tool`)} ${rule}`
  const details = [
    `It wanted to ${name}${input ? `: ${input}` : '.'}`,
    `${reason ? `Blocked as “${reason}”. ` : ''}Claude Code never counts a yes on this card or in the chat as yours for this: only your own Claude Code settings let it through.`,
    `${isWindows ? 'Copy the command, paste it in Git Bash and press Return' : 'Open in Terminal and press Return'}: it adds ${rule} to your Claude Code settings, so your tasks may do this from now on, and nothing else. Then press ${TRY_AGAIN}.`,
    own?.parentId ? `A helper of this task wanted it: “${titleOf(own)}”.` : '',
  ].filter(Boolean).join('\n\n')
  const at = await nowOf($)
  let isPut = false
  await change($, agent, one => ((isPut = !asksOf(one).some(ask => ask.rule === rule)), isPut ? withAsks(one, [...asksOf(one), { text: CONNECTOR_ASK, details, copy: command, ...(isWindows ? {} : { isCommand: true }), cwd: home, choices: [TRY_AGAIN, DONT_ALLOW], from: agent, at, rule }]) : one))
  if (!isPut) return void (await log($, `refusal of ${tool} for ${agent} not put on its card: the same action waits on it already`))
  await log($, `refusal of ${tool} for ${agent} put to the person on its card, with the rule that lets it through`)
  const card = (await read($, todos)).find(one => one.id === top)
  if (card) await askAloud($, card, CONNECTOR_ASK).catch(err => log($, `ask not told: ${String(err)}`))
  if (card) await askInChat($, card).catch(err => log($, `ask not shown in the chat: ${String(err)}`))
}
// ---- A call Claude Code blocked in a folder outside the chat's (hooks/outside.ts) ----
// The folder it was aimed at, where that is outside the chat's: the repo that holds it, found a few folders up, else its own
// (a file's, for a file); '' for none
const outsideFolder = async ($: EngineInterface, tool: string, call: Record<string, unknown>) => {
  const home = dir.replace(/\/\.claude\/c(?:laud|od)opus$/, '')
  const aim = refusedAim(tool, call, cwd, home)
  if (!aim) return ''
  const settings = [`${claudeDir || `${home}/.claude`}/settings.json`, `${cwd}/.claude/settings.json`, `${cwd}/.claude/settings.local.json`]
  const added = await Promise.all(settings.map(path => $.fs.read(path).then(text => addedFolders(text, cwd, home), () => [])))
  if (!isOutsideAll(aim, [cwd, ...added.flat(), dir], isWindows)) return ''
  const own = tool === 'Bash' ? aim : aim.replace(/\/[^/]*$/, '') || '/'
  for (let at = own, up = 0; up < 6 && at.split('/').filter(Boolean).length > 1 && at !== home; up++, at = at.replace(/\/[^/]*$/, ''))
    if (await $.fs.exists(`${at}/.git`).catch(() => false)) return isInFolder(cwd, at, isWindows) ? own : at
  return own
}
// A file change there has no command to run: the card asks once per task and folder whether the chat may work there, with the
// line to type in the chat
const refusedOutside = async ($: EngineInterface, agent: string, top: string, own: Todo | undefined, path: string, folder: string) => {
  const rule = `${FOLDER_RULE}${folder}`
  const text = FOLDER_ASK(shortPath(folder, 80))
  const details = [...FOLDER_DETAILS(shortPath(cwd, 80), shortPath(folder, 80), path.split('/').pop() ?? '', TRY_AGAIN), own?.parentId ? `A helper of this task wanted it: “${titleOf(own)}”.` : ''].filter(Boolean).join('\n\n')
  const at = await nowOf($)
  const list = await read($, todos)
  const isAsked = (one: Todo) => asksOf(one).some(ask => ask.rule === rule)
  let isPut = !list.some(one => (one.id === top || topOf(list, one.id) === top) && isAsked(one))
  if (isPut) await change($, agent, one => ((isPut = !isAsked(one)), isPut ? withAsks(one, [...asksOf(one), { text, details, copy: `/add-dir ${folder}`, choices: [TRY_AGAIN, DONT_ALLOW], from: agent, at, rule }]) : one))
  if (!isPut) return void (await log($, `refusal of a change in ${folder} for ${agent} not put on its card: the same folder waits on it already`))
  await log($, `refusal of a change in ${folder} for ${agent} put to the person on its card, with the line that adds the folder to the chat`)
  const card = (await read($, todos)).find(one => one.id === top)
  if (card) await askAloud($, card, text).catch(err => log($, `ask not told: ${String(err)}`))
  if (card) await askInChat($, card).catch(err => log($, `ask not shown in the chat: ${String(err)}`))
}

// What the task is told of the person's answer to it
const CONNECTOR_ANSWERED = (rule: string, said: string, isReply: boolean) =>
  rule.startsWith(FOLDER_RULE)
    ? FOLDER_ANSWERED(rule.slice(FOLDER_RULE.length), said, isReply, who(true), TRY_AGAIN, DONT_ALLOW)
    : isReply
    ? `${who(true)} replied, in their own words, when asked to let your tasks use ${rule}, which Claude Code refused you: ${said}\nWords do not let it through: only the rule in their Claude Code settings does, which the command on your card adds. If they say they added it, call it once more exactly as before; otherwise answer with the \`ask\` tool, or carry on without it.`
    : said === TRY_AGAIN
      ? `${who(true)} pressed "${TRY_AGAIN}" after being shown the command that adds ${rule} to their Claude Code settings. Call it once more now, exactly as before. If Claude Code refuses it again, your card asks again: do not ask in words or reach its result another way.`
      : `${who(true)} pressed "${DONT_ALLOW}" when asked to let your tasks use ${rule}, which Claude Code refused you. Do not do it or reach its result another way. Carry on without it, and say in your report what was left out.`

// What the task is told of the person's answer to that card: what was refused stays refused
// Allow pressed on a card whose command Codopus no longer keeps (runit.tsx, runIt): nothing ran, and the same command tried again
// is refused again and asked afresh, on a card whose Allow runs it
// What the task is told of the person's words on that card: the command waits there for their press, and words run nothing
const OWN_CALLS = ['SendMessage', 'TaskStop']
const isOwnCall = (next: { origin?: { plugin?: string } }) => next.origin?.plugin === 'codopus'

const promptHooks = (on: On) => {
  // Answers only where the mod's hooks run for what its code starts here (isInHook)
  on('env.get', ($, e, next) => ((e as unknown as { name?: string }).name === IN_HOOK ? ({ value: 'hook' } as never) : next(e)))
  // A hook that does nothing else, before each tool call of the chat's or of any task's: what waits to start a task again goes from
  // here while anything is at work, and the task it starts loses no hook it needs, as the engine leaves out of its run only the
  // hook the message was sent from (sendHeld)
  on('classic.PreToolUse', async ($, e, next) => {
    if (heldSends.length) await sendHeld($).catch(err => log($, `message not sent: ${String(err)}`))
    return next(e)
  })

  // A prompt the app is about to put to the person shows amber in every panel. The mod answers only two kinds itself: its own messages
  // and Stops below, and a prompt the person answers with Yes or No on its card in this chat's own panel (PermissionRequest). A
  // settings hook that answered it put nothing to the person
  on('tool.check', async ($, e, next) => {
    // The mod's own calls carry out what the person already chose: their reply passed on to work, a Stop they pressed. The engine
    // would put each to them again as "Allow SendMessage", a prompt that says nothing of what it is, and no hook of the mod sees that
    // call end, so it never left the panel. Only these two tools, and only the mod's own calls of them, are allowed here
    const r = await next(e)
    // Only an ask becomes an allow: a rule or hook of the person's that refuses it still does
    if (r.decision === 'ask' && OWN_CALLS.includes(e.tool) && e.tool_use_id && isOwnCall(next as { origin?: { plugin?: string } })) return { ...r, decision: 'allow' }
    if (r.decision === 'ask' && e.tool_use_id && e.approver) {
      asked = [...asked.filter(one => one.id !== e.tool_use_id), { agent: e.agentId ?? '', tool: e.tool, input: inputKey(e.input), id: e.tool_use_id }].slice(-50)
    }
    return r
  })
  on('classic.PermissionRequest', async ($, e, next) => {
    const id = dir && !isEnded ? await opened($, e.agent_id, e.tool_name, e.tool_input).catch(err => (void log($, `prompt not shown: ${String(err)}`), '')) : ''
    const r = await next(e)
    if (id && r?.decision) {
      settle($, id)
      return r
    }
    // A call to allow waits for a press on its card while the person can see one; a question or a plan is the person's own box's
    const one = waiting.find(other => other.id === id)
    if (!one || one.kind !== 'allow' || !(await $.session.surfaces().catch(() => [])).length) return r
    const said = await holdPrompt($, next, id)
    if (!said) return r
    if (said === 'yes') return { ...r, decision: { behavior: 'allow' } }
    // No from the chat's own thread stops its turn, as the box's No does; Claude is told, and continues without it
    return { ...r, decision: { behavior: 'deny', message: one.agent ? PRESSED_NO_WORK : PRESSED_NO, ...(one.agent ? {} : { interrupt: true }) } }
  })
  on('classic.Notification', async ($, e, next) => {
    if (e.notification_type === 'permission_prompt' && waiting.length) await tellWaiting($).catch(err => log($, `prompt not told: ${String(err)}`))
    return next(e)
  })
  // It goes as its call ends (refused, interrupted, or allowed and run: the main tool.call hook below), or as the terminal draws its
  // running pill
  on('ui.render', { component: 'ToolProgress' }, async ($, e, next) => {
    const id = e.props.tool_use_id
    if (waiting.some(one => one.id === id)) void Promise.resolve().then(() => settle($, id))
    return next(e)
  })

}

