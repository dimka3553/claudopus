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
