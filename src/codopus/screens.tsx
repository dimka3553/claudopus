// A task's own screen (bin/screen, hooks/screen.ts): the person's window onto it, and its end with its task

// A screen a helper of a task serves is the task's too: its card shows it with View screen, and the task's questions are read
// against it (10 Dec, a friend's Mac: a helper started the screen and painted there, and its task's card had no View screen, so they
// never saw it). By the task's card id, as each look at the list finds them
const helperScreens = new Map<string, Todo>()
const noteHelperScreens = (list: Todo[]) => {
  helperScreens.clear()
  for (const one of list) {
    if (!one.parentId || one.status !== 'working' || !screenOf(one)) continue
    const top = topOf(list, one.id)
    if (top !== one.id && !helperScreens.has(top)) helperScreens.set(top, one)
  }
}
// The card as its screen shows: with the screen of a helper of it at work, when it serves none itself
const withScreen = (one: Todo): Todo => {
  const kid = screenOf(one) ? undefined : helperScreens.get(one.id)
  return kid ? { ...one, bg: [...(one.bg ?? []), ...(kid.bg ?? []).filter(b => isScreenStart(b.cmd ?? ''))], seenJobs: { ...one.seenJobs, ...kid.seenJobs } } : one
}
// The screen of the task a piece of work belongs to, its own or a helper's
const taskScreen = (list: Todo[], id: string) => {
  noteHelperScreens(list)
  const one = list.find(other => other.id === topOf(list, id))
  return one ? screenOf(withScreen(one)) : undefined
}
// The tasks whose work in the browser pane was turned back once, to their own screen (hands.ts, inBrowserPane)
const paneTurned = new Set<string>()

// A screen is a row of the tree under the task or helper that serves it, for as long as it runs, with View screen and Stop
// (10 Dec, the person: "using its own screen could just be a standalone thing, because then agents and subagents can be having
// screens"). Its second line says In use now while that one uses it now, by what the screen's command wrote last
const screenSaid = (one: Todo) => {
  const id = one.bg?.find(b => screenOf({ bg: [b] }))?.id ?? ''
  return (jobLog.get(id) ?? one.seenJobs?.[id])?.latest ?? ''
}
// Whether it still waits for one of the Mac's few places: there is nothing to view yet (screen.ts SCREEN_WAITING)
const screenQueued = (one: Todo) => SCREEN_WAITING.test(screenSaid(one))
const screenInUse = (one: Todo) => {
  const name = screenOf(one) ?? ''
  return !screenQueued(one) && (viewing.has(name) || buying.has(one.id) || Boolean(one.admins?.some(gate => gate.screen)) || Boolean(one.ask?.screen) || !SCREEN_IDLE.test(screenSaid(one)))
}
// Whether its name opens the person's window onto it: not while it waits for a place, nor from another Mac
const canViewScreen = (one: Todo) => !screenQueued(one) && !isRunFromAfar
const screenLineOf = (one: Todo) => (screenQueued(one) ? SCREEN_WAITS_LINE : screenInUse(one) ? SCREEN_LINE : SCREEN_IDLE_LINE)

// A picture of a task's own screen as it stands now, for the card that asks about it (a confirmation, a question about its
// screen), kept with the question; `box`: the part a press would land on, outlined. Nothing when none could be taken
const screenPicture = async ($: EngineInterface, name: string, id: string, box?: number[]) => {
  if (!dir || isWindows || isLinux) return ''
  const shot = screenShot(dir, id, box)
  await runOn($, ['mkdir', '-p', `${dir}/questions`]).catch(() => undefined)
  const r = await runOn($, [`${pluginRoot($)}/bin/screen`, name, ...shot.args], { timeoutMs: 15_000 }).catch(() => undefined)
  return r?.exitCode === 0 && (await $.fs.exists(shot.path).catch(() => false)) ? shot.path : ''
}
// Where a part of a task's screen is drawn, by its short name or its words, for a picture that outlines it: nothing when the
// screen does not find it
const partBox = async ($: EngineInterface, name: string, part: string) => {
  if (!part) return undefined
  const r = await runOn($, [`${pluginRoot($)}/bin/screen`, name, 'aim', 'click', ...part.split(' ')], { timeoutMs: 20_000 }).catch(() => undefined)
  const box = r?.exitCode === 0 ? aimOf(r.stdout)?.box : undefined
  return Array.isArray(box) && box.length === 4 ? box : undefined
}
const pressScreen = async ($: EngineInterface, one: Todo, isTheirs = false) => {
  const name = screenOf(one)
  if (name && viewing.has(name)) return void (await runOn($, screenHide(`${pluginRoot($)}/bin/screen`, name), { timeoutMs: 30_000 }))
  return viewScreen($, one, isTheirs)
}

// View screen, on the card or on a question: the runner opens the window, with the person's hands on it for a question's, whose
// words are its title, so it says what their hands are for
// (`one`: the card with the question the press was on, which their hand back answers)
const viewScreen = async ($: EngineInterface, one: Todo, isTheirs = false) => {
  const name = screenOf(one)
  if (!name) return
  const ask = () => runOn($, screenView(`${pluginRoot($)}/bin/screen`, name, isTheirs && one.ask ? cut(one.ask.text, 100) : titleOf(one), isTheirs), { timeoutMs: 30_000 })
  let r = await ask()
  // (pressed as the screen was still starting: the window opens as soon as the screen is there, with no second press)
  for (let n = 0; n < VIEW_TRIES && r.exitCode === NOT_THERE && taskScreen(await read($, todos), one.id) === name; n += 1) {
    await $.clock.sleep(VIEW_GAP_MS)
    r = await ask()
  }
  if (r.exitCode !== 0) return void (await log($, `screen not shown: ${cut(r.stderr || r.stdout, 200)}`))
  if (!viewing.has(name)) (viewing.add(name), drawAgain($), void watchOpen(name, () => runOn($, screenClosing(`${pluginRoot($)}/bin/screen`, name), { timeoutMs: 540_000 }).catch(() => undefined), () => drawAgain($)))
  if (isTheirs && one.ask) await screenHandedBack($, one, one.ask, name)
}
// Their hand back answers the question it was opened for (7 Dec: "as soon as I sign in and hand back, it should already know")
const screenWaits = new Set<string>()
const screenHandedBack = async ($: EngineInterface, one: Todo, ask: Ask, name: string) => {
  if (screenWaits.has(name)) return
  screenWaits.add(name)
  try {
    // (a run lasts ten minutes at most, so the wait is run again while the question stands; one that fails sooner ends it)
    for (let n = 0; n < SCREEN_WAITS; n++) {
      const at = Date.now()
      const r = await runOn($, screenWait(`${pluginRoot($)}/bin/screen`, name), { timeoutMs: SCREEN_WAIT_MS }).catch(() => undefined)
      const card = (await read($, todos)).find(other => other.id === one.id)
      if (!card || !hasAsk(card, ask)) return
      if (r?.exitCode === 0) return void (await answerAsk($, askView(card, ask), HANDED_BACK))
      // (closed, not handed back: the question stays, marked, and the task is told to look. screen.ts, CLOSED_TOLD)
      if (r?.exitCode === SCREEN_CLOSED) {
        await changeTodos($, list => list.map(o => (o.id === card.id && o.ask && isSameAsk(o.ask, ask) ? { ...o, ask: { ...o.ask, closed: at } } : o)))
        return void (await toTask($, card.id, ask.from ?? card.id, named(CLOSED_TOLD(`${pluginRoot($)}/bin/screen`, name)), CLOSED_LABEL, ask.text))
      }
      if (Date.now() - at < SCREEN_WAIT_MS - 30_000) return
    }
  } finally {
    screenWaits.delete(name)
  }
}

// Stop on a screen's row: that one screen ends, its command with it, and the task or helper that served it is told the person
// stopped it; no other screen is touched
const stopScreen = async ($: EngineInterface, owner: Todo, job: Job) => {
  const name = screenOf(owner)
  if (!name || !canStopJob(job) || stoppingJobs.has(job.id)) return
  stoppingJobs.add(job.id)
  presses += 1
  drawAgain($)
  try {
    await stopping($, owner.id, job, SCREEN_STOPPED(who(true), who()))
    // (what was open on it closes first, as the screen's own stop does; one already gone answers that there is no such screen)
    const r = await runOn($, screenStop(`${pluginRoot($)}/bin/screen`, name), { timeoutMs: 30_000 }).catch(err => ({ exitCode: 1, stdout: '', stderr: String(err) }))
    if (r.exitCode !== 0 && r.exitCode !== 4) await log($, `screen ${name} not stopped: ${cut(r.stderr || r.stdout, 200)}`)
    screensEnded.add(`${owner.id}:${name}`)
    await log($, `the person stopped screen ${name} of work ${owner.id}`)
  } finally {
    stoppingJobs.delete(job.id)
    presses += 1
    jobsLookedAt = 0
    void drawFresh($)
  }
}

// A task no longer at work keeps no screen: one it left serving is stopped, once, which closes what was open on it first
const screensEnded = new Set<string>()
const endScreens = ($: EngineInterface, list: Todo[]) => {
  noteHelperScreens(list)
  for (const one of list) {
    const name = one.status === 'working' || one.chat ? undefined : screenOf(one)
    if (!name || screensEnded.has(`${one.id}:${name}`)) continue
    screensEnded.add(`${one.id}:${name}`)
    void runOn($, screenStop(`${pluginRoot($)}/bin/screen`, name), { timeoutMs: 30_000 }).catch(err => log($, `screen not stopped: ${String(err)}`))
  }
}
