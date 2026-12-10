// The panel's recorder: what happens in the real panel, written to a file, for finding faults only the app shows (the panel
// thrown to its end while the person types, 15 Nov). Off unless the file record-panel.on is in the memory folder; then each chat
// that loads the mod writes, for RECORD_FOR, one line per event to panel-record/<chat>-<start>.jsonl and removes the switch:
// every drawing of the panel and what asked for it, where its window stood, which element holds the focus, the cards in their
// order, scrolls and who asked for them, presses, and the person's typing as a count by box. Never a value typed into a box:
// an input's text, a reply's, a key's, is not read, and an element's key is kept only in the mod's own shape of keys
const RECORD_FOR = 180_000
const RECORD_SWITCH = 'record-panel.on'
const RECORD_FRESH = 60_000
let recording: { path: string; until: number; lines: string[]; written: number; started: number } | undefined
let recordLooked = 0
let typedCount = new Map<string, number>()
// Whether to record now: the switch is looked for at most every 2 s; found, recording starts and the switch goes
const isRecording = async ($: EngineInterface) => {
  const at = await nowOf($)
  if (recording) {
    if (at < recording.until) return true
    recording.lines.push(JSON.stringify({ t: at - recording.started, ev: 'runs', times: [...runTimes].map(([name, [n, ms]]) => [name, n, Math.round(ms)]).sort((a, b) => Number(b[2]) - Number(a[2])) }))
    runTimes.clear()
    await recordFlush($)
    recording = undefined
    return false
  }
  if (!dir || at - recordLooked < 2000) return false
  recordLooked = at
  // The switch is looked for beside what asked, never before it: every drawing, press and focus of the panel passes here, and this
  // trip to the engine, made once in two seconds by whichever came first, held a click's focus back until after its press, whose
  // own drawing was then given as the panel was (2 Dec, traced: a filter's press shown two seconds late)
  void (async () => {
    const on = `${dir}/${RECORD_SWITCH}`
    const stat = await $.fs.stat(on).catch(() => undefined)
    if (!stat) return
    // A switch left from long ago, its removal failed or its chat gone, starts nothing: it goes
    if (at - stat.mtimeMs > RECORD_FRESH) return void (await runOn($, ['rm', '-f', on]).catch(() => undefined))
    const chat = (await $.session.id().catch(() => '')).slice(0, 8) || 'chat'
    recording = { path: `${dir}/panel-record/${chat}-${new Date(at).toISOString().replace(/[:.]/g, '-')}.jsonl`, until: at + RECORD_FOR, lines: [], written: 0, started: at }
    typedCount = new Map()
    // The switch stays for the other chats to see for a few seconds, then goes, so a recording never runs on by itself
    $.clock.after(6000, () => void runOn($, ['rm', '-f', on]).catch(() => undefined))
    const manifest = await readOr($, `${pluginRoot($)}/.claude-plugin/plugin.json`)
    const flushing = () => $.clock.after(2000, () => void (recording ? recordFlush($).then(() => (recording && ((void isRecording($)), flushing()))) : undefined))
    flushing()
    await recordLine($, { ev: 'start', version: /"version": *"([^"]+)"/.exec(manifest)?.[1] ?? '', root: pluginRoot($).split('/').slice(-3).join('/') })
  })().catch(() => undefined)
  return false
}
// One event, with its time from the start
const recordLine = async ($: EngineInterface, event: Record<string, unknown>) => {
  if (!recording) return
  recording.lines.push(JSON.stringify({ t: (await nowOf($)) - recording.started, ...event }))
  if (recording.lines.length - recording.written > 40) await recordFlush($)
}
const recordFlush = async ($: EngineInterface) => {
  if (!recording || recording.written === recording.lines.length) return
  recording.written = recording.lines.length
  await $.fs.write(recording.path, `${recording.lines.join('\n')}\n`).catch(() => undefined)
}
// An event, when recording: called from the mod's own redraws and scrolls with what asked for it
const recordEvent = ($: EngineInterface, ev: string, extra: Record<string, unknown> = {}) => {
  if (!recording) return
  const from = extra.from ?? callerOf()
  void $.clock.now().then(at => void (recording && at < recording.until && recordLine($, { ev, ...extra, from })))
}
// (keyShown, callerOf and drawingShape, which touch nothing of the engine, are in hooks/record.ts)
const recordDrawn = new Map<string, unknown>()
const lastSign = new Map<string, string>()
const recorderHooks = (on: On) => {
  // The bar above the prompt, where the reply box is drawn: each drawing, whether it was the one held, and the boxes in it
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!(await isRecording($))) return next(e)
    const began = await nowOf($)
    const r = await next(e)
    const isSame = recordDrawn.get('bar') === r
    recordDrawn.set('bar', r)
    const shape = drawingShape(r)
    await recordLine($, { ev: 'render', component: e.component, id: e.requestId, surface: e.surface, offset: e.props.scroll.offset, rows: e.props.scroll.bodyRows, collapsed: e.props.isCollapsed, ms: (await nowOf($)) - began, held: isSame, typing: isTyping, nodes: shape.nodes, inputs: shape.inputs, sign: shape.sign })
    return r
  })
  on('ui.scroll', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (await isRecording($)) await recordLine($, { ev: 'scroll', id: e.requestId, site: 'bar', origin: e.origin.kind === 'plugin' ? `plugin:${e.origin.name}` : e.origin.kind, by: e.by, to: e.offset, rows: e.bodyRows, content: e.contentRows })
    return next(e)
  })
  on('ui.input', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (await isRecording($)) {
      const key = keyShown(e.element) ?? ''
      typedCount.set(key, (typedCount.get(key) ?? 0) + 1)
      await recordLine($, { ev: 'input', id: e.requestId, site: 'bar', element: key, kind: e.kind, count: typedCount.get(key) })
    }
    return next(e)
  })
  on('ui.press', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!(await isRecording($))) return next(e)
    await recordLine($, { ev: 'press', id: e.requestId, site: 'bar', element: keyShown(e.element) })
    const r = await next(e)
    await recordLine($, { ev: 'pressed', site: 'bar', element: keyShown(r.element) })
    return r
  })
  on('ui.render', { component: 'Pane', requestId: LIST }, async ($, e, next) => {
    if (!(await isRecording($))) return next(e)
    const id = e.requestId ?? ''
    const began = await nowOf($)
    const r = await next(e)
    const props = e.props as { scroll?: { offset: number; bodyRows: number }; isFocused?: boolean; placement?: string; bodyColumns?: number }
    const isSame = recordDrawn.get(id) === r
    recordDrawn.set(id, r)
    const shape = e.component === 'Pane' ? drawingShape(r) : undefined
    const moved = shape && lastSign.get(id) !== shape.sign
    if (shape) lastSign.set(id, shape.sign)
    await recordLine($, {
      ev: 'render', component: e.component, id, surface: e.surface, offset: props.scroll?.offset, rows: props.scroll?.bodyRows, cols: props.bodyColumns, focused: props.isFocused,
      placement: props.placement, ms: (await nowOf($)) - began, held: isSame, typing: isTyping, nodes: shape?.nodes, inputs: shape?.inputs, sign: shape?.sign, keys: moved ? shape?.keys : undefined,
    })
    return r
  })
  // (and a task's screen's, whose window the person, the app and the mod each move: who moved it shows a jump's cause, 10 Dec)
  on('ui.scroll', { component: 'Pane' }, async ($, e, next) => {
    if ((e.requestId === LIST || e.requestId.startsWith(WORK_PANE)) && (await isRecording($))) await recordLine($, { ev: 'scroll', id: e.requestId, origin: e.origin.kind === 'plugin' ? `plugin:${e.origin.name}` : e.origin.kind, by: e.by, to: e.offset, rows: e.bodyRows, content: e.contentRows })
    return next(e)
  })
  // Every site's focus moves, the panel's and the rest (a press that takes the focus out of the panel), and what came of each
  // (by site kind: the panel's own hook in commands.tsx is the one without a matcher, and the engine allows one)
  on('ui.focus', { component: 'Pane' }, async ($, e, next) => {
    if (!(await isRecording($))) return next(e)
    const r = await next(e)
    await recordLine($, { ev: 'focus', id: e.requestId, origin: e.origin.kind, plugin: e.plugin, element: keyShown(e.element), deny: r.deny !== undefined })
    return r
  })
  on('ui.focus', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!(await isRecording($))) return next(e)
    const r = await next(e)
    await recordLine($, { ev: 'focus', id: e.requestId, origin: e.origin.kind, plugin: e.plugin, element: keyShown(e.element), deny: r.deny !== undefined })
    return r
  })
  // Typing as a count by box: the value is never read
  on('ui.input', { requestId: LIST }, async ($, e, next) => {
    // A key box's typing is not recorded at all, not even as a count: a password's length is the password's
    if (!/^box-.*-field/.test(e.element) && (await isRecording($))) {
      const key = keyShown(e.element) ?? ''
      typedCount.set(key, (typedCount.get(key) ?? 0) + 1)
      await recordLine($, { ev: 'input', id: e.requestId, element: key, kind: e.kind, count: typedCount.get(key) })
    }
    return next(e)
  })
  // A press, and whether it reached its button: an element the drawing no longer holds runs nothing
  on('ui.press', { requestId: LIST }, async ($, e, next) => {
    if (!(await isRecording($))) return next(e)
    await recordLine($, { ev: 'press', id: e.requestId, element: keyShown(e.element) })
    const r = await next(e)
    await recordLine($, { ev: 'pressed', element: keyShown(r.element) })
    return r
  })
}
