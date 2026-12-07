"use strict";
// How Codopus reads a shell command, for its guards: the words as the shell splits them, a push or merge to main, what a git
// command would change and where, what names the runners' boxes or the memory folder's own files, the files a command runs and a
// path as written. Pure: moved out of the joined hooks file (src/codopus/rules.tsx) to keep it under the engine's 1 MB, and read
// there as before. Windows is told by shellOs, which common.tsx sets as the mod loads
var __makeTemplateObject = (this && this.__makeTemplateObject) || function (cooked, raw) {
    if (Object.defineProperty) { Object.defineProperty(cooked, "raw", { value: raw }); } else { cooked.raw = raw; }
    return cooked;
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.releaseArgs = exports.adminCalls = exports.isAdminPath = exports.KEYRING_PATH = exports.KEYRING_WORD = exports.isPersonWait = exports.isDetaching = exports.writtenBy = exports.commandFolder = exports.shellPieces = exports.writesMemory = exports.namesMemory = exports.MEMORY_PERSON = exports.MEMORY_OWN = exports.MEMORY_READERS = exports.runnerAt = exports.progName = exports.pathOf = exports.windowsPath = exports.WINDOWS_HOME_WORD = exports.HOME_WORD = exports.filesRun = exports.WINDOWS_RUNNERS = exports.RUNNERS = exports.touchesBoxes = exports.namesBoxes = exports.wordIs = exports.BOX_WORDS = exports.commandAt = exports.BOX_WRAPPERS = exports.BOX_READERS = exports.changesOf = exports.CHANGING_GIT = exports.pushesMain = exports.shellWords = exports.isKeychainRead = exports.KEYCHAIN_READ_WINDOWS = exports.KEYCHAIN_READ = exports.shellOs = void 0;
// Whether the chat runs on Windows, set as the mod loads (common.tsx)
exports.shellOs = { isWindows: false };
var isAbsPath = function (path) { return path.startsWith('/') || /^[A-Za-z]:[\\/]/.test(path); };
// A command that would print a password or key the keychain keeps (on Linux, the files bin/keyring keeps). Work uses a kept key only through `bin/secret`, which reads it itself
// or that would point the runner at another store or another box
exports.KEYCHAIN_READ = /\bsecurity\s+(?:-\S+\s+)*(?:-i\b|find-(?:generic|internet)-password\b[^;&|]*\s-[a-zA-Z]*[wg][a-zA-Z]*\b|dump-keychain\b[^;&|]*\s-[a-zA-Z]*d[a-zA-Z]*\b|export\b)|\bC(?:LAUD|OD)OPUS_(?:SECRET_(?:SERVICE|ASK)|ADMIN_SERVICE)\b|\bkeyring['"]?\s+get\b|c(?:laud|od)opus[\\/]keyring\b/;
// On Windows also what reads the system's own saved passwords: its Credential Manager (cmdkey, vaultcmd, PowerShell's
// Get-StoredCredential, CredRead, the PasswordVault) and what opens a value Windows locked to this user (ProtectedData)
exports.KEYCHAIN_READ_WINDOWS = /\bcmdkey(?:\.exe)?\s+\/+list\b|\bvaultcmd\b|\bGet-StoredCredential\b|\bCredRead\w*|\bPasswordVault\b|\bProtectedData\b/i;
var isKeychainRead = function (text) { return exports.KEYCHAIN_READ.test(text) || (exports.shellOs.isWindows && exports.KEYCHAIN_READ_WINDOWS.test(text)); };
exports.isKeychainRead = isKeychainRead;
// A push or merge to main or master by hand: git's own push naming main or master, a push that skips the repo's hooks, the release
// runner's own pass given by hand, or a pull request merged on GitHub. The command is read as the shell splits it, so words inside
// quotes, a commit message's, never count
var shellWords = function (command) {
    var parts = [[]];
    var word;
    var quote = '';
    var end = function () { return (word !== undefined && parts[parts.length - 1].push(word), (word = undefined)); };
    for (var i = 0; i < command.length; i++) {
        var c = command[i];
        if (quote) {
            if (c === quote)
                quote = '';
            else if (c === '\\' && quote === '"' && i + 1 < command.length && '$`"\\\n'.includes(command[i + 1]))
                word = (word !== null && word !== void 0 ? word : '') + command[++i];
            else
                word += c;
        }
        else if (c === "'" || c === '"')
            (quote = c), (word !== null && word !== void 0 ? word : (word = ''));
        else if (c === '\\' && i + 1 < command.length)
            word = (word !== null && word !== void 0 ? word : '') + command[++i];
        else if (/[;&|\n()`]/.test(c))
            end(), parts.push([]);
        else if (/\s/.test(c))
            end();
        else
            word = (word !== null && word !== void 0 ? word : '') + c;
    }
    end();
    return parts.filter(function (one) { return one.length; });
};
exports.shellWords = shellWords;
var pushesMain = function (command) {
    return (0, exports.shellWords)(command).some(function (words) {
        var _a, _b, _c;
        var i = 0;
        // What runs a command it is handed: env and its settings, command, sudo, nohup, time, exec, and a shell's -c
        for (;;) {
            while (i < words.length && /^\w+=/.test(words[i]))
                if (/^RELEASE_PUSH=/.test(words[i++]))
                    return true;
            var head = (0, exports.progName)((_a = words[i]) !== null && _a !== void 0 ? _a : '');
            if (['env', 'command', 'sudo', 'nohup', 'time', 'exec'].includes(head)) {
                i++;
                // a flag and, for those that take one, its value: env -u NAME, -C dir, -S text, -P path; sudo -u user and the like
                while (i < words.length && words[i].startsWith('-'))
                    i += (head === 'env' && /^-[uCSP]$/.test(words[i])) || (head === 'sudo' && /^-[ugCchpUrtD]$/.test(words[i])) ? 2 : 1;
                while (head === 'env' && i < words.length && /^\w+=/.test(words[i]))
                    if (/^RELEASE_PUSH=/.test(words[i++]))
                        return true;
            }
            else
                break;
        }
        var tool = (0, exports.progName)((_b = words[i]) !== null && _b !== void 0 ? _b : '');
        if ((tool === 'bash' || tool === 'sh' || tool === 'zsh') && words[i + 1] === '-c')
            return (0, exports.pushesMain)((_c = words[i + 2]) !== null && _c !== void 0 ? _c : '');
        if (tool === 'gh')
            return (words[i + 1] === 'pr' && words[i + 2] === 'merge') || (words[i + 1] === 'api' && words.slice(i + 2).some(function (one) { return /\/pulls\/\d+\/merge\b/.test(one); }));
        if (tool !== 'git')
            return false;
        i++;
        while (i < words.length && words[i].startsWith('-'))
            i += /^-[Cc]$/.test(words[i]) ? 2 : 1;
        if (words[i] !== 'push')
            return false;
        var args = words.slice(i + 1);
        if (args.includes('--no-verify'))
            return true;
        return args.filter(function (one) { return !one.startsWith('-') || one.startsWith('--repo='); }).map(function (one) { return one.replace(/^--repo=.*/, 'REMOTE'); }).slice(args.some(function (one) { return one.startsWith('--repo='); }) ? 0 : 1).some(function (one) { return /^\+?(?:[^:]*:)?(?:refs\/heads\/)?(?:main|master)$/.test(one); });
    });
};
exports.pushesMain = pushesMain;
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
exports.CHANGING_GIT = ['checkout', 'switch', 'restore', 'reset', 'rebase', 'bisect', 'stash', 'merge', 'pull', 'cherry-pick', 'revert', 'am', 'apply', 'clean', 'commit', 'update-ref', 'branch', 'rm', 'mv', 'symbolic-ref'];
var changesOf = function (command, start, home) {
    var at = function (here, path) { return (0, exports.pathOf)(path, home, here); };
    var here = start;
    var before = start;
    // A copy of one output onto another (2>&1, >&2) is taken out first, and &> made a plain >, as the shell splits at their &
    return (0, exports.shellWords)(command.replace(/\d*>&(\d+|-)/g, ' ').replace(/&>>?/g, ' >')).flatMap(function (all) {
        var _a, _b, _c, _d, _e, _f, _g;
        // A redirection and the file it names are no words of the command, written apart or joined to a word (main>/dev/null)
        var words = all
            .filter(function (one, k) { var _a; return !/^\d*[<>]\S*$/.test(one) && !/^\d*[<>]+$/.test((_a = all[k - 1]) !== null && _a !== void 0 ? _a : 'x'); })
            // (a word with a space is a quoted whole, such as the command a shell's -c runs, and is kept as it is)
            .map(function (one) { return (/\s/.test(one) ? one : one.replace(/\d*[<>].*$/, '')); })
            .filter(Boolean);
        var i = (0, exports.commandAt)(words);
        // env -C <folder> or --chdir=<folder>: commandAt stops at -C's folder, as it takes no value for env's flags
        var isEnv = words.slice(0, i).some(function (one) { return (0, exports.progName)(one) === 'env'; });
        var envFolder = isEnv ? (_a = words.slice(0, i).find(function (one) { return one.startsWith('--chdir='); })) === null || _a === void 0 ? void 0 : _a.slice(8) : undefined;
        if (isEnv && (words[i - 1] === '-C' || words[i - 1] === '--chdir'))
            (envFolder = words[i]), (i += 1 + (0, exports.commandAt)(words.slice(i + 1)));
        var tool = (0, exports.progName)((_b = words[i]) !== null && _b !== void 0 ? _b : '');
        if (tool === 'cd' || tool === 'pushd') {
            var to = words.slice(i + 1).find(function (one) { return !one.startsWith('-') || one === '-'; });
            var next = to === undefined ? home : to === '-' ? before : at(here, to);
            (before = here), (here = next);
            return [];
        }
        if (tool === 'bash' || tool === 'sh' || tool === 'zsh') {
            // Its flags, -o and +o taking a value, up to the one with c: the next word is the command it runs
            for (var k = i + 1; k < words.length && /^[-+]/.test(words[k]); k += /^[-+]o$/.test(words[k]) ? 2 : 1)
                if (/^-[a-z]*c[a-z]*$/.test(words[k]))
                    return (0, exports.changesOf)((_c = words[k + 1]) !== null && _c !== void 0 ? _c : '', here, home);
            return [];
        }
        if (tool !== 'git')
            return [];
        var folder = envFolder ? at(here, envFolder) : here;
        var j = i + 1;
        // git's own options, those that take a value written apart taking the next word; a work tree, else a git folder, names the folder
        var tree = '';
        var gitDir = '';
        while (j < words.length && words[j].startsWith('-')) {
            var _h = words[j].startsWith('--') && words[j].includes('=') ? [words[j].slice(0, words[j].indexOf('=')), words[j].slice(words[j].indexOf('=') + 1)] : [words[j], undefined], _j = _h[0], opt = _j === void 0 ? '' : _j, value = _h[1];
            var isApart = value === undefined && /^(-[Cc]|--(git-dir|work-tree|namespace|super-prefix|exec-path|config-env|attr-source|list-cmds))$/.test(opt) && !(opt === '--exec-path' && !words[j + 1]);
            var given = value !== null && value !== void 0 ? value : (isApart ? (_d = words[j + 1]) !== null && _d !== void 0 ? _d : '' : '');
            if (opt === '-C' && given)
                folder = at(folder, given);
            if (opt === '--work-tree' && given)
                tree = at(folder, given);
            if (opt === '--git-dir' && given)
                gitDir = at(folder, given);
            j += isApart ? 2 : 1;
        }
        if (tree)
            folder = tree;
        else if (gitDir)
            folder = gitDir.replace(/\/\.git$/, '');
        var sub = (_e = words[j]) !== null && _e !== void 0 ? _e : '';
        if (!exports.CHANGING_GIT.includes(sub))
            return [];
        var args = words.slice(j + 1);
        var names = args.filter(function (one) { return !one.startsWith('-'); });
        var flags = args.filter(function (one) { return one.startsWith('-'); });
        var has = function () {
            var some = [];
            for (var _i = 0; _i < arguments.length; _i++) {
                some[_i] = arguments[_i];
            }
            return flags.some(function (one) { return some.includes(one); });
        };
        if (has('-h', '--help', '--abort', '--quit'))
            return [];
        if ((sub === 'checkout' || sub === 'switch') && names.length === 1 && names[0] === 'main' && flags.every(function (one) { return one === '-q' || one === '--quiet'; }))
            return [];
        if (sub === 'merge' && has('--ff-only') && (names.length === 0 || (names.length === 1 && /^(origin\/main|@\{u(pstream)?\})$/.test(names[0]))))
            return [];
        if (sub === 'pull' && has('--ff-only') && (names.length === 0 || (names.length === 2 && /^[\w-]+$/.test(names[0]) && names[1] === 'main')))
            return [];
        if (sub === 'bisect' && (['log', 'view', 'visualize'].includes((_f = names[0]) !== null && _f !== void 0 ? _f : '') || (names[0] === 'reset' && names.length === 1)))
            return [];
        if (sub === 'stash' && ['list', 'show'].includes((_g = names[0]) !== null && _g !== void 0 ? _g : ''))
            return [];
        if (sub === 'apply' && has('--check', '--stat', '--numstat', '--summary') && !has('--apply', '--index', '--cached'))
            return [];
        // Short flags written together count each (-fdn is -f, -d and -n)
        var hasShort = function (letters) { return flags.some(function (one) { return /^-[a-zA-Z]+$/.test(one) && letters.test(one.slice(1)); }); };
        if (sub === 'clean' && (has('--dry-run') || hasShort(/n/)))
            return [];
        if (sub === 'branch' && !hasShort(/[mMfdDC]/) && !has('--move', '--force', '--delete', '--copy'))
            return [];
        if (sub === 'symbolic-ref' && names.length < 2 && !has('-d', '--delete'))
            return [];
        return [folder];
    });
};
exports.changesOf = changesOf;
// The boxes of the password and key runners are theirs alone: work never writes into their folder, ~/.claude/codopus/boxes, nor
// reads their keychain service, claudopus-box. A command is read as the shell splits it, in small letters (this Mac's files take any),
// with each simple {a,b} tried each way, then as words split at any sign a path or a program joins words with; a word counts when it
// is the name itself or a pattern (*, ?, [...]) that matches it, and a lone * matches nothing, so a folder listed whole is not taken
// for the boxes. The folder is .claude (or the setting that moves it) followed by codopus (a cd between them aside), then boxes; the
// service is claudopus-box with security (or a program's keychain library). A command that only reads and writes nothing (a search, a
// listing, git and gh, which a commit message naming the folder runs through) counts only for what it sends into a file with >.
// Setting the runners' own folder by hand counts too. This stops slips and common tricks: a name pieced together as the command runs,
// a link made to the folder, or a script run some other way gets past it, so it is no wall
exports.BOX_READERS = ['rg', 'grep', 'egrep', 'fgrep', 'ls', 'du', 'git', 'gh', 'wc', 'head', 'tail', 'less', 'file', 'stat', 'tree'];
exports.BOX_WRAPPERS = ['env', 'command', 'sudo', 'nohup', 'time', 'exec', 'nice', 'timeout', 'xargs', 'caffeinate'];
// Where a command's own words start, past settings and what runs a command it is handed
var commandAt = function (words) {
    var _a;
    var i = 0;
    for (;;) {
        while (i < words.length && /^\w+=/.test(words[i]))
            i++;
        var head = (0, exports.progName)((_a = words[i]) !== null && _a !== void 0 ? _a : '');
        if (!exports.BOX_WRAPPERS.includes(head))
            return i;
        i++;
        // its own flags and numbers (nice's -n 5, timeout's duration), and the value sudo's -u and the like take
        while (i < words.length && (words[i].startsWith('-') || /^\d[\d.]*[smhd]?$/.test(words[i])))
            i += head === 'sudo' && /^-[ugCchpUrt]$/.test(words[i]) ? 2 : 1;
    }
};
exports.commandAt = commandAt;
// (on Windows a backslash parts a path's names, as C:\Users\x\.claude is written, rather than being taken out with the quotes)
var BOX_WORDS = function (text) { return (exports.shellOs.isWindows ? text.replace(/\\/g, '/') : text).replace(/["'\\`]/g, '').split(/[^a-z0-9._*?[\]-]+/).filter(Boolean); };
exports.BOX_WORDS = BOX_WORDS;
var wordIs = function (word, name) {
    // A list's brackets around a word, as a program's code writes it, are not part of it
    var bare = word.replace(/^\[+(?=[^\]]*$)/, '').replace(/(?<=^[^[]*)\]+$/, '');
    if (word === name || bare === name)
        return true;
    if (!/[*?[]/.test(bare) || /^[*?]+$/.test(bare))
        return false;
    try {
        return new RegExp("^".concat(bare.replace(/[.+^${}()|\\-]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.').replace(/\[!/g, '[^'), "$")).test(name);
    }
    catch (_a) {
        return false;
    }
};
exports.wordIs = wordIs;
var namesBoxes = function (text) {
    var words = (0, exports.BOX_WORDS)(text);
    var has = function (name) { return words.some(function (word) { return (0, exports.wordIs)(word, name); }); };
    var isFolder = words.some(function (word, i) {
        if (!(0, exports.wordIs)(word, '.claude') && word !== 'claude_config_dir')
            return false;
        // codopus within a few words after it (a cd, or a command started there, between them), then boxes
        var j = words.slice(i + 1, i + 6).findIndex(function (one) { return (0, exports.wordIs)(one, 'codopus') || (0, exports.wordIs)(one, 'claudopus'); });
        return j >= 0 && words.slice(i + 2 + j).some(function (one) { return (0, exports.wordIs)(one, 'boxes'); });
    });
    return isFolder || (has('claudopus-box') && (has('security') || has('keyring') || has('ksecattrservice')));
};
exports.namesBoxes = namesBoxes;
var touchesBoxes = function (text) {
    if (/\bC(?:LAUD|OD)OPUS_BOX(?:ES|_TAKEN)\b/.test(text))
        return true;
    var kept = (0, exports.shellWords)(text.toLowerCase())
        .map(function (words) {
        var _a;
        var part = words.join(' ');
        if (!exports.BOX_READERS.includes((0, exports.progName)((_a = words[(0, exports.commandAt)(words)]) !== null && _a !== void 0 ? _a : '')))
            return part;
        return part.includes('>') ? part.slice(part.indexOf('>')) : '';
    })
        .join('\n');
    return [0, 1, 2, 3].some(function (k) { return (0, exports.namesBoxes)(k ? kept.replace(/\{([^{}]*,[^{}]*)\}/g, function (_, alts) { var _a; return (_a = alts.split(',')[k - 1]) !== null && _a !== void 0 ? _a : ''; }) : kept); });
};
exports.touchesBoxes = touchesBoxes;
// A file a command runs, against the folder it runs in (a cd in it moves that): the first word of each of its commands when it is a
// path, what a shell, source or another language's program is handed to run or reads on its stdin, and a file cat pipes into a
// shell. The system's own programs are not read
exports.RUNNERS = ['bash', 'sh', 'zsh', 'dash', 'ksh', 'fish', 'source', '.', 'python', 'python3', 'node', 'bun', 'deno', 'perl', 'ruby', 'php', 'osascript', 'swift', 'tsx', 'ts-node'];
// and on Windows its own: PowerShell's -File, cmd's /c (written //c in Git's bash), Windows Script Host's script, Python's launcher
exports.WINDOWS_RUNNERS = ['powershell', 'pwsh', 'cmd', 'wscript', 'cscript', 'py'];
var filesRun = function (command, home, from) {
    var folder = from;
    var found = [];
    var parts = (0, exports.shellWords)(command);
    parts.forEach(function (words, n) {
        var _a, _b, _c, _d;
        var i = (0, exports.commandAt)(words);
        var head = (_a = words[i]) !== null && _a !== void 0 ? _a : '';
        var name = (0, exports.progName)(head);
        if ((name === 'cd' || name === 'pushd') && words[i + 1])
            return void (folder = (0, exports.pathOf)(words[i + 1], home, folder));
        var take = function (path) { return found.push((0, exports.pathOf)(path, home, folder)); };
        if (exports.shellOs.isWindows && exports.WINDOWS_RUNNERS.includes(name)) {
            var rest = words.slice(i + 1);
            if (name === 'cmd') {
                var c = rest.findIndex(function (word) { return /^\/\/?[ck]$/i.test(word); });
                if (c >= 0)
                    found.push.apply(found, (0, exports.filesRun)(rest.slice(c + 1).join(' '), home, folder));
            }
            else if (name === 'powershell' || name === 'pwsh') {
                var f = rest.findIndex(function (word) { return /^-(?:f|file)$/i.test(word); });
                if (f >= 0 && rest[f + 1])
                    take(rest[f + 1]);
            }
            else {
                var at = rest.findIndex(function (word) { return !word.startsWith('-') && !word.startsWith('//'); });
                if (at >= 0)
                    take(rest[at]);
            }
            return;
        }
        if (exports.RUNNERS.includes(name) || /^python3(?:\.\d+)?$/.test(name)) {
            var rest = words.slice(i + 1).filter(function (word) { return word !== 'run'; });
            var fed = rest.findIndex(function (word) { return word.startsWith('<'); });
            if (fed >= 0)
                take(rest[fed] === '<' ? ((_b = rest[fed + 1]) !== null && _b !== void 0 ? _b : '') : rest[fed].slice(1));
            var at = rest.findIndex(function (word) { return !word.startsWith('-') && !word.startsWith('<'); });
            // A program handed its code inline (-c, -e) is read as part of the command already
            if (at >= 0 && !rest.slice(0, at).some(function (flag) { return /^-[cem]$/.test(flag); }))
                take(rest[at]);
            // a shell's -c is a command of its own, whose files are looked for the same way
            if (['bash', 'sh', 'zsh', 'dash', 'ksh', 'fish'].includes(name) && at >= 0 && rest[at - 1] === '-c')
                found.push.apply(found, (0, exports.filesRun)(rest[at], home, folder));
            // Nothing to run named: what it reads is what the command before it gives, such as a file cat prints
            var before = (_c = parts[n - 1]) !== null && _c !== void 0 ? _c : [];
            if (at < 0 && fed < 0 && (0, exports.progName)((_d = before[(0, exports.commandAt)(before)]) !== null && _d !== void 0 ? _d : '') === 'cat')
                for (var _i = 0, _e = before.slice((0, exports.commandAt)(before) + 1); _i < _e.length; _i++) {
                    var one = _e[_i];
                    if (!one.startsWith('-'))
                        take(one);
                }
            return;
        }
        // (on Windows a path by either separator, and Windows' own folder is the system's too)
        var isSystem = /^\/(?:usr|bin|sbin|System|Library\/Apple)\//.test(head) || (exports.shellOs.isWindows && /^[A-Z]:\/Windows\//i.test((0, exports.pathOf)(head, home, folder)));
        if ((head.includes('/') || (exports.shellOs.isWindows && head.includes('\\'))) && !isSystem)
            take(head);
    });
    return found;
};
exports.filesRun = filesRun;
// A path as written, with ~ and $HOME read and . and .. taken out, against the folder given. On Windows the profile's own names are
// home too ($USERPROFILE, %USERPROFILE%, PowerShell's $env:USERPROFILE), and the path is Windows' own (windowsPath): C:/Users/x
// whether written C:\Users\x or /c/Users/x as Git's bash names it, its drive kept
exports.HOME_WORD = /^(?:~|\$HOME|\$\{HOME\})(?=\/|$)/;
exports.WINDOWS_HOME_WORD = /^(?:~|\$HOME|\$\{HOME\}|\$USERPROFILE|\$\{USERPROFILE\}|%USERPROFILE%|\$env:USERPROFILE)(?=[\\/]|$)/i;
var windowsPath = function (path) {
    var _a, _b;
    var forward = path.replace(/\\/g, '/');
    var m = /^(?:([A-Za-z]):|\/([A-Za-z]))(?=\/|$)(.*)$/.exec(forward);
    return m ? "".concat(((_b = (_a = m[1]) !== null && _a !== void 0 ? _a : m[2]) !== null && _b !== void 0 ? _b : '').toUpperCase(), ":").concat(m[3] || '/') : forward;
};
exports.windowsPath = windowsPath;
var pathOf = function (path, home, folder) {
    var _a, _b;
    var full = exports.shellOs.isWindows ? (0, exports.windowsPath)(path.replace(exports.WINDOWS_HOME_WORD, home)) : path.replace(exports.HOME_WORD, home);
    var whole = exports.shellOs.isWindows ? (isAbsPath(full) ? full : "".concat((0, exports.windowsPath)(folder), "/").concat(full)) : full.startsWith('/') ? full : "".concat(folder, "/").concat(full);
    var drive = exports.shellOs.isWindows ? ((_b = (_a = /^[A-Z]:/.exec(whole)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : '') : '';
    var parts = [];
    for (var _i = 0, _c = whole.slice(drive.length).split('/'); _i < _c.length; _i++) {
        var part = _c[_i];
        if (part === '..')
            parts.pop();
        else if (part && part !== '.')
            parts.push(part);
    }
    return "".concat(drive, "/").concat(parts.join('/'));
};
exports.pathOf = pathOf;
// A program's name as a command names it: the last part of its path; on Windows by either separator, in small letters (BASH.EXE is
// bash there) and without .exe
var progName = function (word) { var _a, _b; return (exports.shellOs.isWindows ? ((_a = word.split(/[\\/]/).pop()) !== null && _a !== void 0 ? _a : '').toLowerCase().replace(/\.exe$/, '') : ((_b = word.split('/').pop()) !== null && _b !== void 0 ? _b : '')); };
exports.progName = progName;
// A runner's path as a command is told it: in double quotes where it holds a space, as a profile on Windows often does
var runnerAt = function (root, name) { return (/\s/.test(root) ? "\"".concat(root, "/bin/").concat(name, "\"") : "".concat(root, "/bin/").concat(name)); };
exports.runnerAt = runnerAt;
// Files of the memory folder that only the mod writes: what chats share and answer one another through (live/), every task's ledger
// and the instructions a task carrying one on is given (ledger/), the update's lock
// and stamps, the reloads' marks; and the person's own settings and texts there (config.json, rules/, roles/), which work changes only
// with Edit or Write, so its card shows the change and waits for their press. A command is read as the boxes' guard reads it: a
// command that only reads counts only for what it sends into a file with >; this stops slips and common tricks, as that guard does
exports.MEMORY_READERS = __spreadArray(__spreadArray([], exports.BOX_READERS, true), ['cat', 'jq', 'diff', 'cmp', 'shasum', 'sha256sum', 'md5', 'md5sum'], false);
exports.MEMORY_OWN = ['live', 'ledger', 'keys.md', 'keys.json', 'update.lock', 'update.json', 'update-folder.json', 'update-seen.json', 'reloads', 'windows.json'];
exports.MEMORY_PERSON = ['config.json', 'rules', 'roles'];
var namesMemory = function (text, names) {
    var words = (0, exports.BOX_WORDS)(text);
    return words.some(function (word, i) {
        if (!(0, exports.wordIs)(word, '.claude') && word !== 'claude_config_dir')
            return false;
        var j = words.slice(i + 1, i + 6).findIndex(function (one) { return (0, exports.wordIs)(one, 'codopus') || (0, exports.wordIs)(one, 'claudopus'); });
        return j >= 0 && words.slice(i + 2 + j, i + 6 + j).some(function (one) { return names.some(function (name) { return (0, exports.wordIs)(one, name); }); });
    });
};
exports.namesMemory = namesMemory;
var writesMemory = function (text, names) {
    var kept = (0, exports.shellWords)(text.toLowerCase())
        .map(function (words) {
        var _a;
        var part = words.join(' ');
        if (!exports.MEMORY_READERS.includes((0, exports.progName)((_a = words[(0, exports.commandAt)(words)]) !== null && _a !== void 0 ? _a : '')))
            return part;
        return part.includes('>') ? part.slice(part.indexOf('>')) : '';
    })
        .join('\n');
    return (0, exports.namesMemory)(kept, names) || (names === exports.MEMORY_PERSON && /\brelease\.local\b/.test(kept));
};
exports.writesMemory = writesMemory;
// A command as the shell reads it at its top: its heredocs' text left out, and what is quoted kept apart, so a `>` in quotes
// (node -e "a > 1", awk '$3 > 100', a commit message) is no redirect. Each piece is a word's text and whether it was quoted
var shellPieces = function (command) {
    var _a, _b, _c, _d;
    var lines = command.split('\n');
    var kept = [];
    for (var i = 0; i < lines.length; i += 1) {
        var line = (_a = lines[i]) !== null && _a !== void 0 ? _a : '';
        kept.push(line);
        var tag = (_b = /<<-?\s*['"]?([A-Za-z_]\w*)['"]?/.exec(line)) === null || _b === void 0 ? void 0 : _b[1];
        if (tag)
            while (i + 1 < lines.length && ((_c = lines[i + 1]) !== null && _c !== void 0 ? _c : '').trim() !== tag)
                i += 1;
    }
    var text = kept.join('\n');
    // The text with every quoted stretch replaced by a mark of the same length, so places in it still line up with the command
    var open = '';
    var plain = '';
    for (var i = 0; i < text.length; i += 1) {
        var c = (_d = text[i]) !== null && _d !== void 0 ? _d : '';
        if (open) {
            if (c === '\\' && open === '"')
                (plain += '__'), (i += 1);
            else if (c === open)
                (open = ''), (plain += c);
            else
                plain += '_';
        }
        else if (c === '\\')
            (plain += '__'), (i += 1);
        else if (c === '"' || c === "'")
            (open = c), (plain += c);
        else
            plain += c;
    }
    return { text: text, plain: open ? '' : plain };
};
exports.shellPieces = shellPieces;
// The folder a command runs in: the chat's, or the one a cd at its very start moves it to; '' when a cd or pushd elsewhere in it, or
// a subshell, leaves that unsure
var commandFolder = function (command, home, from) {
    var _a;
    var _b = (0, exports.shellPieces)(command), text = _b.text, plain = _b.plain;
    if (!plain)
        return '';
    var lead = /^\s*cd\s+("[^"]*"|'[^']*'|[^\s;&|()]+)\s*(?:&&|;)/.exec(text);
    var rest = plain.slice(lead ? lead[0].length : 0);
    if (/(?:^|[\s;&|(])(?:cd|pushd|popd)\b|\(/.test(rest))
        return '';
    var word = ((_a = lead === null || lead === void 0 ? void 0 : lead[1]) !== null && _a !== void 0 ? _a : '').replace(/^(["'])(.*)\1$/, '$2');
    return lead ? (word.includes('$') ? '' : (0, exports.pathOf)(word, home, from)) : from;
};
exports.commandFolder = commandFolder;
// The files a command writes by its own redirects and tee, outside quotes, with the variables set in it read; a relative one only
// where the folder it runs in is sure
var writtenBy = function (command, home, from) {
    var _a, _b, _c;
    var _d = (0, exports.shellPieces)(command), text = _d.text, plain = _d.plain;
    if (!plain)
        return [];
    var at = (0, exports.commandFolder)(command, home, from);
    // (on Windows the profile is home by its own name too; a variable set in Git's bash keeps its case there, as in any bash)
    var vars = new Map(__spreadArray([['HOME', home]], (exports.shellOs.isWindows ? [['USERPROFILE', home]] : []), true));
    var bare = function (word) { return word.replace(/^(["'])(.*)\1$/, '$2'); };
    for (var _i = 0, _e = plain.matchAll(/(?:^|[\s;&|(])([A-Za-z_]\w*)=(\S*)/g); _i < _e.length; _i++) {
        var m = _e[_i];
        var start = ((_a = m.index) !== null && _a !== void 0 ? _a : 0) + m[0].indexOf('=') + 1;
        vars.set((_b = m[1]) !== null && _b !== void 0 ? _b : '', bare(text.slice(start, start + ((_c = m[2]) !== null && _c !== void 0 ? _c : '').length).replace(/[;&|)]+$/, '')));
    }
    var expand = function (word) { return bare(word).replace(/\$\{?([A-Za-z_]\w*)\}?/g, function (all, name) { var _a; return (_a = vars.get(name)) !== null && _a !== void 0 ? _a : all; }); };
    var words = [];
    // Each target found in the unquoted text, read from the command itself, quotes and all
    var target = function (m) {
        var _a, _b, _c;
        var start = ((_a = m.index) !== null && _a !== void 0 ? _a : 0) + m[0].length - ((_b = m[1]) !== null && _b !== void 0 ? _b : '').length;
        return text.slice(start, start + ((_c = m[1]) !== null && _c !== void 0 ? _c : '').length);
    };
    for (var _f = 0, _g = plain.matchAll(/(?<![<>=&\d-])\d?>>?\|?\s*("[^"]*"|'[^']*'|[^\s;&|<>()]+)/g); _f < _g.length; _f++) {
        var m = _g[_f];
        words.push(target(m));
    }
    for (var _h = 0, _j = plain.matchAll(/(?:^|[\s;&|(])tee\s+(?:-a\s+)?("[^"]*"|'[^']*'|[^\s;&|<>()]+)/g); _h < _j.length; _h++) {
        var m = _j[_h];
        words.push(target(m));
    }
    return words
        .map(expand)
        .filter(function (word) { return word && !word.startsWith('&') && !word.startsWith('/dev/') && !(exports.shellOs.isWindows && /^nul$/i.test(word)) && !word.includes('$') && !word.includes('`') && ((exports.shellOs.isWindows ? isAbsPath(word) : word.startsWith('/')) || word.startsWith('~') || Boolean(at)); })
        .map(function (word) { return (0, exports.pathOf)(word, home, at || from); });
};
exports.writtenBy = writtenBy;
// A command that detaches what it starts from Claude Code's sight: under nohup or setsid, disowned, or sent off with a trailing &
// (with `echo $!` or not). Nothing is detached: a command Claude Code does not track has no row on its card, and its end starts
// nothing. Not one that goes to another Mac over ssh, where what it starts is that Mac's
var isDetaching = function (call) {
    var _a;
    var command = String((_a = call.command) !== null && _a !== void 0 ? _a : '');
    if (call.tool !== 'Bash' || /\bbin[\\/](?:admin|secret|release)\b/.test(command) || /^\s*(?:\S*\/)?ssh\b/.test(command))
        return false;
    // (as the shell reads it: what is quoted, or written into a here-document, is not run)
    var shell = command.replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\2\b/g, ' ').replace(/"(?:\\.|[^"\\])*"|'[^']*'/g, '""');
    return /(?:^|[\s;&|(])(?:nohup|setsid|disown)(?:\s|$|;)/.test(shell) || /(?<![&>|<])&(?![&>])\s*(?:$|[;)\n]|echo\s+\$!|\S)/.test(shell.replace(/\d?>&\d?|&>>?/g, ' '));
};
exports.isDetaching = isDetaching;
// A wait for the person themselves, by the words the work gives its command: there is no time to give them. Their answer to a
// question comes as a message the moment they give it, however long it takes, so the work ends its step instead
var isPersonWait = function (call, name) {
    var _a, _b;
    var them = "you".concat(name ? "|".concat(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) : '');
    return (call.tool === 'Bash' &&
        !/\bbin[\\/](?:admin|secret|release)\b/.test(String((_a = call.command) !== null && _a !== void 0 ? _a : '')) &&
        new RegExp(String.raw(templateObject_1 || (templateObject_1 = __makeTemplateObject(["^s*(?:wait|watch|poll)(?:ing)?s+(?:for|until|on)s+(?:(?:", ")\b(?!')|(?:your|(?:", ")'s)s+(?:answer|reply|response|press|go-ahead|yes|try|decision|word)s?(?=s*(?:$|[(.,;:]|(?:to|on|about|before)\b)))"], ["^\\s*(?:wait|watch|poll)(?:ing)?\\s+(?:for|until|on)\\s+(?:(?:", ")\\b(?!')|(?:your|(?:", ")'s)\\s+(?:answer|reply|response|press|go-ahead|yes|try|decision|word)s?(?=\\s*(?:$|[(.,;:]|(?:to|on|about|before)\\b)))"])), them, them), 'i').test(String((_b = call.description) !== null && _b !== void 0 ? _b : '')));
};
exports.isPersonWait = isPersonWait;
// bin/keyring and its store, the runners' alone: on a Mac a way into the keychain, on Linux files that hold every kept password and
// key, the boxes' answers and the admin gate's key. A command that names the keyring runner or the store's folder (bin/keyring,
// keyring/…, "keyring"), and any tool that reads, searches or writes a path in that folder, or searches a folder of yours it is in,
// is refused. Commands that only name the word, such as `pip install keyring`, are refused with it. This stops slips and common
// tricks, as the boxes' guard does; it is no wall
exports.KEYRING_WORD = /(?:^|[\s'"=/;&|(`$])keyring(?:$|[\s'"/;&|)`])/i;
exports.KEYRING_PATH = /claudopus[\\/]+keyring(?:[\\/]|\b)|\.local[\\/]+share[\\/]+claudopus\b/i;
// The admin commands a Bash command runs, as the shell splits it: bin/admin by any spelling of its path, after what runs a
// command it is handed, and inside a shell's -c or an eval. What the shell would build (a variable, a substitution) is read as
// written, so the grant names what was shown and bin/admin refuses what differs
var isAdminPath = function (word, root, name) {
    if (name === void 0) { name = 'admin'; }
    // (on Windows by either separator, C:\x or Git's bash's /c/x alike, in any case)
    var _a = exports.shellOs.isWindows ? [(0, exports.windowsPath)(word).toLowerCase(), (0, exports.windowsPath)(root).toLowerCase()] : [word, root], said = _a[0], own = _a[1];
    var parts = [];
    for (var _i = 0, _b = said.split('/'); _i < _b.length; _i++) {
        var part = _b[_i];
        if (part === '..' && parts.length && parts.at(-1) !== '..' && parts.at(-1) !== '')
            parts.pop();
        else if (part !== '.' && (part !== '' || !parts.length))
            parts.push(part);
    }
    var path = parts.join('/');
    // Reached from its own folder, by the mod's own path, or by a path that names the mod or is filled in by the shell: another
    // tool that happens to be called admin is none of this
    return path === name || path === "bin/".concat(name) || (path.endsWith("/bin/".concat(name)) && (path === "".concat(own, "/bin/").concat(name) || /c(?:laud|od)opus/i.test(path) || path.includes('$')));
};
exports.isAdminPath = isAdminPath;
var adminCalls = function (command, root, depth) {
    if (depth === void 0) { depth = 0; }
    if (depth > 4)
        return [];
    return (0, exports.shellWords)(command).flatMap(function (words) {
        var _a, _b, _c, _d;
        var i = 0;
        for (;;) {
            while (i < words.length && /^\w+=/.test(words[i]))
                i++;
            var head = (0, exports.progName)((_a = words[i]) !== null && _a !== void 0 ? _a : '');
            if (!['env', 'command', 'sudo', 'nohup', 'time', 'exec', 'builtin', 'timeout', 'caffeinate', 'nice', 'if', 'then', 'else', 'elif', 'do', 'while', 'until', '!', '{'].includes(head))
                break;
            i++;
            while (i < words.length && (words[i].startsWith('-') || (head === 'sudo' && words[i - 1] === '-u') || /^\d+[smhd]?$/.test(words[i]) || (head === 'env' && /^\w+=/.test(words[i]))))
                i++;
        }
        var tool = (0, exports.progName)((_b = words[i]) !== null && _b !== void 0 ? _b : '');
        if (tool === 'eval')
            return (0, exports.adminCalls)(words.slice(i + 1).join(' '), root, depth + 1);
        if (tool === 'bash' || tool === 'sh' || tool === 'zsh') {
            var c = words.findIndex(function (one, n) { return n > i && /^-[a-z]*c$/.test(one); });
            if (c > 0)
                return (0, exports.adminCalls)((_c = words[c + 1]) !== null && _c !== void 0 ? _c : '', root, depth + 1);
            // A shell handed the runner as a script
            i++;
            while (i < words.length && words[i].startsWith('-'))
                i++;
        }
        if (!(0, exports.isAdminPath)((_d = words[i]) !== null && _d !== void 0 ? _d : '', root))
            return [];
        var _e = [words[i + 1], words[i + 2]], _f = _e[0], host = _f === void 0 ? '' : _f, _g = _e[1], run = _g === void 0 ? '' : _g;
        return !host || !run || host.startsWith('-') || run === '--forget' ? [] : [{ host: host, command: run }];
    });
};
exports.adminCalls = adminCalls;
// The runner's own arguments, as the shell hands them: a redirection (`> log`, `2>log`, `>>log`, `<in`) and what it names are the
// shell's, never a branch. Read otherwise, `release > log` asked to release a branch called ">", whose grant the runner (on its
// own branch) refused, so the work ran it again and the person was asked twice
var releaseArgs = function (words) {
    var args = [];
    for (var n = 0; n < words.length; n++) {
        var word = words[n];
        if (/^\d*(?:>>?|<<?|>\||<>)$/.test(word)) {
            n++;
            continue;
        }
        if (/^\d*[<>]/.test(word))
            continue;
        var cut_1 = word.search(/[<>]/);
        if (cut_1 >= 0) {
            if (cut_1 > 0)
                args.push(word.slice(0, cut_1));
            // `branch>log` hands the branch and sends what it prints to log; `branch> log` names the log in the next word
            if (/[<>]$/.test(word))
                n++;
            continue;
        }
        args.push(word);
    }
    return args;
};
exports.releaseArgs = releaseArgs;
var templateObject_1;
