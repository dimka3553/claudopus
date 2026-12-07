// The index: one line per subject, and the subject's page and history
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
// ---- The index: one line per subject, "- name | repo | session | state | summary" ----
var INDEX_HEAD = '# Topics\n\nname | repo | session | state | summary\n\n';
var parseIndex = function (text) {
    return text
        .split('\n')
        .filter(function (line) { return line.startsWith('- '); })
        .map(function (line) {
        var _a = line.slice(2).split(' | '), _b = _a[0], name = _b === void 0 ? '' : _b, _c = _a[1], repo = _c === void 0 ? '' : _c, _d = _a[2], session = _d === void 0 ? '' : _d, _e = _a[3], state = _e === void 0 ? '' : _e, rest = _a.slice(4);
        return { name: name.trim(), repo: repo.trim(), session: session.trim(), state: state.trim(), summary: rest.join(' | ').trim() };
    });
};
var indexLines = function (list) { return list.map(function (s) { return "- ".concat([s.name, s.repo, s.session, s.state, s.summary].join(' | ')); }).join('\n'); };
var readIndex = function ($) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
    switch (_b.label) {
        case 0:
            _a = parseIndex;
            return [4 /*yield*/, readOr($, "".concat(dir, "/index.md"))];
        case 1: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
    }
}); }); };
var writeIndex = function ($, list) { return $.fs.write("".concat(dir, "/index.md"), "".concat(INDEX_HEAD).concat(indexLines(list), "\n")); };
// The index, the topics' pages and their histories are written one at a time, across chats too (locks/topics), so two tasks'
// updates at once never drop a line
var withTopics = function ($, fn) { return withLock($, 'topics', fn); };
// Creates the subject or changes the fields given
var saveStream = function ($, name, patch) {
    return withTopics($, function () { return __awaiter(_this, void 0, void 0, function () {
        var list, old, given, next;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, readIndex($)];
                case 1:
                    list = _a.sent();
                    old = list.find(function (s) { return slug(s.name) === slug(name); });
                    given = Object.fromEntries(Object.entries(patch).filter(function (_a) {
                        var value = _a[1];
                        return typeof value === 'string';
                    }).map(function (_a) {
                        var key = _a[0], value = _a[1];
                        return [key, oneLine(String(value))];
                    }));
                    next = __assign(__assign({ name: oneLine(name), repo: '', session: '', state: '', summary: '' }, old), given);
                    return [4 /*yield*/, writeIndex($, old ? list.map(function (s) { return (s === old ? next : s); }) : __spreadArray(__spreadArray([], list, true), [next], false))];
                case 2:
                    _a.sent();
                    return [2 /*return*/, next];
            }
        });
    }); });
};
// A topic's name now: one renamed by the tidy (below) is still found by its old name
var topicNamed = function ($, name) { return __awaiter(_this, void 0, void 0, function () { var _a; var _b, _c; return __generator(this, function (_d) {
    switch (_d.label) {
        case 0:
            _a = answerJson;
            return [4 /*yield*/, readOr($, "".concat(dir, "/streams/aliases.json"))];
        case 1: return [2 /*return*/, (_c = ((_b = _a.apply(void 0, [_d.sent()])) !== null && _b !== void 0 ? _b : {})[slug(name)]) !== null && _c !== void 0 ? _c : name
            // ---- A topic's notes: a short page a task reads first, streams/<slug>.md, written whole; and its history, streams/<slug>.log.md,
            // only added to, never read whole or written back. A page grown past PAGE_CHARS (written by hand, or one from before the history)
            // is set aside whole into the history and a short page made from it takes its place ----
            // The most a topic's page holds: a fresh task reads it whole before it starts
        ];
    }
}); }); };
// ---- A topic's notes: a short page a task reads first, streams/<slug>.md, written whole; and its history, streams/<slug>.log.md,
// only added to, never read whole or written back. A page grown past PAGE_CHARS (written by hand, or one from before the history)
// is set aside whole into the history and a short page made from it takes its place ----
// The most a topic's page holds: a fresh task reads it whole before it starts
var PAGE_CHARS = 8000;
// The most of a grown page the model reads to make its short page: the newest part, as pages are added to at their end
var PAGE_READ = 400000;
var pageOf = function (name) { return "".concat(dir, "/streams/").concat(slug(name), ".md"); };
var historyOf = function (name) { return "".concat(dir, "/streams/").concat(slug(name), ".log.md"); };
// A topic in a temporary folder or inside the memory folder (where test runs and notes live) is a test's, not the person's work:
// it is kept out of the index every chat is given
// (on Windows the engine's own C:/tmp and the person's %TEMP% too, a folder named with either slash)
var isScratchTopic = function (given) {
    var repo = slashed(given);
    return /^\/(?:private\/)?(?:tmp|var\/folders)\//.test(repo) || /^[A-Za-z]:\/(?:tmp|Users\/[^/]+\/AppData\/Local\/Temp)\//i.test(repo) || (Boolean(dir) && repo.startsWith("".concat(dir, "/")));
};
// A history entry: dated, headed by who added it
var historyEntry = function (at, by, text) { return "## ".concat(new Date(at).toISOString().slice(0, 16).replace('T', ' '), " ").concat(oneLine(by) || 'A task', "\n\n").concat(hideKeys(text.trim()), "\n\n"); };
// An entry added to a topic's history; one grown past HISTORY_MOST has its older half moved to streams/<slug>.log.<n>.md, once,
// still searched by recall, and a line at its top points there
var addHistory = function ($, name, entry) {
    return withTopics($, function () { return __awaiter(_this, void 0, void 0, function () {
        var path, text, n, older, split;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    path = historyOf(name);
                    return [4 /*yield*/, appendTo($, path, entry)];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, readOr($, path)];
                case 2:
                    text = _a.sent();
                    if (text.length <= HISTORY_MOST)
                        return [2 /*return*/];
                    n = 1;
                    _a.label = 3;
                case 3: return [4 /*yield*/, $.fs.exists(path.replace(/\.md$/, ".".concat(n, ".md")))];
                case 4:
                    if (!_a.sent()) return [3 /*break*/, 5];
                    n += 1;
                    return [3 /*break*/, 3];
                case 5:
                    older = path.replace(/\.md$/, ".".concat(n, ".md"));
                    split = splitHistory(text, older);
                    if (!split)
                        return [2 /*return*/];
                    return [4 /*yield*/, $.fs.write(older, split.moved)];
                case 6:
                    _a.sent();
                    return [4 /*yield*/, $.fs.write(path, split.kept)];
                case 7:
                    _a.sent();
                    return [4 /*yield*/, log($, "history of ".concat(name, " split: its older half moved to ").concat(older))];
                case 8:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); });
};
// A topic's page written by a task: the Latest block Codopus keeps at its top stays as it is
var writePage = function ($, name, text) {
    return withTopics($, function () { return __awaiter(_this, void 0, void 0, function () {
        var was, _a, page;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = latestIn;
                    return [4 /*yield*/, readOr($, pageOf(name))];
                case 1:
                    was = _a.apply(void 0, [_b.sent()]);
                    page = "".concat(withoutLatest(text).trim(), "\n");
                    return [4 /*yield*/, $.fs.write(pageOf(name), was ? withLatest(page, was) : page)];
                case 2:
                    _b.sent();
                    return [2 /*return*/];
            }
        });
    }); });
};
// Pages being made short by this chat, so one is not asked for twice at once
var shortening = new Set();
// Makes a grown page short. The whole page goes into the history first, once (its mark in the heading tells a second chat that set
// it aside too), then the short page takes its place, only if the page is still what was read. With no answer from the model the
// page stays as it is, for the next look
// A page is also brought up to date with what a task has just recorded (`added`), so its state never waits for a task to rewrite
// it (29 Nov: a page named 0.2.321 as main's newest eleven releases on, as no task since had passed a page). What comes while
// one is being written waits for it, and is put in next
var pageWaits = new Map();
var shortenPage = function ($_1, name_1) {
    var args_1 = [];
    for (var _i = 2; _i < arguments.length; _i++) {
        args_1[_i - 2] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, name_1], args_1, true), void 0, function ($, name, added) {
        var path, whole, text, isGrown, at, day_1, r, short_1, _a, marked, _b, more;
        var _c;
        if (added === void 0) { added = ''; }
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    path = pageOf(name);
                    return [4 /*yield*/, readOr($, path)];
                case 1:
                    whole = _d.sent();
                    text = withoutLatest(whole);
                    isGrown = text.length > PAGE_CHARS;
                    if (!isGrown && !added)
                        return [2 /*return*/, false];
                    if (shortening.has(path))
                        return [2 /*return*/, (added && pageWaits.set(path, "".concat((_c = pageWaits.get(path)) !== null && _c !== void 0 ? _c : '', "\n\n").concat(added).trim()), false)];
                    shortening.add(path);
                    _d.label = 2;
                case 2:
                    _d.trys.push([2, , 14, 15]);
                    return [4 /*yield*/, nowOf($)];
                case 3:
                    at = _d.sent();
                    day_1 = new Date(at).toISOString().slice(0, 10);
                    return [4 /*yield*/, $.model.complete({
                            model: 'sonnet',
                            system: isGrown ? PAGE_SYSTEM : PAGE_FRESH,
                            prompt: "Topic: ".concat(name, "\nToday: ").concat(day_1, "\nHistory file: streams/").concat(slug(name), ".log.md\n\nThe page").concat(text.length > PAGE_READ ? ' (its newest part)' : '', ":\n\"\"\"\n").concat(text.slice(-PAGE_READ), "\n\"\"\"").concat(added ? "\n\nWhat the task that just finished recorded:\n\"\"\"\n".concat(added.slice(0, 30000), "\n\"\"\"") : ''),
                            maxTokens: 4000,
                            timeoutMs: 180000,
                        })];
                case 4:
                    r = _d.sent();
                    short_1 = r.isAnswered ? r.text.trim().replace(/^```(?:markdown|md)?\n([\s\S]*)\n```$/, '$1').trim() : '';
                    if (!(!short_1 || short_1.length > PAGE_CHARS || !short_1.startsWith('# ') || (!isGrown && short_1.length < text.length * 0.4))) return [3 /*break*/, 6];
                    return [4 /*yield*/, log($, "page of ".concat(name, " not made short: ").concat(r.isAnswered ? "".concat(short_1.length, " characters back") : 'no answer'))];
                case 5:
                    _d.sent();
                    return [2 /*return*/, false];
                case 6:
                    _a = withoutLatest;
                    return [4 /*yield*/, readOr($, path)];
                case 7:
                    if (_a.apply(void 0, [_d.sent()]) !== text)
                        return [2 /*return*/, false];
                    marked = mark(text);
                    _b = isGrown;
                    if (!_b) return [3 /*break*/, 9];
                    return [4 /*yield*/, readOr($, historyOf(name))];
                case 8:
                    _b = !(_d.sent()).includes("(".concat(marked, ")"));
                    _d.label = 9;
                case 9:
                    if (!_b) return [3 /*break*/, 11];
                    return [4 /*yield*/, addHistory($, name, historyEntry(at, "The page as it was, set aside whole when it passed ".concat(PAGE_CHARS, " characters (").concat(marked, ")"), text))];
                case 10:
                    _d.sent();
                    _d.label = 11;
                case 11: return [4 /*yield*/, writePage($, name, short_1)];
                case 12:
                    _d.sent();
                    return [4 /*yield*/, log($, "page of ".concat(name, " ").concat(isGrown ? 'made short' : 'brought up to date', ": ").concat(text.length, " to ").concat(short_1.length, " characters").concat(isGrown ? ', the whole page kept in its history' : ''))];
                case 13:
                    _d.sent();
                    return [2 /*return*/, true];
                case 14:
                    shortening.delete(path);
                    more = pageWaits.get(path);
                    if (pageWaits.delete(path) && more)
                        void shortenPage($, name, more).catch(function () { return undefined; });
                    return [7 /*endfinally*/];
                case 15: return [2 /*return*/];
            }
        });
    });
};
// Every topic's page that has grown, looked at as a chat starts, one at a time and one chat at a time (a folder only one can make,
// taken over once its maker has been gone for ten minutes)
var SHORTEN_STALE = 10 * 60000;
var shortenPages = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var grown, _i, _a, one, _b, _c, lock, now, take, _d, _e, _loop_1, _f, grown_1, one;
    var _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                grown = [];
                _i = 0;
                return [4 /*yield*/, readIndex($)];
            case 1:
                _a = _j.sent();
                _j.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 7];
                one = _a[_i];
                return [4 /*yield*/, $.fs.stat(pageOf(one.name)).catch(function () { return undefined; })];
            case 3:
                _b = ((_h = (_g = (_j.sent())) === null || _g === void 0 ? void 0 : _g.size) !== null && _h !== void 0 ? _h : 0) > PAGE_CHARS;
                if (!_b) return [3 /*break*/, 5];
                _c = withoutLatest;
                return [4 /*yield*/, readOr($, pageOf(one.name))];
            case 4:
                _b = _c.apply(void 0, [_j.sent()]).length > PAGE_CHARS;
                _j.label = 5;
            case 5:
                if (_b)
                    grown.push(one);
                _j.label = 6;
            case 6:
                _i++;
                return [3 /*break*/, 2];
            case 7:
                if (!grown.length)
                    return [2 /*return*/];
                lock = "".concat(dir, "/locks/pages");
                return [4 /*yield*/, nowOf($)];
            case 8:
                now = _j.sent();
                take = function () { return runOn($, ['/bin/sh', '-c', 'mkdir -p "$(dirname "$1")" && mkdir "$1" 2>/dev/null && printf %s "$2" > "$1/at"', 'sh', lock, String(now)]).then(function (r) { return r.exitCode === 0; }, function () { return false; }); };
                return [4 /*yield*/, take()];
            case 9:
                if (!!(_j.sent())) return [3 /*break*/, 13];
                _d = now;
                _e = Number;
                return [4 /*yield*/, readOr($, "".concat(lock, "/at"))];
            case 10:
                if (_d - _e.apply(void 0, [(_j.sent()) || now]) < SHORTEN_STALE)
                    return [2 /*return*/];
                return [4 /*yield*/, runOn($, ['rm', '-rf', lock]).catch(function () { return undefined; })];
            case 11:
                _j.sent();
                return [4 /*yield*/, take()];
            case 12:
                if (!(_j.sent()))
                    return [2 /*return*/];
                _j.label = 13;
            case 13:
                _j.trys.push([13, , 18, 20]);
                _loop_1 = function (one) {
                    return __generator(this, function (_k) {
                        switch (_k.label) {
                            case 0: return [4 /*yield*/, shortenPage($, one.name).catch(function (err) { return log($, "page of ".concat(one.name, " not made short: ").concat(String(err))); })];
                            case 1:
                                _k.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _f = 0, grown_1 = grown;
                _j.label = 14;
            case 14:
                if (!(_f < grown_1.length)) return [3 /*break*/, 17];
                one = grown_1[_f];
                return [5 /*yield**/, _loop_1(one)];
            case 15:
                _j.sent();
                _j.label = 16;
            case 16:
                _f++;
                return [3 /*break*/, 14];
            case 17: return [3 /*break*/, 20];
            case 18: return [4 /*yield*/, runOn($, ['rm', '-rf', lock]).catch(function () { return undefined; })];
            case 19:
                _j.sent();
                return [7 /*endfinally*/];
            case 20: return [2 /*return*/];
        }
    });
}); };
// The topic list tidied once a day, by the indexer: a topic named by its slug takes its page's title (its files moved, its old name
// kept in streams/aliases.json so update still finds it), and an empty summary its page's first line
var tidyIndex = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var stamp, day, _a;
    var _this = this;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                stamp = "".concat(dir, "/progress/tidied");
                _a = Date.bind;
                return [4 /*yield*/, nowOf($)];
            case 1:
                day = new (_a.apply(Date, [void 0, _b.sent()]))().toISOString().slice(0, 10);
                return [4 /*yield*/, readOr($, stamp)];
            case 2:
                if ((_b.sent()).trim() === day)
                    return [2 /*return*/];
                return [4 /*yield*/, withTopics($, function () { return __awaiter(_this, void 0, void 0, function () {
                        var list, pages, _i, list_1, one, _a, _b, _c, tidied, aliases, _d, _e, _f, _g, from, to, _h, _j, one, _k, _l, _m, _o, _p, _q, key, value;
                        var _r;
                        return __generator(this, function (_s) {
                            switch (_s.label) {
                                case 0: return [4 /*yield*/, readIndex($)];
                                case 1:
                                    list = _s.sent();
                                    pages = new Map();
                                    _i = 0, list_1 = list;
                                    _s.label = 2;
                                case 2:
                                    if (!(_i < list_1.length)) return [3 /*break*/, 5];
                                    one = list_1[_i];
                                    _b = (_a = pages).set;
                                    _c = [one.name];
                                    return [4 /*yield*/, readOr($, pageOf(one.name))];
                                case 3:
                                    _b.apply(_a, _c.concat([_s.sent()]));
                                    _s.label = 4;
                                case 4:
                                    _i++;
                                    return [3 /*break*/, 2];
                                case 5:
                                    tidied = tidyTopics(list, pages);
                                    _d = answerJson;
                                    return [4 /*yield*/, readOr($, "".concat(dir, "/streams/aliases.json"))];
                                case 6:
                                    aliases = ((_r = _d.apply(void 0, [_s.sent()])) !== null && _r !== void 0 ? _r : {});
                                    _e = 0, _f = tidied.renames;
                                    _s.label = 7;
                                case 7:
                                    if (!(_e < _f.length)) return [3 /*break*/, 16];
                                    _g = _f[_e], from = _g.from, to = _g.to;
                                    _h = 0;
                                    return [4 /*yield*/, $.fs.list("".concat(dir, "/streams")).catch(function () { return []; })];
                                case 8:
                                    _j = _s.sent();
                                    _s.label = 9;
                                case 9:
                                    if (!(_h < _j.length)) return [3 /*break*/, 14];
                                    one = _j[_h];
                                    if (one.name !== "".concat(slug(from), ".md") && !one.name.startsWith("".concat(slug(from), ".log.")))
                                        return [3 /*break*/, 13];
                                    _l = (_k = $.fs).write;
                                    _m = ["".concat(dir, "/streams/").concat(slug(to)).concat(one.name.slice(slug(from).length))];
                                    return [4 /*yield*/, readOr($, "".concat(dir, "/streams/").concat(one.name))];
                                case 10: return [4 /*yield*/, _l.apply(_k, _m.concat([_s.sent()]))];
                                case 11:
                                    _s.sent();
                                    return [4 /*yield*/, runOn($, ['rm', '-f', "".concat(dir, "/streams/").concat(one.name)]).catch(function () { return undefined; })];
                                case 12:
                                    _s.sent();
                                    _s.label = 13;
                                case 13:
                                    _h++;
                                    return [3 /*break*/, 9];
                                case 14:
                                    for (_o = 0, _p = Object.entries(aliases); _o < _p.length; _o++) {
                                        _q = _p[_o], key = _q[0], value = _q[1];
                                        if (value === from)
                                            aliases[key] = to;
                                    }
                                    aliases[slug(from)] = to;
                                    _s.label = 15;
                                case 15:
                                    _e++;
                                    return [3 /*break*/, 7];
                                case 16:
                                    if (!tidied.renames.length) return [3 /*break*/, 18];
                                    return [4 /*yield*/, $.fs.write("".concat(dir, "/streams/aliases.json"), "".concat(JSON.stringify(aliases, null, 2), "\n"))];
                                case 17:
                                    _s.sent();
                                    _s.label = 18;
                                case 18:
                                    if (!tidied.isChanged) return [3 /*break*/, 20];
                                    return [4 /*yield*/, writeIndex($, tidied.list)];
                                case 19:
                                    _s.sent();
                                    _s.label = 20;
                                case 20:
                                    if (!tidied.isChanged) return [3 /*break*/, 22];
                                    return [4 /*yield*/, log($, "topics tidied".concat(tidied.renames.length ? ": ".concat(tidied.renames.map(function (one) { return "".concat(one.from, " named ").concat(one.to); }).join(', ')) : ''))];
                                case 21:
                                    _s.sent();
                                    _s.label = 22;
                                case 22: return [2 /*return*/];
                            }
                        });
                    }); })];
            case 3:
                _b.sent();
                return [4 /*yield*/, $.fs.write(stamp, "".concat(day, "\n"))];
            case 4:
                _b.sent();
                return [2 /*return*/];
        }
    });
}); };
// The topics a chat is given, with the path of each one's notes; one done and quiet for two weeks only by name, on one line
var topicsGiven = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var list, changedAt, _i, _a, one, _b, _c, path, _d, _e, _f, _g, _h, _j, _k, shown, done, _l, _m;
    var _o, _p, _q;
    return __generator(this, function (_r) {
        switch (_r.label) {
            case 0: return [4 /*yield*/, readIndex($)];
            case 1:
                list = (_r.sent()).filter(function (s) { return !isScratchTopic(s.repo); });
                changedAt = new Map();
                _i = 0, _a = list.filter(function (s) { return /^done\b/i.test(s.state); });
                _r.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 7];
                one = _a[_i];
                _b = 0, _c = [pageOf(one.name), historyOf(one.name)];
                _r.label = 3;
            case 3:
                if (!(_b < _c.length)) return [3 /*break*/, 6];
                path = _c[_b];
                _e = (_d = changedAt).set;
                _f = [one.name];
                _h = (_g = Math).max;
                _j = [(_o = changedAt.get(one.name)) !== null && _o !== void 0 ? _o : 0];
                return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })];
            case 4:
                _e.apply(_d, _f.concat([_h.apply(_g, _j.concat([(_q = (_p = (_r.sent())) === null || _p === void 0 ? void 0 : _p.mtimeMs) !== null && _q !== void 0 ? _q : 0]))]));
                _r.label = 5;
            case 5:
                _b++;
                return [3 /*break*/, 3];
            case 6:
                _i++;
                return [3 /*break*/, 2];
            case 7:
                _l = topicsShown;
                _m = [list, changedAt];
                return [4 /*yield*/, nowOf($)];
            case 8:
                _k = _l.apply(void 0, _m.concat([_r.sent()])), shown = _k.shown, done = _k.done;
                return [2 /*return*/, "".concat(shown.map(function (s) { return "- ".concat([s.name, s.repo, s.session, s.state, s.summary, "streams/".concat(slug(s.name), ".md")].join(' | ')); }).join('\n') || '(none yet)').concat(done.length ? "\nDone topics: ".concat(done.join(', ')) : '')];
        }
    });
}); };
// This session's title as the app knows it; nothing outside the desktop app, or before the app's tools connect
var appTitle = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _a, _b, _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _e.trys.push([0, 2, , 3]);
                _b = (_a = JSON).parse;
                _c = textOf;
                return [4 /*yield*/, $.mcp.call('ccd_session_mgmt', 'get_session', { session_id: 'self' })];
            case 1: return [2 /*return*/, _b.apply(_a, [_c.apply(void 0, [_e.sent()])]).title];
            case 2:
                _d = _e.sent();
                return [2 /*return*/, undefined];
            case 3: return [2 /*return*/];
        }
    });
}); };
// Tells one version of the role text from another
var mark = function (text) { return "".concat(text.length, ":").concat(__spreadArray([], text, true).reduce(function (sum, ch) { return (sum * 31 + ch.charCodeAt(0)) % 1000003; }, 7)); };
