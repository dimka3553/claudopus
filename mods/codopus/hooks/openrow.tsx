// On a task's card, one row of what the person is meant to open, and nothing else its task made (9 Dec, the person: "it should
// kind of be things that I should see ... a server that I could open, or there is a document that I could open, or there is an
// image that I should view ... otherwise it's just noise"): an icon and a name each, a press opens it, and those past the first
// few are counted, a press on the count opening the card's Details. What is on it, the parts of src/codopus say (files.tsx
// seeItems). Pure: moved out of them to keep the joined hooks file under the engine's size limit
import type { ElementTable } from 'claude-code'
import type { MadeKind } from '../types'
import { svgOfIcon } from './tiles'

type Ui = ElementTable
export type OpenItem = { key: string; label: string; kind: MadeKind; alt: string; path?: string; onPress: (press: { surface?: string }) => void }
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
