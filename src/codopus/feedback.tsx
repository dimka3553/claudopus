// Feedback: the panel's Feedback button, the box it opens, the task it starts, the feedback tool that task hands its report to, and
// the Feedback tab, whose Send alone sends (mods/codopus/hooks/feedback.tsx words and draws it all)

const feedbackPath = (id: string) => `${dir}/${FEEDBACK_DIR}/${id}.json`
const feedbacksRead = async ($: EngineInterface) => {
  const files = (await $.fs.list(`${dir}/${FEEDBACK_DIR}`).catch(() => [])).filter(one => one.kind === 'file' && one.name.endsWith('.json'))
  return (await Promise.all(files.map(async one => feedbackOf(await readOr($, `${dir}/${FEEDBACK_DIR}/${one.name}`))))).filter((one): one is Feedback => Boolean(one))
}
const feedbackRead = async ($: EngineInterface, id: string) => (isFeedbackId(id) ? feedbackOf(await readOr($, feedbackPath(id))) : null)
const feedbackWrite = async ($: EngineInterface, one: Feedback) => (await runOn($, ['mkdir', '-p', `${dir}/${FEEDBACK_DIR}`]), await $.fs.write(feedbackPath(one.id), feedbackText(one)), drawAgain($))
const feedbackFront = ($: EngineInterface) => void front($, FEEDBACK_PANE, FEEDBACK_TITLE).catch(err => log($, `feedback tab not opened: ${String(err)}`))
// Continue in the box: the feedback is kept, its task started, and the tab opened on it
const feedbackStart = async ($: EngineInterface, typed: string, mode: FeedbackMode) => {
  const problem = typed.trim().slice(0, PROBLEM_MOST)
  if (!problem) return
  const one: Feedback = { id: feedbackId(Date.now()), at: Date.now(), mode, problem, state: 'gathering' }
  await feedbackWrite($, one)
  const task = await panelStart($, feedbackTask(one.id, problem, mode, who(true), dir, (await versionsOf($)).version), problem)
  if (task) await feedbackWrite($, { ...one, task })
  feedbackFront($)
}
// The feedback tool: the task's report, taken out of as its mode says, waits in the tab for Send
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
// Send: exactly what the tab shows goes, from here, and the tab says how it went
const feedbackSend = async ($: EngineInterface, id: string) => {
  const one = await feedbackRead($, id)
  if (one?.state !== 'ready') return
  await feedbackWrite($, { ...one, state: 'sending', said: '' })
  const body = JSON.stringify(feedbackBody(one, (await versionsOf($)).version))
  const r = await runOn($, ['curl', '-q', '-sS', '-m', '30', '-X', 'POST', '-H', 'Content-Type: application/json', '--data-binary', '@-', '-w', '\n%{http_code}', FEEDBACK_API], { stdin: body, timeoutMs: 35_000 }).catch(() => ({ exitCode: 1, stdout: '' }))
  await feedbackWrite($, feedbackSent(one, r.exitCode ?? 1, r.stdout ?? '', Date.now()))
}
const feedbackActs = ($: EngineInterface): FeedbackActs => ({
  send: id => void feedbackSend($, id).catch(err => log($, `feedback not sent: ${String(err)}`)),
  drop: id => void feedbackRead($, id).then(one => one && feedbackWrite($, { ...one, state: 'dropped' })).catch(err => log($, `feedback not dropped: ${String(err)}`)),
  again: surface => openBar($, { kind: 'feedback', id: 'feedback' }, surface),
})
const feedbackButton = ($: EngineInterface, ui: Ui, isKeyed = false) => (
  <ui.Box key="feedback-button" flexShrink={0}>
    <ui.Button key={`feedback-open-${presses}`} label="Feedback" hotkey={isKeyed ? 'f' : undefined} plain={isKeyed ? true : undefined} onPress={press => void feedbacksRead($).then(list => (list.some(one => one.state === 'ready') ? feedbackFront($) : openBar($, { kind: 'feedback', id: 'feedback' }, press.surface))).catch(err => log($, `feedback not opened: ${String(err)}`))} />
  </ui.Box>
)
