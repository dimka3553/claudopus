// The files a task changed in a repo, as its Details and a result's page list them: one quiet row that says how many, their lines
// and where they are, said once, and a press on it opens the list: a row a file, the most changed first, its name (a press that
// shows it), its folder dim beside it and its lines at the right. No headings by kind, no folder rows, no icons and no bars
// (10 Dec, the person, of the table by kind with an icon and a bar each: "this section here looks really terrible"). What a press
// does, the parts of src/codopus keep (files.tsx); pure
import type { ElementTable } from 'claude-code'
import type { CodeFile, CodeMade, RepoPlace } from '../types'
import { groupPlace, ownWord } from './places'
import { ADDED, REMOVED, SVG_FONT, mark } from './tiles'

type Ui = ElementTable
type Svg = (props: { key?: string; source: string; alt: string; width?: number; height?: number }) => JSX.Element
// The most files listed before "Show all"
export const CHANGED_MOST = 8
const count = (n: number) => n.toLocaleString('en-US')
export const changedWord = (n: number) => `${count(n)} changed ${n === 1 ? 'file' : 'files'}`
// Lines added and removed, as words: `+80 −5`, and nothing said of none removed
export const linesText = (one: { plus: number; minus: number }) => `+${count(one.plus)}${one.minus ? ` −${count(one.minus)}` : ''}`
// The folder a file is in inside its repo; one at the repo's top is in the repo's own name
export const folderOf = (one: CodeFile) => {
  const folder = one.inRepo.includes('/') ? one.inRepo.slice(0, one.inRepo.lastIndexOf('/')) : (one.path.slice(0, one.path.length - one.inRepo.length - 1).split('/').pop() ?? '')
  return folder.length <= 40 ? folder : `${folder.slice(0, 19)}…${folder.slice(-20)}`
}
// A row's lines where the app draws pictures, at the size it draws a button's words (14 pixels, as the file's name beside them),
// each in a column of its own so they line up down the list: `new` for a file the task made, the lines added, the lines removed
const LINES_W = 132
const LINES_H = 20
const linesSvg = (one: CodeFile) => {
  const text = (x: number, color: string, words: string) => `<text x="${x}" y="15" font-size="14" ${SVG_FONT} fill="${color}" text-anchor="end">${words}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${LINES_W}" height="${LINES_H}" viewBox="0 0 ${LINES_W} ${LINES_H}">${one.isNew ? text(32, '#9a9890', 'new') : ''}${text(84, `${ADDED}cc`, `+${count(one.plus)}`)}${one.minus ? text(LINES_W, `${REMOVED}cc`, `−${count(one.minus)}`) : ''}</svg>`
}

// `isOpen`: the list is shown; `isAll`: past its first eight too; `tail`: what the keys of its presses end with, the mark of this
// drawing; `canDraw`: the app draws pictures here (not a terminal)
export type ChangedLook = { key: string; tail: string; isOpen: boolean; isAll: boolean; canDraw: boolean; computer: string }
export type ChangedActs = { fold: () => void; all: () => void; show: (file: CodeFile, surface?: string) => void; where: (url: string) => void }
export const changedView = (ui: Ui, code: CodeMade, repos: RepoPlace[], look: ChangedLook, acts: ChangedActs) => {
  const { Box, Button, Text } = ui
  const { key, tail } = look
  const Svg = look.canDraw ? (ui as Ui & { Svg?: Svg }).Svg : undefined
  const list = code.files ?? []
  const sum = list.length ? { plus: list.reduce((n, one) => n + one.plus, 0), minus: list.reduce((n, one) => n + one.minus, 0) } : code
  // Where most of them are, said once: in the row's own words, or as a press of its own where that place has a page
  const place = groupPlace(list, repos, look.computer)
  const said = [changedWord(list.length || code.count), linesText(sum), ...(place.where && !place.url ? [`${place.where.charAt(0).toLowerCase()}${place.where.slice(1)}`] : [])].join(' · ')
  // (a task counted before its files were kept has only its counts, and nothing to open)
  if (!list.length) return <Box key={`${key}-code`}><Text dimColor>{said}</Text></Box>
  const rows = look.isOpen ? list.slice(0, look.isAll ? list.length : CHANGED_MOST) : []
  return (
    <Box key={`${key}-code`} flexDirection="column">
      <Box flexDirection="row" alignItems="flex-start" gap={1}>
        <Button key={`${key}-code-fold-${tail}`} label={`${look.isOpen ? '▾' : '▸'} ${said}${place.url ? ' ·' : ''}`} plain dimColor onPress={acts.fold} />
        {place.url ? <Button key={`${key}-code-where-${tail}`} label={`${place.where} ↗`} plain dimColor hover={{ underline: true }} onPress={() => acts.where(place.url ?? '')} /> : null}
      </Box>
      {rows.map(one => {
        const row = `${key}-code-${mark(one.path).replace(':', '-')}`
        const name = one.path.split('/').pop() ?? one.path
        // (a file somewhere else than most says so after its folder)
        const beside = [folderOf(one), ownWord(one, place.where, look.computer)].filter(Boolean).join(' · ')
        return (
          <Box key={row} flexDirection="row" alignItems="center" gap={2} minWidth={0} paddingLeft={2}>
            <Box flexGrow={1} flexShrink={1} minWidth={0} overflow="hidden">
              <Button key={`${row}-open-${tail}`} label={name} plain hover={{ underline: true }} onPress={(press: { surface?: string }) => acts.show(one, press.surface)}>
                {name}
                <Text dimColor>{`  ${beside}`}</Text>
              </Button>
            </Box>
            <Box flexShrink={0}>
              {Svg ? (
                <Svg key={`${row}-lines`} source={linesSvg(one)} alt={`${one.isNew ? 'new ' : ''}${linesText(one)}`} width={LINES_W} height={LINES_H} />
              ) : (
                <Box key={`${row}-lines`} flexDirection="row" gap={1}>
                  {one.isNew ? <Text dimColor>new</Text> : null}
                  <Text color="success" dimColor>{`+${count(one.plus)}`}</Text>
                  {one.minus ? <Text color="error" dimColor>{`−${count(one.minus)}`}</Text> : null}
                </Box>
              )}
            </Box>
          </Box>
        )
      })}
      {look.isOpen && list.length > CHANGED_MOST ? (
        <Box alignItems="flex-start" paddingLeft={2}>
          <Button key={`${key}-code-all-${tail}`} label={look.isAll ? 'Show less' : `Show all ${list.length}`} plain dimColor onPress={acts.all} />
        </Box>
      ) : null}
    </Box>
  )
}
