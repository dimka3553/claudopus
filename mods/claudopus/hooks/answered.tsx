// The questions a person answered, kept with their answers: on the card that asked (Todo.answered), so the card, its Details and
// the chat keep saying both once the question is gone (29 Nov, the person: "the question should still remain, so I know what
// I've answered to and what my answer was"). What needs the engine, the parts of src/claudopus keep (asking.tsx, colours.tsx)
import type { ElementTable } from 'claude-code'
import type { Todo } from '../types'

type Ui = ElementTable
type Ask = NonNullable<Todo['ask']>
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
// A card that keeps what the person answered to a question of its own; what the question was about stays for the newest alone
export const withAnswered = <T extends Todo>(one: T, ask: Ask, said: string, answeredAt: number, isPress = false): T => ({
  ...one,
  answered: [
    ...(withoutAnswered(one, ask).answered ?? []).map(({ details: _, ...was }) => was),
    { at: ask.at, text: ask.text, ...(ask.details ? { details: ask.details } : {}), said, ...(ask.refused ? { isPermission: true as const } : {}), ...(isPress ? { isPress: true as const } : {}), answeredAt },
  ].slice(-ANSWERED_KEPT),
})
// The one grey line said of an answer; `said`: the person's words, cut as its place needs; `isPress`: a permission's own button
export const answeredLine = (said: string, isPress = false) => `✓ You ${isPress ? 'pressed' : 'answered'} “${said}”`

// What a line of the chat showed of a card's question, kept by its reply so the line says the same after the answer: when it was
// asked, its label and words, and what the person answered once that is known. `isAsk`: a task's own question or a command Claude
// Code blocked, which its card keeps answered; the rest are permissions the gate held, whose press is known only as it is made
export type WaitShown = { at: number; kind: 'permission' | 'question' | 'password' | 'key' | 'disk'; text: string; isAsk?: true; said?: string }
// A question answered, as the chat keeps it where it was asked: its label, the question, quiet, and the answer in one grey line
export const answeredBlock = (ui: Ui, key: string, label: string, text: string, said: string) => (
  <ui.Box key={key} flexDirection="column">
    <ui.Text dimColor wrap="truncate-end">{label}</ui.Text>
    <ui.Text wrap="wrap">{text}</ui.Text>
    <ui.Text dimColor wrap="wrap">{said}</ui.Text>
  </ui.Box>
)
// The questions answered on a card, as its Details lists them: each whole, with what it was about where that is kept, and the
// answer whole under it
export const answeredInDetails = (ui: Ui, list: Answered[], fill: string) => (
  <ui.Box key="part-answered-kept" flexDirection="column" gap={1} backgroundColor={fill} flexShrink={0} paddingX={2} paddingY={1}>
    {list.map(was => (
      <ui.Box key={`answered-kept-${was.at}`} flexDirection="column" minWidth={0}>
        <ui.Text dimColor>{was.isPermission ? 'Permission' : 'Question'}</ui.Text>
        <ui.Text wrap="wrap" bold>{was.text}</ui.Text>
        {was.details ? <ui.Markdown text={was.details} /> : null}
        <ui.Text dimColor wrap="wrap">{answeredLine(was.said, was.isPress)}</ui.Text>
      </ui.Box>
    ))}
  </ui.Box>
)
