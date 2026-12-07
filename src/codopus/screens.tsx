// A task's own screen (bin/screen, hooks/screen.ts): the person's window onto it, and its end with its task

// View screen, on the card or on a question: the runner opens the window, with the person's hands on it for a question's
const viewScreen = async ($: EngineInterface, one: Todo, isTheirs = false) => {
  const name = screenOf(one)
  if (!name) return
  const r = await runOn($, screenView(`${pluginRoot($)}/bin/screen`, name, titleOf(one), isTheirs), { timeoutMs: 30_000 })
  if (r.exitCode !== 0) await log($, `screen not shown: ${cut(r.stderr || r.stdout, 200)}`)
}

// A task no longer at work keeps no screen: one it left serving is stopped, once, which closes what was open on it first
const screensEnded = new Set<string>()
const endScreens = ($: EngineInterface, list: Todo[]) => {
  for (const one of list) {
    const name = one.status === 'working' || one.chat ? undefined : screenOf(one)
    if (!name || screensEnded.has(`${one.id}:${name}`)) continue
    screensEnded.add(`${one.id}:${name}`)
    void runOn($, screenStop(`${pluginRoot($)}/bin/screen`, name), { timeoutMs: 30_000 }).catch(err => log($, `screen not stopped: ${String(err)}`))
  }
}
