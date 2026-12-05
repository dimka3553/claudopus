// Meetings started from the panel (4 Dec, the person: a Meet button on a plan, a to-do, a phase and a delivered task, and "let's
// have a meeting about <idea>" typed in the chat). A press starts the meeting's own task at once, with nothing said in the chat, as
// Start does: a task of Claudopus's own kind whose instructions name the meeting in lines its rules read (roles/meeting.md): what
// kind of meeting, what it is about, its folder, the rules file, and for a delivery or a phase how words reach the task they are
// about. The panel picks the folder, so it knows which folder is which card's: the room writes room.json there while the call is
// open (bin/meet, meet/meet.py), and the card says the meeting is on, with Join again once its window is closed.
// Pure: plans-tab.tsx, panel.tsx and chat.tsx read the files, start the task and draw the card

export const MEETINGS_DIR = 'meetings'
// The voice of a meeting (config.json's `meetVoice`, the model and the voice in one, as meet.py's setting() reads it), each shown by
// the voice's name. The first is what the room uses with none set
export const MEET_VOICES = ['marin', 'cedar', 'gleam', 'meridian', 'halo', 'vesper', 'willow', 'stone', 'pearl', 'ripple'].map(voice => ({ value: `gpt-live-1.1 ${voice}`, label: `${voice.charAt(0).toUpperCase()}${voice.slice(1)}` }))
export const meetVoiceOf = (value: unknown) => (MEET_VOICES.some(one => one.value === value) ? String(value) : MEET_VOICES[0]?.value ?? '')

export type MeetKind = 'plan' | 'todo' | 'phase' | 'delivery' | 'idea'
// A delivered task a meeting is about: its id, its words, its result file and its worktree, when known
export type MeetTask = { id: string; title: string; result?: string; worktree?: string }
// What a meeting is about: `about` as its rules read it, `title` what its folder and card are named after, `plan` the plan's file
// (`context`: what the person wrote in the box Meet opens, for the meeting to be prepared for; none when they left it empty)
export type Meet = { kind: MeetKind; about: string; title: string; plan?: string; tasks?: MeetTask[]; context?: string }
// How a meeting task sends the person's words to a delivered task, which starts it again with them, as their reply on its card would
export const TELL_TOOL = 'mcp__claudopus__tell'
export const TELL_LINE = `the tool ${TELL_TOOL}, with \`task\` the task's id and \`words\` the person's words as they said them: it starts that task again with exactly those words, as their reply on its card would. When they say a task is fine, the same tool with \`task\` and \`done: true\` and no words marks it done, as Mark as done on its card`

export const TELL_TOOL_SAID = "For a meeting's task: sends the person's own words, said in the meeting, to a task your instructions name (a `Task:` line), which starts it again with exactly those words, as their reply on its card would. With `done: true` and no words it marks that task done instead, as Mark as done on its card."
export const TELL_REFUSED = "Not sent: only a meeting's task sends words to a task, and only to one its instructions name on a `Task:` line."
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

// What the person wrote in the box Meet opens (5 Dec, the person: "have it include a textbox above the chat like a reply where you can
// provide the context of what meeting you want for it to prepare it before you start"): the meeting is prepared for it first
export const MEET_CONTEXT_MOST = 2000
export const WANTS_LINE = 'Prepare the meeting for what `Wants:` says, in the words they wrote as they pressed Meet: the agenda, the demo and what goes on the screen start from it, and the voice already has it from context.md as the call opens.'
// The lines the meeting's rules read, as they stand
export const meetLines = (m: Meet, folder: string, rules: string) =>
  [
    `Meeting: ${m.kind}`,
    `About: ${m.about}`,
    `Folder: ${folder}`,
    `Rules: ${rules}`,
    'Read the rules file first and follow it: it says how to open the call, prepare the meeting, answer during it and write what comes of it.',
    // (what the person wrote as they pressed Meet, on one line, so it can never pass for one of the lines above)
    ...(m.context?.trim() ? [`Wants: ${oneLine(cutTo(m.context.trim(), MEET_CONTEXT_MOST))}`, WANTS_LINE] : []),
    ...(m.plan ? [`Plan: ${m.plan}`] : []),
    ...(m.tasks ?? []).flatMap(t => [`Task: ${t.id} · ${oneLine(cutTo(t.title, 120))}`, ...(t.result ? [`Result: ${t.result}`] : []), ...(t.worktree ? [`Worktree: ${t.worktree}`] : [])]),
    ...(m.kind === 'delivery' || m.kind === 'phase' ? [`Words to a task: ${TELL_LINE}`] : []),
  ].join('\n')
const MEET_WORD: Record<MeetKind, string> = { plan: 'the plan', todo: 'the task', phase: 'the phase', delivery: 'the delivered task', idea: 'a new idea' }
// What the panel starts: the meeting's own task, in the background, named after what it is about
export const meetTask = (m: Meet, folder: string, rules: string, who: string) => ({
  fork: false,
  background: true,
  subagentType: 'claudopus:task',
  description: cutTo(`Meeting: ${oneLine(m.title)}`, 60),
  prompt: `${who} asked for a meeting about ${MEET_WORD[m.kind]} “${oneLine(cutTo(m.title, 200))}”, and holding it is your job.\n\n${meetLines(m, folder, rules)}`,
})
// Where the app starts no task for a meeting asked for in the chat, the chat is told to, with the same instructions (a press on
// Meet never writes in the chat)
export const meetAsk = (task: { description: string; prompt: string }, who: string) =>
  `From the Claudopus panel: ${who} asked for a meeting. Start one task with subagent_type "claudopus:task", in the background, named "${task.description}", whose instructions are these lines as they stand:\n\n${task.prompt}`

// The meeting a task's instructions name, as its card keeps it: its folder (a full path under the meetings folder) and what it is about
export const meetLinkOf = (prompt: string) => {
  const kind = /^Meeting: (plan|todo|phase|delivery|idea)$/m.exec(prompt)?.[1]
  const about = /^About: (.+)$/m.exec(prompt)?.[1]?.trim()
  const folder = /^Folder: (.+)$/m.exec(prompt)?.[1]?.trim()
  return kind && about && folder && /^(?:\/|[A-Za-z]:\/)/.test(folder) && folder.includes(`/${MEETINGS_DIR}/`) && !folder.split('/').includes('..') ? { folder, about } : undefined
}
// How the call stands, from its room.json: none while no call is open; its window open, closed (Join again brings it back within
// ten minutes), or not open yet
export type Room = { window: 'open' | 'closed' | 'opening' }
export const roomOf = (text: string): Room | undefined => {
  try {
    const r = JSON.parse(text) as { port?: unknown; window?: unknown }
    if (!r || typeof r !== 'object' || !r.port) return undefined
    return { window: r.window === 'open' || r.window === 'closed' ? r.window : 'opening' }
  } catch {
    return undefined
  }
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
