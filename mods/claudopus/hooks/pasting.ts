// A long paste into a box that sends files with its words (a message to a task, an answer in words, Message on a result) is
// attached as a Markdown file and never put in the words: the box keeps what was typed around it, the file goes under it as a tile,
// taken off with its ✕ as any other, and the task reads the whole text from its path (29 Nov, the person, pasting a page of meeting
// notes into a message to a task: "if it's really long ... it just attaches as a markdown"). What counts is the text one input
// brought at once, so a long message typed by hand stays words. Plain code: src/claudopus/asking.tsx saves and attaches the file.
// Below it, the rest of what attaching needs that touches no engine: the Mac's and Linux's clipboard and picker, and what a task is
// told of the files that come with a message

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

// What Paste and Attach run on a Mac and on Linux (src/claudopus/asking.tsx pastePicture, pickFiles): the clipboard's files by
// their paths, else a picture saved as a PNG where argv[0] says; and the computer's own file picker
export const PASTE_MAC = `ObjC.import('AppKit')
function run(argv) {
  const pb = $.NSPasteboard.generalPasteboard
  const out = []
  const urls = pb.readObjectsForClassesOptions($([$.NSURL]), $({ NSPasteboardURLReadingFileURLsOnlyKey: true }))
  if (!urls.isNil()) for (let i = 0; i < urls.count; i++) out.push(urls.objectAtIndex(i).path.js)
  if (out.length) return out.join('\\n')
  let data = pb.dataForType($.NSPasteboardTypePNG)
  if (data.isNil()) {
    const tiff = pb.dataForType($.NSPasteboardTypeTIFF)
    if (!tiff.isNil()) data = $.NSBitmapImageRep.imageRepWithData(tiff).representationUsingTypeProperties(4, $({}))
  }
  if (data.isNil()) return ''
  return data.writeToFileAtomically(argv[0], true) ? argv[0] : ''
}`
export const PICK_MAC = ['osascript', '-e', 'activate', '-e', 'set picked to choose file with prompt "Attach files" with multiple selections allowed', '-e', 'set out to ""', '-e', 'repeat with f in picked', '-e', 'set out to out & POSIX path of f & linefeed', '-e', 'end repeat', '-e', 'return out']
export const PICK_LINUX = ['zenity', '--file-selection', '--multiple', '--separator=\n', '--title=Attach files']

// What kind of file each is, by its ending, for how the task opens it
export const fileKind = (path: string) => {
  const end = (path.split('.').pop() ?? '').toLowerCase()
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(end)) return 'picture'
  if (['heic', 'heif', 'tif', 'tiff', 'bmp'].includes(end)) return 'picture-other'
  if (['mp4', 'mov', 'm4v', 'webm', 'mkv', 'avi'].includes(end)) return 'video'
  if (end === 'pdf') return 'pdf'
  return 'file'
}
export const PATHS_SAID = /(?:file:\/\/)?(\/(?:\\ |[^\s'"`<>])+)|'(\/[^'\n]+)'|"(\/[^"\n]+)"/g
// What the task is told with the files: each path, and how a task opens one of its kind
export const filesNote = (files: string[]) =>
  files.length
    ? `\n\nFiles with this message, on this computer: open each one before you act on the message.\n${files
        .map(path => {
          const kind = fileKind(path)
          const how =
            kind === 'picture' || kind === 'pdf'
              ? 'open it with Read'
              : kind === 'picture-other'
                ? 'turn it into a PNG in your scratch folder (sips -s format png on a Mac, convert on Linux, magick on Windows), then open that with Read'
                : kind === 'video'
                  ? 'take stills from it into your scratch folder with ffmpeg (one a second, or more where it moves fast), then open them with Read; ffprobe gives its length'
                  : 'read it as its kind needs'
          return `- ${path} (${how})`
        })
        .join('\n')}`
    : ''
