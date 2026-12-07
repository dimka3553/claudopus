// Plans: saved, named groups of to-dos the person comes back to, each to-do a task a press away (4 Dec, the person: "plans which
// should basically be groups of todos ... and then we can start tasks for those todos"). Each plan is one file,
// ~/.claude/codopus/plans/<id>.json, in the memory folder every chat on the Mac shares. Start on a to-do has the chat start a task
// whose instructions carry the line `Plan to-do: <plan>/<to-do>`; the chat that started it links the task to the to-do as it starts
// (its instructions are kept, keep.tsx saveBrief), and each time its ledger is saved writes the task's state into the plan, so the
// to-do shows Working, Waiting or Delivered and ticks itself once the task hands in its result.
// Pure: the plans-tab part (src/codopus/plans-tab.tsx) reads and writes the files and hands this what each press does
import type { AgentSpawnInput, AgentSpawnResult, ElementTable, EngineInterface } from 'claude-code'

type Ui = ElementTable
type JSXEl = ReturnType<Ui['Box']>
type Part = (props: Record<string, unknown>) => JSXEl
type Parts = { Box: Part; Text: Part; Button: Part; Markdown: Part; Input?: Part }

// One to-do: its words, the heading it stands under, what a task needs to know of it beyond its words, whether only the person can
// do it (no Start), whether it is ticked (and whether by the person's own press), and the task that took it on: its id, its chat,
// its state as that chat last saw it, and when Start was pressed while no task has it yet
// (`now` is its task's last note, `todo` how many of the task's own to-dos are done, as `3 of 5`, and `result` the first line of what
// it handed in, each as the task's chat last saw it)
// (`detail` is the to-do in full, in Markdown, and `sections` the headings of the plan's document to show under it, as `7a`)
export type PlanItem = { id: string; text: string; group?: string; note?: string; detail?: string; sections?: string[]; you?: boolean; done?: boolean; byHand?: boolean; task?: string; chat?: string; state?: string; asked?: number; now?: string; todo?: string; result?: string }
// A plan: its name, the folder and topic its tasks work in, the document with the details of each to-do, and its to-dos in order
// (`about` is the whole idea of the plan, in Markdown, shown above its to-dos)
// (`planner` is the task the person talks the plan over with, as its to-dos' tasks are kept)
// (`phases` say what each heading achieves, by its name, in the order they are built; `later` marks one put off, drawn after the
// rest with no Start phase)
export type PlanPhase = { name: string; about?: string; later?: boolean }
export type Plan = { id: string; title: string; about?: string; phases?: PlanPhase[]; folder?: string; topic?: string; doc?: string; made?: number; planner?: { task: string; chat: string; state: string }; items: PlanItem[] }
export type PlanActs = {
  redraw: () => void
  // A plan, or one task of it, opened in a tab of its own, named `title`
  open: (plan: string, item: string, title: string) => void
  // The box above the chat, opened to talk a plan over with Claude: a new one (no id), this one, or one task of it (`<plan>/<task>`)
  talk: (plan: string, surface: string) => void
  tick: (plan: string, item: string) => void
  start: (plan: string, item: string) => void
  drop: (plan: string) => void
  // The task that took a to-do on, opened in its Details
  task: (task: string) => void
  // Mark as done on a delivered one: its card too, when it is this chat's
  done: (plan: string, item: string, task: string) => void
  // A meeting about the plan (its id), a phase of it (`<plan>/<phase name>`) or one task of it (`<plan>/<task>`): meetings.ts. The
  // press opens the box above the chat for what the meeting is for, or closes it when it is open for the same meeting
  meet: (kind: 'plan' | 'phase' | 'todo', about: string, surface: string) => void
}
// (`doc` is the text of the plan's document, read only while a to-do or the whole plan is open)
// (`columns`: the pane's width in the app's cells, which sets how many letters a to-do's line holds)
// (`words`: each stage in the panel's word for it)
// (`isMeet`: Config's Meetings is on, so Meet shows; `meetOn`: what meetings now on are about, each said in Meet's place;
// `meetBox`: what the meeting whose box is open above the chat is about, whose Meet says Close)
export type PlanLook = { surface: string; now: number; columns?: number; doc?: string; words: Record<string, string>; colourOf: (state: string) => string | undefined; isMeet?: boolean; meetOn?: readonly string[]; meetBox?: string }

export const PLANS_DIR = 'plans'
const SAFE_ID = /^[\w-]{1,80}$/
// A Start pressed whose task never linked (the chat left the line out, or started none) offers Start again after this long
export const START_WAIT = 10 * 60_000
const RESULT_STATES = new Set(['delivered', 'done'])
// One life for every task, planned or not: a task of a plan is Planned until Start, then stands as its card does (Working, Waiting, Delivered) and is Done once the person marks it done, on its card or here (4 Dec, the person: "It starts as a plan and
// ends as something that was completed"). A task started straight from the chat only skips Planned
export type ItemStage = 'planned' | 'working' | 'waiting' | 'delivered' | 'done' | 'stopped' | 'failed' | 'interrupted'
export const itemStage = (one: PlanItem): ItemStage => (one.done ? 'done' : one.task && one.state ? (one.state as ItemStage) : 'planned')
export const PLANNED_WORD = 'Planned'
// A stage's mark, as a card's line begins with it
const STAGE_MARK: Record<ItemStage, string> = { planned: '○', working: '●', waiting: '●', delivered: '◐', done: '✓', stopped: '○', failed: '✕', interrupted: '⏸' }

export const planOf = (text: string): Plan | null => {
  try {
    const p = JSON.parse(text) as Plan
    if (!p || typeof p.title !== 'string' || !SAFE_ID.test(String(p.id)) || !Array.isArray(p.items)) return null
    return { ...p, items: p.items.filter(one => one && SAFE_ID.test(String(one.id)) && typeof one.text === 'string') }
  } catch {
    return null
  }
}
export const planText = (plan: Plan) => `${JSON.stringify(plan, null, 1)}\n`
const itemDone = (one: PlanItem) => Boolean(one.done)
// The person's tick: on or off, and theirs, so a state that comes later from the task decides again
export const ticked = (plan: Plan, item: string): Plan => ({ ...plan, items: plan.items.map(one => (one.id === item ? { ...one, done: !itemDone(one), byHand: true } : one)) })
// Start pressed: said on the to-do until its task links, or START_WAIT passes
// (`item` is one task's id, or several with commas between them: Start pressed on them together)
export const asked = (plan: Plan, item: string, now: number): Plan => ({ ...plan, items: plan.items.map(one => (item.split(',').includes(one.id) ? { ...one, asked: now } : one)) })

// The line the chat is asked to keep in the task's instructions, and finding it there (a phase's task names every task of the
// plan it takes on, with commas between them)
export const PLAN_LINE = 'Plan to-do:'
export const planLinkOf = (prompt: string) => {
  const m = /Plan to-do:\s*([\w-]{1,80})\/([\w-]{1,80}(?:,[\w-]{1,80})*)/.exec(prompt)
  return m ? { plan: m[1] ?? '', item: m[2] ?? '' } : null
}
// What the panel sends the chat for a press on Start
// (a to-do's full words go with it, up to this many characters; the plan's document holds the rest)
const DETAIL_SENT = 4000
const cutTo = (text: string, most: number) => (text.length <= most ? text : `${text.slice(0, most - 1).trimEnd()}…`)
const startOne = (plan: Plan, one: PlanItem, who: string) =>
  `From the Codopus panel: ${who} pressed Start on a task of the plan "${plan.title}": "${one.text}". Start one task whose job is this${one.note ? ` (${one.note})` : ''}${one.detail ? `. The task in full: ${cutTo(one.detail.replace(/\s+/g, ' '), DETAIL_SENT)}` : ''}${plan.folder ? `, working in ${plan.folder}` : ''}${plan.topic ? `, on the topic "${plan.topic}"` : ''}${plan.doc ? `. The plan's details are in ${plan.doc}` : ''}. Give it this as it stands: ${releaseLine(plan, [one], who)} Put this line in the task's instructions as it stands, so the plan follows the task: ${PLAN_LINE} ${plan.id}/${one.id}`
// A whole phase (4 Dec, the person, of a press that started the next four tasks side by side: "each phase can just be done, so we
// can start the phase, and then the task itself figures out which of them can be done in parallel and which cannot"): one task
// takes on every task of the phase still planned, reads their full words in the plan's file, and decides itself what goes side by
// side, with helpers of its own, and what waits; each of them follows that one task
const startMany = (plan: Plan, ones: PlanItem[], who: string, folder: string) =>
  `From the Codopus panel: ${who} pressed Start phase on "${ones[0]?.group ?? ''}" of the plan "${plan.title}" (${folder}/${plan.id}.json, where each task's full words are its detail). Start one task whose job is the whole phase, these tasks of it:\n${ones.map(one => `- ${one.id}: "${one.text}"`).join('\n')}\nIt reads each one's full words in the plan's file and works out itself which of them wait on another and which can be built side by side: it builds those side by side with helpers of its own, each in a worktree of its own, and the rest in the order they need, with one to-do for each task of the phase${plan.folder ? `, working in ${plan.folder}` : ''}${plan.topic ? `, on the topic "${plan.topic}"` : ''}. Give it this as it stands: ${releaseLine(plan, ones, who)} Put this line in the task's instructions as it stands, so the plan follows the task: ${PLAN_LINE} ${plan.id}/${ones.map(one => one.id).join(',')}`
// Where a plan's task puts its work (6 Dec, the person: "you should be pushing at the very least to the specific branches or to a
// branch that is this plan", "if you do a set of tasks or like uh plan... there you don't really know when to push"): every plan has
// a branch of its own on the remote, and each piece is pushed there once it is built and tested, with nothing asked, so no piece is
// ever only on the Mac it was built on. Main is asked for once, where the plan is whole enough: the end of a phase, which the task
// that finishes it asks for, bringing in what of the phase is not on the plan's branch yet. A plan with no phases is one whole.
// (Before, a phase's piece asked where it could go: 0.2.393, which a task outside a plan still does when it is one step of more)
export const planBranch = (plan: Pick<Plan, 'id'>) => `plan/${plan.id}`
const releaseLine = (plan: Plan, ones: PlanItem[], who: string) => {
  const ids = new Set(ones.map(one => one.id))
  const groups = new Set(ones.map(one => one.group ?? ''))
  const rest = plan.items.filter(one => !ids.has(one.id) && !one.you && groups.has(one.group ?? ''))
  const left = rest.filter(one => !RESULT_STATES.has(itemStage(one)))
  const named = [...groups].filter(Boolean)
  const whole = named.length ? `the phase ${named.map(one => `"${one}"`).join(' and ')}` : 'the plan'
  const branch = planBranch(plan)
  const push = `Releasing: the plan's own branch on GitHub is ${branch}: make your branch from it (from the newest main while it is not there yet), and once your work is built and tested, merge the newest ${branch} into your branch, build and test, and push it there (git push origin HEAD:${branch}), with nothing asked, so it is never only on this computer.`
  const others = rest.length ? ` and the branches of its other to-dos not yet in it (named on the topic's page, or found with recall)` : ''
  return left.length
    ? `${push} ${whole[0]?.toUpperCase()}${whole.slice(1)} is what makes this usable for ${who}, and these of its to-dos are still to be built: ${left.map(one => `${one.id} (${one.text})`).join('; ')}. So ask nothing about main for your piece. Commit on your branch, and name that branch, ${branch}, its worktree and where the work is now in your report and your topic's update. Before you hand in, read the plan's file again: if every other to-do of it is delivered or done by then, yours finishes it, so merge into your branch ${branch}${others}, build and test, push it to ${branch}, then ask ${who} once to release ${whole} as your rules say.`
    : `${push} Yours finishes ${whole}, so once it is built and tested, merge into your branch ${branch}${others}, build and test, push it to ${branch}, then ask ${who} once to release the whole of it as your rules say.`
}
export const startText = (plan: Plan, item: string, who: string, folder = '') => {
  const ones = plan.items.filter(one => item.split(',').includes(one.id))
  return ones.length > 1 ? startMany(plan, ones, who, folder) : ones[0] ? startOne(plan, ones[0], who) : ''
}
// Start begins the task itself, with no message in the chat (4 Dec, the person: "it shouldn't send a message from the codopus
// plugin ... It should just start the task"): what the panel starts, a task of Codopus's own kind, named by the plan's task, its
// instructions the task in full with where it works and the line the plan follows it by. A phase's is one task for all of it
// (the task's whole words go with it, up to this many characters; the plan's file holds them too)
const DETAIL_GIVEN = 20_000
// (what the mod's set-up of a starting task reads beside these: it is no copy of the chat, and runs in the background)
const OWN_START = { fork: false, background: true }
// The mod's set-up of a starting task, as its hook has it and as Start calls it by hand
export type SpawnOwn = ($: EngineInterface, asked: AgentSpawnInput, next: (e: AgentSpawnInput) => Promise<AgentSpawnResult>) => Promise<AgentSpawnResult>
// What the app's own start of an agent takes, of what that set-up made of it
export const spawnArgs = (e: { prompt: string; description?: string; subagentType?: string; model?: string }) => ({ prompt: e.prompt, description: e.description, subagentType: e.subagentType, model: e.model })
export const startTask = (plan: Plan, item: string, who: string, folder: string) => {
  const ones = plan.items.filter(one => item.split(',').includes(one.id))
  const first = ones[0]
  if (!first) return null
  const where = `${plan.folder ? `Work in ${plan.folder}` : ''}${plan.topic ? `${plan.folder ? ', on' : 'Work on'} the topic "${plan.topic}"` : ''}${plan.folder || plan.topic ? '. ' : ''}The plan is ${folder}/${plan.id}.json${plan.doc ? `, and its details are in ${plan.doc}` : ''}; never change another task's lines in it.`
  const line = `${PLAN_LINE} ${plan.id}/${ones.map(one => one.id).join(',')}`
  if (ones.length === 1) return { ...OWN_START, subagentType: 'codopus:task', description: cutTo(first.text, 60), prompt: `${who} pressed Start in the panel on a task of the plan "${plan.title}", and this is your job: ${first.text}${first.note ? ` (${first.note})` : ''}\n\n${first.detail ? `${cutTo(first.detail, DETAIL_GIVEN)}\n\n` : ''}${where}\n${releaseLine(plan, ones, who)}\n${line}` }
  return {
    ...OWN_START,
    subagentType: 'codopus:task',
    description: cutTo(first.group || plan.title, 60),
    prompt: `${who} pressed Start phase in the panel on "${first.group ?? ''}" of the plan "${plan.title}", and the whole phase is your job, these tasks of it:\n${ones.map(one => `- ${one.id}: ${one.text}`).join('\n')}\n\nRead each one's full words, its detail in the plan's file, first. Work out which of them wait on another and which can be built side by side: build those side by side with helpers of your own, each in a worktree of its own, and the rest in the order they need, with one to-do for each task of the phase.\n\n${where}\n${releaseLine(plan, ones, who)}\n${line}`,
  }
}
// The person talks a plan over with Claude in the box above the chat, never typing its to-dos: a task asks them what it needs, then
// writes the plan and keeps changing it on each message until it is settled, and its to-dos are then built by tasks of their own
// (4 Dec, the person: "adding to-dos should be done by AI ... we can keep iterating the plan so that it keeps updating and improving")
export const PLAN_NEW = 'plans-new'
export const PLAN_WORK = 'Plan to work on:'
export const planWorkOf = (prompt: string) => /Plan to work on:\s*([\w-]{1,80})/.exec(prompt)?.[1] ?? ''
// The box's heading
export const planBoxHead = (plan: Plan | undefined, item = '') => {
  const one = plan?.items.find(each => each.id === item)
  return one ? `↳ About the task “${cutTo(one.text, 50)}”` : plan ? `↳ About the plan “${cutTo(plan.title, 50)}”` : '↳ A new plan'
}
// How a plan is changed, by a talk, a meeting or words added to it (5 Dec, the person, of points added as a second Phase 1 at the
// end: "when we have a meeting, the plan should be adjusted properly"): in place, phase by phase
export const IN_PLACE = 'Change the plan in place: what was decided goes into the detail of each to-do it touches, a new to-do goes into the phase it belongs to (a change to what a phase builds is that phase\'s), after that phase\'s last to-do, never into a second phase of the same name or one added at the end, a phase set aside comes out with its to-dos (said in one line of about), and one put off gets "later": true'
// What the box sends the chat
export const talkText = (plan: Plan | undefined, text: string, who: string, folder: string) => {
  const keep = `${IN_PLACE}. It reads the plan file again just before each write and keeps what it did not mean to change, above all each to-do's id, tick and the task that took it on. It asks ${who} with the ask tool whenever it needs a decision, and changes the plan again on each message until ${who} says it is settled`
  const shape = `the shape the task rules give: a title, the whole idea kept short in about, the folder and topic its tasks work in, phases each with a line on what it achieves, and the to-dos under them in the order they can be built, each a short line with a detail that holds everything needed to do it (what, why, where, what it waits on, how to know it is done) without pointing at sections of another document, saying which can be built side by side`
  return plan
    ? `From the Codopus panel: ${who} wrote about the plan "${plan.title}" (${folder}/${plan.id}.json): "${text}". If a task is already working on this plan, pass it to that task. Otherwise start one task that works on the plan with ${who}: it reads the plan file, answers, and changes the plan as they agree, in ${shape}. ${keep}. Put this line in the task's instructions as it stands: ${PLAN_WORK} ${plan.id}`
    : `From the Codopus panel: ${who} wants a new plan: "${text}". Start one task that works the plan out with ${who}: it asks what it needs to know, then writes the plan to ${folder}/<a short id>.json in ${shape}, and tells ${who} it is in the Plans tab. ${keep}. Put this line in the task's instructions as it stands: ${PLAN_WORK} ${PLAN_NEW}`
}
// What the box starts itself, with no message in the chat (4 Dec, the person: "if I say talk about the plan, it should just
// immediately start a task. There is no need to relay it in this chat"): a task that works on the plan with the person, or answers
// about one task of it and changes that task as they agree
export const talkTask = (plan: Plan | undefined, item: string, text: string, who: string, folder: string) => {
  const one = plan?.items.find(each => each.id === item)
  const keep = `${IN_PLACE}. Read the plan file again just before each write and keep what you did not mean to change, above all each task's id, tick and the task that took it on. Ask ${who} with the ask tool whenever you need a decision, and change the plan again on each message until ${who} says it is settled.`
  const shape = `the shape the task rules give: a title, the whole idea kept short in about, the folder and topic its tasks work in, phases each with a line on what it achieves, and the tasks under them in the order they can be built, each a short line with a detail that holds everything needed to do it (what, why, where, what it waits on, how to know it is done) without pointing at sections of another document`
  const file = plan ? `${folder}/${plan.id}.json` : ''
  const prompt = one
    ? `${who} wrote in the panel about one task of the plan "${plan?.title ?? ''}" (${file}), the task ${one.id}, "${one.text}": "${text}"\n\nThe task in full:\n${cutTo(one.detail ?? '', DETAIL_GIVEN)}\n\nAnswer what they ask about it, from the plan and from the code it names where that is needed. Where they ask for a change, change that task in the plan file. ${keep}\n${PLAN_WORK} ${plan?.id ?? ''}`
    : plan
      ? `${who} wrote in the panel about the plan "${plan.title}" (${file}): "${text}"\n\nWork on the plan with ${who}: read the plan file, answer, and change the plan as you agree, in ${shape}. ${keep}\n${PLAN_WORK} ${plan.id}`
      : `${who} wants a new plan, said in the panel: "${text}"\n\nWork the plan out with ${who}: ask what you need to know, then write the plan to ${folder}/<a short id>.json in ${shape}, and tell ${who} it is under Planned in the panel. ${keep}\n${PLAN_WORK} ${PLAN_NEW}`
  return { ...OWN_START, subagentType: 'codopus:task', description: cutTo(one ? `About: ${one.text}` : plan ? `Plan: ${plan.title}` : 'A new plan', 60), prompt }
}
// The task that talks a plan over, linked to it as it starts
export const worked = (plan: Plan, chat: string, task: string): Plan => ({ ...plan, planner: { task, chat, state: 'working' } })
// A task started for a to-do: linked to it, at work
export const linked = (plan: Plan, item: string, chat: string, task: string): Plan | null =>
  plan.items.some(one => item.split(',').includes(one.id)) ? { ...plan, items: plan.items.map(one => (item.split(',').includes(one.id) ? { ...one, task, chat, state: 'working', done: false, byHand: false, asked: undefined } : one)) } : null
// What a chat's tasks are now, written into every task of the plan one of them took on: its state, its last note, how many of its own
// to-dos are done and the first line of its result. It is Done once the person marks its card done (the card then leaves the chat's
// tasks) and goes back when the task works again, unless the person ticked it themselves. Null when nothing moved
export type TaskSeen = { id: string; state: string; note?: string; card?: { answer?: string; items?: { state: string }[] } }
const flat = (text: string, most: number) => cutTo(text.replace(/\s+/g, ' ').trim(), most)
const seenOf = (t: TaskSeen) => {
  const todos = (t.card?.items ?? []).filter(one => one.state !== 'dropped')
  const first = (t.card?.answer ?? '').split('\n').find(line => line.trim() && line.trim() !== '---') ?? ''
  return { now: flat(t.note ?? '', 160), todo: todos.length ? `${todos.filter(one => one.state === 'done').length} of ${todos.length}` : '', result: RESULT_STATES.has(t.state) ? flat(first.replace(/[*#`]/g, ''), 200) : '' }
}
export const followed = (plan: Plan, chat: string, tasks: TaskSeen[]): Plan | null => {
  let isMoved = false
  const items = plan.items.map(one => {
    if (one.chat !== chat || !one.task) return one
    const task = tasks.find(t => t.id === one.task)
    if (!task) return one.state === 'delivered' && !one.done ? ((isMoved = true), { ...one, state: 'done', done: true }) : one
    const seen = seenOf(task)
    if (task.state === one.state && seen.now === (one.now ?? '') && seen.todo === (one.todo ?? '') && seen.result === (one.result ?? '')) return one
    isMoved = true
    const done = task.state === 'done' ? true : ['working', 'waiting', 'delivered'].includes(task.state) ? false : itemDone(one)
    return { ...one, state: task.state, ...seen, done: one.byHand ? itemDone(one) : done }
  })
  const talker = plan.planner && plan.planner.chat === chat ? tasks.find(t => t.id === plan.planner?.task) : undefined
  const planner = plan.planner && talker && talker.state !== plan.planner.state ? { ...plan.planner, state: talker.state } : plan.planner
  return isMoved || planner !== plan.planner ? { ...plan, items, ...(planner ? { planner } : {}) } : null
}
// How far a plan has got, in the panel's words
export const planCounts = (plan: Plan) => {
  const of = (stage: ItemStage) => plan.items.filter(one => itemStage(one) === stage).length
  return { done: of('done'), all: plan.items.length, working: of('working'), waiting: of('waiting'), delivered: of('delivered') }
}
export const planLine = (plan: Plan) => {
  const c = planCounts(plan)
  return [`${c.done} of ${c.all} tasks done`, c.delivered ? `${c.delivered} delivered` : '', c.waiting ? `${c.waiting} waiting` : '', c.working ? `${c.working} working` : ''].filter(Boolean).join(' · ')
}
// What the person picked, kept while the mod runs: the plan open, whether the box for a new plan is open, a removal asked about, and a
// count of presses that makes each button new after one
// (`seen`: the plan whose tab, or a task's tab of it, was drawn last, and `seenItem` the task, `<plan>/<task>`, whose tab was: what
// "meet about the plan" and "meet about the to-do" typed in the chat mean)
export const plansView = { isReading: false, isAboutOpen: false, dropping: '', talking: '', n: 0, seen: '', seenItem: '' }
// A to-do's words in lines of at most `most` letters, broken between words (a word longer than a line is cut where it must)
export const linesOf = (text: string, most: number) => {
  const lines: string[] = []
  let line = ''
  for (const word of text.trim().split(/\s+/))
    for (let rest = word; rest; rest = rest.slice(most)) {
      const piece = rest.slice(0, most)
      if (line && line.length + 1 + piece.length > most) (lines.push(line), (line = ''))
      line = line ? `${line} ${piece}` : piece
    }
  return line ? [...lines, line] : lines
}
// How many letters a to-do's line holds beside its tick and Start: on the desktop about 0.55 of the pane's cells (measured with the
// app's own font at 66 cells: 38 letters to a line), held a little short so a line is never cut; in a terminal the cells less the
// row's other parts
const lineMost = (look: PlanLook) => Math.max(16, Math.floor((look.columns ?? 66) * (look.surface === 'terminal' ? 1 : 0.55)) - (look.surface === 'terminal' ? 22 : 0))
// A heading of the plan's document and what stands under it, up to the next heading as high or higher: `7` is `## 7. …`, never `7a`
export const sectionOf = (doc: string, id: string) => {
  const lines = doc.split('\n')
  const at = lines.findIndex(line => new RegExp(`^#{1,4} ${id.replace(/[^\w]/g, '')}[.:)]?\\s`).test(line))
  if (at < 0) return null
  const level = (/^#+/.exec(lines[at] ?? '')?.[0] ?? '').length
  const end = lines.findIndex((line, n) => n > at && /^#+\s/.test(line) && (/^#+/.exec(line)?.[0] ?? '').length <= level)
  return { head: (lines[at] ?? '').replace(/^#+\s*/, ''), body: lines.slice(at + 1, end < 0 ? undefined : end).join('\n').trim() }
}
// The app draws no pane past 262,144 of its own characters: a longer document is shown up to here, its path said for the rest
const DOC_MOST = 200_000
// A plan's idea up to this long shows whole; a longer one its first paragraph, the rest a press away
const ABOUT_WHOLE = 1600
const pressed = (acts: PlanActs, change: () => void) => () => ((plansView.n += 1), change(), acts.redraw())
// Back to the plan from a to-do or its whole document, or to every plan from the plan
const backButton = (ui: Ui, label: string, acts: PlanActs, change: () => void) => {
  const { Button } = ui as unknown as Parts
  return <Button key={`plan-back-${plansView.n}`} label={`‹ ${label}`} plain dimColor hover={{ scope: 'plan-back', underline: true }} onPress={pressed(acts, change)} />
}
const FILL = '#80808024'
const GREEN = '#5CB85C'
// Meet, beside where the person already asks about it: it opens the box above the chat for what the meeting is for, whose Start
// starts the meeting's task (plans-tab.tsx, meetOpen), and says Close while that box is open. While a meeting about the same thing
// is on, that is said in its place, and its card has Join again
const meetButton = (ui: Ui, look: PlanLook, acts: PlanActs, kind: 'plan' | 'phase' | 'todo', about: string, key: string) => {
  const { Button, Text } = ui as unknown as Parts
  if (!look.isMeet) return null
  return look.meetOn?.includes(about) ? <Text key={`plan-meet-${key}`} color={look.colourOf('working')}>Meeting on</Text> : <Button key={`plan-meet-${key}-${plansView.n}`} label={look.meetBox === about ? 'Close' : 'Meet'} onPress={(press: { surface: string }) => ((plansView.n += 1), acts.meet(kind, about, press.surface), acts.redraw())} />
}

// The bar of how far a plan has got, on the desktop: a part for each stage in its colour, in the order a task goes through them
// from the right (done, delivered, waiting, working), the rest still planned
const doneBar = (ui: Ui, plan: Plan, key: string, look: PlanLook) => {
  const { Box } = ui as unknown as Parts
  const c = planCounts(plan)
  const parts: [string, number, string | undefined][] = [['done', c.done, GREEN], ['delivered', c.delivered, look.colourOf('delivered')], ['waiting', c.waiting, look.colourOf('waiting')], ['working', c.working, look.colourOf('working')], ['planned', c.all - c.done - c.delivered - c.waiting - c.working, undefined]]
  return (
    <Box key={`plan-bar-${key}`} flexDirection="row" height={0.4} backgroundColor="#80808030">
      {parts.map(([name, n, colour]) => (n > 0 ? <Box key={name} flexGrow={n} backgroundColor={colour} /> : null))}
    </Box>
  )
}

// Every plan, each a row that opens it in its place, with New plan above them
export const plansList = (ui: Ui, plans: Plan[], look: PlanLook, acts: PlanActs) => {
  const { Box, Button, Text } = ui as unknown as Parts
  const isDesk = look.surface !== 'terminal'
  return (
    <Box key="plans" flexDirection="column" gap={1} paddingX={2} paddingTop={1}>
      {/* (no title over them: the tab picked says what they are and how many, 4 Dec, the person: "there is no need for a title here") */}
      <Box key="plans-head" flexDirection="row" justifyContent="flex-end">
        <Button key={`plan-new-${plansView.n}`} label="New plan" onPress={(press: { surface: string }) => ((plansView.n += 1), acts.talk('', press.surface))} />
      </Box>
      {plans.map(plan => (
        <Box key={`plan-box-${plan.id}`} flexDirection="column" gap={isDesk ? 0.5 : 0} backgroundColor={FILL} paddingX={2} paddingY={1}>
          <Button key={`plan-row-${plan.id}-${plansView.n}`} plain hover={{ scope: `plan-row-${plan.id}`, underline: true }} onPress={pressed(acts, () => acts.open(plan.id, '', plan.title))}>
            <Text bold wrap="truncate-end">{plan.title}</Text>
          </Button>
          <Box flexDirection="column" gap={isDesk ? 0.5 : 0} paddingLeft={isDesk ? 'xs' : 0}>
            <Text dimColor wrap="truncate-end">{planLine(plan)}</Text>
            {isDesk && plan.items.length ? doneBar(ui, plan, plan.id, look) : null}
          </Box>
        </Box>
      ))}
      {!plans.length ? <Text dimColor wrap="wrap">No plans yet. Press New plan and say what it's for: Claude asks what it needs and writes the plan with you. Start on one of its tasks then has Claude build it.</Text> : null}
    </Box>
  )
}

// The tasks of a phase still planned that Claude can do, not asked for just now; and Start phase, which hands them all to one task,
// where there are two or more
const readyOf = (items: PlanItem[], now: number) => items.filter(one => itemStage(one) === 'planned' && !one.you && !(one.asked && now - one.asked < START_WAIT))
// (and Meet, about the whole phase, beside it)
const manyButton = (ui: Ui, plan: Plan, ready: PlanItem[], key: string, acts: PlanActs, look: PlanLook, phase: string) => {
  const { Box, Button } = ui as unknown as Parts
  const meet = meetButton(ui, look, acts, 'phase', `${plan.id}/${phase}`, key)
  return ready.length > 1 || meet ? (
    <Box key={`plan-many-box-${key}`} flexDirection="row" alignItems="center" gap={2} paddingTop={0.5}>
      {ready.length > 1 ? <Button key={`plan-many-${plan.id}-${key}-${plansView.n}`} label="Start phase" onPress={pressed(acts, () => acts.start(plan.id, ready.map(one => one.id).join(',')))} /> : null}
      {meet}
    </Box>
  ) : null
}
// A plan's to-dos under their phases: each phase once, however its to-dos lie in the file, in the order the plan names its phases,
// those put off after the rest, then any heading it does not name, as its to-dos first come (5 Dec, the person, of to-dos added at
// the end that drew Phase 1 a second time under Phase 3: "Why did the plan add another phase 1 after already having phase 3?")
export const phasesOf = (plan: Plan) => {
  const groups: { head: string; phase?: PlanPhase; items: PlanItem[] }[] = []
  for (const one of plan.items) {
    const head = one.group ?? ''
    const known = groups.find(g => g.head === head)
    if (known) known.items.push(one)
    else groups.push({ head, phase: plan.phases?.find(p => p.name === head), items: [one] })
  }
  const named = (plan.phases ?? []).map(p => p.name)
  const rank = (g: (typeof groups)[number]) => (g.phase?.later ? named.length : 0) + (named.includes(g.head) ? named.indexOf(g.head) : named.length * 2)
  return groups.map((g, n) => ({ g, n })).sort((a, b) => rank(a.g) - rank(b.g) || a.n - b.n).map(one => one.g)
}
// The plans in the panel's own list, under Planned alone: every plan as one row, and the one opened by its name whole in their
// place, so a plan has one look and one place (4 Dec, the person, of a plan drawn small beside its task's card as well: "Why is
// there planned, which has the plan, and then the task that has a small plan?"). All keeps to the cards
export const plansPart = (ui: Ui, plans: Plan[], filter: string, look: PlanLook, acts: PlanActs) => (filter === 'planned' ? plansList(ui, plans, look, acts) : null)

// A plan and each task of it open in a tab of their own, as a task's card does (4 Dec, the person: "opening a plan should open it in
// a new tab, and opening a new to-do should also open it in a new tab, the same way each task that we click opens in a new tab"):
// the tab's id names the plan, and the task after two underscores
export const PLAN_PANE = 'plan-'
export const planPane = (plan: string, item: string) => `${PLAN_PANE}${plan}${item ? `__${item}` : ''}`.replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 64)
// The plan a tab shows, and the task of it, if it shows one
export const planAt = (plans: Plan[], id: string) => {
  for (const plan of plans) {
    if (planPane(plan.id, '') === id) return { plan, item: '' }
    const one = plan.items.find(each => planPane(plan.id, each.id) === id)
    if (one) return { plan, item: one.id }
  }
  return undefined
}
export const PLAN_GONE = "This plan isn't there any more."

// Among the cards, a plan stands only while tasks of it are up, as one line over those cards: its name, which opens it under Plans,
// how much of it is done, and its bar (4 Dec, the person: "I liked before the bar. It's just how it's positioned on the screen"). So
// a task of a plan is found where every task is, under its plan's line, and the plan itself in one place, a press away
export const plansLive = (ui: Ui, plans: Plan[], look: PlanLook, acts: PlanActs) => {
  const { Box, Button, Text } = ui as unknown as Parts
  const isDesk = look.surface !== 'terminal'
  return plans
    .map(plan => ({
      ids: new Set(plan.items.filter(one => one.task && !one.done).map(one => one.task ?? '')),
      head: (
        <Box key={`plan-head-${plan.id}`} flexDirection="column" gap={isDesk ? 0.5 : 0} paddingX={2} paddingTop={1} flexShrink={0}>
          <Box flexDirection="row" gap={2}>
            <Box flexGrow={1} flexShrink={1} minWidth={0}>
              <Button key={`plan-go-${plan.id}-${plansView.n}`} plain hover={{ scope: `plan-go-${plan.id}`, underline: true }} onPress={pressed(acts, () => acts.open(plan.id, '', plan.title))}>
                <Text bold wrap="truncate-end">{`${plan.title} ›`}</Text>
              </Button>
            </Box>
            <Text dimColor>{`${planCounts(plan).done} of ${plan.items.length} done`}</Text>
          </Box>
          {isDesk ? doneBar(ui, plan, `head-${plan.id}`, look) : null}
        </Box>
      ),
    }))
    .filter(one => one.ids.size)
}

// One plan: its tasks under their phases, each with the mark of its stage, and Start, or how the task that took it on stands
export const planPage = (ui: Ui, plan: Plan, look: PlanLook, acts: PlanActs, item = '') => {
  const { Box, Button, Text, Markdown } = ui as unknown as Parts
  const isDesk = look.surface !== 'terminal'
  const doc = look.doc ?? ''
  const readButton = plan.doc ? <Button key={`plan-read-${plansView.n}`} label="Read the whole plan" plain dimColor hover={{ scope: 'plan-read', underline: true }} onPress={pressed(acts, () => (plansView.isReading = true))} /> : null
  // The plan's document whole, as the app draws Markdown
  if (plansView.isReading && !item)
    return (
      <Box key={`plan-doc-${plan.id}`} flexDirection="column" gap={1} paddingTop={1} paddingX={2} paddingBottom={2}>
        {backButton(ui, plan.title, acts, () => (plansView.isReading = false))}
        {doc ? <Markdown text={cutTo(doc, DOC_MOST)} /> : <Text dimColor wrap="wrap">{`The plan's document isn't at ${plan.doc ?? ''} any more.`}</Text>}
        {doc.length > DOC_MOST ? <Text dimColor wrap="wrap">{`The rest is in ${plan.doc ?? ''}.`}</Text> : null}
      </Box>
    )
  const tick = (one: PlanItem) => <Button key={`plan-tick-${one.id}-${plansView.n}`} label={one.done ? '✓' : '○'} plain color={one.done ? GREEN : undefined} dimColor={!one.done} onPress={pressed(acts, () => acts.tick(plan.id, one.id))} />
  // What stands at a task's right: Start while it is planned, then its stage in its colour, Mark as done once delivered
  const side = (one: PlanItem) => {
    const stage = itemStage(one)
    const isAsked = Boolean(one.asked && look.now - one.asked < START_WAIT && !one.task)
    if (stage === 'planned') return isAsked ? <Text key="side" dimColor>Starting</Text> : one.you ? <Text key="side" dimColor>For you</Text> : <Button key={`plan-start-${one.id}-${plansView.n}`} label="Start" onPress={pressed(acts, () => acts.start(plan.id, one.id))} />
    if (stage === 'done') return <Text key="side" color={GREEN}>Done</Text>
    if (stage === 'delivered') return <Button key={`plan-done-${one.id}-${plansView.n}`} label="Mark as done" onPress={pressed(acts, () => acts.done(plan.id, one.id, one.task ?? ''))} />
    const isOver = ['stopped', 'failed', 'interrupted'].includes(stage)
    return (
      <Box key="side" flexDirection="row" gap={2} flexShrink={0}>
        <Text color={look.colourOf(stage)} dimColor={!look.colourOf(stage)}>{(look.words[stage] ?? stage)}</Text>
        {isOver ? <Button key={`plan-again-${one.id}-${plansView.n}`} label="Start again" plain dimColor hover={{ scope: `plan-again-${one.id}`, underline: true }} onPress={pressed(acts, () => acts.start(plan.id, one.id))} /> : null}
      </Box>
    )
  }
  // A task's mark: its stage's, in its colour; what only the person can do has their tick instead
  const mark = (one: PlanItem) => {
    const stage = itemStage(one)
    const colour = stage === 'done' ? GREEN : stage === 'planned' ? undefined : look.colourOf(stage)
    return one.you || !one.task ? tick(one) : <Text key="mark" color={colour} dimColor={!colour}>{STAGE_MARK[stage]}</Text>
  }
  // Under a task that was started, one line that opens its Details: what it does now, or the first line of its result
  const live = (one: PlanItem) => {
    const stage = itemStage(one)
    if (!one.task || stage === 'planned') return null
    const said = stage === 'delivered' || stage === 'done' ? (one.result ?? '') : [one.todo ? `${one.todo} to-dos` : '', one.now ?? ''].filter(Boolean).join(' · ')
    return <Button key={`plan-task-${one.id}-${plansView.n}`} label={cutTo(said || 'Details', 110)} plain dimColor hover={{ scope: `plan-task-${one.id}`, underline: true }} onPress={pressed(acts, () => acts.task(one.task ?? ''))} />
  }
  // A to-do opened: its words, what the task needs to know, its full description and the parts of the plan's document it rests on
  const open = plan.items.find(one => one.id === item)
  if (open)
    return (
      <Box key={`plan-todo-${plan.id}-${open.id}`} flexDirection="column" gap={1} paddingTop={1} paddingX={2} paddingBottom={2}>
        {open.group ? <Text dimColor wrap="wrap">{open.group}</Text> : null}
        <Box flexDirection="row" alignItems="flex-start" gap={1}>
          {tick(open)}
          <Box flexGrow={1} flexShrink={1} minWidth={0}>
            <Text bold wrap="wrap">{open.text}</Text>
          </Box>
          <Box flexShrink={0}>{side(open)}</Box>
        </Box>
        {open.note ? <Text dimColor wrap="wrap">{open.note}</Text> : null}
        {live(open)}
        {/* A question about this one task, or a change to it, said in the box above the chat (4 Dec, the person: "I should be able to
            ask things about a to-do") */}
        <Box flexDirection="row" alignItems="center" gap={2}>
          <Button key={`plan-ask-${open.id}-${plansView.n}`} label="Ask about this task" onPress={(press: { surface: string }) => ((plansView.n += 1), acts.talk(`${plan.id}/${open.id}`, press.surface))} />
          {meetButton(ui, look, acts, 'todo', `${plan.id}/${open.id}`, `todo-${open.id}`)}
        </Box>
        {open.detail ? <Markdown text={open.detail} /> : null}
        {(open.sections ?? []).map(id => {
          const part = doc ? sectionOf(doc, id) : null
          return part ? (
            <Box key={`plan-part-${id}`} flexDirection="column" gap={isDesk ? 0.5 : 0}>
              <Box backgroundColor={FILL} paddingX={1} paddingY={0.5}>
                <Text bold wrap="wrap">{part.head}</Text>
              </Box>
              <Markdown text={cutTo(part.body, DOC_MOST)} />
            </Box>
          ) : null
        })}
        {readButton}
      </Box>
    )
  const row = (one: PlanItem) => (
    <Box key={`plan-item-${one.id}`} flexDirection="row" alignItems="flex-start" gap={1} paddingX={2}>
      {mark(one)}
      {/* A press on the to-do's words opens it in full (4 Dec, the person: "click on the text of the to-do rather than clicking on the small
          arrow"). The app draws a button's words on one line, cut short, so each line of them is a button of its own, broken here
          where the pane's width would break them, all underlined together under the pointer */}
      <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
        {linesOf(one.text, lineMost(look)).map((line, n) => (
          <Button key={`plan-todo-${one.id}-l${n}-${plansView.n}`} label={line} plain dimColor={one.done} hover={{ scope: `plan-todo-${one.id}`, underline: true }} onPress={pressed(acts, () => acts.open(plan.id, one.id, one.text))} />
        ))}
        {one.note && !one.done ? <Text dimColor wrap="truncate-end">{one.note}</Text> : null}
        {live(one)}
      </Box>
      <Box flexShrink={0}>{side(one)}</Box>
    </Box>
  )
  const groups = phasesOf(plan)
  const isDropping = plansView.dropping === plan.id
  return (
    <Box key={`plan-${plan.id}`} flexDirection="column" gap={1} paddingTop={1}>
      <Box key="plan-head" flexDirection="column" gap={isDesk ? 0.5 : 0} paddingX={2}>
        <Box flexDirection="column" gap={isDesk ? 0.5 : 0} paddingLeft={isDesk ? 'xs' : 0}>
          <Text bold wrap="wrap">{plan.title}</Text>
          <Text dimColor wrap="truncate-end">{planLine(plan)}</Text>
          {isDesk && plan.items.length ? doneBar(ui, plan, 'open', look) : null}
        </Box>
        {/* The idea's first paragraph, the rest a press away, so the to-dos stay near the top */}
        {plan.about ? (
          <Box flexDirection="column" paddingTop={isDesk ? 0.5 : 0}>
            <Markdown text={plansView.isAboutOpen || plan.about.length <= ABOUT_WHOLE ? plan.about : (plan.about.split(/\n\s*\n/)[0] ?? '')} />
          </Box>
        ) : null}
        {plan.about && plan.about.length > ABOUT_WHOLE && /\n\s*\n\S/.test(plan.about.trim()) ? <Button key={`plan-about-${plansView.n}`} label={plansView.isAboutOpen ? 'Show less' : 'Show all of it'} plain dimColor hover={{ scope: 'plan-about', underline: true }} onPress={pressed(acts, () => (plansView.isAboutOpen = !plansView.isAboutOpen))} /> : null}
        {readButton}
        <Box flexDirection="row" alignItems="center" gap={2} paddingTop={isDesk ? 0.5 : 0}>
          <Button key={`plan-talk-${plansView.n}`} label="Talk about this plan" onPress={(press: { surface: string }) => ((plansView.n += 1), acts.talk(plan.id, press.surface))} />
          {meetButton(ui, look, acts, 'plan', plan.id, 'plan')}
          {plan.planner && ['working', 'waiting'].includes(plan.planner.state) ? <Text color={look.colourOf(plan.planner.state)} wrap="truncate-end">{`Claude is on it · ${(look.words[plan.planner.state] ?? plan.planner.state)}`}</Text> : null}
        </Box>
      </Box>
      {groups.map((g, n) => (
        <Box key={`plan-group-${n}`} flexDirection="column" gap={isDesk ? 0.5 : 0}>
          {g.head ? (
            <Box flexDirection="column" backgroundColor={FILL} paddingX={2} paddingY={0.5}>
              <Box flexDirection="row" gap={2}>
                <Box flexGrow={1} flexShrink={1} minWidth={0}>
                  <Text bold wrap="wrap">{g.head}</Text>
                </Box>
                {g.phase?.later ? <Text dimColor>Later</Text> : null}
                <Text dimColor>{`${g.items.filter(itemDone).length} of ${g.items.length}`}</Text>
              </Box>
              {g.phase?.about ? <Text dimColor wrap="wrap">{g.phase.about}</Text> : null}
              {manyButton(ui, plan, g.phase?.later ? [] : readyOf(g.items, look.now), `group-${n}`, acts, look, g.head)}
            </Box>
          ) : null}
          {g.items.map(row)}
        </Box>
      ))}
      {!plan.items.length ? (
        <Box paddingX={2}>
          <Text dimColor wrap="wrap">No tasks yet. Talk about this plan, and Claude adds them.</Text>
        </Box>
      ) : null}
      <Box flexDirection="row" alignItems="center" gap={2} paddingX={2} paddingBottom={2}>
        {isDropping ? <Text color="error">{`Remove “${plan.title}” for good?`}</Text> : null}
        {isDropping ? <Button key={`plan-drop-yes-${plansView.n}`} label="Remove it" onPress={pressed(acts, () => ((plansView.dropping = ''), acts.drop(plan.id)))} /> : null}
        <Button key={`plan-drop-${plansView.n}`} label={isDropping ? 'Keep it' : 'Remove plan'} plain dimColor hover={{ scope: 'plan-drop', underline: true }} onPress={pressed(acts, () => (plansView.dropping = isDropping ? '' : plan.id))} />
      </Box>
    </Box>
  )
}
