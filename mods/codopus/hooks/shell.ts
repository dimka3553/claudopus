// How Codopus reads a shell command, for its guards: the words as the shell splits them, a push or merge to main, what a git
// command would change and where, what names the runners' boxes or the memory folder's own files, the files a command runs and a
// path as written. Pure: moved out of the joined hooks file (src/codopus/rules.tsx) to keep it under the engine's 1 MB, and read
// there as before. Windows is told by shellOs, which common.tsx sets as the mod loads

// Whether the chat runs on Windows, set as the mod loads (common.tsx)
export const shellOs = { isWindows: false }
const isAbsPath = (path: string) => path.startsWith('/') || /^[A-Za-z]:[\\/]/.test(path)
// A command that would print a password or key the keychain keeps (on Linux, the files bin/keyring keeps). Work uses a kept key only through `bin/secret`, which reads it itself
// or that would point the runner at another store or another box
export const KEYCHAIN_READ = /\bsecurity\s+(?:-\S+\s+)*(?:-i\b|find-(?:generic|internet)-password\b[^;&|]*\s-[a-zA-Z]*[wg][a-zA-Z]*\b|dump-keychain\b[^;&|]*\s-[a-zA-Z]*d[a-zA-Z]*\b|export\b)|\bC(?:LAUD|OD)OPUS_(?:SECRET_(?:SERVICE|ASK)|ADMIN_SERVICE)\b|\bkeyring['"]?\s+get\b|c(?:laud|od)opus[\\/]keyring\b/
// On Windows also what reads the system's own saved passwords: its Credential Manager (cmdkey, vaultcmd, PowerShell's
// Get-StoredCredential, CredRead, the PasswordVault) and what opens a value Windows locked to this user (ProtectedData)
export const KEYCHAIN_READ_WINDOWS = /\bcmdkey(?:\.exe)?\s+\/+list\b|\bvaultcmd\b|\bGet-StoredCredential\b|\bCredRead\w*|\bPasswordVault\b|\bProtectedData\b/i
export const isKeychainRead = (text: string) => KEYCHAIN_READ.test(text) || (shellOs.isWindows && KEYCHAIN_READ_WINDOWS.test(text))
// A push or merge to main or master by hand: git's own push naming main or master, a push that skips the repo's hooks, the release
// runner's own pass given by hand, or a pull request merged on GitHub. The command is read as the shell splits it, so words inside
// quotes, a commit message's, never count
export const shellWords = (command: string) => {
  const parts: string[][] = [[]]
  let word: string | undefined
  let quote = ''
  const end = () => (word !== undefined && parts[parts.length - 1]!.push(word), (word = undefined))
  for (let i = 0; i < command.length; i++) {
    const c = command[i]!
    if (quote) {
      if (c === quote) quote = ''
      else if (c === '\\' && quote === '"' && i + 1 < command.length && '$`"\\\n'.includes(command[i + 1]!)) word = (word ?? '') + command[++i]
      else word += c
    } else if (c === "'" || c === '"') (quote = c), (word ??= '')
    else if (c === '\\' && i + 1 < command.length) word = (word ?? '') + command[++i]
    else if (/[;&|\n()`]/.test(c)) end(), parts.push([])
    else if (/\s/.test(c)) end()
    else word = (word ?? '') + c
  }
  end()
  return parts.filter(one => one.length)
}
export const pushesMain = (command: string): boolean =>
  shellWords(command).some(words => {
    let i = 0
    // What runs a command it is handed: env and its settings, command, sudo, nohup, time, exec, and a shell's -c
    for (;;) {
      while (i < words.length && /^\w+=/.test(words[i]!)) if (/^RELEASE_PUSH=/.test(words[i++]!)) return true
      const head = progName(words[i] ?? '')
      if (['env', 'command', 'sudo', 'nohup', 'time', 'exec'].includes(head)) {
        i++
        // a flag and, for those that take one, its value: env -u NAME, -C dir, -S text, -P path; sudo -u user and the like
        while (i < words.length && words[i]!.startsWith('-')) i += (head === 'env' && /^-[uCSP]$/.test(words[i]!)) || (head === 'sudo' && /^-[ugCchpUrtD]$/.test(words[i]!)) ? 2 : 1
        while (head === 'env' && i < words.length && /^\w+=/.test(words[i]!)) if (/^RELEASE_PUSH=/.test(words[i++]!)) return true
      } else break
    }
    const tool = progName(words[i] ?? '')
    if ((tool === 'bash' || tool === 'sh' || tool === 'zsh') && words[i + 1] === '-c') return pushesMain(words[i + 2] ?? '')
    if (tool === 'gh') return (words[i + 1] === 'pr' && words[i + 2] === 'merge') || (words[i + 1] === 'api' && words.slice(i + 2).some(one => /\/pulls\/\d+\/merge\b/.test(one)))
    if (tool !== 'git') return false
    i++
    while (i < words.length && words[i]!.startsWith('-')) i += /^-[Cc]$/.test(words[i]!) ? 2 : 1
    if (words[i] !== 'push') return false
    const args = words.slice(i + 1)
    if (args.includes('--no-verify')) return true
    return args.filter(one => !one.startsWith('-') || one.startsWith('--repo=')).map(one => one.replace(/^--repo=.*/, 'REMOTE')).slice(args.some(one => one.startsWith('--repo=')) ? 0 : 1).some(one => /^\+?(?:[^:]*:)?(?:refs\/heads\/)?(?:main|master)$/.test(one))
  })
// What a command would change in the code chats run: a git command that moves what is checked out or changes its files (checkout,
// switch, restore, reset, rebase, bisect, stash, merge, pull, cherry-pick, revert, am, apply, clean, commit, rm, mv, update-ref,
// symbolic-ref setting HEAD, and a branch renamed, forced, copied over or deleted), with the folder it runs in: git's -C, then its
// --work-tree or else its --git-dir, else env's -C or --chdir, else the last
// cd or pushd before it (a bare cd is home, $HOME and ~ are home, cd - the folder before), else where the command starts. Left
// out, as they only read or are how the folder gets back on track: going back to main (`git checkout main`, `git switch main`), a
// fast-forward to main online (`merge --ff-only` with no name, origin/main or @{u}, `pull --ff-only` with no name or `<remote>
// main`), an --abort or --quit, a bare bisect reset, bisect's log and view, a stash's list and show, apply's --check and --stat, clean's dry run.
// Redirections are no names. This stops slips, not someone set on it: names in variables, quotes round a redirection's sign and
// a script it runs get past it. On 18 Nov a helper's `git checkout -q --detach origin/main` in Codopus's own checkout left every chat on
// that commit, and Update called it a test copy
export const CHANGING_GIT = ['checkout', 'switch', 'restore', 'reset', 'rebase', 'bisect', 'stash', 'merge', 'pull', 'cherry-pick', 'revert', 'am', 'apply', 'clean', 'commit', 'update-ref', 'branch', 'rm', 'mv', 'symbolic-ref']
export const changesOf = (command: string, start: string, home: string): string[] => {
  const at = (here: string, path: string) => pathOf(path, home, here)
  let here = start
  let before = start
  // A copy of one output onto another (2>&1, >&2) is taken out first, and &> made a plain >, as the shell splits at their &
  return shellWords(command.replace(/\d*>&(\d+|-)/g, ' ').replace(/&>>?/g, ' >')).flatMap((all): string[] => {
    // A redirection and the file it names are no words of the command, written apart or joined to a word (main>/dev/null)
    const words = all
      .filter((one, k) => !/^\d*[<>]\S*$/.test(one) && !/^\d*[<>]+$/.test(all[k - 1] ?? 'x'))
      // (a word with a space is a quoted whole, such as the command a shell's -c runs, and is kept as it is)
      .map(one => (/\s/.test(one) ? one : one.replace(/\d*[<>].*$/, '')))
      .filter(Boolean)
    let i = commandAt(words)
    // env -C <folder> or --chdir=<folder>: commandAt stops at -C's folder, as it takes no value for env's flags
    const isEnv = words.slice(0, i).some(one => progName(one) === 'env')
    let envFolder = isEnv ? words.slice(0, i).find(one => one.startsWith('--chdir='))?.slice(8) : undefined
    if (isEnv && (words[i - 1] === '-C' || words[i - 1] === '--chdir')) (envFolder = words[i]), (i += 1 + commandAt(words.slice(i + 1)))
    const tool = progName(words[i] ?? '')
    if (tool === 'cd' || tool === 'pushd') {
      const to = words.slice(i + 1).find(one => !one.startsWith('-') || one === '-')
      const next = to === undefined ? home : to === '-' ? before : at(here, to)
      ;(before = here), (here = next)
      return []
    }
    if (tool === 'bash' || tool === 'sh' || tool === 'zsh') {
      // Its flags, -o and +o taking a value, up to the one with c: the next word is the command it runs
      for (let k = i + 1; k < words.length && /^[-+]/.test(words[k]!); k += /^[-+]o$/.test(words[k]!) ? 2 : 1)
        if (/^-[a-z]*c[a-z]*$/.test(words[k]!)) return changesOf(words[k + 1] ?? '', here, home)
      return []
    }
    if (tool !== 'git') return []
    let folder = envFolder ? at(here, envFolder) : here
    let j = i + 1
    // git's own options, those that take a value written apart taking the next word; a work tree, else a git folder, names the folder
    let tree = ''
    let gitDir = ''
    while (j < words.length && words[j]!.startsWith('-')) {
      const [opt = '', value] = words[j]!.startsWith('--') && words[j]!.includes('=') ? [words[j]!.slice(0, words[j]!.indexOf('=')), words[j]!.slice(words[j]!.indexOf('=') + 1)] : [words[j]!, undefined]
      const isApart = value === undefined && /^(-[Cc]|--(git-dir|work-tree|namespace|super-prefix|exec-path|config-env|attr-source|list-cmds))$/.test(opt) && !(opt === '--exec-path' && !words[j + 1])
      const given = value ?? (isApart ? words[j + 1] ?? '' : '')
      if (opt === '-C' && given) folder = at(folder, given)
      if (opt === '--work-tree' && given) tree = at(folder, given)
      if (opt === '--git-dir' && given) gitDir = at(folder, given)
      j += isApart ? 2 : 1
    }
    if (tree) folder = tree
    else if (gitDir) folder = gitDir.replace(/\/\.git$/, '')
    const sub = words[j] ?? ''
    if (!CHANGING_GIT.includes(sub)) return []
    const args = words.slice(j + 1)
    const names = args.filter(one => !one.startsWith('-'))
    const flags = args.filter(one => one.startsWith('-'))
    const has = (...some: string[]) => flags.some(one => some.includes(one))
    if (has('-h', '--help', '--abort', '--quit')) return []
    if ((sub === 'checkout' || sub === 'switch') && names.length === 1 && names[0] === 'main' && flags.every(one => one === '-q' || one === '--quiet')) return []
    if (sub === 'merge' && has('--ff-only') && (names.length === 0 || (names.length === 1 && /^(origin\/main|@\{u(pstream)?\})$/.test(names[0]!)))) return []
    if (sub === 'pull' && has('--ff-only') && (names.length === 0 || (names.length === 2 && /^[\w-]+$/.test(names[0]!) && names[1] === 'main'))) return []
    if (sub === 'bisect' && (['log', 'view', 'visualize'].includes(names[0] ?? '') || (names[0] === 'reset' && names.length === 1))) return []
    if (sub === 'stash' && ['list', 'show'].includes(names[0] ?? '')) return []
    if (sub === 'apply' && has('--check', '--stat', '--numstat', '--summary') && !has('--apply', '--index', '--cached')) return []
    // Short flags written together count each (-fdn is -f, -d and -n)
    const hasShort = (letters: RegExp) => flags.some(one => /^-[a-zA-Z]+$/.test(one) && letters.test(one.slice(1)))
    if (sub === 'clean' && (has('--dry-run') || hasShort(/n/))) return []
    if (sub === 'branch' && !hasShort(/[mMfdDC]/) && !has('--move', '--force', '--delete', '--copy')) return []
    if (sub === 'symbolic-ref' && names.length < 2 && !has('-d', '--delete')) return []
    return [folder]
  })
}
// The boxes of the password and key runners are theirs alone: work never writes into their folder, ~/.claude/codopus/boxes, nor
// reads their keychain service, claudopus-box. A command is read as the shell splits it, in small letters (this Mac's files take any),
// with each simple {a,b} tried each way, then as words split at any sign a path or a program joins words with; a word counts when it
// is the name itself or a pattern (*, ?, [...]) that matches it, and a lone * matches nothing, so a folder listed whole is not taken
// for the boxes. The folder is .claude (or the setting that moves it) followed by codopus (a cd between them aside), then boxes; the
// service is claudopus-box with security (or a program's keychain library). A command that only reads and writes nothing (a search, a
// listing, git and gh, which a commit message naming the folder runs through) counts only for what it sends into a file with >.
// Setting the runners' own folder by hand counts too. This stops slips and common tricks: a name pieced together as the command runs,
// a link made to the folder, or a script run some other way gets past it, so it is no wall
export const BOX_READERS = ['rg', 'grep', 'egrep', 'fgrep', 'ls', 'du', 'git', 'gh', 'wc', 'head', 'tail', 'less', 'file', 'stat', 'tree']
export const BOX_WRAPPERS = ['env', 'command', 'sudo', 'nohup', 'time', 'exec', 'nice', 'timeout', 'xargs', 'caffeinate']
// Where a command's own words start, past settings and what runs a command it is handed
export const commandAt = (words: string[]) => {
  let i = 0
  for (;;) {
    while (i < words.length && /^\w+=/.test(words[i]!)) i++
    const head = progName(words[i] ?? '')
    if (!BOX_WRAPPERS.includes(head)) return i
    i++
    // its own flags and numbers (nice's -n 5, timeout's duration), and the value sudo's -u and the like take
    while (i < words.length && (words[i]!.startsWith('-') || /^\d[\d.]*[smhd]?$/.test(words[i]!))) i += head === 'sudo' && /^-[ugCchpUrt]$/.test(words[i]!) ? 2 : 1
  }
}
// (on Windows a backslash parts a path's names, as C:\Users\x\.claude is written, rather than being taken out with the quotes)
export const BOX_WORDS = (text: string) => (shellOs.isWindows ? text.replace(/\\/g, '/') : text).replace(/["'\\`]/g, '').split(/[^a-z0-9._*?[\]-]+/).filter(Boolean)
export const wordIs = (word: string, name: string) => {
  // A list's brackets around a word, as a program's code writes it, are not part of it
  const bare = word.replace(/^\[+(?=[^\]]*$)/, '').replace(/(?<=^[^[]*)\]+$/, '')
  if (word === name || bare === name) return true
  if (!/[*?[]/.test(bare) || /^[*?]+$/.test(bare)) return false
  try {
    return new RegExp(`^${bare.replace(/[.+^${}()|\\-]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.').replace(/\[!/g, '[^')}$`).test(name)
  } catch {
    return false
  }
}
export const namesBoxes = (text: string): boolean => {
  const words = BOX_WORDS(text)
  const has = (name: string) => words.some(word => wordIs(word, name))
  const isFolder = words.some((word, i) => {
    if (!wordIs(word, '.claude') && word !== 'claude_config_dir') return false
    // codopus within a few words after it (a cd, or a command started there, between them), then boxes
    const j = words.slice(i + 1, i + 6).findIndex(one => wordIs(one, 'codopus') || wordIs(one, 'claudopus'))
    return j >= 0 && words.slice(i + 2 + j).some(one => wordIs(one, 'boxes'))
  })
  return isFolder || (has('claudopus-box') && (has('security') || has('keyring') || has('ksecattrservice')))
}
export const touchesBoxes = (text: string): boolean => {
  if (/\bC(?:LAUD|OD)OPUS_BOX(?:ES|_TAKEN)\b/.test(text)) return true
  const kept = shellWords(text.toLowerCase())
    .map(words => {
      const part = words.join(' ')
      if (!BOX_READERS.includes(progName(words[commandAt(words)] ?? ''))) return part
      return part.includes('>') ? part.slice(part.indexOf('>')) : ''
    })
    .join('\n')
  return [0, 1, 2, 3].some(k => namesBoxes(k ? kept.replace(/\{([^{}]*,[^{}]*)\}/g, (_, alts: string) => alts.split(',')[k - 1] ?? '') : kept))
}
// A file a command runs, against the folder it runs in (a cd in it moves that): the first word of each of its commands when it is a
// path, what a shell, source or another language's program is handed to run or reads on its stdin, and a file cat pipes into a
// shell. The system's own programs are not read
export const RUNNERS = ['bash', 'sh', 'zsh', 'dash', 'ksh', 'fish', 'source', '.', 'python', 'python3', 'node', 'bun', 'deno', 'perl', 'ruby', 'php', 'osascript', 'swift', 'tsx', 'ts-node']
// and on Windows its own: PowerShell's -File, cmd's /c (written //c in Git's bash), Windows Script Host's script, Python's launcher
export const WINDOWS_RUNNERS = ['powershell', 'pwsh', 'cmd', 'wscript', 'cscript', 'py']
export const filesRun = (command: string, home: string, from: string): string[] => {
  let folder = from
  const found: string[] = []
  const parts = shellWords(command)
  parts.forEach((words, n) => {
    const i = commandAt(words)
    const head = words[i] ?? ''
    const name = progName(head)
    if ((name === 'cd' || name === 'pushd') && words[i + 1]) return void (folder = pathOf(words[i + 1]!, home, folder))
    const take = (path: string) => found.push(pathOf(path, home, folder))
    if (shellOs.isWindows && WINDOWS_RUNNERS.includes(name)) {
      const rest = words.slice(i + 1)
      if (name === 'cmd') {
        const c = rest.findIndex(word => /^\/\/?[ck]$/i.test(word))
        if (c >= 0) found.push(...filesRun(rest.slice(c + 1).join(' '), home, folder))
      } else if (name === 'powershell' || name === 'pwsh') {
        const f = rest.findIndex(word => /^-(?:f|file)$/i.test(word))
        if (f >= 0 && rest[f + 1]) take(rest[f + 1]!)
      } else {
        const at = rest.findIndex(word => !word.startsWith('-') && !word.startsWith('//'))
        if (at >= 0) take(rest[at]!)
      }
      return
    }
    if (RUNNERS.includes(name) || /^python3(?:\.\d+)?$/.test(name)) {
      // (osascript's -l names the language its script is in, never the script: `osascript -l JavaScript send.js`)
      const rest = words.slice(i + 1).filter((word, n, all) => word !== 'run' && !(name === 'osascript' && (word === '-l' || all[n - 1] === '-l')))
      const fed = rest.findIndex(word => word.startsWith('<'))
      if (fed >= 0) take(rest[fed] === '<' ? (rest[fed + 1] ?? '') : rest[fed]!.slice(1))
      const at = rest.findIndex(word => !word.startsWith('-') && !word.startsWith('<'))
      // A program handed its code inline (-c, -e) is read as part of the command already
      if (at >= 0 && !rest.slice(0, at).some(flag => /^-[cem]$/.test(flag))) take(rest[at]!)
      // a shell's -c is a command of its own, whose files are looked for the same way
      if (['bash', 'sh', 'zsh', 'dash', 'ksh', 'fish'].includes(name) && at >= 0 && rest[at - 1] === '-c') found.push(...filesRun(rest[at]!, home, folder))
      // Nothing to run named: what it reads is what the command before it gives, such as a file cat prints
      const before = parts[n - 1] ?? []
      if (at < 0 && fed < 0 && progName(before[commandAt(before)] ?? '') === 'cat') for (const one of before.slice(commandAt(before) + 1)) if (!one.startsWith('-')) take(one)
      return
    }
    // (on Windows a path by either separator, and Windows' own folder is the system's too)
    const isSystem = /^\/(?:usr|bin|sbin|System|Library\/Apple)\//.test(head) || (shellOs.isWindows && /^[A-Z]:\/Windows\//i.test(pathOf(head, home, folder)))
    if ((head.includes('/') || (shellOs.isWindows && head.includes('\\'))) && !isSystem) take(head)
  })
  return found
}
// A path as written, with ~ and $HOME read and . and .. taken out, against the folder given. On Windows the profile's own names are
// home too ($USERPROFILE, %USERPROFILE%, PowerShell's $env:USERPROFILE), and the path is Windows' own (windowsPath): C:/Users/x
// whether written C:\Users\x or /c/Users/x as Git's bash names it, its drive kept
export const HOME_WORD = /^(?:~|\$HOME|\$\{HOME\})(?=\/|$)/
export const WINDOWS_HOME_WORD = /^(?:~|\$HOME|\$\{HOME\}|\$USERPROFILE|\$\{USERPROFILE\}|%USERPROFILE%|\$env:USERPROFILE)(?=[\\/]|$)/i
export const windowsPath = (path: string) => {
  const forward = path.replace(/\\/g, '/')
  const m = /^(?:([A-Za-z]):|\/([A-Za-z]))(?=\/|$)(.*)$/.exec(forward)
  return m ? `${(m[1] ?? m[2] ?? '').toUpperCase()}:${m[3] || '/'}` : forward
}
export const pathOf = (path: string, home: string, folder: string) => {
  const full = shellOs.isWindows ? windowsPath(path.replace(WINDOWS_HOME_WORD, home)) : path.replace(HOME_WORD, home)
  const whole = shellOs.isWindows ? (isAbsPath(full) ? full : `${windowsPath(folder)}/${full}`) : full.startsWith('/') ? full : `${folder}/${full}`
  const drive = shellOs.isWindows ? (/^[A-Z]:/.exec(whole)?.[0] ?? '') : ''
  const parts: string[] = []
  for (const part of whole.slice(drive.length).split('/')) {
    if (part === '..') parts.pop()
    else if (part && part !== '.') parts.push(part)
  }
  return `${drive}/${parts.join('/')}`
}
// A program's name as a command names it: the last part of its path; on Windows by either separator, in small letters (BASH.EXE is
// bash there) and without .exe
export const progName = (word: string) => (shellOs.isWindows ? (word.split(/[\\/]/).pop() ?? '').toLowerCase().replace(/\.exe$/, '') : (word.split('/').pop() ?? ''))
// A runner's path as a command is told it: in double quotes where it holds a space, as a profile on Windows often does
export const runnerAt = (root: string, name: string) => (/\s/.test(root) ? `"${root}/bin/${name}"` : `${root}/bin/${name}`)
// Files of the memory folder that only the mod writes: what chats share and answer one another through (live/), every task's ledger
// and the instructions a task carrying one on is given (ledger/), the update's lock
// and stamps, the reloads' marks; and the person's own settings and texts there (config.json, rules/, roles/), which work changes only
// with Edit or Write, so its card shows the change and waits for their press. A command is read as the boxes' guard reads it: a
// command that only reads counts only for what it sends into a file with >; this stops slips and common tricks, as that guard does
export const MEMORY_READERS = [...BOX_READERS, 'cat', 'jq', 'diff', 'cmp', 'shasum', 'sha256sum', 'md5', 'md5sum']
export const MEMORY_OWN = ['live', 'ledger', 'keys.md', 'keys.json', 'update.lock', 'update.json', 'update-folder.json', 'update-seen.json', 'reloads', 'windows.json']
export const MEMORY_PERSON = ['config.json', 'rules', 'roles']
export const namesMemory = (text: string, names: readonly string[]) => {
  const words = BOX_WORDS(text)
  return words.some((word, i) => {
    if (!wordIs(word, '.claude') && word !== 'claude_config_dir') return false
    const j = words.slice(i + 1, i + 6).findIndex(one => wordIs(one, 'codopus') || wordIs(one, 'claudopus'))
    return j >= 0 && words.slice(i + 2 + j, i + 6 + j).some(one => names.some(name => wordIs(one, name)))
  })
}
export const writesMemory = (text: string, names: readonly string[]): boolean => {
  const kept = shellWords(text.toLowerCase())
    .map(words => {
      const part = words.join(' ')
      if (!MEMORY_READERS.includes(progName(words[commandAt(words)] ?? ''))) return part
      return part.includes('>') ? part.slice(part.indexOf('>')) : ''
    })
    .join('\n')
  return namesMemory(kept, names) || (names === MEMORY_PERSON && /\brelease\.local\b/.test(kept))
}

// A command as the shell reads it at its top: its heredocs' text left out, and what is quoted kept apart, so a `>` in quotes
// (node -e "a > 1", awk '$3 > 100', a commit message) is no redirect. Each piece is a word's text and whether it was quoted
export const shellPieces = (command: string) => {
  const lines = command.split('\n')
  const kept: string[] = []
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? ''
    kept.push(line)
    const tag = /<<-?\s*['"]?([A-Za-z_]\w*)['"]?/.exec(line)?.[1]
    if (tag) while (i + 1 < lines.length && (lines[i + 1] ?? '').trim() !== tag) i += 1
  }
  const text = kept.join('\n')
  // The text with every quoted stretch replaced by a mark of the same length, so places in it still line up with the command
  let open = ''
  let plain = ''
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i] ?? ''
    if (open) {
      if (c === '\\' && open === '"') (plain += '__'), (i += 1)
      else if (c === open) (open = ''), (plain += c)
      else plain += '_'
    } else if (c === '\\') (plain += '__'), (i += 1)
    else if (c === '"' || c === "'") (open = c), (plain += c)
    else plain += c
  }
  return { text, plain: open ? '' : plain }
}
// The folder a command runs in: the chat's, or the one a cd at its very start moves it to; '' when a cd or pushd elsewhere in it, or
// a subshell, leaves that unsure
export const commandFolder = (command: string, home: string, from: string) => {
  const { text, plain } = shellPieces(command)
  if (!plain) return ''
  const lead = /^\s*cd\s+("[^"]*"|'[^']*'|[^\s;&|()]+)\s*(?:&&|;)/.exec(text)
  const rest = plain.slice(lead ? lead[0].length : 0)
  if (/(?:^|[\s;&|(])(?:cd|pushd|popd)\b|\(/.test(rest)) return ''
  const word = (lead?.[1] ?? '').replace(/^(["'])(.*)\1$/, '$2')
  return lead ? (word.includes('$') ? '' : pathOf(word, home, from)) : from
}
// The files a command writes by its own redirects and tee, outside quotes, with the variables set in it read; a relative one only
// where the folder it runs in is sure
export const writtenBy = (command: string, home: string, from: string): string[] => {
  const { text, plain } = shellPieces(command)
  if (!plain) return []
  const at = commandFolder(command, home, from)
  // (on Windows the profile is home by its own name too; a variable set in Git's bash keeps its case there, as in any bash)
  const vars = new Map<string, string>([['HOME', home], ...(shellOs.isWindows ? [['USERPROFILE', home] as [string, string]] : [])])
  const bare = (word: string) => word.replace(/^(["'])(.*)\1$/, '$2')
  for (const m of plain.matchAll(/(?:^|[\s;&|(])([A-Za-z_]\w*)=(\S*)/g)) {
    const start = (m.index ?? 0) + m[0].indexOf('=') + 1
    vars.set(m[1] ?? '', bare(text.slice(start, start + (m[2] ?? '').length).replace(/[;&|)]+$/, '')))
  }
  const expand = (word: string) => bare(word).replace(/\$\{?([A-Za-z_]\w*)\}?/g, (all, name: string) => vars.get(name) ?? all)
  const words: string[] = []
  // Each target found in the unquoted text, read from the command itself, quotes and all
  const target = (m: RegExpMatchArray) => {
    const start = (m.index ?? 0) + m[0].length - (m[1] ?? '').length
    return text.slice(start, start + (m[1] ?? '').length)
  }
  for (const m of plain.matchAll(/(?<![<>=&\d-])\d?>>?\|?\s*("[^"]*"|'[^']*'|[^\s;&|<>()]+)/g)) words.push(target(m))
  for (const m of plain.matchAll(/(?:^|[\s;&|(])tee\s+(?:-a\s+)?("[^"]*"|'[^']*'|[^\s;&|<>()]+)/g)) words.push(target(m))
  return words
    .map(expand)
    .filter(word => word && !word.startsWith('&') && !word.startsWith('/dev/') && !(shellOs.isWindows && /^nul$/i.test(word)) && !word.includes('$') && !word.includes('`') && ((shellOs.isWindows ? isAbsPath(word) : word.startsWith('/')) || word.startsWith('~') || Boolean(at)))
    .map(word => pathOf(word, home, at || from))
}
// A command that detaches what it starts from Claude Code's sight: under nohup or setsid, disowned, or sent off with a trailing &
// (with `echo $!` or not). Nothing is detached: a command Claude Code does not track has no row on its card, and its end starts
// nothing. Not one that goes to another Mac over ssh, where what it starts is that Mac's
export const isDetaching = (call: { tool: string; command?: unknown }) => {
  const command = String(call.command ?? '')
  if (call.tool !== 'Bash' || /\bbin[\\/](?:admin|secret|release)\b/.test(command) || /^\s*(?:\S*\/)?ssh\b/.test(command)) return false
  // (as the shell reads it: what is quoted, or written into a here-document, is not run)
  const shell = command.replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\2\b/g, ' ').replace(/"(?:\\.|[^"\\])*"|'[^']*'/g, '""')
  return /(?:^|[\s;&|(])(?:nohup|setsid|disown)(?:\s|$|;)/.test(shell) || /(?<![&>|<])&(?![&>])\s*(?:$|[;)\n]|echo\s+\$!|\S)/.test(shell.replace(/\d?>&\d?|&>>?/g, ' '))
}
// A wait for the person themselves, by the words the work gives its command: there is no time to give them. Their answer to a
// question comes as a message the moment they give it, however long it takes, so the work ends its step instead
export const isPersonWait = (call: { tool: string; command?: unknown; description?: unknown }, name: string) => {
  const them = `you${name ? `|${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}` : ''}`
  return (
    call.tool === 'Bash' &&
    !/\bbin[\\/](?:admin|secret|release)\b/.test(String(call.command ?? '')) &&
    new RegExp(String.raw`^\s*(?:wait|watch|poll)(?:ing)?\s+(?:for|until|on)\s+(?:(?:${them})\b(?!')|(?:your|(?:${them})'s)\s+(?:answer|reply|response|press|go-ahead|yes|try|decision|word)s?(?=\s*(?:$|[(.,;:]|(?:to|on|about|before)\b)))`, 'i').test(String(call.description ?? ''))
  )
}
// bin/keyring and its store, the runners' alone: on a Mac a way into the keychain, on Linux files that hold every kept password and
// key, the boxes' answers and the admin gate's key. A command that names the keyring runner or the store's folder (bin/keyring,
// keyring/…, "keyring"), and any tool that reads, searches or writes a path in that folder, or searches a folder of yours it is in,
// is refused. Commands that only name the word, such as `pip install keyring`, are refused with it. This stops slips and common
// tricks, as the boxes' guard does; it is no wall
export const KEYRING_WORD = /(?:^|[\s'"=/;&|(`$])keyring(?:$|[\s'"/;&|)`])/i
export const KEYRING_PATH = /claudopus[\\/]+keyring(?:[\\/]|\b)|\.local[\\/]+share[\\/]+claudopus\b/i
export type AdminCall = { host: string; command: string }
// The admin commands a Bash command runs, as the shell splits it: bin/admin by any spelling of its path, after what runs a
// command it is handed, and inside a shell's -c or an eval. What the shell would build (a variable, a substitution) is read as
// written, so the grant names what was shown and bin/admin refuses what differs
export const isAdminPath = (word: string, root: string, name = 'admin') => {
  // (on Windows by either separator, C:\x or Git's bash's /c/x alike, in any case)
  const [said, own] = shellOs.isWindows ? [windowsPath(word).toLowerCase(), windowsPath(root).toLowerCase()] : [word, root]
  const parts: string[] = []
  for (const part of said.split('/')) {
    if (part === '..' && parts.length && parts.at(-1) !== '..' && parts.at(-1) !== '') parts.pop()
    else if (part !== '.' && (part !== '' || !parts.length)) parts.push(part)
  }
  const path = parts.join('/')
  // Reached from its own folder, by the mod's own path, or by a path that names the mod or is filled in by the shell: another
  // tool that happens to be called admin is none of this
  return path === name || path === `bin/${name}` || (path.endsWith(`/bin/${name}`) && (path === `${own}/bin/${name}` || /c(?:laud|od)opus/i.test(path) || path.includes('$')))
}
export const adminCalls = (command: string, root: string, depth = 0): AdminCall[] => {
  if (depth > 4) return []
  return shellWords(command).flatMap(words => {
    let i = 0
    for (;;) {
      while (i < words.length && /^\w+=/.test(words[i]!)) i++
      const head = progName(words[i] ?? '')
      if (!['env', 'command', 'sudo', 'nohup', 'time', 'exec', 'builtin', 'timeout', 'caffeinate', 'nice', 'if', 'then', 'else', 'elif', 'do', 'while', 'until', '!', '{'].includes(head)) break
      i++
      while (i < words.length && (words[i]!.startsWith('-') || (head === 'sudo' && words[i - 1] === '-u') || /^\d+[smhd]?$/.test(words[i]!) || (head === 'env' && /^\w+=/.test(words[i]!)))) i++
    }
    const tool = progName(words[i] ?? '')
    if (tool === 'eval') return adminCalls(words.slice(i + 1).join(' '), root, depth + 1)
    if (tool === 'bash' || tool === 'sh' || tool === 'zsh') {
      const c = words.findIndex((one, n) => n > i && /^-[a-z]*c$/.test(one))
      if (c > 0) return adminCalls(words[c + 1] ?? '', root, depth + 1)
      // A shell handed the runner as a script
      i++
      while (i < words.length && words[i]!.startsWith('-')) i++
    }
    if (!isAdminPath(words[i] ?? '', root)) return []
    const [host = '', run = ''] = [words[i + 1], words[i + 2]]
    return !host || !run || host.startsWith('-') || run === '--forget' ? [] : [{ host, command: run }]
  })
}
// The runner's own arguments, as the shell hands them: a redirection (`> log`, `2>log`, `>>log`, `<in`) and what it names are the
// shell's, never a branch. Read otherwise, `release > log` asked to release a branch called ">", whose grant the runner (on its
// own branch) refused, so the work ran it again and the person was asked twice
export const releaseArgs = (words: string[]) => {
  const args: string[] = []
  for (let n = 0; n < words.length; n++) {
    const word = words[n]!
    if (/^\d*(?:>>?|<<?|>\||<>)$/.test(word)) {
      n++
      continue
    }
    if (/^\d*[<>]/.test(word)) continue
    const cut = word.search(/[<>]/)
    if (cut >= 0) {
      if (cut > 0) args.push(word.slice(0, cut))
      // `branch>log` hands the branch and sends what it prints to log; `branch> log` names the log in the next word
      if (/[<>]$/.test(word)) n++
      continue
    }
    args.push(word)
  }
  return args
}
// A release to main waits for the person's press on its card, as an admin command does, whatever Config says of admin commands: the
// release runner named by any spelling of its path, from the folder the command runs it in (a cd before it moves that). Allowed, it gets
// a grant naming that worktree and its branch, which bin/release takes once; its --status asks nothing
export type ReleaseCall = { folder: string; branch: string; title?: string }
// (moved from settings.tsx, as the joined hooks file is at its size limit; MARK_BASE is the hash base that load made)
export const MARK_MOD = 2_147_483_647
// Whether a JSON text may hold a marked value where the runner looks: inside its strings, keys too, as they read once decoded (and
// its numbers as written, which perl takes as text when they are too long for it). Their UTF-8 BYTES are rolled through the marks'
// hash, once for each length: no window matching a mark is proof that no value is there; a match may be chance, and the runner decides
export const mayHoldKept = (text: string, marks: Map<number, number[]>, MARK_BASE: number) => {
  const parts: string[] = []
  let size = 0
  const walk = (x: unknown) => {
    if (typeof x === 'string' || typeof x === 'number') size += parts[parts.push(String(x)) - 1]!.length * 3 + 1
    else if (Array.isArray(x)) for (const one of x) walk(one)
    else if (x && typeof x === 'object') for (const key of Object.keys(x)) (walk(key), walk((x as Record<string, unknown>)[key]))
  }
  try {
    walk(JSON.parse(text))
  } catch {
    return true
  }
  // (between two strings a byte no UTF-8 text holds, so a window over both matches nothing but by chance)
  const bytes = new Uint8Array(size)
  let n = 0
  for (const s of parts) {
    for (let i = 0; i < s.length; i++) {
      let c = s.charCodeAt(i)
      if (c < 0x80) {
        bytes[n++] = c
        continue
      }
      const next = c >= 0xd800 && c < 0xdc00 ? s.charCodeAt(i + 1) : 0
      if (c < 0x800) bytes[n++] = 0xc0 | (c >> 6)
      else if (next >= 0xdc00 && next < 0xe000) {
        c = 0x10000 + ((c - 0xd800) << 10) + (next - 0xdc00)
        i++
        bytes[n++] = 0xf0 | (c >> 18)
        bytes[n++] = 0x80 | ((c >> 12) & 63)
        bytes[n++] = 0x80 | ((c >> 6) & 63)
      } else {
        bytes[n++] = 0xe0 | (c >> 12)
        bytes[n++] = 0x80 | ((c >> 6) & 63)
      }
      bytes[n++] = 0x80 | (c & 63)
    }
    bytes[n++] = 0xff
  }
  const gone = new Float64Array(256)
  for (const [length, hashes] of marks) {
    if (length > n) continue
    // What the byte leaving the window takes away, its share base^length, kept as what is added instead
    let top = 1
    let h = 0
    for (let i = 0; i < length; i++) {
      top = (top * MARK_BASE) % MARK_MOD
      h = (h * MARK_BASE + bytes[i]!) % MARK_MOD
    }
    for (let b = 0; b < 256; b++) gone[b] = MARK_MOD - ((b * top) % MARK_MOD)
    const first = hashes[0]
    const isOne = hashes.length === 1
    for (let i = length; ; i++) {
      if (h === first || (!isOne && hashes.includes(h))) return true
      if (i >= n) break
      const x = h * MARK_BASE + bytes[i]! + gone[bytes[i - length]!]!
      const high = Math.floor(x / 2_147_483_648)
      h = x - high * 2_147_483_648 + high
      if (h >= MARK_MOD) h -= MARK_MOD
    }
  }
  return false
}
