// The keys remembered: names and stores only, made again from the stores, read by work in keys.md, and an ask for a kept key refused;
// and how a password or a key a command waits for is asked and given

// Made-up keys, as a person would have given them, in each store
const keysLaid = (files: Map<string, string>) => {
  files.set('secret:ELEVENLABS_API_KEY', 'el-made-up-value-0001')
  files.set('secret:KAGGLE_KEY', 'kg-made-up-value-0002')
  files.set('keychain-entry:elevenlabs-api\tsam', '')
  // An app's own storage is not a key someone gave
  files.set('keychain-entry:Chrome Safe Storage\tChrome', '')
  // An account named by what is in fact a kept value, as a slip could leave it: hidden in the list like any other
  files.set('keychain-entry:other-api\tkg-made-up-value-0002', '')
  files.set(`${MEMORY}/index.md`, '# Streams\n\nname | repo | session | state | summary\n\n- Render | /repo/render |  | going | Renders\n')
  files.set('/repo/render/.env.local', 'export OPENAI_API_KEY=env-made-up-value-0003\nVOICE_ID=abc\nDB_PASSWORD = env-made-up-value-0004\nNEXT_PUBLIC_STRIPE_KEY=pk_made_up\n')
  files.set('/repo/render/.env.example', 'EXAMPLE_TOKEN=x\n')
  files.set('sbos:secrets', JSON.stringify([
    { name: 'elevenlabs-key', label: 'ElevenLabs API key', put_in: false, value: 'sbos-made-up-value-0005' },
    { name: 'github-token', label: 'GitHub read-only token', put_in: true, secret: 'sbos-made-up-value-0006' },
    { name: 'labs', label: "Labs' production database", database: true, put_in: true },
    // labels that carry a kept value, as a slip could leave them: one with a | in it, one long enough to be cut
    { name: 'odd-one', label: `pipe ${'pp|made-up-value-0009'} and ${'x'.repeat(70)} long-made-up-value-0010`, put_in: false },
  ]))
  files.set('secret:PIPE_KEY', 'pp|made-up-value-0009')
  files.set('secret:LONG_KEY', 'long-made-up-value-0010')
}
const VALUES = ['el-made-up-value-0001', 'kg-made-up-value-0002', 'env-made-up-value-0003', 'env-made-up-value-0004', 'sbos-made-up-value-0005', 'sbos-made-up-value-0006', 'made-up-value-0009', 'long-made-up', 'pk_made_up']

test('the list of keys holds every store\'s names and never a value', async ($, on) => {
  const { files, logged } = world(on)
  keysLaid(files)
  // What the person's details record for a key, and the password an account names, is the list's For
  files.set(`${MEMORY}/details.json`, JSON.stringify({ accounts: [{ site: 'kaggle.com', user: 'sam@example.com', password: 'KAGGLE_KEY' }], keys: { ELEVENLABS_API_KEY: { for: 'voices for the film', site: 'elevenlabs.io', account: 'sam@example.com' } } }))
  await $.session.start(start)
  // SBOS's list, as a piece of work reads it, is taken in
  await $.tool.call({ tool: 'mcp__sbos__secrets', tool_use_id: 's1', agentId: 'w1' } as never)
  const shown = files.get(`${MEMORY}/keys.md`) ?? ''
  for (const name of ['ELEVENLABS_API_KEY', 'KAGGLE_KEY', "Codopus's keychain", '| elevenlabs-api |', 'OPENAI_API_KEY', 'DB_PASSWORD', '/repo/render/.env.local', 'elevenlabs-key', 'asked, not given', 'github-token', 'SBOS secrets'])
    expect(shown).toContain(name)
  expect(shown).toContain('| ELEVENLABS_API_KEY | voices for the film · elevenlabs.io · sam@example.com |')
  expect(shown).toContain('| KAGGLE_KEY | the password of sam@example.com · kaggle.com |')
  expect(shown).toContain('| PIPE_KEY |  |')
  // Not a key: an app's own storage, a variable that holds none, and an example file
  for (const name of ['Chrome', 'VOICE_ID', 'EXAMPLE_TOKEN', 'NEXT_PUBLIC_STRIPE_KEY']) expect(shown).not.toContain(name)
  // Another app's account that is not a name stays out of the list
  expect(shown).not.toContain('/ sam')
  // A database in SBOS is used through its query
  expect(shown).toMatch(/\| labs \|[^\n]*`query`/)
  // No value anywhere: the list, its state, the log, what the work was told
  const everything = [...files].filter(([key]) => key.startsWith(MEMORY)).map(([key, text]) => `${key}\n${text}`).join('\n') + logged.join('\n')
  for (const value of VALUES) expect(everything).not.toContain(value)
  // A kept value in a label is hidden before the label is cut
  expect(files.get(`${MEMORY}/keys.md`)).toContain('pipe [hidden PIPE_KEY] and')
  // What a task records for a key with the details runner is in the list as that command ends
  files.set(`${MEMORY}/details.json`, JSON.stringify({ keys: { PIPE_KEY: { for: 'the pipeline' } } }))
  await $.tool.call({ tool: 'Bash', tool_use_id: 'd1', agentId: 'w1', command: "/plug/bin/details key PIPE_KEY --for 'the pipeline'" } as never)
  expect(files.get(`${MEMORY}/keys.md`)).toContain('| PIPE_KEY | the pipeline |')
})

test('a key taken out of a store goes from the list, and nothing is written when the list cannot be checked for kept values', async ($, on) => {
  const { files } = world(on)
  keysLaid(files)
  await $.session.start(start)
  await $.tool.call({ tool: 'Bash', tool_use_id: 'b1', agentId: 'w1', command: '/plug/bin/secret KAGGLE_KEY here true' } as never)
  expect(files.get(`${MEMORY}/keys.md`)).toContain('KAGGLE_KEY')
  files.delete('secret:KAGGLE_KEY')
  await $.tool.call({ tool: 'Bash', tool_use_id: 'b2', agentId: 'w1', command: '/plug/bin/secret KAGGLE_KEY --forget' } as never)
  expect(files.get(`${MEMORY}/keys.md`)).not.toContain('| KAGGLE_KEY |')
  expect(files.get(`${MEMORY}/keys.md`)).toContain('ELEVENLABS_API_KEY')
  // SBOS's next list drops what it no longer holds
  await $.tool.call({ tool: 'mcp__sbos__secrets', tool_use_id: 's1', agentId: 'w1' } as never)
  expect(files.get(`${MEMORY}/keys.md`)).toContain('github-token')
  files.set('sbos:secrets', '[]')
  await $.tool.call({ tool: 'mcp__sbos__secrets', tool_use_id: 's2', agentId: 'w1' } as never)
  expect(files.get(`${MEMORY}/keys.md`)).not.toContain('github-token')
  // A kept value that is also a word of the list's own shape changes nothing else in it
  files.set('secret:SHORT_PIN', 'true')
  await $.tool.call({ tool: 'Bash', tool_use_id: 'b5', agentId: 'w1', command: '/plug/bin/secret SHORT_PIN here true' } as never)
  expect(files.get(`${MEMORY}/keys.md`)).toContain('| SHORT_PIN |')
  expect(JSON.parse(files.get(`${MEMORY}/keys.json`) ?? '{}').entries.every((one: { isPresent: unknown }) => typeof one.isPresent === 'boolean')).toBe(true)
  files.delete('secret:SHORT_PIN')
  // A keychain that does not answer is not read as an empty one: what was known of it stays
  files.set('keyring:refused', 'yes')
  await $.tool.call({ tool: 'Bash', tool_use_id: 'b4', agentId: 'w1', command: '/plug/bin/secret ELEVENLABS_API_KEY here true' } as never)
  expect(files.get(`${MEMORY}/keys.md`)).toContain('| ELEVENLABS_API_KEY |')
  files.delete('keyring:refused')
  // A hiding that fails leaves the list as it was
  const before = files.get(`${MEMORY}/keys.md`)
  files.set('secret:refused', 'yes')
  files.set('secret:NEW_TOKEN', 'new-made-up-value-0007')
  await $.tool.call({ tool: 'Bash', tool_use_id: 'b3', agentId: 'w1', command: '/plug/bin/secret NEW_TOKEN here true' } as never)
  expect(files.get(`${MEMORY}/keys.md`)).toBe(before)
})

test('an ask for a key the list has is refused with where it is; a key not kept is asked for with its box; an ask to paste a key with no box is refused', async ($, on) => {
  const { files } = world(on)
  keysLaid(files)
  await $.session.start(start)
  await $.tool.call({ tool: 'mcp__sbos__secrets', tool_use_id: 's1', agentId: 'w1' } as never)
  // SBOS asked for a key Codopus's keychain keeps under another name: the ElevenLabs ask of 15 Nov
  const sbos = await $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'a1', agentId: 'w1', name: 'elevenlabs-key', label: 'ElevenLabs API key' } as never)
  expect(sbos.deny).toContain('ELEVENLABS_API_KEY')
  expect(sbos.deny).toContain("Codopus's keychain")
  expect(sbos.deny).toMatch(/bin\/secret ELEVENLABS_API_KEY here/)
  // one SBOS has put in already
  expect((await $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'a2', agentId: 'w1', name: 'github-token', label: 'GitHub' } as never)).deny).toContain('SBOS secrets')
  // The panel's ask for one
  expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'a3', agentId: 'w1', text: 'Paste your ElevenLabs API key', details: 'For the transcripts.' } as never)).deny).toContain('ELEVENLABS_API_KEY')
  expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'a4', agentId: 'w1', text: 'Paste KAGGLE_KEY in the box' } as never)).deny).toContain('KAGGLE_KEY')
  // The secret runner under a name it does not keep, or asked to take a kept one in again
  expect((await $.tool.call({ tool: 'Bash', tool_use_id: 'a5', agentId: 'w1', command: "/plug/bin/secret ELEVENLABS_KEY here 'curl x'" } as never)).deny).toContain('ELEVENLABS_API_KEY')
  expect((await $.tool.call({ tool: 'Bash', tool_use_id: 'a6', agentId: 'w1', command: '/plug/bin/secret ELEVENLABS_API_KEY --add' } as never)).deny).toMatch(/`key` set to ELEVENLABS_API_KEY to replace it/)
  // A second key for the same service is asked with its box, never by taking the saved one out first (21 Nov, the Sentry key)
  const second = (await $.tool.call({ tool: 'Bash', tool_use_id: 'a7', agentId: 'w1', command: "/plug/bin/secret ELEVENLABS_KEY here 'curl x'" } as never)).deny
  expect(second).toMatch(/`key` set to ELEVENLABS_KEY for a second key beside it/)
  expect(second).not.toMatch(/--forget/)
  // What is fine: the kept name used, a key not kept, an ask that is not for a key, and SBOS's own agents' keys
  expect((await $.tool.call({ tool: 'Bash', tool_use_id: 'f1', agentId: 'w1', command: "/plug/bin/secret ELEVENLABS_API_KEY here 'curl x'" } as never)).deny).toBeUndefined()
  expect((await $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'f2', agentId: 'w1', name: 'stripe-customers-key', label: 'Stripe' } as never)).deny).toBeUndefined()
  // An ask to paste a key that is not kept, with no box: refused with how to ask for one; with `key`, never refused
  expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'f3', agentId: 'w1', text: 'Paste your Stripe key', details: 'x' } as never)).deny).toMatch(/has no box to paste it in[^\n]*`key`[^\n]*`from`/)
  for (const key of ['STRIPE_KEY', 'ELEVENLABS_API_KEY', 'ELEVENLABS_READ_KEY'])
    expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: `k-${key}`, agentId: 'w1', text: 'Paste your ElevenLabs API key', key, from: 'https://example.com/keys' } as never)).deny).toBeUndefined()
  // A key put somewhere else, given with a Copy or a command, is no key given here
  expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'f6', agentId: 'w1', text: 'Paste the Stripe key into Vercel', copy: 'STRIPE_KEY' } as never)).deny).toBeUndefined()
  expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'f4', agentId: 'w1', text: 'Release the list of keys?', details: 'It lists ElevenLabs and Kaggle.', choices: ['Release it'] } as never)).deny).toBeUndefined()
  expect((await $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'f5', agentId: 'w1', name: 'elevenlabs-key', label: 'x', agent: 'bot' } as never)).deny).toBeUndefined()
  // An ask made leaves its name in the list as asked, not given
  expect(files.get(`${MEMORY}/keys.md`)).toMatch(/\| stripe-customers-key \|[^\n]*asked, not given/)
  // No false refusals: a name inside another word, a database of SBOS's, a key with other words in its name
  for (const text of ['Paste the Replicate API token for the FaceIQ Labs app', 'Paste the Clipify webhook secret', 'Paste your Labs login key'])
    expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: `n-${text.length}`, agentId: 'w1', text } as never)).deny).toMatch(/^Not shown: a question that asks/)
  expect((await $.tool.call({ tool: 'Bash', tool_use_id: 'n1', agentId: 'w1', command: "/plug/bin/secret GITHUB_PAT here 'gh x'" } as never)).deny).toBeUndefined()
  // The most specific kept key is the one named
  files.set('secret:KAGGLE_USERNAME', 'kgu-made-up')
  await $.tool.call({ tool: 'Bash', tool_use_id: 'n2', agentId: 'w1', command: '/plug/bin/secret KAGGLE_USERNAME here true' } as never)
  expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'n3', agentId: 'w1', text: 'Type your Kaggle username for the login' } as never)).deny).toContain('KAGGLE_USERNAME')
  // What it is about counts when the ask is to paste something; asked again on purpose, naming the kept key as it is, it is shown
  expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'd1', agentId: 'w1', text: 'Paste the key in the box', details: 'It is your ElevenLabs API key.' } as never)).deny).toContain('ELEVENLABS_API_KEY')
  expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'd2', agentId: 'w1', text: 'Paste your ElevenLabs API key', details: 'The kept ELEVENLABS_API_KEY is refused by ElevenLabs: 401.' } as never)).deny).toMatch(/^Not shown: a question that asks/)
  expect((await $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'd3', agentId: 'w1', name: 'elevenlabs-key', label: 'x', for: 'ELEVENLABS_API_KEY in the keychain answers 401' } as never)).deny).toBeUndefined()
  // A word for a key after other words is another key; the word secret in a command that runs no runner is no ask
  files.set('secret:STRIPE_SECRET_KEY', 'st-made-up-value-0011')
  await $.tool.call({ tool: 'Bash', tool_use_id: 'n4', agentId: 'w1', command: '/plug/bin/secret STRIPE_SECRET_KEY here true' } as never)
  for (const text of ['Paste the Stripe webhook signing secret', 'Paste the Stripe publishable key', 'Type your GitHub login email'])
    expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: `s-${text.length}`, agentId: 'w1', text } as never)).deny ?? '').not.toContain('STRIPE_SECRET_KEY')
  for (const command of ['git commit -m "keep the secret STRIPE_KEY here for now"', 'kubectl get secret STRIPE_KEY default'])
    expect((await $.tool.call({ tool: 'Bash', tool_use_id: `k-${command.length}`, agentId: 'w1', command } as never)).deny).toBeUndefined()
  expect((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 's1', agentId: 'w1', text: 'Paste your Stripe secret key' } as never)).deny).toContain('STRIPE_SECRET_KEY')
  // The runner by other paths to it
  for (const command of ["cd /plug/bin && ./secret ELEVENLABS_KEY here 'x'", "/plug/bin//secret ELEVENLABS_KEY here 'x'"])
    expect((await $.tool.call({ tool: 'Bash', tool_use_id: `p-${command.length}`, agentId: 'w1', command } as never)).deny).toContain('ELEVENLABS_API_KEY')
  // An ask in SBOS for one it holds leaves it held
  await $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'h1', agentId: 'w1', name: 'github-token', label: 'GitHub', for: 'github-token answers 401' } as never)
  expect(files.get(`${MEMORY}/keys.md`)).toMatch(/\| github-token \|[^\n]*present/)
})

test('work never writes the list of keys itself, by any tool', async ($, on) => {
  world(on)
  await $.session.start(start)
  expect((await $.tool.call({ tool: 'Write', tool_use_id: 'w1', agentId: 'w1', file_path: `${MEMORY}/keys.md`, content: 'X' } as never)).deny).toBeDefined()
  expect((await $.tool.call({ tool: 'Bash', tool_use_id: 'w2', agentId: 'w1', command: 'echo x > ~/.claude/codopus/keys.json' } as never)).deny).toBeDefined()
})

test("a password and a key a command waits for are each one block (its label, the question in amber, its buttons); typed in the box above the chat on the desktop and in the block's one field in the terminal; given or refused, one grey line says so and the value is nowhere on screen", async ($, on) => {
  const { files, clock, keep, settle, keychain, logged, appended } = world(on)
  await $.session.start(start)
  await $.prompt.submit({ text: 'deploy it', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Deploy the site', prompt: 'deploy it' } as never)
  // One command of the task waits for a Mac's password, another for a key
  void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-1', agentId: 'a1', command: "hold /plug/codopus/bin/admin m4 'id -u'" } as never))
  void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-2', agentId: 'a1', command: 'hold /plug/codopus/bin/secret STRIPE_KEY here deploy' } as never))
  const list = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  const bar = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  type Site = typeof list
  const PASSWORD = { kind: 'admin', host: 'm4', key: BOX_PUBLIC }
  const KEY = { kind: 'secret', name: 'STRIPE_KEY' }
  const PASSWORD_ASKS = 'The password of m4 is needed to run this as admin.'
  const KEY_ASKS = "STRIPE_KEY is needed to run this task's command."
  let made = 0
  const asked = async (request: Record<string, unknown>) => {
    const id = `${(made += 1)}a1e2d3c-4b5a-4987-a654-3210fedcba98`
    files.set(`${MEMORY}/boxes/${id}.json`, JSON.stringify({ id, ...request, chat: 'engine-id', at: 1_700_000_000_000 }))
    await clock.advance(1000)
    return id
  }
  const buttons = async (site: Site, id: string) => (await site.findAll({ type: 'Button' })).filter(b => (b.key ?? '').startsWith(`box-${id}-`))
  const fields = async (site: Site, id: string) => (await site.findAll({ type: 'Input' } as never)).filter(one => (one.key ?? '').includes(id))
  const all = async (site: Site) => (await site.findAll({ type: 'Text' })).map(one => String(one.text ?? ''))
  const press = async (site: Site, id: string, label: string) => site.press({ key: (await until(async () => (await buttons(site, id)).find(b => b.props.label === label)))?.key ?? '' })
  // Gone from the panel, with one grey line of what was done in its place, and nothing green
  const gone = async (site: Site, id: string, line: string) => {
    expect((await until(async () => site.find({ type: 'Text', text: line })))?.props.dimColor).toBe(true)
    expect(await buttons(site, id)).toEqual([])
    expect((await all(site)).filter(one => one.startsWith('✓ '))).toEqual([line])
    expect([...(await site.findAll({ type: 'Box' })), ...(await site.findAll({ type: 'Text' }))].some(one => ['color', 'borderColor', 'backgroundColor'].some(prop => one.props[prop] === 'success'))).toBe(false)
  }
  for (const one of [
    { request: PASSWORD, label: 'Password', asks: PASSWORD_ASKS, labels: ['Type it', "Don't allow"], open: 'Type it', head: '↳ The password of m4 for “Deploy the site”', placeholder: 'Type it here', typed: 'hunter-22', given: '✓ You gave the password', refuse: "Don't allow" },
    { request: KEY, label: 'Key', asks: KEY_ASKS, labels: ['Paste it', "Don't give it", 'Answer in words'], open: 'Paste it', head: '↳ STRIPE_KEY for “Deploy the site”', placeholder: 'Paste it here', typed: 'sk_live_made_up_0042', given: '✓ You gave STRIPE_KEY', refuse: "Don't give it" },
  ]) {
    const id = await asked(one.request)
    // The block, on its task's card: a dim label of its kind, the question in amber, then its buttons, and no field in the panel
    const question = await until(async () => list.find({ type: 'Text', text: one.asks }))
    expect([question?.props.color, question?.props.bold]).toEqual(['#E5A50A', true])
    const drawn = await all(list)
    expect(drawn.slice(drawn.indexOf(one.label), drawn.indexOf(one.label) + 2)).toEqual([one.label, one.asks])
    expect(drawn.indexOf('Deploy the site')).toBeLessThan(drawn.indexOf(one.label))
    expect((await list.find({ type: 'Text', text: one.label }))?.props.dimColor).toBe(true)
    expect((await buttons(list, id)).map(b => b.props.label)).toEqual(one.labels)
    expect(await list.findAll({ type: 'Input' } as never)).toEqual([])
    expect((await list.findAll({ type: 'Button' })).map(b => String(b.props.label)).filter(label => ['Cancel', 'Paste the key', 'Reply in your own words', 'Close the reply box'].includes(label))).toEqual([])
    // Its button opens the one box above the chat, which says what it is for and where what is typed goes
    await press(list, id, one.open)
    const field = await until(async () => (await fields(bar, id))[0])
    expect(field?.props.placeholder).toBe(one.placeholder)
    expect(await all(bar)).toEqual(expect.arrayContaining([one.head]))
    expect((await all(bar)).filter(text => /^Enter sends/.test(String(text)))).toEqual([])
    expect((await bar.findAll({ type: 'Button' })).map(b => b.props.label)).toEqual(expect.arrayContaining(['Send', 'Close']))
    expect(await list.findAll({ type: 'Input' } as never)).toEqual([])
    await bar.input({ key: field?.key ?? '', text: one.typed })
    const kept = await until(async () => keychain.find(entry => entry.includes(id)))
    // A password goes only sealed to its command's key; a key as it was pasted
    if (one.request === PASSWORD) expect([kept?.includes(one.typed), kept?.includes(boxSealed(BOX_PUBLIC, one.typed))]).toEqual([false, true])
    else expect(kept).toContain(`-w "${one.typed}"`)
    await gone(list, id, one.given)
    expect(await until(async () => ((await fields(bar, id)).length ? undefined : true))).toBe(true)
    // Refused: the request goes, so its command ends without it, and the line says the button pressed
    const refused = await asked(one.request)
    await press(list, refused, one.refuse)
    await gone(list, refused, `✓ You pressed “${one.refuse}”`)
    expect(await until(async () => (files.has(`${MEMORY}/boxes/${refused}.json`) ? undefined : true))).toBe(true)
    expect(keychain.some(entry => entry.includes(refused))).toBe(false)
  }
  // Words in place of a key go to the command that asked, never to the keychain
  const worded = await asked(KEY)
  await press(list, worded, 'Answer in words')
  const words = await until(async () => (await fields(bar, worded))[0])
  expect(words?.props.placeholder).toBe('Type your answer')
  expect(await all(bar)).toContain('↳ Your answer in place of STRIPE_KEY')
  await bar.input({ key: words?.key ?? '', text: 'It is in the vault under Stripe' })
  expect(await until(async () => files.get(`${MEMORY}/boxes/${worded}.reply`))).toContain('in their own words: It is in the vault under Stripe')
  await gone(list, worded, '✓ You answered “It is in the vault under Stripe”')
  expect(keychain.some(entry => entry.includes(worded))).toBe(false)
  // A task's own question for a key is its key's box on the card at once, with no command running: its question, what it is about,
  // where to get it and the saved key it replaces; pasted, the key is saved under its name and the task is told (21 Nov, the Sentry
  // key: asked three times with "Token is in" and nowhere to paste)
  files.set('secret:STRIPE_KEY', 'sk_old_made_up_0001')
  for (const one of [
    { key: 'STRIPE_KEY', asks: 'You paste a new Stripe key for the deploy', saved: 'It replaces the STRIPE_KEY saved now.', typed: 'sk_live_made_up_0044' },
    { key: 'STRIPE_READ_TOKEN', asks: 'You paste a Stripe read token', saved: '', typed: '' },
    { key: 'STRIPE_API_KEY', asks: 'You paste a second Stripe key', saved: 'STRIPE_KEY stays saved as it is: this is a second key.', typed: 'words' },
  ]) {
    const shown = await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: `own-${one.key}`, agentId: 'a1', text: one.asks, details: 'The saved one is refused.', from: 'https://dashboard.stripe.com/apikeys', key: one.key } as never)
    expect(shown.deny).toBeUndefined()
    expect(String(shown.result)).toContain(`Shown on your card as the box for ${one.key}`)
    const question = await until(async () => list.find({ type: 'Text', text: one.asks }))
    expect([question?.props.color, question?.props.bold]).toEqual(['#E5A50A', true])
    const id = String((await list.findAll({ type: 'Button' })).find(b => /^box-key-.+-paste-\d+$/.test(b.key ?? ''))?.key ?? '').replace(/^box-/, '').replace(/-paste-\d+$/, '')
    expect((await buttons(list, id)).map(b => b.props.label)).toEqual(['Paste it', "Don't give it", 'Answer in words'])
    const drawn = [...(await all(list)), ...(await list.findAll({ type: 'Markdown' } as never)).map(one => String(one.props.text ?? ''))].join('\n')
    for (const line of ['The saved one is refused.', 'https://dashboard.stripe.com/apikeys', "It goes only into this Mac's keychain.", one.saved].filter(Boolean)) expect(drawn).toContain(line)
    if (!one.saved) expect(drawn).not.toMatch(/It replaces|stays saved as it is/)
    expect(drawn).not.toContain('Token is in')
    if (one.typed === 'words') {
      await press(list, id, 'Answer in words')
      await bar.input({ key: (await until(async () => (await fields(bar, id))[0]))?.key ?? '', text: 'Use the saved one' })
      await gone(list, id, '✓ You answered “Use the saved one”')
      expect(await until(async () => appended.find(line => line.startsWith('a1: ') && line.includes('STRIPE_API_KEY in their own words instead of giving it: Use the saved one')))).toBeDefined()
    } else if (one.typed) {
      await press(list, id, 'Paste it')
      await bar.input({ key: (await until(async () => (await fields(bar, id))[0]))?.key ?? '', text: one.typed })
      expect(await until(async () => files.get(`keyring:claudopus-secret/${one.key}`))).toBe(one.typed)
      await gone(list, id, `✓ You gave ${one.key}`)
      expect(await until(async () => appended.find(line => line.startsWith('a1: ') && line.includes(`pasted ${one.key} in its box on your card`)))).toContain(`bin/details key ${one.key} --site SITE`)
    } else {
      await press(list, id, "Don't give it")
      await gone(list, id, "✓ You pressed “Don't give it”")
      expect(await until(async () => appended.find(line => line.startsWith('a1: ') && line.includes(`Don't give it on your question for ${one.key}`)))).toBeDefined()
    }
    // and it does not come back
    await clock.advance(2000)
    expect(await buttons(list, id)).toEqual([])
  }
  // The chat was told only what is asked and where to type it
  expect(logged).toEqual(expect.arrayContaining([`${PASSWORD_ASKS} Press Type it on it in the Codopus panel (/codopus opens it) and type it in the box above the chat, never in the chat itself.`]))
  for (const value of ['hunter-22', 'sk_live_made_up_0042', 'sk_live_made_up_0044']) expect([...logged, ...(await all(list)), ...(await all(bar))].some(line => line.includes(value))).toBe(false)
  await bar.unmount()
  await list.unmount()
  // In the terminal the bar draws no field: the block has the one field itself, and no button to open one
  const term = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'terminal' } as never)
  for (const one of [
    { request: PASSWORD, label: 'Password', asks: PASSWORD_ASKS, labels: ["Don't allow"], placeholder: 'Type it here', typed: 'hunter-23', given: '✓ You gave the password' },
    { request: KEY, label: 'Key', asks: KEY_ASKS, labels: ["Don't give it", 'Answer in words'], placeholder: 'Paste it here', typed: 'sk_live_made_up_0043', given: '✓ You gave STRIPE_KEY' },
  ]) {
    const id = await asked(one.request)
    expect(await until(async () => term.find({ type: 'Text', text: one.asks }))).toBeDefined()
    expect(await term.find({ type: 'Text', text: one.label })).toBeDefined()
    expect((await buttons(term, id)).map(b => b.props.label)).toEqual(one.labels)
    const own = await fields(term, id)
    expect(own.map(field => [field.key?.startsWith(`box-${id}-field-`), field.props.placeholder])).toEqual([[true, one.placeholder]])
    await term.input({ key: own[0]?.key ?? '', text: one.typed })
    expect(await until(async () => keychain.find(entry => entry.includes(id)))).toBeDefined()
    await gone(term, id, one.given)
    expect(await fields(term, id)).toEqual([])
  }
  await settle()
})

// On Windows there is no keychain: what is typed for a key a command waits for goes, through Git's bash, into bin/keyring's file
// store, and is read back there before the box goes, never handed to a keychain
test("a sign-in asked with `login` is boxes above the chat under the site's name, one for each thing its page asks for, what the details hold filled in; what is typed is saved, the password in the keychain and the email in the details, and the task is told the names and never the password; a sign-in the details hold is turned back with how to type it", async ($, on) => {
  const { files, appended, logged } = world(on, { env: { CODOPUS_ASKS: '' } })
  files.set(`${MEMORY}/details.json`, JSON.stringify({ details: [{ label: 'Email', value: 'sam@example.com' }], accounts: [{ site: 'kaggle.com', user: 'sam@example.com', password: 'KAGGLE_PASSWORD' }] }))
  await $.session.start(start)
  await $.agent.spawn({ ...spawn, description: 'Connect Stripe', prompt: 'connect stripe' } as never)
  const list = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  const bar = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  const ask = async (id: string, more: Record<string, unknown>) => String((await $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: id, agentId: 'a1', ...more } as never)).result)
  const texts = async (site: typeof list) => (await site.findAll({ type: 'Text' })).map(one => String(one.text ?? ''))
  // Saved already: turned back once with how each is typed, the password by its name
  const saved = { text: 'Sign in to Kaggle?', details: 'Its page asks for your password.', login: 'https://www.kaggle.com/account/login' }
  expect(await ask('s1', saved)).toMatch(/^Not shown: the person's details already hold the sign-in for kaggle\.com\. Type it into the page on your own screen, Email \(sam@example\.com\) with `\S*bin\/screen NAME type TEXT`, Password with `\S*bin\/screen NAME type --key KAGGLE_PASSWORD`, then press the page's own button/)
  expect(await ask('s0', { text: 'Sign in?', details: 'x', login: 'not a site' })).toMatch(/^Not shown: `login` is the site/)
  // Asked: its boxes are above the chat at once, under the site's name, the email the details hold filled in
  const shown = await ask('l1', { text: 'Sign in to Stripe?', details: 'Stripe asks for your password to open the dashboard.', login: 'stripe.com', fields: ['Email', 'Password', 'Code from your phone'] })
  expect(shown).toMatch(/^Shown above the chat and on your card as boxes for stripe\.com: Email \(filled in: sam@example\.com\), Password, Code from your phone\./)
  expect(await until(async () => list.find({ type: 'Text', text: 'Sign in to Stripe?' }))).toBeDefined()
  expect(await list.find({ type: 'Text', text: 'Sign-in' })).toBeDefined()
  const boxesNow = async () => {
    const got = await bar.findAll({ type: 'Input' } as never)
    return got.length === 3 ? got : undefined
  }
  const inputs = await until(boxesNow)
  expect(inputs?.map(one => one.props.rows)).toEqual([1, 1, 1])
  for (const line of ['↳ Sign in to stripe.com for “Connect Stripe”', 'Email · sam@example.com, or type another', 'Password', 'Code from your phone']) expect(await texts(bar)).toContain(line)
  // Sent with a box still empty, it says which; with every box typed, or left as filled in, it is saved
  await bar.input({ key: inputs?.[1]?.key ?? '', text: 'pw-made-up-77' })
  expect(await until(async () => bar.find({ type: 'Text', text: 'Code from your phone is still needed.' }))).toBeDefined()
  expect(files.has('keyring:claudopus-secret/STRIPE_PASSWORD')).toBe(false)
  await bar.input({ key: (await until(boxesNow))?.[2]?.key ?? '', text: '123456' })
  expect(await until(async () => files.get('keyring:claudopus-secret/STRIPE_CODE_FROM_YOUR_PHONE'))).toBe('123456')
  expect(files.get('keyring:claudopus-secret/STRIPE_PASSWORD')).toBe('pw-made-up-77')
  expect(await until(async () => (files.has('details:account stripe.com --user sam@example.com --password STRIPE_PASSWORD') ? true : undefined))).toBe(true)
  expect((await until(async () => list.find({ type: 'Text', text: '✓ You gave the sign-in for stripe.com' })))?.props.dimColor).toBe(true)
  const told = await until(async () => appended.find(line => line.startsWith('a1: ') && line.includes('gave the sign-in for stripe.com in its boxes above the chat')))
  expect(told).toMatch(/Email sam@example\.com in their details, Password in Codopus's keychain as STRIPE_PASSWORD, Code from your phone in Codopus's keychain as STRIPE_CODE_FROM_YOUR_PHONE\..*`\S*bin\/screen NAME type --key STRIPE_PASSWORD`.*If it refuses what was typed/)
  expect(await bar.findAll({ type: 'Input' } as never)).toEqual([])
  // The password is nowhere but the keychain; the site refusing it, the same sign-in asked again is its boxes again
  for (const value of ['pw-made-up-77', '123456']) expect([...logged, ...appended, ...(await texts(list)), ...(await texts(bar))].some(line => line.includes(value))).toBe(false)
  expect(await ask('s2', saved)).toMatch(/^Shown above the chat and on your card as boxes for kaggle\.com: Email \(filled in: sam@example\.com\), Password\./)
  await bar.unmount()
  await list.unmount()
})

test("on Windows a key a command waits for is kept by bin/keyring through Git's bash, read back there, and never handed to a keychain", async ($, on) => {
  const { files, clock, keep, keychain, windowsRuns, settle } = world(on, { windows: true })
  await $.session.start(start)
  await $.prompt.submit({ text: 'deploy it', wait: false, origin: composer })
  await $.agent.spawn({ ...spawn, description: 'Deploy the site', prompt: 'deploy it' } as never)
  void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-2', agentId: 'a1', command: 'hold /plug/codopus/bin/secret STRIPE_KEY here deploy' } as never))
  const list = await $.ui.mount({ ...LIST, props: { ...LIST.props, bodyColumns: 80 }, surface: 'desktop' } as never)
  const bar = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  const id = '1a1e2d3c-4b5a-4987-a654-3210fedcba98'
  files.set(`C:/Users/sam/.claude/codopus/boxes/${id}.json`, JSON.stringify({ id, kind: 'secret', name: 'STRIPE_KEY', chat: 'engine-id', at: 1_700_000_000_000 }))
  await clock.advance(1000)
  expect(await until(async () => list.find({ type: 'Text', text: "STRIPE_KEY is needed to run this task's command." }))).toBeDefined()
  const paste = await until(async () => (await list.findAll({ type: 'Button' })).find(b => (b.key ?? '').startsWith(`box-${id}-`) && b.props.label === 'Paste it'))
  await list.press({ key: paste?.key ?? '' })
  const field = await until(async () => (await bar.findAll({ type: 'Input' } as never)).find(one => (one.key ?? '').includes(id)))
  await bar.input({ key: field?.key ?? '', text: 'sk_live_made_up_0042' })
  expect(await until(async () => files.get(`keyring:claudopus-box/${id}`))).toBe('sk_live_made_up_0042')
  expect(await until(async () => list.find({ type: 'Text', text: '✓ You gave STRIPE_KEY' }))).toBeDefined()
  expect(keychain).toEqual([])
  const viaBash = (verb: string) => windowsRuns.some(argv => argv[0] === 'C:/Program Files/Git/bin/bash.exe' && argv[2] === 'exec "$0" "$@"' && String(argv[3]).endsWith('/bin/keyring') && argv[4] === verb && argv[5] === 'claudopus-box' && argv[6] === id)
  expect([viaBash('set'), viaBash('has')]).toEqual([true, true])
  expect(windowsRuns.some(argv => argv[0] === '/usr/bin/security' || argv[3] === '/usr/bin/security')).toBe(false)
  await settle()
})
