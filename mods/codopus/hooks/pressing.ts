// What a press on a card does next, said where its button was: what is happening while the call it let through runs, then what came
// of it, and the same action asked once (9 Dec, the person: "I've been clicking Delete two or three times... I'm not sure whether
// it's actually done it or not"). Pure: the gate (gate.tsx) and the call's end (work.tsx) use it
import type { Act } from './confirm'
import { pushedSaid } from './glance'
import { refusalOf } from './plain'

const cut = (text: string, most: number) => (text.length > most ? `${text.slice(0, most - 1).trimEnd()}…` : text)
const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

// What a button's words are doing, then done, by its first word: Delete it → Deleting… / Deleted
const DOING: [RegExp, string, string][] = [
  [/^delete|^remove|^empty/i, 'Deleting…', 'Deleted'],
  [/^replace/i, 'Replacing…', 'Replaced'],
  [/^throw/i, 'Throwing them away…', 'Thrown away'],
  [/^send|^pay|^make the payment|^buy/i, 'Sending…', 'Sent'],
  [/^put it live|^deploy/i, 'Going live…', 'Live'],
  [/^publish/i, 'Publishing…', 'Published'],
  [/^push/i, 'Pushing…', 'Pushed'],
  [/^release/i, 'Releasing…', 'Released'],
  [/^merge/i, 'Merging…', 'Merged'],
  [/^change|^make the change/i, 'Changing it…', 'Changed'],
]
const doingOf = (label: string) => DOING.find(([test]) => test.test(label.trim())) ?? [/./, 'Running…', 'Done']
// The line while the call runs, and once it ended: `end` is how it ended
export const pressGoing = (label: string) => `You pressed “${label}” · ${doingOf(label)[1]}`
export type PressEnd = { isError?: boolean; why?: string; isBackground?: boolean; isRefused?: boolean }
export const pressEnded = (label: string, end: PressEnd) => `You pressed “${label}” · ${pressCame(label, end)}`
export const pressCame = (label: string, end: PressEnd) =>
  `${end.isRefused ? 'Claude Code stopped the call, so Codopus runs it for you' : end.isBackground ? 'Started, it runs in the background' : end.isError ? `It didn't go through${end.why ? `: ${cut(oneLine(end.why), 90)}` : ''}` : doingOf(label)[2]}`
// The first line of what a call that failed said, for its line (an exit code alone says nothing)
export const failedWhy = (result: unknown) =>
  String(typeof result === 'string' ? result : ((result as { stderr?: unknown; stdout?: unknown } | undefined)?.stderr ?? JSON.stringify(result ?? '')))
    .split('\n')
    .map(line => line.trim())
    .find(line => line && !/^exit code \d+$/i.test(line)) ?? ''

// Every act found in one call is one card with one press: the first act's question, what each says under it, and the others named
// (9 Dec: one chained gh delete-and-add raised two cards, one after the other, so a press seemed to do nothing)
export const foldActs = (acts: Act[]): Act[] => {
  if (acts.length < 2) return acts
  const [first, ...rest] = acts as [Act, ...Act[]]
  const lines = [...first.lines]
  for (const act of rest) for (const line of [`It also asks: ${act.ask.replace(/\?$/, '')}.`, ...act.lines]) if (!lines.includes(line)) lines.push(line)
  return [{ ...first, lines }]
}
// Whether a call asks for the same act as one already pressed: the very same command, or every act in it among those pressed
export const isSameAct = (was: { command: string; asks: string[] }, command: string, asks: string[]) => was.command === command || (asks.length > 0 && asks.every(ask => was.asks.includes(ask)))

// A task's call for the same act again after the press, while it runs or once it went through: never asked again, and the task told
export const CONFIRM_ALREADY = (yes: string, isRunning: boolean) =>
  `Not run again: {name} already pressed "${yes}" for this same act on its card, and it ${isRunning ? 'is running now' : 'went through'}. Don't run it again, nor in steps. To see what came of it, read it back another way (a command that only reads).`
// A task's question asked while one of its own is still open: it waits its turn under that one
export const ASK_QUEUED = (open: string, who: string) =>
  `Queued on your card under your open question ("${cut(open, 100)}"): ${who} sees this one as next, and it shows with its buttons once they answer that one. Its answer comes to you as a message naming it. Don't ask either again, and with nothing else to do, end your step.`
// What a card says of its next question, under the one open now
export const NEXT_LINE = (text: string) => `Next: “${cut(text, 90)}” · after this one`
// The press a card keeps, with what came of it (`label`: its words), the newest such press of that card
export const withCame = <T extends { id: string; answered?: { isPress?: true; said: string; came?: string }[] }>(list: T[], card: string, label: string, came: string): T[] =>
  list.map(one => {
    const at = one.id === card ? (one.answered ?? []).findLastIndex(was => was.isPress && was.said === label) : -1
    return at < 0 ? one : { ...one, answered: one.answered?.map((was, n) => (n === at ? { ...was, came } : was)) }
  })
// What a go-ahead pressed on a question does next, after its line: going while its task works on it, done once its result says it is
// out (glance.tsx, pushedSaid), and nothing for any other button
export const goesOf = (one: { status: string; reportAt?: number; answer: string }, was: { isPermission?: true; answeredAt: number; said: string }) => {
  const going = was.isPermission ? '' : pushedSaid({ at: was.answeredAt, label: was.said }, 0, one)
  return !going || /^✓ (?:Going…|Done)$/.test(going) ? '' : going.replace(/^✓ /, ' · ')
}
// How the call a press let through ended, from what came back: Claude Code's own block of a confirmed call is no failure, as Codopus
// runs it then on that press (runit.tsx, runConfirmed)
export const pressEndOf = (r: { deny?: string; isError?: boolean; result?: unknown }, call: unknown, isConfirmed: boolean): PressEnd => {
  const isRefused = Boolean(refusalOf(r)) && isConfirmed
  return { isError: Boolean(r.deny || r.isError) && !isRefused, why: failedWhy(r.deny ?? r.result), isRefused, isBackground: Boolean((call as { run_in_background?: unknown } | undefined)?.run_in_background) }
}
// A card's questions queued under an open one of the same asker that come up now: each once none of its asker's is open (`id`: the
// card's own, the asker of a question that names none)
type Asked = { from?: string; isResult?: boolean; replied?: unknown; refused?: boolean; rule?: string }
export const nextUp = <A extends Asked>(id: string, asks: A[], next: A[]) => {
  const isOpen = (list: A[], from: string) => list.some(ask => (ask.from ?? id) === from && !ask.isResult && !ask.replied && !ask.refused && !ask.rule)
  const up: A[] = []
  for (const ask of next) if (!isOpen([...asks, ...up], ask.from ?? id)) up.push(ask)
  return { up, rest: next.filter(ask => !up.includes(ask)) }
}
