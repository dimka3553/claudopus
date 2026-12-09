// How the files a task made or changed are drawn small: a page with its kind, a tile with its small copy, a bar of lines changed, and
// the short names tiles say (moved out of src/codopus/files.tsx to keep the joined hooks file under the engine's size limit). Pure
import type { CodeFile, Made, MadeKind } from '../types'
import { MADE_KINDS } from './plain'
import { ARTIFACT_ICON, CODE_ICON, LINK_ICON } from './texts'

export const mark = (text: string) => `${text.length}:${[...text].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 1_000_003, 7)}`
export const madeKindOf = (kind: MadeKind) => MADE_KINDS.find(one => one.kind === kind) ?? MADE_KINDS[MADE_KINDS.length - 1]!
export const TILE_W = 112
export const TILE_H = 84
export type Face = { base64: string } | null
export const SVG_FONT = 'font-family="-apple-system,Helvetica,sans-serif"'
// A page with its kind on it, a link, a branch: what a file is, drawn small
export const pageIcon = (badge: string, color: string) =>
  `<path d="M4.5 1.5h13l7 7v21a1 1 0 0 1-1 1h-19a1 1 0 0 1-1-1v-27a1 1 0 0 1 1-1z" fill="#3b3b39" stroke="#9a9890" stroke-width="1.2"/><path d="M17.5 1.5v7h7" fill="none" stroke="#9a9890" stroke-width="1.2"/>${badge ? `<rect x="1" y="15" width="${badge.length > 3 ? 22 : 19}" height="10" rx="2" fill="${color}"/><text x="${badge.length > 3 ? 12 : 10.5}" y="22.6" font-size="7" ${SVG_FONT} font-weight="700" fill="#fff" text-anchor="middle">${badge}</text>` : ''}`
// A file of no kind of its own shows its ending on its page, such as JSON
export const endingOf = (path = '') => (/\.([a-z0-9]{1,4})$/i.exec(path)?.[1] ?? '').toUpperCase()
// A file of code shows its ending in its language's colour
export const ENDING_COLORS: Record<string, string> = { TS: '#3178C6', TSX: '#3178C6', JS: '#B8A11E', JSX: '#B8A11E', MJS: '#B8A11E', PY: '#3572A5', SH: '#4E9A2A', JSON: '#8A7A2E', CSS: '#663399', HTML: '#D24E2B', MD: '#6B6A65', SWIFT: '#E0583A', GO: '#00879A', RS: '#B7410E', RB: '#B22222', C: '#555BA8', H: '#555BA8', CPP: '#555BA8', ZIP: '#8A6D3B', MP3: '#C2416B', WAV: '#C2416B', M4A: '#C2416B' }
export const iconOf = (kind: MadeKind | 'code', path?: string) =>
  kind === 'code' ? CODE_ICON : kind === 'link' ? LINK_ICON : kind === 'artifact' ? ARTIFACT_ICON : pageIcon(kind === 'file' ? endingOf(path) : madeKindOf(kind).badge, kind === 'file' ? (ENDING_COLORS[endingOf(path)] ?? madeKindOf(kind).color) : madeKindOf(kind).color)
export const svgOfIcon = (kind: MadeKind | 'code', width: number, height: number, path?: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 28 32">${iconOf(kind, path)}</svg>`
export const tileSvg = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${TILE_H}" viewBox="0 0 ${TILE_W} ${TILE_H}">${inner}</svg>`
// A small copy cut to its place from its top, with rounded corners; each tile's cut has a name of its own, should the app draw them
// in one page
export const clipId = (one: Made) => `t${mark(one.path).replace(':', '-')}`
export const tilePicture = (face: { base64: string }, x: number, y: number, w: number, h: number, id: string) =>
  `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/><image href="data:image/jpeg;base64,${face.base64}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMin slice"/></g><rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="4" fill="none" stroke="#ffffff30"/>`
export const tilePlay = (cx: number, cy: number) => `<circle cx="${cx}" cy="${cy}" r="12" fill="#000a"/><path d="M${cx - 4} ${cy - 6}l10 6-10 6z" fill="#fff"/>`
export const tileBadge = (kind: MadeKind) => {
  const { badge, color } = madeKindOf(kind)
  return kind === 'pdf' || kind === 'sheet' || kind === 'doc' ? `<rect x="4" y="${TILE_H - 17}" width="${badge.length * 6 + 8}" height="13" rx="3" fill="${color}"/><text x="8" y="${TILE_H - 7.5}" font-size="8.5" ${SVG_FONT} font-weight="700" fill="#fff">${badge}</text>` : ''
}
export const tileIcon = (kind: MadeKind | 'code', path?: string) => `<rect width="${TILE_W}" height="${TILE_H}" rx="4" fill="#ffffff12"/><g transform="translate(${TILE_W / 2 - 17.5} ${TILE_H / 2 - 20}) scale(1.25)">${iconOf(kind, path)}</g>`
// One file: its small copy filling the tile, with its kind in the corner where the picture alone does not say it; else its icon
export const oneTile = (one: Made, face: Face | undefined) => tileSvg(face ? tilePicture(face, 0, 0, TILE_W, TILE_H, clipId(one)) + (one.kind === 'video' ? tilePlay(TILE_W / 2, TILE_H / 2) : '') + tileBadge(one.kind) : tileIcon(one.kind, one.path))
// Several of a kind: the first one's small copy on two more sheets
export const pileTile = (first: Made, face: Face | undefined) =>
  tileSvg(
    `<rect x="8" y="0" width="${TILE_W - 8}" height="${TILE_H - 8}" rx="4" fill="#55554f"/><rect x="4" y="4" width="${TILE_W - 8}" height="${TILE_H - 8}" rx="4" fill="#77766f"/>` +
      (face ? tilePicture(face, 0, 8, TILE_W - 8, TILE_H - 8, clipId(first)) + (first.kind === 'video' ? tilePlay((TILE_W - 8) / 2, 8 + (TILE_H - 8) / 2) : '') : `<rect x="0" y="8" width="${TILE_W - 8}" height="${TILE_H - 8}" rx="4" fill="#3b3b39" stroke="#ffffff30"/><g transform="translate(${(TILE_W - 8) / 2 - 17.5} ${8 + (TILE_H - 8) / 2 - 20}) scale(1.25)">${iconOf(first.kind, first.path)}</g>`),
  )
// A changed file's size of change: a bar as long as its lines changed against the most changed file listed with it (by the square
// root, so a small edit beside a large one still shows), green for the lines added and red for those removed, on a faint track
export const BAR_W = 64
export const BAR_H = 8
export const BAR_CELLS = 6
export const ADDED = '#57AB5A'
export const REMOVED = '#E5534B'
export const barShare = (one: CodeFile, most: number) => (most > 0 ? Math.sqrt((one.plus + one.minus) / most) : 0)
export const barSvg = (one: CodeFile, most: number) => {
  const long = one.plus + one.minus ? Math.max(4, Math.round(BAR_W * barShare(one, most))) : 0
  const green = one.plus + one.minus ? Math.round((long * one.plus) / (one.plus + one.minus)) : 0
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${BAR_W}" height="${BAR_H}" viewBox="0 0 ${BAR_W} ${BAR_H}"><rect width="${BAR_W}" height="${BAR_H}" rx="2" fill="#ffffff14"/>${green ? `<rect width="${green}" height="${BAR_H}" rx="2" fill="${ADDED}"/>` : ''}${long - green ? `<rect x="${green}" width="${long - green}" height="${BAR_H}" rx="2" fill="${REMOVED}"/>` : ''}</svg>`
}
// The same in a terminal, as cells: added, removed, then the track
export const barCells = (one: CodeFile, most: number) => {
  const long = one.plus + one.minus ? Math.max(1, Math.round(BAR_CELLS * barShare(one, most))) : 0
  const green = one.plus + one.minus ? Math.round((long * one.plus) / (one.plus + one.minus)) : 0
  return { green: '■'.repeat(green), red: '■'.repeat(long - green), rest: '·'.repeat(BAR_CELLS - long) }
}
export const linesWord = (one: { plus: number; minus: number }) => `${one.plus.toLocaleString('en-US')} added, ${one.minus.toLocaleString('en-US')} removed`

// A file's name as a tile says it: without its ending, and without the start that the task's file names share, which says nothing
export const sharedStart = (names: string[]) => {
  if (names.length < 2) return 0
  let n = 0
  while (names.every(name => name[n] !== undefined && name[n] === names[0]?.[n])) n += 1
  const cut = (names[0] ?? '').slice(0, n).search(/[-_ ][^-_ ]*$/)
  return cut < 0 ? 0 : cut + 1
}
export const bareName = (name: string) => name.replace(/\.[a-z0-9]+$/i, '')
