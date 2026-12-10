// The /codopus (and /claudopus) and /servers commands, and the panel's focus and close

const panelOpened = async ($: EngineInterface) => {
  const opened = await showPanel($)
  return { text: opened.isPlaced ? 'Codopus opened its panel.' : nowhere('Codopus') }
}

// A task's screen the person left at its end follows its end, asked once their scrolling has settled there (FOLLOW_SETTLED after its
// last move), and once only until they move off it: asked in reply to each move, 50 ms after it, it landed while the wheel or the
// trackpad still moved, and the app put the window back to the end under the person's hand and up again (10 Dec, the person: "it
// springs me up", "it jitters up and down randomly"). A task that has ended grows no more, so its screen keeps to nothing
const FOLLOW_SETTLED = 600
const paneFollows = new Set<string>()
const paneScrolledAt = new Map<string, number>()
const followSettled = async ($: EngineInterface, pane: string, isEnd: boolean, at: number) => {
  paneScrolledAt.set(pane, at)
  if (!isEnd) return void paneFollows.delete(pane)
  if (paneFollows.has(pane)) return
  $.clock.after(FOLLOW_SETTLED, () => void (async () => {
    if (paneScrolledAt.get(pane) !== at || paneFollows.has(pane)) return
    const work = (await ownCards($)).find(one => workPaneOf(one.id) === pane && !one.chat)
    if (work?.status !== 'working') return
    paneFollows.add(pane)
    // (said in the log, so a screen that moved by itself shows whether Codopus moved it)
    void log($, `task screen ${pane} keeps to its end: the person left it there`)
    const r = await $.ui.scroll({ in: pane, to: 'end' }).catch(err => ({ deny: String(err) }))
    if (r.deny) paneFollows.delete(pane)
  })().catch(() => undefined))
}

const commandHooks = (on: On) => {

  on('command.run', { command: 'codopus' }, async $ => panelOpened($))
  // and by its name before Codopus, which people still type
  on('command.run', { command: 'claudopus' }, async $ => panelOpened($))

  // A box the person moves the focus into holds the panel's drawing, so nothing is drawn under them as they start typing; the focus
  // moved by them anywhere else, or out of the pane, lets it go
  on('ui.focus', async ($, e, next) => {
    const pressesAt = pressNo
    // The bar holds its drawing for as long as its reply box has the cursor (band.tsx), however the cursor came there first: by the
    // person's click in the box, as the box takes it when they click into the bar (autoFocus), or by the mod's own call. After that
    // only the person's own focus renews it (and each letter): the app may give the box the cursor again each time it builds it
    // anew, and each redraw would renew the hold that puts redraws off (asking.tsx, isBoxHeld)
    const isInBarBox = e.plugin === 'codopus' && isBarBox(e.element)
    if (isInBarBox && (e.origin.kind === 'person' || barBoxAt === 0)) barBoxAt = await nowOf($)
    // and a Details tab its message box (messageBox), the same way
    const isInPaneBox = e.plugin === 'codopus' && isPaneBox(e.element)
    if (isInPaneBox && (e.origin.kind === 'person' || paneBoxAt === 0)) ((paneBoxAt = await nowOf($)), (paneBoxIn = e.requestId ?? ''))
    if (e.origin.kind === 'person' && (e.plugin === 'codopus' || e.plugin === undefined)) {
      // A task's screen clicked in is in use; a click on its plain text may begin a selection (textHeld)
      if (e.requestId?.startsWith(WORK_PANE)) {
        const at = await nowOf($)
        paneUsedAt.set(e.requestId, at)
        if (e.element === undefined) textHeld($, at)
        else paneTextAt = 0
      }
      // A press begins with the focus moving onto the button: from then the panel holds still for it (engage)
      if (e.plugin === 'codopus' && e.requestId === LIST && typeof e.element === 'string') keepPlace(e.element, await nowOf($))
      if (e.plugin === 'codopus') await engage($)
      // A button the person put the focus on holds the panel's drawing until it is pressed (PRESS_HOLD)
      if (e.plugin === 'codopus' && isTypedBox(e.element)) holdTimes($)
      else freeTimes($)
      // after the let-go above, whose own drawing would end the hold
      // and so does a button of the bar above the prompt on the desktop, which is redrawn as often (band.tsx)
      const isBarButton = e.plugin === 'codopus' && e.component === 'AbovePrompt' && barIds.get('desktop') === e.requestId && !isBarBox(e.element)
      // and a button of a tab of the mod's on the desktop, such as Settings' Reset, which every drawing of the panel draws again too
      const isTabButton = e.plugin === 'codopus' && heldTabs.has(e.requestId ?? '') && !isTypedBox(e.element)
      if ((e.plugin === 'codopus' && e.requestId === LIST && listSurface === 'desktop' && !isTypedBox(e.element)) || isBarButton || isTabButton) pressesAt === pressNo && (await holdForPress($))
      // (a button of the chat's own lines, such as a question's Allow: its line is given as it is on screen while the click lands)
      else ((pressFrom = 0), e.plugin === 'codopus' && !isTypedBox(e.element) && pressBegins($))
      if (!isInBarBox) barBoxAt = 0
      if (!isInPaneBox) paneBoxAt = 0
    }
    return next(e)
  })
  // The person scrolling the panel or a Details tab is using it: what moves on its own waits (engage)
  on('ui.scroll', async ($, e, next) => {
    if (e.origin.kind === 'person' && e.requestId === LIST && Math.abs(e.by ?? 0) <= 8) keptPlace.clear()
    if (e.origin.kind === 'person' && (e.requestId === LIST || e.requestId.startsWith(WORK_PANE) || e.requestId.startsWith(FLOW_PANE))) await engage($)
    // A working task's screen left at its end keeps to the end as its chat grows, as a chat does, until the person moves it again
    if (e.origin.kind === 'person' && e.requestId.startsWith(WORK_PANE)) {
      const at = await nowOf($)
      paneUsedAt.set(e.requestId, at)
      if (isTextHeld(at)) textHeld($, at)
      boxLetGo($, e.requestId, e.offset, e.contentRows, e.bodyRows)
      await followSettled($, e.requestId, e.offset >= e.contentRows - e.bodyRows, at)
    }
    // Every move is let through as it comes. The app's own moves back to a box that holds the cursor in a pane arrive here as the
    // person's, already drawn: refusing them only undid each one a moment later, a bounce worse than the pull (0.2.135, taken out).
    // The reply box is drawn in the bar above the prompt instead, where there is nothing to pull (asking.tsx, repliesInBar)
    return next(e)
  }).catch(($, e, next) => next(e))
  // A pick of the person's in the mod's panes is their own move, as a press is (tabHooks): the drawing is let go before it acts
  on('ui.select', { plugin: 'codopus' }, async ($, e, next) => (freeTimes($), next(e)))
  // Closed by the person's own hand, it closes in every chat and stays closed until asked for; a close of the mod's own is no choice
  on('ui.close', async ($, e, next) => {
    const r = await next(e)
    // The list closed, by anyone: nothing of where it stood is kept, so the line above the prompt no longer points into it
    // and where what waited stood at its top: opened again, it is put together afresh
    if (e.id === LIST) (listOffsets.clear(), topPlaces.clear(), drawAgain($))
    // (a task's screen opened again starts where the app puts it, keeping to nothing)
    if (e.id.startsWith(WORK_PANE)) (paneFollows.delete(e.id), paneScrolledAt.delete(e.id))
    if (e.id === LIST && e.origin.kind === 'person' && dir) await choosePanel($, false)
    // Every close of the list that comes here is said in the log with who closed it, so a panel that seemed to close by itself can be traced
    if (e.id === LIST && dir) await log($, `panel closed in chat ${(await read($, me)).id || 'unknown'} by ${e.origin.kind === 'person' ? "the person's close (every chat follows it)" : `Codopus's own call (${e.origin.kind})`}`)
    return r
  })

  on('command.run', { command: 'servers' }, async $ => {
    await scanServers($).catch(err => log($, `servers not read: ${String(err)}`))
    const opened = await $.ui.open({ id: PANE, title: PANE_TITLE })

    return { text: opened.isPlaced ? 'Codopus opened the Servers panel.'
 : nowhere('Servers') }
  })

}

