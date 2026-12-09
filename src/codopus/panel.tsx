// The panel's drawing: the Codopus pane, a work's Details and a workflow's, every card in them

// Back from a tab to the panel, in the terminal: the tab is closed and the panel, opened again, holds the keys
// Handed to the press's own hook while one is answered (front), so a narrow terminal draws the panel opened again
const backToPanel = async ($: EngineInterface, id: string) => {
  if (tabMoves.isPressing()) return tabMoves.handOver({ kind: 'back', id })
  await backAsked($, id)
}
const backAsked = async ($: EngineInterface, id: string) => {
  await $.ui.close({ id }).catch(() => undefined)
  await $.ui.close({ id: LIST }).catch(() => undefined)
  await $.ui.open({ id: LIST, title: LIST_TITLE, rows: PANEL_ROWS, focus: true })
}
// Refresh, above the chat beside Open and Close panel and on a tab that couldn't be shown: the panel back to how it first opens.
// What was picked, searched, unfolded, paged or scrolled in it goes back to its start, every other tab of the mod's is closed, the
// panel is opened again in front if it was open, and nothing held from before is given again: each drawing is made afresh, with
// all it holds (28 Nov, the person, after many presses of Show more under Done left the panel too big to show: "a refresh
// button which restores codopus to the og state"). The tasks, their results, the stars, what is typed and not sent, memory and
// whether the panel is open stay as they are
const refreshPanel = async ($: EngineInterface) => {
  presses += 1
  tasksReset()
  for (const kept of [folds, pictureIn, openPiles, diffWhole, flowPicked, paneSqueezed, lessTried, tooBigLogged, tabFails, topPlaces, listOffsets, heldDrawings, drawnPanes, shownSigns, shownAts, freshUnderWay, freshDrawn, madeAgain]) kept.clear()
  // (side by side, and the log written beside them: each trip to Claude's engine, one after another, came before the panel showed it)
  const [, panes] = await Promise.all([update($, view, () => ({ openId: '' })), $.ui.panes().catch(() => [])])
  const others = panes.filter(pane => pane.id !== LIST)
  await Promise.all(others.map(pane => $.ui.close({ id: pane.id }).catch(() => undefined)))
  const isOpen = panes.some(pane => pane.id === LIST)
  void read($, me).then(m => log($, `panel refreshed in chat ${m.id || 'unknown'}: back to how it first opens${others.length ? `, ${others.length} other ${others.length === 1 ? 'tab' : 'tabs'} closed` : ''}${isOpen ? ', the panel opened again' : ''}`)).catch(() => undefined)
  if (isOpen) await backToPanel($, LIST)
  drawAgain($)
}
// The ask whose reply box holds the terminal's keys in the list: kept on it while it waits, so an ask that comes in above it never
// takes the keys from what the person is typing
let keysAsk = ''
// Where the list's window starts on each surface, as last drawn: above the prompt says what waits at the top once it is out of sight
// (waitMarker). Forgotten when the list is closed
const listOffsets = new Map<string, number>()
// The app pulls the list after a pressed card that moves away: its neighbour is kept in view (nearest) for a few seconds
const listCards = new Map<string, string[]>()
const keptPlace = new Map<string, { id: string; next: string; until: number }>()
const keepPlace = (key: string, at: number) =>
  listCards.forEach((o, surface) => {
    const id = o.filter(x => key.includes(x)).sort((a, b) => b.length - a.length)[0]
    if (id) keptPlace.set(surface, { id, next: o[o.indexOf(id) + 1] ?? o[o.indexOf(id) - 1] ?? id, until: at + 8000 })
  })
const placeBack = ($: EngineInterface, surface: string, o: string[], at: number) => {
  listCards.set(surface, o)
  const h = keptPlace.get(surface)
  const to = h && [h.id, h.next].find(x => o.includes(x))
  if (h && at > h.until) keptPlace.delete(surface)
  else if (to) for (const w of [0, 400]) $.clock.after(w, () => void $.ui.scroll({ in: LIST, to: { key: `todo-${to}` }, block: 'nearest' }).catch(err => log($, `list place ${to}: ${String(err)}`)))
}
// How many things wait on the person at the top of the list, as last drawn, and what the first of them asks
let waitsAtTop = 0
let firstAtTop = ''
// Where each card that waits stands at the top of the list: the moment it first came up there, kept while it stays, so what comes
// later goes under it and nothing moves by itself (by chat and card: placeKey)
const topPlaces = new Map<string, number>()
// Each pane's drawings made afresh are numbered as they are asked for: one that finishes after a newer one (the engine dropped its
// reply, as a newer ask overtook it) is never kept as the one on screen. Kept anyway, a press hold or the gap gave that stale
// drawing again, and an answered card came back and went under the pointer (16 Nov recording: 4 drawings late, 5 flips back)
const shownAsked = new Map<string, number>()
const shownKept = new Map<string, number>()
// What waited on the person and how often they had pressed, as each pane's drawing on screen was made (personSign), and when the
// drawing held for their use is next drawn afresh
const shownSigns = new Map<string, string>()
const shownAts = new Map<string, number>()
// One line of pictures for each pane on each surface: the newest picture made for it, with the size, place and scroll it was made
// for. A picture kept from before is given again only when it is that newest one. The app asks for the same pane with the view at
// the top and scrolled down in turn as a card under the pointer changes its height, and each of those once kept a picture of its
// own, of its own age: a card just answered was drawn as it is now, then as it was, then as it is now (17 Nov, recorded: three
// pictures of 317, 264 and 301 parts in turn within 200 ms; 19 Nov, the person after Release it: "it first went big, then it went
// small, then it went big again"). An ask the newest picture was not made for is drawn afresh, so a card only ever moves on. It is also what a press under way keeps on screen
// (isPressHeld), and the tabs and the bar above the prompt keep theirs the same way
// (the newest picture serves the view at the top and scrolled down alike: kept for one of them only, every ask for the other was drawn
// afresh, and none of the holds below gave it, through a press or while a drawing was under way. On 19 Nov, a scroll to the top on a
// loaded Mac started a fresh drawing at each ask for 8 s, up to nine at once, each taking 7-12 s, and Mark as done and Close
// pressed meanwhile showed nothing for as long; recorded)
const paneNewest = new Map<string, { key: string; drawing: unknown }>()
const newestFor = (line: string, key: string) => (paneNewest.get(line)?.key === key ? paneNewest.get(line)?.drawing : undefined)
// A pane's size and place, the key without its last part, whether the view is scrolled
const withoutScroll = (key: string) => key.replace(/\|[01]$/, '')
// The mod's tabs drawn on the desktop, whose buttons a click holds the drawing for (holdForPress)
const heldTabs = new Set<string>()
let usedUntil = 0
// How many times less a Details tab or the list too big for the app may be drawn with (drawFor), and how much less each was last
// drawn with
const SQUEEZE_MOST = 3
const paneSqueezed = new Map<string, number>()
// The list drawn with less in it cuts its lines to what a panel beside the chat holds: a pane as wide as the window put a few
// thousand more characters into the same cards, and a list near the app's limit then showed only that it couldn't show this tab
// (21-22 Nov, 132 times, a chat with 10 open cards and 24 helpers)
const LESS_COLUMNS = 80
// The list is drawn often: drawn with less in it, it tries one step more only on a new width or once a minute, not at each drawing
const LESS_RETRY = 60_000
const lessTried = new Map<string, { columns: number; at: number }>
// A drawing the app would throw away is never given: the tab says so in plain words instead, with the way back to the list, so it
// never stays on "Nothing to show yet" (drawingFits). Said in the log once a minute at most for each tab
const tooBigLogged = new Map<string, number>()
const givenIfDrawn = async ($: EngineInterface, e: Parameters<EngineInterface['ui']['resolve']>[0] & { requestId?: string }, drawing: unknown) => {
  if (drawingFits(drawing)) return drawing
  const id = e.requestId ?? ''
  const now = await nowOf($)
  // (with each count beside its limit and the pane's width, so the log says which limit it passed)
  if (now - (tooBigLogged.get(id) ?? -Infinity) >= 60_000) (tooBigLogged.set(id, now), await log($, `tab ${id} not given: its drawing is past what the app draws (${sizeSaid(drawing)}, ${(e as { props?: { bodyColumns?: number } }).props?.bodyColumns ?? 'unknown'} columns wide)`))
  const { Box, Button, Text } = uiOf($, e)
  return (
    <Box flexDirection="column" gap={1} paddingX={2} paddingY={1}>
      <Text bold>Codopus couldn't show this tab</Text>
      <Text dimColor wrap="wrap">It holds more than the app can draw at once. Refresh puts the panel back as it first opens.</Text>
      <Box flexDirection="row" gap={2} alignItems="flex-start">
        {id !== LIST ? <Button key={`too-big-back-${presses}`} label="Back to the list" plain onPress={() => ((presses += 1), void front($, LIST, LIST_TITLE).catch(err => log($, `list not shown: ${String(err)}`)))} /> : null}
        <Button key={`too-big-refresh-${presses}`} label="Refresh" plain onPress={() => void refreshPanel($).catch(err => log($, `panel not refreshed: ${String(err)}`))} />
      </Box>
    </Box>
  )
}
// The surface the list was last drawn on: the focus says none, and only the desktop's clicks are held for (isPressHeld)
let listSurface = ''
// The stars (tasks.tsx): their file in the memory folder, read at the load and whenever its size or time moves; a press adds a line
const starsPath = () => `${dir}/${STARS_FILE}`
const loadStars = async ($: EngineInterface) => {
  const s = await $.fs.stat(starsPath()).catch(() => undefined)
  const seen = `${(s as { mtimeMs?: number } | undefined)?.mtimeMs ?? 0}:${s?.size ?? 0}`
  if (seen !== stars.seen && ((stars.seen = seen), starsTook(await readOr($, starsPath())))) drawAgain($)
}
const starAdd = async ($: EngineInterface, line: string) => void (line && (starsTook(stars.text + line), await appendTo($, starsPath(), line)))
const starPress = async ($: EngineInterface, s: StarSeen) => {
  await starAdd($, starLine({ ...s, on: !isStarred(s.id), at: await nowOf($) }))
  presses += 1
  drawAgain($)
}
// With each other Mac, at each trip of the results (macs.tsx): both files' lines on both
const syncStars = async ($: EngineInterface, mac: string) => {
  const r = await runOn($, ssh(mac, STARS_TRIP), { stdin: stars.text, timeoutMs: 15_000 })
  const next = r.exitCode === 0 ? starsUnion(stars.text, r.stdout) : undefined
  if (next) (await $.fs.write(starsPath(), next), starsTook(next), drawAgain($))
}
const panelHooks = (on: On) => {

  // In the terminal a tab holds the keys once it is opened, and nothing of the engine's goes back to the panel from them: every
  // tab of the mod's but the panel has a first row whose Close, pressed or keyed x, closes it and hands the keys back to the panel
  // Every drawing of every tab passes here last, on its way out, and is given only if the app will draw it (givenIfDrawn)
  on('ui.render', { component: 'Pane' }, async ($, e, next) => (await givenIfDrawn($, e, await (async () => {
    const id = e.requestId ?? ''
    // Every ask for a tab's drawing passes here first, and is noted (watchTabs)
    await noteTabAsked($, id)
    const isTab = [PROGRESS_PANE, CONFIG_PANE, ABOUT_PANE, FEEDBACK_PANE, CHANGELOG_PANE, PICTURE_PANE, PANE].includes(id) || [WORK_PANE, FLOW_PANE, MEMORY_PANE, LOG_PANE, DIFF_PANE, PLAN_PANE, 'report-'].some(start => id.startsWith(start))
    // A tab of the mod's on the desktop, Settings, About, Results and the rest, but for a work's or a workflow's Details, which are
    // drawn with the panel below: every drawing of the panel draws it again too, so under load its buttons went as the panel's did
    // (16 Nov: Settings' Reset pressed, never reached the mod). Held the same way: given again through a click, and while its
    // drawings are slow at most every FRESH_GAP; an older drawing that finishes after a newer one is never the one on screen
    if (e.surface === 'desktop' && isTab && !id.startsWith(WORK_PANE) && !id.startsWith(FLOW_PANE)) {
      heldTabs.add(id)
      const key = `${id}|${e.surface}|${e.props.scroll.bodyRows}|${(e.props as { bodyColumns?: number }).bodyColumns ?? ''}|${e.props.scroll.offset > 0 ? 1 : 0}`
      await freshWaited($, withoutScroll(key))
      const at = await nowOf($)
      const line = `${id}|${e.surface}`
      const place = withoutScroll(key)
      const recent = newestFor(line, place)
      if (recent && isPressHeld(at)) return ((isPressMissed = true), recent as Awaited<ReturnType<typeof next>>)
      // (a tab is often quick to draw on its own: slow or not, it is given again while the panel's drawings are slow, as the bar is)
      const together = freshUnderWay.has(place) && (await madeTogether($, line, place))
      if (together) return together as Awaited<ReturnType<typeof next>>
      if (recent && !isTyping && isFreshTooSoon($, place, at, isPanelSlow(at))) return recent as Awaited<ReturnType<typeof next>>
      const began = freshBegins(place, at)
      const askedNo = (shownAsked.get(line) ?? 0) + 1
      shownAsked.set(line, askedNo)
      const madeFrom = Date.now()
      let made: { at: number; ms: number; fresh: number } | undefined
      try {
        const drawing = await next(e)
        if ((shownKept.get(line) ?? 0) > askedNo && paneNewest.has(line)) return paneNewest.get(line)?.drawing as typeof drawing
        shownKept.set(line, askedNo)
        paneNewest.set(line, { key: place, drawing })
        made = { at, ms: drawnFor(madeFrom), fresh: freshness }
        return drawing
      } finally {
        freshEnds($, place, made, began)
      }
    }
    if (e.surface !== 'terminal' || !isTab) return next(e)
    const { Box, Button, Text } = uiOf($, e)
    const body = await next({ ...e, props: { ...e.props, scroll: { ...e.props.scroll, bodyRows: Math.max(1, e.props.scroll.bodyRows - 2) } } } as typeof e)
    return (
      <Box flexDirection="column" gap={1}>
        <Box key="tab-back-row" flexDirection="row" gap={2} height={1} flexShrink={0} paddingX={2}>
          <Button key="tab-back" label="Close" plain hotkey="x" onPress={() => void backToPanel($, id).catch(err => log($, `not back to the panel: ${String(err)}`))} />
          <Text dimColor wrap="truncate-end">{e.props.isFocused ? 'Esc: back to the chat' : 'ctrl+x then Tab to use the keys'}</Text>
        </Box>
        {body}
      </Box>
    )
  })())) as Awaited<ReturnType<typeof next>>).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

  // The list on the desktop, asked for while the person begins a click (their focus on one of its buttons): given the drawing on
  // screen at once, whatever drawing is under way, so the app sends the press without waiting for it (firstOrShown)
  on('ui.render', { component: 'Pane', requestId: LIST }, async ($, e, next) => (e.surface === 'desktop' ? firstOrShown($, next(e), paneNewest.get(`${LIST}|${e.surface}`)?.drawing as Awaited<ReturnType<typeof next>> | undefined) : next(e)))

  // Beside the chat: one small card per piece of work under way, as wide as the panel, every card the same height whatever the work
  // writes. Work that has ended leaves the panel. A card's Details is a tab of its own, drawn here too: all its to-dos, then its own chat
  on('ui.render', { component: 'Pane' }, async ($, e, next) => {
    const paneId = e.requestId ?? ''
    if (paneId !== LIST && !paneId.startsWith(WORK_PANE) && !paneId.startsWith(FLOW_PANE)) return next(e)
    // A message that waits for a hook to start a task again goes from this drawing (sendHeld)
    if (heldSends.length) await sendHeld($).catch(err => log($, `message not sent: ${String(err)}`))
    if (talkHeld.length) await talkSendHeld($).catch(err => log($, `words said aloud not sent: ${String(err)}`))
    if (paneId === LIST) ((listDrawing += 1), (listSurface = e.surface))
    if (paneId === LIST) await holdTest($)
    try {
    // While the person types into a box the pane is drawn as it last was, whole, but for a change in its shape; not typing, as it last
    // was while only its running times moved, for CALM at most (heldDrawings)
    const heldKey = `${paneId}|${e.surface}|${e.props.placement ?? ''}|${e.props.scroll.bodyRows}|${(e.props as { bodyColumns?: number }).bodyColumns ?? ''}|${e.props.isFocused ? 1 : 0}|${e.props.scroll.offset > 0 ? 1 : 0}`
    // (an ask that comes while this pane is being drawn waits for that drawing first: freshWaited)
    await freshWaited($, withoutScroll(heldKey.replace(/\|[01]\|([01])$/, '|$1')))
    const heldAt = await nowOf($)
    if (paneId === LIST) drawnNow = heldAt
    // A Details tab whose message box holds the cursor or is typed in: given again as it was, reading nothing, so neither the work
    // writing its card nor anything else draws a new box under the person (messageBox); only what the box itself shows draws it anew
    const boxHeld = paneId.startsWith(WORK_PANE) ? paneBoxHeld.get(`${paneId}|${e.surface}`) : undefined
    if (boxHeld && isPaneBoxHeld(paneId, heldAt) && boxHeld.shape === paneBoxShape(boxHeld.id)) return boxHeld.drawing as Awaited<ReturnType<typeof next>>
    // Drawn afresh moments ago: given again as it was, at once, and drawn afresh when the gap is over (FRESH_GAP). Never while the
    // person types, whose box keeps its own drawing below
    const shownKey = heldKey.replace(/\|[01]\|([01])$/, '|$1')
    const paneLine = `${paneId}|${e.surface}`
    const place = withoutScroll(shownKey)
    const recent = newestFor(paneLine, place)
    // A press under way: the drawing on screen, the one last made for this pane on this surface, focused or not
    // (of this size and place: a pane resized or scrolled meanwhile is drawn afresh). Given before anything is read, so it is
    // answered at once: given after the pane's reads, it came too late under load and a newer ask dropped it
    if (recent && paneId === LIST && isPressHeld(heldAt)) return ((listHeldAt = heldAt), (isPressMissed = true), recent as Awaited<ReturnType<typeof next>>)
    // In use on the desktop: the drawing on screen, but for the person's own presses and what newly waits on them (isInUse)
    // (all the drawing reads of the chat's values, in one trip: seenNow)
    const lit = await seenNow($)
    const sign = paneId === LIST && e.surface === 'desktop' ? await personSign($, lit) : ''
    // (only a drawing made during this use: one kept from before, as of a scroll down after minutes at the top, is long out of date)
    if (recent && sign && !isTyping && isInUse(heldAt, e.props.scroll.offset) && shownSigns.get(shownKey) === sign && heldAt - (shownAts.get(shownKey) ?? 0) < ENGAGED) {
      const until = engagedAt + ENGAGED
      if (usedUntil !== until) ((usedUntil = until), $.clock.after(until - heldAt + 20, () => void (usedUntil === until && drawFresh($))))
      return ((listHeldAt = heldAt), recent as Awaited<ReturnType<typeof next>>)
    }
    const together = freshUnderWay.has(place) && (await madeTogether($, paneLine, place))
    if (together) return ((paneId === LIST && (listHeldAt = heldAt)), together as Awaited<ReturnType<typeof next>>)
    // (the drawing on screen as it is now: one made while this ask waited or read is newer than the one it found as it came)
    const shown = newestFor(paneLine, place)
    if (shown && !isTyping && isFreshTooSoon($, place, heldAt, false, false)) return ((paneId === LIST && (listHeldAt = heldAt)), shown as Awaited<ReturnType<typeof next>>)
    // (counted from the drawing's end: a call for a drawing it made itself, as its own count of what waits at the top, is in it)
    const began = freshBegins(place, heldAt)
    // (counted by pane, whatever the ask's size or scroll: a drawing begun earlier never takes the place of one begun later)
    const askedNo = (shownAsked.get(paneLine) ?? 0) + 1
    shownAsked.set(paneLine, askedNo)
    // (how long it takes by the wall clock: the engine's clock in a test stands still while a drawing is made)
    const madeFrom = Date.now()
    let isMade = false
    // The cards marked done this drawing shows in their green moment
    const doneDrawn: Todo[] = []
    const drawnOrder: string[] = []
    try {
    const shape = await paneShape($, paneId, lit)
    // (a Details tab's live part moves with what its task and helpers do now, which no value holds)
    const liveIds = paneId.startsWith(WORK_PANE) && paneWork.get(paneId) ? [paneWork.get(paneId) ?? '', ...(await drawnCards($, lit)).filter(kid => kid.parentId === paneWork.get(paneId)).map(kid => kid.id)] : []
    const content = `${await paneContent($, lit)}${liveIds.length ? liveSign(liveIds, heldAt) : ''}`
    const held = heldDrawings.get(heldKey)
    // While the mod is behind (lookHold), the pane is given as it was, so the drawing adds nothing to what holds Claude's helper
    if (held && held.drawing === recent && held.shape === shape && (isTyping || (held.fresh === freshness && ((isBehind() && heldAt - held.at < BEHIND_HELD) || (held.content === content && heldAt - held.at < CALM))))) return ((paneId === LIST && (listHeldAt = heldAt)), held.drawing as Awaited<ReturnType<typeof next>>)
    if (paneId === LIST) drawnFiles.clear()
    during(paneId === LIST ? 'draw the panel' : 'draw a Details tab')
    // Read only for a drawing made afresh, so the running times alone ask for one again only once CALM is over (chatHooks)
    // (asked for here and waited for once the drawing is made, beside it)
    const ticked = paneId === LIST ? read($, tick) : undefined
    // `squeeze`: how much less a Details tab too big for the app holds (drawingFits): 0 for all of it
    const drawFor = async (squeeze: number) => {
    const { Box, Button, Markdown, Text } = uiOf($, e)
    // A picture pressed open large in this Details tab is drawn over it, with a row back above and below it
    const large = pictureIn.get(paneId)
    if (large) {
      const back = (key: string) => <Button key={`${key}-${presses}`} label={paneId === LIST ? '← Back to the list' : '← Back to Details'} plain onPress={() => ((presses += 1), pictureBack($, paneId))} />
      return (
        <Box flexDirection="column" gap={1} minHeight={e.props.scroll.bodyRows}>
          {back('pic-back-top')}
          {await pictureView($, e, large.path)}
          {back('pic-back-end')}
        </Box>
      )
    }
    if (paneId === LIST) drawnNow = await nowOf($)
    // The first drawing after a load begins the pauses of work that ended while it reloaded, and draws again as they end
    if (paneId === LIST && [...lateFrom.values()].includes(Infinity)) {
      const from = await nowOf($)
      // Only while the reload is recent: a panel first opened long after shows no finish of then
      for (const [key, value] of lateFrom) if (value === Infinity) from - Number(key.split(':').at(-1)) < RELOAD_GRACE * 2 ? lateFrom.set(key, from) : lateFrom.delete(key)
      $.clock.after(LINGER + 20, () => void (drawAgain($), update($, tick, n => n + 1)))
    }
    // Work that ended while the list was held (an older drawing given again) was not seen ended: its moment at the top begins with
    // this drawing, the first to show it, never before
    if (paneId === LIST) {
      const from = await nowOf($)
      for (const one of [...lit.flows, ...(await drawnCards($, lit)).filter(card => !card.parentId)]) {
        const key = `${one.id}:${one.endedAt}`
        if (one.status !== 'working' && one.endedAt > listFreshAt && one.endedAt < listHeldAt && !lateFrom.has(key) && from - one.endedAt < RELOAD_GRACE * 2)
          (lateFrom.set(key, from), $.clock.after(LINGER + 20, () => void (drawAgain($), update($, tick, n => n + 1))))
      }
      listFreshAt = from
    }
    // Every piece of work this chat keeps; its own are the ones the chat's thread started, the rest are their helpers
    // A card whose ask or gate was just pressed is drawn answered, from the press itself (asPressed)
    const all = (await drawnCards($, lit)).map(asPressed)
    const own = all.filter(one => !one.parentId)
    // Each card's stage, which its colour, its line, its place and the header's counts all read (stageOf)
    const stage = (one: Todo) => stageOf(all, one)
    // The work of the other chats, by chat; an ask answered here leaves its card at once
    const otherChats = await drawnOthers($, lit)
    // A reply in words left here holds its ask as acted on until that chat's own file carries it; from then its file says
    for (const one of cardsOf(otherChats)) if (one.ask?.replied && actingOn.get(`${one.id}:${one.ask.at}`) === one.ask.replied.text) actingOn.delete(`${one.id}:${one.ask.at}`)
    const elsewhere = cardsOf(otherChats).map(one => (asksOf(one).some(ask => answeredHere.has(`${one.id}:${ask.at}`)) ? withAsks(one, asksOf(one).filter(ask => !answeredHere.has(`${one.id}:${ask.at}`))) : one))
    // Their helpers, which only a Details tab lists
    const helpersThere = helpersOf(otherChats)
    const chat = lit.me
    const at = await nowOf($)
    // The results kept: a card with one shows View report beside its other presses
    const resultsKept = await ownReports($, lit).catch(() => [] as Report[])
    const resultOf = (one: Todo) => resultsKept.filter(r => r.agent === one.id).sort((a, b) => b.at - a.at)[0]
    // Its one press for them, however many times its task handed in: always View report, which opens the newest, whose page
    // opens with the report of the whole task (9 Dec, the person, of `View 16 reports`: "It should just be View report ...
    // it should just be objectively one report per task")
    const viewReport = (one: Todo) => <Button key={`view-report-${one.id}-${presses}`} label="View report" onPress={() => openReport($, resultOf(one)?.id ?? '')} />
    // A card marked done begins its green moment once this drawing, the first to show it, is made (beginDoneMoment)
    if (paneId === LIST) doneDrawn.push(...own.filter(one => isDoneMoment(one, at)))
    const working = own.filter(one => one.status === 'working').sort((a, b) => a.startedAt - b.startedAt)
    // The cards kept up: every one working or waiting for the person, and every one that ended, done, stopped or failed, until the
    // person presses Dismiss on it: nothing else moves a card under Done, no time and no other task's end (the person,
    // iterating on a result: "tasks shouldn't be dismissed on their own"). A card that ended before cards stayed up is under
    // Done, as it was
    const shownWork = own.filter(one => !isDismissed(one) || isDoneMoment(one, at)).filter(one => stage(one) === 'working' || stage(one) === 'waiting' || staysUp(one) || isLingering(one, at) || isDoneMoment(one, at) || runningOn(one.id).length > 0)
    // What waits on a card for the person, each a block (needs.tsx): its own question, the permissions held for its commands,
    // Claude Code's prompt for a call of its own, the password or key box of a command of its own
    const keysHeldNow = () => e.surface === 'terminal' && Boolean(keysAsk && hasDraft(keysAsk))
    // (a prompt or a box of a card that is not among the cards shown, as one the person dismissed, is drawn at the top instead)
    const shownIds = new Set(shownWork.map(one => one.id))
    const needsFor = (one: Todo) => needsOf($, one, e.surface, at, !keysHeldNow()).filter(need => one.chat || shownIds.has(one.id) || !/^(?:box|prompt)-/.test(need.id))
    // The cards kept among what waits at the top, as last put together
    let keptUpNow = new Set<string>()
    // A piece of work's context window is this chat's when it runs on this chat's model, as a copy of a chat does; on another model,
    // or in another chat, it is that model's as a chat on it measured it, else this chat's (windowFor), so every card says how full
    // it is, at work or not. The time comes last, so its ticking moves nothing else
    const ours = modelName(await modelNow($))
    const windowOf = (one: Todo) => (!one.chat && (one.isFork || (ours && modelName(one.model ?? '') === ours)) ? chat.window : windowFor(one.model ?? '', chat.window))
    // Work that finished, in its moment: for its two seconds it is at the top under all that waits on the person, outlined green;
    // then it goes under Done. Work stopped or stopped by an error is not: it pauses in its place, in its own look
    // In the few rows above the prompt a narrow terminal gives the panel, the outline would take two of them
    const isAbovePrompt = e.surface === 'terminal' && (e.props as { placement?: string }).placement === 'inline'
    const isFinishMoment = (one: Todo) => hasResult(stage(one)) && lingers(one, at)
    const isFlowMoment = (f: Flow) => f.status === 'done' && isLingering(f, at) && flowPassed(f, roundsOf(f)) !== false
    // How a workflow's card says it ended; one under way says nothing of its state: the moving dots do
    const stood: Record<Flow['status'], string> = { working: '', done: 'Done', stopped: 'Stopped', failed: 'Failed' }
    // Work the app sent to an older model says so, and which one; work that answers from one all the same says so
    const offModel = (one: Todo) => (one.flagged ? `a safety check stopped it, so it doesn't continue on ${one.flagged}` : one.moved ? `It was moved to ${one.moved}` : rightModel(one.model ?? '') ? "Tasks don't run on this model" : '')
    // A card's top row is its facts alone: model, how full, to-dos and time, never its stage, which its colour and the line under
    // it say (18 Nov, the person: "This top row should never say 'waiting for its command'. It should only have context, model,
    // how many to-dos, and time"). Details, whose header is the whole card, still begins with how it ended
    // (9 Dec, the person, of this order: "I like the order of the bar much more as it is today: Fable, how much percentage it is
    // full, the to-dos, the time")
    const glance = (one: Todo, count = '', isWhole = false) =>
      [isWhole && stage(one) !== 'working' ? `${STAGE_WORD[stage(one)]}${(stage(one) === 'failed' || stage(one) === 'interrupted') && one.why ? ` · ${one.why}` : ''}` : '', modelName(one.model ?? ''), offModel(one), one.tokens ? share(one.tokens, windowOf(one)) : '', count, took((one.endedAt || at) - one.startedAt)].filter(Boolean).join(' · ')
    // The same line on running work, whose model's name is a control: dim like the rest, underlined under the pointer. Pressed,
    // the line becomes the three models, the one it runs on ticked; a press on one moves the work to it and closes the choice
    const { picking = '' } = lit.view
    // A desktop draws a plain Button's label inside its smallest padding step, so a line a small card starts with text is moved in
    // by that same step: the title, the line of facts and the lines under them share one left edge. A terminal draws the label alone
    const lead = e.surface === 'terminal' ? 0 : 'xs'
    // On a small card the line also counts its to-dos, before the time
    const facts = (one: Todo, isWhole: boolean, count = '') => {
      const name = modelName(one.model ?? '')
      // Another chat's work is moved to another model in that chat
      if (one.status !== 'working' || !name || one.chat)
        return (
          <Box paddingLeft={isWhole ? 0 : lead}>
            <Text dimColor wrap={isWhole ? 'wrap' : 'truncate-end'}>{glance(one, count, isWhole)}</Text>
          </Box>
        )
      const scope = `model-${one.id}`
      if (picking === one.id)
        return (
          <Box flexDirection="row" flexWrap="wrap" columnGap={2}>
            {MODELS.map(model => (
              <Button
                key={`pick-${one.id}-${model}-${presses}`}
                label={`${modelName(model) === name ? '✓ ' : ''}${modelName(model)}`}
                plain
                dimColor={modelName(model) !== name}
                hover={{ scope: `${scope}-${model}`, underline: true }}
                onPress={() => ((presses += 1), void choose($, one.id, model))}
              />
            ))}
          </Box>
        )
      const rest = [offModel(one), one.tokens ? share(one.tokens, windowOf(one)) : '', count, took(at - one.startedAt)].filter(Boolean).join(' · ')
      return (
        <Box flexDirection="row" alignItems="flex-start">
          <Button
            key={`model-${one.id}-${presses}`}
            label={name}
            plain
            dimColor
            hover={{ scope, underline: true }}
            onPress={() => ((presses += 1), void update($, view, v => ({ ...v, picking: one.id })))}
          />
          <Box flexShrink={1} minWidth={0}>
            <Text dimColor wrap={isWhole ? 'wrap' : 'truncate-end'}>{` · ${rest}`}</Text>
          </Box>
        </Box>
      )
    }
    // Where a piece of work is: the line it last wrote about itself
    // While it works, a run of its own that ended after that line is said in its place, so a line written while the run went ("about
    // 40% done") never stands beside a row that has ended (16 Nov), until the work writes again; not while it asks the person something
    // A launcher whose programs still work as rows of their own has not ended for the person, and is not said; the runs that are
    // said are named with how each ended, never a bare count that reads as the rows still working (16 Nov "2 commands have ended"
    // stood above the two programs a launcher that had ended left working)
    // (nor what one command left going while other programs of it still work)
    // (a command that ended is a row of its own under the one that started it, never said here again, 19 Nov)
    const now = (one: Todo) => ownNote(one)?.text ?? ''
    // The card's line: the task's own latest note, in its own words, whatever ran or ended since (those are rows on its tree and in
    // its Details), never words of Codopus's own about its actions, how long it was quiet or which command ended (18 Nov), nor
    // how a command the person allowed ended (19 Nov, "Your command ended after 20s" stood there until the task wrote again)
    const noteOf = (one: Todo) => ownNote(one)?.text ?? ''
    // With no note of its own yet, what it is doing now in plain words: the call it is on, or thinking just after one; never how
    // long it has been quiet, which is no step of its own (18 Nov)
    const stepNow = (one: Todo) => {
      const call = one.status === 'working' ? lastCall.get(one.id) : undefined
      return !call ? '' : !call.endedAt ? cut(call.what, room) : at - call.endedAt < 60_000 ? 'Thinking' : ''
    }

    const table = uiOf($, e)
    // How much text two rows of a small card hold: the pane's cells less the card's bar, padding and dots. The app's letters are
    // narrower than a cell, the terminal's are one each
    // (the list drawn with less in it, as much as a panel beside the chat holds, however wide the pane: LESS_COLUMNS)
    const columns = paneId === LIST && squeeze >= 1 ? Math.min(e.props.bodyColumns, LESS_COLUMNS) : e.props.bodyColumns
    const room = Math.max(40, Math.floor((columns - 9) * (e.surface === 'terminal' ? 1.8 : 2.3)))
    // How many letters one row of a small card holds, and a bold one: the card's two-row room halved
    const perRow = Math.max(24, Math.floor(room / 2))
    // Three moving dots: beside the line a small card gives, and beside the to-do being done on the big one
    // A terminal draws no picture, so there the mark is a letter
    const live = (key: string) =>
      'Svg' in table && e.surface !== 'terminal' ? (
        <Box flexShrink={0}>
          <table.Svg key={key} source={LIVE_DOTS} alt="Working now" width={22} height={LINE} isInteractive />
        </Box>
      ) : (
        (e.surface === 'terminal' ? termDots(table, $, paneId, key) : null) ?? <Text color={LIVE}>▸</Text>
      )

    // In the terminal the first question's own field holds the keys as the panel takes them: what is typed then is the person's
    // words, never a button's letter, and Tab leaves it for the buttons and their keys
    let askFocused = false
    // The small pictures every ask in this drawing draws, in characters: together they stay under ASK_PICS_CHARS, and in Details under
    // what the app draws in one tab beside the chat's own small pictures; one past that is a row that opens it
    let askChars = 0
    // The list on the desktop, where a press on a block that just moved under the pointer is held back (markMoved). What each small
    // card drew of its question's pictures and how many rows of helpers and commands it has, for what stands above the cards under it
    const isListed = paneId === LIST && e.surface === 'desktop'
    const picsShown = new Map<string, string[]>()
    const treeRows = new Map<string, number>()
    // How many rows a block takes on the small card (blockRowsOf)
    const blockRows = (need: Need) => Math.min(blockRowsOf(need, room), Math.max(4, e.props.scroll.bodyRows))
    const askPictures = (one: Todo, key: string, isWhole: boolean, given?: string[]) => {
      const paths = given ?? one.ask?.pictures ?? []
      if (!paths.length) return null
      // An ask of a chat on another Mac names that Mac's files, which are not here: a file at the same path here is another picture
      if (one.chat?.host) return <Text key={`${key}-pics`} dimColor wrap="wrap">{`${paths.length === 1 ? 'Its picture is' : `Its ${paths.length} pictures are`} on the Mac that chat runs on. Open that chat to see ${paths.length === 1 ? 'it' : 'them'}.`}</Text>
      const drawing = uiOf($, e)
      // (nor a Details tab drawn with the least in it: a row each, as in the terminal, while the small card draws them)
      const canDraw = e.surface !== 'terminal' && 'Svg' in drawing && squeeze < 3
      // The terminal draws no picture: a row each that opens it, with no small copy made
      const made = canDraw ? askPicturesOf($, one, given) : paths.map(path => ({ name: fileName(path), path, thumb: null }) as Pic)
      // (what of them the small card draws, for what stands above its buttons and the cards under it: markMoved)
      const shownPics: string[] = made ? [] : ['wait']
      if (!isWhole) picsShown.set(one.id, shownPics)
      if (!made) return <Text key={`${key}-pics`} dimColor>Shrinking its pictures…</Text>
      if (!made.length) return null
      // In Details the chat's own small pictures are drawn too: all of them together stay near what that tab keeps for pictures
      const chatChars = isWhole ? [...(shots.get(one.id)?.shots.values() ?? [])].flat().reduce((sum, pic) => sum + (pic.thumb?.source.length ?? 0), 0) : 0
      const most = isWhole ? Math.min(ASK_PICS_CHARS, PICTURES_CHARS + 30_000 - chatChars) : ASK_PICS_CHARS
      return (
        <Box key={`${key}-pics`} flexDirection="row" flexWrap="wrap" alignItems="flex-start" gap={1} width="100%">
          {made.map((pic, n) => {
            const isDrawn = canDraw && pic.thumb !== null && askChars + pic.thumb.source.length <= most
            if (isDrawn && pic.thumb) askChars += pic.thumb.source.length
            shownPics.push(isDrawn ? 'p' : 'o')
            const row = `${key}-pic-${n}`
            // Drawn at most ASK_PIC_WIDE across, from a copy up to twice as wide, so two sit side by side on a wide sidebar
            const size = pic.thumb && pic.thumb.width && pic.thumb.height ? sizedAskPic(pic.thumb.width, pic.thumb.height) : undefined
            return (
              <Box key={row} flexDirection="column" alignItems="flex-start" flexShrink={1} minWidth={0}>
                {isDrawn && pic.thumb && 'Svg' in drawing ? (
                  <drawing.Svg
                    key={`${row}-svg`}
                    source={pic.thumb.source}
                    alt={`Picture: ${pic.name}`}
                    {...(size ?? {})}
                  />
                ) : null}
                <Button
                  key={`${row}-open-${presses}`}
                  label={`⤢ ${isDrawn ? 'Open large' : 'Open'}: ${cut(pic.name, Math.max(12, room - 14))}`}
                  plain
                  onPress={press => ((presses += 1), redraw($), void showPicture($, pic.path, paneId, row, press.surface))}
                />
                {e.surface === 'terminal' ? pictureSaidRow($, drawing, `${row}-said`, pic.path) : null}
              </Box>
            )
          })}
        </Box>
      )
    }
    // A card's blocks, one under the other in the order they came; a newer one goes under the older, so nothing already on the
    // card moves. Each is the one drawing (needBlock), on the small card as in Details
    // A question the person answered, by a press or in their own words, folds at once to two grey rows in its place, the question
    // and the answer (answeredRow), which go after a minute, and Details keeps both whole (19 Nov, the person: "when I answer, there is no need to keep
    // showing the question", its block; 29 Nov: "the question should still remain, so I know what I've answered to and what my
    // answer was"). The card closes up at once, with no space held under the line: a space held for a moment
    // so nothing moved under the pointer was still seen as a gap after every answer (19 Nov, Dima: "Can you make it so that there is
    // no gap when I answer?"), and a press on a block that moved under the pointer is guarded on its own
    const cardNeeds = (one: Todo, isWhole = false) => needsFor(one).filter(need => isWhole || !need.isActing)
    const needBlocks = (one: Todo, isWhole = false) => {
      const blocks = cardNeeds(one, isWhole).map(need => {
        const isOwnField = Boolean(need.field && need.card)
        const autoFocus = isOwnField && e.surface === 'terminal' && !askFocused && !boxTyped.size && (paneId !== LIST || !keysAsk || keysAsk === one.id) ? ((askFocused = true), (keysAsk = paneId === LIST ? one.id : keysAsk), true) : false
        // (a block of the admin gate or a key's box is held back too, timed: the test kit presses them as they come)
        const node = needBlock($, table, need, { isWhole, room, surface: e.surface, pictures: need.card ? askPictures(need.card, need.id, isWhole) : need.pictures ? askPictures(one, need.id, isWhole, need.pictures) : null, autoFocus, moving: isListed && !isWhole && (need.card || isDrawTimed) ? one.id : '' })
        // (on the small card each block starts at the title's left edge; the grey line is a press, which the app moves in itself)
        return isWhole ? node : <Box key={`lead-${need.id}`} flexDirection="column" paddingLeft={lead}>{node}</Box>
      })
      // (and under them each question its task asked meanwhile, waiting its turn: tools.tsx)
      return [...blocks, ...(one.asksNext ?? []).map(ask => <Box key={`next-${one.id}-${ask.at}`} paddingLeft={isWhole ? 0 : lead}><Text dimColor wrap="truncate-end">{NEXT_LINE(ask.text)}</Text></Box>)]
    }
    // What the person just pressed or answered on a small card, in one grey line cut to one row, with the press that takes a
    // button's answer back, and the question it answered in a grey row over it. It says what a press is doing and what came of
    // it, and both rows go a minute after (ANSWER_SHOWN): an answered question or a pressed permission never stays on the card
    // (9 Dec, the person: "It seems that this never goes off of the card"), with nothing of what it said folded under it, and
    // Details keeps each with all it said and its answer. A question still open under a reply stays as long as it is
    // (a bare "You pressed Allow" is not said beside the line of the command it let run, which says the same)
    const answeredNow = (one: Todo) => {
      const said = answeredOn(one, at, looksDelivered(one) || Boolean(one.closedAt), 60, true)
      return said && !one.chat && runsShownOn(one, at).length && /^✓ You pressed “[^”]*”$/.test(said.line) ? undefined : said
    }
    const answeredRow = (one: Todo) => {
      const said = answeredNow(one)
      if (!said) return null
      return (
        <Box key={`pressed-${one.id}`} flexDirection="column">
          {said.ask ? (
            <Box key={`asked-${one.id}`} height={1} overflow="hidden">
              <Button key={`answered-ask-${one.id}-${presses}`} plain dimColor hover={{ scope: `answered-${one.id}`, underline: true }} onPress={() => openWork($, one.id)}>
                <Text dimColor wrap="truncate-end">{oneLine(said.ask)}</Text>
              </Button>
            </Box>
          ) : null}
          <Box flexDirection="row" gap={2} height={1} overflow="hidden">
            <Box flexShrink={1} minWidth={0} height={1} overflow="hidden">
              <Button key={`answered-${one.id}-${presses}`} plain dimColor hover={{ scope: `answered-${one.id}`, underline: true }} onPress={() => openWork($, one.id)}>
                <Text dimColor wrap="truncate-end">{said.line}</Text>
              </Button>
            </Box>
            {canTakeBack(one, at) ? (
              <Box flexShrink={0}>
                <Button key={`take-back-${one.id}-${heldAnswer(one, at)?.at ?? 0}`} label="Take back" plain onPress={() => void ((presses += 1), takeBack($, one, heldAnswer(one, at)?.at ?? 0).catch(err => log($, `answer not taken back: ${String(err)}`)))} />
              </Box>
            ) : null}
          </Box>
        </Box>
      )
    }
    // The small card: its title, which opens its Details, with Stop at the far end of that row; where it stands and how many
    // to-dos are done; the to-do marked doing, while one is; the line the work last wrote beside the three dots; its helpers. Each
    // part has a fixed number of rows and is clipped to them, so a card changes height only as that to-do row comes and goes
    let cardNo = 0
    let keyed = false
    // One row under the facts while the work runs: the to-do being done with its number among them, and the facts row over it
    // then says no count, so the to-dos are said once (9 Dec, the person: "the to-dos, done, and now, which technically is also
    // a to-do, are separate. They could probably be the same thing"). With none marked doing the facts row counts them
    const stepLine = (one: Todo, kept: Item[]) => {
      if (one.status !== 'working' || one.chat) return null
      const doing = kept.find(item => item.state === 'doing')
      if (!doing) return null
      return (
        <Box key={`step-${one.id}`} flexDirection="row" gap={1} height={1} overflow="hidden" paddingLeft={lead}>
          <Box flexShrink={0}>
            <Text dimColor>{`To-do ${kept.filter(item => item.state === 'done').length + 1} of ${kept.length} ·`}</Text>
          </Box>
          <Box flexShrink={1} minWidth={0}>
            <Text wrap="truncate-end" dimColor={false}>{doing.text}</Text>
          </Box>
        </Box>
      )
    }
    // A card of this chat's that has ended and is not under Done can be dismissed there; one at work has Stop, and one a
    // command waits on for the person's Allow stays
    const canDismiss = (one: Todo) => !one.chat && !one.parentId && one.status !== 'working' && !isDismissed(one) && shownWork.some(up => up.id === one.id) && !isActingOnReply(one) && !one.admins?.length && !needsFor(one).some(need => need.kind !== 'question')
    // What a delivered task's result leaves open, as its last note listed it: numbered lines, all answered by one reply
    const questionLines = (one: Todo, key: string, left: number | 'xs') => {
      const asked = one.questions ?? []
      if (!asked.length) return null
      return (
        <Box key={key} flexDirection="column" paddingLeft={left}>
          <Text dimColor>{asked.length === 1 ? 'It asks' : `It asks ${asked.length} things`}</Text>
          {/* (in the list drawn with less in it, one row each, cut: whole in Details) */}
          {asked.map((text, n) => (
            <Box key={`${key}-${n}`} flexDirection="row" gap={1} alignItems="flex-start">
              {asked.length > 1 ? <Box flexShrink={0}><Text dimColor>{`${n + 1}.`}</Text></Box> : null}
              <Box flexGrow={1} flexShrink={1} minWidth={0}>{paneId === LIST && squeeze >= 2 ? <Text wrap="truncate-end">{cut(text, perRow)}</Text> : <Text wrap="wrap">{text}</Text>}</Box>
            </Box>
          ))}
        </Box>
      )
    }
    // Delivered, or in the green moment after Mark as done: through that moment the card keeps its delivered shape, its line one row,
    // what it asked, and the row of its two presses, empty then, so nothing moves under the pointer and a second click lands on
    // nothing (19 Nov: the card shrank as its presses went, and the person's next click opened its helpers)
    const looksDelivered = (one: Todo) => stage(one) === 'delivered' || isDoneMoment(one, at)
    // Where a done card's work is: grey, but for work only on this Mac, which stands out in the card's own colour of text
    const placeRow = (one: Todo, p: Place) =>
      p.page ? (
        <Box key={`place-${one.id}`} flexDirection="row" minWidth={0}>
          <Button key={`place-open-${one.id}-${presses}`} plain hover={{ scope: `place-${one.id}`, underline: true }} onPress={() => void openOn($, p.page ?? '').catch(err => log($, `branch page not opened: ${String(err)}`))}>
            <Text dimColor wrap="wrap">{placeLine(p)}</Text>
          </Button>
        </Box>
      ) : (
        <Box key={`place-${one.id}`} flexDirection="row" minWidth={0} paddingLeft={lead}>
          <Text dimColor={p.where !== 'mac'} wrap="wrap">{placeLine(p)}</Text>
        </Box>
      )
    // A card names no files and has no press for any (9 Dec, the person, of the row of them: "I really don't like how the files
    // are even named or how they're positioned ... Maybe they're not needed", then of a button for each thing a task chose: "No
    // chance are we having all of these buttons ... They should just be contained within the report"): what a task made is in
    // its result, which `View report` opens, and in its Details
    // A task at work has no View report, whatever it handed in before (9 Dec, the person: "I don't see the use case of me
    // clicking this button ever in the middle of the task"): it is on its card once it has delivered
    // What a delivered card's result found, in its own first words, under the line of its stage: most results are never opened
    // (9 Dec: one View report press to dozens of results), so what came out is said where the person already looks
    const gistOf1 = (one: Todo) => (looksDelivered(one) && !one.chat ? (resultOf(one)?.gist ?? '') : '')
    const gistRows = (one: Todo) => (gistOf1(one) ? (gistOf1(one).length > perRow ? 2 : 1) : 0)
    const small = (one: Todo) => {
      // In the terminal, while the letters are keys, the first nine cards are numbered and the number opens the card's Details
      // A card in its moment at the top is not numbered, so the others keep their numbers through it
      const isMomentNow = (isFinishMoment(one) && !keptUpNow.has(one.id) && !isDismissed(one)) || isDoneMoment(one, at)
      if (!isMomentNow) cardNo += 1
      const digit = keyed && cardNo <= 9 && !isMomentNow ? String(cardNo) : undefined
      const kept = one.items.filter(item => item.state !== 'dropped')
      const done = kept.filter(item => item.state === 'done').length
      const tree = treeUnder(one)
      treeRows.set(one.id, tree.length)
      const scope = `card-${one.id}`
      drawnOrder.push(one.id)
      // Just finished, in its moment at the top: outlined in the green of what is done, as an allowed notice is. The outline takes
      // none of the card's room (the app pads a box with a border by 12 by 16 px of its own), so nothing in it moves under the pointer
      const isMoment = isMomentNow && !isAbovePrompt
      // (read as it is drawn)
      const isMarkedNow = isDoneMoment(one, at)
      return squareOutline(Box, isMoment ? stageColor(stage(one)) ?? DONE : undefined, `todo-${one.id}`, (
        <Box key={`todo-${one.id}`} flexDirection="row" backgroundColor={FILL} flexShrink={0}>
          {edge(one, kept.length, done, kept.some(item => item.state === 'doing'))}
          <Box flexDirection="column" gap={1} paddingX={2} paddingY={1} minWidth={0} flexGrow={1} flexShrink={1}>
            <Box flexDirection="column">
              <Box flexDirection="row" gap={1} height={1} overflow="hidden">
                <Box flexShrink={1} minWidth={0} height={1} overflow="hidden">
                  {/* With task colours on, the colour of the task's box in the chat leads its name (colours.tsx), outside the button,
                      as the app draws a button's words in its own colour */}
                  {/* (moved in by the step a desktop pads a plain Button with, so the dot starts at the card's one left edge) */}
                  {taskColour(one.id) ? <Box key={`dot-${one.id}`} paddingLeft={lead} flexShrink={0}><Text color={taskColour(one.id)}>● </Text></Box> : null}
                  <Button key={`open-${one.id}-${presses}`} plain hotkey={digit} hover={{ scope, underline: true }} onPress={() => openWork($, one.id)}>
                    <Text bold wrap="truncate-end">{titleOf(one)}</Text>
                  </Button>
                </Box>
                <Box flexGrow={1} />
                {starButton(table, one.id, () => void starPress($, starSeen(one)))}
                {one.status === 'working' && !one.chat ? (
                  <Box flexShrink={0}>
                    <Button key={`stop-${one.id}`} label={stoppingCards.has(one.id) ? 'Stopping' : 'Stop'} plain dimColor hover={{ scope: `stop-${one.id}`, underline: true }} onPress={() => stopPressed($, one.id)} />
                  </Box>
                ) : null}
                {/* Done, at the top or under Done: a press opens the box above the chat for what to change, where that bar
                    takes a box; the same task then carries on with what is typed */}
                {canChange(one) && !looksDelivered(one) && 'Input' in table && repliesInBar(e.surface) ? (
                  <Box flexShrink={0}>
                    <Button key={`change-${one.id}-${presses}`} label={isBarOpen('change', one.id) ? 'Close' : 'Message'} plain dimColor hover={{ scope: `change-${one.id}`, underline: true }} onPress={press => openBar($, isBarOpen('change', one.id) ? undefined : { kind: 'change', id: one.id }, press.surface)} />
                  </Box>
                ) : null}
                {/* Cut off by the app's close: a press carries it on, as a fresh task told all the ledger holds of it. Its key stays the same
                    whatever else is pressed, so the next card's Carry on, pressed before the panel is drawn again, still answers */}
                {!one.chat && !one.parentId && stage(one) === 'interrupted' ? (
                  <Box flexShrink={0}>
                    <Button key={`carry-small-${one.id}`} label="Carry on" plain hover={{ scope: `carry-${one.id}`, underline: true }} onPress={() => carryPress($, one.id)} />
                  </Box>
                ) : null}
                {/* Another chat's task cut off by the app's close: a press opens that chat, where its card has Carry on */}
                {one.chat && stage(one) === 'interrupted'
                  ? (() => {
                      const there = otherChats.find(c => c.chat === one.chat?.id && c.host === one.chat?.host)
                      return there && pressOf(there) ? (
                        <Box flexShrink={0}>
                          <Button key={`carry-there-${one.id}-${presses}`} label="Open chat" plain hover={{ scope: `carry-there-${one.id}`, underline: true }} onPress={() => void ((presses += 1), openChat($, there))} />
                        </Box>
                      ) : null
                    })()
                  : null}
                {canDismissThere(one) ? (
                  <Box flexShrink={0}>
                    <Button key={`dismiss-there-${one.id}-${presses}`} label="Dismiss" plain dimColor hover={{ scope: `dismiss-${one.id}`, underline: true }} onPress={() => void ((presses += 1), dismissThere($, one).catch(err => log($, `card not dismissed: ${String(err)}`)))} />
                  </Box>
                ) : null}
                {/* Failed, or stopped by the person: only their press starts it again */}
                {!one.chat && (stage(one) === 'failed' || (stage(one) === 'stopped' && one.byYou)) ? (
                  <Box flexShrink={0}>
                    <Button key={`again-small-${one.id}-${presses}`} label="Start again" plain dimColor hover={{ scope: `again-${one.id}`, underline: true }} onPress={() => ((presses += 1), void startAgain($, one.id))} />
                  </Box>
                ) : null}
                {/* Ended and still up here: a press puts it under Done, whatever it asks, until its task works again. A
                    delivered card has its two presses at its bottom instead, and none up here */}
                {canDismiss(one) && stage(one) !== 'delivered' ? (
                  <Box flexShrink={0}>
                    <Button key={`dismiss-${one.id}-${presses}`} label="Dismiss" plain dimColor hover={{ scope: `dismiss-${one.id}`, underline: true }} onPress={() => void ((presses += 1), dismiss($, one.id).catch(err => log($, `card not dismissed: ${String(err)}`)))} />
                  </Box>
                ) : null}
              </Box>
              {facts(one, false, kept.length > 0 && !stepLine(one, kept) ? `${done} of ${kept.length} to-dos done` : '')}
            </Box>
            {/* The to-do it is on */}
            {stepLine(one, kept)}
            {/* Every part under the title starts at the title's own left edge (lead). What the card waits on, each a block, in
                the order it came */}
            {cardNeeds(one).length ? (
              <Box key={`needs-lead-${one.id}`} flexDirection="column" gap={1}>
                {needBlocks(one)}
              </Box>
            ) : null}
            {/* A command the person allowed, while it runs or its output is kept for the task's next step */}
            {(runsShownOn(one, at).length || isRetrying(one)) && !one.chat ? (
              <Box key={`run-lead-${one.id}`} flexDirection="column" paddingLeft={lead}>
                {runBlock($, table, one, `runs-${one.id}`, at)}
              </Box>
            ) : null}
            {/* A card says its stage, its to-do and what it does now, and in amber only what waits for the person */}
            {/* What the person last pressed or answered here, in one grey line */}
            {answeredRow(one)}
            {/* A card that waits says so with its block alone: no line of what the task last did under it. A delivered card's line is
                one row: what it asks and its presses come right under it */}
            {needsPerson(one) ? null : (
            <Box flexDirection="row" alignItems="flex-start" gap={1} height={looksDelivered(one) ? 1 : 2} overflow="hidden" paddingLeft={lead}>
              {one.status === 'working' ? live(`live-${one.id}`) : null}
              <Box flexGrow={1} flexShrink={1} minWidth={0}>
                {/* Ended, the line begins with its stage, in its colour: green done, grey stopped, red failed with why; then what
                    it last said */}
                {hasResult(stage(one)) || stage(one) === 'stopped' || stage(one) === 'failed' || stage(one) === 'interrupted' ? (
                  <Box flexDirection="row" minWidth={0}>
                    {/* (the stage's own word is never the part cut short: on a narrow panel a long note beside it left "✓ …") */}
                    <Box flexShrink={stage(one) === 'failed' || stage(one) === 'interrupted' ? 1 : 0} minWidth={0}>
                      <Text wrap="truncate-end" color={stageColor(stage(one))} dimColor={stage(one) === 'stopped'}>
                        {stageLine(stage(one), one.why)}
                      </Text>
                    </Box>
                    {noteOf(one) && stage(one) !== 'interrupted' ? <Box flexShrink={1} minWidth={0}><Text dimColor wrap="truncate-end">{` · ${cut(noteOf(one), room)}`}</Text></Box> : null}
                  </Box>
                ) : (
                  <Text wrap="wrap">{cut(noteOf(one), room) || stepNow(one) || (at - one.startedAt < 60_000 ? 'Starting' : 'Working')}</Text>
                )}
              </Box>
            </Box>
            )}
            {gistRows(one) ? (
              <Box key={`gist-${one.id}`} flexDirection="row" alignItems="flex-start" height={gistRows(one)} flexShrink={0} overflow="hidden" paddingLeft={lead}>
                <Box flexGrow={1} flexShrink={1} minWidth={0}><Text wrap="wrap">{cut(gistOf1(one), room)}</Text></Box>
              </Box>
            ) : null}
            {/* Under Done, where what its task built is, in one line: on main, saved on GitHub as a branch (a press opens the
                branch's page there), or only on this Mac with what is not pushed or committed (keep.tsx placeWork) */}
            {stage(one) === 'done' && one.place && !isMarkedNow ? placeRow(one, one.place) : null}
            {/* Its own screen for as long as it runs (bin/screen), saying whether the task uses it now, with the press that opens the person's window onto it and the one that stops every task's screen: screens.tsx */}
            {!one.chat && (one.status === 'working' || buying.has(one.id)) && screenShown(one) ? (
              <Box key={`screen-${one.id}`} flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={2} rowGap={1} paddingLeft={lead}>
                <Text color={stageColor('working')} wrap="truncate-end">{screenLineOf(one)}</Text>
                <Button key={`screen-view-${one.id}-${presses}`} label={viewLabel(screenOf(one))} onPress={() => void ((presses += 1), pressScreen($, one).catch(err => log($, `screen not shown: ${String(err)}`)))} />
                <Button key={`screen-stop-all-${one.id}-${presses}`} label={STOP_ALL_SCREENS} onPress={() => void ((presses += 1), stopAllScreens($).catch(err => log($, `screens not stopped: ${String(err)}`)))} />
              </Box>
            ) : null}
            {/* Its helpers, inside the card: its coloured edge runs down beside them */}
            {tree.length ? <Box key={`tree-${one.id}`} flexDirection="column" paddingLeft={lead}>{tree}</Box> : null}
            {/* Delivered: what its result leaves open, numbered, with no press of their own, and at the card's bottom its only two
                presses (19 Nov, the person: "buttons at the bottom to mark as done, provide feedback", "it makes the most sense
                to just send one message for both the questions"). The reply is typed in the box above the chat, as every
                message is, and puts the task back to work; Mark as done puts the card under Done */}
            {looksDelivered(one) ? questionLines(one, `asks-${one.id}`, lead) : null}
            {/* Marked done, its presses go at once, the choice made: an empty row of their height holds the card's shape through its
                green moment (19 Nov, the person: "As soon as I click a button, the buttons should immediately disappear") */}
            {isMarkedNow ? <Box key={`delivered-${one.id}`} height={1} /> : null}
            {!isMarkedNow && looksDelivered(one) && (canDismiss(one) || resultOf(one) || (canChange(one) && 'Input' in table && repliesInBar(e.surface))) ? (
              <Box key={`delivered-${one.id}`} flexDirection="row" flexWrap="wrap" gap={1} paddingLeft={lead}>
                {canChange(one) && 'Input' in table && repliesInBar(e.surface) ? (
                  <Button key={`change-${one.id}-${presses}`} label={isBarOpen('change', one.id) ? 'Close' : one.questions?.length ? 'Reply' : 'Give feedback'} variant={isBarOpen('change', one.id) ? undefined : 'primary'} onPress={press => openBar($, isBarOpen('change', one.id) ? undefined : { kind: 'change', id: one.id }, press.surface)} />
                ) : null}
                {/* Talk, about what it delivered: the talking window over the chat, about this task and its result (talking.tsx) */}
                {canDismiss(one) && isMeeting ? <Button key={`meet-${one.id}-${presses}`} label={TALK_LABEL} onPress={() => void ((presses += 1), meetDelivery($, one.id).catch(err => log($, `talk not opened: ${String(err)}`)))} /> : null}
                {resultOf(one) ? viewReport(one) : null}
                {canDismiss(one) ? <Button key={`dismiss-${one.id}-${presses}`} label="Mark as done" onPress={() => void ((presses += 1), dismiss($, one.id).catch(err => log($, `card not marked done: ${String(err)}`)))} /> : null}
              </Box>
            ) : null}
          </Box>
        </Box>
      ))
    }
    // The card's coloured edge is its stage: purple while it works, amber while it waits for the person, green once done, red
    // when it failed, none when it was stopped. While it works the edge is also its to-dos, one part each from the top down:
    // those done bright, the one being done between, the rest a dim tint of the same purple, so the whole edge stays purple.
    // More than EDGE_PARTS to-dos are one edge filled as far as they are done. The parts are boxes that share the card's
    // height, whatever it is; a terminal has no part thinner than a row, so there the edge is whole
    const edge = (one: Todo, count: number, done: number, isDoing: boolean) => {
      // (what waits for the person on its card, a question, a permission, a key box or a prompt its command raised, is amber)
      const now: Stage = stage(one)
      if (now === 'stopped') return <Box width={1} flexShrink={0} />
      if (now !== 'working' || !count || e.surface === 'terminal') return <Box width={1} flexShrink={0} backgroundColor={isActingOnReply(one) && now !== 'interrupted' ? LIVE : stageColor(now)} />
      const shade = (n: number) => (n < done ? LIVE : n === done && isDoing ? `${LIVE}AD` : `${LIVE}5C`)
      return count > EDGE_PARTS ? (
        <Box key={`edge-${one.id}`} width={1} flexShrink={0} flexDirection="column">
          {/* Too many to-dos for a part each: one bar in the same three shades, done, the one being done, and what is left */}
          {done ? <Box key="done" flexGrow={done} backgroundColor={LIVE} /> : null}
          {isDoing && count > done ? <Box key="doing" flexGrow={1} backgroundColor={`${LIVE}AD`} /> : null}
          {count - done - (isDoing ? 1 : 0) > 0 ? <Box key="left" flexGrow={count - done - (isDoing ? 1 : 0)} backgroundColor={`${LIVE}5C`} /> : null}
        </Box>
      ) : (
        <Box key={`edge-${one.id}`} width={1} flexShrink={0} flexDirection="column" gap={count > 8 ? 0.2 : 0.3}>
          {Array.from({ length: count }, (_, n) => (
            <Box key={`part-${n}`} flexGrow={1} backgroundColor={shade(n)} />
          ))}
        </Box>
      )
    }

    // ---- The helpers a piece of work started, inside its card as a tree: each one slim row joined to its parent by a line ----
    // A row is a dot at the end of its line, the helper's name, its model, context and time, and a press on the name
    // opens its own Details. The dot is purple while it works, green once it finished, red when an error stopped it, grey when it
    // was stopped; one that ended is dim, and one at work has a ring that slowly grows out of its dot and fades, three times as it starts or its row changes.
    // The lines are drawn as a card's three dots are, which the app is seen to draw.
    // The desktop draws each moving picture in a frame of its own and keeps that frame, its animation going on, only while the
    // picture and the boxes it sits in stay the same; any change makes it anew, from its first moment (27 Nov: rings that turned
    // a little and jumped back). There a moving mark is a picture of its own laid over the lines, which change as rows come and go.
    // Only a moving mark is a frame: the lines and a still mark are plain pictures, drawn with the pane at once, where a frame each
    // came in one by one after it, the tree drawing itself bit by bit at every opening (1 Dec), and each frame a page of its own
    const twigPicture = (t: Twig, key: string, dot: string, isMoving: boolean, alt: string, shape?: Parameters<typeof twigSvg>[4]) =>
      !('Svg' in table) ? null : isMoving && e.surface === 'desktop' ? (
        <Box key={key} flexShrink={0}>
          <table.Svg key={`${key}-svg`} source={twigSvg(t, LINE, dot, true, shape, 'lines')} alt={alt} width={twigWidth(t)} height={LINE} />
          <Box key={`${key}-moving`} position="absolute" top={0} left={0}>
            <table.Svg key={`${key}-mark`} source={twigSvg(t, LINE, dot, true, shape, 'mark')} alt={alt} width={twigWidth(t)} height={LINE} isInteractive />
          </Box>
        </Box>
      ) : (
        <Box key={key} flexShrink={0}>
          <table.Svg key={`${key}-svg`} source={twigSvg(t, LINE, dot, isMoving, shape)} alt={alt} width={twigWidth(t)} height={LINE} isInteractive={isMoving} />
        </Box>
      )
    const twigLines = (t: Twig, key: string, status?: Todo['status']) =>
      'Svg' in table && e.surface !== 'terminal' ? (
        twigPicture(t, key, status ? { working: LIVE, done: TWIG_ENDED, failed: TWIG_FAILED, stopped: '#808080' }[status] : '', status === 'working', status ? { working: 'Working', done: 'Done', failed: 'Failed', stopped: 'Stopped' }[status] : 'Ended')
      ) : (
        <Box key={key} flexDirection="row" flexShrink={0}>
          <Text dimColor>{twigText(t)}</Text>
          {status === 'working' && e.surface === 'terminal' && 'Raster' in table ? termRing(table, $, paneId, `${key}-ring`) : <Text color={status === 'working' ? LIVE : status === 'done' ? DONE : status === 'failed' ? 'error' : undefined} dimColor={!status || status === 'stopped'}>
            {status === 'working' ? '●' : status === 'done' ? '✓' : status === 'failed' ? '✕' : status === 'stopped' ? '■' : '○'}
          </Text>}
        </Box>
      )
    // One row of the tree, in the same columns whatever it says: the lines and dot, what a press opens, the time
    const twigRowOf = (t: Twig, key: string, label: string, isDim: boolean, time: string, onPress: () => void, status?: Todo['status']) => (
      <Box key={`twig-${key}`} flexDirection="row" gap={1} height={1} overflow="hidden" flexShrink={0}>
        {twigLines(t, `twig-lines-${key}`, status)}
        <Box flexGrow={1} flexShrink={1} minWidth={0}>
          <Button key={`open-${key}-${presses}`} label={label} plain dimColor={isDim} hover={{ scope: `twig-${key}`, underline: true }} onPress={onPress} />
        </Box>
        {time ? (
          <Box flexShrink={0}>
            <Text dimColor>{time}</Text>
          </Box>
        ) : null}
      </Box>
    )
    const twigRow = (t: Twig, scope: string) => {
      const one = t.one
      if (!one) return null
      // Beside its name: the model it runs on, how much context it holds, and its time last, so the ticking moves nothing else.
      // A narrow panel drops the context, then the model, so the name keeps room to be read
      const time = took((one.endedAt || at) - one.startedAt)
      const model = modelName(one.model ?? '')
      const width = perRow - 4 - t.depth * 2
      // A call it has run for minutes says so in place of the model and context, so a long step does not look like a hang
      // (a command it waits on has its own row under it instead)
      const side = [[model, time], [time]].map(parts => parts.filter(Boolean).join(' · ')).find(text => width - text.length >= 12) ?? time
      const row = twigRowOf(t, `${scope}-${one.id}`, cut(titleOf(one), Math.max(12, width - side.length)), one.status !== 'working', side, () => openWork($, one.id), one.status)
      // Under a helper at work, what it is doing now in plain words, as a command's second line says how it goes (17 Nov: a
      // helper's row said only its model, tokens and time, nothing of what it did)
      // (the row sits in the same box with that line or without it, so its moving mark is not made anew as the line comes and goes)
      const doing = one.status === 'working' && !one.chat ? helperNow(one, at, jobsOf(one).length, Math.max(12, width)) : ''
      return (
        <Box key={`twig-pair-${scope}-${one.id}`} flexDirection="column" flexShrink={0}>
          {row}
          {doing ? (
            <Box key={`twig-now-${scope}-${one.id}`} flexDirection="row" gap={1} height={1} overflow="hidden" flexShrink={0}>
              {twigRails(t, `twig-rails-${scope}-${one.id}`)}
              <Box flexGrow={1} flexShrink={1} minWidth={0} paddingLeft={lead}>
                <Text dimColor wrap="truncate-end">{doing}</Text>
              </Box>
            </Box>
          ) : null}
        </Box>
      )
    }
    // In a small card: the helpers at work now or just ended, and any that one of those runs under; the rest are one closing
    // row, laid out as the others, that says how many have ended and opens the card's Details, where every helper is listed
    // A job on the tree: its line ends in a dot in the colour of its kind (green a server, blue a download, purple a script),
    // with a ring while it runs; then what it is, the latest line it wrote, dim, and its percent and time last
    // (the row that stands for the commands folded away is a command's square in grey, with no ring: it is no one command)
    const isMore = (job: Job) => job.id.startsWith('more-')
    const MORE_COLOR = '#9A9A9A'
    // (its ring turns for as long as it runs: a quiet one says so in its words, and its ring stopped while its row stayed, 27 Nov)
    const jobLines = (t: Twig, key: string, job: Job) =>
      'Svg' in table && e.surface !== 'terminal' ? (
        twigPicture(t, key, isMore(job) ? MORE_COLOR : JOB_COLOR[job.kind], !isMore(job), isMore(job) ? 'More commands running' : JOB_WORD[job.kind], JOB_SHAPE[job.kind])
      ) : (
        <Box key={key} flexDirection="row" flexShrink={0}>
          <Text dimColor>{twigText(t)}</Text>
          <Text color={isMore(job) ? MORE_COLOR : JOB_COLOR[job.kind]}>{JOB_GLYPH[job.kind]}</Text>
        </Box>
      )
    // Under a row's name, the tree's lines carried down past it, as wide as its own lines and mark, so each line under it starts
    // under its name and the tree's lines run on beside it. The app drops a picture with no words for it, and the line then started
    // at the card's edge, left of the tree
    const twigRails = (t: Twig, key: string) =>
      'Svg' in table && e.surface !== 'terminal' ? (
        <Box key={key} flexShrink={0}>
          <table.Svg key={`${key}-svg`} source={railSvg(t, LINE)} alt={t.isLast ? 'Last row' : 'More rows below'} width={twigWidth(t)} height={LINE} />
        </Box>
      ) : (
        <Box key={key} flexShrink={0}>
          <Text dimColor>{railText(t)}</Text>
        </Box>
      )
    // One line under a row, one line high, beside the tree's lines carried down, starting where the row's name does
    const twigUnder = (t: Twig, key: string, body: JSX.Element, inset: typeof lead = lead) => (
      <Box key={key} flexDirection="row" gap={1} height={1} overflow="hidden" flexShrink={0}>
        {twigRails(t, `${key}-rails`)}
        <Box flexGrow={1} flexShrink={1} minWidth={0} flexDirection="row" overflow="hidden" paddingLeft={inset}>
          {body}
        </Box>
      </Box>
    )
    // How it stands, its second line, so a glance tells whether it moves and how far it is: how much of how much, its percent,
    // speed and time left as the run printed them, or worked out from its percent where it says none; then paused, a wait's target,
    // a watch's last event, nothing printed since it began, or quiet for minutes (in amber). A run that prints says nothing of when:
    // its line is read every few seconds, so what it says is now
    // Every run's second line has the one shape plainOf describes: how far, a few plain words, and its sign of life, which changes
    // as time goes so the line never stands still while the run goes on. Nothing raw is shown: a line that is not plain words is
    // left out, and a run that has given no word says so and for how long, in amber past a few minutes
    // (a command with nothing to say yet says the verb its own words lead with: Build the site is Building)
    const nowWord = (label: string) => {
      const first = doingOf(label).split(/\s+/)[0] ?? ''
      return /ing$/.test(first) && first.toLowerCase() !== (label.trim().split(/\s+/)[0] ?? '').toLowerCase() ? first : ''
    }
    const jobStand = (job: Job, width: number) => {
      // A count that is full while the command still runs says so in place of its percent: 100% beside a running row read as
      // done (19 Nov "7 of 7 heads · 100% · started, finishing", from a script that counted what it had started)
      const isFull = job.pct === '100%' || Boolean(job.done && job.total && job.done === job.total)
      const pct = isFull ? ['still running'] : job.pct ? [job.pct] : []
      const quiet = job.wroteAt && !job.isEmpty ? at - job.wroteAt : undefined
      const ran = at - job.at
      // (to ten seconds past a minute, so the line moves at each drawing however long it has been)
      const ago = (ms: number) => {
        const all = Math.max(0, Math.floor(ms / 1000))
        return all < 60 || all >= 3600 ? shortAgo(ms) : `${Math.floor(all / 60)}m ${String(Math.floor((all % 60) / 10) * 10).padStart(2, '0')}s`
      }
      const still = quiet ?? ran
      // Quiet for three minutes, in amber: a server or a watch speaks only when there is something to say, so its quiet is no
      // fault, and one whose output has not been read yet is not known to be silent until a minute has passed. Before three
      // minutes nothing is said of when: a count of seconds beside a still percent told nothing (16 Nov)
      const isSilent = job.kind !== 'server' && job.kind !== 'watch' && !(quiet === undefined && !job.isEmpty && ran < SILENT_WARN) && still >= SILENT_AFTER
      // its speed and time left only while it prints: ten seconds old, they are no longer how it goes
      const isFresh = quiet !== undefined && quiet < 10_000
      // (a time left only where the command's own line says one, its `eta`: none is worked out here)
      const left = isFresh && job.left ? [job.left] : []
      const rate = job.rate && isFresh ? [job.rate] : []
      const full = job.done ? [job.total ? `${job.done} of ${job.total}` : job.done] : []
      const compact = job.done ? [job.total ? `${job.done}/${job.total}` : job.done] : []
      // a count without its unit, for the narrowest line, so how far it is stays beside how long is left
      const bare = job.done && job.total && /^[\d.,]+$/.test(job.done) ? [`${job.done}/${job.total.split(' ')[0]}`] : compact
      // Its own plain words for what it does now; a watch's are its last event
      // (none beside a full count: what a script said as it counted its last thing, "command finished", read against "still running")
      // (the script's own fresh words first, then what the small model said it does now, then its last line made plain)
      const isOwnNow = job.isOwn && !job.isEarlier
      const nowSaid = job.now ? (/^[A-Z][a-z]/.test(job.now) ? job.now.charAt(0).toLowerCase() + job.now.slice(1) : job.now) : ''
      const words = isFull ? '' : (isOwnNow ? plainOf(job.words, job.label) : '') || nowSaid || (isOwnNow ? '' : plainOf(job.latest, job.label))
      const hasSaid = Boolean(words || full.length || pct.length)
      // Silent, whether its programs still use the processor: still busy, or idle (stuck, or waiting on something far away)
      // (a cloud job's work is on another computer: what its command here uses says nothing of it, so it is never called idle or
      // busy, only that the command still waits on that machine; 19 Nov four cloud jobs at work read "idle" for 48 minutes)
      const live = job.kind === 'remote' ? (job.live ? ' · still waiting on the cloud machine' : '') : job.live === 'busy' ? ' · still busy' : job.live === 'idle' ? ' · idle' : ''
      const nothing = job.kind === 'remote' ? 'Nothing back from the cloud yet' : 'No output yet'
      // Quiet never stands alone (17 Nov "nothing printed for 29m 30s" said nothing of what it did): the last thing it said stays,
      // marked as the last, or that it has shown no output or no progress at all
      const [state, short]: [string, string] =
        job.kind === 'server' || job.kind === 'watch' ? ['', '']
        : !isSilent ? ['', '']
        : hasSaid ? [`nothing new for ${ago(still)}${live}`, `nothing new for ${shortAgo(still)}${live}`]
        : !job.wroteAt || job.isEmpty ? [`${nothing} · started ${shortAgo(ran)} ago${live}`, `${job.kind === 'remote' ? 'Nothing back yet' : nothing} · ${shortAgo(ran)}`]
        : [`No progress shown · nothing new for ${ago(still)}${live}`, `No progress for ${shortAgo(still)}${live}`]
      // (in amber only where nothing says it still works)
      const isWarn = isSilent && (job.kind === 'remote' || job.live !== 'busy')
      // A server or a watch leads with what it does, then the last thing it said
      const lead = job.kind === 'server' ? (words ? 'Serving · last: ' : 'Serving · ') : job.kind === 'watch' ? (words ? 'Watching · last: ' : 'Watching · ') : isSilent && hasSaid ? 'Last: ' : ''
      const near = left
      const numbers = [[...full, ...pct, ...rate, ...left], [...full, ...pct, ...left], ...(near.length ? [[...full, ...near]] : []), [...compact, ...pct, ...left], ...(left.length ? [[...compact, ...left], [...compact, ...near], [...bare, ...near]] : []), [...compact, ...pct], [...bare, ...pct], [...pct], []]
      const tails = [[state], [short]].map(t => t.filter(Boolean))
      // How far it is comes first, then its sign of life: the fullest counts with each tail, then any
      const tries = [...numbers.slice(0, 2).flatMap(nums => tails.map(tail => ({ nums, tail }))), ...tails.flatMap(tail => numbers.map(nums => ({ nums, tail })))]
      for (const { nums, tail } of tries) {
        const fixed = [...nums, ...tail].join(' · ')
        if (lead.length + fixed.length > width) continue
        // ("Last:" needs the last thing it said after it: one with room for nothing of that drops the long tail first)
        if (lead && !nums.length && !(words && width - lead.length - fixed.length - 3 >= 12) && tail !== tails.at(-1)) continue
        // Its own words go between how far it is and its sign of life, cut to the room left
        const room = width - lead.length - fixed.length - (fixed ? 3 : 0)
        const said = words && room >= 12 ? (words.length <= room ? words : `${words.slice(0, room - 1).replace(/\s+\S*$/, '')}…`) : ''
        const text = [...nums, said, ...tail].filter(Boolean).join(' · ')
        // A run that gives word but says nothing plain of how far it is or what it does: that it is at work, and its kind's word
        // (a server's or watch's "last:" only before its own words; "Last:" before how far it got or its words, else the tail alone
        // with a capital)
        const kindLead = job.kind === 'server' ? 'Serving' : job.kind === 'watch' ? 'Watching' : ''
        const shownLead = kindLead ? `${kindLead} · ${said ? 'last: ' : ''}` : lead && (nums.length || said) ? lead : ''
        const line = `${shownLead}${text}`
        return { text: text ? line.charAt(0).toUpperCase() + line.slice(1) : (job.kind === 'script' && (job.title || job.isNamed) ? nowWord(job.title ?? job.label) : '') || JOB_NOW[job.kind], isWarn }
      }
      return { text: short, isWarn }
    }
    // A job's two lines: what it is, in the work's own words, with its time; and under it how it stands, then the latest line it
    // printed where that is not the progress already said
    const jobRow = (t: Twig, scope: string) => {
      const job = t.job
      if (!job) return null
      const key = `${scope}-job-${job.id}`
      const width = perRow - 4 - t.depth * 2
      const ran = at - job.at
      const time = took(ran)
      // Stop, at its end, where it can be stopped from here: it ends the run and tells the work it was stuck
      const owner = t.one?.id ?? ''
      // (every row has it, down to the narrowest that still has room for a word of how far it is beside it)
      const isStoppable = Boolean(owner) && canStopJob(job) && !job.id.startsWith('more-') && width >= 24
      const name = cut(jobHead(job), Math.max(12, width - time.length - 1))
      const head = (
        <Box key={`twig-${key}`} flexDirection="row" gap={1} height={1} overflow="hidden" flexShrink={0}>
          {jobLines(t, `twig-lines-${key}`, job)}
          <Box flexGrow={1} flexShrink={1} minWidth={0}>
            {/* A press opens its log in a tab of the panel */}
            {isMore(job) && owner ? (
              <Button key={`more-${key}-${presses}`} label={name} plain hover={{ scope: `twig-${key}`, underline: true }} onPress={() => openWork($, owner)} />
            ) : canOpenJob(job) ? (
              <Button key={`output-${key}-${presses}`} label={name} plain hover={{ scope: `twig-${key}`, underline: true }} onPress={() => openLog($, job.id, job.title ?? job.label)} />
            ) : (
              <Text wrap="truncate-end">{name}</Text>
            )}
          </Box>
          <Box flexShrink={0}>
            <Text dimColor>{time}</Text>
          </Box>
        </Box>
      )
      if (job.id.startsWith('more-')) return head
      // (Stop sits at the end of its second line, under its time, so its name keeps its room)
      const stopButton = isStoppable ? (
        <Box key={`stop-box-${key}`} flexShrink={0}>
          <Button key={`stop-${key}-${presses}`} label={stoppingJobs.has(job.id) ? 'Stopping' : 'Stop'} plain hover={{ scope: `stop-${key}`, underline: true }} onPress={() => void stopJob($, owner, job).catch(err => log($, `run not stopped: ${String(err)}`))} />
        </Box>
      ) : null
      const { text: stand, isWarn } = jobStand(job, width - (isStoppable ? 10 : 0))
      // Its percent, in blue, where the line says it as a part of its own
      const pctAt = job.pct && !isWarn && !/still running/i.test(stand) ? (stand.startsWith(`${job.pct} · `) || stand === job.pct ? 0 : stand.includes(` · ${job.pct}`) ? stand.indexOf(` · ${job.pct}`) + 3 : -1) : -1
      // (its plain words are in the line itself, which every run has)
      const detail = ''
      return (
        <Box key={`job-${key}`} flexDirection="column" flexShrink={0}>
          {head}
          <Box key={`stand-${key}`} flexDirection="row" gap={1} height={1} overflow="hidden" flexShrink={0}>
            {twigRails(t, `rails-${key}`)}
            {/* (on a desktop by the step a plain Button pads a run's name with, where its name is one, so the two start in one column) */}
            <Box flexGrow={1} flexShrink={1} minWidth={0} flexDirection="row" overflow="hidden" paddingLeft={canOpenJob(job) ? lead : 0}>
              {pctAt >= 0 && job.pct ? (
                <Box flexDirection="row" flexShrink={0}>
                  {pctAt > 0 ? <Text dimColor>{stand.slice(0, pctAt)}</Text> : null}
                  <Text color={JOB_COLOR.download}>{job.pct}</Text>
                  <Text dimColor>{stand.slice(pctAt + job.pct.length)}</Text>
                </Box>
              ) : stand ? (
                <Box flexShrink={0}>
                  <Text color={isWarn ? NEEDS : undefined} dimColor={!isWarn}>{stand}</Text>
                </Box>
              ) : null}
              {detail ? (
                <Box flexShrink={1000} minWidth={0}>
                  <Text dimColor wrap="truncate-end">{stand ? ` · ${detail}` : detail}</Text>
                </Box>
              ) : null}
            </Box>
            {stopButton}
          </Box>
        </Box>
      )
    }
    // A command that ended, as a row: its kind's mark, red where it failed and grey otherwise, never moving
    const endedMark = (run: EndedRun) => (
      <Text color={run.how === 'failed' ? 'error' : run.how === 'finished' ? DONE : undefined} dimColor={run.how !== 'failed' && run.how !== 'finished'}>
        {JOB_GLYPH[run.kind ?? 'script']}
      </Text>
    )
    const endedLines = (t: Twig, key: string, run: EndedRun) =>
      'Svg' in table && e.surface !== 'terminal' ? (
        <Box key={key} flexShrink={0}>
          <table.Svg key={`${key}-svg`} source={twigSvg(t, LINE, run.how === 'failed' ? TWIG_FAILED : '#808080', false, JOB_SHAPE[run.kind ?? 'script'])} alt={endedWord(run)} width={twigWidth(t)} height={LINE} />
        </Box>
      ) : (
        <Box key={key} flexDirection="row" flexShrink={0}>
          <Text dimColor>{twigText(t)}</Text>
          {endedMark(run)}
        </Box>
      )
    // A press on an ended command's name opens what it wrote, where that is still there and this Mac can show it; else its card's Details
    // (its log is this chat's own file, kept or found by its id; another chat's or another Mac's task opens its Details)
    const canOpenEnded = (run: EndedRun, owner: Todo | undefined) => !isRunFromAfar && (Boolean(run.file) || !owner?.chat)
    const openEnded = (run: EndedRun, owner: string) => (canOpenEnded(run, all.find(one => one.id === owner)) ? openLog($, run.id, runLabel(run)) : openWork($, owner))
    // In Details an ended command is a row of the tree under the task or helper that started it, after what that one still has
    // running: its kind's mark, its name as it had it running, and how it ended, how long it ran and when; a press opens its log
    const endedRow = (t: Twig) => {
      const run = t.run
      if (!run) return null
      const key = `ended-${run.id}`
      // (one that finished says only how long it ran, as a running row does, so its name keeps the room: the row over them says
      // they ended, and its mark that it went well; one that did not says how it ended too. When is in its log's tab)
      const side = run.how === 'finished' ? took(run.endedAt - run.at) : endedLine(run, took(run.endedAt - run.at))
      const name = cut(runLabel(run), Math.max(12, perRow - 4 - t.depth * 2 - side.length - 1))
      const head = (
        <Box key={`twig-${key}`} flexDirection="row" gap={1} height={1} overflow="hidden" flexShrink={0}>
          {endedLines(t, `twig-lines-${key}`, run)}
          <Box flexGrow={1} flexShrink={1} minWidth={0}>
            <Button key={`ended-open-${run.id}-${presses}`} label={name} plain dimColor hover={{ scope: `twig-${key}`, underline: true }} onPress={() => openEnded(run, t.one?.id ?? '')} />
          </Box>
          <Box flexShrink={0}>
            <Text dimColor={run.how !== 'failed'} color={run.how === 'failed' ? 'error' : undefined}>{side}</Text>
          </Box>
        </Box>
      )
      // One that failed says why under its name, in plain words, where the small model said
      const why = run.how === 'failed' ? run.named?.why : undefined
      if (!why) return head
      return (
        <Box key={`ended-box-${key}`} flexDirection="column" flexShrink={0}>
          {head}
          {twigUnder(t, `why-${key}`, <Text color="error" wrap="truncate-end">{why}</Text>)}
        </Box>
      )
    }
    // What a task or helper ran that has ended is one group, last under it: a row that says how many ended and how many of them
    // did not finish well, as its card's closing row does, with each of them a row under it, the newest first. A press on the
    // group's row folds it away or opens it again (19 Nov: mixed in with what still ran, they read as one long list)
    const endedBranches = (card: Todo): Branch[] => {
      const runs = [...(card.endedRuns ?? [])].sort((a, b) => b.endedAt - a.endedAt)
      return runs.length ? [{ one: card, ended: runs, kids: isEndedFolded(card.id) ? [] : runs.map(run => ({ one: card, run, kids: [] })) }] : []
    }
    // (folded by a press; in a Details tab drawn with less in it, every group starts folded, and a press opens one)
    const isEndedFolded = (id: string) => endedFolded.has(id) || squeeze >= 2 || (squeeze >= 1 && !endedOpened.has(id))
    const endedGroupRow = (t: Twig) => {
      const id = t.one?.id ?? ''
      const text = `${endedSummary(0, t.ended ?? [])}${isEndedFolded(id) ? ' · show' : ''}`
      return twigRowOf(t, `ended-group-${id}`, text, true, '', () => ((isEndedFolded(id) ? (endedFolded.delete(id), endedOpened.add(id)) : (endedOpened.delete(id), endedFolded.add(id))), (presses += 1), redraw($)))
    }
    // (every helper with what it has running, then its own helpers, then what of its has ended)
    const withAll = (branches: Branch[]): Branch[] => branches.map(b => (b.job || b.run || b.ended ? b : { ...b, kids: [...jobBranches(b.one, true), ...withAll(b.kids), ...endedBranches(b.one)] }))
    // Each branch with the jobs its helper has running first, under it, as the card's own come first under the card
    // At most JOBS_SHOWN each, the newest; the rest one row that says how many more run and opens the card's Details
    // In Details every one is shown
    const jobBranches = (card: Todo, isAll = false): Branch[] => {
      const jobs = jobsOf(card)
      if (isAll || jobs.length <= JOBS_SHOWN) return jobs.map(job => ({ one: card, job, kids: [] }))
      const more = jobs.length - JOBS_SHOWN + 1
      const shown = jobs.slice(-(JOBS_SHOWN - 1))
      const rest: Job = { id: `more-${card.id}`, label: `${jobs.slice(0, more).reduce((n, job) => n + (job.count ?? 1), 0)} more commands`, cmd: '', kind: 'script', at: Math.min(...jobs.slice(0, more).map(job => job.at)) }
      return [...shown, rest].map(job => ({ one: card, job, kids: [] }))
    }
    const withJobs = (branches: Branch[], isAll = false): Branch[] =>
      branches.map(b => (b.job ? b : { ...b, kids: [...jobBranches(b.one, isAll), ...withJobs(b.kids, isAll)] }))
    const rowOf = (t: Twig) => (t.job ? jobRow(t, 'list') : twigRow(t, 'list'))
    // In a small card: what it has running, then the helpers at work now or just ended, and any that one of those runs under; the
    // rest are one closing row, laid out as the others, that says how many have ended and opens the card's Details, where every
    // helper is listed. A helper that ended with a job still running stays for it
    // The runs that ended under a card: its own and its helpers', oldest first
    // (what one command left going counts as ended once its last program has: before that it is still its running row)
    const endedRunsOf = (one: Todo, list = all) => [one, ...underOf(list, one.id)].flatMap(kid => kid.endedRuns ?? []).sort((a, b) => a.endedAt - b.endedAt)
    // Runs that ended leave the tree at once; the closing row counts them with the helpers that ended, and says how many of them
    // failed, were killed or ran out of time, so nothing goes without a trace
    const treeUnder = (one: Todo) => {
      const under = underOf(all, one.id)
      const own = jobBranches(one)
      const runs = endedRunsOf(one, one.chat ? helpersThere : all)
      if (!under.length && !own.length && !runs.length) return []
      const closing: Twig = { depth: 1, rails: [], isLast: true, hasKids: false }
      // In the list drawn with less in it, all of it is the one closing row: what works under the card and what ended, counted,
      // and a press opens its Details, where each is a row
      if (paneId === LIST && squeeze >= 2) {
        const helpers = under.filter(kid => kid.status === 'working').length
        const commands = [one, ...under].reduce((n, kid) => n + jobsOf(kid).reduce((m, job) => m + (job.count ?? 1), 0), 0)
        const ended = under.length - helpers
        const said = [workingSummary(helpers, commands), ended || runs.length ? endedSummary(ended, runs, under.filter(kid => kid.status === 'failed').length) : ''].filter(Boolean).join(' · ')
        return [twigRowOf(closing, `rest-${one.id}`, said, true, '', () => openWork($, one.id))]
      }
      const branches = [...own, ...withJobs(branchesOf(all, one.id, kid => kid.status === 'working' || isLingering(kid, at) || jobsOf(kid).length > 0))]
      const twigs = twigsOf(branches, true)
      const rest = under.length - twigs.filter(t => !t.job).length
      if (!rest && !runs.length) return twigsOf(branches).map(rowOf)
      // A command that failed is counted on the closing row with the others that ended, never a row of its own (one stood among
      // what still ran long after it failed) and never by name: which one, how and why is in Details and its log (19 Nov)
      // (and the helpers that failed and have left the tree, counted too)
      const onTree = new Set(twigs.flatMap(t => (!t.job && t.one ? [t.one.id] : [])))
      const lost = under.filter(kid => kid.status === 'failed' && !onTree.has(kid.id)).map(kid => titleOf(kid))
      return [...twigs.map(rowOf), twigRowOf(closing, `rest-${one.id}`, endedSummary(rest, runs, lost.length), true, '', () => openWork($, one.id))]
    }

    // ---- A workflow's card, in blue: its stages in order with the one being run, who is in it, and its rounds ----
    const flowMine = ccd.id || `engine:${chat.id}`
    const flowList = lit.flows.filter(f => isFlowShown(f, flowMine))
    const runningFlows = flowList.filter(f => f.status === 'working')
    const shownFlows = flowList.filter(f => f.status === 'working' || isLingering(f, at))
    const endedFlows = flowList.filter(f => f.status !== 'working' && !isLingering(f, at))
    const flowShown = paneId.startsWith(FLOW_PANE) ? flowList.find(f => flowPaneOf(f.id) === paneId) : undefined
    const agentsWord = (n: number) => `${n} ${n === 1 ? 'helper' : 'helpers'}`
    // Where it stands, as Claude's own view of a workflow says it: "Workflow", how many agents it has started, its tokens and time,
    // in as many of those words as the row holds
    const flowGlance = (f: Flow, most = Infinity) => {
      const time = took((f.endedAt || at) - f.startedAt)
      const agents = agentsWord(f.agents.length)
      const head = stood[f.status] ? [stood[f.status], 'Workflow'] : ['Workflow']
      return firstFit([[...head, agents, time], [head.at(-1) ?? 'Workflow', agents, time], ['Workflow', time]], most)
    }
    const roundsLabel = (f: Flow, rounds: Round[]) => (rounds.length ? `round ${rounds.length}${f.cap ? ` of ${f.cap}` : ''}` : f.cap ? `0 of ${f.cap} rounds` : '')
    const verdict = (r: Round) => (r.isOpen ? (r.phase ? `${doing(r.phase).toLowerCase()} now` : 'starting') : r.pass === true ? `passed${r.why ? ` · ${r.why}` : ''}` : r.pass === false ? `failed · ${r.why || 'no reason given'}` : r.why || 'ended')
    // The run as small squares, one per step of each round, grouped by round, as Claude's own view of a workflow draws its agents
    const squaresRow = (f: Flow, rounds: Round[], key: string, first = 1) => {
      const groups = squaresOf(f, rounds)
      if (!groups.length) groups.push(f.phases.length ? f.phases.map(() => 'waiting' as const) : ['waiting'])
      if ('Svg' in table && e.surface !== 'terminal') {
        // One drawing holds so many squares: a long run draws its last rounds, after how many came before
        const kept = squaresKept(groups)
        const said = kept.groups.map((g, i) => `round ${first + kept.earlier + i}: ${g.join(', ')}`).join('; ')
        const source = squaresSvg(kept.groups, LINE)
        return (
          <Box key={key} flexDirection="row" gap={1} alignItems="center" flexShrink={0}>
            {squaresBefore(kept) ? <Text key={`${key}-earlier`} dimColor>{`${squaresBefore(kept)} ·`}</Text> : null}
            {svgFits(source) ? <table.Svg key={`${key}-svg`} source={source} alt={said} width={squaresWidth(kept.groups)} height={LINE} isInteractive /> : <Text key={`${key}-too-big`} dimColor>{`${groups.length} rounds`}</Text>}
          </Box>
        )
      }
      return (
        <Box key={key} flexDirection="row" gap={1} flexShrink={0}>
          {groups.map((g, i) => (
            <Box key={`${key}-${i}`} flexDirection="row">
              {g.map((one, j) => (
                <Text key={`${key}-${i}-${j}`} color={one === 'done' || one === 'waiting' ? undefined : SQUARE_COLOR[one]} dimColor={one === 'done' || one === 'waiting'}>
                  {SQUARE_GLYPH[one]}
                </Text>
              ))}
            </Box>
          ))}
        </Box>
      )
    }
    // Beside the squares, in a word or two: the step being run, or how the run ended
    const stateWord = (f: Flow, rounds: Round[]) => {
      const round = rounds.at(-1)
      if (f.status === 'working') {
        const one = round ? [...round.agents].reverse().find(agent => agent.status === 'working') : undefined
        return one ? doing(one.phase || flowStageOf(f) || 'Working') : round ? 'Between stages' : 'Starting'
      }
      if (f.status === 'stopped') return 'Stopped'
      if (f.status === 'failed') return 'Failed'
      return round?.pass === true ? 'Passed' : round?.pass === false ? 'Not passed' : 'Done'
    }
    // The small card, built as every other card is: its title, which opens its Details, with Stop at the far end of that row; where
    // it stands; the bar it is held to; then a row per round up to the cap, each led by its own squares, one per step, and saying
    // what came of it: the round at work has the moving dots and who is at work, a checked round what its check found, a round not
    // run yet that it runs only if needed. Once it ended, how it ended takes the place of the moving dots
    const flowModel = (f: Flow) => modelName(f.agents.find(one => one.model)?.model ?? f.phases.find(one => one.model)?.model ?? '')
    // As a card's facts line: every part, cut at its end on a narrow panel as a card's is
    const flowFacts = (f: Flow, rounds: Round[]) => {
      const time = took((f.endedAt || at) - f.startedAt)
      const round = rounds.length && f.cap ? `round ${rounds.length} of ${f.cap}` : rounds.length ? `round ${rounds.length}` : ''
      return [stood[f.status], flowModel(f), agentsWord(f.agents.length), round, time].filter(Boolean).join(' · ')
    }
    // Who is at work in a round, in plain words: the rounds script's maker and checker by name, any other stage by its own
    const atWork = (f: Flow, r: Round) => {
      const one = [...r.agents].reverse().find(agent => agent.status === 'working')
      const phase = one?.phase || flowStageOf(f)
      if (!one) return 'between stages'
      if (phase === 'Make') return r.n === 1 ? 'Maker building it' : 'Maker fixing what the check found'
      if (phase === 'Check') return 'Checker testing it'
      return doing(phase || 'Working')
    }
    const flowDots = (key: string) =>
      'Svg' in table && e.surface !== 'terminal' ? (
        <Box key={key} flexShrink={0}>
          <table.Svg key={`${key}-svg`} source={dots(FLOW, LINE)} alt="Working now" width={22} height={LINE} isInteractive />
        </Box>
      ) : e.surface === 'terminal' ? (
        (termDots(table, $, paneId, key, FLOW) ?? <Text key={key} color={FLOW}>▸</Text>)
      ) : (
        <Text key={key} color={FLOW}>▸</Text>
      )
    const roundRow = (f: Flow, rounds: Round[], n: number, isPassed: boolean) => {
      const r = rounds[n - 1]
      const key = `flow-round-${f.id}-${n}`
      const label = (color: string | undefined, isDim = false) => (
        <Box key={`${key}-label`} flexShrink={0}>
          <Text color={color} dimColor={isDim}>{`Round ${n}`}</Text>
        </Box>
      )
      const row = (parts: unknown[]) => (
        <Box key={key} flexDirection="row" alignItems="center" gap={1} height={1} overflow="hidden">
          {squaresRow(f, r ? [r] : [], `${key}-squares`, n)}
          {parts as never}
        </Box>
      )
      if (!r && n === 1 && f.status === 'working') return row([label(FLOW), flowDots(`${key}-dots`), <Text key={`${key}-why`} color={FLOW} wrap="truncate-end">Starting</Text>])
      if (!r) return row([label(undefined, true), <Text key={`${key}-why`} dimColor wrap="truncate-end">{isPassed ? 'not needed' : f.status === 'working' ? 'if needed' : 'not run'}</Text>])
      if (r.isOpen)
        return row([
          label(FLOW),
          f.status === 'working' ? flowDots(`${key}-dots`) : null,
          <Box key={`${key}-what`} flexShrink={1} minWidth={0}>
            <Text color={FLOW} wrap="truncate-end">{atWork(f, r)}</Text>
          </Box>,
        ])
      const cutShort = r.pass === undefined && !r.why && r.agents.some(one => one.status !== 'done')
      const why = (r.why || (r.pass ? 'passed' : r.pass === false ? 'failed' : cutShort ? (f.status === 'failed' ? 'failed with an error' : 'stopped') : 'ended')).replace(/[.。]+$/, '')
      const found = r.pass === false && r.findings.length ? `${r.findings.length} found · ` : ''
      return row([
        label(r.pass ? DONE : undefined),
        <Box key={`${key}-why`} flexShrink={1} minWidth={0}>
          <Text dimColor wrap="truncate-end">{r.pass ? `passed · ${why}` : `${found}${why}`}</Text>
        </Box>,
      ])
    }
    // Whether a run passed: its last round's verdict, else what the run itself returned
    const flowPassed = (f: Flow, rounds: Round[]) => {
      const pass = rounds.at(-1)?.pass
      if (pass !== undefined) return pass
      if (/"passed"\s*:\s*false|\bnot passed\b/i.test(f.result)) return false
      if (/"passed"\s*:\s*true|\bpassed\b/i.test(f.result)) return true
      return undefined
    }
    // How it ended, as its last line; a stopped run's facts line already says it was stopped
    const flowEnd = (f: Flow, rounds: Round[]) => {
      if (f.status !== 'done') return null
      const n = rounds.length
      const pass = flowPassed(f, rounds)
      const of = f.cap ? ` of ${f.cap}` : ''
      const said = pass === true ? `✓ Passed in round ${n}${of}` : pass === false ? `Not passed after ${n}${of} ${(f.cap ?? n) === 1 ? 'round' : 'rounds'}` : '✓ Finished'
      return (
        <Box key={`flow-end-${f.id}`} flexDirection="row" gap={1} height={1} overflow="hidden" paddingLeft={lead}>
          {pass === false ? <Text color="error">✕</Text> : null}
          <Text color={pass === false ? undefined : DONE} wrap="truncate-end">{said}</Text>
        </Box>
      )
    }
    const flowSmall = (f: Flow) => {
      const rounds = roundsOf(f)
      const count = Math.max(rounds.length, f.cap ?? 0)
      const isPassed = f.status === 'done' && flowPassed(f, rounds) === true
      const scope = `flow-${f.id}`
      return squareOutline(Box, isFlowMoment(f) && !isAbovePrompt ? DONE : undefined, `flow-${f.id}`, (
        <Box key={`flow-${f.id}`} flexDirection="row" backgroundColor={FILL} flexShrink={0}>
          {/* Blue while it runs, green only when it finished and its last round did not fail */}
          {f.status === 'working' || (f.status === 'done' && flowPassed(f, rounds) !== false) ? <Box width={1} flexShrink={0} backgroundColor={f.status === 'working' ? FLOW : DONE} /> : <Box width={1} flexShrink={0} />}
          <Box flexDirection="column" gap={1} paddingX={2} paddingY={1} minWidth={0} flexGrow={1} flexShrink={1}>
            <Box flexDirection="column">
              <Box flexDirection="row" gap={1} height={1} overflow="hidden">
                <Box flexShrink={1} minWidth={0} height={1} overflow="hidden">
                  <Button key={`flow-open-${f.id}-${presses}`} plain hover={{ scope, underline: true }} onPress={() => openFlow($, f.id)}>
                    <Text bold wrap="truncate-end">{f.title}</Text>
                  </Button>
                </Box>
                <Box flexGrow={1} />
                {f.status === 'working' && f.session === flowMine ? (
                  <Box flexShrink={0}>
                    <Button key={`flow-stop-${f.id}`} label="Stop" plain dimColor hover={{ scope: `flow-stop-${f.id}`, underline: true }} onPress={() => void stopFlow($, f.id)} />
                  </Box>
                ) : null}
              </Box>
              <Box paddingLeft={lead}>
                <Text dimColor wrap="truncate-end">{flowFacts(f, rounds)}</Text>
              </Box>
            </Box>
            {f.bar ? (
              <Box flexDirection="row" gap={1} height={2} overflow="hidden" paddingLeft={lead}>
                <Box flexShrink={0}>
                  <Text dimColor>Test to pass ·</Text>
                </Box>
                <Box flexShrink={1} minWidth={0}>
                  <Text dimColor wrap="wrap">{cut(f.bar, Math.max(20, room - 12))}</Text>
                </Box>
              </Box>
            ) : null}
            <Box flexDirection="column" paddingLeft={lead}>
              {Array.from({ length: Math.max(1, count) }, (_, i) => roundRow(f, rounds, i + 1, isPassed))}
            </Box>
            {flowEnd(f, rounds)}
          </Box>
        </Box>
      ))
    }

    // The work this Details tab is for, if it is one; a workflow's tab folds each of its agents' chats apart
    const flowOpen = flowShown ? pickedOf(flowShown) : undefined
    const workId = paneId === LIST ? '' : flowShown ? `${flowShown.id}:${flowOpen?.id ?? ''}` : ([...all, ...elsewhere, ...helpersThere].find(one => workPaneOf(one.id) === paneId)?.id ?? '')
    // What is unfolded in this tab: runs of tool steps and long messages by number, and the parts named by OPEN_ASK and the rest
    const open = folds.get(workId) ?? []
    const fold = (at: number) => {
      presses += 1
      const was = folds.get(workId) ?? []
      folds.set(workId, was.includes(at) ? was.filter(n => n !== at) : [...was, at])
      void update($, view, v => ({ ...v }))
    }

    // One part of the open card: a filled block of its own with a bold heading and, at its right, a dim count. The parts stand apart
    // on the pane's own ground, so where one ends and the next begins is seen at a glance
    const part = (key: string, name: string, side: string, body: JSX.Element) => (
      <Box key={key} flexDirection="column" gap={1} backgroundColor={FILL} paddingX={2} paddingY={1} flexShrink={0}>
        <Box flexDirection="row" alignItems="flex-start" gap={2}>
          <Box flexGrow={1} flexShrink={1} minWidth={0}>
            <Text bold dimColor wrap="wrap">{name}</Text>
          </Box>
          {side ? (
            <Box flexShrink={1} minWidth={0}>
              <Text dimColor wrap="truncate-end">{side}</Text>
            </Box>
          ) : null}
        </Box>
        {body}
      </Box>
    )
    // One to-do: its mark beside the first line of its text
    // Under the to-do being done, where the work says it is, in the same column as the text. The one being done is the brightest
    // line of the part; the others are dim, so it stands out without a mark of its own
    const row = (key: string, mark: JSX.Element, item: Item) => (
      <Box key={key} flexDirection="row" alignItems="flex-start" gap={1}>
        {mark}
        <Box flexGrow={1} flexShrink={1} minWidth={0}>
          <Text wrap="wrap" dimColor strikethrough={item.state === 'dropped'}>{item.text}</Text>
        </Box>
      </Box>
    )
    const opener = (at: number, label: string) => (
      <Box key={`fold-${at}`} alignItems="flex-start">
        <Button key={`fold-${at}-${presses}`} label={`${open.includes(at) ? '▾' : '▸'} ${label}`} plain dimColor onPress={() => fold(at)} />
      </Box>
    )

    // Where it started: the person's own words, the first thing in its chat, in two rows and whole on a press
    const askedRows = (one: Todo) => {
      const whole = quoted(one.words, 1200)
      const short = cut(whole, room)
      const isLong = short !== whole
      return [<Text key="asked-words" wrap="wrap">{`“${isLong && !open.includes(OPEN_ASK) ? short : whole}”`}</Text>, isLong ? opener(OPEN_ASK, open.includes(OPEN_ASK) ? 'Show less' : 'Show all') : null]
    }
    const askedBlock = (one: Todo) => (
      <Box key="talk-asked" flexDirection="column" alignItems="flex-start" backgroundColor={FILL} paddingX={2} paddingY={1} width="100%">
        <Text dimColor>{`You asked${one.startedAt ? ` · ${clockAt(one.startedAt)}` : ''}`}</Text>
        {askedRows(one)}
      </Box>
    )
    // (a workflow's tab has no chat of its own to open with them: there they are a part)
    const askPart = (one: Todo) => part('part-ask', 'You asked', '', <Box flexDirection="column">{askedRows(one)}</Box>)

    // What a task at work does this moment, in one line, as its chat's end shows it while it happens: the call it runs with how
    // long, the end of the words it is writing, or that it thinks. It moves with the task (liveSign), so the top of its screen
    // is never a still picture of a task that works (10 Dec, the person: "it's not real-time")
    const doingNow = (one: Todo, lines: Line[] | undefined) => {
      // (not while it waits for the person: it does nothing then)
      if (stage(one) !== 'working' || one.chat) return ''
      const last = liveLinesOf(one.id, new Set((lines ?? []).flatMap(line => (line.id ? [line.id] : []))), at).at(-1)
      if (!last) return stepNow(one)
      const since = last.since !== undefined && at - last.since >= 3000 ? ` · ${took(at - last.since)}` : ''
      return last.kind === 'said' ? `Writing: …${oneLine(last.text).slice(-120)}` : last.kind === 'call' ? cut(`${last.head ?? 'Using a tool'}: ${last.text}`, room) + since : last.text
    }
    // The to-dos, in the head of the screen, every one in the order the work listed them: done ticked, the one being done bright
    // with the dots, where the work says it is under it and what it does this moment under that, the rest dim, dropped struck
    // through. Many done fold into one row that opens them. Orange is the header's alone
    const todoRows = (one: Todo, lines: Line[] | undefined) => {
      const isWorking = one.status === 'working'
      const done = one.items.filter(item => item.state === 'done').length
      const kept = one.items.filter(item => item.state !== 'dropped').length
      const where = isWorking ? now(one) : ''
      const doing = doingNow(one, lines)
      const hasDoing = one.items.some(item => item.state === 'doing')
      const isFolded = done > DONE_FOLDED && !open.includes(OPEN_DONE)
      if (!one.items.length && !where && !doing) return null
      let isWhereSaid = false
      const under = (key: string) =>
        where || doing ? (
          <Box key={key} flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
            {where ? <Text wrap="wrap">{cut(where, room)}</Text> : null}
            {doing && oneLine(doing) !== oneLine(where) ? <Text key="doing-now" dimColor wrap="truncate-end">{doing}</Text> : null}
          </Box>
        ) : null
      return (
        <Box key="part-todos" flexDirection="column">
          {kept ? <Text dimColor>{`${done} of ${kept} to-dos done`}</Text> : null}
          {done > DONE_FOLDED ? opener(OPEN_DONE, isFolded ? `${done} done` : 'Hide done') : null}
          {one.items.map((item, i) => {
            if (item.state === 'done' && isFolded) return null
            if (item.state === 'doing') {
              const isFirst = !isWhereSaid
              isWhereSaid = true
              return (
                <Box key={`todo-${i}`} flexDirection="row" alignItems="flex-start" gap={1}>
                  {isWorking ? live(`live-doing-${i}`) : <Text dimColor>○</Text>}
                  <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
                    <Text wrap="wrap" bold={isWorking} dimColor={false}>{item.text}</Text>
                    {isFirst ? under(`under-${i}`) : null}
                  </Box>
                </Box>
              )
            }
            const mark = item.state === 'done' ? <Text color="success" dimColor>✓</Text> : <Text dimColor>{item.state === 'dropped' ? '✕' : '○'}</Text>
            return row(`todo-${i}`, mark, item)
          })}
          {!hasDoing && (where || doing) ? (
            <Box key="where" flexDirection="row" alignItems="flex-start" gap={1}>
              {live('live-where')}
              {under('under-where')}
            </Box>
          ) : null}
        </Box>
      )
    }
    // In Details: what the work has running, then every helper it started, and theirs, at work or ended, each with what it has
    // running under it, as the same tree as on its card, every job shown; each helper opens its own Details, which shows its own
    // Under a helper at work, the step it is on and where it says it is; under a job, the last lines its output ends with, as a
    // terminal shows them. Both sit where the row's name starts; one that ended has nothing under it
    const underTwig = (t: Twig) => {
      if (t.run || t.ended) return null
      // (a command's row says how it stands, and its log is a press on its name away: its last lines under it said the same
      // thing twice, 19 Nov)
      if (t.job) return null
      const kid = t.one
      if (!kid || kid.status !== 'working') return null
      const kept = kid.items.filter(item => item.state !== 'dropped')
      const doing = kept.findIndex(item => item.state === 'doing')
      const lines = [doing >= 0 ? `To-do ${doing + 1} of ${kept.length} · ${kept[doing]?.text ?? ''}` : '', now(kid)].filter(Boolean)
      if (!lines.length) return null
      return (
        <Box key={`under-${kid.id}`} flexDirection="column" flexShrink={0}>
          {lines.map((line, n) =>
            twigUnder(
              t,
              `under-${kid.id}-${n}`,
              <Text dimColor wrap="truncate-end">
                {line}
              </Text>,
            ),
          )}
        </Box>
      )
    }
    const helpersPart = (one: Todo) => {
      // Another chat's work has its helpers from that chat's file
      const list = one.chat ? helpersThere : all
      const under = underOf(list, one.id)
      const branches = [...jobBranches(one, true), ...withAll(branchesOf(list, one.id, () => true)), ...endedBranches(one)]
      // (what one command left going counts as that one command, however many programs it is)
      const jobs = [one, ...under].reduce((n, kid) => n + jobsOf(kid).reduce((sum, job) => sum + (job.count ?? 1), 0), 0)
      const runs = endedRunsOf(one, list)
      if (!under.length && !jobs && !runs.length) return null
      const running = under.filter(kid => kid.status === 'working').length
      // Beside the jobs, the helpers are named, so neither count reads as the other's
      const helpers = running === under.length ? `${running} ${running === 1 ? 'helper' : 'helpers'} working` : running ? `${running} of ${under.length} helpers working` : `${under.length} ${under.length === 1 ? 'helper' : 'helpers'}`
      // (and the commands that ended, with how many of them failed: each is a row under the one that started it)
      const failed = runs.filter(run => run.how === 'failed').length
      const side = [jobs ? `${jobs} ${jobs === 1 ? 'command' : 'commands'} running` : '', failed ? `${failed} failed` : '', under.length ? helpers : ''].filter(Boolean).join(' · ')
      return part(
        'part-helpers',
        !jobs && !runs.length ? 'Helpers' : under.length ? 'Helpers and commands' : 'Commands',
        side,
        <Box flexDirection="column">{twigsOf(branches).flatMap(t => [t.ended ? endedGroupRow(t) : t.run ? endedRow(t) : t.job ? jobRow(t, 'details') : twigRow(t, 'details'), underTwig(t)])}</Box>,
      )
    }

    const takeBackButton = (one: Todo, where: string) =>
      canTakeBack(one, at) ? <Button key={`take-back-${where}-${one.id}-${heldAnswer(one, at)?.at ?? 0}`} label="Take back" plain onPress={() => void ((presses += 1), takeBack($, one, heldAnswer(one, at)?.at ?? 0).catch(err => log($, `answer not taken back: ${String(err)}`)))} /> : null
    // A reply's Copy: the whole of it on the clipboard, the button saying so for two seconds
    const copyButton = (key: string, text: string) => <Button key={`copy-${key}-${presses}`} label={copiedKey === key ? '✓ Copied' : 'Copy'} plain dimColor onPress={press => copyAsk($, key, text, press.surface)} />
    // The work's own chat, drawn as the app draws a chat, the oldest first: what it was told in a filled block, what it wrote as
    // text, and each run of tool steps folded into one quiet row that opens on a press. A long message to it is folded too
    const talk = (one: Todo, lines: Line[] | undefined, shots: Map<number, Pic[]>, isOwn = false) => {
      // The pictures a run of steps made, under its row whether it is open or not: each drawn small where the panel can, with
      // a row under it that opens it whole in a window of its own, large enough to look at; one that is gone is named
      const drawing = uiOf($, e)
      const picturesOfRun = (block: Line[], at: number) => {
        const made = block.flatMap(line => shots.get(line.at ?? -1) ?? [])
        if (!made.length) return null
        return (
          <Box key={`pics-${at}`} flexDirection="column" alignItems="flex-start" gap={1} width="100%">
            {made.map((pic, n) => (
              <Box key={`pic-${at}-${n}`} flexDirection="column" alignItems="flex-start" width="100%">
                {pic.thumb && e.surface !== 'terminal' && 'Svg' in drawing && squeeze < 1 ? (
                  <drawing.Svg
                    key={`pic-svg-${at}-${n}`}
                    source={pic.thumb.source}
                    alt={`Picture: ${pic.name}`}
                    {...(pic.thumb.height > PIC_TALL && pic.thumb.height > pic.thumb.width ? { height: PIC_TALL, width: Math.round((pic.thumb.width * PIC_TALL) / pic.thumb.height) } : {})}
                  />
                ) : null}
                {pic.isGone ? (
                  <Text dimColor wrap="wrap">{`Picture: ${pic.name} · no longer available`}</Text>
                ) : (
                  <Button
                    key={`pic-open-${at}-${n}-${presses}`}
                    label={`⤢ ${pic.thumb && e.surface !== 'terminal' ? 'Open large' : 'Open'}: ${cut(pic.name, Math.max(12, room - 14))}`}
                    plain
                    onPress={press => ((presses += 1), redraw($), void showPicture($, pic.path, paneId, `pic-${at}-${n}`, press.surface))}
                  />
                )}
                {e.surface === 'terminal' && !pic.isGone ? pictureSaidRow($, drawing, `pic-said-${at}-${n}`, pic.path) : null}
              </Box>
            ))}
          </Box>
        )
      }
      // Each line knows how many tool steps came before it: that names a run of steps whatever is drawn above it
      let uses = 0
      // A call it runs now stands with what it does now, under the conversation, and leaves the run of steps it ended in
      const running = liveCalls.get(one.id)
      const numbered = (lines ?? []).map(line => ({ ...line, at: line.isUse ? (uses += 1) : uses }))
      const shown = newest(isOwn ? withAsked(numbered, one.answered, one.entries.filter(isOwnEntry), NOTE_CHARS) : numbered, squeeze).filter(line => !(line.id && running?.has(line.id)))
      // (its instructions, when they are only the person's words again, are not said under those words)
      const isSaidAbove = (text: string) => Boolean(one.words.trim()) && flat(text) === flat(one.words)
      const blocks = shown.reduce<Line[][]>((all, line) => {
        const last = all.at(-1)
        return line.kind === 'step' && last?.[0]?.kind === 'step' ? [...all.slice(0, -1), [...last, line]] : [...all, [line]]
      }, [])
      return (
        <Box flexDirection="column" gap={1}>
          {one.words.trim() ? askedBlock(one) : null}
          {lines ? null : <Text dimColor>The app didn't save this task's conversation.</Text>}
          {blocks.map((block, i) => {
            const first = block[0]
            const at = first?.at ?? 0
            if (first?.kind === 'step') {
              const isOpen = open.includes(at)
              return (
                <Box key={`talk-${i}`} flexDirection="column" alignItems="flex-start">
                  <Button key={`run-${at}-${presses}`} label={`${isOpen ? '▾' : '▸'} ${folded(block)}`} plain dimColor onPress={() => fold(at)} />
                  {isOpen
                    ? listed(block).map((line, n) => (
                        <Box key={`step-${i}-${n}`} paddingLeft={2}>
                          <Text wrap="wrap" dimColor={!line.isError} color={line.isError ? 'error' : undefined}>
                            {line.isError ? `${line.text} (failed)` : line.text}
                          </Text>
                        </Box>
                      ))
                    : null}
                  {picturesOfRun(block, at)}
                </Box>
              )
            }
            // Each reply has a Copy under it that puts the whole of it on the clipboard (24 Nov, the person: replies are passed on
            // elsewhere, and were retyped)
            if (first?.kind === 'said')
              return (
                <Box key={`talk-${i}`} flexDirection="column" alignItems="flex-start" width="100%">
                  <Markdown text={first.text} />
                  {copyButton(`said-${one.id}-${at}-${i}`, first.full ?? first.text)}
                </Box>
              )
            // A move to another model is one quiet line where it happened, with its time
            if (first?.kind === 'model')
              return (
                <Box key={`talk-${i}`}>
                  <Text dimColor wrap="wrap">{first.text}</Text>
                </Box>
              )
            // A question answered on its card, where it was asked (answered.tsx)
            if (first?.kind === 'asked' && first.was) {
              const was = first.was
              const sent = sentReplies.get(one.id)
              return answeredInTalk(table, was, { fill: FILL, when: clockAt(was.at), isOpen: open.includes(openAsked(was)), mark: presses, onFold: () => fold(openAsked(was)), takeBack: sent?.ask === was.text && (sent.askAt ?? was.at) === was.at ? takeBackButton(one, 'talk') : null, pictures: () => askPictures(one, `answered-${was.at}`, true, was.pictures) })
            }
            const text = first?.text ?? ''
            const isLong = text.length > TOLD_CHARS * 2
            const isOpen = open.includes(-at - 1)
            if (i === 0 && first?.kind === 'told' && !isLong && isSaidAbove(text)) return null
            // The long brief the work began with is one quiet row until pressed: the person's words stand above it
            if (i === 0 && first?.kind === 'told' && isLong && !isOpen)
              return (
                <Box key={`talk-${i}`} alignItems="flex-start">
                  <Button key={`told-${at}-${presses}`} label="▸ The task's instructions" plain dimColor onPress={() => fold(-at - 1)} />
                </Box>
              )
            return (
              <Box key={`talk-${i}`} flexDirection="column" alignItems="flex-start" backgroundColor={FILL} paddingX={2} paddingY={1}>
                {first?.kind === 'steer' ? <Text dimColor>{first.sentAt ? `You · sent ${clockAt(first.sentAt)} · ${first.readAt ? `read ${clockAt(first.readAt)}` : first.isLost ? "didn't reach the task" : 'not read yet'}` : 'You'}</Text> : null}
                <Markdown text={isLong && !isOpen ? cut(text, TOLD_CHARS) : text} />
                {isLong ? <Button key={`told-${at}-${presses}`} label={isOpen ? '▾ Show less' : '▸ Show all'} plain dimColor onPress={() => fold(-at - 1)} /> : null}
              </Box>
            )
          })}
          {!lines && one.answer ? (
<Markdown text={one.answer} />
          ) : null}
          {liveNow(one, lines ?? [])}
        </Box>
      )
    }
    // What it does right now, last, as the app's own chat shows it while it happens: thinking, its words as they are written, each
    // call as it is written and while it runs with how long, then what each of its helpers at work is doing, a press opening it
    const liveNow = (one: Todo, lines: Line[]) => {
      if (one.status !== 'working' || one.chat) return null
      const ids = new Set(lines.flatMap(line => (line.id ? [line.id] : [])))
      const now = liveLinesOf(one.id, ids, at)
      const kids = all.filter(kid => kid.parentId === one.id && kid.status === 'working' && !kid.chat)
      if (!now.length && !kids.length) return null
      const since = (from?: number) => (from !== undefined && at - from >= 3000 ? ` · ${took(at - from)}` : '')
      // A helper's own line: what it does now as its conversation would show it, the end of its words while it writes them
      const kidNow = (kid: Todo) => {
        const last = liveLinesOf(kid.id, new Set(), at).at(-1)
        if (!last) return helperNow(kid, at, jobsOf(kid).length, Math.max(16, room - 4)) || 'Thinking…'
        return last.kind === 'said' ? `…${oneLine(last.text).slice(-160)}` : last.kind === 'call' ? `${last.text}${since(last.since)}` : last.text
      }
      // Drawn as the app's own chat draws them: no marks, quiet words for what goes on, and what it runs under them
      return [
        ...now.map((line, n) => {
          if (line.kind === 'said') return <Markdown key={`live-${n}`} text={line.text} />
          if (line.kind === 'call')
            return (
              <Box key={`live-${n}`} flexDirection="column" alignItems="flex-start">
                <Text dimColor wrap="wrap">{`${line.head ?? 'Using a tool'}${since(line.since)}`}</Text>
                <Box paddingLeft={2}>
                  <Text wrap="wrap">{line.text}</Text>
                </Box>
              </Box>
            )
          // Its thinking opens on a press once it has thought, as in the app's chat
          const isOpen = open.includes(OPEN_THOUGHT)
          if (line.kind === 'thought' && line.detail)
            return (
              <Box key={`live-${n}`} flexDirection="column" alignItems="flex-start">
                <Button key={`live-thought-${presses}`} label={`${isOpen ? '▾' : '▸'} ${line.text}`} plain dimColor onPress={() => fold(OPEN_THOUGHT)} />
                {isOpen ? (
                  <Box paddingLeft={2}>
                    <Text dimColor wrap="wrap">{line.detail}</Text>
                  </Box>
                ) : null}
              </Box>
            )
          return (
            <Box key={`live-${n}`}>
              <Text dimColor wrap="wrap">{line.text}</Text>
            </Box>
          )
        }),
        ...kids.map(kid => (
          <Box key={`live-kid-${kid.id}`} flexDirection="column" alignItems="flex-start">
            <Button key={`live-kid-open-${kid.id}-${presses}`} label={`Helper: ${cut(titleOf(kid), Math.max(16, room - 12))}`} plain dimColor hover={{ scope: `live-kid-${kid.id}`, underline: true }} onPress={() => openWork($, kid.id)} />
            <Box paddingLeft={2}>
              <Text wrap="wrap">{kidNow(kid)}</Text>
            </Box>
          </Box>
        )),
      ]
    }

    // Another chat's work whose chat cannot be read here (a chat on another Mac, or one its file no longer holds): where it is. Its
    // head has the press that opens that chat
    const theirChat = (one: Todo, c: NonNullable<Todo['chat']>) => (
      <Text dimColor wrap="wrap">{`This task runs in the chat "${chatName(c)}"${c.host ? ` on ${macName(c.host)}` : ''}.${one.status === 'working' ? ' Stop it or change its model there.' : ''}`}</Text>
    )
    // The press on another chat's name that opens it, wherever the app can open that chat (a chat of the app on this Mac, or one Remote
    // Control serves)
    const openTheirs = (one: Todo, c: NonNullable<Todo['chat']>) => {
      const s = otherChats.find(other => other.chat === c.id && other.host === c.host)
      return s && pressOf(s) ? <Button key={`their-chat-${one.id}-${presses}`} label="Open that chat ↗" plain onPress={() => void ((presses += 1), openChat($, s))} /> : null
    }

    // What the work reported as it ended, the first of it, whole on a press
    const resultPart = (one: Todo) => {
      if (one.status === 'working' || !one.answer.trim()) return null
      const whole = one.answer.trim()
      const short = cut(whole, RESULT_SHOWN)
      const isLong = short !== whole
      return part(
        'part-result',
        'Result',
        '',
        <Box flexDirection="column" alignItems="flex-start">
          <Markdown text={isLong && !open.includes(OPEN_RESULT) ? short : whole} />
          <Box flexDirection="row" gap={2}>
            {isLong ? opener(OPEN_RESULT, open.includes(OPEN_RESULT) ? 'Show less' : 'Show all') : null}
            {copyButton(`result-${one.id}`, whole)}
          </Box>
          {/* Each value in it to paste elsewhere, such as a link, a path or an id, is copied with one press */}
          {pasteRow($, table, `result-${one.id}`, whole, '', room, 8)}
        </Box>,
      )
    }

    const justAnswered = (one: Todo) => {
      const sent = sentReplies.get(one.id)
      const isKept = !one.chat && (sent?.to === 'pressed' ? Boolean(one.answered?.at(-1)?.isPress) : (one.answered ?? []).some(was => was.text === sent?.ask))
      if (!isAnswerShown(one) || isActingOnReply(one) || !sentLine(one, at) || sent?.ask === CHANGE_WHAT || isKept) return null
      return (
        <Box key="part-answered" flexDirection="column" gap={1} backgroundColor={FILL} flexShrink={0} paddingX={2} paddingY={1}>
          {sent?.ask ? (
            <Box key="answered-question" flexDirection="column" gap={1} minWidth={0}>
              <Text dimColor>Question</Text>
              <Text wrap="wrap" bold>{sent.ask}</Text>
              {sent.details ? <Markdown text={sent.details} /> : null}
            </Box>
          ) : null}
          <Box flexDirection="row" gap={2} minWidth={0}>
            <Text dimColor wrap="wrap">{sentLine(one, at, Infinity)}</Text>
            {takeBackButton(one, 'big')}
          </Box>
        </Box>
      )
    }
    // A task's own screen, read from the top (10 Dec, the person: "way more simplified and clear about what's going on"): one
    // block says what it is, how it stands, its to-dos and what it does this moment, with its buttons; then what waits for the
    // person; then what came out; then its chat in the order things happened, opening with the person's words and holding each
    // question they answered where it was asked, never in a list of its own above where the task started
    const big = (one: Todo, lines: Line[] | undefined) => {
      const showing = lines ? newest(lines, squeeze).length : 0
      const parent = one.parentId ? [...all, ...elsewhere, ...helpersThere].find(card => card.id === one.parentId) : undefined
      return (
        <Box key={`todo-${one.id}`} flexDirection="column" gap={1} flexGrow={1}>
          <Box key="part-head" flexDirection="row" backgroundColor={FILL} flexShrink={0}>
            {one.status === 'working' ? <Box width={1} flexShrink={0} backgroundColor={LIVE} /> : null}
            <Box flexDirection="column" gap={1} paddingX={2} paddingY={1} minWidth={0} flexGrow={1} flexShrink={1}>
              <Box flexDirection="column">
                <Text bold wrap="wrap">{titleOf(one)}</Text>
                {facts(one, true)}
              </Box>
              {parent ? (
                <Box flexDirection="row" alignItems="flex-start">
                  <Button key={`open-parent-${one.id}-${presses}`} label={`↑ A helper of: ${cut(titleOf(parent), Math.max(20, room - 16))}`} plain dimColor hover={{ scope: `parent-${one.id}`, underline: true }} onPress={() => openWork($, parent.id)} />
                </Box>
              ) : null}
              {one.chat ? (
                <Box flexDirection="row" flexWrap="wrap" alignItems="flex-start" gap={1}>
                  <Text dimColor wrap="wrap">{`From the chat "${chatName(one.chat)}"${chatSide(one.chat, selfName()) ? `, ${chatSide(one.chat, selfName())}` : ''}`}</Text>
                  {openTheirs(one, one.chat)}
                </Box>
              ) : null}
              {todoRows(one, lines)}
              {(one.status === 'working' && !one.chat) || left(one) || canDismissThere(one) || ((one.status === 'failed' || (one.status === 'stopped' && one.byYou)) && !one.chat) ? (
                <Box flexDirection="row" flexWrap="wrap" gap={1}>
                  {one.status === 'working' && !one.chat ? <Button key={`stop-${one.id}`} label={stoppingCards.has(one.id) ? 'Stopping' : 'Stop'} onPress={() => stopPressed($, one.id)} /> : null}
                  {/* Cut off by the app's close: carried on by a fresh task */}
                  {isInterrupted(one) && !one.chat && !one.parentId ? <Button key={`carry-${one.id}`} label="Carry on" onPress={() => carryPress($, one.id)} /> : null}
                  {/* Work the person stopped, or that failed, stays so until they start it again from here or ask in a message */}
                  {((one.status === 'failed' && !isInterrupted(one)) || (one.status === 'stopped' && one.byYou)) && !one.chat ? <Button key={`again-${one.id}-${presses}`} label="Start again" onPress={() => ((presses += 1), void startAgain($, one.id))} /> : null}
                  {left(one) ? <Button key={`artifact-${one.id}-${presses}`} label="View report" onPress={() => void openReport($, left(one)?.id ?? '')} /> : null}
                  {canDismissThere(one) ? <Button key={`dismiss-there-big-${one.id}-${presses}`} label="Dismiss" onPress={() => void ((presses += 1), dismissThere($, one).catch(err => log($, `card not dismissed: ${String(err)}`)))} /> : null}
                </Box>
              ) : null}
            </Box>
          </Box>
          {/* What it made, right under its head, while it works and once it is done */}
          {madeNow($, one)?.made.length || madeNow($, one)?.code ? part('part-files', 'Files', '', madeTiles($, table, madeNow($, one) ?? { made: [] }, paneId, `files-${one.id}`, one.id, e.surface, '', squeeze >= 2) ?? <Box />) : null}
          {needsFor(one).length ? (
            <Box key="part-needs" flexDirection="row" backgroundColor={FILL} flexShrink={0}>
              <Box width={1} flexShrink={0} backgroundColor={needsPerson(one) ? NEEDS : LIVE} />
              <Box flexDirection="column" gap={1} paddingX={2} paddingY={1} minWidth={0} flexGrow={1} flexShrink={1}>
                {needBlocks(one, true)}
              </Box>
            </Box>
          ) : null}
          {(runsShownOn(one, at).length || isRetrying(one)) && !one.chat ? (
            <Box key="part-runs" flexDirection="column" backgroundColor={FILL} flexShrink={0} paddingX={2} paddingY={1}>
              {runBlock($, table, one, `runs-big-${one.id}`, at)}
            </Box>
          ) : null}
          {/* An answer just given that the card keeps no question for (a message, a press with nothing kept): said here for its
              minute. Every question it keeps answered stands in the chat below, where it was asked */}
          {justAnswered(one)}
          {resultPart(one)}
          {stage(one) === 'delivered' && one.questions?.length ? part('part-questions', 'Questions', '', questionLines(one, 'asks-whole', 0) ?? <Box />) : null}
          {helpersPart(one)}
          {one.chat && !lines && (talks.has(one.id) || one.chat.host)
            ? part('part-chat', 'Conversation', '', <Box flexDirection="column" gap={1}>{one.words.trim() ? askedBlock(one) : null}{theirChat(one, one.chat)}</Box>)
            : part('part-chat', 'Conversation', lines && showing < lines.length ? `last ${showing} lines` : '', talks.has(one.id) ? talk(one, lines, shots.get(one.id)?.shots ?? new Map(), !one.chat) : <Text dimColor>Reading the conversation…</Text>)}
          {/* Every link the chat's replies about it gave, newest first, while links at the end are on (colours.tsx) */}
          {taskLinks($, one.id).length ? part('part-links', 'Links', '', <Markdown text={linkList(taskLinks($, one.id))} />) : null}
          {/* At the bottom, under its conversation, a box to write to it, for a task of this chat's that works or has finished and
              asks nothing (one that asks is answered in its block above): the same message as the box Message opens above the chat */}
          {canChange(one) && 'Input' in table ? <Box key="message-gap" flexGrow={1} /> : null}
          {canChange(one) && 'Input' in table ? part('part-message', 'Message', '', messageBox($, table, one, paneId, at)) : null}
          {!(canChange(one) && 'Input' in table) && one.entries.some(entry => entry.isUnread || entry.isLost) && !one.chat ? part('part-sent', 'Your messages', '', sentList(table, one, at) ?? <Box />) : null}
        </Box>
      )
    }

    // The name of a chat above its cards, with its folder and the Mac it runs on when another. Another chat's name opens that chat in
    // the Claude app when pressed, where its link opens here
    const chatHead = (key: string, name: string, side: string, c?: Shared) => {
      const url = c ? pressOf(c) : ''
      const label = <Text bold dimColor wrap="truncate-end">{name}</Text>
      return (
        <Box key={`chat-head-${key}`} flexDirection="column" paddingTop={1} flexShrink={0}>
          {/* One line whatever the name's length: cut short, never wrapped */}
          <Box flexDirection="row" alignItems="flex-start" gap={2} paddingX={2} height={1} overflow="hidden">
            <Box flexGrow={1} flexShrink={1} minWidth={0} height={1} overflow="hidden">
              {c && url ? (
                <Button key={`chat-open-${key}`} plain hover={{ underline: true }} onPress={() => void openChat($, c)}>
                  {label}
                </Button>
              ) : (
                <Box flexShrink={1} minWidth={0} paddingLeft={lead}>{label}</Box>
              )}
            </Box>
            {side ? (
              <Box flexShrink={0}>
                <Text dimColor wrap="truncate-end">{side}</Text>
              </Box>
            ) : null}
          </Box>
        </Box>
      )
    }

    // The newest result a piece of work left, which its open card links to
    const left = (one: Todo) => kept.filter(r => r.agent === one.id).sort((a, b) => b.at - a.at)[0]

    // Work that has ended, under the running cards: one folded row (work that still asks, or still runs something, stays above), so nothing above it moves. Unfolded, the newest first, each a
    // steady row of two lines (what it was, how it ended, its model, how long it took, when) that opens its card as for running work
    // Other chats' ended work folds in here too, once its pause is over; the row then says it holds every chat's
    // Work shown finished only because it left its chat's file is not kept there: its chat said nothing of how it ended
    // (a task its chat's close cut off stays among that chat's cards until that chat carries it on or dismisses it)
    const isUpThere = (one: Todo) => stageOf(elsewhere, one) === 'working' || stageOf(elsewhere, one) === 'waiting' || stageOf(elsewhere, one) === 'interrupted'
    const endedElsewhere = elsewhere.filter(one => !isUpThere(one) && !lingers(one, at) && !isVanished(one.id))
    // Each other chat's cards under its name: running, asking, or in the pause after ending. A chat with none of these and no prompt
    // is not listed at all, however many are open: the app's own list of chats has them
    const shownOf = (c: Shared) => elsewhere.filter(one => one.chat?.id === c.chat && one.chat.host === c.host && (isUpThere(one) || lingers(one, at)))
    const listedChats = otherChats.filter(c => shownOf(c).length || c.prompts?.length)
    const finished = [...own.filter(one => one.status !== 'working' && !shownWork.some(up => up.id === one.id)), ...endedElsewhere].sort((a, b) => b.endedAt - a.endedAt)
    // Done: every task that ended, its card while it is kept and else its result, a page at a time, under its own tab alone.
    // Starred: every task starred, whatever became of it since (tasks.tsx)
    const cardItem = (one: Todo): TaskItem => ({ at: one.endedAt || one.startedAt, id: one.id, title: titleOf(one), draw: () => small(one) })
    const finishedAll = () => finishedOf([...finished.map(cardItem), ...endedFlows.map(f => ({ at: f.endedAt, id: f.id, title: f.title, draw: () => flowSmall(f) }))], kept, [...own, ...elsewhere].filter(one => !finished.includes(one)).map(one => one.id))
    const finishedPart = () => {
      const isStars = tasksView.filter === 'starred'
      if (!isStars && tasksView.filter !== 'finished') return null
      const all = isStars ? starredOf([...own, ...elsewhere].map(cardItem), kept) : finishedAll()
      return tasksList(ui, all, { head: isStars ? 'Starred' : 'Done', side: isStars || !all.length ? '' : all.some(one => !own.some(c => c.id === one.id)) ? 'all chats' : 'this chat', most: squeeze >= 2 ? 10 : squeeze >= 1 ? 20 : undefined, now: at, fill: FILL, lead, empty: isStars ? 'Press ☆ on a task to keep it here.' : 'No task has finished yet.' }, tasksActs)
    }
    const tasksActs: TasksActs = { redraw: () => ((presses += 1), drawAgain($)), star: one => void starPress($, rowStar(one)), open: id => openReport($, id), typing: () => holdTimes($), typed: () => freeTimes($) }
    // What a card's star keeps of it
    const starSeen = (one: Todo): StarSeen => ({ id: one.id, title: titleOf(one), state: STAGE_WORD[stage(one)], report: left(one)?.id, chat: one.chat?.title || chat.title, ended: one.endedAt || undefined })

    // A workflow's Details tab: what it is, with Stop; where it started; its stages in order; its rounds, each with its agents and
    // its outcome; one agent's chat at a time, picked from the rounds; and what it returned once it ended
    const flowBig = (f: Flow, picked: FlowAgent | undefined, lines: Line[] | undefined) => {
      const rounds = roundsOf(f)
      const current = flowStageOf(f)
      const agentRow = (one: FlowAgent) => {
        const isPicked = picked?.id === one.id
        const facts = [modelName(one.model ?? ''), one.status === 'working' ? (f.status === 'working' ? 'working' : 'stopped') : one.status === 'failed' ? 'failed' : ''].filter(Boolean).join(' · ')
        return (
          <Box key={`flow-agent-${one.id}`} flexDirection="row" alignItems="flex-start" gap={1} paddingLeft={2}>
            <Button
              key={`flow-pick-${one.id}-${presses}`}
              label={`${isPicked ? '▾' : '▸'} ${one.label || one.phase || 'helper'}`}
              plain
              dimColor={!isPicked}
              onPress={() => ((presses += 1), flowPicked.set(f.id, one.id), void update($, view, v => ({ ...v })))}
            />
            <Box flexShrink={1} minWidth={0}>
              <Text dimColor wrap="wrap">{facts}</Text>
            </Box>
          </Box>
        )
      }
      return (
        <Box key={`flow-${f.id}`} flexDirection="column" gap={1} flexGrow={1}>
          <Box key="part-head" flexDirection="row" backgroundColor={FILL} flexShrink={0}>
            {f.status === 'working' ? <Box width={1} flexShrink={0} backgroundColor={FLOW} /> : null}
            <Box flexDirection="column" gap={1} paddingX={2} paddingY={1} minWidth={0} flexGrow={1} flexShrink={1}>
              <Box flexDirection="column">
                <Text bold wrap="wrap">{f.title}</Text>
                <Text dimColor wrap="wrap">{flowGlance(f)}</Text>
              </Box>
              <Box flexDirection="column">
                <Box flexDirection="row" alignItems="center" gap={1} height={1} overflow="hidden">
                  {squaresRow(f, rounds, `flow-big-squares-${f.id}`)}
                  <Text color={f.status === 'working' ? FLOW : undefined} dimColor={f.status !== 'working'}>
                    {stateWord(f, rounds)}
                  </Text>
                </Box>
              </Box>
              {f.status === 'working' && f.session === flowMine ? (
                <Box flexDirection="row" flexWrap="wrap" gap={1}>
                  <Button key={`flow-stop-${f.id}`} label="Stop" onPress={() => void stopFlow($, f.id)} />
                </Box>
              ) : null}
            </Box>
          </Box>
          {f.words || f.task ? askPart({ ...started(f.id, '', f.title, f.words || f.task, f.startedAt) }) : null}
          {part(
            'part-stages',
            'Stages',
            f.name,
            <Box flexDirection="column" gap={1}>
              {f.phases.map((p, i) => {
                const ran = f.agents.filter(one => one.phase === p.title)
                const isNow = p.title === current
                return (
                  <Box key={`flow-phase-${i}`} flexDirection="row" alignItems="flex-start" gap={1}>
                    {isNow ? <Text color={FLOW}>■</Text> : <Text dimColor>{ran.length ? '✓' : '○'}</Text>}
                    <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
                      <Text wrap="wrap" color={isNow ? FLOW : undefined} bold={isNow} dimColor={!isNow}>
                        {p.title}
                      </Text>
                      <Text wrap="wrap" dimColor>
                        {[p.detail, modelName(p.model ?? ''), ran.length ? `${ran.length} ${ran.length === 1 ? 'helper' : 'helpers'}` : ''].filter(Boolean).join(' · ')}
                      </Text>
                    </Box>
                  </Box>
                )
              })}
            </Box>,
          )}
          {part(
            'part-rounds',
            'Rounds',
            roundsLabel(f, rounds),
            <Box flexDirection="column" gap={1}>
              {rounds.length ? null : <Text dimColor>{f.status === 'working' ? 'The first round is starting.' : 'No helper ran.'}</Text>}
              {rounds.map(r => (
                <Box key={`flow-round-${r.n}`} flexDirection="column">
                  <Box flexDirection="row" alignItems="flex-start" gap={1}>
                    {squaresRow(f, [r], `flow-round-squares-${r.n}`, r.n)}
                    <Box flexGrow={1} flexShrink={1} minWidth={0}>
                      <Text wrap="wrap" color={r.isOpen ? FLOW : undefined} bold={r.isOpen} dimColor={!r.isOpen}>{`Round ${r.n}: ${verdict(r)}`}</Text>
                    </Box>
                  </Box>
                  {r.agents.map(agentRow)}
                  {r.findings.length && r.pass === false ? (
                    <Box flexDirection="column" paddingLeft={4}>
                      {r.findings.map((one, i) => (
                        <Text key={`flow-finding-${r.n}-${i}`} wrap="wrap" dimColor>{`– ${one}`}</Text>
                      ))}
                    </Box>
                  ) : null}
                </Box>
              ))}
            </Box>,
          )}
          {picked
            ? part(
                'part-chat',
                `Conversation of the ${picked.label || picked.phase || 'helper'}${rounds.length > 1 ? ` · round ${rounds.find(r => r.agents.some(one => one.id === picked.id))?.n ?? ''}` : ''}`,
                modelName(picked.model ?? ''),
                talk({ ...started(picked.id, '', picked.label, '', picked.at), answer: picked.result ?? '' }, lines, new Map()),
              )
            : null}
          {f.status !== 'working' && f.result ? part('part-result', 'Result', '', <Markdown text={f.result} />) : null}
        </Box>
      )
    }
    if (paneId.startsWith(FLOW_PANE)) {
      if (!flowShown) return <Text dimColor>This workflow is no longer available.</Text>
      const picked = pickedOf(flowShown)
      const lines = picked ? await flowTalkOf($, flowShown, picked).catch(() => undefined) : undefined
      return (
        <Box flexDirection="column" gap={1} minHeight={e.props.scroll.bodyRows}>
          {flowBig(flowShown, picked, lines)}
        </Box>
      )
    }

    // A Details tab stays, even once its work has ended, until it is closed; work no longer kept says so
    const alone = [...all, ...elsewhere, ...helpersThere].find(one => one.id === workId)
    if (paneId !== LIST && !alone) return <Text dimColor>{paneId.startsWith(`${WORK_PANE}r-`) ? 'This task is done, or its chat is closed. Open that chat to see it.' : 'This task is no longer available.'}</Text>
    // Its chat and pictures are read outside the drawing, which draws at once from what was read last: a long chat takes seconds to
    // read, and a drawing that waits on it is never shown
    // Another chat's is read from that chat's own file, on this Mac
    if (alone && !alone.chat) paneWork.set(paneId, alone.id)
    if (alone) void (alone.chat ? loadTheirs($, alone) : loadWork($, alone.id)).catch(() => undefined)
    const talked = alone ? talks.get(alone.id) : undefined
    // The reports kept, in every chat: on this pane only the button that opens their own
    const kept = await ownReports($, lit)
    const ui = uiOf($, e)
    // A terminal too narrow to dock the panel seats it above the prompt, a few rows tall
    const isInline = e.surface === 'terminal' && (e.props as { placement?: string }).placement === 'inline'
    // Everything that waits on the person, every chat's, together at the top under the header, in the order it came: the oldest
    // first, and what comes later under it, so nothing waiting moves down as more comes (17 Nov, the person: the yellow "jumps
    // around"). What a task's own command raised is a block on that task's card; what belongs to no card shown here (a box or a
    // prompt of the chat itself, a gate with no card, another chat's prompt) is the same block among the cards
    // (a box that comes while the person types a reply in the terminal leaves the keys with that reply)
    const notices = looseNeeds($, e.surface, card => Boolean(card && shownIds.has(card)), otherChats, !keysHeldNow()).map(need => ({ at: need.at, what: need.text, sign: `${need.id}:${blockRows(need)}`, node: needBlock($, ui, need, { room, surface: e.surface }) }))
    // A task that waits on the person comes to the top whole, its blocks in it; once one is answered, one grey line says what was
    // pressed, on the card in its own place
    const isAsking = (one: Todo) => Boolean(one.ask) && !isActingOnReply(one)
    // Each thing that waits, counted once: a card with a question and a key box waits on two
    const waiting2 = (one: Todo) => needsFor(one).filter(need => !need.isActing)
    const waitsOn = (one: Todo) => waiting2(one).length
    const isOpen = (one: Todo) => waitsOn(one) > 0
    const placeKey = (one: Todo) => `${one.chat?.host ?? ''}/${one.chat?.id ?? ''}/${one.id}`
    // Only what still waits is up there: a card answered goes at once to its place by its colour, under every card that waits, and
    // says the answer there (19 Nov, the person: "Blue ones should always go above a purple. And yellow should always go above a
    // blue")
    const isWaits = (one: Todo) => isOpen(one)
    const isKeptUp = (one: Todo) => isWaits(one)
    // Where a card stands among what waits: where it first came, kept for as long as it stays up there
    const cameAt = (one: Todo) => Math.min(...waiting2(one).map(need => need.at), Infinity)
    const placeOf = (one: Todo) => topPlaces.get(placeKey(one)) ?? (Number.isFinite(cameAt(one)) ? cameAt(one) : at)
    // Just finished: up at the top, right under what waits, the newest first, each for its own two seconds
    const isFinishing = (one: Todo) => !isWaits(one) && isFinishMoment(one)
    const finishFrom = (one: Todo) => (one.chat ? (endSeen.get(`${one.id}:${one.endedAt}`) ?? one.endedAt) : pauseFrom(one))
    // Done with a server left for the person: after its moment it stays up, under what waits, its row and Stop under it
    const isLeftUp = (one: Todo) => !one.chat && hasResult(stage(one)) && Boolean(one.bg?.length) && !isWaits(one) && !isFinishing(one)
    // A command you ran on a press, while it runs or its output waits for its ended task: up with what it is and its press
    const isUp = (one: Todo) => isWaits(one) || isFinishing(one) || isLeftUp(one) || (!one.chat && runningOn(one.id).length > 0)
    const upSince = (one: Todo) => Math.max(...(one.chat ? [] : runningOn(one.id).map(run => run.startedAt ?? 0)), 0)
    const askingHere = shownWork.filter(isUp)
    const askingThere = listedChats.flatMap(c => shownOf(c).filter(isUp))
    const askCards = [...askingHere, ...askingThere]
    // The places kept: set as a card comes up among what waits, dropped as it leaves
    if (paneId === LIST) {
      const waitingNow = new Set(askCards.filter(isKeptUp).map(placeKey))
      for (const one of askCards.filter(isWaits)) if (!topPlaces.has(placeKey(one))) topPlaces.set(placeKey(one), placeOf(one))
      for (const key of [...topPlaces.keys()]) if (!waitingNow.has(key)) topPlaces.delete(key)
    }
    const restHere = shownWork.filter(one => !isUp(one))
    // What each card is for the filters at the top (tasks.tsx), and whether it is drawn under the one picked and the search
    const kindOf = (one: Todo) => (isWaits(one) ? 2 : stage(one) === 'working' ? 1 : looksDelivered(one) ? 3 : 0)
    const shows = (one: Todo) => taskShows(kindOf(one), titleOf(one))
    const isHandedIn = (one: Todo) => stage(one) === 'delivered' || isDoneMoment(one, at)
    const planRank = (one: Todo) => (isWaits(one) ? 0 : isHandedIn(one) ? 1 : 2)
    // (a workflow in its green moment stays where it was: it is there only for two seconds)
    const restFlows = shownFlows
    // Each card keeps the place it began in: work started again (Release it on an ended ask) never moves to the end
    const begun = (one: Todo) => one.begunAt ?? one.startedAt
    // What waits first, notices and cards in the order they came; under it what just finished, blue, the newest first; then ended
    // cards that left something running. A card is drawn when the panel is
    // What the first thing waiting on a card asks, under its task's name, for the line above the chat
    const whatOf = (one: Todo) => (waiting2(one)[0] ? `${cut(titleOf(one), 40)}: ${oneLine(waiting2(one)[0]?.text ?? '')}` : '')
    const top = [
      ...notices.map(one => ({ rank: 0, at: one.at, what: one.what, draw: () => one.node, sign: () => one.sign, card: undefined as Todo | undefined })),
      ...askCards.map(one => ({ ...(isKeptUp(one) ? { rank: 0, at: placeOf(one), what: whatOf(one) } : isFinishing(one) ? { rank: 1, at: -finishFrom(one), what: '' } : { rank: 2, at: -Math.max(upSince(one), isLeftUp(one) ? one.endedAt : 0), what: '' }), draw: () => small(one), sign: () => cardSign(one), card: one as Todo | undefined })),
    ].sort((a, b) => a.rank - b.rank || a.at - b.at)
    const waitsCount = notices.length + askCards.reduce((n, one) => n + waitsOn(one), 0)
    // What stands above a small card's blocks: its title's rows, what it has to open, its to-do line, then its blocks, each by its rows, and
    // the pictures it draws (a block answered goes at once, with no space held, so the cards under it are marked moved). A whole card
    // adds what it shows under them too. Of a card's own blocks, its question's is left out (`isOwn`), pictures and all: that one
    // changing is the question itself, there before the person's eyes
    const blocksSign = (one: Todo, isOwn = false) => {
      const isKept = (need: Need) => !isOwn || !isAskOf(need, one.id)
      const rows = cardNeeds(one).filter(isKept).map(need => ({ at: need.at, rows: blockRows(need) }))
      return [one.id, gistRows(one), one.items.some(item => item.state === 'doing') ? 'doing' : '', rows.sort((a, b) => a.at - b.at).map(block => block.rows).join(','), isOwn ? '' : (picsShown.get(one.id) ?? []).join('')].join(':')
    }
    const cardSign = (one: Todo) =>
      [
        blocksSign(one),
        runsShownOn(one, at).length,
        (said => (said ? (said.ask ? 'answered 2' : 'answered') : ''))(answeredNow(one)),
        needsPerson(one) ? 0 : looksDelivered(one) ? 1 : 2,
        treeRows.get(one.id) ?? 0,
        looksDelivered(one) ? `asks ${one.questions?.length ?? 0}` : '',
        cardNeeds(one).filter(need => movedPresses.get(need.id) === need.at).length,
      ].join(':')
    // The cards at the top, drawn in order, each card with blocks marked with what stands above them (markMoved)
    const drawTop = () => {
      const now = new Map<string, string>()
      // (with the notice of an update above them all, or none)
      let above = outCard ? 'notice' : ''
      // (a card of a plan's task stands in its plan, below, whatever it waits for)
      const nodes = top.filter(item => (item.card ? shows(item.card) && !plans?.ids.has(item.card.id) : taskShows(2, item.what))).map(item => {
        const node = item.draw()
        // (and, timed, which blocks they are: one that came up in the place of another took that press, 2 Dec)
        if (item.card && cardNeeds(item.card).length) now.set(item.card.id, `${above}|${blocksSign(item.card, true)}${isDrawTimed ? cardNeeds(item.card).map(need => `|${need.id}@${need.at}`).join('') : ''}`)
        above += `|${item.sign()}`
        return node
      })
      if (isListed) markMoved(now, at)
      return nodes
    }
    keptUpNow = new Set(askCards.filter(isKeptUp).map(one => one.id))
    // The terminal's keys stay with the ask they were on while it waits
    if (keysAsk && !askingHere.some(one => one.id === keysAsk && isAsking(one))) keysAsk = ''
    // The header says what every card under it says, every chat's: what needs the person, what runs here and in other chats, and
    // work that just finished (happy too for a workflow in its pause whose card turned green: it finished and its last round passed)
    const runningThere = elsewhere.filter(one => stageOf(elsewhere, one) === 'working')
    const head = {
      here: own.filter(one => stage(one) === 'working').length + runningFlows.length,
      // (what was handed in and waits for the person's look, counted after what works)
      delivered: shownWork.filter(one => stage(one) === 'delivered').length,
      // (what the app's close cut off, here and in other chats, until carried on or dismissed)
      interrupted: shownWork.filter(one => stage(one) === 'interrupted').length + elsewhere.filter(one => stageOf(elsewhere, one) === 'interrupted').length,
      there: runningThere.length,
      chats: new Set(runningThere.map(one => `${one.chat?.host}/${one.chat?.id}`)).size,
      // Each thing at the top counts once, as the line above the prompt counts them
      asks: waitsCount,
      isDone: isHappy(own, at) || elsewhere.some(one => hasResult(stageOf(elsewhere, one)) && lingers(one, at)) || flowList.some(isFlowMoment),
    }
    const mood = headMood(head)
    // A letter for each header button, in the terminal alone, and only while the panel has no password box to type in: there the
    // letters are the person's words, never a press. An ask's reply box takes the keys itself (askFocused)
    const isKeyed = e.surface === 'terminal' && !boxes.length
    const plans = alone ? undefined : await plansShown($, ui, e.surface, at, e.props.bodyColumns)
    keyed = isKeyed
    const versions = alone ? { version: '', installed: '', isWaiting: false } : await upKept($, 'v', () => versionsOf($))
    // Just moved to a newer version whose changes the person has not seen: one quiet line in the header, with What's new, until closed
    const screen = alone ? undefined : await updateScreen($, ui, versions.version, head.asks, e.surface)
    // A password or key box stays above it: the runner waits on it
    if (paneId === LIST && !alone) {
      // Where this surface's list stands, as the person or a press last moved it (each move draws it again)
      const was = listOffsets.get(e.surface) ?? 0
      listOffsets.set(e.surface, Math.max(0, e.props.scroll.offset))
      const count = waitsCount
      const finishedNow = askCards.filter(isFinishing).map(titleOf)
      if (finishedNow.join('\n') !== finishedAtTop.join('\n')) ((finishedAtTop = finishedNow), drawAgain($))
      const first = top.find(one => one.rank === 0 && one.what)?.what ?? ''
      if (count !== waitsAtTop || first !== firstAtTop || (was > 0) !== ((listOffsets.get(e.surface) ?? 0) > 0)) ((waitsAtTop = count), (firstAtTop = first), drawAgain($))
    }
    const updated = alone || !versions.version ? undefined : await updatedPieces($, versions.version)
    // Where updating stands for this chat: a small box under the header's lines, its steps each a press
    // How many each tab holds: the cards up as All draws them, and every task starred
    const tasksCounts = () => {
      const up = [...askCards, ...restHere, ...listedChats.flatMap(c => shownOf(c).filter(one => !isUp(one)))]
      const n = (kind: number) => up.filter(one => kindOf(one) === kind).length
      return { waiting: notices.length + n(2), delivered: n(3), working: n(1) + restFlows.filter(f => f.status === 'working').length, starred: starredCount(), planned: plans?.n }
    }
    // A starred task whose name, state or result moved: its star says so, for when its card is gone
    if (paneId === LIST && !alone) for (const one of [...own, ...elsewhere]) if (isStarred(one.id)) void starAdd($, starMoved(starSeen(one), at)).catch(() => undefined)
    const notice = alone ? undefined : await upKept($, 'n', () => noticeNow($, versions.version, versions.installed).catch(() => undefined))
    const outCard = alone ? null : (await noticeCard($, ui, notice, versions.version).catch(() => null)) ?? screen ?? null

    return (
      <Box flexDirection="column" gap={isInline ? 0 : 1} minHeight={e.props.scroll.bodyRows}>
        {!alone ? (
          // The mark and its lines across the whole width, so the chat's size is read whole; the buttons on a row of their own under
          // them, which wraps onto a second row in a narrow pane rather than cutting anything off
          <Box key="head" flexDirection="column" gap={isInline ? 0 : 1} backgroundColor={FILL} paddingX={2} paddingY={1} flexShrink={0}>
            <Box flexDirection="row" alignItems="center" gap={2}>
              {/* Just moved to a newer version: the octopus turns blue and jumps for the moment. Above the prompt in a narrow terminal the
                  panel is a few rows tall, so it keeps them for the work and leaves the octopus to the line above the prompt */}
              {isInline ? null : updated && !own.some(one => isDoneMoment(one, at)) ? octopus(ui, 'head-mark', 'updated', HEAD_MARK, `Codopus, updated to ${versions.version}`, $, { surface: e.surface, requestId: paneId }) : octopus(ui, 'head-mark', mood, HEAD_MARK, { asking: 'Codopus, waiting for you', happy: 'Codopus, a task is done', working: 'Codopus, Claude is working', mark: 'Codopus' }[mood], $, { surface: e.surface, requestId: paneId })}
              <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
                {/* The version this chat loaded beside the name, and a newer one when the Mac has it, so two Macs on different ones are told apart */}
                {/* Just moved to a newer version: "Codopus updated" in blue, then the new version, for the moment */}
                {updated ? (
                  nameLine(ui, updated)
                ) : (
                  <Box key="head-name" flexDirection="row" gap={1} minWidth={0}>
                    <Box flexShrink={0}>
                      <Text bold>Codopus</Text>
                    </Box>
                    {/* The Mac has a newer copy than this chat runs, and none newer is offered: said beside the version */}
                    {versions.version ? (
                      <Text key="head-version" dimColor wrap="truncate-end">{`v${versions.version}${versions.isWaiting && !isPastReady(notice, versions.installed) ? ` · v${versions.installed} ready: /reload-plugins` : ''}`}</Text>
                    ) : null}
                  </Box>
                )}
                {/* (what waits is amber, what was delivered is its own blue, on the one line) */}
                <Box flexDirection="row" minWidth={0}>
                  {headLine(head).length > deliveredSaid(head).length + interruptedSaid(head).length ? (
                    <Box flexShrink={1} minWidth={0}>
                      <Text dimColor={!head.asks} color={head.asks ? NEEDS : undefined} wrap={e.surface === 'terminal' ? 'wrap' : 'truncate-end'}>{headLine(head).slice(0, headLine(head).length - deliveredSaid(head).length - interruptedSaid(head).length)}</Text>
                    </Box>
                  ) : null}
                  {head.delivered ? <Box flexShrink={0}><Text color={DELIVERED} dimColor={false}>{deliveredSaid(head)}</Text></Box> : null}
                  {head.interrupted ? <Box flexShrink={0}><Text color={CUT} dimColor={false}>{interruptedSaid(head)}</Text></Box> : null}
                </Box>
                {isInline ? null : <Text dimColor wrap="truncate-end">{chat.tokens > 0 && chat.window ? `This chat is ${fill(chat.tokens, chat.window)}` : chat.tokens > 0 ? 'This chat has started' : 'This chat has just begun'}</Text>}
              </Box>
            </Box>
            {outCard}
            {/* Wrapped rows keep the same gap as the buttons beside each other; a terminal's gap would be a whole blank line, so it has none */}
            <Box key="head-buttons" flexDirection="row" flexWrap="wrap" columnGap={isKeyed ? 2 : 1} rowGap={e.surface === 'terminal' ? 0 : 1}>
              {progressButton($, ui, isKeyed)}
              {configButton($, ui, isKeyed)}
              {aboutButton($, ui, isKeyed)}
              {feedbackButton($, ui, isKeyed)}
              {isInline && !e.props.isFocused ? <Text key="head-keys-short" dimColor>ctrl+x then Tab to use the keys</Text> : null}
            </Box>
            {/* The terminal reaches a pane from the keys only after ctrl+x Tab, which nothing else tells; once it holds them each
                button above answers its first letter */}
            {e.surface === 'terminal' && (e.props.isFocused || !isInline) ? (
              <Text key="head-keys" dimColor wrap="wrap">
                {!e.props.isFocused ? 'ctrl+x then Tab to use the keys' : [...own, ...elsewhere].some(one => one.ask) ? 'What you type goes in the reply box · Tab leaves it for the keys shown · Esc: back to the chat' : 'Esc: back to the chat'}
              </Text>
            ) : null}
          </Box>
        ) : null}
        {!alone ? tasksBar(ui, tasksCounts(), e.surface, tasksActs, stageColor) : null}
        {!alone ? drawTop() : null}
        {/* What was pressed on a block that belonged to no task, in one grey line where it was */}
        {!alone ? loosePressedShown(at).map((one, n) => (
          <Box key={`pressed-loose-${n}`} paddingX={2} flexShrink={0}>
            <Text dimColor wrap="wrap">{one.text}</Text>
          </Box>
        )) : null}
        {!alone ? afarPart(ui) : null}
        {!alone && isWelcomeOpen ? welcomeCard($, ui) : null}
        {alone
          ? big(alone, talked?.lines)
          : [
              // This chat's work first, named as this chat's once another chat's is shown, in the order it began; what waits on the
              // person is above, at the top. Beside other Macs' chats it is named with nothing running too, and every chat says which Mac it is on
              ...(listedChats.length && (restHere.length || restFlows.length) ? [chatHead('this', 'This chat', selfName() ? `on ${selfName()}` : '')] : []),
              // What was delivered comes first, the newest on top, each in that place through its green moment once marked done; then
              // the rest, each in the place it began in (19 Nov, the person: "All of the delivered things go on top. The working
              // ones go underneath it. Needs you goes even above them")
              ...[...restHere.filter(one => shows(one) && !plans?.ids.has(one.id)).map(one => (isHandedIn(one) ? { rank: 0, at: -one.endedAt, card: () => small(one) } : { rank: 1, at: begun(one), card: () => small(one) })), ...restFlows.filter(f => taskShows(f.status === 'working' ? 1 : 0, f.title)).map(f => ({ rank: 1, at: f.startedAt, card: () => flowSmall(f) }))].sort((a, b) => a.rank - b.rank || a.at - b.at).map(one => one.card()),
              // Then each plan with tasks up, its line over their cards (plans.tsx): what waits first, then what was delivered, the
              // newest on top, then the rest, so a task changing stage moves only within its plan (4 Dec, the person: "if a task is
              // delivered inside of a plan, it should just go on top of that plan. Or if it's waiting for you ... at the top of the plan
              // rather than at the top of the whole panel")
              ...(plans?.live ?? []).flatMap(g => (cards => (cards.length ? [g.head, ...cards.map(small)] : []))([...askCards, ...restHere].filter(one => g.ids.has(one.id) && shows(one)).sort((a, b) => planRank(a) - planRank(b) || b.endedAt - a.endedAt))),
              // Then each other chat under its name, with what is left of it once its asks are at the top
              ...listedChats.flatMap(c => {
                // (what was delivered first there too, the newest on top)
                const handedIn = (one: Todo) => stageOf(shownOf(c), one) === 'delivered'
                const cards = shownOf(c).filter(one => !isUp(one) && shows(one)).sort((a, b) => Number(handedIn(b)) - Number(handedIn(a)) || (handedIn(a) ? b.endedAt - a.endedAt : begun(a) - begun(b)))
                return cards.length ? [chatHead(`${c.host}-${c.chat}`, chatName(c), chatSide(c, selfName()), c), ...cards.map(one => small(one))] : []
              }),
            ]}
        {plans?.node}
        {!alone ? finishedPart() : null}
      </Box>
    )
    }
    // The app throws away whole a drawing past its limits, and the tab then says "Nothing to show yet" (drawingFits): a Details
    // tab too big for it is drawn again with less in it, its ended commands folded and fewer lines of its conversation, until it fits
    // (from one step lighter than it last needed, so a tab that needs less is drawn with less at once and one that shrank gets more)
    // The list the same: its lines cut to what a panel beside the chat holds, then each card's helpers and commands one row, then
    // what each card made left to its Details. The list, drawn often, keeps how much less it needed on the same width for a minute
    const last = paneSqueezed.get(paneId) ?? 0
    const tried = lessTried.get(paneId)
    const isLessKept = paneId === LIST && last > 0 && tried?.columns === e.props.bodyColumns && heldAt - tried.at < LESS_RETRY
    if (paneId === LIST && !isLessKept) lessTried.set(paneId, { columns: e.props.bodyColumns, at: heldAt })
    let squeeze = isLessKept ? last : Math.max(0, last - 1)
    let drawing = await drawFor(squeeze)
    await ticked
    const tooBig = drawingFits(drawing) ? undefined : drawing
    while ((paneId === LIST || paneId.startsWith(WORK_PANE)) && !drawingFits(drawing) && squeeze < SQUEEZE_MOST) ((doneDrawn.length = 0), (drawnOrder.length = 0), (drawing = await drawFor((squeeze += 1))))
    if (last !== squeeze) (paneSqueezed.set(paneId, squeeze), void log($, `tab ${paneId} drawn with less in it (${squeeze} of ${SQUEEZE_MOST}) to fit what the app draws${tooBig ? ` (whole: ${sizeSaid(tooBig)}, ${e.props.bodyColumns} columns wide)` : ''}`))
    // A click begun while this drawing was made: the drawing on screen is given instead, so the buttons under the pointer stay the
    // ones the engine holds, and this one is made again once the click is over (holdForPress)
    const newestMade = paneNewest.get(paneLine)
    if (newestMade?.key === place && paneId === LIST && isPressHeld(await nowOf($))) return ((isPressMissed = true), newestMade.drawing as Awaited<ReturnType<typeof next>>)
    // Overtaken by a newer drawing that is already made: not kept, and the newer one is given in its place
    if ((shownKept.get(paneLine) ?? 0) > askedNo && newestMade) return newestMade.drawing as Awaited<ReturnType<typeof next>>
    shownKept.set(paneLine, askedNo)
    shownSigns.set(shownKey, sign)
    shownAts.set(shownKey, heldAt)
    heldDrawings.set(heldKey, { shape, content, at: heldAt, fresh: freshness, drawing })
    if (paneId.startsWith(WORK_PANE)) {
      const id = (await drawnCards($, lit)).find(one => workPaneOf(one.id) === paneId && canChange(asPressed(one)))?.id
      if (id) paneBoxHeld.set(`${paneId}|${e.surface}`, { id, shape: paneBoxShape(id), drawing })
      else paneBoxHeld.delete(`${paneId}|${e.surface}`)
    }
    paneNewest.set(paneLine, { key: place, drawing })
    drawnPanes.set(paneId, { shape, content, at: heldAt, side: sideSign() })
    isMade = true
    // (the files where updating stands was just read from stay watched while that is kept: upKept)
    if (paneId === LIST && upMade) ((upMade = false), (upFiles = new Map([...drawnFiles].filter(([path]) => !path.includes('/reports/')))))
    // (from when it is made, not begun: a drawing that took seconds, as right after an update, would otherwise show a moment half over)
    if (doneDrawn.length) {
      const madeAt = await nowOf($)
      for (const one of doneDrawn) beginDoneMoment($, one, madeAt)
    }
    if (paneId === LIST) placeBack($, e.surface, [...new Set(drawnOrder)], await nowOf($))
    return drawing
    } finally {
      // (a drawing given again from heldDrawings, or one that threw, counts as none made)
      freshEnds($, place, isMade ? { at: heldAt, ms: drawnFor(madeFrom), fresh: freshness } : undefined, began)
    }
    } finally {
      if (paneId === LIST) listDrawing -= 1
    }
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

}



