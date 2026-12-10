// /codopus and /servers, and the panel opening and closing in every chat

test('/codopus and /servers say the panel opened, and say plainly where it can be seen when this screen has nowhere to draw it', async ($, on) => {
  world(on)
  await $.session.start(start)
  expect((await $.command.run({ command: 'codopus', args: '' } as never)).text).toBe('Codopus opened its panel.')
  expect((await $.command.run({ command: 'servers', args: '' } as never)).text).toBe('Codopus opened the Servers panel.')
})

test('/codopus and /servers on a screen with nowhere to draw a panel say it cannot be shown there and where it can', async ($, on) => {
  world(on, { unplaced: true })
  await $.session.start(start)
  expect((await $.command.run({ command: 'codopus', args: '' } as never)).text).toBe("Codopus can't show the Codopus panel on this screen. Open it in the Claude app on the Mac this chat runs on.")
  expect((await $.command.run({ command: 'servers', args: '' } as never)).text).toBe("Codopus can't show the Servers panel on this screen. Open it in the Claude app on the Mac this chat runs on.")
})

test('opened in one chat, the panel opens in every other chat, at once in one that starts and within seconds in one already running', async ($, on) => {
  const { opened, files, clock } = world(on)
  await $.session.start(start)
  expect(opened).toEqual([])
  // Another chat on this Mac opened it
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: true, at: 1_700_000_000_500 }))
  await clock.advance(2_000)
  expect(opened).toEqual(['codopus'])
  // Followed once: the same choice does not open it again
  await clock.advance(10_000)
  expect(opened).toEqual(['codopus'])
  // A chat that starts while the choice stands opens it as it loads
  await $.session.start(start)
  expect(opened).toEqual(['codopus', 'codopus'])
})

test("a chat that starts reads the other chats before its panel opens, so they never drop out of it while it loads", async ($, on) => {
  const { files, events } = world(on)
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: true, at: 1_700_000_000_500 }))
  files.set(`${MEMORY}/live/chat-b.json`, otherChat(NOW))
  await $.session.start(start)
  const read = events.indexOf(`list ${MEMORY}/live/pushed`)
  expect(read).toBeGreaterThanOrEqual(0)
  expect(read).toBeLessThan(events.indexOf('open codopus'))
})

test('/codopus opens the panel for every chat; closed by hand it closes in every chat and work does not bring it back until asked', async ($, on) => {
  const { opened, files } = world(on)
  await $.session.start(start)
  await $.command.run({ command: 'codopus', args: '' } as never)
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
  await $.command.run({ command: 'codopus', args: '' } as never)
  const again = JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}')
  expect(again.isOpen).toBe(true)
  expect(again.at).toBeGreaterThan(closedAt.at)
})

test('at the right of the line above the prompt, the open-panel icon opens the closed panel for every chat, the refresh icon puts it back as it first opens and the close-panel icon then closes it for every chat', async ($, on) => {
  const live: { id: string; isShown: boolean; isPlaced: boolean }[] = []
  const { opened, closed, files } = world(on, { live })
  // Closed by hand earlier: work that starts leaves it closed
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: false, at: 1_699_999_999_000 }))
  await $.session.start(start)
  await $.agent.spawn({ ...spawn, prompt: 'The nose on head A is flawed, can you fix it?' } as never)
  expect(opened).toEqual([])
  const bar = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  const shown = async (label: string) => (await until(async () => ((await bar.findAll({ type: 'Button' })).map(b => b.props.label).includes(label) ? (await bar.findAll({ type: 'Button' })).filter(b => /^⊞$|^⇥$/.test(String(b.props.label))) : undefined))) ?? []
  // Closed, it offers the open-panel icon alone
  const open = await shown('⊞')
  expect(open.map(b => b.props.label)).toEqual(['⊞'])
  await bar.press({ key: open[0]?.key ?? '' })
  expect(await until(async () => (opened.length ? opened : undefined))).toEqual(['codopus'])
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
  await bar.press({ key: (await bar.findAll({ type: 'Button' })).find(b => b.props.label === '↻')?.key ?? '' })
  expect(await until(async () => (closed.slice(shut).includes('work-a1') && closed.slice(shut).includes('codopus') && opened.slice(again).includes('codopus') ? true : undefined))).toBe(true)
  expect(await until(async () => (!(await keyed(list, 'tasks-all'))?.props.dimColor && (await keyed(list, 'tasks-working'))?.props.dimColor ? true : undefined))).toBe(true)
  expect(JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}').isOpen).toBe(true)
  expect(files.get(`${MEMORY}/log.md`) ?? '').toMatch(/panel refreshed in chat \S+: back to how it first opens, 1 other tab closed, the panel opened again/)
  await list.unmount()
  // Open, it offers the close-panel icon alone, which closes it as the person's own close, for every chat
  const close = await shown('⇥')
  expect(close.map(b => b.props.label)).toEqual(['⇥'])
  await bar.press({ key: close[0]?.key ?? '' })
  expect(await until(async () => (closed.includes('codopus') ? true : undefined))).toBe(true)
  expect(JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}').isOpen).toBe(false)
  expect(files.get(`${MEMORY}/log.md`) ?? '').toContain("by the person's Close panel above the prompt")
  expect((await shown('⊞')).map(b => b.props.label)).toEqual(['⊞'])
  await bar.unmount()
  // The terminal keeps its own line, with no button
  const term = await $.ui.mount({ ...BAND, surface: 'terminal' } as never)
  expect((await term.findAll({ type: 'Button' })).some(b => /panel$/.test(String(b.props.label)))).toBe(false)
  await term.unmount()
})

test("closed by hand in another chat, the panel closes here; the mod's own close and a screen with nowhere to draw it choose nothing", async ($, on) => {
  const { closed, files, clock } = world(on, { panes: ['codopus'] })
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: true, at: 1_699_999_999_000 }))
  await $.session.start(start)
  files.set(`${MEMORY}/panel.json`, JSON.stringify({ isOpen: false, at: 1_700_000_000_500, chat: 'chat-b' }))
  await clock.advance(2_000)
  expect(closed).toContain('codopus')
  // That close is the mod's own and leaves the choice as it was
  expect(JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}')).toEqual({ isOpen: false, at: 1_700_000_000_500, chat: 'chat-b' })
  // and the log says why the panel went away here: whose close it followed, and when
  expect(files.get(`${MEMORY}/log.md`) ?? '').toContain('to follow its close in chat chat-b at 2023-11-14T22:13:20.500Z')
})

test('/codopus on a screen with nowhere to draw the panel does not open it for the other chats', async ($, on) => {
  const { files } = world(on, { unplaced: true })
  await $.session.start(start)
  await $.command.run({ command: 'codopus', args: '' } as never)
  expect(files.has(`${MEMORY}/panel.json`)).toBe(false)
})

test('someone whose panel was open before chats shared it has it open in every chat once this version loads', async ($, on) => {
  const { files } = world(on, { panes: ['codopus'] })
  await $.session.start(start)
  expect(JSON.parse(files.get(`${MEMORY}/panel.json`) ?? '{}').isOpen).toBe(true)
})

test('a chat whose panel was never open writes no choice as it loads', async ($, on) => {
  const { files } = world(on)
  await $.session.start(start)
  expect(files.has(`${MEMORY}/panel.json`)).toBe(false)
})

test("a page Claude's page reader refused for its robots.txt is read by Codopus and given whole; a page the safety check blocks, or one the site will not give, stays refused", async ($, on) => {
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
    expect(text).toContain(`Claude's page reader refused ${url.replace('http:', 'https:')} over the site's robots.txt (`)
    expect(text).toContain('so Codopus read it itself, as the person set it to')
    expect(text).toContain('# Plans\n\nBasic is €9 & up — see Pro (https://shop.example.com/pro)')
    expect(text).not.toContain('steal()')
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

test("a working task's screen scrolled to its end follows its end once the person's scrolling settles there, never in reply to a move under way, and an ended task's never", async ($, on) => {
  const { clock, files } = world(on)
  // The mod's own moves of the task's screen to its end, as its log says them
  const moves = () => (files.get(`${MEMORY}/log.md`) ?? '').split('\n').filter(line => line.includes('task screen work-a1 keeps to its end')).length
  await $.session.start(start)
  await $.prompt.submit({ text: 'fix the nose', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, prompt: 'fix the nose' } as never)
  // (opened from its card, as the person opens it)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  await pressed(list, 'open-a1')
  const tab = await $.ui.mount({ ...LIST, requestId: 'work-a1', props: { ...LIST.props, scroll: { offset: 0, bodyRows: 20 } }, surface: 'desktop' } as never)
  await tab.findAll({ type: 'Text' })
  const scroll = (offset: number, by: number) => ($.ui as any).scroll({ component: 'Pane', requestId: 'work-a1', offset, by, bodyRows: 20, contentRows: 50, origin: { kind: 'person' } }).catch(() => undefined)
  // The person scrolls down to its end, and the trackpad carries on a moment: nothing of the mod's lands under their hand (10 Dec: a
  // move 50 ms after each one put the window back to the end while they still moved, "it springs me up")
  await scroll(30, 10)
  await clock.advance(100)
  await scroll(30, 2)
  await clock.advance(300)
  await scroll(30, 1)
  await clock.advance(300)
  expect(moves()).toBe(0)
  // Settled there: it follows the end, asked once
  await clock.advance(1000)
  expect(await until(async () => moves() || undefined)).toBe(1)
  // (the kit has no window to move, so each ask is refused: asked again only once the person moves again)
  await scroll(30, 1)
  await clock.advance(300)
  expect(moves()).toBe(1)
  // Moved up, it follows nothing; back down and settled, it follows again
  await scroll(10, -20)
  await clock.advance(2000)
  expect(moves()).toBe(1)
  await scroll(30, 20)
  await clock.advance(2000)
  expect(await until(async () => (moves() === 2 ? 2 : undefined))).toBe(2)
  // Once the task has ended, its screen grows no more and keeps to nothing
  await $.turn.complete({ answer: 'Nose fixed.', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a1' } as never)
  await scroll(10, -20)
  await scroll(30, 20)
  await clock.advance(2000)
  expect(moves()).toBe(2)
  await tab.unmount()
  await list.unmount()
})

test("a task's screen the person scrolls or clicks in stays as it is drawn until they leave it alone, nothing is drawn under a selection there, and its message box lets the cursor go once they scroll away from it", async ($, on) => {
  const { clock, files } = world(on)
  let selected = ''
  on('ui.selection', () => ({ value: selected ? { text: selected } : undefined }) as never)
  await $.session.start(start)
  await $.prompt.submit({ text: 'fix the nose', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, prompt: 'fix the nose' } as never)
  const list = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  await pressed(list, 'open-a1')
  const tab = await $.ui.mount({ ...LIST, requestId: 'work-a1', props: { ...LIST.props, scroll: { offset: 0, bodyRows: 20 } }, surface: 'desktop' } as never)
  await tab.findAll({ type: 'Text' })
  const scroll = (offset: number, by: number) => ($.ui as any).scroll({ component: 'Pane', requestId: 'work-a1', offset, by, bodyRows: 20, contentRows: 50, origin: { kind: 'person' } }).catch(() => undefined)
  const focus = (element?: string) => ($.ui as any).focus({ component: 'Pane', requestId: 'work-a1', ...(element ? { plugin: 'codopus', element } : {}), isHeld: true, origin: { kind: 'person' } }).catch(() => undefined)
  const asks = (n: number) => $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: `k${n}`, agentId: 'a1', text: `Which nose, number ${n}?`, details: 'The left one is bent and the right one is not.', choices: ['Left', 'Right'] } as never)
  const shows = async (n: number) => Boolean(await tab.find({ type: 'Text', text: `Which nose, number ${n}?` }))
  // Scrolled by the person, it is in use: what its task writes meanwhile is not drawn under them (10 Dec: each drawing built anew
  // swung the window while they read), and is drawn once they have left it alone
  await scroll(28, 28)
  await asks(1)
  await clock.advance(3000)
  expect(await shows(1)).toBe(false)
  await clock.advance(6000)
  expect(await until(async () => ((await shows(1)) ? true : undefined))).toBe(true)
  // A click on its plain text may begin a selection: the mod asks for no drawing at all while it may last, as the app builds every
  // drawing anew and a selection with it (10 Dec: "As soon as I select any text, it now sends me all the way to the top")
  await clock.advance(9000)
  await focus()
  await asks(2)
  await clock.advance(3000)
  expect(await shows(2)).toBe(false)
  // (a selection that goes on, seen as the selected text changing, holds it on; one that stands, no longer)
  selected = 'Which nose'
  await clock.advance(6000)
  selected = 'Which nose, number'
  await clock.advance(6000)
  expect(await shows(2)).toBe(false)
  await clock.advance(12_000)
  expect(await until(async () => ((await shows(2)) ? true : undefined))).toBe(true)
  // The cursor in its message box, and the person scrolls away from the box: the box is drawn as a new one, which the app gives no
  // cursor and so pulls the window back to no more (10 Dec, recorded: five rows up and three back, a dozen times a second)
  const letGo = () => (files.get(`${MEMORY}/log.md`) ?? '').split('\n').filter(line => line.includes('lets the cursor go')).length
  const boxKey = async () => (await tab.findAll({ type: 'Input' } as never)).find(one => /^details-a1-reply-change-/.test(one.key ?? ''))?.key
  const first = await boxKey()
  expect(first).toBeDefined()
  await focus(first)
  // (a row or two, with the box still in the window, lets nothing go)
  await scroll(29, -1)
  expect(await boxKey()).toBe(first)
  expect(letGo()).toBe(0)
  await scroll(12, -17)
  expect(await until(async () => ((await boxKey()) !== first ? true : undefined))).toBe(true)
  expect(await until(async () => letGo() || undefined)).toBe(1)
  // (and no more than once: the cursor is no longer in it)
  await scroll(8, -4)
  await clock.advance(100)
  expect(letGo()).toBe(1)
  await tab.unmount()
  await list.unmount()
})
