// What keeps a task's screen still while the person uses it: pure, kept out of the joined hooks file (asking.tsx, panel.tsx and
// commands.tsx use it). The app builds a pane's drawing anew at each redraw, and a drawing made under the person's hand swings
// the view, pulls it back to a box that holds the cursor, and drops a selection being dragged (10 Dec, Dima's recording: scrolled
// up from the message box, the screen was pulled back about every 40 ms). So a screen scrolled or clicked in stays as drawn for
// PANE_USED, nothing at all is drawn while text is being selected, and the box lets the cursor go once it is scrolled away from.
// Nothing here touches the engine: the hooks pass in the time and what the app said

export const PANE_USED = 8000
const usedAt = new Map<string, number>()
const signs = new Map<string, string>()
const owed = new Map<string, number>()
const lets = new Map<string, number>()
let textAt = 0
let selected = ''
let looked = 0
// (a time before the last one kept is another test's or a clock set back: nothing is held by it)
const within = (from: number, at: number) => from > 0 && at >= from && at - from < PANE_USED

// The task a screen shows, as last known: the hooks forget it for a moment while the panes on screen are counted again
const works = new Map<string, string>()
export const workOf = (pane: string, id?: string) => (id ? (works.set(pane, id), id) : (works.get(pane) ?? ''))
export const paneUsed = (pane: string, at: number) => void usedAt.set(pane, at)
// A click on plain text, where a selection begins (0 ends it: a click on a button or a box)
export const textHold = (at: number) => void (textAt = at)
export const isTextHeld = (at: number) => within(textAt, at)
// True when the person selected something new, asked of the app at most once a second: a selection made any other way than a
// drag from a click the hooks saw
export const selectionNew = async (selection: () => Promise<{ text?: string } | undefined>, at: number) => {
  if (at >= looked && at - looked < 1000) return false
  looked = at
  const text = (await selection().catch(() => undefined))?.text ?? ''
  const isNew = text !== selected && text !== ''
  selected = text
  return isNew
}
// Whether the drawing on a used screen stays: -1 draws it afresh (not in use, or what the person's own press changed, `sign`),
// 0 keeps it, and a number keeps it and says in how many ms to draw again, once for each end of use
export const paneKept = (line: string, pane: string, sign: string, at: number) => {
  const used = usedAt.get(pane) ?? 0
  if (!within(used, at) || signs.get(line) !== sign) return -1
  const until = used + PANE_USED
  if (owed.get(pane) === until) return 0
  owed.set(pane, until)
  return until - at + 20
}
export const paneDrawn = (line: string, sign: string) => void signs.set(line, sign)
// The message box of a task is drawn under a new key each time it lets the cursor go, so the app has no box to pull back to
export const boxLet = (id: string) => void lets.set(id, (lets.get(id) ?? 0) + 1)
export const boxLets = (id: string) => (lets.get(id) ? `-${lets.get(id)}` : '')

// Where a long chat's shown lines begin, by task: kept where it was while the lines from there are at most half again what one
// drawing is meant to hold (`least` is where that many begin, `fresh` where the meant number does). Cut afresh at every new line,
// the page lost a line at its top for each one the task wrote at its end, and all that a person read in between moved up under
// them, the whole time a long chat's task worked (11 Dec)
const froms = new Map<string, { from: number; total: number }>()
export const steadyFrom = (key: string, total: number, fresh: number, least: number) => {
  const was = froms.get(key)
  const from = was && was.total <= total && was.from <= fresh && was.from >= least ? was.from : fresh
  froms.delete(key)
  froms.set(key, { from, total })
  if (froms.size > 200) froms.delete(froms.keys().next().value ?? '')
  return from
}
// What a task's screen draws above its conversation (its head, what it made, what it runs, its result, its helpers), given again
// as it was while the person reads further down: the app keeps no place when what is above grows or shrinks, so a result that
// arrived, a command that began or ended and a file that was made each moved the conversation under the reader (11 Dec, in the
// app: a helper handed in, and the same scroll place showed its result instead of the lines being read). Drawn afresh at the top
// of the page, at a press of the person's own and when something new waits for them (`sign`)
export const ABOVE_HELD = 6
const aboves = new Map<string, { sign: string; drawn: unknown }>()
export const heldAbove = <T>(pane: string, sign: string, isBelow: boolean, fresh: T): T => {
  const was = aboves.get(pane)
  if (isBelow && was?.sign === sign) return was.drawn as T
  aboves.delete(pane)
  aboves.set(pane, { sign, drawn: fresh })
  if (aboves.size > 40) aboves.delete(aboves.keys().next().value ?? '')
  return fresh
}
// What a call is doing, in the app's own chat's words for it while it runs
export const runningWords = (tool: string) =>
  tool === 'Bash' ? 'Running a command' : tool === 'Read' ? 'Reading a file' : ['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool) ? 'Editing a file' : tool === 'Grep' ? 'Searching files' : tool === 'Glob' ? 'Finding files' : tool === 'WebFetch' ? 'Reading a page' : tool === 'WebSearch' ? 'Searching the web' : tool === 'Agent' || tool === 'Task' ? 'Starting a helper' : tool === 'Skill' ? 'Running skill' : 'Using a tool'
