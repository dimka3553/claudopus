// Tab moves a press asks for in the terminal, done by that press's own hook. A button's onPress runs with the handle of the drawing
// it sits in, which the engine never counts as the person asking, so a narrow terminal (under 144 columns, a phone over ssh) left
// every tab a press opened undrawn. While a press of the mod's is answered, an open or close is handed here as data, and the press's
// `ui.press` hook, whose handle the engine counts as the person's, does it. Nothing here touches the engine: the hook passes in what
// does a move and what sleeps

export type TabMove = { kind: 'front'; id: string; title: string } | { kind: 'back'; id: string }

// The engine counts an open as the person's for 10 s from their press, and runs a hook under the same 10 s: a press's hook waits for
// coming opens at most this long after its onPress, leaving a margin for the onPress itself and the moves
export const TAB_MOVES_WAIT = 8_000

export const tabMoveQueue = () => {
  // Presses being answered: two may overlap (a double tap, x while a Details tab reads its card)
  let pressing = 0
  // Opens a press started that read something before their move, counted until they settle
  let coming = 0
  const queue: { move: TabMove; done: () => void; failed: (err: unknown) => void }[] = []
  // Every press's hook waiting for a move or a coming open to settle: each is woken, so none is left waiting
  const waiting = new Set<() => void>()
  const wake = () => {
    const all = [...waiting]
    waiting.clear()
    for (const one of all) one()
  }
  return {
    isPressing: () => pressing > 0,
    // A move from a press: done by a press's hook, settling once it is done
    handOver: (move: TabMove) =>
      new Promise<void>((done, failed) => {
        queue.push({ move, done, failed })
        wake()
      }),
    // An open that reads first, started by a press: the press's hook waits for its move
    coming: <T>(opening: Promise<T>): Promise<T> => {
      if (!pressing) return opening
      coming += 1
      return opening.finally(() => {
        coming -= 1
        wake()
      })
    },
    begin: () => {
      pressing += 1
    },
    // The press's hook, once its onPress has run: every move handed over, as they come, until none is on its way, waiting at most
    // TAB_MOVES_WAIT for an open still reading. The press ends in the same step as the last look, so no move is handed over after it
    // with nobody to do it
    finish: async (run: (move: TabMove) => Promise<void>, sleep: (ms: number) => Promise<void>) => {
      let isLate = false
      let timer: Promise<void> | undefined
      try {
        while (queue.length || (coming > 0 && !isLate)) {
          const one = queue.shift()
          if (one) {
            await run(one.move).then(one.done, one.failed)
            continue
          }
          timer ??= sleep(TAB_MOVES_WAIT)
            .then(() => {
              isLate = true
              wake()
            })
            .catch(() => undefined)
          await new Promise<void>(woken => waiting.add(woken))
        }
      } finally {
        pressing -= 1
      }
    },
  }
}

// The app itself brings forward a tab the mod opens from a press in one of the mod's own tabs, and one opened while no tab holds the
// keyboard: nothing has to be closed for that. Closing and opening the tabs again on every press made the whole row of tabs jump
// and the page blink as a chat was opened (11 Dec, six tabs open). So a tab is first only asked for, and this looks after each
// wait whether it is in front: only after the last, with the tab still open and behind another, is `late` run, which brings it there
export const FRONT_LOOKS = [60, 120, 220]
export const frontLate = (
  id: string,
  panes: () => Promise<readonly { id: string; isShown: boolean }[]>,
  after: (ms: number, fn: () => unknown) => unknown,
  late: () => Promise<unknown>,
  waits: number[] = FRONT_LOOKS,
): void => {
  const [wait, ...rest] = waits
  after(wait ?? 0, async () => {
    const all = await panes().catch(() => [] as { id: string; isShown: boolean }[])
    const mine = all.find(pane => pane.id === id)
    // Closed by the person meanwhile, in front by now, or a screen that says nothing of what it shows: left as it is
    if (!mine || mine.isShown || !all.some(pane => pane.isShown)) return
    if (rest.length) return frontLate(id, panes, after, late, rest)
    await late().catch(() => undefined)
  })
}

// Closing and opening a tab again to let go of the keys or bring it forward puts it last, so the panel could end up on the right of
// Stats or a Details tab. The panel is always the first tab: if another stands before it, every tab but the panel is closed and opened
// again in the order they stood, after it, the one asked for in front
export const listFirst = async (
  all: () => Promise<readonly { id: string; title: string }[]>,
  close: (e: { id: string }) => Promise<unknown>,
  open: (e: { id: string; title: string; focus?: true }) => Promise<unknown>,
  list: string,
  failed: (line: string) => unknown,
  front?: string,
) => {
  const panes = await all().catch(() => [] as { id: string; title: string }[])
  if (panes.findIndex(pane => pane.id === list) <= 0) return
  for (const pane of panes.filter(one => one.id !== list)) {
    await close({ id: pane.id }).catch(() => undefined)
    await (pane.id === front ? open({ id: pane.id, title: pane.title, focus: true }) : open({ id: pane.id, title: pane.title })).catch(err => failed(`${pane.id} not opened again: ${String(err)}`))
  }
}

// A surface that says of no open tab that it is drawn, shown or holding the keyboard (a chat the app runs on another Mac over ssh)
export const saysNothing = (panes: readonly { isPlaced?: boolean; isShown?: boolean; isFocused?: boolean }[]) => panes.length > 0 && !panes.some(pane => pane.isPlaced || pane.isShown || pane.isFocused)
