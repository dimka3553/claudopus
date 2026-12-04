// Plans: each plan in ~/.claude/claudopus/plans, read and written here, drawn by mods/claudopus/hooks/plans.tsx under the panel's
// Planned filter, and each plan and task of it in a tab of its own (planTab). Start on a task, and what the box above the chat is
// told about a plan, start a task from here (planSpawn); the task links to the plan as it starts (planLinked, from saveBrief) and
// its state follows into the plan with each save of the ledger (plansFollow)

const planPath = (id: string) => `${dir}/${PLANS_DIR}/${id}.json`
const plansRead = async ($: EngineInterface) => {
  const files = (await $.fs.list(`${dir}/${PLANS_DIR}`).catch(() => [])).filter(one => one.kind === 'file' && one.name.endsWith('.json'))
  return (await Promise.all(files.map(async one => planOf(await readOr($, `${dir}/${PLANS_DIR}/${one.name}`))))).filter((one): one is Plan => Boolean(one)).sort((a, b) => (b.made ?? 0) - (a.made ?? 0))
}
// The plans as the panel's list last read them, read again after a few seconds or a change made here: the list is drawn far more
// often than a plan moves
let plansHeld: { at: number; list: Plan[] } | undefined
const plansFor = async ($: EngineInterface) => (plansHeld && Date.now() - plansHeld.at < 5000 ? plansHeld : (plansHeld = { at: Date.now(), list: await plansRead($) })).list
const planLook = (surface: string, now: number, columns: number, doc = ''): PlanLook => ({ surface, now, columns, doc, words: STAGE_WORD, colourOf: stageColor as never })
const planWrite = async ($: EngineInterface, plan: Plan) => ((plansHeld = undefined), await runOn($, ['mkdir', '-p', `${dir}/${PLANS_DIR}`]), await $.fs.write(planPath(plan.id), planText(plan)))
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
// A task the panel starts itself, with nothing said in the chat, through the mod's own set-up of a task as it starts, which gives it
// its rules, its card and its plan; the card shows none of the person's last words in the chat, which were about something else.
// Where the app starts none for the panel, the chat is asked to, as before
const planSpawn = async ($: EngineInterface, task: unknown, orSay: string) => {
  const r = await spawning($, task as never, ((e: never) => $.agent.spawn(planArgs(e))) as never)
  if (r?.agentId) await changeTodos($, all => all.map(one => (one.id === r.agentId ? { ...one, words: '' } : one)))
  else await sendForPerson($, orSay)
}
// What the box above the chat starts about a plan, or about one task of it (`<plan>/<task>`)
const planTalk = async ($: EngineInterface, id: string, text: string) => {
  const [at = '', item = ''] = id.split('/')
  const plan = at === PLAN_NEW ? undefined : (planOf(await readOr($, planPath(at))) ?? undefined)
  const one = plan?.items.find(each => each.id === item)
  await planSpawn($, planTalkTask(plan, item, text, who(true), `${dir}/${PLANS_DIR}`), planTalkText(plan, one ? `About the task "${one.text}": ${text}` : text, who(true), `${dir}/${PLANS_DIR}`))
}
// A plan's tab, or the tab of one task of it
const planTab = async ($: EngineInterface, ui: Ui, e: { requestId?: string; surface: string; props: { bodyColumns?: number } }) => {
  const at = planAt(await plansFor($), e.requestId ?? '')
  if (!at) return <ui.Text dimColor>{PLAN_GONE}</ui.Text>
  return planPage(ui, at.plan, planLook(e.surface, await nowOf($), e.props.bodyColumns ?? 0, at.plan.doc && (at.item || plansView.isReading) ? await readOr($, at.plan.doc) : ''), planActs($), at.item)
}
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
    open: (id, item, title) => void front($, planPane(id, item), cut(title, 30)).catch(fail('tab not opened')),
    talk: (id, surface) => void readOr($, planPath(id.split('/')[0] || PLAN_NEW)).then(text => ((plansView.talking = planBoxHead(planOf(text) ?? undefined, id.split('/')[1])), openBar($, { kind: 'plan', id: id || PLAN_NEW }, surface))).catch(fail('box not opened')),
    tick: (id, item) => void planChange($, id, plan => planTicked(plan, item)).catch(fail('not ticked')),
    start: (id, item) =>
      void (async () => {
        const plan = await planChange($, id, plan => planAsked(plan, item, Date.now()))
        const task = plan && planStartTask(plan, item, who(true), `${dir}/${PLANS_DIR}`)
        if (plan && task) await planSpawn($, task, planStartText(plan, item, who(true), `${dir}/${PLANS_DIR}`))
      })().catch(fail('to-do not started')),
    task: id => openWork($, id),
    done: (id, item, task) => void (dismiss($, task).catch(fail('card not marked done')), planChange($, id, plan => planTicked(plan, item)).catch(fail('not marked done'))),
    drop: id => void runOn($, ['rm', '-f', planPath(id)]).then(() => ((plansHeld = undefined), drawAgain($), $.ui.close({ id: planPane(id, '') }))).catch(fail('not removed')),
  }
}
// The plans under the panel's Planned tab, and how many there are for its count
const plansShown = async ($: EngineInterface, ui: Ui, surface: string, now: number, columns: number) => {
  const plans = await plansFor($)
  const look = planLook(surface, now, columns)
  const live = plansLive(ui, plans, look, planActs($))
  return { n: plans.length, live, ids: new Set(live.flatMap(one => [...one.ids])), node: plansPart(ui, plans, tasksView.filter, look, planActs($)) }
}
