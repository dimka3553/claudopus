// A task's hands stay on a screen of its own (bin/screen): what in a command or a tool would type, press or bring an app in front
// on the person's own desktop, with no engine in it. A System Events keystroke goes to whichever app is in front: on 8 Dec a task's
// went into the person's own chat box and was sent as a message
import { commandAt, progName, shellPieces, shellWords } from './shell'

// What is refused by what it says. AppleScript's (osascript's code, and JavaScript for Automation's): a keystroke, a press, and
// bringing an app in front; reading with System Events, a notification or a dialog pass
const KEYSTROKE = 'a keystroke sent through AppleScript'
const PRESS = 'a press through System Events'
const FRONT = 'bringing an app in front'
const POSTED = 'a key or mouse event posted from a script'
const AS_KEYS = /\bkeystroke\b|\bkey\s+code\b|\bkey\s+(?:down|up)\b|\.keyCode\s*\(/i
const AS_PRESS = /\bclick\b|\bperform\s+action\b|\bset\s+(?:the\s+)?(?:value|focused|selected)\s+of\b|\.actions\b|\.perform\s*\(/i
const AS_FRONT = /\bactivate\b|\bset\s+frontmost\b|frontmost\s*=\s*true/i
// Other code: what posts a key or mouse event, moves the pointer, presses through accessibility or brings an app in front
const EVENTS =
  /CGEventPost|CGEventCreate(?:Keyboard|Mouse|ScrollWheel)Event|CGEvent\s*\(\s*(?:keyboardEventSource|mouseEventSource|scrollWheelEvent)|\.post\s*\(\s*tap\s*:|\.postToPid\s*\(|SLEventPostToPid|AXUIElementPostKeyboardEvent|AXUIElementPerformAction|CGWarpMouseCursorPosition|CGDisplayMoveCursorToPoint|IOHIDPostEvent|\bpyautogui\b|\bpynput\b|\brobotjs\b|@nut-tree|\bnut-js\b|activateIgnoringOtherApps|\.activate\s*\(\s*options|kAXFrontmostAttribute/
// and, in code that runs AppleScript itself, what in AppleScript is plain in any text
const RUNS_APPLESCRIPT = /osascript|NSAppleScript|OSAScript/
const PLAIN_KEYS = /\bkeystroke\b|\bkey\s+code\b/i
const PLAIN_PRESS = /\bperform\s+action\b|\bclick\s+at\b/i
const PLAIN_FRONT = /\bto\s+activate\b|\bactivate\s+application\b|\bset\s+frontmost\b/i
// Programs that are hands on the desktop by their very name
const HAND_PROGRAMS = ['cliclick', 'xdotool', 'ydotool']
const SHELLS = ['bash', 'sh', 'zsh', 'dash', 'ksh', 'fish']
const CODE_RUNNERS = ['node', 'bun', 'deno', 'swift', 'ruby', 'perl', 'php']
const INLINE = /^(?:-c|-e|-E|--eval|-p|--print|-r)$/
const isAppleScript = (text: string) => /^\s*(?:tell\s+app|on\s+run\b|use\s+framework)/im.test(text) || (text.includes('Application(') && text.includes('System Events'))
const isShellScript = (text: string) =>
  /^#![^\n]*\b(?:ba|z|da|k)?sh\b/.test(text) || ((/\bosascript\b/.test(text) || HAND_PROGRAMS.some(name => new RegExp(`\\b${name}\\b`).test(text))) && !isAppleScript(text))

const appleScriptSays = (code: string): string[] => [
  ...(AS_KEYS.test(code) ? [KEYSTROKE] : []),
  ...(AS_PRESS.test(code) || (/\bselect\b/i.test(code) && /System Events|\bprocess\b/i.test(code)) ? [PRESS] : []),
  // (a bare activate in code that tells no app brings only osascript's own dialog in front, as bin/admin's and bin/secret's do)
  ...(AS_FRONT.test(/\btell\b|Application\(/i.test(code) ? code : code.replace(/^\s*activate\s*$/gim, '')) ? [FRONT] : []),
]
const codeSays = (code: string): string[] => [
  ...(EVENTS.test(code) ? [POSTED] : []),
  ...(RUNS_APPLESCRIPT.test(code)
    ? [...(PLAIN_KEYS.test(code) ? [KEYSTROKE] : []), ...(PLAIN_PRESS.test(code) ? [PRESS] : []), ...(PLAIN_FRONT.test(code) ? [FRONT] : [])]
    : []),
]

// Each simple command's words, and whether a pipe feeds it the output of the one before (shellWords, with what parts them kept)
const simpleOf = (command: string) => {
  const parts: { words: string[]; isPiped: boolean }[] = []
  let words: string[] = []
  let word: string | undefined
  let quote = ''
  let between = ''
  const end = () => (word !== undefined && words.push(word), (word = undefined))
  const cut = (c: string) => {
    end()
    if (words.length) parts.push({ words, isPiped: /^\|&?$/.test(between.replace(/\s/g, '')) }), (words = []), (between = '')
    between += c
  }
  for (let i = 0; i < command.length; i++) {
    const c = command[i]!
    if (quote) {
      if (c === quote) quote = ''
      else if (c === '\\' && quote === '"' && i + 1 < command.length && '$`"\\\n'.includes(command[i + 1]!)) word = (word ?? '') + command[++i]
      else word += c
    } else if (c === "'" || c === '"') (quote = c), (word ??= '')
    else if (c === '\\' && i + 1 < command.length) word = (word ?? '') + command[++i]
    else if (/[;&|\n()`]/.test(c)) cut(c)
    else if (/\s/.test(c)) end()
    else word = (word ?? '') + c
  }
  cut('')
  return parts
}

// A program's place and name in a simple command, and the words after it
const programOf = (words: string[]) => {
  const at = commandAt(words)
  const name = progName(words[at] ?? '')
  return { name, rest: words.slice(at + 1), kind: name === 'osascript' ? 'applescript' : SHELLS.includes(name) ? 'shell' : /^python(?:3(?:\.\d+)?)?$/.test(name) || CODE_RUNNERS.includes(name) ? 'code' : '' }
}
// The code a program is handed in its own words ('' for none), and whether it reads its code from what it is fed instead
const ownCode = (name: string, kind: string, rest: string[]): { code: string; isFed: boolean } => {
  const args = rest.filter(word => !word.startsWith('<') && !word.startsWith('>') && !/^\d?>/.test(word))
  if (kind === 'applescript') {
    const code = args.flatMap((word, i) => (args[i - 1] === '-e' ? [word] : []))
    const files = args.filter((word, i) => word !== '-e' && args[i - 1] !== '-e' && !/^-[ls]$/.test(args[i - 1] ?? '') && !word.startsWith('-'))
    return { code: code.join('\n'), isFed: !code.length && !files.length }
  }
  if (kind === 'shell') {
    const c = args.findIndex(word => /^-[a-z]*c[a-z]*$/.test(word))
    return c >= 0 ? { code: args[c + 1] ?? '', isFed: false } : { code: '', isFed: !args.some(word => !word.startsWith('-')) }
  }
  if (kind === 'code') {
    const c = args.findIndex(word => INLINE.test(word))
    if (c >= 0) return { code: args[c + 1] ?? '', isFed: false }
    if (name === 'deno' && args[0] === 'eval') return { code: args.slice(1).join(' '), isFed: false }
    return { code: '', isFed: !args.some(word => !word.startsWith('-')) }
  }
  return { code: '', isFed: false }
}

// The heredocs of a command: each body, and the line it is fed from, by line number
const heredocsOf = (command: string) => {
  const lines = command.split('\n')
  const found = new Map<number, string>()
  for (let i = 0; i < lines.length; i++) {
    const tag = /<<-?\s*['"]?([A-Za-z_]\w*)['"]?/.exec(lines[i]!)?.[1]
    if (!tag) continue
    const body: string[] = []
    let j = i + 1
    for (; j < lines.length && lines[j]!.trim() !== tag; j++) body.push(lines[j]!)
    found.set(i, body.join('\n'))
    i = j
  }
  return found
}

// What the command would do with the person's desktop, in a few plain words, or '': code it runs, never code it only names. A
// script it runs (`scripts`, the text of each file the command runs) is read by what it is
export const handsOf = (command: string, scripts: string[] = [], depth = 0): string => {
  const said: string[] = []
  const by = (kind: string, code: string) => {
    if (!code.trim()) return
    if (kind === 'applescript') said.push(...appleScriptSays(code))
    else if (kind === 'code') said.push(...codeSays(code))
    else if (kind === 'shell' && depth < 3) said.push(handsOf(code, [], depth + 1))
  }
  // A heredoc fed to a program that runs it, straight or through cat and a pipe; written to a file with cat or tee it is not run
  const lines = command.split('\n')
  for (const [at, body] of heredocsOf(command)) {
    const parts = simpleOf(lines[at]!)
    const n = parts.findIndex(part => part.words.some(word => word.startsWith('<<') && !word.startsWith('<<<')))
    if (n < 0) continue
    let { name, kind, rest } = programOf(parts[n]!.words)
    if (name === 'cat' && parts[n + 1]?.isPiped) ({ name, kind, rest } = programOf(parts[n + 1]!.words))
    if (ownCode(name, kind, rest).isFed) by(kind, body)
  }
  // Each simple command of the command, its heredocs' bodies left out, and its comment lines
  const text = shellPieces(command).text.replace(/^\s*#.*$/gm, '')
  const parts = simpleOf(text)
  parts.forEach(({ words, isPiped }, n) => {
    const { name, kind, rest } = programOf(words)
    if (HAND_PROGRAMS.includes(name)) return void said.push(name)
    if (name === 'eval') return void by('shell', rest.join(' '))
    if (!kind) return
    const own = ownCode(name, kind, rest)
    // a here-string is its code too
    const here = rest.flatMap((word, i) => (word === '<<<' ? [rest[i + 1] ?? ''] : word.startsWith('<<<') ? [word.slice(3)] : []))
    by(kind, [own.code, ...here].filter(Boolean).join('\n'))
    // Fed through a pipe by echo or printf: what they print
    const before = n > 0 && isPiped ? programOf(parts[n - 1]!.words) : undefined
    if (own.isFed && !here.length && before && ['echo', 'printf'].includes(before.name)) by(kind, before.rest.filter((word, i) => !(before.name === 'echo' && i === 0 && /^-[neE]+$/.test(word))).join(' '))
  })
  // The scripts it runs, each by what it is
  for (const script of scripts) {
    if (isAppleScript(script)) by('applescript', script)
    else {
      by('code', script)
      if (isShellScript(script)) by('shell', script)
    }
  }
  const kept = said.filter(Boolean)
  return [KEYSTROKE, PRESS, POSTED, FRONT].find(one => kept.includes(one)) ?? kept[0] ?? ''
}

// A tool that works the person's own desktop or their own Chrome: computer use, and Claude in Chrome. The browser pane of the
// Claude app (mcp__Claude_Browser__*) is a browser of its own: inBrowserPane below
export const handsTool = (tool: string): '' | 'desktop' | 'chrome' =>
  /^mcp__(?:[\w-]*_)?computer-use__/.test(tool) ? 'desktop' : /^mcp__(?:[\w-]*_)?claude[-_]in[-_]chrome__/i.test(tool) ? 'chrome' : ''

// What a task's call that would work the person's own desktop is told instead of being run, or '' when it may run
export const handsOutside = (e: { tool: string; command?: unknown }, scripts: string[], who: string, runner: string): string => {
  const tool = handsTool(e.tool)
  if (tool === 'desktop')
    return `Not run: computer use works on ${who}'s own desktop, mouse and apps, and a task never does. Work on a screen of your own: start it in the background with \`${runner} NAME start\` (description \`Serve its own screen\`, NAME your scratch folder's name), open the app there with \`${runner} NAME app 'APP'\`, any Mac app, every window of which comes to your screen, and work it with \`look\`, \`click\`, \`type\`, \`key\`, \`menu\`, \`drag\`, \`scroll\` and \`shot\` (\`${runner} help\` lists them).`
  if (tool === 'chrome')
    return `Not run: Claude in Chrome works ${who}'s own Chrome, its tabs and windows, and a task never does. Open the page on a screen of your own: start it in the background with \`${runner} NAME start\` (description \`Serve its own screen\`, NAME your scratch folder's name), then \`${runner} NAME browser URL\`, their own Chrome with their sign-ins and saved passwords, and work it with \`look\`, \`click\`, \`type\`, \`key\`, \`set\`, \`scroll\` and \`shot\` (\`${runner} help\` lists them).`
  if (e.tool !== 'Bash') return ''
  const what = handsOf(String(e.command ?? ''), scripts)
  if (!what) return ''
  return `Not run: this command works ${who}'s own desktop (${what}), where a key or a press lands in whichever app is in front of them (8 Dec: a task's keystroke was sent as a message in their chat), and a task never does. Do it on a screen of your own: \`${runner} NAME app 'APP'\` opens any Mac app there, every window of which comes to your screen, and the same runner's \`type\`, \`key\`, \`click\`, \`set\`, \`drag\` and \`scroll\` work it and reach nothing else (\`${runner} help\` lists them). When they cannot do a step, tell ${who} which step it was and what you tried.`
}

// The browser pane of the Claude app shows the person a page. A task's work in a page there (pressing, typing, drawing, going to
// a site) is turned back once for each task, to its own screen, whatever its instructions or other rules say of the pane; asked
// again, it passes, for a person who asked for the pane itself (10 Dec, a friend's Mac: "Draw me a dinosaur in Paint in the browser"
// went to the pane, as the chat's instructions named it, and came out far worse than on a task's own screen; it took a second
// message to get the screen used)
export const inBrowserPane = (tool: string) => /^mcp__(?:[\w-]*_)?Claude_Browser__(?:computer|browser_batch|form_input|javascript_tool|navigate|click|tabs_create)$/.test(tool)
export const PANE_BACK = (who: string, runner: string) =>
  `Not run: work in a page (pressing, typing, drawing, filling in, signing in) is done on a screen of your own, not in the app's browser pane, whatever your instructions or other rules say of the pane: ${who} watches your screen from View screen on your card, and its browser is a whole Chrome window with their sign-ins. Start it in the background with \`${runner} NAME start\` (description \`Serve its own screen\`, NAME your scratch folder's name), then \`${runner} NAME browser URL\`, and work it with \`look\`, \`click\`, \`drag\`, \`type\`, \`key\`, \`set\`, \`scroll\` and \`shot\` (\`${runner} help\` lists them). A wish of theirs to keep pages off their own screen or out of their own Chrome is met by your screen, which they see only when they open it. Only if ${who}'s own words ask for the browser pane itself for this, call this again: it then runs.`
