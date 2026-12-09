// On a task's card, one row of what the person is meant to open, and nothing else its task made (9 Dec, the person: "it should
// kind of be things that I should see ... a server that I could open, or there is a document that I could open, or there is an
// image that I should view ... otherwise it's just noise"): an icon and a name each, a press opens it, and those past the first
// few are counted, a press on the count opening the card's Details. What is on it, the parts of src/codopus say (files.tsx
// seeItems). Pure: moved out of them to keep the joined hooks file under the engine's size limit
import type { ElementTable } from 'claude-code'
import type { MadeKind } from '../types'
import { MADE_KINDS } from './plain'
import { svgOfIcon } from './tiles'

type Ui = ElementTable
export type OpenItem = { key: string; label: string; kind: MadeKind; alt: string; path?: string; onPress: (press: { surface?: string }) => void }
// What a task's note gives as `show`: what the person can open from its card, each with a few plain words for what it is and
// a full path or an address. A list that is not one leaves the card's as it was; an empty one clears it
export type Shown = { what: string; open: string }
export const cardShows = (given: unknown): Shown[] | undefined =>
  Array.isArray(given)
    ? given
        .map(one => ({ what: String((one as Shown)?.what ?? '').replace(/\s+/g, ' ').trim().slice(0, 60), open: String((one as Shown)?.open ?? '').trim() }))
        .filter(one => one.what && /^(https?:\/\/|\/|[A-Za-z]:[\\/])/.test(one.open))
        .slice(0, OPEN_MOST)
    : undefined
// Those as the card's first things to open, each under the task's own words, a link marked as one
export const shownItems = (shown: Shown[] | undefined, onOpen: (made: { path: string; name: string; kind: MadeKind }, surface?: string) => void): OpenItem[] =>
  (shown ?? []).map((given, i) => {
    const kind: MadeKind = /^https?:\/\//.test(given.open) ? 'link' : (MADE_KINDS.find(one => one.test.test(given.open)) ?? MADE_KINDS[MADE_KINDS.length - 1]!).kind
    return { key: `shown-${i}`, label: `${given.what}${kind === 'link' ? ' ↗' : ''}`, kind, alt: given.what, path: given.open, onPress: press => onOpen({ path: given.open, name: given.what, kind }, press.surface) }
  })
// The most a card names before it counts the rest
export const OPEN_MOST = 4
// (`tick`: what the keys of its presses end with, which changes with each press, so one press is taken once)
export const openRow = (ui: Ui, key: string, items: OpenItem[], tick: number, onRest: () => void) => {
  const { Box, Button } = ui
  const table = ui as Ui & { Svg?: (props: { key?: string; source: string; alt: string; width?: number; height?: number }) => JSX.Element }
  const shown = items.slice(0, OPEN_MOST)
  return (
    <Box key={key} flexDirection="row" flexWrap="wrap" columnGap={2} rowGap={0}>
      {shown.map(item => (
        <Box key={`${key}-${item.key}`} flexDirection="row" alignItems="center" flexShrink={0} height={1} overflow="hidden">
          {/* (the app draws no picture whose alt is blank, so each icon says its kind) */}
          {table.Svg && !('isTerminal' in ui) ? <table.Svg key={`${key}-${item.key}-icon`} source={svgOfIcon(item.kind, 18, 20, item.path)} alt={item.alt} width={18} height={20} /> : null}
          <Button key={`${key}-${item.key}-open-${tick}`} label={item.label} plain onPress={item.onPress as never} />
        </Box>
      ))}
      {items.length > shown.length ? <Button key={`${key}-more-${tick}`} label={`${items.length - shown.length} more`} plain dimColor hover={{ underline: true }} onPress={onRest} /> : null}
    </Box>
  )
}
