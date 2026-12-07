// Every chat's work in every chat's panel: this chat's file, the others' read, chats opened and answered from another chat
// (../../mods/codopus/hooks/shared.ts says how)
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
// ---- The work of every chat, in every chat's panel (shared.ts says how) ----
var others = atom({ plugin: 'codopus', key: 'others' }, [], { shape: 'others-1' });
var liveDir = function () { return "".concat(dir, "/").concat(LIVE_DIR); };
// What this chat last wrote to its file and when: written again when it changes or its beat is due, with work or without, so the
// panels of other Macs list it as open. It is removed as the chat ends
var sharedSign = '';
// The same without how its jobs and helpers move, which alone writes the file at most every LOOK_EVERY
var sharedCore = '';
var sharedAt = 0;
var ownLive = function (id) { return "".concat(liveDir(), "/").concat(id, ".json"); };
// Set as the session ends, so a beat due after it does not write the file again
var isEnded = false;
// What opens this chat in the Claude app, read off the engine's own file of this session in its sessions folder (~/.claude/sessions, or CLAUDE_CONFIG_DIR's) (its Remote Control id
// appears there once Remote Control is on) at most once a beat; the file found is read again alone until it no longer names this chat
var myLink;
var linkReadAt = 0;
var linkFile = '';
var readLink = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var folder, _a, entryOf, found, _b, _i, _c, entry, one, host, bridge, app;
    var _this = this;
    var _d, _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                _a = "".concat;
                return [4 /*yield*/, configDir($)];
            case 1:
                folder = _a.apply("", [_g.sent(), "/sessions"]);
                entryOf = function (name) { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _b = (_a = JSON).parse;
                            return [4 /*yield*/, readOr($, "".concat(folder, "/").concat(name))];
                        case 1: return [2 /*return*/, _b.apply(_a, [(_c.sent()) || '{}'])];
                    }
                }); }); };
                if (!linkFile) return [3 /*break*/, 3];
                return [4 /*yield*/, entryOf(linkFile).catch(function () { return ({}); })];
            case 2:
                _b = _g.sent();
                return [3 /*break*/, 4];
            case 3:
                _b = {};
                _g.label = 4;
            case 4:
                found = _b;
                if (!(found.sessionId !== id)) return [3 /*break*/, 9];
                linkFile = '';
                found = {};
                _i = 0;
                return [4 /*yield*/, $.fs.list(folder).catch(function () { return []; })];
            case 5:
                _c = _g.sent();
                _g.label = 6;
            case 6:
                if (!(_i < _c.length)) return [3 /*break*/, 9];
                entry = _c[_i];
                if (entry.kind !== 'file' || !entry.name.endsWith('.json'))
                    return [3 /*break*/, 8];
                return [4 /*yield*/, entryOf(entry.name).catch(function () { return ({}); })];
            case 7:
                one = _g.sent();
                if (one.sessionId === id && ((_d = one.updatedAt) !== null && _d !== void 0 ? _d : 0) >= ((_e = found.updatedAt) !== null && _e !== void 0 ? _e : 0))
                    ((found = one), (linkFile = entry.name));
                _g.label = 8;
            case 8:
                _i++;
                return [3 /*break*/, 6];
            case 9: return [4 /*yield*/, $.env.get('CLAUDE_CODE_HOST_SESSION_ID')];
            case 10:
                host = (_f = (_g.sent())) !== null && _f !== void 0 ? _f : '';
                bridge = typeof found.bridgeSessionId === 'string' && BRIDGE_ID.test(found.bridgeSessionId) ? found.bridgeSessionId : '';
                app = APP_ID.test(host) ? host : typeof found.hostSessionId === 'string' && APP_ID.test(found.hostSessionId) ? found.hostSessionId : '';
                return [2 /*return*/, bridge || app ? { bridge: bridge, app: app } : undefined];
        }
    });
}); };
// (one at a time: the beat's next, due while the load's own still checks for kept keys, is let go; one held past SHARING_MOST no longer)
var sharingSince = 0;
var SHARING_MOST = 30000;
var shareMine = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var began, ranFrom, _a, id, title, now, list, withSeen, cards, helpers, jobsSign, shareOf, prompts, helpersSign, core, sign, s, isLive_1, ended_1, text;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                began = Date.now();
                if (began - sharingSince < SHARING_MOST)
                    return [2 /*return*/];
                sharingSince = began;
                ranFrom = runFrom();
                _b.label = 1;
            case 1:
                _b.trys.push([1, , 9, 10]);
                return [4 /*yield*/, read($, me)];
            case 2:
                _a = _b.sent(), id = _a.id, title = _a.title;
                if (!id || !dir || isOff || isEnded)
                    return [2 /*return*/];
                return [4 /*yield*/, nowOf($)];
            case 3:
                now = _b.sent();
                if (!(now - linkReadAt >= BEAT)) return [3 /*break*/, 5];
                linkReadAt = now;
                return [4 /*yield*/, readLink($, id).catch(function () { return myLink; })];
            case 4:
                myLink = _b.sent();
                _b.label = 5;
            case 5: return [4 /*yield*/, ownCards($)
                // Each card and helper carries how its jobs stand, as this chat reads them, so another chat's Details shows them as this one does
            ];
            case 6:
                list = _b.sent();
                withSeen = function (one) {
                    var _a;
                    var seen = Object.fromEntries(((_a = one.bg) !== null && _a !== void 0 ? _a : []).flatMap(function (job) {
                        var _a;
                        var s = jobLog.get(job.id);
                        return s ? [[job.id, __assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign({ latest: s.latest }, (s.pct ? { pct: s.pct } : {})), (s.done ? { done: s.done } : {})), (s.total ? { total: s.total } : {})), (s.wroteAt ? { wroteAt: s.wroteAt } : {})), (((_a = s.tail) === null || _a === void 0 ? void 0 : _a.length) ? { tail: s.tail } : {})), (s.words ? { words: s.words } : {})), (s.isOwn ? { isOwn: true } : {})), (s.isEarlier ? { isEarlier: true } : {})), (s.isEmpty ? { isEmpty: true } : {})), (namedNow.get(job.id) ? { now: namedNow.get(job.id) } : {}))]] : [];
                    }));
                    return Object.keys(seen).length ? __assign(__assign({}, one), { seenJobs: seen }) : one;
                };
                cards = shareable(list, now).map(withSeen);
                helpers = shareableHelpers(list, cards).map(withSeen);
                jobsSign = __spreadArray(__spreadArray([], cards, true), helpers, true).map(function (one) { var _a; return Object.values((_a = one.seenJobs) !== null && _a !== void 0 ? _a : {}).map(function (s) { var _a, _b, _c; return "".concat(s.latest, ":").concat((_b = (_a = s.tail) === null || _a === void 0 ? void 0 : _a.at(-1)) !== null && _b !== void 0 ? _b : '', ":").concat(Math.floor(((_c = s.wroteAt) !== null && _c !== void 0 ? _c : 0) / 30000)); }).join('|'); }).join(' ');
                shareOf = function (_a) {
                    var _tool = _a.tool, _agent = _a.agent, _snippet = _a.snippet, _seen = _a.seen, _told = _a.isTold, _input = _a.input, _card = _a.card, p = __rest(_a, ["tool", "agent", "snippet", "seen", "isTold", "input", "card"]);
                    return p;
                };
                prompts = waiting.map(shareOf);
                helpersSign = JSON.stringify(helpers.map(function (one) { var _a, _b; return [one.id, one.status, one.items, (_b = (_a = one.entries.at(-1)) === null || _a === void 0 ? void 0 : _a.text) !== null && _b !== void 0 ? _b : '']; }));
                core = "".concat(title, "\n").concat(JSON.stringify(myLink !== null && myLink !== void 0 ? myLink : null), "\n").concat(signOf(cards), "\n").concat(prompts.map(function (one) { return one.id; }).join(' '));
                sign = "".concat(core, "\n").concat(helpersSign, "\n").concat(jobsSign);
                if (sign === sharedSign && now - sharedAt < BEAT)
                    return [2 /*return*/];
                if (core === sharedCore && now - sharedAt < LOOK_EVERY)
                    return [2 /*return*/];
                s = __assign(__assign(__assign({ chat: id, title: title, folder: cwd, host: '', at: now, cards: cards }, (helpers.length ? { helpers: helpers } : {})), (prompts.length ? { prompts: prompts } : {})), (myLink ? { link: myLink } : {}));
                isLive_1 = function (one) { return one.status === 'working' || Boolean(one.ask); };
                ended_1 = cards.filter(function (one) { return !isLive_1(one); });
                return [4 /*yield*/, hiddenJson($, JSON.stringify(__assign(__assign(__assign({}, s), { cards: cards.filter(isLive_1) }), (ended_1.length ? { ended: ended_1 } : {}))))];
            case 7:
                text = _b.sent();
                if (text === undefined)
                    return [2 /*return*/, void log($, "this chat's file not shared: it could not be checked for kept keys")];
                return [4 /*yield*/, $.fs.write(ownLive(id), text)];
            case 8:
                _b.sent();
                sharedSign = sign;
                sharedCore = core;
                sharedAt = now;
                return [3 /*break*/, 10];
            case 9:
                if (sharingSince === began)
                    sharingSince = 0;
                runTo('shareMine', ranFrom);
                return [7 /*endfinally*/];
            case 10: return [2 /*return*/];
        }
    });
}); };
// This chat's file goes as its session ends, and when it starts (a file a crash or a reload left behind): the others drop its cards
// at once, not after STALE
var unshare = function ($_1) {
    var args_1 = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        args_1[_i - 1] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1], args_1, true), void 0, function ($, isSure) {
        var id;
        if (isSure === void 0) { isSure = false; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, read($, me)];
                case 1:
                    id = (_a.sent()).id;
                    if (!id || !dir || (!sharedSign && !isSure))
                        return [2 /*return*/];
                    sharedSign = '';
                    return [4 /*yield*/, $.fs.exists(ownLive(id)).catch(function () { return false; })];
                case 2:
                    if (!_a.sent()) return [3 /*break*/, 4];
                    return [4 /*yield*/, runOn($, ['rm', '-f', ownLive(id)]).catch(function () { return undefined; })];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4: return [2 /*return*/];
            }
        });
    });
};
var pushedYou = '';
var pushedLatest = '';
// Whether this Mac lists other Macs' chats, and what it calls itself beside them
var isMulti = function () { return macs.length > 0 || pushedFrom.size > 0; };
var selfName = function () { return (isMulti() ? pushedYou || localName : ''); };
// When this panel saw each of another chat's pieces of work end, by its id here; 0 for one that had ended well before
var endSeen = new Map();
var SEEN_ENDING = 60000;
// Whether ended work is in its pause after ending: this chat's from its end, another chat's from when this panel saw it end
var lingers = function (one, at) {
    var _a;
    if (!one.chat)
        return isLingering(one, at);
    var seen = (_a = endSeen.get("".concat(one.id, ":").concat(one.endedAt))) !== null && _a !== void 0 ? _a : 0;
    return one.status !== 'working' && seen > 0 && at >= seen && at - seen < LINGER;
};
// Another chat's running work as last read, by its id here, with its chat: a chat on a version from before ended work was shared
// drops a card from its file as the work ends, saying nothing of how. Such a card, gone while its chat is still there, is shown
// finished for its pause, green with the happy octopus as any other finish, and is then gone: what is not known is not kept
var lastRunning = new Map();
// The cards shown finished that way, by id here, with when they were seen gone; only for their pause
var vanished = new Map();
var isVanished = function (id) { return vanished.has(id); };
// The files of other chats, as last read, by name: a file is read again only when it changed
var liveRead = new Map();
var isWhole = function (text) {
    try {
        return Boolean(JSON.parse(text));
    }
    catch (_a) {
        return false;
    }
};
var LIVE_OLD = 2 * 86400000;
var isLiveTidied = false;
var readOthers = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, id_1, now_1, wasSelf, pushed, open_1, from, you, youAt, latest, latestAt, _i, _a, entry, at, text, head, _b, _c, one, _d, from_1, one, found, here, listed_2, _loop_1, _e, _f, name_1, gone, _g, listed_1, entry, key, was_1, text, _h, one, fromMacs, _j, macs_1, mac, f, _k, _l, _m, _o, one, _p, _q, one, isOffChanged, _r, pushed_1, one, _s, _t, one, chatKey_1, present, _loop_2, _u, _v, _w, key, was_2, _x, found_1, s, _y, _z, card, _loop_3, _0, _1, _2, key, one, ids, _3, found_2, s, _4, _5, card, key, isNew, _6, _7, key, isAppChanged, _8, next_1, was_3, _9;
    var _10;
    return __generator(this, function (_11) {
        switch (_11.label) {
            case 0:
                ranFrom = runFrom();
                _11.label = 1;
            case 1:
                _11.trys.push([1, , 38, 39]);
                return [4 /*yield*/, read($, me)];
            case 2:
                id_1 = (_11.sent()).id;
                if (!id_1 || !dir)
                    return [2 /*return*/];
                return [4 /*yield*/, nowOf($)];
            case 3:
                now_1 = _11.sent();
                wasSelf = "".concat(isMulti(), ":").concat(selfName());
                pushed = [];
                open_1 = new Set();
                from = new Set();
                you = '';
                youAt = 0;
                latest = '';
                latestAt = 0;
                _i = 0;
                return [4 /*yield*/, $.fs.list("".concat(liveDir(), "/").concat(PUSHED)).catch(function () { return []; })];
            case 4:
                _a = (_11.sent()).filter(function (one) { return one.kind === 'file' && one.name.endsWith('.json'); });
                _11.label = 5;
            case 5:
                if (!(_i < _a.length)) return [3 /*break*/, 8];
                entry = _a[_i];
                at = entry.mtimeMs || now_1;
                if (now_1 - at > STALE)
                    return [3 /*break*/, 7];
                return [4 /*yield*/, readOr($, "".concat(liveDir(), "/").concat(PUSHED, "/").concat(entry.name))];
            case 6:
                text = _11.sent();
                head = pushHead(text);
                if (!head || "".concat(head.from, ".json") !== entry.name)
                    return [3 /*break*/, 7];
                from.add(head.from);
                if (head.you && at >= youAt)
                    (you = head.you, (youAt = at));
                if (at >= latestAt)
                    (latest = head.from, (latestAt = at));
                pushed.push.apply(pushed, fetchedOf(text, head.from, at));
                for (_b = 0, _c = fetchedOpen(text, head.from); _b < _c.length; _b++) {
                    one = _c[_b];
                    open_1.add(one);
                }
                _11.label = 7;
            case 7:
                _i++;
                return [3 /*break*/, 5];
            case 8:
                pushedFrom.clear();
                for (_d = 0, from_1 = from; _d < from_1.length; _d++) {
                    one = from_1[_d];
                    pushedFrom.add(one);
                }
                pushedYou = you;
                pushedLatest = latest;
                if (!macs.length) return [3 /*break*/, 10];
                return [4 /*yield*/, knowLocalName($)];
            case 9:
                _11.sent();
                _11.label = 10;
            case 10:
                found = [];
                here = new Set([id_1]);
                return [4 /*yield*/, $.fs.list(liveDir()).catch(function () { return []; })];
            case 11:
                listed_2 = (_11.sent()).filter(function (entry) { return entry.kind === 'file' && entry.name.endsWith('.json') && entry.name !== "".concat(id_1, ".json"); });
                _loop_1 = function (name_1) {
                    if (!listed_2.some(function (entry) { return entry.name === name_1; }))
                        liveRead.delete(name_1);
                };
                for (_e = 0, _f = __spreadArray([], liveRead.keys(), true); _e < _f.length; _e++) {
                    name_1 = _f[_e];
                    _loop_1(name_1);
                }
                gone = isLiveTidied ? [] : listed_2.filter(function (entry) { return entry.mtimeMs && now_1 - entry.mtimeMs > LIVE_OLD; }).slice(0, 500);
                isLiveTidied = true;
                if (gone.length)
                    void runOn($, __spreadArray(['rm', '-f'], gone.map(function (entry) { return "".concat(liveDir(), "/").concat(entry.name); }), true)).catch(function () { return undefined; });
                _g = 0, listed_1 = listed_2;
                _11.label = 12;
            case 12:
                if (!(_g < listed_1.length)) return [3 /*break*/, 17];
                entry = listed_1[_g];
                // A file not written for longer than STALE is a chat gone silent: not read at all
                if (entry.mtimeMs && now_1 - entry.mtimeMs > STALE)
                    return [3 /*break*/, 16];
                key = "".concat(entry.mtimeMs, ":").concat(entry.size);
                was_1 = liveRead.get(entry.name);
                if (!(was_1 && entry.mtimeMs && was_1.key === key)) return [3 /*break*/, 13];
                _h = was_1.text;
                return [3 /*break*/, 15];
            case 13: return [4 /*yield*/, readOr($, "".concat(liveDir(), "/").concat(entry.name))];
            case 14:
                _h = _11.sent();
                _11.label = 15;
            case 15:
                text = _h;
                one = sharedOf(text, now_1);
                // A file caught half-written is read again at the next look, not kept as read; a whole one of a chat with nothing going on is
                // kept as read, so a hundred idle chats are not read again at every look
                if (openChatOf(text, now_1))
                    open_1.add(openChatOf(text, now_1));
                if (one || isWhole(text))
                    liveRead.set(entry.name, { key: key, text: text });
                else
                    liveRead.delete(entry.name);
                if (one)
                    here.add(one.chat);
                // Only a chat with something going on is read as one: work running or ended lately, or a prompt open
                if (one && one.chat !== id_1)
                    found.push(one);
                _11.label = 16;
            case 16:
                _g++;
                return [3 /*break*/, 12];
            case 17:
                fromMacs = [];
                _j = 0, macs_1 = macs;
                _11.label = 18;
            case 18:
                if (!(_j < macs_1.length)) return [3 /*break*/, 21];
                mac = macs_1[_j];
                _l = (_k = JSON).parse;
                return [4 /*yield*/, readOr($, macPath(mac))];
            case 19:
                f = _l.apply(_k, [(_11.sent()) || '{}']);
                // A copy not fetched again for STALE says nothing of that Mac now
                if (!f.text || now_1 - ((_10 = f.fetchedAt) !== null && _10 !== void 0 ? _10 : 0) > STALE)
                    return [3 /*break*/, 20];
                for (_m = 0, _o = fetchedOpen(f.text, mac); _m < _o.length; _m++) {
                    one = _o[_m];
                    open_1.add(one);
                }
                // A Mac named that is this one shows its chats once, as this Mac's
                for (_p = 0, _q = fetchedOf(f.text, mac, f.fetchedAt); _p < _q.length; _p++) {
                    one = _q[_p];
                    if (!here.has(one.chat))
                        (here.add(one.chat), found.push(one), fromMacs.push(one));
                }
                _11.label = 20;
            case 20:
                _j++;
                return [3 /*break*/, 18];
            case 21: return [4 /*yield*/, tellAfar($, fromMacs, now_1).catch(function (err) { return log($, "other Macs' asks not told: ".concat(String(err))); })];
            case 22:
                _11.sent();
                return [4 /*yield*/, lookAfar($, now_1).catch(function () { return false; })
                    // A chat both fetched and handed over, as when two Macs each name the other, is listed once, as fetched
                ];
            case 23:
                isOffChanged = _11.sent();
                // A chat both fetched and handed over, as when two Macs each name the other, is listed once, as fetched
                for (_r = 0, pushed_1 = pushed; _r < pushed_1.length; _r++) {
                    one = pushed_1[_r];
                    if (!here.has(one.chat))
                        (here.add(one.chat), found.push(one));
                }
                _s = 0;
                return [4 /*yield*/, ledgerOthers($, id_1, open_1, now_1).catch(function (err) { return (void log($, "other chats' ledgers not read: ".concat(String(err))), []); })];
            case 24:
                _t = _11.sent();
                _11.label = 25;
            case 25:
                if (!(_s < _t.length)) return [3 /*break*/, 27];
                one = _t[_s];
                if (!here.has(one.chat))
                    (here.add(one.chat), found.push(one));
                _11.label = 26;
            case 26:
                _s++;
                return [3 /*break*/, 25];
            case 27:
                chatKey_1 = function (s) { return "".concat(s.host, "/").concat(s.chat); };
                present = new Map(found.map(function (s) { return [chatKey_1(s), s]; }));
                _loop_2 = function (key, was_2) {
                    if (!open_1.has(was_2.chat)) {
                        if (now_1 - was_2.at > STALE)
                            lastRunning.delete(key);
                        return "continue";
                    }
                    lastRunning.delete(key);
                    var s = present.get(was_2.chat);
                    // A card gone from its chat's list went with that chat, which is closed: nothing reads an answer left for it, so its ask goes too
                    if (!(s === null || s === void 0 ? void 0 : s.cards.some(function (card) { return remoteId(s, card.id) === key; })) && !vanished.has(key))
                        vanished.set(key, { chat: was_2.chat, card: __assign(__assign({}, was_2.card), { status: 'done', endedAt: now_1, ask: undefined }), at: now_1, of: was_2.of });
                };
                for (_u = 0, _v = __spreadArray([], lastRunning, true); _u < _v.length; _u++) {
                    _w = _v[_u], key = _w[0], was_2 = _w[1];
                    _loop_2(key, was_2);
                }
                for (_x = 0, found_1 = found; _x < found_1.length; _x++) {
                    s = found_1[_x];
                    for (_y = 0, _z = s.cards.filter(function (one) { return one.status === 'working'; }); _y < _z.length; _y++) {
                        card = _z[_y];
                        lastRunning.set(remoteId(s, card.id), { chat: chatKey_1(s), card: card, at: now_1, of: __assign(__assign({}, s), { cards: [], prompts: undefined }) });
                    }
                }
                _loop_3 = function (key, one) {
                    var s = present.get(one.chat);
                    if (!open_1.has(one.chat) || now_1 - one.at > LINGER + LOOK_EVERY || (s === null || s === void 0 ? void 0 : s.cards.some(function (card) { return remoteId(s, card.id) === key; })))
                        vanished.delete(key);
                    else if (s)
                        s.cards = __spreadArray(__spreadArray([], s.cards, true), [one.card], false);
                    else {
                        var back = __assign(__assign({}, one.of), { cards: [one.card] });
                        found.push(back);
                        present.set(one.chat, back);
                    }
                };
                for (_0 = 0, _1 = __spreadArray([], vanished, true); _0 < _1.length; _0++) {
                    _2 = _1[_0], key = _2[0], one = _2[1];
                    _loop_3(key, one);
                }
                ids = new Set();
                for (_3 = 0, found_2 = found; _3 < found_2.length; _3++) {
                    s = found_2[_3];
                    for (_4 = 0, _5 = s.cards.filter(function (one) { return one.status !== 'working'; }); _4 < _5.length; _4++) {
                        card = _5[_4];
                        key = "".concat(remoteId(s, card.id), ":").concat(card.endedAt);
                        ids.add(key);
                        if (endSeen.has(key))
                            continue;
                        isNew = now_1 - card.endedAt < SEEN_ENDING;
                        endSeen.set(key, isNew ? now_1 : 0);
                        if (isNew)
                            $.clock.after(LINGER + 20, function () { return void (drawAgain($), update($, tick, function (n) { return n + 1; })); });
                    }
                }
                for (_6 = 0, _7 = __spreadArray([], endSeen.keys(), true); _6 < _7.length; _6++) {
                    key = _7[_6];
                    if (!ids.has(key))
                        endSeen.delete(key);
                }
                _8 = found.some(function (s) { return s.host; });
                if (!_8) return [3 /*break*/, 29];
                return [4 /*yield*/, readAppIds($, now_1).catch(function (err) { return (void log($, "app's chats not listed: ".concat(String(err))), false); })];
            case 28:
                _8 = (_11.sent());
                _11.label = 29;
            case 29:
                isAppChanged = _8;
                next_1 = ordered(found);
                if (!(othersKept !== null && othersKept !== void 0)) return [3 /*break*/, 30];
                _9 = othersKept;
                return [3 /*break*/, 32];
            case 30: return [4 /*yield*/, read($, others)];
            case 31:
                _9 = (_11.sent());
                _11.label = 32;
            case 32:
                was_3 = _9;
                if (!(JSON.stringify(next_1) === JSON.stringify(was_3))) return [3 /*break*/, 33];
                othersHeld = undefined;
                if ("".concat(isMulti(), ":").concat(selfName()) !== wasSelf || isAppChanged || isOffChanged)
                    redraw($);
                return [3 /*break*/, 37];
            case 33:
                if (!(calmOthers(next_1) !== calmOthers(was_3) || next_1.some(function (s) { var _a, _b; return now_1 - ((_b = (_a = was_3.find(function (w) { return w.host === s.host && w.chat === s.chat; })) === null || _a === void 0 ? void 0 : _a.at) !== null && _b !== void 0 ? _b : 0) > STALE / 2; }))) return [3 /*break*/, 36];
                othersHeld = undefined;
                return [4 /*yield*/, update($, others, function () { return next_1; })];
            case 34:
                othersKept = _11.sent();
                return [4 /*yield*/, update($, todosMark, function (n) { return n + 1; })];
            case 35:
                _11.sent();
                return [3 /*break*/, 37];
            case 36:
                othersHeld = next_1;
                _11.label = 37;
            case 37: return [3 /*break*/, 39];
            case 38:
                runTo('readOthers', ranFrom);
                return [7 /*endfinally*/];
            case 39: return [2 /*return*/];
        }
    });
}); };
// Other chats' work as the panel shows it, but for what moves by itself as it runs (their beats, times, tokens and output): a change
// in only that is not written at once, as each write draws the panel afresh under the pointer. It is held here and written with the
// panel's running times (calmLook), and at the latest once a chat's beat is half way to being taken for gone
var othersHeld;
// The list as this copy last wrote it, which only it writes: read from the engine it is copied whole between Claude's two threads
// (ownCards), and the look each second read it several times
var othersKept;
// (a drawing reads the mark alone, which each write of this list moves too: drawnCards)
var drawnOthers = function ($, lit) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
    switch (_b.label) {
        case 0:
            _a = lit;
            if (_a) return [3 /*break*/, 2];
            return [4 /*yield*/, read($, todosMark)];
        case 1:
            _a = (_b.sent());
            _b.label = 2;
        case 2: return [2 /*return*/, (_a, othersKept !== null && othersKept !== void 0 ? othersKept : read($, others))];
    }
}); }); };
var ownOthers = function ($) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
    switch (_b.label) {
        case 0:
            if (!othersKept) return [3 /*break*/, 2];
            return [4 /*yield*/, $.clock.now()];
        case 1:
            _a = (_b.sent(), othersKept);
            return [3 /*break*/, 3];
        case 2:
            _a = read($, others);
            _b.label = 3;
        case 3: return [2 /*return*/, (_a)];
    }
}); }); };
var calmOthers = function (list) { return JSON.stringify(list.map(function (c) { var _a; return (__assign(__assign({}, c), { at: 0, cards: c.cards.map(calmCard), helpers: (_a = c.helpers) === null || _a === void 0 ? void 0 : _a.map(calmCard) })); })); };
var writeHeldOthers = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var held;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                held = othersHeld;
                othersHeld = undefined;
                if (!held) return [3 /*break*/, 3];
                return [4 /*yield*/, update($, others, function () { return held; })];
            case 1:
                (othersKept = _a.sent());
                return [4 /*yield*/, update($, todosMark, function (n) { return n + 1; })];
            case 2:
                (_a.sent());
                _a.label = 3;
            case 3: return [2 /*return*/];
        }
    });
}); };
// The chats this Mac's Claude app holds: its session files, one per chat, under
// ~/Library/Application Support/Claude/claude-code-sessions/<account>/<org>/local_….json (on Windows in the app's data folder,
// appDataFolders), each naming the engine's id for that chat
// (`cliSessionId`, the id a chat shares as `chat`). They include the chats it runs on another Mac over SSH, which a press then opens
// by the app's own id as its sidebar does, whatever version of the mod runs there. Listed again at most every half minute; a file is
// read once, as the id it names never changes
var appIds = new Set();
var appOfChat = new Map();
var appFiles = new Map();
// The title the app gives each chat it holds, by the chat's id, as read with its file
var appTitles = new Map();
var appIdsAt = 0;
// The app's own id for a chat this Mac's app holds, or ''
var heldApp = function (c) { var _a, _b; return (((_a = c.link) === null || _a === void 0 ? void 0 : _a.app) && appIds.has(c.link.app) ? c.link.app : ((_b = appOfChat.get(c.chat)) !== null && _b !== void 0 ? _b : '')); };
// Answers whether what it holds changed, so the names it opens are drawn again
var readAppIds = function ($, now) { return __awaiter(_this, void 0, void 0, function () {
    var found, _i, _a, root, _b, _c, account, _d, _e, _f, org, _loop_4, _g, _h, _j, one, isSame, _k, _l, app, _m, found_3, _o, app, chat;
    var _p, _q;
    return __generator(this, function (_r) {
        switch (_r.label) {
            case 0:
                if (now - appIdsAt < 30000)
                    return [2 /*return*/, false];
                appIdsAt = now;
                found = new Map();
                _i = 0;
                return [4 /*yield*/, appDataFolders($)];
            case 1:
                _a = (_r.sent()).map(function (data) { return "".concat(data, "/claude-code-sessions"); });
                _r.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 18];
                root = _a[_i];
                _b = 0;
                return [4 /*yield*/, $.fs.list(root).catch(function () { return []; })];
            case 3:
                _c = _r.sent();
                _r.label = 4;
            case 4:
                if (!(_b < _c.length)) return [3 /*break*/, 17];
                account = _c[_b];
                _d = 0;
                if (!(account.kind === 'dir')) return [3 /*break*/, 6];
                return [4 /*yield*/, $.fs.list("".concat(root, "/").concat(account.name)).catch(function () { return []; })];
            case 5:
                _f = _r.sent();
                return [3 /*break*/, 7];
            case 6:
                _f = [];
                _r.label = 7;
            case 7:
                _e = _f;
                _r.label = 8;
            case 8:
                if (!(_d < _e.length)) return [3 /*break*/, 16];
                org = _e[_d];
                _loop_4 = function (one) {
                    var app, text_1, chat, title;
                    return __generator(this, function (_s) {
                        switch (_s.label) {
                            case 0:
                                app = one.name.replace(/\.json$/, '');
                                if (!one.name.endsWith('.json') || !APP_ID.test(app))
                                    return [2 /*return*/, "continue"];
                                if (!!appFiles.has(app)) return [3 /*break*/, 2];
                                return [4 /*yield*/, readOr($, "".concat(root, "/").concat(account.name, "/").concat(org.name, "/").concat(one.name)).catch(function () { return ''; })];
                            case 1:
                                text_1 = _s.sent();
                                chat = (function () {
                                    var _a;
                                    try {
                                        return String((_a = JSON.parse(text_1).cliSessionId) !== null && _a !== void 0 ? _a : '');
                                    }
                                    catch (_b) {
                                        return '';
                                    }
                                })();
                                if (text_1)
                                    appFiles.set(app, /^[A-Za-z0-9_-]{1,80}$/.test(chat) ? chat : '');
                                title = (function () {
                                    try {
                                        var t = JSON.parse(text_1).title;
                                        return typeof t === 'string' ? t.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').trim().slice(0, 120) : '';
                                    }
                                    catch (_a) {
                                        return '';
                                    }
                                })();
                                if (text_1 && title && appFiles.get(app))
                                    appTitles.set((_p = appFiles.get(app)) !== null && _p !== void 0 ? _p : '', title);
                                _s.label = 2;
                            case 2:
                                found.set(app, (_q = appFiles.get(app)) !== null && _q !== void 0 ? _q : '');
                                return [2 /*return*/];
                        }
                    });
                };
                _g = 0;
                if (!(org.kind === 'dir')) return [3 /*break*/, 10];
                return [4 /*yield*/, $.fs.list("".concat(root, "/").concat(account.name, "/").concat(org.name)).catch(function () { return []; })];
            case 9:
                _j = _r.sent();
                return [3 /*break*/, 11];
            case 10:
                _j = [];
                _r.label = 11;
            case 11:
                _h = _j;
                _r.label = 12;
            case 12:
                if (!(_g < _h.length)) return [3 /*break*/, 15];
                one = _h[_g];
                return [5 /*yield**/, _loop_4(one)];
            case 13:
                _r.sent();
                _r.label = 14;
            case 14:
                _g++;
                return [3 /*break*/, 12];
            case 15:
                _d++;
                return [3 /*break*/, 8];
            case 16:
                _b++;
                return [3 /*break*/, 4];
            case 17:
                _i++;
                return [3 /*break*/, 2];
            case 18:
                isSame = found.size === appIds.size && __spreadArray([], found.keys(), true).every(function (one) { return appIds.has(one); });
                appIds.clear();
                appOfChat.clear();
                for (_k = 0, _l = __spreadArray([], appFiles.keys(), true); _k < _l.length; _k++) {
                    app = _l[_k];
                    if (!found.has(app))
                        appFiles.delete(app);
                }
                for (_m = 0, found_3 = found; _m < found_3.length; _m++) {
                    _o = found_3[_m], app = _o[0], chat = _o[1];
                    (appIds.add(app), chat && appOfChat.set(chat, app));
                }
                return [2 /*return*/, !isSame];
        }
    });
}); };
// A press on another chat's name: that chat in the Claude app, as a notification's click opens this one. Nothing else is run
// In a chat another Mac's Claude app runs here over SSH the app, and the screen it draws on, are that Mac's: a press is left for
// that Mac (the one that hands its chats here, the freshest of them), which opens the chat there
var openChat = function ($, c) { return __awaiter(_this, void 0, void 0, function () {
    var there, at, r, url;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                there = drawnFrom();
                // Never opened on this Mac, whose screen is not the one the press was made on: with no Mac handing its chats here, nowhere
                if (isRunFromAfar && !there)
                    return [2 /*return*/, void log($, "chat ".concat(c.chat).concat(c.host ? " on ".concat(c.host) : '', " not opened: no Mac hands its chats here to open it"))];
                if (!there) return [3 /*break*/, 3];
                return [4 /*yield*/, nowOf($)];
            case 1:
                at = _a.sent();
                return [4 /*yield*/, leaveHere($, "".concat(OUTBOX, "/").concat(there), "o-".concat(at, "-").concat(Math.random().toString(36).slice(2, 8)), { chat: c.chat, at: at })];
            case 2:
                r = _a.sent();
                return [2 /*return*/, void log($, "chat ".concat(c.chat).concat(c.host ? " on ".concat(c.host) : '', " ").concat(r.exitCode === 0 ? "left for ".concat(there, " to open") : "not left for ".concat(there, ": ").concat(r.stderr.trim().slice(0, 160))))];
            case 3:
                url = openUrl(c, heldApp(c));
                if (!url) return [3 /*break*/, 5];
                return [4 /*yield*/, openHere($, c, url)];
            case 4:
                _a.sent();
                _a.label = 5;
            case 5: return [2 /*return*/];
        }
    });
}); };
var openHere = function ($, c, url) { return __awaiter(_this, void 0, void 0, function () {
    var r;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, openOn($, url)];
            case 1:
                r = _a.sent();
                return [4 /*yield*/, log($, "chat ".concat(c.chat).concat(c.host ? " on ".concat(c.host) : '', " ").concat(r.exitCode === 0 ? "opened: ".concat(url) : "not opened: ".concat(r.stderr.trim().slice(0, 160))))];
            case 2:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// Whether this chat runs here for another Mac's Claude app, over SSH: the app's own runner says so, once, at the start
var isRunFromAfar = false;
var drawnFrom = function () { return (isRunFromAfar ? pushedLatest : ''); };
// What a press on a name does in this chat: 'there' for that Mac to open, '' for none, else the link opened here
var pressOf = function (c) { return (isRunFromAfar ? (pushedLatest ? 'there' : '') : openUrl(c, heldApp(c))); };
// The presses left on each Mac named under macs for this one, taken every OPEN_EVERY by whichever chat here comes first, and each
// chat they name opened here as a press here opens it: this chat, another of this Mac's, or one of that Mac's this app holds
var isTaking = false;
var takeOpens = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var from, _i, macs_2, mac, now, stamp, _a, _b, f, _c, _d, r, _e, _f, chat;
    var _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                if (isTaking)
                    return [2 /*return*/];
                isTaking = true;
                _h.label = 1;
            case 1:
                _h.trys.push([1, , 14, 15]);
                return [4 /*yield*/, knowLocalName($)];
            case 2:
                from = _h.sent();
                _i = 0, macs_2 = macs;
                _h.label = 3;
            case 3:
                if (!(_i < macs_2.length)) return [3 /*break*/, 13];
                mac = macs_2[_i];
                return [4 /*yield*/, nowOf($)];
            case 4:
                now = _h.sent();
                stamp = "".concat(liveDir(), "/").concat(MACS, "/").concat(mac.replace(/[^A-Za-z0-9_.-]/g, '-'), ".opens");
                _a = now;
                _b = Number;
                return [4 /*yield*/, readOr($, stamp)];
            case 5:
                if (_a - (_b.apply(void 0, [_h.sent()]) || 0) < OPEN_EVERY * (isOnBattery ? 3 : 1) - 250)
                    return [3 /*break*/, 12];
                _d = (_c = JSON).parse;
                return [4 /*yield*/, readOr($, macPath(mac))];
            case 6:
                f = _d.apply(_c, [(_h.sent()) || '{}']);
                if (now - ((_g = f.fetchedAt) !== null && _g !== void 0 ? _g : 0) > STALE)
                    return [3 /*break*/, 12];
                return [4 /*yield*/, $.fs.write(stamp, String(now))];
            case 7:
                _h.sent();
                return [4 /*yield*/, runOn($, ssh(mac, openTake(from)), { timeoutMs: 8000 }).catch(function (err) { return ({ exitCode: -1, stdout: '', stderr: String(err) }); })];
            case 8:
                r = _h.sent();
                if (r.exitCode !== 0)
                    return [3 /*break*/, 12];
                _e = 0, _f = opensOf(r.stdout);
                _h.label = 9;
            case 9:
                if (!(_e < _f.length)) return [3 /*break*/, 12];
                chat = _f[_e];
                return [4 /*yield*/, openTaken($, chat, mac)];
            case 10:
                _h.sent();
                _h.label = 11;
            case 11:
                _e++;
                return [3 /*break*/, 9];
            case 12:
                _i++;
                return [3 /*break*/, 3];
            case 13: return [3 /*break*/, 15];
            case 14:
                isTaking = false;
                return [7 /*endfinally*/];
            case 15: return [2 /*return*/];
        }
    });
}); };
var openTaken = function ($, chat, mac) { return __awaiter(_this, void 0, void 0, function () {
    var id, session, c, mine, _a, _b, _c, _d, _e, url;
    var _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0: return [4 /*yield*/, read($, me)];
            case 1:
                id = (_g.sent()).id;
                if (!(chat === id)) return [3 /*break*/, 3];
                return [4 /*yield*/, $.env.get('CLAUDE_CODE_HOST_SESSION_ID')];
            case 2:
                session = (_f = (_g.sent())) !== null && _f !== void 0 ? _f : '';
                return [2 /*return*/, DESKTOP_SESSION.test(session) ? openHere($, { chat: chat, host: '' }, "claude://code/continue?session=".concat(session)) : log($, "chat ".concat(chat, " pressed on ").concat(mac, ": not in the Claude app here"))];
            case 3: return [4 /*yield*/, ownOthers($)];
            case 4:
                c = (_g.sent()).find(function (one) { return one.chat === chat; });
                _g.label = 5;
            case 5:
                _g.trys.push([5, 9, , 10]);
                if (!c) return [3 /*break*/, 6];
                _a = undefined;
                return [3 /*break*/, 8];
            case 6:
                _b = linkOf;
                _d = (_c = JSON).parse;
                return [4 /*yield*/, readOr($, "".concat(liveDir(), "/").concat(chat, ".json"))];
            case 7:
                _a = _b.apply(void 0, [_d.apply(_c, [(_g.sent()) || '{}']).link]);
                _g.label = 8;
            case 8:
                mine = _a;
                return [3 /*break*/, 10];
            case 9:
                _e = _g.sent();
                mine = undefined;
                return [3 /*break*/, 10];
            case 10:
                url = c ? openUrl(c, heldApp(c)) : mine ? openUrl({ host: '', link: mine }) : '';
                if (!url) return [3 /*break*/, 12];
                return [4 /*yield*/, openHere($, c !== null && c !== void 0 ? c : { chat: chat, host: '' }, url)];
            case 11:
                _g.sent();
                return [3 /*break*/, 14];
            case 12: return [4 /*yield*/, log($, "chat ".concat(chat, " pressed on ").concat(mac, ": nothing here opens it"))];
            case 13:
                _g.sent();
                _g.label = 14;
            case 14: return [2 /*return*/];
        }
    });
}); };
// A file left for another chat (a request to open it), written under another name and then renamed, so it is never read half-written
var answeredHere = new Set();
var leaveHere = function ($, folder, name, body) {
    return $.fs
        .write("".concat(liveDir(), "/").concat(folder, "/").concat(name, ".part"), JSON.stringify(body))
        .then(function () { return runOn($, ['mv', '-f', "".concat(liveDir(), "/").concat(folder, "/").concat(name, ".part"), "".concat(liveDir(), "/").concat(folder, "/").concat(name, ".json")]); })
        .catch(function (err) { return ({ exitCode: -1, stderr: String(err) }); });
};
// An answer pressed or written here for another chat's task, left for that chat (29 Nov, the person: "make it so I can actually
// answer questions from other chats from within chats"): on this Mac in its folder of answers, on a Mac named under macs over ssh,
// for a chat of a Mac that handed it over in this Mac's outbox for that Mac, which its next trip carries back. That chat answers its
// question as if pressed there (readAnswers). The question leaves this panel at once, and comes back if the answer could not be left
var leaveAnswer = function ($, chat, answer) { return __awaiter(_this, void 0, void 0, function () {
    var name, mac;
    return __generator(this, function (_a) {
        name = "".concat(answer.at, "-").concat(Math.random().toString(36).slice(2, 8));
        mac = chat.host ? macs.find(function (m) { return m === chat.host; }) : undefined;
        if (!chat.host)
            return [2 /*return*/, leaveHere($, "".concat(ANSWERS, "/").concat(chat.id), name, answer)];
        if (mac)
            return [2 /*return*/, runOn($, ssh(mac, answerDrop(chat.id, name)), { stdin: JSON.stringify(answer), timeoutMs: 15000 }).catch(function (err) { return ({ exitCode: -1, stderr: String(err) }); })];
        return [2 /*return*/, isKey(chat.host) && pushedFrom.has(chat.host) ? leaveHere($, "".concat(OUTBOX, "/").concat(chat.host), name, __assign(__assign({}, answer), { chat: chat.id })) : { exitCode: -1, stderr: 'that Mac is no longer named in config.json' }];
    });
}); };
var answerElsewhere = function ($, one, choice, isReply, files) { return __awaiter(_this, void 0, void 0, function () {
    var ask, said, chat, isHeld, key, mark, at, shown, r;
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                ask = one.ask;
                said = choice.trim();
                chat = one.chat;
                if (!ask || ask.refused || !(said || files.length) || !chat || !SAFE_CHAT.test(chat.id))
                    return [2 /*return*/];
                isHeld = !settles(ask, said, isReply);
                key = "".concat(one.id, ":").concat(ask.at);
                mark = isHeld ? "".concat(key, ":").concat((_b = (_a = ask.replied) === null || _a === void 0 ? void 0 : _a.at) !== null && _b !== void 0 ? _b : '', ":").concat(said) : key;
                if (answeredHere.has(key) || answeredHere.has(mark))
                    return [2 /*return*/];
                answeredHere.add(mark);
                if (isHeld)
                    actingOn.set(key, said);
                if (!isHeld && isBarOpen('answer', one.id) && (barOpen === null || barOpen === void 0 ? void 0 : barOpen.mark) === askMark(ask))
                    closeBarOf(one.id);
                return [4 /*yield*/, nowOf($)];
            case 1:
                at = _c.sent();
                shown = __spreadArray([said], files.map(function (path) { return "\uD83D\uDCCE ".concat(fileName(path)); }), true).filter(Boolean).join(' ');
                sentReplies.set(one.id, { text: shown, ask: ask.text, to: 'work', at: at, line: lineOf(one), isCard: true, isHeld: isHeld, askAt: ask.at });
                redraw($);
                return [4 /*yield*/, leaveAnswer($, chat, __assign({ card: chat.agent, choice: said, isReply: isReply, ask: ask.text, askAt: ask.at, at: at }, (files.length && !chat.host ? { files: files } : {})))];
            case 2:
                r = _c.sent();
                if (r.exitCode === 0)
                    return [2 /*return*/];
                answeredHere.delete(mark);
                actingOn.delete(key);
                sentReplies.set(one.id, { text: shown, ask: ask.text, to: 'lost', at: at, line: lineOf(one) });
                redraw($);
                return [4 /*yield*/, log($, "answer for the chat ".concat(chat.id).concat(chat.host ? " on ".concat(chat.host) : '', " not left: ").concat(r.stderr.trim().slice(0, 160)))];
            case 3:
                _c.sent();
                return [2 /*return*/];
        }
    });
}); };
// Answers other chats left for this one's tasks, each acted on as a press or a reply in this chat's own panel, then put away; what
// is put away unread, and why, is in answerFault. Anything running as the person can write such a file, as it can a message to a
// task: the tool guard keeps Claude's own tools from writing one (rules.tsx, MEMORY_OWN)
var answersActed = new Set();
var readAnswers = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, id, folder, all, _loop_5, _i, _a, entry;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                ranFrom = runFrom();
                _b.label = 1;
            case 1:
                _b.trys.push([1, , 10, 11]);
                return [4 /*yield*/, read($, me)];
            case 2:
                id = (_b.sent()).id;
                if (!id || !dir)
                    return [2 /*return*/];
                folder = "".concat(liveDir(), "/").concat(ANSWERS, "/").concat(id);
                return [4 /*yield*/, $.fs.list(folder).catch(function () { return []; })];
            case 3:
                all = (_b.sent()).filter(function (entry) { return entry.name.endsWith('.json'); }).sort(function (a, b) { return a.name.localeCompare(b.name); });
                _loop_5 = function (entry) {
                    var path, answer, _c, _d, now, card, _e, ask, acted, why;
                    return __generator(this, function (_f) {
                        switch (_f.label) {
                            case 0:
                                path = "".concat(folder, "/").concat(entry.name);
                                if (!(entry.size <= ANSWER_BYTES)) return [3 /*break*/, 2];
                                _d = answerOf;
                                return [4 /*yield*/, readOr($, path)];
                            case 1:
                                _c = _d.apply(void 0, [_f.sent()]);
                                return [3 /*break*/, 3];
                            case 2:
                                _c = undefined;
                                _f.label = 3;
                            case 3:
                                answer = _c;
                                return [4 /*yield*/, runOn($, ['rm', '-f', path]).catch(function () { return undefined; })];
                            case 4:
                                _f.sent();
                                return [4 /*yield*/, nowOf($)];
                            case 5:
                                now = _f.sent();
                                if (!answer) return [3 /*break*/, 7];
                                return [4 /*yield*/, ownCards($)];
                            case 6:
                                _e = (_f.sent()).find(function (one) { return one.id === answer.card && !one.parentId; });
                                return [3 /*break*/, 8];
                            case 7:
                                _e = undefined;
                                _f.label = 8;
                            case 8:
                                card = _e;
                                ask = card && answer ? asksOf(card).find(function (one) { return one.at === answer.askAt && one.text === answer.ask; }) : undefined;
                                acted = answer ? "".concat(answer.card, ":").concat(answer.askAt, ":").concat(answer.isReply, ":").concat(answer.choice) : '';
                                why = answerFault(answer, now, ask, answersActed.has(acted));
                                if (!(why || !card || !answer)) return [3 /*break*/, 10];
                                return [4 /*yield*/, log($, "an answer left in a file put away unread: ".concat(why))];
                            case 9:
                                _f.sent();
                                return [2 /*return*/, "continue"];
                            case 10:
                                answersActed.add(acted);
                                return [4 /*yield*/, answerAsk($, askView(card, ask), answer.choice, answer.isReply, answer.files, answer.files)];
                            case 11:
                                _f.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, _a = all.slice(0, ANSWERS_A_LOOK);
                _b.label = 4;
            case 4:
                if (!(_i < _a.length)) return [3 /*break*/, 7];
                entry = _a[_i];
                return [5 /*yield**/, _loop_5(entry)];
            case 5:
                _b.sent();
                _b.label = 6;
            case 6:
                _i++;
                return [3 /*break*/, 4];
            case 7:
                if (!wakes.length) return [3 /*break*/, 9];
                return [4 /*yield*/, $.prompt.submit({ text: WAITS_NOW, asUser: true }).catch(function (err) { return log($, "answer from another chat not sent: ".concat(String(err))); })];
            case 8:
                _b.sent();
                _b.label = 9;
            case 9: return [3 /*break*/, 11];
            case 10:
                runTo('readAnswers', ranFrom);
                return [7 /*endfinally*/];
            case 11: return [2 /*return*/];
        }
    });
}); };
