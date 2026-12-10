// Feedback: the panel's Feedback button, the Feedback tab it opens, the task Gather evidence starts, the feedback tool that task hands
// its report to, and Submit, which alone sends (mods/codopus/hooks/feedback.tsx words and draws it all)

const feedbackPath = (id: string) => `${dir}/${FEEDBACK_DIR}/${id}.json`
const feedbacksRead = async ($: EngineInterface) => {
  const files = (await $.fs.list(`${dir}/${FEEDBACK_DIR}`).catch(() => [])).filter(one => one.kind === 'file' && one.name.endsWith('.json'))
  return (await Promise.all(files.map(async one => feedbackOf(await readOr($, `${dir}/${FEEDBACK_DIR}/${one.name}`))))).filter((one): one is Feedback => Boolean(one))
}
const feedbackRead = async ($: EngineInterface, id: string) => (isFeedbackId(id) ? feedbackOf(await readOr($, feedbackPath(id))) : null)
const feedbackWrite = async ($: EngineInterface, one: Feedback) => (await runOn($, ['mkdir', '-p', `${dir}/${FEEDBACK_DIR}`]), await $.fs.write(feedbackPath(one.id), feedbackText(one)), drawAgain($))
const feedbackFront = ($: EngineInterface) => void front($, FEEDBACK_PANE, FEEDBACK_TITLE).catch(err => log($, `feedback tab not opened: ${String(err)}`))
// What goes with every feedback, as the tab shows it and sends it
let feedbackSurface = 'desktop'
const feedbackSetup = async ($: EngineInterface) => setupLine((await versionsOf($)).version, await $.session.version().then(v => v.version).catch(() => ''), isWindows ? 'Windows' : isLinux ? 'Linux' : 'macOS', feedbackSurface)
// Gather evidence, or Don't gather evidence: the feedback is kept, and with evidence its task started
const feedbackStart = async ($: EngineInterface, isGathering: boolean) => {
  const problem = feedbackView.typed.trim().slice(0, PROBLEM_MOST)
  feedbackView.said = problem ? '' : "Type what isn't working first."
  if (!problem) return drawAgain($)
  const one: Feedback = { id: feedbackId(Date.now()), at: Date.now(), mode: feedbackView.mode, problem, state: isGathering ? 'gathering' : 'ready' }
  ;((feedbackView.typed = ''), (feedbackView.isNew = false), (feedbackView.n += 1))
  await feedbackWrite($, one)
  const task = isGathering ? await panelStart($, feedbackTask(one.id, problem, one.mode, who(true), dir, (await versionsOf($)).version), problem) : ''
  if (task) await feedbackWrite($, { ...one, task })
}
// The feedback tool: the task's report, taken out of as its mode says, waits in the tab to be submitted
const feedbackShow = async ($: EngineInterface, input: { id?: unknown; file?: unknown }) => {
  const one = await feedbackRead($, String(input.id ?? ''))
  if (!one || !['gathering', 'ready'].includes(one.state)) return FEEDBACK_NONE
  const report = String(input.file ?? '').startsWith('/') ? await readOr($, String(input.file)) : ''
  if (!report.trim()) return FEEDBACK_EMPTY
  const home = await homeOf($)
  await feedbackWrite($, feedbackReady(one, report, { home, names: namesOf(await readOr($, `${dir}/index.md`), [person, home.split('/').pop() ?? '']) }))
  feedbackFront($)
  return named(FEEDBACK_SHOWN)
}
// Submit: exactly what the tab shows goes, from here, the evidence only when chosen, and the tab says how it went
const feedbackSend = async ($: EngineInterface, id: string, withReport: boolean) => {
  const one = await feedbackRead($, id)
  if (!one || !['gathering', 'ready'].includes(one.state)) return
  await feedbackWrite($, { ...one, state: 'sending', said: '' })
  const body = JSON.stringify(feedbackBody(one, withReport, (await versionsOf($)).version, await feedbackSetup($)))
  const r = await runOn($, ['curl', '-q', '-sS', '-m', '30', '-X', 'POST', '-H', 'Content-Type: application/json', '--data-binary', '@-', '-w', '\n%{http_code}', FEEDBACK_API], { stdin: body, timeoutMs: 35_000 }).catch(() => ({ exitCode: 1, stdout: '' }))
  await feedbackWrite($, feedbackSent(one, r.exitCode ?? 1, r.stdout ?? '', Date.now(), withReport))
}
const feedbackActs = ($: EngineInterface): FeedbackActs => {
  const fail = (what: string) => (err: unknown) => log($, `feedback ${what}: ${String(err)}`)
  return {
    typing: text => void (feedbackView.typed = text),
    pick: mode => void ((feedbackView.mode = mode), (presses += 1), drawAgain($)),
    start: isGathering => void feedbackStart($, isGathering).catch(fail('not started')),
    send: (id, withReport) => void feedbackSend($, id, withReport).catch(fail('not sent')),
    drop: id => void feedbackRead($, id).then(one => one && feedbackWrite($, { ...one, state: 'dropped' })).catch(fail('not dropped')),
    open: task => openWork($, task),
    fresh: () => void ((feedbackView.isNew = true), (presses += 1), drawAgain($)),
  }
}
// The tab: each feedback's task as its card stands now
const feedbackTab = async ($: EngineInterface, ui: Ui, surface: string) => {
  feedbackSurface = surface
  const cards = await ownCards($)
  const taskOf = (id: string) => {
    const card = cards.find(one => one.id === id)
    const stage = card && stageOf(cards, card)
    return card && stage ? { word: STAGE_WORD[stage], color: stageColor(stage), note: [...card.entries].reverse().find(entry => entry.kind === 'note')?.text } : undefined
  }
  return feedbackPage(ui, await feedbacksRead($), { setup: await feedbackSetup($), taskOf, presses }, feedbackActs($))
}
const feedbackButton = ($: EngineInterface, ui: Ui, isKeyed = false) => (
  <ui.Box key="feedback-button" flexShrink={0}>
    <ui.Button key={`feedback-open-${presses}`} label="Found a bug?" hotkey={isKeyed ? 'f' : undefined} plain={isKeyed ? true : undefined} onPress={() => feedbackFront($)} />
  </ui.Box>
)
