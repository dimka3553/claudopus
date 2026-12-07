// A task's own screen (bin/screen): its card's line and View screen, a question's View screen, and its end with its task

test("a task serving a screen of its own says so on its card with View screen, which opens the person's window onto it; a question asked with `screen` has View screen too, which opens that window with their hands on it, and without a screen the task is told to start one; and a screen left serving is stopped once its task is delivered", async ($, on) => {
  const ran: string[] = []
  world(on, { slow: what => (/bin\/screen /.test(what) ? void ran.push(what.replace(/^run \S*bin\/screen /, '')) : undefined) })
  await $.session.start(start)
  await $.agent.spawn({ ...spawn, prompt: 'Fix the nose in /repo' } as never)
  const pane = await $.ui.mount({ ...LIST, surface: 'desktop' } as never)
  const views = async () => (await pane.findAll({ type: 'Button' })).filter(one => one.props.label === 'View screen')
  // One that asks for a go-ahead, or for a single press on a page, is shown at once
  for (const [id, text, details] of [['w4', 'Buy the smallest pack on iproyal.com for about $7?', ''], ['w5', 'Create a key for the meeting voice?', 'At https://platform.openai.com/api-keys, press Create new secret key.']]) {
    expect(String((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: id, agentId: 'a1', text, details, choices: ['Go ahead'] } as never)).result)).not.toContain('Not shown')
    await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: `${id}-clear`, agentId: 'a1', text: '' } as never)
  }
  // A question that sends the person to a website to do its steps there alone, a key's `from` too, is turned back once, with how to
  // do them on its own screen (7 Dec: the proxy key asked for with "go to the dashboard, sign up, buy the smallest pack"); asked
  // again as it is, it is shown, as a task no screen can serve still needs it
  const sendsAway = { tool: 'mcp__codopus__ask', agentId: 'a1', text: 'Paste the proxy line for the download service.', key: 'YT_PROXY_URL', from: 'Go to https://dashboard.iproyal.com, sign up, buy the smallest residential pack, pick sticky sessions and copy the proxy line.' }
  const away = String((await $.tool.call({ ...sendsAway, tool_use_id: 'w1' } as never)).result)
  expect(away).toMatch(/^Not shown: this question sends the person to a website to do its steps there alone\. Do them yourself on a screen of your own: `\S*bin\/screen NAME start`/)
  expect(away).toContain('bin/secret KEY --keep`')
  expect(await pane.find({ type: 'Text', text: /Paste the proxy line/ })).toBeUndefined()
  expect(String((await $.tool.call({ ...sendsAway, tool_use_id: 'w2' } as never)).result)).not.toContain('Not shown')
  await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'w3', agentId: 'a1', text: '' } as never)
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
