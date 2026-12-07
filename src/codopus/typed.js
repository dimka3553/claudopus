// A short answer the person types in the chat ("allow", "yes", "release it", a button's own words), taken as their press on the
// block that waits for them: the newest one it fits, or the one whose task it names ("allow the nose fix"). Only their own typed
// message counts (chatHooks' prompt.submit, from the composer or the phone), never a task's message, the chat's own words or what
// Codopus sends. A message that fits more than one named card, or a long one, answers nothing. A command Claude Code blocked runs
// only on the person's own press on its card (runit.tsx): a typed answer to it answers nothing and the chat says so. Keys and
// passwords are never typed in the chat (24 Nov, the person: "it counts if I type allow ... in any of the subagents if they are asking")
// While a release waits, any other message is read for what it means by a small model (typed-release.ts): 28 Nov, a release waited on
// its card far down the panel while the person typed "push all so I can test", "release it and switch now so I can test", "OK to
// all go push it" and "is now all pushed?"; none counted, each went on to the task, nothing was pushed and nothing said why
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
// Longer than this, a message is more than an answer
var TYPED_MOST = 80;
// A yes, alone or with what it allows, then what names the task, if anything
var TYPED_YES = /^(?:(?:yes|yeah|yep|yup|ok|okay|sure)(?: please)?(?: (?:go ahead|do it|allow it|allow|approve it|approve|release it|release|deploy it|deploy|run it|ship it|push it))?|allow(?: it)?|approve(?:d| it)?|go ahead|do it|run it|release(?: it)?|deploy(?: it)?|ship(?: it)?|push(?: it)?|merge(?: it)?|publish(?: it)?|confirm(?:ed)?|proceed|let it through)(?: please)?(?: (.+))?$/;
// A question's own button that is its yes, such as Release it: the one a typed yes presses
var YES_CHOICE = /^(?:yes|ok|okay|allow|approve|go ahead|release|deploy|ship|push|merge|publish|run|confirm|proceed|do it)\b/;
// Words around a task's name that are not of it
var TYPED_FILLER = new Set(['it', 'this', 'that', 'one', 'now', 'please', 'pls', 'the', 'task', 'card', 'for', 'on', 'to', 'in', 'of', 'thanks', 'thank', 'you']);
// Whether a block is one of a card's own questions
var isAskOf = function (need, card) { return need.id === "ask-".concat(card) || need.id.startsWith("ask-".concat(card, "-")); };
// What waits for an answer in this chat: its own cards' blocks, and its own thread's, as drawn with no box of their own (surface ''),
// with what a press there already answered left out. Keys, passwords and the disk are never answered in words
var typedWaiting = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var now, cards, own, onCards, loose;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                now = _a.sent();
                return [4 /*yield*/, read($, todos)];
            case 2:
                cards = (_a.sent()).filter(function (one) { return !one.parentId && !one.chat; });
                own = new Set(cards.map(function (one) { return one.id; }));
                onCards = cards.flatMap(function (one) { return needsOf($, asPressed(one), '', now).map(function (need) { var _a, _b; return ({ need: need, card: one, title: titleOf(one), isPressOnly: Boolean(isAskOf(need, one.id) && ((_b = (_a = need.card) === null || _a === void 0 ? void 0 : _a.ask) === null || _b === void 0 ? void 0 : _b.refused)) }); }); });
                loose = __spreadArray(__spreadArray([], looseGates.filter(function (gate) { return !gatePressed.has(gate.id); }).map(function (gate) { return gateNeed($, gate, '', false, 'This chat'); }), true), waiting.filter(function (p) { return !p.card || !own.has(p.card); }).map(function (p) { return promptNeed($, p); }), true).map(function (need) { return ({ need: need, title: '', isPressOnly: false }); });
                return [2 /*return*/, __spreadArray(__spreadArray([], onCards, true), loose, true).filter(function (one) { return (one.need.kind === 'permission' || one.need.kind === 'question') && !one.need.isActing && one.need.buttons.some(function (b) { return !b.isOpener; }); })];
        }
    });
}); };
// The button a typed message presses on one block, and the words left over that name its task
var typedButton = function (one, words) {
    var _a, _b, _c, _d;
    var buttons = one.need.buttons.filter(function (b) { return !b.isOpener; });
    for (var _i = 0, buttons_1 = buttons; _i < buttons_1.length; _i++) {
        var button_1 = buttons_1[_i];
        var label = plainWords(button_1.label);
        if (label && (words === label || words.startsWith("".concat(label, " "))))
            return { button: button_1, rest: words.slice(label.length).trim() };
    }
    var yes = TYPED_YES.exec(words);
    if (!yes)
        return undefined;
    // (the question of the block, of those its card holds)
    var ask = (_a = one.need.card) === null || _a === void 0 ? void 0 : _a.ask;
    var isAsk = Boolean(one.card && isAskOf(one.need, one.card.id));
    // A question's yes: the first button of a go-ahead to release, else its one button that says yes
    var choices = isAsk && !(ask === null || ask === void 0 ? void 0 : ask.refused) ? ((ask === null || ask === void 0 ? void 0 : ask.release) && ((_b = ask.choices) === null || _b === void 0 ? void 0 : _b[0]) ? [ask.choices[0]] : ((_c = ask === null || ask === void 0 ? void 0 : ask.choices) !== null && _c !== void 0 ? _c : []).filter(function (choice) { return YES_CHOICE.test(plainWords(choice)); })) : [ALLOW];
    var button = choices.length === 1 ? buttons.find(function (b) { return b.label === choices[0]; }) : undefined;
    return button ? { button: button, rest: (_d = yes[1]) !== null && _d !== void 0 ? _d : '' } : undefined;
};
var nameWords = function (rest) { return rest.split(' ').filter(function (word) { return word && !TYPED_FILLER.has(word); }); };
// Whether the words left over name this block's task: each is a word of its title
var isNamed = function (one, name) {
    var title = new Set(plainWords(one.title).split(' '));
    return Boolean(one.title) && name.every(function (word) { return title.has(word); });
};
var releasesOf = function ($, cards, now) {
    var yes = function (need, label) { return need.buttons.find(function (b) { return !b.isOpener && b.label === label; }); };
    var onCards = cards
        .filter(function (one) { return !one.parentId && !one.chat; })
        .flatMap(function (given) {
        var _a;
        var one = asPressed(given);
        var asks = asksOf(one)
            .filter(function (ask) { return (ask.release && !ask.refused) || (ask.refused && ask.text === BLOCKED_RELEASE_ASK); })
            .flatMap(function (ask) {
            var _a;
            var need = askNeed($, one, '', now, ask);
            var button = need && yes(need, ask.refused ? ALLOW : (_a = ask.choices) === null || _a === void 0 ? void 0 : _a[0]);
            return need && button ? [{ need: need, card: given, title: titleOf(given), button: button, isPressOnly: Boolean(ask.refused) }] : [];
        });
        var gates = ((_a = one.admins) !== null && _a !== void 0 ? _a : [])
            .filter(function (gate) { return gate.kind === 'release' && !gatePressed.has(gate.id); })
            .flatMap(function (gate) {
            var need = gateNeed($, gate, one.id, false, '', '');
            var button = yes(need, ALLOW);
            return button ? [{ need: need, card: given, title: titleOf(given), button: button, isPressOnly: false }] : [];
        });
        return __spreadArray(__spreadArray([], asks, true), gates, true);
    });
    var loose = looseGates
        .filter(function (gate) { return gate.kind === 'release' && !gatePressed.has(gate.id); })
        .flatMap(function (gate) {
        var need = gateNeed($, gate, '', false, 'This chat');
        var button = yes(need, ALLOW);
        return button ? [{ need: need, title: '', button: button, isPressOnly: false }] : [];
    });
    return __spreadArray(__spreadArray([], onCards, true), loose, true).filter(function (one) { return !one.need.isActing; }).sort(function (a, b) { return a.need.at - b.need.at; });
};
// The person's typed message as an answer: pressed on its block, and what the chat's model is told of it; nothing when it is no answer
var typedAnswer = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    var typed, exact, _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                typed = text.trim();
                if (!typed)
                    return [2 /*return*/, undefined];
                if (!(typed.length > TYPED_MOST || /\n/.test(typed))) return [3 /*break*/, 1];
                _a = undefined;
                return [3 /*break*/, 3];
            case 1: return [4 /*yield*/, exactAnswer($, typed)];
            case 2:
                _a = _b.sent();
                _b.label = 3;
            case 3:
                exact = _a;
                if (exact)
                    return [2 /*return*/, exact];
                return [2 /*return*/, releaseAnswer($, typed)];
        }
    });
}); };
// Today's exact reading: a yes, allow or a button's own words, then what names the task, if anything
var exactAnswer = function ($, typed) { return __awaiter(_this, void 0, void 0, function () {
    var words, fits, isNaming, chosen, tasks, one, where;
    var _a, _b, _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                words = plainWords(typed);
                if (!words)
                    return [2 /*return*/, undefined];
                return [4 /*yield*/, typedWaiting($)];
            case 1:
                fits = (_f.sent()).flatMap(function (one) {
                    var found = typedButton(one, words);
                    return found ? [__assign(__assign(__assign({}, one), found), { name: nameWords(found.rest) })] : [];
                });
                if (!fits.length)
                    return [2 /*return*/, undefined
                        // Named: only the blocks of the one task it names. Words left over that name no waiting task make it no answer: a request
                    ];
                isNaming = fits.some(function (one) { return one.name.length; });
                chosen = isNaming ? fits.filter(function (one) { return one.name.length && isNamed(one, one.name); }) : fits;
                if (!chosen.length)
                    return [2 /*return*/, undefined];
                tasks = __spreadArray([], new Set(chosen.map(function (one) { return one.title; })), true);
                if (!(isNaming && tasks.length > 1)) return [3 /*break*/, 3];
                return [4 /*yield*/, log($, "typed answer \"".concat(cut(oneLine(typed), 40), "\" fits more than one task, so it answered nothing"))];
            case 2:
                _f.sent();
                return [2 /*return*/, named(TYPED_UNSURE(typed, tasks))];
            case 3:
                one = chosen.reduce(function (a, b) { return (b.need.at > a.need.at ? b : a); });
                where = one.title ? "the task \"".concat(one.title, "\"'s") : "this chat's own";
                if (!one.isPressOnly) return [3 /*break*/, 5];
                return [4 /*yield*/, log($, "typed answer \"".concat(cut(oneLine(typed), 40), "\" not taken: the newest that waits is a command Claude Code blocked, which only a press runs"))];
            case 4:
                _f.sent();
                return [2 /*return*/, named(TYPED_PRESS_ONLY(typed, one.title, cut(oneLine((_a = one.need.command) !== null && _a !== void 0 ? _a : ''), 160)))];
            case 5:
                one.button.onPress({ surface: '' });
                return [4 /*yield*/, Promise.allSettled(__spreadArray([], answersOnWay, true))
                    // A permission's grey line says it was typed; a question's says the answer, as for a press
                ];
            case 6:
                _f.sent();
                // A permission's grey line says it was typed; a question's says the answer, as for a press
                if (!one.need.id.startsWith('ask-'))
                    pressedLine($, (_c = (_b = one.card) === null || _b === void 0 ? void 0 : _b.id) !== null && _c !== void 0 ? _c : '', one.button.label, '', "You typed \u201C".concat(cut(oneLine(typed), 40), "\u201D in the chat"));
                return [4 /*yield*/, log($, "typed answer \"".concat(cut(oneLine(typed), 40), "\" taken as \"").concat(one.button.label, "\" on ").concat((_e = (_d = one.card) === null || _d === void 0 ? void 0 : _d.id) !== null && _e !== void 0 ? _e : 'this chat'))];
            case 7:
                _f.sent();
                return [2 /*return*/, named(TYPED_ANSWERED(typed, one.button.label, where, cut(oneLine(one.need.text), 160)))];
        }
    });
}); };
// While a release waits, any other message of the person's is read for what it means (typed-release.ts): a small model says
// whether it gives the go-ahead, for which release, and whether it asks for more. A go-ahead presses it; a message about
// releasing that gave none, or one the model gave no reading of, is told to the chat as that, and nothing is pressed. The model
// is given the message and the names the chat gave the waiting tasks, never a task's own words
var releaseAnswer = function ($, typed) { return __awaiter(_this, void 0, void 0, function () {
    var waits, _a, _b, said, short, what, pressable, listed, notGiven, answer, reading, blocked, _c, chosen, isUnsure, _i, chosen_1, one, _d, chosen_2, one;
    var _e, _f, _g, _h, _j;
    return __generator(this, function (_k) {
        switch (_k.label) {
            case 0:
                if (typed.length > TYPED_TALK)
                    return [2 /*return*/, undefined];
                _a = releasesOf;
                _b = [$];
                return [4 /*yield*/, read($, todos)];
            case 1:
                _b = _b.concat([_k.sent()]);
                return [4 /*yield*/, nowOf($)];
            case 2:
                waits = _a.apply(void 0, _b.concat([_k.sent()]));
                if (!waits.length)
                    return [2 /*return*/, undefined];
                said = cut(oneLine(typed), TYPED_WIDEST);
                short = cut(oneLine(typed), 40);
                what = function (one) { return (one.title ? "the task \"".concat(one.title, "\"") : "this chat's own \"".concat(one.need.text, "\"")); };
                pressable = waits.filter(function (one) { return !one.isPressOnly; });
                listed = pressable.length ? pressable : waits;
                notGiven = function () { return (pressable.length ? named(TYPED_NOT_GIVEN(said, pressable.map(function (one) { return ({ what: what(one), label: one.button.label, title: one.title }); }))) : undefined); };
                return [4 /*yield*/, $.model.complete({ model: GO_AHEAD_MODEL, system: GO_AHEAD_SYSTEM, prompt: goAheadPrompt(typed, listed.map(function (one) { return one.title || 'a release of this chat\'s own'; })), maxTokens: 120, timeoutMs: GO_AHEAD_WAIT }).catch(function () { return undefined; })];
            case 3:
                answer = _k.sent();
                reading = (answer === null || answer === void 0 ? void 0 : answer.isAnswered) ? goAheadRead(answer.text, listed.length) : undefined;
                if (!!reading) return [3 /*break*/, 5];
                return [4 /*yield*/, log($, "typed answer \"".concat(short, "\" not read while a release waits: the model gave no reading of it, so nothing was pressed"))];
            case 4:
                _k.sent();
                return [2 /*return*/, notGiven()];
            case 5:
                blocked = waits[waits.length - 1];
                if (!(reading.go && !pressable.length && blocked)) return [3 /*break*/, 7];
                return [4 /*yield*/, log($, "typed answer \"".concat(short, "\" not taken: the release that waits is one Claude Code blocked, which only a press runs"))];
            case 6:
                _k.sent();
                return [2 /*return*/, named(TYPED_PRESS_ONLY(said, blocked.title, cut(oneLine((_e = blocked.need.command) !== null && _e !== void 0 ? _e : ''), 160)))];
            case 7:
                _c = chosenBy(reading, pressable), chosen = _c.chosen, isUnsure = _c.isUnsure;
                if (!isUnsure) return [3 /*break*/, 9];
                return [4 /*yield*/, log($, "typed answer \"".concat(short, "\" fits more than one release, so it answered nothing"))];
            case 8:
                _k.sent();
                return [2 /*return*/, named(TYPED_WHICH_RELEASE(said, __spreadArray([], new Set(pressable.map(what)), true)))];
            case 9:
                if (!chosen.length) return [3 /*break*/, 15];
                for (_i = 0, chosen_1 = chosen; _i < chosen_1.length; _i++) {
                    one = chosen_1[_i];
                    one.button.onPress({ surface: '' });
                }
                return [4 /*yield*/, Promise.allSettled(__spreadArray([], answersOnWay, true))];
            case 10:
                _k.sent();
                _d = 0, chosen_2 = chosen;
                _k.label = 11;
            case 11:
                if (!(_d < chosen_2.length)) return [3 /*break*/, 14];
                one = chosen_2[_d];
                if (!one.need.id.startsWith('ask-'))
                    pressedLine($, (_g = (_f = one.card) === null || _f === void 0 ? void 0 : _f.id) !== null && _g !== void 0 ? _g : '', one.button.label, '', "You typed \u201C".concat(short, "\u201D in the chat"));
                return [4 /*yield*/, log($, "typed answer \"".concat(short, "\" taken as \"").concat(one.button.label, "\" on ").concat((_j = (_h = one.card) === null || _h === void 0 ? void 0 : _h.id) !== null && _j !== void 0 ? _j : 'this chat'))];
            case 12:
                _k.sent();
                _k.label = 13;
            case 13:
                _d++;
                return [3 /*break*/, 11];
            case 14: return [2 /*return*/, named(TYPED_GO_AHEAD(said, chosen.map(function (one) { return ({ label: one.button.label, where: one.title ? "the task \"".concat(one.title, "\"'s") : "this chat's own", asked: cut(oneLine(one.need.text), 160) }); }), reading.more))];
            case 15:
                if (!reading.about)
                    return [2 /*return*/, undefined];
                return [4 /*yield*/, log($, "typed answer \"".concat(short, "\" is about releasing but gave no go-ahead, so the chat is told the release waits"))];
            case 16:
                _k.sent();
                return [2 /*return*/, notGiven()];
        }
    });
}); };
