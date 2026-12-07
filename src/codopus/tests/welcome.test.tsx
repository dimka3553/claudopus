// The welcome for a new person

test('a new person gets a welcome once: it opens the panel, names /codopus, and its button starts indexing their old chats', async ($, on) => {
  const { opened, files, submitted } = world(on, { isNew: true })
  await $.session.start(start)
  expect(opened[0]).toBe('codopus')
  for (const surface of ['terminal', 'desktop'] as const) {
    const pane = await $.ui.mount({ ...LIST, surface } as never)
    expect((await pane.find({ type: 'Text', text: 'Welcome to Codopus' }))?.props.bold).toBe(true)
    expect(await pane.find({ type: 'Text', text: /Type \/codopus to bring it back/ })).toBeDefined()
    expect((await pane.findAll({ type: 'Button' })).some(b => b.props.label === 'Bring in old chats')).toBe(true)
    await pane.unmount()
  }
  // A reload of the same session keeps it
  await $.session.start(start)
  const pane = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  expect(await pane.find({ type: 'Text', text: 'Welcome to Codopus' })).toBeDefined()
  await pressed(pane, 'welcome-index')
  const asked = await until(async () => prompts.find(text => text.includes('Bring in my old chats')))
  expect(asked).toContain('/onboard/extract.py" "/home/sam/.claude/codopus/onboard"')
  expect(asked).toContain('/onboard/reader.md')
  expect(asked).toContain('`update` tool')
  expect(submitted.filter(text => text.includes('Bring in my old chats'))).toEqual([])
  expect(JSON.parse(files.get(`${MEMORY}/welcome.json`) ?? '{}').isOpen).toBe(false)
  expect(await until(async () => ((await pane.find({ type: 'Text', text: 'Welcome to Codopus' })) ? undefined : true))).toBe(true)
  await pane.unmount()
})

// On Windows, where the Claude app runs the engine with no HOME and Claude Code's own commands run in Git for Windows' bash: the
// memory folder is in the person's profile, and every Unix tool and shell the mod asks for runs in Git's bash, each word as it was
test('on a Windows PC the welcome comes the same, its memory in the profile and each Unix command run in Git for Windows\' bash, and its old chats brought in with Windows\' own Python', async ($, on) => {
  const { opened, files, windowsRuns, submitted } = world(on, { isNew: true, windows: true })
  await $.session.start(start)
  expect(opened[0]).toBe('codopus')
  const pane = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  expect(await pane.find({ type: 'Text', text: 'Welcome to Codopus' })).toBeDefined()
  await pane.unmount()
  expect(files.has('C:/Users/sam/.claude/codopus/welcome.json')).toBe(true)
  expect([...files.keys()].filter(path => path.startsWith('/.claude') || path.startsWith('/home/sam/.claude'))).toEqual([])
  expect(await until(async () => (files.get('C:/Users/sam/.claude/codopus/log.md') ?? '').includes(' start ') || undefined)).toBe(true)
  expect(windowsRuns.length).toBeGreaterThan(0)
  const bare = windowsRuns.filter(argv => argv[0] !== 'C:/Program Files/Git/bin/bash.exe' && !/^(?:git|where|powershell|explorer|rundll32|notepad|tasklist|taskkill|netstat)(?:\.exe)?$|\.exe$/i.test(argv[0] ?? ''))
  expect(bare).toEqual([])
  expect(windowsRuns.filter(argv => argv[0] === 'C:/Program Files/Git/bin/bash.exe').every(argv => argv[1] === '-c' && argv[2] === 'exec "$0" "$@"')).toBe(true)
  // There python3 is often missing or only the Store's stand-in: the chat runs python, or py -3, and says how to get Python if neither runs
  const index = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  await pressed(index, 'welcome-index')
  const asked = (await until(async () => prompts.find(text => text.includes('Bring in my old chats')))) ?? ''
  expect(asked).toContain('Run python "')
  expect(asked).toContain('/onboard/extract.py" "C:/Users/sam/.claude/codopus/onboard" (or py -3 in its place)')
  expect(asked).toContain('winget install Python.Python.3.12')
  expect(asked).not.toMatch(/python3|xcode-select/)
  await index.unmount()
})

test('the welcome is put away by Not now, and by the next session even unpressed', async ($, on) => {
  const { files, submitted } = world(on, { isNew: true })
  await $.session.start(start)
  const pane = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  await pressed(pane, 'welcome-later')
  expect(await until(async () => ((await pane.find({ type: 'Text', text: 'Welcome to Codopus' })) ? undefined : true))).toBe(true)
  expect(submitted).toEqual([])
  await pane.unmount()
  // Shown in an earlier session and never pressed: a later session does not show it
  files.set(`${MEMORY}/welcome.json`, JSON.stringify({ shownIn: 'an-earlier-session', isOpen: true }))
  await $.session.start(start)
  const later = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  expect(await later.find({ type: 'Text', text: 'Welcome to Codopus' })).toBeUndefined()
  expect(JSON.parse(files.get(`${MEMORY}/welcome.json`) ?? '{}').isOpen).toBe(false)
  await later.unmount()
})

test('someone already set up never sees the welcome, and the panel does not open by itself', async ($, on) => {
  const { opened, files } = world(on)
  await $.session.start(start)
  expect(opened).toEqual([])
  expect(files.has(`${MEMORY}/welcome.json`)).toBe(false)
  const pane = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  expect(await pane.find({ type: 'Text', text: 'Welcome to Codopus' })).toBeUndefined()
  await pane.unmount()
})
