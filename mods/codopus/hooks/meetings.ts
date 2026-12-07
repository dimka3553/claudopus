import type { Plan, PlanItem } from './plans'

// Talking with Codopus (6 Dec, the person: "the second one makes more sense, because if you could start the tasks immediately and
// if you could have the context and know what's going on throughout, it would be the best"): no room and no meeting task. Talk, in
// the bar above the chat or beside a plan, a phase, a to-do or a delivered card, opens a small voice window over the chat (bin/meet
// open --talk, meet/meet.py); what the person says there goes into this chat as their message, and the chat's reply is said back by
// the voice. A talk about a plan or a result keeps what it is about in its folder's about.json, which the voice reads as it opens.
// Pure: talking.tsx runs the window and carries the words both ways; plans-tab.tsx and panel.tsx draw the buttons
// talking.tsx: Talk opens the window at once, with nothing said in the chat and nothing asked first; pressed again while it is open,
// the window comes to the front; End talk, or its window closed, ends it, and the next Talk just starts a new one. The person's words
// go into the chat from inside a drawing of the bar or the panel, never from the watch that hears them: a message the mod sends with
// no hook of its own around it runs with every hook of the mod left out (prompts.tsx, sendOwn), so its turn would neither carry what
// the talk is about nor give its reply back to the voice. The window's process starts apart (TALK_START), as no command time limit
// may cut a talk; until its server answers (room.json) the watch looks every half second for twenty seconds, and a window that could
// not open for want of the voice's key says so in its log (bin/meet's exit 3)
// Parked (7 Dec, the person: "park for now the meeting feature keep it in code but remove all of its usage. its a nice demo but not
// truly useful"): no Talk button, Config section or typed meeting opens it, and config.json's `meetings` no longer turns it on;
// talking.tsx, this module, meet/ and window/ stay as they are, and false here brings every way in back
export const TALK_PARKED = true
export const MEETINGS_DIR = 'meetings'
// The voice of a meeting (config.json's `meetVoice`, the model and the voice in one, as meet.py's setting() reads it), each shown by
// the voice's name. The first is what the room uses with none set
export const MEET_VOICES = ['marin', 'cedar', 'gleam', 'meridian', 'halo', 'vesper', 'willow', 'stone', 'pearl', 'ripple'].map(voice => ({ value: `gpt-live-1.1 ${voice}`, label: `${voice.charAt(0).toUpperCase()}${voice.slice(1)}` }))
export const meetVoiceOf = (value: unknown) => (MEET_VOICES.some(one => one.value === value) ? String(value) : MEET_VOICES[0]?.value ?? '')

export type MeetKind = 'plan' | 'todo' | 'phase' | 'delivery' | 'idea'
// A delivered task a meeting is about: its id, its words, its result file and its worktree, when known
export type MeetTask = { id: string; title: string; result?: string; worktree?: string }
// What a meeting is about: `about` as its rules read it, `title` what its folder and card are named after, `plan` the plan's file
export type Meet = { kind: MeetKind; about: string; title: string; plan?: string; tasks?: MeetTask[] }
const cutTo = (text: string, most: number) => (text.length <= most ? text : `${text.slice(0, most - 1).trimEnd()}…`)
const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

// The folder's name, as meet.py names one from a short name: the day, then the name in small letters and dashes; a second meeting
// on the same day about the same thing gets -2, -3
export const meetSlug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 40).replace(/-+$/, '') || 'meeting'
export const meetFolder = (dir: string, title: string, day: string, taken: readonly string[]) => {
  const base = `${day}-${meetSlug(title)}`
  let name = base
  for (let n = 2; taken.includes(name); n += 1) name = `${base}-${n}`
  return `${dir}/${MEETINGS_DIR}/${name}`
}
// The day as the computer's clock has it, 2026-12-04
export const meetDay = (at: number) => {
  const d = new Date(at)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// What a talk said aloud is about, for the chat to have with the words: the plan's file, the to-do or phase, the result to read
export const talkAbout = (m: Meet) =>
  [
    `It is about ${MEET_WORD[m.kind]} “${oneLine(cutTo(m.title, 200))}”${m.kind === 'idea' ? '' : ` (${m.about})`}.`,
    ...(m.plan ? [`Its plan: ${m.plan}`] : []),
    ...(m.tasks ?? []).flatMap(t => [`Task: ${t.id} · ${oneLine(cutTo(t.title, 120))}`, ...(t.result ? [`Its result: ${t.result}`] : []), ...(t.worktree ? [`Its worktree: ${t.worktree}`] : [])]),
  ].join('\n')
const MEET_WORD: Record<MeetKind, string> = { plan: 'the plan', todo: 'the to-do', phase: 'the phase', delivery: 'the delivered task', idea: 'a new idea' }

// What the window hands over as the person stops speaking (meet next --json): their own words, as they said them, and the id the
// chat's reply is said back under; the call's end; or nothing yet
export type TalkEvent = { kind: 'question'; id: string; said: string } | { kind: 'ended'; why: string } | { kind: 'none' }
export const talkEventOf = (text: string): TalkEvent | undefined => {
  const line = text.trim().split('\n').filter(Boolean).pop() ?? ''
  try {
    const e = JSON.parse(line) as { kind?: unknown; id?: unknown; said?: unknown; text?: unknown; why?: unknown }
    if (e.kind === 'question' && typeof e.id === 'string' && e.id) {
      // (their words since the last hand-over; where the window had none, their last line of what was said last)
      const last = String(e.text ?? '').split('\n').filter(one => /^you:/i.test(one)).pop()?.replace(/^you:\s*/i, '') ?? ''
      return { kind: 'question', id: e.id, said: oneLine(String(e.said ?? '') || last) }
    }
    if (e.kind === 'ended') return { kind: 'ended', why: String(e.why ?? '') }
    if (e.kind === 'none') return { kind: 'none' }
  } catch {
    // not the window's line
  }
  return undefined
}
// The chat's reply as the voice gets it: the words before anything to read (a list, code, a table, a picture, a path), without the
// marks of Markdown, at most about a short paragraph; the voice says its gist in its own words, and the rest stays on the screen
export const TALK_SAY_MOST = 700
export const spokenOf = (answer: string) => {
  const kept: string[] = []
  for (const raw of answer.replace(/```[\s\S]*?(```|$)/g, '\n\n---\n\n').split(/\n{2,}/)) {
    const part = raw.trim()
    if (!part) continue
    if (/^(?:[-*+] |\d+[.)] |\||#|!\[|>|---)/.test(part) || /^\/(?:Users|private|tmp|var|home)\//.test(part)) {
      if (kept.length) break
      continue
    }
    kept.push(part)
    if (kept.join(' ').length >= TALK_SAY_MOST / 2) break
  }
  const said = oneLine(kept.join(' ').replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))
  return cutTo(said, TALK_SAY_MOST)
}

// A meeting asked for in the chat, in the person's own words: "meet about the plan", "let's have a meeting about pricing", "can we
// meet about this task". Only a message that begins so, and is short, asks for one
const TYPED_MEET =
  /^(?:(?:ok(?:ay)?|so|please|hey|now)[,\s]+)?(?:(?:let'?s|let us|can we|could we|shall we|i (?:want|would like|'d like) to|we should)\s+)?(?:(?:have|hold|start|set up|do|open)\s+(?:a|an)\s+)?(?:meet|meeting)\s+(?:about|on|over)\s+([\s\S]{1,300}?)[\s.!?]*$/i
export type MeetAsked = { kind: 'plan' | 'todo' | 'phase' | 'task' | 'idea'; words: string }
export const typedMeet = (text: string): MeetAsked | undefined => {
  const said = TYPED_MEET.exec(text.trim())?.[1]?.trim()
  if (!said) return undefined
  const m = /^(?:the|this|that|our|my)\s+(whole\s+plan|plan|to-?do|phase|task|result|delivery)\b[\s,:]*(?:(?:for|of|about|called|named)\s+)?([\s\S]*)$/i.exec(said)
  const what = (m?.[1] ?? '').toLowerCase().replace(/^whole\s+/, '')
  const rest = (m?.[2] ?? '').trim()
  if (what === 'plan') return { kind: 'plan', words: rest }
  if (what === 'todo' || what === 'to-do') return { kind: 'todo', words: rest }
  if (what === 'phase') return { kind: 'phase', words: rest }
  if (what) return { kind: 'task', words: rest }
  return { kind: 'idea', words: said }
}
// The plan or phase words name: the one whose name shares the most words of three letters or more with them
const wordsOf = (text: string) => new Set(text.toLowerCase().split(/[^a-z0-9]+/).filter(word => word.length > 2 && !['the', 'and', 'for', 'plan', 'phase'].includes(word)))
export const namedBy = <T>(words: string, ones: readonly T[], nameOf: (one: T) => string) => {
  const said = wordsOf(words)
  let best: T | undefined
  let most = 0
  for (const one of ones) {
    const n = [...wordsOf(nameOf(one))].filter(word => said.has(word)).length
    if (n > most) (best = one), (most = n)
  }
  return best
}
// A plan's name said whole in an idea's words ("a meeting about the seed shop") is that plan
export const isNamedWhole = (words: string, name: string) => {
  const own = [...wordsOf(name)]
  const said = wordsOf(words)
  return own.length > 0 && own.every(word => said.has(word))
}

// What a meeting typed in the chat is about, of the plans and the delivered cards (newest first): the plan its words name, else the
// one whose tab was seen last; the to-do, phase or card they name, else the one seen last or the first; an idea that names a plan
// whole is that plan. `seenItem` is `<plan id>/<to-do id>`
export type TypedPick<C> = { card: C } | { plan: Plan; kind: 'plan' | 'phase' | 'todo'; about: string } | { idea: Meet }
export const typedPick = <C>(asked: MeetAsked, plans: Plan[], cards: C[], titleOf: (card: C) => string, seenPlan: string, seenItem: string): TypedPick<C> | undefined => {
  const [itemPlan = '', itemId = ''] = seenItem.split('/')
  const words = asked.words
  const plan = (words && namedBy(words, plans, one => one.title)) || plans.find(one => one.id === (asked.kind === 'todo' ? itemPlan : seenPlan)) || (asked.kind === 'plan' ? plans[0] : undefined)
  const phases = [...new Set(plan?.items.map(one => one.group ?? '').filter(Boolean))]
  const item = plan && ((words && namedBy(words, plan.items, one => one.text)) || (plan.id === itemPlan ? plan.items.find(one => one.id === itemId) : undefined))
  const card = (words && namedBy(words, cards, titleOf)) || cards[0]
  const phase = (words && namedBy(words, phases, one => one)) || item?.group || phases[0]
  const whole = plans.find(one => isNamedWhole(words, one.title))
  if (asked.kind === 'plan') return plan && { plan, kind: 'plan', about: plan.id }
  if (asked.kind === 'phase') return phase && plan ? { plan, kind: 'phase', about: `${plan.id}/${phase}` } : undefined
  if (asked.kind === 'todo') return plan && item ? { plan, kind: 'todo', about: `${plan.id}/${item.id}` } : undefined
  if (asked.kind === 'task') return card === undefined ? undefined : { card }
  return whole ? { plan: whole, kind: 'plan', about: whole.id } : { idea: { kind: 'idea', about: `idea: ${words.replace(/\s+/g, ' ')}`, title: words } }
}

// What the voice says back when nothing came through, when a reply has nothing to say aloud, and to words answered with later ones
export const TALK_SAID = { lost: 'Nothing of what they said came through: ask them to say it again.', done: 'It is done, and on their screen.', joined: 'Answered together with what they said next.' }
// The ids of the words said aloud that a turn of the chat carries, taken off those still waiting
export const talkTaken = (waiting: Map<string, string>, text: string) => {
  const ids: string[] = []
  for (const [said, id] of waiting) if (text.includes(said)) ids.push(id), waiting.delete(said)
  return ids
}
