// Plans: each plan in ~/.claude/codopus/plans, read and written here, drawn by mods/codopus/hooks/plans.tsx under the panel's
// Planned filter, and each plan and task of it in a tab of its own (planTab). Start on a task, and what the box above the chat is
// told about a plan, start a task from here (panelStart); the task links to the plan as it starts (planLinked, from saveBrief) and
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
const planLook = (surface: string, now: number, columns: number, doc = '', meetOn: string[] = []): PlanLook => ({ surface, now, columns, doc, words: STAGE_WORD, colourOf: stageColor as never, isMeet: isMeeting, meetOn, meetBox: meetBoxOn() })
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
// A task the panel starts itself, nothing said in the chat, through the mod's set-up of a starting task; its card shows `words`
// as the person's. The press is the person's own new request: like a message of theirs, it lifts the hold their Stop put on an
// earlier task of the same name, so it is never refused for that. No press ever puts a message in the chat, not even where the app
// starts no task (6 Dec, the person: "if I press a button, it shouldn't send a message"): the panel then says for a moment that it
// didn't start, so the press can be tried again
const panelStart = async ($: EngineInterface, task: unknown, words = '') => {
  const asked = task as { description?: string; prompt?: string }
  const lifted = (await ownCards($)).filter(one => isHeld(one) && !one.parentId && isSameTask(one, asked.description ?? '', asked.prompt ?? '')).map(one => one.id)
  if (lifted.length) await changeTodos($, list => list.map(one => (lifted.includes(one.id) && one.byYou ? { ...one, byYou: { ...one.byYou, isLifted: true } } : one)))
  const r = await spawning($, task as never, ((e: never) => $.agent.spawn(planArgs(e))) as never)
  if (r?.agentId) await changeTodos($, all => all.map(one => (one.id === r.agentId ? { ...one, words } : one)))
  else {
    await log($, r?.deny ? `the panel's task "${cut(asked.description ?? '', 60)}" was refused: ${cut(r.deny, 200)}` : `the app started no task for the panel's "${cut(asked.description ?? '', 60)}"`)
    looseLine($, NOT_STARTED(cut(asked.description ?? '', 60)))
  }
  return r?.agentId ?? ''
}
// What the box above the chat starts about a plan, or about one task of it (`<plan>/<task>`)
const planTalk = async ($: EngineInterface, id: string, text: string) => {
  const [at = '', item = ''] = id.split('/')
  const plan = at === PLAN_NEW ? undefined : (planOf(await readOr($, planPath(at))) ?? undefined)
  const one = plan?.items.find(each => each.id === item)
  await panelStart($, planTalkTask(plan, item, text, who(true), `${dir}/${PLANS_DIR}`), one ? `About the task "${one.text}": ${text}` : text)
}
// A plan's tab, or the tab of one task of it
const planTab = async ($: EngineInterface, ui: Ui, e: { requestId?: string; surface: string; props: { bodyColumns?: number } }) => {
  const at = planAt(await plansFor($), e.requestId ?? '')
  if (!at) return <ui.Text dimColor>{PLAN_GONE}</ui.Text>
  plansView.seen = at.plan.id
  if (at.item) plansView.seenItem = `${at.plan.id}/${at.item}`
  return planPage(ui, at.plan, planLook(e.surface, await nowOf($), e.props.bodyColumns ?? 0, at.plan.doc && (at.item || plansView.isReading) ? await readOr($, at.plan.doc) : '', await meetsOn($)), planActs($), at.item)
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
        // (none started: Start stands again at once)
        if (plan && task && !(await panelStart($, task))) await planChange($, id, again => planAsked(again, item, undefined))
      })().catch(fail('to-do not started')),
    task: id => openWork($, id),
    done: (id, item, task) => void (dismiss($, task).catch(fail('card not marked done')), planChange($, id, plan => planTicked(plan, item)).catch(fail('not marked done'))),
    meet: (kind, about, surface) => void meetPlan($, kind, about, surface).catch(fail('meeting not started')),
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

// ---- Meetings: Meet on a plan, a phase, a to-do or a delivered card, and one asked for in the chat (hooks/meetings.ts) ----

// What the meetings now on are about, by their cards
const meetsOn = async ($: EngineInterface) => (await ownCards($)).filter(one => one.meet && one.status === 'working').map(one => one.meet?.about ?? '')
// A task's newest result file
const resultFile = async ($: EngineInterface, task: string) => {
  const r = (await ownReports($)).filter(one => one.agent === task).sort((a, b) => b.at - a.at)[0]
  return r ? `${reportPath(r)}/report.md` : undefined
}
const meetTaskOf = async ($: EngineInterface, id: string, title: string, worktree?: string): Promise<MeetTask> => ({ id, title, result: await resultFile($, id), ...(worktree ? { worktree } : {}) })
// A meeting about a plan, a phase of it (with each of its delivered tasks) or one task of it
const planMeet = async ($: EngineInterface, plan: Plan, kind: 'plan' | 'phase' | 'todo', about: string): Promise<Meet | undefined> => {
  const [, rest = ''] = about.split(/\/(.*)/s)
  const file = planPath(plan.id)
  if (kind === 'plan') return { kind, about: plan.id, title: plan.title, plan: file }
  if (kind === 'todo') {
    const one = plan.items.find(each => each.id === rest)
    return one && { kind, about, title: one.text, plan: file }
  }
  const ones = plan.items.filter(one => (one.group ?? '') === rest && one.task && ['delivered', 'done'].includes(one.state ?? ''))
  const cards = await ownCards($)
  return { kind, about, title: rest || plan.title, plan: file, tasks: await Promise.all(ones.map(one => meetTaskOf($, one.task ?? '', one.text, cards.find(card => card.id === one.task)?.worktree))) }
}
// The meeting's own task, started at once with nothing said in the chat; its folder picked here, named after what it is about
const meetBegin = async ($: EngineInterface, m: Meet) => {
  const taken = (await $.fs.list(`${dir}/${MEETINGS_DIR}`).catch(() => [])).map(one => one.name)
  const folder = meetFolder(dir, m.title, meetDay(await nowOf($)), taken)
  await runOn($, ['mkdir', '-p', folder])
  // what the meeting is about, for the room to read itself as the call opens, so the voice knows it before it says a word
  await $.fs.write(`${folder}/about.json`, JSON.stringify(m)).catch(err => log($, `meeting's about.json not written: ${String(err)}`))
  const task = meetTask(m, folder, `${pluginRoot($)}/roles/meeting.md`, who(true))
  return { id: await panelStart($, task), task }
}
// Meet pressed: the box above the chat opens for what the person wants the meeting for, styled as a reply's, and its Start (or
// Enter) starts the meeting with those words, which it is prepared for; left empty, it starts as it is (band.tsx). Pressed again
// while that box is open, it closes it. Where the bar draws no box (the terminal, a folded bar) the press starts it at once
let meetHeld: { id: string; m: Meet } | undefined
const meetBoxId = (about: string) => `meet-${about.replace(/[^\w-]+/g, '-')}`
// What the meeting whose box is open is about, none while the box is closed or open for something else
const meetBoxOn = () => (meetHeld && isBarOpen('meet', meetHeld.id) ? meetHeld.m.about : '')
const meetOpen = async ($: EngineInterface, m: Meet | undefined, surface: string) => {
  if (!m) return
  if (meetBoxOn() === m.about) return void openBar($, undefined, surface)
  if (!repliesInBar(surface)) return void (await meetBegin($, m))
  meetHeld = { id: meetBoxId(m.about), m }
  openBar($, { kind: 'meet', id: meetHeld.id }, surface)
}
const meetPlan = async ($: EngineInterface, kind: 'plan' | 'phase' | 'todo', about: string, surface: string) => {
  const plan = planOf(await readOr($, planPath(about.split('/')[0] ?? '')))
  await meetOpen($, plan ? await planMeet($, plan, kind, about) : undefined, surface)
}
const deliveryMeet = async ($: EngineInterface, card: Todo): Promise<Meet> => ({ kind: 'delivery', about: `task ${card.id}`, title: titleOf(card), tasks: [await meetTaskOf($, card.id, titleOf(card), card.worktree)] })
// Meet on a delivered card
const meetDelivery = async ($: EngineInterface, id: string, surface: string) => {
  const card = (await ownCards($)).find(one => one.id === id && !one.chat && !one.parentId)
  if (card) await meetOpen($, await deliveryMeet($, card), surface)
}
// A meeting the person asked for in the chat ("meet about the plan", "let's have a meeting about pricing"): started as a press would
// start it, and the chat told so, to say it in one line; where the app starts none, the chat is told to start it
const meetTyped = async ($: EngineInterface, text: string) => {
  const asked = typedMeet(text)
  if (!asked) return ''
  const plans = await plansRead($)
  const seenPlan = plansView.seen
  const [itemPlan = '', seenItem = ''] = plansView.seenItem.split('/')
  const words = asked.words
  const plan = (words && namedBy(words, plans, one => one.title)) || plans.find(one => one.id === (asked.kind === 'todo' ? itemPlan : seenPlan)) || (asked.kind === 'plan' ? plans[0] : undefined)
  const cards = (await ownCards($)).filter(one => !one.chat && !one.parentId && stageOf([], one) === 'delivered').sort((a, b) => (b.endedAt ?? 0) - (a.endedAt ?? 0))
  const phases = [...new Set(plan?.items.map(one => one.group ?? '').filter(Boolean))]
  const item = plan && ((words && namedBy(words, plan.items, one => one.text)) || (plan.id === itemPlan ? plan.items.find(one => one.id === seenItem) : undefined))
  const card = (words && namedBy(words, cards, titleOf)) || cards[0]
  const phase = (words && namedBy(words, phases, one => one)) || item?.group || phases[0]
  const whole = plans.find(one => isNamedWhole(words, one.title))
  const m =
    asked.kind === 'plan' && plan ? await planMeet($, plan, 'plan', plan.id)
    : asked.kind === 'phase' && phase && plan ? await planMeet($, plan, 'phase', `${plan.id}/${phase}`)
    : asked.kind === 'todo' && plan && item ? await planMeet($, plan, 'todo', `${plan.id}/${item.id}`)
    : asked.kind === 'task' && card ? await deliveryMeet($, card)
    : asked.kind === 'idea' && whole ? await planMeet($, whole, 'plan', whole.id)
    : asked.kind === 'idea' ? { kind: 'idea' as const, about: `idea: ${words.replace(/\s+/g, ' ')}`, title: words }
    : undefined
  if (!m) return ''
  const r = await meetBegin($, m)
  return r.id ? `Codopus started the meeting about “${cut(m.title, 80)}” as a task of its own for this message, with its card in the panel. Say so in one line, and start nothing else for it.` : meetAsk(r.task, who(true))
}
// How each meeting's call stands, from room.json in its folder: read again each time its card is drawn, one read at a time, and the
// card drawn again when it changed
const meetRooms = new Map<string, { isReading: boolean; room?: Room }>()
const meetRoom = ($: EngineInterface, folder: string) => {
  const was = meetRooms.get(folder)
  if (!was?.isReading) {
    meetRooms.set(folder, { isReading: true, room: was?.room })
    void readOr($, `${folder}/room.json`).then(text => {
      const room = roomOf(text)
      meetRooms.set(folder, { isReading: false, room })
      if (JSON.stringify(room) !== JSON.stringify(was?.room)) drawAgain($)
    })
  }
  return was?.room
}
// Join again: the panel runs the room's own command, which opens the call's window again, with nothing said to the task or the chat
const meetJoin = async ($: EngineInterface, folder: string) => {
  meetRooms.set(folder, { isReading: false, room: { window: 'opening' } })
  drawAgain($)
  const r = await runOn($, [`${pluginRoot($)}/bin/meet`, 'join', folder], { timeoutMs: 30_000 })
  if (r.exitCode !== 0) await log($, `meeting window not opened again: ${cut(r.stderr || r.stdout, 200)}`)
}
