// The questions a person answered, kept with their answers: on the card that asked (Todo.answered), so the card, its Details and
// the chat keep saying both once the question is gone (29 Nov, the person: "the question should still remain, so I know what
// I've answered to and what my answer was"). What needs the engine, the parts of src/codopus keep (asking.tsx, colours.tsx)
import type { ElementTable } from 'claude-code'
import type { Todo } from '../types'
import { HIDE_COMMAND, SHOW_COMMAND } from './confirm'

type Ui = ElementTable
type Ask = NonNullable<Todo['ask']>
type Gate = NonNullable<Todo['admins']>[number]
export type Answered = NonNullable<Todo['answered']>[number]
// How many a card keeps, the newest
const ANSWERED_KEPT = 12
// One question is told from another by when it was asked and its words
export const isAnswerTo = (was: { at: number; text: string }, ask: { at: number; text: string }) => was.at === ask.at && was.text === ask.text
// A card without the answer kept to a question: one taken back, or one that never reached its task
export const withoutAnswered = <T extends Todo>(one: T, ask: { at: number; text: string }): T => {
  const kept = (one.answered ?? []).filter(was => !isAnswerTo(was, ask))
  return { ...one, answered: kept.length ? kept : undefined }
}
// A card that keeps what the person answered to a question of its own, or pressed on a permission held for it (`refused`), with
// what it said whole, its command too, for every one it keeps: an answered question keeps the full context it was asked with
// (8 Dec, the person: "these messages here should keep the full context even after being answered")
export const withAnswered = <T extends Todo>(one: T, ask: Pick<Ask, 'at' | 'text' | 'details' | 'copy' | 'refused' | 'pictures'>, said: string, answeredAt: number, isPress = false): T => ({
  ...one,
  answered: [
    ...(withoutAnswered(one, ask).answered ?? []),
    { at: ask.at, text: ask.text, ...(ask.details ? { details: ask.details } : {}), ...(ask.copy ? { command: ask.copy } : {}), ...(ask.pictures?.length ? { pictures: ask.pictures } : {}), said, ...(ask.refused ? { isPermission: true as const } : {}), ...(isPress ? { isPress: true as const } : {}), answeredAt },
  ].slice(-ANSWERED_KEPT),
})
// The one grey line said of an answer; `said`: the person's words, cut as its place needs; `isPress`: a permission's own button
export const answeredLine = (said: string, isPress = false, came = '') => `✓ You ${isPress ? 'pressed' : 'answered'} “${said}”${came ? ` · ${came}` : ''}`

// What the person and the task said on a permission, under what it is about: the person's words, then the task's answer to them
// (kept with it once it is answered)
export const talkText = (talk: { by: 'you' | 'task'; text: string }[] | undefined) =>
  (talk ?? []).map(one => (one.by === 'you' ? `**You asked:** ${one.text}` : `**The answer:** ${one.text}`)).join('\n\n')

// What a release puts on main, in plain words: the task's own line for it, else that it gave none; the subjects of its commits; then
// how many commits and files, its branch and where from (`from`: its folder, as short as its place needs)
export const releaseAbout = (gate: Gate, from: string) => {
  const count = (gate.commits?.length ?? 0) + (gate.more ?? 0)
  const commits = gate.commits?.length ? [...gate.commits.map(one => `- ${one}`), ...(gate.more ? [`- and ${gate.more} more`] : [])].join('\n') : ''
  const facts = [count ? `${count} ${count === 1 ? 'commit' : 'commits'}` : '', gate.files ? `${gate.files} changed ${gate.files === 1 ? 'file' : 'files'}` : '', `branch ${gate.branch ?? ''}`, from ? `from ${from}` : '']
    .filter(Boolean)
    .join(' · ')
  return [gate.reason ?? (commits ? 'Claude gave no reason for it. Its commits say:' : ''), commits, `${facts.charAt(0).toUpperCase()}${facts.slice(1)}`].filter(Boolean).join('\n\n')
}

// What a line of the chat showed of a card's question, kept by its reply so the line says the same after the answer: when it was
// asked, its label and words, what it said and its command, and what the person answered once that is known. `isAsk`: a task's
// own question or a command Claude Code blocked, which its card keeps answered; the rest are permissions and boxes, whose press is
// kept on the card for a permission held for a task (gate.tsx, keepPress) and else known only as it is made. `isFolded`: its
// command stayed under Show the command
type Kind = 'permission' | 'question' | 'password' | 'key' | 'disk'
export type WaitShown = { at: number; kind: Kind; text: string; details?: string; command?: string; isFolded?: true; isAsk?: true; said?: string }
// What a line of the chat keeps of a block it showed open, whole
export const waitShownOf = (need: { id: string; at: number; kind: Kind; text: string; details?: string; command?: string; isFolded?: boolean }): WaitShown => ({
  at: need.at,
  kind: need.kind,
  text: need.text,
  ...(need.details ? { details: need.details } : {}),
  ...(need.command ? { command: need.command } : {}),
  ...(need.isFolded ? { isFolded: true as const } : {}),
  ...(need.id.startsWith('ask-') ? { isAsk: true as const } : {}),
})
// ...and of one first drawn after it was answered, from what its card keeps
export const waitShownOfAnswered = (was: Answered): WaitShown => ({
  at: was.at,
  kind: was.isPermission ? 'permission' : 'question',
  text: was.text,
  ...(was.details ? { details: was.details } : {}),
  ...(was.command ? { command: was.command } : {}),
  ...(was.isPermission ? { isFolded: true as const } : {}),
  isAsk: true,
})
// What an answered question said and its command, under it: what it said whole, as it was asked; its command whole, or under
// Show the command where it was folded there (`fold`: whether it is open, and the press that opens or closes it)
const aboutOf = (ui: Ui, key: string, was: { details?: string; command?: string; isFolded?: boolean }, fold?: { isOpen: boolean; onPress: () => void }) => [
  was.details ? <ui.Box key={`${key}-details`} flexDirection="column" minWidth={0}><ui.Markdown text={was.details} /></ui.Box> : null,
  was.command && was.isFolded && fold ? <ui.Box key={`${key}-fold`} flexDirection="row"><ui.Button key={`${key}-fold-${fold.isOpen ? 1 : 0}`} label={fold.isOpen ? HIDE_COMMAND : SHOW_COMMAND} plain dimColor onPress={fold.onPress} /></ui.Box> : null,
  was.command && (!was.isFolded || !fold || fold.isOpen) ? <ui.Box key={`${key}-command`} flexDirection="column" paddingLeft={2}><ui.Text mono wrap="wrap">{was.command}</ui.Text></ui.Box> : null,
]
// A question answered, as the chat keeps it where it was asked: its label, the question, quiet, what it said and its command as
// they were, and the answer in one grey line under them; `isOutlined`: inset as the open block was, inside its task's outline
export const answeredBlock = (ui: Ui, key: string, label: string, was: { text: string; details?: string; command?: string; isFolded?: boolean }, said: string, fold?: { isOpen: boolean; onPress: () => void }, isOutlined = false) => (
  <ui.Box key={key} flexDirection="column" flexShrink={0} gap={was.details || was.command ? 1 : 0} {...(isOutlined ? { paddingX: 1, paddingY: 1 } : {})}>
    <ui.Box key={`${key}-head`} flexDirection="column">
      <ui.Text dimColor wrap="truncate-end">{label}</ui.Text>
      <ui.Text wrap="wrap">{was.text}</ui.Text>
    </ui.Box>
    {aboutOf(ui, key, was, fold)}
    <ui.Text dimColor wrap="wrap">{said}</ui.Text>
  </ui.Box>
)
// On a small card, what the question answered there said, folded under one press under its grey row and whole once open
export const SHOW_DETAILS = 'Show the details'
export const HIDE_DETAILS = 'Hide the details'
export const answeredMore = (ui: Ui, key: string, was: Answered | undefined, { isOpen, onPress }: { isOpen: boolean; onPress: () => void }) =>
  was?.details || was?.command ? (
    <ui.Box key={`${key}-more`} flexDirection="column" gap={1}>
      <ui.Box flexDirection="row"><ui.Button key={`${key}-more-${isOpen ? 1 : 0}`} label={isOpen ? HIDE_DETAILS : SHOW_DETAILS} plain dimColor onPress={onPress} /></ui.Box>
      {/* (inset as far as the grey rows' words, which their presses inset) */}
      {isOpen ? <ui.Box key={`${key}-about`} flexDirection="column" gap={1} paddingLeft={1}>{aboutOf(ui, key, { ...was, isFolded: false })}</ui.Box> : null}
    </ui.Box>
  ) : null

// ---- The questions answered on a card, in its task's own chat, where each was asked ----
// Each stands once in the chat as the task's screen draws it: after the call that asked it (the task's own question, or the
// command Claude Code blocked), else, as for a helper's, before the first note the task wrote after it; never in a list of its
// own above where the task started (10 Dec, the person: "the chat within the task doesn't seem to go in the right order"). The
// press or the words that answered it are in that block, so the message that carried them to the task ("Allow — to: the
// question") is not said a second time further down
type TalkLine = { kind: string; text: string; isUse?: boolean; tool?: string; what?: string; at?: number; was?: Answered }
const flatWords = (text: string) => text.replace(/\s+/g, ' ').trim().replace(/["“”]/g, '')
export const withAsked = <L extends TalkLine>(lines: L[], answered: Answered[] | undefined, notes: { at: number; text: string }[], noteChars: number): L[] => {
  const list = [...(answered ?? [])].sort((a, b) => a.at - b.at)
  if (!list.length) return lines
  const carried = new Set(list.map(was => flatWords(`${was.said} — to: ${was.text}`)))
  const all = lines.filter(line => !(line.kind === 'steer' && carried.has(flatWords(line.text))))
  const taken = new Set<L>()
  for (const was of list) {
    const own = all.find(step => step.kind === 'step' && !taken.has(step) && Boolean(step.what) && (was.isPermission ? step.what === was.command : /__ask$/.test(step.tool ?? '') && flatWords(step.what ?? '') === flatWords(was.text)))
    if (own) taken.add(own)
    const later = notes.filter(note => note.at > was.at).map(note => note.text)
    let at = own ? all.indexOf(own) + 1 : all.findIndex(line => line.kind === 'said' && Boolean(line.isUse) && later.includes(line.text.replace(/\s+/g, ' ').trim().slice(0, noteChars)))
    if (at < 0) at = all.length
    // (after one asked before it that stands at the same place)
    while (all[at]?.kind === 'asked') at += 1
    all.splice(at, 0, { kind: 'asked', text: was.text, was, at: all[at - 1]?.at ?? 0 } as L)
  }
  return all
}
// What unfolds one of them, among a tab's folds: by when it was asked
export const openAsked = (was: { at: number }) => -2_000_000 - (was.at % 1_000_000_000)
// One of them as the chat draws it: its label and when, the question, for a blocked command what it does (which tells one such
// block from another) and the answer in one grey line. A question keeps all it said whole (8 Dec, the person: "these messages
// here should keep the full context even after being answered"); a permission keeps the rest of what it said and its command
// under one press (10 Dec, of a blocked command's block: "it looks really bad")
export const answeredInTalk = (ui: Ui, was: Answered, o: { fill: string; when: string; isOpen: boolean; mark: number; onFold: () => void; takeBack?: JSX.Element | null; pictures?: () => JSX.Element | null }) => {
  const paras = (was.details ?? '').split(/\n\n+/).filter(Boolean)
  const does = was.isPermission && paras[0]?.startsWith('**What it does:**') ? paras[0] : ''
  const more = (does ? paras.slice(1) : paras).join('\n\n')
  return (
    <ui.Box key={`talk-asked-${was.at}`} flexDirection="column" alignItems="flex-start" backgroundColor={o.fill} paddingX={2} paddingY={1} width="100%">
      <ui.Text dimColor>{`${was.isPermission ? 'Permission' : 'Question'}${o.when ? ` · ${o.when}` : ''}`}</ui.Text>
      <ui.Text wrap="wrap" bold>{was.text}</ui.Text>
      {does ? <ui.Markdown text={does} /> : null}
      {!was.isPermission && more ? <ui.Markdown text={more} /> : null}
      {!was.isPermission && was.pictures?.length ? (o.pictures?.() ?? null) : null}
      <ui.Box flexDirection="row" gap={2} minWidth={0}>
        <ui.Text dimColor wrap="wrap">{answeredLine(was.said, was.isPress)}</ui.Text>
        {o.takeBack ?? null}
      </ui.Box>
      {was.isPermission && (more || was.command || was.pictures?.length) ? <ui.Button key={`asked-more-${was.at}-${o.mark}`} label={o.isOpen ? `▾ ${HIDE_DETAILS}` : `▸ ${SHOW_DETAILS}`} plain dimColor onPress={o.onFold} /> : null}
      {o.isOpen && was.isPermission && more ? <ui.Markdown text={more} /> : null}
      {o.isOpen && was.command ? <ui.Box key={`asked-command-${was.at}`} paddingLeft={2}><ui.Text mono wrap="wrap">{was.command}</ui.Text></ui.Box> : null}
      {o.isOpen && was.isPermission && was.pictures?.length ? (o.pictures?.() ?? null) : null}
    </ui.Box>
  )
}
