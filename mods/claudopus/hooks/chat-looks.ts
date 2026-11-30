// What the chat's own thread may run itself (lean.tsx, isChatRunnable): the looks, opens and local checks it is allowed. Pure,
// kept out of the joined hooks file
import { OPEN_VIEWS } from './texts'

// It changes no file: only git's and gh's looks and a push or fetch, and a few that only say how things stand. Anything else (a
// script, a deploy, a file moved or removed, a merge, a pull) goes to a task
export const CHAT_GIT = ['push', 'fetch', 'status', 'log', 'diff', 'show', 'branch', 'remote', 'rev-parse', 'ls-remote', 'describe', 'shortlog', 'blame']
export const CHAT_GH = ['view', 'list', 'status', 'checks', 'diff']
export const CHAT_LOOKS = ['ls', 'pwd', 'date', 'uptime', 'whoami', 'hostname', 'df', 'sw_vers', 'uname', 'which']
// a folder: the current one, the home folder, or a path ending in / whose last name has no dot (Foo.app/ is an app)
export const OPEN_FOLDER = /^(?:\.|~|\$HOME|(?:.*\/)?[^/.]+\/)$/
export const OPEN_APPS = ['safari', 'google chrome', 'chrome', 'chromium', 'vivaldi', 'firefox', 'arc', 'brave browser', 'microsoft edge', 'opera', 'orion', 'preview', 'quicktime player', 'photos', 'textedit', 'iina', 'vlc']
export const isChatOpen = (args: string[], isWindows = false) => {
  let shown = 0
  const isReveal = args.some(one => /^-[gnR]*R[gnR]*$/.test(one))
  for (let i = 0; i < args.length; i++) {
    const one = args[i]!
    if (one === '-a') {
      if (!OPEN_APPS.includes((args[++i] ?? '').toLowerCase())) return false
    } else if (/^-[gnRet]+$/.test(one)) continue
    else if (one.startsWith('-')) return false
    else if (/^https?:\/\//i.test(one) && CURL_LOCAL.test(one)) shown++
    // a path: never a link of another kind or a page elsewhere, and for anything but -R a folder or one of the kinds above
    // (on Windows a path may start at its drive, C:/)
    else if ((/^[a-z][\w+.-]*:/i.test(one) && !(isWindows && /^[A-Za-z]:\//.test(one))) || !(isReveal || OPEN_FOLDER.test(one) || OPEN_VIEWS.test(one))) return false
    else shown++
  }
  return shown > 0
}
// It asks how a server on this Mac stands: curl's plain GET or HEAD of a local address, -q first so it reads no curlrc (which could
// send its output into a file), its body printed or sent to /dev/null; none of curl's ways to send data, change the method or
// headers, follow a redirect elsewhere, write a file or read settings from one
export const CURL_LOCAL = /^(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|[\w-]+\.localhost)(?::\d+)?(?:[/?#]|$)/i
export const CURL_FLAGS = ['--silent', '--show-error', '--fail', '--fail-with-body', '--head', '--include', '--insecure', '--compressed', '--verbose', '-4', '-6']
export const isChatCurl = (args: string[], isWindows = false) => {
  let asked = 0
  if (args[0] !== '-q') return false
  for (let i = 1; i < args.length; i++) {
    let flag = args[i]!
    let joined: string | undefined
    // --name=value, and a value joined to a short flag or to a run of them (-so /dev/null, -m5)
    if (flag.startsWith('--') && flag.includes('=')) [flag, joined] = [flag.slice(0, flag.indexOf('=')), flag.slice(flag.indexOf('=') + 1)]
    else if (/^-[sSfIikv]*[omw]/.test(flag)) {
      const m = /^-[sSfIikv]*([omw])(.*)$/.exec(flag)!
      ;[flag, joined] = [`-${m[1]}`, m[2] || undefined]
    }
    const value = () => joined ?? args[++i] ?? ''
    if (/^-[sSfIikv]+$/.test(flag) || CURL_FLAGS.includes(flag)) continue
    if (flag === '-o' || flag === '--output') {
      // (Windows' own name for it too)
      const to = value()
      if (to !== '/dev/null' && !(isWindows && /^nul$/i.test(to))) return false
    } else if (flag === '-w' || flag === '--write-out') {
      const format = value()
      if (/output\{/i.test(format) || format.startsWith('@')) return false
    } else if (['-m', '--max-time', '--connect-timeout'].includes(flag)) {
      if (!/^\d+(?:\.\d+)?$/.test(value())) return false
    } else if (flag === '--url') {
      if (!CURL_LOCAL.test(value())) return false
      asked++
    } else if (flag.startsWith('-') || !CURL_LOCAL.test(flag)) return false
    else asked++
  }
  return asked > 0
}
