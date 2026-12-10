// A task's own tab, the parts of it that read as a chat: where the task stands at its top, and its conversation. Drawn here from
// plain values, so the panel's own part (src/codopus/panel.tsx) only reads them: what needs the engine stays there
//
// 10 Dec, the person, of this tab: "make this chat have a way, way better UX ... a clear distinction between my messages and the
// agent's messages and when they actually come up ... the streaming and all of it just should be much nicer", and of its top
// block with every to-do listed: "this too, to be honest". So:
// - one column of times at the left edge says when each thing came, for the person's messages and the task's alike;
// - what the person wrote is a filled block under a bold `You`; what the task wrote is plain text on the pane's ground, with
//   the steps it then took folded right under it, as one piece, never a ladder of lines each with a press of its own;
// - what it does this moment is last, beside the moving dots, its words ending in a caret while they are written;
// - the top says the one to-do being done and where the task says it is, and the whole list is one press away
import type { ElementTable } from 'claude-code'
import type { Answered } from './answered'

type Ui = ElementTable
type Node = JSX.Element | null
// One line of a task's chat, as talk.tsx reads it (its Line)
export type ChatLine = { kind: 'told' | 'steer' | 'said' | 'step' | 'model' | 'asked'; text: string; id?: string; isError?: boolean; isUse?: boolean; tool?: string; at?: number; sentAt?: number; isLost?: boolean; readAt?: number; full?: string; was?: Answered }
// One line of what it does right now (talk.tsx, LiveLine)
export type ChatLive = { kind: 'thinking' | 'thought' | 'said' | 'call'; text: string; head?: string; detail?: string; since?: string }

// The column of times: wide enough for "14:20" and a space
const TIMES = 7
// A reply this long, or of several paragraphs, is one the person passes on: it has a Copy. A line of status has none (10 Dec, the
// person's picture of a dozen one-line notes, each with its own Copy)
const COPY_FROM = 280
const isPassedOn = (text: string) => text.length >= COPY_FROM || /\n\s*\n/.test(text.trim())

// One row of the chat: when it came, or the mark of what moves, then the thing itself
const rowOf = (ui: Ui, key: string, when: Node | string, body: Node | Node[]) => (
  <ui.Box key={key} flexDirection="row" alignItems="flex-start" width="100%">
    <ui.Box key={`${key}-when`} width={TIMES} flexShrink={0}>
      {typeof when === 'string' ? when ? <ui.Text dimColor wrap="truncate-end">{when}</ui.Text> : null : when}
    </ui.Box>
    <ui.Box key={`${key}-body`} flexDirection="column" alignItems="flex-start" flexGrow={1} flexShrink={1} minWidth={0}>
      {body}
    </ui.Box>
  </ui.Box>
)
// What the person, or the chat for them, wrote to the task: a filled block under whose it is
const bubble = (ui: Ui, key: string, fill: string, whose: string, more: string, body: Node | Node[]) => (
  <ui.Box key={key} flexDirection="column" alignItems="flex-start" backgroundColor={fill} paddingX={2} paddingY={1} width="100%">
    <ui.Box key={`${key}-whose`} flexDirection="row" flexWrap="wrap">
      <ui.Text bold>{whose}</ui.Text>
      {more ? <ui.Text dimColor wrap="wrap">{more}</ui.Text> : null}
    </ui.Box>
    {body}
  </ui.Box>
)

export type ChatOpts = {
  fill: string
  // The lines to draw, oldest first, each numbered by the tool steps before it (`at`); undefined: the app kept no conversation
  lines: ChatLine[] | undefined
  // The person's words the task started from, and when; '' when it has none
  words: string
  wordsRows: Node | Node[]
  startedAt: number
  // What is unfolded, by number; `mark` changes with every press, so a pressed button is a new one
  isOpen: (n: number) => boolean
  fold: (n: number) => void
  mark: number
  toldChars: number
  openThought: number
  clock: (ms: number) => string
  // When a line of the task's came, where that is known (its notes): '' else
  when: (line: ChatLine) => string
  same: (text: string) => string
  cut: (text: string, most: number) => string
  folded: (steps: ChatLine[]) => string
  listed: (steps: ChatLine[]) => ChatLine[]
  copy: (key: string, text: string) => Node
  pictures: (steps: ChatLine[], at: number) => Node
  asked: (was: Answered) => Node
  // What it ended with, where no conversation was kept
  answer: string
  // What it does right now, and its helpers at work
  live: ChatLive[]
  dots: Node
  kids: { id: string; title: string; now: string }[]
  openKid: (id: string) => void
}

// The conversation, oldest first
export const taskChat = (ui: Ui, o: ChatOpts) => {
  const lines = o.lines ?? []
  // What the task wrote and the steps it then took are one piece: its words, then one folded row of the steps under them
  type Piece = { said?: ChatLine; steps: ChatLine[]; other?: ChatLine; n: number }
  const pieces: Piece[] = []
  lines.forEach((line, n) => {
    const last = pieces.at(-1)
    if (line.kind === 'step') return void (last && !last.other ? last.steps.push(line) : pieces.push({ steps: [line], n }))
    if (line.kind === 'said') return void pieces.push({ said: line, steps: [], n })
    pieces.push({ other: line, steps: [], n })
  })
  const stepsOf = (piece: Piece, key: string) => {
    if (!piece.steps.length) return null
    const at = piece.steps[0]?.at ?? 0
    const isOpen = o.isOpen(at)
    return [
      <ui.Button key={`run-${at}-${o.mark}`} label={`${isOpen ? '▾' : '▸'} ${o.folded(piece.steps)}`} plain dimColor onPress={() => o.fold(at)} />,
      ...(isOpen
        ? o.listed(piece.steps).map((line, n) => (
            <ui.Box key={`step-${key}-${n}`} paddingLeft={2}>
              <ui.Text wrap="wrap" dimColor={!line.isError} color={line.isError ? 'error' : undefined}>
                {line.isError ? `${line.text} (failed)` : line.text}
              </ui.Text>
            </ui.Box>
          ))
        : []),
      o.pictures(piece.steps, at),
    ]
  }
  const drawn = pieces.map((piece, i) => {
    const key = `talk-${i}`
    if (!piece.other) {
      const said = piece.said
      return rowOf(ui, key, said ? o.when(said) : '', [
        said ? <ui.Markdown key={`${key}-said`} text={said.text} /> : null,
        said && isPassedOn(said.full ?? said.text) ? o.copy(`${said.at ?? 0}-${piece.n}`, said.full ?? said.text) : null,
        ...(stepsOf(piece, key) ?? []),
      ])
    }
    const line = piece.other
    const at = line.at ?? 0
    // A move to another model is one quiet line where it happened, with its time
    if (line.kind === 'model') return rowOf(ui, key, '', <ui.Text dimColor wrap="wrap">{line.text}</ui.Text>)
    // A question answered on its card, where it was asked (answered.tsx)
    if (line.kind === 'asked') return line.was ? rowOf(ui, key, o.clock(line.was.at), o.asked(line.was)) : null
    const isLong = line.text.length > o.toldChars * 2
    const isOpen = o.isOpen(-at - 1)
    const isFirst = piece.n === 0 && line.kind === 'told'
    // (its instructions, when they are only the person's words again, are not said under those words)
    if (isFirst && !isLong && o.words.trim() && o.same(line.text) === o.same(o.words)) return null
    // The long brief the work began with is one quiet row until pressed: the person's words stand above it
    if (isFirst && isLong && !isOpen) return rowOf(ui, key, '', <ui.Button key={`told-${at}-${o.mark}`} label="▸ The task's instructions" plain dimColor onPress={() => o.fold(-at - 1)} />)
    const isYours = line.kind === 'steer'
    const more = !isYours || !line.sentAt ? '' : line.readAt ? ` · read ${o.clock(line.readAt)}` : line.isLost ? " · didn't reach the task" : ' · not read yet'
    return rowOf(
      ui,
      key,
      isYours && line.sentAt ? o.clock(line.sentAt) : '',
      bubble(ui, `${key}-told`, o.fill, isYours ? 'You' : isFirst ? "The task's instructions" : 'To the task', more, [
        <ui.Markdown key={`${key}-text`} text={isLong && !isOpen ? o.cut(line.text, o.toldChars) : line.text} />,
        isLong ? <ui.Button key={`told-${at}-${o.mark}`} label={isOpen ? '▾ Show less' : '▸ Show all'} plain dimColor onPress={() => o.fold(-at - 1)} /> : null,
      ]),
    )
  })
  // What it does right now, last, as the app's own chat shows it while it happens: the dots beside the first of it; its words end
  // in a caret while they are written; a call says what it is and how long it has run; its thinking opens on a press
  const now = o.live.map((line, n) => {
    const key = `live-${n}`
    const mark = n === 0 ? o.dots : ''
    if (line.kind === 'said') return rowOf(ui, key, mark, <ui.Markdown text={`${line.text} ▍`} />)
    if (line.kind === 'call')
      return rowOf(ui, key, mark, [
        <ui.Text key={`${key}-head`} dimColor wrap="wrap">{`${line.head ?? 'Using a tool'}${line.since ?? ''}`}</ui.Text>,
        <ui.Text key={`${key}-what`} wrap="wrap">{line.text}</ui.Text>,
      ])
    if (line.kind === 'thought' && line.detail) {
      const isOpen = o.isOpen(o.openThought)
      return rowOf(ui, key, mark, [
        <ui.Button key={`live-thought-${o.mark}`} label={`${isOpen ? '▾' : '▸'} ${line.text}`} plain dimColor onPress={() => o.fold(o.openThought)} />,
        isOpen ? <ui.Text key={`${key}-detail`} dimColor wrap="wrap">{line.detail}</ui.Text> : null,
      ])
    }
    return rowOf(ui, key, mark, <ui.Text dimColor wrap="wrap">{line.text}</ui.Text>)
  })
  const kids = o.kids.map((kid, n) =>
    rowOf(ui, `live-kid-${kid.id}`, n === 0 && !now.length ? o.dots : '', [
      <ui.Button key={`live-kid-open-${kid.id}-${o.mark}`} label={`Helper: ${kid.title}`} plain dimColor hover={{ scope: `live-kid-${kid.id}`, underline: true }} onPress={() => o.openKid(kid.id)} />,
      <ui.Text key={`live-kid-now-${kid.id}`} wrap="wrap">{kid.now}</ui.Text>,
    ]),
  )
  return (
    <ui.Box flexDirection="column" gap={1}>
      {o.words.trim() ? rowOf(ui, 'talk-asked', o.startedAt ? o.clock(o.startedAt) : '', bubble(ui, 'talk-asked-words', o.fill, 'You', '', o.wordsRows)) : null}
      {o.lines ? null : <ui.Text dimColor>The app didn't save this task's conversation.</ui.Text>}
      {drawn}
      {!o.lines && o.answer ? <ui.Markdown text={o.answer} /> : null}
      {now}
      {kids}
    </ui.Box>
  )
}

// ---- Where the task stands, in the top block of its tab ----
type Item = { text: string; state: 'open' | 'doing' | 'done' | 'dropped' }
export type StandOpts = {
  items: Item[]
  isWorking: boolean
  // Where the task says it is (its newest note), and what it does this moment; '' for none
  where: string
  doing: string
  isOpen: boolean
  onFold: () => void
  mark: number
  dots: (key: string) => Node
  live: string
}
// The to-do being done, bright beside the dots, with where the task says it is and what it does this moment under it; then one
// quiet row that counts the to-dos and opens them all, in the order the task listed them
export const taskStand = (ui: Ui, o: StandOpts): Node => {
  const kept = o.items.filter(item => item.state !== 'dropped')
  const done = kept.filter(item => item.state === 'done').length
  const doing = o.items.find(item => item.state === 'doing')
  const said = [doing && o.isWorking ? doing.text : '', o.where].filter(Boolean)
  if (!o.items.length && !said.length && !o.doing && !o.isWorking) return null
  return (
    <ui.Box key="part-todos" flexDirection="column" gap={1}>
      {/* While it works, what it does this moment keeps its one row, empty as it thinks: the row coming with each call and going
          with each thought moved everything under it, its chat too, up and down a row as the person read (10 Dec, "it jitters up
          and down randomly") */}
      {o.isWorking ? (
        <ui.Box key="stand-now" flexDirection="row" alignItems="flex-start" gap={1}>
          {o.dots('live-doing')}
          <ui.Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
            {said.map((text, n) => (
              <ui.Text key={`stand-${n}`} wrap="wrap" bold={n === 0 && Boolean(doing)}>{text}</ui.Text>
            ))}
            <ui.Box key="doing-now" height={1} overflow="hidden">
              <ui.Text dimColor wrap="truncate-end">{o.doing && !said.includes(o.doing) ? o.doing : ' '}</ui.Text>
            </ui.Box>
          </ui.Box>
        </ui.Box>
      ) : null}
      {kept.length ? (
        <ui.Box key="stand-todos" flexDirection="column" alignItems="flex-start">
          <ui.Button key={`todos-${o.isOpen ? 1 : 0}-${o.mark}`} label={`${o.isOpen ? '▾' : '▸'} ${done} of ${kept.length} to-dos done`} plain dimColor onPress={o.onFold} />
          {o.isOpen
            ? o.items.map((item, i) => (
                <ui.Box key={`todo-${i}`} flexDirection="row" alignItems="flex-start" gap={1} paddingLeft={2}>
                  {item.state === 'done' ? <ui.Text color="success" dimColor>✓</ui.Text> : item.state === 'doing' && o.isWorking ? <ui.Text color={o.live}>●</ui.Text> : <ui.Text dimColor>{item.state === 'dropped' ? '✕' : '○'}</ui.Text>}
                  <ui.Box flexGrow={1} flexShrink={1} minWidth={0}>
                    <ui.Text wrap="wrap" dimColor={item.state !== 'doing' || !o.isWorking} strikethrough={item.state === 'dropped'}>{item.text}</ui.Text>
                  </ui.Box>
                </ui.Box>
              ))
            : null}
        </ui.Box>
      ) : null}
    </ui.Box>
  )
}
