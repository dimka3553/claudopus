// Config: the person's own texts, settings, and models

test('a copy of the principles in the memory folder is the person\'s own: every conversation carries it in place of the shipped ones', async ($, on) => {
  const { files } = world(on)
  on('prompt.context', (_, e) => ({ blocks: e.blocks, instructionFiles: e.instructionFiles }))
  const MINE = '# Mine\n\n## Core truths\n\n- Mine come first.\n\n## Checking\n\n1. Look at it.\n'
  files.set(`${MEMORY}/rules/CLAUDE.md`, MINE)
  await $.session.start(start)
  const told = await $.prompt.context({ blocks: [], instructionFiles: [{ path: '/repo/CLAUDE.md', kind: 'project', content: 'REPO RULES' }] })
  expect(told.instructionFiles?.find(one => one.kind === 'user')).toEqual({ path: `${MEMORY}/rules/CLAUDE.md`, kind: 'user', content: MINE })
  expect(told.instructionFiles?.some(one => one.content === PRINCIPLES)).toBe(false)
})

// The two lines that were the author's own and no longer ship, as a person may keep them in their own copy
const DELIBERATE = 'My decisions are deliberate.'
const DONE_MEANS = 'Done means'

test('a new install with no copy of its own carries the shipped principles, which leave out the author\'s "decisions are deliberate" and "done means" lines', async ($, on) => {
  const { files } = world(on, { isNew: true, shipped: true })
  on('prompt.context', (_, e) => ({ blocks: e.blocks, instructionFiles: e.instructionFiles }))
  await $.session.start(start)
  expect(files.has(`${MEMORY}/rules/CLAUDE.md`)).toBe(false)
  const told = await $.prompt.context({ blocks: [], instructionFiles: [] })
  const ours = told.instructionFiles?.find(one => one.kind === 'user')?.content ?? ''
  expect(ours).toBe(SHIPPED_PRINCIPLES)
  expect(ours).toContain('# How I work with Claude')
  expect(ours).toContain('My words are the spec.')
  expect(ours).not.toContain(DELIBERATE)
  expect(ours).not.toContain(DONE_MEANS)
  expect(ours).not.toContain('A concern is raised')
})

test('a person\'s own copy that keeps both lines carries both, in their words, in place of the shipped principles', async ($, on) => {
  const { files } = world(on, { shipped: true })
  on('prompt.context', (_, e) => ({ blocks: e.blocks, instructionFiles: e.instructionFiles }))
  const MINE = '# How I work with Claude\n\n## Principles\n\n1. My decisions are deliberate. No risk, legal or ethics commentary unless it blocks the task; then one line, once.\n2. Done means committed and pushed, or deployed.\n'
  files.set(`${MEMORY}/rules/CLAUDE.md`, MINE)
  await $.session.start(start)
  const told = await $.prompt.context({ blocks: [], instructionFiles: [] })
  const ours = told.instructionFiles?.find(one => one.kind === 'user')?.content ?? ''
  expect(ours).toBe(MINE)
  expect(ours).toContain(DELIBERATE)
  expect(ours).toContain(DONE_MEANS)
  expect(told.instructionFiles?.some(one => one.content === SHIPPED_PRINCIPLES)).toBe(false)
  // Nothing the mod does writes over it
  expect(files.get(`${MEMORY}/rules/CLAUDE.md`)).toBe(MINE)
})

// On Windows Config names this computer as a PC, and its memory folder from the home folder (~) as on a Mac
test('on a Windows PC Config says PC for this computer and names the memory folder from ~', async ($, on) => {
  const { tabs } = world(on, { windows: true })
  await $.session.start({ ...start, cwd: 'C:\\Users\\sam\\repo' })
  const list = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  await pressed(list, 'config-open')
  expect(await until(async () => tabs.find(tab => tab === 'config: Config'))).toBe('config: Config')
  const config = await $.ui.mount({ ...LIST, requestId: 'config', props: { ...LIST.props, title: 'Config', bodyColumns: 70 }, surface: 'desktop' } as never)
  expect(await moreShown(config)).toBe(true)
  expect(await config.find({ type: 'Text', text: 'Heavy commands' })).toBeDefined()
  expect(await config.find({ type: 'Text', text: /run a few at once on the PC, / })).toBeDefined()
  expect(await config.find({ type: 'Text', text: /a few at once on the Mac/ })).toBeUndefined()
  expect((await config.find({ type: 'Text', text: /^Your changes are kept in / }))?.text).toBe('Your changes are kept in ~/.claude/codopus, so an update never undoes them.')
  await config.unmount()
  await list.unmount()
})

test("Config's Accounts band lists each Claude account with its chats, and Sync accounts puts every chat in every account's list by its conversation, under a name of its own there, never one deleted there, less the commands always allowed in it", async ($, on) => {
  const app = `${HOME}/Library/Application Support`
  const { files, tabs } = world(on, { env: { CLAUDE_CODE_EXECPATH: `${app}/Claude/claude-code/2.1.330/x/claude.app/Contents/MacOS/claude`, CLAUDE_CODE_HOST_SESSION_ID: 'local_here' } })
  const [a, b] = [`${app}/Claude/claude-code-sessions/acct-a/org-a`, `${app}/Claude-Second/claude-code-sessions/acct-b/org-b`]
  const record = (id: string, extra: object = {}) => JSON.stringify({ sessionId: `local_${id}`, cliSessionId: `cli-${id}`, title: id, ...extra })
  // This chat's app lists three chats; Claude Second lists one of them, an earlier copy of this chat under its own file's name, and
  // three of its own, one of which was deleted in this account; a data folder with no list is no account
  for (const id of ['both', 'mine']) files.set(`${a}/local_${id}.json`, record(id))
  for (const id of ['both', 'b1', 'b3']) files.set(`${b}/local_${id}.json`, record(id))
  for (const at of [a, b]) files.set(`${at}/local_here.json`, record('here', { cliSessionId: 'cli-old', title: 'old' }))
  files.set(`${b}/local_b2.json`, record('b2', { isArchived: true, permissionMode: 'bypassPermissions', alwaysAllowedReasons: ['x'], sessionPermissionUpdates: ['y'] }))
  files.set(`${a}/deleted_cli-b3`, '1')
  files.set(`${app}/Claude-2/Preferences`, '{}')
  await $.session.start(start)
  const list = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  await pressed(list, 'config-open')
  expect(await until(async () => tabs.find(tab => tab === 'config: Config'))).toBe('config: Config')
  const config = await $.ui.mount({ ...LIST, requestId: 'config', props: { ...LIST.props, title: 'Config', bodyColumns: 70 }, surface: 'desktop' } as never)
  expect(await until(async () => config.find({ type: 'Text', text: 'Accounts' }))).toBeDefined()
  expect(await config.find({ type: 'Text', text: '3 chats · this chat is here · 2 to add' })).toBeDefined()
  expect(await config.find({ type: 'Text', text: '5 chats · 1 to add' })).toBeDefined()
  expect(await config.find({ type: 'Text', text: 'Claude Second' })).toBeDefined()
  expect(await config.find({ type: 'Text', text: /^Claude 2$/ })).toBeUndefined()
  expect(await config.find({ type: 'Text', text: /CLI/ })).toBeUndefined()
  // Since Config read the lists, this chat moved on to a new conversation, keeping its file; Claude Second's copy names the old one,
  // which this account holds as the one it carried on from
  files.set(`${a}/local_here.json`, record('here', { priorCliSessionIds: ['cli-old'] }))
  await pressed(config, 'config-accounts-sync')
  expect((await until(async () => config.find({ type: 'Text', text: /^Added / })))?.text).toBe(
    'Added 2 chats to Claude and 2 chats to Claude Second. Quit and reopen Claude and Claude Second to see them: each app reads its list of chats only as it opens.',
  )
  expect(files.has(`${a}/local_b3.json`)).toBe(false)
  expect(JSON.parse(files.get(`${a}/local_b2.json`) ?? '{}')).toEqual({ sessionId: 'local_b2', cliSessionId: 'cli-b2', title: 'b2', isArchived: true, permissionMode: 'default' })
  expect(JSON.parse(files.get(`${b}/local_both.json`) ?? '{}').title).toBe('both')
  expect(JSON.parse(files.get(`${b}/local_mine.json`) ?? '{}').cliSessionId).toBe('cli-mine')
  // The earlier copy keeps its name and conversation, and this chat goes in beside it under a new name it is known by inside too
  expect(JSON.parse(files.get(`${b}/local_here.json`) ?? '{}')).toEqual({ sessionId: 'local_here', cliSessionId: 'cli-old', title: 'old' })
  const [moved] = [...files].filter(([path, text]) => path.startsWith(`${b}/`) && JSON.parse(text).cliSessionId === 'cli-here')
  expect(moved?.[0]).toMatch(/\/local_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.json$/)
  expect(JSON.parse(moved?.[1] ?? '{}').sessionId).toBe(moved?.[0].split('/').at(-1)?.slice(0, -5))
  expect(await until(async () => config.find({ type: 'Text', text: '5 chats · this chat is here' }))).toBeDefined()
  expect(await config.find({ type: 'Text', text: '7 chats' })).toBeDefined()
  await pressed(config, 'config-accounts-sync')
  expect(await until(async () => config.find({ type: 'Text', text: 'Every account already lists every chat.' }))).toBeDefined()
  await config.unmount()
  await list.unmount()
})

test('Config lists each thing a person can set with what is in force, edits a text as their own copy, changes a setting and puts each back', async ($, on) => {
  const { files, shown, tabs } = world(on)
  files.set(`${MEMORY}/config.json`, JSON.stringify({ name: 'Sam', other: 1 }))
  files.set(`${MEMORY}/plans/shop.json`, JSON.stringify({ id: 'shop', title: 'Seed shop', items: [{ id: '1', text: 'Fit the checkout', group: 'Phase 1' }] }))
  await $.session.start(start)
  const list = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  await pressed(list, 'config-open')
  expect(await until(async () => tabs.find(tab => tab === 'config: Config'))).toBe('config: Config')
  const config = await $.ui.mount({ ...LIST, requestId: 'config', props: { ...LIST.props, title: 'Config', bodyColumns: 70 }, surface: 'desktop' } as never)
  // What is rarely changed is under More, closed until pressed
  expect(await config.find({ type: 'Text', text: 'Chat rules' })).toBeUndefined()
  expect(await moreShown(config)).toBe(true)
  for (const name of ['Your principles', 'Chat rules', 'Task rules', 'Your name', 'Background tasks', 'When a task ends', 'Most tasks', 'Simple tasks', 'Heavy tasks', 'Heavy commands', 'Admin commands', 'Update checks'])
    expect(await config.find({ type: 'Text', text: name })).toBeDefined()
  // (and no Talk section while Talk is parked)
  expect([await config.find({ type: 'Text', text: 'Talk' }), await config.find({ type: 'Text', text: 'Voice' })].map(Boolean)).toEqual([false, false])
  // Only what differs from what shipped has a Reset: here the name
  expect((await config.findAll({ type: 'Button' })).filter(one => one.props.label === 'Reset').length).toBe(1)
  // Open file, beside Cancel while editing, makes the person's own copy from the shipped text and opens it in their editor
  await pressed(config, 'config-text-principles-edit')
  await pressed(config, 'config-text-principles-open')
  expect(await until(async () => ((await config.find({ type: 'Input', key: 'config-text-principles-input' })) ? undefined : true))).toBe(true)
  expect(files.get(`${MEMORY}/rules/CLAUDE.md`)).toBe(PRINCIPLES)
  expect(shown.at(-1)).toEqual(['open', '-t', `${MEMORY}/rules/CLAUDE.md`])
  // A copy still the same as what shipped is no change of theirs
  expect(await config.find({ type: 'Text', text: /You changed it/ })).toBeUndefined()
  // Edit opens the text in the tab; Save makes it the person's own
  await pressed(config, 'config-text-work-edit')
  await config.input({ key: 'config-text-work-input', text: 'MY WORK RULES' })
  expect(files.get(`${MEMORY}/roles/work.md`)).toBe('MY WORK RULES\n')
  expect(await config.find({ type: 'Input', key: 'config-text-work-input' })).toBeUndefined()
  // Without the places the shipped rules fill, it is said to lack what an update added
  expect(await config.find({ type: 'Text', text: /You changed it, and an update since added new parts/ })).toBeDefined()
  // Reset moves it aside, and the shipped text is in force again
  await pressed(config, 'config-text-work-back')
  expect(files.has(`${MEMORY}/roles/work.md`)).toBe(false)
  expect([...files.entries()].find(([path]) => /\/roles\/work\.md\.\d{8}-\d{6}\.old$/.test(path))?.[1]).toBe('MY WORK RULES\n')
  expect(await config.find({ type: 'Text', text: /You changed it/ })).toBeUndefined()
  // A setting is written to config.json, every other key kept; Reset takes the key out. When a task ends is the two keys
  await config.select({ key: 'config-alerts-pick', value: 'notice' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ name: 'Sam', other: 1, sound: false })
  await config.select({ key: 'config-alerts-pick', value: 'none' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ name: 'Sam', other: 1, sound: false, notifications: false })
  expect((await until(async () => config.find({ type: 'Select', key: 'config-alerts-pick' } as never)))?.props.value).toBe('none')
  await pressed(config, 'config-alerts-back')
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ name: 'Sam', other: 1 })
  // Nothing in Config turns on updates that install by themselves, nor keeps an admin password
  expect(await config.find({ type: 'Text', text: 'Automatic updates' })).toBeUndefined()
  expect(await config.find({ type: 'Text', text: 'Admin password' })).toBeUndefined()
  await config.input({ key: 'config-name-input', text: 'Alex' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}').name).toBe('Alex')
  await pressed(config, 'config-name-back')
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}').name).toBeUndefined()
})

parked('Config\'s Talk turns every Talk button off and picks the voice', async ($, on) => {
  const { files, tabs } = world(on)
  files.set(`${MEMORY}/config.json`, JSON.stringify({ name: 'Sam', other: 1 }))
  files.set(`${MEMORY}/plans/shop.json`, JSON.stringify({ id: 'shop', title: 'Seed shop', items: [{ id: '1', text: 'Fit the checkout', group: 'Phase 1' }] }))
  await $.session.start(start)
  const list = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  await pressed(list, 'config-open')
  expect(await until(async () => tabs.find(tab => tab === 'config: Config'))).toBe('config: Config')
  const config = await $.ui.mount({ ...LIST, requestId: 'config', props: { ...LIST.props, title: 'Config', bodyColumns: 70 }, surface: 'desktop' } as never)
  expect(await moreShown(config)).toBe(true)
  // Talk: Off takes every Talk button away, here a plan's; the voice is one of GPT Live's, by its name, the window's own as shipped
  const plan = await $.ui.mount({ ...LIST, requestId: 'plan-shop', props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  expect(await until(() => keyed(plan, 'plan-meet-plan'))).toBeDefined()
  await pressed(config, 'config-meetings-off')
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ name: 'Sam', other: 1, meetings: false })
  expect(await until(async () => ((await keyed(plan, 'plan-meet-plan')) || (await keyed(plan, 'plan-meet-group-0')) ? undefined : true))).toBe(true)
  const voice = await until(async () => config.find({ type: 'Select', key: 'config-meet-voice-pick' } as never))
  expect([voice?.props.value, (voice?.props.options as { label: string }[]).map(one => one.label).slice(0, 3)]).toEqual(['gpt-live-1.1 marin', ['Marin', 'Cedar', 'Gleam']])
  await config.select({ key: 'config-meet-voice-pick', value: 'gpt-live-1.1 vesper' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ name: 'Sam', other: 1, meetings: false, meetVoice: 'gpt-live-1.1 vesper' })
  await pressed(config, 'config-meetings-on-back')
  await pressed(config, 'config-meet-voice-back')
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ name: 'Sam', other: 1 })
  expect(await until(() => keyed(plan, 'plan-meet-plan'))).toBeDefined()
})

test('the model each kind of work runs on comes from Config, and the chat\'s and work\'s rules name it: a chat keeps the models it was first told, and a new chat is told the new ones', async ($, on) => {
  const { files } = world(on, { chatRole: 'CHAT ROLE\n- {models}' })
  await $.session.start(start)
  const config = await $.ui.mount({ ...LIST, requestId: 'config', props: { ...LIST.props, title: 'Config', bodyColumns: 70 }, surface: 'desktop' } as never)
  await config.select({ key: 'config-model-legwork-pick', value: 'opus' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ models: { legwork: 'opus' } })
  expect(await config.find({ type: 'Text', text: 'Changes reach new chats and new tasks. Reset puts one back to the default.' })).toBeDefined()
  // The chat is told with its first message, and the work's rules name the helpers' model
  const told = (await $.prompt.submit({ text: 'index the photos', wait: false, origin: composer })) as { context?: string[] }
  expect((told.context ?? []).join('\n')).toContain('A clearly stated job, and long legwork such as indexing, runs on Opus 5.5, `model: "opus"`.')
  await $.agent.spawn({ ...spawn, prompt: 'index the photos' } as never)
  expect(prompts[0]).not.toContain('{helpers}')
  expect(prompts[0]).not.toContain('{checker}')
  // Picking what shipped takes the key out again
  await config.select({ key: 'config-model-legwork-pick', value: 'sonnet' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({})
  // The open chat is told nothing of the change, at its next message or when its rules go out again after a compaction
  expect(((await $.prompt.submit({ text: 'and the videos', wait: false, origin: composer })) as { context?: string[] }).context?.join('\n')).not.toContain('legwork')
  await $.session.compact({ trigger: 'manual', messages: [{ role: 'user', text: 'one', toolUses: [] }] as never })
  expect(((await $.prompt.submit({ text: 'and the songs', wait: false, origin: composer })) as { context?: string[] }).context?.join('\n')).toContain('long legwork such as indexing, runs on Opus 5.5')
  // A new chat is told the models as they are now
  files.set('session:id', 'chat-2')
  await $.session.start(start)
  expect(((await $.prompt.submit({ text: 'index the photos', wait: false, origin: composer })) as { context?: string[] }).context?.join('\n')).toContain('long legwork such as indexing, runs on Sonnet 5.5')
})

test("Config's Tasks band shows the second check with its shipped choice, written as lean in config.json, and when Fable runs as the Heavy tasks model; the choices of how work is handed out and of who does a short request are gone, and a saved one goes at the next save", async ($, on) => {
  const { files } = world(on)
  // (a choice of 0.2.201 to 0.2.205's, still in the file)
  files.set(`${MEMORY}/config.json`, JSON.stringify({ lean: { chat: 'itself' } }))
  await $.session.start(start)
  const config = await $.ui.mount({ ...LIST, requestId: 'config', props: { ...LIST.props, title: 'Config', bodyColumns: 70 }, surface: 'desktop' } as never)
  const settings: [string, string, string, string][] = [
    ['second', 'Second check', 'asked', 'every'],
  ]
  for (const [key, name] of [['fable', 'Fable 5.2 tasks'], ['chat', 'Short requests'], ['small', 'Small jobs'], ['quick', 'Quick task model'], ['start', 'What a task starts with'], ['checker', 'Checker model'], ['readers', 'Helpers that only read']])
    expect([name, Boolean(await config.find({ type: 'Text', text: name })), Boolean(await config.find({ type: 'Select', key: `config-lean-${key}-pick` } as never))]).toEqual([name, false, false])
  for (const [key, name, shipped, other] of settings) {
    expect([name, Boolean(await config.find({ type: 'Text', text: name }))]).toEqual([name, true])
    expect([key, (await config.find({ type: 'Select', key: `config-lean-${key}-pick` } as never))?.props.value]).toEqual([key, shipped])
    await config.select({ key: `config-lean-${key}-pick`, value: other })
    expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ lean: { [key]: other } })
    expect([key, (await until(async () => ((await config.find({ type: 'Select', key: `config-lean-${key}-pick` } as never))?.props.value === other ? other : undefined)))]).toEqual([key, other])
    // Picking what shipped takes the key out again
    await config.select({ key: `config-lean-${key}-pick`, value: shipped })
    expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({})
  }
  // Heavy tasks' Same as most tasks keeps Fable for when the person names it, and a model picked there takes that out
  const heavy = async () => (await until(async () => config.find({ type: 'Select', key: 'config-model-heavy-pick' } as never)))?.props.value
  expect(await heavy()).toBe('fable')
  await config.select({ key: 'config-model-heavy-pick', value: 'same' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ lean: { fable: 'named' } })
  expect(await until(async () => ((await heavy()) === 'same' ? 'same' : undefined))).toBe('same')
  await config.select({ key: 'config-model-heavy-pick', value: 'opus' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ models: { heavy: 'opus' } })
  await pressed(config, 'config-model-heavy-back')
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({})
  // Fable for every task, which only an older Config wrote, shows as Most tasks on Fable, and stays so when another model is picked
  ownSet(files, 'config.json', JSON.stringify({ lean: { fable: 'all' } }))
  await config.redraw()
  expect((await until(async () => config.find({ type: 'Select', key: 'config-model-work-pick' } as never)))?.props.value).toBe('fable')
  await config.select({ key: 'config-model-legwork-pick', value: 'opus' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({ models: { work: 'fable', legwork: 'opus' } })
})

test('Check now in Config only looks: it shows it is checking, then what it found, and a second press meanwhile starts no second look; nothing is fetched or moved until Update, pressed right there in Config', async ($, on) => {
  const { files, gitRan, clock } = world(on, { release: { version: '0.1.2', commit: 'c'.repeat(40), tree: 'a'.repeat(40) } })
  let page = JSON.stringify({ version: '0.1.0', tree: 'a'.repeat(40) })
  let answer: (() => void) | undefined
  let fetches = 0
  on('http.fetch', async () => {
    fetches += 1
    await new Promise<void>(done => (answer = done))
    return { value: { status: 200, ok: true, headers: {}, text: page } } as never
  })
  const release = () => {
    const one = answer
    answer = undefined
    one?.()
  }
  await $.session.start(start)
  const config = await $.ui.mount({ ...LIST, requestId: 'config', props: { ...LIST.props, title: 'Config', bodyColumns: 70 }, surface: 'desktop' } as never)
  expect(await until(() => config.find({ type: 'Text', text: 'This chat runs v0.1.0' }))).toBeDefined()
  // Where it loads from, said as it is
  expect(await until(() => config.find({ type: 'Text', text: /^It runs from the released code on this Mac\. Codopus looks every hour\.$/ }))).toBeDefined()
  expect(await config.find({ type: 'Text', text: 'Not checked yet' })).toBeDefined()
  await pressed(config, 'config-check')
  expect(await until(() => config.find({ type: 'Text', text: 'Checking…' }))).toBeDefined()
  expect((await config.findAll({ type: 'Button' })).some(one => one.props.label === 'Check now')).toBe(false)
  release()
  expect(await until(() => config.find({ type: 'Text', text: /^You have the newest version, v0\.1\.0\./ }))).toBeDefined()
  expect(fetches).toBe(1)
  // A newer release, one that Not now in the panel had put off: Check now offers it right here, in the panel's own box with its
  // Update, and sends the person nowhere else; nothing was fetched, moved or installed
  page = JSON.stringify({ version: '0.1.2', tree: 'a'.repeat(40) })
  files.set(`${MEMORY}/update-later.json`, JSON.stringify({ version: '0.1.2', until: (await clock.now()) + 3_600_000 }))
  await pressed(config, 'config-check')
  await until(async () => answer)
  release()
  expect((await until(() => keyed(config, 'update-download')))?.props.label).toBe('Update')
  expect(await config.find({ type: 'Text', text: 'Codopus v0.1.2 is out' })).toBeDefined()
  expect(await config.find({ type: 'Text', text: /from the panel/ })).toBeUndefined()
  expect(await config.find({ type: 'Text', text: 'v0.1.2 is out.' })).toBeUndefined()
  // Not now pressed there puts the box away and leaves no line saying it is out with nothing to press
  await pressed(config, 'update-later-available')
  expect(await until(async () => ((await keyed(config, 'update-download')) ? undefined : true))).toBe(true)
  expect(await config.find({ type: 'Text', text: /0\.1\.2 is out/ })).toBeUndefined()
  expect(gitRan.filter(one => /^(fetch|merge)/.test(one) || one.includes('fetch --progress'))).toEqual([])
  expect(files.get('manifest')).toBeUndefined()
  // An older page with no fingerprint is no release: said as a failure, in the error colour
  page = '{"version":"0.1.3"}'
  await pressed(config, 'config-check')
  await until(async () => answer)
  release()
  const failed = await until(() => config.find({ type: 'Text', text: /^Couldn't check: the version page doesn't say how to check the download/ }))
  expect(failed?.props.color).toBe('error')
  // How often, under More: one choice, written as the two keys; Only when I ask is updates false
  expect(await moreShown(config)).toBe(true)
  await config.select({ key: 'config-look-pick', value: '24' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toMatchObject({ updateEvery: 24 })
  await config.select({ key: 'config-look-pick', value: '0' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toMatchObject({ updates: false })
  await config.select({ key: 'config-look-pick', value: '1' })
  expect(JSON.parse(files.get(`${MEMORY}/config.json`) ?? '{}')).toEqual({})
  // Update pressed in Config updates, and Config says what is left: type /reload-plugins
  page = JSON.stringify({ version: '0.1.2', tree: 'a'.repeat(40) })
  await pressed(config, 'config-check')
  await until(async () => answer)
  release()
  await until(() => keyed(config, 'update-download'))
  await pressed(config, 'update-download')
  expect(await until(async () => (release(), config.find({ type: 'Text', text: 'Codopus v0.1.2 is ready: type /reload-plugins to use it.' })))).toBeDefined()
  expect(gitRan.some(one => /^merge\b/.test(one))).toBe(true)
})
