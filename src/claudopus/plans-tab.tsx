// The Plans tab: each plan in ~/.claude/claudopus/plans, read and written here, drawn by mods/claudopus/hooks/plans.tsx. Start on
// a to-do sends the chat the panel's message to start its task; the task links to the to-do as it starts (planLinked, from saveBrief)
// and its state follows into the plan with each save of the ledger (plansFollow)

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
    open: id => ((plansView.open = id), id && (tasksView.filter = 'planned'), drawAgain($)),
    talk: (id, surface) => void readOr($, planPath(id || PLAN_NEW)).then(text => ((plansView.talking = planBoxHead(planOf(text) ?? undefined)), openBar($, { kind: 'plan', id: id || PLAN_NEW }, surface))).catch(fail('box not opened')),
    tick: (id, item) => void planChange($, id, plan => planTicked(plan, item)).catch(fail('not ticked')),
    start: (id, item) =>
      void (async () => {
        const plan = await planChange($, id, plan => planAsked(plan, item, Date.now()))
        const task = plan && planStartTask(plan, item, who(true), `${dir}/${PLANS_DIR}`)
        // (the panel starts the task itself; where the app can't, the chat is asked to, as before)
        if (!plan || !task) return
        // (through the mod's own set-up of a task as it starts, which gives it its rules, its card and its plan; the card shows
        // none of the person's last words in the chat, which were about something else)
        const r = await spawning($, task as never, ((e: never) => $.agent.spawn(planArgs(e))) as never)
        if (r?.agentId) await changeTodos($, all => all.map(one => (one.id === r.agentId ? { ...one, words: '' } : one)))
        // (where the app starts none for the panel, the chat is asked to, as before)
        else await sendForPerson($, planStartText(plan, item, who(true), `${dir}/${PLANS_DIR}`))
      })().catch(fail('to-do not started')),
    task: id => openWork($, id),
    done: (id, item, task) => void (dismiss($, task).catch(fail('card not marked done')), planChange($, id, plan => planTicked(plan, item)).catch(fail('not marked done'))),
    drop: id => void runOn($, ['rm', '-f', planPath(id)]).then(() => ((plansHeld = undefined), drawAgain($))).catch(fail('not removed')),
  }
}
// The plans under the panel's Planned tab, and how many there are for its count
const plansShown = async ($: EngineInterface, ui: Ui, surface: string, now: number, columns: number) => {
  const plans = await plansFor($)
  const plan = tasksView.filter === 'planned' ? plans.find(one => one.id === plansView.open) : undefined
  const look = planLook(surface, now, columns, plan?.doc && (plansView.item || plansView.isReading) ? await readOr($, plan.doc) : '')
  const live = plansLive(ui, plans, look, planActs($))
  return { n: plans.length, live, ids: new Set(live.flatMap(one => [...one.ids])), node: plansPart(ui, plans, tasksView.filter, look, planActs($)) }
}
