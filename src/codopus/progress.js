// Progress: each task sorted into the area of the person's work it moves on, kept in the memory folder's progress/ by Codopus
// alone: the picture (the north star and the goals, in the person's own words), the areas, and each area's
// entries, the newest first. The hooks only queue events; the indexer here drains the queue in the background, one chat at a time,
// with one answer of Sonnet's for each. What needs no engine (the files' shapes, the prompts, applying an answer) is in
// mods/codopus/hooks/progress.ts; the Progress tab draws from the files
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
// The folder of it all, in the memory folder
var progressDir = function () { return "".concat(dir, "/progress"); };
// Counts the changes to progress/ this chat made: each one redraws what reads it (another chat's change is seen as its file moves)
var progressChanged = atom({ plugin: 'codopus', key: 'progress' }, 0, { shape: 'progress-1' });
// The picture as saved (an empty one when there is none yet), every area in its saved order, and an area's entries, newest first
var readPicture = function ($) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
    switch (_b.label) {
        case 0:
            _a = pictureFrom;
            return [4 /*yield*/, readOr($, "".concat(progressDir(), "/picture.json"))];
        case 1: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
    }
}); }); };
var readAreas = function ($) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
    switch (_b.label) {
        case 0:
            _a = areasFrom;
            return [4 /*yield*/, readOr($, "".concat(progressDir(), "/areas.json"))];
        case 1: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
    }
}); }); };
var readEntries = function ($, areaId) { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
    switch (_c.label) {
        case 0:
            if (!isAreaId(areaId)) return [3 /*break*/, 2];
            _b = entriesFrom;
            return [4 /*yield*/, readOr($, "".concat(progressDir(), "/areas/").concat(areaId, ".json"))];
        case 1:
            _a = _b.apply(void 0, [_c.sent()]);
            return [3 /*break*/, 3];
        case 2:
            _a = [];
            _c.label = 3;
        case 3: return [2 /*return*/, (_a)
            // The areas a task at work now is sorted into: drawn as being built
        ];
    }
}); }); };
// The areas a task at work now is sorted into: drawn as being built
var areasBeingBuilt = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var working, _a, found, _i, _b, area;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _a = Set.bind;
                return [4 /*yield*/, read($, todos)];
            case 1:
                working = new (_a.apply(Set, [void 0, (_c.sent()).filter(function (one) { return !one.parentId && !one.chat && one.status === 'working'; }).map(function (one) { return one.id; })]))();
                found = new Set();
                if (!working.size)
                    return [2 /*return*/, found];
                _i = 0;
                return [4 /*yield*/, readAreas($)];
            case 2:
                _b = _c.sent();
                _c.label = 3;
            case 3:
                if (!(_i < _b.length)) return [3 /*break*/, 6];
                area = _b[_i];
                return [4 /*yield*/, readEntries($, area.id)];
            case 4:
                if ((_c.sent()).some(function (entry) { return entry.task && working.has(entry.task); }))
                    found.add(area.id);
                _c.label = 5;
            case 5:
                _i++;
                return [3 /*break*/, 3];
            case 6: return [2 /*return*/, found];
        }
    });
}); };
// An entry's picture's small copy, as the Results tab makes them (thumbOf draws it)
var entryThumb = function (path) { return progressThumb(reportsDir(), path); };
var PROGRESS_LINE = function () { return progressLine(who(), dir); };
// ---- The queue: each hook only adds an event, at once, and never waits for the indexer ----
var queueDir = function () { return "".concat(progressDir(), "/queue"); };
// Named by when it happened, so the oldest is drained first (of one moment in this chat, the first queued)
var queued = 0;
var queueName = function (at, seq) {
    if (seq === void 0) { seq = (queued += 1); }
    return "".concat(String(at).padStart(15, '0'), "-").concat(String(seq % 1e6).padStart(6, '0')).concat(Math.random().toString(36).slice(2, 6), ".json");
};
var queueProgress = function ($, event) { return __awaiter(_this, void 0, void 0, function () {
    var seq, at, _a, chat, _b, one;
    var _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                if (!dir || !event.text.trim())
                    return [2 /*return*/];
                seq = (queued += 1);
                if (!((_c = event.at) !== null && _c !== void 0)) return [3 /*break*/, 1];
                _a = _c;
                return [3 /*break*/, 3];
            case 1: return [4 /*yield*/, nowOf($)];
            case 2:
                _a = (_e.sent());
                _e.label = 3;
            case 3:
                at = _a;
                if (!((_d = event.chat) !== null && _d !== void 0)) return [3 /*break*/, 4];
                _b = _d;
                return [3 /*break*/, 6];
            case 4: return [4 /*yield*/, read($, me)];
            case 5:
                _b = (_e.sent()).id;
                _e.label = 6;
            case 6:
                chat = _b;
                one = __assign(__assign({}, event), { at: at, chat: chat, text: hideKeys(clip(event.text.trim(), EVENT_CHARS[event.kind] / 2)) });
                return [4 /*yield*/, $.fs.write("".concat(queueDir(), "/").concat(queueName(at, seq)), "".concat(JSON.stringify(one), "\n"))];
            case 7:
                _e.sent();
                drainSoon($);
                return [2 /*return*/];
        }
    });
}); };
var queueSoon = function ($, event) { return void queueProgress($, event).catch(function (err) { return log($, "progress event not queued: ".concat(String(err))); }); };
// ---- The indexer ----
// How soon after an event it looks, and again after an answer that did not come
var PROGRESS_AFTER = 3000;
var PROGRESS_RETRY = 5 * 60000;
// The first look after a chat loads: half a minute after the catch-up starts, so the two never start in the same moment
var PROGRESS_LOAD_AFTER = 90000;
// An event the model could not answer this many times is dropped, and index.log says so
var PROGRESS_TRIES = 3;
// How many model calls go at once while the history is read in, and how far back it goes
var BACKFILL_AT_ONCE = 16;
var BACKFILL_DAYS = 30;
// The drain's lock is taken over once its maker has been gone this long; the files' lock, held only to write, sooner
var DRAIN_STALE = 10 * 60000;
var FILES_STALE = 30000;
// How often the picture is written again from the person's newest words, and how much of them the model reads
var PICTURE_EVERY = 7 * 86400000;
var PICTURE_READ = 80000;
var drainTimer;
var draining = false;
var pictureTried = false;
var starsTried = false;
var drainSoon = function ($, ms) {
    if (ms === void 0) { ms = PROGRESS_AFTER; }
    if (drainTimer)
        return;
    drainTimer = afterLoad($, ms, function () { return void ((drainTimer = undefined), drainProgress($).catch(function (err) { return log($, "progress not indexed: ".concat(String(err))); })); });
};
var indexLog = function ($, line) { return appendTo($, "".concat(progressDir(), "/index.log"), "".concat(new Date().toISOString(), " ").concat(oneLine(line).slice(0, 400), "\n")).catch(function () { return undefined; }); };
// A folder only one chat can make, as shortenPages takes its own, taken over once it is older than `stale`
var takeLock = function ($, name, stale) { return __awaiter(_this, void 0, void 0, function () {
    var lock, now, take, _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                lock = "".concat(dir, "/locks/").concat(name);
                return [4 /*yield*/, nowOf($)];
            case 1:
                now = _c.sent();
                take = function () { return runOn($, ['/bin/sh', '-c', 'mkdir -p "$(dirname "$1")" && mkdir "$1" 2>/dev/null && printf %s "$2" > "$1/at"', 'sh', lock, String(now)]).then(function (r) { return r.exitCode === 0; }, function () { return false; }); };
                return [4 /*yield*/, take()];
            case 2:
                if (_c.sent())
                    return [2 /*return*/, lock];
                _a = now;
                _b = Number;
                return [4 /*yield*/, readOr($, "".concat(lock, "/at"))];
            case 3:
                if (_a - _b.apply(void 0, [(_c.sent()) || now]) < stale)
                    return [2 /*return*/, ''];
                return [4 /*yield*/, runOn($, ['rm', '-rf', lock]).catch(function () { return undefined; })];
            case 4:
                _c.sent();
                return [4 /*yield*/, take()];
            case 5: return [2 /*return*/, (_c.sent()) ? lock : ''];
        }
    });
}); };
var freeLock = function ($, lock) { return runOn($, ['rm', '-rf', lock]).then(function () { return undefined; }, function () { return undefined; }); };
// Files written under a lock of their name (locks/<name>): one at a time in this chat, and across chats, waiting a moment for
// another chat's write. Every write of progress/'s files goes under locks/progress
var writing = new Map();
var withLock = function ($, name, fn) {
    var _a;
    var run = ((_a = writing.get(name)) !== null && _a !== void 0 ? _a : Promise.resolve()).then(function () { return __awaiter(_this, void 0, void 0, function () {
        var lock, tries;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    lock = '';
                    tries = 0;
                    _a.label = 1;
                case 1:
                    if (!(tries < 20 && !lock)) return [3 /*break*/, 5];
                    return [4 /*yield*/, takeLock($, name, FILES_STALE)];
                case 2:
                    lock = _a.sent();
                    if (!!lock) return [3 /*break*/, 4];
                    return [4 /*yield*/, new Promise(function (done) { return $.clock.after(250, function () { return done(undefined); }); })];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    tries += 1;
                    return [3 /*break*/, 1];
                case 5:
                    if (!lock)
                        throw new Error("another chat is writing the files of ".concat(name));
                    _a.label = 6;
                case 6:
                    _a.trys.push([6, , 8, 10]);
                    return [4 /*yield*/, fn()];
                case 7: return [2 /*return*/, _a.sent()];
                case 8: return [4 /*yield*/, freeLock($, lock)];
                case 9:
                    _a.sent();
                    return [7 /*endfinally*/];
                case 10: return [2 /*return*/];
            }
        });
    }); });
    writing.set(name, run.catch(function () { return undefined; }));
    return run;
};
var withProgressFiles = function ($, fn) { return withLock($, 'progress', fn); };
var writeAreas = function ($, areas) { return $.fs.write("".concat(progressDir(), "/areas.json"), "".concat(JSON.stringify({ areas: areas }, null, 2), "\n")); };
var writeEntries = function ($, areaId, entries) { return $.fs.write("".concat(progressDir(), "/areas/").concat(areaId, ".json"), "".concat(JSON.stringify({ entries: entries.slice(0, ENTRIES_MOST) }, null, 2), "\n")); };
var progressMoved = function ($) { return update($, progressChanged, function (n) { return n + 1; }).then(function () { return redraw($); }); };
var readProgress = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var areas, entries, _i, areas_1, area, _a, _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0: return [4 /*yield*/, readAreas($)];
            case 1:
                areas = _d.sent();
                entries = new Map();
                _i = 0, areas_1 = areas;
                _d.label = 2;
            case 2:
                if (!(_i < areas_1.length)) return [3 /*break*/, 5];
                area = areas_1[_i];
                _b = (_a = entries).set;
                _c = [area.id];
                return [4 /*yield*/, readEntries($, area.id)];
            case 3:
                _b.apply(_a, _c.concat([_d.sent()]));
                _d.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5: return [2 /*return*/, { areas: areas, entries: entries }];
        }
    });
}); };
// One event's answer from the model, or why there is none
var askProgress = function ($, event, picture) { return __awaiter(_this, void 0, void 0, function () {
    var _a, areas, entries, prompt, _b, _c, r, answer;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0: return [4 /*yield*/, readProgress($)];
            case 1:
                _a = _d.sent(), areas = _a.areas, entries = _a.entries;
                _b = progressPrompt;
                _c = [event, picture, areas, entries];
                return [4 /*yield*/, nowOf($)];
            case 2:
                prompt = _b.apply(void 0, _c.concat([_d.sent()]));
                return [4 /*yield*/, $.model.complete({ model: 'sonnet', system: PROGRESS_SYSTEM, prompt: prompt, maxTokens: 1500, timeoutMs: 120000 }).catch(function () { return undefined; })];
            case 3:
                r = _d.sent();
                if (!(r === null || r === void 0 ? void 0 : r.isAnswered))
                    return [2 /*return*/, { why: 'no answer' }];
                answer = answerJson(r.text);
                return [2 /*return*/, answer ? { answer: answer } : { why: 'an answer that is not JSON' }];
        }
    });
}); };
// The answer applied to the files as they stand now, under the files' lock
var applyEvent = function ($, event, answer, picture) {
    return withProgressFiles($, function () { return __awaiter(_this, void 0, void 0, function () {
        var _a, areas, entries, done, _b, _c, _loop_1, _i, _d, id;
        var _e;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0: return [4 /*yield*/, readProgress($)];
                case 1:
                    _a = _f.sent(), areas = _a.areas, entries = _a.entries;
                    _b = applyProgress;
                    _c = [event, answer, picture, areas, entries];
                    return [4 /*yield*/, nowOf($)];
                case 2:
                    done = _b.apply(void 0, _c.concat([_f.sent(), reportsDir(), who(true)]));
                    if (!done.isChanged)
                        return [2 /*return*/, done];
                    _loop_1 = function (id) {
                        var list;
                        return __generator(this, function (_g) {
                            switch (_g.label) {
                                case 0:
                                    list = (_e = entries.get(id)) !== null && _e !== void 0 ? _e : [];
                                    if (!(!list.length && !done.areas.some(function (area) { return area.id === id; }))) return [3 /*break*/, 2];
                                    return [4 /*yield*/, runOn($, ['rm', '-f', "".concat(progressDir(), "/areas/").concat(id, ".json")]).catch(function () { return undefined; })];
                                case 1:
                                    _g.sent();
                                    return [3 /*break*/, 4];
                                case 2: return [4 /*yield*/, writeEntries($, id, list)];
                                case 3:
                                    _g.sent();
                                    _g.label = 4;
                                case 4: return [2 /*return*/];
                            }
                        });
                    };
                    _i = 0, _d = done.changedEntries;
                    _f.label = 3;
                case 3:
                    if (!(_i < _d.length)) return [3 /*break*/, 6];
                    id = _d[_i];
                    return [5 /*yield**/, _loop_1(id)];
                case 4:
                    _f.sent();
                    _f.label = 5;
                case 5:
                    _i++;
                    return [3 /*break*/, 3];
                case 6: return [4 /*yield*/, writeAreas($, done.areas)];
                case 7:
                    _f.sent();
                    return [2 /*return*/, done];
            }
        });
    }); });
};
var readEvent = function ($, name) { return __awaiter(_this, void 0, void 0, function () {
    var one, _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = answerJson;
                return [4 /*yield*/, readOr($, "".concat(queueDir(), "/").concat(name))];
            case 1:
                one = _a.apply(void 0, [_b.sent()]);
                return [2 /*return*/, one && typeof one.kind === 'string' && typeof one.text === 'string' && typeof one.at === 'number' ? one : undefined];
        }
    });
}); };
var dropEvent = function ($, name) { return runOn($, ['rm', '-f', "".concat(queueDir(), "/").concat(name)]).then(function () { return undefined; }, function () { return undefined; }); };
// What an indexed event keeps up beside progress/: a result's topic gets its state line in the index from the model's answer and,
// at the top of its page, the Latest block of the areas it went into; the person's words go into each area's own log of them
// (and their own words for their north star are that month's)
var keepUp = function ($, event, answer, places) { return __awaiter(_this, void 0, void 0, function () {
    var _i, places_1, id, own, topic, _a, areas, block, _b, _c, state;
    var _this = this;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                if (!(event.kind === 'said')) return [3 /*break*/, 4];
                _i = 0, places_1 = places;
                _d.label = 1;
            case 1:
                if (!(_i < places_1.length)) return [3 /*break*/, 4];
                id = places_1[_i];
                return [4 /*yield*/, appendTo($, "".concat(progressDir(), "/areas/").concat(id, ".said.md"), saidEntry(event.at, '', event.text))];
            case 2:
                _d.sent();
                _d.label = 3;
            case 3:
                _i++;
                return [3 /*break*/, 1];
            case 4:
                own = event.kind === 'said' ? starOf({ text: answer.star, own: true }) : undefined;
                if (!(own === null || own === void 0 ? void 0 : own.text)) return [3 /*break*/, 6];
                return [4 /*yield*/, writeStars($, [[monthKey(event.at), own]])];
            case 5:
                _d.sent();
                _d.label = 6;
            case 6:
                if (!(event.kind === 'result' && event.topic)) return [3 /*break*/, 8];
                return [4 /*yield*/, topicNamed($, event.topic)];
            case 7:
                _a = _d.sent();
                return [3 /*break*/, 9];
            case 8:
                _a = '';
                _d.label = 9;
            case 9:
                topic = _a;
                if (!topic || !places.length)
                    return [2 /*return*/];
                return [4 /*yield*/, readAreas($)];
            case 10:
                areas = (_d.sent()).filter(function (area) { return places.includes(area.id); }).slice(0, 2);
                _b = latestBlock;
                return [4 /*yield*/, Promise.all(areas.map(function (area) { return __awaiter(_this, void 0, void 0, function () {
                        var _a;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    _a = { area: area };
                                    return [4 /*yield*/, readEntries($, area.id)];
                                case 1: return [2 /*return*/, (_a.entries = _b.sent(), _a)];
                            }
                        });
                    }); }))];
            case 11:
                _c = [_d.sent(), reportsDir()];
                return [4 /*yield*/, nowOf($)];
            case 12:
                block = _b.apply(void 0, _c.concat([_d.sent()]));
                state = topicState(answer);
                return [4 /*yield*/, withTopics($, function () { return __awaiter(_this, void 0, void 0, function () {
                        var list, known, _a, _b, _c, _d;
                        return __generator(this, function (_e) {
                            switch (_e.label) {
                                case 0: return [4 /*yield*/, readIndex($)];
                                case 1:
                                    list = _e.sent();
                                    known = list.find(function (one) { return slug(one.name) === slug(topic); });
                                    if (!known)
                                        return [2 /*return*/];
                                    if (!(state && state !== known.state)) return [3 /*break*/, 3];
                                    return [4 /*yield*/, writeIndex($, list.map(function (one) { return (one === known ? __assign(__assign({}, one), { state: state }) : one); }))];
                                case 2:
                                    _e.sent();
                                    _e.label = 3;
                                case 3:
                                    _b = (_a = $.fs).write;
                                    _c = [pageOf(known.name)];
                                    _d = withLatest;
                                    return [4 /*yield*/, readOr($, pageOf(known.name))];
                                case 4: return [4 /*yield*/, _b.apply(_a, _c.concat([_d.apply(void 0, [_e.sent(), block])]))];
                                case 5:
                                    _e.sent();
                                    return [2 /*return*/];
                            }
                        });
                    }); })];
            case 13:
                _d.sent();
                return [2 /*return*/];
        }
    });
}); };
// The queue drained oldest first by the one chat holding locks/progress-drain; the history read in first, at most BACKFILL_AT_ONCE
// of its events at a time. An answer that does not come leaves its event for a later look
var drainProgress = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var lock, isLate, _loop_2, state_1;
    var _a, _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                if (!dir || draining)
                    return [2 /*return*/];
                draining = true;
                return [4 /*yield*/, takeLock($, 'progress-drain', DRAIN_STALE).catch(function () { return ''; })];
            case 1:
                lock = _d.sent();
                if (!lock)
                    return [2 /*return*/, void ((draining = false), drainSoon($, PROGRESS_RETRY))];
                isLate = false;
                _d.label = 2;
            case 2:
                _d.trys.push([2, , 12, 14]);
                return [4 /*yield*/, refreshPicture($).catch(function (err) { return indexLog($, "picture not written: ".concat(String(err))); })];
            case 3:
                _d.sent();
                return [4 /*yield*/, refreshStars($).catch(function (err) { return indexLog($, "north star not picked: ".concat(String(err))); })];
            case 4:
                _d.sent();
                return [4 /*yield*/, tidyIndex($).catch(function (err) { return indexLog($, "topics not tidied: ".concat(String(err))); })];
            case 5:
                _d.sent();
                return [4 /*yield*/, recountResults($).catch(function (err) { return indexLog($, "results not queued to be counted: ".concat(String(err))); })];
            case 6:
                _d.sent();
                return [4 /*yield*/, backfillProgress($).catch(function (err) { return indexLog($, "history not queued: ".concat(String(err))); })];
            case 7:
                _d.sent();
                return [4 /*yield*/, backfillChats($).catch(function (err) { return indexLog($, "old chats not queued: ".concat(String(err))); })];
            case 8:
                _d.sent();
                _loop_2 = function () {
                    var names, _e, _f, _g, _h, batch, _i, _j, name_1, event_1, picture, answers, _loop_3, _k, _l, _m, n, _o, name_2, event_2;
                    return __generator(this, function (_p) {
                        switch (_p.label) {
                            case 0: return [4 /*yield*/, $.fs.list(queueDir()).catch(function () { return []; })];
                            case 1:
                                names = (_p.sent())
                                    .filter(function (entry) { return entry.kind === 'file' && entry.name.endsWith('.json'); })
                                    .map(function (entry) { return entry.name; })
                                    .sort();
                                if (!names.length)
                                    return [2 /*return*/, "break"];
                                _f = (_e = $.fs).write;
                                _g = ["".concat(lock, "/at")];
                                _h = String;
                                return [4 /*yield*/, nowOf($)];
                            case 2: 
                            // (still drained by this chat: no other takes the lock for an old one's)
                            return [4 /*yield*/, _f.apply(_e, _g.concat([_h.apply(void 0, [_p.sent()])])).catch(function () { return undefined; })];
                            case 3:
                                // (still drained by this chat: no other takes the lock for an old one's)
                                _p.sent();
                                batch = [];
                                _i = 0, _j = names.slice(0, BACKFILL_AT_ONCE);
                                _p.label = 4;
                            case 4:
                                if (!(_i < _j.length)) return [3 /*break*/, 9];
                                name_1 = _j[_i];
                                return [4 /*yield*/, readEvent($, name_1)];
                            case 5:
                                event_1 = _p.sent();
                                if (!!event_1) return [3 /*break*/, 7];
                                return [4 /*yield*/, dropEvent($, name_1)];
                            case 6:
                                _p.sent();
                                return [3 /*break*/, 9];
                            case 7:
                                if (batch.length && !(event_1.isBackfill && ((_a = batch[0]) === null || _a === void 0 ? void 0 : _a.event.isBackfill)))
                                    return [3 /*break*/, 9];
                                batch.push({ name: name_1, event: event_1 });
                                if (!event_1.isBackfill)
                                    return [3 /*break*/, 9];
                                _p.label = 8;
                            case 8:
                                _i++;
                                return [3 /*break*/, 4];
                            case 9:
                                if (!batch.length)
                                    return [2 /*return*/, "continue"];
                                return [4 /*yield*/, readPicture($)];
                            case 10:
                                picture = _p.sent();
                                return [4 /*yield*/, Promise.all(batch.map(function (one) { return askProgress($, one.event, picture); }))];
                            case 11:
                                answers = _p.sent();
                                _loop_3 = function (n, name_2, event_2) {
                                    var got, what, done, tries;
                                    return __generator(this, function (_q) {
                                        switch (_q.label) {
                                            case 0:
                                                got = answers[n];
                                                what = "".concat(event_2.kind).concat(event_2.task ? " of ".concat(event_2.task) : '').concat(event_2.report ? " (".concat(event_2.report, ")") : '');
                                                if (!(got === null || got === void 0 ? void 0 : got.answer)) return [3 /*break*/, 7];
                                                return [4 /*yield*/, applyEvent($, event_2, got.answer, picture)];
                                            case 1:
                                                done = _q.sent();
                                                return [4 /*yield*/, keepUp($, event_2, got.answer, done.places).catch(function (err) { return indexLog($, "".concat(what, ": topic not kept up: ").concat(String(err))); })];
                                            case 2:
                                                _q.sent();
                                                return [4 /*yield*/, dropEvent($, name_2)];
                                            case 3:
                                                _q.sent();
                                                return [4 /*yield*/, indexLog($, "".concat(what, " indexed: ").concat(done.touched.size ? __spreadArray([], done.touched, true).join(', ') : 'nothing changed'))];
                                            case 4:
                                                _q.sent();
                                                if (!done.isChanged) return [3 /*break*/, 6];
                                                return [4 /*yield*/, progressMoved($)];
                                            case 5:
                                                _q.sent();
                                                _q.label = 6;
                                            case 6: return [2 /*return*/, "continue"];
                                            case 7:
                                                tries = ((_b = event_2.tries) !== null && _b !== void 0 ? _b : 0) + 1;
                                                if (!(tries >= PROGRESS_TRIES)) return [3 /*break*/, 9];
                                                return [4 /*yield*/, dropEvent($, name_2)];
                                            case 8:
                                                _q.sent();
                                                return [3 /*break*/, 11];
                                            case 9: return [4 /*yield*/, $.fs.write("".concat(queueDir(), "/").concat(name_2), "".concat(JSON.stringify(__assign(__assign({}, event_2), { tries: tries })), "\n"))];
                                            case 10:
                                                _q.sent();
                                                _q.label = 11;
                                            case 11: return [4 /*yield*/, indexLog($, "".concat(what, " failed: ").concat((_c = got === null || got === void 0 ? void 0 : got.why) !== null && _c !== void 0 ? _c : 'no answer').concat(tries >= PROGRESS_TRIES ? ', dropped' : ', to try again'))];
                                            case 12:
                                                _q.sent();
                                                isLate = true;
                                                return [2 /*return*/];
                                        }
                                    });
                                };
                                _k = 0, _l = batch.entries();
                                _p.label = 12;
                            case 12:
                                if (!(_k < _l.length)) return [3 /*break*/, 15];
                                _m = _l[_k], n = _m[0], _o = _m[1], name_2 = _o.name, event_2 = _o.event;
                                return [5 /*yield**/, _loop_3(n, name_2, event_2)];
                            case 13:
                                _p.sent();
                                _p.label = 14;
                            case 14:
                                _k++;
                                return [3 /*break*/, 12];
                            case 15: return [2 /*return*/];
                        }
                    });
                };
                _d.label = 9;
            case 9:
                if (!!isLate) return [3 /*break*/, 11];
                return [5 /*yield**/, _loop_2()];
            case 10:
                state_1 = _d.sent();
                if (state_1 === "break")
                    return [3 /*break*/, 11];
                return [3 /*break*/, 9];
            case 11: return [3 /*break*/, 14];
            case 12: return [4 /*yield*/, freeLock($, lock)];
            case 13:
                _d.sent();
                draining = false;
                return [7 /*endfinally*/];
            case 14:
                if (isLate)
                    drainSoon($, PROGRESS_RETRY);
                return [2 /*return*/];
        }
    });
}); };
// How far the sorting has got: the events still queued, and how many results the history read in, for the Progress tab
var readSorting = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var left, countIn, total, _a, _b;
    var _this = this;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, $.fs.list(queueDir()).catch(function () { return []; })];
            case 1:
                left = (_c.sent()).filter(function (entry) { return entry.kind === 'file' && entry.name.endsWith('.json'); }).length;
                countIn = function (name) { return __awaiter(_this, void 0, void 0, function () { var _a; var _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _a = Number;
                            return [4 /*yield*/, readOr($, "".concat(progressDir(), "/").concat(name))];
                        case 1: return [2 /*return*/, _a.apply(void 0, [(_b = (_c.sent()).split('\n')[1]) !== null && _b !== void 0 ? _b : 0]) || 0];
                    }
                }); }); };
                return [4 /*yield*/, countIn('backfilled')];
            case 2:
                _a = (_c.sent());
                return [4 /*yield*/, countIn('chats-backfilled')];
            case 3:
                _b = _a + (_c.sent());
                return [4 /*yield*/, countIn('recounted')];
            case 4:
                total = _b + (_c.sent());
                return [2 /*return*/, { left: left, total: total }];
        }
    });
}); };
// The chats from before Codopus came in, read in once from their saved words, each as one piece of work in its area, oldest first
var backfillChats = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var before, now, listed, n, _i, listed_1, entry, one, _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, $.fs.exists("".concat(progressDir(), "/chats-backfilled"))];
            case 1:
                if (_c.sent())
                    return [2 /*return*/];
                return [4 /*yield*/, installedAt($)];
            case 2:
                before = _c.sent();
                return [4 /*yield*/, nowOf($)];
            case 3:
                now = _c.sent();
                return [4 /*yield*/, $.fs.list("".concat(dir, "/words")).catch(function () { return []; })];
            case 4:
                listed = (_c.sent()).filter(function (entry) { return entry.kind === 'file' && entry.name.endsWith('.md') && !entry.name.endsWith('.said.md'); });
                n = 0;
                _i = 0, listed_1 = listed;
                _c.label = 5;
            case 5:
                if (!(_i < listed_1.length)) return [3 /*break*/, 9];
                entry = listed_1[_i];
                _a = chatEventOf;
                _b = [entry.name.replace(/\.md$/, '')];
                return [4 /*yield*/, readOr($, "".concat(dir, "/words/").concat(entry.name))];
            case 6:
                one = _a.apply(void 0, _b.concat([_c.sent(), before]));
                if (!one)
                    return [3 /*break*/, 8];
                return [4 /*yield*/, $.fs.write("".concat(queueDir(), "/").concat(queueName(one.at)), "".concat(JSON.stringify(__assign(__assign({}, one), { text: hideKeys(one.text) })), "\n"))];
            case 7:
                _c.sent();
                n += 1;
                _c.label = 8;
            case 8:
                _i++;
                return [3 /*break*/, 5];
            case 9: return [4 /*yield*/, $.fs.write("".concat(progressDir(), "/chats-backfilled"), "".concat(new Date(now).toISOString(), "\n").concat(n, "\n"))];
            case 10:
                _c.sent();
                return [4 /*yield*/, indexLog($, "old chats queued: ".concat(n))];
            case 11:
                _c.sent();
                return [2 /*return*/];
        }
    });
}); };
// Results sorted while a task counted once however often it reported: every kept result with no entry of its own is read in again,
// once, only to be counted (isEntryOnly: it makes its entry and changes nothing else). Nothing to do where the history is yet to be read
var recountResults = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var now, _a, areas, entries, isFresh, _b, counted, missing, _c, n, _i, missing_1, r, text, one;
    var _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0: return [4 /*yield*/, $.fs.exists("".concat(progressDir(), "/recounted"))];
            case 1:
                if (_f.sent())
                    return [2 /*return*/];
                return [4 /*yield*/, nowOf($)];
            case 2:
                now = _f.sent();
                return [4 /*yield*/, readProgress($)];
            case 3:
                _a = _f.sent(), areas = _a.areas, entries = _a.entries;
                return [4 /*yield*/, $.fs.exists("".concat(progressDir(), "/backfill"))];
            case 4:
                _b = (_f.sent());
                if (_b) return [3 /*break*/, 6];
                return [4 /*yield*/, $.fs.exists("".concat(progressDir(), "/backfilled"))];
            case 5:
                _b = !((_f.sent()) || areas.length);
                _f.label = 6;
            case 6:
                isFresh = _b;
                counted = new Set(__spreadArray([], entries.values(), true).flat().map(function (e) { return e.report; }));
                if (!isFresh) return [3 /*break*/, 7];
                _c = [];
                return [3 /*break*/, 9];
            case 7: return [4 /*yield*/, loadReports($)];
            case 8:
                _c = (_f.sent()).filter(function (r) { var _a; return !counted.has(r.id) && !isScratchTopic((_a = r.folder) !== null && _a !== void 0 ? _a : ''); }).sort(function (a, b) { return a.at - b.at; });
                _f.label = 9;
            case 9:
                missing = _c;
                n = 0;
                _i = 0, missing_1 = missing;
                _f.label = 10;
            case 10:
                if (!(_i < missing_1.length)) return [3 /*break*/, 14];
                r = missing_1[_i];
                return [4 /*yield*/, readOr($, "".concat(reportPath(r), "/report.md"))];
            case 11:
                text = (_f.sent()).trim();
                if (!text)
                    return [3 /*break*/, 13];
                one = { kind: 'result', at: r.at, chat: (_d = r.chatId) !== null && _d !== void 0 ? _d : '', task: (_e = r.agent) !== null && _e !== void 0 ? _e : '', report: r.id, title: r.title, topic: r.subject, files: r.files.filter(function (file) { return PICTURE.test(file); }), text: hideKeys(clip(text, EVENT_CHARS.result / 2)), isBackfill: true, isEntryOnly: true };
                return [4 /*yield*/, $.fs.write("".concat(queueDir(), "/").concat(queueName(r.at)), "".concat(JSON.stringify(one), "\n"))];
            case 12:
                _f.sent();
                n += 1;
                _f.label = 13;
            case 13:
                _i++;
                return [3 /*break*/, 10];
            case 14: return [4 /*yield*/, $.fs.write("".concat(progressDir(), "/recounted"), "".concat(new Date(now).toISOString(), "\n").concat(n, "\n"))];
            case 15:
                _f.sent();
                return [4 /*yield*/, indexLog($, "results queued to be counted: ".concat(n))];
            case 16:
                _f.sent();
                return [2 /*return*/];
        }
    });
}); };
// The history read in: every result of the past BACKFILL_DAYS, oldest first, when progress/ has no areas yet or progress/backfill
// asks for it. A result of a test chat, in a temporary folder, is left out
var backfillProgress = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var isAsked, _a, _b, now, all, _i, all_1, r, text, one;
    var _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0: return [4 /*yield*/, $.fs.exists("".concat(progressDir(), "/backfill"))];
            case 1:
                isAsked = _e.sent();
                _a = !isAsked;
                if (!_a) return [3 /*break*/, 5];
                return [4 /*yield*/, $.fs.exists("".concat(progressDir(), "/backfilled"))];
            case 2:
                _b = (_e.sent());
                if (_b) return [3 /*break*/, 4];
                return [4 /*yield*/, readAreas($)];
            case 3:
                _b = (_e.sent()).length;
                _e.label = 4;
            case 4:
                _a = (_b);
                _e.label = 5;
            case 5:
                if (_a)
                    return [2 /*return*/];
                return [4 /*yield*/, nowOf($)];
            case 6:
                now = _e.sent();
                return [4 /*yield*/, loadReports($)];
            case 7:
                all = (_e.sent()).filter(function (r) { var _a; return r.at >= now - BACKFILL_DAYS * 86400000 && !isScratchTopic((_a = r.folder) !== null && _a !== void 0 ? _a : ''); }).sort(function (a, b) { return a.at - b.at; });
                _i = 0, all_1 = all;
                _e.label = 8;
            case 8:
                if (!(_i < all_1.length)) return [3 /*break*/, 12];
                r = all_1[_i];
                return [4 /*yield*/, readOr($, "".concat(reportPath(r), "/report.md"))];
            case 9:
                text = (_e.sent()).trim();
                if (!text)
                    return [3 /*break*/, 11];
                one = { kind: 'result', at: r.at, chat: (_c = r.chatId) !== null && _c !== void 0 ? _c : '', task: (_d = r.agent) !== null && _d !== void 0 ? _d : '', report: r.id, title: r.title, topic: r.subject, files: r.files.filter(function (file) { return PICTURE.test(file); }), text: hideKeys(clip(text, EVENT_CHARS.result / 2)), isBackfill: true };
                return [4 /*yield*/, $.fs.write("".concat(queueDir(), "/").concat(queueName(r.at)), "".concat(JSON.stringify(one), "\n"))];
            case 10:
                _e.sent();
                _e.label = 11;
            case 11:
                _i++;
                return [3 /*break*/, 8];
            case 12: 
            // (with how many it queued, which the Progress tab counts down from)
            return [4 /*yield*/, $.fs.write("".concat(progressDir(), "/backfilled"), "".concat(new Date(now).toISOString(), "\n").concat(all.length, "\n"))];
            case 13:
                // (with how many it queued, which the Progress tab counts down from)
                _e.sent();
                if (!isAsked) return [3 /*break*/, 15];
                return [4 /*yield*/, runOn($, ['rm', '-f', "".concat(progressDir(), "/backfill")]).catch(function () { return undefined; })];
            case 14:
                _e.sent();
                _e.label = 15;
            case 15: return [4 /*yield*/, indexLog($, "history queued: ".concat(all.length, " results"))];
            case 16:
                _e.sent();
                return [2 /*return*/];
        }
    });
}); };
// The bigger picture written again once a week, or when there is none, from the one before and the person's messages since: once
// a load at most
var refreshPicture = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var was, now, updated, isKnown, words, r, picture;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (pictureTried)
                    return [2 /*return*/];
                pictureTried = true;
                return [4 /*yield*/, readPicture($)];
            case 1:
                was = _a.sent();
                return [4 /*yield*/, nowOf($)];
            case 2:
                now = _a.sent();
                updated = Date.parse(was.updated);
                isKnown = Boolean(was.updated) && Number.isFinite(updated);
                if (isKnown && now - updated < PICTURE_EVERY)
                    return [2 /*return*/];
                return [4 /*yield*/, wordsSince($, isKnown ? updated : now - BACKFILL_DAYS * 86400000)];
            case 3:
                words = _a.sent();
                if (!words.length)
                    return [2 /*return*/];
                return [4 /*yield*/, $.model.complete({ model: 'sonnet', system: PICTURE_SYSTEM, prompt: picturePrompt(was, words, now, PICTURE_READ), maxTokens: 1500, timeoutMs: 120000 }).catch(function () { return undefined; })];
            case 4:
                r = _a.sent();
                picture = pictureOf((r === null || r === void 0 ? void 0 : r.isAnswered) ? answerJson(r.text) : undefined, now, was);
                if (!!picture) return [3 /*break*/, 6];
                return [4 /*yield*/, indexLog($, 'picture not written: no answer')];
            case 5: return [2 /*return*/, void (_a.sent())];
            case 6: return [4 /*yield*/, withProgressFiles($, function () { return $.fs.write("".concat(progressDir(), "/picture.json"), "".concat(JSON.stringify(picture, null, 2), "\n")); })];
            case 7:
                _a.sent();
                return [4 /*yield*/, indexLog($, "picture written: ".concat(picture.goals.length, " goals"))];
            case 8:
                _a.sent();
                return [4 /*yield*/, progressMoved($)];
            case 9:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// The person's own messages in every chat since a time, oldest first (a chat's own words alone, where they are kept apart from
// Claude's replies)
var wordsSince = function ($, since) { return __awaiter(_this, void 0, void 0, function () {
    var words, listed, names, _i, listed_2, entry, _a, _b, _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                words = [];
                return [4 /*yield*/, $.fs.list("".concat(dir, "/words")).catch(function () { return []; })];
            case 1:
                listed = (_e.sent()).filter(function (entry) { return entry.kind === 'file' && entry.name.endsWith('.md'); });
                names = new Set(listed.map(function (entry) { return entry.name; }));
                _i = 0, listed_2 = listed;
                _e.label = 2;
            case 2:
                if (!(_i < listed_2.length)) return [3 /*break*/, 5];
                entry = listed_2[_i];
                if (!(!(!entry.name.endsWith('.said.md') && names.has(entry.name.replace(/\.md$/, '.said.md'))) && !(entry.mtimeMs && entry.mtimeMs < since))) return [3 /*break*/, 4];
                _b = (_a = words.push).apply;
                _c = [words];
                _d = wordsIn;
                return [4 /*yield*/, fileEnd($, "".concat(dir, "/words/").concat(entry.name))];
            case 3:
                _b.apply(_a, _c.concat([_d.apply(void 0, [_e.sent(), since])]));
                _e.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5: return [2 /*return*/, words.sort(function (a, b) { return (a.at < b.at ? -1 : 1); })];
        }
    });
}); };
// Months' north stars written at once, under the files' lock; the page drawn again only for one with words
var writeStars = function ($, picks) { return __awaiter(_this, void 0, void 0, function () {
    var now, named;
    var _this = this;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                now = _a.sent();
                return [4 /*yield*/, withProgressFiles($, function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b, _c, _d, _e, _f, _g, _h, _j; return __generator(this, function (_k) {
                        switch (_k.label) {
                            case 0:
                                _b = (_a = $.fs).write;
                                _c = ["".concat(progressDir(), "/picture.json")];
                                _d = "".concat;
                                _f = (_e = JSON).stringify;
                                _h = (_g = picks).reduce;
                                _j = [function (was, _a) {
                                        var month = _a[0], star = _a[1];
                                        return withStar(was, month, star, now);
                                    }];
                                return [4 /*yield*/, readPicture($)];
                            case 1: return [2 /*return*/, _b.apply(_a, _c.concat([_d.apply("", [_f.apply(_e, [_h.apply(_g, _j.concat([_k.sent()])), null, 2]), "\n"])]))];
                        }
                    }); }); })];
            case 2:
                _a.sent();
                named = picks.filter(function (_a) {
                    var star = _a[1];
                    return star.text;
                }).map(function (_a) {
                    var month = _a[0];
                    return month;
                });
                if (!named.length) return [3 /*break*/, 5];
                return [4 /*yield*/, indexLog($, "north star of ".concat(named.join(', '), " picked"))];
            case 3:
                _a.sent();
                return [4 /*yield*/, progressMoved($)];
            case 4:
                _a.sent();
                _a.label = 5;
            case 5: return [2 /*return*/];
        }
    });
}); };
// Each month's north star picked by the model from all that month's work, once a load at most: this month's when it has none, and
// a month just ended once more from the whole of it (starsDue), the oldest first so each is told the one before. A month with
// nothing to go on keeps an empty one; this one is tried again at the next load
var refreshStars = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var picture, now, due, _a, words, _b, areas, entries, results, topics, picks, _i, _c, one, prompt_1, r, _d, star;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                if (starsTried)
                    return [2 /*return*/];
                starsTried = true;
                return [4 /*yield*/, readPicture($)];
            case 1:
                picture = _e.sent();
                return [4 /*yield*/, nowOf($)];
            case 2:
                now = _e.sent();
                due = starsDue(picture, now);
                if (!due.length)
                    return [2 /*return*/];
                return [4 /*yield*/, Promise.all([wordsSince($, Math.min.apply(Math, due.map(function (one) { return one.from; }))), readProgress($), loadReports($), readIndex($)])];
            case 3:
                _a = _e.sent(), words = _a[0], _b = _a[1], areas = _b.areas, entries = _b.entries, results = _a[2], topics = _a[3];
                picks = [];
                _i = 0, _c = due.reverse();
                _e.label = 4;
            case 4:
                if (!(_i < _c.length)) return [3 /*break*/, 9];
                one = _c[_i];
                prompt_1 = starPrompt(picture, one, words, areas, entries, results, topics);
                if (!prompt_1) return [3 /*break*/, 6];
                return [4 /*yield*/, $.model.complete({ model: 'sonnet', system: STAR_SYSTEM, prompt: prompt_1, maxTokens: 200, timeoutMs: 120000 }).catch(function () { return undefined; })];
            case 5:
                _d = _e.sent();
                return [3 /*break*/, 7];
            case 6:
                _d = undefined;
                _e.label = 7;
            case 7:
                r = _d;
                star = prompt_1 ? starOf((r === null || r === void 0 ? void 0 : r.isAnswered) ? answerJson(r.text) : undefined) : { text: '', own: false };
                if (star && (star.text || !one.isNow))
                    picks.push([one.month, star]), (picture = withStar(picture, one.month, star, now));
                _e.label = 8;
            case 8:
                _i++;
                return [3 /*break*/, 4];
            case 9:
                if (!picks.length) return [3 /*break*/, 11];
                return [4 /*yield*/, writeStars($, picks)];
            case 10:
                _e.sent();
                _e.label = 11;
            case 11: return [2 /*return*/];
        }
    });
}); };
// What a task starting is told of its topic, with no word of it from the chat: the topic its instructions are about, its page, and
// what git says of its repo now (topics.ts)
var topicTold = function ($, title, prompt) { return __awaiter(_this, void 0, void 0, function () {
    var _a, own, guessed, _b, _c, page, _d, facts, behind, all, git, _loop_4, _i, _e, repo;
    var _f, _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                _b = topicsFor;
                _c = [title, prompt];
                return [4 /*yield*/, readIndex($)];
            case 1:
                _a = _b.apply(void 0, _c.concat([(_j.sent()).filter(function (s) { return !isScratchTopic(s.repo); }), person])), own = _a.named, guessed = _a.guessed;
                if (!own[0]) return [3 /*break*/, 3];
                return [4 /*yield*/, readOr($, pageOf(own[0].name))];
            case 2:
                _d = _j.sent();
                return [3 /*break*/, 4];
            case 3:
                _d = '';
                _j.label = 4;
            case 4:
                page = _d;
                facts = [];
                behind = '';
                all = __spreadArray(__spreadArray([], own, true), guessed, true);
                git = function (argv) { return (argv.length ? runOn($, argv, { timeoutMs: 10000 }).then(function (r) { return (r.exitCode ? '' : r.stdout); }, function () { return ''; }) : ''); };
                _loop_4 = function (repo) {
                    var since, calls, releases, _k, _l, _m, _o, _p;
                    return __generator(this, function (_q) {
                        switch (_q.label) {
                            case 0: return [4 /*yield*/, $.fs.stat(pageOf(all.find(function (s) { return s.repo === repo; }).name)).catch(function () { return undefined; })];
                            case 1:
                                since = (_g = (_f = (_q.sent())) === null || _f === void 0 ? void 0 : _f.mtimeMs) !== null && _g !== void 0 ? _g : 0;
                                calls = factCalls(repo, since);
                                return [4 /*yield*/, git(calls.fetch)];
                            case 2:
                                _q.sent();
                                return [4 /*yield*/, git(calls.releases)];
                            case 3:
                                releases = _q.sent();
                                _l = (_k = facts).push;
                                _m = liveFacts;
                                _o = [repo, releases];
                                return [4 /*yield*/, git(calls.newest)];
                            case 4:
                                _o = _o.concat([_q.sent()]);
                                _p = gainedSince;
                                return [4 /*yield*/, git(calls.since)];
                            case 5:
                                _l.apply(_k, [_m.apply(void 0, _o.concat([_p.apply(void 0, [_q.sent(), since])]))]);
                                if (repo === ((_h = own[0]) === null || _h === void 0 ? void 0 : _h.repo))
                                    behind = pageBehind(page, releases);
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, _e = __spreadArray([], new Set(all.map(function (s) { return s.repo; }).filter(Boolean)), true).slice(0, 2);
                _j.label = 5;
            case 5:
                if (!(_i < _e.length)) return [3 /*break*/, 8];
                repo = _e[_i];
                return [5 /*yield**/, _loop_4(repo)];
            case 6:
                _j.sent();
                _j.label = 7;
            case 7:
                _i++;
                return [3 /*break*/, 5];
            case 8: return [2 /*return*/, startTold(own, guessed, facts, behind, page, dir)];
        }
    });
}); };
// What a task starting is told: what was set aside before in the areas its words are about, with why, so that data point is used
var asideTold = function ($, title, prompt) { return __awaiter(_this, void 0, void 0, function () {
    var _a, areas, entries, lines;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, readProgress($)];
            case 1:
                _a = _b.sent(), areas = _a.areas, entries = _a.entries;
                lines = asideLines(title, prompt, areas, entries);
                return [2 /*return*/, lines.length ? "What ".concat(who(), " set aside before in this area, kept as a data point: do not take it up again unless your instructions ask for it.\n").concat(lines.join('\n')) : ''];
        }
    });
}); };
