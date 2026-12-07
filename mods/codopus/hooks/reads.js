"use strict";
// A command that only reads, so the guard on the memory folder's own files lets it through: every one of its commands a reader
// (cat, grep, rg, jq, head, tail, sed -n and the like, find without its acts, python -I whose code only reads), each sending
// nothing into a file of the memory folder. The guard reads a command a second time with its quotes taken out, to catch a write
// hidden in a quoted shell command; that reading also cut a quoted pattern such as 'a|b' into commands of their own, and refused
// plain searches of the memory folder (26 Nov: a search of the list of keys, refused twice). Anything this cannot tell is left to
// the guard as before: it stops slips and common tricks, and is no wall. Nothing here touches the engine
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
exports.readsOnly = exports.hereDocs = exports.pythonReadsOnly = void 0;
var READERS = new Set(['cat', 'grep', 'egrep', 'fgrep', 'rg', 'jq', 'head', 'tail', 'wc', 'ls', 'du', 'stat', 'file', 'tree', 'diff', 'cmp', 'shasum', 'sha256sum', 'md5', 'md5sum', 'less', 'cut', 'tr', 'nl', 'column', 'paste', 'comm', 'fold', 'rev', 'strings', 'od', 'xxd', 'echo', 'printf', 'true', 'basename', 'dirname', 'realpath', 'readlink', 'pwd', 'date', 'read', 'test', '[', 'cd', 'pushd', 'popd', 'sort', 'uniq', 'find', 'sed', 'for', 'done', 'fi', '}']);
// The words that only lead a command of the shell's own
var LEADS = new Set(['do', 'then', 'else', 'elif', 'if', 'while', 'until', '!', '{']);
var FIND_ACTS = /^-(?:delete|exec|execdir|ok|okdir|fprint|fprint0|fprintf|fls)$/;
// What a Python program could write or run with: any of it and the program is not taken for a reader
var PY_WRITES = [
    /\b(?:exec|eval|compile|__import__|getattr|setattr|delattr|globals|locals|vars|breakpoint|__builtins__|__dict__|__class__|__subclasses__|FileIO)\b/,
    /\b(?:shutil|subprocess|pty|ctypes|importlib|socket|shelve|dbm|sqlite3|logging|multiprocessing|signal|tarfile|zipfile|webbrowser|runpy|marshal|pickle|tempfile|fileinput)\b/,
    /\bsys\s*\.\s*modules\b/,
    /\bimport\s+[^\n;]*\bas\b|\bfrom\s+os\b/,
    // os only for its paths, listings and reading the environment
    /\bos\s*\.\s*(?!path\b|listdir\b|scandir\b|walk\b|stat\b|lstat\b|environ\b|getenv\b|getcwd\b|sep\b|fspath\b|cpu_count\b|getpid\b)\w/,
    /\.\s*(?:write|writelines|write_text|write_bytes|truncate|unlink|rmdir|mkdir|makedirs|rename|touch|chmod|lchmod|symlink_to|hardlink_to|link_to|save|savez|savetxt|tofile|to_csv|to_json|to_parquet|to_excel|savefig|imwrite|dump)\s*\(/,
];
// Every open(...) only for reading: one argument, or a mode that only reads
var opensToWrite = function (code) {
    return __spreadArray([], code.matchAll(/\bopen\s*\(([^)]*)\)?/g), true).some(function (m) {
        var _a;
        var _b = ((_a = m[1]) !== null && _a !== void 0 ? _a : '').split(','), mode = _b[1], more = _b.slice(2);
        var isRead = function (arg) { return arg === undefined || /^\s*(?:(?:mode\s*=\s*)?['"][rbtU]*['"]|encoding\s*=|errors\s*=|newline\s*=|buffering\s*=)/.test(arg); };
        return !isRead(mode) || !more.every(isRead);
    });
};
var pythonReadsOnly = function (code) { return !PY_WRITES.some(function (re) { return re.test(code); }) && !opensToWrite(code) && !(/\.\s*replace\s*\(/.test(code) && /\b(?:pathlib|Path)\b/.test(code)); };
exports.pythonReadsOnly = pythonReadsOnly;
// The bodies of a command's here-documents, in order, and the command without them: a << only outside quotes starts one
var hereDocs = function (command) {
    var _a, _b;
    var bodies = [];
    var waiting = [];
    var shell = '';
    var quote = '';
    for (var i = 0; i < command.length; i++) {
        var c = (_a = command[i]) !== null && _a !== void 0 ? _a : '';
        if (c === '\\' && quote !== "'") {
            shell += command.slice(i, i + 2);
            i++;
            continue;
        }
        if (quote || c === "'" || c === '"') {
            quote = !quote ? c : c === quote ? '' : quote;
            shell += c;
            continue;
        }
        var m = c === '<' ? /^<<(?!<)(-?)\s*(['"]?)([A-Za-z_][\w-]*)\2/.exec(command.slice(i)) : null;
        if (m) {
            waiting.push({ tag: (_b = m[3]) !== null && _b !== void 0 ? _b : '', isTabbed: m[1] === '-' });
            shell += m[0];
            i += m[0].length - 1;
            continue;
        }
        shell += c;
        if (c !== '\n' || !waiting.length)
            continue;
        var end = i + 1;
        for (var _i = 0, _c = waiting.splice(0); _i < _c.length; _i++) {
            var one = _c[_i];
            var body = [];
            for (;;) {
                if (end > command.length)
                    return { shell: shell, bodies: bodies, isWhole: false };
                var stop_1 = command.indexOf('\n', end);
                var line = command.slice(end, stop_1 < 0 ? command.length : stop_1);
                end = stop_1 < 0 ? command.length + 1 : stop_1 + 1;
                if ((one.isTabbed ? line.replace(/^\t+/, '') : line) === one.tag)
                    break;
                body.push(line);
            }
            bodies.push(body.join('\n'));
        }
        i = end - 1;
    }
    return { shell: shell, bodies: bodies, isWhole: !waiting.length };
};
exports.hereDocs = hereDocs;
// A path as written against the folder given, with ~ and $HOME read; '' when it cannot be told (a variable, a pattern). Where the
// home is on a drive (Windows), a path from a drive with either slash (C:\x, C:/x) and Git's bash's /c/x are each C:/x
var pathAt = function (path, home, folder) {
    var _a, _b;
    var isDrives = /^[A-Za-z]:\//.test(home);
    var given = path.replace(/^(?:~|\$HOME|\$\{HOME\})(?=\/|$)/, home);
    var full = !isDrives ? given : /^[A-Za-z]:[\\/]/.test(given) ? given.replace(/\\/g, '/') : given.replace(/^\/([A-Za-z])(?=\/|$)/, '$1:');
    var isFromRoot = full.startsWith('/') || (isDrives && /^[A-Za-z]:\//.test(full));
    if (/[$*?[`{]/.test(full) || (!isFromRoot && !folder))
        return '';
    var whole = isFromRoot ? full : "".concat(folder, "/").concat(full);
    var drive = isDrives ? ((_b = (_a = /^[A-Za-z]:(?=\/)/.exec(whole)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : '') : '';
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
// `split`: the command as the shell splits it, quote by quote, into its commands' words (shellWords); `start`: where a command's
// own words start, past settings and what runs a command it is handed (commandAt); `memory`: the memory folder
var readsOnly = function (command, at, split, start) {
    // A command inside double quotes runs: a quoted $( or backtick is not read here
    var quote = '';
    for (var i = 0; i < command.length; i++) {
        var c = command[i];
        if (c === '\\' && quote !== "'")
            i++;
        else if (quote)
            quote = c === quote ? '' : quote === '"' && (c === '`' || (c === '$' && command[i + 1] === '(')) ? 'x' : quote;
        else if (c === "'" || c === '"')
            quote = c;
        if (quote === 'x')
            return false;
    }
    var _a = (0, exports.hereDocs)(command), shell = _a.shell, bodies = _a.bodies, isWhole = _a.isWhole;
    var parts = split(shell);
    if (!isWhole || parts.flat().filter(function (word) { return /^<<(?!<)/.test(word); }).length !== bodies.length)
        return false;
    var memory = at.memory.toLowerCase().replace(/\/+$/, '');
    var isMemory = function (path) { return !path || path.toLowerCase() === memory || path.toLowerCase().startsWith("".concat(memory, "/")); };
    var folder = at.folder;
    var body = 0;
    return parts.every(function (given, n) {
        var _a, _b, _c, _d, _e, _f, _g;
        // (the number of a >&1 the shell's split leaves as a command of its own is no command)
        var words = /^\d+-?$|^-$/.test((_a = given[0]) !== null && _a !== void 0 ? _a : '') && ((_c = (_b = parts[n - 1]) === null || _b === void 0 ? void 0 : _b.at(-1)) === null || _c === void 0 ? void 0 : _c.endsWith('>')) ? given.slice(1) : given;
        while (words.length && LEADS.has((_d = words[0]) !== null && _d !== void 0 ? _d : ''))
            words = words.slice(1);
        if (!words.length || words.every(function (word) { return /^\w+=/.test(word); }))
            return true;
        var i = start(words);
        var head = (_f = ((_e = words[i]) !== null && _e !== void 0 ? _e : '').split('/').pop()) !== null && _f !== void 0 ? _f : '';
        var args = words.slice(i + 1);
        var fed = words.filter(function (word) { return /^<<(?!<)/.test(word); }).map(function () { var _a; return (_a = bodies[body++]) !== null && _a !== void 0 ? _a : ''; });
        // What it sends into a file: never into the memory folder, nor anywhere this cannot tell (a > in a quoted pattern is taken for one too)
        for (var _i = 0, _h = words.entries(); _i < _h.length; _i++) {
            var _j = _h[_i], k = _j[0], word = _j[1];
            if (!word.includes('>'))
                continue;
            var to = word.slice(word.indexOf('>')).replace(/^>>?\|?/, '') || ((_g = words[k + 1]) !== null && _g !== void 0 ? _g : '');
            // (a >& the shell's split leaves as a > that ends its command sends into no file)
            if (to && !to.startsWith('&') && to !== '/dev/null' && isMemory(pathAt(to, at.home, folder)))
                return false;
        }
        if (head === 'cd' || head === 'pushd')
            return void (folder = args[0] ? pathAt(args[0], at.home, folder) : at.home), true;
        if (/^python(?:3(?:\.\d+)?)?$/.test(head)) {
            if (!args.some(function (arg) { return /^-[A-Za-z]*I[A-Za-z]*$/.test(arg); }))
                return false;
            var c = args.findIndex(function (arg) { return /^-[A-Za-z]*c$/.test(arg); });
            var code = c >= 0 ? args[c + 1] : args.includes('-') ? fed[0] : undefined;
            return code !== undefined && (0, exports.pythonReadsOnly)(code);
        }
        if (!READERS.has(head))
            return false;
        if (head === 'sed')
            return !args.some(function (arg) { return /^-(?:[a-zA-Z]*i|-in-place)/.test(arg) || /(?:^|[;{}\s/])[wWe](?:\s|$)/.test(arg); });
        if (head === 'sort')
            return !args.some(function (arg) { return /^-[a-zA-Z]*o|^--output/.test(arg); });
        if (head === 'uniq')
            return args.filter(function (arg) { return !arg.startsWith('-'); }).length <= 1;
        if (head === 'find')
            return !args.some(function (arg) { return FIND_ACTS.test(arg); });
        return true;
    });
};
exports.readsOnly = readsOnly;
