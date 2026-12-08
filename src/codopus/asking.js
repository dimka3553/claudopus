// The asking card: an ask's text to copy, its buttons and reply box, and the answer reaching the work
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
// An ask's text put on the clipboard; its button says so for two seconds, and a later copy starts its own two seconds
var copiedKey = '';
var copies = 0;
var copyAsk = function ($, id, text, surface) {
    return void $.ui
        .copy({ text: text, surface: surface })
        .then(function (r) {
        presses += 1;
        var made = (copies += 1);
        copiedKey = r.isCopied ? id : '';
        if (!r.isCopied)
            void log($, "copy not made: ".concat(r.reason));
        redraw($);
        $.clock.after(2000, function () { return void (copies === made && ((copiedKey = ''), redraw($))); });
    })
        .catch(function (err) { return log($, "copy not made: ".concat(String(err))); });
};
// A command to type opens in Terminal only when the person presses its button, typed at the prompt in the folder it is for and never
// run: Return runs it. The app opens its own terminal tabs only for Claude, never for a plugin's own code, so it is the Mac's Terminal.
// A small zsh start folder of its own reads the person's own start files, then types the command with `print -z`; folders an hour
// old are cleared as the next one is made. A chat drawn on another Mac, or work on another Mac, has no button: this Mac is not theirs
var openedKey = '';
var opens = 0;
var zshQuoted = function (text) { return "'".concat(text.replaceAll("'", "'\\''"), "'"); };
// Linux and Windows have no Terminal app to type it into, so there the card gives the command to copy only
var canOpenTerminal = function (one) { var _a, _b; return Boolean(((_a = one.ask) === null || _a === void 0 ? void 0 : _a.isCommand) && one.ask.copy) && !((_b = one.chat) === null || _b === void 0 ? void 0 : _b.host) && !isRunFromAfar && !isLinux && !isWindows; };
var terminalFiles = function (folder, home) { return ({
    // Their own .zshenv runs first; one that moves ZDOTDIR to their own folder is followed there afterwards, not before ours runs
    '.zshenv': [
        '[[ -f "${_CODOPUS_DOT:-$HOME}/.zshenv" ]] && source "${_CODOPUS_DOT:-$HOME}/.zshenv"',
        "if [[ \"$ZDOTDIR\" != ".concat(zshQuoted(home), " ]]; then _CODOPUS_DOT=\"$ZDOTDIR\"; ZDOTDIR=").concat(zshQuoted(home), "; fi"),
        '',
    ].join('\n'),
    // Then their own .zshrc, from their own folder, with the history file theirs again (the Mac's /etc/zshrc set it from ours)
    '.zshrc': [
        "_codopus_here=".concat(zshQuoted(home)),
        'if [[ -n "$_CODOPUS_DOT" ]]; then ZDOTDIR="$_CODOPUS_DOT"; else unset ZDOTDIR; fi',
        'unset _CODOPUS_DOT',
        '[[ "$HISTFILE" == "$_codopus_here"/* ]] && HISTFILE="${ZDOTDIR:-$HOME}/.zsh_history"',
        '[[ -f "${ZDOTDIR:-$HOME}/.zshrc" ]] && source "${ZDOTDIR:-$HOME}/.zshrc"',
        "if cd ".concat(zshQuoted(folder), " 2>/dev/null; then"),
        "  print -P '%F{3}Codopus typed the command below. Press Return to run it.%f'",
        'else',
        "  print -r -- $'\\e[33mCodopus typed the command below, but its folder was not found:\\e[0m '".concat(zshQuoted(folder)),
        'fi',
        'print -rz -- "$(<"$_codopus_here/command.txt")"',
        'unset _codopus_here',
        '',
    ].join('\n'),
    // Terminal's own saved sessions are left out of this one window, so its history stays the person's own file
    'open.command': ['#!/bin/zsh', "cd ".concat(zshQuoted(folder), " 2>/dev/null"), 'export _CODOPUS_DOT="${ZDOTDIR-}" SHELL_SESSIONS_DISABLE=1', "ZDOTDIR=".concat(zshQuoted(home), " exec /bin/zsh -i"), ''].join('\n'),
}); };
var openTerminal = function ($, one) { return __awaiter(_this, void 0, void 0, function () {
    var ask, at, made, base, home, _i, _a, _b, name_1, text, ready, r, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                ask = one.ask;
                if (!(ask === null || ask === void 0 ? void 0 : ask.copy) || !canOpenTerminal(one))
                    return [2 /*return*/];
                return [4 /*yield*/, nowOf($)];
            case 1:
                at = _d.sent();
                made = (opens += 1);
                base = "".concat(dir, "/terminal");
                home = "".concat(base, "/").concat(slug(one.id) || 'work', "-").concat(at);
                return [4 /*yield*/, $.fs.write("".concat(home, "/command.txt"), ask.copy)];
            case 2:
                _d.sent();
                _i = 0, _a = Object.entries(terminalFiles(ask.cwd || cwd, home));
                _d.label = 3;
            case 3:
                if (!(_i < _a.length)) return [3 /*break*/, 6];
                _b = _a[_i], name_1 = _b[0], text = _b[1];
                return [4 /*yield*/, $.fs.write("".concat(home, "/").concat(name_1), text)];
            case 4:
                _d.sent();
                _d.label = 5;
            case 5:
                _i++;
                return [3 /*break*/, 3];
            case 6: return [4 /*yield*/, runOn($, ['sh', '-c', 'find "$1" -mindepth 1 -maxdepth 1 -mmin +60 -exec rm -rf {} +; chmod 755 "$2"', 'sh', base, "".concat(home, "/open.command")]).catch(function (err) { return ({ exitCode: 1, stderr: String(err) }); })];
            case 7:
                ready = _d.sent();
                if (!(ready.exitCode === 0)) return [3 /*break*/, 9];
                return [4 /*yield*/, runOn($, ['open', "".concat(home, "/open.command")]).catch(function (err) { return ({ exitCode: 1, stderr: String(err) }); })];
            case 8:
                _c = _d.sent();
                return [3 /*break*/, 10];
            case 9:
                _c = ready;
                _d.label = 10;
            case 10:
                r = _c;
                presses += 1;
                openedKey = r.exitCode === 0 ? "".concat(one.id, ":").concat(ask.at, ":").concat(ask.copy) : '';
                if (r.exitCode !== 0)
                    void log($, "terminal not opened: ".concat(r.stderr.trim().slice(0, 160)));
                redraw($);
                $.clock.after(3000, function () { return void (opens === made && ((openedKey = ''), redraw($))); });
                return [2 /*return*/];
        }
    });
}); };
// The person's answer to an ask, a button pressed or a reply in their own words: to work under way, a message it reads at its next
// step; to work that has ended, a message that starts it again. Either way the ask goes at once, and the card
// says briefly what was answered; the work turns amber again only by asking again
var replies = new Map();
// Each ask its own mark, so its reply box is a new one, empty, when the work asks something new, and the same one while it is held
var askMark = function (ask) { return "".concat(ask.at, "-").concat(__spreadArray([], ask.text, true).reduce(function (h, c) { return (h * 31 + c.charCodeAt(0)) >>> 0; }, 7).toString(36)); };
// What the person has typed into a reply box and not sent, by the work and the ask it was typed for (draftOf), so a redraw keeps it
// and a newer ask of the same work starts with an empty box
var drafts = new Map();
var draftOf = function (id, ask) { return "".concat(id, "|").concat(askMark(ask)); };
// Whether the person has typed something not sent into a work's reply box
var hasDraft = function (id) { return __spreadArray([], drafts, true).some(function (_a) {
    var key = _a[0], value = _a[1];
    return key.startsWith("".concat(id, "|")) && Boolean(value);
}); };
// How many lines tall a box for words is drawn: always the same, and the text scrolls within once it is longer. The app draws a
// box of `rows` that tall whatever it holds and never grows one by itself, so a box that grew was a new drawing for each line,
// and each drawing of a site is a new box under the cursor: the app gives it the cursor again and its ring fades in again
// (17 Nov, the person, typing a reply of several lines: "it starts jittering and flashing blue, not blue, blue, not blue"; the bar
// also grew under the chat at each line). Four lines hold a reply of a few sentences; the bar holds them, its title, the gap,
// Send and the panel's marker within its 13 rows
var BOX_ROWS = 4;
// While the person types into a reply box or a key box the panel and every Details tab hold their drawing whole. The app builds a
// pane afresh at each drawing, the box in it too: a pane drawn every few seconds under the person's typing flickered the box's ring,
// put older letters over newer ones, and, as Markdown came or went above, threw the panel to its bottom, out of the person's reach
// (15 Nov, typing an answer while other work ran; measured on the app's own drawing, headless). Each letter typed, or the box taking
// the focus, holds it for TYPING more; sending, any press, or the focus leaving the boxes lets it go. The desktop app's reply box is
// in the bar above the prompt (repliesInBar), which is held the same way while it is typed in
var TYPING = 30000;
var typing = 0;
var isTyping = false;
// Not typing, a pane is drawn again at once for anything new in what it shows, but for its running times alone at most every CALM:
// each drawing is a new pane under the pointer, which lost its hover, and a click whose press and release fell on two drawings did
// nothing (15 Nov: Approve took several clicks)
var CALM = 10000;
// The last drawing of each pane on each surface and size: what it showed in shape (paneShape) and in full (paneContent), when, and
// which call for a drawing of the mod's own it answered (freshness)
var heldDrawings = new Map();
// Counts the mod's own calls for a drawing: a press, a reply, a picture made, a box that came. Each one is drawn at once
var freshness = 0;
var drawAgain = function ($, isThroughTyping) {
    if (isThroughTyping === void 0) { isThroughTyping = false; }
    freshness += 1;
    void drawFresh($, isThroughTyping);
};
// The text each reply box was last drawn with: while the person types it is drawn with that again, never with the letters as they
// arrive, so a drawing never puts older letters over the newer ones the box already holds
var drawnDrafts = new Map();
var draftShown = function (id, ask) { return draftDrawn(draftOf(id, ask)); };
var draftDrawn = function (key) {
    var _a, _b;
    if (isTyping && drawnDrafts.has(key))
        return (_a = drawnDrafts.get(key)) !== null && _a !== void 0 ? _a : '';
    var value = (_b = drafts.get(key)) !== null && _b !== void 0 ? _b : '';
    drawnDrafts.set(key, value);
    return value;
};
// What a pane shows, as far as it moves while the person types: work that starts, finishes, asks, waits on an admin command, is cut
// or stuck, or leaves after its pause, here or in another chat; workflows; boxes, gates and prompts that come or go; a Details
// tab's own to-dos
// (whether a card has a call running, not which: named by when it began, every call of every task was a new shape, and the
// whole pane was drawn afresh for it)
// (a card's rows of commands are counted once for each card as kept: naming and folding them for every card at every drawing was
// most of the 35 ms this took)
// Every value of the chat's a drawing of the panel or a Details tab reads, in one trip to Claude's engine and back, which also
// makes each one's write draw it again. Each read was a trip of its own, one after another, about thirty for one drawing: tens of
// milliseconds each with many tasks at work, so a press showed what it did two to five seconds late (2 Dec, traced: a filter's
// press made 42 trips before its answer). The drawing takes what it read from here, `lit`, and makes no trip more
var seenNow = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _a, meNow, viewNow, flowsNow, reportsNow;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, Promise.all([read($, me), read($, view), read($, flows), read($, todosMark), read($, reportsMark)])];
            case 1:
                _a = _b.sent(), meNow = _a[0], viewNow = _a[1], flowsNow = _a[2], reportsNow = _a[4];
                return [2 /*return*/, { me: meNow, view: viewNow, flows: flowsNow, reports: reportsNow }];
        }
    });
}); };
var jobCounts = new WeakMap();
var jobCount = function (one) { var _a, _b; return (_a = jobCounts.get(one)) !== null && _a !== void 0 ? _a : (jobCounts.set(one, jobsOf(one).length), (_b = jobCounts.get(one)) !== null && _b !== void 0 ? _b : 0); };
var paneShape = function ($, paneId, lit) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, at_1, card, own, chats, theirs, flowsNow, mine, _a, _b, _c, _d;
    var _e, _f, _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                ranFrom = runFrom();
                _j.label = 1;
            case 1:
                _j.trys.push([1, , 8, 9]);
                return [4 /*yield*/, nowOf($)];
            case 2:
                at_1 = _j.sent();
                card = function (one) { var _a, _b, _c; return [one.id, one.status, asksOf(one).map(function (ask) { var _a, _b; return [ask.at, (_b = (_a = ask.replied) === null || _a === void 0 ? void 0 : _a.at) !== null && _b !== void 0 ? _b : 0]; }), keyAsksOf(one).map(function (ask) { return ask.at; }), (_a = one.parentId) !== null && _a !== void 0 ? _a : '', lingers(one, at_1), isDoneMoment(one, at_1), ((_b = one.admins) !== null && _b !== void 0 ? _b : []).map(function (gate) { var _a, _b; return "".concat(gate.id, ":").concat((_b = (_a = gate.talk) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0); }), (_c = one.stuckAt) !== null && _c !== void 0 ? _c : 0, one.running ? 1 : 0, jobCount(one)]; };
                return [4 /*yield*/, drawnCards($, lit)];
            case 3:
                own = _j.sent();
                return [4 /*yield*/, drawnOthers($, lit)];
            case 4:
                chats = _j.sent();
                theirs = [cardsOf(chats).map(card), helpersOf(chats).map(card), chats.map(function (c) { var _a, _b; return [c.host, c.chat, (_b = (_a = c.prompts) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0]; })];
                flowsNow = lit.flows.map(function (f) { return [f.id, f.status, isLingering(f, at_1), f.agents.length]; });
                mine = paneId === LIST ? null : (_e = own.find(function (other) { return paneId.endsWith(other.id); })) === null || _e === void 0 ? void 0 : _e.items.map(function (item) { return item.state; });
                _b = (_a = JSON).stringify;
                _c = [own.map(card), theirs, flowsNow, __spreadArray([], lastRunning.keys(), true), boxes.map(function (one) { return one.id; }), __spreadArray([], boxSaid.keys(), true), looseGates.map(function (one) { return one.id; }), mine];
                if (!(paneId === LIST)) return [3 /*break*/, 6];
                return [4 /*yield*/, upKept($, 's', function () { return updateShape($); })];
            case 5:
                _d = _j.sent();
                return [3 /*break*/, 7];
            case 6:
                _d = '';
                _j.label = 7;
            case 7: return [2 /*return*/, _b.apply(_a, [_c.concat([_d, __spreadArray([], gatePressed.keys(), true), __spreadArray([], askPressed, true), __spreadArray([], barBoxes, true), (_f = barOpen === null || barOpen === void 0 ? void 0 : barOpen.kind) !== null && _f !== void 0 ? _f : '', (_g = barOpen === null || barOpen === void 0 ? void 0 : barOpen.id) !== null && _g !== void 0 ? _g : '', (_h = barOpen === null || barOpen === void 0 ? void 0 : barOpen.mark) !== null && _h !== void 0 ? _h : '', __spreadArray([], attached, true), __spreadArray([], attachSaid, true), __spreadArray([], replies, true)])])];
            case 8:
                runTo('paneShape', ranFrom);
                return [7 /*endfinally*/];
            case 9: return [2 /*return*/];
        }
    });
}); };
// and in full, but for what moves on its own as work runs: its running times, its tokens, its commands and their output, which are
// drawn again at most every CALM
var calmCard = function (one) {
    // (nor what only counts its calls, which no card shows: with those in, each call of each task drew the whole panel afresh;
    // the kind of call a card names as what its task is doing now is in what the pane shows, paneContent)
    var _a = one, _tokens = _a.tokens, _running = _a.running, _newAt = _a.newAt, _bg = _a.bg, _seen = _a.seenJobs, _detached = _a.detached, _looked = _a.lookedIn, _steps = _a.steps, _quiet = _a.quiet, _owes = _a.owes, rest = __rest(_a, ["tokens", "running", "newAt", "bg", "seenJobs", "detached", "lookedIn", "steps", "quiet", "owes"]);
    return rest;
};
// (the cards' part is put together once for each list, which is never changed in place: with hundreds of cards it was most of
// what a drawing given again as it was cost, five times a second)
var calmTexts = new WeakMap();
var calmText = function (list, make) { var _a, _b; return (_a = calmTexts.get(list)) !== null && _a !== void 0 ? _a : (calmTexts.set(list, JSON.stringify(make())), (_b = calmTexts.get(list)) !== null && _b !== void 0 ? _b : ''); };
var paneContent = function ($, lit) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, _a, own, theirs, flowsNow, content;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                ranFrom = runFrom();
                return [4 /*yield*/, Promise.all([drawnCards($, lit), drawnOthers($, lit)])];
            case 1:
                _a = _b.sent(), own = _a[0], theirs = _a[1];
                flowsNow = lit.flows;
                content = JSON.stringify([lit.view, __assign(__assign({}, lit.me), { tokens: 0 }), lit.reports, calmText(own, function () { return own.map(calmCard); }), calmText(theirs, function () { return theirs.map(function (c) { var _a; return (__assign(__assign({}, c), { at: 0, cards: c.cards.map(calmCard), helpers: (_a = c.helpers) === null || _a === void 0 ? void 0 : _a.map(calmCard) })); }); }), flowsNow, boxes, __spreadArray([], boxSaid, true), looseGates, __spreadArray([], lastCall, true).map(function (_a) {
                        var agent = _a[0], call = _a[1];
                        return [agent, call.what];
                    })]);
                runTo('paneContent', ranFrom);
                return [2 /*return*/, content];
        }
    });
}); };
var holdTimes = function ($) {
    if (!isTyping)
        recordEvent($, 'hold');
    var made = (typing += 1);
    isTyping = true;
    $.clock.after(TYPING, function () { return void (typing === made && ((isTyping = false), drawAgain($))); });
};
var freeTimes = function ($) {
    var wasHeld = isTyping;
    if (wasHeld)
        recordEvent($, 'let-go');
    typing += 1;
    isTyping = false;
    if (wasHeld)
        drawAgain($);
};
// Every pane of the mod's is drawn again, from the values as they are now
// Not while the person types into the bar's box, or put the cursor in it, within TYPING (isBoxHeld): the app asks again for every
// drawing of the mod's at each redraw, the bar above the prompt too, and builds each one anew, the box with the cursor in it too,
// whose ring then fades in again; holding the drawing does not spare that (17 Nov: the box flashed blue several times a second
// while tasks wrote their cards, each a redraw the app answered with a box built anew; its own renderer, headless, measured).
// Asked for meanwhile, it is made once the hold ends (lookBar, each second). What must show at once goes through
// (isThroughTyping): a box whose card stopped asking, and what newly waits on the person (urgentSign)
var isRedrawOwed = false;
// Only the bar's box: a box in a pane is drawn again with its pane as before. The hold ends TYPING after the last letter or focus,
// as the app may say nothing when the cursor leaves; a letter typed after that holds it again at once
var isBoxHeld = function (at) { return (Boolean(barOpen) && barBoxAt > 0 && at - barBoxAt < TYPING) || (paneBoxAt > 0 && at - paneBoxAt < TYPING); };
var drawFresh = function ($_1) {
    var args_1 = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        args_1[_i - 1] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1], args_1, true), void 0, function ($, isThroughTyping) {
        var from, _a, _b;
        if (isThroughTyping === void 0) { isThroughTyping = false; }
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    from = recording ? callerOf() : '';
                    _a = !isThroughTyping;
                    if (!_a) return [3 /*break*/, 2];
                    _b = isBoxHeld;
                    return [4 /*yield*/, nowOf($)];
                case 1:
                    _a = _b.apply(void 0, [_c.sent()]);
                    _c.label = 2;
                case 2:
                    if (_a)
                        return [2 /*return*/, void ((isRedrawOwed = true), recordEvent($, 'redraw-owed'))];
                    isRedrawOwed = false;
                    recordEvent($, 'redraw-all', { from: from });
                    $.ui.invalidate('ui.render');
                    return [2 /*return*/];
            }
        });
    });
};
// What newly waits on the person and is drawn from the mod's own memory: the app's prompts, gates without a card, key and admin
// boxes. A change in it is drawn within a second, through any hold
var urgentDrawn = '';
var urgentSign = function () { return JSON.stringify([waiting.map(function (one) { return [one.agent, one.tool]; }), asked.length, looseGates.map(function (one) { return one.id; }), boxes.map(function (one) { return one.id; })]); };
// What each pane showed when last drawn afresh: its shape, its content and when, so calmLook knows what has moved since
var drawnPanes = new Map();
// What the panel shows from the mod's own memory rather than its values: what the app's prompts, the admin and file gates, the boxes,
// pictures, the update and the presses hold. A change in it draws the panel again within a second
var sideSign = function () {
    return JSON.stringify([
        waiting.map(function (one) { var _a; return [one.agent, one.tool, (_a = one.seen) !== null && _a !== void 0 ? _a : 0]; }), asked.length,
        __spreadArray([], promptWaits.keys(), true),
        __spreadArray([], promptHeld, true),
        __spreadArray([], gateHeld, true),
        __spreadArray([], gateWaits.keys(), true),
        looseGates.map(function (one) { return one.id; }),
        __spreadArray([], undoneOffers.keys(), true),
        boxes.map(function (one) { return one.id; }), loosePressed.length,
        __spreadArray([], boxSaid, true),
        __spreadArray([], boxSent, true),
        boxPresses,
        __spreadArray([], pictureIn.keys(), true),
        isUpdating,
        updatedMoment !== null && updatedMoment !== void 0 ? updatedMoment : null,
        presses, loadMark, freshness,
    ]);
};
// While the person uses the panel (scrolls it, moves the focus in it, presses in it, or types) its running times stand still: they
// move again ENGAGED after the person's last move
var ENGAGED = 15000;
var engagedAt = 0;
// While the person uses the panel on the desktop, the drawing on screen stays, whole: cards above the pointer that grew or shrank
// as work wrote moved the button under it by up to 184 px, and at the list's end each shrink and regrowth swung the view up and
// back (16 Nov, Dima's recording replayed in the app's own pane). Their own presses and anything new that waits on them (an ask, a
// box, a gate, a prompt) are drawn at once; the rest once they have left it alone for ENGAGED
var isEngaged = function (at) { return engagedAt > 0 && at - engagedAt < ENGAGED; };
// Only while scrolled down: at the top what comes in comes below the header, as the person expects, and every behaviour that shows
// what work did (a card that finishes comes up green, one stopped leaves after its pause) shows as before
var isInUse = function (at, offset) { return isEngaged(at) && offset > 0; };
var personSign = function ($, lit) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, _a, chats, cards, momentAt_1, steps, flowsNow, asks, own;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                ranFrom = runFrom();
                _b.label = 1;
            case 1:
                _b.trys.push([1, , 3, 4]);
                return [4 /*yield*/, Promise.all([drawnOthers($, lit), drawnCards($, lit), nowOf($), dir ? upKept($, 't', function () { return readOr($, stepsPath()); }) : ''])];
            case 2:
                _a = _b.sent(), chats = _a[0], cards = _a[1], momentAt_1 = _a[2], steps = _a[3];
                flowsNow = lit.flows;
                asks = __spreadArray(__spreadArray(__spreadArray([], cards, true), cardsOf(chats), true), helpersOf(chats), true).filter(function (one) { var _a; return one.ask || ((_a = one.admins) === null || _a === void 0 ? void 0 : _a.length); }).map(function (one) { var _a; return [one.id, asksOf(one).map(function (ask) { var _a, _b; return [ask.at, (_b = (_a = ask.replied) === null || _a === void 0 ? void 0 : _a.at) !== null && _b !== void 0 ? _b : 0]; }), ((_a = one.admins) !== null && _a !== void 0 ? _a : []).map(function (gate) { var _a, _b; return "".concat(gate.id, ":").concat((_b = (_a = gate.talk) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0); })]; });
                own = [cards.filter(function (one) { return one.closedAt; }).map(function (one) { return one.id; }), __spreadArray([], dismissedNow.keys(), true), __spreadArray([], carryPressed, true), cards.filter(function (one) { return isDoneMoment(one, momentAt_1); }).map(function (one) { return one.id; })];
                return [2 /*return*/, JSON.stringify([
                        presses, pressedAt, asks, own, chats.map(function (c) { var _a, _b; return [c.host, c.chat, (_b = (_a = c.prompts) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0]; }), waiting.map(function (one) { return [one.agent, one.tool]; }), asked.length,
                        __spreadArray([], promptWaits.keys(), true),
                        __spreadArray([], promptHeld, true),
                        __spreadArray([], gateHeld, true),
                        __spreadArray([], gateWaits.keys(), true),
                        __spreadArray([], gatePressed.keys(), true),
                        looseGates.map(function (one) { return one.id; }),
                        __spreadArray([], askPressed, true),
                        __spreadArray([], undoneOffers.keys(), true),
                        boxes.map(function (one) { return one.id; }),
                        __spreadArray([], boxSaid, true),
                        __spreadArray([], boxSent, true),
                        boxPresses,
                        __spreadArray([], pictureIn.keys(), true),
                        isUpdating, loadMark,
                        // and what their presses change that shows later: a Stop's card, a note a box left, the update's steps, a copy made
                        __spreadArray(__spreadArray([], cards, true), flowsNow, true).filter(function (one) { return one.byYou; }).map(function (one) { return one.id; }),
                        __spreadArray([], stoppingJobs, true),
                        loosePressed.length, __spreadArray([], sentReplies, true).map(function (_a) {
                            var id = _a[0], sent = _a[1];
                            return [id, sent.to, sent.text];
                        }),
                        updatedMoment !== null && updatedMoment !== void 0 ? updatedMoment : null,
                        copiedKey, steps,
                    ])];
            case 3:
                runTo('personSign', ranFrom);
                return [7 /*endfinally*/];
            case 4: return [2 /*return*/];
        }
    });
}); };
// A click is the focus moving onto a button, then the press: a drawing between them is a new button under the pointer, and the
// click did nothing (16 Nov, recorded: the update note's What's new took several clicks while other chats' writes drew the panel
// twice a second). From the person's focus on one of the panel's buttons until its press, or PRESS_HOLD, the panel is drawn as it
// last was, but for the mod's own calls for a drawing (a box, an ask, a press: freshness), which come at once. Only on the desktop
// surface: in the terminal a press is one key, and the arrows moving the focus would hold the panel still. A drawing asked for
// meanwhile is made once the hold ends
var PRESS_HOLD = 2000;
var pressFrom = 0;
var pressFresh = 0;
// The calls for a drawing that came from what other chats and work wrote (calmLook): they do not end a press hold, which only the
// person's own moves and the mod's own calls end. Each such write ended it, as other chats wrote every second under load, and the
// hold lasted only until the next one
var calmBumps = 0;
var isPressMissed = false;
// Counts the presses that reached the mod: a focus whose hook is still on its way as its press lands holds nothing (commands.tsx)
var pressNo = 0;
var holdForPress = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var at;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                at = (pressFrom = _a.sent());
                pressFresh = freshness - calmBumps;
                pressBegins($);
                // A hold that ends with no press reaching the mod while a drawing was held back (a click on a button already gone) gives the buttons new keys: the app keeps a
                // focused button in view and scrolls back to it at every drawing, which threw the panel down and back as the person clicked on
                $.clock.after(PRESS_HOLD + 20, function () { return void (pressFrom === at && ((pressFrom = 0), isPressMissed && ((isPressMissed = false), (presses += 1), drawAgain($)))); });
                return [2 /*return*/];
        }
    });
}); };
var isPressHeld = function (at) { return pressFrom > 0 && at - pressFrom < PRESS_HOLD && pressFresh === freshness - calmBumps; };
// A pane drawn afresh is given again, as it was, until FRESH_GAP has passed (or four times what its drawing took, when longer), and
// then drawn afresh once. The engine retires a drawing's buttons the moment a newer drawing of that pane is made, and a newer ask for
// one drops the reply of the drawing still under way: with seven tasks, their helpers and commands, the panel was asked for about
// five times a second and each drawing took 300 ms, so no drawing reached the app for half a minute while every one retired the
// buttons on screen, and every click named a button already gone (16 Nov, 0.2.153: Close pressed twenty times, all "not handled").
// Given again, a drawing is the same tree, keeps its buttons, and is answered at once. A press of the person's is drawn at once
var FRESH_GAP = 1000;
// (250 ms: the 16 Nov drawings took 300 ms; ordinary ones on a busy Mac take 100-250 ms and are not what drops clicks. At 100 ms
// those set the gap off in the test kit too, whose clock stands still, and two tests hung on a drawing that never came)
var SLOW_DRAW = 250;
var freshDrawn = new Map();
var freshDue = new Set();
// The panes being drawn afresh just now: an ask that comes meanwhile gets the drawing before, and the pane is asked for again the
// moment the fresh one is made, since the engine drops the reply of a drawing a newer ask overtook
// One at a time: an ask that comes while a drawing of the pane is under way gets the drawing before, whatever came meanwhile, and the
// pane is drawn afresh once with all of it the moment that one is made. A new one begun for each change, as each second's write
// from work moved freshness, ran side by side with those before, each slowing the rest, on 19 Nov up to nine at once taking 7-12 s
// each while every click waited behind them. (A drawing the engine never finishes holds none for longer than UNDER_WAY_MOST)
var freshUnderWay = new Map();
var UNDER_WAY_MOST = 15000;
// An ask that comes while a drawing of its pane is under way waits for that one, WAIT_MOST at most, and is then answered as the
// ask that followed it would be: given it as made, or as the pane last was when nothing in it moved. Given the drawing before at
// once, it made the engine drop the one under way, which was then asked for again with every other pane and both bars; under load
// each of those overtook the next (29 Nov, four tasks at work: two of three calls for a drawing came the moment one ended, the
// panel and the bars drawn five times a second, the app's own drawing at half a core)
var WAIT_MOST = 2000;
var freshWaited = function ($, key) { return __awaiter(_this, void 0, void 0, function () {
    var isWaited, _loop_1, going, state_1;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                // (not in the test kit, but for a test that asks for drawings to be timed: there a slow drawing is one that moves the test's
                // clock itself, and the asks its timers bring would wait for the drawing that waits for them)
                if (!isDrawTimed)
                    return [2 /*return*/, false];
                isWaited = false;
                _loop_1 = function (going) {
                    var one;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                one = going;
                                // (a drawing begun before the person's last press is not what they wait for: the press's own is drawn at once beside it)
                                if (one.since < pressedAt)
                                    return [2 /*return*/, { value: isWaited }];
                                return [4 /*yield*/, ((_a = one.wait) !== null && _a !== void 0 ? _a : (one.wait = new Promise(function (done) { return ((one.end = done), $.clock.after(WAIT_MOST, done)); })))
                                    // (still under way once the wait is over: answered as before, with the drawing on screen)
                                ];
                            case 1:
                                _c.sent();
                                // (still under way once the wait is over: answered as before, with the drawing on screen)
                                if (freshUnderWay.get(key) === one)
                                    return [2 /*return*/, { value: false }];
                                isWaited = true;
                                return [2 /*return*/];
                        }
                    });
                };
                going = freshUnderWay.get(key);
                _b.label = 1;
            case 1:
                if (!going) return [3 /*break*/, 4];
                return [5 /*yield**/, _loop_1(going)];
            case 2:
                state_1 = _b.sent();
                if (typeof state_1 === "object")
                    return [2 /*return*/, state_1.value];
                _b.label = 3;
            case 3:
                going = freshUnderWay.get(key);
                return [3 /*break*/, 1];
            case 4: return [2 /*return*/, isWaited];
        }
    });
}); };
// Two asks that came together: the second finds the first's drawing begun only now, after its own reads. It waits too, and is
// given that drawing, which was begun after both came. (Asked only with one under way: an ask that waits a moment here with none
// lets the one beside it begin in that moment)
var madeTogether = function ($, line, key) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
    switch (_a.label) {
        case 0: return [4 /*yield*/, freshWaited($, key)];
        case 1: return [2 /*return*/, ((_a.sent()) ? (madeAgain.delete(key), newestFor(line, key)) : undefined)];
    }
}); }); };
var pressedAt = 0;
// (isLoaded: the bar above the prompt is drawn in 50-200 ms under the same load, under SLOW_DRAW, so it is given again
// whenever the panel's own drawings are slow (isPanelSlow))
var isFreshTooSoon = function ($, key, at, isLoaded, canGiveMade) {
    if (isLoaded === void 0) { isLoaded = false; }
    if (canGiveMade === void 0) { canGiveMade = true; }
    var going = freshUnderWay.get(key);
    if (going && going.since >= pressedAt && at - going.since < UNDER_WAY_MOST)
        return (going.isOvertaken = true);
    var last = freshDrawn.get(key);
    // The ask for a drawing made while it was overtaken: given that one, once (the panel and a Details tab, which hold a drawing
    // only while what they show is the same, look at that themselves: canGiveMade)
    var again = madeAgain.get(key);
    madeAgain.delete(key);
    if (canGiveMade && again && last && again.fresh === freshness && at - again.at < FRESH_GAP && last.fresh === freshness && pressedAt < last.at)
        return true;
    // The mod's own calls for a drawing (an ask, a box, a press, a picture: freshness) come at once
    if (!last || pressedAt >= last.at || last.fresh !== freshness)
        return false;
    // Only while drawings are slow, as under a load that drops them: a quick one reaches the app before the next is asked for
    if (last.ms < SLOW_DRAW && !isLoaded)
        return false;
    var gap = Math.max(FRESH_GAP, last.ms * 4);
    if (at - last.at >= gap)
        return false;
    // (asked for without counting as a call of the mod's own, which would draw afresh at once and skip the gap)
    if (!freshDue.has(key))
        (freshDue.add(key), $.clock.after(gap - (at - last.at) + 20, function () { return void (freshDue.delete(key), drawFresh($)); }));
    return true;
};
// Whether the panel's last drawings made afresh, in the last ten seconds, were slow: the load that drops drawings is on
var isPanelSlow = function (at) { return __spreadArray([], freshDrawn, true).some(function (_a) {
    var key = _a[0], last = _a[1];
    return key.startsWith("".concat(LIST, "|")) && last.ms >= SLOW_DRAW && at - last.at < 10000;
}); };
// Around each drawing made afresh: one asked for while it was made is made again the moment it is done
var freshBegins = function (key, at) {
    var one = { fresh: freshness, isOvertaken: false, since: at };
    freshUnderWay.set(key, one);
    return one;
};
// Asked for again only for a drawing made afresh, which the engine dropped: an ask answered with the drawing before (a held one) left
// nothing unseen. And the ask that follows within FRESH_GAP is given the drawing just made, never a new one, while nothing of the
// mod's own came (madeAgain). Asked for again after every overtaken ask, two asks that came together (as two per push) overtook each
// other again and again: in the real panel three quarters of the full redraws began the moment a drawing ended, in chains of up to
// 27, with the panel and the bar drawn about seven times a second and the hover under the pointer going out at each (17 Nov)
var madeAgain = new Map();
// A click shows what it did at once. The app sends a press only once the drawing of its pane then under way has come back, holds
// its other asks for that pane while the press runs, and draws the press's own answer, which carries the pane drawn after it
// (`drawn`). Under load (1 Dec, eleven helpers at work: the panel's drawings took 2 to 9 s, and the asks given the drawing on screen
// 0.8 s, waiting for them) a click waited for the drawing under way, then for the press to wait in turn for a drawing begun after it
// (1.5 s at most, 28 Nov's spinner), then for its own drawing: Allow and Answer in words showed nothing for up to 20 s. Now, from the
// moment the person's focus lands on a button (the start of the click):
// - every ask of the mod's panes that waits, or whose drawing is under way (firstOrShown), is answered at once with the drawing on
//   screen, so the app sends the press without waiting;
// - the press ends as its handler does: the app spins the button until its answer, which carries the drawing that shows it;
// - the mod's own timers leave their turn for PRESS_QUIET, or until the press's own drawing is made (everyLoad), so nothing of
//   theirs stands between the press and its drawing
var PRESS_QUIET = 2500;
var quietUntil = 0;
var isQuietForPress = function () { return isDrawTimed && Date.now() < quietUntil; };
var pressBegunWaits = new Set();
var pressBegun = function () {
    var done = function () { return undefined; };
    var wait = new Promise(function (go) { return (done = go); });
    pressBegunWaits.add(done);
    return { wait: wait, drop: function () { return void pressBegunWaits.delete(done); } };
};
var pressBegins = function ($) {
    quietUntil = Date.now() + PRESS_QUIET;
    for (var _i = 0, _a = __spreadArray([], pressBegunWaits, true); _i < _a.length; _i++) {
        var done = _a[_i];
        done();
    }
    pressBegunWaits.clear();
    // (the asks waiting for a drawing under way go on at once; a later ask waits for it afresh)
    for (var _b = 0, _c = freshUnderWay.values(); _b < _c.length; _b++) {
        var one = _c[_b];
        var end = one.end;
        (one.wait = undefined), (one.end = undefined), end === null || end === void 0 ? void 0 : end();
    }
};
// A drawing that is under way as the person begins a click: their ask is given the drawing on screen, `shown`, at once, and the
// drawing goes on by itself; once their click is over, everything is asked for again, so nothing stays out of date
var firstOrShown = function ($, made, shown) { return __awaiter(_this, void 0, void 0, function () {
    var begun, first;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!isDrawTimed || shown === undefined)
                    return [2 /*return*/, made];
                begun = pressBegun();
                _a.label = 1;
            case 1:
                _a.trys.push([1, , 3, 4]);
                return [4 /*yield*/, Promise.race([made.then(function (value) { return ({ value: value }); }), begun.wait.then(function () { return undefined; })])];
            case 2:
                first = _a.sent();
                if (first)
                    return [2 /*return*/, first.value];
                void made.catch(function () { return undefined; });
                $.clock.after(PRESS_HOLD + 50, function () { return void drawFresh($); });
                return [2 /*return*/, shown];
            case 3:
                begun.drop();
                return [7 /*endfinally*/];
            case 4: return [2 /*return*/];
        }
    });
}); };
var freshEnds = function ($, key, made, began) {
    var _a, _b;
    // (the press's own drawing made: the timers have their turn again)
    if (made && pressedAt > 0 && made.at >= pressedAt && key.startsWith("".concat(LIST, "|")))
        quietUntil = 0;
    var going = began !== null && began !== void 0 ? began : freshUnderWay.get(key);
    // (only its own: a drawing begun after a press, beside one begun before it, holds the place)
    if (!began || freshUnderWay.get(key) === began)
        freshUnderWay.delete(key);
    // (a drawing is as new as what it began with: what came while it was made is not in it, so it is never given as made, and the
    // ask that follows draws the pane afresh with it)
    var fresh = (_b = (_a = going === null || going === void 0 ? void 0 : going.fresh) !== null && _a !== void 0 ? _a : made === null || made === void 0 ? void 0 : made.fresh) !== null && _b !== void 0 ? _b : freshness;
    if (made)
        freshDrawn.set(key, __assign(__assign({}, made), { fresh: fresh }));
    // The asks that waited for it are answered now, the first given it as made (madeAgain): nothing is asked for again
    if (going === null || going === void 0 ? void 0 : going.end)
        (made && fresh === freshness && madeAgain.set(key, { fresh: fresh, at: made.at }), going.end());
    if (!(going === null || going === void 0 ? void 0 : going.isOvertaken))
        return;
    if (fresh !== freshness)
        return void drawFresh($);
    if (made)
        (madeAgain.set(key, { fresh: fresh, at: made.at }), void drawFresh($));
};
var calmAt = 0;
// What the open Details tabs' live parts showed when last looked at
var liveDrawn = '';
var engage = function ($) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
    switch (_a.label) {
        case 0: return [4 /*yield*/, nowOf($)];
        case 1: return [2 /*return*/, void (engagedAt = _a.sent())
            // Each second: anything new the panel shows draws it again by itself, as the values it read are written; its running times alone
            // draw it again only every CALM while work moves, and not while the person uses it
        ];
    }
}); }); };
// Each second: anything new the panel shows draws it again by itself, as the values it read are written; its running times alone
// draw it again only every CALM while work moves, and not while the person uses it
var calmLook = function ($, isMoving) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, now, urgent, list, side, isHeld_1, isNew, _i, _a, _b, path, text, now_1, shownPanes, _c, _d, _e, pane, cards_1, _f, live;
    var _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                ranFrom = runFrom();
                _h.label = 1;
            case 1:
                _h.trys.push([1, , 13, 14]);
                return [4 /*yield*/, nowOf($)];
            case 2:
                now = _h.sent();
                urgent = urgentSign();
                if (urgentDrawn && urgent !== urgentDrawn)
                    drawAgain($, true);
                urgentDrawn = urgent;
                list = (_g = drawnPanes.get(LIST)) !== null && _g !== void 0 ? _g : { shape: '', content: '', at: 0, side: sideSign() };
                side = sideSign();
                isHeld_1 = isBoxHeld(now);
                isNew = !isHeld_1 && list.side !== side;
                _i = 0, _a = isHeld_1 ? [] : new Map(__spreadArray(__spreadArray([], upFiles, true), drawnFiles, true));
                _h.label = 3;
            case 3:
                if (!(_i < _a.length)) return [3 /*break*/, 6];
                _b = _a[_i], path = _b[0], text = _b[1];
                return [4 /*yield*/, readOr($, path)];
            case 4:
                now_1 = _h.sent();
                if (now_1 !== text)
                    (drawnFiles.has(path) && drawnFiles.set(path, now_1), upFiles.has(path) && upFiles.set(path, now_1), upMoved(), (isNew = true));
                _h.label = 5;
            case 5:
                _i++;
                return [3 /*break*/, 3];
            case 6:
                if (!(!isHeld_1 && paneWork.size)) return [3 /*break*/, 11];
                _c = Set.bind;
                return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
            case 7:
                shownPanes = new (_c.apply(Set, [void 0, (_h.sent()).filter(function (pane) { return pane.isShown !== false; }).map(function (pane) { return pane.id; })]))();
                for (_d = 0, _e = __spreadArray([], paneWork.keys(), true); _d < _e.length; _d++) {
                    pane = _e[_d];
                    if (!shownPanes.has(pane))
                        paneWork.delete(pane);
                }
                if (!paneWork.size) return [3 /*break*/, 9];
                return [4 /*yield*/, read($, todos)];
            case 8:
                _f = _h.sent();
                return [3 /*break*/, 10];
            case 9:
                _f = [];
                _h.label = 10;
            case 10:
                cards_1 = _f;
                live = liveSign(__spreadArray([], paneWork.values(), true).flatMap(function (id) { return __spreadArray([id], cards_1.filter(function (kid) { return kid.parentId === id; }).map(function (kid) { return kid.id; }), true); }), now);
                if (live !== liveDrawn)
                    ((liveDrawn = live), recordEvent($, 'redraw-live'), $.ui.invalidate('ui.render'));
                _h.label = 11;
            case 11:
                // Asked for once: a panel the app does not draw just then is not asked for again each second
                if (isNew)
                    return [2 /*return*/, void ((list.side = side), (calmBumps += 1), drawAgain($), (list.side = sideSign()))
                        // Counted from the panel's last drawing afresh or the last of these, so a Details tab or the band drawn without the panel moves on
                        // every CALM too, not each second
                    ];
                // Counted from the panel's last drawing afresh or the last of these, so a Details tab or the band drawn without the panel moves on
                // every CALM too, not each second
                if (!(isMoving || outputMoved) || isBoxHeld(now) || now - engagedAt < ENGAGED || now - Math.max(list.at, calmAt) < CALM)
                    return [2 /*return*/];
                calmAt = now;
                outputMoved = false;
                return [4 /*yield*/, writeHeldOthers($)];
            case 12:
                _h.sent();
                recordEvent($, 'redraw-calm');
                $.ui.invalidate('ui.render');
                return [3 /*break*/, 14];
            case 13:
                runTo('calmLook', ranFrom);
                return [7 /*endfinally*/];
            case 14: return [2 /*return*/];
        }
    });
}); };
// Whether an element of the mod's is a box the person types into: an ask's reply box or a key box
var isTypedBox = function (element) { return /-reply-|^box-.*-field|^config-.*-input$/.test(element !== null && element !== void 0 ? element : ''); };
// Kept through a reload of the mod, and read back as it loads; drafts for work no longer kept go then
var keepDraft = function ($, key, value) {
    return void update($, draftsKept, function (kept) {
        var next = __assign({}, kept);
        if (value)
            next[key] = value;
        else
            delete next[key];
        return next;
    }).catch(function () { return undefined; });
};
// A work's drafts go once its ask is answered: with `ask`, only the draft typed for that question, as the card's other questions
// keep theirs
var dropDrafts = function ($, id, ask) {
    var isOf = function (key) { return (ask ? key === draftOf(id, ask) : key.startsWith("".concat(id, "|"))); };
    for (var _i = 0, _a = __spreadArray([], drafts.keys(), true); _i < _a.length; _i++) {
        var key = _a[_i];
        if (isOf(key))
            drafts.delete(key);
    }
    void update($, draftsKept, function (kept) { return Object.fromEntries(Object.entries(kept).filter(function (_a) {
        var key = _a[0];
        return !isOf(key);
    })); }).catch(function () { return undefined; });
};
var readDrafts = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var kept, ids, _a, live, _i, live_1, _b, key, value;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0: return [4 /*yield*/, read($, draftsKept).catch(function () { return ({}); })];
            case 1:
                kept = ((_c = (_d.sent())) !== null && _c !== void 0 ? _c : {});
                _a = Set.bind;
                return [4 /*yield*/, read($, todos)];
            case 2:
                ids = new (_a.apply(Set, [void 0, (_d.sent()).map(function (one) { return one.id; })]))();
                live = Object.entries(kept).filter(function (_a) {
                    var _b;
                    var key = _a[0], value = _a[1];
                    return typeof value === 'string' && ids.has((_b = key.split('|')[0]) !== null && _b !== void 0 ? _b : '');
                });
                for (_i = 0, live_1 = live; _i < live_1.length; _i++) {
                    _b = live_1[_i], key = _b[0], value = _b[1];
                    if (!drafts.has(key))
                        drafts.set(key, value);
                }
                if (!(live.length !== Object.keys(kept).length)) return [3 /*break*/, 4];
                return [4 /*yield*/, update($, draftsKept, function () { return Object.fromEntries(live); })];
            case 3:
                _d.sent();
                _d.label = 4;
            case 4: return [2 /*return*/];
        }
    });
}); };
// The line the work last wrote about itself, as it stood when the answer was given: a newer one takes the answer's place
var lineOf = function (one) { var last = ownNote(one); return last ? "".concat(last.at, ":").concat(last.text) : ''; };
// How long the card says what was answered, unless the work writes a newer line first
var ANSWER_SHOWN = 60000;
// An ask's question is one line of at most ASK_TEXT letters; what it is about, its details, is kept whole up to ASK_DETAILS
var ASK_TEXT = 300;
var ASK_DETAILS = 12000;
var sentReplies = new Map();
// An answer on its way, by the work it was written into: that work's next step reads it, and the card it belongs to says so
var pending = new Map();
// Asks of another chat's work replied to here in words that hold them, by work and when it asked: acted on from the moment the reply
// is left, until that chat's own file carries the reply
var actingOn = new Map();
// The asks of this chat's work already answered, by work and when it asked
var answeredAsks = new Set();
// When the ask each work last had answered and cleared was asked, so a reply in words left after a press reaches only that ask
var answeredAt = new Map();
// Answers on their way, so a press hook can wait for the one its press started (a button's handler does not await it)
var answersOnWay = new Set();
// `picked`: what was attached under the box, named on the card after the words; `files`: those and the files the words name, each
// listed for the task with how to open it (filesNote)
var answerAsk = function ($, one, choice, isReply, picked, files) {
    if (isReply === void 0) { isReply = false; }
    if (picked === void 0) { picked = []; }
    if (files === void 0) { files = picked; }
    var run = answerNow($, one, choice, isReply, picked, files);
    if (one.chat)
        return run;
    answersOnWay.add(run);
    void run.finally(function () { return answersOnWay.delete(run); }).catch(function () { return undefined; });
    return run;
};
// Whether an answer settles its ask: a press does, and so does a reply to an ask that wanted words (it gave no buttons of its own)
// or one that begins with the words of one of its buttons, or any reply to what a result still asks (resultAsk): the person's words
// are the answer to it (20 Nov, the person: "if my answer has been sent … that response should be counted towards the question").
// Any other reply, such as a request first, leaves the ask open while the work acts on it
var plainWords = function (text) { return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); };
var settles = function (ask, said, isReply) { var _a; return !isReply || Boolean(ask.isResult) || (!ask.refused && (!((_a = ask.choices) === null || _a === void 0 ? void 0 : _a.length) || ask.choices.some(function (choice) { return plainWords(choice) && "".concat(plainWords(said), " ").startsWith("".concat(plainWords(choice), " ")); }))); };
// The asks a press answered, as `${card}:${at}:${text}`: the panel draws the card answered from the press itself, its block
// gone in the press's own drawing, before the answer is written; the mark goes once the card's file no longer carries the ask
var askPressed = new Set();
var pressedKey = function (id, ask) { return "".concat(id, ":").concat(ask.at, ":").concat(ask.text); };
// The questions answered on a card stay on it with their answers (Todo.answered), the newest ANSWERED_KEPT of them: the card says
// the newest under its to-dos, its Details lists them, and the chat keeps each where it was asked (29 Nov, the person: "the
// question should still remain, so I know what I've answered to and what my answer was")
// A card as the panel draws it: an ask or a gate already pressed is not drawn as still waiting. A card the person dismissed is
// drawn asking nothing. One whose Carry on was pressed is drawn at work from the press (carryPress)
var asPressed = function (cut) {
    var _a, _b, _c;
    var given = carryPressed.has(cut.id) && !cut.chat && isInterrupted(cut) ? __assign(__assign({}, cut), { status: 'working', why: undefined, endedAt: 0 }) : cut;
    var closed = given.status !== 'working' && !given.closedAt && dismissedNow.has(given.id) ? __assign(__assign({}, given), { closedAt: (_a = dismissedNow.get(given.id)) !== null && _a !== void 0 ? _a : (given.endedAt || 1) }) : given;
    var one = closed.closedAt && closed.ask ? __assign(__assign({}, closed), { ask: undefined }) : closed;
    var isAnswered = asksOf(one).some(function (ask) { return askPressed.has(pressedKey(one.id, ask)); });
    var admins = (_b = one.admins) === null || _b === void 0 ? void 0 : _b.filter(function (gate) { return !gatePressed.has(gate.id); });
    if (!isAnswered && (admins === null || admins === void 0 ? void 0 : admins.length) === ((_c = one.admins) === null || _c === void 0 ? void 0 : _c.length))
        return one;
    var asks = isAnswered ? withAsks(one, asksOf(one).filter(function (ask) { return !askPressed.has(pressedKey(one.id, ask)); })) : one;
    return __assign(__assign({}, asks), { admins: (admins === null || admins === void 0 ? void 0 : admins.length) ? admins : undefined });
};
// Where anything is typed for the panel: one box in the bar above the prompt (band.tsx), a site of its own that the pane's
// scrolling does not reach. The desktop app keeps moving a pane's window back to a box that holds the cursor inside it, many times a
// second, and reports each move as the person's own scroll (found live, 15 Nov), so nothing is typed inside the panel there. The
// box is there only once the person asks for it, with a press on a block or a card: Answer in words, Type it, Paste it, Change
// something, or Continue on a result; Close takes it away again.
// A bar the person folded shows nothing of the mod's, one of the app's surveys takes its place, and the terminal's bar draws no
// field: there the block keeps one field of its own, so words can always be typed somewhere (repliesInBar)
var barBoxes = new Set();
var repliesInBar = function (surface) { return barBoxes.has(surface); };
// When the bar's box last took the cursor or a letter, 0 once the cursor is known to have left it or its words were sent: the bar
// gives its own drawing again for BAR_BOX_HELD after it (band.tsx, barHeld), and the mod puts off its other redraws for TYPING
// after it (isBoxHeld). The app may say nothing when the cursor leaves for the chat's own box, so both end by themselves
var barBoxAt = 0;
var BAR_BOX_HELD = 300000;
var isBarBox = function (element) { return /^band-.*-reply-/.test(element !== null && element !== void 0 ? element : ''); };
var barOpen;
var isBarOpen = function (kind, id) { return (barOpen === null || barOpen === void 0 ? void 0 : barOpen.kind) === kind && barOpen.id === id; };
// The question of a card the box is open for: the one it was opened on, or, once that one is gone from the card (asked again in its
// place), the card's newest
var barAskOf = function (one) { var _a; return (isBarOpen('answer', one.id) ? ((_a = asksOf(one).find(function (ask) { return askMark(ask) === (barOpen === null || barOpen === void 0 ? void 0 : barOpen.mark); })) !== null && _a !== void 0 ? _a : one.ask) : undefined); };
var isReplyOpen = function (one, ask) {
    if (ask === void 0) { ask = one.ask; }
    var open = barAskOf(one);
    return Boolean(open && ask && isSameAsk(open, ask));
};
// Closed for what it was open for, as that is answered or goes; the caller draws again
var closeBarOf = function (id) { return void ((barOpen === null || barOpen === void 0 ? void 0 : barOpen.id) === id && ((barOpen = undefined), (barBoxAt = 0))); };
// The open box's own name, the same through a new question of its task, and a new one after each thing sent from it
var barBoxKey = function () { var _a, _b; return (barOpen ? "band-".concat(barOpen.id, "-reply-").concat(barOpen.kind, "-").concat(isBoxKind(barOpen.kind) ? ((_a = boxTries.get(barOpen.id)) !== null && _a !== void 0 ? _a : 0) : ((_b = replies.get(barOpen.id)) !== null && _b !== void 0 ? _b : 0), "-").concat(barOpen.mark) : ''); };
// What is typed in it and not sent, kept for an answer, a change and a result (never for a key or a password)
var barDraft = function () { return (barOpen ? "".concat(barOpen.id, "|").concat(barOpen.kind === 'answer' ? barOpen.mark : barOpen.kind) : ''); };
// This chat's cards that wait for an answer
var asksForBar = function (cards) { return cards.filter(function (one) { return !one.parentId && !one.chat && Boolean(asPressed(one).ask) && !isActingOnReply(one); }); };
// (or another chat's, whose question is answered here too)
var barTarget = function (cards) { return ((barOpen === null || barOpen === void 0 ? void 0 : barOpen.kind) === 'answer' ? __spreadArray(__spreadArray([], asksForBar(cards), true), cardsOf(othersKept !== null && othersKept !== void 0 ? othersKept : []), true).find(function (one) { return Boolean(barAskOf(one)); }) : undefined); };
// A card's blocks moved under the pointer: what the panel draws above them, or which blocks they are, changed a moment before a press on one of them. The press
// was aimed at what stood there before, so it does nothing, and the block says so (19 Nov: an empty space above closed as the person
// reached for Answer in words on one card, and the same button of the card below slid under the pointer: the press, the box and the
// answer went to that other task). Judged on the list as last drawn on the desktop: what stands above each card's first block
// (askAbove), and when that last changed (askMovedAt)
var askAbove = new Map();
var askMovedAt = new Map();
// (a person takes about half a second to see a change and a little more to stop a click already on its way)
var MOVED_HOLD = 1500;
var isMovedUnder = function (card) { var _a; return pressedAt - ((_a = askMovedAt.get(card)) !== null && _a !== void 0 ? _a : -Infinity) < MOVED_HOLD; };
// The blocks a press was held back on, by block, with when the block came: it says so until it is pressed again or goes
var movedPresses = new Map();
// The list as just drawn on the desktop: each card whose block moved is marked so from `at`
// A card whose blocks were not on the list as last drawn came up under the pointer too (2 Dec: a task took its key's box off its card and
// put a permission up in its place, and the person's press went to it). Only timed: the test kit presses a block as it comes
var markMoved = function (now, at) {
    for (var _i = 0, now_2 = now; _i < now_2.length; _i++) {
        var _a = now_2[_i], card = _a[0], sign = _a[1];
        if (askAbove.has(card) ? askAbove.get(card) !== sign : isDrawTimed)
            askMovedAt.set(card, at);
    }
    askAbove.clear();
    for (var _b = 0, now_3 = now; _b < now_3.length; _b++) {
        var _c = now_3[_b], card = _c[0], sign = _c[1];
        askAbove.set(card, sign);
    }
};
// The bar's own id on each surface, as its drawing is asked for: where the cursor is put when the box opens
var barIds = new Map();
// What was typed in the bar's box is its card's: when the work has since put a new question in place of the one the box was
// opened on, the words are shown under that question too, in the box as it is opened again and in the card's own field when the
// bar folds. Only the words of the box the person last had open for that card (barLeft), never those of an older question
var barLeft = new Map();
var carryDraft = function ($, one, from) {
    if (!one.ask || !from)
        return;
    var to = draftOf(one.id, one.ask);
    var typed = drafts.get(from);
    if (from === to || !typed || drafts.get(to))
        return;
    drafts.set(to, typed);
    keepDraft($, to, typed);
    drafts.delete(from);
    keepDraft($, from, undefined);
};
// Opens the one box for something, or closes it (no `to`). Opening it, the cursor is asked into the box: the app gives it only
// where the bar already holds the keys, so where it does not the person clicks the box
var openBar = function ($, to, surface) {
    var _a, _b;
    var was = barOpen;
    // What was half typed for a question is kept for its card; a box for a change or a result, closed, is a new one, empty, next time
    if ((was === null || was === void 0 ? void 0 : was.kind) === 'answer')
        barLeft.set(was.id, barDraft());
    if (was && (was.kind === 'change' || was.kind === 'continue'))
        (drafts.delete(barDraft()), keepDraft($, barDraft(), undefined), replies.set(was.id, ((_a = replies.get(was.id)) !== null && _a !== void 0 ? _a : 0) + 1));
    var ask = (to === null || to === void 0 ? void 0 : to.kind) === 'answer' ? (_b = to.one) === null || _b === void 0 ? void 0 : _b.ask : undefined;
    var next = to && (to.kind !== 'answer' || ask) ? to : undefined;
    if ((next === null || next === void 0 ? void 0 : next.one) && ask)
        (carryDraft($, next.one, barLeft.get(next.id)), barLeft.delete(next.id));
    barOpen = next ? { kind: next.kind, id: next.id, mark: ask ? askMark(ask) : '' } : undefined;
    barKeyTyped.clear();
    if (next && isBoxKind(next.kind))
        (boxHeldReply.delete(next.id), boxSaid.delete(next.id));
    barBoxAt = 0;
    // (and the box in a Details tab: the press was on a button elsewhere, so the cursor has left it)
    paneBoxAt = 0;
    isBarSettling = false;
    presses += 1;
    boxPresses += 1;
    freeTimes($);
    redraw($);
    var bar = barIds.get(surface);
    if (!next || !bar)
        return;
    void $.ui
        .focus({ requestId: bar, key: barBoxKey() })
        .then(function (r) { var _a; return recordEvent($, 'focus-call', { deny: (_a = r.deny) !== null && _a !== void 0 ? _a : null }); })
        .catch(function (err) { return recordEvent($, 'focus-call', { failed: String(err).slice(0, 80) }); });
};
// A reply sent from the bar's box answers what its card asks as it is sent: the box may have been drawn for an earlier question.
// On its way from the press itself, as an answer from the card is (answersOnWay)
var sendFromBar = function ($, id, value) {
    // The pictures and files attached under the box go with the words, and the box is clear of them at once
    var picked = takeAttached(id);
    // (the question the box was opened on, of the card's open questions, as it is sent)
    var mark = (barOpen === null || barOpen === void 0 ? void 0 : barOpen.kind) === 'answer' && barOpen.id === id ? barOpen.mark : '';
    var run = (function () { return __awaiter(_this, void 0, void 0, function () {
        var one, _a, _b, files, _c, _d, _e, ask;
        var _f, _g;
        return __generator(this, function (_h) {
            switch (_h.label) {
                case 0: return [4 /*yield*/, read($, todos)];
                case 1:
                    if (!((_f = (_h.sent()).find(function (card) { return card.id === id; })) !== null && _f !== void 0)) return [3 /*break*/, 2];
                    _a = _f;
                    return [3 /*break*/, 4];
                case 2:
                    _b = cardsOf;
                    return [4 /*yield*/, ownOthers($)];
                case 3:
                    _a = _b.apply(void 0, [_h.sent()]).find(function (card) { return card.id === id; });
                    _h.label = 4;
                case 4:
                    one = _a;
                    _c = [[]];
                    _d = Set.bind;
                    _e = [__spreadArray([], picked, true)];
                    return [4 /*yield*/, pathsIn($, value)];
                case 5:
                    files = __spreadArray.apply(void 0, _c.concat([new (_d.apply(Set, [void 0, __spreadArray.apply(void 0, _e.concat([(_h.sent()), true]))]))(), true]));
                    ask = one ? ((_g = asksOf(one).find(function (other) { return askMark(other) === mark; })) !== null && _g !== void 0 ? _g : one.ask) : undefined;
                    if (!(one && ask && (value.trim() || files.length))) return [3 /*break*/, 7];
                    return [4 /*yield*/, answerAsk($, askView(one, ask), value, true, picked, files)];
                case 6:
                    _h.sent();
                    _h.label = 7;
                case 7: return [2 /*return*/];
            }
        });
    }); })();
    answersOnWay.add(run);
    void run.finally(function () { return answersOnWay.delete(run); }).catch(function () { return undefined; });
    return run;
};
// Message, on a card of this chat's that works or has finished: the same box, opened for a card that asks nothing. What is sent from it
// goes to that task as the person's own words, which carries it on from the submit's or the press's own hook (answersOnWay,
// toEnded), never from a timer, and the chat is only told, with no turn of its own
// (a finished one with to-dos left open too: the person may write to any task that works or has finished, 19 Nov)
// (and one the person stopped: their message carries it on from where it stopped, as the chat's own box does after its Stop, 24 Nov)
var canChange = function (one) { return !one.chat && !one.parentId && (one.status === 'working' || one.status === 'done' || one.status === 'failed' || (one.status === 'stopped' && Boolean(one.byYou))) && !needsPerson(one); };
// A message goes the one way from both places the person writes to a task: the box above the chat that Message opens, and the box
// at the bottom of the task's Details. Send hands it to the task, which reads it at its next step: Claude Code queues a message to a
// task at work until its next tool round, and starts a paused or finished one with it at once. Stop and send, while it works, stops
// it first (interruptStep) and starts it again with the message: Claude Code has no way to cut only the step a task is on, and its
// stop ends the task's own commands and helpers too (engine 2.1.326, read 19 Nov). The files picked with Attach go with it, each by
// its path: a message to a task is text alone
var sendChange = function ($, id, value, isNow) {
    if (isNow === void 0) { isNow = false; }
    var files = takeAttached(id);
    var run = changeTask($, id, value.trim(), files, isNow);
    answersOnWay.add(run);
    void run.finally(function () { return answersOnWay.delete(run); }).catch(function () { return undefined; });
    return run;
};
// The files picked for a message to each task, by its card, until the message goes or the person takes one off
// (also under the box that answers a card's question in words, and under Message on a result: by the result's id)
var attached = new Map();
var ATTACH_MOST = 20;
// Taken for what is sent: the box's files go with it, and its line about the clipboard with them
var takeAttached = function (id) {
    var _a;
    var files = (_a = attached.get(id)) !== null && _a !== void 0 ? _a : [];
    attached.delete(id);
    attachSaid.delete(id);
    pastesTaken.delete(id);
    return files;
};
// What Paste said, by the box's id, when the clipboard held nothing to attach; it goes with the next file attached or sent
var attachSaid = new Map();
// Where pasted pictures are kept: the person's own memory folder, never the repo or a shared place
var attachedDir = function () { return "".concat(dir, "/attached"); };
// A file attached as a tile is drawn: by its kind, as what a task made is (files.tsx)
var attachedMade = function (path) { return ({ path: path, name: fileName(path), kind: madeKind(path).kind }); };
// Each tile's small copy, where one is made, as a task's files have theirs: the picture, a PDF's first page, what Quick Look draws of a
// video or a document; any other file keeps its icon
var attachedFace = function (path) { var _a; return (_a = faces.get(faceKey(attachedMade(path)))) !== null && _a !== void 0 ? _a : undefined; };
// What the drawing of a box's files depends on, for the drawings given again while a box is typed in (barShape, paneBoxShape)
var attachShape = function (id) { var _a, _b, _c; return JSON.stringify([(_a = attached.get(id)) !== null && _a !== void 0 ? _a : [], ((_b = attached.get(id)) !== null && _b !== void 0 ? _b : []).map(function (path) { return Boolean(attachedFace(path)); }), (_c = attachSaid.get(id)) !== null && _c !== void 0 ? _c : '']); };
// The files go under the box at once, each with its icon; the small copies follow, one after another, and the box is drawn again
var addAttached = function ($, id, picked) { return __awaiter(_this, void 0, void 0, function () {
    var missing, _i, missing_1, one, face;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                attached.set(id, __spreadArray([], new Set(__spreadArray(__spreadArray([], ((_a = attached.get(id)) !== null && _a !== void 0 ? _a : []), true), picked, true)), true).slice(0, ATTACH_MOST));
                attachSaid.delete(id);
                ((presses += 1), (boxPresses += 1), drawAgain($, true));
                missing = picked.map(attachedMade).filter(function (one) { return !faces.has(faceKey(one)) && !facesLoading.has(faceKey(one)); });
                if (!missing.length)
                    return [2 /*return*/];
                _i = 0, missing_1 = missing;
                _b.label = 1;
            case 1:
                if (!(_i < missing_1.length)) return [3 /*break*/, 4];
                one = missing_1[_i];
                facesLoading.add(faceKey(one));
                return [4 /*yield*/, makeFace($, one).catch(function (err) { return (log($, "small copy of an attached file not made: ".concat(String(err))), null); })];
            case 2:
                face = _b.sent();
                faces.set(faceKey(one), face);
                facesMade += 1;
                facesLoading.delete(faceKey(one));
                _b.label = 3;
            case 3:
                _i++;
                return [3 /*break*/, 1];
            case 4:
                ;
                ((presses += 1), (boxPresses += 1), drawAgain($, true));
                return [2 /*return*/];
        }
    });
}); };
// Where a paste is saved, named by when it was pasted, as a person reads it: pasted-19-Nov-14.05.09.png
var pastedPath = function ($, ending) { return __awaiter(_this, void 0, void 0, function () {
    var at, _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = Date.bind;
                return [4 /*yield*/, nowOf($)];
            case 1:
                at = new (_a.apply(Date, [void 0, _b.sent()]))();
                return [2 /*return*/, "".concat(attachedDir(), "/pasted-").concat(at.getDate(), "-").concat(MONTHS[at.getMonth()], "-").concat([at.getHours(), at.getMinutes(), at.getSeconds()].map(function (n) { return String(n).padStart(2, '0'); }).join('.'), ".").concat(ending)];
        }
    });
}); };
// The long pastes taken out of each box (pasting.ts), by its id, until sent or taken off
var pastesTaken = new Map();
var withoutPastes = function (id, value) { var _a; return withoutTaken(value, ((_a = pastesTaken.get(id)) !== null && _a !== void 0 ? _a : []).map(function (one) { return one.text; })); };
var pasteOut = function ($, id, was, value) {
    var _a, _b;
    var _c = pasteIn(was, value, ((_a = pastesTaken.get(id)) !== null && _a !== void 0 ? _a : []).map(function (one) { return one.text; })), kept = _c.kept, text = _c.text;
    if (!text)
        return kept;
    var taken = { text: text };
    pastesTaken.set(id, __spreadArray(__spreadArray([], ((_b = pastesTaken.get(id)) !== null && _b !== void 0 ? _b : []), true), [taken], false).slice(-ATTACH_MOST));
    void (function () { return __awaiter(_this, void 0, void 0, function () {
        var _a, clip, _b;
        var _c, _d;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    _a = taken;
                    return [4 /*yield*/, pastedPath($, 'md')];
                case 1:
                    _a.path = _e.sent();
                    if (!(value.length >= FIELD_MOST)) return [3 /*break*/, 3];
                    return [4 /*yield*/, runOn($, clipText(isWindows, isLinux)).catch(function () { return undefined; })];
                case 2:
                    _b = ((_d = (_c = (_e.sent())) === null || _c === void 0 ? void 0 : _c.stdout) !== null && _d !== void 0 ? _d : '');
                    return [3 /*break*/, 4];
                case 3:
                    _b = '';
                    _e.label = 4;
                case 4:
                    clip = _b;
                    return [4 /*yield*/, $.fs.write(taken.path, "".concat(hideKeys(pasteWhole(text, clip).trim()), "\n"))];
                case 5:
                    _e.sent();
                    return [4 /*yield*/, addAttached($, id, [taken.path])];
                case 6:
                    _e.sent();
                    return [2 /*return*/];
            }
        });
    }); })().catch(function (err) { return log($, "long paste not attached: ".concat(String(err))); });
    return kept;
};
// Typed into a box that takes files: kept as its draft; a box a long paste was taken out of is drawn anew, by its key
var pasteBoxes = new Set();
var typedInto = function ($, id, draft, value) {
    var _a, _b;
    var kept = pasteOut($, id, (_a = drafts.get(draft)) !== null && _a !== void 0 ? _a : '', value);
    drafts.set(draft, kept);
    keepDraft($, draft, kept || undefined);
    if (kept === value)
        return;
    replies.set(id, ((_b = replies.get(id)) !== null && _b !== void 0 ? _b : 0) + 1);
    // (and takes the cursor in Details too: the app gives it to a box with autoFocus when the one that had it goes)
    pasteBoxes.add(paneBoxKey(id));
    drawnDrafts.set(draft, kept);
    ((presses += 1), (boxPresses += 1), drawAgain($, true));
};
// Paste: what the computer's clipboard holds goes under the box. Files of any kind copied in the Finder go by their own paths; a picture
// copied (a screenshot taken to the clipboard, an image copied from a page) is saved as a PNG in the memory folder first. The box
// itself takes only words: the app gives a mod's field no pasted picture, nor a dropped file (engine 2.1.326)
var pastePicture = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var to, r, got;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!canAttach())
                    return [2 /*return*/];
                return [4 /*yield*/, runOn($, ['mkdir', '-p', attachedDir()])];
            case 1:
                _a.sent();
                return [4 /*yield*/, pastedPath($, 'png')];
            case 2:
                to = _a.sent();
                return [4 /*yield*/, runOn($, isWindows ? ['powershell', '-NoProfile', '-NonInteractive', '-STA', '-Command', PASTE_WINDOWS] : isLinux ? ['sh', '-c', PASTE_LINUX, 'sh', to] : ['osascript', '-l', 'JavaScript', '-e', PASTE_MAC, to], __assign({ timeoutMs: 15000 }, (isWindows ? { env: { CODOPUS_PASTE_TO: to } } : {}))).catch(function (err) { return (log($, "clipboard not read: ".concat(String(err))), undefined); })];
            case 3:
                r = _a.sent();
                got = ((r === null || r === void 0 ? void 0 : r.exitCode) === 0 ? r.stdout : '')
                    .split('\n')
                    .map(function (line) { return slashed(line.trim()); })
                    .filter(isAbsPath);
                if (got.length)
                    return [2 /*return*/, addAttached($, id, got)];
                attachSaid.set(id, NOTHING_TO_PASTE);
                ((presses += 1), (boxPresses += 1), drawAgain($, true));
                return [2 /*return*/];
        }
    });
}); };
// Attach opens the computer's own file picker, where the engine runs: so not in a chat run on another Mac over ssh, whose picker
// would open on that Mac's screen (isRunFromAfar). macOS through osascript, Linux through zenity, Windows through Windows
// PowerShell's own Open box, kept in front of the app's window
var canAttach = function () { return !isRunFromAfar; };
var pickFiles = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var r, picked;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!canAttach())
                    return [2 /*return*/];
                return [4 /*yield*/, runOn($, isWindows ? PICK_WINDOWS : isLinux ? PICK_LINUX : PICK_MAC, { timeoutMs: 600000 }).catch(function (err) { return (log($, "files not picked: ".concat(String(err))), undefined); })];
            case 1:
                r = _a.sent();
                if (!r || r.exitCode !== 0)
                    return [2 /*return*/];
                picked = r.stdout
                    .split('\n')
                    .map(function (line) { return slashed(line.trim()); })
                    .filter(isAbsPath);
                if (!picked.length)
                    return [2 /*return*/];
                return [4 /*yield*/, addAttached($, id, picked)];
            case 2:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var unattach = function ($, id, path) {
    var _a, _b;
    var left = ((_a = attached.get(id)) !== null && _a !== void 0 ? _a : []).filter(function (one) { return one !== path; });
    if (left.length)
        attached.set(id, left);
    else
        attached.delete(id);
    pastesTaken.set(id, ((_b = pastesTaken.get(id)) !== null && _b !== void 0 ? _b : []).filter(function (one) { return one.path !== path; }));
    ((presses += 1), (boxPresses += 1), drawAgain($, true));
};
// What is typed for a message to a task, kept under one name wherever it is typed: the box above the chat and the box in Details
// are the same message
var messageDraft = function (id) { return "".concat(id, "|change"); };
// Sent from either box: the words go, the box empties (a new one, by its key), and the box above the chat, open for this task,
// closes
var sendMessageFrom = function ($, id, typed, isNow) {
    var _a, _b;
    var value = withoutPastes(id, typed);
    if (!value.trim() && !((_a = attached.get(id)) === null || _a === void 0 ? void 0 : _a.length))
        return;
    barBoxAt = 0;
    paneBoxAt = 0;
    drafts.delete(messageDraft(id));
    keepDraft($, messageDraft(id), undefined);
    replies.set(id, ((_b = replies.get(id)) !== null && _b !== void 0 ? _b : 0) + 1);
    if (isBarOpen('change', id))
        barOpen = undefined;
    freeTimes($);
    redraw($);
    void sendChange($, id, value, isNow).catch(function (err) { return log($, "message not sent: ".concat(String(err))); });
};
// What is attached under a box: each file as a tile, as a task's files are in its Details, with its small copy or its kind's icon,
// then its name, which opens it, and ✕, which takes it off; and what Paste said when the clipboard held nothing. The terminal
// draws no picture: names alone there, a press taking one off
var ATTACH_COLUMNS = 14;
var attachedRow = function ($, ui, id, key) {
    var _a;
    var files = (_a = attached.get(id)) !== null && _a !== void 0 ? _a : [];
    var said = attachSaid.get(id);
    if (!files.length && !said)
        return null;
    var canDraw = 'Svg' in ui && !('isTerminal' in ui);
    var chars = 0;
    var faceOf = function (path) {
        var face = attachedFace(path);
        if (!face || chars + face.base64.length > TILE_CHARS)
            return undefined;
        chars += face.base64.length;
        return face;
    };
    return (<ui.Box key={"".concat(key, "-files")} flexDirection="column" gap={1} width="100%">
      {files.length ? (<ui.Box flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={1}>
          {files.map(function (path, n) {
                var one = attachedMade(path);
                var remove = function () { return unattach($, id, path); };
                if (!canDraw || !('Svg' in ui))
                    return <ui.Button key={"".concat(key, "-file-").concat(n, "-remove-").concat(presses)} label={"\uD83D\uDCCE ".concat(cut(one.name, 40), " \u2715")} plain dimColor onPress={remove}/>;
                var row = "".concat(key, "-file-").concat(n);
                return (<ui.Box key={row} flexDirection="column" alignItems="flex-start" width={ATTACH_COLUMNS} flexShrink={0}>
                <ui.Svg key={"".concat(row, "-svg")} source={oneTile(one, faceOf(path))} alt={"".concat(madeKindOf(one.kind).one.replace(/^\w/, function (c) { return c.toUpperCase(); }), ": ").concat(one.name)} width={TILE_SHOWN_W} height={TILE_SHOWN_H}/>
                <ui.Box flexDirection="row" alignItems="center" width="100%">
                  <ui.Button key={"".concat(row, "-open-").concat(presses)} label={middleCut(one.name, ATTACH_COLUMNS - 2)} plain onPress={function (press) { return void ((presses += 1), openMade($, one, '', row, press.surface).catch(function (err) { return log($, "attached file not opened: ".concat(String(err))); })); }}/>
                  <ui.Button key={"".concat(row, "-remove-").concat(presses)} label="✕" plain dimColor onPress={remove}/>
                </ui.Box>
              </ui.Box>);
            })}
        </ui.Box>) : null}
      {said ? <ui.Text key={"".concat(key, "-files-said")} color={NEEDS} wrap="wrap">{said}</ui.Text> : null}
    </ui.Box>);
};
// Attach and Paste, where the computer's own picker and clipboard are this one's (canAttach)
var attachButtons = function ($, ui, id, key) {
    return canAttach()
        ? [
            <ui.Button key={"".concat(key, "-attach-").concat(presses, "-").concat(boxPresses)} label="Attach" plain onPress={function () { return void pickFiles($, id).catch(function (err) { return log($, "files not picked: ".concat(String(err))); }); }}/>,
            <ui.Button key={"".concat(key, "-paste-").concat(presses, "-").concat(boxPresses)} label={PASTE} plain onPress={function () { return void pastePicture($, id).catch(function (err) { return log($, "nothing pasted: ".concat(String(err))); }); }}/>,
        ]
        : null;
};
var PASTE = 'Paste';
// The row under a message box, the same in the box above the chat and at the bottom of Details: the files picked, each taken off
// with a press on its name; Attach; then, while the task is in the middle of a step, Stop (it stops, as the chat's own Stop does, and
// the box stays for words that carry it on), Stop and send, and Send, the big one; `close`, the box above the chat's own Close
var SEND_NOW = 'Stop and send';
var messageFoot = function ($, ui, one, key, close) {
    if (close === void 0) { close = null; }
    var typed = function () { var _a; return (_a = drafts.get(messageDraft(one.id))) !== null && _a !== void 0 ? _a : ''; };
    var isMidStep = one.status === 'working';
    return (<ui.Box key={"".concat(key, "-foot")} flexDirection="column" flexShrink={0} gap={1} width="100%">
      {attachedRow($, ui, one.id, key)}
      <ui.Box flexDirection="row" alignItems="center" flexWrap="wrap" gap={1}>
        {attachButtons($, ui, one.id, key)}
        {/* The sends keep together at the right, on the next line when the pane is narrow */}
        <ui.Box flexDirection="row" alignItems="center" gap={1} flexGrow={1} justifyContent="flex-end">
          {isMidStep ? <ui.Button key={"".concat(key, "-stop-").concat(presses, "-").concat(boxPresses)} label={stoppingCards.has(one.id) ? 'Stopping' : 'Stop'} onPress={function () { return stopPressed($, one.id); }}/> : null}
          {isMidStep ? <ui.Button key={"".concat(key, "-now-").concat(presses, "-").concat(boxPresses)} label={SEND_NOW} onPress={function () { return sendMessageFrom($, one.id, typed(), true); }}/> : null}
          <ui.Button key={"".concat(key, "-send-").concat(presses, "-").concat(boxPresses)} label="Send" variant="primary" onPress={function () { return sendMessageFrom($, one.id, typed(), false); }}/>
          {close}
        </ui.Box>
      </ui.Box>
    </ui.Box>);
};
// The box at the bottom of a task's Details, for a task of this chat's that works or has finished and asks nothing: what is typed
// in it is the same message as in the box above the chat (messageDraft), and it goes the same way. The desktop app pulls a pane's
// window back to a box that holds the cursor each time the pane is drawn, and draws the box's ring again: so while it holds the
// cursor or is typed in, the tab is given again as it was, reading nothing, and the mod's own redraws wait (paneBoxAt, isBoxHeld),
// as the box above the chat is held. At the bottom, the pull, should one come, is to where the person types
var paneBoxAt = 0;
var paneBoxIn = '';
var isPaneBox = function (element) { return /^details-.*-reply-/.test(element !== null && element !== void 0 ? element : ''); };
var paneBoxKey = function (id) { var _a; return "details-".concat(id, "-reply-change-").concat((_a = replies.get(id)) !== null && _a !== void 0 ? _a : 0); };
var isPaneBoxHeld = function (paneId, at) { return paneBoxIn === paneId && paneBoxAt > 0 && at - paneBoxAt < BAR_BOX_HELD; };
// The Details drawing given again while its box is held, by pane, with what the box was drawn for: its key and its files
var paneBoxHeld = new Map();
var paneBoxShape = function (id) { return JSON.stringify([paneBoxKey(id), attachShape(id), presses, boxPresses]); };
// The person's messages to a task, in the order sent, the newest MESSAGES_SHOWN of them: each numbered, with when it was sent and
// whether the task has read it, a repeat of earlier words and a Stop and send said too. While some wait, one line says what they
// wait behind: the task reads messages only between its steps
var MESSAGES_SHOWN = 5;
var isFollowed = function (entry) { return entry.kind === 'steer' && (entry.isUnread || entry.isLost || entry.readAt !== undefined); };
var sentList = function (ui, one, now) {
    var all = one.entries.filter(isFollowed);
    if (!all.length)
        return null;
    var from = Math.max(0, all.length - MESSAGES_SHOWN);
    var unread = all.filter(function (entry) { return entry.isUnread; }).length;
    var step = one.running ? "".concat(one.running.label ? "\u201C".concat(cut(one.running.label, 80), "\u201D") : one.running.what, ", has run ").concat(took(now - one.running.at)) : '';
    var meanwhile = !unread
        ? all.some(function (entry) { return entry.isLost; }) && isInterrupted(one)
            ? "This task can't be reached any more, so the chat has your messages. Carry on starts a fresh task in its place."
            : ''
        : one.status !== 'working'
            ? "The task starts again with ".concat(unread === 1 ? 'your message' : 'your messages', ".")
            : needsPerson(one)
                ? "The task reads ".concat(unread === 1 ? 'your message' : 'your messages', " once you answer it above.")
                : "The task reads messages between its steps.".concat(step ? " Its current step, ".concat(step, ".") : '', " Send adds yours after ").concat(unread === 1 ? 'this one' : 'these', ". Stop and send ends that step, so it reads them all now, in this order.");
    return (<ui.Box key={"sent-".concat(one.id)} flexDirection="column" gap={1} width="100%">
      <ui.Box flexDirection="column" width="100%">
        {all.slice(from).map(function (entry, i) {
            var _a;
            var n = from + i + 1;
            var same = all.slice(0, n - 1).findIndex(function (other) { return plainWords(other.text) === plainWords(entry.text); });
            var state = [entry.isLost ? "Didn't reach the task · the chat has it" : entry.isUnread ? 'Not read yet' : "\u2713 Read ".concat(clockAt((_a = entry.readAt) !== null && _a !== void 0 ? _a : 0)), same >= 0 ? "the same words as ".concat(same + 1) : '', entry.isNow ? 'you stopped its step to send it' : ''].filter(Boolean).join(' · ');
            return (<ui.Box key={"sent-".concat(one.id, "-").concat(entry.at)} flexDirection="row" alignItems="flex-start" gap={1} width="100%">
              <ui.Box flexShrink={0} width={String(all.length).length + 7}>
                <ui.Text dimColor wrap="truncate-end">{"".concat(n, "  ").concat(clockAt(entry.at))}</ui.Text>
              </ui.Box>
              <ui.Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
                <ui.Text wrap="truncate-end">{oneLine(entry.text)}</ui.Text>
                <ui.Text dimColor wrap="wrap">{state}</ui.Text>
              </ui.Box>
            </ui.Box>);
        })}
      </ui.Box>
      {meanwhile ? <ui.Text wrap="wrap">{meanwhile}</ui.Text> : null}
    </ui.Box>);
};
var messageBox = function ($, ui, one, paneId, now) {
    if (now === void 0) { now = 0; }
    return (<ui.Box key={"message-".concat(one.id)} flexDirection="column" gap={1} flexShrink={0}>
    {sentList(ui, one, now)}
    {'Input' in ui ? (<ui.Input key={paneBoxKey(one.id)} placeholder="Type your message" value={draftDrawn(messageDraft(one.id))} rows={BOX_ROWS} {...(pasteBoxes.has(paneBoxKey(one.id)) ? { autoFocus: true } : {})} onInput={function (value) {
                typedInto($, one.id, messageDraft(one.id), value);
                holdTimes($);
                paneBoxIn = paneId;
                void $.clock.now().then(function (at) { return (paneBoxAt = at); });
            }} onSubmit={function (value) { return sendMessageFrom($, one.id, value, false); }}/>) : null}
    {messageFoot($, ui, one, "details-".concat(one.id))}
  </ui.Box>);
};
// Stop and send: the task is stopped as Claude Code stops one (TaskStop), which ends its step, its commands and its helpers, and its
// card stays at work, as the message starts it again from its saved conversation (interrupting). Once Claude Code no longer lists it
// as running, at most INTERRUPT_WAIT, the message goes
var interrupting = new Set();
var INTERRUPT_WAIT = 10000;
var interruptStep = function ($, card) { return __awaiter(_this, void 0, void 0, function () {
    var r, from, it;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                interrupting.add(card.id);
                return [4 /*yield*/, $.tool.call({ tool: 'TaskStop', task_id: card.id }).catch(function (err) { return ({ deny: String(err) }); })];
            case 1:
                r = _a.sent();
                if (r.deny)
                    return [2 /*return*/, (interrupting.delete(card.id), log($, "task ".concat(card.id, " not stopped for a message: ").concat(r.deny)), false)];
                return [4 /*yield*/, nowOf($)];
            case 2:
                from = _a.sent();
                _a.label = 3;
            case 3: return [4 /*yield*/, nowOf($)];
            case 4:
                if (!((_a.sent()) - from < INTERRUPT_WAIT)) return [3 /*break*/, 7];
                return [4 /*yield*/, $.agent.list().catch(function () { return []; })];
            case 5:
                it = (_a.sent()).find(function (one) { return one.id === card.id; });
                if (!it || it.status !== 'running')
                    return [3 /*break*/, 7];
                return [4 /*yield*/, $.clock.sleep(250)];
            case 6:
                _a.sent();
                return [3 /*break*/, 3];
            case 7:
                $.clock.after(60000, function () { return void interrupting.delete(card.id); });
                return [2 /*return*/, true];
        }
    });
}); };
// The paths a message names: picked with Attach, or typed or dropped into the box as text (a terminal types a dropped file's path,
// its spaces escaped; a file:// address is a path too). Only the ones that are files on this computer. On Windows a path from a drive
// too, with either slash (C:\x, C:/x, file:///C:/x, quoted where it has spaces), and Git's bash's /c/x, each kept as C:/x
var pathsIn = function ($, said) { return __awaiter(_this, void 0, void 0, function () {
    var found, _loop_2, _i, _a, m;
    var _b, _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                found = new Set();
                _loop_2 = function (m) {
                    var raw, plain, given, path;
                    return __generator(this, function (_g) {
                        switch (_g.label) {
                            case 0:
                                raw = (_d = (_c = (_b = m[1]) !== null && _b !== void 0 ? _b : m[2]) !== null && _c !== void 0 ? _c : m[3]) !== null && _d !== void 0 ? _d : '';
                                plain = /^[A-Za-z]:/.test(raw) ? raw : raw.replace(/\\ /g, ' ');
                                given = (function () {
                                    try {
                                        return decodeURIComponent(plain.replace(/[.,;:)]+$/, ''));
                                    }
                                    catch (_a) {
                                        return plain;
                                    }
                                })();
                                path = isWindows ? keptPath(given.replace(/^\/(?=[A-Za-z]:)/, '')) : given;
                                return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })];
                            case 1:
                                if (((_e = (_g.sent())) === null || _e === void 0 ? void 0 : _e.kind) === 'file')
                                    found.add(path);
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, _a = said.matchAll(isWindows ? PATHS_SAID_WINDOWS : PATHS_SAID);
                _f.label = 1;
            case 1:
                if (!(_i < _a.length)) return [3 /*break*/, 4];
                m = _a[_i];
                return [5 /*yield**/, _loop_2(m)];
            case 2:
                _f.sent();
                _f.label = 3;
            case 3:
                _i++;
                return [3 /*break*/, 1];
            case 4: return [2 /*return*/, __spreadArray([], found, true)];
        }
    });
}); };
var changeTask = function ($_1, id_1, said_1) {
    var args_1 = [];
    for (var _i = 3; _i < arguments.length; _i++) {
        args_1[_i - 3] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, id_1, said_1], args_1, true), void 0, function ($, id, said, picked, isNow) {
        var card, wasHeld, at, files, _a, _b, _c, shown, earlier, words, _d, text, sent, told, _e;
        var _f;
        if (picked === void 0) { picked = []; }
        if (isNow === void 0) { isNow = false; }
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0: return [4 /*yield*/, read($, todos)];
                case 1:
                    card = (_g.sent()).find(function (one) { return one.id === id; });
                    if (!card || (!said && !picked.length) || card.chat || card.parentId)
                        return [2 /*return*/];
                    wasHeld = isHeld(card);
                    if (!wasHeld) return [3 /*break*/, 3];
                    return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (one.id === id && one.byYou ? __assign(__assign({}, one), { byYou: __assign(__assign({}, one.byYou), { isLifted: true }) }) : one); }); })];
                case 2:
                    _g.sent();
                    _g.label = 3;
                case 3: return [4 /*yield*/, nowOf($)];
                case 4:
                    at = _g.sent();
                    _a = [[]];
                    _b = Set.bind;
                    _c = [__spreadArray([], picked, true)];
                    return [4 /*yield*/, pathsIn($, said)];
                case 5:
                    files = __spreadArray.apply(void 0, _a.concat([new (_b.apply(Set, [void 0, __spreadArray.apply(void 0, _c.concat([(_g.sent()), true]))]))(), true]));
                    shown = __spreadArray([said], picked.map(function (path) { return "\uD83D\uDCCE ".concat(fileName(path)); }), true).filter(Boolean).join('\n');
                    earlier = card.entries.filter(function (entry) { return entry.kind === 'steer' && entry.isUnread; }).map(function (entry) { return entry.text; });
                    return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (one.id === id ? __assign(__assign({}, one), { entries: __spreadArray(__spreadArray([], one.entries, true), [{ at: at, kind: 'steer', text: shown, isUnread: true }], false).slice(-ENTRIES_KEPT) }) : one); }); })
                        // (and quoted over the chat's replies about it from now: colours.tsx)
                    ];
                case 6:
                    _g.sent();
                    // (and quoted over the chat's replies about it from now: colours.tsx)
                    void writtenOnCard($, id, shown).catch(function (err) { return log($, "message on a card not kept for quotes: ".concat(String(err))); });
                    words = "".concat(said || '(no words, only the files below)').concat(filesNote(files));
                    _d = isNow && card.status === 'working';
                    if (!_d) return [3 /*break*/, 8];
                    return [4 /*yield*/, interruptStep($, card)];
                case 7:
                    _d = (_g.sent());
                    _g.label = 8;
                case 8:
                    if (!_d) return [3 /*break*/, 12];
                    return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (one.id === id ? __assign(__assign({}, one), { entries: one.entries.map(function (entry) { return (entry.kind === 'steer' && entry.at === at ? __assign(__assign({}, entry), { isNow: true }) : entry); }) }) : one); }); })];
                case 9:
                    _g.sent();
                    return [4 /*yield*/, toEnded($, card, id, MESSAGE_NOW(words, earlier), { text: shown, ask: CHANGE_WHAT, at: at, line: lineOf(card), isCard: true })];
                case 10:
                    _g.sent();
                    return [4 /*yield*/, tellChat($, named(CHANGE_TOLD(titleOf(card), "\u201C".concat(cut(shown, 120), "\u201D"))))];
                case 11: return [2 /*return*/, void (_g.sent())];
                case 12:
                    text = card.status === 'working' ? MESSAGE_SENT(words) : wasHeld ? STOPPED_ASKED(words) : CHANGE_ASKED(words);
                    sent = { text: shown, ask: CHANGE_WHAT, at: at, line: lineOf(card), isCard: true };
                    return [4 /*yield*/, read($, todos)];
                case 13:
                    if (!(((_f = (_g.sent()).find(function (one) { return one.id === id; })) === null || _f === void 0 ? void 0 : _f.status) === 'working')) return [3 /*break*/, 15];
                    return [4 /*yield*/, tell($, id, text)];
                case 14:
                    _e = _g.sent();
                    return [3 /*break*/, 16];
                case 15:
                    _e = undefined;
                    _g.label = 16;
                case 16:
                    told = _e;
                    if (!(told && !told.deny)) return [3 /*break*/, 17];
                    (writtenIn($, id, id), sentReplies.set(id, __assign(__assign({}, sent), { to: 'work' })), redraw($));
                    return [3 /*break*/, 19];
                case 17: return [4 /*yield*/, toEnded($, card, id, text, sent)];
                case 18:
                    _g.sent();
                    _g.label = 19;
                case 19: return [4 /*yield*/, tellChat($, named(CHANGE_TOLD(titleOf(card), "\u201C".concat(cut(shown, 120), "\u201D"))))];
                case 20:
                    _g.sent();
                    return [2 /*return*/];
            }
        });
    });
};
var answerNow = function ($_1, one_1, choice_1) {
    var args_1 = [];
    for (var _i = 3; _i < arguments.length; _i++) {
        args_1[_i - 3] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, one_1, choice_1], args_1, true), void 0, function ($, one, choice, isReply, picked, files) {
        var ask, words, said, note, target, asked, mark, line, isCleared, steerAt, at_2, err_1, isBack, _a, _b, _c, _d;
        var _e;
        var _f, _g;
        if (isReply === void 0) { isReply = false; }
        if (picked === void 0) { picked = []; }
        if (files === void 0) { files = picked; }
        return __generator(this, function (_h) {
            switch (_h.label) {
                case 0:
                    // Another chat's question: the answer is left for that chat, which answers it as a press there would (sharing.tsx)
                    if (one.chat)
                        return [2 /*return*/, answerElsewhere($, one, choice, isReply, files)];
                    ask = one.ask;
                    words = choice.trim();
                    said = __spreadArray([words], picked.map(function (path) { return "\uD83D\uDCCE ".concat(fileName(path)); }), true).filter(Boolean).join(' ');
                    note = isReply ? filesNote(files) : '';
                    if (!ask || !said)
                        return [2 /*return*/];
                    target = (_f = ask.from) !== null && _f !== void 0 ? _f : one.id;
                    // (a reply that leaves the question open is the person's words all the same, for progress/: progress.tsx)
                    if (!settles(ask, words, isReply))
                        return [2 /*return*/, (queueSoon($, { kind: 'answer', task: one.id, title: titleOf(one), text: "Question: ".concat(ask.text, "\nAnswer: ").concat(said) }), holdAsk($, one, ask, said, target, note))
                            // The amber goes and the box clears at once. Only the first answer to the ask it was made for counts: a second press, or a press
                            // on an ask the work has since replaced, sends nothing. Marked before anything is awaited, so two presses at once count once
                        ];
                    asked = "".concat(one.id, ":").concat(ask.at, ":").concat(ask.text);
                    if (answeredAsks.has(asked))
                        return [2 /*return*/];
                    answeredAsks.add(asked);
                    mark = pressedKey(one.id, ask);
                    askPressed.add(mark);
                    // Its reply box in the bar goes with the answer, and is closed when the same work asks again; one open for another question of
                    // the card stays
                    if (isBarOpen('answer', one.id) && (barOpen === null || barOpen === void 0 ? void 0 : barOpen.mark) === askMark(ask))
                        closeBarOf(one.id);
                    line = lineOf(one);
                    sentReplies.set(one.id, __assign(__assign({ text: said, ask: ask.text }, (ask.details ? { details: ask.details } : {})), { to: 'sending', at: Infinity, line: line, isCard: true, askAt: ask.at }));
                    if (isReply)
                        freeTimes($);
                    redraw($);
                    isCleared = false;
                    steerAt = 0;
                    _h.label = 1;
                case 1:
                    _h.trys.push([1, 5, , 9]);
                    return [4 /*yield*/, nowOf($)];
                case 2:
                    at_2 = _h.sent();
                    steerAt = at_2;
                    // Set afresh on each run of the change, as it runs again on a list written meanwhile
                    return [4 /*yield*/, changeTodos($, function (list) {
                            return ((isCleared = false), list).map(function (card) { return (card.id === one.id && hasAsk(card, ask) ? ((isCleared = true), __assign(__assign({}, withAnswered(dropAsk(card, ask), ask, said, at_2, Boolean(ask.refused) && !isReply)), { entries: __spreadArray(__spreadArray([], card.entries, true), [{ at: at_2, kind: 'steer', text: isReply ? said : "".concat(said, " \u2014 to: ").concat(ask.text) }], false).slice(-ENTRIES_KEPT) })) : card); });
                        })];
                case 3:
                    // Set afresh on each run of the change, as it runs again on a list written meanwhile
                    _h.sent();
                    askPressed.delete(mark);
                    // The work has since asked something else, or it was answered elsewhere: nothing went, and the card shows what it carries now
                    if (!isCleared)
                        return [2 /*return*/, void (((_g = sentReplies.get(one.id)) === null || _g === void 0 ? void 0 : _g.to) === 'sending' && sentReplies.delete(one.id), redraw($))
                            // Only words typed in its box are the person's to quote over replies: a button pressed is no words of theirs (7 Dec, the person,
                            // of a result headed “Release it”: "My quote should be the actual words that I said for those problems")
                        ];
                    // Only words typed in its box are the person's to quote over replies: a button pressed is no words of theirs (7 Dec, the person,
                    // of a result headed “Release it”: "My quote should be the actual words that I said for those problems")
                    if (isReply)
                        void writtenOnCard($, one.id, said).catch(function (err) { return log($, "answer on a card not kept for quotes: ".concat(String(err))); });
                    return [4 /*yield*/, answerCleared($, one, ask, said, isReply, target, at_2, line, note)];
                case 4:
                    _h.sent();
                    return [3 /*break*/, 9];
                case 5:
                    err_1 = _h.sent();
                    // It did not reach the work: the card says so, and its buttons come back to be pressed again, with nothing of the answer left
                    askPressed.delete(mark);
                    answeredAsks.delete(asked);
                    if (answeredAt.get(one.id) === ask.at)
                        answeredAt.delete(one.id);
                    if (pending.get(target) === one.id)
                        pending.delete(target);
                    _a = !isCleared;
                    if (_a) return [3 /*break*/, 7];
                    return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (card) { return (card.id === one.id && !hasAsk(card, ask) ? __assign(__assign({}, withoutAnswered(withAsks(card, __spreadArray(__spreadArray([], asksOf(card), true), [ask], false)), ask)), { entries: card.entries.filter(function (entry) { return !(entry.kind === 'steer' && entry.at === steerAt); }) }) : card); }); }).then(function () { return true; }).catch(function () { return false; })];
                case 6:
                    _a = (_h.sent());
                    _h.label = 7;
                case 7:
                    isBack = _a;
                    _c = (_b = sentReplies).set;
                    _d = [one.id];
                    _e = { text: said, ask: ask.text, to: 'failed' };
                    return [4 /*yield*/, nowOf($)];
                case 8:
                    _c.apply(_b, _d.concat([(_e.at = _h.sent(), _e.line = line, _e.isCard = true, _e.askAt = ask.at, _e)]));
                    // and when even that could not be written, the chat is told, so the ask is not lost unseen
                    if (!isBack)
                        $.ui.log("Your answer \u201C".concat(cut(said, 120), "\u201D to \"").concat(titleOf(one), "\" didn't reach its task, and the question couldn't be put back on its card. Type your answer in this chat instead. The question: ").concat(ask.text));
                    redraw($);
                    throw err_1;
                case 9: return [2 /*return*/];
            }
        });
    });
};
// The rest of an answer once its ask is cleared from the card's file: written into its task at a step, or sent to it paused
var answerCleared = function ($_1, one_1, ask_1, said_1, isReply_1, target_1, at_3, line_1) {
    var args_1 = [];
    for (var _i = 8; _i < arguments.length; _i++) {
        args_1[_i - 8] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, one_1, ask_1, said_1, isReply_1, target_1, at_3, line_1], args_1, true), void 0, function ($, one, ask, said, isReply, target, at, line, note) {
        var isRelease, _a, run, isRun, back, sent, to, _b, _c, working, told, _d;
        var _e, _f, _g, _h, _j, _k, _l;
        if (note === void 0) { note = ''; }
        return __generator(this, function (_m) {
            switch (_m.label) {
                case 0:
                    answeredAt.set(one.id, ask.at);
                    dropDrafts($, one.id, ask);
                    replies.set(one.id, ((_e = replies.get(one.id)) !== null && _e !== void 0 ? _e : 0) + 1);
                    _a = !isReply && !ask.refused && Boolean(ask.release) && ((_f = ask.choices) === null || _f === void 0 ? void 0 : _f[0]) === said;
                    if (!_a) return [3 /*break*/, 2];
                    return [4 /*yield*/, allowRelease($, one.id, (_g = ask.release) !== null && _g !== void 0 ? _g : '').catch(function (err) { return (void log($, "release not allowed by the press: ".concat(String(err))), false); })];
                case 1:
                    _a = (_m.sent());
                    _m.label = 2;
                case 2:
                    isRelease = _a;
                    run = ask.refused && !isReply && said === ALLOW ? runAsked.get(one.id) : undefined;
                    isRun = Boolean(run && run.askAt === ask.at && run.command === ask.copy);
                    back = isReply || isRelease || ask.refused ? {} : { asked: ask, target: target };
                    sent = __assign(__assign(__assign(__assign({ text: said, ask: ask.text }, (ask.details ? { details: ask.details } : {})), { at: at, line: line, isCard: true, askAt: ask.at }), (ask.refused && !isReply ? { isPress: true } : {})), back);
                    sentReplies.set(one.id, __assign(__assign({}, sent), { to: 'sending' }));
                    redraw($);
                    // The card says the answer for ANSWER_SHOWN, and no more after
                    $.clock.after(ANSWER_SHOWN + 50, function () { return drawAgain($); });
                    if (!ask.refused) return [3 /*break*/, 6];
                    if (!(isRun && run)) return [3 /*break*/, 4];
                    return [4 /*yield*/, startRun($, one, run)];
                case 3:
                    _c = _m.sent();
                    return [3 /*break*/, 5];
                case 4:
                    _c = !isReply && said === ALLOW
                        ? "".concat(RUN_GONE((_h = ask.copy) !== null && _h !== void 0 ? _h : ask.text)).concat(note)
                        : "".concat(REFUSAL_ANSWERED((_j = ask.copy) !== null && _j !== void 0 ? _j : ask.text, said, isReply)).concat(note);
                    _m.label = 5;
                case 5:
                    _b = _c;
                    return [3 /*break*/, 7];
                case 6:
                    _b = ask.rule
                        ? "".concat(CONNECTOR_ANSWERED(ask.rule, said, isReply)).concat(note)
                        : isReply
                            ? "".concat(who(true), " replied to your question (\"").concat(ask.text, "\"), in their own words: ").concat(said).concat(note)
                            : "".concat(who(true), " pressed \"").concat(said, "\" in answer to your question: ").concat(ask.text).concat(isRelease ? "\n".concat(RELEASE_PRESSED((_k = ask.release) !== null && _k !== void 0 ? _k : '')) : '');
                    _m.label = 7;
                case 7:
                    to = _b;
                    // The answer goes into the queue of progress/, where it may tick or add next steps (progress.tsx)
                    if (!ask.refused) {
                        queueSoon($, { kind: 'answer', task: one.id, title: titleOf(one), text: "Question: ".concat(ask.text).concat(ask.details ? "\n".concat(ask.details) : '', "\nAnswer: ").concat(said) });
                    }
                    return [4 /*yield*/, read($, todos)];
                case 8:
                    working = ((_l = (_m.sent()).find(function (card) { return card.id === one.id; })) === null || _l === void 0 ? void 0 : _l.status) === 'working';
                    if (!working) return [3 /*break*/, 10];
                    return [4 /*yield*/, tell($, target, to)];
                case 9:
                    _d = _m.sent();
                    return [3 /*break*/, 11];
                case 10:
                    _d = undefined;
                    _m.label = 11;
                case 11:
                    told = _d;
                    // A press on a blocked command starts no task again and is never sent twice: a task at a step reads it there, and one that has
                    // ended hears what the command printed when it ends (runit.tsx), or nothing of a command that was not run
                    if (ask.refused && !isReply) {
                        if (told && !told.deny)
                            writtenIn($, target, one.id);
                        else
                            void log($, "".concat(said, " on a blocked command of ").concat(target, ", which is not at a step: it is not started again for it"));
                        sentReplies.set(one.id, __assign(__assign({}, sent), { to: 'pressed' }));
                        redraw($);
                        return [2 /*return*/, void askGone($, one, said)];
                    }
                    if (!(told && !told.deny)) return [3 /*break*/, 12];
                    writtenIn($, target, one.id);
                    sentReplies.set(one.id, __assign(__assign({}, sent), { to: 'work' }));
                    redraw($);
                    return [3 /*break*/, 14];
                case 12: return [4 /*yield*/, toEnded($, one, target, "".concat(to, "\n").concat(RESUMED_BY_ANSWER), sent)
                    // Said in the chat only once the answer is on its way
                ];
                case 13:
                    _m.sent();
                    _m.label = 14;
                case 14:
                    // Said in the chat only once the answer is on its way
                    void askGone($, one, said);
                    return [2 /*return*/];
            }
        });
    });
};
// A button's answer can be taken back while the card says it (heldAnswer, ANSWER_SHOWN), unless the work has asked again since: a press
// meant for something else lands on an answer (16 Nov: "Not now" pressed while reaching for the picture above it, as the panel
// jumped). The ask is put back on the card with its buttons, to be answered again, and the work is told not to act on the answer:
// written in while it runs, dropped from a message still waiting to start it again, and nothing when it has since ended (its
// card then waits on the person again). A permission, and the go-ahead for a release, have no way back
var canTakeBack = function (one, now) {
    var sent = heldAnswer(one, now);
    // Only while the card still says it (sentLine), never for an answer left in the chat, whose model has it already
    return Boolean((sent === null || sent === void 0 ? void 0 : sent.asked) && !sent.isHeld && !['pressed', 'sending', 'chat'].includes(sent.to) && !one.ask && !one.chat && sentLine(one, now));
};
// (at: the answer the button was drawn for: a click on a drawing held from before takes back nothing newer)
var takeBack = function ($, one, at) {
    var run = takeBackNow($, one, at);
    // The press hook sends what waits only once this is done (sendWakes), so the answer taken back is never sent
    answersOnWay.add(run);
    void run.finally(function () { return answersOnWay.delete(run); }).catch(function () { return undefined; });
    return run;
};
var takeBackNow = function ($, one, shownAt) { return __awaiter(_this, void 0, void 0, function () {
    var sent, ask, target, now, _a, _b, _c, waiting, _i, startedBy_1, key, at, isBack;
    var _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                sent = sentReplies.get(one.id);
                ask = sent === null || sent === void 0 ? void 0 : sent.asked;
                if (!sent || !ask || sent.at !== shownAt)
                    return [2 /*return*/];
                target = (_d = sent.target) !== null && _d !== void 0 ? _d : one.id;
                return [4 /*yield*/, read($, todos)];
            case 1:
                now = (_e.sent()).find(function (card) { return card.id === one.id; });
                _a = !now || sentReplies.get(one.id) !== sent;
                if (_a) return [3 /*break*/, 3];
                _b = canTakeBack;
                _c = [now];
                return [4 /*yield*/, nowOf($)];
            case 2:
                _a = !_b.apply(void 0, _c.concat([_e.sent()]));
                _e.label = 3;
            case 3:
                if (_a)
                    return [2 /*return*/];
                waiting = wakes.find(function (w) { return w.target === target && w.answers.some(function (a) { return a.one.id === one.id && a.sent.at === sent.at; }); });
                if (waiting) {
                    waiting.answers = waiting.answers.filter(function (a) { return !(a.one.id === one.id && a.sent.at === sent.at); });
                    if (!waiting.answers.length)
                        wakes.splice(wakes.indexOf(waiting), 1);
                    else
                        waiting.text = "".concat(waiting.text, "\n\n").concat(TAKEN_BACK(sent.text, ask.text));
                }
                sentReplies.delete(one.id);
                answeredAsks.delete("".concat(one.id, ":").concat(ask.at, ":").concat(ask.text));
                if (answeredAt.get(one.id) === ask.at)
                    answeredAt.delete(one.id);
                if (pending.get(target) === one.id)
                    pending.delete(target);
                for (_i = 0, startedBy_1 = startedBy; _i < startedBy_1.length; _i++) {
                    key = startedBy_1[_i];
                    if (key === "".concat(one.id, ":").concat(sent.at))
                        startedBy.delete(key);
                }
                return [4 /*yield*/, nowOf($)];
            case 4:
                at = _e.sent();
                isBack = false;
                return [4 /*yield*/, changeTodos($, function (list) { return ((isBack = false), list).map(function (card) { return (card.id === one.id && !hasAsk(card, ask) ? ((isBack = true), __assign(__assign({}, withoutAnswered(withAsks(card, __spreadArray(__spreadArray([], asksOf(card), true), [ask], false)), ask)), { entries: __spreadArray(__spreadArray([], card.entries, true), [{ at: at, kind: 'steer', text: "took back \u201C".concat(sent.text, "\u201D") }], false).slice(-ENTRIES_KEPT) })) : card); }); })];
            case 5:
                _e.sent();
                redraw($);
                void log($, "answer \"".concat(cut(sent.text, 40), "\" for ").concat(one.id, " taken back"));
                if (!isBack) return [3 /*break*/, 7];
                return [4 /*yield*/, tellChat($, named("".concat(who(true), " took back their answer \u201C").concat(cut(sent.text, 120), "\u201D to \"").concat(titleOf(one), "\": the question is open again on its card.")))];
            case 6:
                _e.sent();
                inChat.delete(chatKey(one.id, ask));
                void askInChat($, withAsks(one, __spreadArray(__spreadArray([], asksOf(one), true), [ask], false)));
                _e.label = 7;
            case 7:
                if (!!waiting) return [3 /*break*/, 9];
                return [4 /*yield*/, tell($, target, TAKEN_BACK(sent.text, ask.text)).catch(function (err) { return log($, "work not told of an answer taken back: ".concat(String(err))); })];
            case 8:
                _e.sent();
                _e.label = 9;
            case 9: return [2 /*return*/];
        }
    });
}); };
var TAKEN_BACK = function (said, asked) {
    return "".concat(who(true), " took back their answer \"").concat(said, "\" to your question (\"").concat(asked, "\"): it was pressed by mistake. Do not act on it, and undo what you already did on it if you can. The question is on your card again, and their answer comes to you as a message.");
};
// A reply in the person's own words that does not settle the ask: the ask stays on the card, its question with the reply under it,
// and the work is told so; its card stays among the running cards while the work acts on it. The person has answered, so its
// buttons and box go at once, and come back only when the work asks again, or ends with the ask still open
var holdAsk = function ($_1, one_1, ask_1, said_1, target_1) {
    var args_1 = [];
    for (var _i = 5; _i < arguments.length; _i++) {
        args_1[_i - 5] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, one_1, ask_1, said_1, target_1], args_1, true), void 0, function ($, one, ask, said, target, note) {
        var key, at, isHeld, listed, isWaking, line, working, to, told, _a;
        var _b, _c, _d, _e, _f, _g, _h;
        if (note === void 0) { note = ''; }
        return __generator(this, function (_j) {
            switch (_j.label) {
                case 0:
                    key = "".concat(one.id, ":").concat(ask.at, ":").concat(ask.text, ":reply:").concat((_c = (_b = ask.replied) === null || _b === void 0 ? void 0 : _b.at) !== null && _c !== void 0 ? _c : '', ":").concat(said);
                    if (answeredAsks.has(key))
                        return [2 /*return*/];
                    answeredAsks.add(key);
                    return [4 /*yield*/, nowOf($)];
                case 1:
                    at = _j.sent();
                    isHeld = false;
                    return [4 /*yield*/, read($, todos)];
                case 2:
                    listed = _j.sent();
                    isWaking = ((_d = listed.find(function (card) { return card.id === one.id; })) === null || _d === void 0 ? void 0 : _d.status) !== 'working' && ((_e = listed.find(function (card) { return card.id === target; })) === null || _e === void 0 ? void 0 : _e.status) !== 'working';
                    return [4 /*yield*/, changeTodos($, function (list) {
                            return ((isHeld = false), list).map(function (card) { return (card.id === one.id && hasAsk(card, ask) ? ((isHeld = true), __assign(__assign({}, mapAsk(card, ask, function (kept) { var _a; return (__assign(__assign(__assign({}, kept), { replied: __assign({ text: said, at: at }, (isWaking ? { isWaking: isWaking } : {})) }), (kept.refused ? { talk: __spreadArray(__spreadArray([], ((_a = kept.talk) !== null && _a !== void 0 ? _a : []), true), [{ by: 'you', text: cut(said, ASK_DETAILS) }], false).slice(-PERMIT_TALK_KEPT) } : {}))); })), { entries: __spreadArray(__spreadArray([], card.entries, true), [{ at: at, kind: 'steer', text: said }], false).slice(-ENTRIES_KEPT) })) : card); });
                        })];
                case 3:
                    _j.sent();
                    if (!isHeld)
                        return [2 /*return*/];
                    void writtenOnCard($, one.id, said).catch(function (err) { return log($, "reply on a card not kept for quotes: ".concat(String(err))); });
                    // The box goes with the buttons, as after a press; what was typed in it is not kept for the next ask
                    dropDrafts($, one.id, ask);
                    // A new box, empty, whenever it comes back: the surface keeps what was typed in a box it finds again by its key
                    replies.set(one.id, ((_f = replies.get(one.id)) !== null && _f !== void 0 ? _f : 0) + 1);
                    freeTimes($);
                    line = lineOf(one);
                    sentReplies.set(one.id, { text: said, ask: ask.text, to: 'work', at: at, line: line, isCard: true, askAt: ask.at });
                    redraw($);
                    // The card says the answer for ANSWER_SHOWN, and no more after
                    $.clock.after(ANSWER_SHOWN + 50, function () { return drawAgain($); });
                    // Said in the chat once; the ask is then done with there, so the work asking again is sent to the chat afresh
                    if (inChat.has(chatKey(one.id, ask)))
                        (inChat.delete(chatKey(one.id, ask)), void tellChat($, named(ASK_REPLIED(titleOf(one), "\u201C".concat(cut(said, 120), "\u201D"), ask.text))));
                    return [4 /*yield*/, read($, todos)];
                case 4:
                    working = ((_g = (_j.sent()).find(function (card) { return card.id === target; })) === null || _g === void 0 ? void 0 : _g.status) === 'working';
                    to = ask.refused ? "".concat(REFUSAL_WORDS((_h = ask.copy) !== null && _h !== void 0 ? _h : ask.text, said)).concat(note) : "".concat(who(true), " replied to your question (\"").concat(ask.text, "\"), in their own words: ").concat(said).concat(note, "\n").concat(named(REPLY_HOLDS));
                    if (!working) return [3 /*break*/, 6];
                    return [4 /*yield*/, tell($, target, to)];
                case 5:
                    _a = _j.sent();
                    return [3 /*break*/, 7];
                case 6:
                    _a = undefined;
                    _j.label = 7;
                case 7:
                    told = _a;
                    if (told && !told.deny)
                        return [2 /*return*/, void (writtenIn($, target, one.id), redraw($))];
                    return [4 /*yield*/, toEnded($, one, target, "".concat(to, "\n").concat(RESUMED_BY_ANSWER), { text: said, ask: ask.text, at: at, line: line, isCard: true, askAt: ask.at })];
                case 8:
                    _j.sent();
                    return [2 /*return*/];
            }
        });
    });
};
// An answer to a task that is not at a step (paused, or ended) goes to it as a message, which starts it with it: the chat then
// gets the task's result as it gets any, and nothing goes into the chat in the person's place.
// The engine runs what a mod sends from outside its hooks (a timer, a button's own handler) under the mod's own origin, and a task
// started that way runs with every hook of the mod skipped: each of its panel tools answered "no tool.call hook answered", and its
// question never reached the card. So an answer travels one way: it waits here only until the hook of the press or the submit that
// gave it, which waits for it and sends it from inside itself (sendWakes, tabs.tsx), and one given inside a hook already goes at
// once. Nothing sends one from a timer. One a copy a reload replaced still holds goes to the chat instead: a notice the person
// sees and a row its model reads, with no turn of its own
// Each message carries every answer joined into it, so each card's line and the chat's notice are settled for every one
var wakes = [];
var toEnded = function ($, one, target, text, sent) { return __awaiter(_this, void 0, void 0, function () {
    var list, top, same;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, read($, todos)];
            case 1:
                list = _a.sent();
                top = list.find(function (card) { return card.id === topOf(list, target); });
                if (top && !top.chat && isInterrupted(top)) {
                    sentReplies.set(one.id, __assign(__assign({}, sent), { to: 'work' }));
                    redraw($);
                    return [2 /*return*/, carryOn($, top.id, "".concat(sent.ask ? "To \"".concat(sent.ask, "\": ") : '').concat(sent.text))];
                }
                // Marked on its way before it is sent, so a run that starts before the send resolves counts as reading it
                pending.set(target, one.id);
                // A reply that holds its ask is acted on from now: no answers on the card while its work is started again with it
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (card) { return (card.id === one.id && card.status !== 'working' ? mapAsks(card, function (ask) { var _a; return (((_a = ask.replied) === null || _a === void 0 ? void 0 : _a.text) === sent.text && !ask.replied.isWaking ? __assign(__assign({}, ask), { replied: __assign(__assign({}, ask.replied), { isWaking: true }) }) : ask); }) : card); }); })];
            case 2:
                // A reply that holds its ask is acted on from now: no answers on the card while its work is started again with it
                _a.sent();
                sentReplies.set(one.id, __assign(__assign({}, sent), { to: 'work' }));
                redraw($);
                same = wakes.find(function (w) { return w.target === target; });
                if (same)
                    ((same.text = "".concat(same.text, "\n\n").concat(text)), same.answers.push({ one: one, sent: sent }));
                else
                    wakes.push({ target: target, text: text, answers: [{ one: one, sent: sent }] });
                return [4 /*yield*/, isInHook($)];
            case 3:
                if (!_a.sent()) return [3 /*break*/, 5];
                return [4 /*yield*/, sendWakes($)];
            case 4:
                _a.sent();
                _a.label = 5;
            case 5: return [2 /*return*/];
        }
    });
}); };
// Sends what waits, from inside the hook that calls it; a press's or a reply's hook first waits for the answer it started
var sendWakes = function ($_1) {
    var args_1 = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        args_1[_i - 1] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1], args_1, true), void 0, function ($, isAnswering) {
        var wake;
        if (isAnswering === void 0) { isAnswering = false; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!(isAnswering && answersOnWay.size)) return [3 /*break*/, 2];
                    return [4 /*yield*/, Promise.allSettled(__spreadArray([], answersOnWay, true))];
                case 1:
                    _a.sent();
                    _a.label = 2;
                case 2:
                    if (!wakes.length) return [3 /*break*/, 5];
                    wake = wakes.shift();
                    if (!wake) return [3 /*break*/, 4];
                    return [4 /*yield*/, sendWake($, wake)];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4: return [3 /*break*/, 2];
                case 5: return [2 /*return*/];
            }
        });
    });
};
var sendWake = function ($, wake) { return __awaiter(_this, void 0, void 0, function () {
    var _a, r, _b, _i, _c, _d, one, sent;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _a = isHeld;
                return [4 /*yield*/, read($, todos)];
            case 1:
                if (!_a.apply(void 0, [(_e.sent()).find(function (one) { return one.id === wake.target; })])) return [3 /*break*/, 3];
                return [4 /*yield*/, log($, "task ".concat(wake.target, " not started with an answer: the person stopped it"))];
            case 2: return [2 /*return*/, void (_e.sent())];
            case 3: return [4 /*yield*/, isReplaced($)];
            case 4:
                if (!(_e.sent())) return [3 /*break*/, 5];
                _b = { isDelivered: false, reason: 'this copy of the mod was replaced by a reload' };
                return [3 /*break*/, 7];
            case 5: return [4 /*yield*/, sendOwn($, { to: { agentId: wake.target }, text: wake.text }).catch(function (err) { return ({ isDelivered: false, reason: String(err) }); })];
            case 6:
                _b = _e.sent();
                _e.label = 7;
            case 7:
                r = _b;
                if (!!r.isDelivered) return [3 /*break*/, 9];
                return [4 /*yield*/, (wake.orElse ? wake.orElse() : wakeFailed($, wake, r.reason))];
            case 8: return [2 /*return*/, void (_e.sent())
                // Only once it is on its way: work at work when the mod's own message reaches it would take that message for the chat's note
            ];
            case 9: 
            // Only once it is on its way: work at work when the mod's own message reaches it would take that message for the chat's note
            return [4 /*yield*/, wakeCard($, wake.target)
                // Started by the message, the task reads it in the run it starts: that run's end never sends it a second time
            ];
            case 10:
                // Only once it is on its way: work at work when the mod's own message reaches it would take that message for the chat's note
                _e.sent();
                // Started by the message, the task reads it in the run it starts: that run's end never sends it a second time
                for (_i = 0, _c = wake.answers; _i < _c.length; _i++) {
                    _d = _c[_i], one = _d.one, sent = _d.sent;
                    startedBy.add("".concat(one.id, ":").concat(sent.at));
                }
                return [2 /*return*/];
        }
    });
}); };
// The answers, by card and when given, that started their work again: the run each started reads it
var startedBy = new Set();
// An answer written into work under way, which reads it at a step of its own: an earlier wake's run no longer covers this card
var writtenIn = function ($, target, card) {
    pending.set(target, card);
    for (var _i = 0, startedBy_2 = startedBy; _i < startedBy_2.length; _i++) {
        var key = startedBy_2[_i];
        if (key.startsWith("".concat(card, ":")))
            startedBy.delete(key);
    }
};
// Work an answer or the person's message started again is at work from then: its card is back among the running cards, not under
// Done, while it acts on it
var wakeCard = function ($, target) { return __awaiter(_this, void 0, void 0, function () {
    var now;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                now = _a.sent();
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (card) { return (card.id !== target || card.status === 'working' ? card : resumed(card, now)); }); })];
            case 2:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// What Claude Code says of a task it can't start again: its record is not in this chat's folder (a rewind's copy) or gone
var UNRESUMABLE = /could not be resumed|no transcript found|no such agent/i;
var wakeFailed = function ($_1, _a, reason_1) { return __awaiter(_this, [$_1, _a, reason_1], void 0, function ($, _b, reason) {
    var ids, list, top, isGone, _c, _d, _i, answers_1, _e, one, sent, _f, answers_2, _g, one, sent, said_1;
    var target = _b.target, answers = _b.answers;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                if (answers.some(function (_a) {
                    var one = _a.one;
                    return pending.get(target) === one.id;
                }))
                    pending.delete(target);
                return [4 /*yield*/, log($, "work ".concat(target, " not started again with an answer: ").concat(reason))
                    // An ask its reply held waits on the person again, every answer back
                ];
            case 1:
                _h.sent();
                ids = new Set(answers.map(function (_a) {
                    var one = _a.one;
                    return one.id;
                }));
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (card) { return (ids.has(card.id) ? mapAsks(card, function (ask) { var _a; return (((_a = ask.replied) === null || _a === void 0 ? void 0 : _a.isWaking) ? __assign(__assign({}, ask), { replied: { text: ask.replied.text, at: ask.replied.at } }) : ask); }) : card); }); })
                    // A task a rewind brought over (its record is in the chat it came from) that Claude Code can't start again, and that no run of
                    // this chat's is behind, can't be reached at all: its card ends so, and the chat has the words (keep.tsx). Any other answer that
                    // could not go waits in the chat for the person's next message, as below
                ];
            case 2:
                _h.sent();
                return [4 /*yield*/, read($, todos)];
            case 3:
                list = _h.sent();
                top = list.find(function (card) { return card.id === topOf(list, target); });
                _c = UNRESUMABLE.test(reason) && top && !top.chat && Boolean(top.chatWas);
                if (!_c) return [3 /*break*/, 5];
                return [4 /*yield*/, $.agent.list().catch(function () { return []; })];
            case 4:
                _c = !(_h.sent()).some(function (agent) { return agent.id === target && WORKING.includes(agent.status); });
                _h.label = 5;
            case 5:
                isGone = _c;
                _d = top && isGone;
                if (!_d) return [3 /*break*/, 7];
                return [4 /*yield*/, cutUnreachable($, top.id, answers.map(function (_a) {
                        var sent = _a.sent;
                        return sent.text;
                    }))];
            case 6:
                _d = (_h.sent());
                _h.label = 7;
            case 7:
                if (_d) {
                    for (_i = 0, answers_1 = answers; _i < answers_1.length; _i++) {
                        _e = answers_1[_i], one = _e.one, sent = _e.sent;
                        sentReplies.set(one.id, __assign(__assign({}, sent), { to: 'chat' }));
                    }
                    return [2 /*return*/, redraw($)];
                }
                _f = 0, answers_2 = answers;
                _h.label = 8;
            case 8:
                if (!(_f < answers_2.length)) return [3 /*break*/, 11];
                _g = answers_2[_f], one = _g.one, sent = _g.sent;
                sentReplies.set(one.id, __assign(__assign({}, sent), { to: 'chat' }));
                said_1 = named(ANSWER_FOR_CHAT(titleOf(one), sent.ask, sent.text));
                $.ui.log(ANSWER_FOR_CHAT(titleOf(one), sent.ask, sent.text, true));
                return [4 /*yield*/, $.session.append({ message: { type: 'user', content: [{ type: 'text', text: "".concat(said_1, "\n").concat(named(ANSWER_FOR_CHAT_RELAY)) }] } }).catch(function (err) { return log($, "chat not told of an answer: ".concat(String(err))); })];
            case 9:
                _h.sent();
                _h.label = 10;
            case 10:
                _f++;
                return [3 /*break*/, 8];
            case 11:
                redraw($);
                return [2 /*return*/];
        }
    });
}); };
// Every ask of this chat's work is also sent into the chat, as a message from the mod, with its answers and pictures: the chat
// shows it to the person, and an answer they type there goes to the work as a press on the card does. Kept by card, so an ask
// answered or withdrawn on the card is said in the chat too, and the same ask is never sent twice
// By card and question (chatKey): each of a card's open questions is sent once, and the same question asked again in the same words
// is not sent again
var inChat = new Map();
var chatKey = function (id, ask) { return "".concat(id, ":").concat(ask.at); };
var askKey = function (ask) { var _a, _b, _c, _d; return JSON.stringify([ask.text, (_a = ask.details) !== null && _a !== void 0 ? _a : '', (_b = ask.choices) !== null && _b !== void 0 ? _b : [], (_c = ask.pictures) !== null && _c !== void 0 ? _c : [], (_d = ask.copy) !== null && _d !== void 0 ? _d : '']); };
var askInChat = function ($, one) { return __awaiter(_this, void 0, void 0, function () {
    var asks, before, said, live, _i, before_1, key, _loop_3, _a, asks_1, ask;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                if (isOff || !dir)
                    return [2 /*return*/];
                asks = asksOf(one);
                before = __spreadArray([], inChat, true).filter(function (_a) {
                    var key = _a[0];
                    return key.startsWith("".concat(one.id, ":"));
                });
                said = new Set(before.map(function (_a) {
                    var sent = _a[1];
                    return sent;
                }));
                live = new Set(asks.map(function (ask) { return chatKey(one.id, ask); }));
                for (_i = 0, before_1 = before; _i < before_1.length; _i++) {
                    key = before_1[_i][0];
                    if (!live.has(key))
                        inChat.delete(key);
                }
                _loop_3 = function (ask) {
                    var key, answers, others_1, pictures, _e;
                    return __generator(this, function (_f) {
                        switch (_f.label) {
                            case 0:
                                key = chatKey(one.id, ask);
                                if (inChat.get(key) === askKey(ask))
                                    return [2 /*return*/, "continue"];
                                if (said.has(askKey(ask)) && !inChat.has(key)) {
                                    inChat.set(key, askKey(ask));
                                    return [2 /*return*/, "continue"];
                                }
                                inChat.set(key, askKey(ask));
                                answers = (_b = ask.choices) !== null && _b !== void 0 ? _b : [];
                                others_1 = asks.filter(function (other) { return other !== ask; }).map(function (other) { return other.text; });
                                if (!((_c = ask.pictures) === null || _c === void 0 ? void 0 : _c.length)) return [3 /*break*/, 2];
                                return [4 /*yield*/, picturesOpenable($, ask.pictures).catch(function () { var _a; return (_a = ask.pictures) !== null && _a !== void 0 ? _a : []; })];
                            case 1:
                                _e = _f.sent();
                                return [3 /*break*/, 3];
                            case 2:
                                _e = [];
                                _f.label = 3;
                            case 3:
                                pictures = _e;
                                return [4 /*yield*/, $.session.append({ message: { type: 'user', content: [{ type: 'text', text: named(ASK_RELAY(one.id, titleOf(one), __assign(__assign({}, ask), { pictures: pictures }), answers, others_1)) }] } }).catch(function (err) { return (inChat.get(key) === askKey(ask) && inChat.delete(key), log($, "chat not told of an ask: ".concat(String(err)))); })];
                            case 4:
                                _f.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _a = 0, asks_1 = asks;
                _d.label = 1;
            case 1:
                if (!(_a < asks_1.length)) return [3 /*break*/, 4];
                ask = asks_1[_a];
                return [5 /*yield**/, _loop_3(ask)];
            case 2:
                _d.sent();
                _d.label = 3;
            case 3:
                _a++;
                return [3 /*break*/, 1];
            case 4:
                // and the person sees it in the chat at once, with its buttons, said by Codopus itself (colours.tsx)
                waitsSoon($);
                return [2 /*return*/];
        }
    });
}); };
// A row only the chat's model reads, with no turn of its own: what a task's card already shows the person, such as an answer they
// gave there themselves. Nothing of a task's shows in the chat but what the chat itself writes (17 Nov: "✓ You replied to … on its
// card" was among the updates they called pointless; 18 Nov: "What are all of these fucking shits within the chat?"), and the chat
// says it in its next reply only where it matters to what the person asks
var tellChat = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, $.session.append({ message: { type: 'user', content: [{ type: 'text', text: text }] } }).catch(function (err) { return log($, "chat not told: ".concat(String(err))); })];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// The ask sent into the chat is gone from the card: answered there, or withdrawn by the work
// (`ask`: the question of the card that went, of those it holds)
var askGone = function ($_1, one_1, said_2) {
    var args_1 = [];
    for (var _i = 3; _i < arguments.length; _i++) {
        args_1[_i - 3] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, one_1, said_2], args_1, true), void 0, function ($, one, said, ask) {
        var key;
        var _a, _b;
        if (ask === void 0) { ask = one.ask; }
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    key = ask ? chatKey(one.id, ask) : '';
                    if (!key || !inChat.has(key))
                        return [2 /*return*/];
                    inChat.delete(key);
                    // What the person did on the card themselves, or a question the work withdrew, is no news to them: only the chat's model is told
                    return [4 /*yield*/, tellChat($, said === undefined ? ASK_CLEARED(titleOf(one), (_a = ask === null || ask === void 0 ? void 0 : ask.text) !== null && _a !== void 0 ? _a : '') : named(ASK_ANSWERED(titleOf(one), "\u201C".concat(cut(said, 120), "\u201D"), (_b = ask === null || ask === void 0 ? void 0 : ask.text) !== null && _b !== void 0 ? _b : '')))];
                case 1:
                    // What the person did on the card themselves, or a question the work withdrew, is no news to them: only the chat's model is told
                    _c.sent();
                    return [2 /*return*/];
            }
        });
    });
};
// The person's answer typed in the chat, passed on by the chat to the work: once on its way the card stops asking and says what was
// answered, and a helper that asked is told too when the chat sent it to the work it helps; refused, the ask stays to be answered
var answeredInChat = function ($, a, to, isSent) { return __awaiter(_this, void 0, void 0, function () {
    var isHeld, helper, _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (!isSent)
                    return [2 /*return*/, void answeredAsks.delete(a.key)
                        // Words that do not settle an ask with buttons of its own leave it open, as a reply on the card does; a later answer still counts
                    ];
                isHeld = !settles(a.ask, a.words, true);
                // Either way the ask is done with in the chat: the work asking again is sent to it afresh
                if (isHeld)
                    answeredAsks.delete(a.key);
                inChat.delete(chatKey(a.card.id, a.ask));
                return [4 /*yield*/, changeTodos($, function (all) { return all.map(function (one) { return (one.id === a.card.id && hasAsk(one, a.ask) ? (isHeld ? mapAsk(one, a.ask, function (ask) { return (__assign(__assign({}, ask), { replied: __assign({ text: a.words, at: a.at }, (one.status === 'working' ? {} : { isWaking: true })) })); }) : withAnswered(dropAsk(one, a.ask), a.ask, a.words, a.at)) : one); }); })];
            case 1:
                _b.sent();
                dropDrafts($, a.card.id, a.ask);
                sentReplies.set(a.card.id, { text: a.words, ask: a.ask.text, to: 'work', at: a.at, line: lineOf(a.card) });
                writtenIn($, to, a.card.id);
                if (!(a.ask.from && a.ask.from !== to)) return [3 /*break*/, 3];
                return [4 /*yield*/, read($, todos)];
            case 2:
                _a = (_b.sent()).find(function (one) { return one.id === a.ask.from && one.status === 'working'; });
                return [3 /*break*/, 4];
            case 3:
                _a = undefined;
                _b.label = 4;
            case 4:
                helper = _a;
                if (!helper) return [3 /*break*/, 6];
                return [4 /*yield*/, tell($, helper.id, "".concat(who(true), " answered your question (\"").concat(a.ask.text, "\") in the chat, in their own words: ").concat(a.words))];
            case 5:
                _b.sent();
                _b.label = 6;
            case 6:
                redraw($);
                return [2 /*return*/];
        }
    });
}); };
// A reply in words left by another chat for work whose ask is already answered: to the work while it runs, else to the chat
var replyAfter = function ($, one, said, asked) { return __awaiter(_this, void 0, void 0, function () {
    var told, _a, at;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (!(one.status === 'working')) return [3 /*break*/, 2];
                return [4 /*yield*/, tell($, one.id, "".concat(who(true), " added, in their own words, to their answer to your question (\"").concat(asked, "\"): ").concat(said))];
            case 1:
                _a = _b.sent();
                return [3 /*break*/, 3];
            case 2:
                _a = undefined;
                _b.label = 3;
            case 3:
                told = _a;
                if (told && !told.deny)
                    return [2 /*return*/];
                return [4 /*yield*/, nowOf($)];
            case 4:
                at = _b.sent();
                return [4 /*yield*/, toEnded($, one, one.id, "".concat(who(true), " added, in their own words, to their answer to your ask (\"").concat(asked, "\"): ").concat(said, "\n").concat(RESUMED_BY_ANSWER), { text: said, ask: asked, at: at, line: lineOf(one) })];
            case 5:
                _b.sent();
                return [2 /*return*/];
        }
    });
}); };
// The work an answer was written into starts its next step: that step reads it. What a command the person allowed printed, kept
// for this step, is written in now (runsAtStep)
var replyRead = function ($, agentId) {
    if (runList.some(function (run) { var _a; return ((_a = run.waiting) === null || _a === void 0 ? void 0 : _a.target) === agentId; }))
        void runsAtStep($, agentId).catch(function (err) { return log($, "output of a command not passed on: ".concat(String(err))); });
    var card = pending.get(agentId);
    if (card === undefined)
        return;
    pending.delete(agentId);
    var sent = sentReplies.get(card);
    if ((sent === null || sent === void 0 ? void 0 : sent.to) === 'work')
        (sentReplies.set(card, __assign(__assign({}, sent), { to: 'read' })), redraw($));
};
// The person's messages to a task that a model step of it now holds are read from then: each one sent before the step began
var markRead = function ($, agentId) { return __awaiter(_this, void 0, void 0, function () {
    var now, readNow;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, read($, todos)];
            case 1:
                if (!(_a.sent()).some(function (one) { return one.id === agentId && one.entries.some(function (entry) { return entry.isUnread; }); }))
                    return [2 /*return*/];
                return [4 /*yield*/, nowOf($)];
            case 2:
                now = _a.sent();
                readNow = function (entry) {
                    if (!entry.isUnread || entry.at > now)
                        return entry;
                    var _ = entry.isUnread, rest = __rest(entry, ["isUnread"]);
                    return __assign(__assign({}, rest), { readAt: now });
                };
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (one.id === agentId ? __assign(__assign({}, one), { entries: one.entries.map(readNow) }) : one); }); })];
            case 3:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// Work whose run ended with an answer written in but never read is started again with it
var replyUnread = function ($, agentId) { return __awaiter(_this, void 0, void 0, function () {
    var card, sent, one, isHeld;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                card = pending.get(agentId);
                if (card === undefined || wakes.some(function (w) { return w.target === agentId; }))
                    return [2 /*return*/];
                pending.delete(agentId);
                sent = sentReplies.get(card);
                // The run that ends was started by the answer itself: it read it
                if (sent && startedBy.delete("".concat(card, ":").concat(sent.at)))
                    return [2 /*return*/, void (sent.to === 'work' && (sentReplies.set(card, __assign(__assign({}, sent), { to: 'read' })), redraw($)))];
                return [4 /*yield*/, read($, todos)];
            case 1:
                one = (_a.sent()).find(function (todo) { return todo.id === card; });
                if ((sent === null || sent === void 0 ? void 0 : sent.to) !== 'work' || !one)
                    return [2 /*return*/];
                isHeld = asksOf(one).some(function (ask) { var _a; return ((_a = ask.replied) === null || _a === void 0 ? void 0 : _a.text) === sent.text; });
                return [4 /*yield*/, toEnded($, one, agentId, "".concat(who(true), " ").concat(isHeld ? 'replied to' : 'answered', " your question (\"").concat(sent.ask, "\"), and you ended before reading it: ").concat(sent.text).concat(isHeld ? "\n".concat(named(REPLY_HOLDS)) : '', "\n").concat(RESUMED_BY_ANSWER), sent)];
            case 2:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// An answer or a press given on the card in the last ANSWER_SHOWN: the card says it
var heldAnswer = function (one, now) {
    var sent = one.chat ? undefined : sentReplies.get(one.id);
    return (sent === null || sent === void 0 ? void 0 : sent.isCard) && sent.to !== 'lost' && now - sent.at < ANSWER_SHOWN ? sent : undefined;
};
// The one grey line a card says of what the person last pressed or answered on it, for ANSWER_SHOWN after: what was pressed, and
// nothing of who reads it. A reply that left its question open says so under it; an answer that could not be sent says so too
// A reply that holds its ask is said for as long as the card carries it, as it stands in place of the question there. `most`: how
// many of the person's letters it gives (Details gives them all)
var sentLine = function (one, now, most) {
    var _a, _b, _c, _d, _e;
    if (most === void 0) { most = 60; }
    var sent = sentReplies.get(one.id);
    // A held reply this copy did not send (before a reload, or from another chat) is still said under its ask
    var replied = (_a = one.ask) === null || _a === void 0 ? void 0 : _a.replied;
    var heldLine = replied ? "\u2713 You answered \u201C".concat(cut(replied.text, most), "\u201D").concat(isActingOnReply(one) ? '' : ' · the question is still open') : '';
    if (replied && !(sent && sent.ask === ((_b = one.ask) === null || _b === void 0 ? void 0 : _b.text) && (sent.text === replied.text || sent.isHeld)))
        return heldLine;
    if (!sent)
        return '';
    if (sent.to === 'failed')
        return ((_c = one.ask) === null || _c === void 0 ? void 0 : _c.text) === sent.ask ? "Couldn't send \u201C".concat(cut(sent.text, most), "\u201D \u00B7 press it again") : '';
    if (sent.to === 'lost')
        return ((_d = one.ask) === null || _d === void 0 ? void 0 : _d.text) === sent.ask ? "Couldn't reach its chat with \u201C".concat(cut(sent.text, most), "\u201D \u00B7 press it again") : '';
    // A message to the task says whether the task has read it: as long as it has not, while it works, with how long the step it waits
    // behind has run; once read, for ANSWER_SHOWN after
    var message = sent.ask === CHANGE_WHAT && !one.ask ? one.entries.findLast(function (entry) { return entry.kind === 'steer' && entry.at === sent.at && entry.text === sent.text; }) : undefined;
    if ((message === null || message === void 0 ? void 0 : message.isUnread) && one.status === 'working')
        return "\u2713 You wrote \u201C".concat(cut(sent.text, most), "\u201D \u00B7 not read yet").concat(one.running ? " \u00B7 its step has run ".concat(took(now - one.running.at)) : '');
    if ((message === null || message === void 0 ? void 0 : message.readAt) && now - message.readAt < ANSWER_SHOWN)
        return "\u2713 You wrote \u201C".concat(cut(sent.text, most), "\u201D \u00B7 read");
    if (now - sent.at > ANSWER_SHOWN)
        return heldLine;
    if (sent.to === 'pressed')
        return "\u2713 ".concat(sent.whole || "You pressed \u201C".concat(sent.text, "\u201D")).concat(sent.said ? " \u00B7 ".concat(sent.said) : '');
    var isHeld = Boolean(one.ask && one.ask.text === sent.ask && (sent.isHeld || ((_e = one.ask.replied) === null || _e === void 0 ? void 0 : _e.text) === sent.text));
    // (said while the question it answered is gone from the card, though others are still open there)
    if (asksOf(one).some(function (ask) { return ask.text === sent.ask; }) && !isHeld)
        return '';
    if (sent.to === 'chat')
        return "\u2713 You answered \u201C".concat(cut(sent.text, most), "\u201D \u00B7 it couldn't reach the task, so it goes with your next message");
    if (sent.isPress)
        return "\u2713 You pressed \u201C".concat(cut(sent.text, most), "\u201D");
    return "\u2713 You ".concat(sent.ask === CHANGE_WHAT ? 'wrote' : 'answered', " \u201C").concat(cut(sent.text, most), "\u201D").concat(isHeld && !isActingOnReply(one) ? ' · the question is still open' : '');
};
// Whether a card says its last answer in its grey line, in the question's place: once nothing on it waits for an answer, while its
// task acts on the person's reply, or once the question answered is gone from it while others are still open
var isAnswerShown = function (one) {
    var sent = sentReplies.get(one.id);
    return !one.ask || isActingOnReply(one) || Boolean((sent === null || sent === void 0 ? void 0 : sent.ask) && sent.ask !== CHANGE_WHAT && !asksOf(one).some(function (ask) { return ask.text === sent.ask; }));
};
// What a small card says of the question last answered on it, a grey row each: the question, then what the person pressed or
// wrote. The answer just given is said as sentLine has it, with its question over it; after that the newest question the card
// keeps (Todo.answered) stays with its answer for as long as the card asks nothing else, unless `isOver` (a card that has handed
// in its result, whose Details keeps them). A press on a permission, or a message, has no question over it
var answeredOn = function (one, now, isOver, most) {
    var _a, _b, _c;
    if (isOver === void 0) { isOver = false; }
    if (most === void 0) { most = 60; }
    var line = isAnswerShown(one) ? sentLine(one, now, most) : '';
    if (line) {
        var sent = sentReplies.get(one.id);
        var isOfSent = Boolean(sent && sent.to !== 'pressed' && sent.ask && sent.ask !== CHANGE_WHAT && now - sent.at <= ANSWER_SHOWN);
        return { ask: ((_a = one.ask) === null || _a === void 0 ? void 0 : _a.replied) ? one.ask.text : isOfSent ? ((_b = sent === null || sent === void 0 ? void 0 : sent.ask) !== null && _b !== void 0 ? _b : '') : '', line: line };
    }
    var last = (_c = one.answered) === null || _c === void 0 ? void 0 : _c.at(-1);
    return last && !isOver && !one.chat && !asksOf(one).length ? { ask: last.text, line: answeredLine(cut(last.said, most), last.isPress) } : undefined;
};
// The questions a card keeps answered that its Details lists under the one just answered, which it shows with Take back
var answeredKept = function (one, now) {
    var _a;
    var sent = sentReplies.get(one.id);
    var isShown = isAnswerShown(one) && !isActingOnReply(one) && Boolean(sentLine(one, now)) && (sent === null || sent === void 0 ? void 0 : sent.ask) !== CHANGE_WHAT;
    return ((_a = one.answered) !== null && _a !== void 0 ? _a : []).filter(function (was) { var _a; return !(isShown && (sent === null || sent === void 0 ? void 0 : sent.ask) === was.text && ((_a = sent.askAt) !== null && _a !== void 0 ? _a : was.at) === was.at); });
};
// What was pressed on a block, said in one grey line where the block was: on its task's card (sentLine), or at the top of the
// panel for a block that belonged to no task (loosePressed). Drawn from the press itself, before anything is awaited
var loosePressed = [];
var pressedLine = function ($, card, label, said, whole) {
    if (said === void 0) { said = ''; }
    if (whole === void 0) { whole = ''; }
    if (!card)
        return looseLine($, "\u2713 ".concat(whole || "You pressed \u201C".concat(label, "\u201D")).concat(said ? " \u00B7 ".concat(said) : ''));
    var sent = __assign(__assign({ text: label, ask: '', to: 'pressed', at: Infinity, isCard: true }, (said ? { said: said } : {})), (whole ? { whole: whole } : {}));
    sentReplies.set(card, sent);
    redraw($);
    void $.clock
        .now()
        .then(function (at) {
        if (sentReplies.get(card) === sent)
            sentReplies.set(card, __assign(__assign({}, sent), { at: at }));
        // Drawn again as its time ends, so it goes with nothing else to redraw the panel
        $.clock.after(ANSWER_SHOWN + 50, function () { return drawAgain($); });
    })
        .catch(function () { return undefined; });
};
// One grey line at the top of the panel for a minute: a press on a block that belonged to no task, or a press that started nothing
var looseLine = function ($, text) {
    var loose = { text: text, at: Infinity };
    loosePressed = __spreadArray(__spreadArray([], loosePressed, true), [loose], false).slice(-4);
    redraw($);
    void $.clock
        .now()
        .then(function (at) {
        loosePressed = loosePressed.map(function (one) { return (one === loose ? __assign(__assign({}, one), { at: at }) : one); }).filter(function (one) { return at - one.at < ANSWER_SHOWN; });
        // Drawn again as its time ends, so it goes with nothing else to redraw the panel
        $.clock.after(ANSWER_SHOWN + 50, function () { return drawAgain($); });
    })
        .catch(function () { return undefined; });
};
var loosePressedShown = function (now) { return loosePressed.filter(function (one) { return now - one.at < ANSWER_SHOWN; }); };
