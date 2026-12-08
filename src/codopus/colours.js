"use strict";
// Task colours and links at the end. Config's Task colours (`taskColours`, on as shipped) puts each chat reply about a task in a
// box of that task's colour, headed by its name (a press opens its Details) and Reply (the box above the chat, to that task), and
// gives its card the same colour dot. Links at the end (`replyLinks`, on as shipped) ends each chat reply with the links it gave,
// each led by where it goes, and lists in a task's Details every link the chat gave about it. Which reply is about which task is
// read from the chat's own transcript (../../mods/codopus/hooks/colours.ts)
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WITHDRAWN_LINE = void 0;
// The two settings as this chat has them, read with the others (loadSettings)
var isColoured = true;
var isLinked = true;
var EMPTY_COLOURS = { tasks: {}, replies: {}, texts: {}, rows: {}, said: {} };
var colourIndex = EMPTY_COLOURS;
var colourBuilder;
var colourRunning;
var colourWanted = 'none';
var colourTimer;
var colourWritten = '';
var colourHex = function (slot) { var _a; return (_a = PALETTE[slot % PALETTE.length]) !== null && _a !== void 0 ? _a : PALETTE[0]; };
// The edge of a reply's box that passes on no result: grey, on a light and a dark chat alike
var QUIET_EDGE = '#80808070';
// Each card's colour, kept on the card (Todo.colour): the chat's own cards are given one as they are made, in the same change of
// the list (changeTodos), the one least used by the tasks started just before, so tasks seen together never share one (27 Nov: two
// working cards were both red). Cards made before this came in get theirs at the next change. The list as last given, by id
var cardSlots = new Map();
var withColours = function (list) {
    var own = list.filter(function (one) { return !one.parentId && !one.chat; });
    var fresh = slotsFor(own.map(function (one) { var _a; return ({ id: one.id, startedAt: (_a = one.begunAt) !== null && _a !== void 0 ? _a : one.startedAt, colour: one.colour }); }));
    var next = Object.keys(fresh).length ? list.map(function (one) { return (fresh[one.id] === undefined ? one : __assign(__assign({}, one), { colour: fresh[one.id] })); }) : list;
    for (var _i = 0, next_1 = next; _i < next_1.length; _i++) {
        var one = next_1[_i];
        if (one.colour !== undefined)
            cardSlots.set(one.id, one.colour);
    }
    return next;
};
// The colour of a task of this chat's: its card's, else the one its replies were given; none while colours are off
var taskColour = function (id) {
    var _a, _b;
    if (!isColoured)
        return undefined;
    var card = cardSlots.get(id);
    if (card !== undefined)
        return colourHex(card);
    var slot = (_b = (_a = colourIndex.tasks[id]) === null || _a === void 0 ? void 0 : _a.colour) !== null && _b !== void 0 ? _b : colourBuilder === null || colourBuilder === void 0 ? void 0 : colourBuilder.colours[id];
    return slot === undefined ? undefined : colourHex(slot);
};
// The links the chat's replies about a task gave, newest first; none while links are off
var taskLinks = function ($, id) {
    var _a, _b;
    if (!isLinked)
        return [];
    // Its Details reads the rows since at most every 10 seconds, so a link given since shows there
    colourSoon($, 10000, !isColoured);
    return (_b = (_a = colourIndex.tasks[id]) === null || _a === void 0 ? void 0 : _a.links) !== null && _b !== void 0 ? _b : [];
};
var isColourRead = function () { return isColoured || isLinked; };
// The results this chat was given to pass on, the newest last: a reply that passes one on, as it came, is about its task
// (`isPart`: a part of its result, handed in by a task still at work)
var givenResults = [];
var resultGiven = function (id, text, isPart) {
    if (isPart === void 0) { isPart = false; }
    givenResults.push({ id: id, text: text.slice(0, 20000), isPart: isPart });
    givenResults.splice(0, Math.max(0, givenResults.length - 30));
};
var BIT_RULE = /^[ \t]*-{3,}[ \t]*$/m;
// The tasks a drawn reply is about: the one whose result it passes on (given this load, or the end report a card keeps), else by
// its row id, else by its words (the desktop app names a reply by its message's id). `bits`: a reply that passes on several results
// at once, a line of dashes between them, as each stretch of it (28 Nov, the person, of two tasks' results in one box under the
// first one's name: "it's confusing because now it's one message in two bits")
var replyTasks = function ($, requestId, text) { return __awaiter(void 0, void 0, void 0, function () {
    var cards, finals, parts, bitOf, split, found, bits, whole;
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, read($, todos)];
            case 1:
                cards = (_c.sent()).filter(function (one) { return !one.parentId && !one.chat; });
                finals = __spreadArray(__spreadArray([], cards.filter(function (one) { return one.answer; }).map(function (one) { var _a; return ({ id: one.id, text: (_a = one.answer) !== null && _a !== void 0 ? _a : '' }); }), true), givenResults.filter(function (one) { return !one.isPart; }), true);
                parts = __spreadArray(__spreadArray([], cards.flatMap(function (one) { var _a; return ((_a = one.partsGiven) !== null && _a !== void 0 ? _a : []).map(function (part) { return ({ id: one.id, text: part }); }); }), true), givenResults.filter(function (one) { return one.isPart; }), true);
                bitOf = function (bit) {
                    var _a = [passedOn(bit, finals), passedOn(bit, parts)], last = _a[0], part = _a[1];
                    var id = [last, part].find(function (one) { return one && cards.some(function (card) { return card.id === one; }); });
                    return __assign(__assign({ text: bit }, (id ? { id: id } : {})), { isPart: Boolean(id) && id !== last });
                };
                split = joinBits(text.split(BIT_RULE).map(function (bit) { return bit.trim(); }).filter(Boolean).map(bitOf));
                found = split.filter(function (bit) { return bit.id; });
                bits = found.length && split.length > 1 ? split : [];
                whole = __spreadArray([bitOf(text)], found, true).find(function (bit) { return bit.id; });
                if (whole === null || whole === void 0 ? void 0 : whole.id) {
                    colourBuilder !== null && colourBuilder !== void 0 ? colourBuilder : (colourBuilder = new ColourBuilder());
                    colourBuilder.pick(whole.id);
                    return [2 /*return*/, { ids: [whole.id], cards: cards, isResult: true, isPart: whole.isPart, bits: bits }];
                }
                return [2 /*return*/, { ids: ((_b = (_a = colourIndex.replies[requestId]) !== null && _a !== void 0 ? _a : colourIndex.texts[colourTextHash(text)]) !== null && _b !== void 0 ? _b : []).filter(function (id) { return colourIndex.tasks[id]; }), cards: cards, isResult: false, isPart: false, bits: bits }];
        }
    });
}); };
// Result on a reply that passes on a task's result: the whole of it, of which the chat shows only the short result, in a tab of the
// panel (results-tab.tsx); its Details where none is kept yet
var openResultOf = function ($, id) { return __awaiter(void 0, void 0, void 0, function () {
    var kept;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, ownReports($).catch(function () { return []; })];
            case 1:
                kept = (_a.sent()).find(function (r) { return r.agent === id; });
                if (kept)
                    openReport($, kept.id);
                else
                    openWork($, id);
                return [2 /*return*/];
        }
    });
}); };
// The person's messages in the chat, the newest last, those sent while the chat was at work among them: the transcript keeps no row
// of those, so which task each went to is read from what the chat passed on (Builder.index). Kept as each is sent (chat.tsx), and
// read back from what they said in this chat once a load, from words/<chat>.said.md
var HEARD_KEPT = 40;
var personHeard = [];
var isHeardRead = false;
var heardSaid = function (text) {
    var words = personWords(text);
    if (words)
        personHeard = __spreadArray(__spreadArray([], personHeard, true), [words], false).slice(-HEARD_KEPT);
};
var readHeard = function ($) { return __awaiter(void 0, void 0, void 0, function () {
    var id, text, _a, kept;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (isHeardRead || !dir)
                    return [2 /*return*/];
                isHeardRead = true;
                return [4 /*yield*/, read($, me)];
            case 1:
                id = (_b.sent()).id;
                if (!id) return [3 /*break*/, 3];
                return [4 /*yield*/, readOr($, "".concat(dir, "/words/").concat(id, ".said.md"))];
            case 2:
                _a = _b.sent();
                return [3 /*break*/, 4];
            case 3:
                _a = '';
                _b.label = 4;
            case 4:
                text = _a;
                kept = text.slice(-60000).split(/^## \S+.*$/m).slice(1).map(function (one) { return personWords(one); }).filter(Boolean);
                personHeard = __spreadArray(__spreadArray([], kept, true), personHeard, true).slice(-HEARD_KEPT);
                return [2 /*return*/];
        }
    });
}); };
// What the person wrote to each of this chat's tasks on their cards, as the transcript reader takes it
// A button pressed on its question is no words of theirs: kept so before 0.2.411, it is told by the card's line for the press
// ("Release it — to: the question"), and left out
var isPressWords = function (one, text) { return one.entries.some(function (entry) { return entry.kind === 'steer' && entry.text.startsWith("".concat(text, " \u2014 to: ")); }); };
var cardWords = function (list) { return list.flatMap(function (one) { var _a; return (one.parentId || one.chat ? [] : ((_a = one.written) !== null && _a !== void 0 ? _a : []).filter(function (w) { return !isPressWords(one, w.text); }).map(function (w) { return (__assign({ id: one.id }, w)); })); }); };
// A message written on a card is kept with where the transcript stands as it goes, read to its end first, so a reply that comes
// after it, and only such a reply, quotes it (27 Nov: a result quoted a chat message of the day's, not what was written on its card)
var WRITTEN_KEPT = 6;
var writtenOnCard = function ($, id, text) { return __awaiter(void 0, void 0, void 0, function () {
    var at;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!isColoured || !text.trim())
                    return [2 /*return*/];
                return [4 /*yield*/, colourBuild($, false)];
            case 1:
                _a.sent();
                at = colourBuilder === null || colourBuilder === void 0 ? void 0 : colourBuilder.stamp();
                if (!at)
                    return [2 /*return*/];
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { var _a; return (one.id === id ? __assign(__assign({}, one), { written: __spreadArray(__spreadArray([], ((_a = one.written) !== null && _a !== void 0 ? _a : []), true), [__assign({ text: text.trim() }, at)], false).slice(-WRITTEN_KEPT) }) : one); }); })];
            case 2:
                _a.sent();
                return [4 /*yield*/, colourBuild($, false)];
            case 3:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// One pass: reads the rows not yet read (every row the first time) and keeps what it found, redrawing when that changed
var colourPass = function ($, isWhole) { return __awaiter(void 0, void 0, void 0, function () {
    var every, rows, builder, fresh, value, _a, _b, _c, json;
    var _d;
    var _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0: return [4 /*yield*/, $.session.messages().catch(function () { return []; })];
            case 1:
                every = _f.sent();
                rows = Array.isArray(every) ? every : [];
                builder = colourBuilder;
                // Read afresh the first time, when asked, and when the transcript is shorter than what was read (a compaction)
                if (!builder || isWhole || rows.length < builder.read)
                    builder = new ColourBuilder((_e = builder === null || builder === void 0 ? void 0 : builder.colours) !== null && _e !== void 0 ? _e : {});
                fresh = rows.slice(builder.read);
                colourBuilder = builder;
                builder.ingest(fresh);
                return [4 /*yield*/, readHeard($).catch(function (err) { return log($, "messages said not read back: ".concat(String(err))); })];
            case 2:
                _f.sent();
                _b = (_a = builder).index;
                _d = {};
                _c = cardWords;
                return [4 /*yield*/, read($, todos)];
            case 3:
                value = _b.apply(_a, [(_d.cards = _c.apply(void 0, [_f.sent()]), _d.heard = personHeard, _d)]);
                json = JSON.stringify(value);
                if (json === colourWritten)
                    return [2 /*return*/];
                colourWritten = json;
                colourIndex = value;
                redraw($);
                return [2 /*return*/];
        }
    });
}); };
// Passes run one at a time; a call while one runs asks for one more after it
var colourBuild = function ($, isWhole) {
    if (!isColourRead())
        return Promise.resolve();
    if (colourRunning) {
        colourWanted = isWhole || colourWanted === 'all' ? 'all' : 'more';
        return colourRunning;
    }
    colourRunning = (function () { return __awaiter(void 0, void 0, void 0, function () {
        var next;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    next = isWhole ? 'all' : 'more';
                    _a.label = 1;
                case 1:
                    if (!(next !== 'none')) return [3 /*break*/, 3];
                    colourWanted = 'none';
                    return [4 /*yield*/, colourPass($, next === 'all')];
                case 2:
                    _a.sent();
                    next = colourWanted;
                    return [3 /*break*/, 1];
                case 3: return [2 /*return*/];
            }
        });
    }); })()
        .catch(function (err) { return log($, "replies not sorted by task: ".concat(String(err))); })
        .finally(function () {
        colourRunning = undefined;
    });
    return colourRunning;
};
// A pass soon, asked by a drawing that may show what the last pass did not read: a reply it knows nothing of, a task's Details. At
// most one waits, and none starts within `gap` of the last, so a tab drawn every second reads the transcript only now and then.
// (Not on each new row: Claude Code's hook for that runs on every row of every task, and held each of them up.)
// Each pass is given the whole chat, copied to this code: once COLOUR_LONG rows are read none starts within COLOUR_GAP of the last
// (a reply as it is written is a new text at every drawing), and the last one asked still gets its pass when that is over. An ask
// that knows of no new row (`isNew` false: Details while colours are on, where each new reply asks for itself) reads once in
// COLOUR_IDLE at most
var COLOUR_LONG = 400;
var COLOUR_GAP = 3000;
var COLOUR_IDLE = 60000;
var colourPassAt = 0;
var colourNews = 0;
var colourRead = 0;
var colourGap = Infinity;
var colourAsked = new Set();
var colourSoon = function ($, gap, isNew) {
    if (gap === void 0) { gap = 400; }
    if (isNew === void 0) { isNew = true; }
    if (!isColourRead())
        return;
    if (isNew)
        colourNews += 1;
    colourGap = Math.min(colourGap, gap);
    if (colourTimer)
        return;
    var look = function (wait) {
        colourTimer = $.clock.after(wait, function () {
            colourTimer = undefined;
            void $.clock.now().then(function (now) {
                var _a;
                var _b;
                var isFresh = colourNews !== colourRead;
                var least = Math.max(colourGap, isFresh ? (((_b = colourBuilder === null || colourBuilder === void 0 ? void 0 : colourBuilder.read) !== null && _b !== void 0 ? _b : 0) > COLOUR_LONG ? COLOUR_GAP : 0) : COLOUR_IDLE);
                var since = now - colourPassAt;
                if (since >= 0 && since < least)
                    return isFresh && least <= COLOUR_GAP && !colourTimer ? look(least - since) : void (colourGap = Infinity);
                _a = [now, colourNews, Infinity], colourPassAt = _a[0], colourRead = _a[1], colourGap = _a[2];
                return colourBuild($, false);
            });
        });
    };
    look(400);
};
// Reply on a reply's box opens the box above the chat, to that task: its answer box while it asks something, else the box Message
// opens on its card, else the box that continues from its result. Only the terminal, whose bar has no box, opens its Details
var replyToTask = function ($, id, surface) { return __awaiter(void 0, void 0, void 0, function () {
    var one, kept;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (surface === 'terminal')
                    return [2 /*return*/, openWork($, id)];
                return [4 /*yield*/, read($, todos)];
            case 1:
                one = (_a.sent()).find(function (card) { return card.id === id; });
                if ((one === null || one === void 0 ? void 0 : one.ask) && needsPerson(one))
                    return [2 /*return*/, openBar($, { kind: 'answer', id: id, one: one }, surface)];
                if (one && canChange(one))
                    return [2 /*return*/, openBar($, { kind: 'change', id: id }, surface)];
                return [4 /*yield*/, ownReports($)];
            case 2:
                kept = (_a.sent()).find(function (r) { return r.agent === id; });
                if (kept)
                    return [2 /*return*/, openBar($, { kind: 'continue', id: kept.id }, surface)];
                openWork($, id);
                return [2 /*return*/];
        }
    });
}); };
// What you wrote to a task, quoted small under its name in each reply about it, so you remember what you asked: about three lines
// (its first three, at most QUOTE_CHARS, as small letters run about 80 to a line in a narrow chat), and View more for the rest. A box of
// three rows would hold four lines of small letters: rows are the body text's. Its press is kept for the reply it was made on
var quotesOpen = new Set();
var QUOTE_LINES = 3;
var QUOTE_CHARS = 240;
var quoteShort = function (words) { return cut(words.split('\n').slice(0, QUOTE_LINES).join('\n'), QUOTE_CHARS); };
var quoteOf = function ($, ui, key, words) {
    var short = quoteShort(words);
    var isLong = short !== words;
    var isOpen = quotesOpen.has(key);
    return (<ui.Box key={"quote-".concat(key)} flexDirection="column">
      <ui.Text key="quote-words" size="footnote" dimColor wrap="wrap">{"\u201C".concat(isLong && !isOpen ? "".concat(short.replace(/\s*…$/, ''), "\u2026") : words, "\u201D")}</ui.Text>
      {isLong ? (<ui.Button key={"quote-more-".concat(key, "-").concat(presses)} label={isOpen ? 'View less' : 'View more'} plain dimColor onPress={function () {
                presses += 1;
                if (isOpen)
                    quotesOpen.delete(key);
                else
                    quotesOpen.add(key);
                redraw($);
            }}/>) : null}
    </ui.Box>);
};
// A list of links, one a line, each led by where it goes
// (a page served on this computer is named as this computer is: This PC on Windows)
var linkList = function (links) { return links.map(function (link) { return "- **".concat(link.kind === 'This Mac' ? "T".concat(thisMac().slice(1)) : link.kind, "** \u00B7 [").concat(link.label.replace(/[[\]]/g, ''), "](").concat(link.url, ")"); }).join('\n'); };
// What waits for the person on a card and is answered with a button: its questions and permissions, never a password, a key or
// the disk
var pressNeeds = function ($, card, surface, now) {
    return needsOf($, asPressed(card), surface, now).filter(function (need) { return (need.kind === 'permission' || need.kind === 'question') && !need.isActing && need.buttons.some(function (button) { return !button.isOpener; }); });
};
// Said in the chat already, by Codopus or the chat, each by its block and when it was asked: said once
var waitsSaid = new Set();
// One asked longer ago than this is no news: after an update of the mod, what has waited for hours is not said again
var WAITS_FRESH = 15 * 60000;
// The line for each card of this chat's that asks the person something not yet said in the chat, for a turn only a paused
// task's notice started (work.tsx); nothing when there is none
var waitsUnsaid = function ($, now) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, read($, todos)];
            case 1: return [2 /*return*/, (_a.sent())
                    .filter(function (one) { return !one.parentId && !one.chat; })
                    .map(function (card) { return ({ card: card, needs: pressNeeds($, card, '', now) }); })
                    .filter(function (_a) {
                    var needs = _a.needs;
                    return needs.some(function (need) { return !waitsSaid.has("".concat(need.id, ":").concat(need.at)) && now - need.at < WAITS_FRESH; });
                })
                // (`pictures`: those of the questions said now, as their tasks gave them, which the same turn shows first: work.tsx)
            ];
        }
    });
}); };
// (`pictures`: those of the questions said now, as their tasks gave them, which the same turn shows first: work.tsx)
var waitsToSay = function ($) { return __awaiter(void 0, void 0, void 0, function () {
    var now, lines, pictures, _i, _a, _b, card, needs, fresh, _c, needs_1, need, _loop_1, _d, _e, ask;
    var _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                now = _g.sent();
                lines = [];
                pictures = [];
                _i = 0;
                return [4 /*yield*/, waitsUnsaid($, now)];
            case 2:
                _a = _g.sent();
                _g.label = 3;
            case 3:
                if (!(_i < _a.length)) return [3 /*break*/, 5];
                _b = _a[_i], card = _b.card, needs = _b.needs;
                fresh = needs.filter(function (need) { return !waitsSaid.has("".concat(need.id, ":").concat(need.at)); });
                for (_c = 0, needs_1 = needs; _c < needs_1.length; _c++) {
                    need = needs_1[_c];
                    waitsSaid.add("".concat(need.id, ":").concat(need.at));
                }
                lines.push(WAITS_LINE(titleOf(card)));
                _loop_1 = function (ask) {
                    if (fresh.some(function (need) { return isAnswerTo(need, ask); }))
                        pictures.push.apply(pictures, ((_f = ask.pictures) !== null && _f !== void 0 ? _f : []));
                };
                for (_d = 0, _e = asksOf(card); _d < _e.length; _d++) {
                    ask = _e[_d];
                    _loop_1(ask);
                }
                _g.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 3];
            case 5:
                if (!lines.length) return [3 /*break*/, 7];
                return [4 /*yield*/, log($, "said in the chat, with no model asked, what waits for ".concat(who(), ": ").concat(lines.length === 1 ? 'one card' : "".concat(lines.length, " cards")))];
            case 6:
                _g.sent();
                _g.label = 7;
            case 7: return [2 /*return*/, { text: __spreadArray([], new Set(lines), true).join('\n\n'), pictures: __spreadArray([], new Set(pictures), true) }];
        }
    });
}); };
// A card whose questions the chat showed already, each as it was asked: a result of its says none of them again
var isWaitSaid = function ($, card) { return __awaiter(void 0, void 0, void 0, function () {
    var needs, _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _a = pressNeeds;
                _b = [$, card, ''];
                return [4 /*yield*/, nowOf($)];
            case 1:
                needs = _a.apply(void 0, _b.concat([_c.sent()]));
                return [2 /*return*/, needs.length > 0 && needs.every(function (need) { return waitsSaid.has("".concat(need.id, ":").concat(need.at)); })];
        }
    });
}); };
// The cards whose lines a reply Codopus gives itself holds: said now, so no later line says them again
var waitsSaidIn = function ($, text) { return __awaiter(void 0, void 0, void 0, function () {
    var now, titles, _i, _a, card, _b, _c, need;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                now = _d.sent();
                titles = new Set(text.split('\n').map(function (line) { var _a; return (_a = WAITS_TITLE.exec(line.trim())) === null || _a === void 0 ? void 0 : _a[1]; }));
                _i = 0;
                return [4 /*yield*/, read($, todos)];
            case 2:
                _a = (_d.sent()).filter(function (one) { return !one.parentId && !one.chat && titles.has(titleOf(one)); });
                _d.label = 3;
            case 3:
                if (!(_i < _a.length)) return [3 /*break*/, 5];
                card = _a[_i];
                for (_b = 0, _c = pressNeeds($, card, '', now); _b < _c.length; _b++) {
                    need = _c[_b];
                    waitsSaid.add("".concat(need.id, ":").concat(need.at));
                }
                _d.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 3];
            case 5: return [2 /*return*/];
        }
    });
}); };
// A question as it goes on its card is said in the chat at once: Codopus submits a line of its own (WAITS_NOW), whose turn is
// answered with no model by the lines above (chat.tsx, work.tsx), so the question stands in the chat with its buttons as soon as
// the chat is idle, without the task pausing first or the chat's model passing it on. Off the call that asked, as a prompt is
// refused from inside a tool's hook; one line at a time, and none when a notice's turn said it first
// (sent to be read bare: the engine's frame around a plugin's prompt tells the model to address it)
// A result whose notice has not come moments after its task's turn ended is given the same way (RESULT_NOW), with the results under
// the line, as the mod's own hook on a message never sees it: a turn of nothing else says short ones with no model (chat.tsx,
// turn.start), any other goes to the chat's model. Marked given only as a turn carries the line; each line on its way, with them
var resultsOnWay = new Map();
var linesHeld = function () { return new Set(__spreadArray([], resultsOnWay.values(), true).flatMap(function (one) { return one.ids; })); };
var resultsSending = Promise.resolve();
var resultSoon = function ($) {
    return $.clock.after(RESULT_WAIT, function () {
        resultsSending = resultsSending.then(function () { return __awaiter(void 0, void 0, void 0, function () {
            var handed, line;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, resultsUnsaid($)];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, reportsFor($, undefined, true)];
                    case 2:
                        handed = _a.sent();
                        if (!handed.texts.length)
                            return [2 /*return*/];
                        line = "".concat(RESULT_NOW, "\n\n").concat(handed.texts.join('\n\n'));
                        resultsOnWay.set(line, { ids: handed.ids, plain: handed.plain });
                        return [4 /*yield*/, $.prompt.submit({ text: line, asUser: true }).catch(function (err) { return (resultsOnWay.delete(line), Promise.reject(err)); })];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, log($, "sent the chat a line of its own with the result".concat(handed.ids.length === 1 ? '' : 's', " of ").concat(handed.ids.join(', ')))];
                    case 4:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); }).catch(function (err) { return log($, "result not given to the chat: ".concat(String(err))); });
    });
};
var waitsDue = false;
var waitsSoon = function ($) {
    if (waitsDue)
        return;
    waitsDue = true;
    $.clock.after(50, function () {
        return void (function () { return __awaiter(void 0, void 0, void 0, function () {
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _a = waitsUnsaid;
                        _b = [$];
                        return [4 /*yield*/, nowOf($)];
                    case 1: return [4 /*yield*/, _a.apply(void 0, _b.concat([_c.sent()]))];
                    case 2:
                        if (!(_c.sent()).length) return [3 /*break*/, 4];
                        return [4 /*yield*/, $.prompt.submit({ text: WAITS_NOW, asUser: true })];
                    case 3:
                        _c.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        waitsDue = false;
                        _c.label = 5;
                    case 5: return [2 /*return*/];
                }
            });
        }); })().catch(function () { return (waitsDue = false); });
    });
};
// What each such line of the chat showed, by its reply and its card: the questions it was drawn with, each with what the person
// answered once that is known, so the line keeps saying both after the question is gone from its card, through a reload too
// (WaitShown, hooks/answered.tsx)
var waitsKept = atom({ plugin: 'codopus', key: 'waitsShown' }, {}, { shape: 'waits-shown-1' });
var WAITS_KEPT = 300;
var waitsShown;
var waitsShownNow = function ($) { return __awaiter(void 0, void 0, void 0, function () { var _a, _b, _c, _d; var _e; return __generator(this, function (_f) {
    switch (_f.label) {
        case 0:
            if (!(waitsShown !== null && waitsShown !== void 0)) return [3 /*break*/, 1];
            _a = waitsShown;
            return [3 /*break*/, 3];
        case 1:
            _b = Map.bind;
            _d = (_c = Object).entries;
            return [4 /*yield*/, read($, waitsKept).catch(function () { return ({}); })];
        case 2:
            _a = (waitsShown = new (_b.apply(Map, [void 0, _d.apply(_c, [((_e = (_f.sent())) !== null && _e !== void 0 ? _e : {})]).filter(function (_a) {
                    var list = _a[1];
                    return Array.isArray(list);
                })]))());
            _f.label = 3;
        case 3: return [2 /*return*/, (_a)];
    }
}); }); };
var keepWaitsShown = function ($, key, list) {
    var shown = waitsShown !== null && waitsShown !== void 0 ? waitsShown : (waitsShown = new Map());
    shown.delete(key);
    shown.set(key, list);
    for (var _i = 0, _a = __spreadArray([], shown.keys(), true).slice(0, Math.max(0, shown.size - WAITS_KEPT)); _i < _a.length; _i++) {
        var old = _a[_i];
        shown.delete(old);
    }
    // (written just after: this is called while the line is drawn, when Claude's engine refuses every write)
    $.clock.after(0, function () { return void update($, waitsKept, function () { return Object.fromEntries(waitsShown !== null && waitsShown !== void 0 ? waitsShown : shown); }).catch(function (err) { return log($, "what the chat showed of a question not kept: ".concat(String(err))); }); });
};
// What the person answered to a question a line of the chat showed, as its grey line: from the card, which keeps its answered
// questions, else from the press just made on that card (a permission's, or an answer still on its way); nothing when not known
exports.WITHDRAWN_LINE = '✓ Withdrawn by the task · no answer needed';
var waitAnswer = function (card, item, now) {
    var _a;
    var was = item.isAsk ? (_a = card.answered) === null || _a === void 0 ? void 0 : _a.find(function (one) { return isAnswerTo(one, item); }) : undefined;
    if (was)
        return { line: answeredLine(was.said, was.isPress), isKept: true };
    var sent = sentReplies.get(card.id);
    if (!sent || now - sent.at > ANSWER_SHOWN)
        return undefined;
    if (item.isAsk)
        return sent.ask === item.text && !['pressed', 'failed', 'lost'].includes(sent.to) ? { line: answeredLine(sent.text, sent.isPress), isKept: false } : undefined;
    return sent.to === 'pressed' ? { line: "\u2713 ".concat(sent.whole || "You pressed \u201C".concat(sent.text, "\u201D")), isKept: true } : undefined;
};
var waitsDrawn = function (ui, blocks, isInBox) {
    if (isInBox === void 0) { isInBox = false; }
    return blocks.map(function (one) { return (<ui.Box key={one.key} flexDirection="column" gap={1}>
      {isInBox ? null : one.head}
      {one.body}
    </ui.Box>); });
};
// A reply that holds such a line: each is taken out of its words and drawn under them as its card's question with its buttons,
// the very block its card has; once that is answered the question stays, quiet, with what the person answered in one grey line
// under it (memory.tsx draws the two). Each line keeps the questions it was first drawn with: a later question of the same card
// has a line of its own. Nothing for a reply with no such line
var waitsIn = function ($, e, ui) { return __awaiter(void 0, void 0, void 0, function () {
    var lines, cards, now, Box, Button, Text, blocks, held, _loop_2, _i, lines_1, line;
    var _a, _b, _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                lines = e.props.text.split('\n');
                if (!dir || isOff || !lines.some(function (line) { return WAITS_TITLE.test(line.trim()); }))
                    return [2 /*return*/, undefined];
                return [4 /*yield*/, read($, todos)];
            case 1:
                cards = (_f.sent()).filter(function (one) { return !one.parentId && !one.chat; });
                return [4 /*yield*/, nowOf($)];
            case 2:
                now = _f.sent();
                Box = ui.Box, Button = ui.Button, Text = ui.Text;
                blocks = [];
                held = [];
                _loop_2 = function (line) {
                    var title, named_1, card, needs, n, shownKey, last, shown, _loop_3, _g, needs_2, need, drawn_1, _h, _j, _k, _l;
                    return __generator(this, function (_m) {
                        switch (_m.label) {
                            case 0:
                                title = (_a = WAITS_TITLE.exec(line.trim())) === null || _a === void 0 ? void 0 : _a[1];
                                named_1 = title === undefined ? [] : cards.filter(function (one) { return titleOf(one) === title; });
                                card = (_b = named_1.find(function (one) { return pressNeeds($, one, e.surface, now).length; })) !== null && _b !== void 0 ? _b : named_1.at(-1);
                                if (title === undefined || !card) {
                                    held.push(line);
                                    return [2 /*return*/, "continue"];
                                }
                                needs = pressNeeds($, card, e.surface, now);
                                n = blocks.length;
                                shownKey = "".concat(e.requestId, "|").concat(card.id);
                                last = (_c = card.answered) === null || _c === void 0 ? void 0 : _c.at(-1);
                                return [4 /*yield*/, waitsShownNow($)];
                            case 1:
                                shown = (_d = (_m.sent()).get(shownKey)) !== null && _d !== void 0 ? _d : (needs.length ? needs.map(function (need) { return (__assign({ at: need.at, kind: need.kind, text: need.text }, (need.id.startsWith('ask-') ? { isAsk: true } : {}))); }) : last ? [{ at: last.at, kind: last.isPermission ? 'permission' : 'question', text: last.text, isAsk: true }] : []);
                                _loop_3 = function (need) {
                                    if (shown.some(function (item) { return isAnswerTo(need, item); }))
                                        waitsSaid.add("".concat(need.id, ":").concat(need.at));
                                };
                                // Said in the chat are the questions this line shows, never a newer one of its card: an older line drawn again took the
                                // question asked since as said, which then never came into the chat (4 Dec, the person: "This question didn't appear in the
                                // main chat")
                                for (_g = 0, needs_2 = needs; _g < needs_2.length; _g++) {
                                    need = needs_2[_g];
                                    _loop_3(need);
                                }
                                drawn_1 = shown.map(function (item, i) {
                                    var _a, _b;
                                    var open = needs.find(function (need) { return isAnswerTo(need, item); });
                                    // (whole, as in its Details: the chat has the room, and a question cut short there said the rest was elsewhere; 4 Dec, the
                                    // person: "so the rest is in details is super annoying just show the whole thing")
                                    if (open)
                                        return { item: item, node: needBlock($, ui, open, { isWhole: true, surface: e.surface }) };
                                    var answer = waitAnswer(card, item, now);
                                    // A task's own question that is neither open nor kept as answered was withdrawn by the task: it never reads "Answered"
                                    var said = (_b = (_a = answer === null || answer === void 0 ? void 0 : answer.line) !== null && _a !== void 0 ? _a : item.said) !== null && _b !== void 0 ? _b : (item.isAsk ? exports.WITHDRAWN_LINE : '✓ Answered');
                                    return {
                                        item: (answer === null || answer === void 0 ? void 0 : answer.isKept) && item.said !== answer.line ? __assign(__assign({}, item), { said: answer.line }) : item,
                                        node: answeredBlock(ui, "waits-answered-".concat(n, "-").concat(i), NEED_LABEL[item.kind], item.text, said),
                                    };
                                });
                                _h = shown.length;
                                if (!_h) return [3 /*break*/, 3];
                                _j = JSON.stringify(drawn_1.map(function (one) { return one.item; }));
                                _l = (_k = JSON).stringify;
                                return [4 /*yield*/, waitsShownNow($)];
                            case 2:
                                _h = _j !== _l.apply(_k, [(_m.sent()).get(shownKey)]);
                                _m.label = 3;
                            case 3:
                                if (_h)
                                    keepWaitsShown($, shownKey, drawn_1.map(function (one) { return one.item; }));
                                blocks.push({
                                    id: card.id,
                                    key: "waits-".concat(n),
                                    head: (<Box key="waits-head" flexDirection="row">
          <Text color={(_e = taskColour(card.id)) !== null && _e !== void 0 ? _e : NEEDS}>● </Text>
          <Button key={"waits-open-".concat(card.id, "-").concat(presses)} plain hover={{ scope: "waits-open-".concat(n, "-").concat(card.id), underline: true }} onPress={function () { return openWork($, card.id); }}>
            <Text bold>{cut(title, 60)}</Text>
          </Button>
        </Box>),
                                    body: drawn_1.length ? drawn_1.map(function (one) { return one.node; }) : [<Text key={"waits-done-".concat(n)} dimColor>✓ Answered</Text>],
                                });
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, lines_1 = lines;
                _f.label = 3;
            case 3:
                if (!(_i < lines_1.length)) return [3 /*break*/, 6];
                line = lines_1[_i];
                return [5 /*yield**/, _loop_2(line)];
            case 4:
                _f.sent();
                _f.label = 5;
            case 5:
                _i++;
                return [3 /*break*/, 3];
            case 6: return [2 /*return*/, blocks.length ? { rest: held.join('\n').trim(), blocks: blocks } : undefined];
        }
    });
}); };
// A chat reply as drawn, with its task's box around it while colours are on and its links at its end while links are on
// (`waits`: the questions the reply's waiting lines stood for, each in the box of its own task's reply, else under it)
var withTaskBox = function ($_1, e_1, reply_1, ui_1) {
    var args_1 = [];
    for (var _i = 4; _i < arguments.length; _i++) {
        args_1[_i - 4] = arguments[_i];
    }
    return __awaiter(void 0, __spreadArray([$_1, e_1, reply_1, ui_1], args_1, true), void 0, function ($, e, reply, ui, waits) {
        var given, _a, ids, cards, isResult, isPart, bits, _b, hash, first, Box, Button, Markdown, Text, boxed, inBox, under, links, colourOfTask, titleOfTask, edgeOf, stateOf, headOf, quoteOn, kept, glanceBox, pressesOf, bitBoxes, _c, kind, isMore, glanced, _d, box;
        var _e, _f, _g;
        if (waits === void 0) { waits = []; }
        return __generator(this, function (_h) {
            switch (_h.label) {
                case 0:
                    if (e.props.isSummary || e.props.text.trim() === NO_ANSWER)
                        return [2 /*return*/, reply];
                    given = isLinked ? replyLinksIn(e.props.text) : [];
                    if (!isColoured) return [3 /*break*/, 2];
                    return [4 /*yield*/, replyTasks($, e.requestId, e.props.text)];
                case 1:
                    _b = _h.sent();
                    return [3 /*break*/, 3];
                case 2:
                    _b = { ids: [], cards: [], isResult: false, isPart: false, bits: [] };
                    _h.label = 3;
                case 3:
                    _a = _b, ids = _a.ids, cards = _a.cards, isResult = _a.isResult, isPart = _a.isPart, bits = _a.bits;
                    hash = colourTextHash(e.props.text);
                    if (isColoured && !colourIndex.texts[hash] && colourIndex.rows[hash] === undefined && !colourAsked.has(hash))
                        (colourAsked.add(hash), colourSoon($));
                    first = ids[0];
                    Box = ui.Box, Button = ui.Button, Markdown = ui.Markdown, Text = ui.Text;
                    boxed = new Set(bits.length ? bits.map(function (bit) { var _a; return (_a = bit.id) !== null && _a !== void 0 ? _a : ''; }) : ids);
                    inBox = function (id) { return waits.filter(function (one) { return one.id === id; }); };
                    under = waitsDrawn(ui, waits.filter(function (one) { return !boxed.has(one.id); }));
                    if (!first && !given.length)
                        return [2 /*return*/, under.length ? <Box key={"waits-under-".concat(mark(e.requestId))} flexDirection="column" gap={1}>{reply}{under}</Box> : reply];
                    links = given.length ? (<Box key="reply-links" flexDirection="column">
      <Text dimColor>Links</Text>
      <Markdown text={linkList(given)}/>
    </Box>) : null;
                    colourOfTask = function (id) { var _a, _b, _c, _d; return (_a = taskColour(id)) !== null && _a !== void 0 ? _a : colourHex((_d = (_c = (_b = colourIndex.tasks[id]) === null || _b === void 0 ? void 0 : _b.colour) !== null && _c !== void 0 ? _c : colourBuilder === null || colourBuilder === void 0 ? void 0 : colourBuilder.colours[id]) !== null && _d !== void 0 ? _d : 0); };
                    titleOfTask = function (id) {
                        var _a, _b;
                        return (_b = (_a = colourIndex.tasks[id]) === null || _a === void 0 ? void 0 : _a.title) !== null && _b !== void 0 ? _b : (function () {
                            var card = cards.find(function (one) { return one.id === id; });
                            return card ? titleOf(card) : 'Task';
                        })();
                    };
                    if (!first)
                        return [2 /*return*/, (<Box key={"linked-".concat(mark(e.requestId))} flexDirection="column" gap={1}>
        {reply}
        {under}
        {links}
      </Box>)
                            // Colour is a card's own, never the task's, which is only the dot before its name, as on its card (28 Nov, the person: "colors
                            // kinda make it confusing maybe only for important bits of text?"; twelve colours of box told nothing of what a reply was)
                            // The edge is its task's card's colour, as it stands now: purple at work, amber while it waits for the person, blue delivered,
                            // green once marked done, red failed, orange interrupted, grey stopped; with no card, a result's blue, a part's purple, else grey
                            // (28 Nov, the person: "I've marked one of them as done, and it's still blue in the chat", then "Purple if it's in progress,
                            // Blue if it's delivered, Yellow if it needs you, Green if it's completed ... just make it consistent")
                        ];
                    edgeOf = function (kind, id) {
                        var _a;
                        var card = cards.find(function (one) { return one.id === id; });
                        return (_a = (card ? stageColor(stageOf(cards, card)) : kind === 'result' ? DELIVERED : kind === 'part' ? LIVE : undefined)) !== null && _a !== void 0 ? _a : QUIET_EDGE;
                    };
                    stateOf = function (id, kind, tag) { return (kind === 'result' ? <Text key={"task-state-".concat(tag).concat(id)} dimColor>✓ Finished</Text> : null); };
                    headOf = function (id, kind, tag) {
                        if (tag === void 0) { tag = ''; }
                        return (<Box key={"task-".concat(tag).concat(id)} flexDirection="row" flexWrap="wrap" columnGap={2}>
      {/* The dot outside the button, as the app draws a button's words in its own colour */}
      <Box key={"task-name-".concat(id)} flexDirection="row">
        <Text color={colourOfTask(id)}>● </Text>
        <Button key={"task-open-".concat(tag).concat(id, "-").concat(presses)} plain hover={{ scope: "task-open-".concat(tag).concat(id), underline: true }} onPress={function () { return openWork($, id); }}>
          <Text bold>{cut(titleOfTask(id), 60)}</Text>
        </Button>
      </Box>
      {stateOf(id, kind, tag)}
      {kind === 'other' ? null : <Button key={"task-result-".concat(tag).concat(id, "-").concat(presses)} label="Result" plain hover={{ scope: "task-result-".concat(tag).concat(id), underline: true }} onPress={function () { return void openResultOf($, id).catch(function (err) { return log($, "result not opened: ".concat(String(err))); }); }}/>}
      {kind === 'result' ? null : <Button key={"task-reply-".concat(tag).concat(id, "-").concat(presses)} label="Reply" plain dimColor hover={{ scope: "task-reply-".concat(tag).concat(id), underline: true }} onPress={function (press) { return void replyToTask($, id, press.surface).catch(function (err) { return log($, "reply box not opened: ".concat(String(err))); }); }}/>}
    </Box>);
                    };
                    quoteOn = function (id, tag) {
                        var _a, _b, _c, _d;
                        if (tag === void 0) { tag = ''; }
                        var row = (_a = colourIndex.rows[e.requestId]) !== null && _a !== void 0 ? _a : colourIndex.rows[hash];
                        var words = ((_d = (_b = quoteFor(colourIndex, id, row)) !== null && _b !== void 0 ? _b : (_c = cards.find(function (one) { return one.id === id; })) === null || _c === void 0 ? void 0 : _c.words) !== null && _d !== void 0 ? _d : '').trim();
                        return words ? quoteOf($, ui, "".concat(mark(e.requestId), "-").concat(tag).concat(id), words) : null;
                    };
                    return [4 /*yield*/, ownReports($).catch(function () { return []; })];
                case 4:
                    kept = (_h.sent()).filter(function (r) { return ids.includes(r.agent) || bits.some(function (bit) { return bit.id === r.agent; }); });
                    glanceBox = function (id, said, tag, isPictured) { return __awaiter(void 0, void 0, void 0, function () {
                        var g, card, r, pic, _a, rest, onAsk, key;
                        var _b, _c, _d;
                        return __generator(this, function (_e) {
                            switch (_e.label) {
                                case 0:
                                    g = glanceOf(said);
                                    if (!g)
                                        return [2 /*return*/, null];
                                    card = cards.find(function (one) { return one.id === id; });
                                    r = kept.find(function (one) { return one.agent === id; });
                                    if (!(isPictured && 'Svg' in ui)) return [3 /*break*/, 2];
                                    return [4 /*yield*/, glancePic($, g, r)];
                                case 1:
                                    _a = _e.sent();
                                    return [3 /*break*/, 3];
                                case 2:
                                    _a = undefined;
                                    _e.label = 3;
                                case 3:
                                    pic = _a;
                                    rest = glanceRest(g, g.rest || ((card === null || card === void 0 ? void 0 : card.answer) ? ((_c = (_b = glanceOf(card.answer)) === null || _b === void 0 ? void 0 : _b.rest) !== null && _c !== void 0 ? _c : '') : ''));
                                    onAsk = function (surface) { return void replyToTask($, id, surface).catch(function (err) { return log($, "reply box not opened: ".concat(String(err))); }); };
                                    key = "".concat(mark(e.requestId), "-").concat(tag).concat(id);
                                    return [2 /*return*/, glanceDrawn(ui, key, g, pic, glanceActs($, g, key, id, card, (_d = card === null || card === void 0 ? void 0 : card.made) !== null && _d !== void 0 ? _d : r === null || r === void 0 ? void 0 : r.made, onAsk, r === null || r === void 0 ? void 0 : r.id, rest ? <Markdown key="glance-rest" text={rest}/> : undefined), String(presses), thisMac())];
                            }
                        });
                    }); };
                    pressesOf = function (id, tag) { var _a; return glancePresses(ui, glanceActs($, GLANCE_NONE, "".concat(mark(e.requestId), "-").concat(tag).concat(id), id, cards.find(function (one) { return one.id === id; }), undefined, function (to) { return void replyToTask($, id, to); }, (_a = kept.find(function (one) { return one.agent === id; })) === null || _a === void 0 ? void 0 : _a.id), String(presses)); };
                    if (!bits.length) return [3 /*break*/, 6];
                    return [4 /*yield*/, Promise.all(bits.map(function (bit, n) { return (bit.id && !bit.isPart ? glanceBox(bit.id, bit.text, "".concat(n, "-"), false) : null); }))];
                case 5:
                    _c = _h.sent();
                    return [3 /*break*/, 7];
                case 6:
                    _c = [];
                    _h.label = 7;
                case 7:
                    bitBoxes = _c;
                    if (bits.length)
                        return [2 /*return*/, (<Box key={"task-boxes-".concat(mark(e.requestId))} flexDirection="column" gap={1}>
        {bits.map(function (bit, n) {
                                    var _a;
                                    return bit.id ? (<Box key={"task-box-".concat(mark(e.requestId), "-").concat(n)} flexDirection="column" borderStyle="round" borderColor={edgeOf(bit.isPart ? 'part' : 'result', bit.id)} paddingX={1} gap={1}>
              <Box key="task-box-head" flexDirection="row" flexWrap="wrap" columnGap={2}>
                {headOf(bit.id, bit.isPart ? 'part' : 'result', "".concat(n, "-"))}
              </Box>
              {quoteOn(bit.id, "".concat(n, "-"))}
              {(_a = bitBoxes[n]) !== null && _a !== void 0 ? _a : <Markdown key={"task-bit-".concat(n)} text={bit.text}/>}
              {bitBoxes[n] || bit.isPart ? null : pressesOf(bit.id, "".concat(n, "-"))}
              {bits.findIndex(function (one) { return one.id === bit.id; }) === n ? waitsDrawn(ui, inBox(bit.id), true) : null}
            </Box>) : (<Markdown key={"task-bit-".concat(n)} text={bit.text}/>);
                                })}
        {under}
        {links}
      </Box>)];
                    kind = isResult ? (isPart ? 'part' : 'result') : 'other';
                    isMore = kind === 'other' && Boolean((_f = (_e = colourIndex.more) === null || _e === void 0 ? void 0 : _e[e.requestId]) !== null && _f !== void 0 ? _f : (_g = colourIndex.more) === null || _g === void 0 ? void 0 : _g[hash]);
                    if (!(kind === 'result' && ids.length === 1)) return [3 /*break*/, 9];
                    return [4 /*yield*/, glanceBox(first, e.props.text, '', true)];
                case 8:
                    _d = _h.sent();
                    return [3 /*break*/, 10];
                case 9:
                    _d = null;
                    _h.label = 10;
                case 10:
                    glanced = _d;
                    box = (<Box key={"task-box-".concat(mark(e.requestId))} flexDirection="column" borderStyle="round" borderColor={edgeOf(kind, first)} paddingX={1} gap={1}>
      {isMore ? null : (<Box key="task-box-head" flexDirection="row" flexWrap="wrap" columnGap={2}>
          {ids.map(function (id) { return headOf(id, kind); })}
        </Box>)}
      {isMore ? null : quoteOn(first)}
      {glanced !== null && glanced !== void 0 ? glanced : reply}
      {glanced || kind !== 'result' || ids.length !== 1 ? null : pressesOf(first, '')}
      {waitsDrawn(ui, waits.filter(function (one) { return ids.includes(one.id); }), true)}
      {links}
    </Box>);
                    return [2 /*return*/, under.length ? (<Box key={"waits-under-".concat(mark(e.requestId))} flexDirection="column" gap={1}>
      {box}
      {under}
    </Box>) : box];
            }
        });
    });
};
