// Plans: saved, named groups of to-dos the person comes back to, each to-do a task a press away (4 Dec, the person: "plans which
// should basically be groups of todos ... and then we can start tasks for those todos"). Each plan is one file,
// ~/.claude/claudopus/plans/<id>.json, in the memory folder every chat on the Mac shares. Start on a to-do has the chat start a task
// whose instructions carry the line `Plan to-do: <plan>/<to-do>`; the chat that started it links the task to the to-do as it starts
// (its instructions are kept, keep.tsx saveBrief), and each time its ledger is saved writes the task's state into the plan, so the
// to-do shows Working, Waiting for you or Delivered and ticks itself once the task hands in its result.
// Pure: the plans-tab part (src/claudopus/plans-tab.tsx) reads and writes the files and hands this what each press does
import type { ElementTable } from 'claude-code'

type Ui = ElementTable
type JSXEl = ReturnType<Ui['Box']>
type Part = (props: Record<string, unknown>) => JSXEl
type Parts = { Box: Part; Text: Part; Button: Part; Markdown: Part; Input?: Part }

// One to-do: its words, the heading it stands under, what a task needs to know of it beyond its words, whether only the person can
// do it (no Start), whether it is ticked (and whether by the person's own press), and the task that took it on: its id, its chat,
// its state as that chat last saw it, and when Start was pressed while no task has it yet
// (`detail` is the to-do in full, in Markdown, and `sections` the headings of the plan's document to show under it, as `7a`)
export type PlanItem = { id: string; text: string; group?: string; note?: string; detail?: string; sections?: string[]; you?: boolean; done?: boolean; byHand?: boolean; task?: string; chat?: string; state?: string; asked?: number }
// A plan: its name, the folder and topic its tasks work in, the document with the details of each to-do, and its to-dos in order
// (`about` is the whole idea of the plan, in Markdown, shown above its to-dos)
// (`planner` is the task the person talks the plan over with, as its to-dos' tasks are kept)
// (`phases` say what each heading achieves, by its name)
export type Plan = { id: string; title: string; about?: string; phases?: { name: string; about?: string }[]; folder?: string; topic?: string; doc?: string; made?: number; planner?: { task: string; chat: string; state: string }; items: PlanItem[] }
export type PlanActs = {
  redraw: () => void
  open: (plan: string) => void
  // The box above the chat, opened to talk a plan over with Claude: a new one (no id) or this one
  talk: (plan: string, surface: string) => void
  tick: (plan: string, item: string) => void
  start: (plan: string, item: string) => void
  drop: (plan: string) => void
}
// (`doc` is the text of the plan's document, read only while a to-do or the whole plan is open)
// (`columns`: the pane's width in the app's cells, which sets how many letters a to-do's line holds)
export type PlanLook = { surface: string; now: number; columns?: number; doc?: string; wordOf: (state: string) => string; colourOf: (state: string) => string | undefined }

export const PLANS_DIR = 'plans'
const SAFE_ID = /^[\w-]{1,80}$/
// A Start pressed whose task never linked (the chat left the line out, or started none) offers Start again after this long
export const START_WAIT = 10 * 60_000
const RESULT_STATES = new Set(['delivered', 'done'])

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
export const asked = (plan: Plan, item: string, now: number): Plan => ({ ...plan, items: plan.items.map(one => (one.id === item ? { ...one, asked: now } : one)) })

// The line the chat is asked to keep in the task's instructions, and finding it there
export const PLAN_LINE = 'Plan to-do:'
export const planLinkOf = (prompt: string) => {
  const m = /Plan to-do:\s*([\w-]{1,80})\/([\w-]{1,80})/.exec(prompt)
  return m ? { plan: m[1] ?? '', item: m[2] ?? '' } : null
}
// What the panel sends the chat for a press on Start
// (a to-do's full words go with it, up to this many characters; the plan's document holds the rest)
const DETAIL_SENT = 4000
const cutTo = (text: string, most: number) => (text.length <= most ? text : `${text.slice(0, most - 1).trimEnd()}…`)
export const startText = (plan: Plan, one: PlanItem, who: string) =>
  `From the Claudopus panel: ${who} pressed Start on a to-do of the plan "${plan.title}": "${one.text}". Start one task whose job is this to-do${one.note ? ` (${one.note})` : ''}${one.detail ? `. The to-do in full: ${cutTo(one.detail.replace(/\s+/g, ' '), DETAIL_SENT)}` : ''}${plan.folder ? `, working in ${plan.folder}` : ''}${plan.topic ? `, on the topic "${plan.topic}"` : ''}${plan.doc ? `. The plan's details are in ${plan.doc}` : ''}. Put this line in the task's instructions as it stands, so the plan follows the task: ${PLAN_LINE} ${plan.id}/${one.id}`
// The person talks a plan over with Claude in the box above the chat, never typing its to-dos: a task asks them what it needs, then
// writes the plan and keeps changing it on each message until it is settled, and its to-dos are then built by tasks of their own
// (4 Dec, the person: "adding to-dos should be done by AI ... we can keep iterating the plan so that it keeps updating and improving")
export const PLAN_NEW = 'plans-new'
export const PLAN_WORK = 'Plan to work on:'
export const planWorkOf = (prompt: string) => /Plan to work on:\s*([\w-]{1,80})/.exec(prompt)?.[1] ?? ''
// The box's heading
export const planBoxHead = (plan: Plan | undefined) => (plan ? `↳ About the plan “${cutTo(plan.title, 50)}”` : '↳ A new plan')
// What the box sends the chat
export const talkText = (plan: Plan | undefined, text: string, who: string, folder: string) => {
  const keep = `It reads the plan file again just before each write and keeps what it did not mean to change, above all each to-do's id, tick and the task that took it on. It asks ${who} with the ask tool whenever it needs a decision, and changes the plan again on each message until ${who} says it is settled`
  const shape = `the shape the task rules give: a title, the whole idea kept short in about, the folder and topic its tasks work in, phases each with a line on what it achieves, and the to-dos under them in the order they can be built, each a short line with a detail that holds everything needed to do it (what, why, where, what it waits on, how to know it is done) without pointing at sections of another document, saying which can be built side by side`
  return plan
    ? `From the Claudopus panel: ${who} wrote about the plan "${plan.title}" (${folder}/${plan.id}.json): "${text}". If a task is already working on this plan, pass it to that task. Otherwise start one task that works on the plan with ${who}: it reads the plan file, answers, and changes the plan as they agree, in ${shape}. ${keep}. Put this line in the task's instructions as it stands: ${PLAN_WORK} ${plan.id}`
    : `From the Claudopus panel: ${who} wants a new plan: "${text}". Start one task that works the plan out with ${who}: it asks what it needs to know, then writes the plan to ${folder}/<a short id>.json in ${shape}, and tells ${who} it is in the Plans tab. ${keep}. Put this line in the task's instructions as it stands: ${PLAN_WORK} ${PLAN_NEW}`
}
// The task that talks a plan over, linked to it as it starts
export const worked = (plan: Plan, chat: string, task: string): Plan => ({ ...plan, planner: { task, chat, state: 'working' } })
// A task started for a to-do: linked to it, at work
export const linked = (plan: Plan, item: string, chat: string, task: string): Plan | null =>
  plan.items.some(one => one.id === item) ? { ...plan, items: plan.items.map(one => (one.id === item ? { ...one, task, chat, state: 'working', done: false, byHand: false, asked: undefined } : one)) } : null
// The states a chat's tasks stand in now, written into every to-do one of them took on; a to-do ticks once its task hands in its result
// and unticks when it goes back to work, unless the person ticked it themselves. Null when nothing moved
export const followed = (plan: Plan, chat: string, tasks: { id: string; state: string }[]): Plan | null => {
  let isMoved = false
  const items = plan.items.map(one => {
    const task = one.chat === chat ? tasks.find(t => t.id === one.task) : undefined
    if (!task || task.state === one.state) return one
    isMoved = true
    const done = RESULT_STATES.has(task.state) ? true : task.state === 'working' || task.state === 'waiting' ? false : itemDone(one)
    return { ...one, state: task.state, done: one.byHand ? itemDone(one) : done }
  })
  const talker = plan.planner && plan.planner.chat === chat ? tasks.find(t => t.id === plan.planner?.task) : undefined
  const planner = plan.planner && talker && talker.state !== plan.planner.state ? { ...plan.planner, state: talker.state } : plan.planner
  return isMoved || planner !== plan.planner ? { ...plan, items, ...(planner ? { planner } : {}) } : null
}
// How far a plan has got, in the panel's words
export const planCounts = (plan: Plan) => {
  const done = plan.items.filter(itemDone).length
  const of = (state: string) => plan.items.filter(one => !itemDone(one) && one.state === state).length
  return { done, all: plan.items.length, working: of('working'), waiting: of('waiting'), delivered: plan.items.filter(one => one.state === 'delivered').length }
}
export const planLine = (plan: Plan) => {
  const c = planCounts(plan)
  return [`${c.done} of ${c.all} to-dos done`, c.waiting ? `${c.waiting} waiting for you` : '', c.working ? `${c.working} working` : ''].filter(Boolean).join(' · ')
}

// What the person picked, kept while the mod runs: the plan open, whether the box for a new plan is open, a removal asked about, and a
// count of presses that makes each button new after one
export const plansView = { open: '', item: '', isReading: false, isAboutOpen: false, dropping: '', talking: '', n: 0 }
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

// The bar of how much is done, on the desktop
const doneBar = (ui: Ui, plan: Plan, key: string) => {
  const { Box } = ui as unknown as Parts
  const c = planCounts(plan)
  return (
    <Box key={`plan-bar-${key}`} flexDirection="row" height={0.4} backgroundColor="#80808030">
      {c.done ? <Box key="on" flexGrow={c.done} backgroundColor={GREEN} /> : null}
      {c.all - c.done ? <Box key="off" flexGrow={c.all - c.done} /> : null}
    </Box>
  )
}

// Every plan, each a row that opens it, with New plan above them
export const plansList = (ui: Ui, plans: Plan[], look: PlanLook, acts: PlanActs) => {
  const { Box, Button, Text } = ui as unknown as Parts
  const isDesk = look.surface !== 'terminal'
  return (
    <Box key="plans" flexDirection="column" gap={1} paddingX={2} paddingTop={1}>
      <Box key="plans-head" flexDirection="row" alignItems="center" gap={2}>
        <Box flexGrow={1} flexShrink={1} minWidth={0}>
          <Text bold>{`Plans ${plans.length}`}</Text>
        </Box>
        <Button key={`plan-new-${plansView.n}`} label="New plan" onPress={(press: { surface: string }) => ((plansView.n += 1), acts.talk('', press.surface))} />
      </Box>
      {plans.map(plan => (
        <Box key={`plan-box-${plan.id}`} flexDirection="column" gap={isDesk ? 0.5 : 0} backgroundColor={FILL} paddingX={2} paddingY={1}>
          <Button key={`plan-row-${plan.id}-${plansView.n}`} plain hover={{ scope: `plan-row-${plan.id}`, underline: true }} onPress={pressed(acts, () => ((plansView.item = ''), (plansView.isReading = false), acts.open(plan.id)))}>
            <Text bold wrap="truncate-end">{plan.title}</Text>
          </Button>
          <Box flexDirection="column" gap={isDesk ? 0.5 : 0} paddingLeft={isDesk ? 'xs' : 0}>
            <Text dimColor wrap="truncate-end">{planLine(plan)}</Text>
            {isDesk && plan.items.length ? doneBar(ui, plan, plan.id) : null}
          </Box>
        </Box>
      ))}
      {!plans.length ? <Text dimColor wrap="wrap">No plans yet. Press New plan and say what it's for: Claude asks what it needs and writes the plan with you. Start on a to-do then has Claude build it as a task.</Text> : null}
    </Box>
  )
}

// One plan: its to-dos under their headings, each with its tick, and Start, or the state of the task that took it on
export const planPage = (ui: Ui, plan: Plan, look: PlanLook, acts: PlanActs) => {
  const { Box, Button, Text, Markdown } = ui as unknown as Parts
  const isDesk = look.surface !== 'terminal'
  const doc = look.doc ?? ''
  const readButton = plan.doc ? <Button key={`plan-read-${plansView.n}`} label="Read the whole plan" plain dimColor hover={{ scope: 'plan-read', underline: true }} onPress={pressed(acts, () => ((plansView.isReading = true), (plansView.item = '')))} /> : null
  // The plan's document whole, as the app draws Markdown
  if (plansView.isReading)
    return (
      <Box key={`plan-doc-${plan.id}`} flexDirection="column" gap={1} paddingTop={1} paddingX={2} paddingBottom={2}>
        {backButton(ui, plan.title, acts, () => (plansView.isReading = false))}
        {doc ? <Markdown text={cutTo(doc, DOC_MOST)} /> : <Text dimColor wrap="wrap">{`The plan's document isn't at ${plan.doc ?? ''} any more.`}</Text>}
        {doc.length > DOC_MOST ? <Text dimColor wrap="wrap">{`The rest is in ${plan.doc ?? ''}.`}</Text> : null}
      </Box>
    )
  const side = (one: PlanItem) => {
    const isAsked = Boolean(one.asked && look.now - one.asked < START_WAIT && !one.task)
    if (isAsked) return <Text key="side" dimColor>Starting</Text>
    if (one.state && one.task) {
      const isOver = ['stopped', 'failed', 'interrupted'].includes(one.state)
      return (
        <Box key="side" flexDirection="row" gap={2} flexShrink={0}>
          <Text color={look.colourOf(one.state)} dimColor={!look.colourOf(one.state)}>{look.wordOf(one.state)}</Text>
          {isOver && !one.done ? <Button key={`plan-again-${one.id}-${plansView.n}`} label="Start again" plain dimColor hover={{ scope: `plan-again-${one.id}`, underline: true }} onPress={pressed(acts, () => acts.start(plan.id, one.id))} /> : null}
        </Box>
      )
    }
    if (one.done) return null
    return one.you ? <Text key="side" dimColor>For you</Text> : <Button key={`plan-start-${one.id}-${plansView.n}`} label="Start" onPress={pressed(acts, () => acts.start(plan.id, one.id))} />
  }
  const tick = (one: PlanItem) => <Button key={`plan-tick-${one.id}-${plansView.n}`} label={one.done ? '✓' : '○'} plain color={one.done ? GREEN : undefined} dimColor={!one.done} onPress={pressed(acts, () => acts.tick(plan.id, one.id))} />
  // A to-do opened: its words, what the task needs to know, its full description and the parts of the plan's document it rests on
  const open = plan.items.find(one => one.id === plansView.item)
  if (open)
    return (
      <Box key={`plan-todo-${plan.id}-${open.id}`} flexDirection="column" gap={1} paddingTop={1} paddingX={2} paddingBottom={2}>
        {backButton(ui, plan.title, acts, () => (plansView.item = ''))}
        {open.group ? <Text dimColor wrap="wrap">{open.group}</Text> : null}
        <Box flexDirection="row" alignItems="flex-start" gap={1}>
          {tick(open)}
          <Box flexGrow={1} flexShrink={1} minWidth={0}>
            <Text bold wrap="wrap">{open.text}</Text>
          </Box>
          <Box flexShrink={0}>{side(open)}</Box>
        </Box>
        {open.note ? <Text dimColor wrap="wrap">{open.note}</Text> : null}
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
      {tick(one)}
      {/* A press on the to-do's words opens it in full (4 Dec, the person: "click on the text of the to-do rather than clicking on the small
          arrow"). The app draws a button's words on one line, cut short, so each line of them is a button of its own, broken here
          where the pane's width would break them, all underlined together under the pointer */}
      <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
        {linesOf(one.text, lineMost(look)).map((line, n) => (
          <Button key={`plan-todo-${one.id}-l${n}-${plansView.n}`} label={line} plain dimColor={one.done} hover={{ scope: `plan-todo-${one.id}`, underline: true }} onPress={pressed(acts, () => (plansView.item = one.id))} />
        ))}
        {one.note && !one.done ? <Text dimColor wrap="truncate-end">{one.note}</Text> : null}
      </Box>
      <Box flexShrink={0}>{side(one)}</Box>
    </Box>
  )
  const groups: { head: string; items: PlanItem[] }[] = []
  for (const one of plan.items) {
    const last = groups.at(-1)
    if (last && last.head === (one.group ?? '')) last.items.push(one)
    else groups.push({ head: one.group ?? '', items: [one] })
  }
  const isDropping = plansView.dropping === plan.id
  return (
    <Box key={`plan-${plan.id}`} flexDirection="column" gap={1} paddingTop={1}>
      <Box key="plan-head" flexDirection="column" gap={isDesk ? 0.5 : 0} paddingX={2}>
        {backButton(ui, 'Plans', acts, () => acts.open(''))}
        <Box flexDirection="column" gap={isDesk ? 0.5 : 0} paddingLeft={isDesk ? 'xs' : 0}>
          <Text bold wrap="wrap">{plan.title}</Text>
          <Text dimColor wrap="truncate-end">{planLine(plan)}</Text>
          {isDesk && plan.items.length ? doneBar(ui, plan, 'open') : null}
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
          {plan.planner && ['working', 'waiting'].includes(plan.planner.state) ? <Text color={look.colourOf(plan.planner.state)} wrap="truncate-end">{`Claude is on it · ${look.wordOf(plan.planner.state)}`}</Text> : null}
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
                <Text dimColor>{`${g.items.filter(itemDone).length} of ${g.items.length}`}</Text>
              </Box>
              {plan.phases?.find(one => one.name === g.head)?.about ? <Text dimColor wrap="wrap">{plan.phases.find(one => one.name === g.head)?.about}</Text> : null}
            </Box>
          ) : null}
          {g.items.map(row)}
        </Box>
      ))}
      {!plan.items.length ? (
        <Box paddingX={2}>
          <Text dimColor wrap="wrap">No to-dos yet. Talk about this plan, and Claude adds them.</Text>
        </Box>
      ) : null}
      <Box flexDirection="row" alignItems="center" gap={2} paddingX={2} paddingBottom={2}>
        {isDropping ? <Text color="error">{`Remove “${plan.title}” for good?`}</Text> : null}
        {isDropping ? <Button key={`plan-drop-yes-${plansView.n}`} label="Remove it" onPress={pressed(acts, () => ((plansView.dropping = ''), (plansView.open = ''), acts.drop(plan.id)))} /> : null}
        <Button key={`plan-drop-${plansView.n}`} label={isDropping ? 'Keep it' : 'Remove plan'} plain dimColor hover={{ scope: 'plan-drop', underline: true }} onPress={pressed(acts, () => (plansView.dropping = isDropping ? '' : plan.id))} />
      </Box>
    </Box>
  )
}
