// The mod's own tools: update, recall, todo, ask and note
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
// What recall gives: at most this many lines, and this many from any one file
var RECALL_LINES = 40;
var RECALL_PER_FILE = 6;
var recallRank = function (file) {
    return file.startsWith('progress/') ? (file.endsWith('.json') ? -2 : 3)
        : file.startsWith('streams/') ? (/\.log(?:\.\d+)?\.md$/.test(file) ? 1 : 0)
            : file.startsWith('reports/') ? 2
                : file.startsWith('words/') || file.startsWith('asks/') ? 3
                    : file.startsWith('work/') ? 5
                        : file.startsWith('notes/') ? 6
                            : 4;
};
// The files recall searches for one area or topic, as paths inside the memory folder (a folder's ends with /); none when nothing
// is named so
var recallWithin = function ($, named) { return __awaiter(_this, void 0, void 0, function () {
    var key, _a, topic, areas, topics, reports, _i, areas_1, area, _b, _c, entry;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _a = slug;
                return [4 /*yield*/, topicNamed($, named)];
            case 1:
                key = _a.apply(void 0, [_d.sent()]);
                return [4 /*yield*/, readIndex($)];
            case 2:
                topic = (_d.sent()).find(function (one) { return slug(one.name) === key; });
                return [4 /*yield*/, readAreas($)];
            case 3:
                areas = (_d.sent()).filter(function (one) { var _a; return one.id === key || slug(one.name) === key || ((_a = one.topics) === null || _a === void 0 ? void 0 : _a.some(function (name) { return slug(name) === key; })); });
                topics = __spreadArray([], new Set(__spreadArray(__spreadArray([], (topic ? [topic.name] : []), true), areas.flatMap(function (one) { var _a; return (_a = one.topics) !== null && _a !== void 0 ? _a : []; }), true).map(slug)), true);
                reports = new Set();
                _i = 0, areas_1 = areas;
                _d.label = 4;
            case 4:
                if (!(_i < areas_1.length)) return [3 /*break*/, 9];
                area = areas_1[_i];
                _b = 0;
                return [4 /*yield*/, readEntries($, area.id)];
            case 5:
                _c = _d.sent();
                _d.label = 6;
            case 6:
                if (!(_b < _c.length)) return [3 /*break*/, 8];
                entry = _c[_b];
                if (entry.report)
                    reports.add(entry.report);
                _d.label = 7;
            case 7:
                _b++;
                return [3 /*break*/, 6];
            case 8:
                _i++;
                return [3 /*break*/, 4];
            case 9: return [2 /*return*/, __spreadArray(__spreadArray(__spreadArray([], topics.flatMap(function (one) { return ["streams/".concat(one, ".md:"), "streams/".concat(one, ".log.")]; }), true), areas.flatMap(function (one) { return ["progress/areas/".concat(one.id, ".said.md:"), "progress/areas/".concat(one.id, ".json:")]; }), true), __spreadArray([], reports, true).map(function (id) { return "reports/".concat(id, "/"); }), true)];
        }
    });
}); };
// The entries of Progress that match, as lines of their area's file: first of all that recall gives
var progressLines = function ($, within, holds) { return __awaiter(_this, void 0, void 0, function () {
    var lines, _i, _a, area, file, _b, _c, _d, n, e, line;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                lines = [];
                _i = 0;
                return [4 /*yield*/, readAreas($)];
            case 1:
                _a = _e.sent();
                _e.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 7];
                area = _a[_i];
                file = "".concat(dir, "/progress/areas/").concat(area.id, ".json");
                if (within && !within.includes("progress/areas/".concat(area.id, ".json:")))
                    return [3 /*break*/, 6];
                _b = 0;
                return [4 /*yield*/, readEntries($, area.id)];
            case 3:
                _c = (_e.sent()).entries();
                _e.label = 4;
            case 4:
                if (!(_b < _c.length)) return [3 /*break*/, 6];
                _d = _c[_b], n = _d[0], e = _d[1];
                line = "".concat(file, ":").concat(n + 1, ":").concat(area.name, " \u00B7 ").concat(e.at.slice(0, 10), " ").concat(e.title).concat(e.outcome ? ": ".concat(e.outcome) : '').concat(e.kind === 'aside' ? " (set aside: ".concat(e.reason, ")") : '').concat(e.report ? " \u00B7 reports/".concat(e.report, "/report.md") : '');
                if (holds(line))
                    lines.push(line);
                _e.label = 5;
            case 5:
                _b++;
                return [3 /*break*/, 4];
            case 6:
                _i++;
                return [3 /*break*/, 2];
            case 7: return [2 /*return*/, lines];
        }
    });
}); };
var toolHooks = function (on) {
    on('tool.call', { tool: 'mcp__codopus__update' }, function ($, e) { return __awaiter(_this, void 0, void 0, function () {
        var input, name, known, brief, added, isLong, saved, page, card, _a, _b, _c, _d, said;
        var _e, _f, _g, _h, _j, _k, _l, _m;
        return __generator(this, function (_o) {
            switch (_o.label) {
                case 0:
                    input = e;
                    if (!((_e = input.name) === null || _e === void 0 ? void 0 : _e.trim()))
                        return [2 /*return*/, { result: 'A topic needs a name.' }
                            // (a topic the tidy renamed is found by its old name)
                        ];
                    return [4 /*yield*/, topicNamed($, input.name.trim())
                        // A test's or a scratch folder's topic is kept out of the index every chat is given
                    ];
                case 1:
                    name = _o.sent();
                    return [4 /*yield*/, readIndex($)];
                case 2:
                    known = (_o.sent()).find(function (one) { return slug(one.name) === slug(name); });
                    if (isScratchTopic(((_f = input.repo) === null || _f === void 0 ? void 0 : _f.trim()) || (known === null || known === void 0 ? void 0 : known.repo) || ''))
                        return [2 /*return*/, { result: named("Not recorded: ".concat(((_g = input.repo) === null || _g === void 0 ? void 0 : _g.trim()) || (known === null || known === void 0 ? void 0 : known.repo), " is a test or scratch folder, and topics are for {name}'s own work.")) }];
                    brief = (_j = (_h = input.brief) === null || _h === void 0 ? void 0 : _h.trim()) !== null && _j !== void 0 ? _j : '';
                    added = (_l = (_k = input.add) === null || _k === void 0 ? void 0 : _k.trim()) !== null && _l !== void 0 ? _l : '';
                    isLong = withoutLatest(brief).length > PAGE_CHARS;
                    return [4 /*yield*/, saveStream($, name, { repo: input.repo, state: (_m = input.state) === null || _m === void 0 ? void 0 : _m.slice(0, 60), summary: input.summary })
                        // The subject a piece of work recorded names the subject of its report
                    ];
                case 3:
                    saved = _o.sent();
                    if (!(e.agentId !== undefined)) return [3 /*break*/, 5];
                    return [4 /*yield*/, change($, e.agentId, function (one) { return (__assign(__assign({}, one), { subject: saved.name })); })];
                case 4:
                    _o.sent();
                    _o.label = 5;
                case 5:
                    page = pageOf(saved.name);
                    if (!added) return [3 /*break*/, 11];
                    if (!(e.agentId === undefined)) return [3 /*break*/, 6];
                    _a = undefined;
                    return [3 /*break*/, 8];
                case 6: return [4 /*yield*/, read($, todos)];
                case 7:
                    _a = (_o.sent()).find(function (one) { return one.id === e.agentId; });
                    _o.label = 8;
                case 8:
                    card = _a;
                    _b = addHistory;
                    _c = [$, saved.name];
                    _d = historyEntry;
                    return [4 /*yield*/, $.clock.now()];
                case 9: return [4 /*yield*/, _b.apply(void 0, _c.concat([_d.apply(void 0, [_o.sent(), card ? titleOf(card) : 'The chat', added])]))];
                case 10:
                    _o.sent();
                    _o.label = 11;
                case 11:
                    if (!(brief && !isLong)) return [3 /*break*/, 13];
                    return [4 /*yield*/, writePage($, saved.name, hideKeys(brief))
                        // A page grown past its limit by hand is made short in the background, the whole of it kept in the history
                        // and one the task did not rewrite is brought up to date with what it added
                    ];
                case 12:
                    _o.sent();
                    _o.label = 13;
                case 13:
                    // A page grown past its limit by hand is made short in the background, the whole of it kept in the history
                    // and one the task did not rewrite is brought up to date with what it added
                    void shortenPage($, saved.name, brief && !isLong ? '' : added).catch(function (err) { return log($, "page of ".concat(saved.name, " not made short: ").concat(String(err))); });
                    said = [
                        added ? "History: ".concat(historyOf(saved.name), " (added to)") : '',
                        "Page: ".concat(page).concat(brief && !isLong ? ' (rewritten)' : ''),
                        isLong ? "The page was not rewritten: `brief` was ".concat(brief.length, " characters, over the ").concat(PAGE_CHARS, " a page holds. Keep the page to what a fresh task needs first (where things are, where each line of work stands, what is decided, what is open) and put the detail in `add`.") : '',
                    ].filter(Boolean);
                    return [2 /*return*/, { result: "- ".concat([saved.name, saved.repo, saved.session, saved.state, saved.summary].join(' | '), "\n").concat(said.join('\n')) }];
            }
        });
    }); });
    // A meeting's words to a task it is about: the person's reply on that task's card, as the card's own box sends it (asking.tsx)
    on('tool.call', { tool: 'mcp__codopus__tell' }, function ($, e) { return __awaiter(_this, void 0, void 0, function () {
        var input, task, words, brief, _a, _b, _c, _d, card, _e;
        var _f, _g;
        return __generator(this, function (_h) {
            switch (_h.label) {
                case 0:
                    input = e;
                    task = String((_f = input.task) !== null && _f !== void 0 ? _f : '').trim();
                    words = String((_g = input.words) !== null && _g !== void 0 ? _g : '').trim();
                    if (!e.agentId) return [3 /*break*/, 3];
                    _b = readOr;
                    _c = [$];
                    _d = ledgerPart;
                    return [4 /*yield*/, read($, me)];
                case 1: return [4 /*yield*/, _b.apply(void 0, _c.concat([_d.apply(void 0, [(_h.sent()).id, e.agentId, 'brief'])]))];
                case 2:
                    _a = _h.sent();
                    return [3 /*break*/, 4];
                case 3:
                    _a = '';
                    _h.label = 4;
                case 4:
                    brief = _a;
                    if (!task || !meetLinkOf(brief) || !brief.includes("\nTask: ".concat(task, " \u00B7")))
                        return [2 /*return*/, { result: TELL_REFUSED }];
                    return [4 /*yield*/, read($, todos)];
                case 5:
                    card = (_h.sent()).find(function (one) { return one.id === task && !one.chat && !one.parentId; });
                    if (!card)
                        return [2 /*return*/, { result: "Not sent: no task ".concat(task, " of this chat can be reached.") }
                            // ("that's fine": Mark as done, as on its card, which a plan's task follows)
                        ];
                    if (!(input.done === true)) return [3 /*break*/, 9];
                    if (!(card.status === 'working')) return [3 /*break*/, 6];
                    _e = { result: 'Not marked done: that task is at work.' };
                    return [3 /*break*/, 8];
                case 6: return [4 /*yield*/, dismiss($, task)];
                case 7:
                    _e = (_h.sent(), { result: "Marked \u201C".concat(titleOf(card), "\u201D done.") });
                    _h.label = 8;
                case 8: return [2 /*return*/, _e];
                case 9:
                    if (!words)
                        return [2 /*return*/, { result: 'Not sent: give the words.' }];
                    return [4 /*yield*/, changeTask($, task, words)
                        // (sent from inside this call's own hook, as a press's reply is: tabs.tsx)
                    ];
                case 10:
                    _h.sent();
                    if (!wakes.length) return [3 /*break*/, 12];
                    return [4 /*yield*/, sendWakes($)];
                case 11:
                    _h.sent();
                    _h.label = 12;
                case 12: return [2 /*return*/, { result: "Sent to \u201C".concat(titleOf(card), "\u201D, which starts again with these words.") }];
            }
        });
    }); });
    on('tool.call', { tool: 'mcp__codopus__recall' }, function ($, e) { return __awaiter(_this, void 0, void 0, function () {
        var input, query, within, _a, _b, _c, isWithin, grep, words, said, found, _d, _e, isLoose, longest, _f, _g, latest, _i, _h, file, page, block, rank, archived, _j, seen, perFile, lines, more, loose;
        var _k;
        var _this = this;
        var _l, _m, _o, _p;
        return __generator(this, function (_q) {
            switch (_q.label) {
                case 0:
                    input = e;
                    query = (_m = (_l = input.query) === null || _l === void 0 ? void 0 : _l.trim()) !== null && _m !== void 0 ? _m : '';
                    if (!query)
                        return [2 /*return*/, { result: 'Nothing to search for.' }
                            // Within one area or topic: its topic's page and histories, its entries' results and what the person said of it
                        ];
                    if (!((_o = input.area) === null || _o === void 0 ? void 0 : _o.trim())) return [3 /*break*/, 2];
                    return [4 /*yield*/, recallWithin($, input.area.trim())];
                case 1:
                    _a = _q.sent();
                    return [3 /*break*/, 3];
                case 2:
                    _a = undefined;
                    _q.label = 3;
                case 3:
                    within = _a;
                    if (!(within && !within.length)) return [3 /*break*/, 5];
                    _k = {};
                    _c = (_b = "No area or topic is named \"".concat(input.area, "\". The areas: ")).concat;
                    return [4 /*yield*/, readAreas($)];
                case 4: return [2 /*return*/, (_k.result = _c.apply(_b, [(_q.sent()).map(function (one) { return one.name; }).join(', ') || 'none yet', "."]), _k)];
                case 5:
                    isWithin = function (line) { return !within || within.some(function (one) { return line.startsWith("".concat(dir, "/").concat(one)); }); };
                    grep = function (phrase) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, runOn($, ['grep', '-rniF', '--include=*.md', '-e', phrase, dir])];
                            case 1: return [2 /*return*/, (_a.sent()).stdout.split('\n').filter(function (line) { return line && isWithin(line); })
                                // The phrase as given; when nothing holds it whole, the lines that hold each of its words in any order, by their stems
                            ];
                        }
                    }); }); };
                    words = recallStems(query);
                    said = function (line) { return line.slice(line.indexOf(':', dir.length + 1)); };
                    _d = [[]];
                    return [4 /*yield*/, progressLines($, within, function (line) { return said(line).toLowerCase().includes(query.toLowerCase()); })];
                case 6:
                    _e = [__spreadArray.apply(void 0, _d.concat([(_q.sent()), true]))];
                    return [4 /*yield*/, grep(query)];
                case 7:
                    found = __spreadArray.apply(void 0, _e.concat([(_q.sent()), true]));
                    isLoose = !found.length && (words.length > 1 || words[0] !== query.toLowerCase());
                    if (!isLoose) return [3 /*break*/, 10];
                    longest = (_p = __spreadArray([], words, true).sort(function (a, b) { return b.length - a.length; })[0]) !== null && _p !== void 0 ? _p : query;
                    _f = [[]];
                    return [4 /*yield*/, progressLines($, within, function (line) { return holdsStems(said(line), words); })];
                case 8:
                    _g = [__spreadArray.apply(void 0, _f.concat([(_q.sent()), true]))];
                    return [4 /*yield*/, grep(longest)];
                case 9:
                    found = __spreadArray.apply(void 0, _g.concat([(_q.sent()).filter(function (line) { return holdsStems(said(line), words); }), true]));
                    _q.label = 10;
                case 10:
                    latest = new Map();
                    _i = 0, _h = new Set(found.map(function (line) { return line.slice(dir.length + 1, line.indexOf(':', dir.length + 1)); }).filter(function (file) { return /^streams\/[^/]+\.md$/.test(file) && !file.includes('.log.'); }));
                    _q.label = 11;
                case 11:
                    if (!(_i < _h.length)) return [3 /*break*/, 14];
                    file = _h[_i];
                    return [4 /*yield*/, readOr($, "".concat(dir, "/").concat(file))];
                case 12:
                    page = _q.sent();
                    block = latestIn(page);
                    if (block)
                        latest.set(file, page.slice(0, page.indexOf(block) + block.length).split('\n').length);
                    _q.label = 13;
                case 13:
                    _i++;
                    return [3 /*break*/, 11];
                case 14:
                    rank = function (file, line) { var _a; return (((_a = latest.get(file)) !== null && _a !== void 0 ? _a : 0) >= Number(line.slice(file.length + 1).split(':')[0]) ? -1 : recallRank(file)); };
                    _j = Set.bind;
                    return [4 /*yield*/, reportsLooked($).then(function () { return loadReports($); }).catch(function () { return []; })];
                case 15:
                    archived = new (_j.apply(Set, [void 0, (_q.sent()).filter(function (one) { return one.archived; }).map(function (one) { return one.id; })]))();
                    seen = new Set();
                    perFile = new Map();
                    lines = found
                        .map(function (line) { return line.replace("".concat(dir, "/"), ''); })
                        .map(function (line) { return ({ line: line, file: line.slice(0, line.indexOf(':')) }); })
                        // Topic pages first, then their histories, the results newest first, the chats' words, the rest; what a chat's helpers and
                        // tools brought and the notes come last, so they never crowd out the rest
                        .sort(function (a, b) { return rank(a.file, a.line) - rank(b.file, b.line) || (a.file.startsWith('reports/') && b.file.startsWith('reports/') ? b.file.localeCompare(a.file) : 0); })
                        // The same line in several files (a result handed in again, a message quoted back) is given once, from where it ranks first;
                        // and no file gives more than RECALL_PER_FILE lines, so one long file never fills the answer
                        .filter(function (_a) {
                        var _b, _c;
                        var line = _a.line, file = _a.file;
                        var said = flat(line.slice(line.indexOf(':', file.length + 1) + 1));
                        if (seen.has(said))
                            return false;
                        seen.add(said);
                        perFile.set(file, ((_b = perFile.get(file)) !== null && _b !== void 0 ? _b : 0) + 1);
                        return ((_c = perFile.get(file)) !== null && _c !== void 0 ? _c : 0) <= RECALL_PER_FILE;
                    })
                        .map(function (_a) {
                        var _b, _c;
                        var line = _a.line, file = _a.file;
                        return (archived.has((_c = (_b = file.match(/^reports\/([^/]+)\//)) === null || _b === void 0 ? void 0 : _b[1]) !== null && _c !== void 0 ? _c : '') ? "[archived] ".concat(line) : line).slice(0, 240);
                    });
                    if (!lines.length)
                        return [2 /*return*/, { result: "Nothing in ".concat(dir).concat(within ? " about ".concat(input.area) : '', " mentions \"").concat(query, "\"").concat(words.length > 1 ? ', nor holds all its words on one line' : '', ".") }];
                    more = lines.length > RECALL_LINES ? "\n(".concat(lines.length - RECALL_LINES, " more lines; narrow the phrase)") : '';
                    loose = isLoose ? "No line holds \"".concat(query, "\" as written; these hold each of its words.\n") : '';
                    return [2 /*return*/, { result: "".concat(loose, "Files are under ").concat(dir, ".\n").concat(lines.slice(0, RECALL_LINES).join('\n')).concat(more) }];
            }
        });
    }); });
    // The work lists what it sets out to do under its to-do, ticks it, rewords it or marks it dropped. A helper's list is its own,
    // on its own row: never added to the list of the task that started it, whose count is of its own to-dos
    on('tool.call', { tool: 'mcp__codopus__todo' }, function ($, e) { return __awaiter(_this, void 0, void 0, function () {
        var input, text, state, old, items;
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    input = e;
                    text = oneLine((_a = input.item) !== null && _a !== void 0 ? _a : '').slice(0, 200);
                    if (!text)
                        return [2 /*return*/, { result: 'A to-do needs its words.' }];
                    if (e.agentId === undefined)
                        return [2 /*return*/, { result: "Only a background task has a to-do in the panel; the chat has none." }];
                    state = input.state === 'done' || input.state === 'dropped' || input.state === 'open' || input.state === 'doing' ? input.state : undefined;
                    old = slug(((_b = input.was) === null || _b === void 0 ? void 0 : _b.trim()) ? input.was : text);
                    items = [];
                    return [4 /*yield*/, change($, e.agentId, function (one) {
                            var isListed = one.items.some(function (item) { return slug(item.text) === old; });
                            var next = isListed ? one.items.map(function (item) { return (slug(item.text) === old ? { text: text, state: state !== null && state !== void 0 ? state : item.state } : item); }) : __spreadArray(__spreadArray([], one.items, true), [{ text: text, state: state !== null && state !== void 0 ? state : 'open' }], false);
                            // One thing is being done at a time: what was being done before waits again
                            items = state === 'doing' ? next.map(function (item) { return (item.state === 'doing' && item.text !== text ? __assign(__assign({}, item), { state: 'open' }) : item); }) : next;
                            return __assign(__assign({}, one), { items: items });
                        }, true)];
                case 1:
                    _c.sent();
                    return [2 /*return*/, { result: items.map(function (item) { return "".concat(item.state === 'done' ? '[x]' : item.state === 'dropped' ? '[dropped]' : item.state === 'doing' ? '[doing]' : '[ ]', " ").concat(item.text); }).join('\n') }];
            }
        });
    }); });
    // Work that needs the person's hands now: its card stands out with the ask and its Copy, until they answer or the work clears it
    on('tool.call', { tool: 'mcp__codopus__ask' }, function ($, e) { return __awaiter(_this, void 0, void 0, function () {
        var input, connector, cards_1, top_1, asked, text, given1, whole, details, keyName, from, saved, same, like, about_1, keyAt_1, cards_2, card_1, given0, givenCwd, hasFolder, command, given, isProse, copy, folder, choices, givenPics, pictures, _i, givenPics_1, path, _a, at, before, was, isSameAsk, wantsPicture, _b, drawn, top_2, own, parked, refused, answer_1, releaseGiven, release, _c, asker, isOwnAsk, cleared, list, card, _d, cleared_1, ask, stays, terminal, shown, lost, long, tooLong, plain, leftOut, released, bare, seen, open, beside, missing;
        var _e, _f, _g, _h, _j, _k, _l, _m, _o;
        return __generator(this, function (_p) {
            switch (_p.label) {
                case 0:
                    input = e;
                    if (e.agentId === undefined)
                        return [2 /*return*/, { result: "Only a background task asks through the panel; the chat asks ".concat(who(), " in its reply.") }
                            // A connector that is missing or needs signing in is the chat's to show, with the app's own Connect button, which only the
                            // person's press uses: nothing goes on the card, and the task has the chat show it (a session can't send to itself, so the
                            // task sends it, as a new task of its own is handed back)
                        ];
                    connector = oneLine(typeof input.connector === 'string' ? input.connector : '').slice(0, 300);
                    if (!connector) return [3 /*break*/, 3];
                    return [4 /*yield*/, read($, todos)];
                case 1:
                    cards_1 = _p.sent();
                    top_1 = cards_1.find(function (one) { var _a; return one.id === topOf(cards_1, (_a = e.agentId) !== null && _a !== void 0 ? _a : ''); });
                    return [4 /*yield*/, log($, "work ".concat(e.agentId, " needs the connector ").concat(cut(connector, 60), ": handed to the chat to show its Connect button"))];
                case 2:
                    _p.sent();
                    return [2 /*return*/, { result: named(CONNECT_ASKED(named(CONNECT_FOR_CHAT(top_1 ? titleOf(top_1) : 'in the background', e.agentId, connector)))) }];
                case 3:
                    asked = oneLine(typeof input.text === 'string' ? input.text : '');
                    text = asked.length > ASK_TEXT ? cut(asked, ASK_TEXT) : asked;
                    given1 = (typeof input.details === 'string' ? input.details : '').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
                    whole = [text === asked ? '' : asked, given1].filter(Boolean).join('\n\n');
                    details = whole.length > ASK_DETAILS ? cut(whole, ASK_DETAILS) : whole;
                    keyName = typeof input.key === 'string' ? input.key.trim() : '';
                    if (!(keyName && asked)) return [3 /*break*/, 12];
                    if (!isKeyName(keyName))
                        return [2 /*return*/, { result: 'Not shown: `key` is the name the key is saved under: letters, digits and _, starting with a letter, such as SENTRY_READ_TOKEN.' }];
                    from = (typeof input.from === 'string' ? input.from : '').replace(/\r\n?/g, '\n').trim();
                    if (!from)
                        return [2 /*return*/, { result: named('Not shown: say in `from` where {name} gets the key: the full link of the page and what to press there, so the box can tell them.') }];
                    return [4 /*yield*/, refreshKeys($).catch(function () { return keys; })];
                case 4:
                    saved = (_p.sent()).entries.filter(function (one) { return one.store === 'codopus' && one.isPresent; });
                    same = saved.find(function (one) { return one.name === keyName; });
                    like = same ? undefined : saved.find(function (one) { return sameKey(one.name, keyName); });
                    about_1 = cut(keyAskDetails([text === asked ? '' : asked, given1].filter(Boolean).join('\n\n'), from, keyName, same, like), ASK_DETAILS);
                    return [4 /*yield*/, nowOf($)
                        // (beside the task's other questions for keys: the same key asked again takes the place of its earlier question)
                    ];
                case 5:
                    keyAt_1 = _p.sent();
                    // (beside the task's other questions for keys: the same key asked again takes the place of its earlier question)
                    return [4 /*yield*/, change($, e.agentId, function (one) { var _a; return withKeyAsks(one, __spreadArray(__spreadArray([], keyAsksOf(one).filter(function (other) { return other.name !== keyName; }), true), [{ name: keyName, text: text, details: about_1, from: (_a = e.agentId) !== null && _a !== void 0 ? _a : '', at: keyAt_1 }], false)); })];
                case 6:
                    // (beside the task's other questions for keys: the same key asked again takes the place of its earlier question)
                    _p.sent();
                    return [4 /*yield*/, read($, todos)];
                case 7:
                    cards_2 = _p.sent();
                    card_1 = cards_2.find(function (one) { var _a; return one.id === topOf(cards_2, (_a = e.agentId) !== null && _a !== void 0 ? _a : ''); });
                    return [4 /*yield*/, lookBoxes($).catch(function (err) { return log($, "boxes not looked at: ".concat(String(err))); })];
                case 8:
                    _p.sent();
                    if (!card_1) return [3 /*break*/, 10];
                    return [4 /*yield*/, askAloud($, card_1, text).catch(function (err) { return log($, "ask not told: ".concat(String(err))); })];
                case 9:
                    _p.sent();
                    _p.label = 10;
                case 10: return [4 /*yield*/, log($, "key ".concat(keyName, " asked for with its box on ").concat((_e = card_1 === null || card_1 === void 0 ? void 0 : card_1.id) !== null && _e !== void 0 ? _e : e.agentId))];
                case 11:
                    _p.sent();
                    return [2 /*return*/, { result: named(KEY_ASK_SHOWN(pluginRoot($), keyName, Boolean(same), like === null || like === void 0 ? void 0 : like.name)) }];
                case 12:
                    if (!given1 && POINTS_AWAY.test(asked))
                        return [2 /*return*/, { result: "Not shown: the question points at an explanation it doesn't carry, and ".concat(who(), " sees a question before your report, which reaches them only after you finish. Ask it again with that explanation, in full, in `details`.") }];
                    given0 = oneLine(typeof input.command === 'string' ? input.command : '').slice(0, 1000);
                    givenCwd = typeof input.cwd === 'string' ? slashed(input.cwd.trim()) : '';
                    hasFolder = isAbsPath(givenCwd);
                    // A command is given whole, runnable as it is wherever the person types it: it starts in its folder, and one that starts with a
                    // path relative to a folder never named is refused, since the person types it somewhere else
                    if (given0 && !hasFolder && /^(?:\.{1,2}\/|[\w-][\w.-]*\/)/.test(given0)) {
                        return [2 /*return*/, { result: 'Not shown: the command starts with a path relative to a folder it does not name. Give `cwd`, the full path of the folder it runs in, or a full path, so it runs as it is wherever it is typed.' }];
                    }
                    command = given0 && hasFolder && !/^cd\s/.test(given0) ? "cd ".concat(zshQuoted(givenCwd), " && ").concat(given0) : given0;
                    given = (typeof input.copy === 'string' ? input.copy : '').trim().slice(0, 4000);
                    isProse = given.split(/\s+/).length > 8 && /[a-z]{3,} [a-z]{3,} [a-z]{3,}/i.test(given) && !/[\/=_$`@]|https?:/.test(given);
                    copy = command || (isProse || flat(text).includes(flat(given)) ? '' : given);
                    folder = hasFolder ? givenCwd : cwd;
                    choices = __spreadArray([], new Set((Array.isArray(input.choices) ? input.choices : []).filter(function (one) { return typeof one === 'string'; }).map(function (one) { return oneLine(one).slice(0, 40); }).filter(Boolean)), true).filter(function (one) { return !LEAVES_OPEN.test(plainWords(one)); }).slice(0, 4);
                    givenPics = __spreadArray([], new Set((Array.isArray(input.pictures) ? input.pictures : []).filter(function (one) { return typeof one === 'string'; }).map(function (one) { return slashed(one.trim()); }).filter(function (one) { return IMAGE.test(one); })), true).slice(0, 8);
                    pictures = [];
                    _i = 0, givenPics_1 = givenPics;
                    _p.label = 13;
                case 13:
                    if (!(_i < givenPics_1.length)) return [3 /*break*/, 17];
                    path = givenPics_1[_i];
                    _a = isAbsPath(path);
                    if (!_a) return [3 /*break*/, 15];
                    return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })];
                case 14:
                    _a = ((_f = (_p.sent())) === null || _f === void 0 ? void 0 : _f.kind) === 'file';
                    _p.label = 15;
                case 15:
                    if (_a)
                        pictures.push(path);
                    _p.label = 16;
                case 16:
                    _i++;
                    return [3 /*break*/, 13];
                case 17: return [4 /*yield*/, nowOf($)];
                case 18:
                    at = _p.sent();
                    return [4 /*yield*/, read($, todos)];
                case 19:
                    before = _p.sent();
                    was = (_g = before.find(function (one) { var _a; return one.id === topOf(before, (_a = e.agentId) !== null && _a !== void 0 ? _a : ''); })) === null || _g === void 0 ? void 0 : _g.ask;
                    isSameAsk = Boolean(was && was.text === text && JSON.stringify((_h = was.choices) !== null && _h !== void 0 ? _h : []) === JSON.stringify(choices));
                    _b = Boolean(text && choices.length);
                    if (!_b) return [3 /*break*/, 21];
                    return [4 /*yield*/, wantsQuestionPictures($).catch(function () { return false; })];
                case 20:
                    _b = (_p.sent());
                    _p.label = 21;
                case 21:
                    wantsPicture = _b;
                    drawn = '';
                    if (!(wantsPicture && !pictures.length)) return [3 /*break*/, 24];
                    if (!(isSameAsk && ((_j = was === null || was === void 0 ? void 0 : was.pictures) === null || _j === void 0 ? void 0 : _j.length))) return [3 /*break*/, 22];
                    pictures.push.apply(pictures, was.pictures);
                    return [3 /*break*/, 24];
                case 22:
                    top_2 = before.find(function (one) { var _a; return one.id === topOf(before, (_a = e.agentId) !== null && _a !== void 0 ? _a : ''); });
                    return [4 /*yield*/, questionPicture($, (_k = top_2 === null || top_2 === void 0 ? void 0 : top_2.id) !== null && _k !== void 0 ? _k : e.agentId, top_2 ? titleOf(top_2) : 'Background task', asked, given1, choices, at)];
                case 23:
                    drawn = _p.sent();
                    if (drawn)
                        pictures.push(drawn);
                    _p.label = 24;
                case 24:
                    own = before.find(function (one) { var _a; return one.id === topOf(before, (_a = e.agentId) !== null && _a !== void 0 ? _a : ''); });
                    parked = own && !own.chat ? (_l = own.admins) === null || _l === void 0 ? void 0 : _l.find(function (gate) { var _a, _b; return gateParked.has(gate.id) && ((_b = (_a = gate.talk) === null || _a === void 0 ? void 0 : _a.at(-1)) === null || _b === void 0 ? void 0 : _b.by) === 'you'; }) : undefined;
                    refused = own ? asksOf(own).findLast(function (ask) { return ask.refused && ask.replied; }) : undefined;
                    if (!(own && text && !choices.length && (parked || refused))) return [3 /*break*/, 30];
                    answer_1 = { by: 'task', text: cut([asked, given1].filter(Boolean).join('\n\n'), ASK_DETAILS) };
                    if (!parked) return [3 /*break*/, 26];
                    return [4 /*yield*/, setGates($, own.id, function (list) { return list.map(function (gate) { var _a; return (gate.id === parked.id ? __assign(__assign({}, gate), { talk: __spreadArray(__spreadArray([], ((_a = gate.talk) !== null && _a !== void 0 ? _a : []), true), [answer_1], false).slice(-PERMIT_TALK_KEPT) }) : gate); }); })];
                case 25:
                    _p.sent();
                    return [3 /*break*/, 28];
                case 26:
                    if (!refused) return [3 /*break*/, 28];
                    return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (one.id === own.id ? mapAsk(one, refused, function (ask) { var _a; return (__assign(__assign({}, ask), { talk: __spreadArray(__spreadArray([], ((_a = ask.talk) !== null && _a !== void 0 ? _a : []), true), [answer_1], false).slice(-PERMIT_TALK_KEPT), replied: undefined })); }) : one); }); })
                        // The block is back with its buttons, so the grey line of what the person wrote goes: the block shows their words
                    ];
                case 27:
                    _p.sent();
                    _p.label = 28;
                case 28:
                    // The block is back with its buttons, so the grey line of what the person wrote goes: the block shows their words
                    sentReplies.delete(own.id);
                    redraw($);
                    return [4 /*yield*/, askAloud($, own, text).catch(function (err) { return log($, "answer not told: ".concat(String(err))); })];
                case 29:
                    _p.sent();
                    return [2 /*return*/, { result: "Shown inside the permission on your card, under ".concat(who(), "'s words. It keeps Allow and Don't allow until ").concat(who(), " presses one, and that press comes back to you as a message. Don't run it again before then. With nothing else to do, end your step.") }];
                case 30:
                    releaseGiven = typeof input.release === 'string' ? slashed(input.release.trim()) : '';
                    _c = isAbsPath(releaseGiven) && choices.length && !((_m = before.find(function (one) { return one.id === e.agentId; })) === null || _m === void 0 ? void 0 : _m.parentId);
                    if (!_c) return [3 /*break*/, 32];
                    return [4 /*yield*/, $.fs.stat(releaseGiven).catch(function () { return undefined; })];
                case 31:
                    _c = ((_o = (_p.sent())) === null || _o === void 0 ? void 0 : _o.kind) === 'dir';
                    _p.label = 32;
                case 32:
                    release = _c ? releaseGiven : '';
                    asker = e.agentId;
                    isOwnAsk = function (one, ask) { var _a; return ((_a = ask.from) !== null && _a !== void 0 ? _a : one.id) === asker && !ask.refused && !ask.rule; };
                    cleared = [];
                    return [4 /*yield*/, change($, asker, function (one) {
                            if (!text)
                                return ((cleared = asksOf(one).filter(function (ask) { return isOwnAsk(one, ask); })), withAsks(one, asksOf(one).filter(function (ask) { return !isOwnAsk(one, ask); })));
                            var kept = asksOf(one).filter(function (ask) { return !ask.isResult && !(isOwnAsk(one, ask) && (ask.text === text || ask.replied)); });
                            return withAsks(one, __spreadArray(__spreadArray([], kept, true), [__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign({ text: text }, (release ? { release: release } : {})), (details ? { details: details } : {})), (copy ? { copy: copy } : {})), (command ? { isCommand: true, cwd: folder } : {})), (choices.length ? { choices: choices } : {})), { from: asker }), (pictures.length ? { pictures: pictures } : {})), { at: at })], false));
                        })];
                case 33:
                    _p.sent();
                    return [4 /*yield*/, read($, todos)];
                case 34:
                    list = _p.sent();
                    card = list.find(function (one) { return one.id === topOf(list, asker); });
                    if (!!text) return [3 /*break*/, 39];
                    if (!card) return [3 /*break*/, 38];
                    _d = 0, cleared_1 = cleared;
                    _p.label = 35;
                case 35:
                    if (!(_d < cleared_1.length)) return [3 /*break*/, 38];
                    ask = cleared_1[_d];
                    return [4 /*yield*/, askGone($, card, undefined, ask)];
                case 36:
                    _p.sent();
                    _p.label = 37;
                case 37:
                    _d++;
                    return [3 /*break*/, 35];
                case 38:
                    stays = card ? __spreadArray(__spreadArray([], asksOf(card).filter(function (ask) { return ask.from === asker && (ask.refused || ask.rule); }), true), keyAsksOf(card).filter(function (ask) { return ask.from === asker; }), true).length : 0;
                    return [2 /*return*/, { result: "".concat(cleared.length > 1 ? "Cleared: your card no longer has your ".concat(cleared.length, " questions.") : cleared.length || !stays ? 'Cleared: your card no longer has a question.' : 'Nothing cleared.').concat(stays ? STAYS_ON_CARD(who()) : '') }];
                case 39:
                    if (!(card && (was === null || was === void 0 ? void 0 : was.text) !== text)) return [3 /*break*/, 41];
                    return [4 /*yield*/, askAloud($, card, text).catch(function (err) { return log($, "ask not told: ".concat(String(err))); })
                        // Its picture opens on the person's screen as the question comes, once
                    ];
                case 40:
                    _p.sent();
                    _p.label = 41;
                case 41:
                    if (!(wantsPicture && !isSameAsk && pictures[0])) return [3 /*break*/, 43];
                    return [4 /*yield*/, openQuestionPicture($, pictures[0])];
                case 42:
                    _p.sent();
                    _p.label = 43;
                case 43:
                    if (!card) return [3 /*break*/, 45];
                    return [4 /*yield*/, askInChat($, card)
                        // A command for the person opens in a terminal only on their press of the card's button: nothing opens by itself
                    ];
                case 44:
                    _p.sent();
                    _p.label = 45;
                case 45:
                    terminal = command ? (isRunFromAfar ? " ".concat(who(true), " is on another device: they type it in their own session to ").concat(thisMac(), ", and nothing opens a terminal here.") : isLinux || isWindows ? " Do not open a terminal for it: ".concat(isWindows ? 'on Windows' : 'on Linux', " the card gives it with a Copy button, and ").concat(who(), " runs it in a terminal of their own.") : " Do not open a terminal for it: the card's Open in Terminal button opens one with the command typed when ".concat(who(), " presses it.")) : '';
                    shown = [command ? "the whole command".concat(command === given0 ? '' : " (".concat(command, ")"), ", a Copy button").concat(isRunFromAfar || isLinux || isWindows ? '' : ' and an Open in Terminal button') : copy ? 'a Copy button for the text' : '', "".concat(choices.length ? "the buttons ".concat(choices.join(', '), " and ") : '', "Answer in words")].filter(Boolean).join(' and ');
                    lost = givenPics.length - pictures.length;
                    long = text === asked ? '' : " The question was longer than one line: the card shows it cut at a word, and it is whole at the top of its details.";
                    tooLong = whole.length > ASK_DETAILS ? " Its details were longer than ".concat(ASK_DETAILS, " letters and were cut at a word: put what matters first.") : '';
                    plain = choices.length ? '' : " It has no buttons, so ".concat(who(), " can only answer in words: give `choices` when a press would answer it.");
                    leftOut = (Array.isArray(input.choices) ? input.choices : []).some(function (one) { return typeof one === 'string' && LEAVES_OPEN.test(plainWords(one)); }) ? ' A choice that only leaves the question open (Not now, Later, Skip, Cancel) was left out: not pressing does that, and every button is an answer.' : '';
                    released = release ? " A press on ".concat(choices[0], " also allows your runs of the release runner for ").concat(release, " until one has gone out, with no second question: run it then, in your background.") : releaseGiven ? ' `release` was left out: it needs buttons, and the full path of a folder that is there.' : '';
                    bare = choices.length && !details && !copy ? " It carries no details: if deciding it needs more than this one line (what goes out, what it changes), ask it again with that in `details`; ".concat(who(), " sees the ask before your report.") : '';
                    seen = drawn ? " Codopus drew your question and its buttons as one picture, opened it on ".concat(who(), "'s screen, and shows it with the question on your card and in the chat: make no picture of it yourself.") : pictures.length ? " Its ".concat(pictures.length === 1 ? 'picture is' : "".concat(pictures.length, " pictures are"), " drawn small on the card, each opening large on a press, and the chat shows ").concat(pictures.length === 1 ? 'it' : 'them', " in its next reply.") : '';
                    open = card ? asksOf(card).length : 1;
                    beside = open > 1 ? " Your card now holds ".concat(open, " open questions, this one with the ").concat(open - 1 === 1 ? 'one' : "".concat(open - 1), " asked before it, each with its own answer, which comes to you naming its question. Put what belongs together into one question, and don't ask again one that is still open.") : '';
                    missing = lost ? " ".concat(lost, " of the pictures given ").concat(lost === 1 ? 'is' : 'are', " no picture file found here, by full path, and ").concat(lost === 1 ? 'was' : 'were', " left out.") : '';
                    return [2 /*return*/, { result: "Shown on your card with ".concat(details ? 'what it is about under it, ' : '').concat(shown, ", and shown in the chat as a notice from the panel").concat(details ? ' with what it is about' : '', ", where ").concat(who(), " can answer it too.").concat(seen).concat(missing).concat(long).concat(tooLong).concat(bare).concat(plain).concat(leftOut).concat(released).concat(beside, " It stays until ").concat(who(), " answers; the answer comes back to you as a message the moment it is given, at your next step or to you paused. Never wait for it with a command or a timer: with nothing else to do, end your step. Ask again if the answer leaves something waiting. Clear it with empty text only once you have seen it done.").concat(terminal) }];
            }
        });
    }); });
    // A task keeps a part of its result that is finished while it goes on with the rest (20 Nov: "allow subagents to have multiple
    // reports and then also to report without finishing a task"): a result of its own in the Results tab, and nothing in the chat,
    // which shows a task's result once, when it has finished (6 Dec, the person: "No need for early looks. It's just confusing").
    // Nothing on the card ends
    on('tool.call', { tool: 'mcp__codopus__report' }, function ($, e) { return __awaiter(_this, void 0, void 0, function () {
        var text, card;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    text = withShortRule(String((_a = e.message) !== null && _a !== void 0 ? _a : '').trim());
                    if (e.agentId === undefined)
                        return [2 /*return*/, { result: "Only a background task hands in a part of its result; the chat tells ".concat(who(), " in its reply.") }];
                    if (!text)
                        return [2 /*return*/, { result: 'A report needs its text, in `message`.' }];
                    return [4 /*yield*/, read($, todos)];
                case 1:
                    card = (_b.sent()).find(function (one) { return one.id === e.agentId; });
                    if (!card || card.chat || isOff || !dir)
                        return [2 /*return*/, { result: "Not handed in: Codopus does not follow this task. Put it in your last report instead." }];
                    if (card.parentId)
                        return [2 /*return*/, { result: named(PART_FROM_HELPER) }];
                    if (card.status !== 'working')
                        return [2 /*return*/, { result: 'Not handed in: your task has ended. Hand in your result with SubagentHandback.' }
                            // A long part begins with its short result, as a report does: asked for again once
                        ];
                    // A long part begins with its short result, as a report does: asked for again once
                    if (!shortOf(text) && !longAsked.has("".concat(card.id, ":part"))) {
                        longAsked.add("".concat(card.id, ":part"));
                        return [2 /*return*/, { result: named(NOT_HANDED_LONG(wordCountOf(text), true)) }];
                    }
                    return [4 /*yield*/, saveReport($, card, text, true).catch(function (err) { return log($, "part of ".concat(card.id, "'s result not kept: ").concat(String(err))); })];
                case 2:
                    _b.sent();
                    return [4 /*yield*/, log($, "part of ".concat(card.id, "'s result kept, out of the chat"))];
                case 3:
                    _b.sent();
                    return [2 /*return*/, { result: named(PART_TAKEN) }];
            }
        });
    }); });
    // The work writes its own log, on purpose, in plain words: what it starts and what it decides
    on('tool.call', { tool: 'mcp__codopus__note' }, function ($, e) { return __awaiter(_this, void 0, void 0, function () {
        var input, asked, answers, text, kind, task, list, card, words, handed;
        var _a, _b, _c, _d, _e;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    input = e;
                    asked = Array.isArray(input.questions) ? input.questions.map(function (one) { return oneLine(typeof one === 'string' ? one : '').slice(0, QUESTION_CHARS); }).filter(Boolean).slice(0, QUESTIONS_KEPT) : undefined;
                    answers = __spreadArray([], new Set((Array.isArray(input.choices) ? input.choices : []).filter(function (one) { return typeof one === 'string'; }).map(function (one) { return oneLine(one).slice(0, 40); }).filter(Boolean)), true).filter(function (one) { return !LEAVES_OPEN.test(plainWords(one)); }).slice(0, 4);
                    text = oneLine((_a = input.text) !== null && _a !== void 0 ? _a : '').slice(0, NOTE_CHARS);
                    if (!text)
                        return [2 /*return*/, { result: 'A note needs its text.' }];
                    if (e.agentId === undefined)
                        return [2 /*return*/, { result: "Only a background task keeps a log in the panel; the chat has none." }];
                    kind = input.decision ? 'decision' : 'note';
                    return [4 /*yield*/, change($, e.agentId, function (one, at) { return (__assign(__assign(__assign({}, one), { entries: __spreadArray(__spreadArray([], one.entries, true), [{ at: at, kind: kind, text: text }], false).slice(-ENTRIES_KEPT) }), (asked && one.id === e.agentId ? { questions: asked.length ? asked : undefined, questionChoices: asked.length && answers.length ? answers : undefined } : {}))); })
                        // A steer the work found to be a new task of its own goes back to the chat, which starts it. The work sends it itself, as a
                        // message to the chat: it arrives as the work's and wakes the chat, where a prompt the mod submitted would show as the person's own.
                        // A session cannot send to itself, so the mod cannot send it for the work
                    ];
                case 1:
                    _f.sent();
                    task = oneLine((_b = input.task) !== null && _b !== void 0 ? _b : '').slice(0, 400);
                    if (!task)
                        return [2 /*return*/, { result: 'Noted.' }];
                    return [4 /*yield*/, read($, todos)];
                case 2:
                    list = _f.sent();
                    card = list.find(function (one) { var _a; return one.id === topOf(list, (_a = e.agentId) !== null && _a !== void 0 ? _a : ''); });
                    words = (_e = (_d = __spreadArray([], ((_c = card === null || card === void 0 ? void 0 : card.entries) !== null && _c !== void 0 ? _c : []), true).reverse().find(function (entry) { return entry.kind === 'steer'; })) === null || _d === void 0 ? void 0 : _d.text) !== null && _e !== void 0 ? _e : '';
                    said = words || task;
                    handed = "A message from ".concat(who(), " to the task \"").concat((card === null || card === void 0 ? void 0 : card.title) || 'in the background', "\" is a new task of its own, not part of that task, and that task hasn't done it. Start it as its own background task: ").concat(task).concat(words ? "\n".concat(who(true), "'s words: \u201C").concat(words, "\u201D") : '');
                    return [2 /*return*/, { result: "Noted. Hand the task to the chat now: call SendMessage (load it with ToolSearch if needed) with to \"main\" and this message, exactly:\n".concat(handed, "\nThen continue your own task; don't do that new one here.") }];
            }
        });
    }); });
};
