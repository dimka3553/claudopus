// A long paste into a box that sends files with its words (a message to a task, an answer in words, Message on a result) is
// attached as a Markdown file and never put in the words: the box keeps what was typed around it, the file goes under it as a tile,
// taken off with its ✕ as any other, and the task reads the whole text from its path (29 Nov, the person, pasting a page of meeting
// notes into a message to a task: "if it's really long ... it just attaches as a markdown"). What counts is the text one input
// brought at once, so a long message typed by hand stays words. Plain code: src/claudopus/asking.tsx saves and attaches the file

/** The most characters one input may bring and stay in the box: about a page. */
export const PASTE_AS_FILE = 3_000

/** `value` with each paste already taken out of the box (`taken`) taken out again: the box drawn before may send what it held. */
export const withoutTaken = (value: string, taken: string[]) => taken.reduce((left, text) => (left.length >= text.length ? left.replace(text, '') : left), value)

/**
 * What one input into a box holding `was` brought, as `value`: the text between what stayed the same at its start and at its end,
 * when it is a long paste, and what the box keeps without it; else no text and `value` as it is (with pastes `taken` out).
 */
export const pasteIn = (was: string, value: string, taken: string[] = []) => {
  const kept = withoutTaken(value, taken)
  let from = 0
  while (from < was.length && from < kept.length && was[from] === kept[from]) from += 1
  let back = 0
  while (back < was.length - from && back < kept.length - from && was[was.length - 1 - back] === kept[kept.length - 1 - back]) back += 1
  const text = kept.slice(from, kept.length - back)
  return text.trim().length < PASTE_AS_FILE ? { kept, text: '' } : { kept: `${kept.slice(0, from)}${kept.slice(kept.length - back)}`, text }
}

/**
 * The most characters the desktop app's field holds: it cuts a longer paste to this before the mod sees it (ion-dist, the field's
 * maxLength), so a box that holds this many is read again from the clipboard, through clipText, and the paste saved whole.
 */
export const FIELD_MOST = 16_384
export const clipText = (isWindows: boolean, isLinux: boolean) =>
  isWindows ? ['powershell', '-NoProfile', '-NonInteractive', '-Command', 'Get-Clipboard -Raw'] : isLinux ? ['sh', '-c', 'wl-paste -n 2>/dev/null || xclip -o -selection clipboard 2>/dev/null || xsel -ob'] : ['pbpaste']
/** The paste whole: the clipboard's text where the field's `text` is its start, else `text`. */
export const pasteWhole = (text: string, clip: string) => {
  const whole = clip.replace(/\r\n?/g, '\n')
  return whole.length > text.length && whole.startsWith(text) ? whole : text
}
