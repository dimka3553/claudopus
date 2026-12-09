import { expect, test } from 'claude-code/testing'

import { lineTurned } from './notices'

test("a line of Codopus's own keeps hold of its results until its turn has marked them given, so a second line made as that turn starts carries none of them again (9 Dec: one result, two cards in the chat)", async () => {
  const onWay = new Map([
    ['a task has finished: the videos', { ids: ['a1'] }],
    ['a task has finished: the squid', { ids: ['a2'] }],
  ])
  // What a second line would carry: the results no line holds. Asked for while the first line's turn is still marking its own given
  const held = () => [...onWay.values()].flatMap(one => one.ids)
  let given = () => undefined as void
  const marked: string[][] = []
  const turned = lineTurned(onWay, 'From Codopus\na task has finished: the videos', ['a1'], ids => (marked.push(ids), new Promise<void>(done => (given = done))))
  await Promise.resolve()
  expect(marked).toEqual([['a1']])
  expect(held()).toEqual(['a1', 'a2'])
  given()
  expect((await turned).map(([line]) => line)).toEqual(['a task has finished: the videos'])
  // Once given, its line is let go; a line whose result the turn's text carried under another line goes with it; the rest stay
  expect(held()).toEqual(['a2'])
  onWay.set('an older line', { ids: ['a2'] })
  await lineTurned(onWay, 'joined by Claude Code: the squid', ['a2'], async () => undefined)
  expect(held()).toEqual([])
})
