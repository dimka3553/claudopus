// The mod's other tabs: Progress (with Stats and the leaderboard), Config, About, and a result in a tab of its own

// A result's page's large pictures: its first (glancePic) and up to PICTURES_LARGE others, each made for its share (pageShare)
const reportLarges = async ($: EngineInterface, r: Report, g: Glance | undefined, words: number, surface: string) => {
  const first = g?.see.map(fileName).find(name => r.files.some(one => fileName(one) === name)) ?? ''
  const others = surface === 'terminal' ? [] : r.files.filter(one => (RASTER.test(one) || /\.svg$/i.test(one)) && isInside(one) && fileName(one) !== first).slice(0, PICTURES_LARGE)
  const count = (g?.see.length ? 1 : 0) + others.length
  const most = pageShare(words, count, pageLess.get(r.id) ?? 0)
  const pic = g && most ? await glancePic($, g, r, most) : undefined
  const more: NonNullable<GlancePic>[] = []
  for (const kept of most ? others.filter(one => !(pic && fileName(one) === pic.alt)) : []) {
    const at = `${reportPath(r)}/${kept}`
    const stat = await $.fs.stat(at).catch(() => undefined)
    const large = stat?.kind === 'file' ? largeOf($, at, `${at}:${stat.mtimeMs}:${stat.size}`, most) : undefined
    if (large) more.push({ bands: large.bands, alt: fileName(kept), path: at })
  }
  return { pic, more, count }
}
// A result's page opens whole, its large pictures made first: each arrived under the person, the page built anew (11 Dec)
const wholeOf = async ($: EngineInterface, r: Report, kept: Report[]) => {
  const isNewest = Boolean(r.agent) && !kept.some(one => one.agent === r.agent && one.at > r.at)
  return { isNewest, whole: isNewest && kept.some(one => one.agent === r.agent && one.id !== r.id) ? (await readOr($, wholePath(r))).trim() : '' }
}
const reportWhole = async ($: EngineInterface, r: Report) => {
  const text = await readOr($, `${reportPath(r)}/report.md`)
  await reportLarges($, r, glanceOf(text), text.length + (await wholeOf($, r, await ownReports($))).whole.length, 'desktop')
  while (making.size) await Promise.all([...making.values()])
}
const tabHooks = (on: On) => {

  // In a chat the app runs on another Mac over ssh, every press that reaches the engine is one line in the log: which button, how long
  // since the panel was last drawn, and the tabs as the engine lists them, so a press that did nothing shows whether it arrived at all
  on('ui.press', async ($, e, next) => {
    pressNo += 1
    if (isRunFromAfar && e.plugin === 'codopus') await log($, `press ${e.element} in ${e.requestId} (${e.surface})`)
    // In every other chat a press that reached its button is one line too, written beside the press and never waited for. The engine
    // runs this hook only for a button it still holds; a press on a button a newer drawing replaced is dropped before it, and is in
    // the app's own log instead ("ui_press not handled"), so the two logs together say what share of the person's clicks land
    else if (e.plugin === 'codopus') void log($, `press landed: ${keyShown(e.element) ?? ''} in ${keyShown(e.requestId) ?? ''} (${e.surface})`)
    // In the terminal a tab the press opens or closes is opened or closed here, by this hook's handle (tabmoves.ts)
    // A press is the person's own move: a panel held while they type is let go before the press acts, so what it does shows
    if (e.plugin === 'codopus') ((pressFrom = 0), (pressedAt = await nowOf($)), (quietUntil = Date.now() + PRESS_QUIET), freeTimes($), (freshness += 1), await engage($))
    const isTerminal = e.plugin === 'codopus' && e.surface === 'terminal'
    if (isTerminal) tabMoves.begin()
    let r: Awaited<ReturnType<typeof next>>
    const isUpdates = e.plugin === 'codopus' && e.element.startsWith('update-')
    if (isUpdates) upMoved()
    try {
      r = await next(e)
    } finally {
      if (isUpdates) upMoved()
      if (isTerminal) await tabMoves.finish(move => runTabMove($, move), ms => $.clock.sleep(ms))
    }
    // An answer the press gave to a task that is not at a step is sent to it from here, inside the press's own hook (sendWakes)
    if (e.plugin === 'codopus' && (answersOnWay.size || wakes.length)) await sendWakes($, true).catch(err => log($, `answer not sent: ${String(err)}`))
    if (heldSends.length) await sendHeld($).catch(err => log($, `message not sent: ${String(err)}`))
    // (every pane is asked for again once its handler is done; the press's answer itself carries its own pane drawn after it, so the
    // button spins until what it did shows: firstOrShown)
    if (isTimed && e.plugin === 'codopus' && e.surface === 'desktop' && (e.requestId === LIST || e.component === 'AbovePrompt')) void drawFresh($, true)
    return r
  })
  // and so does a reply typed in a card's box
  on('ui.input', async ($, e, next) => {
    const r = await next(e)
    if (e.plugin !== 'codopus' || e.kind !== 'submit') return r
    // Two replies to ended work went from the timer with no sign of why: each submit says here what it found on its way
    void log($, `reply submitted: ${answersOnWay.size} answer(s) and ${wakes.length} wake(s) on the way`)
    if (answersOnWay.size || wakes.length) await sendWakes($, true).catch(err => log($, `reply not sent: ${String(err)}`))
    if (heldSends.length) await sendHeld($).catch(err => log($, `message not sent: ${String(err)}`))
    return r
  })

  // Plans, in a pane of its own: every plan, or one opened with its to-dos

  // Progress, in a pane of its own, with Stats and the leaderboard behind the switch at its top. Its own page: the goals' rings, the
  // areas, and an area opened, drawn again when the progress folder changes. Stats: drawn at once from the figures last added up, while
  // Claude's records are looked at again at most once a minute. The leaderboard: the board's top 10, and joining it, or your place on it
  on('ui.render', { component: 'Pane', requestId: PROGRESS_PANE }, async ($, e) => {
    const ui = uiOf($, e)
    const px = e.props.bodyColumns * 7.4 - 32
    if (progressShows === 'progress') return progressTab($, ui, Math.max(300, Math.floor(px)), e.props.scroll.bodyRows)
    if (progressShows === 'stats') void statsRead($, statsShown.scope).catch(() => undefined)
    else {
      if (!boardNow.isBusy) await boardLoad($).catch(() => undefined)
      void readBoard($).catch(() => undefined)
    }
    return (
      <ui.Box flexDirection="column" gap={1} minHeight={e.props.scroll.bodyRows}>
        {showsSwitch(ui, progressShows, one => showProgress($, one))}
        {progressShows === 'stats' ? statsView(() => drawAgain($), ui, scope => void statsRead($, scope).catch(() => undefined), e.surface, px) : boardView(ui, boardShown($), e.surface)}
      </ui.Box>
    )
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

  // About, in a pane of its own
  on('ui.render', { component: 'Pane', requestId: CONFIG_PANE }, async ($, e) => {
    const ui = uiOf($, e)
    return (
      <ui.Box flexDirection="column" gap={1} minHeight={e.props.scroll.bodyRows}>
        {configView(ui, { ...(await configShown($)), updateBox: updateCheck.isChecking ? null : await configUpdateBox($, ui) }, configActs($), band, presses, dir)}
      </ui.Box>
    )
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

  on('ui.render', { component: 'Pane', requestId: ABOUT_PANE }, async ($, e) => {
    const { Box } = uiOf($, e)
    return (
      <Box flexDirection="column" gap={1} minHeight={e.props.scroll.bodyRows}>
        {await aboutView($, uiOf($, e), e.surface)}
      </Box>
    )
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

  on('ui.render', { component: 'Pane', requestId: FEEDBACK_PANE }, async ($, e) => {
    const { Box } = uiOf($, e)
    return <Box flexDirection="column" minHeight={e.props.scroll.bodyRows}>{await feedbackTab($, uiOf($, e), e.surface)}</Box>
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))
  // The changelog, in a pane of its own
  on('ui.render', { component: 'Pane', requestId: CHANGELOG_PANE }, async ($, e) => {
    const { Box } = uiOf($, e)
    return (
      <Box flexDirection="column" gap={1} minHeight={e.props.scroll.bodyRows}>
        {await changelogView($, uiOf($, e), e.surface)}
      </Box>
    )
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

  // A picture opened large, in a chat the app runs on another Mac over ssh
  on('ui.render', { component: 'Pane', requestId: PICTURE_PANE }, async ($, e) => {
    const { Box } = uiOf($, e)
    return (
      <Box flexDirection="column" gap={1} minHeight={e.props.scroll.bodyRows}>
        {await pictureView($, e)}
      </Box>
    )
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

  // A command's log, a pane of its own named after the command
  on('ui.render', { component: 'Pane' }, async ($, e, next) => {
    if (!e.requestId?.startsWith(LOG_PANE)) return next(e)
    return logView($, uiOf($, e), e.requestId)
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

  // A plan, or one task of it, a pane of its own named after it
  on('ui.render', { component: 'Pane' }, async ($, e, next) => {
    if (!e.requestId?.startsWith(PLAN_PANE)) return next(e)
    return planTab($, uiOf($, e), e as never)
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

  // What changed in a file a task changed, a pane of its own named after the file
  on('ui.render', { component: 'Pane' }, async ($, e, next) => {
    if (!e.requestId?.startsWith(DIFF_PANE)) return next(e)
    return diffView($, uiOf($, e), e.requestId)
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

  // A report opened as a pane of its own, named after it
  on('ui.render', { component: 'Pane' }, async ($, e, next) => {
    if (!e.requestId?.startsWith('report-')) return next(e)
    const { Box, Text } = uiOf($, e)
    // Drawn again when the list is written: its mark is read, and the list taken from the copy kept here
    await read($, reportsMark)
    const kept = await ownReports($)
    const listed = kept.find(one => paneOf(one) === e.requestId)
    if (!listed) return <Text dimColor>This result is no longer available.</Text>
    // Its text is kept while it is among the newest drawn; what a task's result found is read from that text, as the finding is now found
    const text = heldIn(reportText, listed.id, reportText.get(listed.id) ?? (await readOr($, `${reportPath(listed)}/report.md`)), TEXTS_HELD)
    const r = listed.agent ? { ...listed, gist: heldIn(gists, listed.id, gists.get(listed.id) ?? (gistOf(text, listed.title) || listed.gist || ''), TEXTS_HELD) } : listed
    const at = Math.min(Math.max(0, pictureAt.get(paneOf(r)) ?? 0), Math.max(0, r.files.length - 1))
    const file = r.files[at] ?? ''
    // A result that opens with its answer draws its first picture large at its top, and its task's card says whether it asks for the
    // go-ahead to push now. Under In full no small copy is drawn beside the large one, so the drawing stays within what the app takes
    const g = e.surface === 'terminal' ? undefined : glanceOf(text)
    // The report of its whole task, on the page of that task's newest report; and its other pictures, drawn large as its first is
    const { isNewest, whole } = await wholeOf($, r, kept)
    // (a newest report kept before these were written has none: it is written now, once, and the page drawn again with it)
    if (isNewest && !whole && kept.some(one => one.agent === r.agent && one.id !== r.id) && !wholeAsked.has(r.id)) {
      wholeAsked.add(r.id)
      const first = kept.filter(one => one.agent === r.agent).sort((a, b) => a.at - b.at)[0]
      void wholeSoon($, { id: r.agent ?? '', title: r.title, words: first?.asked ?? '' } as Todo, r.id).catch(err => log($, `report of the whole task ${r.agent} not written: ${String(err)}`))
    }
    const { pic, more, count } = await reportLarges($, r, g, text.length + whole.length, e.surface)
    const card = g && r.agent ? (await read($, todos)).find(one => one.id === r.agent) : undefined
    const picture = e.surface === 'terminal' || pic ? null : RASTER.test(file) ? await thumbOf($, thumbPath(r, file)) : /\.svg$/i.test(file) ? await svgOf($, `${reportPath(r)}/${file}`) : null
    const now = await nowOf($)
    const made = e.surface === 'terminal' ? { made: [] } : madeOfReport($, r, text)
    const page = (glance: { pic?: GlancePic; more: NonNullable<GlancePic>[] }) => (
      <Box flexDirection="column" gap={1} minHeight={e.props.scroll.bodyRows}>
        {reportShown($, uiOf($, e), r, text || 'This result has no text.', kept, now, at, picture, e.props.scroll.bodyRows, made, e.surface, { ...glance, card, whole })}
      </Box>
    )
    // A page that still holds more than the app draws (its words and tiles longer than guessed) is drawn now with its last pictures
    // left out, and its copies made smaller for the next drawing, so every report opens (9 Dec: a report of four large pictures,
    // over twice what the app draws, showed only that the tab couldn't be shown)
    let shown: { pic?: GlancePic; more: NonNullable<GlancePic>[] } = { pic, more }
    let drawing = page(shown)
    if (!drawingFits(drawing) && (pic || more.length)) {
      const less = Math.min(PAGE_SHARES.length - 1, (pageLess.get(r.id) ?? 0) + 1)
      pageLess.set(r.id, less)
      void log($, `report ${r.id} drawn with fewer pictures (${sizeSaid(drawing)})`)
      while (!drawingFits(drawing) && (shown.pic || shown.more.length)) ((shown = shown.more.length ? { pic: shown.pic, more: shown.more.slice(0, -1) } : { more: [] }), (drawing = page(shown)))
    }
    return drawing
  }).catch(($, e, next) => (next.called ? next(e) : tabFailed($, e, next.error)))

}


// ---- Tabs the app would leave saying "Nothing to show yet" ----

// The app asks a tab for its drawing once, as it shows it, and again only when told the drawing changed. One ask that comes back
// empty (the chat could not be reached that moment, or the drawing failed) leaves the tab empty until then, and a tab that reads
// nothing that changes, as Stats, About or a result, is never told. So each ask is noted, and a tab open but not asked for since it
// opened, since this code loaded, or since it came in front, is drawn again after 2, 6, 15 and 40 seconds until it is asked for. A
// redraw tells the app to ask every tab it shows, so it reaches one the engine has never drawn as well
const TAB_CHECKS = [2_000, 6_000, 15_000, 40_000]
const tabAsked = new Map<string, number>()
const tabFails = new Map<string, number[]>()
let tabInFront = ''
const noteTabAsked = async ($: EngineInterface, id: string | undefined) => {
  if (id) tabAsked.set(id, await nowOf($))
}
// `since`: how long before now an ask already counts, for a tab seen in front a moment after the app asked for it
const watchTabs = async ($: EngineInterface, ids: string[], why: string, since = 0) => {
  if (!ids.length) return
  const from = (await nowOf($)) - since
  for (const wait of TAB_CHECKS)
    $.clock.after(wait, async () => {
      const open = new Set((await $.ui.panes().catch(() => [])).map(pane => pane.id))
      const empty = ids.filter(id => open.has(id) && (tabAsked.get(id) ?? 0) < from)
      if (!empty.length) return
      drawAgain($)
      // (naming the chat: the app asks only the chat it shows, so after a reload every chat out of sight says so, and the one in sight should not)
      if (wait === TAB_CHECKS.at(-1)) await log($, `tab ${empty.join(', ')} not asked for in ${wait / 1000}s after ${why}${heldChat ? ` in chat ${heldChat}` : ''}: drawn again`)
    })
}
// As this code loads: the tab in front where the engine says which it is, else every tab open (a tab behind the others is never
// asked for, so it costs four redraws and no more)
const watchLoaded = async ($: EngineInterface) => {
  const panes = await $.ui.panes().catch(() => [])
  const shown = panes.filter(pane => pane.isShown)
  // the tab in front is watched here, not again by the first look each second
  tabInFront = shown[0]?.id ?? ''
  await watchTabs($, (shown.length ? shown : panes).map(pane => pane.id), 'this code loaded')
}
// Each second: a tab the person brought in front
const watchFront = async ($: EngineInterface) => {
  const ranFrom = runFrom()
  try {
  const front = (await $.ui.panes().catch(() => [])).find(pane => pane.isShown)?.id ?? ''
  if (front === tabInFront) return
  tabInFront = front
  if (front) await watchTabs($, [front], 'it came in front', 2_000)
  } finally {
    runTo('watchFront', ranFrom)
  }
}
// A tab whose drawing failed shows why, in place of nothing, and is asked for again in a few seconds: three times a minute at most
const tabFailed = async ($: EngineInterface, e: Parameters<EngineInterface['ui']['resolve']>[0] & { requestId?: string }, error: { kind: string; message?: string } | undefined) => {
  const id = e.requestId ?? ''
  const now = await nowOf($)
  const fails = [...(tabFails.get(id) ?? []).filter(at => now - at < 60_000), now]
  tabFails.set(id, fails)
  const why = error?.kind === 'timeout' ? 'It took too long.' : (error?.message ?? '').replace(/^\w*Error:\s*/, '') || 'No reason was given.'
  await log($, `tab ${id} not drawn (${error?.kind ?? 'unknown'}): ${why}`)
  const isAgain = fails.length < 3
  if (isAgain) await watchTabs($, [id], 'its drawing failed')
  const { Box, Button, Text } = uiOf($, e)
  return (
    <Box flexDirection="column" gap={1} paddingX={2} paddingY={1}>
      <Text bold>Codopus couldn't show this tab</Text>
      <Text dimColor wrap="wrap">{cut(why, 300)}</Text>
      <Text dimColor wrap="wrap">{isAgain ? 'Codopus tries again in a few seconds.' : 'It failed three times in a minute. Open it again to try once more.'}</Text>
      <Box flexDirection="row" gap={2} alignItems="flex-start">
        {id !== LIST ? <Button key={`failed-back-${presses}`} label="Back to the list" plain onPress={() => ((presses += 1), void front($, LIST, LIST_TITLE).catch(err => log($, `list not shown: ${String(err)}`)))} /> : null}
        <Button key={`failed-refresh-${presses}`} label="Refresh" plain onPress={() => void refreshPanel($).catch(err => log($, `panel not refreshed: ${String(err)}`))} />
      </Box>
    </Box>
  )
}
