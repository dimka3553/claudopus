// The chat's own life: its start and end, each message and reply, compaction, and what it is told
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
// How full this chat's context is, against the window the app's own panel measures it by
var measure = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var context, window, m;
    var _a, _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0: return [4 /*yield*/, $.session.usage({ breakdown: 'summary' }).catch(function () { return undefined; })];
            case 1:
                context = (_a = (_d.sent())) === null || _a === void 0 ? void 0 : _a.context;
                window = (_c = (_b = context === null || context === void 0 ? void 0 : context.breakdown) === null || _b === void 0 ? void 0 : _b.rawMaxTokens) !== null && _c !== void 0 ? _c : context === null || context === void 0 ? void 0 : context.window;
                return [4 /*yield*/, readWindows($)];
            case 2:
                _d.sent();
                return [4 /*yield*/, update($, me, function (one) { var _a; return (__assign(__assign({}, one), { tokens: (_a = context === null || context === void 0 ? void 0 : context.tokens) !== null && _a !== void 0 ? _a : one.tokens, window: window !== null && window !== void 0 ? window : one.window })); })];
            case 3:
                m = _d.sent();
                return [4 /*yield*/, learnWindow($, m.window)];
            case 4:
                _d.sent();
                return [2 /*return*/, m];
        }
    });
}); };
// ---- After each reply: the size, the answer, the asks and the title ----
var afterReply = function ($, text, answer) { return __awaiter(_this, void 0, void 0, function () {
    var title, m, isRelay, r, lines, asks, named;
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, measure($)];
            case 1:
                _c.sent();
                return [4 /*yield*/, appTitle($)];
            case 2:
                title = _c.sent();
                return [4 /*yield*/, update($, me, function (one) { return (__assign(__assign({}, one), { title: title || one.title })); })
                    // A server is looked for while the chat that started it is still above it
                ];
            case 3:
                m = _c.sent();
                // A server is looked for while the chat that started it is still above it
                return [4 /*yield*/, scanServers($).catch(function (err) { return log($, "servers not read: ".concat(String(err))); })
                    // What Claude answered is kept beside what the person said, so a search finds what happened as well as what was asked
                ];
            case 4:
                // A server is looked for while the chat that started it is still above it
                _c.sent();
                if (!answer.trim()) return [3 /*break*/, 6];
                return [4 /*yield*/, appendWords($, m.id, "### Claude ".concat(new Date().toISOString(), "\n").concat(answer.trim(), "\n\n")).catch(function (err) { return log($, "answer not saved: ".concat(String(err))); })];
            case 5:
                _c.sent();
                _c.label = 6;
            case 6:
                isRelay = !text.trim();
                if (isRelay && answer.trim().length < 200)
                    return [2 /*return*/];
                return [4 /*yield*/, $.model.complete({
                        model: 'sonnet',
                        system: ASKS_SYSTEM,
                        prompt: "Current title: ".concat(m.title || '(none)', "\n\nUser message:\n\"\"\"\n").concat(isRelay ? '(none: this reply relays the result of a background agent)' : clip(text, 3000), "\n\"\"\"\n\nAssistant reply (shortened):\n\"\"\"\n").concat(clip(answer, isRelay ? 1500 : 600), "\n\"\"\""),
                        maxTokens: 500,
                    })];
            case 7:
                r = _c.sent();
                if (!r.isAnswered)
                    return [2 /*return*/];
                lines = r.text.split('\n').map(function (line) { return line.trim(); });
                asks = lines.filter(function (line) { return line.startsWith('- ') || /^did:/i.test(line); });
                if (!asks.length) return [3 /*break*/, 9];
                return [4 /*yield*/, appendAsks($, m.id, "## ".concat(new Date().toISOString(), "\n").concat(asks.join('\n'), "\n\n"))];
            case 8:
                _c.sent();
                _c.label = 9;
            case 9:
                named = (_b = (_a = lines.find(function (line) { return /^title:/i.test(line); })) === null || _a === void 0 ? void 0 : _a.replace(/^title:\s*/i, '').trim()) !== null && _b !== void 0 ? _b : '';
                if (!(named && named !== m.title && named.length <= 80)) return [3 /*break*/, 11];
                return [4 /*yield*/, $.mcp
                        .call('ccd_session_mgmt', 'set_session_title', { session_id: 'self', title: named })
                        .then(function () { return update($, me, function (one) { return (__assign(__assign({}, one), { title: named })); }); })
                        .catch(function () { return undefined; })];
            case 10:
                _c.sent();
                _c.label = 11;
            case 11: return [2 /*return*/];
        }
    });
}); };
// As a turn ends the engine may still list its run as running for a moment: it is looked at again this long after
var HELD_LOOK = 1500;
// The notices with nothing new let in since the chat's last turn started, each whole; the turns to answer with no model
var quietHeld = new Set();
var quietTurns = new Set();
// The notices of tasks' ends let in since then whose short results Codopus passes on itself (reportsFor), with that reply; the
// turns made of them, with their reply
var resultsHeld = new Map();
var resultTurns = new Map();
// Such a turn that showed the pictures of the questions it says, with the lines it says in its next step (workHooks' turn.step);
// how many such calls were made, for their ids; whether this engine has SendUserFile, as last described to a model
var waitsAfterPictures = new Map();
var picturesCalls = 0;
var canSendFiles = false;
var picturesSent = new Set();
// A turn of a task or helper ends (chatHooks' turn.complete). A turn that ends is a pause, not the end: a task ends only by
// handing in its result, which made its card done as the hand-back went through (workHooks' tool.call). Stopped, its card is
// stopped; ended by an error, it failed and says so. Any other stays at work: Claude Code starts its next step when a command or
// a helper of its own ends, or when the person's answer or words reach it. A run that is over with nothing of its own running and
// nothing waiting for the person is ended by lookOver
var agentTurnEnded = function ($, e, id, done) { return __awaiter(_this, void 0, void 0, function () {
    var now, said, answer, isHanded, how, passing, _a, isRetried, _b, look, _c;
    var _this = this;
    var _d, _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0: return [4 /*yield*/, nowOf($)
                // A turn that handed in its result and says nothing after has that result as its answer; the line Claude Code's press was
                // answered with is no answer of its own (its card keeps what it said before)
            ];
            case 1:
                now = _g.sent();
                said = ((_d = e.answer) !== null && _d !== void 0 ? _d : '').trim();
                answer = ((said === PRESS_ANSWER ? '' : said) || handedBack.get(id) || '').slice(0, ANSWER_CHARS);
                isHanded = handedBack.delete(id);
                how = e.isAborted ? 'stopped' : e.reason === 'error' || e.reason === 'refusal' ? 'failed' : 'done';
                if (!(how === 'failed' && e.reason === 'error' && dir && !isOff)) return [3 /*break*/, 3];
                return [4 /*yield*/, passingError($, id, said).catch(function () { return ''; })];
            case 2:
                _a = _g.sent();
                return [3 /*break*/, 4];
            case 3:
                _a = '';
                _g.label = 4;
            case 4:
                passing = _a;
                _b = Boolean(passing);
                if (!_b) return [3 /*break*/, 6];
                return [4 /*yield*/, retryLater($, id, passing).catch(function (err) { return (void log($, "work ".concat(id, " not tried again: ").concat(String(err))), false); })];
            case 5:
                _b = (_g.sent());
                _g.label = 6;
            case 6:
                isRetried = _b;
                return [4 /*yield*/, changeTodos($, function (list) {
                        return list.map(function (one) {
                            // (a task whose result went through is done already, and one ended meanwhile stays as it ended)
                            if (one.id !== id || one.status !== 'working')
                                return one;
                            // (stopped for a message the person sent with Stop and send, which starts it again: it stays at work)
                            if (how === 'stopped' && interrupting.has(id))
                                return one;
                            // (stopped by no one here, as when the app quits and stops every task, it says so: a load in the next process takes one that
                            // stopped so as the process ended for cut off, never for stopped: noteClosed)
                            if (how === 'stopped' && !one.parentId && !stoppedHere.has(id) && !pressed.has(id))
                                return __assign(__assign({}, ended(one, stoppedAs(one), now)), (hasReport(one) ? {} : { stoppedUnasked: true }));
                            if (how === 'stopped')
                                return ended(one, stoppedAs(one), now);
                            if (how === 'failed' && isRetried)
                                return one;
                            if (how === 'failed')
                                return __assign(__assign({}, ended(one, 'failed', now)), { answer: answer || one.answer, why: WHY_ERROR });
                            // A helper's hand-back ends it: its result went to its task
                            if (isHanded && one.parentId)
                                return __assign(__assign({}, ended(one, 'done', now)), { answer: answer || one.answer });
                            return answer ? __assign(__assign({}, one), { answer: answer }) : one;
                        });
                    })
                    // Its run may be over: with nothing of its own running and nothing waiting for the person, it is (lookOver), now or once the
                    // engine no longer lists it as running
                ];
            case 7:
                _g.sent();
                look = function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _a = lookOver;
                            _b = [$];
                            return [4 /*yield*/, $.agent.list().catch(function () { return []; })];
                        case 1:
                            _b = _b.concat([_c.sent()]);
                            return [4 /*yield*/, nowOf($)];
                        case 2: return [2 /*return*/, _a.apply(void 0, _b.concat([_c.sent(), id]))];
                    }
                }); }); };
                if (!(how === 'done')) return [3 /*break*/, 9];
                return [4 /*yield*/, look().catch(function (err) { return log($, "work ".concat(id, " not looked at as its turn ended: ").concat(String(err))); })];
            case 8:
                _g.sent();
                _g.label = 9;
            case 9:
                _c = how === 'done';
                if (!_c) return [3 /*break*/, 11];
                return [4 /*yield*/, ownCards($)];
            case 10:
                _c = ((_e = (_g.sent()).find(function (one) { return one.id === id; })) === null || _e === void 0 ? void 0 : _e.status) === 'working';
                _g.label = 11;
            case 11:
                if (_c)
                    $.clock.after(HELD_LOOK, function () { return void look().catch(function (err) { return log($, "work ".concat(id, " not looked at again: ").concat(String(err))); }); });
                return [4 /*yield*/, lookEnds($)
                    // A reply it never read goes to the chat; work still at work reads it at its next step
                ];
            case 12:
                _g.sent();
                return [4 /*yield*/, ownCards($)];
            case 13:
                if (!(((_f = (_g.sent()).find(function (one) { return one.id === id; })) === null || _f === void 0 ? void 0 : _f.status) !== 'working')) return [3 /*break*/, 15];
                return [4 /*yield*/, replyUnread($, id).catch(function (err) { return log($, "reply not passed on: ".concat(String(err))); })];
            case 14:
                _g.sent();
                _g.label = 15;
            case 15:
                if (!wakes.length) return [3 /*break*/, 17];
                return [4 /*yield*/, sendWakes($).catch(function (err) { return log($, "answer not sent: ".concat(String(err))); })];
            case 16:
                _g.sent();
                _g.label = 17;
            case 17: return [4 /*yield*/, saveKeep($).catch(function (err) { return log($, "work at work not kept: ".concat(String(err))); })];
            case 18:
                _g.sent();
                return [2 /*return*/, done];
        }
    });
}); };
// The tasks and helpers whose turn's end is being taken up now: the list's look leaves them to it
var turnEnding = new Set();
var RULES_KEPT_FOR = 30 * 24 * 3600000;
var RULES_CHAT = /^[A-Za-z0-9_-]{1,80}$/;
var rulesDir = function () { return "".concat(dir, "/live/rules"); };
var rulesKept;
var rulesKeeping = Promise.resolve();
var keptRule = function ($, key, make) {
    // One at a time, so two requests of a chat never keep two texts
    var run = rulesKeeping.then(function () { return __awaiter(_this, void 0, void 0, function () {
        var id, text, kept, value, held, made;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, $.session.id()];
                case 1:
                    id = _b.sent();
                    if (!dir || !RULES_CHAT.test(id))
                        return [2 /*return*/, make()];
                    if (!((rulesKept === null || rulesKept === void 0 ? void 0 : rulesKept.id) !== id)) return [3 /*break*/, 3];
                    return [4 /*yield*/, readOr($, "".concat(rulesDir(), "/").concat(id, ".json"))];
                case 2:
                    text = _b.sent();
                    kept = {};
                    try {
                        value = JSON.parse(text || '{}');
                        if (value && typeof value === 'object' && !Array.isArray(value))
                            kept = value;
                    }
                    catch (_c) {
                        // A file that does not parse keeps nothing: the texts are made again, once
                    }
                    rulesKept = { id: id, kept: kept };
                    _b.label = 3;
                case 3:
                    held = rulesKept.kept[key];
                    if (held !== undefined)
                        return [2 /*return*/, held];
                    return [4 /*yield*/, make()];
                case 4:
                    made = _b.sent();
                    rulesKept = { id: id, kept: __assign(__assign({}, rulesKept.kept), (_a = {}, _a[key] = made, _a)) };
                    return [4 /*yield*/, $.fs.write("".concat(rulesDir(), "/").concat(id, ".json"), JSON.stringify(rulesKept.kept))];
                case 5:
                    _b.sent();
                    return [2 /*return*/, made];
            }
        });
    }); });
    rulesKeeping = run.catch(function () { return undefined; });
    return run;
};
// As a chat loads: its own kept rules count as used now, and those of chats not opened for a month go
var tidyKeptRules = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var now, _i, _a, entry, path, text;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (!dir)
                    return [2 /*return*/];
                return [4 /*yield*/, nowOf($)];
            case 1:
                now = _b.sent();
                _i = 0;
                return [4 /*yield*/, $.fs.list(rulesDir()).catch(function () { return []; })];
            case 2:
                _a = _b.sent();
                _b.label = 3;
            case 3:
                if (!(_i < _a.length)) return [3 /*break*/, 9];
                entry = _a[_i];
                if (entry.kind !== 'file' || !entry.name.endsWith('.json'))
                    return [3 /*break*/, 8];
                path = "".concat(rulesDir(), "/").concat(entry.name);
                if (!(entry.name === "".concat(id, ".json"))) return [3 /*break*/, 6];
                return [4 /*yield*/, readOr($, path)];
            case 4:
                text = _b.sent();
                if (!text) return [3 /*break*/, 6];
                return [4 /*yield*/, $.fs.write(path, text)];
            case 5:
                _b.sent();
                _b.label = 6;
            case 6:
                if (!(entry.name !== "".concat(id, ".json") && entry.mtimeMs && now - entry.mtimeMs > RULES_KEPT_FOR)) return [3 /*break*/, 8];
                return [4 /*yield*/, runOn($, ['rm', '-f', path]).catch(function () { return undefined; })];
            case 7:
                _b.sent();
                _b.label = 8;
            case 8:
                _i++;
                return [3 /*break*/, 3];
            case 9: return [2 /*return*/];
        }
    });
}); };
// Codopus was called Claudopus, and kept its memory in ~/.claude/claudopus: the first load after the rename moves that folder to
// ~/.claude/codopus and leaves a link by the old name, so a copy of the old name still running, a task's instructions and every
// path written before it reach the same folder. One chat moves it, under a lock the others see (a lock left by a chat that closed
// mid-move is taken over after ten minutes); a folder by the new name made before the move (a release run's lock) keeps what it has,
// what only the old folder has moves in, folder by folder, and a file both have is kept aside in the old folder, renamed with the date. On Windows a link is made
// only where Windows allows one, never a copy. Then the person's rules for the old name's tools and commands are given the new name's
var MEMORY_MOVE = "o=$1 n=$2; export MSYS=winsymlinks:nativestrict\nmerge() {\n  for f in \"$1\"/* \"$1\"/.[!.]*; do\n    [ -e \"$f\" ] || [ -L \"$f\" ] || continue; b=${f##*/}\n    if [ ! -e \"$2/$b\" ] && [ ! -L \"$2/$b\" ]; then mv \"$f\" \"$2/$b\"\n    elif [ -d \"$f\" ] && [ ! -L \"$f\" ] && [ -d \"$2/$b\" ] && [ ! -L \"$2/$b\" ]; then (merge \"$f\" \"$2/$b\"); rmdir \"$f\" 2>/dev/null; fi\n  done\n}\nif [ -d \"$o\" ] && [ ! -L \"$o\" ]; then\n  find \"$o.moving\" -maxdepth 0 -mmin +10 -exec rmdir {} ; 2>/dev/null\n  if mkdir \"$o.moving\" 2>/dev/null; then\n    if [ -d \"$o\" ] && [ ! -L \"$o\" ]; then\n      if [ ! -e \"$n\" ]; then mv \"$o\" \"$n\" && echo moved\n      else\n        merge \"$o\" \"$n\"\n        rmdir \"$o\" 2>/dev/null || mv \"$o\" \"$o-before-codopus-$(date +%Y%m%d%H%M%S)\"; echo merged\n      fi\n      [ -e \"$o\" ] || ln -s codopus \"$o\" 2>/dev/null || true\n    fi\n    rmdir \"$o.moving\"\n  fi\nfi";
var memoryMoved = function ($, home, claude) { return __awaiter(_this, void 0, void 0, function () {
    var old, now, said, isThere, at, _a;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                old = "".concat(home, "/.claude/claudopus");
                now = "".concat(home, "/.claude/codopus");
                return [4 /*yield*/, runOn($, ['sh', '-c', MEMORY_MOVE, 'sh', old, now], { timeoutMs: 120000 }).catch(function () { return undefined; })];
            case 1:
                said = (_c = (_b = (_d.sent())) === null || _b === void 0 ? void 0 : _b.stdout.trim()) !== null && _c !== void 0 ? _c : '';
                return [4 /*yield*/, $.fs.exists(now).catch(function () { return false; })];
            case 2:
                isThere = _d.sent();
                _a = isThere;
                if (_a) return [3 /*break*/, 4];
                return [4 /*yield*/, $.fs.exists(old).catch(function () { return false; })];
            case 3:
                _a = !(_d.sent());
                _d.label = 4;
            case 4:
                at = _a ? now : old;
                if (!said) return [3 /*break*/, 7];
                dir = at;
                return [4 /*yield*/, log($, "Claudopus's memory ".concat(said === 'moved' ? 'moved' : 'brought in', " from ").concat(old, " to ").concat(now, ", with a link by the old name"))];
            case 5:
                _d.sent();
                return [4 /*yield*/, renamedRules($, "".concat(claude, "/settings.json")).catch(function (err) { return log($, "rules for the old name not renamed: ".concat(String(err))); })];
            case 6:
                _d.sent();
                _d.label = 7;
            case 7: return [2 /*return*/, at];
        }
    });
}); };
// The person's own allow and deny rules naming the old name's tools or commands, each given again for the new name beside it
var renamedRules = function ($, settings) { return __awaiter(_this, void 0, void 0, function () {
    var text, d, renamed, added, _i, _a, kind, list, _b, _c, rule;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0: return [4 /*yield*/, $.fs.read(settings).catch(function () { return ''; })];
            case 1:
                text = _d.sent();
                if (!text.trim() || /[-:[,\s]\d{16,}|\d\.\d{16,}/.test(text))
                    return [2 /*return*/];
                d = parsedOr(text, undefined);
                if (!d || typeof d !== 'object' || Array.isArray(d) || !d.permissions || typeof d.permissions !== 'object')
                    return [2 /*return*/];
                renamed = function (rule) { return rule.replaceAll('mcp__claudopus__', 'mcp__codopus__').replaceAll('/mods/claudopus/bin/', '/mods/codopus/bin/').replace(/\/plugins\/cache\/claudopus\/claudopus\/[^/]+\/bin\//g, '/plugins/cache/codopus/codopus/*/bin/'); };
                added = 0;
                for (_i = 0, _a = ['allow', 'ask', 'deny']; _i < _a.length; _i++) {
                    kind = _a[_i];
                    list = d.permissions[kind];
                    if (!Array.isArray(list))
                        continue;
                    for (_b = 0, _c = __spreadArray([], list, true); _b < _c.length; _b++) {
                        rule = _c[_b];
                        if (typeof rule === 'string' && renamed(rule) !== rule && !list.includes(renamed(rule)))
                            (list.push(renamed(rule)), (added += 1));
                    }
                }
                if (!added)
                    return [2 /*return*/];
                return [4 /*yield*/, $.fs.write(settings, "".concat(JSON.stringify(d, null, 2), "\n"))];
            case 2:
                _d.sent();
                return [4 /*yield*/, log($, "".concat(added, " of your rules for Claudopus's tools and commands were given again for Codopus in ").concat(settings))];
            case 3:
                _d.sent();
                return [2 /*return*/];
        }
    });
}); };
var chatHooks = function (on) {
    on('session.start', function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var begun, home, timing, hold_1, _a, _b, _i, _c, _d, art, file, text, _e, id, title, isOld, _f, _g, pane, isNew, isRunning, choice, _h, _j, _k, now, last, _l, _m, _o, _p, one, seconds, _q;
        var _r, _s, _t, _u;
        var _this = this;
        var _v, _w, _x, _y;
        return __generator(this, function (_z) {
            switch (_z.label) {
                case 0: return [4 /*yield*/, knowSystem($).catch(function () { return undefined; })
                    // A load, first or a reload, starts looking afresh: nothing that ended before it is announced
                ];
                case 1:
                    _z.sent();
                    // A load, first or a reload, starts looking afresh: nothing that ended before it is announced
                    lastSeen = undefined;
                    // and reads the list of work from the engine again
                    cardsKept = undefined;
                    othersKept = undefined;
                    // and reads its own copy's version again
                    loadedVersion = undefined;
                    // and takes nothing it knew of the person's settings and texts as sealed: the kept copy is checked again
                    knownSeen = undefined;
                    // and looks over the results given once more (resultsUnsaid)
                    isUnsaidRead = false;
                    resultsOnWay.clear();
                    return [4 /*yield*/, next(e)];
                case 2:
                    begun = _z.sent();
                    return [4 /*yield*/, homeFolder($)];
                case 3:
                    home = (_v = (_z.sent())) !== null && _v !== void 0 ? _v : '';
                    return [4 /*yield*/, configDir($)];
                case 4:
                    claudeDir = _z.sent();
                    return [4 /*yield*/, memoryMoved($, home, claudeDir)
                        // How late the mod's own timer comes: behind, it does less until it has caught up (lookHold). From the start of the load, so a
                        // long hold in the load's own reads is logged with them too
                    ];
                case 5:
                    dir = _z.sent();
                    // How late the mod's own timer comes: behind, it does less until it has caught up (lookHold). From the start of the load, so a
                    // long hold in the load's own reads is logged with them too
                    holdAt = 0;
                    return [4 /*yield*/, $.env.get('CODOPUS_TIMING')];
                case 6:
                    timing = (_w = (_z.sent())) !== null && _w !== void 0 ? _w : '';
                    isTimed = !/^test\b/.test(timing);
                    isDrawTimed = timing !== 'test';
                    // (a timer of its own, which asks the engine nothing: it stops once another of this load's timers has found the load replaced)
                    if (isTimed) {
                        hold_1 = $.clock.every(HOLD_LOOK, function () { return (isLeft ? hold_1.cancel() : lookHold($)); });
                    }
                    // The mod's own kinds of agent, each starting with only the tools its work takes
                    void registerKinds($);
                    _b = (_a = /truecolor|24bit/i).test;
                    return [4 /*yield*/, $.env.get('COLORTERM')];
                case 7:
                    termLive = _b.apply(_a, [(_x = (_z.sent())) !== null && _x !== void 0 ? _x : '']) ? LIVE : DEEP_LIVE;
                    return [4 /*yield*/, $.env.get('SSH_CONNECTION')];
                case 8:
                    _r = ((_y = (_z.sent())) !== null && _y !== void 0 ? _y : '').trim().split(/\s+/), _s = _r[0], termFrom = _s === void 0 ? '' : _s, _t = _r[2], termHere = _t === void 0 ? '' : _t, _u = _r[3], termPort = _u === void 0 ? '' : _u;
                    _i = 0, _c = Object.entries(ART_FILES);
                    _z.label = 9;
                case 9:
                    if (!(_i < _c.length)) return [3 /*break*/, 12];
                    _d = _c[_i], art = _d[0], file = _d[1];
                    return [4 /*yield*/, readOr($, "".concat(pluginRoot($), "/art/").concat(file))];
                case 10:
                    text = _z.sent();
                    ART[art] = text.slice(Math.max(0, text.indexOf('<svg')));
                    _z.label = 11;
                case 11:
                    _i++;
                    return [3 /*break*/, 9];
                case 12:
                    ART.asking = ART.wave.replaceAll('#8A63F0', NEEDS);
                    ART.updated = updatedArt(ART.happy, FLOW);
                    // A load that moved this chat to a newer version has the header say so, once its octopus is read
                    return [4 /*yield*/, noteLoaded($).catch(function (err) { return log($, "version moved not looked at: ".concat(String(err))); })
                        // and a Mac with no record of the changes seen starts one, from the version this chat moved from
                    ];
                case 13:
                    // A load that moved this chat to a newer version has the header say so, once its octopus is read
                    _z.sent();
                    // and a Mac with no record of the changes seen starts one, from the version this chat moved from
                    return [4 /*yield*/, noteSeen($).catch(function (err) { return log($, "changes seen not noted: ".concat(String(err))); })
                        // (on Windows as the mod keeps paths, with forward slashes)
                    ];
                case 14:
                    // and a Mac with no record of the changes seen starts one, from the version this chat moved from
                    _z.sent();
                    // (on Windows as the mod keeps paths, with forward slashes)
                    cwd = slashed(e.cwd);
                    return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
                case 15:
                    if (!(_z.sent()).length) return [3 /*break*/, 17];
                    _e = 1;
                    return [4 /*yield*/, nowOf($)];
                case 16:
                    (loadMark = presses = _e + ((_z.sent()) % 1000000000) * 1000), (freshness += 1);
                    _z.label = 17;
                case 17:
                    (freshDrawn.clear(), freshDue.clear(), freshUnderWay.clear(), (pressedAt = 0), (engagedAt = 0));
                    return [4 /*yield*/, loadSettings($)
                        // Which reply is about which task, read from the chat's transcript, for task colours and links at the end (colours.tsx)
                    ];
                case 18:
                    _z.sent();
                    // Which reply is about which task, read from the chat's transcript, for task colours and links at the end (colours.tsx)
                    void colourBuild($, true);
                    // (and the cards made before task colours came in get theirs)
                    return [4 /*yield*/, changeTodos($, function (list) { return list; }).catch(function (err) { return log($, "cards not given colours: ".concat(String(err))); })];
                case 19:
                    // (and the cards made before task colours came in get theirs)
                    _z.sent();
                    return [4 /*yield*/, clearGates($).catch(function (err) { return log($, "admin holds not cleared: ".concat(String(err))); })
                        // An empty tab a press left before this load closes, now and once the surface has had a moment to place the panes
                    ];
                case 20:
                    _z.sent();
                    // An empty tab a press left before this load closes, now and once the surface has had a moment to place the panes
                    return [4 /*yield*/, closeUndrawn($)];
                case 21:
                    // An empty tab a press left before this load closes, now and once the surface has had a moment to place the panes
                    _z.sent();
                    $.clock.after(3000, function () { return closeUndrawn($); });
                    // and every tab left open is drawn, though the app asked for it while this code was away (watchTabs)
                    return [4 /*yield*/, watchLoaded($).catch(function (err) { return log($, "tabs not watched: ".concat(String(err))); })
                        // The engine's id names this chat's files, as its transcript is named
                    ];
                case 22:
                    // and every tab left open is drawn, though the app asked for it while this code was away (watchTabs)
                    _z.sent();
                    return [4 /*yield*/, $.session.id()];
                case 23:
                    id = _z.sent();
                    heldChat = id;
                    // Every chat has a watcher that brings Codopus back should Claude switch it off. Its beat starts as soon as the chat is known,
                    // before the rest of the start: on 27 Nov a Mac busy with tests took over a minute to reach it at the end, so the watcher took
                    // each fresh load for one switched off and loaded Codopus again twice, cutting off the chat's turn each time
                    isEnded = false;
                    return [4 /*yield*/, startReviver($, id).catch(function (err) { return log($, "the watcher that brings Codopus back was not started: ".concat(String(err))); })];
                case 24:
                    _z.sent();
                    return [4 /*yield*/, appTitle($)
                        // The first load of a session sends the role text; a reload keeps what stands
                    ];
                case 25:
                    title = _z.sent();
                    // The first load of a session sends the role text; a reload keeps what stands
                    return [4 /*yield*/, update($, me, function (m) { return (__assign(__assign({}, m), { id: id, title: title !== null && title !== void 0 ? title : m.title, needsContext: m.id === id ? m.needsContext : true })); })];
                case 26:
                    // The first load of a session sends the role text; a reload keeps what stands
                    _z.sent();
                    return [4 /*yield*/, tidyKeptRules($, id).catch(function (err) { return log($, "kept rules not tidied: ".concat(String(err))); })
                        // What was at work when this chat's process last ended is read before this load writes its own: it ended with that process
                    ];
                case 27:
                    _z.sent();
                    // What was at work when this chat's process last ended is read before this load writes its own: it ended with that process
                    return [4 /*yield*/, noteClosed($, id).catch(function (err) { return log($, "work the app closed on not looked for: ".concat(String(err))); })
                        // and a chat the app's rewind started as a copy takes over what its first chat left (keep.tsx)
                    ];
                case 28:
                    // What was at work when this chat's process last ended is read before this load writes its own: it ended with that process
                    _z.sent();
                    // and a chat the app's rewind started as a copy takes over what its first chat left (keep.tsx)
                    return [4 /*yield*/, lookRewound($, id).catch(function (err) { return log($, "rewind not looked for: ".concat(String(err))); })
                        // A result kept from before that still lists what it asks is that question on its card, as one handed in now
                        // and one at work again that still shows it has had its answer
                    ];
                case 29:
                    // and a chat the app's rewind started as a copy takes over what its first chat left (keep.tsx)
                    _z.sent();
                    isOld = function (one) { var _a; return isStaleResultAsk(one) || (Boolean((_a = one.questions) === null || _a === void 0 ? void 0 : _a.length) && resultAsk(one, one.endedAt) !== one); };
                    return [4 /*yield*/, ownCards($)];
                case 30:
                    if (!(_z.sent()).some(isOld)) return [3 /*break*/, 32];
                    return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (isStaleResultAsk(one) ? __assign(__assign({}, one), { ask: undefined }) : resultAsk(one, one.endedAt)); }); })
                        // The other chats, on this Mac and the others, are read before the panel is drawn: a chat that starts, or comes back, showed
                        // its panel without them until the rest of its start was done, and they seemed to drop out of it for a while
                    ];
                case 31:
                    _z.sent();
                    _z.label = 32;
                case 32:
                    // The other chats, on this Mac and the others, are read before the panel is drawn: a chat that starts, or comes back, showed
                    // its panel without them until the rest of its start was done, and they seemed to drop out of it for a while
                    during('load: read the other chats');
                    return [4 /*yield*/, readOthers($).catch(function () { return undefined; })];
                case 33:
                    _z.sent();
                    keysOnStart($);
                    return [4 /*yield*/, $.tool.register({
                            name: 'update',
                            description: UPDATE_TOOL,
                            inputSchema: {
                                type: 'object',
                                properties: {
                                    name: { type: 'string' },
                                    repo: { type: 'string', description: 'The folder the task happens in' },
                                    state: { type: 'string', description: 'How far it has got, in at most six words; start with "done" once it is pushed or deployed. Put detail in `brief`' },
                                    summary: { type: 'string', description: 'One line on what the topic is for' },
                                    add: { type: 'string', description: "What this task found, decided, built and left open, with the paths that matter: added to the end of the topic's history, and used to bring its page up to date, so it also says what on the page no longer holds" },
                                    brief: { type: 'string', description: UPDATE_BRIEF },
                                },
                                required: ['name'],
                            },
                            isDeferred: false,
                        })];
                case 34:
                    _z.sent();
                    return [4 /*yield*/, $.tool.register({
                            name: 'recall',
                            description: named("Searches the memory for a phrase: {name}'s messages word for word, what they asked, topic notes, pastes, and the results finished tasks left for {name} (reports/<id>/report.md, each dated). Returns matching lines with their files."),
                            inputSchema: { type: 'object', properties: { query: { type: 'string' }, area: { type: 'string', description: "Only this area of Progress or topic of the index, by its name: its topic page and history, its results and what the person said of it" } }, required: ['query'] },
                            isDeferred: false,
                        })];
                case 35:
                    _z.sent();
                    return [4 /*yield*/, $.tool.register({
                            name: 'todo',
                            description: named('For background tasks: keeps the to-dos on your card in the panel {name} reads beside the chat. Adds `item`, or changes one already listed: `state` marks the one you are doing, ticks it done or drops it; `was` gives its earlier wording when you reword it.'),
                            inputSchema: {
                                type: 'object',
                                properties: {
                                    item: { type: 'string', description: named('The to-do in a few plain words, as {name} would say it') },
                                    state: { type: 'string', enum: ['open', 'doing', 'done', 'dropped'] },
                                    was: { type: 'string', description: 'The earlier wording of an item that is being reworded' },
                                },
                                required: ['item'],
                            },
                            isDeferred: false,
                        })];
                case 36:
                    _z.sent();
                    return [4 /*yield*/, $.tool.register({
                            name: 'note',
                            description: named('For background tasks: says how far you have got, on your card, replacing the line before. Write it when you start and whenever that changes: what is done and what you are doing, in one plain sentence of at most 20 words, in the first person, speaking to {name} as "you", with no file names, commands or code.'),
                            inputSchema: {
                                type: 'object',
                                properties: {
                                    text: { type: 'string' },
                                    questions: { type: 'array', items: { type: 'string' }, description: named(NOTE_QUESTIONS) },
                                    choices: { type: 'array', items: { type: 'string' }, description: named('With `questions`: the buttons that answer them, as for `ask`, such as Release it and Don\'t release. Answer in words is always there') },
                                    task: { type: 'string', description: named('Only after a message from {name} that is a new task of its own, which you do not do: that request in one line. The chat starts it as a task of its own') },
                                },
                                required: ['text'],
                            },
                            isDeferred: false,
                        })];
                case 37:
                    _z.sent();
                    return [4 /*yield*/, $.tool.register({
                            name: 'report',
                            description: named("For background tasks: keeps a part that is finished early (research that is done, pictures of what is built so far, each named by its full path) as a result of its own in the Results tab, where {name} can look at it and its pictures later, while you go on with the rest. It is not shown in the chat, which shows {name} your result once, when you have finished; what {name} must see or decide now goes with `ask`. Your last report, through SubagentHandback, stands alone and says what the part holds. Write its short result first, then a line of `---` and the rest."),
                            inputSchema: { type: 'object', properties: { message: { type: 'string', description: named('The report on what is finished, as {name} reads it in the Results tab') } }, required: ['message'] },
                            isDeferred: false,
                        })];
                case 38:
                    _z.sent();
                    return [4 /*yield*/, $.tool.register({
                            name: 'tell',
                            description: TELL_TOOL_SAID,
                            inputSchema: { type: 'object', properties: { task: { type: 'string', description: "The task's id, as your instructions name it" }, words: { type: 'string', description: "The person's words, as they said them" }, done: { type: 'boolean', description: 'True, with no words: the person said the task is fine, so it is marked done, as Mark as done on its card' } }, required: ['task'] },
                            isDeferred: false,
                        })];
                case 39:
                    _z.sent();
                    return [4 /*yield*/, $.tool.register(__assign(__assign({ name: 'ask' }, ASK_TOOL(named)), { isDeferred: false }))];
                case 40:
                    _z.sent();
                    return [4 /*yield*/, $.command.register({ name: 'codopus', description: "Open the Codopus panel: this chat's tasks, questions and results" })];
                case 41:
                    _z.sent();
                    return [4 /*yield*/, $.command.register({ name: 'servers', description: 'Open the Servers panel: the servers running on this Mac, a link to each and the chat that started it' })];
                case 42:
                    _z.sent();
                    void $.ui.close({ id: OLD_PANE }).catch(function () { return undefined; });
                    _f = 0;
                    return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
                case 43:
                    _g = _z.sent();
                    _z.label = 44;
                case 44:
                    if (!(_f < _g.length)) return [3 /*break*/, 46];
                    pane = _g[_f];
                    if (['stats', 'leaderboard'].includes(pane.id))
                        void $.ui.close({ id: pane.id }).catch(function () { return undefined; });
                    _z.label = 45;
                case 45:
                    _f++;
                    return [3 /*break*/, 44];
                case 46: return [4 /*yield*/, $.fs.exists("".concat(dir, "/index.md"))];
                case 47:
                    isNew = !(_z.sent());
                    if (!isNew) return [3 /*break*/, 49];
                    return [4 /*yield*/, $.fs.write("".concat(dir, "/index.md"), INDEX_HEAD)];
                case 48:
                    _z.sent();
                    _z.label = 49;
                case 49: return [4 /*yield*/, settleWelcome($, isNew, id).catch(function (err) { return log($, "welcome not settled: ".concat(String(err))); })];
                case 50:
                    _z.sent();
                    return [4 /*yield*/, measure($).catch(function () { return undefined; })];
                case 51:
                    _z.sent();
                    during('load: read finished work');
                    return [4 /*yield*/, loadFinished($).catch(function (err) { return log($, "finished work not read: ".concat(String(err))); })];
                case 52:
                    _z.sent();
                    void recoverEnded($).catch(function (err) { return log($, "ended work not read back: ".concat(String(err))); });
                    during('load: sync the memory');
                    return [4 /*yield*/, sync($).catch(function () { return undefined; })
                        // The results are read once the load is under way, never before the panel's first drawing, which until then draws the list kept
                        // from before and is drawn again once they are read (reportsMark): read first, every one whole (1,919 on 1 Dec), they and the
                        // key check of this chat's file (shareMine, below) held the panel at "Nothing to show yet" for two to eight seconds a load
                    ];
                case 53:
                    _z.sent();
                    // The results are read once the load is under way, never before the panel's first drawing, which until then draws the list kept
                    // from before and is drawn again once they are read (reportsMark): read first, every one whole (1,919 on 1 Dec), they and the
                    // key check of this chat's file (shareMine, below) held the panel at "Nothing to show yet" for two to eight seconds a load
                    void loadReports($).catch(function () { return undefined; });
                    // The stars, and again whenever another chat or another account here adds one (panel.tsx)
                    return [4 /*yield*/, loadStars($).catch(function () { return undefined; })];
                case 54:
                    // The stars, and again whenever another chat or another account here adds one (panel.tsx)
                    _z.sent();
                    everyLoad($, FETCH_EVERY, function () { return loadStars($).catch(function () { return undefined; }); });
                    // A topic page grown past what a fresh task reads whole is made short in the background, the whole of it kept in its history
                    afterLoad($, CATCH_UP_AFTER, function () { return void shortenPages($).catch(function (err) { return log($, "pages not made short: ".concat(String(err))); }); });
                    // and what waits in the queue of progress/ is indexed, the picture written when it is due, the history read in once (progress.tsx)
                    afterLoad($, PROGRESS_LOAD_AFTER, function () { return void drainProgress($).catch(function (err) { return log($, "progress not indexed: ".concat(String(err))); }); });
                    // What the person had typed into a reply box before a reload of the mod is in its box again
                    return [4 /*yield*/, readDrafts($).catch(function () { return undefined; })
                        // Work that is running when the chat loads brings the panel up, if it has never opened
                        // and comes back after a reload of the mod (which closes it) if it was open or work is running
                        // Once the person has opened or closed the panel, every chat follows that choice instead, as it loads and every PANEL_EVERY
                    ];
                case 55:
                    // What the person had typed into a reply box before a reload of the mod is in its box again
                    _z.sent();
                    return [4 /*yield*/, ownCards($)];
                case 56:
                    isRunning = (_z.sent()).some(function (one) { return !one.parentId && one.status === 'working'; });
                    panelSeen = '';
                    return [4 /*yield*/, followPanel($).catch(function () { return undefined; })];
                case 57:
                    choice = _z.sent();
                    if (!(!choice && (isRunning || isWelcomeOpen))) return [3 /*break*/, 59];
                    return [4 /*yield*/, openList($)];
                case 58:
                    _z.sent();
                    _z.label = 59;
                case 59:
                    _j = !choice;
                    if (!_j) return [3 /*break*/, 61];
                    return [4 /*yield*/, read($, paneShown)];
                case 60:
                    _j = ((_z.sent()) || isRunning);
                    _z.label = 61;
                case 61:
                    _h = _j;
                    if (!_h) return [3 /*break*/, 63];
                    return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
                case 62:
                    _h = !(_z.sent()).some(function (pane) { return pane.id === LIST; });
                    _z.label = 63;
                case 63:
                    if (!_h) return [3 /*break*/, 65];
                    return [4 /*yield*/, $.ui.open({ id: LIST, title: LIST_TITLE, rows: PANEL_ROWS }).catch(function (err) { return log($, "panel not opened again: ".concat(String(err))); })
                        // Someone whose panel was open before chats shared it (as when this version is installed, which reloads every chat) has it
                        // open in every chat from now on
                    ];
                case 64:
                    _z.sent();
                    _z.label = 65;
                case 65:
                    _k = !choice;
                    if (!_k) return [3 /*break*/, 67];
                    return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
                case 66:
                    _k = (_z.sent()).some(function (pane) { return pane.id === LIST; });
                    _z.label = 67;
                case 67:
                    if (!_k) return [3 /*break*/, 69];
                    return [4 /*yield*/, choosePanel($, true)];
                case 68:
                    _z.sent();
                    _z.label = 69;
                case 69:
                    everyLoad($, PANEL_EVERY, function () { return followPanel($).catch(function (err) { return log($, "panel not followed: ".concat(String(err))); }); });
                    everyLoad($, FOLLOW_EVERY, function () { return follow($).catch(function (err) { return log($, "work not followed: ".concat(String(err))); }); });
                    // Each second the running times on the small cards move on, while any work runs. A Details tab does not read the tick: it is
                    // drawn again only when its work moves, since its chat is too long to draw every second and a press must not wait behind a drawing.
                    // The redraws set for pauses before this start are forgotten, as their timers went with the session that set them
                    lingerSet.clear();
                    return [4 /*yield*/, nowOf($)
                        // Only work that ended after the panel was last drawn: what it already showed ended is not shown again
                    ];
                case 70:
                    now = _z.sent();
                    return [4 /*yield*/, read($, lastDrawn)];
                case 71:
                    last = _z.sent();
                    lateFrom.clear();
                    _l = 0;
                    _o = [[]];
                    return [4 /*yield*/, read($, flows)];
                case 72:
                    _p = [__spreadArray.apply(void 0, _o.concat([(_z.sent()), true]))];
                    return [4 /*yield*/, ownCards($)];
                case 73:
                    _m = __spreadArray.apply(void 0, _p.concat([(_z.sent()).filter(function (card) { return !card.parentId; }), true]));
                    _z.label = 74;
                case 74:
                    if (!(_l < _m.length)) return [3 /*break*/, 76];
                    one = _m[_l];
                    if (one.status !== 'working' && one.endedAt > last && one.endedAt <= now && now - one.endedAt < RELOAD_GRACE)
                        lateFrom.set("".concat(one.id, ":").concat(one.endedAt), Infinity);
                    _z.label = 75;
                case 75:
                    _l++;
                    return [3 /*break*/, 74];
                case 76:
                    seconds = 0;
                    everyLoad($, 1000, function () { return __awaiter(_this, void 0, void 0, function () {
                        var _a, isFlowing, calmNow, isMoving, _b, _c, _i, heldDrawings_1, _d, key, held_1, _e, now, _loop_1, _f, _g, _h, _j, one;
                        return __generator(this, function (_k) {
                            switch (_k.label) {
                                case 0:
                                    _a = drawnNow;
                                    return [4 /*yield*/, read($, lastDrawn)];
                                case 1:
                                    if (!(_a > (_k.sent()))) return [3 /*break*/, 3];
                                    return [4 /*yield*/, update($, lastDrawn, function () { return drawnNow; })];
                                case 2:
                                    _k.sent();
                                    _k.label = 3;
                                case 3: return [4 /*yield*/, shareMine($).catch(function (err) { return log($, "work not shared: ".concat(String(err))); })
                                    // The hidden boxes of the admin and secret runners, drawn in the panel in every chat
                                ];
                                case 4:
                                    _k.sent();
                                    // The hidden boxes of the admin and secret runners, drawn in the panel in every chat
                                    return [4 /*yield*/, lookBoxes($).catch(function (err) { return log($, "boxes not looked at: ".concat(String(err))); })];
                                case 5:
                                    // The hidden boxes of the admin and secret runners, drawn in the panel in every chat
                                    _k.sent();
                                    return [4 /*yield*/, watchFront($).catch(function (err) { return log($, "tab in front not watched: ".concat(String(err))); })
                                        // A bar with a box open reads no cards while it is drawn: what it shows of them is looked at here
                                    ];
                                case 6:
                                    _k.sent();
                                    // A bar with a box open reads no cards while it is drawn: what it shows of them is looked at here
                                    return [4 /*yield*/, lookBar($).catch(function (err) { return log($, "bar not looked at: ".concat(String(err))); })
                                        // While a command has a row, its output is read every few seconds (lookJobs keeps to JOB_LOOK), not only as the list is followed
                                        // every 20: a download rewriting its percent each second sat still for 20 seconds and read "nothing printed for 15s" (16 Nov)
                                    ];
                                case 7:
                                    // A bar with a box open reads no cards while it is drawn: what it shows of them is looked at here
                                    _k.sent();
                                    // While a command has a row, its output is read every few seconds (lookJobs keeps to JOB_LOOK), not only as the list is followed
                                    // every 20: a download rewriting its percent each second sat still for 20 seconds and read "nothing printed for 15s" (16 Nov)
                                    if (jobLog.size)
                                        void lookJobs($).catch(function (err) { return log($, "jobs not read: ".concat(String(err))); });
                                    if (!(seconds % 60 === 30)) return [3 /*break*/, 9];
                                    return [4 /*yield*/, remindAsks($).catch(function (err) { return log($, "questions not reminded of: ".concat(String(err))); })
                                        // (a list of every process: on battery every six seconds)
                                    ];
                                case 8:
                                    _k.sent();
                                    _k.label = 9;
                                case 9:
                                    if (!(seconds % (isOnBattery ? 6 : 2) === 0)) return [3 /*break*/, 11];
                                    return [4 /*yield*/, lookForStarted($).catch(function (err) { return log($, "running commands not looked at: ".concat(String(err))); })];
                                case 10:
                                    _k.sent();
                                    _k.label = 11;
                                case 11:
                                    if (!((seconds += 1) % (LOOK_EVERY / 1000) === 0)) return [3 /*break*/, 14];
                                    return [4 /*yield*/, readAnswers($).catch(function (err) { return log($, "answers from other chats not read: ".concat(String(err))); })];
                                case 12:
                                    _k.sent();
                                    if (!!isBehind()) return [3 /*break*/, 14];
                                    return [4 /*yield*/, readOthers($).catch(function (err) { return log($, "other chats not read: ".concat(String(err))); })];
                                case 13:
                                    _k.sent();
                                    _k.label = 14;
                                case 14: return [4 /*yield*/, read($, flows)];
                                case 15:
                                    isFlowing = (_k.sent()).some(function (f) { return f.status === 'working'; });
                                    return [4 /*yield*/, nowOf($)
                                        // (a command run on the person's press too, whose running time its card shows after its task has ended)
                                    ];
                                case 16:
                                    calmNow = _k.sent();
                                    _c = isFlowing || runList.some(function (run) { return Boolean(run.startedAt && !run.endedAt); });
                                    if (_c) return [3 /*break*/, 18];
                                    return [4 /*yield*/, ownCards($)];
                                case 17:
                                    _c = (_k.sent()).some(function (one) { return !one.parentId && one.status === 'working'; });
                                    _k.label = 18;
                                case 18:
                                    _b = _c;
                                    if (_b) return [3 /*break*/, 20];
                                    return [4 /*yield*/, ownOthers($)];
                                case 19:
                                    _b = (_k.sent()).some(function (c) { return c.cards.some(function (card) { return card.status === 'working'; }); });
                                    _k.label = 20;
                                case 20:
                                    isMoving = _b;
                                    // A drawing of a size or tab no longer drawn is let go after a minute: it would only be drawn afresh
                                    if (!isTyping)
                                        for (_i = 0, heldDrawings_1 = heldDrawings; _i < heldDrawings_1.length; _i++) {
                                            _d = heldDrawings_1[_i], key = _d[0], held_1 = _d[1];
                                            if (calmNow - held_1.at >= 60000)
                                                heldDrawings.delete(key);
                                        }
                                    if (!!isBehind()) return [3 /*break*/, 22];
                                    return [4 /*yield*/, calmLook($, isMoving).catch(function (err) { return log($, "panes not looked at: ".concat(String(err))); })
                                        // While this chat's work runs, the line above the prompt shows how Claude uses the computer: looked at every few seconds
                                    ];
                                case 21:
                                    _k.sent();
                                    _k.label = 22;
                                case 22:
                                    _e = !isBehind();
                                    if (!_e) return [3 /*break*/, 24];
                                    return [4 /*yield*/, ownCards($)];
                                case 23:
                                    _e = (_k.sent()).some(function (one) { return !one.parentId && one.status === 'working'; });
                                    _k.label = 24;
                                case 24:
                                    // While this chat's work runs, the line above the prompt shows how Claude uses the computer: looked at every few seconds
                                    if (_e)
                                        void lookUsage($).catch(function (err) { return log($, "usage not looked at: ".concat(String(err))); });
                                    // and Claude's commands take their turn on the processor, so the person keeps cores of their own (pace.tsx)
                                    void paceWork($).catch(function (err) { return log($, "commands not paced: ".concat(String(err))); });
                                    return [4 /*yield*/, nowOf($)];
                                case 25:
                                    now = _k.sent();
                                    _loop_1 = function (one) {
                                        var key = "".concat(one.id, ":").concat(one.endedAt);
                                        if (lingerSet.has(key))
                                            return "continue";
                                        lingerSet.add(key);
                                        $.clock.after(pauseFrom(one) + LINGER - now + 20, function () { return void ((lingerSet.delete(key), drawAgain($), update($, tick, function (n) { return n + 1; }))); });
                                    };
                                    _f = 0;
                                    _h = [[]];
                                    return [4 /*yield*/, read($, flows)];
                                case 26:
                                    _j = [__spreadArray.apply(void 0, _h.concat([(_k.sent()), true]))];
                                    return [4 /*yield*/, ownCards($)];
                                case 27:
                                    _g = __spreadArray.apply(void 0, _j.concat([(_k.sent()), true])).filter(function (card) { return isLingering(card, now); });
                                    _k.label = 28;
                                case 28:
                                    if (!(_f < _g.length)) return [3 /*break*/, 30];
                                    one = _g[_f];
                                    _loop_1(one);
                                    _k.label = 29;
                                case 29:
                                    _f++;
                                    return [3 /*break*/, 28];
                                case 30: return [2 /*return*/];
                            }
                        });
                    }); });
                    everyLoad($, TICK, function () { return refresh($).catch(function (err) { return log($, "servers not looked at again: ".concat(String(err))); }); });
                    // Every chat's work in every panel: this chat's file is kept true each second (written only when it changed or its beat is due),
                    // the other chats' files and the answers left for this one are read every few seconds, the other Macs fetched now and then
                    sharedSign = '';
                    isEnded = false;
                    linkReadAt = 0;
                    // A load starts with no prompt open: one a reload cut off has no call left to end it
                    waiting = [];
                    asked = [];
                    return [4 /*yield*/, unshare($, true).catch(function () { return undefined; })];
                case 77:
                    _z.sent();
                    if (macs.length)
                        everyLoad($, FETCH_EVERY, function () { return fetchMacs($).catch(function (err) { return log($, "other Macs not fetched: ".concat(String(err))); }); });
                    _q = Boolean;
                    return [4 /*yield*/, $.env.get('CLAUDE_SSH_DAEMON_CHILD')];
                case 78:
                    isRunFromAfar = _q.apply(void 0, [_z.sent()]);
                    // Its tasks keep their prompt cache an hour, as the chat does, unless the person's settings say otherwise
                    return [4 /*yield*/, setTaskCache($).catch(function (err) { return log($, "the hour's cache for tasks was not set: ".concat(String(err))); })];
                case 79:
                    // Its tasks keep their prompt cache an hour, as the chat does, unless the person's settings say otherwise
                    _z.sent();
                    if (macs.length)
                        everyLoad($, OPEN_EVERY, function () { return takeOpens($).catch(function (err) { return log($, "presses on other Macs not taken: ".concat(String(err))); }); });
                    if (macs.length)
                        everyLoad($, FETCH_EVERY, function () { return syncResults($).catch(function (err) { return log($, "results not made the same: ".concat(String(err))); }); });
                    // What no chat on this Mac saved itself, caught up into memory a minute after the load and then every while
                    afterLoad($, CATCH_UP_AFTER, function () { return startCatchUp($).catch(function (err) { return log($, "chats not caught up: ".concat(String(err))); }); });
                    everyLoad($, CATCH_UP_EVERY, function () { return startCatchUp($).catch(function (err) { return log($, "chats not caught up: ".concat(String(err))); }); });
                    // What tasks left behind, tidied as often (tidy.tsx), and the disk looked at every half minute from a few seconds after the load
                    afterLoad($, TIDY_AFTER, function () { return startTidy($).catch(function (err) { return log($, "leftovers not tidied: ".concat(String(err))); }); });
                    everyLoad($, TIDY_EVERY, function () { return startTidy($).catch(function (err) { return log($, "leftovers not tidied: ".concat(String(err))); }); });
                    afterLoad($, 5000, function () { return lookDisk($).catch(function (err) { return log($, "disk not looked at: ".concat(String(err))); }); });
                    everyLoad($, DISK_EVERY, function () { return lookDisk($).catch(function (err) { return log($, "disk not looked at: ".concat(String(err))); }); });
                    // The person's figures to the leaderboard, only once they joined it (stats-tab)
                    everyLoad($, 60000, function () { return sendBoard($).catch(function (err) { return log($, "leaderboard not sent: ".concat(String(err))); }); });
                    void shareMine($).catch(function () { return undefined; });
                    return [4 /*yield*/, readAnswers($).catch(function () { return undefined; })];
                case 80:
                    _z.sent();
                    return [4 /*yield*/, readOthers($).catch(function () { return undefined; })
                        // The workflows kept, read back, and followed while they run
                    ];
                case 81:
                    _z.sent();
                    // The workflows kept, read back, and followed while they run
                    return [4 /*yield*/, knowSession($)];
                case 82:
                    // The workflows kept, read back, and followed while they run
                    _z.sent();
                    during('load: read back workflows');
                    return [4 /*yield*/, loadFlows($).catch(function (err) { return log($, "workflows not read back: ".concat(String(err))); })];
                case 83:
                    _z.sent();
                    everyLoad($, FLOW_EVERY, function () { return followFlows($).catch(function (err) { return log($, "workflows not followed: ".concat(String(err))); }); });
                    // Every hour one chat looks at the version page, and only looks: an update is installed, and a chat reloaded to it, only by a press
                    afterLoad($, UPDATE_AFTER, function () { return void lookForNew($).catch(function (err) { return log($, "update not looked for: ".concat(String(err))); }); });
                    everyLoad($, UPDATE_LOOK, function () { return lookForNew($).catch(function (err) { return log($, "update not looked for: ".concat(String(err))); }); });
                    if (!isRunFromAfar) return [3 /*break*/, 85];
                    return [4 /*yield*/, holdOldCopies($).catch(function () { return undefined; })];
                case 84:
                    _z.sent();
                    everyLoad($, HOLD_EVERY, function () { return holdOldCopies($).catch(function (err) { return log($, "old copies not held: ".concat(String(err))); }); });
                    _z.label = 85;
                case 85: return [4 /*yield*/, tidyLog($)];
                case 86:
                    _z.sent();
                    return [4 /*yield*/, log($, "start ".concat(id, " in ").concat(e.cwd).concat(isOff ? ' (handing over is off)' : ''))
                        // This load takes charge in this chat once all it runs is started: the copies before it see the mark change and stop
                    ];
                case 87:
                    _z.sent();
                    // This load takes charge in this chat once all it runs is started: the copies before it see the mark change and stop
                    return [4 /*yield*/, takeCharge($)
                        // A move to a newer version has its moment begin now that the load has started whole
                    ];
                case 88:
                    // This load takes charge in this chat once all it runs is started: the copies before it see the mark change and stop
                    _z.sent();
                    // A move to a newer version has its moment begin now that the load has started whole
                    return [4 /*yield*/, readyUpdated($).catch(function () { return undefined; })];
                case 89:
                    // A move to a newer version has its moment begin now that the load has started whole
                    _z.sent();
                    return [2 /*return*/, begun];
            }
        });
    }); });
    // The setting that brings Codopus back is its own: never shown in /config
    on('config.describe', function ($, e, next) { return next(e.key === REVIVED_KEY ? __assign(__assign({}, e), { isHidden: true }) : e); });
    // A chat that ends removes its file, so the other panels drop its work at once
    on('session.end', function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    isEnded = true;
                    _a = endBeat;
                    _b = [$];
                    return [4 /*yield*/, read($, me)];
                case 1: return [4 /*yield*/, _a.apply(void 0, _b.concat([(_c.sent()).id])).catch(function () { return undefined; })];
                case 2:
                    _c.sent();
                    return [4 /*yield*/, unshare($).catch(function () { return undefined; })];
                case 3:
                    _c.sent();
                    return [2 /*return*/, next(e)];
            }
        });
    }); });
    on('prompt.submit', function ($, given, next) { return __awaiter(_this, void 0, void 0, function () {
        var e, ids_1, parts, handed_1, reports_1, notices, cards, atWork, held_2, quiet, stopped, ended_1, _i, _a, one, isPressed, isPerson, parts, from, _b, _c, context, _d, _e, stillHeld, typed, met, board, text, pasted, m, role, index_1, areas_1, changed, _f, _g, _h, _j, _k, _l, told, _m, _o, _p, _q, _r, stamp, path, how, _s, _t, _u, _v;
        var _this = this;
        var _w, _x, _y, _z, _0, _1, _2;
        return __generator(this, function (_3) {
            switch (_3.label) {
                case 0:
                    e = given;
                    return [4 /*yield*/, holdTest($)
                        // Codopus's own line for a question a task just asked is no message of anyone's: its turn is answered with no model (below)
                    ];
                case 1:
                    _3.sent();
                    // Codopus's own line for a question a task just asked is no message of anyone's: its turn is answered with no model (below)
                    if (e.text === WAITS_NOW)
                        return [2 /*return*/, next(e)
                            // The texts a message is answered with are the ones known: a change made since is put back first
                        ];
                    if (!dir) return [3 /*break*/, 3];
                    return [4 /*yield*/, personCheck($).catch(function (err) { return log($, "files not compared as a message came: ".concat(String(err))); })
                        // The notice that a workflow ended ends its card
                    ];
                case 2:
                    _3.sent();
                    _3.label = 3;
                case 3:
                    if (!(dir && e.origin.kind === 'task-notification' && e.text.includes('<task-notification'))) return [3 /*break*/, 5];
                    return [4 /*yield*/, flowEnded($, e.text).catch(function (err) { return log($, "workflow end not read: ".concat(String(err))); })
                        // The engine's notice that work the person stopped has ended says it was stopped "by Claude": the chat is told it was them
                    ];
                case 4:
                    _3.sent();
                    _3.label = 5;
                case 5:
                    if (!(dir && !isOff && e.origin.kind === 'task-notification' && e.text.includes('<task-notification'))) return [3 /*break*/, 11];
                    ids_1 = __spreadArray([], e.text.matchAll(/<task-id>([^<]+)<\/task-id>/g), true).map(function (m) { var _a; return (_a = m[1]) !== null && _a !== void 0 ? _a : ''; });
                    return [4 /*yield*/, partsFor($)];
                case 6:
                    parts = _3.sent();
                    return [4 /*yield*/, reportsFor($, ids_1)];
                case 7:
                    handed_1 = _3.sent();
                    reports_1 = __spreadArray(__spreadArray([], parts, true), handed_1.texts, true);
                    if (reports_1.length)
                        e = __assign(__assign({}, e), { context: __spreadArray(__spreadArray([], ((_w = e.context) !== null && _w !== void 0 ? _w : []), true), reports_1, true) });
                    notices = noticesOf(e.text);
                    if (handed_1.plain && !parts.length && notices.length && !e.text.replace(/<task-notification>[\s\S]*?<\/task-notification>/g, '').replace(NOTICE_HEADER, '').trim() && notices.every(function (one) { var _a, _b; return /<status>completed<\/status>/.test(one) && isBareNotice(one.replace(/<\/?task-notification>/g, '')) && handed_1.ids.includes((_b = (_a = /<task-id>([^<]+)<\/task-id>/.exec(one)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : ''); }))
                        resultsHeld.set(e.text, handed_1.plain);
                    return [4 /*yield*/, ownCards($)
                        // (nor is such a notice of a helper: its result goes to its task, taken at its hand-back, and is never the chat's)
                    ];
                case 8:
                    cards = _3.sent();
                    atWork = new Set(cards.filter(function (one) { return !one.chat && (one.parentId ? one.parentId !== HELPER || one.tookReport : one.status === 'working'); }).map(function (one) { return one.id; }));
                    held_2 = linesHeld();
                    quiet = quietNotices(e.text, atWork, new Set(cards.filter(function (one) { return (one.reportGiven || held_2.has(one.id)) && !reports_1.length; }).map(function (one) { return one.id; })));
                    stopped = cards.filter(function (one) { return !one.parentId && isHeld(one) && ids_1.includes(one.id); });
                    if (stopped.length)
                        return [2 /*return*/, next(__assign(__assign({}, e), { context: __spreadArray(__spreadArray([], ((_x = e.context) !== null && _x !== void 0 ? _x : []), true), stopped.map(function (one) { return named(STOPPED_BY_YOU(titleOf(one), one.id)); }), true) }))
                            // The chat's own command ended: how it ended and its last lines go with the notice
                        ];
                    return [4 /*yield*/, chatCommandEnded($, e.text).catch(function () { return []; })];
                case 9:
                    ended_1 = _3.sent();
                    if (ended_1.length)
                        return [2 /*return*/, next(__assign(__assign({}, e), { context: __spreadArray(__spreadArray([], ((_y = e.context) !== null && _y !== void 0 ? _y : []), true), ended_1, true) }))
                            // Notices with nothing new (a report already given, a task that paused) cost the chat no turn of the model's: a turn made of
                            // nothing else is answered with no model (turn.start below, workHooks' turn.step), and one that comes while the chat is at
                            // work goes into that turn, or makes such a turn should that turn end first. None is dropped, which Claude Code shows as a
                            // warning card
                        ];
                    if (!(quiet.isQuiet && !reports_1.length)) return [3 /*break*/, 11];
                    for (_i = 0, _a = noticesOf(e.text); _i < _a.length; _i++) {
                        one = _a[_i];
                        quietHeld.add(one);
                    }
                    return [4 /*yield*/, log($, quiet.isRepeat ? 'let in the notice that repeats a report already given, with no turn of the model\'s' : 'let in notices with nothing new, with no turn of the model\'s: tasks that paused')];
                case 10:
                    _3.sent();
                    return [2 /*return*/, next(e)];
                case 11:
                    isPressed = e.origin.kind === 'plugin' && sentForPerson.delete(e.text);
                    isPerson = e.origin.kind === 'composer' || e.origin.kind === 'bridge' || isPressed;
                    if (!(dir && !isPerson && (e.origin.kind === 'plugin' || e.origin.kind === 'peer') && !isOff && !e.command)) return [3 /*break*/, 13];
                    return [4 /*yield*/, partsFor($)];
                case 12:
                    parts = _3.sent();
                    if (parts.length)
                        e = __assign(__assign({}, e), { context: __spreadArray(__spreadArray([], ((_z = e.context) !== null && _z !== void 0 ? _z : []), true), parts, true) });
                    _3.label = 13;
                case 13:
                    if (e.isMeta || e.command || !dir)
                        return [2 /*return*/, next(e)];
                    if (!!isPerson) return [3 /*break*/, 17];
                    from = programFrom(e.origin);
                    if (!from) return [3 /*break*/, 16];
                    _b = appendWords;
                    _c = [$];
                    return [4 /*yield*/, read($, me)];
                case 14: return [4 /*yield*/, _b.apply(void 0, _c.concat([(_3.sent()).id, "## ".concat(new Date().toISOString(), " (").concat(from, ")\n").concat(e.text, "\n\n")])).catch(function (err) { return log($, "message not saved: ".concat(String(err))); })];
                case 15:
                    _3.sent();
                    _3.label = 16;
                case 16: return [2 /*return*/, next(e)];
                case 17: 
                // A report Codopus took whose notice never came goes with their message, so it is never left unsaid (or never said: resultsUnsaid)
                return [4 /*yield*/, resultsUnsaid($).catch(function (err) { return log($, "results not looked over: ".concat(String(err))); })];
                case 18:
                    // A report Codopus took whose notice never came goes with their message, so it is never left unsaid (or never said: resultsUnsaid)
                    _3.sent();
                    _d = [__spreadArray([], ((_0 = e.context) !== null && _0 !== void 0 ? _0 : []), true)];
                    return [4 /*yield*/, partsFor($)];
                case 19:
                    _e = [__spreadArray.apply(void 0, _d.concat([(_3.sent()), true]))];
                    return [4 /*yield*/, reportsFor($)];
                case 20:
                    context = __spreadArray.apply(void 0, _e.concat([(_3.sent()).texts, true]));
                    return [4 /*yield*/, ownCards($)];
                case 21:
                    stillHeld = (_3.sent()).filter(function (one) { return isHeld(one) && !one.parentId; });
                    return [4 /*yield*/, ownCards($)];
                case 22:
                    if (!(_3.sent()).some(isHeld)) return [3 /*break*/, 24];
                    return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (isHeld(one) && one.byYou ? __assign(__assign({}, one), { byYou: __assign(__assign({}, one.byYou), { isLifted: true }) }) : one); }); })];
                case 23:
                    _3.sent();
                    if (stillHeld.length)
                        context.push(named(STOPPED_EARLIER(stillHeld.map(function (one) { return "\"".concat(titleOf(one), "\" (").concat(one.id, ")"); }))));
                    _3.label = 24;
                case 24:
                    if (!(!isOff && !isPressed)) return [3 /*break*/, 26];
                    return [4 /*yield*/, typedAnswer($, e.text).catch(function (err) { return (void log($, "typed answer not taken: ".concat(String(err))), undefined); })];
                case 25:
                    typed = _3.sent();
                    if (typed)
                        context.push(typed);
                    _3.label = 26;
                case 26:
                    if (!(!isOff && !isPressed && isMeeting)) return [3 /*break*/, 28];
                    return [4 /*yield*/, meetTyped($, e.text).catch(function (err) { return (void log($, "meeting not started: ".concat(String(err))), ''); })];
                case 27:
                    met = _3.sent();
                    if (met)
                        context.push(named(met));
                    _3.label = 28;
                case 28:
                    if (!!isOff) return [3 /*break*/, 30];
                    return [4 /*yield*/, cardsNow($).catch(function (err) { return (void log($, "cards not told to the chat: ".concat(String(err))), ''); })];
                case 29:
                    board = _3.sent();
                    if (board)
                        context.push(named(board));
                    _3.label = 30;
                case 30:
                    text = e.text;
                    pasted = '';
                    return [4 /*yield*/, read($, me)];
                case 31:
                    m = _3.sent();
                    if (!!isOff) return [3 /*break*/, 46];
                    return [4 /*yield*/, keptRule($, 'role', function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                            switch (_c.label) {
                                case 0:
                                    _a = named;
                                    _b = fillModels;
                                    return [4 /*yield*/, inForce($, pluginRoot($), dir, 'roles/chat.md')];
                                case 1: return [2 /*return*/, _a.apply(void 0, [_b.apply(void 0, [(_c.sent()).text, models, lean])])];
                            }
                        }); }); })
                        // The topics and areas as this message finds them: what changed since the chat was last given the list is told with it
                    ];
                case 32:
                    role = _3.sent();
                    return [4 /*yield*/, readIndex($)];
                case 33:
                    index_1 = (_3.sent()).filter(function (s) { return !isScratchTopic(s.repo); });
                    return [4 /*yield*/, readAreas($)];
                case 34:
                    areas_1 = _3.sent();
                    changed = '';
                    if (!(!m.isChat || m.needsContext)) return [3 /*break*/, 36];
                    // Each subject with the path of its brief, so a brief for work on it can name that path without a search
                    _g = (_f = context).push;
                    _j = (_h = "".concat(role, "\n").concat(WORDS_LINE(m.id), "\n").concat(PROGRESS_LINE(), "\nTopics so far (name | folder | session | state | summary | its notes, under ").concat(dir, "):\n")).concat;
                    return [4 /*yield*/, topicsGiven($)];
                case 35:
                    // Each subject with the path of its brief, so a brief for work on it can name that path without a search
                    _g.apply(_f, [_j.apply(_h, [_3.sent()])]);
                    return [3 /*break*/, 38];
                case 36:
                    _k = listChanges;
                    _l = [index_1, areas_1];
                    return [4 /*yield*/, read($, listSeen)];
                case 37:
                    changed = _k.apply(void 0, _l.concat([_3.sent()]));
                    _3.label = 38;
                case 38:
                    if (!(!m.isChat || m.needsContext || changed)) return [3 /*break*/, 40];
                    return [4 /*yield*/, update($, listSeen, function () { return listKeys(index_1, areas_1); })];
                case 39:
                    _3.sent();
                    _3.label = 40;
                case 40:
                    _m = reportsTold;
                    return [4 /*yield*/, ownReports($)];
                case 41:
                    _o = [_3.sent()];
                    return [4 /*yield*/, nowOf($)];
                case 42:
                    told = _m.apply(void 0, _o.concat([_3.sent()]));
                    _q = (_p = context).push;
                    _r = "".concat;
                    return [4 /*yield*/, keptRule($, 'each', function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                            return [2 /*return*/, BRIEF];
                        }); }); })];
                case 43:
                    _q.apply(_p, [_r.apply("", [_3.sent()]).concat(told ? "\n".concat(told) : '', "\nProgress: ").concat(progressDir()).concat(changed ? "\nChanged since you were given the topic list: ".concat(changed) : '')]);
                    return [4 /*yield*/, update($, me, function (one) { return (__assign(__assign({}, one), { isChat: true, needsContext: false })); })];
                case 44:
                    _3.sent();
                    if (!(text.length > PASTE_CHARS)) return [3 /*break*/, 46];
                    stamp = new Date().toISOString().replaceAll(':', '-');
                    path = "".concat(dir, "/pastes/").concat(stamp, ".md");
                    pasted = path;
                    return [4 /*yield*/, $.fs.write("".concat(dir, "/pastes/").concat(stamp, ".md"), hideKeys(text))];
                case 45:
                    _3.sent();
                    text = "".concat(text.slice(0, 600), "\n\n[").concat(text.length - 1200, " characters pasted here were saved to ").concat(path, " and left out of this chat]\n\n").concat(text.slice(-600));
                    context.push(PASTED);
                    _3.label = 46;
                case 46:
                    said = text;
                    heard = __spreadArray(__spreadArray([], heard, true), [text], false);
                    // and for the quote over a reply about a task: which task each message went to (colours.tsx)
                    heardSaid(e.text);
                    return [4 /*yield*/, ownReports($)];
                case 47:
                    // A message that names a report starts work from it: that work's own report is kept linked to it
                    fromReport = (_2 = (_1 = (_3.sent()).find(function (r) { return text.includes("".concat(reportPath(r), "/")) || text.includes("reports/".concat(r.id)); })) === null || _1 === void 0 ? void 0 : _1.id) !== null && _2 !== void 0 ? _2 : '';
                    how = "".concat(e.turnId ? ' (sent while Claude was working)' : '').concat(e.origin.kind === 'bridge' ? ' (from the phone)' : '').concat(isPressed ? ' (pressed or replied in the panel)' : '');
                    return [4 /*yield*/, appendWords($, m.id, "## ".concat(new Date().toISOString()).concat(how, "\n").concat(text, "\n\n")).catch(function (err) { return log($, "message not saved: ".concat(String(err))); })
                        // and on their own, without Claude's replies, so a task reads what they said whole (a paste as its start and where it is)
                    ];
                case 48:
                    _3.sent();
                    _s = appendTo;
                    _t = [$, "".concat(dir, "/words/").concat(m.id, ".said.md")];
                    _u = hideKeys;
                    _v = saidEntry;
                    return [4 /*yield*/, $.clock.now()];
                case 49: 
                // and on their own, without Claude's replies, so a task reads what they said whole (a paste as its start and where it is)
                return [4 /*yield*/, _s.apply(void 0, _t.concat([_u.apply(void 0, [_v.apply(void 0, [_3.sent(), how, pasted ? e.text : text, pasted])])])).catch(function (err) { return log($, "message not saved: ".concat(String(err))); })
                    // and goes into the queue of progress/, where their words may tick, add or set aside next steps (progress.tsx)
                ];
                case 50:
                    // and on their own, without Claude's replies, so a task reads what they said whole (a paste as its start and where it is)
                    _3.sent();
                    // and goes into the queue of progress/, where their words may tick, add or set aside next steps (progress.tsx)
                    queueSoon($, { kind: 'said', text: text });
                    return [2 /*return*/, next(context.length ? __assign(__assign({}, e), { text: text, context: context }) : __assign(__assign({}, e), { text: text }))];
            }
        });
    }); });
    // A turn of the chat's made only of quiet notices (above) is known as it starts; its first step is answered with Claude Code's own
    // line for a turn with nothing to say (workHooks' turn.step, the module's one), so no model is asked. A turn that brings anything
    // more, the person's words or a notice with news, is the model's
    on('turn.start', function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var started, lines, carried_1, _loop_2, _i, resultsOnWay_1, _a, line, one, says, rest, said_1, _b, resultsHeld_1, _c, notice, plain, _d, quietHeld_1, one;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0: return [4 /*yield*/, next(e)
                    // So is the turn of Codopus's own line for a question a task just asked (colours.tsx, waitsSoon): answered with that
                    // question's line, or with nothing when a notice's turn said it first
                ];
                case 1:
                    started = _e.sent();
                    // So is the turn of Codopus's own line for a question a task just asked (colours.tsx, waitsSoon): answered with that
                    // question's line, or with nothing when a notice's turn said it first
                    if (e.agentId === undefined && e.text.includes(WAITS_NOW)) {
                        waitsDue = false;
                        if (!e.text.split(WAITS_NOW).join('').trim())
                            quietTurns.add(e.turnId);
                    }
                    if (!(e.agentId === undefined && e.text.includes(RESULT_NOW))) return [3 /*break*/, 3];
                    lines = __spreadArray([], resultsOnWay, true).filter(function (_a) {
                        var line = _a[0];
                        return e.text.includes(line);
                    });
                    carried_1 = handedIn(e.text).map(function (one) { return one.id; });
                    _loop_2 = function (line, one) {
                        if (lines.some(function (_a) {
                            var l = _a[0];
                            return l === line;
                        }) || one.ids.some(function (id) { return carried_1.includes(id); }))
                            resultsOnWay.delete(line);
                    };
                    for (_i = 0, resultsOnWay_1 = resultsOnWay; _i < resultsOnWay_1.length; _i++) {
                        _a = resultsOnWay_1[_i], line = _a[0], one = _a[1];
                        _loop_2(line, one);
                    }
                    return [4 /*yield*/, resultsTaken($, carried_1, 'in a line of its own')];
                case 2:
                    _e.sent();
                    says = resultTurnSays(e.text, lines, quietHeld);
                    if (says)
                        (quietTurns.delete(e.turnId), resultTurns.set(e.turnId, says));
                    _e.label = 3;
                case 3:
                    if (e.agentId === undefined && resultsHeld.size) {
                        rest = e.text;
                        said_1 = [];
                        for (_b = 0, resultsHeld_1 = resultsHeld; _b < resultsHeld_1.length; _b++) {
                            _c = resultsHeld_1[_b], notice = _c[0], plain = _c[1];
                            if (rest.includes(notice))
                                (rest = rest.split(notice).join(''), said_1.push(plain));
                        }
                        for (_d = 0, quietHeld_1 = quietHeld; _d < quietHeld_1.length; _d++) {
                            one = quietHeld_1[_d];
                            rest = rest.split(one).join('');
                        }
                        if (said_1.length && !rest.replace(NOTICE_HEADER, '').trim())
                            resultTurns.set(e.turnId, said_1.join('\n\n---\n\n'));
                        resultsHeld.clear();
                    }
                    if (e.agentId === undefined && quietHeld.size) {
                        if (!resultTurns.has(e.turnId) && isQuietTurn(e.text, quietHeld))
                            quietTurns.add(e.turnId);
                        quietHeld.clear();
                    }
                    return [2 /*return*/, started];
            }
        });
    }); });
    on('turn.complete', function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var done, _a, _b, id, text;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, next(e)
                    // An answer waiting to start ended work again goes from inside this hook, at the end of any turn, the chat's own too (sendWakes)
                ];
                case 1:
                    done = _c.sent();
                    if (!(wakes.length && e.agentId === undefined)) return [3 /*break*/, 3];
                    return [4 /*yield*/, sendWakes($).catch(function (err) { return log($, "answer not sent: ".concat(String(err))); })];
                case 2:
                    _c.sent();
                    _c.label = 3;
                case 3:
                    if (!dir)
                        return [2 /*return*/, done
                            // A question its line left to a turn of the model's, or that came while the turn ran, is said once the chat's turn ends: such a
                            // line that went with the person's words was never said, and the next came only with the next question
                        ];
                    if (!(e.agentId === undefined && !isOff)) return [3 /*break*/, 6];
                    resultSoon($);
                    waitsAfterPictures.delete(e.turnId);
                    _a = waitsUnsaid;
                    _b = [$];
                    return [4 /*yield*/, nowOf($)];
                case 4: return [4 /*yield*/, _a.apply(void 0, _b.concat([_c.sent()])).catch(function () { return []; })];
                case 5:
                    if ((_c.sent()).length)
                        (waitsDue = false, waitsSoon($));
                    _c.label = 6;
                case 6:
                    if (!(e.agentId !== undefined)) return [3 /*break*/, 10];
                    id = e.agentId;
                    // (a result it handed in reaches the chat though no notice of its end comes: colours.tsx)
                    if (!isOff)
                        resultSoon($);
                    // Its last words are in its conversation now: its Details reads it again
                    talkMoved(id);
                    turnEnding.add(id);
                    _c.label = 7;
                case 7:
                    _c.trys.push([7, , 9, 10]);
                    return [4 /*yield*/, agentTurnEnded($, e, id, done)];
                case 8: return [2 /*return*/, _c.sent()];
                case 9:
                    turnEnding.delete(id);
                    return [7 /*endfinally*/];
                case 10:
                    // A turn answered with no model is no reply: nothing is saved or logged for it
                    if (quietTurns.delete(e.turnId))
                        return [2 /*return*/, done];
                    text = said;
                    said = '';
                    heard = [];
                    // Off the turn's clock, so the reply is never held up
                    $.clock.after(5, function () { var _a; return void afterReply($, text, (_a = e.answer) !== null && _a !== void 0 ? _a : '').catch(function (err) { return log($, "pass after reply failed: ".concat(String(err))); }); });
                    return [2 /*return*/, done];
            }
        });
    }); });
    // A compaction keeps what the person asked for, and the role text goes out again after it
    on('session.compact', function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var isChat, r;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, read($, me)];
                case 1:
                    isChat = (_a.sent()).isChat && !isOff;
                    return [4 /*yield*/, next(__assign(__assign({}, e), { instructions: [e.instructions, KEEP, e.agentId !== undefined && dir && !isOff ? KEEP_RULES : '', isChat ? KEEP_AGENTS : ''].filter(Boolean).join('\n') }))];
                case 2:
                    r = _a.sent();
                    if (!(e.agentId === undefined && e.trigger !== 'precompute')) return [3 /*break*/, 4];
                    return [4 /*yield*/, update($, me, function (m) { return (__assign(__assign({}, m), { needsContext: true })); })];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4: return [2 /*return*/, r];
            }
        });
    }); });
    // The person's principles and working rules ship with the mod: every conversation, a chat's and each piece of work's, carries them
    // word for word as an instruction file of the person's own, and the same text loaded from elsewhere is not sent twice. In a chat
    // the app runs on another Mac over ssh they end with the rule for what needs the person's hands there. They are the ones the chat
    // started with (keptRule), for the chat and its tasks alike: this event does not say whose conversation it is
    on('prompt.context', function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var r, files, _a, path, content, others, at, isAfar, _b, ours;
        var _this = this;
        var _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0: return [4 /*yield*/, next(e)];
                case 1:
                    r = _d.sent();
                    files = (_c = r.instructionFiles) !== null && _c !== void 0 ? _c : e.instructionFiles;
                    return [4 /*yield*/, keptRule($, 'principles', function () { return __awaiter(_this, void 0, void 0, function () {
                            var now;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, inForce($, pluginRoot($), dir, 'rules/CLAUDE.md')];
                                    case 1:
                                        now = _a.sent();
                                        return [2 /*return*/, { path: now.path, content: now.text }];
                                }
                            });
                        }); })];
                case 2:
                    _a = _d.sent(), path = _a.path, content = _a.content;
                    if (!files || !content.trim())
                        return [2 /*return*/, r
                            // Another copy of the mod loaded beside this one sends the same principles, with the rule for afar after them or not
                        ];
                    others = files.filter(function (one) { return !one.content.trim().startsWith(content.trim()); });
                    at = others.findIndex(function (one) { return one.kind !== 'managed'; });
                    _b = Boolean;
                    return [4 /*yield*/, $.env.get('CLAUDE_SSH_DAEMON_CHILD')];
                case 3:
                    isAfar = _b.apply(void 0, [_d.sent()]);
                    ours = { path: path, kind: 'user', content: isAfar ? "".concat(content.trimEnd(), "\n\n").concat(named(AFAR_RULE), "\n") : content };
                    return [2 /*return*/, __assign(__assign({}, r), { instructionFiles: at < 0 ? __spreadArray(__spreadArray([], others, true), [ours], false) : __spreadArray(__spreadArray(__spreadArray([], others.slice(0, at), true), [ours], false), others.slice(at), true) })];
            }
        });
    }); });
    on('tool.describe', function (_, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var r, isRare;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, next(e)];
                case 1:
                    r = _a.sent();
                    if (e.tool === 'SendUserFile')
                        canSendFiles = true;
                    isRare = RARE_TOOLS.includes(e.tool) || RARE_SERVERS.some(function (prefix) { return e.tool.startsWith(prefix); });
                    return [2 /*return*/, isRare ? __assign(__assign({}, r), { isDeferred: true }) : r];
            }
        });
    }); });
};
