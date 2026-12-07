// A task's own screen (bin/screen): its card's line and View screen, a question's View screen, and its end with its task

test("a task serving a screen of its own says so on its card with View screen, which opens the person's window onto it; a question asked with `screen` has View screen too, which opens that window with their hands on it, and without a screen the task is told to start one; and a screen left serving is stopped once its task is delivered", async ($, on) => {
  const ran: string[] = []
  world(on, { slow: what => (/bin\/screen /.test(what) ? void ran.push(what.replace(/^run \S*bin\/screen /, '')) : undefined) })
  await $.session.start(start)
  await $.agent.spawn({ ...spawn, prompt: 'Fix the nose in /repo' } as never)
  const pane = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  const views = async () => (await pane.findAll({ type: 'Button' })).filter(one => one.props.label === 'View screen')
  // With no screen of its own, its card has no line and no button, and a question about one is told why it has none
  const early = await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Sign in to Google on my screen.', choices: ['I signed in'], screen: true } as never)
  expect(early.result).toContain('`screen` was left out: you have no screen of your own running')
  expect(await views()).toEqual([])
  // Serving one: the card says so, and View screen opens the window, to watch
  await $.tool.call({ tool: 'Bash', tool_use_id: 's1', agentId: 'a1', command: "'/mods/codopus/bin/screen' fix-the-nose start --size 1280x800", description: 'Serve its own screen', run_in_background: true } as never)
  expect((await until(async () => pane.find({ type: 'Text', text: 'Using its own screen' })))?.text).toBe('Using its own screen')
  await pressed(pane, 'screen-view-a1')
  expect(await until(async () => ran.find(one => one.includes(' view ')))).toBe('fix-the-nose view --title Fix the nose')
  // Asked again with its screen there: the question has the button too, a press opens the window with the person's hands on it
  const asked = await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: 'Sign in to Google on my screen.', choices: ['I signed in'], screen: true } as never)
  expect(asked.result).toContain('It has a View screen button')
  expect(asked.result).toContain('fix-the-nose back`')
  const onAsk = await until(async () => (await views()).find(one => !/^screen-view-a1-/.test(one.key ?? '')))
  await pane.press({ key: onAsk?.key ?? 'no View screen on the question' })
  expect(await until(async () => ran.find(one => one.includes('--control')))).toBe('fix-the-nose view --control --title Fix the nose')
  // Delivered with the screen still serving: it is stopped, once
  expect(ran.filter(one => one.endsWith(' stop'))).toEqual([])
  await $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: 'Fixed the nose.' } as never)
  await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a1' } as never)
  expect(await until(async () => ran.find(one => one.endsWith(' stop')))).toBe('fix-the-nose stop')
  await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't2', reason: 'answer' } as never)
  expect(ran.filter(one => one.endsWith(' stop'))).toEqual(['fix-the-nose stop'])
})
