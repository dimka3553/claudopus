// Above the prompt: the small octopus while work runs, and how Claude uses this computer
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
// The answer picked above the prompt by its number, and how long the pick waits for the same number again
var bandPick;
var BAND_PICK = 6000;
// Above the prompt, which never scrolls: on the desktop, one steady line for as long as anything waits for the person, however the
// list is scrolled: how many, and what the first asks (17 Nov: the line came only once the list was scrolled, so what waited was
// told nowhere near where the person types). Scrolled away from the top, Show takes the list back there; nothing else moves it.
// In the terminal the band itself holds the first ask, so the line comes only once the list is scrolled.
// Work that just finished, in its moment at the top, is pointed at the same way, in green, once the list is scrolled.
// A release waiting for the go-ahead is said there always, on every surface, the panel open or not, scrolled or not, with its own
// yes button, the card's very press (28 Nov: a release waited on its card far down the panel while the person typed in the chat,
// and nothing near the prompt said so)
var isListPlaced = function ($) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
    switch (_a.label) {
        case 0: return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
        case 1: return [2 /*return*/, (_a.sent()).some(function (pane) { return pane.id === LIST && pane.isPlaced; })];
    }
}); }); };
var isScrolled = function (surface) { var _a; return ((_a = listOffsets.get(surface)) !== null && _a !== void 0 ? _a : 0) > 0; };
// The releases waiting as the bar last read the cards (typed.tsx, releasesOf)
var bandReleases = [];
var releasesSign = function (waits) { return waits.map(function (one) { return "".concat(one.need.id, ":").concat(one.button.key); }).join(','); };
var isMarkerShown = function ($, surface, placed) { return __awaiter(_this, void 0, void 0, function () { var _a, _b, _c; return __generator(this, function (_d) {
    switch (_d.label) {
        case 0:
            _a = bandReleases.length > 0;
            if (_a) return [3 /*break*/, 5];
            _b = ((waitsAtTop > 0 && (surface !== 'terminal' || isScrolled(surface))) || (finishedAtTop.length > 0 && isScrolled(surface)));
            if (!_b) return [3 /*break*/, 4];
            if (!(placed !== null && placed !== void 0)) return [3 /*break*/, 1];
            _c = placed;
            return [3 /*break*/, 3];
        case 1: return [4 /*yield*/, isListPlaced($)];
        case 2:
            _c = (_d.sent());
            _d.label = 3;
        case 3:
            _b = (_c);
            _d.label = 4;
        case 4:
            _a = (_b);
            _d.label = 5;
        case 5: return [2 /*return*/, _a];
    }
}); }); };
// What the marker says, empty when it is not drawn: a bar held with a box in it is drawn again when this moves, but not while the
// box is typed in or holds the cursor
var markerSign = function ($, surface) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
    switch (_a.label) {
        case 0: return [4 /*yield*/, isMarkerShown($, surface)];
        case 1: return [2 /*return*/, ((_a.sent()) ? "".concat(releasesSign(bandReleases), "|").concat(waitsAtTop, "|").concat(firstAtTop, "|").concat(isScrolled(surface), "|").concat(finishedAtTop.join('|')) : '')];
    }
}); }); };
var markerWords = function (surface) {
    return waitsAtTop > 0
        ? "\u25CF ".concat(waitsAtTop, " waiting").concat(firstAtTop ? " \u00B7 ".concat(firstAtTop) : '').concat(isScrolled(surface) && finishedAtTop.length ? " \u00B7 ".concat(finishedAtTop.length, " done") : '')
        : "\u2191 ".concat(finishedAtTop.length === 1 ? "".concat(finishedAtTop[0], " is done") : "".concat(finishedAtTop.length, " tasks are done"), ", at the top of the panel");
};
// The first release waiting, by its own question and its task's name, then how many others wait: the panel's count where it is drawn, else the releases'
var releaseWords = function (first, isPlaced) {
    var others = Math.max(bandReleases.length, isPlaced ? waitsAtTop : 0) - 1;
    return "\u25CF ".concat(oneLine(first.need.text)).concat(first.title ? " \u00B7 ".concat(first.title) : '').concat(others > 0 ? " \u00B7 ".concat(others, " more waiting") : '');
};
var waitMarker = function ($, ui, surface, placed) { return __awaiter(_this, void 0, void 0, function () {
    var isPlaced, _a, release;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, isMarkerShown($, surface, placed)];
            case 1:
                if (!(_b.sent()))
                    return [2 /*return*/, null];
                if (!(placed !== null && placed !== void 0)) return [3 /*break*/, 2];
                _a = placed;
                return [3 /*break*/, 4];
            case 2: return [4 /*yield*/, isListPlaced($)];
            case 3:
                _a = (_b.sent());
                _b.label = 4;
            case 4:
                isPlaced = _a;
                release = bandReleases[0];
                return [2 /*return*/, (<ui.Box key="band-waits" flexDirection="row" flexShrink={0} {...(release ? { alignItems: 'center' } : { height: 1 })} overflow="hidden" gap={1}>
      <ui.Box flexGrow={1} flexShrink={1} minWidth={0}>
        <ui.Text color={release || waitsAtTop > 0 ? NEEDS : DONE} bold wrap="truncate-end">{release ? releaseWords(release, isPlaced) : markerWords(surface)}</ui.Text>
      </ui.Box>
      {/* The release's own yes, as on its card: the same press */}
      {release ? (<ui.Box flexShrink={0}>
          <ui.Button key={"band-release-".concat(release.button.key)} label={release.button.label} variant="primary" onPress={release.button.onPress}/>
        </ui.Box>) : null}
      {isScrolled(surface) && isPlaced ? (<ui.Box flexShrink={0}>
          <ui.Button key={"band-waits-".concat(presses)} label="Show" plain onPress={function () { return ((presses += 1), void (recordEvent($, 'scroll-call', { to: 'start' }), $.ui.scroll({ in: LIST, to: 'start', block: 'start' })).catch(function () { return undefined; })); }}/>
        </ui.Box>) : null}
    </ui.Box>)];
        }
    });
}); };
// The card the box was opened on by Message, while it works or has finished and asks nothing: asking, its box goes
var changeTarget = function (cards) { return ((barOpen === null || barOpen === void 0 ? void 0 : barOpen.kind) === 'change' ? cards.find(function (one) { return one.id === (barOpen === null || barOpen === void 0 ? void 0 : barOpen.id) && canChange(asPressed(one)); }) : undefined); };
// What the open box is for, as it stands now; none once that is answered, gone or no longer open to it, and the box goes with it
var barBoxOf = function ($, ui, cards, kept) {
    var _a, _b;
    var open = barOpen;
    if (!open)
        return undefined;
    var sent = function (id) { var _a; return void ((barBoxAt = 0), dropDrafts($, id), replies.set(id, ((_a = replies.get(id)) !== null && _a !== void 0 ? _a : 0) + 1), freeTimes($)); };
    var forTask = function (card) {
        var one = card ? cards.find(function (other) { return other.id === card; }) : undefined;
        return one ? " for \u201C".concat(cut(titleOf(one), 50), "\u201D") : '';
    };
    if (open.kind === 'answer') {
        var one_1 = barTarget(cards);
        // (with several questions open on the card, the one it answers is named too)
        var ask_1 = one_1 ? barAskOf(one_1) : undefined;
        var which = one_1 && ask_1 && asksOf(one_1).length > 1 ? ": \u201C".concat(cut(ask_1.text, 60), "\u201D") : '';
        return one_1 && { head: "\u21B3 Your answer to \u201C".concat(cut(titleOf(one_1), 60), "\u201D").concat(which), task: one_1.id, placeholder: 'Type your answer', draft: barDraft(), attachTo: one_1.id, send: function (value) { var _a; return void (((barBoxAt = 0), dropDrafts($, one_1.id, ask_1), replies.set(one_1.id, ((_a = replies.get(one_1.id)) !== null && _a !== void 0 ? _a : 0) + 1), freeTimes($)), sendFromBar($, one_1.id, value).catch(function (err) { return log($, "reply not sent: ".concat(String(err))); })); } };
    }
    if (open.kind === 'change') {
        var one_2 = changeTarget(cards);
        return one_2 && { head: "\u21B3 ".concat(stageOf(cards, one_2) === 'delivered' && ((_a = one_2.questions) === null || _a === void 0 ? void 0 : _a.length) ? 'Reply' : 'Message', " to \u201C").concat(cut(titleOf(one_2), 50), "\u201D"), task: one_2.id, placeholder: 'Type your message', draft: messageDraft(one_2.id), message: one_2, send: function (value) { return sendMessageFrom($, one_2.id, value, false); } };
    }
    // Words on a permission of a task's card: they go to that task, and the block keeps Allow and Don't allow (gate.tsx, wordsOnGate)
    if (open.kind === 'permission') {
        var one_3 = gatePressed.has(open.id) || !(gateHeld.has(open.id) || gateParked.has(open.id)) ? undefined : cards.find(function (card) { var _a; return !card.chat && ((_a = card.admins) === null || _a === void 0 ? void 0 : _a.some(function (gate) { return gate.id === open.id; })); });
        // (its files go with the words, as from the box that answers a question)
        var sendWords = function (value) {
            var _a;
            if (!one_3)
                return;
            var files = takeAttached(open.id);
            var shown = __spreadArray([value.trim()], files.map(function (path) { return "\uD83D\uDCCE ".concat(fileName(path)); }), true).filter(Boolean).join(' ');
            if (!shown)
                return;
            ((barBoxAt = 0), drafts.delete(barDraft()), keepDraft($, barDraft(), undefined), replies.set(open.id, ((_a = replies.get(open.id)) !== null && _a !== void 0 ? _a : 0) + 1), (barOpen = undefined), freeTimes($), redraw($));
            void wordsOnGate($, one_3.id, open.id, shown, filesNote(files));
        };
        return one_3 && { head: "\u21B3 Your answer to \u201C".concat(cut(titleOf(one_3), 60), "\u201D"), task: one_3.id, placeholder: 'Type your answer', draft: barDraft(), attachTo: open.id, send: sendWords };
    }
    if (open.kind === 'continue') {
        var r_1 = kept.find(function (one) { return one.id === open.id; });
        return r_1 && { head: "\u21B3 Message to \u201C".concat(cut(r_1.title, 50), "\u201D"), task: r_1.agent, placeholder: 'Type your message', draft: barDraft(), attachTo: r_1.id, send: function (value) { return void (sent(r_1.id), (barOpen = undefined), redraw($), continueFrom($, r_1.id, value, takeAttached(r_1.id)).catch(function (err) { return log($, "message from a result not sent: ".concat(String(err))); })); } };
    }
    // A plan talked over with Claude (plans-tab)
    if (open.kind === 'plan')
        return { head: plansView.talking, placeholder: 'Say what you want in the plan', draft: barDraft(), send: function (value) { return void (sent(open.id), (barOpen = undefined), redraw($), planTalk($, open.id, value).catch(function (err) { return log($, "plan message not sent: ".concat(String(err))); })); } };
    var box = boxes.find(function (one) { return one.id === open.id; });
    if (!box)
        return undefined;
    var mode = open.kind === 'words' ? 'reply' : 'key';
    var head = open.kind === 'words'
        ? "\u21B3 Your answer in place of ".concat((_b = box.name) !== null && _b !== void 0 ? _b : (isNameBox(box) ? 'the name' : 'the key'))
        : open.kind === 'password'
            ? "\u21B3 ".concat(box.host === 'here' || !box.host ? "".concat(thisMac().replace(/^t/, 'T'), "'s password") : "The password of ".concat(box.host)).concat(forTask(box.card))
            : box.name
                ? "\u21B3 ".concat(box.name).concat(forTask(box.card))
                : "\u21B3 The key's name";
    return __assign(__assign({ head: head, task: box.card, placeholder: open.kind === 'words' ? 'Type your answer' : open.kind === 'password' || !box.name ? 'Type it here' : 'Paste it here', secret: box.id }, (boxSaid.get(box.id) ? { said: boxSaid.get(box.id) } : {})), { extra: heldReplyButtons($, ui, box.id, 'band-key'), 
        // (a pasted key often ends in a line break, which is no part of it)
        send: function (value) { return submitBox($, box.id, mode, mode === 'reply' ? value : value.replace(/[\r\n]+$/, '')); } });
};
var barBox = function ($, ui, box) {
    var _a, _b, _c, _d;
    var typed = function () { var _a, _b; return (box.draft ? ((_a = drafts.get(box.draft)) !== null && _a !== void 0 ? _a : '') : box.secret ? ((_b = barKeyTyped.get(box.secret)) !== null && _b !== void 0 ? _b : '') : ''); };
    // (pictures or files attached are an answer by themselves, with no words)
    // (a long paste goes as its file: typedInto)
    var takes = (_a = box.attachTo) !== null && _a !== void 0 ? _a : (_b = box.message) === null || _b === void 0 ? void 0 : _b.id;
    var send = function (typed) {
        var _a;
        var value = takes ? withoutPastes(takes, typed) : typed;
        void ((value.trim() || (box.attachTo && ((_a = attached.get(box.attachTo)) === null || _a === void 0 ? void 0 : _a.length)) || box.start) && box.send(value));
    };
    return (<ui.Box key="band-box" flexDirection="column" flexShrink={0} width="100%">
      {/* With task colours on, the box takes its task's colour, the colour of its card and of its replies in the chat (colours.tsx) */}
      <ui.Box flexDirection="row" height={1} overflow="hidden">
        {box.task && taskColour(box.task) ? <ui.Text key="band-box-dot" color={taskColour(box.task)}>● </ui.Text> : null}
        <ui.Text color={(box.task && taskColour(box.task)) || NEEDS} bold wrap="truncate-end">{box.head}</ui.Text>
      </ui.Box>
      {'Input' in ui ? (<ui.Box flexDirection="column" width="100%" flexShrink={0}>
          <ui.Input key={barBoxKey()} placeholder={box.placeholder} {...(box.draft ? { value: draftDrawn(box.draft) } : {})} rows={BOX_ROWS} autoFocus onInput={function (value) {
                var draft = box.draft, secret = box.secret;
                if (draft)
                    typedInto($, takes !== null && takes !== void 0 ? takes : draft, draft, value);
                else if (secret)
                    ((value ? boxTyped.add(secret) : boxTyped.delete(secret)), barKeyTyped.set(secret, value));
                holdTimes($);
                void $.clock.now().then(function (at) { return (barBoxAt = at); });
            }} onSubmit={send}/>
        </ui.Box>) : null}
      {box.said ? <ui.Text key="band-box-said" color={NEEDS} wrap="wrap">{box.said}</ui.Text> : null}
      {(_c = box.extra) !== null && _c !== void 0 ? _c : null}
      {box.message ? (<ui.Box key="band-box-message" flexShrink={0} marginTop={1} width="100%">
          {messageFoot($, ui, box.message, 'band-box', <ui.Button key={"band-box-close-".concat(presses, "-").concat(boxPresses)} label="Close" plain dimColor onPress={function (press) { return openBar($, undefined, press.surface); }}/>)}
        </ui.Box>) : null}
      {box.attachTo && !box.message ? <ui.Box key="band-box-attached" flexShrink={0} marginTop={1} width="100%">{attachedRow($, ui, box.attachTo, 'band-box')}</ui.Box> : null}
      {box.message ? null : <ui.Box key="band-box-foot" flexDirection="row" alignItems="center" gap={2} flexShrink={0} marginTop={1}>
        {box.attachTo ? <ui.Box flexDirection="row" alignItems="center" gap={1} flexShrink={0}>{attachButtons($, ui, box.attachTo, 'band-box')}</ui.Box> : null}
        <ui.Box flexGrow={1} flexShrink={1} minWidth={0}/>
        <ui.Box flexDirection="row" alignItems="center" gap={1} flexShrink={0}>
          <ui.Button key={"band-box-send-".concat(presses, "-").concat(boxPresses)} label={(_d = box.start) !== null && _d !== void 0 ? _d : 'Send'} variant="primary" onPress={function () { return send(typed()); }}/>
          <ui.Button key={"band-box-close-".concat(presses, "-").concat(boxPresses)} label="Close" plain dimColor onPress={function (press) { return openBar($, undefined, press.surface); }}/>
        </ui.Box>
      </ui.Box>}
    </ui.Box>);
};
// The bar as last drawn on each surface while its box was in it: while the person types, and for as long as the box holds the
// cursor (barBoxAt), it is drawn as it was, whole, but for a change in what it holds, as a pane is (heldDrawings): each drawing is
// a new box under the cursor, its ring drawn again and a selection or a half-composed letter lost
// (17 Nov: the bar was drawn anew, and the box with it, each time any work wrote its cards, several times a second, as the bar
// read them while drawing; each drawing is a new box, and the app gives it the cursor again, its ring fading in again: the box
// blinked as the person typed). So a bar with a box open is given again as it was drawn, from the moment the box opens, for as
// long as what the box is and how tall it is drawn stay the same (barShape) and, while the box is not typed in and has no cursor,
// what the marker says (markerSign), reading none of the cards: a drawing that reads nothing is not drawn again as they are
// written. The cards are looked at once a second instead (lookBar), and the bar is drawn again when what it shows of them moved
var barHeld = new Map();
// What a bar with a box open is drawn for, from the mod's own memory alone: which box, and what is said beside it
var barShape = function () { var _a; return (barOpen ? "".concat(barOpen.kind, "|").concat(barBoxKey(), "|").concat(attachShape(barOpen.id), "|").concat(isBoxKind(barOpen.kind) ? "".concat((_a = boxSaid.get(barOpen.id)) !== null && _a !== void 0 ? _a : '', "|").concat(boxHeldReply.has(barOpen.id)) : barCardsDrawn) : ''); };
// What the cards say of the box open in the bar as last looked at: its card, still asking or still done, under its title. Part
// of the held shape, so a card that stops asking (answered elsewhere, its question withdrawn, the task stopped) takes its box
// away within a second
var barCardsDrawn = '';
var barCardsSign = function (cards) {
    var _a;
    var one = (_a = changeTarget(cards)) !== null && _a !== void 0 ? _a : barTarget(cards);
    return one ? "".concat(one.id, "|").concat(titleOf(one)) : (barOpen === null || barOpen === void 0 ? void 0 : barOpen.kind) === 'continue' ? "result|".concat(barOpen.id) : '';
};
// Once a second while a bar holds a box (chat.tsx): the cards it shows moved, so it is drawn again, once for each change
var lookBar = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, _a, _b, cards, releases, _c, _d, sign;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                ranFrom = runFrom();
                _e.label = 1;
            case 1:
                _e.trys.push([1, , 6, 7]);
                _a = isRedrawOwed;
                if (!_a) return [3 /*break*/, 3];
                _b = isBoxHeld;
                return [4 /*yield*/, nowOf($)];
            case 2:
                _a = !_b.apply(void 0, [_e.sent()]);
                _e.label = 3;
            case 3:
                // A redraw put off while the box held the cursor is made once it no longer does (drawFresh)
                if (_a)
                    drawAgain($);
                if (!barHeld.size || !barOpen)
                    return [2 /*return*/];
                return [4 /*yield*/, read($, todos)
                    // (a release that came or went is said in the held bar too, a key's box open or not)
                ];
            case 4:
                cards = _e.sent();
                _c = releasesOf;
                _d = [$, cards];
                return [4 /*yield*/, nowOf($)];
            case 5:
                releases = _c.apply(void 0, _d.concat([_e.sent()]));
                if (releasesSign(releases) !== releasesSign(bandReleases))
                    return [2 /*return*/, void ((bandReleases = releases), drawAgain($, true))];
                if (isBoxKind(barOpen.kind))
                    return [2 /*return*/];
                sign = barCardsSign(cards);
                if (sign === barCardsDrawn)
                    return [2 /*return*/];
                barCardsDrawn = sign;
                drawAgain($, true);
                return [3 /*break*/, 7];
            case 6:
                runTo('lookBar', ranFrom);
                return [7 /*endfinally*/];
            case 7: return [2 /*return*/];
        }
    });
}); };
// A bar drawn afresh with a box in it read the cards to draw it, and the engine draws a drawing again at the first write of what
// it read: the app then built the box anew under the cursor, its ring fading in again, at the first card any work wrote after the
// box opened or the marker moved. So it is asked for once more at once, and given then as held, reading nothing; once only, so a
// bar drawn afresh again in reply asks for nothing more
var isBarSettling = false;
var settleBar = function ($) {
    if (isBarSettling)
        return void (isBarSettling = false);
    isBarSettling = true;
    // (the panes' own drawings are still good: they are given again as they were)
    void drawFresh($, true);
};
// The bar's figures as last made, by bar, and how to make them again with the other run of spacers: a drawing given again as it
// was would show again a card the pointer had left. Its buttons keep their keys and look, so the engine keeps their numbers
var barRemakes = new Map();
var barAgain = function (bar, recent) {
    var one = barRemakes.get(bar);
    return one && one.drawing === recent ? one.remake() : recent;
};
// When this surface's bar last asked for the cards to be drawn again as its box came or went: at most once a second, so two
// windows of one chat that differ never ask in turn without end
var barFlipAt = 0;
// The cells the small octopus takes in the terminal (six dots wide, three braille cells), before the figures
var BAND_TERM_MARK = 3;
// The panel as the bar's last press of open or close left it, until that open or close has landed: the icon turns in the press's own
// drawing, where it turned only once the panel had opened or closed and the bar was drawn again, seconds later under load (6 Dec)
var panelPressed;
var panelPress = function ($, isOpen) {
    panelPressed = isOpen;
    presses += 1;
    void (isOpen ? showPanel($) : hidePanel($))
        .catch(function (err) { return log($, "panel not ".concat(isOpen ? 'opened' : 'closed', ": ").concat(String(err))); })
        .finally(function () { return void (panelPressed === isOpen && ((panelPressed = undefined), drawAgain($))); });
};
var bandHooks = function (on) {
    // The bar on the desktop is redrawn as often as the panel and has buttons too, so it is given again as it was while its drawings or
    // the panel's are slow (isFreshTooSoon) and from the start of a click on one of its buttons until the click lands (isPressHeld), as the panel is:
    // a newer drawing retires the buttons on screen, and a click on one already gone runs nothing. Never while its reply box is typed
    // into or holds the cursor: a bar with a box open keeps a drawing of its own (barHeld)
    on('ui.render', { component: 'AbovePrompt' }, function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        // Above the prompt, while work runs: a small mark that it does, and how Claude uses the computer, never what the work is doing
        function drawBarNow() {
            return __awaiter(this, void 0, void 0, function () {
                var canBox, flipAt, kept, isHeldNow, _a, _b, marked, barMade;
                var _this = this;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            canBox = e.surface === 'desktop' && 'Input' in uiOf($, e) && !e.props.hasSurvey && !e.props.isCollapsed;
                            if (e.requestId)
                                barIds.set(e.surface, e.requestId);
                            return [4 /*yield*/, nowOf($)
                                // A box open and drawn as it is: given again as it was, reading no cards (barHeld)
                            ];
                        case 1:
                            flipAt = _c.sent();
                            kept = barHeld.get(e.surface);
                            if (!(kept && canBox && barBoxes.has(e.surface) && barOpen && kept.shape === barShape())) return [3 /*break*/, 4];
                            isHeldNow = isTyping || (barBoxAt > 0 && flipAt - barBoxAt < BAR_BOX_HELD);
                            _a = isHeldNow;
                            if (_a) return [3 /*break*/, 3];
                            _b = kept.mark;
                            return [4 /*yield*/, markerSign($, e.surface)];
                        case 2:
                            _a = _b === (_c.sent());
                            _c.label = 3;
                        case 3:
                            if (_a)
                                return [2 /*return*/, ((isBarSettling = false), kept.drawing)];
                            _c.label = 4;
                        case 4:
                            marked = Promise.all([read($, todosMark), read($, reportsMark)]);
                            barMade = function () { return __awaiter(_this, void 0, void 0, function () {
                                var cards, open_1, bandAt, bandKept, working, happy, ui, Box, Button, Text, asking, first_1, ask_2, answers, id_1, picked_1, press_1, more, need, _a, _b, _c, _d, box, shape, marker_1, row, drawing_1, _e, _f, _g, marker_2, talk, isPanelAway, _h, _j, isPlacedNow, isListHere, figures, _k, marker, drawn, drawing, bar, remake, made;
                                var _l, _m;
                                var _o, _p, _q, _r, _s;
                                return __generator(this, function (_t) {
                                    switch (_t.label) {
                                        case 0: return [4 /*yield*/, drawnCards($, cardsKept)];
                                        case 1:
                                            cards = _t.sent();
                                            bandReleases = releasesOf($, cards, flipAt);
                                            if (canBox !== barBoxes.has(e.surface)) {
                                                if (canBox)
                                                    barBoxes.add(e.surface);
                                                else
                                                    barBoxes.delete(e.surface);
                                                open_1 = canBox || (barOpen === null || barOpen === void 0 ? void 0 : barOpen.kind) !== 'answer' ? undefined : cards.find(function (one) { return one.id === (barOpen === null || barOpen === void 0 ? void 0 : barOpen.id); });
                                                if (open_1)
                                                    (carryDraft($, open_1, barDraft()), freeTimes($));
                                                if (!canBox)
                                                    ((barOpen = undefined), barHeld.delete(e.surface));
                                                barBoxAt = 0;
                                                // Only a card that asks is drawn differently for it
                                                // and a key box, whose buttons or field are drawn by it too
                                                // and a Done card, whose Message is there only with the box (a working card's comes with its own next drawing)
                                                if ((asksForBar(cards).length || boxes.length || barOpen || cards.some(function (one) { return one.status !== 'working' && canChange(asPressed(one)); })) && flipAt - barFlipAt >= 1000)
                                                    ((barFlipAt = flipAt), drawAgain($));
                                            }
                                            if (e.props.hasSurvey)
                                                return [2 /*return*/, next(e)];
                                            return [4 /*yield*/, nowOf($)
                                                // (the mark is what draws it again when the results change: the list itself is megabytes, read from memory)
                                            ];
                                        case 2:
                                            bandAt = _t.sent();
                                            return [4 /*yield*/, ownReports($, true)
                                                // (each card by its stage: at work from its start until its result, waiting only while something of its own waits for the person)
                                            ];
                                        case 3:
                                            bandKept = _t.sent();
                                            working = cards.filter(function (one) { return !one.parentId && (stageOf(cards, one) === 'working' || stageOf(cards, one) === 'waiting'); });
                                            happy = isHappy(cards, bandAt);
                                            if (!happy) return [3 /*break*/, 5];
                                            return [4 /*yield*/, read($, tick)];
                                        case 4:
                                            _t.sent();
                                            _t.label = 5;
                                        case 5:
                                            ui = uiOf($, e);
                                            Box = ui.Box, Button = ui.Button, Text = ui.Text;
                                            if (!(e.surface === 'terminal')) return [3 /*break*/, 10];
                                            asking = __spreadArray([], cards.filter(function (one) { return !one.parentId && one.ask; }), true).sort(function (a, b) { var _a, _b, _c, _d, _e, _f; return Number(needsPerson(b)) - Number(needsPerson(a)) || ((_c = (_a = topPlaces.get("//".concat(a.id))) !== null && _a !== void 0 ? _a : (_b = a.ask) === null || _b === void 0 ? void 0 : _b.at) !== null && _c !== void 0 ? _c : 0) - ((_f = (_d = topPlaces.get("//".concat(b.id))) !== null && _d !== void 0 ? _d : (_e = b.ask) === null || _e === void 0 ? void 0 : _e.at) !== null && _f !== void 0 ? _f : 0); });
                                            first_1 = asking[0];
                                            ask_2 = first_1 === null || first_1 === void 0 ? void 0 : first_1.ask;
                                            if (!(first_1 && ask_2)) return [3 /*break*/, 10];
                                            answers = ask_2.refused ? [] : ((_o = ask_2.choices) !== null && _o !== void 0 ? _o : []).slice(0, 9);
                                            id_1 = "".concat(first_1.id, ":").concat(ask_2.at);
                                            picked_1 = (bandPick === null || bandPick === void 0 ? void 0 : bandPick.id) === id_1 ? bandPick.n : -1;
                                            press_1 = function (n, choice) {
                                                if (picked_1 === n)
                                                    return (bandPick = undefined), void answerAsk($, first_1, choice).catch(function (err) { return log($, "answer not sent: ".concat(String(err))); });
                                                var pick = (bandPick = { id: id_1, n: n });
                                                (recordEvent($, 'redraw-band'), $.ui.invalidate('ui.render'));
                                                // Left alone, the pick is let go
                                                $.clock.after(BAND_PICK, function () { return void (bandPick === pick && ((bandPick = undefined), $.ui.invalidate('ui.render'))); });
                                            };
                                            more = asking.filter(needsPerson).length - Number(needsPerson(first_1));
                                            _a = [__assign(__assign({ id: "band-ask-".concat(first_1.id), kind: ask_2.refused ? 'permission' : 'question', at: ask_2.at, from: titleOf(first_1), text: cut(oneLine(ask_2.text), Math.max(80, e.props.bodyColumns * 3)) }, (ask_2.copy ? { command: oneLine(ask_2.copy) } : {})), { isActing: isActingOnReply(first_1) })];
                                            if (!isActingOnReply(first_1)) return [3 /*break*/, 7];
                                            _l = {};
                                            _c = sentLine;
                                            _d = [first_1];
                                            return [4 /*yield*/, nowOf($)];
                                        case 6:
                                            _b = (_l.line = _c.apply(void 0, _d.concat([_t.sent()])) || "\u2713 You answered \u201C".concat(cut((_q = (_p = ask_2.replied) === null || _p === void 0 ? void 0 : _p.text) !== null && _q !== void 0 ? _q : '', 60), "\u201D"), _l);
                                            return [3 /*break*/, 8];
                                        case 7:
                                            _b = { where: "".concat(ask_2.details ? 'The details are on its card · ' : '').concat(picked_1 >= 0 ? "Type ".concat(picked_1 + 1, " again to answer \u201C").concat((_r = answers[picked_1]) !== null && _r !== void 0 ? _r : '', "\u201D") : "".concat(answers.length ? 'Type its number twice in an empty box · ' : '').concat(more > 0 ? "".concat(more, " more waiting \u00B7 ") : '', "/codopus to answer in words")) };
                                            _t.label = 8;
                                        case 8:
                                            need = __assign.apply(void 0, [__assign.apply(void 0, _a.concat([(_b)])), { buttons: isActingOnReply(first_1) || ask_2.refused ? [] : answers.map(function (choice, n) { return ({ key: "band-ask-".concat(first_1.id, "-").concat(ask_2.at, "-").concat(n), label: choice, hotkey: String(n + 1), isPlain: true, onPress: function () { return press_1(n, choice); } }); }) }]);
                                            return [4 /*yield*/, waitMarker($, ui, e.surface)];
                                        case 9: return [2 /*return*/, (<Box flexDirection="column">
            {_t.sent()}
            <Box flexDirection="row" gap={1}>
              {octopus(ui, 'band-mark', needsPerson(first_1) ? 'asking' : 'workingSmall', BAND_MARK, needsPerson(first_1) ? 'Codopus, waiting for you' : 'Codopus, working on your answer', $, { surface: e.surface, requestId: e.requestId })}
              <Box flexShrink={1} minWidth={0} flexDirection="column">
                {needBlock($, ui, need, { isCompact: true, surface: e.surface })}
              </Box>
            </Box>
          </Box>)];
                                        case 10:
                                            box = canBox ? barBoxOf($, ui, cards, bandKept) : undefined;
                                            if (barOpen && canBox && !box)
                                                barOpen = undefined;
                                            if (!box) return [3 /*break*/, 13];
                                            // Drawn as it was while the box is typed in or holds the cursor: only what it is for draws it anew, so neither the panel
                                            // scrolled under the cursor nor work starting or ending puts a new box under it. The box takes the place of the figures
                                            // while it is open: figures drawn under a held box would stand still, and a row that came and went would move the box
                                            barCardsDrawn = barCardsSign(cards);
                                            shape = barShape();
                                            return [4 /*yield*/, waitMarker($, ui, e.surface)];
                                        case 11:
                                            marker_1 = _t.sent();
                                            row = barBox($, ui, box);
                                            drawing_1 = marker_1 ? (<Box flexDirection="column">
          {marker_1}
          {row}
        </Box>) : (row);
                                            _f = (_e = barHeld).set;
                                            _g = [e.surface];
                                            _m = { shape: shape };
                                            return [4 /*yield*/, markerSign($, e.surface)];
                                        case 12:
                                            _f.apply(_e, _g.concat([(_m.mark = _t.sent(), _m.drawing = drawing_1, _m)]));
                                            settleBar($);
                                            return [2 /*return*/, drawing_1];
                                        case 13:
                                            barHeld.delete(e.surface);
                                            if (!(!working.length && !happy)) return [3 /*break*/, 15];
                                            return [4 /*yield*/, waitMarker($, ui, e.surface)];
                                        case 14:
                                            marker_2 = _t.sent();
                                            talk = talkControl($, ui, e.surface);
                                            if (!talk)
                                                return [2 /*return*/, marker_2 !== null && marker_2 !== void 0 ? marker_2 : next(e)];
                                            return [2 /*return*/, (<Box flexDirection="column">
          {marker_2}
          <Box key="band-row" flexDirection="row" alignItems="center" justifyContent="flex-end" height={1} overflow="hidden">
            {talk}
          </Box>
        </Box>)];
                                        case 15:
                                            _h = e.surface === 'terminal';
                                            if (!_h) return [3 /*break*/, 17];
                                            return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
                                        case 16:
                                            _h = !(_t.sent()).some(function (pane) { return pane.id === LIST && pane.isPlaced; });
                                            _t.label = 17;
                                        case 17:
                                            isPanelAway = _h;
                                            return [4 /*yield*/, Promise.all([read($, figuresAt), e.surface !== 'terminal' && isListPlaced($)])];
                                        case 18:
                                            _j = _t.sent(), isPlacedNow = _j[1];
                                            isListHere = panelPressed !== null && panelPressed !== void 0 ? panelPressed : isPlacedNow;
                                            _k = usageNow;
                                            return [4 /*yield*/, nowOf($)];
                                        case 19:
                                            figures = _k.apply(void 0, [_t.sent()]);
                                            if (!figures)
                                                void lookUsage($).catch(function (err) { return log($, "usage not looked at: ".concat(String(err))); });
                                            return [4 /*yield*/, waitMarker($, ui, e.surface, e.surface === 'terminal' ? undefined : isListHere)];
                                        case 20:
                                            marker = _t.sent();
                                            drawn = figures && e.surface !== 'terminal' ? usageDrawn(ui, figures, usageHistory(), machineWord(), FILL, diskKept) : null;
                                            drawing = function (spacers) {
                                                var _a;
                                                var row = (<Box key="band-row" flexDirection="row" alignItems="center" gap={1} height={1} overflow="hidden">
          {(_a = octopus(ui, 'band-mark', happy ? 'happySmall' : 'workingSmall', BAND_MARK, happy ? 'Codopus, a task is done' : 'Codopus, Claude is working', $, { surface: e.surface, requestId: e.requestId })) !== null && _a !== void 0 ? _a : <Text dimColor>•••</Text>}
          {spacers}
          {figures ? (drawn !== null && drawn !== void 0 ? drawn : <Box flexShrink={1} minWidth={0}>{usageText(ui, figures, e.surface === 'terminal' ? e.props.bodyColumns - BAND_TERM_MARK - 1 : Infinity)}</Box>) : null}
          {/* At the very right on the desktop, an open-panel icon (⊞) while the panel is closed and a close-panel icon (⇥) while it is open, and a refresh icon (↻)
                                                        before it, which puts the panel back as it first opens (refreshPanel) */}
          {e.surface !== 'terminal' ? (<Box key="band-panel" flexGrow={1} flexShrink={0} flexDirection="row" justifyContent="flex-end" gap={1}>
              {talkControl($, ui, e.surface)}
              <ui.Button key="band-refresh" label="↻" plain dimColor onPress={function () { return void refreshPanel($).catch(function (err) { return log($, "panel not refreshed: ".concat(String(err))); }); }}/>
              <ui.Button key={"band-panel-".concat(isListHere ? 'close' : 'open')} label={isListHere ? '⇥' : '⊞'} plain dimColor onPress={function () { return panelPress($, !isListHere); }}/>
            </Box>) : null}
          {/* The figures fill a phone's terminal: the hint shows until they come */}
          {isPanelAway && !figures ? (<Box flexShrink={0}>
              <Text dimColor>· /codopus shows the panel</Text>
            </Box>) : null}
        </Box>);
                                                // Where the figures are drawn, a pointer resting on one shows its card floating over the chat above them, taking no room
                                                // (the row sits in the same box with the marker or without it, so the octopus at work is not drawn anew from its start as
                                                // the marker comes and goes)
                                                return (<Box flexDirection="column">
          {marker}
          {row}
        </Box>);
                                            };
                                            bar = "bar|".concat((_s = e.requestId) !== null && _s !== void 0 ? _s : '', "|").concat(e.surface);
                                            remake = function () { return drawing(drawn ? usageSpacersDrawn(ui, bar) : null); };
                                            made = remake();
                                            if (drawn)
                                                barRemakes.set(bar, { drawing: made, remake: remake });
                                            else
                                                barRemakes.delete(bar);
                                            return [2 /*return*/, made];
                                    }
                                });
                            }); };
                            return [4 /*yield*/, Promise.all([barMade(), marked])];
                        case 5: return [2 /*return*/, (_c.sent())[0]];
                    }
                });
            });
        }
        var drawBar, key, at, line, recent, isBarHeld, together, _a, began, madeFrom, made, drawing, _b, _c;
        var _d, _e;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    if (!heldSends.length) return [3 /*break*/, 2];
                    return [4 /*yield*/, sendHeld($).catch(function (err) { return log($, "message not sent: ".concat(String(err))); })
                        // and words said aloud in the talking window (talking.tsx)
                    ];
                case 1:
                    _f.sent();
                    _f.label = 2;
                case 2:
                    if (!talkHeld.length) return [3 /*break*/, 4];
                    return [4 /*yield*/, talkSendHeld($).catch(function (err) { return log($, "words said aloud not sent: ".concat(String(err))); })];
                case 3:
                    _f.sent();
                    _f.label = 4;
                case 4:
                    drawBar = function () { return drawBarNow(); };
                    if (e.surface !== 'desktop' || e.props.hasSurvey)
                        return [2 /*return*/, drawBar()];
                    key = "bar|".concat((_d = e.requestId) !== null && _d !== void 0 ? _d : '', "|").concat(e.surface, "|").concat(e.props.bodyColumns, "|").concat(e.props.isCollapsed ? 1 : 0);
                    return [4 /*yield*/, freshWaited($, key)];
                case 5:
                    _f.sent();
                    return [4 /*yield*/, nowOf($)];
                case 6:
                    at = _f.sent();
                    line = "bar|".concat((_e = e.requestId) !== null && _e !== void 0 ? _e : '', "|").concat(e.surface);
                    recent = newestFor(line, key);
                    isBarHeld = isTyping || (barBoxAt > 0 && at - barBoxAt < BAR_BOX_HELD);
                    if (recent && !isBarHeld && isPressHeld(at))
                        return [2 /*return*/, ((isPressMissed = true), recent)
                            // Given again, the figures still move past the places they had, so the app shows again no card the pointer left (barAgain)
                        ];
                    _a = freshUnderWay.has(key);
                    if (!_a) return [3 /*break*/, 8];
                    return [4 /*yield*/, madeTogether($, line, key)];
                case 7:
                    _a = (_f.sent());
                    _f.label = 8;
                case 8:
                    together = _a;
                    if (together)
                        return [2 /*return*/, together];
                    if (recent && !isBarHeld && isFreshTooSoon($, key, at, isPanelSlow(at)))
                        return [2 /*return*/, barAgain(line, recent)];
                    began = freshBegins(key, at);
                    madeFrom = Date.now();
                    _f.label = 9;
                case 9:
                    _f.trys.push([9, , 13, 14]);
                    return [4 /*yield*/, drawBar()
                        // A click begun while it was made: the bar on screen is given instead, and this one made again once the click is over
                    ];
                case 10:
                    drawing = _f.sent();
                    _b = recent && !isBarHeld;
                    if (!_b) return [3 /*break*/, 12];
                    _c = isPressHeld;
                    return [4 /*yield*/, nowOf($)];
                case 11:
                    _b = _c.apply(void 0, [_f.sent()]);
                    _f.label = 12;
                case 12:
                    // A click begun while it was made: the bar on screen is given instead, and this one made again once the click is over
                    if (_b)
                        return [2 /*return*/, ((isPressMissed = true), recent)];
                    paneNewest.set(line, { key: key, drawing: drawing });
                    made = { at: at, ms: drawnFor(madeFrom), fresh: freshness };
                    return [2 /*return*/, drawing];
                case 13:
                    freshEnds($, key, made, began);
                    return [7 /*endfinally*/];
                case 14: return [2 /*return*/];
            }
        });
    }); });
};
