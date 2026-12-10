// A task with nothing to do until what it started comes back says so in that step's note (`wait: true`), and its step ends there
// with no model asked: in a week of one person's tasks (4 to 10 Dec), 3,552 steps only said "Waiting for the build", each one a
// read of the task's whole context (780M tokens, an eighth of all that tasks read)
import { HANDBACK_PRESS } from './notices'

// What ends such a step: the line the app draws as nothing in a task's chat (it takes system reminders out of an agent's text)
export const PRESS_ANSWER = '<system-reminder>Waiting for an answer.</system-reminder>'

// The calls a waiting step may hold, each with how its result begins when it started: anything else (a refusal, an error, a command
// that ran in the step itself) is the model's to read, so the wait does not stand
const STARTED: Record<string, RegExp> = {
  mcp__codopus__note: /^Noted\.$/,
  mcp__codopus__todo: /^/,
  mcp__codopus__ask: /^Shown on your card/,
  Bash: /^Command running in background with ID:/,
  Agent: /^Async agent launched successfully/,
  SendMessage: /^\{"success":true/,
  Monitor: /^Monitor started/,
}
type Step = { turnId: string; index: number; messageCount: number }
type Block = { type?: unknown; text?: unknown; id?: unknown; name?: unknown; tool_use_id?: unknown; is_error?: unknown; content?: unknown }
const due = new Map<string, { turn: string; step: number; count: number }>()
// The agents whose last step was such a wait: Claude Code's press for a report they cannot give yet is answered the same way
const quiet = new Set<string>()

const blocksOf = (m: unknown): Block[] => {
  const content = (m as { content?: unknown } | undefined)?.content
  return Array.isArray(content) ? (content as Block[]) : typeof content === 'string' ? [{ type: 'text', text: content }] : []
}
const textOf = (content: unknown) => blocksOf({ content }).map(b => (b?.type === 'text' ? String(b.text ?? '') : '')).join('\n')
const roleOf = (m: unknown) => (m as { role?: unknown } | undefined)?.role

// After a step of the model: whether it asked to wait, with only calls that start something
export const waitAsked = (agent: string, e: Step, uses: readonly { name: string; input: unknown }[]) => {
  quiet.delete(agent)
  const asks =
    uses.some(u => u.name === 'mcp__codopus__note' && (u.input as { wait?: unknown } | null)?.wait === true) &&
    uses.every(u => u.name in STARTED && (u.name !== 'Bash' || (u.input as { run_in_background?: unknown } | null)?.run_in_background === true))
  if (asks) due.set(agent, { turn: e.turnId, step: e.index + 1, count: e.messageCount + 2 })
  else due.delete(agent)
}
// Before a step: whether it is answered with no model. The wait stands only when the step that asked for it added nothing but its
// own results (a message or a note that came meanwhile is one more, and the model's to read) and every call of it started
export const waitNow = async (agent: string, e: Step, read: () => Promise<unknown>) => {
  const w = due.get(agent)
  due.delete(agent)
  const wasQuiet = quiet.delete(agent)
  if (!w && !wasQuiet) return false
  const talk = await read().catch(() => undefined)
  if (!Array.isArray(talk)) return false
  const last = talk.at(-1)
  const said = talk.at(-2)
  if (roleOf(last) !== 'user' || roleOf(said) !== 'assistant') return false
  let stands = false
  if (w && w.turn === e.turnId && w.step === e.index && w.count === e.messageCount) {
    const names = new Map(blocksOf(said).filter(b => b?.type === 'tool_use').map(b => [b.id, String(b.name)]))
    const results = blocksOf(last)
    stands = results.length > 0 && results.every(b => b?.type === 'tool_result' && !b.is_error && Boolean(STARTED[names.get(b.tool_use_id) ?? '']?.test(textOf(b.content).trim())))
  } else if (!w && wasQuiet) stands = textOf(blocksOf(last)).includes(HANDBACK_PRESS) && textOf(blocksOf(said)).trim() === PRESS_ANSWER
  if (stands) quiet.add(agent)
  return stands
}
// The step itself, answered with that line and no model asked
export function* quietly(e: { turnId: string; index: number }) {
  yield { kind: 'text', index: 0, text: PRESS_ANSWER } as never
  yield { kind: 'stop', stopReason: 'end_turn', usage: null } as never
  return { turnId: e.turnId, index: e.index, answer: PRESS_ANSWER, toolUses: [], stopReason: 'end_turn', usage: null } as never
}
