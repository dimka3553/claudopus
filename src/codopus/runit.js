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
// ---- A command Claude Code blocked a task from running, run on the person's own Allow ----
// Claude Code's auto mode refuses some of a background task's commands outright (an unpack of an app, a Claude Code session driven
// for a test, a look at a site's name servers: three on 17 Nov), and the person then pasted the command into their own terminal
// and told the chat. Its card asks as any permission does (needs.tsx): "Claude Code blocked this command. Run it anyway?", the
// command whole, Allow and Don't allow. Allow, and only that press, has Codopus run that very command once, as a command the
// person types would run (bin/run-it), and the task gets what it printed. Nothing about the task's own calls changes: the refused
// call stays refused, no permission or setting is touched, and the task is never let run anything itself.
// What may be run is kept in the mod's own state by the hook that saw Claude Code's refusal, never taken from the card: Allow
// runs only that command, on the question it was put up with, and goes with the press
// A command longer than this is not offered: it could not be read on the card before pressing
var RUN_TEXT_MOST = 4000;
// Nor one holding a character that is drawn otherwise than the shell reads it, or not at all: a control character but a line break
// or tab, a direction mark or override, a zero-width or invisible one, a tag character
var RUN_UNSEEN = new RegExp('[\\u0000-\\u0008\\u000B-\\u001F\\u007F-\\u009F\\u00AD\\u034F\\u115F\\u1160\\u180E\\u200B-\\u200F\\u2028-\\u202E\\u2060-\\u206F\\u2800\\u3164\\uFEFF\\uFFA0\\uFFF9-\\uFFFB\\u{1D173}-\\u{1D17A}\\u{E0000}-\\u{E007F}]', 'u');
// The longest a command runs once pressed: one Claude would have held open, at most its own timeout or ten minutes; one it would
// have sent to the background, an hour. Then Codopus stops it, and the task gets what it printed by then
var RUN_LIMIT = 10 * 60000;
var RUN_LIMIT_BACKGROUND = 60 * 60000;
// How often a running one is looked at, and how much of its output the task is sent in the message (the whole is in its file)
var RUN_LOOK = 5000;
var RUN_TAIL_LINES = 30;
var RUN_TAIL_CHARS = 4000;
// Offers never pressed, ended runs, and their output files are let go after a day; a run under way is always kept
var RUN_KEPT = 24 * 60 * 60000;
var RUNS_KEPT = 40;
var RUN_END = /claudopus-exit (\d+)( stopped)?\s*$/;
// Every offer and run, kept across reloads in the mod's state; drawn from `runList`, its copy as last written or read
var runs = atom({ plugin: 'codopus', key: 'runs' }, [], { shape: 'runs-1' });
var runList = [];
var saveRuns = function ($, fn) { return __awaiter(_this, void 0, void 0, function () {
    var now;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                now = _a.sent();
                return [4 /*yield*/, update($, runs, function (list) {
                        var next = fn(list);
                        var live = function (one) { return Boolean(one.startedAt && !one.endedAt); };
                        var kept = next.filter(function (one) { var _a, _b; return !live(one) && now - ((_b = (_a = one.endedAt) !== null && _a !== void 0 ? _a : one.startedAt) !== null && _b !== void 0 ? _b : one.askAt) < RUN_KEPT; }).slice(-RUNS_KEPT);
                        return next.filter(function (one) { return live(one) || kept.includes(one); });
                    })];
            case 2:
                runList = _a.sent();
                redraw($);
                return [2 /*return*/, runList];
        }
    });
}); };
var isSameRun = function (one, other) { return one.card === other.card && one.askAt === other.askAt; };
// What another copy kept, read from the mod's state as Allow is pressed: the copy that saw Claude Code refuse a command may not be
// the one that draws its card, so Allow is on every such card (needs.tsx) and looks up its command only as it is pressed. On 27 Nov a
// card came up 16 s after an update, saved by the copy the update replaced, and the new copy, which had not read the runs yet, drew
// it with Don't allow alone. Only what this copy lacks is taken: a read may come back older than this copy's own last write
var readRuns = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var kept, missing;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, read($, runs)];
            case 1:
                kept = _a.sent();
                missing = kept.filter(function (one) { return !runList.some(function (other) { return isSameRun(other, one); }); });
                if (missing.length)
                    runList = __spreadArray(__spreadArray([], runList, true), missing, true);
                return [2 /*return*/, runList];
        }
    });
}); };
// The command its card's notice offers, not yet pressed: only the one Codopus kept as Claude Code refused it, on that same notice
var offeredRun = function (one) {
    var ask = one.ask;
    if (!(ask === null || ask === void 0 ? void 0 : ask.refused) || one.chat || !ask.copy)
        return undefined;
    return runList.find(function (run) { return isSameRun(run, { card: one.id, askAt: ask.at }) && run.command === ask.copy && !run.startedAt; });
};
// The runs on a card under way, and those ended whose output is kept for their task's next step
var runningOn = function (card) { return runList.filter(function (run) { return run.card === card && run.startedAt && (!run.endedAt || Boolean(run.waiting)); }); };
// Whether a task or helper waits on a command the person allowed: it runs, or it ended and what it printed is on its way to it. Its
// card stays at work meanwhile, however long its own step has been over: it is not over, and it has not failed (25 Nov: the release
// a task asked for, refused by Claude Code, allowed by Dima and running, while its card said "Failed · Ended without its result")
var holdsCard = function (id) { return runList.some(function (run) { return (run.card === id || run.from === id) && run.startedAt && (!run.endedAt || Boolean(run.waiting && !run.waiting.isLost)); }); };
// How long a run's end stays one grey line where it ran, unless its task writes a line of its own first: after that its end is
// the ended row under the card and in Details
var RUN_END_SHOWN = 60000;
// The runs said on a card: those running or kept, and one that ended just now
var runsShownOn = function (one, at) { return __spreadArray(__spreadArray([], runningOn(one.id), true), runList.filter(function (run) { var _a, _b; return run.card === one.id && run.startedAt && run.endedAt && !run.waiting && at - run.endedAt < RUN_END_SHOWN && ((_b = (_a = ownNote(one)) === null || _a === void 0 ? void 0 : _a.at) !== null && _b !== void 0 ? _b : 0) <= run.endedAt; }), true); };
// How a run the person allowed ended, in the card's own words: its grey line for a while, never the task's line (19 Nov)
var endedSaid = function (run, what) {
    var _a, _b, _c, _d;
    if (what === void 0) { what = 'your command'; }
    var ran = took(((_a = run.endedAt) !== null && _a !== void 0 ? _a : 0) - ((_c = (_b = run.startedAt) !== null && _b !== void 0 ? _b : run.endedAt) !== null && _c !== void 0 ? _c : 0));
    var What = what.charAt(0).toUpperCase() + what.slice(1);
    if (!run.log)
        return "".concat(What, " didn't start");
    return { exited: run.exit === 0 ? "".concat(What, " ended after ").concat(ran) : "".concat(What, " failed after ").concat(ran), limit: "".concat(What, " was stopped at its limit of ").concat(limitText(run.limitMs)), stopped: "You stopped ".concat(what, " after ").concat(ran), lost: "".concat(What, " stopped after ").concat(ran) }[(_d = run.end) !== null && _d !== void 0 ? _d : 'lost'];
};
// An allowed run that ended is a row of the card's ended commands, as one of the task's own is: its words, how it ended, its log
var keepRunEnded = function ($, run, why) { return __awaiter(_this, void 0, void 0, function () {
    var kept, how, ended;
    var _a, _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                kept = (_a = runList.find(function (one) { return isSameRun(one, run); })) !== null && _a !== void 0 ? _a : run;
                if (!kept.endedAt)
                    return [2 /*return*/];
                how = { exited: kept.exit === 0 ? 'finished' : 'failed', limit: 'timed out', stopped: 'stopped', lost: why ? 'failed' : 'ended' }[(_b = kept.end) !== null && _b !== void 0 ? _b : 'lost'];
                ended = __assign(__assign(__assign({ id: "press-".concat(kept.askAt), what: kept.description || 'Your command', at: (_c = kept.startedAt) !== null && _c !== void 0 ? _c : kept.endedAt, endedAt: kept.endedAt, how: how, cmd: kept.command }, (kept.exit !== undefined && kept.exit !== 0 ? { code: String(kept.exit) } : {})), (why ? { why: why } : {})), (kept.log ? { file: kept.log } : {}));
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (card) { return (card.id === kept.card ? __assign(__assign({}, card), keepEnded(card, [ended])) : card); }); })];
            case 1:
                _d.sent();
                redraw($);
                return [2 /*return*/];
        }
    });
}); };
// The ones the person stopped, for this load (the stop is also written in its output)
var runStopped = new Set();
var runKey = function (run) { return "".concat(run.card, ":").concat(run.askAt); };
// The presses this load took, so two at once run it once, and the ask a press cleared that starts its run (answerCleared)
var runPressed = new Set();
var runAsked = new Map();
// What an ended run printed, kept for a task that was not at a step when it ended: it is told as its next step begins (replyRead,
// from that step's own hook), and its card says so meanwhile in one grey line. Nothing starts the task for it
var runsAtStep = function ($, agent) { return __awaiter(_this, void 0, void 0, function () {
    var due, _loop_1, _i, due_1, run;
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                due = runList.filter(function (run) { var _a; return ((_a = run.waiting) === null || _a === void 0 ? void 0 : _a.target) === agent && !runSending.has(runKey(run)); });
                _loop_1 = function (run) {
                    var told;
                    return __generator(this, function (_d) {
                        switch (_d.label) {
                            case 0: return [4 /*yield*/, tell($, agent, (_b = (_a = run.waiting) === null || _a === void 0 ? void 0 : _a.text) !== null && _b !== void 0 ? _b : '').catch(function () { return undefined; })];
                            case 1:
                                told = _d.sent();
                                if (!told || told.deny)
                                    return [2 /*return*/, "continue"];
                                return [4 /*yield*/, saveRuns($, function (list) { return list.map(function (one) { return (isSameRun(one, run) ? __assign(__assign({}, one), { waiting: undefined }) : one); }); })];
                            case 2:
                                _d.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, due_1 = due;
                _c.label = 1;
            case 1:
                if (!(_i < due_1.length)) return [3 /*break*/, 4];
                run = due_1[_i];
                return [5 /*yield**/, _loop_1(run)];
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
var limitText = function (ms) { return (ms >= 60 * 60000 ? "".concat(Math.round(ms / 3600000), " hour").concat(ms >= 2 * 3600000 ? 's' : '') : "".concat(Math.max(1, Math.round(ms / 60000)), " min")); };
// What a refused call may be offered as: a command of the Bash tool, short enough to read and drawn as it runs, with the folder it
// runs in (the chat's, where a task's commands start) and its limit
var runnableOf = function (tool, call) {
    var command = typeof call.command === 'string' ? call.command.trim() : '';
    if (tool !== 'Bash' || !command || command.length > RUN_TEXT_MOST || RUN_UNSEEN.test(command))
        return undefined;
    var asked = typeof call.timeout === 'number' && call.timeout > 0 ? Math.min(call.timeout, RUN_LIMIT) : RUN_LIMIT;
    var limitMs = call.run_in_background === true ? RUN_LIMIT_BACKGROUND : asked;
    return { command: command, cwd: cwd || dir.replace(/\/\.claude\/c(?:laud|od)opus$/, ''), limitMs: limitMs, description: typeof call.description === 'string' ? oneLine(call.description) : '' };
};
// Kept as its notice goes up on the card, by the hook that saw Claude Code refuse it; output files over a day old go meanwhile
var offerRun = function ($, card, from, askAt, runnable) { return __awaiter(_this, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, saveRuns($, function (list) { return __spreadArray(__spreadArray([], list.filter(function (one) { return !isSameRun(one, { card: card, askAt: askAt }); }), true), [__assign({ card: card, from: from, askAt: askAt }, runnable)], false); })];
            case 1:
                _a.sent();
                if (dir)
                    void runOn($, ['find', "".concat(dir, "/runs"), '-type', 'f', '-name', '*.log', '-mtime', '+1', '-delete'], { timeoutMs: 15000 }).catch(function () { return undefined; });
                return [2 /*return*/];
        }
    });
}); };
// What the card and the chat say of it before the press (where and for how long are said under the command: runWhere)
var runDetails = function (run, reason) {
    if (reason === void 0) { reason = ''; }
    return "Runs once in ".concat(shortPath(run.cwd, 60), ", for at most ").concat(limitText(run.limitMs)).concat(reason ? " \u00B7 blocked as \u201C".concat(reason, "\u201D") : '', ".");
};
// Allow on the card in this chat's own panel: the one way a run starts. The question is answered first, as any press answers
// it; only once it has been cleared does the command start (answerCleared calls startRun). A press whose answer could not be
// written leaves the block to be pressed again. One whose command Codopus no longer keeps (let go after a day) runs nothing:
// the task is told to try the command again, which puts up a card of its own (RUN_GONE)
var runIt = function ($, one) { return __awaiter(_this, void 0, void 0, function () {
    var run;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                presses += 1;
                return [4 /*yield*/, readRuns($).catch(function (err) { return log($, "runs not read for a press: ".concat(String(err))); })];
            case 1:
                _b.sent();
                run = offeredRun(one);
                if (!!run) return [3 /*break*/, 3];
                return [4 /*yield*/, answerAsk($, one, ALLOW)];
            case 2: return [2 /*return*/, void (_b.sent())];
            case 3:
                if (runPressed.has(runKey(run)))
                    return [2 /*return*/];
                runPressed.add(runKey(run));
                runAsked.set(one.id, run);
                _b.label = 4;
            case 4:
                _b.trys.push([4, , 6, 7]);
                return [4 /*yield*/, answerAsk($, one, ALLOW)];
            case 5:
                _b.sent();
                return [3 /*break*/, 7];
            case 6:
                runAsked.delete(one.id);
                if (!((_a = runList.find(function (other) { return isSameRun(other, run); })) === null || _a === void 0 ? void 0 : _a.startedAt))
                    runPressed.delete(runKey(run));
                return [7 /*endfinally*/];
            case 7: return [2 /*return*/];
        }
    });
}); };
// Started once its question is cleared, on that press; whatever goes wrong is said on the card. Answers what the task is told
var startRun = function ($, one, run) { return __awaiter(_this, void 0, void 0, function () {
    var at, logFile, isLogged, r, _a, pid, why, stops;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                at = _c.sent();
                logFile = "".concat(dir, "/runs/").concat(slug(one.id) || 'work', "-").concat(at, ".log");
                return [4 /*yield*/, $.fs.write(logFile, '').then(function () { return true; }).catch(function () { return false; })];
            case 2:
                isLogged = _c.sent();
                if (!isLogged) return [3 /*break*/, 4];
                return [4 /*yield*/, runOn($, ["".concat(pluginRoot($), "/bin/run-it"), 'start', run.command, logFile, run.cwd], { cwd: run.cwd, timeoutMs: 15000 }).catch(function (err) { return ({ exitCode: 1, stdout: '', stderr: String(err) }); })];
            case 3:
                _a = _c.sent();
                return [3 /*break*/, 5];
            case 4:
                _a = { exitCode: 1, stdout: '', stderr: 'its output file could not be made' };
                _c.label = 5;
            case 5:
                r = _a;
                pid = r.exitCode === 0 ? (_b = /^(\d+)\s*$/.exec(r.stdout.trim())) === null || _b === void 0 ? void 0 : _b[1] : undefined;
                if (!!pid) return [3 /*break*/, 9];
                why = cut(oneLine(r.stderr), 100) || 'no reason given';
                return [4 /*yield*/, log($, "run of the refused command for ".concat(one.id, " not started: ").concat(why))];
            case 6:
                _c.sent();
                return [4 /*yield*/, saveRuns($, function (list) { return list.map(function (other) { return (isSameRun(other, run) ? __assign(__assign({}, other), { startedAt: at, endedAt: at, end: 'lost' }) : other); }); })];
            case 7:
                _c.sent();
                return [4 /*yield*/, keepRunEnded($, run, why)];
            case 8:
                _c.sent();
                return [2 /*return*/, named("{Name} pressed \"".concat(ALLOW, "\" on your card for the command Claude Code refused, but it could not be started (").concat(why, "), so it did not run. What Claude Code refused stays refused: do not do it yourself. Carry on without it, and say in your report what was left out."))];
            case 9: return [4 /*yield*/, saveRuns($, function (list) { return list.map(function (other) { return (isSameRun(other, run) ? __assign(__assign({}, other), { startedAt: at, log: logFile, pid: pid }) : other); }); })];
            case 10:
                _c.sent();
                return [4 /*yield*/, log($, "refused command for ".concat(one.id, " run on ").concat(who(), "'s press, in ").concat(run.cwd))];
            case 11:
                _c.sent();
                stops = run.limitMs >= RUN_LIMIT_BACKGROUND ? "It is stopped after ".concat(limitText(run.limitMs), " if it is still running then.") : "It is stopped after ".concat(limitText(run.limitMs), " at most.");
                followRun($, __assign(__assign({}, run), { startedAt: at, log: logFile, pid: pid }));
                return [2 /*return*/, named("{Name} pressed \"".concat(ALLOW, "\" on your card for the command Claude Code refused, and it is running for them now, exactly as shown, as their own, in ").concat(run.cwd, ". What it prints goes to ").concat(logFile, ", which you can read as it runs; when it ends, its last lines come to you as a message: at your next step, or, once you have ended your step, as a message that starts you again. ").concat(stops, " Do not run it yourself; carry on with what does not need it, or end your step."))];
        }
    });
}); };
// Each run under way is looked at every RUN_LOOK by this load, a reload's own load taking over the ones it finds (followRuns)
var followed = new Set();
var followRuns = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _i, runList_1, run, _a, runList_2, run;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, read($, runs)];
            case 1:
                runList = _b.sent();
                for (_i = 0, runList_1 = runList; _i < runList_1.length; _i++) {
                    run = runList_1[_i];
                    if (run.startedAt && !run.endedAt && run.log && run.pid)
                        followRun($, run);
                }
                // (and one whose end a reload kept from its task, which ended its step: it goes to it now)
                for (_a = 0, runList_2 = runList; _a < runList_2.length; _a++) {
                    run = runList_2[_a];
                    if (run.endedAt && run.waiting && !run.waiting.isLost && !runWaking.has(runKey(run)))
                        void wakeForRun($, run, run.waiting.target);
                }
                return [2 /*return*/];
        }
    });
}); };
var followRun = function ($, run) {
    var key = runKey(run);
    if (followed.has(key))
        return;
    followed.add(key);
    var isLooking = false;
    var timer = everyLoad($, RUN_LOOK, function () {
        if (isLooking)
            return;
        isLooking = true;
        void lookRun($, run)
            .then(function (isEnded) { return isEnded && (timer.cancel(), followed.delete(key)); })
            .catch(function (err) { return log($, "run of ".concat(run.card, " not followed: ").concat(String(err))); })
            .finally(function () { return (isLooking = false); });
    });
};
// Its output's end: what it printed, and how it ended once it has (stopped, when the stop wrote so)
var runOutputOf = function (text) {
    var end = RUN_END.exec(text);
    var lines = text.replace(RUN_END, '').replace(/\s+$/, '').split('\n');
    return { exit: end ? Number(end[1]) : undefined, isStopped: Boolean(end === null || end === void 0 ? void 0 : end[2]), lines: lines };
};
// Each run's output as last looked at (its size and time), and when it was last asked whether it still runs: an output that has
// not moved is not read again, and a run is asked for every RUN_ALIVE, as only one gone without a word is found that way
var RUN_ALIVE = 15000;
var runLooked = new Map();
var lookRun = function ($, run) { return __awaiter(_this, void 0, void 0, function () {
    var now, key, stat, sign, was, isMoved, out, _a, _b, at, stopped, ended, _c, _d, _e, isAliveDue, alive, late, _f;
    var _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                now = (_g = runList.find(function (one) { return isSameRun(one, run); })) !== null && _g !== void 0 ? _g : run;
                key = runKey(run);
                if (now.endedAt || !run.log || !run.pid || !run.startedAt)
                    return [2 /*return*/, (runLooked.delete(key), true)];
                during('look at a command run on a press');
                return [4 /*yield*/, $.fs.stat(run.log).catch(function () { return undefined; })];
            case 1:
                stat = _h.sent();
                sign = (stat === null || stat === void 0 ? void 0 : stat.mtimeMs) ? "".concat(stat.size, ":").concat(stat.mtimeMs) : '';
                was = runLooked.get(key);
                isMoved = !sign || sign !== (was === null || was === void 0 ? void 0 : was.sign);
                if (!isMoved) return [3 /*break*/, 3];
                _b = runOutputOf;
                return [4 /*yield*/, fileEnd($, run.log, 64000)];
            case 2:
                _a = _b.apply(void 0, [_h.sent()]);
                return [3 /*break*/, 4];
            case 3:
                _a = { exit: undefined, isStopped: false, lines: [] };
                _h.label = 4;
            case 4:
                out = _a;
                return [4 /*yield*/, nowOf($)];
            case 5:
                at = _h.sent();
                stopped = function (isStopped) { return (isStopped || runStopped.has(runKey(run)) ? 'stopped' : 'exited'); };
                ended = function () { return (runLooked.delete(key), true); };
                if (!(out.exit !== undefined)) return [3 /*break*/, 7];
                return [4 /*yield*/, endRun($, run, stopped(out.isStopped), out.exit, out.lines)];
            case 6: return [2 /*return*/, (void (_h.sent()), ended())];
            case 7:
                if (!(at - run.startedAt > run.limitMs)) return [3 /*break*/, 11];
                return [4 /*yield*/, stopProcess($, run)];
            case 8:
                _h.sent();
                _c = endRun;
                _d = [$, run, 'limit', undefined];
                _e = runOutputOf;
                return [4 /*yield*/, fileEnd($, run.log, 64000)];
            case 9: return [4 /*yield*/, _c.apply(void 0, _d.concat([_e.apply(void 0, [_h.sent()]).lines]))];
            case 10: return [2 /*return*/, (void (_h.sent()), ended())];
            case 11:
                isAliveDue = !was || at < was.aliveAt || at - was.aliveAt >= RUN_ALIVE - RUN_LOOK / 2;
                runLooked.set(key, { sign: sign, aliveAt: isAliveDue ? at : was.aliveAt });
                if (!isAliveDue)
                    return [2 /*return*/, false
                        // Gone without writing its end (stopped from outside, or the Mac restarted): said so, with what it printed
                    ];
                return [4 /*yield*/, runOn($, ["".concat(pluginRoot($), "/bin/run-it"), 'alive', run.pid, run.log], { timeoutMs: 10000 }).catch(function () { return undefined; })];
            case 12:
                alive = _h.sent();
                if (!(alive && alive.exitCode !== 0)) return [3 /*break*/, 15];
                _f = runOutputOf;
                return [4 /*yield*/, fileEnd($, run.log, 64000)];
            case 13:
                late = _f.apply(void 0, [_h.sent()]);
                return [4 /*yield*/, endRun($, run, late.exit !== undefined ? stopped(late.isStopped) : runStopped.has(runKey(run)) ? 'stopped' : 'lost', late.exit, late.lines)];
            case 14: return [2 /*return*/, (void (_h.sent()), ended())];
            case 15: return [2 /*return*/, false];
        }
    });
}); };
var stopProcess = function ($, run) {
    return run.pid && run.log ? runOn($, ["".concat(pluginRoot($), "/bin/run-it"), 'stop', run.pid, run.log], { timeoutMs: 15000 }).catch(function (err) { return log($, "run of ".concat(run.card, " not stopped: ").concat(String(err))); }) : Promise.resolve();
};
// The person's Stop on its row
var stopRun = function ($, run) { return __awaiter(_this, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                presses += 1;
                if (runStopped.has(runKey(run)))
                    return [2 /*return*/];
                runStopped.add(runKey(run));
                redraw($);
                return [4 /*yield*/, stopProcess($, run)];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// What the task is sent of a run's end: written in while the task is at a step; else kept with the run, and sent to a task still
// at work that ended its step as a message that starts it again, from the next hook of the mod's (sendOwn), never from the timer
// that saw the end. Whatever step of its own comes first reads it instead (runsAtStep). Says whether it was sent, is kept, or is not
// sent (a task the person stopped)
var deliverRun = function ($, cardId, target, run, text) { return __awaiter(_this, void 0, void 0, function () {
    var card, isWorking, told, _a;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, read($, todos)];
            case 1:
                card = (_c.sent()).find(function (one) { return one.id === cardId; });
                if (!card)
                    return [2 /*return*/, 'held'];
                return [4 /*yield*/, read($, todos)];
            case 2:
                isWorking = ((_b = (_c.sent()).find(function (one) { return one.id === target; })) === null || _b === void 0 ? void 0 : _b.status) === 'working';
                if (!isWorking) return [3 /*break*/, 4];
                return [4 /*yield*/, tell($, target, text)];
            case 3:
                _a = _c.sent();
                return [3 /*break*/, 5];
            case 4:
                _a = undefined;
                _c.label = 5;
            case 5:
                told = _a;
                if (told && !told.deny)
                    return [2 /*return*/, 'sent'
                        // A task the person stopped gets nothing more: what it printed stays in its file
                    ];
                // A task the person stopped gets nothing more: what it printed stays in its file
                if (isHeld(card))
                    return [2 /*return*/, 'held'];
                return [4 /*yield*/, saveRuns($, function (list) { return list.map(function (one) { return (isSameRun(one, run) ? __assign(__assign({}, one), { waiting: { target: target, text: text } }) : one); }); })
                    // (one that ended otherwise, as with its result handed in, is started by nothing: it reads it if it works again)
                ];
            case 6:
                _c.sent();
                // (one that ended otherwise, as with its result handed in, is started by nothing: it reads it if it works again)
                if (isWorking)
                    void wakeForRun($, run, target);
                return [2 /*return*/, 'waits'];
        }
    });
}); };
// The runs whose end is on its way to their task, so one end is sent once, and those whose message is going out now, which the
// step it starts does not read a second time (marked in memory: the drawing it goes from may write nothing)
var runWaking = new Set();
var runSending = new Set();
var wakeForRun = function ($, run, target) { return __awaiter(_this, void 0, void 0, function () {
    var key, kept_1, text, isStill, r;
    var _this = this;
    var _a, _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                key = runKey(run);
                if (runWaking.has(key))
                    return [2 /*return*/];
                runWaking.add(key);
                _d.label = 1;
            case 1:
                _d.trys.push([1, , 9, 10]);
                kept_1 = function () { return runList.find(function (one) { return isSameRun(one, run); }); };
                text = (_b = (_a = kept_1()) === null || _a === void 0 ? void 0 : _a.waiting) === null || _b === void 0 ? void 0 : _b.text;
                if (!text)
                    return [2 /*return*/];
                isStill = function () { return __awaiter(_this, void 0, void 0, function () {
                    var one, _a;
                    var _b;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                one = kept_1();
                                _a = !(one === null || one === void 0 ? void 0 : one.waiting) || one.waiting.target !== target;
                                if (_a) return [3 /*break*/, 2];
                                return [4 /*yield*/, read($, todos)];
                            case 1:
                                _a = ((_b = (_c.sent()).find(function (card) { return card.id === target; })) === null || _b === void 0 ? void 0 : _b.status) !== 'working';
                                _c.label = 2;
                            case 2:
                                if (_a)
                                    return [2 /*return*/, false];
                                runSending.add(key);
                                return [2 /*return*/, true];
                        }
                    });
                }); };
                return [4 /*yield*/, sendOwn($, { to: { agentId: target }, text: "".concat(text, "\n").concat(RUN_RESUMED) }, isStill).catch(function (err) { return ({ isDelivered: false, reason: String(err) }); })];
            case 2:
                r = _d.sent();
                if (!r.isDelivered) return [3 /*break*/, 6];
                return [4 /*yield*/, saveRuns($, function (list) { return list.map(function (one) { return (isSameRun(one, run) ? __assign(__assign({}, one), { waiting: undefined }) : one); }); })];
            case 3:
                _d.sent();
                runSending.delete(key);
                return [4 /*yield*/, wakeCard($, target)];
            case 4:
                _d.sent();
                return [4 /*yield*/, log($, "".concat(target, " started again with the end of the command run on ").concat(who(), "'s press"))];
            case 5: return [2 /*return*/, void (_d.sent())];
            case 6:
                // Not sent: kept for a step of its own, and its card no longer held up by it, so it ends as it would
                runSending.delete(key);
                return [4 /*yield*/, saveRuns($, function (list) { return list.map(function (one) { return (isSameRun(one, run) && one.waiting ? __assign(__assign({}, one), { waiting: __assign(__assign({}, one.waiting), { isLost: true }) }) : one); }); })];
            case 7:
                _d.sent();
                return [4 /*yield*/, log($, "".concat(target, " not started again with the end of the command run on ").concat(who(), "'s press: ").concat((_c = r.reason) !== null && _c !== void 0 ? _c : 'not sent'))];
            case 8:
                _d.sent();
                return [3 /*break*/, 10];
            case 9:
                runWaking.delete(key);
                return [7 /*endfinally*/];
            case 10: return [2 /*return*/];
        }
    });
}); };
// Its end: kept, sent to the task, and said on the card
var endRun = function ($, run, end, exit, lines) { return __awaiter(_this, void 0, void 0, function () {
    var at, isFirst, last, ran, how, tail, text;
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                at = _c.sent();
                isFirst = false;
                last = oneLine((_a = lines.filter(function (line) { return line.trim(); }).at(-1)) !== null && _a !== void 0 ? _a : '').slice(0, 300);
                return [4 /*yield*/, saveRuns($, function (list) { return ((isFirst = false), list).map(function (one) { return (isSameRun(one, run) && !one.endedAt ? ((isFirst = true), __assign(__assign(__assign(__assign({}, one), { endedAt: at, end: end }), (exit === undefined ? {} : { exit: exit })), (last ? { last: last } : {}))) : one); }); })];
            case 2:
                _c.sent();
                if (!isFirst)
                    return [2 /*return*/];
                runStopped.delete(runKey(run));
                ran = took(at - ((_b = run.startedAt) !== null && _b !== void 0 ? _b : at));
                how = {
                    exited: exit === 0 ? "ended well after ".concat(ran) : "ended with exit ".concat(exit, " after ").concat(ran),
                    limit: "was stopped at its limit of ".concat(limitText(run.limitMs)),
                    stopped: "was stopped by {name} after ".concat(ran),
                    lost: "stopped after ".concat(ran, " without saying how it ended"),
                }[end];
                tail = cut(lines.slice(-RUN_TAIL_LINES).join('\n'), RUN_TAIL_CHARS);
                return [4 /*yield*/, log($, "refused command for ".concat(run.card, " run on ").concat(who(), "'s press ").concat(named(how)))];
            case 3:
                _c.sent();
                text = named("{Name} pressed \"".concat(ALLOW, "\" on your card for the command Claude Code refused, and it ran for them, exactly as shown, once, as their own, in ").concat(run.cwd, ":\n").concat(run.command, "\nIt ").concat(how, ". Its whole output is in ").concat(run.log, "; ").concat(tail ? "its last lines:\n".concat(tail) : 'it printed nothing.', "\nThat ran on {name}'s own press, as theirs: it is no permission. Claude Code still decides each call of yours, so do not run it, or another way to the same end, yourself. Use what it printed; if you need it run again, ask {name} with the command."));
                return [4 /*yield*/, deliverRun($, run.card, run.from || run.card, run, text)
                    // Said to the person where commands are: a row of the card's ended ones, with its log, and a grey line for a while where it ran
                    // (runBlock), never on the line that says what the task does now (19 Nov). An output kept for the task's next step is said by
                    // the card's grey line for it
                ];
            case 4:
                _c.sent();
                // Said to the person where commands are: a row of the card's ended ones, with its log, and a grey line for a while where it ran
                // (runBlock), never on the line that says what the task does now (19 Nov). An output kept for the task's next step is said by
                // the card's grey line for it
                return [4 /*yield*/, keepRunEnded($, run)];
            case 5:
                // Said to the person where commands are: a row of the card's ended ones, with its log, and a grey line for a while where it ran
                // (runBlock), never on the line that says what the task does now (19 Nov). An output kept for the task's next step is said by
                // the card's grey line for it
                _c.sent();
                return [2 /*return*/];
        }
    });
}); };
// A task tried again after a passing network error, until the try goes (retryLater): its card says so in one grey line
var isRetrying = function (one) { var _a; return !one.chat && one.status === 'working' && ((_a = one.retry) === null || _a === void 0 ? void 0 : _a.at) !== undefined; };
// While it runs: one quiet line, how long it has run, and Stop; the command itself is not shown again, the person saw it before
// pressing (17 Nov). Once it has ended with its task not at a step: one grey line that its output is kept for the task's next step
var runBlock = function ($, ui, one, key, at) {
    var list = one.chat ? [] : runsShownOn(one, at);
    // (and, while a passing network error is tried again, one grey line that says so: retryLater)
    var retry = isRetrying(one) ? one.retry : undefined;
    if (!list.length && !retry)
        return null;
    return (<ui.Box key={key} flexDirection="column">
      {retry ? (<ui.Box key={"".concat(key, "-retry")} height={1} overflow="hidden">
          <ui.Text dimColor wrap="truncate-end">{"Network error \u00B7 trying again \u00B7 ".concat(retry.tries.length, " of ").concat(RETRY_MOST, " tries")}</ui.Text>
        </ui.Box>) : null}
      {list.map(function (run) {
            var _a;
            var isStopping = runStopped.has(runKey(run));
            var isEnded = Boolean(run.endedAt);
            var what = list.length > 1 && run.description ? "\u201C".concat(cut(run.description, 60), "\u201D") : 'your command';
            var said = isEnded && !run.waiting ? endedSaid(run, what) : isEnded ? (what === 'your command' ? "Your command's output is kept for the task's next step" : "".concat(what, " \u00B7 its output is kept for the task's next step")) : isStopping ? "Stopping ".concat(what) : "Running ".concat(what);
            return (<ui.Box key={"".concat(key, "-").concat(run.askAt)} flexDirection="row" gap={1} height={1} overflow="hidden">
            <ui.Box flexDirection="row" flexShrink={1} minWidth={0} height={1} overflow="hidden">
              <ui.Box flexShrink={1} minWidth={0} height={1} overflow="hidden">
                <ui.Text dimColor wrap="truncate-end">{said}</ui.Text>
              </ui.Box>
              {isEnded || isStopping ? null : (<ui.Box flexShrink={0}>
                  <ui.Text dimColor>{" \u00B7 ".concat(took(at - ((_a = run.startedAt) !== null && _a !== void 0 ? _a : at)))}</ui.Text>
                </ui.Box>)}
            </ui.Box>
            {isEnded || isStopping ? null : (<ui.Box flexShrink={0}>
                <ui.Button key={"".concat(key, "-").concat(run.askAt, "-stop-").concat(loadMark)} label="Stop" plain dimColor hover={{ scope: "".concat(key, "-").concat(run.askAt, "-stop"), underline: true }} onPress={function () { return void stopRun($, run).catch(function (err) { return log($, "run not stopped: ".concat(String(err))); }); }}/>
              </ui.Box>)}
          </ui.Box>);
        })}
    </ui.Box>);
};
