// What chats and work are told: the brief rule, refusals, the work's panel rule, steers and reminders

const NO_COPY = () =>
  `Not started: a task is never a copy of this chat. Start a fresh agent: subagent_type "codopus:quick" for a clearly stated job, else "codopus:task", the model named (${modelsShort(models, lean)}), the task's instructions as the prompt.`
const NO_SWITCH = (folder: string) => named(NO_SWITCH_SAID(folder))
const NO_EDIT_OWN = (folder: string) => named(NO_EDIT_OWN_SAID(folder))
const NO_MEMORY_BASH = () =>
  named("Change {name}'s own settings and texts (config.json, the memory folder's rules and roles, a repo's release.local) only with the Edit or Write tool, never a command: the change then waits on the task's card for {name}'s press. To read one, use the Read tool, or cat or jq.")
// How long the names of kept keys are trusted before they are asked again
const SECRETS_MS = 60_000
// The first line of what the mod adds to every brief: the work's own rules and where the chat's words are. The panel leaves it out
const workHead = () => `What follows is what Codopus tells Claude in every task started from a chat for ${person ? `${person}, the person` : 'the person'} you work for.`
// Where a chat's words are: the person's own messages on their own, and the whole conversation, too long to read whole
const WORDS_LINE = (id: string) => `${who(true)}'s own messages in the chat, word for word, newest last: ${dir}/words/${id}.said.md. The whole chat, Claude's replies too (search it, never read it whole): ${dir}/words/${id}.md`
// A task that needs a connector that is missing or needs signing in has the chat show the app's own Connect button, which only the
// person's press uses (28 Nov: a task gave Dima steps through the app's Settings for Higgsfield, and "authenticate it" showed no button)
const CONNECT_FOR_CHAT = (title: string, id: string, connector: string) =>
  `The task "${title}" needs the connector ${connector}, which is missing or needs signing in. Show {name} the app's Connect button for it now, with no steps written. Once it is connected, tell that task with SendMessage to "${id}".`
// How long an answer given on the card counts as the one the chat would send again
const ANSWER_ECHO = 60 * 60_000
// The same box on a card at work: the person's words reach the task between its steps
const MESSAGE_SENT = (said: string) =>
  `${who(true)} wrote to you from your card, in their own words: ${said}\nBring your to-dos in line with them first, then carry on.`
// Stop and send: the task was stopped mid-step to read this, which ended its commands and helpers
// Messages sent before it that the task had not read yet go with it, in the order sent: Claude Code would give them only after it
const MESSAGE_NOW = (said: string, earlier: string[] = []) =>
  `${
    earlier.length
      ? `${who(true)} stopped you to write to you from your card, after messages you hadn't read yet. Their messages in the order sent, in their own words:\n${[...earlier, said].map((one, n) => `${n + 1}. ${one}`).join('\n')}\nThe earlier ones may reach you again: they are the same, not new.`
      : `${who(true)} stopped you to write to you from your card, in their own words: ${said}`
  }\nYour step, commands and helpers were stopped with it. Bring your to-dos in line with their words first, then carry on, starting again whatever they still need.`
const CHANGE_ASKED = (said: string) =>
  `${who(true)} wrote to you from the card of your finished task, in their own words: ${said}\nTick or add to-dos for what they ask, do it, then hand in again with only what is new.`
// The same box on a card the person stopped: their words carry it on from where it stopped
const STOPPED_ASKED = (said: string) =>
  `${who(true)} stopped you, then wrote to you from your card, in their own words: ${said}\nYour step, commands and helpers were stopped with it. Bring your to-dos in line with their words first, then carry on, starting again whatever they still need.`
// What the chat's model reads, and the person sees, when what they wrote to a task can't reach it, as the task can't be reached
const LOST_FOR_CHAT = (title: string, said: string[]) =>
  `{Name} wrote to the task "${title}" on its card: ${said.map(text => `“${cut(text, 400)}”`).join(', ')}. That task can't be reached any more, so none of this reached it; its card says so, with Carry on. Take these words up here as {name}'s own, with {name}'s next message.`
const ASK_CLEARED = (title: string, asked = '') => `Claude took back its question in "${title}"${asked ? ` (${cut(asked, 160)})` : ''}. You don't need to answer it.`
// The chat sends a steer in the person's words: a message carries them when it holds a stretch of what they wrote, word for word
const STRETCH = 40
// Compared as whole words: letters and digits alone, any quote, apostrophe or dash the chat retyped left out
const wordsOnly = (text: string) => ` ${flat(text).toLowerCase().replace(/[’‘']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `
const carries = (message: string, words: string) => {
  const m = wordsOnly(message)
  const w = wordsOnly(words)
  if (!w.trim()) return false
  if (w.length <= STRETCH) return m.includes(w)
  const starts = [0, ...[...w].flatMap((c, i) => (c === ' ' ? [i + 1] : []))].filter(i => i + STRETCH <= w.length)
  return starts.some(i => m.includes(w.slice(i, i + STRETCH)))
}
// A message that is the person's words and nothing more, word for word: at most their name before them ("Sam: …", "Sam says …")
const isTheirsWhole = (message: string, words: string) => {
  const m = wordsOnly(message)
  const w = wordsOnly(words)
  if (!w.trim() || !m.includes(w)) return false
  const rest = m.replace(w, ' ').trim()
  const name = wordsOnly(who()).trim()
  return !rest || [name, `${name} says`, `${name} said`, `${name} wrote`].includes(rest)
}
// A count of minutes as the panel writes a time: 29m, over an hour 1h 05m
const minutesSaid = (mins: number) => (mins >= 60 ? `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m` : `${mins}m`)
// The chat is told once when nothing new has come back under a piece of work for a while
// (`isHelpersAtWork`: a helper of its still runs something, which brought nothing back meanwhile)
const STUCK_IN_CHAT = (title: string, mins: number, isHelpersAtWork = false) =>
  `Nothing new from "${title}" for ${minutesSaid(mins)}${isHelpersAtWork ? ', though its helpers still run something' : ''}. Claude may be stuck. Its card shows how far it got.`
// A part of its result a task hands in while it works (the `report` tool): what the task is told, the message Codopus sends the
// chat for it, and what the chat reads with that message

// The work is reminded after this many steps past a steer with no decision, and after this many without touching its to-dos
const OWED_AFTER = 2
const QUIET_STEPS = 12
// A task whose card has said nothing of its own for this long is asked, at its next step, to say what it does now: the line
// beside its dots is for the person to see that, and steps of to-dos alone leave it standing (19 Nov). Asked again no sooner
const NOTE_STALE = 3 * 60_000
const unnoted = (mins: number, last: string) =>
  `${last ? `Your card has said "${cut(oneLine(last), 80)}" for ${minutesSaid(mins)} while you worked on` : `Your card doesn't yet say what you are doing, ${minutesSaid(mins)} in`}: {name} sees that line. In your next step send a \`note\` of one plain line saying what you are doing now, beside your next working call, never in a step of its own.`
