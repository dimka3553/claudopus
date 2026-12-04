// The Plans tab: each plan in ~/.claude/claudopus/plans, read and written here, drawn by mods/claudopus/hooks/plans.tsx. Start on
// a to-do sends the chat the panel's message to start its task; the task links to the to-do as it starts (planLinked, from saveBrief)
// and its state follows into the plan with each save of the ledger (plansFollow)

const PLANS_PANE = 'plans'
const planPath = (id: string) => `${dir}/${PLANS_DIR}/${id}.json`
const plansRead = async ($: EngineInterface) => {
  const files = (await $.fs.list(`${dir}/${PLANS_DIR}`).catch(() => [])).filter(one => one.kind === 'file' && one.name.endsWith('.json'))
  return (await Promise.all(files.map(async one => planOf(await readOr($, `${dir}/${PLANS_DIR}/${one.name}`))))).filter((one): one is Plan => Boolean(one)).sort((a, b) => (b.made ?? 0) - (a.made ?? 0))
}
const planWrite = async ($: EngineInterface, plan: Plan) => (await runOn($, ['mkdir', '-p', `${dir}/${PLANS_DIR}`]), await $.fs.write(planPath(plan.id), planText(plan)))
// A plan read afresh, changed, written back, and the tab drawn again
const planChange = async ($: EngineInterface, id: string, change: (plan: Plan) => Plan | null) => {
  const plan = planOf(await readOr($, planPath(id)))
  const next = plan && change(plan)
  if (next) await planWrite($, next)
  drawAgain($)
  return next
}
const planLinked = async ($: EngineInterface, chat: string, task: string, prompt: string) => {
  const at = planLinkOf(prompt)
  if (at) await planChange($, at.plan, plan => planLinkedTo(plan, at.item, chat, task))
  const work = planWorkOf(prompt)
  if (work && work !== PLAN_NEW) await planChange($, work, plan => planWorked(plan, chat, task))
}
// What the box above the chat sends about a plan
const planTalk = async ($: EngineInterface, id: string, text: string) => sendForPerson($, planTalkText(id === PLAN_NEW ? undefined : (planOf(await readOr($, planPath(id))) ?? undefined), text, who(true), `${dir}/${PLANS_DIR}`))
const plansFollow = async ($: EngineInterface, chat: string, tasks: { id: string; state: string }[]) => {
  for (const plan of await plansRead($)) {
    const next = planFollowed(plan, chat, tasks)
    if (next) await planWrite($, next)
  }
}
const planActs = ($: EngineInterface): PlanActs => {
  const fail = (what: string) => (err: unknown) => log($, `plan ${what}: ${String(err)}`)
  return {
    redraw: () => drawAgain($),
    open: id => ((plansView.open = id), drawAgain($)),
    talk: (id, surface) => void readOr($, planPath(id || PLAN_NEW)).then(text => ((plansView.talking = planBoxHead(planOf(text) ?? undefined)), openBar($, { kind: 'plan', id: id || PLAN_NEW }, surface))).catch(fail('box not opened')),
    tick: (id, item) => void planChange($, id, plan => planTicked(plan, item)).catch(fail('not ticked')),
    start: (id, item) =>
      void (async () => {
        const plan = await planChange($, id, plan => planAsked(plan, item, Date.now()))
        const one = plan?.items.find(each => each.id === item)
        if (plan && one) await sendForPerson($, planStartText(plan, one, who(true)))
      })().catch(fail('to-do not started')),
    drop: id => void runOn($, ['rm', '-f', planPath(id)]).then(() => drawAgain($)).catch(fail('not removed')),
  }
}
const plansButton = ($: EngineInterface, ui: Ui, isKeyed = false) => (
  <ui.Box key="plans-button" flexShrink={0}>
    <ui.Button key={`plans-open-${presses}`} label="Plans" hotkey={isKeyed ? 'n' : undefined} plain={isKeyed ? true : undefined} onPress={() => void ((presses += 1), drawAgain($), front($, PLANS_PANE, 'Plans')).catch(err => log($, `plans not opened: ${String(err)}`))} />
  </ui.Box>
)
const plansTab = async ($: EngineInterface, ui: Ui, surface: string, rows: number, columns: number) => {
  const plans = await plansRead($)
  const plan = plans.find(one => one.id === plansView.open)
  const look: PlanLook = { surface, columns, now: await nowOf($), doc: plan?.doc && (plansView.item || plansView.isReading) ? await readOr($, plan.doc) : '', wordOf: state => STAGE_WORD[state as Stage] ?? state, colourOf: state => stageColor(state as Stage) }
  return (
    <ui.Box flexDirection="column" minHeight={rows}>
      {plan ? planPage(ui, plan, look, planActs($)) : plansList(ui, plans, look, planActs($))}
    </ui.Box>
  )
}
