// Each result's own tab: a result drawn whole, put away and brought back. There is no list of them: every task that ended is
// under Done with its result a press away (9 Dec: 6 presses in the Results tab in 13 days, against about 50 results a day)

// Message on a result: the box above the chat opens (openBar), and what is typed there goes to the result's own task
// while its card can be changed, else to a fresh task the panel starts itself, told the result by its path. Nothing is said in the chat
const CONTINUE_FROM = (r: Report, now: number, words: string) => `Continue from the result "${r.title}" (${dated(r.at, now)}), ${reportPath(r)}/report.md: ${words}`
// (on its way from the press's own hook, which waits for it before it sends what the press left to send: answersOnWay)
const continueFrom = ($: EngineInterface, id: string, words: string, files: string[] = [], press = 0) => {
  const run = continueNow($, id, words, files, press)
  onWay(run)
  return run
}
// (`press`: when the person pressed the result's go-ahead, words being its label: the fresh task is told that press counts, as
// its own card's would, and its release is let through by it, gate.tsx pushPressed)
const continueNow = async ($: EngineInterface, id: string, words: string, files: string[] = [], press = 0): Promise<void> => {
  const r = (await ownReports($)).find(one => one.id === id)
  if (!r || (!words.trim() && !files.length)) return
  // To that result's own task while its card is still there to carry on from; else to a fresh task, with the words as theirs
  const card = r.agent ? (await read($, todos)).find(one => one.id === r.agent && canChange(one)) : undefined
  if (card) return changeTask($, card.id, words.trim(), files)
  const text = `${CONTINUE_FROM(r, await nowOf($), words.trim() || '(no words, only the files below)')}${filesNote(files)}`
  // (after the press's hook, which waits for this: a start from inside it waits on that hook for good)
  void panelStart($, { fork: false, background: true, subagentType: 'codopus:task', description: cut(r.title, 60), prompt: named(`{Name} wrote in the panel on a result whose task has ended. ${text}${press ? `\n\n${PUSH_PRESSED(words.trim())}` : ''}`) }, words.trim())
    .then(started => void (press && started && pushPressed.set(started, press)))
    .catch(err => log($, `result not continued: ${String(err)}`))
}
// ---- Reports in panes of their own: the list as "Reports", and each report opened as a pane titled with its name ----

// The list's pane; a report's pane is named after the report. At most this many reports are open as panes: opening one more
// closes the one opened longest ago
const REPORT_PANES = 3
// A pane's id is at most 64 letters, digits, '_' and '-': a longer one keeps its head and a mark of the whole, so two never meet
const paneOf = (r: Report) => {
  const id = `report-${r.id.replace(/[^A-Za-z0-9_-]/g, '-')}`
  return id.length <= 64 ? id : `${id.slice(0, 52)}-${mark(r.id).replace(/\D/g, '').slice(-11)}`
}
// Which picture each open report shows, by its pane
const pictureAt = new Map<string, number>()
// A number for what one pane's drawing shows, for its buttons' keys: it moves each time that drawing differs from the one before
const drawings = new Map<string, { look: string; n: number }>()
const drawingMark = (pane: string, shown: unknown[]) => {
  const look = JSON.stringify(shown)
  const was = drawings.get(pane)
  if (was?.look === look) return String(was.n)
  // The first number of a load starts past any key an earlier load drew, so a pane that stayed up across a reload is taken afresh
  const n = (was?.n ?? presses * 1000) + 1
  drawings.set(pane, { look, n })
  return String(n)
}
const redraw = ($: EngineInterface) => drawAgain($)
// Opens a pane from a press, in front: the app leaves a pane already open where it is, behind another tab, so one open but not
// shown is opened again
// The tabs as the engine lists them, one word each: id, then s shown, f holding the keyboard, p drawn, for the log
const rosterOf = (panes: readonly { id: string; isShown: boolean; isFocused: boolean; isPlaced: boolean }[]) =>
  panes.map(pane => `${pane.id}:${pane.isShown ? 's' : ''}${pane.isFocused ? 'f' : ''}${pane.isPlaced ? 'p' : ''}`).join(' ') || 'none'
// A button's onPress runs with the handle of the drawing it sits in, which the engine never counts as the person asking: a narrow
// terminal (under 144 columns, a phone over ssh) left every tab a press opened undrawn, and the panel, opened again to take back the
// keys, vanished with it. So while a press of the mod's in the terminal is answered, a tab move is handed to that press's own
// `ui.press` hook (tabHooks), whose handle the engine counts as the person's, and done there
const tabMoves = tabMoveQueue()
const comingTab = (opening: Promise<void>) => tabMoves.coming(opening)
const front = async ($: EngineInterface, id: string, title: string) => {
  if (tabMoves.isPressing()) return tabMoves.handOver({ kind: 'front', id, title })
  await frontAsked($, id, title)
}
// What a press's hook does with a move handed over, by its own handle
const runTabMove = ($: EngineInterface, move: TabMove) => (move.kind === 'front' ? frontAsked($, move.id, move.title) : backAsked($, move.id))
// Closing and opening a tab again to let go of the keys or bring it forward puts it last, so the panel could end up on the right of
// Stats or a Details tab. The panel is always the first tab: if another stands before it, every tab but the panel is closed and opened
// again in the order they stood, after it, the one asked for in front
const listFirst = async ($: EngineInterface, front?: string) => {
  const panes = await $.ui.panes().catch(() => [])
  if (panes.findIndex(pane => pane.id === LIST) <= 0) return
  for (const pane of panes.filter(one => one.id !== LIST)) {
    await $.ui.close({ id: pane.id }).catch(() => undefined)
    await (pane.id === front ? $.ui.open({ id: pane.id, title: pane.title, focus: true }) : $.ui.open({ id: pane.id, title: pane.title })).catch(err => log($, `${pane.id} not opened again: ${String(err)}`))
  }
}
const frontAsked = async ($: EngineInterface, id: string, title: string) => {
  const shown = async () => Boolean((await $.ui.panes()).find(pane => pane.id === id)?.isShown)
  // A press inside a tab gives that tab the keyboard, and the engine never shows a new tab over the one holding it: it waits on
  // the screen to honour the open's focus, which a screen with a turn running or text in the box refuses (seen every press in a
  // chat the app runs on another Mac over ssh). The tab holding the keyboard is closed and opened again first, so it lets go.
  // The new tab opens behind it before that, so the sidebar always holds a tab: with none open it slid shut and open again
  // In a chat the app runs on another Mac over ssh the engine has no surface to ask ("no-surface"): it lists the open tabs but
  // says of none that it is shown, drawn or holding the keyboard, though the app draws them and one does hold it. There every
  // other tab of the mod may be the one pressed in, so each is closed and opened again, in the order they stand. Elsewhere a
  // roster that says nothing has nothing drawn, and is left alone
  // (both asked at once: each trip to Claude's engine came before the tab opened)
  const [before, surfaces] = await Promise.all([$.ui.panes(), $.session.surfaces().catch(() => [] as string[])])
  // A terminal has one narrow row of tabs: every press opening a tab of its own crowded it past reading, and the panel, closed and
  // opened again to let go of the keys, moved along it. There the panel stays first and one other tab is open beside it at a time
  if (surfaces.length && surfaces.every(one => one === 'terminal')) {
    for (const pane of before) if (pane.id !== LIST && pane.id !== id) await $.ui.close({ id: pane.id }).catch(() => undefined)
    const list = before.find(pane => pane.id === LIST)
    const was = before.find(pane => pane.id === id)
    if (list?.isFocused || (was && !was.isShown)) {
      if (was) await $.ui.close({ id }).catch(() => undefined)
      if (list?.isFocused) {
        await $.ui.close({ id: LIST }).catch(() => undefined)
        await $.ui.open({ id: LIST, title: LIST_TITLE, rows: PANEL_ROWS }).catch(err => log($, `panel not opened again: ${String(err)}`))
      }
    }
    await $.ui.open({ id, title, focus: true })
    return
  }
  const isBlind = isRunFromAfar && before.length > 0 && !before.some(pane => pane.isPlaced || pane.isShown || pane.isFocused)
  const holding = before.filter(pane => (isBlind || pane.isFocused) && pane.id !== id)
  if (isBlind) await log($, `front ${id}: the engine says no tab is shown or holding the keyboard; ${holding.length} other tabs closed and opened again first`)
  if (holding.length && !(await $.ui.panes()).some(pane => pane.id === id)) await $.ui.open({ id, title })
  for (const held of holding) {
    await $.ui.close({ id: held.id }).catch(() => undefined)
    await $.ui.open({ id: held.id, title: held.title }).catch(err => log($, `${held.id} not opened again: ${String(err)}`))
  }
  // A tab open behind another is not shown, and opening it again would leave it behind: it is closed and opened again, which
  // brings it to the front (seen in the app on a press of Results and of one result)
  const was = (holding.length ? await $.ui.panes() : before).find(pane => pane.id === id)
  if (was && !was.isShown) await $.ui.close({ id }).catch(() => undefined)
  const opened = await $.ui.open({ id, title, focus: true })
  await listFirst($, id)
  void watchTabs($, [id], 'it opened').catch(() => undefined)
  if (isRunFromAfar) await log($, `front ${id}: ${holding.length} let go first; opened ${opened.isPlaced ? 'drawn' : `undrawn (${opened.reason})`}; tabs ${rosterOf(await $.ui.panes().catch(() => []))}`)
  // The pane pressed in stays in front while its press runs: once it has run, the new pane is opened again, which brings it forward
  // Only where the surface says which pane it shows: a chat the app runs on another Mac over ssh says none is shown, ever, and there
  // this open from a timer, which no press asked for, left a tab the mod never drew in place of the one drawn (seen on the M4)
  if (!(await shown()))
    $.clock.after(150, async () => {
      const panes = await $.ui.panes()
      const mine = panes.find(pane => pane.id === id)
      // Closed by the person meanwhile, already in front, or a screen that says nothing of what it shows: left as it is
      if (!mine || mine.isShown || !panes.some(pane => pane.isShown)) return
      await $.ui.close({ id }).catch(() => undefined)
      await $.ui.open({ id, title, focus: true })
      const now = (await $.ui.panes()).find(pane => pane.id === id)
      await log($, `front ${id} again: shown ${Boolean(now?.isShown)}, drawn ${Boolean(now?.isPlaced)}`)
    })
}
// A tab of the mod's own, other than the list, that is open and not drawn was left by an open no press asked for: it is closed, so
// the person never looks at an empty tab, and a press opens it again, drawn. Run as the mod loads and as the session starts
// Only while a surface places this chat's panes (one of them is drawn): with none attached every pane waits undrawn, rightly
const closeUndrawn = async ($: EngineInterface) => {
  const panes = await $.ui.panes().catch(() => [])
  // (the list of results, a tab until 0.2.461, is no more: one left open is closed)
  if (panes.some(pane => pane.id === 'reports')) await $.ui.close({ id: 'reports' }).catch(() => undefined)
  if (!panes.some(pane => pane.isPlaced)) return
  for (const pane of panes) {
    if (pane.id === LIST || pane.isPlaced) continue
    // Read again just before: a press meanwhile may have opened it afresh, drawn
    if ((await $.ui.panes().catch(() => [])).find(one => one.id === pane.id)?.isPlaced !== false) continue
    await $.ui.close({ id: pane.id }).catch(() => undefined)
    await log($, `undrawn tab ${pane.id} closed`)
  }
}
// A picture that is an SVG of the work's own is drawn as it is, when it is small enough to draw
const svgOf = async ($: EngineInterface, path: string): Promise<Thumb> => {
  const text = await readOr($, path)
  return text.includes('<svg') && text.length <= SVG_CHARS ? { source: text, width: 0, height: 0 } : null
}

const openReport = ($: EngineInterface, id: string) => {
  presses += 1
  void comingTab((async () => {
    const r = (await ownReports($)).find(one => one.id === id)
    if (!r) return
    // A report brought in by hand gets its small copies when it is first opened
    await makeThumbs($, r).catch(err => log($, `small copies of report ${id} not made: ${String(err)}`))
    const open = (await $.ui.panes()).filter(pane => pane.id.startsWith('report-') && pane.id !== paneOf(r))
    for (const pane of open.slice(0, Math.max(0, open.length - (REPORT_PANES - 1)))) await $.ui.close({ id: pane.id }).catch(() => undefined)
    // Its tab is named after it; rounds of one piece of work, which share a name, by their time too
    const kept = await ownReports($)
    const now = await nowOf($)
    await front($, paneOf(r), kept.some(one => one.id !== r.id && one.title === r.title) ? `${cut(r.title, 22)} · ${time(r.at, now)}` : cut(r.title, 30))
    // The pressed row gets a new name, so the app does not hold the list where that button was
    redraw($)
  })()).catch(err => log($, `report ${id} not opened: ${String(err)}`))
}

// Puts a result away, or brings it back: its entry, every round of its work, leaves the list and the chat's note, nothing in it
// waits, and its open tabs close. The mark is kept beside each report; nothing is deleted or rewritten
const archiving = new Set<string>()
const archiveReport = ($: EngineInterface, r: Report, isArchived: boolean) => {
  const entry = r.agent || r.id
  if (archiving.has(entry)) return
  archiving.add(entry)
  presses += 1
  void (async () => {
    // A round already put away keeps when it was; a round that came after is put away with the rest
    const kept = (await ownReports($)).filter(one => Boolean(one.archived) !== isArchived)
    const rounds = entriesOf(kept).find(entry => entry.some(one => one.id === r.id)) ?? []
    const now = await nowOf($)
    // Each round is marked even when another's mark fails, so the press leaves as little half done as it can
    // Brought back keeps when, so another Mac that has it put away follows the later of the two
    for (const one of rounds) await markReport($, one, isArchived ? { archived: now } : { archived: undefined, broughtBack: now }).catch(err => log($, `result ${one.id} not ${isArchived ? 'archived' : 'brought back'}: ${String(err)}`))
    if (isArchived) {
      const tabs = new Set(rounds.map(paneOf))
      for (const pane of (await $.ui.panes()).filter(one => tabs.has(one.id))) await $.ui.close({ id: pane.id }).catch(() => undefined)
    }
  })()
    .catch(err => log($, `result ${r.id} not ${isArchived ? 'archived' : 'brought back'}: ${String(err)}`))
    .finally(() => (archiving.delete(entry), redraw($)))
}

// A subject in letters the slug drops stands alone, by its id
const subjectOf = (r: Report) => slug(r.subject || r.title) || r.id
// One entry per piece of work, its newest report first and its earlier rounds after it. Rounds of one work are: the same work
// reporting again; work started from a report (its `from`); and reports on one subject whose titles lead with that subject. A report
// brought in by hand is an entry of its own unless one of these joins it
// (the grouping is kept by what it reads of each result, in the list's order, as places in the list: a drawing asks for it several
// times, and each list it is given is a new one)
const ENTRIES_HELD = 6
const entriesHeld = new Map<string, number[][]>()
const entriesOf = (list: Report[]) => {
  let key = ''
  for (const r of list) key += `${r.id}\n${r.agent ?? ''}\n${r.from ?? ''}\n${r.subject}\n${r.title}\n`
  const held = entriesHeld.get(key)
  if (held) return heldIn(entriesHeld, key, held, ENTRIES_HELD).map(entry => entry.map(n => list[n] as Report))
  const head = new Map(list.map(r => [r.id, r.id]))
  const find = (id: string): string => {
    const up = head.get(id) ?? id
    return up === id ? id : find(up)
  }
  const join = (a: string, b: string) => {
    const [x, y] = [find(a), find(b)]
    if (x !== y) head.set(x, y)
  }
  const firsts = new Map<string, string>()
  const by = (key: string, r: Report) => (firsts.has(key) ? join(r.id, firsts.get(key) as string) : firsts.set(key, r.id))
  for (const r of list) {
    if (r.agent) by(`agent:${r.agent}`, r)
    if (r.from && head.has(r.from)) join(r.id, r.from)
    const subject = slug(r.subject)
    if (subject && (slug(r.title) === subject || slug(r.title).startsWith(`${subject}-`))) by(`subject:${subject}`, r)
  }
  const places = [...list.reduce((all, r, n) => all.set(find(r.id), [...(all.get(find(r.id)) ?? []), n]), new Map<string, number[]>()).values()]
  return heldIn(entriesHeld, key, places, ENTRIES_HELD).map(entry => entry.map(n => list[n] as Report))
}
// What a report waits on now: an earlier round's open items were asked again, or not, by its newest round
// Words that say what a piece of work is about, for telling whether a brief that names a report goes on with that work
const aboutWords = (text: string) => new Set(slug(text).split('-').filter(word => word.length >= 4 && !['with', 'from', 'that', 'this', 'into', 'your', 'what', 'when', 'work'].includes(word)))
const day = (at: number, now: number) => dated(at, now).split(',')[0] ?? ''
const time = (at: number, now: number) => (day(at, now) === day(now, now) ? (dated(at, now).split(', ')[1] ?? '') : dated(at, now))

// ---- A result at a glance (glance.tsx): its answer first, in the chat's Result box and at the top of its page ----

// Push it: the go-ahead its task asks for now, pressed as on its card; else that task's go-ahead all the same, kept for its next
// release (gate.tsx, pushPressed), and the task told so (9 Dec, the person: "I've pressed Push it multiple times, and the Push it
// button didn't get clicked": each press reached the task as words, which allow nothing, so it asked again on its card)
const releaseAsk = (card?: Todo) => (card && needsPerson(card) ? asksOf(card).find(ask => ask.release && ask.choices?.[0]) : undefined)
// A press shows at once and stays, after a reload too (Todo.pushed): its button stays greyed, saying how it stands, while its task
// works on it and once what it made is out (glance.tsx, pushedSaid), and a press on it then opens the task (9 Dec, the person: "the
// button is still there once I've clicked it"; then: "keep the button but have it have the pressed state")
const pushedNow = new Map<string, { at: number; label: string }>()
const pushedLine = (card?: Todo) => (card ? pushedSaid(pushedNow.get(card.id) ?? card.pushed, releaseAsk(card)?.at ?? 0, card) : '')
// (on its way from the press itself, so the press's hook sends what it starts: answersOnWay)
const pushResult = ($: EngineInterface, agent: string, report = '', label = 'Push it') => onWay(pushNow($, agent, report, label))
const pushNow = async ($: EngineInterface, agent: string, report: string, label: string) => {
  presses += 1
  const at = await nowOf($)
  pushedNow.set(agent, { at, label })
  redraw($)
  const card = (await read($, todos)).find(one => one.id === agent)
  if (card) await changeTodos($, list => list.map(one => (one.id === agent ? { ...one, pushed: { at, label } } : one)))
  const ask = releaseAsk(card)
  if (card && ask?.choices?.[0]) return answerAsk($, card, ask.choices[0])
  if (card && canChange(card)) return (pushPressed.set(agent, at), changeTask($, agent, label, [], false, named(PUSH_PRESSED(label))))
  const r = (await ownReports($)).find(one => (report ? one.id === report : one.agent === agent))
  if (r) return continueFrom($, r.id, label, [], at)
}
// Try it: a page in the browser beside the chat (a server on this Mac in its preview), else the system's; a file as files open
const tryResult = async ($: EngineInterface, target: string, surface: string) => {
  presses += 1
  if (/^https?:\/\//i.test(target)) {
    if (surface !== 'terminal' && !isRunFromAfar) {
      const shown = await $.mcp.call('Claude_Browser', CURL_LOCAL.test(target) ? 'preview_start' : 'navigate', { url: target }).catch(err => ({ isError: true, content: [{ type: 'text', text: String(err) }] }) as McpToolResult)
      if (!shown.isError) return
      await log($, `${target} not opened beside the chat: ${cut(textOf(shown), 160)}`)
    }
  } else if (RASTER.test(target) || /\.svg$/i.test(target)) return showPicture($, target, '', '', surface as RenderSurface)
  const opened = await openOn($, target)
  if (opened.exitCode !== 0) await log($, `${target} not opened: ${opened.stderr}`)
}
// Its first picture under See it, from the copy its result kept, drawn large; nothing while that is made, drawn again once ready
// (`most`: the most characters its copy may take, its share of a page that draws several: pageShare)
const glancePic = async ($: EngineInterface, g: Glance, r?: Report, most?: number): Promise<GlancePic> => {
  for (const path of g.see) {
    const kept = r?.files.find(file => fileName(file) === fileName(path))
    const at = kept && r ? `${reportPath(r)}/${kept}` : path
    const stat = await $.fs.stat(at).catch(() => undefined)
    if (stat?.kind !== 'file') continue
    const large = largeOf($, at, `${at}:${stat.mtimeMs}:${stat.size}`, most)
    return large ? { bands: large.bands, alt: fileName(at), path: at } : undefined
  }
  return undefined
}
// Opened folds of In full, by where they are drawn
const glanceOpen = new Set<string>()
// Its presses (glanceActsOf)
const glanceActs = ($: EngineInterface, g: Glance, key: string, agent: string, card: Todo | undefined, made: FilesMade | undefined, onAsk: (surface: string) => void, report = '', full?: JSX.Element): GlanceActs => {
  const fail = (err: unknown) => void log($, `result press failed: ${String(err)}`)
  const isUp = Boolean(card && !card.parentId && stageOf([], card) === 'delivered' && !dismissedNow.has(agent))
  return glanceActsOf(g, releaseAsk(card)?.choices?.[0], Boolean(made?.code?.count), Boolean(agent), glanceOpen.has(key), full, {
    open: (target, surface) => void tryResult($, target, surface).catch(fail),
    push: label => void pushResult($, agent, report, label).catch(fail),
    pushed: pushedLine(card),
    track: () => void ((presses += 1), openWork($, agent)),
    ask: onAsk,
    askLabel: card?.questions?.length ? 'Reply' : '',
    talk: isUp && isMeeting ? () => void ((presses += 1), meetDelivery($, agent)) : undefined,
    done: isUp ? () => void ((presses += 1), dismiss($, agent)) : undefined,
    fold: () => void ((presses += 1), glanceOpen.has(key) ? glanceOpen.delete(key) : glanceOpen.add(key), redraw($)),
  })
}

// A report opened in its own pane: what it is and when; the question it waits on, with its answers; what it found; its pictures,
// with the one press that opens them all; the report itself; then how to carry on from it, and the other rounds of its work
type Thumb = { source: string; width: number; height: number } | null
// How much of what the person asked a result shows at its top
const ASKED_SHOWN = 600
// The most of a report's other pictures its page draws large
const PICTURES_LARGE = 3
// The app draws a page only when the whole of it fits in one drawing (FIT_CHARS), so its pictures share what its words leave:
// about twice their length (on the page, and again as values to copy) and what stands around them. Each copy is made for the
// same share, rounded down to one of these steps, so a copy made for one drawing serves the next; at 45,000 a screenshot is
// still 800 pixels wide. A page none of whose pictures fit even the last step draws none large. `less`: steps down for a page
// that did not fit as guessed (pageLess)
const PAGE_SHARES = [200_000, 150_000, 110_000, 80_000, 60_000, 45_000, 35_000, 25_000]
const pageLess = new Map<string, number>()
const pageShare = (words: number, count: number, less = 0) => {
  const room = (FIT_CHARS - 2 * Math.min(words, REPORT_CHARS) - 30_000) / Math.max(1, count)
  const at = PAGE_SHARES.findIndex(step => step <= room)
  return at < 0 ? 0 : (PAGE_SHARES[Math.min(PAGE_SHARES.length - 1, at + less)] ?? 0)
}
// The most of a task's reports its page lists before `Show all`, and the tasks whose list is opened out
const OWN_MOST = 6
const ownAll = new Set<string>()
const reportShown = ($: EngineInterface, ui: Ui, r: Report, text: string, list: Report[], now: number, at: number, thumb: Thumb, height = 0, given: FilesMade = { made: [] }, surface = '', glance: { pic?: GlancePic; card?: Todo; whole?: string; more?: NonNullable<GlancePic>[] } = {}) => {
  const { Box, Button, Markdown, Text } = ui
  // A result that says what the person has, where it is and how to see it opens with that, the rest folded under In full
  const g = glanceOf(text)
  const fullKey = `page-${r.id}`
  // Nothing of it is folded away on its own page: the person opens it to understand what was done (9 Dec: "This report says
  // almost nothing, and then, in full, it has a bunch of documents")
  const isFull = true
  // and it lists what this report names, never all its task made in its whole life (140 things under that report): those are
  // in the task's Details. A picture drawn large on the page is no tile under it too
  const files: FilesMade = { ...given, made: given.made.filter(one => (text.includes(one.path) || one.path.startsWith(`${reportPath(r)}/`)) && ![glance.pic, ...(glance.more ?? [])].some(drawn => drawn?.alt === one.name)) }
  const table = ui as Ui & { Svg?: (props: { key?: string; source: string; alt: string; width?: number; height?: number }) => JSX.Element }
  // The other rounds of its work first, as the list shows them as one row; then what it started from or started, and the subject's others
  const rounds = (entriesOf(list.filter(one => Boolean(one.archived) === Boolean(r.archived))).find(entry => entry.some(one => one.id === r.id)) ?? []).filter(one => one.id !== r.id)
  const others = list.filter(one => one.id !== r.id && !rounds.includes(one) && (one.id === r.from || one.from === r.id || subjectOf(one) === subjectOf(r)))
  // Every report its own task handed in, the newest first, listed at the top of each one's page: this one marked, the others a
  // press each, said by when and by their own first words, as all share the task's title
  const own = r.agent ? list.filter(one => one.agent === r.agent).sort((a, b) => b.at - a.at) : []
  const ownShown = ownAll.has(r.agent ?? '') ? own : own.slice(0, OWN_MOST)
  const rest = [...rounds, ...others].filter(one => !own.includes(one))
  const kin = rest.slice(0, 8)
  // (a picture the page draws large, its first or one of the next few, is not listed a second time)
  const large = surface === 'terminal' ? [] : [glance.pic?.alt, ...(glance.more ?? []).map(one => one.alt)]
  const pictures = r.files.filter(file => !large.includes(fileName(file))).map(file => ({ file, path: `${reportPath(r)}/${file}`, href: `file://${encodeURI(`${reportPath(r)}/${file}`)}` }))
  const how = (one: Report) =>
    [one.id === r.from ? 'this result came from it' : one.from === r.id ? 'came from this result' : rounds.includes(one) ? (one.at < r.at ? 'earlier result' : 'later result') : '', one.archived ? 'archived' : ''].filter(Boolean).join(' · ')
  const pane = paneOf(r)
  // As in the list: each key carries a mark of what this drawing shows, so the app never keeps a button whose handle is gone
  const gen = drawingMark(pane, [presses, height, r, isFull, glance.pic?.bands.length ?? 0, releaseAsk(glance.card)?.at ?? 0, pushedLine(glance.card), repliesInBar(surface), isBarOpen('continue', r.id), mark(text), at, JSON.stringify(files), [...openPiles].join(), facesMade, thumb?.source.length ?? 0, ...pictures.map(one => pictureSaid.get(one.path) ?? null), dated(r.at, now), 'isTerminal' in ui, ...kin.map(one => `${one.id}|${one.title}|${dated(one.at, now)}|${how(one)}`)])
  // Where pictures can be drawn, what the task made is tiles under the title, its pictures among them; the terminal keeps its rows
  const hasTiles = !('isTerminal' in ui) && Boolean(table.Svg) && (files.made.length > 0 || Boolean(files.code))
  const show = (to: number) => void ((presses += 1), hasTiles ? void showPicture($, pictures[to]?.path ?? '', pane, '') : (pictureAt.set(pane, to), redraw($)))
  // The picture drawn in the result itself: Previous and Next change it in place (6 Dec, the person: "reports should also contain
  // images properly, where you can actually see them inside the reports"), beside the tiles, whose press opens one in its own pane
  const step = (to: number) => void ((presses += 1), pictureAt.set(pane, to), redraw($))
  return (
    <Box key={`report-${r.id}`} flexDirection="column" gap={1} flexGrow={1}>
      {/* Archive at the head's right: pressed, the tab closes; one archived says so, with Bring back */}
      <Box key="report-head" flexDirection="row" alignItems="flex-start" gap={2} backgroundColor={FILL} paddingX={2} paddingY={1} flexShrink={0}>
        <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
          <Text bold wrap="wrap">{r.title}</Text>
          <Text dimColor wrap="wrap">{[dated(r.at, now), r.subject && slug(r.subject) !== slug(r.title) ? r.subject : '', r.archived ? 'archived' : ''].filter(Boolean).join(' · ')}</Text>
        </Box>
        <Button key={`report-archive-${gen}`} label={r.archived ? 'Bring back' : 'Archive'} onPress={() => archiveReport($, r, !r.archived)} />
      </Box>
      {glance.whole
        ? band(ui, 'report-whole', 'The whole task', '', <Markdown key={`report-whole-${r.id}`} text={glance.whole} />)
        : null}
      {/* What the person asked, in their own words, before anything the task says of it; then the answer, where it is, its picture
          and what can be done with it */}
      {r.asked || g
        ? band(
            ui,
            'report-asked',
            r.asked ? (own.length > 1 && own.at(-1)?.id !== r.id ? 'You said' : 'You asked') : 'Result',
            '',
            <Box flexDirection="column" gap={1}>
              {r.asked ? <Text dimColor wrap="wrap">{`“${quoted(r.asked, ASKED_SHOWN)}”`}</Text> : null}
              {g ? glanceDrawn(ui, fullKey, g, glance.pic, glanceActs($, g, fullKey, r.agent, glance.card, r.made ?? files, to => (repliesInBar(to) ? openBar($, isBarOpen('continue', r.id) ? undefined : { kind: 'continue', id: r.id }, to) : undefined), r.id), gen, thisMac()) : null}
            </Box>,
          )
        : null}
      {/* Its other pictures, each drawn large where the person reads, under its name */}
      {glance.more?.length && table.Svg
        ? band(
            ui,
            'report-more',
            'Pictures',
            '',
            <Box flexDirection="column" gap={1}>
              {glance.more.map((one, n) => (
                <Box key={`report-more-${n}`} flexDirection="column">
                  {/* Its name opens it whole, as a tile does: the page draws it at its share of what one drawing holds */}
                  <Box flexDirection="row">
                    <Button key={`report-more-open-${n}-${gen}`} label={bareName(one.alt).replace(/[-_]+/g, ' ')} plain dimColor hover={{ underline: true }} onPress={press => void ((presses += 1), showPicture($, one.path ?? '', pane, '', press.surface))} />
                  </Box>
                  {one.bands.map((source, band) => (table.Svg ? <table.Svg key={`report-more-${n}-${band}`} source={source} alt={`Picture: ${one.alt}`} /> : null))}
                </Box>
              ))}
            </Box>,
          )
        : null}
      {/* What its task made, right under its title: tiles side by side, each a press that opens it */}
      {isFull && hasTiles ? band(ui, 'report-files', 'Files', '', madeTiles($, ui, files, pane, `report-files-${r.id}`, r.id, undefined, `-${gen}`) ?? <Box />) : null}
      {/* A result kept from before that still lists questions: its lines, as text, with nothing to press */}
      {isFull && waitsOf(r).length
        ? band(
            ui,
            'report-ask',
            'Questions it left',
            '',
            <Box flexDirection="column">
              {waitsOf(r).map((wait, index) => (
                <Text key={`report-waited-${index}`} dimColor wrap="wrap">{wait.text}</Text>
              ))}
            </Box>,
          )
        : null}
      {/* (no Summary: it said again the first lines of the whole result) */}
      {isFull && pictures.length && (!hasTiles || Boolean(thumb))
        ? band(
            ui,
            'report-pictures',
            'Pictures',
            'isTerminal' in ui ? `${pictures.length}` : pictures.length > 1 ? `${at + 1} of ${pictures.length}` : '',
            'isTerminal' in ui ? (
              // The terminal draws no picture: each is a row, numbered, whose press opens it where the person is
              <Box flexDirection="column">
                {pictures.map((one, n) => (
                  <Box key={`report-pic-${n}`} flexDirection="column">
                    <Button key={`report-pic-open-${n}-${gen}`} label={one.file} plain hotkey={n < 9 ? String(n + 1) : undefined} onPress={press => void showPicture($, one.path, '', '', press.surface)} />
                    {pictureSaidRow($, ui, `report-pic-said-${n}-${gen}`, one.path)}
                  </Box>
                ))}
                <Text dimColor wrap="wrap">{termFrom ? 'Press a picture to send it to the device you’re using.' : 'Press a picture to open it.'}</Text>
              </Box>
            ) : (
            <Box flexDirection="column" gap={1}>
              {thumb && table.Svg ? <table.Svg key={`report-picture-${r.id}-${at}`} source={thumb.source} alt={pictures[at]?.file ?? 'Picture'} /> : null}
              {/* Shown here, never handed to another app: that would take the person out of Claude and switch their desktop. Where the
                  picture cannot be drawn, its path is given as text */}
              <Text dimColor wrap="wrap">{thumb && table.Svg ? (pictures[at]?.file ?? '') : (pictures[at]?.path ?? '')}</Text>
              {pictures.length > 1 ? (
                <Box flexDirection="row" flexWrap="wrap" alignItems="center" gap={1}>
                  <Button key={`report-prev-${gen}`} label="Previous" onPress={() => step((at + pictures.length - 1) % pictures.length)} />
                  <Button key={`report-next-${gen}`} label="Next" onPress={() => step((at + 1) % pictures.length)} />
                </Box>
              ) : null}
            </Box>
            ),
          )
        : null}
      {isFull && (!g || g.rest.trim()) ? band(
        ui,
        'report-text',
        g ? 'In detail' : 'In full',
        '',
        // A link it names never leaves the app: one of its pictures is shown above, anything else stays as text
        <Box flexDirection="column" alignItems="flex-start" gap={1}>
          <Markdown
            key={`report-text-${r.id}`}
            text={(g ? g.rest.trim() : text).length > REPORT_CHARS ? `${(g ? g.rest.trim() : text).slice(0, REPORT_CHARS)}\n\n…` : g ? g.rest.trim() : text}
            onLinkPress={link => {
              const to = pictures.findIndex(one => link.href.endsWith(`/${fileName(one.file)}`) || link.href === one.path)
              if (to >= 0) show(to)
            }}
          />
          {/* Each value in it to paste elsewhere, such as a link, a path or an id, is copied with one press */}
          {pasteRow($, ui, `report-${r.id}`, text, '', 80, 8)}
        </Box>,
      ) : null}
      {/* Each time its task handed in, at the foot: the page reads as one report, and these are how it got there */}
      {own.length > 1
        ? band(
            ui,
            'report-own',
            'Each time it handed in',
            `${own.length}`,
            <Box flexDirection="column" alignItems="flex-start">
              {ownShown.map(one =>
                one.id === r.id ? (
                  // (a press too, which does nothing, so it is drawn as the rows beside it are)
                  <Button key={`report-own-${one.id}-${gen}`} label={`▸ ${dated(one.at, now)} · ${cut(one.gist || one.title, 70)}`} plain onPress={() => undefined} />
                ) : (
                  <Button key={`report-kin-${one.id}-${gen}`} label={`  ${dated(one.at, now)} · ${cut(one.gist || one.title, 70)}`} plain dimColor hover={{ underline: true }} onPress={() => openReport($, one.id)} />
                ),
              )}
              {own.length > ownShown.length ? <Button key={`report-own-all-${gen}`} label={`Show all ${own.length}`} plain dimColor onPress={() => void ((presses += 1), ownAll.add(r.agent ?? ''), redraw($))} /> : null}
            </Box>,
          )
        : null}
      {band(
        ui,
        'report-carry',
        'Follow-up',
        '',
        <Box flexDirection="column" alignItems="flex-start" gap={1}>
          {/* Message opens the box above the chat; where that bar takes no box (the terminal), the one field is here */}
          {repliesInBar(surface) ? (
            <Button key={`report-carry-${gen}`} label={isBarOpen('continue', r.id) ? 'Close' : 'Message'} onPress={press => openBar($, isBarOpen('continue', r.id) ? undefined : { kind: 'continue', id: r.id }, press.surface)} />
          ) : 'Input' in ui ? (
            <Box width="100%" flexDirection="column">
              <ui.Input key={`report-carry-reply-${r.id}-${replies.get(r.id) ?? 0}`} placeholder="Type your message" submitLabel="Send" onInput={() => holdTimes($)} onSubmit={value => void (value.trim() && (replies.set(r.id, (replies.get(r.id) ?? 0) + 1), freeTimes($), redraw($), continueFrom($, r.id, value).catch(err => log($, `message from a result not sent: ${String(err)}`))))} />
            </Box>
          ) : null}
          {kin.length ? (
            <Box flexDirection="column" alignItems="flex-start">
              {kin.map(one => (
                <Button key={`report-kin-${one.id}-${gen}`} label={[dated(one.at, now), one.title, how(one)].filter(Boolean).join(' · ')} plain dimColor onPress={() => openReport($, one.id)} />
              ))}
            </Box>
          ) : null}
        </Box>,
      )}
    </Box>
  )
}
