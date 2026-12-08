// The chat's process and its ledger: every task of the chat is written to disk as it changes, so a task found at work after the
// process was replaced (the app quit, restarted or dropped the chat) is known to have been cut off, and carried on from what was
// written; and the watcher that brings Codopus back should Claude switch it off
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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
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
// ---- The ledger: every task of this chat, on disk, as it changes ----
// ledger/<chat>.json: the chat (its folder, its process, its link) and each of its tasks a person may still look at, whole: at work,
// waiting, delivered, stopped, failed or cut off, until dismissed or marked done, with its helpers at work. ledger/<chat>/<task>.brief.md
// holds the instructions a task was started with, and <task>.carry.md what a fresh task is told to carry it on. Written on every change
// of the cards (changeTodos), one write at a time, the file whole under another name and then moved, so a quit or a crash mid-write
// leaves the last whole one. keep/<chat>.json, which kept only the ids, titles and process, is read once for a chat that has no ledger
var LEDGER_DIR = 'ledger';
var ledgerFile = function (chat) { return "".concat(dir, "/").concat(LEDGER_DIR, "/").concat(chat, ".json"); };
var ledgerPart = function (chat, task, kind) { return "".concat(dir, "/").concat(LEDGER_DIR, "/").concat(chat, "/").concat(task, ".").concat(kind, ".md"); };
var keepFile = function (id, kind) {
    if (kind === void 0) { kind = 'json'; }
    return "".concat(dir, "/keep/").concat(id, ".").concat(kind);
};
// What a card is kept with: all but what moves at every step and what a load reads afresh (its commands and their output)
var LEDGER_ENTRIES = 30;
// What it made is kept too, its changed files cut to the first few (the card draws their count, and Details lists them afresh): left out,
// a load drew each card without it and then added them one card at a time as each was listed again, so the panel came together
// bit by bit over seconds (6 Dec)
var LEDGER_MADE_FILES = 8;
var ledgerCard = function (one) {
    var _a;
    var _running = one.running, _bg = one.bg, _seen = one.seenJobs, _runs = one.endedRuns, _new = one.newAt, _stuck = one.stuckAt, _told = one.stuckTold, _quiet = one.quiet, _owes = one.owes, _steps = one.steps, _tokens = one.tokens, made = one.made, kept = __rest(one, ["running", "bg", "seenJobs", "endedRuns", "newAt", "stuckAt", "stuckTold", "quiet", "owes", "steps", "tokens", "made"]);
    var madeKept = made && (made.made.length || made.code) ? __assign(__assign({}, made), (made.code ? { code: __assign(__assign({}, made.code), { files: (_a = made.code.files) === null || _a === void 0 ? void 0 : _a.slice(0, LEDGER_MADE_FILES) }) } : {})) : undefined;
    return __assign(__assign(__assign({}, kept), (madeKept ? { made: madeKept } : {})), { tokens: 0, entries: one.entries.slice(-LEDGER_ENTRIES), answer: one.answer.slice(0, 4000) });
};
// The tasks the ledger holds: each one the panel still shows, and the helpers at work under them
var ledgerTasks = function (list) {
    var tops = list.filter(function (one) { return !one.chat && !one.parentId && (one.status === 'working' || !one.closedAt) && (one.status === 'working' || one.up); });
    var ids = new Set(tops.map(function (one) { return one.id; }));
    return __spreadArray(__spreadArray([], tops, true), list.filter(function (one) { return !one.chat && one.parentId && one.status === 'working' && ids.has(topOf(list, one.id)); }), true);
};
// The chat's own process, which runs the mod's commands: a load in the same process is a reload of the mod, which ends nothing.
// On Windows the engine is a Windows process, which the $PPID of Git's shells never names (it is the number of an MSYS process, or
// 1 for one Windows started), so the parent of a PowerShell the engine starts names it
var enginePid = '';
var pidOfEngine = function ($) { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
    switch (_c.label) {
        case 0: return [4 /*yield*/, runOn($, isWindows ? __spreadArray(__spreadArray([], POWERSHELL, true), ["(Get-CimInstance Win32_Process -Filter ('ProcessId=' + $PID)).ParentProcessId"], false) : ['/bin/sh', '-c', 'echo $PPID'], { timeoutMs: 15000 }).catch(function () { return undefined; })];
        case 1: return [2 /*return*/, ((_b = (_a = (_c.sent())) === null || _a === void 0 ? void 0 : _a.stdout) !== null && _b !== void 0 ? _b : '').trim()
            // ---- Windows' own processes ----
            // On Windows the engine and every program a command starts (node, a browser, Claude itself) are Windows processes, which Git's ps,
            // kill and /proc never see: whether one runs is asked of Windows' own tasklist, and what each runs of PowerShell, one call for all
        ];
    }
}); }); };
// ---- Windows' own processes ----
// On Windows the engine and every program a command starts (node, a browser, Claude itself) are Windows processes, which Git's ps,
// kill and /proc never see: whether one runs is asked of Windows' own tasklist, and what each runs of PowerShell, one call for all
var POWERSHELL = ['powershell.exe', '-NoProfile', '-NonInteractive', '-Command'];
// The numbers of every process that runs, or undefined when tasklist does not answer (then none is taken for gone)
var windowsAlive = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var r;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, runOn($, ['tasklist.exe', '/FO', 'CSV', '/NH'], { timeoutMs: 15000 }).catch(function () { return undefined; })];
            case 1:
                r = _a.sent();
                if (!r || r.exitCode !== 0)
                    return [2 /*return*/, undefined];
                return [2 /*return*/, new Set(r.stdout.split(/\r?\n/).flatMap(function (line) { var _a, _b; return (_b = (_a = /^"[^"]*","(\d+)"/.exec(line)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : []; }))];
        }
    });
}); };
// A command started on its own, to outlive the chat: on Windows by PowerShell's Start-Process, as Git's bash in a hidden window,
// which no pipe of the engine's reaches, so the start returns at once and nothing waits for it. The shell line comes in an
// environment value, with its words quoted in it, so nothing of it passes through Windows' quoting of a command line; the line
// Start-Process is given holds no double quote of the caller's. It starts in the profile, not the chat's folder: Windows lets no
// folder a process works in be removed, and the watcher outlives the chat by minutes, which would keep a worktree from going
var startOnWindows = function ($, script, words) { return __awaiter(_this, void 0, void 0, function () {
    var line, start;
    return __generator(this, function (_a) {
        if (!gitBash)
            return [2 /*return*/, { exitCode: 1, stderr: "Git for Windows' bash was not found" }];
        line = "unset IFS; set +f; set -- ".concat(words.map(zshQuoted).join(' '), "; ").concat(script);
        start = "Start-Process -WindowStyle Hidden -FilePath $env:CODOPUS_BASH -ArgumentList ('-c ' + [char]34 + 'set -f; IFS=; eval $CODOPUS_RUN' + [char]34)";
        return [2 /*return*/, runOn($, __spreadArray(__spreadArray([], POWERSHELL, true), [start], false), __assign(__assign({ timeoutMs: 30000 }, (windowsHome ? { cwd: windowsHome } : {})), { env: { CODOPUS_BASH: gitBash, CODOPUS_RUN: line } })).catch(function (err) { return ({ exitCode: -1, stderr: String(err) }); })];
    });
}); };
// Written only once this load has read what the last process left (noteClosed), so a load never writes over it before it is read
var isLedgerRead = false;
var ledgerSign = '';
// The chat whose ledger folder this load has made
var ledgerMade = '';
var saveLedger = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, _a, id, title, list_1, agents_1, tasks, body, sign, path, ledger, _b, r;
    var _c;
    var _this = this;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                ranFrom = runFrom();
                _d.label = 1;
            case 1:
                _d.trys.push([1, , 11, 12]);
                return [4 /*yield*/, read($, me)];
            case 2:
                _a = _d.sent(), id = _a.id, title = _a.title;
                if (!id || !dir || !isLedgerRead || !SAFE_CHAT.test(id))
                    return [2 /*return*/];
                return [4 /*yield*/, ownCards($)];
            case 3:
                list_1 = _d.sent();
                return [4 /*yield*/, agentsFolder($, id)];
            case 4:
                agents_1 = _d.sent();
                return [4 /*yield*/, Promise.all(ledgerTasks(list_1).map(function (one) { return __awaiter(_this, void 0, void 0, function () {
                        var _a, _b;
                        var _c;
                        var _d, _e;
                        return __generator(this, function (_f) {
                            switch (_f.label) {
                                case 0:
                                    _c = { id: one.id, title: titleOf(one), state: stageOf(list_1, one), note: (_e = (_d = ownNote(one)) === null || _d === void 0 ? void 0 : _d.text) !== null && _e !== void 0 ? _e : '' };
                                    _a = "".concat;
                                    if (!one.chatWas) return [3 /*break*/, 2];
                                    return [4 /*yield*/, agentsFolder($, one.chatWas)];
                                case 1:
                                    _b = _f.sent();
                                    return [3 /*break*/, 3];
                                case 2:
                                    _b = agents_1;
                                    _f.label = 3;
                                case 3: return [2 /*return*/, (_c.transcript = _a.apply("", [_b, "/agent-"]).concat(one.id, ".jsonl"), _c.card = ledgerCard(one), _c)];
                            }
                        });
                    }); }))];
            case 5:
                tasks = _d.sent();
                body = __assign(__assign(__assign({ chat: id, title: title, folder: cwd, pid: enginePid }, (chatFrom ? { from: chatFrom } : {})), (myLink ? { link: myLink } : {})), { tasks: tasks });
                sign = JSON.stringify(body);
                if (sign === ledgerSign)
                    return [2 /*return*/];
                path = ledgerFile(id);
                _b = [__assign({}, body)];
                _c = {};
                return [4 /*yield*/, nowOf($)];
            case 6:
                ledger = __assign.apply(void 0, _b.concat([(_c.savedAt = _d.sent(), _c)]));
                if (!(ledgerMade !== id)) return [3 /*break*/, 8];
                return [4 /*yield*/, runOn($, ['mkdir', '-p', "".concat(dir, "/").concat(LEDGER_DIR, "/").concat(id)])];
            case 7:
                (_d.sent(), (ledgerMade = id));
                _d.label = 8;
            case 8: return [4 /*yield*/, $.fs.write("".concat(path, ".part"), JSON.stringify(ledger, null, 1))];
            case 9:
                _d.sent();
                return [4 /*yield*/, runOn($, ['mv', '-f', "".concat(path, ".part"), path])];
            case 10:
                r = _d.sent();
                if (r.exitCode !== 0)
                    throw new Error("ledger not moved into place: ".concat(r.stderr.slice(0, 200)));
                ledgerSign = sign;
                void plansFollow($, id, tasks).catch(function (err) { return log($, "plans not followed: ".concat(String(err))); });
                return [3 /*break*/, 12];
            case 11:
                runTo('saveLedger', ranFrom);
                return [7 /*endfinally*/];
            case 12: return [2 /*return*/];
        }
    });
}); };
// One write at a time; a change made while one is written is written after it
// and at most one every LEDGER_GAP: the list changes at every call of every task, and each save builds the whole ledger to see
// whether it differs (27 Nov: as costly as the change itself). A change that comes sooner is saved when the gap is over, so a quit
// or a crash loses at most that long
var LEDGER_GAP = 5000;
var isLedgerBusy = false;
var isLedgerDue = false;
var ledgerAt = 0;
var saveLedgerSoon = function ($) {
    if (isLedgerBusy)
        return void (isLedgerDue = true);
    isLedgerBusy = true;
    void (function () { return __awaiter(_this, void 0, void 0, function () {
        var _loop_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, , 5, 6]);
                    _loop_1 = function () {
                        var wait;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    wait = isTimed ? ledgerAt + LEDGER_GAP - Date.now() : 0;
                                    if (!(wait > 0)) return [3 /*break*/, 2];
                                    return [4 /*yield*/, new Promise(function (done) { return void $.clock.after(wait, done); })];
                                case 1:
                                    _b.sent();
                                    _b.label = 2;
                                case 2:
                                    isLedgerDue = false;
                                    ledgerAt = Date.now();
                                    return [4 /*yield*/, saveLedger($).catch(function (err) { return log($, "ledger not written: ".concat(String(err))); })];
                                case 3:
                                    _b.sent();
                                    return [2 /*return*/];
                            }
                        });
                    };
                    _a.label = 1;
                case 1: return [5 /*yield**/, _loop_1()];
                case 2:
                    _a.sent();
                    _a.label = 3;
                case 3:
                    if (isLedgerDue) return [3 /*break*/, 1];
                    _a.label = 4;
                case 4: return [3 /*break*/, 6];
                case 5:
                    isLedgerBusy = false;
                    return [7 /*endfinally*/];
                case 6: return [2 /*return*/];
            }
        });
    }); })();
};
var saveKeep = function ($) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
    return [2 /*return*/, saveLedger($)];
}); }); };
var parsedOr = function (text, or) {
    try {
        return text ? JSON.parse(text) : or;
    }
    catch (_a) {
        return or;
    }
};
var isTaskId = function (one) { return typeof one === 'string' && /^[\w-]{1,80}$/.test(one); };
var isKeptCard = function (one) {
    var card = one;
    return Boolean(card) && isTaskId(card === null || card === void 0 ? void 0 : card.id) && typeof (card === null || card === void 0 ? void 0 : card.title) === 'string' && Array.isArray(card === null || card === void 0 ? void 0 : card.items) && Array.isArray(card === null || card === void 0 ? void 0 : card.entries) && typeof (card === null || card === void 0 ? void 0 : card.status) === 'string';
};
// The cards a ledger holds, read as cards; an older chat's keep file gives each task at work its title alone
var keptCards = function (text, now) {
    var _a;
    var was = parsedOr(text, {});
    var pid = typeof was.pid === 'string' ? was.pid : '';
    var savedAt = Number((_a = was.savedAt) !== null && _a !== void 0 ? _a : was.at) || 0;
    if (Array.isArray(was.tasks))
        return { pid: pid, savedAt: savedAt, cards: was.tasks.map(function (one) { return one === null || one === void 0 ? void 0 : one.card; }).filter(isKeptCard) };
    var titles = Object.entries(was.titles && typeof was.titles === 'object' ? was.titles : {}).filter(function (pair) { return isTaskId(pair[0]) && typeof pair[1] === 'string'; });
    return { pid: pid, savedAt: savedAt, cards: titles.map(function (_a) {
            var id = _a[0], title = _a[1];
            return started(id, '', title, '', now);
        }) };
};
// A task the app's close cut off: its run is gone, and its card says so until the person carries it on or dismisses it. What it
// asked the person stays on it, and an answer carries it on (toEnded)
var QUIT_WINDOW = 60000;
var cutOff = function (one, now) { return (__assign(__assign({}, ended(one, 'failed', now)), { why: WHY_APP_CLOSED, running: undefined })); };
var isInterrupted = function (one) { return one.status === 'failed' && (one.why === WHY_APP_CLOSED || one.why === WHY_UNREACHABLE); };
// A task that only waited on its own question lost nothing with its run: it stays Waiting, its question and buttons on it, and the
// answer starts the same task again (4 Dec, the person, of one shown Interrupted: "confusing and wrong")
var isAsking = function (one) { return Boolean(one.ask) && !isActingOnReply(one); };
var stillAsks = function (one) { return (__assign(__assign({}, one), { status: 'working', endedAt: 0, stoppedUnasked: undefined, bg: undefined, running: undefined })); };
// A task that can no longer be reached: no run of this process is behind its card, and Claude Code can't start it again, as its
// record is in the chat a rewind came from (27 Nov: a card brought over by a rewind, written to on its card, sat at Working for
// hours while every message to it stayed "Not read yet", and the chat said each answer "could not reach that task"). Its card ends
// Interrupted and says it can't be reached, with Carry on and its last result kept, up among the cards until the person dismisses it,
// one that had already handed in its result too: only the person's press puts a card under Done (6 Dec, the person: "done should be
// just when I click done"). What the person wrote to it that it never read is marked so, and goes to the chat
var lostEntry = function (entry) {
    var _ = entry.isUnread, rest = __rest(entry, ["isUnread"]);
    return __assign(__assign({}, rest), { isLost: true });
};
var unreachable = function (one, now) { return (__assign(__assign({}, ended(one, 'failed', now)), { why: WHY_UNREACHABLE, running: undefined, entries: one.entries.map(function (entry) { return (entry.kind === 'steer' && entry.isUnread ? lostEntry(entry) : entry); }) })); };
// (`said`: words of an answer that did not reach it, beside those its card holds as unread; false for a card already ended so)
var cutUnreachable = function ($_1, id_1) {
    var args_1 = [];
    for (var _i = 2; _i < arguments.length; _i++) {
        args_1[_i - 2] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, id_1], args_1, true), void 0, function ($, id, said) {
        var now, lost, title, words;
        if (said === void 0) { said = []; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, nowOf($)];
                case 1:
                    now = _a.sent();
                    lost = [];
                    title = '';
                    return [4 /*yield*/, changeTodos($, function (list) {
                            return ((lost = []), (title = ''), list).map(function (one) {
                                if (one.id !== id || one.chat || one.parentId || isInterrupted(one))
                                    return one;
                                lost = one.entries.filter(function (entry) { return entry.kind === 'steer' && entry.isUnread; }).map(function (entry) { return entry.text; });
                                title = titleOf(one);
                                return unreachable(one, now);
                            });
                        })];
                case 2:
                    _a.sent();
                    if (!title)
                        return [2 /*return*/, false];
                    return [4 /*yield*/, log($, "task ".concat(id, " can't be reached any more: no run of this chat's is behind it, and it can't be started again"))];
                case 3:
                    _a.sent();
                    words = __spreadArray([], new Set(__spreadArray(__spreadArray([], lost, true), said, true).map(function (text) { return text.trim(); }).filter(Boolean)), true);
                    if (!words.length) return [3 /*break*/, 5];
                    $.ui.log(LOST_FOR_YOU(title));
                    return [4 /*yield*/, tellChat($, named(LOST_FOR_CHAT(title, words)))];
                case 4:
                    _a.sent();
                    _a.label = 5;
                case 5:
                    redraw($);
                    return [2 /*return*/, true];
            }
        });
    });
};
// As the chat starts: a command lasts only while the app is open, so what was at work when the chat's process was replaced ended
// with it. Its card comes back from the ledger, whole, as cut off, and Codopus carries it on by itself, as Carry on does, from the
// end of the chat's next turn (sendWakes): on 7 Dec Claude Code exited on a message line it could not read, a message with a
// picture, and the person pressed Carry on six times. One carried on so that is cut off again within AUTO_AGAIN, as work that takes
// the chat down with it would be, waits for the person's Carry on; so does one a rewind brought over (chatWas). One that waited on
// its question waits still (isAsking).
// What Claude Code itself runs again in the new process is at work, and what had ended stays as it ended: a task the person or the
// chat stopped stays stopped
var AUTO_AGAIN = 30 * 60000;
// What waits to be carried on so: from inside the hook at the end of the chat's turn (carrySelf, chat.tsx), as an answer is sent,
// never while the chat starts, where carrying one on ended the whole test process
var carryLater = [];
var carrySelf = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var ids, _i, ids_1, one;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                ids = carryLater.splice(0);
                _i = 0, ids_1 = ids;
                _a.label = 1;
            case 1:
                if (!(_i < ids_1.length)) return [3 /*break*/, 4];
                one = ids_1[_i];
                return [4 /*yield*/, carryOn($, one, '', true)];
            case 2:
                _a.sent();
                _a.label = 3;
            case 3:
                _i++;
                return [3 /*break*/, 1];
            case 4:
                if (!ids.length) return [3 /*break*/, 6];
                return [4 /*yield*/, log($, "carried on by itself: ".concat(ids.join(', ')))];
            case 5:
                _a.sent();
                _a.label = 6;
            case 6: return [2 /*return*/];
        }
    });
}); };
var noteClosed = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var now_1, ledger, _a, _b, wasPid, kept_1, savedAt, _c, _d, endedThen, _e, lastAt_1, isQuitStop_1, live_1, isLive_1, closed_1, again_1, held_1, isAgain_1, cut_1;
    var _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                ledgerSign = '';
                if (!dir)
                    return [2 /*return*/, void (isLedgerRead = true)];
                _g.label = 1;
            case 1:
                _g.trys.push([1, , 18, 19]);
                return [4 /*yield*/, pidOfEngine($)];
            case 2:
                enginePid = _g.sent();
                return [4 /*yield*/, nowOf($)];
            case 3:
                now_1 = _g.sent();
                if (!SAFE_CHAT.test(id)) return [3 /*break*/, 5];
                return [4 /*yield*/, readOr($, ledgerFile(id))];
            case 4:
                _a = _g.sent();
                return [3 /*break*/, 6];
            case 5:
                _a = '';
                _g.label = 6;
            case 6:
                ledger = _a;
                _c = keptCards;
                _d = ledger;
                if (_d) return [3 /*break*/, 8];
                return [4 /*yield*/, readOr($, keepFile(id))];
            case 7:
                _d = (_g.sent());
                _g.label = 8;
            case 8:
                _b = _c.apply(void 0, [_d, now_1]), wasPid = _b.pid, kept_1 = _b.cards, savedAt = _b.savedAt;
                if (!/^\d+$/.test(wasPid) || !/^\d+$/.test(enginePid) || wasPid === enginePid)
                    return [2 /*return*/];
                _e = Number;
                return [4 /*yield*/, readOr($, keepFile(id, 'ended'))];
            case 9:
                endedThen = _e.apply(void 0, [(_f = (_g.sent()).split('\t')[1]) !== null && _f !== void 0 ? _f : 0]) * 1000;
                lastAt_1 = Math.max(savedAt, endedThen);
                isQuitStop_1 = function (one) { return one.status === 'stopped' && Boolean(one.stoppedUnasked) && !one.byYou && !hasReport(one) && lastAt_1 > 0 && one.endedAt >= lastAt_1 - QUIT_WINDOW; };
                return [4 /*yield*/, $.agent.list().catch(function () { return []; })];
            case 10:
                live_1 = _g.sent();
                isLive_1 = function (one) { return live_1.some(function (agent) { return agent.id === one && WORKING.includes(agent.status); }); };
                closed_1 = [];
                again_1 = [];
                held_1 = [];
                isAgain_1 = function (one) { return !one.parentId && !one.chatWas && !(one.carriedSelf && now_1 - one.carriedSelf < AUTO_AGAIN); };
                cut_1 = function (one) {
                    closed_1.push(one.id);
                    if (!one.parentId)
                        (isAgain_1(one) ? again_1 : held_1).push(one.id);
                    return __assign(__assign({}, cutOff(one, now_1)), (isAgain_1(one) ? { carriedSelf: now_1 } : {}));
                };
                return [4 /*yield*/, changeTodos($, function (list) {
                        closed_1.length = again_1.length = held_1.length = 0;
                        var known = new Set(list.map(function (one) { return one.id; }));
                        // (a card the new process does not have comes back as the ledger kept it, with what a load reads afresh left out)
                        var added = kept_1.filter(function (one) { return !known.has(one.id); }).map(function (one) { return (__assign(__assign({}, one), { bg: undefined, running: undefined, stuckAt: undefined })); });
                        return capped(__spreadArray(__spreadArray([], list, true), added, true)).map(function (one) { return (one.chat || !(one.status === 'working' || isQuitStop_1(one)) || isLive_1(one.id) ? one : isAsking(one) ? stillAsks(one) : cut_1(one)); });
                    })];
            case 11:
                _g.sent();
                if (!closed_1.length) return [3 /*break*/, 13];
                return [4 /*yield*/, log($, "the chat's process was replaced (".concat(wasPid, " to ").concat(enginePid, ") while work was at work: ").concat(closed_1.join(', '), " ended with it"))];
            case 12:
                _g.sent();
                _g.label = 13;
            case 13:
                if (!held_1.length) return [3 /*break*/, 15];
                return [4 /*yield*/, log($, "left for the person's Carry on: ".concat(held_1.join(', '), " (cut off again within ").concat(AUTO_AGAIN / 60000, " minutes of being carried on, or from a rewind)"))];
            case 14:
                _g.sent();
                _g.label = 15;
            case 15:
                carryLater.push.apply(carryLater, again_1.filter(function (one) { return !carryLater.includes(one); }));
                if (!again_1.length) return [3 /*break*/, 17];
                return [4 /*yield*/, log($, "to carry on by itself from the end of the chat's next turn: ".concat(again_1.join(', ')))];
            case 16:
                _g.sent();
                _g.label = 17;
            case 17: return [3 /*break*/, 19];
            case 18:
                isLedgerRead = true;
                return [7 /*endfinally*/];
            case 19: return [2 /*return*/];
        }
    });
}); };
// ---- A rewind: the chat goes on under a new id ----
// The app's rewind starts the chat again as a copy under a new id (Claude Code's --resume <old> --fork-session), and what Codopus
// keeps by the chat's id stayed under the old one: on 27 Nov a rewound chat showed none of its cards. Claude Code names the chat a
// copy came from in a derived-from line at the top of its transcript. A copy of a chat no longer running takes over, once, all a
// restart finds: its ledger (tasks then at work cut off, with Carry on), its finished cards, the tasks' instructions, the person's
// words and its helpers' records. A card brought over keeps the chat whose folder holds its transcript (chatWas)
var chatFrom = '';
var fromFile = function (id) { return keepFile(id, 'from'); };
var transcriptOf = function ($, id) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
    switch (_b.label) {
        case 0:
            _a = "".concat;
            return [4 /*yield*/, configDir($)];
        case 1: return [2 /*return*/, _a.apply("", [_b.sent(), "/projects/"]).concat(cwd.replace(/[^a-zA-Z0-9]/g, '-'), "/").concat(id, ".jsonl")
            // The chat a transcript's head says it was copied from, the nearest of those it names; '' for none
        ];
    }
}); }); };
// The chat a transcript's head says it was copied from, the nearest of those it names; '' for none
var derivedFrom = function (head, id) {
    var _a, _b;
    var from = '';
    for (var _i = 0, _c = head.split('\n'); _i < _c.length; _i++) {
        var row = _c[_i];
        if (!row.includes('"derived-from"'))
            continue;
        var o = parsedOr(row, {});
        if (o.type !== 'derived-from' || !Array.isArray(o.sessions))
            continue;
        var before = o.sessions.filter(function (one) { return typeof (one === null || one === void 0 ? void 0 : one.id) === 'string' && SAFE_CHAT.test(one.id) && one.id !== id && one.via !== 'background'; });
        from = String((_b = (_a = before.at(-1)) === null || _a === void 0 ? void 0 : _a.id) !== null && _b !== void 0 ? _b : from);
    }
    return from;
};
// Looked at as the chat loads, and again while its transcript has no message yet: the app starts the copy as it writes it
var FROM_LOOKS = 12;
var FROM_EVERY = 5000;
var lookRewound = function ($_1, id_1) {
    var args_1 = [];
    for (var _i = 2; _i < arguments.length; _i++) {
        args_1[_i - 2] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, id_1], args_1, true), void 0, function ($, id, looks) {
        var _a, done, head, _b, _c, _d, from;
        var _e, _f;
        if (looks === void 0) { looks = 0; }
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0:
                    _a = !dir || !SAFE_CHAT.test(id);
                    if (_a) return [3 /*break*/, 2];
                    return [4 /*yield*/, read($, me)];
                case 1:
                    _a = (_g.sent()).id !== id;
                    _g.label = 2;
                case 2:
                    if (_a)
                        return [2 /*return*/];
                    return [4 /*yield*/, readOr($, fromFile(id))];
                case 3:
                    done = (_g.sent()).trim();
                    if (SAFE_CHAT.test(done))
                        return [2 /*return*/, void (chatFrom = done)];
                    _b = runOn;
                    _c = [$];
                    _d = ['head', '-n', '60'];
                    return [4 /*yield*/, transcriptOf($, id)];
                case 4: return [4 /*yield*/, _b.apply(void 0, _c.concat([_d.concat([_g.sent()])])).catch(function () { return undefined; })];
                case 5:
                    head = (_f = (_e = (_g.sent())) === null || _e === void 0 ? void 0 : _e.stdout) !== null && _f !== void 0 ? _f : '';
                    from = derivedFrom(head, id);
                    if (!from && !/"type":"(?:user|assistant)"/.test(head) && looks < FROM_LOOKS)
                        return [2 /*return*/, void $.clock.after(FROM_EVERY, function () { return void lookRewound($, id, looks + 1).catch(function (err) { return log($, "rewind not looked for: ".concat(String(err))); }); })];
                    if (!from) return [3 /*break*/, 7];
                    return [4 /*yield*/, takeOver($, id, from)];
                case 6:
                    _g.sent();
                    _g.label = 7;
                case 7: return [2 /*return*/];
            }
        });
    });
};
var takeOver = function ($, id, from) { return __awaiter(_this, void 0, void 0, function () {
    var ledgerText, _a, pid, kept, savedAt, _b, _c, wasPid, _d, stillRuns, _e, now, endedThen, _f, lastAt, isQuitStop, isCut, finished, _g, ended, mine, live, isGoneThere, ledgerIds, theirs, brought, _i, _h, path, was, to, _j, _k, _l, _m, _o, parts, _p, parts_1, entry, _q, _r, _s;
    var _this = this;
    var _t;
    return __generator(this, function (_u) {
        switch (_u.label) {
            case 0: return [4 /*yield*/, readOr($, ledgerFile(from))];
            case 1:
                ledgerText = _u.sent();
                _b = keptCards;
                _c = [ledgerText];
                return [4 /*yield*/, nowOf($)];
            case 2:
                _a = _b.apply(void 0, _c.concat([_u.sent()])), pid = _a.pid, kept = _a.cards, savedAt = _a.savedAt;
                _d = pid;
                if (_d) return [3 /*break*/, 4];
                return [4 /*yield*/, readOr($, beatFile(from))];
            case 3:
                _d = (_u.sent()).split('\t')[0];
                _u.label = 4;
            case 4:
                wasPid = _d || '';
                stillRuns = function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; var _c, _d; return __generator(this, function (_e) {
                    switch (_e.label) {
                        case 0:
                            if (!isWindows) return [3 /*break*/, 2];
                            _b = Boolean;
                            return [4 /*yield*/, windowsAlive($)];
                        case 1:
                            _a = _b.apply(void 0, [(_c = (_e.sent())) === null || _c === void 0 ? void 0 : _c.has(wasPid)]);
                            return [3 /*break*/, 4];
                        case 2: return [4 /*yield*/, runOn($, ['ps', '-o', 'pid=', '-p', wasPid]).catch(function () { return undefined; })];
                        case 3:
                            _a = ((_d = (_e.sent())) === null || _d === void 0 ? void 0 : _d.stdout.trim().split(/\s+/)[0]) === wasPid;
                            _e.label = 4;
                        case 4: return [2 /*return*/, (_a)];
                    }
                }); }); };
                _e = /^\d+$/.test(wasPid) && wasPid !== enginePid;
                if (!_e) return [3 /*break*/, 6];
                return [4 /*yield*/, stillRuns()];
            case 5:
                _e = (_u.sent());
                _u.label = 6;
            case 6:
                if (_e)
                    return [2 /*return*/];
                return [4 /*yield*/, nowOf($)];
            case 7:
                now = _u.sent();
                _f = Number;
                return [4 /*yield*/, readOr($, keepFile(from, 'ended'))];
            case 8:
                endedThen = _f.apply(void 0, [(_t = (_u.sent()).split('\t')[1]) !== null && _t !== void 0 ? _t : 0]) * 1000;
                lastAt = Math.max(savedAt, endedThen);
                isQuitStop = function (one) { return one.status === 'stopped' && Boolean(one.stoppedUnasked) && !one.byYou && !hasReport(one) && lastAt > 0 && one.endedAt >= lastAt - QUIT_WINDOW; };
                isCut = wasPid !== enginePid;
                _g = parsedOr;
                return [4 /*yield*/, readOr($, finishedPath(from))];
            case 9:
                finished = _g.apply(void 0, [_u.sent(), []]);
                ended = (Array.isArray(finished) ? finished : []).filter(isKeptCard).filter(function (one) { return one.status !== 'working'; });
                mine = function (one) { return (__assign(__assign({}, one), { chatWas: one.chatWas || from, bg: undefined, running: undefined, stuckAt: undefined })); };
                return [4 /*yield*/, $.agent.list().catch(function () { return []; })
                    // (what was at work there ended with its process, as at a restart: noteClosed)
                ];
            case 10:
                live = _u.sent();
                isGoneThere = function (one) { return isCut && !one.chat && (one.status === 'working' || isQuitStop(one)) && !live.some(function (agent) { return agent.id === one.id && WORKING.includes(agent.status); }); };
                ledgerIds = new Set(kept.map(function (one) { return one.id; }));
                theirs = new Set(__spreadArray(__spreadArray([], ledgerIds, true), ended.map(function (one) { return one.id; }), true));
                brought = 0;
                return [4 /*yield*/, changeTodos($, function (list) {
                        var known = new Set(list.map(function (one) { return one.id; }));
                        var fromLedger = kept.filter(function (one) { return !known.has(one.id); });
                        var fromEnded = ended.filter(function (one) { return !known.has(one.id) && !ledgerIds.has(one.id); });
                        brought = fromLedger.length + fromEnded.length;
                        return capped(byEnd(__spreadArray(__spreadArray(__spreadArray([], fromEnded, true), list, true), fromLedger, true))).map(function (one) { return (theirs.has(one.id) ? mine(ledgerIds.has(one.id) && isGoneThere(one) ? cutOff(one, now) : one) : one); });
                    })
                    // The person's words, the chat's, its asks and its helpers' records: the copy's own come after
                ];
            case 11:
                _u.sent();
                _i = 0, _h = ["".concat(dir, "/words/").concat(from, ".said.md"), "".concat(dir, "/words/").concat(from, ".md"), "".concat(dir, "/asks/").concat(from, ".md"), "".concat(dir, "/work/").concat(from, ".md")];
                _u.label = 12;
            case 12:
                if (!(_i < _h.length)) return [3 /*break*/, 17];
                path = _h[_i];
                return [4 /*yield*/, readOr($, path)];
            case 13:
                was = _u.sent();
                to = path.replace("/".concat(from, "."), "/".concat(id, "."));
                if (!was) return [3 /*break*/, 16];
                _k = (_j = $.fs).write;
                _l = [to];
                _o = (_m = "".concat(was.replace(/\n*$/, '\n\n'))).concat;
                return [4 /*yield*/, readOr($, to)];
            case 14: return [4 /*yield*/, _k.apply(_j, _l.concat([_o.apply(_m, [_u.sent()])]))];
            case 15:
                _u.sent();
                _u.label = 16;
            case 16:
                _i++;
                return [3 /*break*/, 12];
            case 17: return [4 /*yield*/, $.fs.list("".concat(dir, "/").concat(LEDGER_DIR, "/").concat(from)).catch(function () { return []; })];
            case 18:
                parts = (_u.sent()).filter(function (entry) { return entry.kind === 'file' && /^[\w-]+\.(?:brief|carry)\.md$/.test(entry.name); });
                if (!parts.length) return [3 /*break*/, 20];
                return [4 /*yield*/, runOn($, ['mkdir', '-p', "".concat(dir, "/").concat(LEDGER_DIR, "/").concat(id)])];
            case 19:
                _u.sent();
                _u.label = 20;
            case 20:
                _p = 0, parts_1 = parts;
                _u.label = 21;
            case 21:
                if (!(_p < parts_1.length)) return [3 /*break*/, 26];
                entry = parts_1[_p];
                return [4 /*yield*/, $.fs.exists("".concat(dir, "/").concat(LEDGER_DIR, "/").concat(id, "/").concat(entry.name))];
            case 22:
                if (!!(_u.sent())) return [3 /*break*/, 25];
                _r = (_q = $.fs).write;
                _s = ["".concat(dir, "/").concat(LEDGER_DIR, "/").concat(id, "/").concat(entry.name)];
                return [4 /*yield*/, readOr($, "".concat(dir, "/").concat(LEDGER_DIR, "/").concat(from, "/").concat(entry.name))];
            case 23: return [4 /*yield*/, _r.apply(_q, _s.concat([_u.sent()]))];
            case 24:
                _u.sent();
                _u.label = 25;
            case 25:
                _p++;
                return [3 /*break*/, 21];
            case 26: return [4 /*yield*/, $.fs.write(fromFile(id), "".concat(from, "\n"))];
            case 27:
                _u.sent();
                chatFrom = from;
                saveLedgerSoon($);
                return [4 /*yield*/, log($, "this chat goes on from ".concat(from, " (a rewind): ").concat(brought, " cards brought over"))];
            case 28:
                _u.sent();
                void recoverEnded($).catch(function (err) { return log($, "ended work not read back: ".concat(String(err))); });
                return [2 /*return*/];
        }
    });
}); };
// ---- What a task needs to be carried on ----
// The instructions a task of the chat's own was started with, as the chat wrote them
var saveBrief = function ($, task, prompt) { return __awaiter(_this, void 0, void 0, function () {
    var id;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, read($, me)];
            case 1:
                id = (_a.sent()).id;
                if (!dir || !SAFE_CHAT.test(id) || !isTaskId(task) || !prompt.trim())
                    return [2 /*return*/];
                return [4 /*yield*/, runOn($, ['mkdir', '-p', "".concat(dir, "/").concat(LEDGER_DIR, "/").concat(id)])];
            case 2:
                _a.sent();
                return [4 /*yield*/, $.fs.write(ledgerPart(id, task, 'brief'), prompt)
                    // (a task started for a plan's to-do is linked to it: plans-tab)
                ];
            case 3:
                _a.sent();
                // (a task started for a plan's to-do is linked to it: plans-tab)
                return [4 /*yield*/, planLinked($, id, task, prompt)];
            case 4:
                // (a task started for a plan's to-do is linked to it: plans-tab)
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// The worktree a task made, as its command made it: `git worktree add [-b <branch>] <path>`, the path as the command gives it or
// under the folder it ran in (`cd <folder> &&`, `git -C <folder>`)
var worktreeOf = function (command, folder) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    var m = /(?:^|[;&|(\s])git((?:\s+-C\s+\S+)?)\s+worktree\s+add\s+([^;&|\n]+)/.exec(command);
    if (!m)
        return undefined;
    var words = ((_a = m[2]) !== null && _a !== void 0 ? _a : '').trim().split(/\s+/).map(function (word) { return word.replace(/^["']|["']$/g, ''); });
    var branch = '';
    var plain = [];
    for (var at = 0; at < words.length; at += 1) {
        var word = (_b = words[at]) !== null && _b !== void 0 ? _b : '';
        if (word === '-b' || word === '-B')
            branch = (_c = words[(at += 1)]) !== null && _c !== void 0 ? _c : '';
        else if (word === '--reason' || word === '--orphan')
            at += 1;
        else if (!word.startsWith('-'))
            plain.push(word);
    }
    var _k = plain[0], path = _k === void 0 ? '' : _k;
    if (!path)
        return undefined;
    var base = (_j = (_f = (_e = /-C\s+(\S+)/.exec((_d = m[1]) !== null && _d !== void 0 ? _d : '')) === null || _e === void 0 ? void 0 : _e[1]) !== null && _f !== void 0 ? _f : (_h = (_g = /(?:^|[;&|]\s*)cd\s+("[^"]+"|'[^']+'|\S+)\s*&&[^;]*$/.exec(command.slice(0, m.index + 1))) === null || _g === void 0 ? void 0 : _g[1]) === null || _h === void 0 ? void 0 : _h.replace(/^["']|["']$/g, '')) !== null && _j !== void 0 ? _j : folder;
    var whole = path.startsWith('/') ? path : path.startsWith('~/') ? path : "".concat(base.replace(/\/$/, ''), "/").concat(path);
    // (what a later step names it by: the folder with no ./ or ../ left in it)
    var parts = [];
    for (var _i = 0, _l = whole.split('/'); _i < _l.length; _i++) {
        var part = _l[_i];
        part === '..' ? parts.pop() : part === '.' || (part === '' && parts.length) ? undefined : parts.push(part);
    }
    return { worktree: parts.join('/') || whole, branch: branch };
};
var noteWorktree = function ($, agent, command) { return __awaiter(_this, void 0, void 0, function () {
    var found;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                found = worktreeOf(command, cwd);
                if (!found)
                    return [2 /*return*/];
                return [4 /*yield*/, changeTodos($, function (list) {
                        var top = topOf(list, agent);
                        return list.map(function (one) { return (one.id === top && !one.chat ? __assign(__assign(__assign({}, one), { worktree: found.worktree }), (found.branch ? { branch: found.branch } : {})) : one); });
                    })];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var placing = new Set();
var SAFE_BRANCH = /^(?![-/.])(?!.*\.\.)(?!.*\/\/)[\w./-]{1,200}$/;
var MAIN_BRANCH = /^(?:main|master)$/;
// The remote's page for a branch, where the remote is GitHub (an https or ssh address): github.com/<owner>/<repo>/tree/<branch>
var branchPage = function (url, branch) {
    var m = /github\.com[:/]([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/.exec(url.trim());
    return m ? "https://github.com/".concat(m[1], "/").concat(m[2], "/tree/").concat(branch.split('/').map(encodeURIComponent).join('/')) : '';
};
// The remote as the person names it: GitHub, else its host
var remoteName = function (url) { var _a, _b; return (/github\.com[:/]/.test(url) ? 'GitHub' : ((_b = (_a = /^(?:[a-z+]+:\/\/)?(?:[^@/\s]+@)?([\w-]+(?:\.[\w-]+)+)[:/]/i.exec(url.trim())) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : '')); };
var plural = function (n, one) { return "".concat(n, " ").concat(one).concat(n === 1 ? '' : 's'); };
// Its one line under Done: On main, Saved on GitHub as branch <name>, or Only on this Mac with what is not pushed; and the files
// changed in its worktree that are not committed
var placeLine = function (p) {
    return [
        p.where === 'main' ? 'On main' : p.where === 'online' ? "Saved on ".concat(p.host || 'its remote', " as branch ").concat(p.branch) : "Only on ".concat(thisMac(), " \u00B7 branch ").concat(p.branch).concat(p.commits ? ", ".concat(plural(p.commits, 'commit'), " not pushed") : ''),
        p.files ? "".concat(plural(p.files, 'changed file'), " not committed") : '',
    ]
        .filter(Boolean)
        .join(' · ');
};
var placeWork = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var card, _a, run_1, out_1, home, tree, isThere, _b, folder_1, branch_1, _c, _d, tip_1, files, _e, main, _f, url_1, online, onMac, place, pushed, holding, there, r, _g, at, kept_2;
    var _this = this;
    var _h, _j;
    return __generator(this, function (_k) {
        switch (_k.label) {
            case 0:
                if (!(cardsKept !== null && cardsKept !== void 0)) return [3 /*break*/, 1];
                _a = cardsKept;
                return [3 /*break*/, 3];
            case 1: return [4 /*yield*/, read($, todos)];
            case 2:
                _a = (_k.sent());
                _k.label = 3;
            case 3:
                card = (_a).find(function (one) { return one.id === id; });
                if (!card || card.chat || card.parentId || !card.worktree || card.status === 'working' || !card.closedAt || placing.has(id))
                    return [2 /*return*/];
                placing.add(id);
                _k.label = 4;
            case 4:
                _k.trys.push([4, , 35, 36]);
                run_1 = function (folder, args, timeoutMs) {
                    if (timeoutMs === void 0) { timeoutMs = 20000; }
                    return runOn($, __spreadArray(['git', '-C', folder], args, true), { timeoutMs: timeoutMs, env: { GIT_TERMINAL_PROMPT: '0' } }).catch(function () { return ({ exitCode: 1, stdout: '', stderr: '' }); });
                };
                out_1 = function (folder, args) { return __awaiter(_this, void 0, void 0, function () {
                    var r;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, run_1(folder, args)];
                            case 1:
                                r = _a.sent();
                                return [2 /*return*/, r.exitCode === 0 ? r.stdout.trim() : ''];
                        }
                    });
                }); };
                return [4 /*yield*/, homeFolder($)];
            case 5:
                home = _k.sent();
                tree = card.worktree.startsWith('~/') ? "".concat(home).concat(card.worktree.slice(1)) : card.worktree;
                _b = Boolean;
                return [4 /*yield*/, out_1(tree, ['rev-parse', '--show-toplevel'])];
            case 6:
                isThere = _b.apply(void 0, [_k.sent()]);
                folder_1 = isThere ? tree : cwd;
                _c = card.branch;
                if (_c) return [3 /*break*/, 10];
                if (!isThere) return [3 /*break*/, 8];
                return [4 /*yield*/, out_1(tree, ['rev-parse', '--abbrev-ref', 'HEAD'])];
            case 7:
                _d = _k.sent();
                return [3 /*break*/, 9];
            case 8:
                _d = '';
                _k.label = 9;
            case 9:
                _c = (_d);
                _k.label = 10;
            case 10:
                branch_1 = _c;
                if (!folder_1 || branch_1 === 'HEAD' || !SAFE_BRANCH.test(branch_1))
                    return [2 /*return*/];
                return [4 /*yield*/, out_1(folder_1, ['rev-parse', '--verify', '-q', "refs/heads/".concat(branch_1, "^{commit}")])];
            case 11:
                tip_1 = _k.sent();
                if (!tip_1)
                    return [2 /*return*/];
                if (!isThere) return [3 /*break*/, 13];
                return [4 /*yield*/, out_1(tree, ['status', '--porcelain', '--untracked-files=all'])];
            case 12:
                _e = (_k.sent()).split('\n').filter(Boolean).length;
                return [3 /*break*/, 14];
            case 13:
                _e = 0;
                _k.label = 14;
            case 14:
                files = _e;
                // (what the remote holds now; with no network, what it held when last fetched)
                return [4 /*yield*/, run_1(folder_1, ['fetch', '--quiet', 'origin'], 60000)];
            case 15:
                // (what the remote holds now; with no network, what it held when last fetched)
                _k.sent();
                return [4 /*yield*/, out_1(folder_1, ['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'])];
            case 16:
                _f = (_k.sent());
                if (_f) return [3 /*break*/, 18];
                return [4 /*yield*/, out_1(folder_1, ['rev-parse', '--verify', '-q', 'refs/remotes/origin/master'])];
            case 17:
                _f = ((_k.sent()) ? 'origin/master' : 'origin/main');
                _k.label = 18;
            case 18:
                main = _f;
                return [4 /*yield*/, out_1(folder_1, ['remote', 'get-url', 'origin'])];
            case 19:
                url_1 = _k.sent();
                online = function (name) { return (__assign(__assign({ where: 'online', branch: name }, (remoteName(url_1) ? { host: remoteName(url_1) } : {})), (branchPage(url_1, name) ? { page: branchPage(url_1, name) } : {}))); };
                onMac = function () { return __awaiter(_this, void 0, void 0, function () {
                    var _a;
                    var _b;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                _b = { where: 'mac', branch: branch_1 };
                                _a = Number;
                                return [4 /*yield*/, out_1(folder_1, ['rev-list', '--count', tip_1, '--not', '--remotes'])];
                            case 1: return [2 /*return*/, (_b.commits = _a.apply(void 0, [_c.sent()]) || 0, _b)];
                        }
                    });
                }); };
                place = void 0;
                pushed = '';
                return [4 /*yield*/, out_1(folder_1, ['merge-base', tip_1, main])];
            case 20:
                if (!((_k.sent()) === tip_1)) return [3 /*break*/, 21];
                place = { where: 'main', branch: branch_1 };
                return [3 /*break*/, 30];
            case 21: return [4 /*yield*/, out_1(folder_1, ['branch', '-r', '--contains', tip_1, '--format=%(refname:short)'])];
            case 22:
                holding = (_k.sent()).split('\n').map(function (name) { return name.trim(); }).filter(function (name) { return name.startsWith('origin/') && name !== 'origin/HEAD'; });
                there = (_h = holding.find(function (name) { return name === "origin/".concat(branch_1); })) !== null && _h !== void 0 ? _h : holding[0];
                if (!there) return [3 /*break*/, 23];
                place = online(there.slice('origin/'.length));
                return [3 /*break*/, 30];
            case 23:
                if (!(url_1 && !MAIN_BRANCH.test(branch_1) && main !== "origin/".concat(branch_1))) return [3 /*break*/, 28];
                return [4 /*yield*/, run_1(folder_1, ['push', '-u', 'origin', "refs/heads/".concat(branch_1, ":refs/heads/").concat(branch_1)], 120000)];
            case 24:
                r = _k.sent();
                pushed = r.exitCode === 0 ? 'pushed' : "not pushed: ".concat(oneLine((_j = r.stderr) !== null && _j !== void 0 ? _j : '').slice(0, 200));
                if (!(r.exitCode === 0)) return [3 /*break*/, 25];
                _g = online(branch_1);
                return [3 /*break*/, 27];
            case 25: return [4 /*yield*/, onMac()];
            case 26:
                _g = _k.sent();
                _k.label = 27;
            case 27:
                place = _g;
                return [3 /*break*/, 30];
            case 28: return [4 /*yield*/, onMac()];
            case 29:
                place = _k.sent();
                _k.label = 30;
            case 30: return [4 /*yield*/, nowOf($)];
            case 31:
                at = _k.sent();
                kept_2 = __assign(__assign(__assign({}, place), (files ? { files: files } : {})), { at: at });
                // (only while the card is still under Done: a task at work again says nothing of it)
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (one.id === id && one.closedAt && one.status !== 'working' ? __assign(__assign({}, one), { place: kept_2 }) : one); }); })];
            case 32:
                // (only while the card is still under Done: a task at work again says nothing of it)
                _k.sent();
                return [4 /*yield*/, log($, "task ".concat(id, " marked done: branch ").concat(branch_1, " ").concat(pushed ? "".concat(pushed, ", ") : '').concat(placeLine(kept_2)))];
            case 33:
                _k.sent();
                redraw($);
                return [4 /*yield*/, saveFinished($).catch(function (err) { return log($, "finished work not kept: ".concat(String(err))); })];
            case 34:
                _k.sent();
                return [3 /*break*/, 36];
            case 35:
                placing.delete(id);
                return [7 /*endfinally*/];
            case 36: return [2 /*return*/];
        }
    });
}); };
// What a fresh task is told to carry on a task the app's close cut off: everything the ledger and the task's own record hold
var carryText = function ($, one, answer) { return __awaiter(_this, void 0, void 0, function () {
    var chat, worktree, _a, _b, _c, _d;
    var _e;
    var _f, _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0: return [4 /*yield*/, read($, me)];
            case 1:
                chat = (_j.sent()).id;
                worktree = one.worktree || ((_f = asksOf(one).findLast(function (ask) { return ask.release; })) === null || _f === void 0 ? void 0 : _f.release) || ((_h = (_g = one.admins) === null || _g === void 0 ? void 0 : _g.find(function (gate) { return gate.folder; })) === null || _h === void 0 ? void 0 : _h.folder) || '';
                _a = named;
                _b = carryDoc;
                _c = [__assign({}, one)];
                _e = { title: titleOf(one), model: one.model ? modelName(one.model) || one.model : '', cwd: cwd, worktree: worktree };
                _d = "".concat;
                return [4 /*yield*/, agentsFolder($, one.chatWas || chat)];
            case 2:
                _e.transcript = _d.apply("", [_j.sent(), "/agent-"]).concat(one.id, ".jsonl");
                return [4 /*yield*/, readOr($, ledgerPart(chat, one.id, 'brief'))];
            case 3: return [2 /*return*/, _a.apply(void 0, [_b.apply(void 0, [__assign.apply(void 0, _c.concat([(_e.brief = (_j.sent()).trim(), _e.asks = one.ask ? asksOf(one) : [], _e.answer = answer, _e)]))])])];
        }
    });
}); };
// Carry on, or an answer to a cut-off task, says nothing in the chat (4 Dec: "this shouldnt be sent"): the task goes on in its own
// run when Claude Code can start it again, else a fresh task the panel starts takes its card's place. One at work again is left be
var carrying = new Set();
var carryOn = function ($, id, answer, isSelf) {
    if (answer === void 0) { answer = ''; }
    if (isSelf === void 0) { isSelf = false; }
    var run = carryNow($, id, answer, isSelf);
    answersOnWay.add(run);
    void run.finally(function () { return answersOnWay.delete(run); }).catch(function () { return undefined; });
    return run;
};
var carryNow = function ($_1, id_1, answer_1) {
    var args_1 = [];
    for (var _i = 3; _i < arguments.length; _i++) {
        args_1[_i - 3] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, id_1, answer_1], args_1, true), void 0, function ($, id, answer, isSelf) {
        var list, _a, one, chat, isLive, when, _b, _c, fresh;
        if (isSelf === void 0) { isSelf = false; }
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    if (!(cardsKept !== null && cardsKept !== void 0)) return [3 /*break*/, 1];
                    _a = cardsKept;
                    return [3 /*break*/, 3];
                case 1: return [4 /*yield*/, read($, todos)];
                case 2:
                    _a = (_d.sent());
                    _d.label = 3;
                case 3:
                    list = _a;
                    one = list.find(function (card) { return card.id === topOf(list, id); });
                    // (said on the card from the press itself, as Start again is)
                    if (one && !one.chat && isInterrupted(one) && !answer && !isSelf)
                        pressedLine($, one.id, 'Carry on');
                    return [4 /*yield*/, read($, me)];
                case 4:
                    chat = (_d.sent()).id;
                    if (!one || one.chat || !isInterrupted(one) || !dir || !SAFE_CHAT.test(chat) || carrying.has(one.id) || wakes.some(function (w) { return w.target === one.id; }))
                        return [2 /*return*/];
                    // (one press at a time: then the wake waiting, or the fresh start, holds it)
                    carrying.add(one.id);
                    return [4 /*yield*/, $.agent.list().catch(function () { return []; })];
                case 5:
                    isLive = (_d.sent()).some(function (agent) { return agent.id === one.id && WORKING.includes(agent.status); });
                    _b = Date.bind;
                    _c = one.endedAt;
                    if (_c) return [3 /*break*/, 7];
                    return [4 /*yield*/, nowOf($)];
                case 6:
                    _c = (_d.sent());
                    _d.label = 7;
                case 7:
                    when = new (_b.apply(Date, [void 0, _c]))().toISOString().slice(0, 16).replace('T', ' ');
                    carrying.delete(one.id);
                    if (isLive)
                        return [2 /*return*/, wakeCard($, one.id)
                            // (a rewind's card: its record is in the other chat). Sent as an answer is, from the press's own hook (sendWakes)
                        ];
                    fresh = function () { return carryFresh($, one, answer, chat); };
                    if (one.chatWas || one.why === WHY_UNREACHABLE)
                        return [2 /*return*/, fresh()];
                    wakes.push({ target: one.id, text: named(CARRY_RESUME(when, answer, isSelf)), answers: [], orElse: fresh });
                    return [4 /*yield*/, isInHook($)];
                case 8:
                    if (!_d.sent()) return [3 /*break*/, 10];
                    return [4 /*yield*/, sendWakes($)];
                case 9:
                    _d.sent();
                    _d.label = 10;
                case 10: return [2 /*return*/];
            }
        });
    });
};
var carryFresh = function ($, one, answer, chat) { return __awaiter(_this, void 0, void 0, function () {
    var path, _a, _b, _c, model, kind;
    var _d, _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                path = ledgerPart(chat, one.id, 'carry');
                return [4 /*yield*/, runOn($, ['mkdir', '-p', "".concat(dir, "/").concat(LEDGER_DIR, "/").concat(chat)])];
            case 1:
                _g.sent();
                _b = (_a = $.fs).write;
                _c = [path];
                return [4 /*yield*/, carryText($, one, answer)];
            case 2: return [4 /*yield*/, _b.apply(_a, _c.concat([_g.sent()]))];
            case 3:
                _g.sent();
                model = modelName((_d = one.model) !== null && _d !== void 0 ? _d : '');
                kind = /^c(?:laud|od)opus:quick$/.test((_e = one.kind) !== null && _e !== void 0 ? _e : '') ? 'codopus:quick' : 'codopus:task';
                return [4 /*yield*/, log($, "carry on ".concat(one.id, ": a fresh task starts from ").concat(path))
                    // (after the press's hook: a start from inside it waits on that hook for good)
                ];
            case 4:
                _g.sent();
                // (after the press's hook: a start from inside it waits on that hook for good)
                carrying.add(one.id);
                void panelStart($, __assign({ fork: false, background: true, subagentType: kind, description: titleOf(one), prompt: CARRY_PROMPT(path) }, (one.model ? { model: one.model } : {})), (_f = one.words) !== null && _f !== void 0 ? _f : '')
                    .catch(function (err) { return log($, "carry on ".concat(one.id, ": ").concat(String(err))); })
                    .finally(function () { return carrying.delete(one.id); });
                return [2 /*return*/];
        }
    });
}); };
// The person's press on Carry on. Its card is drawn at work from the press itself (asPressed), with what they pressed under it,
// before anything is awaited: the task's message went out within a tenth of a second, but its card said Interrupted until a
// drawing made after it reached the app, seconds later under load, and pressing it again did nothing (7 Dec, the person: "I've
// just been clicking Carry On on every single one, and once again, it seems to be non-responsive"). Its key never changes with
// another press (presses), so a press on the next card's Carry on, still on screen, is never a button already gone: two of six
// were, that morning ("ui_press not handled" in the app's log). Not resumed after CARRY_SHOWN, it says Interrupted again, with
// Carry on. One already at work says so
var CARRY_SHOWN = 60000;
var carryPressed = new Set();
// (no new keys for the panel's other buttons, as other presses give them: the next card's Dismiss still answers too)
var carryPress = function ($, id) {
    var one = cardsKept === null || cardsKept === void 0 ? void 0 : cardsKept.find(function (card) { return card.id === id; });
    if (one && !one.chat && !isInterrupted(one))
        return void pressedLine($, id, 'Carry on', one.status === 'working' ? 'it is already at work' : '');
    carryPressed.add(id);
    pressedLine($, id, 'Carry on');
    $.clock.after(CARRY_SHOWN, function () { return void (carryPressed.delete(id) && drawAgain($)); });
    void carryOn($, id).catch(function (err) { return log($, "carry on ".concat(id, ": ").concat(String(err))); });
};
// The task a fresh task's instructions carry on, by its id, from the carry file they name
var carriedFrom = function (prompt) { var _a, _b; return (_b = (_a = /\/ledger\/[A-Za-z0-9-]+\/([\w-]+)\.carry\.md/.exec(prompt)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : ''; };
// ---- Other chats whose process ended with tasks at work ----
// A chat of this Mac that is not open (no fresh file in live/) and whose process is gone, with tasks its ledger kept at work or cut
// off: those tasks are listed under its name, cut off, so the panel shows what every chat had at work after the app comes back. A
// press on the chat's name opens it, where each has Carry on. Ledgers not written for LEDGER_SHOWN are left out
var LEDGER_SHOWN = 3 * 24 * 3600000;
var ledgersRead = new Map();
var pidsSeen = { at: 0, alive: new Set(), asked: '' };
var ledgerOthers = function ($, me, open, now) { return __awaiter(_this, void 0, void 0, function () {
    var files, _loop_2, _i, _a, name_1, found, goneOn, _loop_3, _b, files_1, entry, at, pids, alive_1, _c, r, _d, shown;
    var _e, _f, _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                if (!dir)
                    return [2 /*return*/, []];
                return [4 /*yield*/, $.fs.list("".concat(dir, "/").concat(LEDGER_DIR)).catch(function () { return []; })];
            case 1:
                files = (_h.sent()).filter(function (entry) { return entry.kind === 'file' && entry.name.endsWith('.json') && entry.name !== "".concat(me, ".json"); });
                _loop_2 = function (name_1) {
                    if (!files.some(function (entry) { return entry.name === name_1; }))
                        ledgersRead.delete(name_1);
                };
                for (_i = 0, _a = __spreadArray([], ledgersRead.keys(), true); _i < _a.length; _i++) {
                    name_1 = _a[_i];
                    _loop_2(name_1);
                }
                found = [];
                goneOn = new Set([chatFrom]);
                _loop_3 = function (entry) {
                    var key, was, ledger, _j, _k, savedAt, cards;
                    return __generator(this, function (_l) {
                        switch (_l.label) {
                            case 0:
                                if (entry.mtimeMs && now - entry.mtimeMs > LEDGER_SHOWN)
                                    return [2 /*return*/, "continue"];
                                key = "".concat(entry.mtimeMs, ":").concat(entry.size);
                                was = ledgersRead.get(entry.name);
                                if (!((was === null || was === void 0 ? void 0 : was.key) === key)) return [3 /*break*/, 1];
                                _j = was.ledger;
                                return [3 /*break*/, 3];
                            case 1:
                                _k = parsedOr;
                                return [4 /*yield*/, readOr($, "".concat(dir, "/").concat(LEDGER_DIR, "/").concat(entry.name))];
                            case 2:
                                _j = _k.apply(void 0, [_l.sent(), {}]);
                                _l.label = 3;
                            case 3:
                                ledger = _j;
                                ledgersRead.set(entry.name, { key: key, ledger: ledger });
                                if (typeof ledger.from === 'string')
                                    goneOn.add(ledger.from);
                                if (typeof ledger.chat !== 'string' || !SAFE_CHAT.test(ledger.chat) || open.has("/".concat(ledger.chat)) || !Array.isArray(ledger.tasks) || isThrowawayFolder(String((_e = ledger.folder) !== null && _e !== void 0 ? _e : '')))
                                    return [2 /*return*/, "continue"];
                                savedAt = Number(ledger.savedAt) || 0;
                                cards = ledger.tasks
                                    .map(function (one) { return one === null || one === void 0 ? void 0 : one.card; })
                                    .filter(isKeptCard)
                                    .filter(function (one) { return !one.parentId && !one.closedAt && !closedThere.has("".concat(ledger.chat, "/").concat(one.id)) && (one.status === 'working' || isInterrupted(one) || (one.status === 'stopped' && Boolean(one.stoppedUnasked) && !one.byYou && one.endedAt >= savedAt - QUIT_WINDOW)); });
                                if (cards.length)
                                    found.push({ ledger: ledger, cards: cards });
                                return [2 /*return*/];
                        }
                    });
                };
                _b = 0, files_1 = files;
                _h.label = 2;
            case 2:
                if (!(_b < files_1.length)) return [3 /*break*/, 5];
                entry = files_1[_b];
                return [5 /*yield**/, _loop_3(entry)];
            case 3:
                _h.sent();
                _h.label = 4;
            case 4:
                _b++;
                return [3 /*break*/, 2];
            case 5:
                for (at = found.length - 1; at >= 0; at -= 1)
                    if (goneOn.has(String((_f = found[at]) === null || _f === void 0 ? void 0 : _f.ledger.chat)))
                        found.splice(at, 1);
                if (!found.length)
                    return [2 /*return*/, []
                        // Whether each process still runs, asked of the Mac at most every FOLLOW_EVERY: one that runs may be a chat whose Codopus Claude
                        // switched off, whose tasks still work
                    ];
                pids = __spreadArray([], new Set(found.map(function (one) { var _a; return String((_a = one.ledger.pid) !== null && _a !== void 0 ? _a : ''); }).filter(function (pid) { return /^\d+$/.test(pid); })), true).sort();
                if (!(pids.join(',') !== pidsSeen.asked || now - pidsSeen.at > FOLLOW_EVERY)) return [3 /*break*/, 12];
                if (!(isWindows && pids.length)) return [3 /*break*/, 7];
                return [4 /*yield*/, windowsAlive($)];
            case 6:
                _c = _h.sent();
                return [3 /*break*/, 8];
            case 7:
                _c = undefined;
                _h.label = 8;
            case 8:
                alive_1 = _c;
                if (!(pids.length && !isWindows)) return [3 /*break*/, 10];
                return [4 /*yield*/, runOn($, ['ps', '-o', 'pid=', '-p', pids.join(',')]).catch(function () { return undefined; })];
            case 9:
                _d = _h.sent();
                return [3 /*break*/, 11];
            case 10:
                _d = undefined;
                _h.label = 11;
            case 11:
                r = _d;
                pidsSeen.alive = isWindows ? new Set(pids.filter(function (pid) { return !alive_1 || alive_1.has(pid); })) : new Set(((_g = r === null || r === void 0 ? void 0 : r.stdout) !== null && _g !== void 0 ? _g : '').split('\n').map(function (line) { var _a; return (_a = line.trim().split(/\s+/)[0]) !== null && _a !== void 0 ? _a : ''; }).filter(function (pid) { return pids.includes(pid); }));
                pidsSeen.at = now;
                pidsSeen.asked = pids.join(',');
                _h.label = 12;
            case 12:
                shown = found.filter(function (_a) {
                    var _b;
                    var ledger = _a.ledger;
                    return !pidsSeen.alive.has(String((_b = ledger.pid) !== null && _b !== void 0 ? _b : ''));
                });
                ledgerShown = new Set(shown.map(function (_a) {
                    var ledger = _a.ledger;
                    return String(ledger.chat);
                }));
                return [2 /*return*/, shown
                        .map(function (_a) {
                        var ledger = _a.ledger, cards = _a.cards;
                        return (__assign({ chat: String(ledger.chat), title: typeof ledger.title === 'string' ? ledger.title : '', folder: typeof ledger.folder === 'string' ? ledger.folder : '', host: '', at: now, cards: cards.map(function (one) { return (isInterrupted(one) ? one : cutOff(one, Math.min(now, Number(ledger.savedAt) || now))); }).map(function (one) { return (__assign(__assign({}, one), { bg: undefined, running: undefined })); }) }, (linkOf(ledger.link) ? { link: linkOf(ledger.link) } : {})));
                    })];
        }
    });
}); };
// The person's Dismiss on a cut-off task of a chat that is closed: kept closed in that chat's ledger, so it leaves every panel, and
// that chat's own if it is opened again
var closedThere = new Set();
var ledgerShown = new Set();
var canDismissThere = function (one) { return Boolean(one.chat && !one.chat.host && !one.parentId && isInterrupted(one) && ledgerShown.has(one.chat.id)); };
var dismissThere = function ($, one) { return __awaiter(_this, void 0, void 0, function () {
    var c, ledger, _a, at;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                c = one.chat;
                if (!c || !canDismissThere(one) || closedThere.has("".concat(c.id, "/").concat(c.agent)))
                    return [2 /*return*/];
                closedThere.add("".concat(c.id, "/").concat(c.agent));
                return [4 /*yield*/, update($, others, function (list) { return list.map(function (s) { return (s.chat === c.id && !s.host ? __assign(__assign({}, s), { cards: s.cards.filter(function (card) { return card.id !== c.agent; }) }) : s); }).filter(function (s) { var _a; return s.cards.length || ((_a = s.prompts) === null || _a === void 0 ? void 0 : _a.length); }); })];
            case 1:
                othersKept = _b.sent();
                return [4 /*yield*/, update($, todosMark, function (n) { return n + 1; })];
            case 2:
                _b.sent();
                _a = parsedOr;
                return [4 /*yield*/, readOr($, ledgerFile(c.id))];
            case 3:
                ledger = _a.apply(void 0, [_b.sent(), {}]);
                return [4 /*yield*/, nowOf($)];
            case 4:
                at = _b.sent();
                if (!Array.isArray(ledger.tasks)) return [3 /*break*/, 6];
                return [4 /*yield*/, $.fs.write(ledgerFile(c.id), JSON.stringify(__assign(__assign({}, ledger), { tasks: ledger.tasks.map(function (t) { var _a; return (((_a = t === null || t === void 0 ? void 0 : t.card) === null || _a === void 0 ? void 0 : _a.id) === c.agent ? __assign(__assign({}, t), { card: __assign(__assign({}, t.card), { closedAt: at, ask: undefined }) }) : t); }) }), null, 1))];
            case 5:
                _b.sent();
                _b.label = 6;
            case 6: return [4 /*yield*/, log($, "task ".concat(c.agent, " of the closed chat ").concat(c.id, " dismissed"))];
            case 7:
                _b.sent();
                return [2 /*return*/];
        }
    });
}); };
// ---- Back by itself after Claude switches it off ----
// Claude's engine switches off an add-on that held its shared helper for five seconds, and that chat has no Codopus until the
// person types /reload-plugins. The engine loads an add-on again by itself when one of its own settings changes, so each chat's
// load writes its beat, keep/<chat>.beat naming the chat's process, every BEAT_EVERY, and starts bin/revive, one on the Mac at a
// time, which changes the setting "revived" (plugin.json's userConfig) when a beat goes quiet while its process still runs.
// Changed, it loads Codopus again in every chat, as an update does
var BEAT_EVERY = 3000;
var beatFile = function (id) { return "".concat(dir, "/keep/").concat(id, ".beat"); };
var configDir = function ($) { return __awaiter(_this, void 0, void 0, function () { var _a, _b, _c; var _d; return __generator(this, function (_e) {
    switch (_e.label) {
        case 0:
            _a = slashed;
            return [4 /*yield*/, $.env.get('CLAUDE_CONFIG_DIR')];
        case 1:
            _b = (_e.sent());
            if (_b) return [3 /*break*/, 3];
            _c = "".concat;
            return [4 /*yield*/, homeFolder($)];
        case 2:
            _b = _c.apply("", [(_d = (_e.sent())) !== null && _d !== void 0 ? _d : '', "/.claude"]);
            _e.label = 3;
        case 3: return [2 /*return*/, _a.apply(void 0, [_b])
            // The key this copy has in the settings: codopus@<marketplace> for an installed one, whether Claude Code keeps it in its cache or
            // loads it from the marketplace's own folder (a marketplace of a folder on this Mac, as Codopus's own checkout); codopus@inline
            // for one loaded with --plugin-dir. On 16 Nov this Mac's chats ran from the checkout, and codopus@inline would have changed nothing
        ];
    }
}); }); };
// The key this copy has in the settings: codopus@<marketplace> for an installed one, whether Claude Code keeps it in its cache or
// loads it from the marketplace's own folder (a marketplace of a folder on this Mac, as Codopus's own checkout); codopus@inline
// for one loaded with --plugin-dir. On 16 Nov this Mac's chats ran from the checkout, and codopus@inline would have changed nothing
var ownKey = function ($, configDir) { return __awaiter(_this, void 0, void 0, function () {
    var market, known, _a, name;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                market = (_b = /\/plugins\/cache\/([^/]+)\/codopus\//.exec(pluginRoot($))) === null || _b === void 0 ? void 0 : _b[1];
                if (market && /^[\w.-]+$/.test(market))
                    return [2 /*return*/, "codopus@".concat(market)];
                _a = parsedOr;
                return [4 /*yield*/, readOr($, "".concat(configDir, "/plugins/known_marketplaces.json"))];
            case 1:
                known = _a.apply(void 0, [_d.sent(), {}]);
                name = (_c = Object.entries(known).find(function (_a) {
                    var one = _a[1];
                    return typeof (one === null || one === void 0 ? void 0 : one.installLocation) === 'string' && one.installLocation && (pluginRoot($) === one.installLocation || pluginRoot($).startsWith("".concat(one.installLocation.replace(/\/$/, ''), "/")));
                })) === null || _c === void 0 ? void 0 : _c[0];
                return [2 /*return*/, name && /^[\w.-]+$/.test(name) ? "codopus@".concat(name) : 'codopus@inline'];
        }
    });
}); };
var beatLine = '';
var beat = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var proof, _a, said_1;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (!dir || !beatLine || isEnded)
                    return [2 /*return*/];
                return [4 /*yield*/, $.fs.write(beatFile(id), beatLine)
                    // The proof that it comes back, for someone who wants to see it: keep/<chat>.hold-test holding this chat's process number, written
                    // by hand, makes this chat's Codopus hold Claude's helper long enough to be switched off, once, in the next drawing of its panel
                    // or the next message: the engine switches off only an add-on that holds the helper while one of its hooks is answering, not in a
                    // timer of its own (16 Nov trial). It is taken away whatever it holds
                ];
            case 1:
                _b.sent();
                proof = "".concat(dir, "/keep/").concat(id, ".hold-test");
                _a = !isHoldTestDue;
                if (!_a) return [3 /*break*/, 3];
                return [4 /*yield*/, $.fs.exists(proof)];
            case 2:
                _a = (_b.sent());
                _b.label = 3;
            case 3:
                if (!_a) return [3 /*break*/, 6];
                return [4 /*yield*/, readOr($, proof)];
            case 4:
                said_1 = (_b.sent()).trim();
                return [4 /*yield*/, runOn($, ['rm', '-f', proof])];
            case 5:
                _b.sent();
                if (said_1 !== enginePid)
                    return [2 /*return*/, void log($, "a hold-test file that did not name this chat's process was taken away")];
                isHoldTestDue = true;
                $.ui.invalidate('ui.render');
                _b.label = 6;
            case 6: return [2 /*return*/];
        }
    });
}); };
var isHoldTestDue = false;
var holdTest = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var end;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!isHoldTestDue)
                    return [2 /*return*/];
                isHoldTestDue = false;
                return [4 /*yield*/, log($, "holding Claude's helper on purpose, as keep/<chat>.hold-test asked")];
            case 1:
                _a.sent();
                end = Date.now() + 10000;
                while (Date.now() < end)
                    Math.sqrt(Date.now());
                return [2 /*return*/];
        }
    });
}); };
var startReviver = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var back, backAt, _a, config, settings, _b, _c, script, r, _d;
    var _e, _f, _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                if (!dir || !SAFE_CHAT.test(id))
                    return [2 /*return*/];
                if (!!enginePid) return [3 /*break*/, 2];
                return [4 /*yield*/, pidOfEngine($)];
            case 1:
                enginePid = _j.sent();
                _j.label = 2;
            case 2:
                if (!/^\d+$/.test(enginePid))
                    return [2 /*return*/];
                return [4 /*yield*/, readOr($, "".concat(dir, "/keep/").concat(id, ".revived"))];
            case 3:
                back = (_f = (_e = (_j.sent()).trim().split('\n').at(-1)) === null || _e === void 0 ? void 0 : _e.split(' ')) !== null && _f !== void 0 ? _f : [];
                backAt = Number((_g = back[0]) !== null && _g !== void 0 ? _g : 0) * 1000;
                _a = backAt;
                if (!_a) return [3 /*break*/, 5];
                return [4 /*yield*/, nowOf($)];
            case 4:
                _a = (_j.sent()) - backAt < 120000;
                _j.label = 5;
            case 5:
                if (!_a) return [3 /*break*/, 7];
                return [4 /*yield*/, log($, "back after Claude switched Codopus off in this chat (its beat was quiet ".concat((_h = back[1]) !== null && _h !== void 0 ? _h : '?', " s)"))];
            case 6:
                _j.sent();
                _j.label = 7;
            case 7: return [4 /*yield*/, configDir($)];
            case 8:
                config = _j.sent();
                settings = "".concat(config, "/settings.json");
                if (/[\t\n]/.test(settings))
                    return [2 /*return*/];
                _c = (_b = "".concat(enginePid, "\t")).concat;
                return [4 /*yield*/, ownKey($, config)];
            case 9:
                // and, on a line of its own, the load that writes it: one that beats again after the watcher's change was never off, only slow
                // (bin/revive; a watcher of an older version reads the first line as before)
                beatLine = _c.apply(_b, [_j.sent(), "\t"]).concat(settings, "\n").concat(thisLoad, "\n");
                return [4 /*yield*/, beat($, id)];
            case 10:
                _j.sent();
                everyLoad($, BEAT_EVERY, function () { return beat($, id).catch(function () { return undefined; }); });
                script = "nohup /usr/bin/perl -MPOSIX -e 'POSIX::setsid(); exec @ARGV' \"$1\" \"$2\" >/dev/null 2>&1 </dev/null &";
                if (!isWindows) return [3 /*break*/, 12];
                return [4 /*yield*/, startOnWindows($, 'exec "$1" "$2" >/dev/null 2>&1 </dev/null', ["".concat(pluginRoot($), "/bin/revive"), dir])];
            case 11:
                _d = _j.sent();
                return [3 /*break*/, 14];
            case 12: return [4 /*yield*/, runOn($, ['/bin/sh', '-c', script, 'sh', "".concat(pluginRoot($), "/bin/revive"), dir]).catch(function (err) { return ({ exitCode: -1, stderr: String(err) }); })];
            case 13:
                _d = _j.sent();
                _j.label = 14;
            case 14:
                r = _d;
                if (!(r.exitCode !== 0)) return [3 /*break*/, 16];
                return [4 /*yield*/, log($, "the watcher that brings Codopus back was not started: ".concat(r.stderr.slice(0, 200)))];
            case 15:
                _j.sent();
                _j.label = 16;
            case 16: return [2 /*return*/];
        }
    });
}); };
// A chat that ends leaves no beat behind
var endBeat = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var _a, _b, _c, _d, _e, _f, _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                beatLine = '';
                if (!(dir && SAFE_CHAT.test(id) && enginePid)) return [3 /*break*/, 3];
                _b = (_a = $.fs).write;
                _c = ["".concat(dir, "/keep/").concat(id, ".ended")];
                _e = (_d = "".concat(enginePid, "\t")).concat;
                _g = (_f = Math).round;
                return [4 /*yield*/, nowOf($)];
            case 1: return [4 /*yield*/, _b.apply(_a, _c.concat([_e.apply(_d, [_g.apply(_f, [_h.sent()]), "\n"])])).catch(function () { return undefined; })];
            case 2:
                _h.sent();
                _h.label = 3;
            case 3:
                if (!(dir && SAFE_CHAT.test(id))) return [3 /*break*/, 5];
                return [4 /*yield*/, runOn($, ['rm', '-f', beatFile(id)]).catch(function () { return undefined; })];
            case 4:
                _h.sent();
                _h.label = 5;
            case 5: return [2 /*return*/];
        }
    });
}); };
var SAFE_CHAT = /^[A-Za-z0-9-]{1,80}$/;
// ---- Tasks keep their prompt cache an hour, as the chat does ----
// With Claude Code's 5 minutes, a task or helper that waits longer on a command or a helper pays to read its whole context again (a
// person's tasks woken after a wait rewrote theirs 82 times, a fifth of what Codopus cost them). So each chat's start sets
// subagentPromptCacheTtl to "1h" in the person's own settings.json, every other key as it was, as site/install.sh does for an install
// from codopus.ai, here for one made from the marketplace. A value already there, whatever it is, is the person's and stays; so
// does a file that cannot be read, is not a JSON object, or holds a number of more than 15 digits, which would come back changed
var TASK_CACHE = 'subagentPromptCacheTtl';
var setTaskCache = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var settings, _a, isThere, text, _b, d;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _a = "".concat;
                return [4 /*yield*/, configDir($)];
            case 1:
                settings = _a.apply("", [_d.sent(), "/settings.json"]);
                return [4 /*yield*/, $.fs.exists(settings).catch(function () { return true; })];
            case 2:
                isThere = _d.sent();
                if (!isThere) return [3 /*break*/, 4];
                return [4 /*yield*/, $.fs.read(settings).catch(function () { return undefined; })];
            case 3:
                _b = _d.sent();
                return [3 /*break*/, 5];
            case 4:
                _b = '';
                _d.label = 5;
            case 5:
                text = _b;
                if (text === undefined || /[-:[,\s]\d{16,}|\d\.\d{16,}/.test(text))
                    return [2 /*return*/];
                d = parsedOr(text.trim() ? text : '{}', undefined);
                if (!d || typeof d !== 'object' || Array.isArray(d) || TASK_CACHE in d)
                    return [2 /*return*/];
                return [4 /*yield*/, $.fs.write(settings, "".concat(JSON.stringify(__assign(__assign({}, d), (_c = {}, _c[TASK_CACHE] = '1h', _c)), null, 2), "\n"))];
            case 6:
                _d.sent();
                return [4 /*yield*/, log($, "tasks keep their prompt cache an hour: ".concat(TASK_CACHE, " set to \"1h\" in ").concat(settings))];
            case 7:
                _d.sent();
                return [2 /*return*/];
        }
    });
}); };
var REVIVED_KEY = 'codopus.revived';
