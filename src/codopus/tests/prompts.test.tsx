// Claude Code's own prompts and the commands it blocked, each asked as one Permission block

const AMBER = '#E5A50A'
// (a blocked command no model put into a question asks in the card's own plain words)
const BLOCKED = 'May I count the lines?'
const BLOCKED_WHY = "Claude Code's safety check stops me from doing this by myself, so I ask you. Allow does exactly this, once, and I carry on from there."
type PromptPane = { findAll: (q: { type: string }) => Promise<readonly { key: string | undefined; text?: unknown; props: Record<string, unknown> }[]> }
// Allow or Don't allow on this chat's own prompt: its key is prompt-this-<the prompt's id>-yes|no-<the count of presses>
const promptButton = async (pane: PromptPane, said: 'yes' | 'no') => (await pane.findAll({ type: 'Button' })).find(one => new RegExp(`^prompt-this-.+-${said}-\\d+$`).test(one.key ?? ''))
const textsOf = async (pane: PromptPane) => (await pane.findAll({ type: 'Text' })).map(one => String(one.text ?? ''))
const labelsOf = async (pane: PromptPane) => (await pane.findAll({ type: 'Button' })).map(one => String(one.props.label ?? ''))
// The grey lines that say what was pressed, each with how it is drawn
const pressedLines = async (pane: PromptPane) => (await pane.findAll({ type: 'Text' })).filter(one => String(one.text ?? '').startsWith('✓ You pressed'))
// A blocked command's block still on a1's card: its question not dim, or its Allow or Don't allow (a press leaves the question as a
// dim row over the line of the press)
const blockWaits = async (pane: PromptPane) => (await pane.findAll({ type: 'Text' })).some(one => /^May I /.test(String(one.text)) && !one.props.dimColor) || (await pane.findAll({ type: 'Button' })).some(one => /^ask-a1-(allow|deny)-/.test(one.key ?? ''))
// A held call's answer, which must come with the press alone: no second let go by wake(), no move of the clock
const answered = async <T,>(call: Promise<T>) => Promise.race([call, new Promise<'still held'>(resolve => setTimeout(() => resolve('still held'), 10_000))])

test("this chat waiting on Claude Code's own prompt is listed with its prompt, and idle chats beside it are not", async ($, on) => {
  const { files, clock } = world(on)
  files.set(`${MEMORY}/config.json`, JSON.stringify({ macs: ['sam@m4.local'] }))
  const idle = JSON.stringify({ chat: 'chat-q', title: 'Quiet one', folder: '/x', host: '', at: NOW, cards: [] })
  files.set('ssh:fetch', `${NOW / 1000}\n---claudopus-live---\n${idle}\n`)
  await $.session.start(start)
  void $.classic.PermissionRequest({ tool_name: 'Bash', tool_input: { command: 'rm -rf build', description: 'Clear the build folder' } } as never)
  await clock.advance(10_000)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  expect(await until(async () => list.find({ type: 'Text', text: 'Run this command?' }))).toBeDefined()
  expect(await list.find({ type: 'Markdown', text: 'Clear the build folder' })).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Quiet one' })).toBeUndefined()
  expect(await keyed(list, 'quiet-fold')).toBeUndefined()
  await $.tool.call({ tool: 'Bash', command: 'rm -rf build', description: 'Clear the build folder' } as never)
  await list.unmount()
})

test("a prompt for a task's call is a Permission block on that task's card, amber and counted once, in its file with only what the others may read, said aloud once, and gone as the call ends; the chat's own question is at the top as this chat's", async ($, on) => {
  const { files, clock, notified } = world(on)
  await $.session.start(start)
  await $.prompt.submit({ text: 'clean up the build', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Clean the build', prompt: 'clean up the build' } as never)
  // The task's call raises Claude Code's prompt: the mod holds it for a press, and answered in Claude Code's own box it passes on untouched
  const asked = $.classic.PermissionRequest({ tool_name: 'Bash', tool_input: { command: 'rm -rf build', description: 'Clear the build folder' }, agent_id: 'a1' } as never)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  // The one block: its kind, the question in amber and bold, what it is for, the command whole, Allow and Don't allow
  const question = await until(async () => list.find({ type: 'Text', text: 'Run this command?' }))
  expect([question?.props.color, question?.props.bold]).toEqual([AMBER, true])
  expect(await list.find({ type: 'Text', text: 'Permission' })).toBeDefined()
  expect(await list.find({ type: 'Markdown', text: 'Clear the build folder' })).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'rm -rf build' })).toBeDefined()
  expect([(await until(async () => promptButton(list, 'yes')))?.props.label, (await promptButton(list, 'no'))?.props.label]).toEqual(['Allow', "Don't allow"])
  // Nothing sends the person elsewhere to answer it, and none of the old words is left
  expect((await textsOf(list)).filter(one => /box at the bottom of this chat|^Needs your permission$|^Yes: |^No: /.test(one))).toEqual([])
  expect((await labelsOf(list)).filter(one => /^(Yes|No|Allow once|Deny|Run it)$/.test(one))).toEqual([])
  // On the card of the task whose command raised it, under its title: never a block of its own above the cards, nor named as the chat's
  const texts = await textsOf(list)
  expect(texts.indexOf('Clean the build')).toBeGreaterThan(-1)
  expect(texts.indexOf('Clean the build')).toBeLessThan(texts.indexOf('Run this command?'))
  expect(texts.filter(one => one === 'Clean the build')).toHaveLength(1)
  expect(texts.filter(one => one === 'Run this command?')).toHaveLength(1)
  expect(texts.filter(one => one.startsWith('Permission ·'))).toEqual([])
  // That card waits for the person: its edge is amber, and the head line counts it once
  expect(await until(async () => list.find({ type: 'Text', text: /^1 waiting/ }))).toBeDefined()
  expect((await list.findAll({ type: 'Box' })).filter(one => !one.key?.startsWith('outline-') && one.props.backgroundColor === AMBER)).toHaveLength(1)
  // The others see it in this chat's file, with the task it came from and nothing of the call beyond what the block shows
  await clock.advance(1000)
  const shared = () => JSON.parse(files.get(`${MEMORY}/live/engine-id.json`) ?? '{}') as { prompts?: Record<string, unknown>[]; answeredPrompts?: unknown }
  expect(shared().prompts).toEqual([{ id: expect.any(String), text: 'Run this command?', title: 'Clean the build', at: expect.any(Number), kind: 'allow', about: 'Clear the build folder', detail: 'rm -rf build', isHeld: true }])
  // Not told before the app itself says the prompt is still waiting; then told once, as a question is
  await clock.advance(5000)
  expect(notified.filter(line => line.includes('has a question for you'))).toEqual([])
  await $.classic.Notification({ message: 'Claude needs your permission', notification_type: 'permission_prompt' } as never)
  await $.classic.Notification({ message: 'Claude needs your permission', notification_type: 'permission_prompt' } as never)
  expect(notified.filter(line => line.includes('has a question for you'))).toEqual(['Clean the build has a question for you | Run this command?'])
  // Answered in Claude Code's own box, the call runs and ends: the held request gives no answer of the mod's, and the block goes,
  // here and in the file, with nothing said of a press nobody made
  await $.tool.call({ tool: 'Bash', command: 'rm -rf build', description: 'Clear the build folder', agentId: 'a1' } as never)
  expect(((await answered(asked)) as { decision?: unknown } | undefined)?.decision).toBeUndefined()
  expect(await until(async () => ((await list.find({ type: 'Text', text: 'Run this command?' })) ? undefined : true))).toBe(true)
  expect(await promptButton(list, 'yes')).toBeUndefined()
  expect((await textsOf(list)).filter(one => /^✓ You pressed|You allowed it|You said no/.test(one))).toEqual([])
  expect(await until(async () => ((await list.find({ type: 'Text', text: /\d waiting/ })) ? undefined : true))).toBe(true)
  await clock.advance(1000)
  expect([shared().prompts, shared().answeredPrompts]).toEqual([undefined, undefined])
  // The chat's own question is answered in Claude Code's box: at the top as this chat's, with where to answer and nothing to press;
  // answered at once, it is not told
  await $.classic.PermissionRequest({ tool_name: 'AskUserQuestion', tool_input: { questions: [{ question: 'Which colour for the nose?' }] } } as never)
  expect(await until(async () => list.find({ type: 'Text', text: 'Which colour for the nose?' }))).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Question · This chat' })).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Pick your answer in the box at the bottom of this chat.' })).toBeDefined()
  await $.tool.call({ tool: 'AskUserQuestion', questions: [{ question: 'Which colour for the nose?' }] } as never)
  await $.classic.Notification({ message: 'Claude needs your permission', notification_type: 'permission_prompt' } as never)
  expect(notified.filter(line => line.includes('has a question for you'))).toHaveLength(1)
  await list.unmount()
})

test('a command allowed leaves the panel as soon as it is seen running, before it ends; a prompt a settings hook answered never shows', async ($, on) => {
  const { files, clock } = world(on)
  await $.session.start(start)
  // The same command already running elsewhere, as in a terminal, says nothing of this call
  files.set('ps:running', "python3 scripts/count_lines.py --all\n/bin/zsh -c source snap && eval 'python3 scripts/count_lines.py --all' < /dev/null\n")
  const asked = $.classic.PermissionRequest({ tool_name: 'Bash', tool_input: { command: 'python3 scripts/count_lines.py --all', description: 'Count the lines' } } as never)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  expect(await until(async () => list.find({ type: 'Text', text: 'Run this command?' }))).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Permission · This chat' })).toBeDefined()
  await clock.advance(2000)
  expect(await list.find({ type: 'Text', text: 'Run this command?' })).toBeDefined()
  files.set('ps:running', "python3 scripts/count_lines.py --all\n/bin/zsh -c source snap && eval 'python3 scripts/count_lines.py --all' < /dev/null\n/bin/zsh -c source snap && eval 'python3 scripts/count_lines.py --all' < /dev/null\n")
  await clock.advance(2000)
  // Seen running, it was allowed in Claude Code's own box: the block goes, the held request gives no answer of the mod's, and
  // nothing says a press was made here
  expect(await until(async () => ((await list.find({ type: 'Text', text: 'Run this command?' })) ? undefined : true))).toBe(true)
  expect(((await answered(asked)) as { decision?: unknown } | undefined)?.decision).toBeUndefined()
  expect((await textsOf(list)).filter(one => /^✓ You pressed|You allowed it/.test(one))).toEqual([])
  // Beneath the mod, a settings hook answers the request: no prompt is put to the person, and none shows
  files.set('settings:allow', '1')
  await $.classic.PermissionRequest({ tool_name: 'Write', tool_input: { file_path: '/repo/notes.md', content: 'x' } } as never)
  await clock.advance(1000)
  expect(await list.find({ type: 'Text', text: 'Write the file notes.md?' })).toBeUndefined()
  await list.unmount()
})

test("another chat's open prompt shows amber with that chat's name and nothing to allow it with, before the chats that only work; on this Mac a press opens that chat, on another Mac it says where", async ($, on) => {
  const { files, clock, shown } = world(on)
  files.set(`${MEMORY}/config.json`, JSON.stringify({ macs: ['sam@m4.local'] }))
  const asks = 'Run this command?'
  const waiting = (at: number, chat: string, title: string, link: string) => JSON.stringify({ chat, title, folder: '/Users/sam/GitHub', host: '', at, cards: [], prompts: [{ id: 'toolu_1', text: asks, title: 'Interesting facts', kind: 'allow', about: 'Cross-repo duplicate files', at, isHeld: true }], link })
  // One M4 chat with Remote Control on, which opens here; one with only the app's own id there, which does not
  const remote = JSON.stringify({ ...JSON.parse(waiting(NOW, 'chat-rc', 'M4 Remote', '')), link: { bridge: 'session_01M4Remote', app: 'local_m4-rc' } })
  files.set('ssh:fetch', `${NOW / 1000}\n---claudopus-live---\n${waiting(NOW, 'chat-m4', 'M4 GitHub', 'claude://code/continue?session=local_m4')}\n---claudopus-live---\n${remote}\n`)
  await $.session.start(start)
  files.set(`${MEMORY}/live/chat-b.json`, otherChat(NOW))
  // A chat of this Mac with no work but an open prompt is listed; a link that is not the app's own is dropped
  files.set(`${MEMORY}/live/chat-w.json`, waiting(NOW, 'chat-w', 'Web chat', 'claude://code/continue?session=local_ab-12'))
  files.set(`${MEMORY}/live/chat-x.json`, waiting(NOW, 'chat-x', 'Odd chat', 'https://example.com'))
  await clock.advance(10_000)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  // Each says whose it is and where it is answered: in that chat, named, on its Mac
  expect(await until(async () => list.find({ type: 'Text', text: 'Answer it in the chat “M4 GitHub”, on m4.' }))).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Answer it in the chat “M4 Remote”, which runs on m4.' })).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Answer it in the chat “Web chat”.' })).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Answer it in the chat “Odd chat”.' })).toBeDefined()
  expect((await textsOf(list)).filter(one => one === 'Permission · Interesting facts')).toHaveLength(4)
  // What waits on the person comes before the chat that only works
  const bold = (await list.findAll({ type: 'Text' })).filter(one => one.props.bold)
  const questions = bold.filter(one => one.text === asks)
  expect(questions.map(one => one.props.color)).toEqual([AMBER, AMBER, AMBER, AMBER])
  expect(bold.map(one => one.text).lastIndexOf(asks)).toBeLessThan(bold.map(one => one.text).indexOf('Billing page'))
  // No press here answers another chat's prompt: no Allow, no Don't allow
  expect((await labelsOf(list)).filter(one => /^(Allow|Don't allow|Yes|No)$/.test(one))).toEqual([])
  expect((await list.findAll({ type: 'Button' })).filter(one => /^prompt-.*-(yes|no)-\d+$/.test(one.key ?? ''))).toEqual([])
  // Open chat: the M4 chat with Remote Control, by its Remote Control id, and the chat of this Mac with the app's link; the M4 chat
  // with only the app's own id there says where to answer instead
  const opens = (await list.findAll({ type: 'Button' })).filter(one => one.props.label === 'Open chat')
  expect(opens).toHaveLength(2)
  await list.press({ key: opens.find(one => String(one.key).includes('chat-rc'))?.key ?? '' })
  expect(await until(async () => shown.find(argv => argv[1]?.startsWith('claude://')))).toEqual(['open', 'claude://code/session_01M4Remote'])
  await list.press({ key: (await list.findAll({ type: 'Button' })).find(one => one.props.label === 'Open chat' && String(one.key).includes('chat-w'))?.key ?? '' })
  expect(await until(async () => shown.find(argv => argv[1]?.includes('local_ab-12')))).toEqual(['open', 'claude://code/continue?session=local_ab-12'])
  // Answered there, its file no longer carries it, and its block leaves; with nothing going on, its chat is named no more
  files.set(`${MEMORY}/live/chat-w.json`, JSON.stringify({ chat: 'chat-w', title: 'Web chat', folder: '/Users/sam/GitHub', host: '', at: NOW + 11_000, cards: [] }))
  await clock.advance(5000)
  expect(await until(async () => ((await list.findAll({ type: 'Button' })).some(one => one.props.label === 'Open chat' && String(one.key).includes('chat-w')) ? undefined : true))).toBe(true)
  expect((await textsOf(list)).filter(one => one.includes('Web chat'))).toEqual([])
  await list.unmount()
})

test("a message the chat passes to a task is asked with that task's name and the message whole, never a tool's own name; answered in Claude Code's own box, refused, allowed or interrupted, its block goes as the call ends with nothing said of a press", async ($, on) => {
  const { files } = world(on)
  await $.session.start(start)
  await $.prompt.submit({ text: 'fix the cards', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Fix the panel cards', prompt: 'fix the cards' } as never)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  const message = 'Send this message to the task “Fix the panel cards”?'
  const gone = async (text: string) => until(async () => ((await list.find({ type: 'Text', text })) ? undefined : true))
  const first = $.classic.PermissionRequest({ tool_name: 'SendMessage', tool_input: { to: 'a1', message: 'Make the buttons bigger too' } } as never)
  expect(await until(async () => list.find({ type: 'Text', text: message }))).toBeDefined()
  // The chat's own call: at the top as this chat's, the message whole in the block
  expect(await list.find({ type: 'Text', text: 'Permission · This chat' })).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Make the buttons bigger too' })).toBeDefined()
  expect([(await promptButton(list, 'yes'))?.props.label, (await promptButton(list, 'no'))?.props.label]).toEqual(['Allow', "Don't allow"])
  // No tool's own name anywhere on it
  expect((await textsOf(list)).some(one => one.includes('SendMessage'))).toBe(false)
  // How each answer given in Claude Code's own box ends: the block goes, the held request passes on with no answer of the mod's
  for (const [tool, input, laid, asks, agent] of [
    ['SendMessage', { to: 'a1', message: 'Make the buttons bigger too' }, 'refuse', message, undefined],
    ['SendMessage', { to: 'a1', message: 'One more thing' }, '', message, undefined],
    ['Bash', { command: 'make clean', description: 'Clean up' }, 'interrupt', 'Run this command?', 'a1'],
  ] as const) {
    const held = tool === 'SendMessage' && laid === 'refuse' ? first : $.classic.PermissionRequest({ tool_name: tool, tool_input: input, ...(agent ? { agent_id: agent } : {}) } as never)
    expect(await until(async () => list.find({ type: 'Text', text: asks }))).toBeDefined()
    if (laid) files.set(laid, tool)
    await $.tool.call({ tool, ...input, ...(agent ? { agentId: agent } : {}) } as never)
    if (laid) files.delete(laid)
    expect([tool, laid, ((await answered(held)) as { decision?: unknown } | undefined)?.decision]).toEqual([tool, laid, undefined])
    expect(await gone(asks)).toBe(true)
    expect((await textsOf(list)).filter(one => /^✓ You pressed|You allowed it|You said no|It ended before you answered/.test(one))).toEqual([])
  }
  await list.unmount()
})

test("another chat's prompt shows with its task's name, or with none as that chat's own, never as this chat's; an answer an older version's file still lists is not shown", async ($, on) => {
  const { files, clock } = world(on)
  await $.session.start(start)
  files.set(`${MEMORY}/live/chat-o.json`, JSON.stringify({ chat: 'chat-o', title: 'Other chat', folder: '/x', host: '', at: NOW, cards: [], prompts: [{ id: 'toolu_9', text: 'Run this command?', kind: 'allow', about: 'Count files', at: NOW }, { id: 'toolu_7', text: 'Open a web page on example.com?', title: 'Tidy', kind: 'allow', at: NOW + 1 }], answeredPrompts: [{ id: 'toolu_8', text: 'Send this message to the task “Tidy”?', title: 'Tidy', kind: 'allow', answered: 'yes', done: 'it was sent', at: NOW, endedAt: NOW }] }))
  await clock.advance(5000)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  expect(await until(async () => list.find({ type: 'Text', text: 'Run this command?' }))).toBeDefined()
  expect(await list.find({ type: 'Markdown', text: 'Count files' })).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Open a web page on example.com?' })).toBeDefined()
  const texts = await textsOf(list)
  expect(texts.filter(one => /^Permission/.test(one))).toEqual(['Permission', 'Permission · Tidy'])
  expect(texts.filter(one => one === 'Answer it in the chat “Other chat”.')).toHaveLength(2)
  expect(texts.filter(one => /Send this message|You allowed it|it was sent/.test(one))).toEqual([])
  await list.unmount()
})

test("Allow on a prompt's block allows the call as Claude Code's own box would, on the press alone: the block goes at once and one grey line says what was pressed", async ($, on) => {
  const { clock } = world(on)
  await $.session.start(start)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  const asked = $.classic.PermissionRequest({ tool_name: 'Bash', tool_input: { command: 'npm test', description: 'Run the tests' } } as never)
  const key = String((await until(async () => promptButton(list, 'yes')))?.key)
  // Pressed twice at once, as a double click: one answer. The held request ends with the press, with no second gone by
  await Promise.all([list.press({ key }), list.press({ key }).catch(() => undefined)])
  expect(((await answered(asked)) as { decision?: unknown }).decision).toEqual({ behavior: 'allow' })
  expect(await until(async () => ((await promptButton(list, 'yes')) ? undefined : true))).toBe(true)
  expect(await list.find({ type: 'Text', text: 'Run this command?' })).toBeUndefined()
  // One grey line, where the block was: no box, no colour, nothing of what the call then does
  const lines = await until(async () => ((await pressedLines(list)).length ? pressedLines(list) : undefined))
  expect(lines?.map(one => [one.text, one.props.dimColor, one.props.color])).toEqual([['✓ You pressed “Allow”', true, undefined]])
  // The call runs and ends: nothing more is said of it
  await $.tool.call({ tool: 'Bash', command: 'npm test', description: 'Run the tests' } as never)
  await clock.advance(1000)
  expect((await pressedLines(list)).map(one => one.text)).toEqual(['✓ You pressed “Allow”'])
  expect((await textsOf(list)).filter(one => /You allowed it|it ran|running now/.test(one))).toEqual([])
  expect((await list.findAll({ type: 'Text' })).filter(one => one.props.color === '#26A269' || one.props.color === AMBER).map(one => one.text)).toEqual([])
  // The chat's own prompt to start a task, allowed: the task takes its card, and nothing on that card waits for the person
  const input = { description: 'Show scan numbers', prompt: 'show the scan numbers', run_in_background: true }
  const started = $.classic.PermissionRequest({ tool_name: 'Agent', tool_input: input } as never)
  expect(await until(async () => list.find({ type: 'Text', text: 'Start the task “Show scan numbers”?' }))).toBeDefined()
  await list.press({ key: String((await until(async () => promptButton(list, 'yes')))?.key) })
  expect(((await answered(started)) as { decision?: unknown }).decision).toEqual({ behavior: 'allow' })
  await $.tool.call({ tool: 'Agent', ...input } as never)
  await $.agent.spawn({ ...spawn, description: 'Show scan numbers', prompt: 'show the scan numbers' } as never)
  await clock.advance(1000)
  expect(await until(async () => list.find({ type: 'Text', text: 'Show scan numbers' }))).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Start the task “Show scan numbers”?' })).toBeUndefined()
  expect(await list.find({ type: 'Text', text: /\d waiting/ })).toBeUndefined()
  expect(await promptButton(list, 'yes')).toBeUndefined()
  await list.unmount()
})

test("Don't allow on a prompt's block refuses the call on the press alone: the chat's own turn stops, and a task is told and carries on; one grey line says it, at the top for the chat's and on the task's card for its own", async ($, on) => {
  world(on)
  await $.session.start(start)
  await $.prompt.submit({ text: 'tidy up', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Tidy the repo', prompt: 'tidy up' } as never)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  const said = "✓ You pressed “Don't allow”"
  const own = $.classic.PermissionRequest({ tool_name: 'Bash', tool_input: { command: 'rm -rf dist', description: 'Delete the build' } } as never)
  await list.press({ key: String((await until(async () => promptButton(list, 'no')))?.key) })
  expect(((await answered(own)) as { decision?: unknown }).decision).toEqual({ behavior: 'deny', message: expect.stringContaining("pressed Don't allow"), interrupt: true })
  expect(await until(async () => ((await promptButton(list, 'no')) ? undefined : true))).toBe(true)
  expect((await until(async () => ((await pressedLines(list)).length ? pressedLines(list) : undefined)))?.map(one => [one.text, one.props.dimColor])).toEqual([[said, true]])
  // The chat's own line is above the cards; the task's own comes on its card, under its title
  const before = await textsOf(list)
  expect(before.indexOf(said)).toBeLessThan(before.indexOf('Tidy the repo'))
  const work = $.classic.PermissionRequest({ tool_name: 'Bash', tool_input: { command: 'git clean -fd', description: 'Clean the tree' }, agent_id: 'a1' } as never)
  expect(await until(async () => list.find({ type: 'Markdown', text: 'Clean the tree' }))).toBeDefined()
  await list.press({ key: String((await until(async () => promptButton(list, 'no')))?.key) })
  const decision = ((await answered(work)) as { decision?: { behavior?: string; interrupt?: unknown; message?: string } }).decision
  expect([decision?.behavior, decision?.interrupt]).toEqual(['deny', undefined])
  expect(decision?.message).toContain('continue without it')
  expect(await until(async () => ((await pressedLines(list)).length === 2 ? true : undefined))).toBe(true)
  const after = await textsOf(list)
  expect(after.lastIndexOf(said)).toBeGreaterThan(after.indexOf('Tidy the repo'))
  expect(await list.find({ type: 'Text', text: 'Run this command?' })).toBeUndefined()
  expect(after.filter(one => /You said no|told Claude|waiting for what you say next/.test(one))).toEqual([])
  await list.unmount()
})

test("Claude Code's own question or plan has nothing to press on its block: it says where to answer it", async ($, on) => {
  world(on)
  await $.session.start(start)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  for (const [tool, input, asks, where] of [
    ['AskUserQuestion', { questions: [{ question: 'Which colour?' }] }, 'Which colour?', 'Pick your answer in the box at the bottom of this chat.'],
    ['ExitPlanMode', { plan: 'First the nose, then the ears.' }, 'Approve this plan?', 'Answer it in the box at the bottom of this chat.'],
  ] as const) {
    // (not held: the request passes on at once, for Claude Code's own box)
    const r = await answered($.classic.PermissionRequest({ tool_name: tool, tool_input: input } as never))
    expect([tool, (r as { decision?: unknown } | undefined)?.decision]).toEqual([tool, undefined])
    expect(await until(async () => list.find({ type: 'Text', text: asks }))).toBeDefined()
    expect(await list.find({ type: 'Text', text: 'Question · This chat' })).toBeDefined()
    expect(await list.find({ type: 'Text', text: where })).toBeDefined()
    expect((await list.findAll({ type: 'Button' })).filter(one => String(one.key ?? '').startsWith('prompt-'))).toEqual([])
    await $.tool.call({ tool, ...input } as never)
    expect(await until(async () => ((await list.find({ type: 'Text', text: asks })) ? undefined : true))).toBe(true)
  }
  await list.unmount()
})

test("another chat's held prompt has no Allow or Don't allow here, only where to answer it; an answer a file leaves for this chat's own prompt answers nothing", async ($, on) => {
  const { files, clock, wake } = world(on)
  await $.session.start(start)
  files.set(`${MEMORY}/live/chat-o.json`, JSON.stringify({ chat: 'chat-o', title: 'Other chat', folder: '/x', host: '', at: NOW, cards: [], prompts: [{ id: 'toolu_9', text: 'Run this command?', kind: 'allow', about: 'Count files', at: NOW, isHeld: true }] }))
  await clock.advance(5000)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  expect(await until(async () => list.find({ type: 'Markdown', text: 'Count files' }))).toBeDefined()
  expect((await list.findAll({ type: 'Button' })).filter(one => String(one.key ?? '').startsWith('prompt-'))).toEqual([])
  expect(await list.find({ type: 'Text', text: 'Answer it in the chat “Other chat”.' })).toBeDefined()
  // This chat's own prompt: an Allow left in a file, as another chat or another Mac could leave one, does not answer it
  let settled = false
  const asked = $.classic.PermissionRequest({ tool_name: 'Bash', tool_input: { command: 'make', description: 'Build it' } } as never).then(r => ((settled = true), r))
  const allow = await until(async () => promptButton(list, 'yes'))
  const id = String(allow?.key ?? '').replace(/^prompt-this-/, '').replace(/-yes-\d+$/, '')
  expect(id).not.toBe('')
  for (const [n, choice] of ['yes', 'Allow', 'allow'].entries()) files.set(`${MEMORY}/live/answers/engine-id/${n}-a.json`, JSON.stringify({ card: `prompt:${id}`, choice, isReply: false, ask: 'Run this command?', askAt: NOW, at: NOW + 6000 }))
  await clock.advance(5000)
  wake()
  await clock.advance(1000)
  wake()
  expect(settled).toBe(false)
  expect([...files.keys()].filter(path => path.includes('/live/answers/engine-id/'))).toEqual([])
  expect((files.get(`${MEMORY}/log.md`) ?? '')).toContain('left in a file put away unread')
  // Its own Allow, pressed in this chat's panel, still answers it
  await list.press({ key: String((await promptButton(list, 'yes'))?.key) })
  expect(((await answered(asked)) as { decision?: unknown }).decision).toEqual({ behavior: 'allow' })
  await list.unmount()
})

test("a call Claude Code refuses a background task with no prompt, as auto mode does, asks nothing when it is no command the person could run: nothing waits on the card and the task is told nothing more; a failing call whose output only holds those words is no refusal; a change inside the chat's folder asks nothing either; a blocked command goes beside a question already on the card, never in its place, and the same command is not put up twice; Don't allow tells the task to carry on without it and never to reach it by other means, and pressed once the task has ended it does not start it again; and Codopus never lets the call through itself", async ($, on) => {
  const agents: Record<string, string> = { a1: 'running' }
  const ended = new Set<string>()
  const { files, clock, resumed, appended, pressRuns } = world(on, { agents, ended })
  // Beneath the mod the engine would put each of the checks below to its mode, which settles the ask; the refused calls are Claude
  // Code's own to refuse, with no prompt
  on('tool.check', (_, e, next) => (String((e as { tool_use_id?: unknown }).tool_use_id).startsWith('chk') ? ({ decision: 'ask' } as never) : next(e)))
  await $.session.start(start)
  await $.prompt.submit({ text: 'write the notes', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Write the notes', prompt: 'write the notes' } as never)
  const logLines = (words: string) => (files.get(`${MEMORY}/log.md`) ?? '').split('\n').filter(line => line.includes(words))
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  const mine = () => [...appended, ...resumed].filter(one => one.startsWith('a1: '))
  // A search that fails, whose output holds Claude Code's words, is no refusal
  files.set('fails', "notes.md: Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Unauthorized Access].")
  await $.tool.call({ tool: 'Bash', agentId: 'a1', command: 'grep -r denied notes.md # fails', tool_use_id: 'g1' } as never)
  await clock.advance(1000)
  expect(logLines('refusal of ')).toEqual([])
  // A change to a file Claude Code refused: there is nothing the person could run, so nothing is asked of them. The card is not
  // amber, nothing is counted as waiting, and the task hears only Claude Code's own refusal
  const call = { tool: 'Edit', agentId: 'a1', file_path: '/repo/notes.md', old_string: 'old line', new_string: 'new line' }
  files.set('auto-refuse', 'Edit')
  await $.tool.call({ ...call, tool_use_id: 'e1' } as never)
  files.delete('auto-refuse')
  await clock.advance(1000)
  expect(await until(async () => (logLines('refusal of Edit for a1: nothing the person could run, so nothing is asked').length ? true : undefined))).toBe(true)
  expect(['its card is shown', Boolean(await until(async () => (await list.findAll({ type: 'Button' })).find(one => one.key === 'stop-a1')))]).toEqual(['its card is shown', true])
  const texts = await textsOf(list)
  expect(texts.filter(one => /Claude Code blocked|\d waiting|^Permission|^Question/.test(one))).toEqual([])
  expect((await list.findAll({ type: 'Box' })).filter(one => one.props.backgroundColor === AMBER)).toEqual([])
  expect((await labelsOf(list)).filter(one => /^(Allow|Don't allow)$|without it|another way|Leave it out/.test(one))).toEqual([])
  expect(logLines('put to the person on its card')).toEqual([])
  expect(mine()).toEqual([])
  const check = (id: string) => $.tool.check({ tool: 'Edit', input: { file_path: '/repo/notes.md', old_string: 'old line', new_string: 'new line' }, agentId: 'a1', tool_use_id: id } as never) as Promise<{ decision?: string }>
  expect((await check('chk-2')).decision).toBe('ask')
  // A command it blocked while the card asks the task's own question goes beside that question, which keeps its own button; the
  // same command blocked again while it waits is not put up a second time
  await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Which notes first?', choices: ['The old ones'] } as never)
  files.set('auto-refuse', 'Bash')
  await $.tool.call({ tool: 'Bash', agentId: 'a1', tool_use_id: 'b0', command: 'wc -l notes.md', description: 'Count the lines' } as never)
  await clock.advance(1000)
  expect(await until(async () => list.find({ type: 'Text', text: BLOCKED }))).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Which notes first?' })).toBeDefined()
  expect((await labelsOf(list)).filter(one => ['The old ones', 'Allow', "Don't allow"].includes(one))).toEqual(['The old ones', 'Allow', "Don't allow"])
  await $.tool.call({ tool: 'Bash', agentId: 'a1', tool_use_id: 'b0b', command: 'wc -l notes.md', description: 'Count the lines' } as never)
  await clock.advance(1000)
  expect(await until(async () => (logLines('not put on its card: the same command waits on it already').length ? true : undefined))).toBe(true)
  expect((await textsOf(list)).filter(one => one === BLOCKED)).toHaveLength(1)
  // Its empty question takes away only its own question: the permission and its key's box stay until the person answers them, and
  // the task is told so (2 Dec: a task took its key's box off the card, and the person saw an approval answer itself and ask again)
  await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1k', agentId: 'a1', text: 'You paste the notes token', key: 'NOTES_TOKEN', from: 'https://notes.example.com/tokens' } as never)
  expect(await until(async () => list.find({ type: 'Text', text: 'You paste the notes token' }))).toBeDefined()
  const cleared = await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: '' } as never)
  expect(String(cleared.result)).toContain("stays until the person answers it, and that answer comes to you as a message")
  const waiting = async () => (await labelsOf(list)).filter(one => ['The old ones', 'Allow', "Don't allow", "Don't give it"].includes(one))
  expect(await until(async () => ((await waiting()).includes('The old ones') ? undefined : waiting()))).toEqual(['Allow', "Don't allow", "Don't give it"])
  // (pressed once the card has stood still: its question went from above them a moment ago)
  await clock.advance(2000)
  await list.press({ key: (await list.findAll({ type: 'Button' })).find(b => b.props.label === "Don't give it")?.key ?? '' })
  expect(await until(async () => ((await labelsOf(list)).includes("Don't give it") ? undefined : true))).toBe(true)
  await clock.advance(2000)
  // A command it blocked with nothing asked on the card is asked; Don't allow tells the task, still at work, to carry on without
  // it, never to get there another way, and runs nothing
  const deny = async () => list.press({ key: (await until(async () => (await list.findAll({ type: 'Button' })).find(one => /^ask-a1-deny-/.test(one.key ?? ''))))?.key ?? '' })
  await deny()
  expect(await until(async () => ((await blockWaits(list)) ? undefined : true))).toBe(true)
  expect(pressRuns).toEqual([])
  const blocked = (await $.tool.call({ tool: 'Bash', agentId: 'a1', tool_use_id: 'b1', command: 'wc -l notes.md', description: 'Count the lines' } as never)) as { text?: string; result?: unknown; context?: string[] }
  await clock.advance(1000)
  // The task reads Claude Code's own refusal whole, and that its card asks the person, so it waits for the answer and never hands the
  // job back (10 Dec: Clipify's approvals, handed back as "left for you" a moment before the person's Allow)
  expect(String(blocked.result)).toContain('denied by the Claude Code auto mode classifier')
  expect((blocked.context ?? []).join('\n')).toContain("Codopus puts this very command on the person's card as a plain question")
  expect((blocked.context ?? []).join('\n')).toContain("don't hand in or leave the job to the person while it waits")
  expect(['asked for the command', Boolean(await until(async () => list.find({ type: 'Text', text: BLOCKED })))]).toEqual(['asked for the command', true])
  expect(logLines('put to the person on its card')).toHaveLength(2)
  // Words on it go to the task, which answers inside the same block; it stays, waiting for the press, and runs nothing
  const field = await until(async () => (await list.findAll({ type: 'Input' } as never)).find(one => (one.key ?? '').startsWith('ask-a1-words-field-')))
  await list.input({ key: field?.key ?? '', text: 'Why count them?' } as never)
  expect(await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes('about the command Claude Code refused you (wc -l notes.md)')))).toContain('“Why count them?”')
  // (nothing to press while the task answers the words: its answer brings Don't allow back)
  const hasDeny = async () => (await list.findAll({ type: 'Button' })).some(one => /^ask-a1-deny-/.test(one.key ?? ''))
  expect(await until(async () => ((await hasDeny()) ? undefined : true))).toBe(true)
  await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k3', agentId: 'a1', text: 'To size the notes before I split them.' } as never)
  expect(await until(async () => (await list.findAll({ type: 'Markdown' } as never)).map(one => String(one.props.text ?? '')).find(one => one.includes('**The answer:**')))).toContain('**You asked:** Why count them?\n\n**The answer:** To size the notes before I split them.')
  expect(await list.find({ type: 'Text', text: BLOCKED })).toBeDefined()
  expect(await hasDeny()).toBe(true)
  expect(pressRuns).toEqual([])
  await deny()
  const told = await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes("don't do it, nor reach its result another way")))
  expect(told).toContain(`pressed "Don't allow" on the command Claude Code refused you (wc -l notes.md)`)
  expect(told).toContain('Carry on without it, and say in your report what was left out.')
  expect(await until(async () => ((await blockWaits(list)) ? undefined : true))).toBe(true)
  expect((await pressedLines(list)).map(one => [one.text, one.props.dimColor])).toEqual([["✓ You pressed “Don't allow”", true]])
  // (its next step reads that, so nothing of the press is left to send it when it ends)
  await steps($, 1, 'm', 'a1')
  await clock.advance(1000)
  // Pressed once the task has ended, nothing starts it again
  await $.tool.call({ tool: 'Bash', agentId: 'a1', tool_use_id: 'b2', command: 'wc -c notes.md', description: 'Count the letters' } as never)
  files.delete('auto-refuse')
  await clock.advance(1000)
  expect(['asked again for the next command', Boolean(await until(async () => list.find({ type: 'Text', text: 'May I count the letters?' })))]).toEqual(['asked again for the next command', true])
  // Its hand-back is refused while that waits: it ends its step instead
  const early = (await $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h-early', agentId: 'a1', message: 'The notes are written; the count is left for you.' } as never)) as { deny?: string }
  expect(early.deny).toContain("Not handed in: a command Claude Code refused you waits for the person's answer on your card (\"wc -c notes.md\"). Don't hand the job back to them")
  expect(await blockWaits(list)).toBe(true)
  // Pressed once the task has ended its step, nothing starts it again
  agents.a1 = 'completed'
  ended.add('a1')
  await $.turn.complete({ answer: 'The notes are written, without the files Claude Code refused.', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a1' } as never)
  await clock.advance(1000)
  const before = appended.filter(one => one.startsWith('a1: ')).length
  await deny()
  await clock.advance(5000)
  expect(await until(async () => ((await blockWaits(list)) ? undefined : true))).toBe(true)
  expect([resumed.filter(one => one.startsWith('a1: ')), appended.filter(one => one.startsWith('a1: ')).length]).toEqual([[], before])
  expect(pressRuns).toEqual([])
  await list.unmount()
})

// 2 Dec: a task took its key's box off its card and a blocked command came up in its place; the person's press there answered it
test("a permission that comes up on a card a moment before a press, in the place of another block or on a card that had none, takes no press then: it runs nothing and says so, and runs on a press once it has stood still", async ($, on) => {
  const agents: Record<string, string> = { a1: 'running' }
  const { files, clock, pressRuns } = world(on, { agents, env: { CODOPUS_TIMING: 'test draws' } })
  await $.session.start(start)
  await $.prompt.submit({ text: 'write the notes', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Write the notes', prompt: 'write the notes' } as never)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  const refuse = async (id: string, command: string) => {
    files.set('auto-refuse', 'Bash')
    await $.tool.call({ tool: 'Bash', agentId: 'a1', tool_use_id: id, command, description: `Count the lines of ${command.split(' ').pop()}` } as never)
    files.delete('auto-refuse')
  }
  // (each block known by its question, the task's own words, which name the file: the command itself is folded)
  const allowOf = async (command: string) =>
    until(async () => ((await list.findAll({ type: 'Text' })).some(one => one.text === `May I count the lines of ${command.split(' ').pop()}?`) ? (await list.findAll({ type: 'Button' })).find(one => /^ask-a1-allow-/.test(one.key ?? '')) : undefined))
  const moved = 'This moved as you pressed, so nothing was sent. Press again.'
  const ran = () => pressRuns.filter(argv => argv[1] === 'start').map(argv => argv[2])
  // Beside the task's own question, which stays, one permission answered and another put up in its place
  await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Which notes first?', choices: ['The old ones'] } as never)
  await refuse('b1', 'wc -l notes-1.md')
  await clock.advance(3000)
  await list.press({ key: (await allowOf('wc -l notes-1.md'))?.key ?? '' })
  expect(await until(async () => (ran().length ? ran() : undefined))).toEqual(['wc -l notes-1.md'])
  await refuse('b2', 'wc -l notes-2.md')
  const second = await allowOf('wc -l notes-2.md')
  await list.press({ key: second?.key ?? '' })
  expect((await until(async () => list.find({ type: 'Text', text: moved })))?.props.color).toBe(AMBER)
  expect(ran()).toEqual(['wc -l notes-1.md'])
  await clock.advance(2000)
  await list.press({ key: (await allowOf('wc -l notes-2.md'))?.key ?? '' })
  expect(await until(async () => (ran().length === 2 ? ran() : undefined))).toEqual(['wc -l notes-1.md', 'wc -l notes-2.md'])
  // and on a card with nothing else waiting, as the box that was there went (its question pressed once the card stood still)
  await clock.advance(2000)
  await list.press({ key: (await list.findAll({ type: 'Button' })).find(b => b.props.label === 'The old ones')?.key ?? '' })
  expect(await until(async () => ((await labelsOf(list)).includes('The old ones') ? undefined : true))).toBe(true)
  await clock.advance(3000)
  await refuse('b3', 'wc -l notes-3.md')
  await list.press({ key: (await allowOf('wc -l notes-3.md'))?.key ?? '' })
  expect(await until(async () => list.find({ type: 'Text', text: moved }))).toBeDefined()
  expect(ran()).toHaveLength(2)
  await clock.advance(2000)
  await list.press({ key: (await allowOf('wc -l notes-3.md'))?.key ?? '' })
  expect(await until(async () => (ran().length === 3 ? ran().at(-1) : undefined))).toBe('wc -l notes-3.md')
  await list.unmount()
})

// 21 Nov: Supabase's confirm_cost, refused six times after Dima's yes on the card, and the card asked nothing of it
test("a connector's tool Claude Code refuses a task is asked on its card once, with the one command that lets it through (a rule in the person's own settings, run in their Terminal), Open in Terminal, Try again and Don't allow; Try again tells the task to call it once more, Don't allow to carry on without it; a file change blocked in a folder outside the chat's is asked so too, once per folder, with the line that adds it to the chat; Codopus never calls the tool, nor lets the call through itself", async ($, on) => {
  const agents: Record<string, string> = { a1: 'running' }
  const { files, clock, appended, pressRuns } = world(on, { agents })
  await $.session.start(start)
  await $.prompt.submit({ text: 'make the leaderboard', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Make the leaderboard', prompt: 'make the leaderboard' } as never)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  const TOOL = 'mcp__5a3e9d85-c502-4788-adea-8783a1c00ccc__confirm_cost'
  const ASK = 'Claude Code blocked this action. Let your tasks do it?'
  const refuse = async (id: string) => {
    files.set('auto-refuse', TOOL)
    const r = (await $.tool.call({ tool: TOOL, agentId: 'a1', tool_use_id: id, type: 'project', recurrence: 'monthly', amount: 10 } as never)) as { isError?: boolean }
    files.delete('auto-refuse')
    await clock.advance(1000)
    return r
  }
  // The call stays refused: Claude Code's refusal is what the task gets
  expect((await refuse('c1')).isError).toBe(true)
  expect(await until(async () => list.find({ type: 'Text', text: ASK }))).toBeDefined()
  const said = (await list.findAll({ type: 'Markdown' } as never)).map(one => String(one.props.text ?? '')).join('\n')
  expect(said).toContain('It wanted to confirm cost: {"type":"project","recurrence":"monthly","amount":10}')
  expect(said).toContain('Claude Code never counts a yes on this card or in the chat as yours for this')
  expect(said).toContain(`it adds ${TOOL} to your Claude Code settings`)
  const labels = (await list.findAll({ type: 'Button' })).filter(b => String(b.key ?? '').startsWith('ask-a1')).map(b => String(b.props.label))
  expect(labels.filter(one => ['Try again', "Don't allow", 'Copy', 'Open in Terminal'].includes(one)).sort()).toEqual(['Copy', "Don't allow", 'Open in Terminal', 'Try again'])
  // The command on it is the runner of the mod, at the person's terminal, with that one rule
  expect([...(await textsOf(list)), said].join('\n')).toContain(`/bin/allow-tool' ${TOOL}\nIt wanted to confirm cost`)
  expect((files.get(`${MEMORY}/log.md`) ?? '')).toContain(`refusal of ${TOOL} for a1 put to the person on its card, with the rule that lets it through`)
  // Try again: the task calls it once more, and is told not to ask in words
  await list.press({ key: (await list.findAll({ type: 'Button' })).find(b => b.props.label === 'Try again')?.key ?? '' })
  const told = await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes('pressed "Try again"')))
  expect(told).toContain(`after being shown the command that adds ${TOOL} to their Claude Code settings. Call it once more now, exactly as before.`)
  // Refused again (the rule is not in yet): asked again; Don't allow tells it to carry on without it
  await refuse('c2')
  expect(await until(async () => list.find({ type: 'Text', text: ASK }))).toBeDefined()
  await list.press({ key: (await list.findAll({ type: 'Button' })).find(b => String(b.key ?? '').startsWith('ask-a1-choice-1-'))?.key ?? '' })
  expect(await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes(`pressed "Don't allow" when asked to let your tasks use ${TOOL}`)))).toContain('Carry on without it')
  // A file change it blocked in a folder outside the chat's is asked once for that folder, with the line that adds the folder to
  // the chat, Try again and Don't allow, and told to the task as for a connector
  files.set('/home/sam/work/site/.git', '')
  const FOLDER = 'Claude Code blocked changes in ~/work/site. Let this chat work there?'
  const change = async (id: string, tool: string, file: string) => {
    files.set('auto-refuse', tool)
    await $.tool.call({ tool, agentId: 'a1', tool_use_id: id, file_path: file, ...(tool === 'Edit' ? { old_string: 'a', new_string: 'b' } : { content: 'b' }) } as never)
    files.delete('auto-refuse')
    await clock.advance(1000)
  }
  const log = () => files.get(`${MEMORY}/log.md`) ?? ''
  await change('f1', 'Edit', '/home/sam/work/site/src/app.ts')
  expect(await until(async () => list.find({ type: 'Text', text: FOLDER }))).toBeDefined()
  const about = (await list.findAll({ type: 'Markdown' } as never)).map(one => String(one.props.text ?? '')).join('\n')
  expect(about).toContain("This chat was opened in /repo, and ~/work/site is outside it, so Claude Code blocks the task's changes there.\n\nIt wanted to change app.ts.\n\nType the line below in the chat to let every task of this chat work there, then press Try again.")
  expect([...(await textsOf(list)), about].join('\n')).toContain('/add-dir /home/sam/work/site')
  const folderLabels = (await list.findAll({ type: 'Button' })).filter(b => String(b.key ?? '').startsWith('ask-a1')).map(b => String(b.props.label))
  expect(folderLabels.filter(one => ['Try again', "Don't allow", 'Copy', 'Open in Terminal'].includes(one)).sort()).toEqual(['Copy', "Don't allow", 'Try again'])
  expect(log()).toContain("refusal of Edit for a1 in /home/sam/work/site, outside the chat's folders (/repo)")
  await change('f2', 'Write', '/home/sam/work/site/README.md')
  expect(await until(async () => (log().includes('refusal of a change in /home/sam/work/site for a1 not put on its card: the same folder waits on it already') ? true : undefined))).toBe(true)
  expect((await textsOf(list)).filter(one => one === FOLDER)).toHaveLength(1)
  await list.press({ key: (await list.findAll({ type: 'Button' })).find(b => b.props.label === 'Try again')?.key ?? '' })
  expect(await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes('work in /home/sam/work/site. Make the same change again now, exactly as before.')))).toContain('pressed "Try again" after being shown the line that lets this chat\'s tasks work in')
  await change('f3', 'Edit', '/home/sam/work/site/src/app.ts')
  expect(await until(async () => list.find({ type: 'Text', text: FOLDER }))).toBeDefined()
  await list.press({ key: (await list.findAll({ type: 'Button' })).find(b => String(b.key ?? '').startsWith('ask-a1-choice-1-'))?.key ?? '' })
  expect(await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes('pressed "Don\'t allow" when asked to let this chat work in /home/sam/work/site')))).toContain("Don't change files there")
  // Nothing ran in the person's place
  expect(pressRuns).toEqual([])
  await list.unmount()
})

test("a command Claude Code blocked a task from running is asked on its card as a Permission block, the command whole with why and where it would run, Allow and Don't allow, with why where it ran in a folder outside the chat's; nothing runs but on that Allow (not Don't allow, not a task's own question with a button of that name, not waiting), and the press changes no permission; the press runs exactly that command once, as the person's, shows one grey line of the press and one quiet line while it runs, never the command again nor a drawing of the whole panel at each look at it (17 Nov, the box that flashed); its output is told to a task at a step; a task that ended its step while it runs stays at work, never Failed, and its end starts that task again with its output, from a hook of the mod's, never from a timer (25 Nov, the release that ran while its card said Failed); a long one is stopped at its limit, and Stop stops it", async ($, on) => {
  const agents: Record<string, string> = { a1: 'running' }
  // (its clock moves bare, with no hook of the mod after each move: nothing here may go from a timer)
  const ended = new Set<string>()
  // (a blocked command's plain words, as the small model gives them for the name servers' look-up)
  const PLAIN = 'Ask: Look up which servers answer for example.com?\nDoes: Reads the name servers of example.com and changes nothing.\nMoney: None'
  const ASKED = 'Look up which servers answer for example.com?'
  const { files, clock, resumed, appended, pressRuns } = world(on, { agents, unseen: [], ended, complete: e => (String((e as { prompt?: unknown }).prompt).includes('example.com @ns1') ? PLAIN : undefined) })
  on('tool.check', (_, e, next) => (String((e as { tool_use_id?: unknown }).tool_use_id).startsWith('chk') ? ({ decision: 'ask' } as never) : next(e)))
  const redraws = { count: 0 }
  on('ui.invalidate', (_, e, next) => ((redraws.count += 1), next(e)))
  // (the runs as this copy of Codopus reads them: those `hidden` it does not see, as a copy that read them before another kept one)
  const view: { hidden: string[] } = { hidden: [] }
  on('state.get', async (_, e, next) => {
    const r = (await next(e)) as { value?: { value?: unknown } } | undefined
    const kept = r?.value?.value as { value?: { command?: string }[] } | { command?: string }[] | undefined
    if ((e as { key?: string }).key !== 'runs' || !view.hidden.length || !kept) return r as never
    const shown = (list: { command?: string }[]) => list.filter(one => !view.hidden.includes(String(one.command)))
    return { ...r, value: { ...r?.value, value: Array.isArray(kept) ? shown(kept) : { ...kept, value: shown(kept.value ?? []) } } } as never
  })
  await $.session.start(start)
  await $.prompt.submit({ text: 'find the name servers', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Find the name servers', prompt: 'find the name servers' } as never)
  const refuse = async (id: string, more: Record<string, unknown>) => {
    files.delete('run:gone')
    files.set('auto-refuse', 'Bash')
    await $.tool.call({ tool: 'Bash', agentId: 'a1', tool_use_id: id, ...more } as never)
    files.delete('auto-refuse')
    await clock.advance(1000)
  }
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  // The buttons of the block and of the running command's line, by their keys (the card's own Stop is the task's)
  const mine = async () => (await list.findAll({ type: 'Button' })).filter(one => /^ask-a1-|^runs-a1-/.test(one.key ?? ''))
  const buttons = async () => (await mine()).map(one => String(one.props.label))
  const pressOn = async (part: string) => list.press({ key: (await until(async () => (await mine()).find(one => (one.key ?? '').includes(part))))?.key ?? '' })
  const stops = () => pressRuns.filter(argv => argv[1] === 'stop').length
  const plainOf = async () => (await list.findAll({ type: 'Markdown' })).map(one => String(one.props.text ?? '')).filter(one => one.startsWith('Reads the name servers'))
  const details = async () => (await list.findAll({ type: 'Markdown' })).map(one => String(one.props.text ?? ''))
  // Don't allow runs nothing, and tells the task to carry on without it
  await refuse('b00', { command: 'dig +short NS example.net', description: 'Look up the name servers' })
  expect(await until(async () => list.find({ type: 'Text', text: 'May I look up the name servers?' }))).toBeDefined()
  // (only its two buttons answer it: words typed on it go to the task and run nothing)
  expect(await buttons()).toEqual(['Allow', "Don't allow"])
  expect((await list.findAll({ type: 'Input' } as never)).map(one => one.props.placeholder)).toEqual(['Answer in words'])
  await pressOn('-deny-')
  expect(await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes("don't do it, nor reach its result another way")))).toBeDefined()
  expect(pressRuns).toEqual([])
  // Its Allow is there all the same when another copy of Codopus kept the command: one an update replaced, which saw the refusal
  // (27 Nov: a card came up 16 s after an update, and the new copy drew it with Don't allow alone). Pressed, it runs that command
  await refuse('b0x', { command: 'dig +short MX example.net', description: 'Look up the mail servers' })
  expect(await until(async () => list.find({ type: 'Text', text: 'May I look up the mail servers?' }))).toBeDefined()
  // (this copy reads the runs as it looks at the work every 20 s, before the other kept it; then draws afresh, past the calm 10 s)
  view.hidden = ['dig +short MX example.net']
  await clock.advance(21_000)
  view.hidden = []
  await clock.advance(12_000)
  expect(await until(async () => ((await buttons()).includes('Allow') ? buttons() : undefined))).toEqual(['Allow', "Don't allow"])
  await pressOn('-allow-')
  expect(await until(async () => (pressRuns.length ? pressRuns.map(argv => argv[2]) : undefined))).toEqual(['dig +short MX example.net'])
  files.set(String(pressRuns[0]?.[3]), 'mx.example.net.\nclaudopus-exit 0\n')
  await clock.advance(5000)
  expect(await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes('mx.example.net.')))).toBeDefined()
  await steps($, 1, 'mx', 'a1')
  pressRuns.length = 0
  // and when Codopus keeps it no more: Allow runs nothing, and the task is told to try the same command again for a card of its own
  await refuse('b0y', { command: 'dig +short TXT example.net', description: 'Look up the records' })
  view.hidden = ['dig +short TXT example.net']
  await clock.advance(21_000)
  expect(await until(async () => ((await buttons()).includes('Allow') ? buttons() : undefined))).toEqual(['Allow', "Don't allow"])
  await pressOn('-allow-')
  expect(await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes('(dig +short TXT example.net)') && one.includes('no longer keeps that command, so it did not run')))).toContain('run exactly the same command again')
  expect(pressRuns).toEqual([])
  await steps($, 1, 'txt', 'a1')
  view.hidden = []
  // A release Claude Code blocked came after the person's press that allowed it: its block says so, and why it needs this second press
  await refuse('b01', { command: 'cd /repo/wt && /plug/codopus/bin/release -m "Name servers"', description: 'Release the name servers' })
  expect(await until(async () => list.find({ type: 'Text', text: 'Claude Code blocked the release you allowed. Run it anyway?' }))).toBeDefined()
  expect((await details()).filter(one => one.includes('Your press allowed'))).toEqual([expect.stringContaining("Your press allowed this release, then Claude Code's own safety check stopped it. Claude Code lets a command it blocked run only on a press on that command, so it needs this second press.")])
  await pressOn('-deny-')
  expect(await until(async () => (appended.filter(one => one.startsWith('a1: ') && one.includes("don't do it, nor reach its result another way")).length === 2 ? true : undefined))).toBe(true)
  expect(pressRuns).toEqual([])
  // Blocked in a folder outside the chat's, its block says so and how to let tasks work there; in a folder the chat's settings
  // add, it says nothing of it
  files.set('/home/sam/work/site/.git', '')
  files.set('/repo/.claude/settings.local.json', JSON.stringify({ permissions: { additionalDirectories: ['~/shared'] } }))
  const OUTSIDE = 'This chat was opened in /repo, and ~/work/site is outside it, so Claude Code blocks what the task does there, one command at a time. To let tasks work there, type /add-dir /home/sam/work/site in the chat, or open a chat in ~/work/site or in a folder that holds both.'
  const denied = async (n: number) => until(async () => (appended.filter(one => one.startsWith('a1: ') && one.includes("don't do it, nor reach its result another way")).length === n ? true : undefined))
  await refuse('b02', { command: 'cd ~/work/site/src && git push', description: 'Push the site' })
  expect(await until(async () => (await details()).find(one => one.includes(OUTSIDE)))).toContain(OUTSIDE)
  expect(files.get(`${MEMORY}/log.md`) ?? '').toContain("refusal of Bash for a1 in /home/sam/work/site, outside the chat's folders (/repo)")
  await pressOn('-deny-')
  expect(await denied(3)).toBe(true)
  await refuse('b03', { command: 'git -C ~/shared/lib status', description: 'Look at the shared code' })
  expect(await until(async () => (await details()).find(one => one.includes(BLOCKED_WHY)))).not.toContain('is outside it')
  await pressOn('-deny-')
  expect(await denied(4)).toBe(true)
  // Nor does a task's own question with a button of that name, over the same command
  await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Shall I go on?', choices: ['Allow', 'Leave it'], copy: 'dig +short NS example.org' } as never)
  await pressOn('-choice-0-')
  await clock.advance(10_000)
  expect(pressRuns).toEqual([])
  await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: '' } as never)
  const command = "dig +short NS example.com @ns1.example.net | sort # it's the person's own"
  await refuse('b1', { command, description: 'dig NS' })
  // The block: a permission on the task's own card, amber, counted once, its question the act itself in plain words; and the two buttons
  const question = await until(async () => list.find({ type: 'Text', text: ASKED }))
  expect([question?.props.color, question?.props.bold]).toEqual([AMBER, true])
  expect(await list.find({ type: 'Text', text: 'Permission' })).toBeDefined()
  // Under it: one sentence of what it is for and one line of why it asks, and nothing of what it changes, whether it can be undone
  // or what Claude Code called it (10 Dec, the person: "I don't care if it can be undone or not ... Something way more simple");
  // the command itself is folded under them until Show the command (8 Dec: an Allow that showed only a command, for a $100 payment)
  expect(await plainOf()).toEqual([`Reads the name servers of example.com and changes nothing.\n\n${BLOCKED_WHY}`])
  expect(await list.find({ type: 'Text', text: command })).toBeUndefined()
  await list.press({ key: String((await list.findAll({ type: 'Button' })).find(one => one.props.label === 'Show the command')?.key) })
  expect(await until(async () => list.find({ type: 'Text', text: command }))).toBeDefined()
  expect(await list.find({ type: 'Text', text: /^1 waiting/ })).toBeDefined()
  expect((await details()).filter(one => /Blocked as|What it changes|Can it be undone|Unauthorized Access|If you have other tasks|settings|Do it another way|Leave it out|it was Permission|Why: /.test(one))).toEqual([])
  expect(await buttons()).toEqual(['Allow', "Don't allow"])
  expect((await labelsOf(list)).filter(one => /^(Run it|Carry on without it|Send now|Copy|Open in Terminal|Allow once|Deny)$/.test(one))).toEqual([])
  // Nothing runs without the press, however long it waits, and the task's own call is still Claude Code's to decide
  await clock.advance(60_000)
  expect(pressRuns).toEqual([])
  const check = (id: string) => $.tool.check({ tool: 'Bash', input: { command, description: 'dig NS' }, agentId: 'a1', tool_use_id: id } as never) as Promise<{ decision?: string }>
  expect((await check('chk-1')).decision).toBe('ask')
  // Pressed (twice at once, as a double click): run once, exactly as shown, by Codopus's runner in the chat's folder
  const key = (await until(async () => (await mine()).find(one => (one.key ?? '').includes('-allow-'))))?.key ?? ''
  await Promise.all([list.press({ key }), list.press({ key }).catch(() => undefined)])
  expect(await until(async () => (pressRuns.length ? pressRuns : undefined))).toHaveLength(1)
  const [runner, how, ran, out, folder] = pressRuns[0] ?? []
  expect([String(runner).endsWith('/bin/run-it'), how, ran, folder]).toEqual([true, 'start', command, '/repo'])
  expect(String(out)).toMatch(/\/runs\/.+\.log$/)
  // The task, still at work, is told it runs, where its output goes, and that its end comes as a message
  expect(await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes('pressed "Allow" on your card') && one.includes('it is running for them now') && one.includes(`Its output goes to ${out}`)))).toBeDefined()
  expect((await check('chk-2')).decision).toBe('ask')
  // (its next step reads that, so nothing of the press is left to send it when it ends)
  await steps($, 1, 'm', 'a1')
  // The block went with the press, and the line of the running command under it says it all: no "You pressed Allow" beside it
  expect(await until(async () => ((await blockWaits(list)) ? undefined : true))).toBe(true)
  expect((await pressedLines(list)).map(one => [one.text, one.props.dimColor])).toEqual([])
  // Running: one quiet line with how long it has run, and Stop; the command is not shown again
  files.set(String(out), 'ns1.example.net.\n')
  await clock.advance(5000)
  const runTime = async () => (await list.findAll({ type: 'Text' })).find(t => /^ · \d+[hms]/.test(String(t.text)))?.text
  const running = await until(async () => list.find({ type: 'Text', text: 'Running your command' }))
  expect(running?.props.dimColor).toBe(true)
  expect(await runTime()).toBeDefined()
  expect(await list.find({ type: 'Text', text: command })).toBeUndefined()
  expect((await textsOf(list)).filter(t => /Codopus is running it|You allowed it/.test(t))).toEqual([])
  expect(await buttons()).toEqual(['Stop'])
  // While it prints, each look at it every 5 s draws nothing: the whole panel is drawn again only as calmly as for any running
  // work, every ten seconds at most
  redraws.count = 0
  for (let i = 0; i < 12; i++) (files.set(String(out), `ns1.example.net.\nline ${i}\n`), await clock.advance(5000))
  expect(redraws.count).toBeLessThanOrEqual(8)
  // The task ends its step meanwhile, as a task waiting on it does: its card stays at work, however long the command runs, and is
  // never ended as over, failed or "without its result", nor called stuck
  agents.a1 = 'completed'
  ended.add('a1')
  await $.turn.complete({ answer: 'Waiting on the name servers.', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a1' } as never)
  // Its running time still moves, calmly, with the task's step over
  await clock.advance(15_000)
  const ranThen = await runTime()
  expect(ranThen).toBeDefined()
  await clock.advance(15_000)
  expect(await until(async () => ((await runTime()) !== ranThen ? true : undefined))).toBe(true)
  await clock.advance(120_000)
  expect(await list.find({ type: 'Text', text: 'Running your command' })).toBeDefined()
  expect((await textsOf(list)).filter(t => /Failed|without its result|Delivered/.test(t))).toEqual([])
  expect(resumed.filter(one => one.startsWith('a1: '))).toEqual([])
  // It ends: its end starts the task again, as a message with what ran, how it ended, where the whole is, that it is no permission,
  // and that the message started it, sent once, from the next hook of the mod's (the panel's drawing), never from the timer that saw it
  files.set(String(out), 'ns1.example.net.\nns2.example.net.\nclaudopus-exit 0\n')
  await clock.advance(5000)
  // (each look draws the panel, the hook it goes from)
  const woke = await until(async () => ((await list.find({ type: 'Text', text: /./ })), resumed.find(one => one.startsWith('a1: ') && one.includes('ns2.example.net.'))))
  expect(woke).toContain(`ran for them once, as their own, in /repo:\n${command}\nIt ended well after`)
  expect(woke).toContain(`Its whole output is in ${out}`)
  expect(woke).toContain('That press is no permission')
  expect(woke).toContain('this message starts you again')
  expect(files.get(`${MEMORY}/log.md`)).toContain('the message that waited for a1 went from a hook')
  expect(pressRuns).toHaveLength(1)
  // The step it starts reads nothing of it a second time, and nothing is left kept on its card
  agents.a1 = 'running'
  ended.delete('a1')
  await steps($, 2, 'm', 'a1')
  await clock.advance(5000)
  expect([...resumed, ...appended].filter(one => one.startsWith('a1: ') && one.includes('ns2.example.net.'))).toHaveLength(1)
  expect(await list.find({ type: 'Text', text: "Your command's output is kept for the task's next step" })).toBeUndefined()
  expect((await textsOf(list)).filter(t => /Failed|without its result/.test(t))).toEqual([])
  // One sent to the background runs an hour at most; Stop on its line stops it, and the task, at a step, is told at once
  await $.tool.call({ tool: 'Read', agentId: 'a1', file_path: '/repo/notes.md', tool_use_id: 'r1' } as never)
  await $.tool.call({ tool: 'mcp__codopus__note', agentId: 'a1', tool_use_id: 'n1', text: 'Checking the name servers answer' } as never)
  await refuse('b2', { command: 'npm run soak', description: 'Run the soak test', run_in_background: true })
  expect(await until(async () => list.find({ type: 'Text', text: 'May I run the soak test?' }))).toBeDefined()
  expect(await details()).toContain(BLOCKED_WHY)
  await pressOn('-allow-')
  expect(await until(async () => (pressRuns.length === 2 ? true : undefined))).toBe(true)
  await pressOn('-stop-')
  expect(await until(async () => (stops() === 1 ? true : undefined))).toBe(true)
  await clock.advance(5000)
  expect(await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes('npm run soak') && one.includes('was stopped by the person')))).toBeDefined()
  expect(await list.find({ type: 'Text', text: "Your command's output is kept for the task's next step" })).toBeUndefined()
  // Its end is never the card's line beside the dots, which keeps the task's own words (19 Nov, "Your command ended after 20s"
  // stood there until the task wrote again): it is a row of the card's ended commands, and a grey line for a minute where it ran
  expect((await until(async () => list.find({ type: 'Text', text: /^You stopped your command after / })))?.props.dimColor).toBe(true)
  expect(await list.find({ type: 'Text', text: 'Checking the name servers answer' })).toBeDefined()
  expect((await textsOf(list)).filter(t => /^(Your command (ended|failed|stopped|didn't)|You stopped)/.test(t) && !/^You stopped your command after \d/.test(t))).toEqual([])
  expect((await labelsOf(list)).filter(one => /commands? ended/.test(one))).toEqual(['3 commands ended'])
  // (a minute on, the next drawing has it no more)
  await clock.advance(61_000)
  await $.tool.call({ tool: 'Read', agentId: 'a1', file_path: '/repo/soak.log', tool_use_id: 'r2' } as never)
  expect(await until(async () => ((await list.find({ type: 'Text', text: /^You stopped your command/ })) ? undefined : true))).toBe(true)
  expect(await list.find({ type: 'Text', text: 'Checking the name servers answer' })).toBeDefined()
  // One held open with its own timeout of a minute is stopped by Codopus at that limit
  await refuse('b3', { command: 'npm run slow', description: 'Run the slow check', timeout: 60_000 })
  await pressOn('-allow-')
  expect(await until(async () => (pressRuns.filter(argv => argv[2] === 'npm run slow').length === 1 ? true : undefined))).toBe(true)
  await clock.advance(30_000)
  expect(stops()).toBe(1)
  await clock.advance(35_000)
  expect(await until(async () => (stops() === 2 ? true : undefined))).toBe(true)
  expect(await until(async () => appended.find(one => one.startsWith('a1: ') && one.includes('npm run slow') && one.includes('was stopped at its limit of 1 min')))).toBeDefined()
  // One that hands in its result while what the person allowed still runs is started again with its output: their Allow carries the
  // job on (10 Dec: Clipify's approvals, allowed after the task had handed in, ran and the task never heard)
  await steps($, 3, 'slow', 'a1')
  await refuse('b4', { command: 'npm run approve', description: 'Approve the 78 cash-outs' })
  await pressOn('-allow-')
  const approving = await until(async () => pressRuns.find(argv => argv[2] === 'npm run approve'))
  expect(((await $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h-run', agentId: 'a1', message: 'The approvals are running.' } as never)) as { deny?: string }).deny).toBeUndefined()
  agents.a1 = 'completed'
  ended.add('a1')
  await $.turn.complete({ answer: 'The approvals are running.', durationMs: 1, isAborted: false, turnId: 't4', reason: 'answer', agentId: 'a1' } as never)
  await clock.advance(1000)
  files.set(String(approving?.[3]), '78 approved\nclaudopus-exit 0\n')
  await clock.advance(5000)
  expect(await until(async () => ((await list.find({ type: 'Text', text: /./ })), resumed.find(one => one.startsWith('a1: ') && one.includes('78 approved'))))).toContain('this message starts you again')
  await list.unmount()
})

// On Windows no Terminal opens: the command that lets a connector's action through is one for Git Bash, which the person copies
test("on a Windows PC a connector's tool Claude Code refuses a task is asked with the command for Git Bash to copy, Try again and Don't allow, and nothing to open", async ($, on) => {
  const { files, clock } = world(on, { windows: true, agents: { a1: 'running' } })
  await $.session.start(start)
  await $.prompt.submit({ text: 'make the leaderboard', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Make the leaderboard', prompt: 'make the leaderboard' } as never)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  const TOOL = 'mcp__5a3e9d85-c502-4788-adea-8783a1c00ccc__confirm_cost'
  files.set('auto-refuse', TOOL)
  await $.tool.call({ tool: TOOL, agentId: 'a1', tool_use_id: 'c1', amount: 10 } as never)
  files.delete('auto-refuse')
  await clock.advance(1000)
  expect(await until(async () => list.find({ type: 'Text', text: 'Claude Code blocked this action. Let your tasks do it?' }))).toBeDefined()
  const said = (await list.findAll({ type: 'Markdown' } as never)).map(one => String(one.props.text ?? '')).join('\n')
  expect(said).toContain(`Copy the command, paste it in Git Bash and press Return: it adds ${TOOL} to your Claude Code settings`)
  const labels = (await list.findAll({ type: 'Button' })).filter(b => String(b.key ?? '').startsWith('ask-a1')).map(b => String(b.props.label))
  expect(labels.filter(one => ['Try again', "Don't allow", 'Copy', 'Open in Terminal'].includes(one)).sort()).toEqual(['Copy', "Don't allow", 'Try again'])
  expect([...(await textsOf(list)), said].join('\n')).toContain(`bash '${PLUGIN}/bin/allow-tool' ${TOOL}`)
  await list.unmount()
})

test('a press on its own screen that Claude Code blocked is asked as that press, by its button and site as the screen reads them, with a picture of that screen, and no model words it (10 Dec: Stripe\'s Agree and continue, asked as "Claude Code blocked this command" over "apparently accepting")', async ($, on) => {
  const worded: string[] = []
  const aims: string[][] = []
  const { files, clock } = world(runsFirst(on, argv => {
    if (!/\/bin\/screen$/.test(String(argv[0]))) return undefined
    if (argv[2] === 'shot') files.set(String(argv[3]), 'png')
    if (argv[2] !== 'aim') return undefined
    aims.push(argv.slice(1))
    if (argv[1] === 'clipify') return ran(`${JSON.stringify(argv[4] === 'e547' ? { need: false, button: 'Approve', kind: 'button', site: 'www.clipify.app', box: [1100, 440, 80, 24] } : { need: false, button: 'Got it', kind: 'button', site: 'www.clipify.app', box: [700, 600, 90, 30] })}\n`)
    return ran(`${JSON.stringify({ need: false, button: 'Agree and continue', kind: 'button', site: 'dashboard.stripe.com', box: [724, 479, 149, 28] })}\n`)
  }), { agents: { a1: 'running' }, unseen: [], ended: new Set<string>(), complete: e => (worded.push(String((e as { prompt?: unknown }).prompt)), undefined) })
  await $.session.start(start)
  await $.prompt.submit({ text: 'connect the bank account', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Connect the bank account', prompt: 'connect the bank account' } as never)
  files.set('auto-refuse', 'Bash')
  await $.tool.call({ tool: 'Bash', agentId: 'a1', tool_use_id: 'p1', command: '/plug/codopus/bin/screen connect-bank click e849 2>&1 | tail -5', description: 'Agree to the debit terms' } as never)
  files.delete('auto-refuse')
  await clock.advance(1000)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  // (asked in the task's own words for it, the press named and pictured under them)
  expect(await until(async () => list.find({ type: 'Text', text: 'May I agree to the debit terms?' }))).toBeDefined()
  expect([...new Set(aims.map(one => one.join(' ')))]).toEqual(['connect-bank aim click e849'])
  expect((await list.findAll({ type: 'Markdown' })).map(one => String(one.props.text ?? ''))).toContain(`To do it I press “Agree and continue” on dashboard.stripe.com, on my own screen. The picture is my screen as it is now, with “Agree and continue” marked in red.\n\n${BLOCKED_WHY}`)
  expect(worded.filter(one => one.includes('click e849'))).toEqual([])
  expect((await textsOf(list)).filter(one => /apparent|Blocked as/.test(one))).toEqual([])
  expect((await list.findAll({ type: 'Button' })).filter(one => /^ask-a1-/.test(one.key ?? '')).map(one => String(one.props.label))).toEqual(['⤢ Open: screen-a1-1700000000000.png', 'Allow', "Don't allow"])
  await list.press({ key: String((await list.findAll({ type: 'Button' })).find(one => /^ask-a1-deny-/.test(one.key ?? ''))?.key) })
  await clock.advance(3000)
  // Presses with the runner and the screen set in the shell first, and no words of the task's: each press named in turn, the last
  // pictured, and no model guesses at them (10 Dec: Clipify's Approve asked as "Can I click "Got it" and another button?")
  files.set('auto-refuse', 'Bash')
  await $.tool.call({ tool: 'Bash', agentId: 'a1', tool_use_id: 'p2', command: 'S=/plug/codopus/bin/screen; N=clipify; $S $N click "Got it" 2>&1 | head -5; $S $N click e547 2>&1 | head -12' } as never)
  files.delete('auto-refuse')
  await clock.advance(1000)
  expect(await until(async () => list.find({ type: 'Text', text: 'May I press “Got it”, then “Approve” on www.clipify.app?' }))).toBeDefined()
  expect([...new Set(aims.filter(one => one[0] === 'clipify').map(one => one.join(' ')))]).toEqual(['clipify aim click Got it', 'clipify aim click e547'])
  expect((await list.findAll({ type: 'Markdown' })).map(one => String(one.props.text ?? ''))).toContain(`The picture is my screen as it is now, with “Approve” marked in red.\n\n${BLOCKED_WHY}`)
  expect(worded.filter(one => one.includes('e547'))).toEqual([])
  await list.unmount()
})
