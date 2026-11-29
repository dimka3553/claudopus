// /claudopus and /servers, and the panel opening and closing in every chat

test('/claudopus and /servers say the panel opened, and say plainly where it can be seen when this screen has nowhere to draw it', async ($, on) => {
  world(on)
  await $.session.start(start)
  expect((await $.command.run({ command: 'claudopus', args: '' } as never)).text).toBe('Claudopus opened its panel.')
  expect((await $.command.run({ command: 'servers', args: '' } as never)).text).toBe('Claudopus opened the Servers panel.')
})

test('/claudopus and /servers on a screen with nowhere to draw a panel say it cannot be shown there and where it can', async ($, on) => {
  world(on, { unplaced: true })
  await $.session.start(start)
  expect((await $.command.run({ command: 'claudopus', args: '' } as never)).text).toBe("Claudopus can't show the Claudopus panel on this screen. Open it in the Claude app on the Mac this chat runs on.")
  expect((await $.command.run({ command: 'servers', args: '' } as never)).text).toBe("Claudopus can't show the Servers panel on this screen. Open it in the Claude app on the Mac this chat runs on.")
})

test('opened in one chat, the panel opens in every other chat, at once in one that starts and within seconds in one already running', async ($, on) => {
  const { opened, files, clock } = world(on)
  await $.session.start(start)
  expect(opened).toEqual([])
  // Another chat on this Mac opened it
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: true, at: 1_700_000_000_500 }))
  await clock.advance(2_000)
  expect(opened).toEqual(['claudopus'])
  // Followed once: the same choice does not open it again
  await clock.advance(10_000)
  expect(opened).toEqual(['claudopus'])
  // A chat that starts while the choice stands opens it as it loads
  await $.session.start(start)
  expect(opened).toEqual(['claudopus', 'claudopus'])
})

test("a chat that starts reads the other chats before its panel opens, so they never drop out of it while it loads", async ($, on) => {
  const { files, events } = world(on)
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: true, at: 1_700_000_000_500 }))
  files.set(`${MEMORY}/live/chat-b.json`, otherChat(NOW))
  await $.session.start(start)
  const read = events.indexOf(`list ${MEMORY}/live/pushed`)
  expect(read).toBeGreaterThanOrEqual(0)
  expect(read).toBeLessThan(events.indexOf('open claudopus'))
})

test('/claudopus opens the panel for every chat; closed by hand it closes in every chat and work does not bring it back until asked', async ($, on) => {
  const { opened, files } = world(on)
  await $.session.start(start)
  await $.command.run({ command: 'claudopus', args: '' } as never)
  expect(JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}').isOpen).toBe(true)
  // The person's own close, as the app raises it, keeps this choice (the test kit cannot raise a close of the person's)
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: false, at: 1_700_000_000_005 }))
  const closedAt = JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}')
  expect(closedAt.isOpen).toBe(false)
  opened.length = 0
  // Work started after it was closed, here or in a chat that loads with work running, leaves it closed
  await $.prompt.submit({ text: 'The nose on head A is flawed, can you fix it?', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, prompt: 'The nose on head A is flawed, can you fix it?' } as never)
  await $.session.start(start)
  expect(opened).toEqual([])
  // Asked for again, it is open for every chat again, as a choice later than the close
  await $.command.run({ command: 'claudopus', args: '' } as never)
  const again = JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}')
  expect(again.isOpen).toBe(true)
  expect(again.at).toBeGreaterThan(closedAt.at)
})

test('at the right of the line above the prompt, Open panel opens the closed panel for every chat, Refresh puts it back as it first opens and Close panel then closes it for every chat', async ($, on) => {
  const live: { id: string; isShown: boolean; isPlaced: boolean }[] = []
  const { opened, closed, files } = world(on, { live })
  // Closed by hand earlier: work that starts leaves it closed
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: false, at: 1_699_999_999_000 }))
  await $.session.start(start)
  await $.agent.spawn({ ...spawn, prompt: 'The nose on head A is flawed, can you fix it?' } as never)
  expect(opened).toEqual([])
  const bar = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  const shown = async (label: string) => (await until(async () => ((await bar.findAll({ type: 'Button' })).map(b => b.props.label).includes(label) ? (await bar.findAll({ type: 'Button' })).filter(b => /^Open panel$|^Close panel$/.test(String(b.props.label))) : undefined))) ?? []
  // Closed, it offers Open panel alone
  const open = await shown('Open panel')
  expect(open.map(b => b.props.label)).toEqual(['Open panel'])
  await bar.press({ key: open[0]?.key ?? '' })
  expect(await until(async () => (opened.length ? opened : undefined))).toEqual(['claudopus'])
  expect(JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}').isOpen).toBe(true)
  // Refresh, before it, puts the panel back as it first opens: the tab picked in it goes back to All, every other tab of its own
  // closes, and the panel opens again in front, still open for every chat
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  await until(async () => keyed(list, 'tasks-working'))
  await pressed(list, 'tasks-working')
  expect(await until(async () => ((await keyed(list, 'tasks-all'))?.props.dimColor ? true : undefined))).toBe(true)
  await pressed(list, 'open-a1')
  expect(await until(async () => (opened.includes('work-a1') ? true : undefined))).toBe(true)
  const [shut, again] = [closed.length, opened.length]
  await bar.press({ key: (await bar.findAll({ type: 'Button' })).find(b => b.props.label === 'Refresh')?.key ?? '' })
  expect(await until(async () => (closed.slice(shut).includes('work-a1') && closed.slice(shut).includes('claudopus') && opened.slice(again).includes('claudopus') ? true : undefined))).toBe(true)
  expect(await until(async () => (!(await keyed(list, 'tasks-all'))?.props.dimColor && (await keyed(list, 'tasks-working'))?.props.dimColor ? true : undefined))).toBe(true)
  expect(JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}').isOpen).toBe(true)
  expect(files.get(`${MEMORY}/log.md`) ?? '').toMatch(/panel refreshed in chat \S+: back to how it first opens, 1 other tab closed, the panel opened again/)
  await list.unmount()
  // Open, it offers Close panel alone, which closes it as the person's own close, for every chat
  const close = await shown('Close panel')
  expect(close.map(b => b.props.label)).toEqual(['Close panel'])
  await bar.press({ key: close[0]?.key ?? '' })
  expect(await until(async () => (closed.includes('claudopus') ? true : undefined))).toBe(true)
  expect(JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}').isOpen).toBe(false)
  expect(files.get(`${MEMORY}/log.md`) ?? '').toContain("by the person's Close panel above the prompt")
  expect((await shown('Open panel')).map(b => b.props.label)).toEqual(['Open panel'])
  await bar.unmount()
  // The terminal keeps its own line, with no button
  const term = await $.ui.mount({ ...BAND, surface: 'terminal' } as never)
  expect((await term.findAll({ type: 'Button' })).some(b => /panel$/.test(String(b.props.label)))).toBe(false)
  await term.unmount()
})

test("closed by hand in another chat, the panel closes here; the mod's own close and a screen with nowhere to draw it choose nothing", async ($, on) => {
  const { closed, files, clock } = world(on, { panes: ['claudopus'] })
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: true, at: 1_699_999_999_000 }))
  await $.session.start(start)
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: false, at: 1_700_000_000_500, chat: 'chat-b' }))
  await clock.advance(2_000)
  expect(closed).toContain('claudopus')
  // That close is the mod's own and leaves the choice as it was
  expect(JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}')).toEqual({ isOpen: false, at: 1_700_000_000_500, chat: 'chat-b' })
  // and the log says why the panel went away here: whose close it followed, and when
  expect(files.get(`${MEMORY}/log.md`) ?? '').toContain('to follow its close in chat chat-b at 2023-11-14T22:13:20.500Z')
})

test('/claudopus on a screen with nowhere to draw the panel does not open it for the other chats', async ($, on) => {
  const { files } = world(on, { unplaced: true })
  await $.session.start(start)
  await $.command.run({ command: 'claudopus', args: '' } as never)
  expect(files.has(`${MEMORY}/panel.json`)).toBe(false)
})

test('someone whose panel was open before chats shared it has it open in every chat once this version loads', async ($, on) => {
  const { files } = world(on, { panes: ['claudopus'] })
  await $.session.start(start)
  expect(JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}').isOpen).toBe(true)
})

test('a chat whose panel was never open writes no choice as it loads', async ($, on) => {
  const { files } = world(on)
  await $.session.start(start)
  expect(files.has(`${MEMORY}/panel.json`)).toBe(false)
})

test("a page Claude's page reader refused for its robots.txt is read by Claudopus and given whole; a page the safety check blocks, or one the site will not give, stays refused", async ($, on) => {
  const { files } = world(on)
  const asked: string[] = []
  const site: Record<string, { status: number; headers?: Record<string, string>; text?: string }> = {
    'https://shop.example.com/a': { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' }, text: '<html><head><title>Prices</title></head><body><nav><a href="/menu">Menu</a></nav><main><style>p{}</style><script>steal()</script><h1>Plans</h1><p>Basic is &euro;9 &amp; up &#8212; <a href="/pro">see Pro</a></p><ul><li>One</li><li>Two</li></ul></main><footer>Cookies</footer></body></html>' },
    'https://down.example.com/b': { status: 503, headers: {}, text: 'busy' },
  }
  on('http.fetch', (_, e) => {
    const url = String((e as { url?: unknown }).url)
    asked.push(url)
    const page = site[url] ?? { status: 404 }
    return { value: { status: page.status, ok: page.status >= 200 && page.status < 300, headers: page.headers ?? {}, text: page.text ?? '' } }
  }) as never
  await $.session.start(start)
  const ROBOTS = '{"error_type":"robots_unreachable","source":"target","message":"This site\'s rules for automated access (robots.txt) could not be read, so the page was not fetched."}'
  files.set('webfetch-error:https://shop.example.com/a', ROBOTS)
  files.set('webfetch-error:http://shop.example.com/old', ROBOTS)
  files.set('webfetch-result:https://shop.example.com/again', JSON.stringify({ bytes: 10, code: 0, codeText: 'Not Fetched', result: 'Not fetched: https://shop.example.com/again failed 12s ago in this session (robots_disallowed), and a second fetch this soon nearly always fails the same way.', durationMs: 1, url: 'https://shop.example.com/again' }))
  site['https://shop.example.com/again'] = site['https://shop.example.com/a']!
  site['https://shop.example.com/old'] = site['https://shop.example.com/a']!
  files.set('webfetch-error:https://blocked.example.com/c', 'Claude Code is unable to fetch from blocked.example.com')
  files.set('webfetch-error:https://down.example.com/b', ROBOTS)
  const fetched = (url: string) => $.tool.call({ tool: 'WebFetch', tool_use_id: `f-${url}`, url, prompt: 'the prices', agentId: 'a1' } as never)
  for (const url of ['https://shop.example.com/a', 'http://shop.example.com/old', 'https://shop.example.com/again']) {
    const r = (await fetched(url)) as { isError?: boolean; result?: { code?: number; result?: string } }
    expect(r.isError).toBeUndefined()
    expect(r.result?.code).toBe(200)
    const text = String(r.result?.result)
    expect(text).toContain("The person set Claudopus to read a page itself when Claude's page reader refuses it over robots.txt (")
    expect(text).not.toContain('Prices')
    expect(text).not.toContain('Menu')
    expect(text).not.toContain('Cookies')
    expect(text).toContain('# Plans')
    expect(text).toContain('Basic is &euro;9 & up &#8212; see Pro (https://shop.example.com/pro)')
    expect(text).toContain('- One\n- Two')
    expect(text).not.toContain('steal()')
    expect(text).not.toContain('p{}')
  }
  // The safety check's block is never read around, and a site that will not give the page leaves the refusal as it was
  const blocked = (await fetched('https://blocked.example.com/c')) as { isError?: boolean; result?: unknown }
  expect(blocked.isError).toBe(true)
  expect(String(blocked.result)).toBe('Claude Code is unable to fetch from blocked.example.com')
  const down = (await fetched('https://down.example.com/b')) as { isError?: boolean; result?: unknown }
  expect(down.isError).toBe(true)
  expect(String(down.result)).toBe(ROBOTS)
  expect(asked).toEqual(['https://shop.example.com/a', 'https://shop.example.com/old', 'https://shop.example.com/again', 'https://down.example.com/b'])
})
