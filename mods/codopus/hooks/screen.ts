// A task's own screen (bin/screen, screen/main.swift): what the hooks read and say of it, with no engine in it

// The screen a card serves now, by name: its background command `…/bin/screen NAME start`, for as long as that runs (the card
// drops the command as it ends, so the screen is never said to be there once it has gone)
const START = /(?:^|[\s'"/\\])bin[\\/]screen['"]?\s+([A-Za-z0-9][A-Za-z0-9._-]*)\s+start\b/
export const screenOf = (card: { bg?: { cmd?: string }[] } | undefined): string | undefined => {
  for (const one of card?.bg ?? []) {
    const name = START.exec(one.cmd ?? '')?.[1]
    if (name) return name
  }
  return undefined
}

// The card's line while it has one, and the one button that opens the person's window onto it, on the card and on a question
export const SCREEN_LINE = 'Using its own screen'
export const VIEW_SCREEN = 'View screen'
// While that window is open the same button reads this and closes it; `closing` ends when the window is closed by any means (exit 8: still open)
export const HIDE_SCREEN = 'Hide screen'
export const screenHide = (runner: string, name: string) => [runner, name, 'hide']
export const screenClosing = (runner: string, name: string) => [runner, name, 'closing']
export const CLOSING_OPEN = 8
// The screens whose person's window is open now, by name: their button reads Hide screen; the window's end, any way, clears it
export const viewing = new Set<string>()
export const viewLabel = (name: string | undefined) => (name && viewing.has(name) ? HIDE_SCREEN : VIEW_SCREEN)
// Asks `closing` again while it says the window is still open (each ask is cut short), then clears the name
export const watchOpen = async (name: string, ask: () => Promise<{ exitCode?: number } | undefined>, done: () => void) => {
  try {
    while ((await ask())?.exitCode === CLOSING_OPEN) continue
  } finally {
    viewing.delete(name)
    done()
  }
}

// What the runner is given to open that window: with the person's hands on it for a question that asks for them
export const screenView = (runner: string, name: string, title: string, isTheirs: boolean) => [runner, name, 'view', ...(isTheirs ? ['--control'] : []), '--title', title]
// What waits for the person to hand it back, and what that counts as on the question: the window's own button
export const screenWait = (runner: string, name: string) => [runner, name, 'wait']
export const SCREEN_WAIT_MS = 600_000
export const SCREEN_WAITS = 36
export const HANDED_BACK = 'Hand back'
// Their window closed while their hands were on the screen is no Hand back (the runner's wait ends with this exit): the question
// stays on the card, which says so, and the task is told to look and to carry on only if the step is done (8 Dec, the person:
// "when I closed it, it assumed that I'm giving the control back to it ... Until it got what it needed, I still didn't give it
// back the computer exactly. Maybe it should still keep asking")
export const SCREEN_CLOSED = 6
export const CLOSED_LABEL = 'Closed the screen'
export const CLOSED_LINE = "You closed the screen without Hand back, so this is still open. View screen opens it again."
export const CLOSED_TOLD = (runner: string, name: string) =>
  `{Name} closed their window onto your screen without pressing Hand back, so they have not said the step is done: your question stays open on your card with its View screen button, and the card tells them so. Read your screen now (\`${runner} ${name} look\`) and press nothing. If what you asked for is done there, carry on and clear the question (\`ask\` with empty \`text\`). If it is not, leave the page as it is and end your step: their Hand back from that window answers the question and starts you again. Do not ask again meanwhile.`
export const screenStop = (runner: string, name: string) => [runner, name, 'stop']

// A task's own command that opens the person's window onto its screen: that window is the person's, opened from View screen when
// the task asks for them, never by the task (7 Dec, the person: "show me that screen only when it really needs me")
const VIEW = /(?:^|[\s'"/\\])bin[\\/]screen['"]?\s+[A-Za-z0-9][A-Za-z0-9._-]*\s+view\b/
export const opensView = (command: string) => VIEW.test(command)
export const NO_VIEW = (who: string) =>
  `Not run: ${who}'s window onto your screen opens only from View screen, when you need them. Do your part there out of their sight, and when only they can do a step, open its page and ask with \`ask\` and \`screen: true\`, which gives your question that button.`

// What a task is told of a question asked with `screen`: shown with the button, or left out with no screen of its own running
export const SCREEN_ASKED = (who: string, runner: string, name: string, isOpen = false) =>
  `${isOpen ? ` As it asks for a fingerprint, the window onto your screen was opened in front of ${who} at once, their hands on it, with no press of theirs.` : ''}`
  + ` It has a View screen button and no others: a press opens a window onto your screen in front of everything on ${who}'s own screen, their mouse and keyboard working it, and your clicks and keys there are refused until they hand it back. Their Hand back is the answer: it comes to you as their press of "${HANDED_BACK}", and the screen is yours again. If they answer in words instead, take the screen back with \`${runner} ${name} back\`. Closing that window is no Hand back: you are told, and the question stays open. After a Hand back, look at the screen yourself: where the step is not done, ask again the same way, saying what the page shows now.`
export const SCREEN_MISSING = (runner: string) =>
  ` \`screen\` was left out: you have no screen of your own running. Start one in the background with \`${runner} NAME start\`, open the page there, then ask again.`
