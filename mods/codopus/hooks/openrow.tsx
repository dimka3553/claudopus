// What a task chose for the person to open from its card (9 Dec, the person: "it should kind of be things that I should see
// ... a server that I could open, or there is a document that I could open, or there is an image that I should view ...
// otherwise it's just noise"), each a press among the card's own under the task's own words. A row of files with icons and
// names, and a count of the rest, stood here for a day (the person: "I really don't like how the files are even named or how
// they're positioned"). Pure: out of the parts of src/codopus to keep the joined hooks file under the engine's size limit
import type { MadeKind } from '../types'
import { MADE_KINDS } from './plain'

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
    return { key: `shown-${i}`, label: given.what.length > 34 ? `${given.what.slice(0, 33).trimEnd()}…` : given.what, kind, alt: given.what, path: given.open, onPress: press => onOpen({ path: given.open, name: given.what, kind }, press.surface) }
  })
// The most a task may give
export const OPEN_MOST = 4
