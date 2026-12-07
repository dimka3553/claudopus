// Smaller starts and the chat's quicker ways: the mod's own kinds of agent, each with only the tools its work takes, the models they
// run on, the single command the chat runs itself, and the repeated notice left out
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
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
var _this = this;
// What every kind of the mod's agents is told before its task, in place of the engine's own agent prompt
var AGENT_HEAD = 'You are an agent of Claude Code, working in the background on a task you are given. Use the tools you have to do it fully: no more than it asks, and not half done. Read files you know you need yourself; send calls that need nothing from each other together. Paths you give are absolute. When you are done, give your report: what was done, what you found, and what is not done or not checked, short, with the file paths that matter. Use no emojis.';
// The panel's tools, which work keeps its card with, and the handback its report goes through
var PANEL_TOOLS = ['mcp__codopus__todo', 'mcp__codopus__note', 'mcp__codopus__report', 'mcp__codopus__ask', 'mcp__codopus__update', 'mcp__codopus__recall', 'mcp__codopus__tell'];
var READ_TOOLS = ['Read', 'Grep', 'Glob', 'Bash', 'WebFetch', 'WebSearch', 'ToolSearch', 'SubagentHandback'];
// ToolSearch loads the ones among these the engine holds back until asked (Monitor, SendMessage, TaskStop and the like)
var WORK_TOOLS = __spreadArray(['Bash', 'Read', 'Edit', 'Write', 'Grep', 'Glob', 'NotebookEdit', 'Agent', 'SendMessage', 'TaskStop', 'Monitor', 'WebFetch', 'WebSearch', 'ToolSearch', 'SubagentHandback'], PANEL_TOOLS, true);
// The kinds, by their short name: the engine names each `codopus:<name>`
var KINDS = {
    task: { description: 'A background task the chat starts: builds, fixes, researches, releases. Starts with only its working tools.', tools: WORK_TOOLS, prompt: AGENT_HEAD },
    quick: {
        description: 'A fresh task for a clearly stated job: a change described exactly, a push and a look at the build, a merge, a look-up. Starts small, on the model for clearly stated jobs.',
        tools: WORK_TOOLS,
        prompt: "".concat(AGENT_HEAD, "\nThis is a clearly stated job: do what the instructions say, in as few steps as it takes."),
    },
    helper: { description: "A task's helper that builds a part beside others, on the task's own model.", tools: WORK_TOOLS.filter(function (one) { return one !== 'mcp__codopus__update' && one !== 'mcp__codopus__report'; }), prompt: AGENT_HEAD },
    reader: {
        description: "A task's helper that only searches and reads, and reports what it concluded.",
        tools: READ_TOOLS,
        prompt: "".concat(AGENT_HEAD, "\nYou only search and read: you change no file. Run only commands that read (git log, ls, a search). Report what you concluded and where, not the files themselves."),
    },
    check: {
        description: 'A second agent that did not build the work, and looks for what is wrong with it before the person sees it.',
        tools: __spreadArray(__spreadArray([], READ_TOOLS.filter(function (one) { return one !== 'SubagentHandback'; }), true), ['Agent', 'SendMessage', 'TaskStop', 'Monitor', 'mcp__codopus__todo', 'mcp__codopus__note', 'mcp__codopus__ask', 'SubagentHandback'], false),
        prompt: "".concat(AGENT_HEAD, "\nYou check work someone else built: look for what is wrong with it, from the change itself (the diff) and the pictures you are given, which you look at. You fix nothing. Report each fault you find with where it is and why it is wrong, most serious first, and say plainly what you did not check."),
    },
};
var KIND_OF = function (type) {
    var _a;
    var name = (_a = /^codopus:(\w+)$/.exec(type)) === null || _a === void 0 ? void 0 : _a[1];
    return name && name in KINDS ? name : undefined;
};
// Registered as the session starts; a failure is logged, and the chat's rules still name `general-purpose` for what needs everything
var registerKinds = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _loop_1, _i, _a, _b, name_1, kind;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _loop_1 = function (name_1, kind) {
                    return __generator(this, function (_d) {
                        switch (_d.label) {
                            case 0: return [4 /*yield*/, $.agent
                                    .register({ name: name_1, description: kind.description, prompt: kind.prompt, tools: kind.tools })
                                    .then(function (r) { var _a; return log($, "agent kind ".concat((_a = r.agent) !== null && _a !== void 0 ? _a : name_1, " registered")); })
                                    .catch(function (err) { return log($, "agent kind ".concat(name_1, " not registered: ").concat(String(err))); })];
                            case 1:
                                _d.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, _a = Object.entries(KINDS);
                _c.label = 1;
            case 1:
                if (!(_i < _a.length)) return [3 /*break*/, 4];
                _b = _a[_i], name_1 = _b[0], kind = _b[1];
                return [5 /*yield**/, _loop_1(name_1, kind)];
            case 2:
                _c.sent();
                _c.label = 3;
            case 3:
                _i++;
                return [3 /*break*/, 1];
            case 4: return [2 /*return*/];
        }
    });
}); };
// What a start of one of the mod's kinds becomes: a reader on the legwork model (Sonnet as shipped); a check on a model never weaker than
// what built it, nor below Opus; a quick task always on the model for clearly stated jobs, whatever the chat named
var kindStart = function (e) {
    var _a, _b, _c, _d, _e, _f, _g;
    if (e.fork || e.workflow || e.resume)
        return {};
    var kind = KIND_OF((_a = e.subagentType) !== null && _a !== void 0 ? _a : '');
    if (!kind)
        return {};
    var parent = (_c = rightModel(String((_b = e.parentModel) !== null && _b !== void 0 ? _b : ''))) !== null && _c !== void 0 ? _c : String((_d = e.parentModel) !== null && _d !== void 0 ? _d : '');
    var asked = ((_e = e.model) !== null && _e !== void 0 ? _e : '').trim();
    if (kind === 'reader')
        return { model: modelsIn(models, lean).legwork };
    if (kind === 'check') {
        var least = rankOf(parent) >= RANK.Opus ? parent : ((_f = newestModel('Opus')) !== null && _f !== void 0 ? _f : 'opus');
        return { model: asked && asked !== 'inherit' && rankOf((_g = rightModel(asked)) !== null && _g !== void 0 ? _g : asked) >= rankOf(least) ? asked : least };
    }
    // never the chat's own model or another it names: a quick task on Fable in a Fable chat costs four times as much (judgment work is a
    // codopus:task, on the model the chat names)
    if (kind === 'quick')
        return { model: clearModel(models, lean) };
    return {};
};
// ---- The single command the chat runs itself ----
// The longest a command the chat runs may take: it is stopped then
var CHAT_COMMAND_MS = 10 * 60000;
// How many of its last lines come back with its end
var CHAT_TAIL = 3;
// A command the chat may run itself: one command, with nothing joined to it or sent into a file
var isOneCommand = function (command) {
    var text = command.trim();
    if (!text || /\n/.test(text))
        return false;
    // anywhere, quoted or not: no command run inside it (a shell runs $( ) and backticks in double quotes too); outside quotes: no
    // joining, piping or sending into a file
    if (/`|\$\(|<\(|>\(/.test(text))
        return false;
    var bare = text.replace(/'[^']*'|"(?:[^"\\]|\\.)*"/g, '""');
    return shellWords(text).length === 1 && !/[;&|<>]/.test(bare);
};
// The browser pane's preview of a page of a local server, its list, its server's log and its tabs: shown, never a server started
var isPaneShow = function (e) {
    var m = /^mcp__(?:remote-devices__)?Claude_Browser__(\w+)$/.exec(e.tool);
    if (!m)
        return false;
    if (['preview_list', 'preview_logs', 'tabs_context'].includes(m[1]))
        return true;
    var call = e;
    return m[1] === 'preview_start' && call.name === undefined && typeof call.url === 'string' && /^https?:\/\//i.test(call.url) && CURL_LOCAL.test(call.url);
};
// The folders a chat's `git -C` may look into: its own folder and the topics' repos, each with what is below it. Never another
// path: a repo's own settings can make git run a program (core.fsmonitor on status, diff.external, a textconv or gpg.program on log),
// so a look into an unpacked download would run what it holds. A path with .. in it is no place of these
// (on Windows by either separator, C:/x or /c/x alike, in any case)
var isPlaceOf = function (path, places) {
    var said = isWindows ? windowsPath(path).toLowerCase() : path;
    return !said.split('/').includes('..') && places.some(function (place) {
        var one = isWindows ? windowsPath(place).toLowerCase() : place;
        return place && (said === one || said.startsWith("".concat(one.replace(/\/+$/, ''), "/")) || (!(isWindows ? isAbsPath(said) : said.startsWith('/')) && place === cwd));
    });
};
var isChatRunnable = function (command, branch, places) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    if (branch === void 0) { branch = ''; }
    if (places === void 0) { places = []; }
    if (!isOneCommand(command) || RUNNER_NAMED.test(command) || /codopus\/p\W?stes|\bpastes\b/.test(command))
        return false;
    // nothing the shell fills in or spreads out: no variables, braces, globs, escapes, home or history, outside quotes; inside double
    // quotes no variable or escape (single quotes hold anything as written)
    // (a backslash there that the shell keeps as written, as in "%{http_code}\n", is as written; the address [::1] is curl's own)
    // (and an open's path may start at the home folder: ~ or $HOME, alone or before a /)
    var said = (_a = shellWords(command)[0]) !== null && _a !== void 0 ? _a : [];
    // A look into a topic's repo or a folder in the chat's own (isPlaceOf): git -C and a plain path first, for a look only, never a push or fetch (whose
    // branch is read in the chat's folder). 17 Nov: a chat opened above its repos had every git log refused, and guessed at status
    var isElsewhere = said[0] === 'git' && said[1] === '-C' && /^[^-]/.test((_b = said[2]) !== null && _b !== void 0 ? _b : '') && !['push', 'fetch'].includes((_c = said[3]) !== null && _c !== void 0 ? _c : '');
    if (said[0] === 'git' && said[1] === '-C' && !(isElsewhere && isPlaceOf((_d = said[2]) !== null && _d !== void 0 ? _d : '', places)))
        return false;
    var words = isElsewhere ? __spreadArray(['git'], said.slice(3), true) : said;
    var head = (_e = words[0]) !== null && _e !== void 0 ? _e : '';
    var isOpen = head === 'open' || (isWindows && WINDOWS_OPENS.includes(head));
    var homed = isOpen ? command.replace(/(^|\s)~(?=\/|\s|$)/g, '$1').replace(/\$HOME(?=[/\s"]|$)/g, '') : command;
    if (/[$\\{}*?[\]~!]/.test(homed.replace(/'[^']*'|"(?:[^"$`\\]|\\[^$`"\\\n])*"/g, '""').replace(/\[::1\]/g, '')))
        return false;
    var rest = words.slice(2);
    if (head === 'open')
        return isChatOpen(words.slice(1), isWindows);
    if (isOpen)
        return isChatOpen(windowsOpenArgs(head, words.slice(1)), isWindows);
    if (head === 'curl')
        return isChatCurl(words.slice(1), isWindows);
    if (head === 'git') {
        // the verb straight after git: no -c, -C or --config-env before it, which set what git runs
        var verb = (_f = words[1]) !== null && _f !== void 0 ? _f : '';
        if (!CHAT_GIT.includes(verb) || rest.some(function (one) { return /^--(?:output|exec|upload-pack|receive-pack|config-env|push-option|ext-diff|textconv)\b|^-o$/.test(one); }))
            return false;
        // git branch only lists; git remote only shows
        if (verb === 'branch' && rest.some(function (one) { return !/^(?:-a|-r|-v|-vv|--all|--remotes|--list|--show-current|--merged|--no-merged|--contains)$/.test(one); }))
            return false;
        if (verb === 'remote' && !(rest.length === 0 || (rest.length === 1 && rest[0] === '-v') || (['get-url', 'show'].includes((_g = rest[0]) !== null && _g !== void 0 ? _g : '') && rest.length === 2)))
            return false;
        // a push or fetch of plain names only: no refspec, no force, delete, all or mirror, and never from main itself
        if (verb === 'push' || verb === 'fetch') {
            if (rest.some(function (one) { return one.includes(':') || /^\+/.test(one) || /^-/.test(one) && !/^(?:-u|--set-upstream|-q|--quiet|--prune|-p|--tags)$/.test(one); }))
                return false;
            if (verb === 'push' && (!branch || /^(?:main|master|HEAD)$/.test(branch) || rest.some(function (one) { return /^(?:main|master|HEAD|@)$/.test(one) || /^--tags$/.test(one); })))
                return false;
        }
        return true;
    }
    if (head === 'gh')
        return ['pr', 'run', 'issue', 'release', 'repo', 'workflow'].includes((_h = words[1]) !== null && _h !== void 0 ? _h : '') && CHAT_GH.includes((_j = words[2]) !== null && _j !== void 0 ? _j : '') && !words.some(function (one) { return /^--(?:web|output)\b|^-w$/.test(one); });
    return CHAT_LOOKS.includes(head);
};
var NOT_ONE_COMMAND = 'Not run: the chat runs only a single command with nothing joined to it (no `&&`, `;`, `|`, `>`, `$( )` or backticks), and only one that changes no file: a push, a fetch, a look with git or gh (`git -C <folder> log` for a topic\'s repo or a folder in the chat\'s), an `open` of a file or page, or a `curl` status check of a local server, sent with `run_in_background: true`. Start a task for anything else.';
// The chat's own commands under way, by their background id: when each started and what it was
var chatCommands = new Map();
// The background id a command sent to the background answers with, as the engine writes it
var backgroundIdOf = function (result) {
    var _a, _b;
    var r = result;
    if (typeof (r === null || r === void 0 ? void 0 : r.backgroundTaskId) === 'string')
        return r.backgroundTaskId;
    return (_b = (_a = /\bID:\s*([\w-]+)/.exec(typeof result === 'string' ? result : JSON.stringify(result !== null && result !== void 0 ? result : ''))) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : '';
};
// Started by the chat: in the background, stopped by Codopus at its limit
var chatCommandStarted = function ($, call, result) { return __awaiter(_this, void 0, void 0, function () {
    var id, _a, _b, _c;
    var _d;
    var _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                id = backgroundIdOf(result);
                if (!id)
                    return [2 /*return*/];
                _b = (_a = chatCommands).set;
                _c = [id];
                _d = {};
                return [4 /*yield*/, nowOf($)];
            case 1:
                _b.apply(_a, _c.concat([(_d.at = _g.sent(), _d.command = String((_e = call.command) !== null && _e !== void 0 ? _e : ''), _d.description = String((_f = call.description) !== null && _f !== void 0 ? _f : ''), _d)]));
                return [4 /*yield*/, log($, "the chat's own command started in the background (".concat(id, ")"))];
            case 2:
                _g.sent();
                afterLoad($, CHAT_COMMAND_MS, function () {
                    if (!chatCommands.has(id))
                        return;
                    void $.tool
                        .call({ tool: 'TaskStop', task_id: id })
                        .then(function () { return log($, "the chat's own command ".concat(id, " stopped at its 10-minute limit")); })
                        .catch(function () { return undefined; });
                });
                return [2 /*return*/];
        }
    });
}); };
// What the chat is told as its command ends: how it ended and its last lines, so it reads no output file
var chatCommandEnded = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    var told, _i, _a, m, body, id, run, file, status_1, summary, raw, _b, hidden, _c, lines, isLate;
    var _d, _e, _f, _g, _h, _j, _k, _l, _m;
    return __generator(this, function (_o) {
        switch (_o.label) {
            case 0:
                told = [];
                _i = 0, _a = text.matchAll(/<task-notification>([\s\S]*?)<\/task-notification>/g);
                _o.label = 1;
            case 1:
                if (!(_i < _a.length)) return [3 /*break*/, 12];
                m = _a[_i];
                body = (_d = m[1]) !== null && _d !== void 0 ? _d : '';
                id = (_f = (_e = /<task-id>([^<]+)<\/task-id>/.exec(body)) === null || _e === void 0 ? void 0 : _e[1]) !== null && _f !== void 0 ? _f : '';
                run = chatCommands.get(id);
                if (!run)
                    return [3 /*break*/, 11];
                chatCommands.delete(id);
                file = (_h = (_g = /<output-file>([^<]+)<\/output-file>/.exec(body)) === null || _g === void 0 ? void 0 : _g[1]) !== null && _h !== void 0 ? _h : '';
                status_1 = (_k = (_j = /<status>([^<]+)<\/status>/.exec(body)) === null || _j === void 0 ? void 0 : _j[1]) !== null && _k !== void 0 ? _k : '';
                summary = (_m = (_l = /<summary>([^<]+)<\/summary>/.exec(body)) === null || _l === void 0 ? void 0 : _l[1]) !== null && _m !== void 0 ? _m : '';
                if (!file) return [3 /*break*/, 3];
                return [4 /*yield*/, fileEnd($, file, 64000)];
            case 2:
                _b = (_o.sent()).replace(/\s+$/, '').split('\n').slice(-CHAT_TAIL).join('\n');
                return [3 /*break*/, 4];
            case 3:
                _b = '';
                _o.label = 4;
            case 4:
                raw = _b;
                if (!raw) return [3 /*break*/, 6];
                return [4 /*yield*/, knowKept($, true)];
            case 5:
                _o.sent();
                _o.label = 6;
            case 6:
                if (!raw) return [3 /*break*/, 8];
                return [4 /*yield*/, hiddenJson($, JSON.stringify(raw))];
            case 7:
                _c = _o.sent();
                return [3 /*break*/, 9];
            case 8:
                _c = JSON.stringify('');
                _o.label = 9;
            case 9:
                hidden = _c;
                lines = hidden === undefined ? ["(withheld: Codopus couldn't check them for saved keys)"] : [String(JSON.parse(hidden))];
                return [4 /*yield*/, nowOf($)];
            case 10:
                isLate = (_o.sent()) - run.at >= CHAT_COMMAND_MS;
                told.push("Your command \"".concat(run.description || cut(oneLine(run.command), 80), "\" ").concat(isLate ? 'was stopped at its 10-minute limit' : "ended (".concat(summary || status_1, ")"), ". Its last lines:\n").concat(lines.join('\n') || '(nothing printed)', "\nTell ").concat(who(), " from this; do not read its output file."));
                _o.label = 11;
            case 11:
                _i++;
                return [3 /*break*/, 1];
            case 12: return [2 /*return*/, told];
        }
    });
}); };
// ---- The notices with nothing new ----
// What the chat is given of a result: its short result alone where it begins with one (shortOf), else the whole, for the chat to
// tell in a few lines; each file it names given as a copy in the chat's folder, which the person's click opens (opening.tsx); and
// the file the whole result is kept in, once it is saved
var forChat = function ($_1, id_1, report_1) {
    var args_1 = [];
    for (var _i = 3; _i < arguments.length; _i++) {
        args_1[_i - 3] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, id_1, report_1], args_1, true), void 0, function ($, id, report, isAsking) {
        var short, given, saved, rest, pictures, documents, opened, text, _a, _b, files, _c, _d, _e, card, _f, _g;
        var _h;
        var _j;
        if (isAsking === void 0) { isAsking = false; }
        return __generator(this, function (_k) {
            switch (_k.label) {
                case 0:
                    short = shortOf(report);
                    given = (_j = short === null || short === void 0 ? void 0 : short.head) !== null && _j !== void 0 ? _j : report;
                    return [4 /*yield*/, ownReports($).catch(function () { return []; })];
                case 1:
                    saved = (_k.sent()).find(function (r) { return r.agent === id; });
                    rest = (short === null || short === void 0 ? void 0 : short.rest) && !pathsWritten(given).length ? short.rest : '';
                    return [4 /*yield*/, picturesNamed($, report).catch(function () { return []; })
                        // The documents it names, sent as file cards, whose paths, as the pictures', are left out of what the chat passes on (withoutSent)
                    ];
                case 2:
                    pictures = _k.sent();
                    return [4 /*yield*/, documentsNamed($, given).catch(function () { return []; })];
                case 3:
                    documents = (_k.sent()).filter(function (one) { return !pictures.includes(one); });
                    return [4 /*yield*/, withOpenables($, given).catch(function () { return given; })];
                case 4:
                    opened = _k.sent();
                    _a = withoutSent;
                    _b = [opened];
                    return [4 /*yield*/, withOriginals($, __spreadArray(__spreadArray([], pictures, true), documents, true)).catch(function () { return __spreadArray(__spreadArray([], pictures, true), documents, true); })];
                case 5:
                    text = _a.apply(void 0, _b.concat([_k.sent()]));
                    _c = [[]];
                    _d = Set.bind;
                    _e = [[]];
                    return [4 /*yield*/, openablesOf($, rest).catch(function () { return new Map(); })];
                case 6:
                    files = __spreadArray.apply(void 0, _c.concat([new (_d.apply(Set, [void 0, __spreadArray.apply(void 0, [__spreadArray.apply(void 0, _e.concat([(_k.sent()).values(), true])), pathsWritten(rest).map(function (one) { return one.path; }).filter(function (path) { return isWithin(path, cwd); }), true])]))(), true])).filter(function (one) { return !pictures.includes(one); }).slice(0, 5);
                    return [4 /*yield*/, read($, todos)];
                case 7:
                    card = (_k.sent()).find(function (one) { return one.id === id; });
                    _h = { text: text, files: files, pictures: pictures, documents: documents, isShort: Boolean(short), kept: saved ? "".concat(reportPath(saved), "/report.md") : '' };
                    _f = isAsking && Boolean(card === null || card === void 0 ? void 0 : card.ask);
                    if (!_f) return [3 /*break*/, 10];
                    _g = card;
                    if (!_g) return [3 /*break*/, 9];
                    return [4 /*yield*/, isWaitSaid($, card)];
                case 8:
                    _g = (_k.sent());
                    _k.label = 9;
                case 9:
                    _f = !(_g);
                    _k.label = 10;
                case 10: return [2 /*return*/, (_h.isAsking = _f, _h)];
            }
        });
    });
};
// The reports Codopus took at a task's hand-back that the chat has not been given, for the tasks a notice names (or all), each
// once: marked given, so a later notice of the same end repeats nothing (quietNotices). `plain`: the chat's reply to them when each
// is a short result with no file or picture to send, which is passed on as it came: Codopus gives it itself, with no model, at once, and the
// line for the question it leaves under it (30 Nov: the question stood on the card well before the chat's model had retold it).
// `isSent`: for Codopus's own line (resultSoon), whose turn marks them given; a line on its way holds its results (resultsOnWay)
var reportsFor = function ($_1, ids_1) {
    var args_1 = [];
    for (var _i = 2; _i < arguments.length; _i++) {
        args_1[_i - 2] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, ids_1], args_1, true), void 0, function ($, ids, isSent) {
        var held, given, reports, plain;
        if (isSent === void 0) { isSent = false; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    held = linesHeld();
                    return [4 /*yield*/, read($, todos)];
                case 1:
                    given = (_a.sent()).filter(function (one) { return one.reportForChat !== undefined && (!ids || ids.includes(one.id)) && !held.has(one.id); });
                    if (!given.length)
                        return [2 /*return*/, { texts: [], plain: '', ids: [] }];
                    if (!!isSent) return [3 /*break*/, 3];
                    return [4 /*yield*/, resultsTaken($, given.map(function (one) { return one.id; }), ids ? 'with the notice of the end' : 'with the next message')
                        // (each kept, so the chat's reply that passes it on is drawn in its task's box: colours.tsx)
                    ];
                case 2:
                    _a.sent();
                    _a.label = 3;
                case 3: return [4 /*yield*/, Promise.all(given.map(function (one) { var _a; return forChat($, one.id, (_a = one.reportForChat) !== null && _a !== void 0 ? _a : '', true); }))];
                case 4:
                    reports = _a.sent();
                    given.forEach(function (one, n) { var _a, _b; return resultGiven(one.id, (_b = (_a = reports[n]) === null || _a === void 0 ? void 0 : _a.text) !== null && _b !== void 0 ? _b : ''); });
                    plain = reports.every(function (one) { return one.isShort && !one.files.length && !one.pictures.length && !one.documents.length; }) ? RESULTS_SAID(given.map(function (one, n) { var _a, _b, _c; return ({ text: (_b = (_a = reports[n]) === null || _a === void 0 ? void 0 : _a.text) !== null && _b !== void 0 ? _b : '', asks: ((_c = reports[n]) === null || _c === void 0 ? void 0 : _c.isAsking) ? titleOf(one) : '' }); })) : '';
                    return [2 /*return*/, { texts: given.map(function (one, n) { var _a, _b; return named(REPORT_FOR_CHAT(titleOf(one), one.id, (_b = (_a = reports[n]) === null || _a === void 0 ? void 0 : _a.text) !== null && _b !== void 0 ? _b : '', reports[n])); }), plain: plain, ids: given.map(function (one) { return one.id; }) }];
            }
        });
    });
};
var resultsTaken = function ($, ids, how) { return __awaiter(_this, void 0, void 0, function () {
    var taken;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, read($, todos)];
            case 1:
                taken = (_a.sent()).filter(function (one) { return one.reportForChat !== undefined && ids.includes(one.id); }).map(function (one) { return one.id; });
                if (!taken.length)
                    return [2 /*return*/];
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (taken.includes(one.id) ? __assign(__assign({}, one), { reportForChat: undefined, reportGiven: true }) : one); }); })];
            case 2:
                _a.sent();
                return [4 /*yield*/, log($, "gave the chat the report".concat(taken.length === 1 ? '' : 's', " of ").concat(taken.join(', '), " ").concat(how))];
            case 3:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// A result marked given that this chat's transcript shows no turn carried is given again, once a load (resultMarks)
var isUnsaidRead = false;
var resultsUnsaid = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var now, marks, _a, r, _b, _c, _d, _e, _f, unsaid;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                if (isUnsaidRead || !dir || isOff)
                    return [2 /*return*/];
                isUnsaidRead = true;
                return [4 /*yield*/, nowOf($)];
            case 1:
                now = _g.sent();
                _a = resultMarks;
                return [4 /*yield*/, read($, todos)];
            case 2:
                marks = _a.apply(void 0, [(_g.sent()).filter(function (one) { var _a; return !one.parentId && !one.chat && !one.chatWas && one.reportGiven && one.answer && one.status === 'done' && now - ((_a = one.reportAt) !== null && _a !== void 0 ? _a : 0) < 86400000; })]);
                if (!marks.length)
                    return [2 /*return*/];
                _b = runOn;
                _c = [$];
                _d = [__spreadArray(['/usr/bin/grep', '-oF'], marks.flatMap(function (one) { return __spreadArray(['-e', one.handed], (one.said ? ['-e', one.said] : []), true); }), true)];
                _e = transcriptOf;
                _f = [$];
                return [4 /*yield*/, read($, me)];
            case 3: return [4 /*yield*/, _e.apply(void 0, _f.concat([(_g.sent()).id]))];
            case 4: return [4 /*yield*/, _b.apply(void 0, _c.concat([__spreadArray.apply(void 0, _d.concat([[_g.sent()], false])), { timeoutMs: 20000 }])).catch(function () { return undefined; })];
            case 5:
                r = _g.sent();
                unsaid = r && r.exitCode <= 1 ? resultsNotIn(marks, r.stdout) : [];
                if (!unsaid.length)
                    return [2 /*return*/];
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (unsaid.includes(one.id) ? __assign(__assign({}, one), { reportForChat: one.answer, reportGiven: undefined }) : one); }); })];
            case 6:
                _g.sent();
                return [4 /*yield*/, log($, "the chat never said the results of ".concat(unsaid.join(', '), ": given again"))];
            case 7:
                _g.sent();
                return [2 /*return*/];
        }
    });
}); };
// The parts of their results tasks handed in while at work that the chat has not been given, each once, the oldest first: only
// those a card still holds from before parts stopped going to the chat (tools.tsx, the report tool)
var partsFor = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var given, parts;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, read($, todos)];
            case 1:
                given = (_a.sent()).filter(function (one) { var _a; return (_a = one.partsForChat) === null || _a === void 0 ? void 0 : _a.length; });
                if (!given.length)
                    return [2 /*return*/, []];
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (given.some(function (g) { return g.id === one.id; }) ? __assign(__assign({}, one), { partsForChat: undefined }) : one); }); })];
            case 2:
                _a.sent();
                return [4 /*yield*/, log($, "gave the chat the parts of the results of ".concat(given.map(function (one) { return one.id; }).join(', ')))];
            case 3:
                _a.sent();
                return [4 /*yield*/, Promise.all(given.map(function (one) { var _a; return Promise.all(((_a = one.partsForChat) !== null && _a !== void 0 ? _a : []).map(function (part) { return forChat($, one.id, part); })); }))];
            case 4:
                parts = _a.sent();
                given.forEach(function (one, n) { var _a; return ((_a = parts[n]) !== null && _a !== void 0 ? _a : []).forEach(function (part) { return resultGiven(one.id, part.text, true); }); });
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { var _a, _b; var n = given.findIndex(function (g) { return g.id === one.id; }); return n < 0 ? one : __assign(__assign({}, one), { partsGiven: __spreadArray(__spreadArray([], ((_a = one.partsGiven) !== null && _a !== void 0 ? _a : []), true), ((_b = parts[n]) !== null && _b !== void 0 ? _b : []).map(function (part) { return part.text.slice(0, 20000); }), true).slice(-3) }); }); })];
            case 5:
                _a.sent();
                return [2 /*return*/, given.flatMap(function (one, n) { var _a; return ((_a = parts[n]) !== null && _a !== void 0 ? _a : []).map(function (part) { return named(PART_FOR_CHAT(titleOf(one), one.id, part.text, part)); }); })];
        }
    });
}); };
// Such a prompt is let in and its turn answered with no model (workHooks' turn.step): Claude Code shows every prompt a hook drops
// as a warning card, "Prompt dropped by a hook" (2.1.325), and asks the model again after an answer with no visible text ("Your
// previous response had no visible output"). Its own line for a turn with nothing to say ends the turn; it counts that line as no
// answer (the turn's result is empty)
var NO_ANSWER = 'No response requested.';
// A line Codopus writes in a card's log: what became of something the person pressed there. It is Codopus's, never the task's
// own: the card's line beside the dots says only what the task wrote itself (19 Nov: "Your command ended after 20s" stood there
// in place of what the task was doing)
var stepLine = function ($, id, text) { return __awaiter(_this, void 0, void 0, function () {
    var at;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                at = _a.sent();
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (card) { return (card.id === id ? __assign(__assign({}, card), { entries: __spreadArray(__spreadArray([], card.entries, true), [{ at: at, kind: 'event', text: text }], false).slice(-ENTRIES_KEPT) }) : card); }); })];
            case 2:
                _a.sent();
                redraw($);
                return [2 /*return*/];
        }
    });
}); };
// A line the task wrote itself, with its note tool: where it stands, or what it decided
var isOwnEntry = function (entry) { return entry.kind === 'note' || entry.kind === 'decision'; };
var ownNote = function (one) { return __spreadArray([], one.entries, true).reverse().find(function (entry) { return isOwnEntry(entry) && entry.text; }); };
