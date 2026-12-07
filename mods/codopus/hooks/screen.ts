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

// What the runner is given to open that window: with the person's hands on it for a question that asks for them
export const screenView = (runner: string, name: string, title: string, isTheirs: boolean) => [runner, name, 'view', ...(isTheirs ? ['--control'] : []), '--title', title]
export const screenStop = (runner: string, name: string) => [runner, name, 'stop']

// What a task is told of a question asked with `screen`: shown with the button, or left out with no screen of its own running
export const SCREEN_ASKED = (who: string, runner: string, name: string) =>
  ` It has a View screen button: a press opens ${who}'s window onto your screen with their hands on it, and your clicks and keys there are refused until they hand it back. When their answer comes, take the screen back with \`${runner} ${name} back\`.`
export const SCREEN_MISSING = (runner: string) =>
  ` \`screen\` was left out: you have no screen of your own running. Start one in the background with \`${runner} NAME start\`, open the page there, then ask again.`
