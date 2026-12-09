// Results: kept, listed, opened, changed, put away and brought back, and rounds of one work

test('finished work leaves a result for good that asks nothing: its pictures copied, listed under Results, opened, changed from the one box above the chat by its own task, named to the chat, and its card dismissed', async ($, on) => {
  // (its picture's small copy can be read and measured, so the result draws it)
  const { files, submitted, clock, copied, opened, resumed, kindTools } = world(on, { sips: argv => (argv.includes('-g') ? 'pixelWidth: 160\npixelHeight: 120\n' : undefined), bytes: path => (path.includes('/thumbs/') ? 'AAAA' : undefined) })
  // A write of the cards held until the test lets it land (below, a Dismiss)
  let isWriteHeld = false
  let writeHeld: (() => void) | undefined
  on('state.set', async (_, e, next) => {
    if (isWriteHeld && (e as { key?: string }).key === 'todos') ((isWriteHeld = false), await new Promise<void>(go => (writeHeld = go)))
    return next(e)
  })
  // Nothing is ever put in the chat's own box
  const filled: string[] = []
  on('prompt.fill', (_, e) => (filled.push(e.text), { isFilled: true }))
  files.set('/private/tmp/s/scratchpad/revenue.png', 'PNG')
  await $.session.start(start)
  await $.prompt.submit({ text: 'how is revenue doing', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Weekly revenue', prompt: 'how is revenue doing' } as never)
  // A helper's answer is no report
  await $.agent.spawn({ subagentType: 'general-purpose', background: false, description: 'Count invoices', prompt: 'count', parentAgentId: 'a1' } as never)
  await $.turn.complete({ agentId: 'a2', answer: 'There are 12 invoices.', durationMs: 1, isAborted: false, turnId: 't0', reason: 'answer' })

  // No kind of task has a tool that records questions for its result: a task asks on its card, before it finishes
  expect(Object.keys(kindTools).filter(kind => kindTools[kind]?.includes('mcp__codopus__ask')).length).toBeGreaterThan(0)
  expect(Object.values(kindTools).flat().filter(tool => /waits/.test(tool))).toEqual([])
  // and a call to the old one is no tool of the mod's: the engine's own answer comes back, and nothing is kept with the result
  expect((await $.tool.call({ tool: 'mcp__codopus__waits', tool_use_id: 'w1', items: ['Shall I send it to the team?'], agentId: 'a1' } as never)).result).toBe('ran')

  const report = 'Revenue rose 12% this week to $4,210.\n\nThe chart: /private/tmp/s/scratchpad/revenue.png\n\nNot done:\n- Sending it to the team needs your go-ahead.\n- The refunds are not checked.\n\nShall I send it to the team?'
  await $.turn.complete({ agentId: 'a1', answer: report, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })
  await clock.advance(10)

  const metaPath = await until(async () => [...files.keys()].find(path => path.startsWith(`${MEMORY}/reports/`) && path.endsWith('/meta.json')))
  const folder = (metaPath ?? '').replace('/meta.json', '')
  expect(folder).toMatch(/reports\/\d{8}-\d{4}-weekly-revenue$/)
  expect(files.get(`${folder}/report.md`)).toBe(`${report}\n`)
  expect(copied).toEqual([`${folder}/revenue.png`])
  const meta = JSON.parse(files.get(metaPath ?? '') ?? '{}') as { title: string; files: string[]; waiting?: unknown; question?: string; gist: string; folder: string }
  expect(meta.title).toBe('Weekly revenue')
  expect(meta.files).toEqual(['revenue.png'])
  // A question in its text is text: the result keeps no list of what waits
  expect(meta.waiting).toBeUndefined()
  expect(meta.question).toBeUndefined()
  expect(meta.gist).toBe('Revenue rose 12% this week to $4,210.')
  expect(meta.folder).toBe('/repo')
  expect([...files.keys()].filter(path => path.endsWith('/meta.json'))).toHaveLength(1)

  // A short answer with no picture is a confirmation, not a report
  await $.agent.spawn({ ...spawn, description: 'Save a rule', prompt: 'save it' } as never)
  await $.turn.complete({ agentId: 'a3', answer: 'The rule is saved.', durationMs: 1, isAborted: false, turnId: 't3', reason: 'answer' })
  await clock.advance(10)
  expect([...files.keys()].filter(path => path.endsWith('/meta.json'))).toHaveLength(1)

  // The same report again is not kept twice
  await $.turn.complete({ agentId: 'a1', answer: report, durationMs: 1, isAborted: false, turnId: 't2', reason: 'answer' })
  await clock.advance(10)
  expect([...files.keys()].filter(path => path.endsWith('/meta.json'))).toHaveLength(1)

  const bar = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  const pane = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  // On the Codopus pane the reports are one small button, with no mark
  expect(await pane.find({ type: 'Text', text: /^Results$/ })).toBeUndefined()
  expect((await keyed(pane, 'reports-open'))?.props.label).toBe('Results 1')
  expect(await pane.find({ type: 'Text', text: /^●$/ })).toBeUndefined()
  // Its task is done, in green, and waits for nobody: no question from its result on the card, nothing to press for one, and the
  // header counts nothing as waiting
  expect(await pane.find({ type: 'Text', text: '◐ Delivered' })).toBeDefined()
  expect(await pane.find({ type: 'Text', text: /\d waiting/ })).toBeUndefined()
  expect(await pane.find({ type: 'Text', text: /^Result ready|Shall I send it to the team/ })).toBeUndefined()
  expect((await pane.findAll({ type: 'Box' })).filter(b => b.props.backgroundColor === '#E5A50A').length).toBe(0)
  expect((await pane.findAll({ type: 'Button' })).filter(b => /^result-ask-/.test(b.key ?? '') || ['Yes', 'No', 'Not now', 'Answer in words'].includes(String(b.props.label)))).toEqual([])
  // Pressed, it opens the list as a pane of its own; the Codopus pane stays as it was
  await pressed(pane, 'reports-open')
  expect(opened).toContain('reports')
  expect(await pane.find({ type: 'Text', text: /^Results$/ })).toBeUndefined()
  const list = await $.ui.mount({ ...LIST, requestId: 'reports', props: { ...LIST.props, title: 'Reports', bodyColumns: 80 }, surface: 'desktop' } as never)
  expect((await list.find({ type: 'Text', text: /^Results$/ }))?.props.bold).toBe(true)
  expect(await list.find({ type: 'Text', text: /^Waiting$/ })).toBeUndefined()
  // One line a row: its title, when, and Archive; nothing under it, and no mark
  expect((await keyed(list, `report-${folder.split('/').pop()}`))?.props.label).toBe('Weekly revenue')
  expect(await list.find({ type: 'Text', text: /^\d\d:\d\d$/ })).toBeDefined()
  expect(await list.find({ type: 'Text', text: /^●$/ })).toBeUndefined()
  expect(await list.find({ type: 'Text', text: /Revenue rose/ })).toBeUndefined()
  expect((await keyed(list, `archive-${folder.split('/').pop()}`))?.props.label).toBe('Archive')

  // A report opens as a pane of its own, named after it: what its task made, the finding, the report, how to go on from it
  await pressed(list, `report-${folder.split('/').pop()}`)
  const id = `report-${folder.split('/').pop()}`
  await until(async () => opened.includes(id) || undefined)
  const one = await $.ui.mount({ ...LIST, requestId: id, props: { ...LIST.props, title: 'Weekly revenue', bodyColumns: 80 }, surface: 'desktop' } as never)
  const heads = (await one.findAll({ type: 'Text' })).filter(text => text.props.bold).map(text => text.text)
  // It opens with what the person asked, in their own words, kept with the result. What its task made is under that, as tiles, and
  // its picture is drawn in the result itself too, where it is seen without a press. Nothing in it waits: no part of questions,
  // and no answer to press
  // (no Summary: it said again the first lines of In full)
  expect(heads).toEqual(['Weekly revenue', 'You asked', 'Files', 'Pictures', 'In full', 'Follow-up'])
  expect((JSON.parse(files.get(metaPath ?? '') ?? '{}') as { asked?: string }).asked).toBe('how is revenue doing')
  expect(await one.find({ type: 'Text', text: '“how is revenue doing”' })).toBeDefined()
  expect((await one.findAll({ type: 'Button' })).filter(b => /^report-say-/.test(b.key ?? '') || ['Yes', 'No', 'Not now', 'Answer in words'].includes(String(b.props.label)))).toEqual([])
  expect((await one.findAll({ type: 'Svg' })).map(svg => String(svg.props.alt))).toContain('revenue')
  expect((await one.find({ type: 'Markdown', text: /Revenue rose 12%/ }))?.props.text).toBe(`${report}\n`)
  // Its picture is shown in the pane, never handed to another app: where it cannot be drawn, its path is given as text
  expect(await keyed(one, 'report-page')).toBeUndefined()
  expect(await one.find({ type: 'Text', text: `${folder}/revenue.png` })).toBeUndefined()

  // Message opens the one box above the chat: its heading names the result, then the field, what Enter and Send do,
  // Send and Close. Nothing is typed in the result's own tab on the desktop, and nothing is put in the chat's own box
  const inputsOf = async (site: typeof bar) => (await site.findAll({ type: 'Input' } as never)) as { key?: string; props: Record<string, unknown> }[]
  const barLabels = async () => (await bar.findAll({ type: 'Button' })).map(b => String(b.props.label))
  expect((await keyed(one, 'report-carry'))?.props.label).toBe('Message')
  expect(await inputsOf(one as never)).toEqual([])
  expect(await inputsOf(bar)).toEqual([])
  await pressed(one, 'report-carry')
  const head = await until(async () => bar.find({ type: 'Text', text: /^↳ Message to/ }))
  expect(head?.text).toBe('↳ Message to “Weekly revenue”')
  const [field, ...moreFields] = await inputsOf(bar)
  expect(moreFields).toEqual([])
  expect(field?.props.placeholder).toBe('Type your message')
  expect(await bar.find({ type: 'Text', text: /^Enter sends/ })).toBeUndefined()
  expect((await barLabels()).filter(label => label === 'Send' || label === 'Close')).toEqual(['Send', 'Close'])
  expect(await inputsOf(one as never)).toEqual([])
  // (the button that opened it closes it again; opened once more, it is there as before)
  expect(await until(async () => ((await keyed(one, 'report-carry'))?.props.label === 'Close' ? true : undefined))).toBe(true)
  await pressed(one, 'report-carry')
  expect(await until(async () => ((await inputsOf(bar)).length ? undefined : true))).toBe(true)
  expect(await bar.find({ type: 'Text', text: /^↳ Message to/ })).toBeUndefined()
  await pressed(one, 'report-carry')
  const again = await until(async () => (await inputsOf(bar))[0])
  // What is sent from it goes to the result's own task, whose card is still there to carry on from: it is started again with the
  // person's words from the press's own hook (the clock has not moved), the chat is asked nothing, and the box goes
  const changes = () => resumed.filter(line => line.startsWith('a1: ') && line.includes('wrote to you from the card'))
  await bar.input({ key: again?.key ?? '', text: 'send it to the team' })
  expect(await until(async () => changes()[0])).toContain('in their own words: send it to the team\n')
  expect(changes()).toHaveLength(1)
  expect(submitted).toEqual([])
  expect(await until(async () => ((await inputsOf(bar)).length ? undefined : true))).toBe(true)
  // Its card is at work again at once, with Stop, and nothing waits
  expect(await until(async () => (await pane.find({ type: 'Button', key: 'stop-a1' })) ?? undefined)).toBeDefined()
  expect(await pane.find({ type: 'Text', text: /\d waiting/ })).toBeUndefined()
  await $.turn.complete({ agentId: 'a1', answer: report, durationMs: 1, isAborted: false, turnId: 't4', reason: 'answer' })
  await clock.advance(10)
  expect(await until(async () => ((await keyed(one, 'report-carry'))?.props.label === 'Message' ? true : undefined))).toBe(true)
  // In the terminal, whose bar draws no field, the result has its own field instead, and what is sent from it goes the same way
  const termed = await $.ui.mount({ ...LIST, requestId: id, props: { ...LIST.props, title: 'Weekly revenue', bodyColumns: 80 }, surface: 'terminal' } as never)
  expect(await keyed(termed, 'report-carry')).toBeUndefined()
  const own = (await inputsOf(termed as never)).filter(input => /^report-carry-reply-/.test(input.key ?? ''))
  expect(own.map(input => input.props.placeholder)).toEqual(['Type your message'])
  await termed.input({ key: own[0]?.key ?? '', text: 'check the refunds' })
  expect(await until(async () => changes()[1])).toContain('in their own words: check the refunds\n')
  await termed.unmount()
  await $.turn.complete({ agentId: 'a1', answer: report, durationMs: 1, isAborted: false, turnId: 't4b', reason: 'answer' })
  await clock.advance(10)
  expect(submitted).toEqual([])
  expect(filled).toEqual([])
  expect([...files.keys()].filter(path => path.endsWith('/meta.json'))).toHaveLength(1)
  await bar.unmount()

  // The chat is told of the reports with each message, and reads one itself to answer from it
  const next = await $.prompt.submit({ text: 'what was revenue again', wait: false, origin: composer })
  expect(next.context?.join('\n')).toContain('Results of finished tasks')
  expect(next.context?.join('\n')).toContain(`${folder}/report.md`)
  expect(next.context?.join('\n')).not.toContain('waiting on')
  expect((await $.tool.call({ tool: 'Read', tool_use_id: 'r1', file_path: `${folder}/report.md` } as never)).deny).toBeUndefined()
  expect((await $.tool.call({ tool: 'Bash', tool_use_id: 'r2', command: `cat ${folder}/report.md` } as never)).deny).toContain('Start a fresh agent')

  // The person dismisses a card themselves, one that ended with its question open and one just done: it goes under Done at
  // once and stays there across a redraw and a reload of the cards (18 Nov: "Either way, I should have the ability to just close it")
  const finishedCount = () => doneCount(cards)
  await $.agent.spawn({ ...spawn, description: 'Pick an opening', prompt: 'pick an opening' } as never)
  await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4', agentId: 'a4', text: 'Which opening should go out?', choices: ['A', 'B', 'C'] } as never)
  // (it hands in its result with the question still open: that, not its turn's end, ends a task)
  await $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h4', agentId: 'a4', message: 'Three openings are cut, A, B and C. Nothing is posted until one is picked.' } as never)
  await $.turn.complete({ agentId: 'a4', answer: '', durationMs: 1, isAborted: false, turnId: 't5', reason: 'answer' })
  await clock.advance(3_000)
  await pane.unmount()
  const cards = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  expect((await until(async () => (await cards.find({ type: 'Text', text: 'Which opening should go out?' })) ?? undefined))?.props.color).toBe('#E5A50A')
  expect(await cards.find({ type: 'Text', text: /^1 .*waiting/ })).toBeDefined()
  // (the two that ended before it stay up, with nothing under Done, until each is dismissed)
  expect(await finishedCount()).toBe(0)
  for (const id of ['a1', 'a3']) await pressed(cards, `dismiss-${id}`)
  await clock.advance(2_100)
  await until(async () => ((await finishedCount()) === 2 ? true : undefined))
  const before = await finishedCount()
  expect(before).toBe(2)
  expect((await keyed(cards, 'dismiss-a4'))?.props.label).toBe('Dismiss')
  await pressed(cards, 'dismiss-a4')
  await clock.advance(2_100)
  expect(await until(async () => ((await cards.find({ type: 'Text', text: 'Which opening should go out?' })) ? undefined : true))).toBe(true)
  expect(await until(async () => ((await finishedCount()) === before + 1 ? true : undefined))).toBe(true)
  expect(await cards.find({ type: 'Text', text: /\d waiting/ })).toBeUndefined()
  await $.agent.spawn({ ...spawn, description: 'Save another rule', prompt: 'save it' } as never)
  await $.turn.complete({ agentId: 'a5', answer: 'The rule is saved.', durationMs: 1, isAborted: false, turnId: 't6', reason: 'answer' })
  expect(await until(async () => (await cards.find({ type: 'Text', text: '◐ Delivered' })) ?? undefined)).toBeDefined()
  await pressed(cards, 'dismiss-a5')
  await clock.advance(2_100)
  expect(await until(async () => ((await cards.find({ type: 'Text', text: '◐ Delivered' })) ? undefined : true))).toBe(true)
  expect(await until(async () => ((await finishedCount()) === before + 2 ? true : undefined))).toBe(true)
  // And while the person uses the panel scrolled down, where the drawing on screen is kept while they move: the card dismissed is
  // under Done in the drawing right after the press, not once they have left the panel alone (18 Nov, the person: "when I
  // click this, the message should go below the finished")
  await $.agent.spawn({ ...spawn, description: 'Save a third rule', prompt: 'save it' } as never)
  await $.turn.complete({ agentId: 'a6', answer: 'The third rule is saved.', durationMs: 1, isAborted: false, turnId: 't7', reason: 'answer' } as never)
  await cards.unmount()
  const used = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80, scroll: { offset: 20, bodyRows: 50 } }, surface: 'desktop' } as never)
  await ($.ui as any).scroll({ component: 'Pane', requestId: LIST.requestId, offset: 20, by: 1, bodyRows: 50, contentRows: 140, origin: { kind: 'person' } }).catch(() => undefined)
  expect(await until(async () => (await keyed(used, 'dismiss-a6')) ?? undefined)).toBeDefined()
  // (the press's write of the cards is slow, as in the app under load: the app draws the panel again before it lands)
  isWriteHeld = true
  await used.press({ key: String((await keyed(used, 'dismiss-a6'))?.key) })
  await used.findAll({ type: 'Text' })
  // (drawn at once as marked done: green where it stood, its presses gone)
  expect((await until(async () => (await used.find({ type: 'Text', text: '✓ Done' })) ?? undefined))?.props.color).toBe('success')
  expect(await keyed(used, 'dismiss-a6')).toBeUndefined()
  writeHeld?.()
  // (green where it stood for its two seconds, then under Done, in the drawing kept while they use the panel too)
  await clock.advance(2_200)
  expect(await keyed(used, 'dismiss-a6')).toBeUndefined()
  expect([await used.find({ type: 'Text', text: '✓ Done' }), await used.find({ type: 'Text', text: /Save a third rule/ })]).toEqual([undefined, undefined])
  expect(await doneCount(used)).toBe(before + 3)
  await used.unmount()
  // A redraw later, and a reload of the cards: all still under Done, nothing back at the top
  await clock.advance(30_000)
  await $.session.start(start)
  await clock.advance(30_000)
  const after = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  expect(await after.find({ type: 'Text', text: /^Result ready/ })).toBeUndefined()
  expect(await after.find({ type: 'Text', text: /\d waiting/ })).toBeUndefined()
  expect(await doneCount(after)).toBe(before + 3)
  expect((await after.findAll({ type: 'Button' })).some(b => /^dismiss-/.test(b.key ?? ''))).toBe(false)
})

// On Windows a result names its files as Windows writes them (C:\Users\sam\...), with forward slashes, or as Git's bash does
// (/c/tmp/...): each is found, its picture copied beside the result and shown with it, kept with forward slashes
test('on a Windows PC a result that names its pictures by Windows paths and by Git bash paths keeps a copy of each and shows them', async ($, on) => {
  const { files, copied, clock } = world(on, { windows: true })
  const NEW = '9999999999999'
  for (const path of ['C:/Users/sam/Pictures/Revenue charts/chart.png', 'C:/tmp/claude-0/C--Users-sam-repo/s1/scratchpad/shot.png', 'C:/Users/sam/out/table.png']) (files.set(path, 'PNG'), files.set(`mtime:${path}`, NEW))
  await $.session.start({ ...start, cwd: 'C:\\Users\\sam\\repo' })
  await $.prompt.submit({ text: 'how is revenue doing', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Weekly revenue', prompt: 'how is revenue doing' } as never)
  const report = 'Revenue rose 12% this week to $4,210.\n\nThe chart:\nC:\\Users\\sam\\Pictures\\Revenue charts\\chart.png\n\nThe screenshot: /c/tmp/claude-0/C--Users-sam-repo/s1/scratchpad/shot.png, and the table at `C:/Users/sam/out/table.png`.'
  await $.turn.complete({ agentId: 'a1', answer: report, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })
  await clock.advance(10)
  const metaPath = await until(async () => [...files.keys()].find(path => path.startsWith('C:/Users/sam/.claude/codopus/reports/') && path.endsWith('/meta.json')))
  const folder = (metaPath ?? '').replace('/meta.json', '')
  const meta = JSON.parse(files.get(metaPath ?? '') ?? '{}') as { files: string[]; made?: { made: { path: string }[] }; folder: string }
  expect(meta.files).toEqual(['chart.png', 'shot.png', 'table.png'])
  expect(copied).toEqual([`${folder}/chart.png`, `${folder}/shot.png`, `${folder}/table.png`])
  expect((meta.made?.made ?? []).map(one => one.path)).toEqual(['C:/Users/sam/Pictures/Revenue charts/chart.png', 'C:/tmp/claude-0/C--Users-sam-repo/s1/scratchpad/shot.png', 'C:/Users/sam/out/table.png'])
  expect(meta.folder).toBe('C:/Users/sam/repo')
})

test('work started from a report keeps its own report linked to it, beside the older one on the same subject', async ($, on) => {
  const { files, clock, opened } = world(on)
  const old = { id: '20261101-0900-revenue', title: 'Revenue', subject: 'Revenue', at: 1_600_000_000_000, chat: 'c', chatId: 'c', folder: '/repo', gist: 'Revenue was flat.', files: [], agent: '' }
  files.set(`${MEMORY}/reports/${old.id}/meta.json`, JSON.stringify(old))
  files.set(`${MEMORY}/reports/${old.id}/report.md`, 'Revenue was flat.\n')
  await $.session.start(start)
  await $.prompt.submit({ text: `Carry on from the report "Revenue", ${MEMORY}/reports/${old.id}/report.md: look again`, wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Revenue again', prompt: 'look again' } as never)
  await $.tool.call({ tool: 'mcp__codopus__update', tool_use_id: 'u1', name: 'Revenue', repo: '/shop', agentId: 'a1' } as never)
  await $.turn.complete({ agentId: 'a1', answer: `Revenue rose 5% since the last look.\n\n${'Each week is in the table. '.repeat(30)}`, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })
  await clock.advance(10)

  const metas = await until(async () => {
    const all = [...files.keys()].filter(path => path.endsWith('/meta.json'))
    return all.length === 2 ? all : undefined
  })
  const fresh = JSON.parse(files.get((metas ?? []).find(path => !path.includes(old.id)) ?? '') ?? '{}') as { from?: string; subject: string; question?: string; folder: string }
  expect(fresh.from).toBe(old.id)
  expect(fresh.subject).toBe('Revenue')
  // Filed under the subject's own folder, not the chat's
  expect(fresh.folder).toBe('/shop')
  expect(fresh.question).toBeUndefined()
  // The older one is kept as it was
  expect(files.get(`${MEMORY}/reports/${old.id}/report.md`)).toBe('Revenue was flat.\n')

  // The same work reporting again, and the report it started from, are one row: the newest (the person's words start it again:
  // a task that is done reports again only from a run of its own)
  await $.tool.call({ tool: 'SendMessage', tool_use_id: 's1', to: 'a1', message: 'Sam: “count the refunds too”' } as never)
  for await (const _ of $.turn.step({ turnId: 't2', index: 0, model: 'claude-opus-5-5', messageCount: 2, agentId: 'a1' })) void _
  await $.turn.complete({ agentId: 'a1', answer: `Revenue rose 6% once the refunds are counted.\n\n${'Refunds are in the table. '.repeat(30)}`, durationMs: 1, isAborted: false, turnId: 't2', reason: 'answer' })
  await clock.advance(70_000)
  await until(async () => ([...files.keys()].filter(path => path.endsWith('/meta.json')).length === 3 ? true : undefined))

  const list = await $.ui.mount({ ...LIST, requestId: 'reports', props: { ...LIST.props, title: 'Reports', bodyColumns: 80 }, surface: 'desktop' } as never)
  const rows = (await list.findAll({ type: 'Button' })).filter(one => /^report-\d{8}/.test(one.key ?? ''))
  expect(rows.map(one => one.props.label)).toEqual(['Revenue again'])
  expect((await list.find({ type: 'Text', text: /^Results$/ }))?.props.bold).toBe(true)
  expect(await list.find({ type: 'Text', text: /^1$/ })).toBeDefined()
  // No subject heading, no line under the row, no fold of rounds in the list
  expect((await list.findAll({ type: 'Text' })).filter(text => text.text === 'Revenue' || /Revenue rose/.test(text.text))).toHaveLength(0)
  expect((await list.findAll({ type: 'Button' })).some(one => /^rounds-/.test(one.key ?? ''))).toBe(false)

  // Opened, a report names what it started from and its other rounds; a fourth report pane closes the one opened longest ago
  const newest = (await list.findAll({ type: 'Button' })).filter(one => /^report-\d{8}/.test(one.key ?? ''))[0]
  await list.press({ key: newest?.key ?? '' })
  const id = `report-${String(newest?.key).replace(/^report-/, '').replace(/-\d+$/, '')}`
  await until(async () => opened.includes(id) || undefined)
  const one = await $.ui.mount({ ...LIST, requestId: id, props: { ...LIST.props, title: 'Revenue again', bodyColumns: 80 }, surface: 'desktop' } as never)
  const kin = (await one.findAll({ type: 'Button' })).map(button => String(button.props.label))
  expect(kin.some(label => label.includes('Revenue · this result came from it'))).toBe(true)
  expect(kin.some(label => label.includes('Revenue again · earlier result'))).toBe(true)
})

test('a report opened when three are open closes the one opened longest ago', async ($, on) => {
  const { files, opened, closed } = world(on, { panes: ['codopus', 'report-a', 'reports', 'report-b', 'report-c'] })
  const r = { id: 'd', title: 'Fourth', subject: 'Fourth', at: 1_600_000_000_000, chat: 'c', chatId: 'c', folder: '/repo', gist: 'It was found.', files: [], agent: '' }
  files.set(`${MEMORY}/reports/d/meta.json`, JSON.stringify(r))
  files.set(`${MEMORY}/reports/d/report.md`, 'It was found.\n')
  await $.session.start(start)
  const list = await $.ui.mount({ ...LIST, requestId: 'reports', props: { ...LIST.props, title: 'Reports', bodyColumns: 80 }, surface: 'desktop' } as never)
  await pressed(list, 'report-d')
  await until(async () => opened.includes('report-d') || undefined)
  expect(closed.filter(id => id.startsWith('report-'))).toEqual(['report-a'])
})

test('a result saved earlier that lists questions shows them as plain text under Questions it left, with nothing to press; the list has no group of what waits, the chat is told of no question, and a change asked of it goes as the person\'s message', async ($, on) => {
  const { files, submitted, resumed } = world(on)
  const filled: string[] = []
  on('prompt.fill', (_, e) => (filled.push(e.text), { isFilled: true }))
  const base = { subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [], agent: '' }
  const reps = [
    { ...base, id: 'old', title: 'Old', at: 1_600_000_000_000, gist: 'Old one.', question: 'Ship the old one?' },
    { ...base, id: 'two', title: 'Two', at: 1_600_000_100_000, gist: 'Two things.', waiting: [{ text: 'Delete the folder?', answer: 'No' }, { text: 'Make it public?', choices: ['Public', 'Private'] }] },
    { ...base, id: 'ends', title: 'Ends', at: 1_600_000_200_000, gist: 'Ends asking.' },
  ]
  for (const r of reps) {
    files.set(`${MEMORY}/reports/${r.id}/meta.json`, JSON.stringify(r))
    files.set(`${MEMORY}/reports/${r.id}/report.md`, `${r.gist}\n\nShall I go on?\n`)
  }
  await $.session.start(start)
  // The panel counts none of them as waiting
  const pane = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  expect((await keyed(pane, 'reports-open'))?.props.label).toBe('Results 3')
  expect(await pane.find({ type: 'Text', text: /\d waiting/ })).toBeUndefined()
  await pane.unmount()
  // The list is newest first, whatever a result lists
  const list = await $.ui.mount({ ...LIST, requestId: 'reports', props: { ...LIST.props, title: 'Reports', bodyColumns: 80 }, surface: 'desktop' } as never)
  expect(await list.find({ type: 'Text', text: /^3$/ })).toBeDefined()
  expect(await list.find({ type: 'Text', text: /^Waiting$/ })).toBeUndefined()
  expect((await list.findAll({ type: 'Button' })).filter(one => /^report-/.test(one.key ?? '')).map(one => one.props.label)).toEqual(['Ends', 'Two', 'Old'])
  // Opened, each shows what it listed as dim text between its title and its summary, in the order it listed them, and no button
  // but Archive and Continue; one that lists nothing has no such part
  const cases: { id: string; heads: string[]; left: string[] }[] = [
    { id: 'old', heads: ['Old', 'Questions it left', 'In full', 'Follow-up'], left: ['Ship the old one?'] },
    { id: 'two', heads: ['Two', 'Questions it left', 'In full', 'Follow-up'], left: ['Delete the folder?', 'Make it public?'] },
    { id: 'ends', heads: ['Ends', 'In full', 'Follow-up'], left: [] },
  ]
  const bar = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  for (const one of cases) {
    const tab = await $.ui.mount({ ...LIST, requestId: `report-${one.id}`, props: { ...LIST.props, title: one.id, bodyColumns: 80 }, surface: 'desktop' } as never)
    const texts = await tab.findAll({ type: 'Text' })
    expect([one.id, texts.filter(text => text.props.bold).map(text => text.text)]).toEqual([one.id, one.heads])
    expect([one.id, texts.filter(text => /\?$/.test(String(text.text))).map(text => [text.text, text.props.dimColor, text.props.color])]).toEqual([one.id, one.left.map(text => [text, true, undefined])])
    expect([one.id, (await tab.findAll({ type: 'Button' })).map(button => String(button.props.label)).filter(label => !/ · /.test(label))]).toEqual([one.id, ['Archive', 'Message']])
    await tab.unmount()
  }
  // Message on a result whose task has no card left to carry on from: what is sent from the box above the chat starts a task of
  // its own with the person's words naming the result and its path, and nothing is put in the chat
  const tab = await $.ui.mount({ ...LIST, requestId: 'report-old', props: { ...LIST.props, title: 'Old', bodyColumns: 80 }, surface: 'desktop' } as never)
  await pressed(tab, 'report-carry')
  expect((await until(async () => bar.find({ type: 'Text', text: /^↳ Message to/ })))?.text).toBe('↳ Message to “Old”')
  const field = ((await bar.findAll({ type: 'Input' } as never)) as { key?: string }[])[0]
  await bar.input({ key: field?.key ?? '', text: 'ship it after all' })
  expect(await until(async () => prompts.find(text => text.includes('wrote in the panel on a result whose task has ended.')))).toMatch(new RegExp(`wrote in the panel on a result whose task has ended\\. Continue from the result "Old" \\(13 Sep 2020, \\d\\d:26\\), ${MEMORY}/reports/old/report\\.md: ship it after all`))
  expect(submitted).toEqual([])
  expect(resumed).toEqual([])
  expect(filled).toEqual([])
  await tab.unmount()
  await bar.unmount()
  const told = (await $.prompt.submit({ text: 'what waits', wait: false, origin: composer })).context?.join('\n') ?? ''
  expect(told).toContain('reports/old/report.md')
  expect(told).not.toContain('waiting on')
  expect(told).not.toContain('Ship the old one?')
  expect(told).not.toContain('Make it public?')
  expect(told).not.toContain('Shall I go on?')
})

test('a result archived with one press leaves the list, its tab, the count and the note, keeps its text, and comes back from the folded Archived row', async ($, on) => {
  const { files, closed } = world(on, { panes: ['codopus', 'reports', 'report-b'] })
  const base = { subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [] }
  const reps = [
    { ...base, id: 'a0', title: 'Revenue', at: 1_600_000_000_000, gist: 'Revenue was flat.', agent: 'w1' },
    { ...base, id: 'a1', title: 'Revenue', at: 1_600_000_100_000, gist: 'Revenue rose.', agent: 'w1' },
    { ...base, id: 'b', title: 'Bots', subject: 'Bots', at: 1_600_000_200_000, gist: 'A bot wave.', agent: '', waiting: [{ text: 'Block them?' }] },
    { ...base, id: 'c', title: 'Kept', subject: 'Kept', at: 1_600_000_300_000, gist: 'Still here.', agent: '' },
  ]
  for (const r of reps) {
    files.set(`${MEMORY}/reports/${r.id}/meta.json`, JSON.stringify(r))
    files.set(`${MEMORY}/reports/${r.id}/report.md`, `${r.gist}\n`)
  }
  await $.session.start(start)
  const pane = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  const list = await $.ui.mount({ ...LIST, requestId: 'reports', props: { ...LIST.props, title: 'Reports', bodyColumns: 80 }, surface: 'desktop' } as never)
  expect(await list.find({ type: 'Text', text: /^3$/ })).toBeDefined()

  // From its tab: the tab closes, and the text stays as it was
  const tab = await $.ui.mount({ ...LIST, requestId: 'report-b', surface: 'desktop' } as never)
  await pressed(tab, 'report-archive')
  await until(async () => closed.includes('report-b') || undefined)
  expect(JSON.parse(files.get(`${MEMORY}/reports/b/meta.json`) ?? '{}').archived).toBe(1_700_000_000_000)
  expect(files.get(`${MEMORY}/reports/b/report.md`)).toBe('A bot wave.\n')
  expect(await until(async () => list.find({ type: 'Text', text: /^2$/ }))).toBeDefined()
  expect((await keyed(pane, 'reports-open'))?.props.label).toBe('Results 2')
  expect(await pane.find({ type: 'Text', text: '●' })).toBeUndefined()

  // From its row: every round of that work goes
  await pressed(list, 'archive-a1')
  await until(async () => (JSON.parse(files.get(`${MEMORY}/reports/a0/meta.json`) ?? '{}').archived ? true : undefined))
  expect(JSON.parse(files.get(`${MEMORY}/reports/a1/meta.json`) ?? '{}').archived).toBeDefined()
  expect(await until(async () => list.find({ type: 'Text', text: /^1$/ }))).toBeDefined()
  expect(await keyed(list, 'report-a1')).toBeUndefined()

  // The chat is told only of the one kept, and of no question
  const told = (await $.prompt.submit({ text: 'what is new', wait: false, origin: composer })).context?.join('\n') ?? ''
  expect(told).toContain('reports/c/report.md')
  expect(told).not.toContain('reports/b/')
  expect(told).not.toContain('reports/a1/')
  expect(told).not.toContain('Block them?')

  // The way back: one folded row, unfolded to each with Bring back
  expect((await keyed(list, 'archived-fold'))?.props.label).toBe('▸ Archived 2')
  expect(await keyed(list, 'unarchive-b')).toBeUndefined()
  await pressed(list, 'archived-fold')
  expect((await keyed(list, 'archived-fold'))?.props.label).toBe('▾ Archived 2')
  await pressed(list, 'unarchive-b')
  await until(async () => (JSON.parse(files.get(`${MEMORY}/reports/b/meta.json`) ?? '{}').archived ? undefined : true))
  expect(await until(async () => list.find({ type: 'Text', text: /^2$/ }))).toBeDefined()
  expect(await list.find({ type: 'Text', text: /^Waiting$/ })).toBeUndefined()
  expect((await keyed(list, 'archived-fold'))?.props.label).toBe('▾ Archived 1')

  // An archived one opened from the row says so, with Bring back in place of Archive
  const old = await $.ui.mount({ ...LIST, requestId: 'report-a1', surface: 'desktop' } as never)
  expect((await keyed(old, 'report-archive'))?.props.label).toBe('Bring back')
  expect(await old.find({ type: 'Text', text: /· archived$/ })).toBeDefined()

  // One that came after the list was opened, archived and brought back, is listed in its place
  await pressed(pane, 'reports-open')
  const d = { ...base, id: 'd', title: 'Later', subject: 'Later', at: 1_600_000_400_000, gist: 'Came later.', agent: '' }
  files.set(`${MEMORY}/reports/d/meta.json`, JSON.stringify(d))
  files.set(`${MEMORY}/reports/d/report.md`, 'Came later.\n')
  await pressed(old, 'report-archive')
  const later = await $.ui.mount({ ...LIST, requestId: 'report-d', surface: 'desktop' } as never)
  await until(async () => ((await keyed(later, 'report-archive'))?.props.label === 'Archive' ? true : undefined))
  await pressed(later, 'report-archive')
  await until(async () => keyed(list, 'unarchive-d'))
  await pressed(list, 'unarchive-d')
  expect(await until(async () => keyed(list, 'report-d'))).toBeDefined()
})

test('the results list is one line a row, newest first with no group of what waits: the five newest, the rest folded, rounds of one work as one row, archived and told as one', async ($, on) => {
  const { files } = world(on, { panes: ['codopus', 'reports'] })
  const base = { chat: 'c', chatId: 'c', folder: '/repo', files: [], gist: 'A long line that no row shows.' }
  const at = (n: number) => 1_700_000_000_000 - n * 60_000
  const reps = [
    // A video in three rounds by three pieces of work, each started from the one before, each saved earlier with a question listed
    { ...base, id: 'v1', title: 'Explainer video', subject: 'Claude workflow', at: at(60), agent: 'w1', waiting: [{ text: 'Keep the first cut?' }] },
    { ...base, id: 'v2', title: 'Video second cut', subject: 'Claude workflow', at: at(40), agent: 'w2', from: 'v1', waiting: [{ text: 'Keep the second cut?' }] },
    { ...base, id: 'v3', title: 'Video third cut', subject: 'Claude workflow', at: at(20), agent: 'w3', from: 'v2', waiting: [{ text: 'Keep the third cut?' }] },
    // Two looks on one subject whose titles lead with it
    { ...base, id: 'i1', title: 'Old-chat index: first', subject: 'Old-chat index', at: at(300), agent: 'w4' },
    { ...base, id: 'i2', title: 'Old-chat index: second', subject: 'Old-chat index', at: at(290), agent: 'w5' },
    // Eight more on one broad subject, none joined
    ...Array.from({ length: 8 }, (_, n) => ({ ...base, id: `p${n}`, title: `Panel change ${n}`, subject: 'Claude workflow', at: at(100 + n), agent: `x${n}` })),
  ]
  for (const r of reps) {
    files.set(`${MEMORY}/reports/${r.id}/meta.json`, JSON.stringify(r))
    files.set(`${MEMORY}/reports/${r.id}/report.md`, `${r.gist}\n`)
  }
  await $.session.start(start)
  const list = await $.ui.mount({ ...LIST, requestId: 'reports', props: { ...LIST.props, title: 'Results', bodyColumns: 80 }, surface: 'desktop' } as never)
  const titles = async () => (await list.findAll({ type: 'Button' })).filter(one => /^report-/.test(one.key ?? '')).map(one => String(one.props.label))
  // 13 reports are 10 rows: the video one, the index one, eight panel changes
  expect(await list.find({ type: 'Text', text: /^10$/ })).toBeDefined()
  expect((await list.findAll({ type: 'Text' })).filter(one => one.props.bold).map(one => one.text)).toEqual(['Results', 'Newest'])
  expect(await titles()).toEqual(['Video third cut', 'Panel change 0', 'Panel change 1', 'Panel change 2', 'Panel change 3'])
  // Nothing under a title: no finding, no subject, no question it lists, no mark; the time, Archive
  expect(await list.find({ type: 'Text', text: /long line|waiting|Keep the|Claude workflow/ })).toBeUndefined()
  expect((await list.findAll({ type: 'Text', text: /^●$/ })).length).toBe(0)
  const rowBoxes = (await list.drawn()) as unknown as { props?: { key?: string; height?: number }; children?: unknown[] }
  const heights: number[] = []
  const walk = (n: unknown) => {
    const one = n as { props?: { key?: string; height?: number }; children?: unknown[] }
    if (one?.props?.key?.startsWith('entry-')) heights.push(one.props.height ?? 0)
    for (const child of one?.children ?? []) walk(child)
  }
  walk(rowBoxes)
  expect(heights).toEqual([1, 1, 1, 1, 1])
  // The rest is one row that unfolds
  expect((await keyed(list, 'earlier-fold'))?.props.label).toBe('▸ Earlier 5')
  await pressed(list, 'earlier-fold')
  expect((await titles()).slice(5)).toEqual(['Panel change 4', 'Panel change 5', 'Panel change 6', 'Panel change 7', 'Old-chat index: second'])

  // The chat is told of the results, and of no question any of them lists
  const told = (await $.prompt.submit({ text: 'what waits', wait: false, origin: composer })).context?.join('\n') ?? ''
  expect(told).toContain('reports/v3/report.md')
  expect(told).not.toContain('Keep the third cut?')
  expect(told).not.toContain('Keep the first cut?')
  expect(told).not.toContain('Keep the second cut?')

  // Opened, its earlier rounds are listed inside it
  const tab = await $.ui.mount({ ...LIST, requestId: 'report-v3', surface: 'desktop' } as never)
  const kin = (await tab.findAll({ type: 'Button' })).map(one => String(one.props.label))
  expect(kin.some(label => label.includes('Video second cut · this result came from it'))).toBe(true)
  expect(kin.some(label => label.includes('Explainer video · earlier result'))).toBe(true)

  // Archived from its row, every round goes
  await pressed(list, 'archive-v3')
  await until(async () => (JSON.parse(files.get(`${MEMORY}/reports/v1/meta.json`) ?? '{}').archived ? true : undefined))
  expect(['v1', 'v2', 'v3'].map(id => Boolean(JSON.parse(files.get(`${MEMORY}/reports/${id}/meta.json`) ?? '{}').archived))).toEqual([true, true, true])
  expect(await until(async () => keyed(list, 'archived-fold'))).toBeDefined()
  expect((await keyed(list, 'archived-fold'))?.props.label).toBe('▸ Archived 1')
  // A task that handed in again is told once, its newest
  files.set(`${MEMORY}/reports/p0b/meta.json`, JSON.stringify({ ...base, id: 'p0b', title: 'Panel change 0 again', subject: 'Claude workflow', at: at(1), agent: 'x0' }))
  files.set(`${MEMORY}/reports/p0b/report.md`, 'Again.\n')
  await $.tool.call({ tool: 'mcp__codopus__recall', tool_use_id: 'r9', query: 'again' } as never)
  const again = (await $.prompt.submit({ text: 'and now', wait: false, origin: composer })).context?.join('\n') ?? ''
  expect(again).toContain('reports/p0b/report.md')
  expect(again).not.toContain('reports/p0/report.md')
})

// 20 Nov: with about a thousand results, Earlier unfolded every one of them, past what the app draws: the tab said only that it
// couldn't be shown, and Earlier seemed to do nothing
test('Earlier and Archived unfold a page of results at a time, with a row that shows more, so the tab is always drawn', async ($, on) => {
  const { files } = world(on)
  const base = { subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [], gist: 'Done.' }
  for (let n = 0; n < 700; n++) {
    const r = { ...base, id: `2026111${n % 10}-${String(1000 + n)}-result-${n}`, title: `Result number ${n} with a title of a usual length`, at: 1_700_000_000_000 - n * 60_000, agent: `w${n}`, ...(n >= 600 ? { archived: true } : {}) }
    files.set(`${MEMORY}/reports/${r.id}/meta.json`, JSON.stringify(r))
    files.set(`${MEMORY}/reports/${r.id}/report.md`, 'Done.\n')
  }
  await $.session.start(start)
  const list = await $.ui.mount({ ...LIST, requestId: 'reports', props: { ...LIST.props, title: 'Results', bodyColumns: 80 }, surface: 'desktop' } as never)
  const titles = async () => (await list.findAll({ type: 'Button' })).filter(one => /^report-/.test(one.key ?? '')).length
  expect(await until(async () => keyed(list, 'earlier-fold'))).toBeDefined()
  expect((await keyed(list, 'earlier-fold'))?.props.label).toBe('▸ Earlier 595')
  await pressed(list, 'earlier-fold')
  expect(await until(async () => ((await titles()) === 55 ? true : undefined))).toBe(true)
  expect(appDraws(await list.drawn()).isDrawn).toBe(true)
  expect((await keyed(list, 'earlier-more'))?.props.label).toBe('Show 50 more')
  await pressed(list, 'earlier-more')
  expect(await until(async () => ((await titles()) === 105 ? true : undefined))).toBe(true)
  // Shown past what the app draws, it takes pages back until it fits, never the tab's message alone
  for (let n = 0; n < 12; n++) await pressed(list, 'earlier-more')
  expect(await until(async () => ((await titles()) > 105 ? true : undefined))).toBe(true)
  expect(appDraws(await list.drawn()).isDrawn).toBe(true)
  expect(await list.find({ type: 'Text', text: "Codopus couldn't show this tab" })).toBeUndefined()
  // Folded and unfolded again, it starts at one page
  await pressed(list, 'earlier-fold')
  await pressed(list, 'earlier-fold')
  expect(await until(async () => ((await titles()) === 55 ? true : undefined))).toBe(true)
  // Archived the same way
  await pressed(list, 'archived-fold')
  expect(await until(async () => ((await titles()) === 105 ? true : undefined))).toBe(true)
  expect((await keyed(list, 'archived-more'))?.props.label).toBe('Show 50 more')
  expect(appDraws(await list.drawn()).isDrawn).toBe(true)
  await list.unmount()
})

test('work whose brief names one result on what it is about is a round of that work; one naming several, or one on something else, is not', async ($, on) => {
  const { files, clock } = world(on)
  const base = { subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [], gist: 'Done.', agent: 'w0' }
  for (const r of [{ ...base, id: '20261111-1853-explainer-video', title: 'Codopus explainer video', at: 1 }, { ...base, id: '20261111-1700-logo', title: 'Draw the logo', at: 2 }]) (files.set(`${MEMORY}/reports/${r.id}/meta.json`, JSON.stringify(r)), files.set(`${MEMORY}/reports/${r.id}/report.md`, "Done.\n"))
  await $.session.start(start)
  await $.prompt.submit({ text: 'make the video clearer', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Video second cut', prompt: `Start from ${MEMORY}/reports/20261111-1853-explainer-video/report.md` } as never)
  await $.agent.spawn({ ...spawn, description: 'Fix the panel', prompt: `Start from ${MEMORY}/reports/20261111-1853-explainer-video/report.md` } as never)
  await $.agent.spawn({ ...spawn, description: 'Video and logo', prompt: `Read ${MEMORY}/reports/20261111-1853-explainer-video/report.md and ${MEMORY}/reports/20261111-1700-logo/report.md` } as never)
  for (const id of ['a1', 'a2', 'a3']) await $.turn.complete({ agentId: id, answer: `Done ${id}.\n\n${'It is in the table. '.repeat(30)}`, durationMs: 1, isAborted: false, turnId: `t-${id}`, reason: 'answer' })
  await clock.advance(10)
  const metas = await until(async () => {
    const all = [...files.entries()].filter(([path]) => path.endsWith('/meta.json')).map(([, text]) => JSON.parse(text) as { agent: string; from?: string })
    return all.length === 5 ? all : undefined
  })
  expect(['a1', 'a2', 'a3'].map(id => metas?.find(one => one.agent === id)?.from ?? '')).toEqual(['20261111-1853-explainer-video', '', ''])
})

test('every button of the results list and of a result takes a new key whenever its drawing changes, and keeps it while nothing does, so the app never presses a handle that is gone', async ($, on) => {
  const { files, clock, opened } = world(on, { panes: ['codopus', 'reports'] })
  const base = { subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [], agent: '' }
  const put = (r: { id: string; title: string; at: number; waiting?: { text: string }[] }) => {
    files.set(`${MEMORY}/reports/${r.id}/meta.json`, JSON.stringify({ ...base, gist: 'It was found.', ...r }))
    files.set(`${MEMORY}/reports/${r.id}/report.md`, 'It was found, and it is written here in full.\n')
  }
  put({ id: 'bucket', title: 'FaceIQ bucket migration plan', at: 1_699_000_000_000, waiting: [{ text: 'Start step 0?' }] })
  put({ id: 'header', title: 'Rethink the panel header', at: 1_699_000_100_000, waiting: [{ text: 'Reopen the M4 chat?' }] })
  await $.session.start(start)
  const list = await $.ui.mount({ ...LIST, requestId: 'reports', props: { ...LIST.props, title: 'Results', bodyColumns: 80 }, surface: 'desktop' } as never)
  const keys = async () => (await list.findAll({ type: 'Button' })).map(one => String(one.key))
  const first = await keys()
  expect(first.some(key => /^report-bucket-\d+$/.test(key))).toBe(true)
  // Drawn again with nothing changed: the same keys, so the handles the app holds stay good
  await clock.advance(5000)
  expect(await keys()).toEqual(first)
  // A result arriving from another chat changes the drawing: no key stays, so the app takes every button afresh
  put({ id: 'fresh', title: 'Something new', at: 1_700_000_000_000 })
  // (a search of the memory reads the results again, as the panel's own look does)
  await $.tool.call({ tool: 'mcp__codopus__recall', tool_use_id: 't1', query: 'found' } as never)
  expect(await until(async () => ((await list.findAll({ type: 'Button' })).some(one => /^report-fresh-\d+$/.test(String(one.key))) || undefined))).toBe(true)
  const after = await keys()
  expect(after.filter(key => first.includes(key))).toEqual([])
  // and a press on either named result opens it, drawn
  await pressed(list, 'report-bucket')
  expect(await until(async () => opened.includes('report-bucket') || undefined)).toBe(true)
  await pressed(list, 'report-header')
  expect(await until(async () => opened.includes('report-header') || undefined)).toBe(true)
  const tab = await $.ui.mount({ ...LIST, requestId: 'report-header', props: { ...LIST.props, title: 'Rethink the panel header', bodyColumns: 80 }, surface: 'desktop' } as never)
  expect(await tab.find({ type: 'Text', text: /^Rethink the panel header$/ })).toBeDefined()
  const tabKeys = (await tab.findAll({ type: 'Button' })).map(one => String(one.key))
  // The result's own tab follows the same rule: changed on another Mac, it changes with no press here, and every key moves
  expect(await tab.find({ type: 'Text', text: 'Reopen the M4 chat?' })).toBeDefined()
  put({ id: 'header', title: 'Rethink the panel header', at: 1_699_000_100_000, waiting: [] })
  // (a result changed where it lies, with no new folder and no word of the change, is read again by a search or a drawing of
  // the Results tab once every result was last read over a minute ago)
  await clock.advance(61_000)
  await $.tool.call({ tool: 'mcp__codopus__recall', tool_use_id: 't2', query: 'found' } as never)
  expect(await until(async () => ((await tab.find({ type: 'Text', text: 'Reopen the M4 chat?' })) ? undefined : true))).toBe(true)
  expect((await tab.findAll({ type: 'Button' })).map(one => String(one.key)).filter(key => tabKeys.includes(key))).toEqual([])
})

test("each task is sorted into an area of the work in the background: its start gives it its area while it works, its result becomes that area's entry with its own pictures, and no next step is added, ticked or shown to the model; with no answer from the model the events wait and nothing changes, and a result never sets anything aside; the result's topic gets its state and the Latest block at the top of its page, and the area a log of the person's words", async ($, on) => {
  const AREAS = `${MEMORY}/progress/areas.json`
  const NOSE = `${MEMORY}/progress/areas/nose.json`
  let isDown = true
  const asked: string[] = []
  const answers = {
    start: { areas: ['nose'], entry: { title: 'Fix the nose' } },
    said: { areas: ['nose'], star: 'A nose for every face', next: { add: ['A nose that moves with the mouth'] } },
    result: { areas: ['nose'], state: 'nose fits side faces', entry: { title: 'Fixed the nose', kind: 'milestone', outcome: 'The nose fits side faces', pictures: ['nose.png', 'other.png'] }, next: { done: ['n1'], aside: ['n1'] }, aside: { task: 'a1', reason: 'Not needed' } },
  }
  const { files, clock } = world(on, {
    complete: e => {
      if (!e.system?.includes('map of one person')) return undefined
      asked.push(e.prompt)
      if (isDown) return null
      return JSON.stringify(e.prompt.includes('A task starts') ? answers.start : e.prompt.includes("A task's result") ? answers.result : answers.said)
    },
  })
  files.set(AREAS, JSON.stringify({ areas: [{ id: 'nose', name: 'Nose', goal: '', aim: 'A nose that fits every face', next: [{ id: 'n1', text: 'A nose that fits side faces', state: 'open', at: '' }] }] }))
  files.set('/private/tmp/s/scratchpad/nose.png', 'PNG')
  const queued = () => [...files.keys()].filter(path => path.startsWith(`${MEMORY}/progress/queue/`)).map(path => String(JSON.parse(files.get(path) ?? '{}').kind)).sort()
  const entries = () => (JSON.parse(files.get(NOSE) ?? '{"entries":[]}') as { entries: { task: string; title: string; at: string; kind: string; report: string; pictures: string[]; outcome: string; reason: string }[] }).entries
  const steps = () => (JSON.parse(files.get(AREAS) ?? '{}') as { areas: { next: { id: string; text: string; state: string }[] }[] }).areas[0]?.next ?? []
  await $.session.start(start)
  await $.prompt.submit({ text: 'fix the nose on side faces', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Fix the nose', prompt: 'fix the nose on side faces' } as never)
  // Each hook only queues; with no answer from the model the oldest waits for a later look, and nothing changes
  expect(await until(async () => (queued().length === 2 ? queued() : undefined))).toEqual(['said', 'start'])
  await clock.advance(5_000)
  await until(async () => asked.length || undefined)
  expect(files.has(NOSE)).toBe(false)
  expect(queued()).toEqual(['said', 'start'])
  expect(files.get(`${MEMORY}/progress/index.log`)).toContain('said failed: no answer, to try again')
  // Answered, the start gives the task its area while it works; the steps the model names are not kept, and it is shown none
  isDown = false
  await clock.advance(5 * 60_000)
  expect(await until(async () => entries()[0])).toMatchObject({ task: 'a1', title: 'Fix the nose', kind: 'task', report: '' })
  expect(steps().map(n => [n.text, n.state])).toEqual([['A nose that fits side faces', 'open']])
  expect(asked.at(-1)).toContain('- nose: Nose · A nose that fits every face\n  Newest entries:')
  expect(asked.join('\n')).not.toMatch(/next step/i)
  expect(queued()).toEqual([])
  // The person's words about the area are kept in its own log of them
  expect(files.get(`${MEMORY}/progress/areas/nose.said.md`)).toMatch(/^## \d{4}-\d\d-\d\dT[\d:.]+Z\nfix the nose on side faces\n\n$/)
  // and their own words for their north star are this month's, as they said them
  expect((await until(async () => JSON.parse(files.get(`${MEMORY}/progress/picture.json`) ?? '{"stars":[]}').stars.find((one: { own: boolean }) => one.own)))).toMatchObject({ text: 'A nose for every face', own: true })
  // Its result takes that entry's place, with only its own pictures; no step is ticked or set aside by it
  await $.tool.call({ tool: 'mcp__codopus__update', tool_use_id: 'u1', agentId: 'a1', name: 'Nose work', state: 'started' } as never)
  await $.turn.complete({ agentId: 'a1', answer: `The nose now fits side faces.\n\nThe picture: /private/tmp/s/scratchpad/nose.png\n`, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })
  await clock.advance(10)
  const folder = (await until(async () => [...files.keys()].find(path => path.startsWith(`${MEMORY}/reports/`) && path.endsWith('/meta.json'))) ?? '').replace('/meta.json', '')
  await clock.advance(5_000)
  expect(await until(async () => (entries()[0]?.report ? entries() : undefined))).toEqual([{ task: 'a1', title: 'Fixed the nose', at: expect.any(String), kind: 'milestone', outcome: 'The nose fits side faces', report: folder.split('/').pop(), pictures: [`${folder}/nose.png`], live: '', reason: '' }])
  expect(asked.at(-1)).toContain('This task is already in: nose')
  expect(steps().map(n => n.state)).toEqual(['open'])
  // Its topic's state line is the model's, and its page starts with the Latest block of the area: the newest entries, and nothing of what is next
  expect(await until(async () => (files.get(`${MEMORY}/index.md`) ?? '').includes('- Nose work |  |  | nose fits side faces |') || undefined)).toBe(true)
  expect(files.get(`${MEMORY}/streams/nose-work.md`)).toBe(
    `<!-- Latest: kept by Codopus from each result; the rest of the page is the tasks' -->\n## Latest (${entries()[0]?.at.slice(0, 10)})\n- Nose: A nose that fits every face\n  - ${entries()[0]?.at.slice(0, 10)} Fixed the nose: The nose fits side faces · ${folder}/report.md\n<!-- End of Latest -->\n`,
  )
})

test('a chat that loads draws its panel before its results are read and its work is checked for kept keys, and counts the results once read', async ($, on) => {
  // (both held until the test lets them go, as a Mac under load is slow to give them: read first, they held the panel at nothing)
  let free = () => {}
  const held = new Promise<void>(done => (free = done))
  const { files } = world(on, { slow: what => (what === `list ${MEMORY}/reports` || what.includes(' --hide ') ? held : undefined) })
  files.set('keychain:API_KEY', 'sk-test-123456')
  files.set(`${MEMORY}/reports/old/meta.json`, JSON.stringify({ subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [], agent: '', id: 'old', title: 'Old', at: 1_600_000_000_000, gist: 'Old one.' }))
  let isStarted = false
  void $.session.start(start).then(() => (isStarted = true))
  expect(await until(async () => isStarted || undefined)).toBe(true)
  const pane = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  // (drawn whole, with no results yet)
  expect(await keyed(pane, 'config-open')).toBeDefined()
  expect(await keyed(pane, 'reports-open')).toBeUndefined()
  free()
  expect(await until(async () => (await keyed(pane, 'reports-open'))?.props.label === 'Results 1' || undefined)).toBe(true)
})

test('a result that says what you have, where it is and how to see it opens with that, in the chat and on its page: the answer in bold, where it is, its picture large, what is left for you, Try it, Push it and the presses of its card, the rest alone folded under In full; Push it presses the go-ahead its task asks for', async ($, on) => {
  const ASKED = 'Build the plans and redo the pricing page'
  const SHORT = ['You now have four plans with checkout, and a pricing page with a slider.', '', '/private/tmp/s/scratchpad/pricing.png', 'Where it is: on staging', 'Try it: open https://staging.example.com/pricing and move the slider.', 'For you to do: try one checkout.'].join('\n')
  const REPORT = `${SHORT}\n\n---\n\nYearly is 20% off.`
  const talk: unknown[] = [
    { role: 'user', text: ASKED, toolUses: [] },
    { role: 'assistant', text: 'Starting a task.', uuid: 'r0', toolUses: [{ tool_use_id: 'launch', tool: 'Agent', input: { description: 'Pricing page' }, agentId: 'a1' }] },
    { role: 'user', text: '<task-notification>\n<task-id>a1</task-id>\n<status>completed</status>\n<summary>Agent "Pricing page" finished</summary>\n</task-notification>', toolUses: [] },
    { role: 'assistant', text: SHORT, uuid: 'r1', toolUses: [] },
  ]
  const { files, clock, resumed, appended, opened, mcps: mcp } = world(on, { talk, sips: argv => (argv.includes('-g') ? 'pixelWidth: 400\npixelHeight: 300\nhasAlpha: no\n' : undefined), bytes: path => (/thumbs\/|-band\./.test(path) ? 'AAAA' : undefined) })
  files.set('/private/tmp/s/scratchpad/pricing.png', 'PNG')
  await $.session.start(start)
  await $.prompt.submit({ text: ASKED, wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Pricing page', prompt: ASKED } as never)
  // It asks for the go-ahead to push before it hands in
  files.set('/repo/wt/.release', 'mods/codopus/bin/release')
  files.set('git:top', '/repo/wt')
  files.set('git:branch', 'pricing')
  await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'q1', agentId: 'a1', text: 'Push the pricing page to main?', choices: ['Push it'], release: '/repo/wt' } as never)
  await $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: REPORT } as never)
  await $.turn.complete({ agentId: 'a1', answer: REPORT, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })
  await clock.advance(10)
  expect(await until(async () => [...files.keys()].find(path => path.startsWith(`${MEMORY}/reports/`) && path.endsWith('/meta.json')))).toBeDefined()
  const reply = await $.ui.mount({ plugin: 'codopus', component: 'AssistantMessage', requestId: 'r1', props: { text: SHORT, isFirstOfReply: true }, surface: 'desktop' } as never)
  const lead = await until(async () => reply.find({ type: 'Text', text: 'You now have four plans with checkout, and a pricing page with a slider.' }))
  for (let n = 0; n < 10; n++) await clock.advance(200)
  // In the chat's Result box: the answer in bold, where it is, the picture drawn large, and the three presses; the labelled lines and
  // the rest are folded under In full
  expect(lead?.props.bold).toBe(true)
  // where it is names its site, from the page Try it opens, and a press on it opens that page (7 Dec)
  expect(await reply.find({ type: 'Text', text: '● On staging · staging.example.com/pricing ↗' })).toBeDefined()
  expect(await until(async () => (await reply.findAll({ type: 'Svg' })).find(svg => String(svg.props.alt).startsWith('Picture: pricing.png')))).toBeDefined()
  const labels = async (drawn: typeof reply) => (await drawn.findAll({ type: 'Button' })).filter(b => /^glance-(try|push|ask|talk|done|fold)-/.test(b.key ?? '')).map(b => String(b.props.label))
  // (its presses are its card's, under the same names; it asks for the go-ahead, so it is not yet Delivered: no Talk, no Mark as done)
  expect(await labels(reply)).toEqual(['Try it', 'Push it', 'Give feedback', '▸ In full'])
  // what is left for the person stands above the fold, and the reply's head has no second press that writes to the task
  expect((await reply.find({ type: 'Markdown', text: 'Try one checkout.' }))?.key).toBe('glance-todo-words')
  expect(await keyed(reply, 'task-reply-a1')).toBeUndefined()
  expect(await reply.find({ type: 'Markdown', text: /Yearly is 20% off/ })).toBeUndefined()
  const fold = (await reply.findAll({ type: 'Button' })).find(b => /^glance-fold-/.test(b.key ?? ''))
  await pressed(reply, fold?.key ?? '')
  expect((await until(async () => reply.find({ type: 'Markdown', text: /Yearly is 20% off/ })))?.props.text).toBe('Yearly is 20% off.')
  // Try it opens the page where it is: beside the chat in the app's browser
  await pressed(reply, (await reply.findAll({ type: 'Button' })).find(b => /^glance-try-/.test(b.key ?? ''))?.key ?? '')
  expect(await until(async () => mcp.find(call => call.tool === 'navigate'))).toEqual({ server: 'Claude_Browser', tool: 'navigate', args: { url: 'https://staging.example.com/pricing' } })
  await pressed(reply, (await reply.findAll({ type: 'Button' })).find(b => /^glance-chip-open/.test(b.key ?? ''))?.key ?? '')
  expect(await until(async () => (mcp.filter(call => call.tool === 'navigate').length === 2 ? mcp.filter(call => call.tool === 'navigate').map(call => call.args) : undefined))).toEqual([{ url: 'https://staging.example.com/pricing' }, { url: 'https://staging.example.com/pricing' }])
  // Its page opens the same way, with what you asked above it and the whole result under In full
  // (opened from Result on the reply, as the person opens it)
  const id = `report-${[...files.keys()].find(path => path.startsWith(`${MEMORY}/reports/`) && path.endsWith('/meta.json'))?.split('/').slice(-2)[0]}`
  await pressed(reply, 'task-result-a1')
  await until(async () => opened.includes(id) || undefined)
  const one = await $.ui.mount({ ...LIST, requestId: id, props: { ...LIST.props, title: 'Pricing page', bodyColumns: 80 }, surface: 'desktop' } as never)
  await until(async () => one.find({ type: 'Text', text: '“Build the plans and redo the pricing page”' }))
  expect((await one.findAll({ type: 'Text' })).filter(text => text.props.bold).map(text => text.text)).toEqual(['Pricing page', 'You asked', 'You now have four plans with checkout, and a pricing page with a slider.', 'For you to do', 'Follow-up'])
  expect(await labels(one)).toEqual(['Try it', 'Push it', 'Give feedback'])
  expect(await one.find({ type: 'Text', text: 'Summary' })).toBeUndefined()
  await pressed(one, (await one.findAll({ type: 'Button' })).find(b => /^report-fold-/.test(b.key ?? ''))?.key ?? '')
  expect(await until(async () => one.find({ type: 'Text', text: 'The whole result' }))).toBeDefined()
  // Push it presses the go-ahead its task asks for: the release is allowed and the task told, as the press on its card does
  await pressed(one, (await one.findAll({ type: 'Button' })).find(b => /^glance-push-/.test(b.key ?? ''))?.key ?? '')
  expect(await until(async () => [...resumed, ...appended].find(line => line.startsWith('a1: ') && line.includes('pressed "Push it" in answer to your question')))).toContain('Push the pricing page to main?')
  // and it shows at once that it was pressed: the button stays in its place, greyed, saying it is going, on its page and in the chat (9 Dec)
  for (const drawn of [one, reply]) {
    expect((await until(async () => (await drawn.findAll({ type: 'Button' })).find(b => /^glance-pushed-/.test(b.key ?? ''))))?.props).toMatchObject({ label: '✓ Pushing…', dimColor: true })
    expect((await drawn.findAll({ type: 'Button' })).some(b => /^glance-push-/.test(b.key ?? ''))).toBe(false)
  }
})

// A finished task whose result says it is saved as a branch, and asks nothing: its result in the chat, with Push it
const pushedWorld = async ($: Parameters<TestBody>[0], on: On) => {
  const ASKED = 'Put proper textures on the heads'
  const SHORT = ['You now have proper textures on every head.', '', 'Where it is: saved as a branch head-texture-sheet'].join('\n')
  const talk: unknown[] = [
    { role: 'user', text: ASKED, toolUses: [] },
    { role: 'assistant', text: 'Starting a task.', uuid: 'r0', toolUses: [{ tool_use_id: 'launch', tool: 'Agent', input: { description: 'Head textures' }, agentId: 'a1' }] },
    { role: 'user', text: '<task-notification>\n<task-id>a1</task-id>\n<status>completed</status>\n<summary>Agent "Head textures" finished</summary>\n</task-notification>', toolUses: [] },
    { role: 'assistant', text: SHORT, uuid: 'r1', toolUses: [] },
  ]
  const w = world(on, { talk })
  w.files.set(`${MEMORY}/config.json`, JSON.stringify({ name: 'Sam' }))
  await $.session.start(start)
  await $.prompt.submit({ text: ASKED, wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Head textures', prompt: ASKED } as never)
  w.files.set('git:top', '/repo/wt')
  w.files.set('git:branch', 'head-texture-sheet')
  w.files.set('/repo/wt/README.md', '')
  await $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: SHORT } as never)
  await $.turn.complete({ agentId: 'a1', answer: SHORT, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })
  await w.clock.advance(10)
  const reply = await $.ui.mount({ plugin: 'codopus', component: 'AssistantMessage', requestId: 'r1', props: { text: SHORT, isFirstOfReply: true }, surface: 'desktop' } as never)
  const push = await until(async () => (await reply.findAll({ type: 'Button' })).find(b => /^glance-push-/.test(b.key ?? '')))
  expect(push?.props.label).toBe('Push it')
  await pressed(reply, push?.key ?? '')
  // At once the button stays greyed, saying it is going, and the task is told the press is its go-ahead
  expect((await until(async () => (await reply.findAll({ type: 'Button' })).find(b => /^glance-pushed-/.test(b.key ?? ''))))?.props).toMatchObject({ label: '✓ Pushing…', dimColor: true })
  expect((await reply.findAll({ type: 'Button' })).some(b => /^glance-push-/.test(b.key ?? ''))).toBe(false)
  expect(await until(async () => [...w.resumed, ...w.appended].find(line => line.startsWith('a1: ') && line.includes('Sam pressed "Push it" on your result')))).toContain('their go-ahead, the same as a press on your card')
  const release = (id: string) => $.tool.call({ tool: 'Bash', tool_use_id: id, agentId: 'a1', command: `hold x${id}; /plug/codopus/bin/release` } as never) as Promise<{ deny?: string }>
  // Let through, with nothing put on its card
  const through = async (id: string) => {
    const call = release(id)
    const run = await until(async () => w.held.get(`x${id}; /plug/codopus/bin/release`))
    expect(run).toBeDefined()
    expect((await read$todos(w.files)).ask).toBeUndefined()
    run?.('released')
    expect((await call).deny).toBeUndefined()
  }
  return { ...w, reply, through }
}

test("a result's Push it pressed while its task asks for nothing is that task's go-ahead all the same: its release goes through with no question on its card", async ($, on) => {
  const { through } = await pushedWorld($, on)
  await through('rl1')
})

test("a result's Push it pressed while its task asks for nothing answers the go-ahead that task asks for after it, with nothing on its card, and lets its release through", async ($, on) => {
  const { through, files } = await pushedWorld($, on)
  const asked = (await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'q1', agentId: 'a1', text: 'Push the head textures to main?', details: 'It puts the head textures on main.\nPush it: they go on main.', choices: ['Push it'], release: '/repo/wt' } as never)) as { result?: string }
  expect(asked.result).toContain('Sam already pressed "Push it" on your result, which is this go-ahead')
  expect((await read$todos(files)).ask).toBeUndefined()
  await through('rl1')
})

